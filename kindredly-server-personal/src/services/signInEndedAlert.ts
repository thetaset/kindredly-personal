import {ClientInfoRepo} from '@/db/client_info.repo';
import {UserRepo} from '@/db/user.repo';
import {getKeyValueStore} from '@/base/runtime.factory';
import {RequestContext} from '@/base/request_context';
import {container} from '@/inversify.config';
import NotificationService from '@/services/notification.service';
import {NotificationType, RequestTypes} from '@/typing/enum_strings';
import {isChildSignIn} from '@/utils/auth_utils';
import {escapeHtml} from '@/utils/text_utils';

/**
 * SEC-7 step 8, decision D3 (`spec-driven/features/child-device-sign-in-ended.md`): when the server
 * first refuses a child's ended sign-in, the parents get one Device alert for that device. The device
 * keeps every rule and says a parent needs to sign in on it; this says which device and why.
 *
 * Once per sign-in, across servers and restarts: an atomic count in the key-value store, kept for a
 * month. Only the apps that keep a child signed in (the extension, the phone apps, the desktop app);
 * the website signs a child out like anyone else.
 */
const ALERTED_PREFIX = 'usess:endedalert:';
const ALERTED_TTL_SEC = 30 * 24 * 60 * 60;

const KEPT_SIGNED_IN_APPS = new Set(['extension', 'ios', 'android', 'electron']);

/** The words for the device and the reason, from the child's name and what the server knows. */
export function signInEndedAlertCopy(input: {childName: string; appType?: string | null; reason?: string | null}): {
  title: string;
  body: string;
} {
  const name = input.childName.trim() || 'Your child';
  const device =
    input.appType === 'extension'
      ? `Kindredly in ${name}'s browser`
      : input.appType === 'electron'
        ? `Kindredly on ${name}'s computer`
        : `Kindredly on ${name}'s phone`;
  const why =
    input.reason === 'password_changed'
      ? `when ${name}'s password changed`
      : input.reason === 'password_reset'
        ? `when ${name}'s password was reset`
        : input.reason === 'signout_everywhere'
          ? `when someone used Sign out everywhere on ${name}'s account`
          : input.reason === 'signout_device'
            ? `when a parent signed it out`
            : null;
  return {
    title: `${device} needs a parent to sign in`,
    body: `Its sign-in ended${why ? ` ${why}` : ''}. ${name}'s rules still apply until a parent signs in on it.`,
  };
}

/** True the first time for this sign-in, false after, and false when the store can't tell. */
async function firstAlertFor(sessionId: string): Promise<boolean> {
  const store = getKeyValueStore();
  if (!store) return false;
  const key = `${ALERTED_PREFIX}${sessionId}`;
  const count = await store.incr(key);
  if (count === 1) await store.expire(key, ALERTED_TTL_SEC);
  return count === 1;
}

export async function alertSignInEnded(input: {
  userId: string;
  sessionId?: string;
  reason?: string;
  appType?: string;
  clientId?: string;
}): Promise<void> {
  if (!input.sessionId || !input.appType || !KEPT_SIGNED_IN_APPS.has(input.appType)) return;
  if (!(await firstAlertFor(input.sessionId))) return;

  const child = await new UserRepo().findById(input.userId);
  if (!child?.accountId || child.deleted || !isChildSignIn(child)) return;

  // The app the sign-in came from, as this server last saw it from that install.
  const clients = input.clientId ? await new ClientInfoRepo().listByUserId(input.userId) : [];
  const client = clients.find((row) => row.clientId === input.clientId);
  const copy = signInEndedAlertCopy({
    childName: child.displayedName || child.username || '',
    appType: client?.appType || input.appType,
    reason: input.reason,
  });

  const ctx = new RequestContext({
    currentUserId: input.userId,
    accountId: child.accountId,
    request: {type: RequestTypes.taskRunner},
  });
  await container.resolve(NotificationService).addAccountNotification(
    ctx,
    NotificationType.DEVICE_PROTECTION_ALERT,
    input.userId,
    child.accountId,
    {
      title: copy.title,
      // HTML in the notice and the email; the child's name is something a parent can set.
      message: escapeHtml(copy.body),
      shortMessage: copy.body,
      refInfo: {resourceType: 'userSession', resourceId: input.sessionId, requestType: 'signInEnded'},
    },
    true,
  );
}

/** The words for a phone signed out with the admin code (R12), from the child's name. */
export function adminCodeSignOutAlertCopy(childName: string): {title: string; body: string} {
  const name = childName.trim() || 'Your child';
  return {
    title: `Kindredly on ${name}'s phone was signed out with the admin code`,
    body: `Someone entered the admin code on it. ${name}'s rules were off there until the next sign-in.`,
  };
}

/**
 * One alert per child a day, whatever time the report names (HAT-1468, review finding 20). The time
 * comes from the phone, so keying on it let a child send any number of alerts. A day is counted from
 * the first alert, so two can never land minutes apart either side of midnight, and it needs no time
 * zone. A second sign-out with the code the same day is not alerted again: the parents already know.
 */
const CODE_SIGNOUT_DAY_PREFIX = 'usess:codesignoutday:';
const CODE_SIGNOUT_WINDOW_SEC = 24 * 60 * 60;

/** The phone keeps its record for a month (`adminCodeSignOutRecord.ts`); a day more for its clock. */
export const ADMIN_CODE_SIGNOUT_OLDEST_MS = 31 * 24 * 60 * 60 * 1000;
/** A phone's clock can be a little ahead of the server's. */
export const ADMIN_CODE_SIGNOUT_AHEAD_MS = 15 * 60 * 1000;

/** Whether a reported sign-out time is one a phone could have recorded: not ahead, not too old. */
export function adminCodeSignOutTimeAllowed(atMs: number, nowMs: number = Date.now()): boolean {
  if (!Number.isFinite(atMs)) return false;
  return atMs <= nowMs + ADMIN_CODE_SIGNOUT_AHEAD_MS && atMs >= nowMs - ADMIN_CODE_SIGNOUT_OLDEST_MS;
}

/**
 * SEC-7 step 8, R12: a child's phone signed out with the admin code tells the parents at its next
 * sign-in, with whoever signed in. At most one Device alert per child a day; never for an adult, and
 * never for a time the phone could not have recorded.
 */
export async function alertAdminCodeSignOut(
  input: {childUserId: string; atMs: number},
  nowMs: number = Date.now(),
): Promise<boolean> {
  if (!adminCodeSignOutTimeAllowed(input.atMs, nowMs)) return false;
  const child = await new UserRepo().findById(input.childUserId);
  if (!child?.accountId || child.deleted || !isChildSignIn(child)) return false;

  const store = getKeyValueStore();
  if (!store) return false;
  const key = `${CODE_SIGNOUT_DAY_PREFIX}${input.childUserId}`;
  const count = await store.incr(key);
  if (count === 1) await store.expire(key, CODE_SIGNOUT_WINDOW_SEC);
  if (count !== 1) return false;

  const copy = adminCodeSignOutAlertCopy(child.displayedName || child.username || '');
  const ctx = new RequestContext({
    currentUserId: input.childUserId,
    accountId: child.accountId,
    request: {type: RequestTypes.taskRunner},
  });
  await container.resolve(NotificationService).addAccountNotification(
    ctx,
    NotificationType.DEVICE_PROTECTION_ALERT,
    input.childUserId,
    child.accountId,
    {
      title: copy.title,
      message: escapeHtml(copy.body),
      shortMessage: copy.body,
      refInfo: {resourceType: 'user', resourceId: input.childUserId, requestType: 'adminCodeSignOut'},
    },
    true,
  );
  return true;
}
