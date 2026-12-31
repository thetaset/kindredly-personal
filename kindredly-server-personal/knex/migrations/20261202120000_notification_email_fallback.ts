import {Knex} from 'knex';

/**
 * HAT-1467: one notice in one place.
 *
 * Email stops being a second copy of every push. For the types below, the email switch goes off and
 * `emailWhenPushUnavailable` (on when missing) mails them only when none of the person's devices can
 * take a push. Device protection and safety alerts are not among them: they keep email on by default
 * (founder, 2026-12-03).
 *
 * Who is changed, and how (HAT-1468 #4):
 * - A person who never turned email off for any type whose email used to start on: each of the types
 *   below that is stored on is turned off. A stored on is the old default rather than a choice. The
 *   switch is left missing, which reads as on.
 * - A person who turned email off for any of those types: their categories are left as they are, and
 *   the switch is added as off. Left on, it would start mailing exactly what they turned off whenever
 *   no device of theirs can take a push. Turning their remaining emails off as well would leave a
 *   guardian with no phone and the switch off hearing nothing about an access request.
 * - A row that already has the switch, or is not a settings object, is left alone.
 *
 * What it changed is kept in the row under `hat1467Undo`, so `down()` puts back exactly that and
 * nothing else: an opt-out older than this change survives a rollback.
 *
 * Done in code rather than one UPDATE: a stored value can be a JSON string of the settings (see
 * `readPrefValue` in user_pref.repo), and one malformed row must not stop the deploy.
 */
export const TYPES = [
  'NEW_COMMENT',
  'NEW_POST',
  'FRIEND_REQUEST',
  'SHARED_ITEM',
  'ACCESS_REQUEST',
  'ACCESS_REQUEST_UPDATE',
];

/** Types whose email started on before this change: a stored off among them is a choice. */
const EMAIL_USED_TO_START_ON = [...TYPES, 'DEVICE_PROTECTION_ALERT', 'CHILD_SAFETY_ALERT'];

export const UNDO_KEY = 'hat1467Undo';

const PAGE_SIZE = 500;

type Doc = Record<string, any>;
type Undo = {emailOn: string[]; addedSwitch: boolean};

function isObject(value: unknown): value is Doc {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** The map the server reads a type's switches from, as `NotificationService.canSend` picks it. */
function categoryMap(doc: Doc): Doc {
  return isObject(doc.categories) ? doc.categories : doc;
}

/** The settings after this change, or null when the row is left alone. */
export function migrateNotificationSettings(doc: unknown): Doc | null {
  if (!isObject(doc) || UNDO_KEY in doc) return null;
  const map = categoryMap(doc);

  const optedOut = EMAIL_USED_TO_START_ON.some((type) => isObject(map[type]) && map[type].email === false);
  if (optedOut) {
    if ('emailWhenPushUnavailable' in doc) return null;
    const undo: Undo = {emailOn: [], addedSwitch: true};
    return {...doc, emailWhenPushUnavailable: false, [UNDO_KEY]: undo};
  }

  const emailOn = TYPES.filter((type) => isObject(map[type]) && map[type].email === true);
  if (emailOn.length === 0) return null;
  const nextMap = {...map};
  for (const type of emailOn) nextMap[type] = {...map[type], email: false};
  const undo: Undo = {emailOn, addedSwitch: false};
  const next = map === doc ? nextMap : {...doc, categories: nextMap};
  return {...next, [UNDO_KEY]: undo};
}

/** The settings as they were before this change, or null when the row has nothing to undo. */
export function revertNotificationSettings(doc: unknown): Doc | null {
  if (!isObject(doc) || !isObject(doc[UNDO_KEY])) return null;
  const undo = doc[UNDO_KEY] as Partial<Undo>;
  const next: Doc = {...doc};
  delete next[UNDO_KEY];
  if (undo.addedSwitch === true) delete next.emailWhenPushUnavailable;

  const emailOn = Array.isArray(undo.emailOn) ? undo.emailOn.filter((t) => typeof t === 'string') : [];
  if (emailOn.length > 0) {
    const map = categoryMap(next);
    const nextMap = {...map};
    for (const type of emailOn) {
      if (isObject(map[type])) nextMap[type] = {...map[type], email: true};
    }
    if (map === next) return nextMap;
    next.categories = nextMap;
  }
  return next;
}

/** The stored value as settings, and whether it was stored as JSON text. */
function readValue(raw: unknown): {doc: unknown; asText: boolean} {
  if (typeof raw !== 'string') return {doc: raw, asText: false};
  try {
    return {doc: JSON.parse(raw.trim()), asText: true};
  } catch {
    return {doc: null, asText: true};
  }
}

async function rewriteAll(knex: Knex, change: (doc: unknown) => Doc | null): Promise<void> {
  let after = '';
  for (;;) {
    const rows: {_id: string; value: unknown}[] = await knex('user_pref')
      .select('_id', 'value')
      .where({key: 'notificationSettings'})
      .andWhere('_id', '>', after)
      .orderBy('_id')
      .limit(PAGE_SIZE);
    if (rows.length === 0) return;

    for (const row of rows) {
      const {doc, asText} = readValue(row.value);
      const next = change(doc);
      if (!next) continue;
      // Written back in the form it was read: an object, or JSON text of one.
      const json = JSON.stringify(next);
      await knex('user_pref')
        .where({_id: row._id})
        .update({value: asText ? JSON.stringify(json) : json, updatedAt: new Date()});
    }

    after = rows[rows.length - 1]._id;
    if (rows.length < PAGE_SIZE) return;
  }
}

export async function up(knex: Knex): Promise<void> {
  await rewriteAll(knex, migrateNotificationSettings);
}

export async function down(knex: Knex): Promise<void> {
  await rewriteAll(knex, revertNotificationSettings);
}
