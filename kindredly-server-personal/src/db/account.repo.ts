import Account from 'tset-sharedlib/schemas/public/Account';
import {BaseRepo} from './base.repo';
import knex from './knex_config';
import {Knex} from 'knex';

/** The admin console counts new families by the week they signed up, over this many weeks (ADP-1). */
export const SIGNUP_STEP_WEEKS = 12;

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** A family's members, among them the members of a deleted family: `markUserDeleted` renames their `accountId`. */
const CHILD_OF_FAMILY = `u."type" = 'restricted' and (u."accountId" = a."_id" or u."accountId" = 'deleted_' || a."_id")`;

export class AccountRepo extends BaseRepo<Account> {
  constructor(db: Knex = knex) {
    super('account', db);
  }
  async findById(id: string): Promise<Account> {
    return await this.where({_id: id}).first();
  }

  /**
   * An `options` write that leaves out `familyDowntime` keeps the Family Downtime stored at that
   * moment. Only Family Downtime's own routes write it, under a row lock; every other options write is
   * a whole object built from a copy of the account read earlier, which would otherwise put back the
   * downtime from before another admin's End now, or drop it.
   */
  async updateWithId(id: string, update: Account) {
    if (!id) {
      throw new Error('id is required');
    }
    const options = update.options as Record<string, unknown> | null | undefined;
    if (options && typeof options === 'object' && !('familyDowntime' in options)) {
      const json = JSON.stringify(options);
      return await this.where({_id: id}).update({
        ...update,
        options: this.db.raw(
          `(CASE WHEN jsonb_exists(options::jsonb, 'familyDowntime')
            THEN jsonb_set(?::jsonb, '{familyDowntime}', options::jsonb -> 'familyDowntime')
            ELSE ?::jsonb END)::json`,
          [json, json],
        ) as any,
      });
    }
    return await this.where({_id: id}).update(update);
  }

  async deleteWithId(id: string) {
    return await this.where({_id: id}).delete();
  }

  async create(input: Account) {
    return (await this.query().insert(input).onConflict('_id').merge().returning('*')) as any;
  }

  /**
   * How far the families that signed up since `from` got, for the admin console (ADP-1): one row per
   * week, `week` being whole weeks between `from` and the family's `createdAt`. Each count is a part
   * of the one before it: families, those with a child, those where a child signed in on a device (a
   * `client_info` row under the child), and those where a child's device was seen more than seven
   * days after the family signed up. Counts only, from plain columns; a week with no family has no row.
   */
  signupStepsQuery(from: Date) {
    const childClient = `select 1 from "user" u join "client_info" c on c."userId" = u."_id" where ${CHILD_OF_FAMILY}`;
    return this.knex.raw(
      `select f."week",
        count(*) as "families",
        count(*) filter (where f."hasChild") as "withChild",
        count(*) filter (where f."childSignedIn") as "childSignedIn",
        count(*) filter (where f."childSeenLater") as "childSeenLater"
      from (
        select
          floor(extract(epoch from (a."createdAt" - ?::timestamptz)) / ${WEEK_MS / 1000})::int as "week",
          exists (select 1 from "user" u where ${CHILD_OF_FAMILY}) as "hasChild",
          exists (${childClient}) as "childSignedIn",
          exists (${childClient} and c."lastSeen" > a."createdAt" + interval '7 days') as "childSeenLater"
        from "account" a
        where a."createdAt" >= ?
      ) f
      group by f."week"
      order by f."week"`,
      [from, from],
    );
  }
}
