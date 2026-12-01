import knex from '@/db/knex_config';
import {clearStorageKeyBackups, restoreStoredValues, rewrapStoredValues} from '@/services/storage_key.service';

/**
 * Stored values onto a new PASSWORD_STORAGE_ENCRYPTION_KEY (SEC-2). Its own entry point rather than
 * a command in admin_cli.ts, because Kindredly Personal is not given admin_cli.ts and is the server
 * that needs this most: its first start with its own keys runs `rewrap` (launch_migrate.sh).
 *
 *   storage_key_cli rewrap [--dry-run]           every stored value onto the primary key
 *   storage_key_cli restore [--dry-run]          put back what a rewrap replaced
 *   storage_key_cli clear-backups --older-than-days <n> [--dry-run]   n >= 7
 *
 * Each prints counts and row ids; nothing of a value.
 */
async function main(): Promise<number> {
  const [command] = process.argv.slice(2);
  const dryRun = process.argv.includes('--dry-run');
  switch (command) {
    case 'rewrap':
      console.log('[storage-key] rewrap', JSON.stringify(await rewrapStoredValues({dryRun}), null, 2));
      return 0;
    case 'restore':
      console.log('[storage-key] restore', JSON.stringify(await restoreStoredValues({dryRun}), null, 2));
      return 0;
    case 'clear-backups': {
      const at = process.argv.indexOf('--older-than-days');
      const olderThanDays = at > 0 ? Number(process.argv[at + 1]) : NaN;
      console.log('[storage-key] clear backups', JSON.stringify(await clearStorageKeyBackups({olderThanDays, dryRun})));
      return 0;
    }
    default:
      console.log('usage: storage_key_cli rewrap | restore | clear-backups --older-than-days <n>  [--dry-run]');
      return 2;
  }
}

main()
  .then(async (code) => {
    await knex.destroy();
    process.exit(code);
  })
  .catch(async (error) => {
    console.error('[storage-key] failed:', error?.message || error);
    await knex.destroy().catch(() => undefined);
    process.exit(1);
  });
