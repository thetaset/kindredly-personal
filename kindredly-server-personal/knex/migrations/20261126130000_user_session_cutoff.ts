import {Knex} from 'knex';

/**
 * SEC-7 step 4. When a person's sign-ins are all ended (sign out everywhere, a password change or
 * reset), the session registry revokes each session it holds. A token it never saw, or one made
 * before tokens carried a session, would still pass; this row ends those too: a token issued before
 * `validAfterSec` that names no session the registry holds counts as ended, for `reason`.
 *
 * Its own table rather than a `user` column, because user rows go to every app and travel in a
 * family's transfer, and this belongs to one server's registry (`realm_scope.ts`).
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('user_session_cutoff')) return;
  await knex.schema.createTable('user_session_cutoff', (table) => {
    table.string('_id', 255).primary(); // the user's id
    table.bigInteger('validAfterSec').notNullable();
    table.string('reason', 32).notNullable();
    table.timestamp('updatedAt', {useTz: true}).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('user_session_cutoff');
}
