import {UserSessionRepo} from '@/db/user_session.repo';
import {recordSecurityEvent, SECURITY_EVENT_TYPES} from '@/services/security_event.service';
import {getKeyValueStore} from '@/base/runtime.factory';
import {config} from '@/config';
import crypto from 'crypto';

const CACHE_PREFIX = 'usess:';
const CUTOFF_CACHE_PREFIX = 'usess:cut:';
const CACHE_TTL_SEC = 60; // revocation takes effect within this window
const TOUCH_INTERVAL_MS = 60 * 60 * 1000; // lastSeenAt write throttle

const SSE_TICKET_PREFIX = 'sset:';
const SSE_TICKET_TTL_SEC = 60;

// The session check sits on the hot path of every authenticated request, and
// ioredis has no command timeout — a black-holed redis would otherwise leave
// the check's promise pending forever (fail-open never fires on a hang).
const REDIS_CHECK_TIMEOUT_MS = 250;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`redis op timed out after ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export type SessionEnforcementMode = 'off' | 'log' | 'enforce';

const REFUSAL_RECORD_INTERVAL_MS = 60 * 60 * 1000;
const REFUSAL_RECORD_KEYS_MAX = 10_000;
const refusalRecordedAt = new Map<string, number>();

/**
 * Whether this server hasn't recorded a refusal of this sign-in in the last hour. Per server
 * instance, so production's two record at most twice an hour each; the map is cleared when full.
 */
export function firstRefusalThisHour(key: string, now = Date.now()): boolean {
  const last = refusalRecordedAt.get(key);
  if (last !== undefined && now - last < REFUSAL_RECORD_INTERVAL_MS) return false;
  if (refusalRecordedAt.size >= REFUSAL_RECORD_KEYS_MAX) refusalRecordedAt.clear();
  refusalRecordedAt.set(key, now);
  return true;
}

/**
 * Server-side registry for the sessionId claim already present in every JWT.
 *
 * Sessions never expire on their own — users stay signed in indefinitely.
 * A session only ends when explicitly revoked (signout, password change,
 * admin/parent action). Tokens issued before this table existed are lazily
 * adopted on first authenticated request, so legacy clients keep working
 * and become revocable.
 *
 * The check is designed to fail OPEN: an outage in Redis or the DB must
 * degrade to "allow" rather than 401-ing the whole user base.
 */
export class SessionService {
  private static _staticInstance: SessionService | null = null;
  static get instance(): SessionService {
    if (!this._staticInstance) this._staticInstance = new SessionService();
    return this._staticInstance;
  }

  constructor(private sessionRepo: UserSessionRepo = new UserSessionRepo()) {}

  get mode(): SessionEnforcementMode {
    return config.sessionEnforcement as SessionEnforcementMode;
  }

  /**
   * Whether a sign-in ended for this reason is refused now, or only recorded (SEC-7 step 3). A page
   * offers Sign out only when it is refused, so the button never says it did what it didn't.
   */
  refusesEnded(reason: string): boolean {
    const mode = this.mode;
    return mode === 'enforce' || (mode === 'log' && config.sessionEnforcementReasons.includes(reason));
  }

  /**
   * Single chokepoint for "is this signature-valid authInfo still allowed?".
   * Applies the enforcement mode: returns {ok:false} in 'enforce' mode for a
   * revoked session; 'log' mode logs and allows. EVERY path that accepts or
   * exchanges a token must call this (header/cookie middleware, tokenLogin,
   * SSE tickets) — do not reimplement per route.
   *
   * **Device-agent tokens are the exception, and enforce in every mode.** A parent
   * pressing "Remove device" has to actually disconnect it, and under the default
   * `log` mode revocation is recorded and then ignored — the button would lie. This
   * is also the credential that most needs real revocation: `_createCompanionToken`
   * mints it with `expAtSec: null`, it never rotates, and it lives on a child's
   * machine.
   *
   * Scoped rather than flipping SESSION_ENFORCEMENT globally, deliberately. Every
   * signout and password change since the registry shipped has written a `revokedAt`
   * that has never had a consequence, so the size of the still-in-use-but-revoked
   * population is unknowable from here — and `checkSession` fails OPEN, meaning a
   * global flip's failure mode is safe while its success mode is the risk. That is
   * the worst possible shape for a rollout nobody can rehearse, and it is not
   * something to discover while shipping one button. This branch is a strict subset
   * of `enforce`, so it becomes a no-op the day the global flip does happen.
   *
   * Costs one cached lookup per device-agent request even under `off` — where `off`
   * otherwise means "touch neither redis nor the DB". Negligible against a heartbeat
   * that idles at ten minutes, but an operator who set `off` to shed load should know.
   */
  async verifyAuthInfoSession(
    authInfo: {sessionId?: string; userId?: string; accountId?: string; scope?: string; iat?: number} | undefined,
    info: {appType?: string; appVersion?: string; clientId?: string; context?: string; adopt?: boolean} = {},
  ): Promise<{ok: boolean; reason?: string}> {
    const mode = this.mode;
    if (!authInfo?.userId) return {ok: true};
    const deviceAgent = authInfo.scope === 'device-agent';
    if (mode === 'off' && !deviceAgent) return {ok: true};
    // A token that names no session is checked against the person's cutoff alone (SEC-7 step 4);
    // it used to pass outright.
    const check = authInfo.sessionId
      ? await this.checkSession(authInfo.sessionId, authInfo.userId, {
          accountId: authInfo.accountId,
          appType: info.appType,
          clientId: info.clientId,
          adopt: info.adopt,
          issuedAtSec: deviceAgent ? undefined : authInfo.iat,
        })
      : await this.checkCutoff(authInfo.userId, authInfo.iat);
    if (!check.ok) {
      // A reason on SESSION_ENFORCEMENT_REASONS is enforced while the mode is still `log` (SEC-7).
      const reasonEnforced =
        mode === 'log' && !!check.reason && config.sessionEnforcementReasons.includes(check.reason);
      const enforced = mode === 'enforce' || deviceAgent || reasonEnforced;
      // The ledger shows whether any app keeps using a sign-in after it was ended on purpose, by
      // reason and app version, before a reason is enforced. Ids and codes only, never the token.
      // An enforced refusal always alerts, and a child's device kept signed in sends every request
      // with the ended sign-in, so that one is recorded once an hour per sign-in (SEC-7 step 8).
      const sessionKey = `${authInfo.userId}:${authInfo.sessionId || `iat:${authInfo.iat}`}`;
      if (!enforced || firstRefusalThisHour(sessionKey))
        recordSecurityEvent({
          eventType: enforced ? SECURITY_EVENT_TYPES.AUTH_SESSION_REVOKED_USE : SECURITY_EVENT_TYPES.AUTHZ_WOULD_REFUSE,
          severity: 'warn',
          route: info.context || null,
          actorUserId: authInfo.userId || null,
          actorAccountId: authInfo.accountId || null,
          detail: {
            setting: 'SESSION_ENFORCEMENT',
            reason: check.reason || 'revoked',
            appType: info.appType,
            appVersion: info.appVersion,
            feature: deviceAgent ? 'device-agent' : 'user',
          },
        });
      if (enforced) {
        if (!deviceAgent && info.appType) {
          // SEC-7 step 8, D3: the parents hear once which of a child's devices needs a parent to
          // sign in. Loaded only here, and relative, so the session check doesn't load it at boot.
          const {alertSignInEnded} = require('./signInEndedAlert');
          alertSignInEnded({
            userId: authInfo.userId,
            sessionId: authInfo.sessionId,
            reason: check.reason,
            appType: info.appType,
            clientId: info.clientId,
          }).catch((error: unknown) => console.warn('[session] sign-in ended alert failed', error));
        }
        console.warn('SessionRevoked:', authInfo.sessionId, info.context || '');
        return {ok: false, reason: check.reason};
      }
      console.warn('[session] log-only: would reject revoked session', authInfo.sessionId, info.context || '');
    }
    return {ok: true};
  }

  /**
   * Whether the registry holds this token's session, for the same person (SEC-2). Only for a token
   * a previous sign-in secret verified: one this server signed names a session it made. Revocation
   * is still `verifyAuthInfoSession`'s. Fails open, like `checkSession`.
   */
  async checkKnownSession(authInfo: {
    sessionId?: string;
    userId?: string;
  }): Promise<{ok: boolean; reason?: 'no_session' | 'other_user'}> {
    if (!authInfo?.sessionId || !authInfo?.userId) return {ok: false, reason: 'no_session'};
    try {
      const session = await this.sessionRepo.findById(authInfo.sessionId);
      if (!session) return {ok: false, reason: 'no_session'};
      if (session.userId !== authInfo.userId) return {ok: false, reason: 'other_user'};
      return {ok: true};
    } catch (e) {
      console.error('[session] known-session check failed (allowing request)', e);
      return {ok: true};
    }
  }

  /**
   * Verifies the session behind a signature-valid token is not revoked,
   * lazily adopting unknown sessions (unless `adopt` is false) and throttling lastSeenAt updates.
   * Returns {ok:false} only for sessions explicitly marked revoked.
   */
  async checkSession(
    sessionId: string,
    userId: string,
    info: {accountId?: string; appType?: string; clientId?: string; adopt?: boolean; issuedAtSec?: number} = {},
  ): Promise<{ok: boolean; reason?: string}> {
    try {
      const redis = getKeyValueStore();
      const cacheKey = CACHE_PREFIX + sessionId;

      const cached = await withTimeout(redis.get(cacheKey), REDIS_CHECK_TIMEOUT_MS);
      if (cached === 'ok') return {ok: true};
      // `revoked:<reason>`, so a removed device still hears why from the cache; `revoked` is the old form.
      if (cached === 'revoked' || cached?.startsWith('revoked:')) {
        return {ok: false, reason: cached.slice('revoked:'.length) || 'revoked'};
      }

      const session = await this.sessionRepo.findById(sessionId);

      if (!session) {
        // A previous-secret token's session is never adopted (SEC-2, `checkPreviousSecretToken`).
        if (info.adopt === false) return {ok: true};
        // Issued before the person's sign-ins were all ended: ended too, and never adopted (SEC-7).
        const cut = await this.checkCutoff(userId, info.issuedAtSec);
        if (!cut.ok) {
          await redis.set(cacheKey, `revoked:${cut.reason}`, 'EX', CACHE_TTL_SEC);
          return cut;
        }
        // Lazy adoption: token predates the session registry (or first use).
        await this.sessionRepo.create({
          _id: sessionId,
          userId,
          accountId: info.accountId || null,
          appType: info.appType || null,
          clientId: info.clientId || null,
        });
        await redis.set(cacheKey, 'ok', 'EX', CACHE_TTL_SEC);
        return {ok: true};
      }

      if (session.revokedAt) {
        const reason = session.revokedReason || 'revoked';
        await redis.set(cacheKey, `revoked:${reason}`, 'EX', CACHE_TTL_SEC);
        return {ok: false, reason};
      }

      const lastSeen = session.lastSeenAt ? new Date(session.lastSeenAt).getTime() : 0;
      if (Date.now() - lastSeen > TOUCH_INTERVAL_MS) {
        this.sessionRepo.touch(sessionId).catch((e) => console.error('[session] touch failed', e));
      }
      await redis.set(cacheKey, 'ok', 'EX', CACHE_TTL_SEC);
      return {ok: true};
    } catch (e) {
      // Fail open: infrastructure trouble must not sign everyone out.
      console.error('[session] check failed (allowing request)', e);
      return {ok: true};
    }
  }

  /**
   * Is this device still removed: the sign-in was ended, and the device has not been linked to the family
   * again since? A computer keeps its device id when it is linked again, and the token of the link before
   * stays in the child's folder.
   */
  async deviceStaysRemoved(sessionId: string | undefined, deviceId: string): Promise<boolean> {
    if (!sessionId) return false;
    const session = await this.sessionRepo.findById(sessionId);
    if (!session?.revokedAt || !session.userId) return false;
    return !(await this.sessionRepo.clientLiveInFamilySince(
      session.userId,
      `cmp_${deviceId}`,
      new Date(session.revokedAt),
    ));
  }

  async revokeSession(sessionId: string, reason: string) {
    await this.sessionRepo.revoke(sessionId, reason);
    await this.invalidateCache([sessionId], reason);
  }

  /**
   * Cuts one device off: revokes every live session recorded against its client id.
   *
   * Not `revokeAllForUser` — that would sign the child out on every device they own in
   * order to remove one of them. The client id is the key because both Companion
   * platforms send `tsclientid: cmp_<deviceId>` and the registry records it on the row.
   */
  async revokeForClient(userId: string, clientId: string, reason: string): Promise<number> {
    const revoked = await this.sessionRepo.revokeByClientId(userId, clientId, reason);
    const ids = (revoked || []).map((row: any) => (typeof row === 'string' ? row : row._id)).filter(Boolean);
    await this.invalidateCache(ids, reason);
    return ids.length;
  }

  /**
   * Revokes all of a user's sessions, optionally sparing the current one, and records the time, so a
   * token issued before it that the registry never held counts as ended too (SEC-7 step 4). The
   * spared session is held and not revoked, so the cutoff never reaches it.
   */
  async revokeAllForUser(userId: string, reason: string, exceptSessionId?: string) {
    const revoked = await this.sessionRepo.revokeAllForUser(userId, reason, exceptSessionId);
    const ids = (revoked || []).map((row: any) => (typeof row === 'string' ? row : row._id));
    try {
      // Whole seconds, as a token's `iat` is: a token made later in this same second still passes.
      await this.sessionRepo.setCutoff(userId, Math.floor(Date.now() / 1000), reason);
      await getKeyValueStore().del(CUTOFF_CACHE_PREFIX + userId);
    } catch (e) {
      console.error('[session] recording the cutoff failed', e);
    }
    await this.invalidateCache(ids, reason);
    return ids.length;
  }

  /**
   * Whether a token issued at `issuedAtSec` came before the person's sign-ins were last all ended
   * (SEC-7 step 4). Only for a token whose session the registry doesn't hold, or that names none.
   * Fails open, and passes a token with no `iat`.
   */
  async checkCutoff(userId: string, issuedAtSec: number | undefined): Promise<{ok: boolean; reason?: string}> {
    if (typeof issuedAtSec !== 'number') return {ok: true};
    try {
      const store = getKeyValueStore();
      const cacheKey = CUTOFF_CACHE_PREFIX + userId;
      let cached = await withTimeout(store.get(cacheKey), REDIS_CHECK_TIMEOUT_MS);
      if (cached == null) {
        const cut = await this.sessionRepo.findCutoff(userId);
        cached = cut ? `${cut.validAfterSec}:${cut.reason}` : 'none';
        await store.set(cacheKey, cached, 'EX', CACHE_TTL_SEC);
      }
      if (cached === 'none') return {ok: true};
      const at = cached.indexOf(':');
      const validAfterSec = Number(cached.slice(0, at));
      return issuedAtSec < validAfterSec ? {ok: false, reason: cached.slice(at + 1)} : {ok: true};
    } catch (e) {
      console.error('[session] cutoff check failed (allowing request)', e);
      return {ok: true};
    }
  }

  /**
   * One-time short-lived ticket so EventSource connections don't put
   * long-lived JWTs in URLs (which get logged by proxies and morgan).
   */
  async createSseTicket(authInfo: {userId: string; accountId?: string; sessionId?: string}): Promise<string> {
    const ticket = crypto.randomBytes(24).toString('base64url');
    await getKeyValueStore().set(
      SSE_TICKET_PREFIX + ticket,
      JSON.stringify({userId: authInfo.userId, accountId: authInfo.accountId, sessionId: authInfo.sessionId}),
      'EX',
      SSE_TICKET_TTL_SEC,
    );
    return ticket;
  }

  async consumeSseTicket(ticket: unknown): Promise<{userId: string; accountId?: string; sessionId?: string} | null> {
    if (typeof ticket !== 'string' || !ticket) return null;
    try {
      const redis = getKeyValueStore();
      const key = SSE_TICKET_PREFIX + ticket;
      const value = await redis.get(key);
      if (!value) return null;
      // DEL's return value makes single-use atomic: under concurrent
      // consumption of the same ticket, only one caller sees deleted === 1.
      const deleted = await redis.del(key);
      if (deleted !== 1) return null;
      return JSON.parse(value);
    } catch (e) {
      console.error('[session] sse ticket consume failed', e);
      return null;
    }
  }

  private async invalidateCache(sessionIds: string[], reason = 'revoked') {
    if (!sessionIds.length) return;
    try {
      const redis = getKeyValueStore();
      const pipeline = redis.pipeline();
      for (const id of sessionIds) {
        // With the reason: a removed device must hear "removed" from the cache too (HAT-178).
        pipeline.set(CACHE_PREFIX + id, `revoked:${reason}`, 'EX', CACHE_TTL_SEC);
      }
      await pipeline.exec();
    } catch (e) {
      // Cache entries expire within CACHE_TTL_SEC anyway.
      console.error('[session] cache invalidation failed', e);
    }
  }
}
