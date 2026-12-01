import {Knex} from 'knex';

/**
 * SEC-2, a change of PASSWORD_STORAGE_ENCRYPTION_KEY. `storage_key_cli rewrap` writes each
 * stored password copy, recovery key, integration token and admin authenticator key again with the
 * primary key, and keeps the value it replaced here first, so `storage_key_cli restore` can put every
 * one back. `newIv` names the one new value it was kept for. It never leaves this server
 * (`realm_scope.ts`).
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('storage_key_backup')) return;
  await knex.schema.createTable('storage_key_backup', (table) => {
    table.string('_id', 255).primary();
    table.string('tableName', 64).notNullable();
    table.string('rowId', 255).notNullable();
    table.string('columnName', 64).notNullable();
    table.text('oldValue').notNullable();
    table.string('newIv', 64).notNullable();
    table.timestamp('createdAt', {useTz: true}).notNullable().defaultTo(knex.fn.now());
    table.index(['tableName', 'rowId', 'columnName']);
  });
}

export async function down(knex: Knex): Promise<void> {
  // A backup that holds anything is kept: it's the only way back to the values it replaced.
  if (!(await knex.schema.hasTable('storage_key_backup'))) return;
  const [{count}] = await knex('storage_key_backup').count({count: '*'});
  if (Number(count) === 0) await knex.schema.dropTable('storage_key_backup');
}
