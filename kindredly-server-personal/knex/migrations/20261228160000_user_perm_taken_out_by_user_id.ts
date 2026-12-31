import type {Knex} from 'knex';

/**
 * CRF-2: who took an item out of a person's library, in place of `takenOutBySelf`, which said only
 * whether they did it themselves. A guardian's removal looked like a share still waiting, so a child
 * in library mode could put back what a guardian had taken out. Null on existing rows but those the
 * person took out themselves: who removed the rest is not known, so they are read as before.
 *
 * No foreign key: a row must not stop a guardian's account from being deleted.
 */
export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasColumn('user_perm', 'takenOutByUserId'))) {
    await knex.schema.alterTable('user_perm', (table) => {
      table.string('takenOutByUserId', 100).nullable();
    });
  }
  if (await knex.schema.hasColumn('user_perm', 'takenOutBySelf')) {
    await knex('user_perm')
      .where('takenOutBySelf', true)
      .update({takenOutByUserId: knex.ref('userId')});
    await knex.schema.alterTable('user_perm', (table) => {
      table.dropColumn('takenOutBySelf');
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('user_perm', (table) => {
    table.boolean('takenOutBySelf').nullable();
  });
  await knex('user_perm')
    .whereNotNull('takenOutByUserId')
    .update({takenOutBySelf: knex.raw('?? = ??', ['takenOutByUserId', 'userId'])});
  await knex.schema.alterTable('user_perm', (table) => {
    table.dropColumn('takenOutByUserId');
  });
}
