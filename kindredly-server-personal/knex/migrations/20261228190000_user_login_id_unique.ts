import type {Knex} from 'knex';

/**
 * SEC-45: one Google or Apple id signs in one person, and the database refuses a second. The server
 * already checks before it writes; this also stops two requests that arrive together, and any later
 * code that forgets to check.
 *
 * On `loginId` alone, not with `loginType`: sign-in looks the person up by the id, so the same id
 * under another provider's name would be a second match. Removed people are left out.
 *
 * If two people already share an id, the index is not made and nothing is changed: which of them owns
 * it is for a person to decide, and failing here would hold up every later migration. Sign-in works as
 * before. Once that is settled, run the CREATE below by hand (docs/trackers/security-audit-tracker.md, SEC-45).
 */
export async function up(knex: Knex): Promise<void> {
  // Nobody can add a second id between the count and the index. Reads are not held up.
  await knex.raw('LOCK TABLE "user" IN SHARE MODE');

  const shared = await knex('user')
    .whereNotNull('loginId')
    .whereRaw('"deleted" IS NOT TRUE')
    .groupBy('loginId')
    .havingRaw('count(*) > 1')
    .select(knex.raw('count(*) AS people'));
  if (shared.length > 0) {
    console.warn(
      `[SEC-45] user_login_id_unique was NOT created: ${shared.length} sign-in id(s) are on more than one person. ` +
        'Settle those, then create the index by hand (SEC-45 in docs/trackers/security-audit-tracker.md).',
    );
    return;
  }

  await knex.raw(`
    CREATE UNIQUE INDEX IF NOT EXISTS "user_login_id_unique"
      ON "user" ("loginId")
      WHERE "loginId" IS NOT NULL AND "deleted" IS NOT TRUE
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw('DROP INDEX IF EXISTS "user_login_id_unique"');
}
