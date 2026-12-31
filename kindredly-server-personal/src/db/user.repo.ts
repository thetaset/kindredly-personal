import User from 'tset-sharedlib/schemas/public/User';
import {BaseRepo} from './base.repo';
import knex from './knex_config';
import {Knex} from 'knex';

export class UserRepo extends BaseRepo<User> {
  public jsonArrayFields = ['plugins', 'pinnedItemIds', 'profileImage', 'encSettings'];

  constructor(db: Knex = knex) {
    super('user', db);
  }

  _updateInput(data) {
    for (const fieldName of this.jsonArrayFields) {
      if (fieldName in data && data[fieldName]) {
        data[fieldName] = JSON.stringify(data[fieldName]);
      }
    }
    return data;
  }

  async updateWithId(id: string, update: User) {
    return await this.where({_id: id}).update(this._updateInput(update));
  }

  async _updateUserWithId(userId: string, data: Record<string, unknown>) {
    await this.where({_id: userId}).update(data);
    return null;
  }

  async create(input: User) {
    const result = (await this.query()
      .insert(this._updateInput(input))
      .onConflict('_id')
      .merge()
      .returning('*')) as any;
    if (result.length > 0) {
      return result[0];
    } else {
      return null;
    }
  }

  async findById(id: string) {
    return await this.where({_id: id}).first();
  }

  async findUsersByIds(ids: string[]) {
    return await this.query().whereIn('_id', ids);
  }

  async findByEmail(email: string) {
    return await this.where({email}).first();
  }

  /**
   * The person Google or Apple says is signing in, by the id it gives them. `user_login_id_unique`
   * keeps one id on one user (SEC-45), except on a database where two already shared one, which has no
   * such index. There, the one that signs in with this provider comes first, then the oldest, so an id
   * put on a newer account can't take over the sign-in.
   */
  async findByLoginId(loginId: string, loginType: string) {
    return await this.where({loginId})
      .orderByRaw('("loginType" IS NOT DISTINCT FROM ?) DESC, "createdAt" ASC', [loginType])
      .first();
  }

  async findByUsername(username: string) {
    return await this.where({username}).first();
  }

  listByAccountId(accountId: string) {
    return this.query().where({accountId});
  }

  async deleteWithId(id: string) {
    return await this.where({_id: id}).delete();
  }

  async findWhereIdIn(vals: string[]) {
    return await this.query().whereIn('_id', vals);
  }

  async checkSpaceUsageForAccountId(accountId: string) {
    if (!accountId) {
      throw new Error('No account id provided');
    }
    const users = await this.listByAccountId(accountId);

    const userIds = users.map((u) => u._id);

    if (userIds.length === 0) {
      return {
        tables: [],
        userFileData: 0,
        totalUsage: 0,
      };
    }

    const results = [];
    for (const tableName of [
      'item',
      'item_feedback',
      'user_file',
      'user_activity',
      'user_feed',
      'user_change_log',
      'post',
      'user_activity_log',
    ]) {
      const row = (await knex({t: tableName})
        .whereIn('t.userId', userIds)
        .select(knex.raw('COALESCE(sum(pg_column_size(t.*)), 0) as filesize, count(*) as filerow'))
        .first()) as {filesize?: string | number | null; filerow?: string | number | null} | undefined;

      results.push({
        tableName,
        filesize: Number(row?.filesize ?? 0),
        filerow: Number(row?.filerow ?? 0),
      });
    }

    const userFileResults = (await knex('user_file')
      .whereIn('userId', userIds)
      .sum({filesizesum: 'fileSize'})
      .first()) as {filesizesum?: string | number | null} | undefined;

    const userFileData = Number(userFileResults?.filesizesum ?? 0);
    const tableUsage = results.reduce((sum, table) => sum + table.filesize, 0);

    return {
      tables: results,
      userFileData,
      totalUsage: tableUsage + userFileData,
    };
  }
}
