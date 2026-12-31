import type {Knex} from 'knex';

/**
 * HAT-1557 (UX-137): turning a collection's link off used to close the collection's page only, and
 * each item in it stayed open at its own address. Closes the items every link of which is off now,
 * as turning a link off does from this release. Nothing is deleted. Public records (code 2, or none)
 * belong to the catalog and are left alone, as is an item with no link at all.
 */
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    UPDATE "published" AS item
       SET "published" = false
     WHERE item."published" = true
       AND item."type" <> 'col'
       AND item."visibilityCode" IN (0, 1, 3)
       AND EXISTS (SELECT 1 FROM "published_relation" AS r WHERE r."itemId" = item."_id")
       AND NOT EXISTS (
         SELECT 1
           FROM "published_relation" AS r
           JOIN "published" AS link ON link."_id" = r."parentId"
          WHERE r."itemId" = item."_id"
            AND link."published" = true
       )
  `);
}

/** Not undone: which of them were open before is not kept, and their families had turned them off. */
export async function down(): Promise<void> {}
