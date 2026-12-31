import jsonwebtoken, {sign} from 'jsonwebtoken';
import {createHmac} from 'crypto';
import {Request, Response} from 'express';

import {config} from '@/config';
import {HttpException} from '@/exceptions/HttpException';
import {v4 as uuidv4} from 'uuid';
import User from 'tset-sharedlib/schemas/public/User';
import {isPolicyLockedUser} from 'tset-sharedlib/restrictions/restrictionState.utils';
import {RequestContext} from '@/base/request_context';

import {promisify} from 'util';
import {DataStoredInToken, type TempTokenType} from '@/interfaces/auth.interface';
import {SessionService} from '@/services/session.service';
import {signDeviceRemoved} from '@/services/companion_signing';
import {recordSecurityEvent, SECURITY_EVENT_TYPES} from '@/services/security_event.service';
import {refuseOrRecord} from '@/utils/access_enforcement';
import {checkUnencryptedWrite, unencryptedWriteOf, UNENCRYPTED_WRITE_MESSAGE} from '@/utils/unencrypted_writes';
import {enforcementMode} from '@/services/enforcement_switch';
import {getKeyValueStore} from '@/base/runtime.factory';
import {TokenData} from 'tset-sharedlib/api/api-types';
import {UserView} from 'tset-sharedlib/types';

const jwtAccessTokenSecret = config.jwtAccessTokenSecret;

// Verification key-ring: the primary signing secret first, then any verify-only
// fallbacks (previous secrets kept across a rotation). Deduped, empties dropped.
// Signing always uses jwtAccessTokenSecret (the primary); we only accept the
// others when validating existing tokens so a secret rotation never strands the
// non-expiring tokens already in the wild.
const jwtVerificationSecrets: string[] = [jwtAccessTokenSecret, ...config.jwtAccessTokenSecretsPrevious].filter(
  (secret, index, all) => !!secret && all.indexOf(secret) === index,
);

/**
 * The signed statement a removed computer's administrator service acts on (S3). Never in the way of
 * the answer itself: a Companion that hears `AuthDeviceRemoved` alone still stands down.
 */
async function removalStatement(
  message: string,
  authInfo: DataStoredInToken,
): Promise<{deviceRemoved?: {message: string; signature: string}}> {
  if (message !== 'AuthDeviceRemoved' || !authInfo.deviceId) return {};
  try {
    // Linked again, the old link's token gets nothing signed: it would take the new link's rules off.
    if (!(await SessionService.instance.deviceStaysRemoved(authInfo.sessionId, authInfo.deviceId))) return {};
    const deviceRemoved = signDeviceRemoved({deviceId: authInfo.deviceId, nowMs: Date.now()});
    return deviceRemoved ? {deviceRemoved} : {};
  } catch (error) {
    console.error('AuthDeviceRemoved: could not sign the removal', error);
    return {};
  }
}

/**
 * Callback-style JWT verify that tries each secret in the ring, first match wins.
 * Falls back to the last error only if every secret rejects the token.
 * `viaPrevious` is true when only a previous secret verified it (see `checkPreviousSecretToken`).
 */
export function verifyWithRing(
  token: string,
  callback: (err: any, decoded?: any, viaPrevious?: boolean) => void,
): void {
  const tryAt = (index: number): void => {
    // Expiry is judged below, after the secret: a sign-in's own expiry holds only while TOKEN_EXPIRY is on.
    jsonwebtoken.verify(token, jwtVerificationSecrets[index], {ignoreExpiration: true}, (err, decoded) => {
      if (!err) {
        if (isPastItsLife(decoded)) {
          // Judged after the secret, so `signInExpired` is trusted: a sign-in, not a five-minute token.
          const expired = new jsonwebtoken.TokenExpiredError('jwt expired', new Date((decoded as any).exp * 1000));
          return callback(Object.assign(expired, {signInExpired: !isTemporaryToken(decoded as DataStoredInToken)}));
        }
        return callback(null, decoded, index > 0);
      }
      if (index + 1 < jwtVerificationSecrets.length) return tryAt(index + 1);
      return callback(err);
    });
  };
  tryAt(0);
}

/**
 * A temporary token always expires (SEC-16). A sign-in carries an `exp` only when it was made while
 * TOKEN_EXPIRY was on, for an app that renews it, and it is held to it only while TOKEN_EXPIRY is
 * still on: turning it off brings those sign-ins back (SEC-7 step 6).
 */
function isPastItsLife(decoded: any): boolean {
  if (typeof decoded?.exp !== 'number' || decoded.exp > Date.now() / 1000) return false;
  return isTemporaryToken(decoded) || config.tokenExpiry === 'on';
}

const jwtverify = promisify((arg: string, callback) => verifyWithRing(arg, callback));

/**
 * Verify with the primary secret only. A temporary authorization lives five minutes
 * (`_createTempToken`), so none made before a change of secret is still good, and one made with
 * a previous secret, which on Kindredly Personal anyone could read, is refused at once (SEC-2).
 */
const jwtverifyPrimary = (token: string): Promise<any> =>
  new Promise((resolve, reject) =>
    jsonwebtoken.verify(token, jwtAccessTokenSecret, (err, decoded) => (err ? reject(err) : resolve(decoded))),
  );

/**
 * A token that only a previous sign-in secret verifies passes only for a sign-in this server
 * already holds, for the same person (SEC-2). Kindredly Personal shipped with a sign-in secret
 * anyone can read in its source, so once it moves to its own secret, the old one is kept only so
 * devices already signed in stay signed in; a token someone made with it for a new session, or for
 * another person's session, is refused. Under `PREVIOUS_JWT_SECRET_CHECK`, which starts record-only.
 *
 * Such a session is never adopted into the registry, so a made-up one can't become known by being used.
 * True when the caller must refuse.
 */
const HANDOFF_USED_PREFIX = 'kindredly:handoff-used:';

/**
 * Why `/auth/tokenLogin` won't exchange this token for a new sign-in and the stored copies, or null
 * (SEC-16). It exchanges a sign-in, and a desktop handoff once while it is fresh: the desktop app
 * signs in with the handoff the extension hands it (`electronDesktopAuth.ts`).
 * - A Companion token, read off a child's computer, would otherwise become a full sign-in, and a
 *   parent's override a permanent one. No app sends either here, so both are refused at once.
 * - An expired five-minute token made before they carried `exp` is refused at once too.
 * - A handoff used twice is under `TEMP_TOKEN_CHECK`, which starts record-only.
 */
export async function tokenLoginRefusal(
  authInfo: DataStoredInToken,
  req?: Request | null,
): Promise<'device_agent' | 'override' | 'expired' | 'handoff_reused' | null> {
  const refuse = (reason: 'device_agent' | 'override' | 'expired') => {
    recordSecurityEvent({
      eventType: SECURITY_EVENT_TYPES.AUTHZ_REFUSED,
      severity: 'warn',
      ip: req?.ip,
      route: '/auth/tokenLogin',
      actorUserId: authInfo?.userId || null,
      actorAccountId: authInfo?.accountId || null,
      detail: {reason},
    });
    return reason;
  };
  if (authInfo?.scope === 'device-agent') return refuse('device_agent');
  if (authInfo?.typ === 'override') return refuse('override');
  if (!isTemporaryToken(authInfo)) return null;
  if (typeof authInfo.expAtSec === 'number' && authInfo.expAtSec < Date.now() / 1000) return refuse('expired');
  let firstUse = true;
  try {
    firstUse = await getKeyValueStore().setIfAbsent(
      HANDOFF_USED_PREFIX + authInfo.sessionId,
      '1',
      TEMP_TOKEN_LIFETIME_SEC * 2,
    );
  } catch {
    // Fail open, like the session registry: an outage must not stop the desktop app signing in.
  }
  if (firstUse) return null;
  return refuseOrRecord('TEMP_TOKEN_CHECK', {req, route: '/auth/tokenLogin', reason: 'handoff_reused'})
    ? 'handoff_reused'
    : null;
}

export async function checkPreviousSecretToken(
  authInfo: DataStoredInToken,
  input: {req?: Request | null; route: string},
): Promise<boolean> {
  const known = await SessionService.instance.checkKnownSession(authInfo);
  if (known.ok) return false;
  return refuseOrRecord('PREVIOUS_JWT_SECRET_CHECK', {
    req: input.req,
    route: input.route,
    reason: known.reason || 'no_session',
    detail: {feature: authInfo?.scope || 'user'},
  });
}

/**
 * Admin console tokens are signed with their own secret, made from the JWT secret and the admin
 * password together (HAT-529, docs/guides/admin-lockdown.md). A leaked JWT secret alone can't
 * mint one, and changing the admin password signs every admin session out: they sit outside the
 * user_session registry, so that is the only way to revoke one.
 */
function adminTokenSecret(): string {
  return createHmac('sha256', jwtAccessTokenSecret)
    .update(`admin-console:${config.adminConsolePassword || ''}`)
    .digest('hex');
}

/** An admin token lives two hours; the console refreshes it while in use, up to 12 hours from sign-in. */
export const ADMIN_TOKEN_LIFETIME = '2h';
export const ADMIN_SESSION_MAX_MS = 12 * 60 * 60 * 1000;

/** True once a session is past 12 hours from its sign-in, or carries no sign-in time at all. */
export function adminSessionTooOld(authInfo: {authAt?: number} | null | undefined, nowMs = Date.now()): boolean {
  const authAt = Number(authInfo?.authAt);
  return !Number.isFinite(authAt) || nowMs - authAt > ADMIN_SESSION_MAX_MS;
}

function headerValue(req: any, name: string): string | undefined {
  const value = req?.headers?.[name];
  const normalized = Array.isArray(value) ? value[0] : value;
  return normalized ? String(normalized) : undefined;
}

export function removeNullFields(obj: any, seen = new WeakSet()): any {
  if (!obj || typeof obj !== 'object') return obj;

  // Preserve Date objects, RegExp, and other built-in objects
  if (obj instanceof Date || obj instanceof RegExp || obj instanceof Buffer) {
    return obj;
  }

  // Detect circular references
  if (seen.has(obj)) return obj;
  seen.add(obj);

  if (Array.isArray(obj)) {
    return obj.filter((item) => item !== null && item !== undefined).map((item) => removeNullFields(item, seen));
  }

  // For objects, use faster approach with direct property assignment
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined) {
      result[key] = typeof value === 'object' && value !== null ? removeNullFields(value, seen) : value;
    }
  }

  return result;
}

export interface TRequest extends Request {
  ctx?: RequestContext;
  authInfo?: any;
  errorInfo?: Record<string, any>;
}
export interface TErrorInfo {
  message: string;
  status: number;
  details?: any;
}

export const authenticateJWTHelper = (req: TRequest): Promise<TRequest> => {
  return new Promise((resolve, reject) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      // No credentials → fail auth. Previously this resolved (without a return),
      // so a header-less request passed as "authenticated" with no authInfo —
      // an auth bypass for any caller that gates access on this helper.
      return reject({message: 'AuthTokenError', status: 401} as TErrorInfo);
    }
    const token = authHeader.split(' ')[1];

    jwtverify(token)
      .then(async (authInfo) => {
        req.authInfo = authInfo;
        try {
          const ctx = RequestContext.instance(req);
          await ctx.verifyUserExists();
          req.ctx = ctx;
          resolve(req);
        } catch (e) {
          console.error('AuthUserError:', e);
          return reject({message: 'AuthUserError', status: 401} as TErrorInfo);
        }
      })
      .catch((err) => {
        console.error('AuthTokenError:', err);
        return reject({message: 'AuthTokenError', status: 401} as TErrorInfo);
      });
  });
};

const getTokenFromRequest = (req: TRequest): string => {
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    const token = authHeader.split(' ')[1];
    return token;
  }
  return null;
};

/**
 * The user a request belongs to, or null — for callers that run BEFORE route-level auth.
 *
 * The rate limiter is mounted globally in app.ts, ahead of every route's `authenticateJWT`,
 * so `req.authInfo` does not exist yet when it needs to decide what to count the request
 * against. This verifies the signature rather than merely decoding it: an unverified decode
 * would let anyone mint a userId and hand themselves a fresh rate-limit budget per forged
 * id, which is strictly worse than keying on the address.
 *
 * Synchronous by necessity — the key is needed before the limiter runs — and cheap: one
 * HMAC verification, the same work `authenticateJWT` does moments later.
 *
 * Returns null for a missing, malformed, expired or forged token. A caller that gets null
 * must fall back to something it can trust, never to a value taken from the request.
 */
export function verifiedUserIdSync(req: any): string | null {
  // Guarded rather than assuming an Express-shaped request: this runs inside the rate
  // limiter, on every request, and a throw there would 500 the whole API.
  if (!req?.headers) return null;
  const token = getTokenFromRequest(req);
  if (!token) return null;
  for (const secret of jwtVerificationSecrets) {
    try {
      const decoded = jsonwebtoken.verify(token, secret) as any;
      const userId = decoded?.userId;
      return typeof userId === 'string' && userId ? userId : null;
    } catch {
      // Try the next key in the ring; a failure on all of them is an untrusted token.
    }
  }
  return null;
}

export const authenticateJWTWithToken = (req, res, next, token: string) => {
  if (token) {
    verifyWithRing(token, async (err, authInfo, viaPrevious) => {
      // A sign-in past its life (SEC-7 step 8) gets a real 401, as a revoked one does, so the app
      // goes to sign-in instead of failing each request. Only apps that renew hold one, and they read
      // a 401. A five-minute token keeps the 200 that older apps read.
      if (err?.signInExpired) {
        return res.status(401).json({success: false, message: 'AuthTokenExpired', status: 401});
      }
      if (err) {
        console.error('AuthTokenError:', err);
        return res.json({success: false, message: 'AuthTokenError', status: 401});
      }
      req.authInfo = authInfo;

      // Scoped tokens (Companion device-agent) are deny-by-default: only their
      // allowlisted endpoints, regardless of what else the user could do.
      const tokenScope = (authInfo as DataStoredInToken).scope;
      if (tokenScope && !DEVICE_AGENT_ALLOWED_PATHS.has(req.path)) {
        console.error('AuthScopeError:', tokenScope, req.path);
        return res.json({success: false, message: 'AuthScopeError', status: 401});
      }

      // A five-minute token is not a sign-in (SEC-16): a handoff is exchanged at /auth/tokenLogin and an
      // override rides in the body as `tempAuthToken`, below.
      if (
        isTemporaryToken(authInfo) &&
        refuseOrRecord('TEMP_TOKEN_CHECK', {
          req,
          route: req.path,
          reason: 'temporary_token',
          detail: {feature: (authInfo as DataStoredInToken).typ || 'untyped'},
        })
      ) {
        console.error('AuthTokenError: five-minute token used as a sign-in', req.path);
        return res.json({success: false, message: 'AuthTokenError', status: 401});
      }

      if (viaPrevious && (await checkPreviousSecretToken(authInfo as DataStoredInToken, {req, route: req.path}))) {
        // The same answer as a token that doesn't verify at all.
        console.error('AuthTokenError: previous-secret token for a session this server does not hold', req.path);
        return res.json({success: false, message: 'AuthTokenError', status: 401});
      }

      // Session revocation check (lazily adopts unknown sessions, fails open; never one a
      // previous secret signed).
      const sessionCheck = await SessionService.instance.verifyAuthInfoSession(authInfo as DataStoredInToken, {
        appType: headerValue(req, 'tsapptype'),
        appVersion: headerValue(req, 'tsappversion'),
        clientId: headerValue(req, 'tsclientid'),
        context: req.path,
        adopt: !viaPrevious,
      });
      if (!sessionCheck.ok) {
        // A revoked session gets its OWN message, distinct from a malformed or
        // unknown token. The Companion has to be able to tell "a parent removed this
        // device" from "auth is having a bad day": it already folds every
        // /Auth(Token|Scope)Error/ into one generic flag, and if it tore down its
        // provisioning on that, a single auth outage or key-ring rollover would
        // un-guard every family's computer at once. Only this exact string may ever
        // mean "stand down".
        //
        // `checkSession` returns ok:false ONLY for a session explicitly marked
        // revoked — every other failure, including redis and the database being
        // down, fails open. So reaching here already means revoked.
        //
        // `AuthDeviceRemoved` is narrower still: a parent pressed Remove device, the one revocation
        // only an admin can cause (`/companion/devices/remove`). A Companion that hears it stops
        // protecting the computer, which is what the parent asked for (HAT-178). Every other
        // revocation stays `AuthSessionRevoked`, which a Companion must never act on.
        const message = sessionCheck.reason === 'device_removed' ? 'AuthDeviceRemoved' : 'AuthSessionRevoked';
        // An app signs out only on an HTTP 401 (RemoteRequester.ts), so a revoked user token gets
        // one, or every installed app would sit signed in with every request failing (SEC-7). A
        // device-agent token keeps the 200 the Companion reads the body of (companionAgent.ts).
        if (tokenScope === 'device-agent') {
          return res.json({
            success: false,
            message,
            status: 401,
            ...(await removalStatement(message, authInfo as DataStoredInToken)),
          });
        }
        return res.status(401).json({success: false, message, status: 401});
      }

      try {
        let ctx: RequestContext = RequestContext.instance(req);
        await ctx.verifyUserExists();

        ctx.logClientActivity().catch((e) => console.error(e));
        await askForRenewalIfDue(req, res, ctx);

        // temp authorization allows for a user to be authorized for a limited time
        // (never for scoped tokens — no privilege elevation from a device agent)
        const tempAuthToken = tokenScope ? null : (req.body.tempAuthToken as {token: string; expAtSec: number});
        if (tempAuthToken) {
          try {
            const tempAuthInfo: any = (await jwtverifyPrimary(tempAuthToken.token)) as DataStoredInToken;

            if (tempAuthInfo && tempAuthInfo.expAtSec && tempAuthInfo.expAtSec >= Date.now() / 1000) {
              // The token's user must belong to the session's family, read before the acting user is
              // replaced. Any signed-in user can get a token for themself (`/auth/desktopHandoff/create`),
              // so without this an admin of one family, such as a child who made a second family,
              // would pass the admin checks of another (RVW-1).
              const sessionUser = await ctx.getCurrentUser();
              const tempAuthUser = await ctx.getUserById(tempAuthInfo.userId);
              if (!sessionUser?.accountId || !tempAuthUser || tempAuthUser.accountId !== sessionUser.accountId) {
                throw new Error('tempAuthToken is for a user outside this family');
              }
              ctx.setTempAuthUserId(tempAuthInfo.userId);
            } else {
              throw new Error('token corrupted or expired' + tempAuthInfo);
            }
          } catch (e) {
            console.error('TempAuthTokenError:', req.path, ' error:', e);
            throw e;
          }
        }

        req.ctx = ctx;
      } catch (e) {
        console.error('AuthUserError:', e);
        return res.json({success: false, message: 'AuthUserError', status: 401});
      }

      // A save that should be encrypted arriving as it was, from a family with account keys (SEC-42):
      // recorded without delaying it, and refused only once the check is set to enforce.
      const unencrypted = unencryptedWriteOf(req.path, req.body);
      if (unencrypted && req.ctx) {
        const refused = checkUnencryptedWrite(req, req.ctx, unencrypted);
        if (enforcementMode('UNENCRYPTED_WRITE_CHECK') === 'enforce') {
          if (await refused) return res.json({success: false, message: UNENCRYPTED_WRITE_MESSAGE, status: 423});
        } else {
          void refused;
        }
      }

      next();
      return;
    });
  } else {
    const message = 'AuthError: Not authorized';
    console.error(message, req.path);
    res.json({success: false, message, status: 403});
  }
};

export const authenticationJWTWithHeader = async (req: TRequest, res: Response, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader ? authHeader.split(' ')[1] : null;
  return authenticateJWTWithToken(req, res, next, token);
};

export const authenticateJWT = async (req: TRequest, res: Response, next) => {
  const token = getTokenFromRequest(req);
  return authenticateJWTWithToken(req, res, next, token);
};

export const authenticateOptionalJWT = (req, res, next) => {
  const token = getTokenFromRequest(req);
  if (token) {
    return authenticateJWT(req, res, next);
  } else {
    next();
  }
};

// default middle where to check for authorization of async function
export const adminAuthenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // A rejected admin token is a materially more interesting signal than a rejected user
  // token: these routes carry account changes, purges and config writes. The
  // non_admin_token reason in particular means a *valid* user token was presented to an
  // admin route, which is privilege probing rather than an expired session.
  const recordAdminFailure = (reason: string) =>
    recordSecurityEvent({
      eventType: SECURITY_EVENT_TYPES.AUTH_ADMIN_LOGIN_FAILED,
      severity: 'warn',
      ip: req?.ip,
      route: req?.path,
      detail: {reason},
    });

  if (authHeader) {
    const token = authHeader.split(' ')[1];

    jsonwebtoken.verify(token, adminTokenSecret(), {algorithms: ['HS256']}, (err, authInfo: any) => {
      if (err || !authInfo?.isAdmin) {
        // A token a user route would accept is privilege probing, not an expired admin session.
        verifyWithRing(token, (userErr) => recordAdminFailure(userErr ? 'invalid_token' : 'non_admin_token'));
        return res.sendStatus(403);
      }

      req.authInfo = authInfo;

      next();
    });
  } else {
    console.error('Missing authorization header');
    recordAdminFailure('missing_header');
    res.sendStatus(401);
  }
};

/**
 * Statuses that must keep going out as HTTP 200 with the code in the body, for now.
 *
 * A real 401 is destructive: `RemoteRequester` treats it as an unrecoverable auth failure and
 * runs handleFatalAuthError -> LogOut -> `appDb.kvClear()` + `indexedDB.deleteDatabase()`, which
 * destroys the pending OperationQueue. A server-side slip would turn into user data loss on every
 * installed client. A real 403 is milder but still a regression: that path discards the server's
 * message and shows a hardcoded "Access Denied".
 *
 * Both become safe only once a client that handles them non-destructively has aged into the
 * fleet — they are Ring 2, client-first, months after the client half ships.
 */
const SOFT_STATUS_CODES = new Set([401, 403]);

export const errorHelper = (fn) => (req, res, next) => {
  return Promise.resolve(fn(req, res, next)).catch((error) => {
    console.error('Error', error);
    const statusCode = error.status || 500;

    // Streaming routes (file downloads) pipe directly into res. Once the first byte is out we
    // cannot set a status or send a body, and trying throws ERR_HTTP_HEADERS_SENT — which would
    // replace a partial download with a crash.
    if (res.headersSent) {
      return;
    }

    // The message is still echoed as-is, deliberately.
    //
    // The obvious hardening here is to replace the message of anything that is not an
    // HttpException, on the grounds that an unplanned failure can leak a driver error or a query
    // fragment. That is wrong in this codebase: there are ~524 `throw new Error(...)` against
    // ~132 `throw new HttpException(...)`, and the plain ones carry the messages users actually
    // read — "Item not found", "User does not have permission to edit this item". Suppressing
    // them would replace real feedback with "Internal server error" across most of the API.
    //
    // Message hygiene needs those throws migrated to HttpException first; it is a separate task
    // from getting the status codes right, and doing it here would be a silent UX regression.
    //
    // `statusCode` MUST stay in the body regardless of the HTTP status: AuthService branches on
    // `body.statusCode == 409` for federated signin, and older clients read the body only.
    // `errorType` only when the error names one: a `UserMessageError` says its message is written
    // for people, so a page shows it as it is (UIC-27, tset-client/src/app/actionFailure.ts).
    const body: Record<string, unknown> = {success: false, message: error.message, statusCode};
    if (typeof error?.errorType === 'string') body.errorType = error.errorType;

    if (SOFT_STATUS_CODES.has(statusCode)) {
      res.json(body);
      return;
    }

    // Previously every error — including 500s — went out as HTTP 200, so the load balancer and
    // CloudWatch saw a perfectly healthy service while users were failing. This is what makes
    // 5xx alerting (and therefore alarm-based auto-rollback) possible at all.
    res.status(statusCode).json(body);
  });
};

export function getUserAuthDetails(user: User) {
  const token = jsonwebtoken.sign(
    {userId: user._id, accountId: user.accountId, sessionId: uuidv4()},
    jwtAccessTokenSecret,
  );

  return {
    success: true,
    token: token,
    userId: user._id,
    accountId: user.accountId,
  };
}

/**
 * `authAt` is when the person signed in; a refresh carries it forward, so a session can be extended
 * to 12 hours and no further.
 */
export function getAdminAuthDetails(authAt: number = Date.now()) {
  // Admin console tokens are outside the user_session registry (no userId): expiry, and changing
  // the admin password, are how they end. Keep them short-lived.
  const token = jsonwebtoken.sign({isAdmin: true, sessionId: uuidv4(), authAt}, adminTokenSecret(), {
    expiresIn: ADMIN_TOKEN_LIFETIME,
  });

  return {
    success: true,
    token: token,
    userId: null,
    accountId: null,
    isAdmin: true,
  };
}

export function prepUserForTransport(user: User) {
  if (!user) return null;
  user['hasPassword'] = !!user['password'];
  user['hasPin'] = !!user['pin'];
  user['hasPasswordCopy'] = !!user['passwordCopy'];
  user['hasRecoveryKeyStored'] = !!user['recoveryKey'];
  return user;
}

export function removeSensitiveInfoFromUser(user: User) {
  if (!user) return null;
  try {
    delete user['password'];
    delete user['pin'];
    delete user['passwordCopy'];
    delete user['recoveryKey'];
    // Who they are to Google or Apple: no app reads it, and anyone holding it could try to claim it (SEC-45).
    delete user['loginId'];
  } catch (e) {
    console.error(e);
  }

  return user as UserView;
}

export function removeExtraDetailsFromUser(user: User) {
  if (!user) return;

  removeSensitiveInfoFromUser(user);
  const validAttributes = ['_id', 'username', 'fullname', 'profileImage', 'type', 'accountId', 'displayedName'];
  const newUserObj = {};
  validAttributes.forEach((attr) => {
    newUserObj[attr] = user[attr];
  });

  return newUserObj;
}

export function getUserProfileInfo(user: User) {
  if (!user) return;
  const newUserObj = {};
  const profileAttributes = [
    '_id',
    'username',
    'fullname',
    'profileImage',
    'type',
    'accountId',
    'publicId',
    'displayedName',
  ];
  profileAttributes.forEach((attr) => {
    newUserObj[attr] = user[attr];
  });
  return newUserObj;
}

export function getTargetUserId(req) {
  if (!!req.body.userId) {
    //&& req.body.userId != "null") {
    return req.body.userId;
  }

  // Many typed requests use targetUserId instead of userId (e.g. SaveItemRequest).
  if (!!req.body.targetUserId) {
    return req.body.targetUserId;
  }

  return req.authInfo.userId;
}

export function getAuthUserId(req) {
  return req.authInfo.userId;
}
export function _createToken(user: User, opts: {renewable?: boolean; sessionId?: string} = {}): TokenData {
  const dataStoredInToken: DataStoredInToken = {
    userId: user._id,
    accountId: user.accountId,
    sessionId: opts.sessionId || uuidv4(),
    // Null even when the sign-in ends: a number here marks a temporary token (SEC-16). Its life is
    // the token's standard `exp`, which the app reads to know when to renew.
    expAtSec: null,
  };
  const secretKey: string = config.jwtAccessTokenSecret;
  // TOKEN_EXPIRY_DAYS is how long a sign-in lasts unused. The app renews it once a day while it's
  // used, so its life is one day more, and it ends that many days after the device was last used.
  // A child's never ends by time (founder, 2026-11-30): a parent signs a lost device out instead.
  const lifeSec =
    opts.renewable && config.tokenExpiry === 'on' && !isChildSignIn(user)
      ? (config.tokenExpiryDays + 1) * 24 * 60 * 60
      : null;

  return {expAtSec: null, token: sign(dataStoredInToken, secretKey, lifeSec ? {expiresIn: lifeSec} : {})};
}

/**
 * A restricted user, or anyone under 18 who isn't an admin: the apps' own `isPolicyLockedUser`, from
 * sharedlib, so the server never gives an ending sign-in to someone the apps treat as a child.
 */
export function isChildSignIn(user: Pick<User, 'type' | 'dob'> | null | undefined): boolean {
  return isPolicyLockedUser(user);
}

/**
 * The answer header that asks the app to renew its sign-in now (SEC-7). Exposed through CORS in
 * `app.ts`; the app reads it in `tset-client/src/core/signInRenewal.ts`.
 */
export const SIGN_IN_RENEW_HEADER = 'X-Sign-In-Renew';

/**
 * Whether a sign-in with no end is due for renewal, so it gets one (SEC-7). A child's sign-in is made
 * with no end, and the app renews only a sign-in that ends, so without this a 17-year-old's sign-in
 * would never end after they turn 18 or a parent makes them an admin. `user` is the person as they
 * are now, not as they were when they signed in. Only while TOKEN_EXPIRY is on, for an app that
 * renews, and for a sign-in `/auth/token/renew` renews: one with a session that is neither a
 * Companion's nor a five-minute token. A child's sign-in stays not due.
 */
export function signInWithNoEndRenewalDue(
  authInfo: DataStoredInToken | null | undefined,
  user: Pick<User, 'type' | 'dob'> | null | undefined,
  req: {headers?: Record<string, unknown>} | null | undefined,
): boolean {
  if (config.tokenExpiry !== 'on' || !authInfo || !user) return false;
  if (typeof (authInfo as any).exp === 'number') return false;
  if (!authInfo.sessionId || authInfo.scope || isTemporaryToken(authInfo)) return false;
  return canRenewSignIn(req) && !isChildSignIn(user);
}

/** Sets SIGN_IN_RENEW_HEADER on the answer when `signInWithNoEndRenewalDue`; never fails the request. */
async function askForRenewalIfDue(req: TRequest, res: Response, ctx: RequestContext): Promise<void> {
  if (config.tokenExpiry !== 'on') return;
  try {
    const authInfo = req.authInfo as DataStoredInToken;
    // The signed-in person, read before a `tempAuthToken` changes who the request acts as.
    if (signInWithNoEndRenewalDue(authInfo, await ctx.getUserById(authInfo.userId), req)) {
      res.setHeader(SIGN_IN_RENEW_HEADER, 'due');
    }
  } catch (e) {
    console.error('Sign-in renewal check failed:', e);
  }
}

/**
 * Whether the app signing in renews its sign-in (`tscaps: token-renew`, SEC-7 step 5), so the
 * sign-in made for it may end. Apps that don't say so keep a sign-in that never ends.
 */
export function canRenewSignIn(req: {headers?: Record<string, unknown>} | null | undefined): boolean {
  return String(req?.headers?.tscaps || '')
    .split(',')
    .some((cap) => cap.trim() === 'token-renew');
}

/**
 * Endpoints a device-agent scoped token may call. Everything else 401s.
 *
 * Deny-by-default, and the set stays small on purpose. Two rules for anything added here:
 *
 *  1. **A request, never a grant.** The Companion may ask for something a parent then approves; it
 *     may never be the thing that approves. `/access_request/add` is on the list because a child
 *     pressing "Ask a parent" on a blocked Mac must reach their parent with every browser closed —
 *     and the row it files is inert until an adult acts on it. Nothing that changes policy belongs
 *     here. (Contrast the bridge's `companionSetRules`, which rewrites a child's limits with no
 *     authorization at all — observation 24. Do not treat this list as cover for that.)
 *  2. **Both routes already gate on the caller.** `add` stamps `requesterId` from the context, so
 *     the Companion cannot file as anyone else. `listForUser` DOES accept a `userId` — being on
 *     this list is not what stops a sibling being named — but
 *     `listAccessRequestsByRequesterId` runs `verifyAdminPermissions` for any id that is not the
 *     caller's, and the token is minted for a restricted user, so the ask is refused. Check that
 *     gate still exists before adding a third route that takes a target id.
 */
export const DEVICE_AGENT_ALLOWED_PATHS = new Set([
  '/user/activity/push',
  '/user/client/heartbeat',
  // A blocked child asking for an app or for more time, from the Companion, with no browser open.
  '/access_request/add',
  // ...and seeing whether it has been answered yet. Read-only, and only their own.
  '/access_request/listForUser',
  // The compiled ruleset for THIS device. Read-only, and a read of the policy a parent
  // already set — it grants nothing and changes nothing, so rule 1 above holds. It takes no
  // user id at all: the child is whoever the token was minted for, and the device id comes
  // from the token rather than the body, so rule 2 holds without a further gate. Guard needs
  // this to enforce without the main app running (UX-019).
  '/companion/rules/current',
  // The settings THIS device compiles its rules from (DCP-5). Read-only, takes no user or device id:
  // the user is the token's, so rules 1 and 2 above hold the same way they do for the route above.
  '/companion/settings/current',
  // DCP-27: this device's own app time per limit, sealed so the server cannot read it, and the
  // child's other devices' the same way. It grants nothing and changes no setting; the child and
  // the device come from the token, so a device reports only for itself and rules 1 and 2 hold.
  '/companion/usage/sync',
  // The desktop Companion's nudge stream (DCP-8): an SSE stream that carries only the content-free
  // `deviceSettingsChanged` for the token's own user, answered by a fetch of the route above, and
  // the content-free `mcpRelayOpenKindredly` (HAT-1506), answered by opening Kindredly in a browser.
  // It grants nothing, changes nothing and takes no id, so rules 1 and 2 hold.
  '/companion/settings/events',
  // Guard's own FCM token (DCP-7), so a guardian's change reaches Guard with Kindredly force-stopped.
  // It grants nothing, and it writes only the caller's own client row (`updateDeviceToken` keys the
  // row by the token's user and the request's client id), so rules 1 and 2 above hold. The pushes
  // that token can receive are the child's, and Guard acts only on the silent "fetch your settings".
  '/user/client/updateDeviceToken',
  // A Companion unlinked at the computer taking itself off the parent's list (CMP-70). The token
  // alone grants nothing here: the route removes only with a parent's approval (see
  // `createCompanionApproval`), which a parent's PIN at that computer issued minutes before, for
  // that device and that child. The Companion carries the parent's grant; it never makes one, so
  // rule 1 holds. It takes no id: the child and the device come from the token, so rule 2 holds.
  '/companion/devices/removeSelf',
  // "New app on Emma's computer" from the Companion itself (HAT-766, DCP-22): the browser read a
  // computer's app list only at linking, so the notice never came. A notice, never a grant: it
  // changes no setting, and the child is the token's, so rules 1 and 2 hold. Self-reported, as it
  // always was; enforcement is the app policy, which blocks by name.
  '/companion/apps/reportNew',
  // The computer's own app list (NAP-5, DCP-22 item 2, founder 2026-11-07): the browser was the only
  // writer, so an app installed later was missing from the guardian's list. A report, never a grant:
  // the list changes no setting, and enforcement is the app policy, which blocks by name. It takes no
  // id: the child and the device come from the token, it writes only that device's `appInventory`
  // row, and it refuses anything not end-to-end encrypted, so rules 1 and 2 hold.
  '/companion/apps/inventory',
  // Device folders (HAT-1321): this computer serving a folder it holds. `share` records nothing on
  // the token alone: it needs a guardian's approval from their PIN at this computer, as `removeSelf`
  // does, and a Plus family. `stop` only takes away. `mine` reads the folders THIS device serves.
  // `events` carries only sealed frames the server cannot read, and `answer` returns one, accepted
  // only for a frame sent to this device. `keys` stores the host's sealed copies of a folder key for
  // people who may already open it, which the server cannot read and which grant nothing new. None
  // takes a device id, and the only user ids taken are checked against the folder's own people, so
  // rules 1 and 2 hold. What the token reaches is a folder already on this computer. `family` and
  // `update` (choosing people) need the same approval as `share`: `family` lists the names in the
  // approving admin's own family for the picker, and `update` changes only a folder this device
  // serves, with user ids checked against that family.
  '/companion/deviceFolders/share',
  '/companion/deviceFolders/family',
  '/companion/deviceFolders/update',
  '/companion/deviceFolders/stop',
  '/companion/deviceFolders/mine',
  '/companion/deviceFolders/events',
  '/companion/deviceFolders/answer',
  '/companion/deviceFolders/keys',
]);

/** How long a parent's approval at the computer lasts: as long as the Companion keeps their PIN. */
export const COMPANION_APPROVAL_TTL_SEC = 10 * 60;

/** What a parent's approval says: this admin, at this device, for this child. */
export type CompanionApproval = {adminUserId: string; childUserId: string; deviceId: string};

/**
 * The keys an approval is signed with: HMACs of the access-token secrets, never the secrets
 * themselves. Anything signed with an access-token secret verifies as a sign-in in
 * `authenticateJWTWithToken`, and an approval must never be one.
 */
function companionApprovalKeys(): string[] {
  return jwtVerificationSecrets.map((secret) =>
    createHmac('sha256', secret).update('kindredly-companion-approval:v1').digest('hex'),
  );
}

/**
 * A parent's approval, issued when they type their PIN at a Companion (`/auth/desktopCompanionAuthorize`)
 * and carried by it to `/companion/devices/removeSelf` (CMP-70). Ten minutes, one device, one child.
 */
export function createCompanionApproval(approval: CompanionApproval): string {
  return sign({typ: 'companion-approval', ...approval}, companionApprovalKeys()[0], {
    algorithm: 'HS256',
    expiresIn: COMPANION_APPROVAL_TTL_SEC,
  });
}

/** The approval, or null when it is not one, was forged, or has run out. */
export function verifyCompanionApproval(token: string): CompanionApproval | null {
  if (!token) return null;
  for (const key of companionApprovalKeys()) {
    let decoded: any;
    try {
      decoded = jsonwebtoken.verify(token, key, {algorithms: ['HS256']});
    } catch {
      continue;
    }
    if (decoded?.typ !== 'companion-approval') return null;
    const {adminUserId, childUserId, deviceId} = decoded;
    if (typeof adminUserId !== 'string' || typeof childUserId !== 'string' || typeof deviceId !== 'string') return null;
    if (!adminUserId || !childUserId || !deviceId) return null;
    return {adminUserId, childUserId, deviceId};
  }
  return null;
}

/** Long-lived Companion (device-agent) token: `DEVICE_AGENT_ALLOWED_PATHS` only, session-revocable. */
export function _createCompanionToken(user: User, deviceId: string): TokenData {
  const dataStoredInToken: DataStoredInToken = {
    userId: user._id,
    accountId: user.accountId,
    sessionId: uuidv4(),
    expAtSec: null,
    scope: 'device-agent',
    deviceId,
  };
  const secretKey: string = config.jwtAccessTokenSecret;

  return {expAtSec: null, token: sign(dataStoredInToken, secretKey, {})};
}

export const TEMP_TOKEN_LIFETIME_SEC = 5 * 60;

/**
 * A five-minute token: a desktop handoff or a parent's override (SEC-16). It carries a real `exp`,
 * so it stops verifying when it runs out, and a `typ`, so it is never taken for a sign-in.
 * `expAtSec` stays in the token and in `tokenData`, which apps read.
 */
export function _createTempToken(user: User, typ: TempTokenType): TokenData {
  const expAtSec = Math.floor(Date.now() / 1000) + TEMP_TOKEN_LIFETIME_SEC;
  const dataStoredInToken: DataStoredInToken = {
    userId: user._id,
    accountId: user.accountId,
    sessionId: uuidv4(),
    expAtSec,
    typ,
  };
  const secretKey: string = config.jwtAccessTokenSecret;

  return {expAtSec, token: sign(dataStoredInToken, secretKey, {expiresIn: TEMP_TOKEN_LIFETIME_SEC})};
}

/**
 * Whether a verified token is a five-minute one: it names its `typ`, or, made before tokens did,
 * it has a numeric `expAtSec` (a sign-in's is null).
 */
export function isTemporaryToken(authInfo: Partial<DataStoredInToken> | null | undefined): boolean {
  if (!authInfo) return false;
  return authInfo.typ === 'handoff' || authInfo.typ === 'override' || typeof authInfo.expAtSec === 'number';
}

export function _createProviderRegToken(loginType: string, id_token: string, expInMin: number = 5): TokenData {
  const expAtSec: number = Math.floor(Date.now() / 1000) + 60 * expInMin;
  const dataStoredInToken = {
    loginType: loginType,
    id_token: id_token,
    expAtSec: expAtSec,
  };
  const secretKey: string = config.jwtAccessTokenSecret;

  return {
    expAtSec: expAtSec,
    token: sign(dataStoredInToken, secretKey, {}),
  };
}
export function checkPassword(password) {
  if (!password || password.length < 6) {
    throw new HttpException(400, "Password isn't long enough. Must be at least 6 characters");
  } else if (password && password.length > 200) {
    throw new HttpException(400, 'Password  is too long characters');
  }
  //check password strength
  let strength = 0;
  if (password.match(/[a-z]+/)) {
    strength += 1;
  }
  if (password.match(/[A-Z]+/)) {
    strength += 1;
  }
  if (password.match(/[0-9]+/)) {
    strength += 1;
  }
  if (password.match(/[$@#&!]+/)) {
    strength += 1;
  }
  if (strength < 2) {
    throw new Error('Password is too weak. Try adding special characters and numbers.');
  }
}

export interface UserAuthInfo {
  findUser: User;
  tokenData: TokenData;
  passwordForClient?: string;
  recoveryKeyForClient?: string;
}
