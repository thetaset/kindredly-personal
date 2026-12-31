import type {Knex} from 'knex';

/**
 * CRF-15: true on a friend's row that a post made for them. Taking the friend off the post, or
 * deleting it, takes the row back unless another post still gives it. Sharing the item with them by
 * name clears it. Null on existing rows: whether a post or a person gave those is not known, so they
 * stay (the founder, 2026-12-28: new posts only).
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('user_perm', 'givenByPost')) return;
  await knex.schema.alterTable('user_perm', (table) => {
    table.boolean('givenByPost').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('user_perm', (table) => {
    table.dropColumn('givenByPost');
  });
}
