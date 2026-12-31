import type {Knex} from 'knex';

/**
 * HAT-1506: when the adult gave this connected AI app its one grant — Allow at sign-in, the token or
 * pairing made in Settings, or the one Agree a connection made before this asks for. While set, the
 * AI app's library and task changes run without asking; Remove deletes the row and so the grant.
 * Null: not granted yet, so its next call asks once.
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('mcp_relay_channel', 'grantedAt')) return;
  await knex.schema.alterTable('mcp_relay_channel', (table) => {
    table.timestamp('grantedAt', {useTz: true}).nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('mcp_relay_channel', (table) => {
    table.dropColumn('grantedAt');
  });
}
