import {RequestContext} from '@/base/request_context';
import {RefStateRepo} from '@/db/ref_state.repo';
import PermissionService from '@/services/permission.service';
import SSEManager from './sse.manager';
import {assertEncInfoUpdateIsSafe, assertEncryptedUpdateHasEncInfo} from '@/utils/encinfo_guards';
import {notifyDeviceSettingsChanged} from '@/services/device_settings.service';
import {USAGE_REF_ID, USAGE_REPORT_STATE} from 'tset-sharedlib/types/device-guard.types';
import {HELPER_FAMILY_CHAT_STATE_KEY} from 'tset-sharedlib/helper-ai';
import {UserRepo} from '@/db/user.repo';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;
const MAX_BATCH_REFS = 200;
const MAX_BATCH_LIMIT = 500;
const ACCESS_CHECK_CONCURRENCY = 16;
const MAX_DATA_BYTES = 64 * 1024; // guardrail against abuse

function approxBytes(value: any): number {
  try {
    return Buffer.byteLength(JSON.stringify(value ?? null), 'utf8');
  } catch {
    return MAX_DATA_BYTES + 1;
  }
}

export function buildRefStateId(parts: {
  ownerType: string;
  ownerId: string;
  refType: string;
  refId: string;
  stateKey: string;
  stateSubKey: string;
}): string {
  // Matches repo patterns: deterministic composite IDs.
  // Use a delimiter that won't collide with normal IDs.
  const d = '_0-0_';
  return [parts.ownerType, parts.ownerId, parts.refType, parts.refId, parts.stateKey, parts.stateSubKey].join(d);
}

/**
 * Whether a row is an app's family-shared data, which every member's open app should re-read when it
 * changes: a Kindredly app's own (`app_global`, e.g. a family game), a Kindredly App added from
 * published content (`app`), or one made in App Builder (`item`, keyed `app:<namespace>` by the
 * sandbox host). Account scope only; a person's own rows reach nobody else.
 */
async function listAccountMemberIds(accountId: string): Promise<string[]> {
  const rows = (await new UserRepo().listByAccountId(accountId).select('_id')) as Array<{_id: string}>;
  return rows.map((row) => row._id);
}

export function isFamilyAppData(ownerType: string, refType: string, stateKey: string): boolean {
  if (ownerType !== 'account') return false;
  if (refType === 'app_global' || refType === 'app') return true;
  return refType === 'item' && stateKey.startsWith('app:');
}

const BROWSERS_LEVELS = new Set(['any', 'withKindredly', 'lockedDown']);
const isPlainObject = (value: unknown): value is Record<string, any> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/**
 * A readable app policy save that leaves out the Browsers setting keeps the stored one (HAT-1468, #31).
 *
 * Guardian builds from 484f6508a until 92dfed207 (3.1.7.x) save the app policy without `browsers`
 * (their normalize() dropped it), and an upsert replaces the whole row, so one save from such a
 * build set a child's devices back to Browsers with Kindredly. A save that names a level always
 * wins, and so does an older build's "Block browsers except Kindredly" switch, which is the
 * `browsers` app type in `blockedCategories`.
 */
export function keepStoredBrowsers(
  data: unknown,
  existing: {data?: unknown; encrypted?: boolean; encInfo?: unknown} | null | undefined,
): unknown {
  if (!isPlainObject(data) || data.browsers !== undefined) return data;
  if (Array.isArray(data.blockedCategories) && data.blockedCategories.includes('browsers')) return data;
  if (!existing || existing.encInfo || existing.encrypted || !isPlainObject(existing.data)) return data;
  const stored = existing.data.browsers;
  if (typeof stored !== 'string' || !BROWSERS_LEVELS.has(stored)) return data;
  return {...data, browsers: stored};
}

type RefStateWriteInput = {
  refType: string;
  refId: string;
  stateKey: string;
  stateSubKey?: string | null;
  data?: any;
  ownerId?: string;
  encrypted?: boolean;
  encInfo?: any;
  /** See `RefStateUpsertRequest.onlyIfEncrypted`. Honoured for `device-guard` `appPolicy`. */
  onlyIfEncrypted?: boolean;
  /** See `RefStateUpsertRequest.onlyIfAbsent`. */
  onlyIfAbsent?: boolean;
};

export class RefStateService {
  private sseManager = SSEManager.getInstance();

  constructor(
    private repo = new RefStateRepo(),
    private permissionService = new PermissionService(),
    private notifyDeviceSettings: (userIds: string[]) => void = notifyDeviceSettingsChanged,
    private listMemberIds: (accountId: string) => Promise<string[]> = listAccountMemberIds,
  ) {}

  /**
   * Tell every member's open devices that an app's family data changed (HAT-1384), so a move made on
   * one computer shows on the others without a reload. Content-free beyond the row's key, which is
   * stored in the clear already: the data itself stays encrypted and each app reads it back. Never
   * awaited, and never allowed to fail the write.
   */
  private notifyFamilyAppData(
    accountId: string,
    key: {refType: string; refId: string; stateKey: string; stateSubKey: string},
  ): void {
    // Only the key, whatever object the caller passed: never the row's data or encInfo.
    const nudge = {refType: key.refType, refId: key.refId, stateKey: key.stateKey, stateSubKey: key.stateSubKey};
    void (async () => {
      for (const memberId of await this.listMemberIds(accountId)) {
        this.sseManager.broadcastToUser(memberId, 'appSharedStateChanged', nudge).catch((e) => {
          console.warn('[ref_state] appSharedStateChanged nudge failed', e?.message || e);
        });
      }
    })().catch((e) => console.warn('[ref_state] could not list members to nudge', e?.message || e));
  }

  private async resolveOwnerForWrite(
    ctx: RequestContext,
    ownerType: 'user' | 'account',
    input: {
      refType: string;
      refId: string;
      stateKey: string;
      ownerId?: string;
    },
    options: {
      // When true, we allow setting ownerId != current user for user-scoped ref_state,
      // as long as the target user is in the same account.
      allowUserOwnerOverrideInAccount?: boolean;
    } = {},
  ) {
    const userId = ctx.getCurrentUserId();
    if (!userId) throw new Error('Unauthenticated');

    if (
      ownerType === 'user' &&
      input.ownerId &&
      input.ownerId !== userId &&
      options.allowUserOwnerOverrideInAccount === true
    ) {
      await ctx.verifyInAccount(input.ownerId, 'Invalid ownerId for user-scoped ref_state');
      return {ownerType, ownerId: input.ownerId};
    }

    return await this.resolveOwner(ctx, ownerType, input.ownerId);
  }

  private async assertCanAccessRef(
    ctx: RequestContext,
    refType: string,
    refId: string,
    ownerType?: 'user' | 'account',
  ) {
    // For this first pass we keep access checks conservative but minimal.
    // Authentication is enforced by the route middleware. This method exists
    // so we can harden per-refType ACLs over time.
    if (refType === 'item') {
      const hasPermission = await this.permissionService._hasAnyPermissionDirectOrAsAdmin(ctx, refId);
      if (!hasPermission) {
        throw new Error('No permission to access ref item');
      }
      return;
    }
    if (refType === 'app_global') return;

    /**
     * A person's own state about a published item they read, such as their answer to a learning
     * track's check (TRK-7). User-scoped only: `resolveOwner` pins the row to the caller, or to a
     * child the calling guardian manages, so a guardian can see a child's answer and nobody else
     * can. Keyed by an id the reader already has; nothing about the item is stored here.
     */
    if (refType === 'published') {
      if (ownerType === 'account') {
        throw new Error('Published-item state is user-scoped; account scope is not allowed');
      }
      return;
    }

    /**
     * Data of an app added from published content, keyed by the app's stable identity (its
     * appRef `sourceId`) so it survives removing and adding the app again. See the client's
     * `appStorageRef.ts`.
     *
     * No per-app check is possible: which apps a member has added lives in the encrypted appRef,
     * so the server cannot tell. User scope needs none — `resolveOwner` pins the row to the
     * caller, or to a child the calling guardian manages. Account scope is ungated on purpose:
     * it is an app's family-shared data (a poll, a chore chart) that children write to as well,
     * every member can already decrypt it with the family key, and it is the access a member
     * already has to an App Creator app they can open, whose data is keyed by `item`. Nothing a
     * child must not change belongs under this refType — see `agent-changeset` below.
     */
    if (refType === 'app') return;
    if (refType === 'post' || refType === 'feed_item') return;
    // Companion device-guard state (provisioning record, app inventory, status):
    // ownership + parent-over-child access is enforced by resolveOwner (owner is
    // the child user; only the child or a managing admin may read/write it).
    if (refType === 'device-guard') return;

    /**
     * The record of what the AI agent changed about a family's parental controls.
     *
     * Account-scoped, and account scope is otherwise ungated: `resolveOwner` pins the
     * ownerId to `ctx.accountId` and asks nothing else, so ANY account member — a
     * restricted child included — can read, overwrite and delete account rows. That is
     * fine for a shared kanban board and disqualifying here twice over: the record says
     * what a child's own limits were changed to, and the child it constrains could edit
     * or delete the entry proving it happened.
     *
     * Gated here rather than in `upsert` (where the sibling `device-guard`/`appPolicy`
     * check lives) because this refType must be closed to reads too, and this method is
     * the one point upsert, both list paths and delete all pass through.
     */
    if (refType === 'agent-changeset') {
      if (!(await ctx.isAdmin())) {
        throw new Error('Only a parent can read or change the agent record');
      }
      return;
    }

    /**
     * Background job records written by the client-side job runner (long imports that
     * survive navigation, reload and a device switch).
     *
     * User-scoped ONLY, and that is the whole access check: `resolveOwner` pins `ownerId`
     * to the initiating guardian, and only an admin over a *managed* user may name someone
     * else's id. So a restricted user can neither read nor overwrite another person's jobs.
     *
     * Deliberately NOT account-scoped. Account scope is ungated (see `agent-changeset`
     * above -- any account member, child included, can read and delete account rows), and a
     * job record names a child and what is being added to their library.
     */
    if (refType === 'job') {
      if (ownerType === 'account') {
        throw new Error('Background jobs are user-scoped; account scope is not allowed');
      }
      return;
    }

    /**
     * A person's words hidden from AI (HAT-254): names and phrases the client swaps for placeholders
     * before anything reaches a model, so they are the most sensitive thing on this list. User-scoped
     * only — account scope is ungated (see `agent-changeset` above), and nobody else in the family has
     * any business reading someone's list. `resolveOwner` pins the row to the caller, or to a child the
     * calling guardian manages. The data is end-to-end encrypted like every user ref_state row.
     */
    if (refType === 'ai-hidden-words') {
      if (ownerType === 'account') {
        throw new Error('Words hidden from AI are user-scoped; account scope is not allowed');
      }
      return;
    }

    /**
     * A person's dismissed subscription items (HAT-371): which feed entries they hid, often named by
     * URL, so they decide the next work-through item and Today's counts on every device. User-scoped
     * only, for the same reason as `ai-hidden-words`; `resolveOwner` pins the row to the caller, or
     * to a child the calling guardian manages. End-to-end encrypted like every user ref_state row.
     */
    /**
     * The friends' keys a person's devices have delivered to, and the friend requests they sent
     * (SEC-15): one row their devices share, sealed by the app with that person's own secret key,
     * so the server can drop it but not add or change a key in it. User-scoped only; `resolveOwner`
     * pins the row to the caller, or to a child the calling guardian manages.
     */
    /**
     * A person's 3.1.6 projects list (AIM-13): each project's tag, name and note, end-to-end
     * encrypted. Never allowlisted until 2026-11-29, so 3.1.6 apps' saves were refused and the
     * move to Project collections (`projectTagMove.ts`, HAT-1064) failed its read on every start
     * and never finished. User-scoped only, like the person's other lists.
     */
    if (refType === 'projects') {
      if (ownerType === 'account') {
        throw new Error('A projects list is user-scoped; account scope is not allowed');
      }
      return;
    }

    if (refType === 'key-pins') {
      if (ownerType === 'account') {
        throw new Error('Friend key records are user-scoped; account scope is not allowed');
      }
      return;
    }

    if (refType === 'subscriptions') {
      if (ownerType === 'account') {
        throw new Error('Dismissed subscription items are user-scoped; account scope is not allowed');
      }
      return;
    }

    throw new Error(`Unsupported refType: ${refType}`);
  }

  /** A family chat message's key is its author's id, `_`, then the message's own id. */
  private isOwnFamilyChatMessage(ctx: RequestContext, stateSubKey?: string | null): boolean {
    const me = ctx.getCurrentUserId();
    return (
      !!me && typeof stateSubKey === 'string' && stateSubKey.startsWith(`${me}_`) && stateSubKey.length > me.length + 1
    );
  }

  private async resolveOwner(ctx: RequestContext, ownerType: 'user' | 'account', ownerId?: string) {
    const userId = ctx.getCurrentUserId();
    const accountId = ctx.accountId;
    if (!userId) throw new Error('Unauthenticated');
    if (!accountId) throw new Error('Missing accountId');

    if (ownerType === 'user') {
      const resolvedOwnerId = ownerId || userId;

      // Only allow overriding the user ownerId when the caller is an admin.
      // This prevents restricted users from writing state for sibling restricted users.
      if (resolvedOwnerId !== userId) {
        if (!(await ctx.isAdmin())) {
          throw new Error('Invalid ownerId for user-scoped ref_state');
        }
        const managedUserIds = new Set(await ctx.getManagedUserIds());
        if (!managedUserIds.has(resolvedOwnerId)) {
          throw new Error('Invalid ownerId for user-scoped ref_state');
        }
      }

      return {ownerType, ownerId: resolvedOwnerId};
    }

    // account: do not allow overriding the accountId.
    if (ownerId && ownerId !== accountId) {
      throw new Error('Invalid ownerId for account-scoped ref_state');
    }
    return {ownerType, ownerId: accountId};
  }

  async upsert(ctx: RequestContext, ownerType: 'user' | 'account', input: RefStateWriteInput) {
    return (await this.write(ctx, ownerType, input)).entry;
  }

  /** `upsert`, and whether an `onlyIfAbsent` write stored the row (`created`). */
  async write(
    ctx: RequestContext,
    ownerType: 'user' | 'account',
    input: RefStateWriteInput,
  ): Promise<{entry: any; created?: boolean}> {
    await this.assertCanAccessRef(ctx, input.refType, input.refId, ownerType);

    /**
     * A family helper's chat (HAI-8, HAT-1105) is account-scoped so everyone the helper is for can
     * read it, and account scope is otherwise ungated: a child could rewrite an adult's message, or
     * write one in their name. Each message's key starts with its author's id, and only its author
     * writes it.
     */
    if (input.refType === 'item' && input.stateKey === HELPER_FAMILY_CHAT_STATE_KEY) {
      if (ownerType !== 'account' || !this.isOwnFamilyChatMessage(ctx, input.stateSubKey)) {
        throw new Error('A family chat message is written only by its author');
      }
    }

    /**
     * A child must never author their own app protections.
     *
     * `resolveOwner` below only checks admin when the row belongs to SOMEONE ELSE —
     * writing your own user-scoped row is always allowed, which is right for almost
     * every ref_state but catastrophic here: a restricted user could POST an empty
     * policy to their own row and their phone would compile it into "nothing
     * blocked" on the next sync. A parental control a child can switch off is not
     * one. Client-side gating cannot cover this; the route is reachable directly.
     *
     * Scoped to `appPolicy` on purpose. The sibling `appInventory` key is written BY
     * the child's own device reporting its installed apps, and must keep working.
     */
    if (input.refType === 'device-guard' && input.stateKey === 'appPolicy') {
      if (!(await ctx.isAdmin())) {
        throw new Error('Only a parent can change app protections');
      }
    }

    /**
     * Tamper incidents are server-owned and no client writes them — the tamper watch
     * job calls `refStateRepo.upsert` directly, so it never passes through here.
     *
     * Without this, the same self-write path that appPolicy had applies: the child
     * whose device is being flagged could POST a closed incident (or a large
     * `notifyCount`) to their own row and silence the alert that exists specifically
     * to survive them. Refuse every client, not just non-admins — a parent has no
     * reason to hand-author one either, and an admin-only check would leave the hole
     * open to any account where the child is an admin of their own sub-account.
     */
    if (input.refType === 'device-guard' && input.stateKey === 'tamperIncident') {
      throw new Error('Tamper incidents are managed by the server');
    }

    /**
     * A device's app-time report (DCP-27) is written only by `/companion/usage/sync`, with that
     * device's token. From here a child could replace the phone's report with an emptier one, and
     * the computer would then count less of the phone's time.
     */
    if (input.refType === 'device-guard' && input.refId === USAGE_REF_ID && input.stateKey === USAGE_REPORT_STATE) {
      throw new Error('App-time reports come only from the device that made them');
    }

    // For task assignment, require edit permission to the task definition item.
    // This prevents restricted users (viewer permission) from self-unassigning.
    if (input.refType === 'item' && input.stateKey === 'task_assignment') {
      const hasEdit = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, input.refId);
      if (!hasEdit) {
        throw new Error('No permission to change task assignment');
      }
    }

    const allowUserOwnerOverrideInAccount =
      input.refType === 'item' && input.stateKey === 'task_assignment' && ownerType === 'user';

    const resolvedOwner = await this.resolveOwnerForWrite(ctx, ownerType, input, {
      allowUserOwnerOverrideInAccount,
    });

    const size = approxBytes(input.data);
    if (size > MAX_DATA_BYTES) {
      throw new Error(`ref_state.data too large (${size} bytes)`);
    }

    const stateSubKey = input.stateSubKey ?? '';
    const id = buildRefStateId({
      ownerType: resolvedOwner.ownerType,
      ownerId: resolvedOwner.ownerId,
      refType: input.refType,
      refId: input.refId,
      stateKey: input.stateKey,
      stateSubKey,
    });

    /**
     * A device a parent removed must stay removed.
     *
     * `appInventory` is published by the child's OWN device on a periodic sync, under
     * the child's ordinary user token — not the device-agent token. So revoking the
     * device's credential does nothing to it: within one sync interval the row comes
     * back, `mergeCompanionDeviceState` treats `appInventory` as device-scoped, and the
     * removed device reappears as a ghost reading "never reported". The remove button
     * would silently undo itself a few hours later.
     *
     * The `provisioning` row is the record that this device is linked at all, and
     * removal deletes it. Its absence is therefore the durable "this device is gone"
     * fact — durable in a way session revocation is not, because it survives a device
     * that has never checked in, and it clears itself the moment a parent re-links
     * (which writes a fresh provisioning row before the first inventory sync).
     *
     * Deliberately NOT applied to `status`. That row is written by the heartbeat, and
     * the Companion fires its first heartbeat from `provision()` BEFORE the extension
     * has written the provisioning row — gating it would drop the first check-in of
     * every new link, which is the one that confirms linking worked (SL-086).
     */
    if (input.refType === 'device-guard' && input.stateKey === 'appInventory' && stateSubKey) {
      const provisioningId = buildRefStateId({
        ownerType: resolvedOwner.ownerType,
        ownerId: resolvedOwner.ownerId,
        refType: input.refType,
        refId: input.refId,
        stateKey: 'provisioning',
        stateSubKey,
      });
      if (!(await this.repo.findById(provisioningId))) {
        throw new Error('Unknown device — this device is not linked');
      }
    }

    // Guardrail: ref_state uses an upsert which can overwrite an existing encrypted entry.
    // Prevent accidental encInfo corruption by enforcing additive-only encInfo changes.
    const existing = await this.repo.findById(id);
    if (input.onlyIfAbsent && existing) return {entry: existing, created: false};

    /**
     * App policy is readable since DCP-5 (decision D1). Rows written before that are encrypted, and
     * the server cannot decrypt them, so a guardian's client rewrites each one readable on its next
     * open. That rewrite is the one write allowed to replace an encrypted row without encInfo.
     *
     * `onlyIfEncrypted` makes the rewrite a no-op once the row is readable, so a slow rewrite can
     * never overwrite a newer readable save from another guardian device.
     */
    const isAppPolicy = input.refType === 'device-guard' && input.stateKey === 'appPolicy';
    const deviceSettingsOwner = isAppPolicy && resolvedOwner.ownerType === 'user' ? resolvedOwner.ownerId : undefined;
    if (isAppPolicy && input.onlyIfEncrypted && !existing?.encInfo && !existing?.encrypted) {
      return {entry: existing ?? null};
    }
    if (!(isAppPolicy && input.encInfo == null)) {
      assertEncryptedUpdateHasEncInfo({
        currentEncInfo: existing?.encInfo,
        nextEncInfo: input.encInfo ?? null,
        context: `/ref_state/${ownerType}/upsert`,
      });
    }
    if (existing?.encInfo && input.encInfo != null) {
      assertEncInfoUpdateIsSafe({
        currentEncInfo: existing.encInfo,
        nextEncInfo: input.encInfo,
        context: `/ref_state/${ownerType}/upsert`,
        payloadForCiphertextCheck: {data: input.data},
      });
    }

    const row = {
      _id: id,
      refType: input.refType,
      refId: input.refId,
      ownerType: resolvedOwner.ownerType,
      ownerId: resolvedOwner.ownerId,
      stateKey: input.stateKey,
      stateSubKey,
      data: isAppPolicy && input.encInfo == null ? keepStoredBrowsers(input.data, existing) : input.data,
      // Derive from encInfo to avoid mismatches that can lead to corrupted reads.
      encrypted: input.encInfo != null,
      encInfo: input.encInfo ?? null,
    } as any;
    const familyAppData = isFamilyAppData(row.ownerType, row.refType, row.stateKey);

    // One key, one write: the first device to store it wins, and a later one gets that row back.
    if (input.onlyIfAbsent) {
      const created = await this.repo.insertIfAbsent(row);
      const entry = await this.repo.findById(id);
      if (created && familyAppData) this.notifyFamilyAppData(row.ownerId, {...row, stateSubKey});
      return {entry, created};
    }

    // App policy is a device setting: its version moves in the same transaction (DCP-5).
    const saved = deviceSettingsOwner
      ? await this.repo.upsert(row, {bumpDeviceSettingsFor: deviceSettingsOwner})
      : await this.repo.upsert(row);
    if (deviceSettingsOwner) this.notifyDeviceSettings([deviceSettingsOwner]);
    if (familyAppData) this.notifyFamilyAppData(row.ownerId, {...row, stateSubKey});

    /**
     * Tell the child's device a parent just changed app protections.
     *
     * Usage limits travel through `/user/options/update`, which already broadcasts
     * `userOptionsUpdate`. App protections travel through here instead, and this
     * path broadcast nothing at all — so half a parent's control surface reached
     * the phone only when something else happened to trigger a rule push.
     *
     * Addressed to `resolvedOwner.ownerId`, NOT the caller: the row belongs to the
     * child and the writer is their parent, so broadcasting to the current user
     * would notify the wrong device entirely.
     *
     * Payload is deliberately empty — it is a nudge to recompile, not a carrier.
     * The policy itself stays encrypted and is read back through the normal path.
     */
    if (input.refType === 'device-guard' && input.stateKey === 'appPolicy') {
      this.sseManager.broadcastToUser(resolvedOwner.ownerId, 'deviceGuardPolicyUpdate', {}).catch((e) => {
        // Best-effort, exactly like broadcastUserSettingsRefresh: the write already
        // succeeded and a missed nudge costs latency, not correctness.
        console.warn('deviceGuardPolicyUpdate broadcast failed', e);
      });
    }

    return {entry: saved};
  }

  /**
   * Which of `refIds` the caller may read.
   *
   * Deliberately reuses the same per-ref check as the single-ref path rather
   * than reimplementing it as one batched query: the scalar check spans owner,
   * direct grants, parent-collection inheritance and admin-over-managed, and a
   * second implementation that drifts from it is a permission bypass. The win
   * being chased here is HTTP round trips (32 -> 1), not server-side queries, so
   * bounded concurrency is enough. Revisit only with a test proving set equality
   * against `assertCanAccessRef`.
   *
   * Filters rather than throws. A batch read must not let one stale or deleted
   * id fail the whole request — callers already treat a missing row as absent.
   */
  private async filterAccessibleRefIds(
    ctx: RequestContext,
    refType: string,
    refIds: string[],
    ownerType?: 'user' | 'account',
  ): Promise<string[]> {
    const allowed: string[] = [];

    for (let i = 0; i < refIds.length; i += ACCESS_CHECK_CONCURRENCY) {
      const slice = refIds.slice(i, i + ACCESS_CHECK_CONCURRENCY);
      const results = await Promise.all(
        slice.map(async (refId) => {
          try {
            await this.assertCanAccessRef(ctx, refType, refId, ownerType);
            return refId;
          } catch {
            return null;
          }
        }),
      );
      for (const refId of results) {
        if (refId) allowed.push(refId);
      }
    }

    return allowed;
  }

  async list(
    ctx: RequestContext,
    ownerType: 'user' | 'account',
    input: {
      refType: string;
      refId?: string;
      refIds?: string[];
      stateKey?: string;
      stateSubKey?: string | null;
      stateSubKeyGte?: string;
      stateSubKeyLte?: string;
      limit?: number;
      cursorUpdatedAt?: string;
      cursorRefId?: string;
      cursorStateSubKey?: string;
      ownerId?: string;
    },
  ) {
    // Resolve the owner before touching refs so an invalid ownerId fails fast and
    // a batch can never report which refIds exist to a caller who is not a valid
    // owner in the first place.
    const resolvedOwner = await this.resolveOwner(ctx, ownerType, input.ownerId);

    if (Array.isArray(input.refIds)) {
      const requestedRefIds = Array.from(new Set(input.refIds.filter((refId) => !!refId))).slice(0, MAX_BATCH_REFS);
      if (requestedRefIds.length === 0) return {entries: []};

      const refIds = await this.filterAccessibleRefIds(ctx, input.refType, requestedRefIds, ownerType);
      if (refIds.length === 0) return {entries: []};

      const limit = Math.max(1, Math.min(MAX_BATCH_LIMIT, input.limit ?? MAX_BATCH_LIMIT));
      const entries = await this.repo.listByRefs({
        refType: input.refType,
        refIds,
        ownerType: resolvedOwner.ownerType,
        ownerId: resolvedOwner.ownerId,
        stateKey: input.stateKey,
        stateSubKey: input.stateSubKey ?? undefined,
        stateSubKeyGte: input.stateSubKeyGte,
        stateSubKeyLte: input.stateSubKeyLte,
        limit,
        cursorRefId: input.cursorRefId,
        cursorStateSubKey: input.cursorStateSubKey,
      });

      const last = entries.length === limit ? entries[entries.length - 1] : undefined;
      return {
        entries,
        nextCursorRefId: last?.refId,
        nextCursorStateSubKey: last?.stateSubKey,
      };
    }

    if (!input.refId) throw new Error('RefState list: refId or refIds required');
    await this.assertCanAccessRef(ctx, input.refType, input.refId, ownerType);

    const limit = Math.max(1, Math.min(MAX_LIMIT, input.limit ?? DEFAULT_LIMIT));
    const cursorUpdatedAt = input.cursorUpdatedAt ? new Date(input.cursorUpdatedAt) : undefined;

    const entries = await this.repo.listByRef({
      refType: input.refType,
      refId: input.refId,
      ownerType: resolvedOwner.ownerType,
      ownerId: resolvedOwner.ownerId,
      stateKey: input.stateKey,
      stateSubKey: input.stateSubKey ?? undefined,
      stateSubKeyGte: input.stateSubKeyGte,
      stateSubKeyLte: input.stateSubKeyLte,
      limit,
      cursorUpdatedAt,
    });

    const nextCursorUpdatedAt = entries.length === limit ? entries[entries.length - 1]?.updatedAt : undefined;
    return {
      entries,
      nextCursorUpdatedAt: nextCursorUpdatedAt ? nextCursorUpdatedAt.toISOString() : undefined,
    };
  }

  async delete(
    ctx: RequestContext,
    ownerType: 'user' | 'account',
    input: {
      refType: string;
      refId: string;
      stateKey: string;
      stateSubKey?: string | null;
      ownerId?: string;
    },
  ) {
    await this.assertCanAccessRef(ctx, input.refType, input.refId, ownerType);

    /**
     * The delete half of the `appPolicy` gate in `upsert` (DCP-2).
     *
     * Deleting your own user-scoped row is always allowed, so without this a child could delete
     * their own app policy and a missing policy compiles as "nothing blocked"; or delete their
     * device's `provisioning` row, which unlinks it on the parent's page. `/companion/devices/remove`
     * is the parent's way to do the second, and it is already admin-only.
     */
    if (input.refType === 'device-guard' && (input.stateKey === 'appPolicy' || input.stateKey === 'provisioning')) {
      if (!(await ctx.isAdmin())) {
        throw new Error('Only a guardian can remove app protections or a linked device');
      }
    }
    // Deleting the phone's app-time report would let the computer count none of the phone's time
    // (DCP-27). Removing a device deletes it, from a guardian.
    if (input.refType === 'device-guard' && input.refId === USAGE_REF_ID && input.stateKey === USAGE_REPORT_STATE) {
      if (!(await ctx.isAdmin())) {
        throw new Error('Only a guardian can remove an app-time report');
      }
    }

    // The delete half of the family chat rule in `upsert`: your own message, or any as a guardian.
    if (input.refType === 'item' && input.stateKey === HELPER_FAMILY_CHAT_STATE_KEY) {
      if (!this.isOwnFamilyChatMessage(ctx, input.stateSubKey) && !(await ctx.isAdmin())) {
        throw new Error('Only its author or a guardian can delete a family chat message');
      }
    }

    if (input.refType === 'item' && input.stateKey === 'task_assignment') {
      const hasEdit = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, input.refId);
      if (!hasEdit) {
        throw new Error('No permission to change task assignment');
      }
    }

    const allowUserOwnerOverrideInAccount =
      input.refType === 'item' && input.stateKey === 'task_assignment' && ownerType === 'user';

    const resolvedOwner = await this.resolveOwnerForWrite(ctx, ownerType, input, {
      allowUserOwnerOverrideInAccount,
    });
    const stateSubKey = input.stateSubKey ?? '';

    // Deleting the app policy is a device settings change too (DCP-5). Devices keep their sealed
    // app blocks when the policy is absent, so this lifts nothing on its own.
    const deviceSettingsOwner =
      input.refType === 'device-guard' && input.stateKey === 'appPolicy' && resolvedOwner.ownerType === 'user'
        ? resolvedOwner.ownerId
        : undefined;
    const target = {
      refType: input.refType,
      refId: input.refId,
      ownerType: resolvedOwner.ownerType,
      ownerId: resolvedOwner.ownerId,
      stateKey: input.stateKey,
      stateSubKey,
    };
    const deletedCount = deviceSettingsOwner
      ? await this.repo.deleteOne(target, {bumpDeviceSettingsFor: deviceSettingsOwner})
      : await this.repo.deleteOne(target);
    if (deviceSettingsOwner && deletedCount > 0) this.notifyDeviceSettings([deviceSettingsOwner]);
    if (deletedCount > 0 && isFamilyAppData(target.ownerType, target.refType, target.stateKey)) {
      this.notifyFamilyAppData(target.ownerId, target);
    }
    return {deletedCount};
  }
}
