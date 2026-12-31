import type {Knex} from 'knex';

/**
 * HAT-1576: true while the person whose row it is took the item out of their own library. A child in
 * library mode puts back what they took out themselves, and asks a guardian for a share that waits
 * for them (HAT-1538). Both are a row out of the library that names a brother or sister as the
 * sharer, so without this a child who removed a sibling's link had to ask for it back. Null on every
 * existing row: which of those the child took out is not known, so they keep asking, as they do now.
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('user_perm', 'takenOutBySelf')) return;
  await knex.schema.alterTable('user_perm', (table) => {
    table.boolean('takenOutBySelf').nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('user_perm', (table) => {
    table.dropColumn('takenOutBySelf');
  });
}
