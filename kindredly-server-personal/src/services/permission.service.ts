import {config} from '@/config';
import {KEY_DIL} from '@/templates/email.templates';

import {ItemRepo} from '@/db/item.repo';
import {FriendRepo} from '@/db/friend.repo';
import {ItemFeedbackRepo} from '@/db/item_feedback.repo';
import {ItemRelationRepo} from '@/db/item_relation.repo';
import {PostRepo} from '@/db/post.repo';
import {UserRepo} from '@/db/user.repo';
import {UserPermRepo} from '@/db/user_perm.repo';
import Item from 'tset-sharedlib/schemas/public/Item';
import User from 'tset-sharedlib/schemas/public/User';
import {NotificationType} from '@/typing/enum_strings';
import {removeExtraDetailsFromUser} from '@/utils/auth_utils';
import {
  ItemPermissionDetails,
  ItemTypeEnum,
  PermissionType,
  PermissionTypeEditableList,
  PermissionTypeList,
  UserType,
  UserPermissionRecord,
} from 'tset-sharedlib/shared.types';
import ChangeLogService from './change_log.service';
import NotificationService from './notification.service';
import {RequestContext} from '../base/request_context';
import {container} from '@/inversify.config';
import {AuditLogService} from './audit_log.service';
import {HttpException} from '@/exceptions/HttpException';

// interface ItemPermissionDetails {
//   userId: string;
//   itemId: string;
//   username?: string;
//   permission: PermissionType;
//   direct?: boolean;
//   inheritedFrom?: Array<string>;
//   inheritedFromUsers?: Array<string>;
// }

// interface UserPermissionRecord {
//   userId: string;
//   username: string;
//   permission: PermissionType;
//   permissionDetails: ItemPermissionDetails;
//   user: User;
// }

export interface UserPermWithDetails {
  userId: string;
  username: string;
  displayedName: string;
  permission: PermissionType;
  permissionDetails: ItemPermissionDetails;
  profileImage?: string;
  pinned?: boolean;
}

class PermissionService {
  private _changeLog: ChangeLogService | null = null;

  /**
   * Lazy on purpose. `ChangeLogService` constructs a `PermissionService` of its own
   * (it needs one to resolve recipients), so a plain field here makes the two build
   * each other forever -- a stack overflow at first construction, not a subtle bug.
   * The setter keeps `(service as any).changeLog = mock` working in tests.
   */
  private get changeLog(): ChangeLogService {
    return (this._changeLog ??= new ChangeLogService());
  }

  private set changeLog(value: ChangeLogService) {
    this._changeLog = value;
  }
  private itemRelations = new ItemRelationRepo();
  private itemRepo = new ItemRepo();
  private notificationsService = container.resolve(NotificationService);
  private permissions = new UserPermRepo();
  private users = new UserRepo();
  private itemFeedbackRepo = new ItemFeedbackRepo();
  private posts = new PostRepo();
  private friends = new FriendRepo();

  //------------------------
  //----User Permissions----
  //------------------------

  createPermissionKey(userId: string, itemId: string) {
    return `${userId}${KEY_DIL}${itemId}`;
  }

  async _getUserDirectPermissionLookupExcludingOwner(userId: string) {
    return Object.fromEntries((await this._listDirectPermissionsForUser(userId)).map((v) => [v.itemId, v]));
  }

  async _listDirectPermissionsForUser(userId: string) {
    const q = this.itemRepo
      .query()

      .from('user_perm')
      .leftJoin('item', 'item._id', 'user_perm.itemId')
      .where('user_perm.userId', userId)
      .select('user_perm.*');
    let permList1 = await q;

    const q2 = this.itemRepo
      .query()
      .from('item')
      .where({'item.userId': userId} as any)
      .select('item._id as itemId')
      .then((items) =>
        items.map((item) => ({
          userId,
          itemId: item.itemId,
          permission: 'owner',
        })),
      );
    let permList2 = await q2;

    return [...permList1, ...permList2];
  }

  async _listDirectPermissionsForUserWithType(userId: string, type: ItemTypeEnum) {
    const q = this.itemRepo
      .query()

      .from('user_perm')
      .leftJoin('item', 'item._id', 'user_perm.itemId')
      .where('user_perm.userId', userId)
      .where('item.type', type)
      .select('user_perm.*');
    let permList1 = await q;

    const q2 = this.itemRepo
      .query()
      .from('item')
      .where({'item.userId': userId} as any)
      .where('item.type', type)
      .select('item._id as itemId')
      .then((items) =>
        items.map((item) => ({
          userId,
          itemId: item.itemId,
          permission: 'owner',
        })),
      );
    let permList2 = await q2;

    return [...permList1, ...permList2];
  }

  async _setUserPermissionList(ctx: RequestContext, targetUserId: string, permissions: Record<string, any>) {
    // check for owner
    Object.values(permissions).forEach((v) => {
      if (v.permission == PermissionType.owner) {
        throw Error('Cannot assign ownership this way, must reassign with ownership transfer first');
      }
    });

    const currentPermissions = await this._listDirectPermissionsForUser(targetUserId);
    const currentItemIdSet = new Set(currentPermissions.map((v) => v.itemId));

    const updatedIds = [];
    for (const [itemId, value] of Object.entries<any>(permissions)) {
      if (!currentItemIdSet.has(itemId)) {
        updatedIds.push(itemId);
      }
      await this._setUserPermission(ctx, targetUserId, itemId, value.permission);
    }
  }

  async _listAllDirectPermissionsForAllUsersPermissionToItem(itemId: string) {
    let item = await this.itemRepo.findById(itemId);

    let permissions = [
      {
        userId: item.userId,
        itemId: itemId,
        permission: PermissionType.owner,
      },
    ];
    return [...permissions, ...(await this.permissions.findMany({itemId}))];
  }

  async _listUserIdsOfAllUserWithDirectPermissionsToItems(ctx: RequestContext, itemIds: Array<string>) {
    const userIds = new Set<string>();
    for (const id of itemIds) {
      const permissions = await this._listAllDirectPermissionsForAllUsersPermissionToItem(id);
      for (const perm of permissions) {
        if (perm.userId) userIds.add(perm.userId);
      }
    }
    return Array.from(userIds);
  }

  async _filterToItemIdsWithPermissionForUser(
    userId: string,
    itemIds: string[],
    permList: string[],
  ): Promise<string[]> {
    const q = this.itemRepo
      .query()
      .from('user_perm')
      .where('user_perm.userId', userId)
      .whereIn('user_perm.itemId', itemIds)
      .whereIn('user_perm.permission', permList)
      .select('user_perm.itemId');
    // Ids, as the name says. It returned `{itemId}` rows, so saveItemCollections compared rows with
    // ids and never removed a non-admin's item from a collection they unticked.
    return ((await q) as Array<{itemId: string}>).map((r) => r.itemId);
  }

  // ROUTE-METHOD
  public async getUserPermissionLookup(ctx: RequestContext, userId: string) {
    await ctx.verifyInAccount(userId);
    return await this._getUserDirectPermissionLookupExcludingOwner(userId);
  }

  private async _listAllUserDirectPermissionRecordsForMultipleUsers(userIds: Array<string>) {
    let itemIdOwnerIdPairs = await this.itemRepo.findWhereIn('userId', userIds).select('item.*');

    let ownerPermissions = itemIdOwnerIdPairs.map((v) => {
      return {
        itemId: v._id,
        userId: v.userId,
        permission: PermissionType.owner,
      };
    });

    let assignPermissions = await this.permissions.findWhereIn('userId', userIds);

    return [...assignPermissions, ...ownerPermissions];
  }

  async _listUserPermissionsToItems(ctx: RequestContext, itemId: string, skipAccessCheck = false) {
    let lookup = await this._getPermissionLookupForItem(ctx, itemId, skipAccessCheck);
    return Object.values(lookup);
  }

  // used for library items
  async _listUserIdsWithPermissionsToItem(ctx: RequestContext, itemId: string, skipAccessCheck = false) {
    let lookup = await this._getPermissionLookupForItem(ctx, itemId, skipAccessCheck);
    return Object.keys(lookup);
  }

  // not efficient
  // Used to add permissions to outgoing data
  // TODO: Maybe have duplicates??!
  // TODO: replace this with something better
  async _getPermissionLookupForAccountUsers(
    accountId: string,
    ids: string[],
  ): Promise<Record<string, UserPermWithDetails[]>> {
    const users = await this.users.listByAccountId(accountId);

    const permissionUserMap = Object.fromEntries(users.map((v) => [v._id, []]));

    const userPermissions = await this._listAllUserDirectPermissionRecordsForMultipleUsers(users.map((v) => v._id));
    userPermissions.forEach((v) => {
      permissionUserMap[v.userId].push(v);
    });

    const permLookup = {};
    const idSet = new Set(ids);
    for (const u of users) {
      const pinnedSet = new Set((u.pinnedItemIds as Array<string>) || []);
      const permArray = permissionUserMap[u._id];
      for (const perm of permArray) {
        if (!idSet.has(perm.itemId)) continue;

        if (!(perm.itemId in permLookup)) permLookup[perm.itemId] = [];

        permLookup[perm.itemId].push({
          userId: u._id,
          username: u.username,
          displayedName: u.displayedName,
          profileImage: u.profileImage,
          permission: perm.permission,
          pinned: pinnedSet.has(perm.itemId),
        } as UserPermWithDetails);
      }
    }
    return permLookup;
  }

  async _getPermissionsForItemIdWithUserInfo(
    ctx: RequestContext,
    itemId: string,
    skipAccessCheck = false,
  ): Promise<UserPermWithDetails[]> {
    let permissions = await this._getPermissionLookupForItem(ctx, itemId, skipAccessCheck);

    let userPerms = [];

    const users = await this.users.listByAccountId(ctx.accountId);
    let userLookup = Object.fromEntries(users.map((v) => [v._id, v]));

    for (const userId in permissions) {
      if (userId in userLookup) {
        let user = userLookup[userId];
        const pinnedSet = new Set((user.pinnedItemIds as Array<string>) || []);

        let perm = permissions[userId];
        userPerms.push({
          userId: user._id,
          username: user.username,
          displayedName: user.displayedName,
          permission: perm.permission,
          permissionDetails: perm,
          profileImage: user.profileImage,
          pinned: pinnedSet.has(perm.itemId),
        });
      }
    }

    return userPerms;
  }

  // make sure to assign owner in permLookup first
  // owner comes from item record (userId)
  private async _populatePermissionsAssignedDirectlyExcludingOwner(
    itemId: string,
    permLookup: Record<string, ItemPermissionDetails>,
  ) {
    const directPermissions = await this.permissions.findMany({itemId});

    for (const perm of directPermissions) {
      if (perm.userId in permLookup) {
        const existing = permLookup[perm.userId];
        if (existing.permission === PermissionType.owner) {
          permLookup[perm.userId] = {
            ...existing,
            direct: true,
            notInLibrary: perm.notInLibrary ?? existing.notInLibrary,
            sharedByUserId: existing.sharedByUserId ?? perm.sharedByUserId ?? undefined,
          };
        }
        continue;
      }

      permLookup[perm.userId] = {...perm, direct: true, inheritedFrom: []};
    }
  }

  // NOTE Should not be used for collections (collections don't inherit permissions)
  private async ___listPermissionInheritedFromParentCollection(
    itemId: string,
  ): Promise<{itemId: string; userId: string; permission: string; notInLibrary: boolean}[]> {
    const q = this.itemRelations
      .query()
      .from('item_relation')
      .leftJoin('user_perm', 'user_perm.itemId', 'item_relation.collectionId')
      .leftJoin('item', 'item._id', 'item_relation.collectionId')
      .where('item_relation.itemId', itemId)
      .select('user_perm.*', 'item._id as collectionId ', 'item.userId as ownerId', 'item.createdAt as ownerCreatedAt');

    const parentPermissions = await q;
    let resultPerms = [];
    let ownerInfo = parentPermissions.find((perm) => !!perm.ownerId);
    if (ownerInfo) {
      resultPerms.push({
        userId: ownerInfo.ownerId,
        permission: PermissionType.owner,
        itemId: ownerInfo.collectionId,
        // Their own collection, taken out of their library: its row says so.
        notInLibrary: parentPermissions.some(
          (perm) =>
            perm.collectionId === ownerInfo.collectionId &&
            perm.userId === ownerInfo.ownerId &&
            perm.notInLibrary === true,
        ),
      });
    }

    for (const perm of parentPermissions) {
      if (!!perm.userId) {
        resultPerms.push({
          userId: perm.userId,
          permission: perm.permission,
          itemId: perm.collectionId,
          notInLibrary: perm.notInLibrary === true,
        });
      }
    }

    return resultPerms;
  }

  private async _populatePermissionsInheritedFromParentCollections(
    itemId: string,
    permLookup: Record<string, ItemPermissionDetails>,
  ) {
    let inheritedPermissions = await this.___listPermissionInheritedFromParentCollection(itemId);

    for (const perm of inheritedPermissions) {
      if (perm.userId in permLookup) {
        let existingPerm = permLookup[perm.userId];
        if (existingPerm.direct) {
          console.log('Already has direct permission, skipping inherited permission', perm.userId);
          continue;
        }
        let inheritedFrom = existingPerm.inheritedFrom || [];
        inheritedFrom.push(perm.itemId);
        existingPerm.inheritedFrom = inheritedFrom;
        if (existingPerm.permission == PermissionType.viewer && perm.permission == PermissionType.editor) {
          existingPerm.permission = PermissionType.editor;
        }
        // One collection of theirs that holds it is enough to have it.
        if (!perm.notInLibrary) delete existingPerm.notInLibrary;
        permLookup[perm.userId] = existingPerm;
      } else {
        //can't inherit owner permission
        let permission = perm.permission == PermissionType.viewer ? PermissionType.viewer : PermissionType.editor;
        permLookup[perm.userId] = {
          userId: perm.userId,
          itemId: itemId,
          direct: false,
          inheritedFrom: [perm.itemId],
          permission: permission,
          // A collection that waits for them, or that they took out, brings its items no further than itself.
          ...(perm.notInLibrary ? {notInLibrary: true} : {}),
        };
      }
    }
  }

  private async _populatePermissionsInheritedAsAdmin(
    ctx: RequestContext,
    permLookup: Record<string, ItemPermissionDetails>,
  ) {
    if (await ctx.isAdmin()) {
      let managedUserIds = new Set(await ctx.getManagedUserIds());
      for (const managedUserId of managedUserIds) {
        if (managedUserId in permLookup) {
          let managedPerm = permLookup[managedUserId];

          if (!(ctx.currentUserId in permLookup)) {
            let perm: ItemPermissionDetails = {
              userId: ctx.currentUserId,
              itemId: managedPerm.itemId,
              // Admins are allowed to manage any item/collection visible in a managed (restricted) user's library.
              // Even if the managed user only has viewer access, the admin should still be able to edit.
              permission: PermissionType.editor,
              inheritedFromUsers: [managedUserId],
              direct: false,
            };
            permLookup[ctx.currentUserId] = perm;
          } else {
            let perm = permLookup[ctx.currentUserId];
            let inheritedFromUsers = perm.inheritedFrom || [];
            inheritedFromUsers.push(managedUserId);
            perm.inheritedFromUsers = inheritedFromUsers;
            if (perm.permission !== PermissionType.editor) perm.permission = PermissionType.editor;

            permLookup[ctx.currentUserId] = perm;
          }
        }
      }
    }
  }

  // ROUTE-METHOD
  async listPermissionsToItemWithUserDetails(ctx: RequestContext, itemId: string, skipAccessCheck = false) {
    try {
      return await this._listUserPermissionsToItemWithUserDetails(ctx, itemId, skipAccessCheck);
    } catch (e) {
      return [];
    }
  }

  // ROUTE-METHOD
  // TODO: why together
  async listPermissionsAndReactions(ctx: RequestContext, itemId: string) {
    const userPermissions = await this.listPermissionsToItemWithUserDetails(ctx, itemId);
    const accountUserIds = userPermissions.map((v) => v.userId);
    const feedback = await this.itemFeedbackRepo.findWhereItemIdWithUsersIn(itemId, accountUserIds);

    const reactions = feedback.map((v) => {
      return {
        userId: v.userId,
        itemId: v.itemId,
        reaction: v.reaction,
      };
    });

    return {permissions: userPermissions, reactions: reactions};
  }

  // OK
  async _getDirectPermissionLookupForItemIdsExcludingOwner(
    userId: string,
    itemIds: string[],
  ): Promise<Record<string, any>> {
    const permissionIds = itemIds.map((v) => this.createPermissionKey(userId, v));
    const permEntries = await this.permissions.findWhereIn('_id', permissionIds);
    return Object.fromEntries(permEntries.map((v) => [v.itemId, v]));
  }

  // OK for collections
  async _getDirectUserPermissionToItemOrCollectionExcludingOwner(
    userId: string,
    itemId: string,
  ): Promise<PermissionType> {
    const entry = await this.permissions.findById(this.createPermissionKey(userId, itemId));
    return entry?.permission;
  }

  // OK
  async _hasPermissionAndInLibrary(
    ctx: RequestContext,
    itemId: string,
    validPermissions: PermissionType[],
  ): Promise<boolean> {
    return await this._hasPermissionDirectlyOrAsAdmin(ctx, itemId, validPermissions, false);
  }

  async _hasEditPermissionForCollection(ctx: RequestContext, collectionId: string): Promise<boolean> {
    return await this._hasPermissionDirectlyOrAsAdmin(ctx, collectionId, PermissionTypeEditableList, false);
  }

  async _hasEditPermissionDirectOrAsAdmin(ctx: RequestContext, itemId: string): Promise<boolean> {
    return await this._hasPermissionDirectlyOrAsAdmin(ctx, itemId, PermissionTypeEditableList, true);
  }

  async _hasSharePermissionDirectOrAsAdmin(ctx: RequestContext, itemId: string): Promise<boolean> {
    return await this._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
  }

  async _hasAnyPermissionDirectOrAsAdmin(ctx: RequestContext, itemId: string): Promise<boolean> {
    return await this._hasPermissionDirectlyOrAsAdmin(ctx, itemId, PermissionTypeList, true);
  }

  async isInLibraryForUser(ctx: RequestContext, targetUserId: string, itemId: string): Promise<boolean> {
    const permLookup = await this._getPermissionLookupForItem(ctx, itemId, true, true);
    const entry = (permLookup as any)?.[targetUserId] as any;
    if (!entry) return false;
    return entry?.notInLibrary !== true;
  }

  // OK
  // TODO: nearly same as : _getUserPermissionToItemLookup but serve differnt purposes - find way to combine
  async _hasPermissionDirectlyOrAsAdmin(
    ctx: RequestContext,
    itemId: string,
    validPermissions: PermissionType[],
    includeOutsideLibrary = true,
  ): Promise<boolean> {
    // Item-level authorization counts as an authorization check. Without this, a route that
    // correctly gates on item permissions rather than on a user-level verify primitive would be
    // reported as unchecked by the authorization observer.
    ctx.recordAuthCheck('itemPermission');

    // first check direct permissions
    const userPerm = await this._getDirectUserPermissionToItemOrCollectionExcludingOwner(ctx.currentUserId, itemId);

    if (userPerm && validPermissions.includes(userPerm)) return true;

    const item = await ctx.getItemById(itemId);
    if (!item) {
      console.error('Item not found:', itemId);
      return false;
    }

    const permLookup = {};

    if (item?.userId)
      permLookup[item.userId] = {userId: item.userId, itemId: itemId, permission: PermissionType.owner, direct: true};

    await this._populatePermissionsAssignedDirectlyExcludingOwner(itemId, permLookup);

    if (item.type != ItemTypeEnum.collection) {
      await this._populatePermissionsInheritedFromParentCollections(itemId, permLookup);
    }

    // Note: these are outside the library and for admin only
    if (includeOutsideLibrary && (await ctx.isAdmin())) {
      await this._populatePermissionsInheritedAsAdmin(ctx, permLookup);
    }

    if (ctx.currentUserId in permLookup) {
      let entry = permLookup[ctx.currentUserId];
      const hasPerm = validPermissions.includes(entry.permission);
      return hasPerm;
    } else return false;
  }

  // TODO: nearly same as : _hasPermissionDirectOrIndirect but serve differnt purposes
  async _getPermissionLookupForItem(
    ctx: RequestContext,
    itemId: string,
    skipAccessCheck = false,
    keepAdminPerms = false,
  ): Promise<Record<string, ItemPermissionDetails>> {
    const item = await this.itemRepo.findById(itemId);
    if (!item) {
      console.error("Item doesn't exist during permission lookup:", itemId);
      return {};
    }

    const permLookup = {};
    if (item?.userId)
      permLookup[item.userId] = {userId: item.userId, itemId: itemId, permission: PermissionType.owner, direct: true};

    await this._populatePermissionsAssignedDirectlyExcludingOwner(itemId, permLookup);

    //check inherited permissions if item is not a collection
    if (item.type != ItemTypeEnum.collection) {
      await this._populatePermissionsInheritedFromParentCollections(itemId, permLookup);
    }

    // Checks only admins. /item/permissions/list and /item/permissionsAndReactions/list check every
    // caller in item.route.ts (SEC-19); internal callers pass skipAccessCheck.
    if ((await ctx.isAdmin()) && !skipAccessCheck && !(ctx.currentUserId in permLookup)) {
      let noAccess = true;

      //if admin, check if item is in account
      await this._populatePermissionsInheritedAsAdmin(ctx, permLookup);
      noAccess = !(ctx.currentUserId in permLookup);

      if (noAccess) {
        console.error("You don't have permission to request this info", ctx.currentUserId);
        throw new Error("You don't have permission to request this info");
      } else {
        // remove currentUserAt this point because its only their to see if it should be able to access this info

        if (!keepAdminPerms) delete permLookup[ctx.currentUserId];
      }
    }
    return permLookup;
  }

  //TODO: need to handle situation where user is owner of an item, but it is in a collection they don't own
  async _listUserPermissionsToItemWithUserDetails(
    ctx: RequestContext,
    itemId: string,
    skipAccessCheck = false,
  ): Promise<UserPermissionRecord[]> {
    const permLookup = await this._getPermissionLookupForItem(ctx, itemId, skipAccessCheck);
    const userIds = Object.keys(permLookup);

    //attach user info
    const userPermissions = (await this.users.findWhereIn('_id', userIds))
      .filter((v) => !!v && !v.deleted)
      .map((v) => {
        return {
          userId: v._id,
          username: v.username,
          permission: permLookup[v._id].permission,
          notInLibrary: !!permLookup[v._id]?.notInLibrary,
          permissionDetails: permLookup[v._id],
          user: removeExtraDetailsFromUser(v),
        };
      });

    return userPermissions;
  }

  // ROUTE-METHOD
  async setUserPermission(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
    permission = PermissionType.editor,
  ) {
    await ctx.verifyAdminPermissions(targetUserId);

    if (!(await this._hasEditPermissionDirectOrAsAdmin(ctx, itemId))) {
      throw new HttpException(403, 'User does not have permission to edit this item');
    }

    await this._setUserPermission(ctx, targetUserId, itemId, permission);
  }

  //needs cleaned up, some not good stuff in here
  async _setUserPermission(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
    permission = PermissionType.editor,
    dontOverride = false,
    allowCrossAccountShare = false,
    notInLibrary = false,
    sharedByUserId: string | null = ctx.currentUserId,
    givenByPost = false,
  ) {
    if (!itemId) {
      throw 'Item id not specified';
    }

    const permId = this.createPermissionKey(targetUserId, itemId);
    const permissionEntry = await this.permissions.findById(permId);

    const item = await this.itemRepo.findById(itemId);
    if (!item) {
      throw `Item ${itemId} not found`;
    }

    const isCurrentOwner = item && item.userId && item.userId == targetUserId;

    if (isCurrentOwner && targetUserId == ctx.currentUserId) {
      throw `Owner cannot assigned new permission this way, must reassign with ownership transfer first`;
    }

    if (permission == PermissionType.owner) {
      throw `Cannot assign ownership this way, must reassign with ownership transfer first`;
    }

    // Generic cross-account permission writes stay blocked unless the caller is the
    // validated friend-share path, which has already enforced network + ownership rules.
    let isCrossAccountShare = false;
    try {
      const targetUser = await ctx.getUserById(targetUserId);
      if (targetUser?.accountId && targetUser.accountId !== ctx.accountId) isCrossAccountShare = true;
    } catch {
      // If user lookup fails, fall through to existing behavior.
    }

    if (isCrossAccountShare && !allowCrossAccountShare) {
      throw new Error('Cross-account permissions are disabled. Use network visibility sharing instead.');
    }

    if (!!permissionEntry && dontOverride) {
      console.log('Permission entry:', permissionEntry, 'already exists, not overriding');
      return;
    }

    const info = {
      _id: permId,
      userId: targetUserId,
      itemId: itemId,
      permission: permission,
      sharedByUserId,
      notInLibrary,
      givenByPost: givenByPost || null,
    };

    await this.permissions.create(info);
    await this.changeLog.logItemChangeForUserIds([targetUserId], [itemId]);
  }

  async _removeUserPermission(userId: string, itemId: string) {
    try {
      const id = this.createPermissionKey(userId, itemId);
      await this.permissions.deleteWithId(id);
    } catch (e) {
      // allow this to file since owner permissions are not stored in the same table
    }
  }

  async transferOwnership(ctx: RequestContext, targetUserId: string, itemId: string) {
    return await this._assignItemOwner(ctx, targetUserId, itemId, false);
  }

  // current user must have edit permission to item
  async _assignItemOwner(ctx: RequestContext, targetUserId: string, itemId: string, force = false) {
    let newOwnerId = targetUserId;
    await ctx.verifyInAccount(newOwnerId);

    const item = await ctx.getItemById(itemId);
    if (!item) {
      throw Error('Item not found');
    }
    const hasEditPermission = await this._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
    if (!hasEditPermission) {
      throw Error("User doesn't have permission to transfer ownership of this item");
    }
    // What a child in library mode owns opens for them, so only a guardian makes them the owner.
    if (!(await ctx.isAdmin()) && this.isLibraryOnlyChild(await ctx.getUserById(newOwnerId))) {
      throw new HttpException(403, 'Only a parent can make them the owner');
    }

    let oldOwnerId = item.userId;

    // fix to check if admin should be able to transfer ownership
    if (hasEditPermission || force) {
      const tx = await this.itemRepo.createTransaction();

      let txItemRepo = new ItemRepo().withTransaction(tx);
      let txPermission = new UserPermRepo().withTransaction(tx);

      // update item owner
      await txItemRepo.updateOwner(itemId, newOwnerId);

      // remove new owners old permission
      let currentUserPermissionId = this.createPermissionKey(newOwnerId, itemId);
      let currentUserPermission = await txPermission.findById(currentUserPermissionId);
      if (currentUserPermission) {
        await txPermission.deleteWithId(currentUserPermissionId);
      }

      // set old owner permission
      let currentOwnerUpdatedPerm = {
        _id: this.createPermissionKey(oldOwnerId, itemId),
        userId: oldOwnerId,
        itemId: itemId,
        permission: PermissionType.editor,
      };
      await txPermission.create(currentOwnerUpdatedPerm);
      // Awaited: an unawaited commit lets the function continue - and return -
      // while the transaction is still settling, so a caller can read back the
      // old owner, and a commit failure surfaces as an unhandled rejection
      // rather than failing the transfer. The siblings at user.service.ts and
      // content_loader.service.ts both await.
      await tx.commit();

      try {
        await AuditLogService.instance.log(ctx, {
          action: 'ownership.transfer',
          entityType: item.type === ItemTypeEnum.collection ? 'collection' : 'item',
          entityId: itemId,
          relatedIds: {oldOwnerUserId: oldOwnerId, newOwnerUserId: newOwnerId},
        });
      } catch (e) {
        console.error('audit_log: failed to log ownership.transfer', e);
      }

      if (ctx.currentUserId != targetUserId) {
        //only if newly added to permissions
        this._sendShareNotification(ctx, targetUserId, item).catch((e) => {
          console.error('Error sending share notification', e);
        });
      }
    }

    return true;
  }

  /** A child whose library is what lets them open a site. */
  private isLibraryOnlyChild(user: any): boolean {
    return user?.type === UserType.restricted && user?.options?.whitelistingEnabled === true;
  }

  /**
   * Whether a role given to someone by name leaves the item out of the person's library, and who it is recorded
   * as shared by. A guardian's choice puts it in. Anyone else's changes only the role: a child in
   * library mode has it in their library only by a guardian's yes, so a brother or sister giving them
   * Editor on a link that waits for them must not open it (HAT-1538).
   */
  async _libraryStateForRole(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
  ): Promise<{notInLibrary: boolean; sharedByUserId: string | null}> {
    const given = {notInLibrary: false, sharedByUserId: ctx.currentUserId};
    if (await ctx.isAdmin()) return given;
    if (!this.isLibraryOnlyChild(await ctx.getUserById(targetUserId))) return given;

    const row = await this.permissions.findById(this.createPermissionKey(targetUserId, itemId));
    if (row) return {notInLibrary: row.notInLibrary === true, sharedByUserId: row.sharedByUserId ?? null};
    return {...given, notInLibrary: !(await this.isInLibraryForUser(ctx, targetUserId, itemId))};
  }

  /**
   * The same for the people of the collections a new one goes in, whom nobody named. It is in the
   * library of whoever has one of those collections in theirs, and waits for whoever they all wait for.
   */
  async _libraryStateFromParents(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
    parentRows: Array<{notInLibrary?: boolean | null; sharedByUserId?: string | null}>,
  ): Promise<{notInLibrary: boolean; sharedByUserId: string | null}> {
    // The second arrival of the same create leaves what was decided about it since.
    const row = await this.permissions.findById(this.createPermissionKey(targetUserId, itemId));
    if (row) return {notInLibrary: row.notInLibrary === true, sharedByUserId: row.sharedByUserId ?? null};
    if (parentRows.length === 0 || parentRows.some((parent) => parent.notInLibrary !== true)) {
      return {notInLibrary: false, sharedByUserId: ctx.currentUserId};
    }
    return {
      notInLibrary: true,
      // Never nobody: a child may put back what nobody shared, as something they took out themselves.
      sharedByUserId: parentRows.find((parent) => parent.sharedByUserId)?.sharedByUserId ?? ctx.currentUserId,
    };
  }

  // ROUTE-METHOD
  async updateItemPermissions(ctx: RequestContext, itemId: string, permissionUpdates: any[]) {
    const item = await this.itemRepo.findById(itemId);
    if (!item) throw Error('item not found');

    // allow user to remove from library if they admin
    let isJustSelfRemove = false;
    if (
      (await ctx.isAdmin()) &&
      permissionUpdates.length == 1 &&
      permissionUpdates[0].userId == ctx.currentUserId &&
      (!permissionUpdates[0].permission || permissionUpdates[0].permission == 'REMOVE')
    ) {
      const permUpdate = permissionUpdates[0];
      if (permUpdate.userId == ctx.currentUserId && (!permUpdate.permission || permUpdate.permission == 'REMOVE'))
        isJustSelfRemove = true;
    }

    if (!isJustSelfRemove) {
      const hasPermission = await this._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

      if (!hasPermission) {
        throw Error("User doesn't have permission");
      }
    }

    const existingPermissions = await this._listAllDirectPermissionsForAllUsersPermissionToItem(itemId);
    const currentPermissionsMap = Object.fromEntries(existingPermissions.map((v) => [v.userId, v]));
    const friendsTakenOff: string[] = [];

    for (const entry of permissionUpdates) {
      if (!entry.permission || entry.permission == 'REMOVE') {
        await this._removeUserPermission(entry.userId, itemId);
        // Granting logs this in `_setUserPermission`; taking back logged nothing, so a child's device
        // went on opening the item from its own copy of the library (HAT-1538).
        await this.changeLog.logItemChangeForUserIds([entry.userId], [itemId]);
        if (item.visibility === 'network' && entry.userId !== item.userId) {
          const person = await ctx.getUserById(entry.userId).catch(() => null);
          if (person?.accountId && person.accountId !== item.accountId) friendsTakenOff.push(entry.userId);
        }

        try {
          await AuditLogService.instance.log(ctx, {
            action: 'permission.remove',
            entityType: item.type === ItemTypeEnum.collection ? 'collection' : 'item',
            entityId: itemId,
            relatedIds: {targetUserId: entry.userId},
          });
        } catch (e) {
          console.error('audit_log: failed to log permission.remove', e);
        }
      } else {
        const {notInLibrary, sharedByUserId} = await this._libraryStateForRole(ctx, entry.userId, itemId);
        await this._setUserPermission(
          ctx,
          entry.userId,
          itemId,
          entry.permission,
          false,
          false,
          notInLibrary,
          sharedByUserId,
        );

        try {
          await AuditLogService.instance.log(ctx, {
            action: 'permission.set',
            entityType: item.type === ItemTypeEnum.collection ? 'collection' : 'item',
            entityId: itemId,
            relatedIds: {targetUserId: entry.userId},
          });
        } catch (e) {
          console.error('audit_log: failed to log permission.set', e);
        }
        if (!(entry.userId in currentPermissionsMap && ctx.currentUserId != entry.userId)) {
          //only if newly added to permissions
          this._sendShareNotification(ctx, entry.userId, item, notInLibrary).catch((e) => {
            console.error('Error sending share notification', e);
          });
        }
      }
    }

    if (friendsTakenOff.length > 0) await this.closeToOtherFriends(ctx, item, friendsTakenOff);
  }

  /**
   * Sharing with one friend used to open the item to every friend (`visibility: 'network'`), so
   * taking that friend off left it open to them (HAT-1557). Friends who were given it by name keep
   * it by their own row, and so do those it was sent to in a post, who had no row until now. What
   * is in a Showcase is open to every friend on purpose and stays so.
   *
   * Each one sent it in a post keeps it while they are still a friend of whoever sent the post, and
   * the row says that person shared it. Checked against the friends of whoever takes a friend off
   * here, a guardian who is not a friend of their child's friends took the item from all of them
   * (HAT-1576), and a row recorded as the guardian's stayed when the child and that friend stopped
   * being friends (`removeSharesBetween`).
   */
  private async closeToOtherFriends(ctx: RequestContext, item: Item, takenOff: string[]) {
    if (await this.isInShowcase(item)) return;

    const familyIds = new Set((await this.users.listByAccountId(item.accountId)).map((user) => user._id));
    const posts = await this.posts
      .query()
      .whereIn('userId', [...familyIds])
      .whereNull('deletedAt')
      .whereRaw('"attachedItems"::text LIKE ?', [`%${item._id}%`])
      .select('userId', 'sharedWith');
    const friendsOf = new Map<string, Set<string>>();
    const sentBy = new Map<string, string>();
    for (const post of posts) {
      if (!post.userId || !Array.isArray(post.sharedWith)) continue;
      if (!friendsOf.has(post.userId)) {
        const rows = await this.friends.listFriendIds(post.userId);
        friendsOf.set(post.userId, new Set(rows.map((row) => row.friendUserId)));
      }
      for (const userId of post.sharedWith) {
        if (!userId || familyIds.has(userId) || takenOff.includes(userId) || sentBy.has(userId)) continue;
        if (friendsOf.get(post.userId)!.has(userId)) sentBy.set(userId, post.userId);
      }
    }
    for (const [userId, senderId] of sentBy) {
      await this._setUserPermission(ctx, userId, item._id, PermissionType.viewer, true, true, true, senderId);
    }

    // A collection stays where the family finds it, on its owner's profile; an item has no such setting.
    const visibility = item.type === ItemTypeEnum.collection ? 'shared' : 'private';
    await this.itemRepo.updateWithId(item._id, {visibility} as any);
    await this.changeLog.logItemChangeForUserIds([item.userId], [item._id]);
  }

  /** In a Showcase, or in a collection that is, at any depth. */
  private async isInShowcase(item: Item): Promise<boolean> {
    const visited = new Set<string>();
    let level: Item[] = [item];
    while (level.length > 0 && visited.size < 75) {
      if (level.some((parent) => parent.subType === 'defaultShowcaseCollection')) return true;
      level.forEach((parent) => visited.add(parent._id));
      const relations = await this.itemRelations.query().whereIn(
        'itemId',
        level.map((parent) => parent._id),
      );
      const parentIds = [...new Set(relations.map((relation) => relation.collectionId))].filter(
        (id) => id && !visited.has(id),
      );
      level = parentIds.length > 0 ? await this.itemRepo.findWhereIdIn(parentIds) : [];
    }
    return false;
  }

  /**
   * Two people who stop being friends lose what each gave the other: the rows on what the other
   * owns, and those the other's own sharing made. Family rows are never touched, and neither is a
   * row on what the holder owns: it is what keeps their copy of a link from the other's post out of
   * their library (`createPostAttachmentCopy`), and without it the copy was in it (CRF-1).
   */
  async removeSharesBetween(userId: string, otherUserId: string) {
    const [user, other] = await Promise.all([this.users.findById(userId), this.users.findById(otherUserId)]);
    if (!user?.accountId || !other?.accountId || user.accountId === other.accountId) return;

    for (const [holder, giver] of [
      [userId, otherUserId],
      [otherUserId, userId],
    ]) {
      const rows = await this.permissions
        .query()
        .from('user_perm')
        .join('item', 'item._id', 'user_perm.itemId')
        .where('user_perm.userId', holder)
        .where((given) =>
          given
            .where('item.userId', giver)
            .orWhere((shared) => shared.where('user_perm.sharedByUserId', giver).whereNot('item.userId', holder)),
        )
        .select('user_perm._id as _id', 'user_perm.itemId as itemId');
      if (rows.length === 0) continue;
      await this.permissions
        .query()
        .whereIn(
          '_id',
          rows.map((row) => row._id),
        )
        .delete();
      await this.changeLog.logItemChangeForUserIds(
        [holder],
        rows.map((row) => row.itemId),
      );
    }
  }

  /**
   * Friends taken off a post, or on one that is deleted, lose what only posts gave them (CRF-15):
   * they had the item, and what was added to a collection later, after the post was gone from their
   * feed. `postIds` are the posts it goes with. A row stays when another live post from the item's
   * family still gives it to them, when it was shared by name, or when it is from before posts were
   * recorded. Called before the post changes, so a failure leaves both as they were.
   */
  async takeBackPostShares(postIds: string[], itemIds: string[], userIds: string[]) {
    if (postIds.length === 0 || itemIds.length === 0 || userIds.length === 0) return;
    const rows: Array<{_id: string; userId: string; itemId: string}> = await this.permissions
      .query()
      .whereIn('userId', userIds)
      .whereIn('itemId', itemIds)
      .where('givenByPost', true)
      .select('_id', 'userId', 'itemId');

    for (const itemId of new Set(rows.map((row) => row.itemId))) {
      const item = await this.itemRepo.findById(itemId);
      const family = item?.accountId ? await this.users.listByAccountId(item.accountId) : [];
      const otherPosts = await this.posts
        .query()
        .whereIn(
          'userId',
          family.map((user) => user._id),
        )
        .whereNotIn('_id', postIds)
        .whereNull('deletedAt')
        // An older post holds its attachments in `data`.
        .whereRaw('("attachedItems"::text LIKE ? OR "data"::text LIKE ?)', [`%${itemId}%`, `%${itemId}%`])
        .select('sharedWith');
      const stillGiven = new Set(otherPosts.flatMap((post) => (Array.isArray(post.sharedWith) ? post.sharedWith : [])));

      const gone = rows.filter((row) => row.itemId === itemId && !stillGiven.has(row.userId));
      if (gone.length === 0) continue;
      await this.permissions
        .query()
        .whereIn(
          '_id',
          gone.map((row) => row._id),
        )
        .delete();
      await this.changeLog.logItemChangeForUserIds(
        gone.map((row) => row.userId),
        [itemId],
      );
    }
  }

  // ROUTE-METHOD
  async shareItemWithUsers(
    ctx: RequestContext,
    itemId: string,
    targetUserIds: string[],
    permission = PermissionType.editor,
    skipNotification = false,
    viewerIfRestricted = false,
    notInLibrary = false,
    forceViewerForCrossAccount = false,
    allowSameAccountNonAdminShare = false,
    /** A post gives it to a friend, who loses it with the post (`takeBackPostShares`). */
    givenByPost = false,
  ) {
    if (!targetUserIds || targetUserIds.length == 0) return;

    await ctx.verifyInNetwork(targetUserIds);

    const item = await this.itemRepo.findById(itemId);
    if (!item) {
      throw Error('Item not found');
    }
    // check permission to item
    const hasPermission = await this._hasSharePermissionDirectOrAsAdmin(ctx, itemId);
    if (!hasPermission) {
      throw new HttpException(403, "User doesn't have permission to share this item");
    }

    for (const targetUserId of targetUserIds) {
      if (targetUserId && targetUserId != ctx.currentUserId)
        await this._shareItemWithUser(
          ctx,
          targetUserId,
          item,
          permission,
          skipNotification,
          viewerIfRestricted,
          notInLibrary,
          forceViewerForCrossAccount,
          allowSameAccountNonAdminShare,
          givenByPost,
        );
    }
  }

  async _shareItemWithUser(
    ctx: RequestContext,
    targetUserId: string,
    item: Item,
    permission: PermissionType,
    skipNotification = false,
    viewerIfRestricted = false,
    notInLibrary = false,
    forceViewerForCrossAccount = false,
    allowSameAccountNonAdminShare = false,
    givenByPost = false,
  ) {
    const targetUser = await ctx.getUserById(targetUserId);
    if (!targetUser || targetUser.deleted) {
      throw new Error('Target user not found');
    }

    // The owner already has it. A row for them could only take it out of their own library: a
    // post sharing an item back to its owner wrote `notInLibrary` for them (HAT-984).
    if (targetUserId === item.userId) return;

    const isTargetInSameAccount = targetUser.accountId === ctx.accountId;
    if (isTargetInSameAccount) {
      await ctx.verifyInAccount(targetUserId);

      if (!(await ctx.isAdmin()) && targetUser.type != UserType.admin && !allowSameAccountNonAdminShare) {
        console.error(
          `Only admins can share with other non admin users user (not throwing error, just skipping). CurrentUser: ${ctx.currentUserId}, Item: ${item._id}, user: ${targetUserId}`,
        );
        return;
      }

      if (viewerIfRestricted && targetUser.type != UserType.restricted) {
        permission = PermissionType.viewer;
      }
    } else {
      // Friend share (cross-account)
      // IMPORTANT: Never allow a user to re-share content that belongs to a different account.
      // Cross-account sharing must only be initiated for content that is owned within the sharer's account.
      // This prevents accidentally (or maliciously) adding permissions/keys to a friend's content.
      await ctx.verifyInAccount(item.userId, 'You can only share an item with friends if it belongs to your account');

      if (permission === PermissionType.owner) {
        throw new Error('Friend sharing cannot grant ownership');
      }

      if (forceViewerForCrossAccount) {
        permission = PermissionType.viewer;
      }
    }

    await this._setUserPermission(
      ctx,
      targetUserId,
      item._id,
      permission || PermissionType.editor,
      true,
      !isTargetInSameAccount,
      notInLibrary,
      ctx.currentUserId,
      givenByPost && !isTargetInSameAccount,
    );
    // A share leaves a row the friend already has as it is. Given by name now, it no longer goes with
    // the post that made it.
    if (!isTargetInSameAccount && !givenByPost) {
      await this.permissions
        .query()
        .where({_id: this.createPermissionKey(targetUserId, item._id), givenByPost: true} as any)
        .update({givenByPost: null} as any);
    }

    // A post says what it shares in its own notice (HAT-1538): one more for each link in it said the
    // same thing again.
    if (skipNotification) return;

    this._sendShareNotification(ctx, targetUserId, item, notInLibrary).catch((e) => {
      console.error('Error sending share notification', e);
    });
  }

  async _sendShareNotification(ctx: RequestContext, targetUserId: string, item: Item, notInLibrary = false) {
    const currentUser = await ctx.getCurrentUser();
    const targetUser = await ctx.getUserById(targetUserId);

    const pathst = item.type == 'col' ? 'collection' : 'item';
    // The server cannot read an item's name (it is encrypted), so the words say what kind of thing it is.
    const kind = item.type == 'col' ? 'a collection' : 'an item';

    const isCrossAccountShare = !!(targetUser?.accountId && targetUser.accountId !== ctx.accountId);

    const sender = `<a href="TS_BASE_PATH#/user/profile/${currentUser?._id}">${currentUser.username}</a>`;
    const thing = `<a href="TS_BASE_PATH#/${pathst}/${item._id}">${kind}</a>`;
    // "Added to your library" only when it was: a share waiting under Not in library says shared.
    const saysShared = isCrossAccountShare || notInLibrary;
    const message = saysShared ? `${sender} shared ${thing} with you.` : `${sender} added ${thing} to your library.`;

    // A push for a friend or another adult (HAT-877). Not for a child in the sharer's own family: a
    // guardian filling a child's library would send one for every item.
    const sendPush = isCrossAccountShare || targetUser?.type !== UserType.restricted;

    const notificationData = {
      title: saysShared
        ? `${currentUser.username} shared ${kind} with you.`
        : `${currentUser.username} added ${kind} to your library.`,
      message: message.replace(/TS_BASE_PATH/g, '/kindredapp/'),
      emailMessage: message.replace(/TS_BASE_PATH/g, `${config.serverHostname}/kindredapp/`),
      refInfo: {
        refId: item._id,
        refType: item.type,
      },
    };
    await this.notificationsService.addUserNotification(
      ctx,
      NotificationType.SHARED_ITEM,
      currentUser?._id,
      targetUser?.accountId || ctx.accountId,
      targetUserId,
      notificationData,
      sendPush,
    );
  }

  async _deleteCollectionFromAllUserPermissions(collectionId) {
    const permissions = await this._listAllDirectPermissionsForAllUsersPermissionToItem(collectionId);
    for (const p of permissions) {
      await this._removeUserPermission(p.userId, p.itemId);
    }
  }
}

export default PermissionService;
