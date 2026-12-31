import {Knex} from 'knex';
import knex from './knex_config';

export type WebsiteDayCounts = {visits: number; home: number; download: number; support: number; app: number};

/** Website visits by day (ADP-2): counts only. `day` is a UTC date, `YYYY-MM-DD`. */
export class WebsiteVisitDayRepo {
  private readonly knex: Knex;

  constructor(knexConn: Knex = knex) {
    this.knex = knexConn;
  }

  /** The counted days from `fromDay` on, as `YYYY-MM-DD` → visits. */
  async visitsFrom(fromDay: string): Promise<Map<string, number>> {
    const rows = await this.knex('website_visit_day')
      .select(this.knex.raw(`to_char("day", 'YYYY-MM-DD') as "day"`), 'visits')
      .where('day', '>=', fromDay);
    return new Map((rows as any[]).map((row) => [String(row.day), Number(row.visits)]));
  }

  /** A day is counted once: a second server that counted it at the same moment changes nothing. */
  async save(day: string, counts: WebsiteDayCounts): Promise<void> {
    await this.knex('website_visit_day')
      .insert({day, ...counts})
      .onConflict('day')
      .ignore();
  }
}
