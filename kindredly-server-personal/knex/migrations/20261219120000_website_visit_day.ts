import type {Knex} from 'knex';

/**
 * ADP-2: website visits by day, counted from the request logs the website's own hosting already
 * writes. One row a day (UTC) holding counts only: no address, browser or path is kept.
 */
export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('website_visit_day')) return;
  await knex.schema.createTable('website_visit_day', (table) => {
    table.date('day').primary();
    table.integer('visits').notNullable();
    table.integer('home').notNullable();
    table.integer('download').notNullable();
    table.integer('support').notNullable();
    table.integer('app').notNullable();
    table.timestamp('countedAt', {useTz: true}).notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('website_visit_day');
}
