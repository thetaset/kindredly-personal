import {Knex} from 'knex';
import {v4 as uuidv4} from 'uuid';
import {config} from '@/config';
import knex from '@/db/knex_config';
import {encryptPassword, readStoredValue, storageKeyId, type StoredEncryptedValue} from '@/utils/crypto_util';

/**
 * Moving stored values onto a new PASSWORD_STORAGE_ENCRYPTION_KEY (SEC-2).
 *
 * After a change of key the old one stays in PASSWORD_STORAGE_ENCRYPTION_KEYS_PREVIOUS, so every
 * value still opens. `rewrapStoredValues` then writes each one again with the primary key, keeping
 * the value it replaced in `storage_key_backup` first, so `restoreStoredValues` can put every one
 * back. Until it has run, the old key must stay in the list.
 */
export const STORAGE_KEY_COLUMNS: Array<{table: string; column: string}> = [
  {table: 'user', column: 'passwordCopy'},
  {table: 'user', column: 'recoveryKey'},
  {table: 'user_oauth_secret', column: 'secretEnc'},
  {table: 'admin_second_factor', column: 'secret'},
  {table: 'admin_second_factor', column: 'pendingSecret'},
];

const BACKUP_TABLE = 'storage_key_backup';
const BATCH = 100;
export const MIN_STORAGE_KEY_BACKUP_DAYS = 7;

export type StorageKeyRun = {
  table: string;
  column: string;
  dryRun: boolean;
  /** Values looked at. */
  looked: number;
  /** Rewrap: already written with the primary key and left alone. */
  onPrimary: number;
  /** Values changed, or that would be in a dry run. */
  changed: number;
  /** Values that changed while the run was on them, left as they were. */
  skipped: number;
  /** Rewrap: values no storage key opens. Restore: put back, but no storage key now opens them. */
  unreadable: number;
  unreadableRowIds: string[];
};

const newRun = (table: string, column: string, dryRun: boolean): StorageKeyRun => ({
  table,
  column,
  dryRun,
  looked: 0,
  onPrimary: 0,
  changed: 0,
  skipped: 0,
  unreadable: 0,
  unreadableRowIds: [],
});

/** Postgres hands jsonb back as an object, SQLite as the text it holds. */
function parseStored(raw: unknown): StoredEncryptedValue | null {
  if (!raw) return null;
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return value && typeof value.iv === 'string' && typeof value.encryptedData === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** The stored value as text: what a backup keeps, and what a write compares against. */
const asText = (raw: unknown) => (typeof raw === 'string' ? raw : JSON.stringify(raw));

function opens(value: StoredEncryptedValue): boolean {
  try {
    readStoredValue(value);
    return true;
  } catch {
    return false;
  }
}

async function columnsPresent(db: Knex) {
  const present: typeof STORAGE_KEY_COLUMNS = [];
  for (const target of STORAGE_KEY_COLUMNS) {
    if ((await db.schema.hasTable(target.table)) && (await db.schema.hasColumn(target.table, target.column))) {
      present.push(target);
    }
  }
  return present;
}

/**
 * Writes every stored value that isn't already on the primary key again with it, a batch at a
 * time, keeping each old value first. Safe to stop and run again: values on the primary key are
 * left alone. A dry run only counts. Prints nothing of a value.
 */
export async function rewrapStoredValues(opts: {dryRun?: boolean; db?: Knex} = {}): Promise<StorageKeyRun[]> {
  const {dryRun = false, db = knex} = opts;
  const primaryId = storageKeyId(config.passwordStorageEncryptionKey);
  const runs: StorageKeyRun[] = [];
  for (const {table, column} of await columnsPresent(db)) {
    const run = newRun(table, column, dryRun);
    runs.push(run);
    let after = '';
    for (;;) {
      const rows: Array<Record<string, any>> = await db(table)
        .select('_id', column)
        .whereNotNull(column)
        .where('_id', '>', after)
        .orderBy('_id')
        .limit(BATCH);
      if (!rows.length) break;
      for (const row of rows) {
        after = row._id;
        const raw = row[column];
        const stored = parseStored(raw);
        if (!raw) continue;
        run.looked++;
        if (stored?.k === primaryId) {
          run.onPrimary++;
          continue;
        }
        let plain: string;
        try {
          if (!stored) throw new Error('not a stored value');
          plain = readStoredValue(stored).value;
        } catch {
          run.unreadable++;
          run.unreadableRowIds.push(row._id);
          continue;
        }
        if (dryRun) {
          run.changed++;
          continue;
        }
        const next = encryptPassword(plain)!;
        const backupId = 'skb_' + uuidv4();
        await db(BACKUP_TABLE).insert({
          _id: backupId,
          tableName: table,
          rowId: row._id,
          columnName: column,
          oldValue: asText(raw),
          newIv: next.iv,
          createdAt: new Date(),
        });
        // Only if the row still holds the value read: one changed meanwhile is left alone.
        const updated = await db(table)
          .where({_id: row._id, [column]: asText(raw)})
          .update({[column]: JSON.stringify(next)});
        if (updated) {
          run.changed++;
        } else {
          await db(BACKUP_TABLE).where({_id: backupId}).del();
          run.skipped++;
        }
      }
    }
  }
  return runs;
}

/**
 * Puts back every value a rewrap replaced, where the row still holds the value that rewrap wrote.
 * The values put back open only while the key they were written with is a storage key, so keep it
 * in PASSWORD_STORAGE_ENCRYPTION_KEYS_PREVIOUS (or primary). Keeps the backups.
 */
export async function restoreStoredValues(opts: {dryRun?: boolean; db?: Knex} = {}): Promise<StorageKeyRun[]> {
  const {dryRun = false, db = knex} = opts;
  const runs = new Map<string, StorageKeyRun>();
  if (!(await db.schema.hasTable(BACKUP_TABLE))) return [];
  let after = '';
  for (;;) {
    const backups: Array<Record<string, any>> = await db(BACKUP_TABLE)
      .where('_id', '>', after)
      .orderBy('_id')
      .limit(BATCH);
    if (!backups.length) break;
    for (const backup of backups) {
      after = backup._id;
      const {tableName: table, columnName: column} = backup;
      if (!STORAGE_KEY_COLUMNS.some((c) => c.table === table && c.column === column)) continue;
      const key = `${table}.${column}`;
      if (!runs.has(key)) runs.set(key, newRun(table, column, dryRun));
      const run = runs.get(key)!;
      const row = await db(table).select('_id', column).where({_id: backup.rowId}).first();
      const current = parseStored(row?.[column]);
      // Another backup is for the value this row holds now, or the value was changed since.
      if (!current || current.iv !== backup.newIv) continue;
      run.looked++;
      const old = parseStored(backup.oldValue);
      if (!old || !opens(old)) {
        run.unreadable++;
        run.unreadableRowIds.push(backup.rowId);
      }
      if (dryRun) {
        run.changed++;
        continue;
      }
      const updated = await db(table)
        .where({_id: backup.rowId, [column]: asText(row[column])})
        .update({[column]: backup.oldValue});
      if (updated) run.changed++;
      else run.skipped++;
    }
  }
  return [...runs.values()];
}

/**
 * Deletes backups older than `olderThanDays` (at least 7). A backup holds a value written with an
 * old key; on Kindredly Personal that key was published, so the backups are worth clearing once the
 * rewrap has proved itself. After this, those values can't be put back.
 */
export async function clearStorageKeyBackups(opts: {
  olderThanDays: number;
  dryRun?: boolean;
  now?: Date;
  db?: Knex;
}): Promise<{dryRun: boolean; cleared: number; olderThan: Date}> {
  const {olderThanDays, dryRun = false, now = new Date(), db = knex} = opts;
  if (!Number.isFinite(olderThanDays) || olderThanDays < MIN_STORAGE_KEY_BACKUP_DAYS) {
    throw new Error(`Backups are kept at least ${MIN_STORAGE_KEY_BACKUP_DAYS} days`);
  }
  const olderThan = new Date(now.getTime() - olderThanDays * 24 * 3600 * 1000);
  const query = db(BACKUP_TABLE).where('createdAt', '<', olderThan);
  if (dryRun) {
    const [{count}] = await query.clone().count({count: '*'});
    return {dryRun, cleared: Number(count), olderThan};
  }
  return {dryRun, cleared: Number(await query.del()), olderThan};
}
