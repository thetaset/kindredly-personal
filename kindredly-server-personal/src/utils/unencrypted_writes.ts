import type {Request} from 'express';
import type {RequestContext} from '@/base/request_context';
import {KeyEntryRepo} from '@/db/key_entry.repo';
import {refuseOrRecord} from '@/utils/access_enforcement';

/**
 * Saves that should arrive encrypted (SEC-42): the routes an app encrypts with the family's account
 * key, the part of the body it encrypts, and the setting that turns that encryption off.
 *
 * An app whose key is locked on its device sent these as they were, and this server stored them so.
 * Apps from 2026-11-27 hold such a save for the unlock (`lockedSave.ts`); this is the second layer,
 * the only one that reaches older apps. `UNENCRYPTED_WRITE_CHECK` records first; set to `enforce`, it
 * refuses the save with the message those apps show.
 */
export const ENCRYPTED_WRITE_ROUTES: Readonly<
  Record<string, {part: 'details' | 'data'; setting: 'encryptItems' | 'encryptPostsAndComments'}>
> = {
  '/item/save': {part: 'details', setting: 'encryptItems'},
  '/collection/create': {part: 'details', setting: 'encryptItems'},
  '/post/create': {part: 'data', setting: 'encryptPostsAndComments'},
  '/comment/create': {part: 'data', setting: 'encryptPostsAndComments'},
  '/subscription/add': {part: 'data', setting: 'encryptItems'},
  '/ref_state/account/upsert': {part: 'data', setting: 'encryptItems'},
};

export const UNENCRYPTED_WRITE_MESSAGE = 'Unlock your encrypted data to save this.';

function isEncryptedPart(part: Record<string, any>): boolean {
  return part.encrypted === true || (Array.isArray(part.encInfo?.keys) && part.encInfo.keys.length > 0);
}

/** A save on one of these routes whose part arrived unencrypted, or null. Pure, and cheap: it runs on every request. */
export function unencryptedWriteOf(path: string, body: unknown): {route: string; setting: string} | null {
  const rule = ENCRYPTED_WRITE_ROUTES[path];
  if (!rule || !body || typeof body !== 'object') return null;
  const part = (body as Record<string, any>)[rule.part];
  if (!part || typeof part !== 'object' || Array.isArray(part)) return null;
  if ((body as Record<string, any>).encrypted === true || isEncryptedPart(part)) return null;
  return {route: path, setting: rule.setting};
}

/** Whether each family has account keys, for a few minutes: one lookup per family, not per save. */
const ACCOUNT_KEYS_TTL_MS = 10 * 60 * 1000;
const accountKeysSeen = new Map<string, {has: boolean; at: number}>();
let keyEntries: KeyEntryRepo | null = null;

async function accountHasKeys(accountId: string, now = Date.now()): Promise<boolean> {
  const seen = accountKeysSeen.get(accountId);
  if (seen && now - seen.at < ACCOUNT_KEYS_TTL_MS) return seen.has;
  keyEntries = keyEntries || new KeyEntryRepo();
  const has = (await keyEntries.listForAccount(accountId)).length > 0;
  accountKeysSeen.set(accountId, {has, at: now});
  if (accountKeysSeen.size > 5000) accountKeysSeen.delete(accountKeysSeen.keys().next().value as string);
  return has;
}

/** For tests. */
export function forgetAccountKeysForTests(): void {
  accountKeysSeen.clear();
  keyEntries = null;
}

/**
 * Records an unencrypted save from someone whose family has account keys and who left this
 * encryption on, and says whether to refuse it (only while the check enforces). Never throws.
 */
export async function checkUnencryptedWrite(
  req: Request,
  ctx: RequestContext,
  write: {route: string; setting: string},
): Promise<boolean> {
  try {
    const user = await ctx.getCurrentUser();
    if (!user?.accountId) return false;
    if ((user as any).encSettings?.[write.setting] === false) return false;
    if (!(await accountHasKeys(user.accountId))) return false;
    return refuseOrRecord('UNENCRYPTED_WRITE_CHECK', {
      req,
      ctx: {currentUserId: ctx.currentUserId, accountId: user.accountId},
      route: write.route,
      reason: 'unencrypted_write',
      detail: {feature: write.route},
    });
  } catch {
    return false;
  }
}
