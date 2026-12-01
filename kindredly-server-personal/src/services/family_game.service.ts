import {RequestContext} from '@/base/request_context';
import knex from '@/db/knex_config';
import {NotificationRepo} from '@/db/notification.repo';
import {container} from '@/inversify.config';
import {NotificationType} from '@/typing/enum_strings';
import {escapeHtml} from '@/utils/text_utils';
import {normalizeFamilyDowntime, resolveFamilyDowntime} from 'tset-sharedlib/restrictions/familyDowntime';
import {outsideAllowedHoursNow} from 'tset-sharedlib/restrictions/allowedHoursNow';
import {UserType} from 'tset-sharedlib/shared.types';
import type {FamilyGameTurnNoticeResponse} from 'tset-sharedlib/api/api-types';
import {deviceSettingsFromOptions, isValidTimeZone} from './device_settings.service';
import NotificationService from './notification.service';

/**
 * Family games (HAT-1384): the Kindredly apps a family plays together, each a standalone app. A slug
 * here may send turn notices; every one must also be a standalone app (the test checks).
 */
export const FAMILY_GAMES: Record<string, {title: string}> = {
  wordnest: {title: 'Wordnest'},
};

/**
 * At most this many turn notices from one person a day, across every game. A long word game is
 * about thirty moves a player; this leaves room for several games and stops a runaway client.
 */
export const TURN_NOTICES_PER_DAY = 200;

const GAME_ID = /^[A-Za-z0-9_-]{1,64}$/;

/** What a turn notice is about, in `data.refInfo.resourceId`: one unread notice per game and person. */
export const turnNoticeResource = (slug: string, gameId: string) => `${slug}:${gameId}`;

function familyGame(slug: unknown, gameId: unknown): {slug: string; gameId: string; title: string} {
  const game = typeof slug === 'string' ? FAMILY_GAMES[slug] : undefined;
  if (!game) throw new Error('Not a family game');
  if (typeof gameId !== 'string' || !GAME_ID.test(gameId)) throw new Error('Invalid gameId');
  return {slug: slug as string, gameId, title: game.title};
}

export default class FamilyGameService {
  constructor(
    private notifications: NotificationService = container.resolve(NotificationService),
    private notices = new NotificationRepo(),
    private readAccountOptions: (accountId: string) => Promise<any> = async (accountId) =>
      (await knex('account').where({_id: accountId}).first('options'))?.options ?? null,
  ) {}

  /**
   * Whether a notice to this person should wait for the morning: Family Downtime holds them now, or
   * they are a child outside the hours their whole-internet limit allows (their bedtime). The notice
   * still goes in their bell, where they see it the next time they open Kindredly; only the push is
   * left out. A reading that fails sends the push: it is a notice, not a block.
   */
  async isQuietTime(target: {_id: string; type?: string; options?: any}, accountId: string, nowMs: number) {
    try {
      const options = (await this.readAccountOptions(accountId)) || {};
      const timeZone = isValidTimeZone(options.familyTimeZone) ? options.familyTimeZone : null;
      const downtime = resolveFamilyDowntime(
        normalizeFamilyDowntime(options.familyDowntime),
        nowMs,
        timeZone,
        target._id,
      );
      if (downtime.lockedForUser) return true;
      if (target.type === UserType.admin) return false;
      const settings = {...deviceSettingsFromOptions(target.options), schoolDays: options.schoolDays};
      return outsideAllowedHoursNow(settings, nowMs, timeZone);
    } catch (e: any) {
      console.warn('[family-game] quiet time check failed', e?.message || e);
      return false;
    }
  }

  /**
   * Tell `toUserId` it is their move. Sent by the device of whoever just played. One unread notice
   * per game: an earlier one for the same game is marked read and taken off their phone first, so a
   * bell never fills with the same game. The text names the player who moved and the game, never
   * the move: the game itself is end-to-end encrypted, and this is stored in the clear and shown on
   * lock screens.
   */
  async sendTurnNotice(
    ctx: RequestContext,
    input: {slug: unknown; gameId: unknown; toUserId: unknown; started?: unknown},
    nowMs = Date.now(),
  ): Promise<FamilyGameTurnNoticeResponse> {
    const {slug, gameId, title} = familyGame(input.slug, input.gameId);
    const senderId = ctx.getSessionUserId();
    const accountId = ctx.accountId;
    if (!senderId || !accountId) throw new Error('Unauthenticated');
    if (typeof input.toUserId !== 'string' || !input.toUserId) throw new Error('Invalid toUserId');
    const toUserId = input.toUserId;
    if (toUserId === senderId) return {sent: 'none'};
    await ctx.verifyInAccount(toUserId, 'Not in your family');

    const since = new Date(nowMs - 24 * 60 * 60 * 1000);
    const sentToday = await this.notices.countFromSenderSince(senderId, NotificationType.FAMILY_GAME_TURN, since);
    if (sentToday >= TURN_NOTICES_PER_DAY) return {sent: 'none'};

    const [sender, target] = await Promise.all([ctx.getUserById(senderId), ctx.getUserById(toUserId)]);
    if (!target) throw new Error('Not in your family');
    const name = sender?.displayedName || sender?.username || 'Someone';

    const resourceId = turnNoticeResource(slug, gameId);
    await this.markRead(toUserId, resourceId, nowMs);

    const quiet = await this.isQuietTime(target as any, accountId, nowMs);
    const path = `/apps/${slug}?game=${encodeURIComponent(gameId)}`;
    await this.notifications.addUserNotification(
      ctx,
      NotificationType.FAMILY_GAME_TURN,
      senderId,
      accountId,
      toUserId,
      {
        title: `Your move in ${title}`,
        message: escapeHtml(
          input.started === true
            ? `${name} started a game with you. It's your move.`
            : `${name} played. It's your move.`,
        ),
        shortMessage:
          input.started === true
            ? `${name} started a game of ${title} with you. It's your move.`
            : `${name} played in ${title}. It's your move.`,
        // A tap on the push opens the game too (`NAVIGATE_PATH` replaces the push's type).
        refInfo: {type: 'NAVIGATE_PATH', path, resourceType: 'familyGame', resourceId},
        actions: [{name: 'openPath', label: 'Play', data: {path}}],
      },
      !quiet,
    );
    return {sent: quiet ? 'bell' : 'push'};
  }

  /** The person opened the game: their unread notices for it are read and taken off their phone. */
  async markTurnSeen(ctx: RequestContext, input: {slug: unknown; gameId: unknown}, nowMs = Date.now()) {
    const {slug, gameId} = familyGame(input.slug, input.gameId);
    const userId = ctx.getSessionUserId();
    if (!userId) throw new Error('Unauthenticated');
    return {cleared: await this.markRead(userId, turnNoticeResource(slug, gameId), nowMs)};
  }

  private async markRead(userId: string, resourceId: string, nowMs: number): Promise<number> {
    const ids = await this.notices.listUnreadAbout(userId, NotificationType.FAMILY_GAME_TURN, resourceId);
    if (ids.length === 0) return 0;
    await this.notices.markReadIds(ids, new Date(nowMs));
    this.notifications.sendNotificationClear([userId], ids).catch((e) => {
      console.warn('[family-game] clear push failed', e?.message || e);
    });
    return ids.length;
  }
}
