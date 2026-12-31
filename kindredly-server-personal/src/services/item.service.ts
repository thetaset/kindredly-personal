import {HttpException} from '@/exceptions/HttpException';
import {v4 as uuidv4} from 'uuid';
import EventAuditService from './record_event.service';

import {AccountRepo} from '@/db/account.repo';
import {ItemRepo} from '@/db/item.repo';
import {PostRepo} from '@/db/post.repo';
import {UserRepo} from '@/db/user.repo';
import Item from 'tset-sharedlib/schemas/public/Item';
import {UserMessageError} from 'tset-sharedlib/user-message';
import AccessRequestService from './access_request.service';
import FeedbackService from './feedback.service';
import ItemRelationService from './item.relations';
import NotificationService from './notification.service';
import PermissionService from './permission.service';
import {AuditLogService} from './audit_log.service';
import {RequestContext} from '../base/request_context';
import {UserPermRepo} from '@/db/user_perm.repo';
import {ItemRelationRepo} from '@/db/item_relation.repo';
import {SubscriptionRepo, SUBSCRIPTION_LIBRARY_COLLECTION_REF_TYPES} from '@/db/subscription.repo';
import ChangeLogService from './change_log.service';
import {SyncType} from '@/db/user_changelog.repo';
import UserFileService from './user_file.service';
import {EventRecordName, EventRecordType, NotificationType} from '@/typing/enum_strings';
import {
  ItemAttachment,
  ItemTypeEnum,
  ItemFeedbackView,
  PermissionType,
  PermissionTypeList,
  PermissionTypeEditableList,
  UserType,
  ItemInfoView,
  ItemRelationView,
  SharedItemReactionView,
} from 'tset-sharedlib/shared.types';
import ItemFeedback from 'tset-sharedlib/schemas/public/ItemFeedback';
import {logger} from '@/utils/logger';
import {DynamicObject} from '@/utils/crypto_util';
import {assertEncInfoUpdateIsSafe, payloadContainsCiphertext} from '@/utils/encinfo_guards';
import {SysInfoRepo} from '@/db/sysinfo.repo';
import {container} from '@/inversify.config';
import {CANONICAL_CATEGORIES} from 'tset-sharedlib/publishedCategoryMapping';
import {SaveItemRequest, SaveItemResponse, CreateCollectionOptions, UpdateItemResponse} from 'tset-sharedlib/api';
import {familyCopyItemId, postAttachmentCopyKey, postCopyItemId} from 'tset-sharedlib/post-copy';
import {getFeedbackData} from '@/utils/feedback_helpers';
import {escapeHtml} from '@/utils/text_utils';
import {computeFeedbackUpdate} from 'tset-sharedlib/feedback.utils';
import {isEligibleForRestrictedLibraryHide, normalizeSubTypeForType} from 'tset-sharedlib/content.types';
import {getDetailsByAccountType} from '@/defaults/products_and_plans';

/**
 * How long after filing an item a "let them know" still counts as being about that add.
 * Generous on purpose -- the popup's checkbox is answered in seconds, and this only has to be
 * short enough that it cannot be used to re-announce something from last week.
 */
const NOTIFY_AFTER_ADD_WINDOW_MS = 10 * 60 * 1000;

/** Most items one `/item/archiveMany` call takes. Each costs a few permission reads; the client sends 200. */
export const ARCHIVE_ITEMS_MAX = 500;

const validAttributes = new Set([
  'name',
  'description',
  'comment',
  'type',
  'subType',
  'permanent',
  'visibility',
  'categories',
  'tags',
  'useCriteria',
  'kinds',
  'url',
  'patterns',
  'imageFilename',
  'info',
  'meta',
  'metaUpdatedAt',
  'published',
  'publishId',
  'publishIdBlindKey',
  'publishName',
  'publishDescription',
  'publishVisibilityCode',
  'publishUpdateType',
  'publishType',
  'publishConfig',
  'deleted',
  'sourceInfo',
  'archived',
  'encInfo',
  'encrypted',
]);

/**
 * Fields a change can touch and still be journalled `detailsOnly` (SYNC-17): an item's own details,
 * which neither add to nor take from what a collection holds, nor change who can see it. Kept
 * deliberately short. Anything else (`type`, `visibility`, `deleted`, `archived`, the publish fields,
 * the content rules `patterns`, `useCriteria` and `kinds`) leaves the row without the flag, and a
 * changed collection is then sent with all its members, as before.
 */
export const DETAILS_ONLY_FIELDS = new Set([
  'name',
  'description',
  'comment',
  'imageFilename',
  'tags',
  'categories',
  'info',
  'meta',
  'metaUpdatedAt',
  'sourceInfo',
  'encInfo',
  'encrypted',
]);

export function getSanitizedItemForSaving(data: Item): Item {
  let newData: Item = {};
  for (const [key, value] of Object.entries(data)) {
    if (validAttributes.has(key)) {
      newData[key] = value;
    }
  }

  const normalizedSubType = normalizeSubTypeForType(newData.type, newData.subType);
  if (normalizedSubType) {
    newData.subType = normalizedSubType;
  } else if (Object.prototype.hasOwnProperty.call(newData, 'subType')) {
    newData.subType = null;
  }

  return newData;
}

export function checkIfItemIsEncrypted(data: Item) {
  let encrypted = false;
  if (data?.encInfo && 'decrypt' in data.encInfo && data.encInfo.decrypt === true) {
    data.encInfo = null;
  }
  if (data?.encInfo != null && Array.isArray((data as any).encInfo?.keys) && (data as any).encInfo.keys.length > 0) {
    encrypted = true;
  }
  return encrypted;
}

export function hasValidEncInfoKeys(encInfo: any): boolean {
  return !!(encInfo && typeof encInfo === 'object' && Array.isArray(encInfo.keys) && encInfo.keys.length > 0);
}

interface UserData {
  collectionIdHistory?: string[];
}

const NEW_ITEM_ID_PATTERN = /^(item|col)_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/**
 * A device's `newItemId` (OFS-1) is the id the server would have made: `col_` and a v4 uuid for a
 * collection, `item_` and a v4 uuid for anything else.
 */
function assertNewItemId(newItemId: unknown, type: string | null | undefined): asserts newItemId is string {
  const match = typeof newItemId === 'string' ? NEW_ITEM_ID_PATTERN.exec(newItemId) : null;
  const prefix = type === ItemTypeEnum.collection ? 'col' : 'item';
  if (!match || match[1] !== prefix) {
    throw new HttpException(400, `newItemId must be ${prefix}_ followed by a v4 uuid`);
  }
}

/** `ifUpdatedAt` from a request (OFS-2), or 400 when it isn't a time. */
function parseIfUpdatedAt(value: unknown): Date | null {
  if (value == null || value === '') return null;
  const at = typeof value === 'string' ? new Date(value) : null;
  if (!at || Number.isNaN(at.getTime())) {
    throw new HttpException(400, 'ifUpdatedAt must be a time');
  }
  return at;
}

/** Whether a stored `updatedAt` is later than `since`, to the millisecond (see `updateWithIdIfUnchangedSince`). */
function changedSince(updatedAt: Date | string | null | undefined, since: Date): boolean {
  if (!updatedAt) return false;
  return new Date(updatedAt).getTime() > since.getTime();
}

class ItemService {
  private accounts = new AccountRepo();
  private permissionsRepo = new UserPermRepo();
  private itemRelations = new ItemRelationRepo();
  private evenLogService = new EventAuditService();
  private feedbackService = new FeedbackService();

  private itemRepo = new ItemRepo();
  private postRepo = new PostRepo();
  private subscriptionRepo = new SubscriptionRepo();
  private notificationsService = container.resolve(NotificationService);

  private permissionService = new PermissionService();
  private users = new UserRepo();
  private accessRequestService = new AccessRequestService();
  private itemRelationService = new ItemRelationService();
  private changeLoggerService = new ChangeLogService();
  private userFileService = container.resolve(UserFileService);
  private sysInfo = new SysInfoRepo();

  // ROUTE-METHOD
  // Removes a user file safely:
  // 1) Detaches any item attachments referencing this fileId where caller can edit the item.
  // 2) Deletes the underlying user_file + stored bytes only if no items still reference it.
  async removeUserFileById(
    ctx: RequestContext,
    fileId: string,
  ): Promise<{
    deleted: boolean;
    removedAttachmentCount: number;
    detachedFromItemCount: number;
    blockedItemIds: string[];
    remainingItemIds: string[];
  }> {
    if (!fileId) {
      throw new Error('Missing fileId');
    }

    const userFile = await this.userFileService.getUserFileMetaById(ctx, fileId);
    if (!userFile) {
      throw new Error('UserFile not found');
    }

    await ctx.verifySelfOrAdmin(userFile.userId as any);

    const itemsWithFile = await this.itemRepo.findItemsWithFileId(fileId);
    const blockedItemIds: string[] = [];
    let removedAttachmentCount = 0;
    let detachedFromItemCount = 0;

    for (const item of itemsWithFile) {
      const itemId = item._id as any;
      if (!itemId) {
        continue;
      }

      const canEdit = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
      if (!canEdit) {
        blockedItemIds.push(itemId);
        continue;
      }

      const attachmentData = (item as any).attachments || {entries: []};
      const attachments = attachmentData?.entries || [];
      const remainingAttachments = attachments.filter((a: any) => a?.fileId !== fileId);
      const removedCountForItem = attachments.length - remainingAttachments.length;

      if (removedCountForItem > 0) {
        removedAttachmentCount += removedCountForItem;
        detachedFromItemCount += 1;
        attachmentData.entries = remainingAttachments;
        await this.itemRepo.updateWithId(itemId, {attachments: attachmentData});
      }
    }

    const remainingItems = await this.itemRepo.findItemsWithFileId(fileId);
    const remainingItemIds = remainingItems.map((i: any) => i._id).filter(Boolean);
    if (remainingItemIds.length > 0) {
      return {
        deleted: false,
        removedAttachmentCount,
        detachedFromItemCount,
        blockedItemIds,
        remainingItemIds,
      };
    }

    await this.userFileService._removeUserFileById(ctx, fileId);

    return {
      deleted: true,
      removedAttachmentCount,
      detachedFromItemCount,
      blockedItemIds,
      remainingItemIds: [],
    };
  }

  // ROUTE-METHOD
  // Scans a user's files for ones that appear unused (not referenced by any item attachments).
  // Optionally deletes them in bulk using removeUserFileById() for safety.
  async cleanupUnusedUserFiles(
    ctx: RequestContext,
    input: {
      userId?: string;
      dryRun?: boolean;
      maxToScan?: number;
      maxToDelete?: number;
    },
  ): Promise<{
    scannedCount: number;
    candidateCount: number;
    deletedCount: number;
    bytesFreed: number;
    candidates: Array<{
      fileId: string;
      filename?: string | null;
      fileType?: string | null;
      fileSize?: number | null;
      refType?: string | null;
      refId?: string | null;
    }>;
    errors: Array<{fileId: string; error: string}>;
  }> {
    const targetUserId = input?.userId || (ctx as any).userId;
    if (!targetUserId) {
      throw new Error('Missing userId');
    }

    await ctx.verifySelfOrAdmin(targetUserId);

    const dryRun = input?.dryRun !== false;
    const maxToScan = Math.max(1, Math.min(Number(input?.maxToScan ?? 1000), 5000));
    const maxToDelete = Math.max(1, Math.min(Number(input?.maxToDelete ?? 200), 2000));

    const userFiles = await this.userFileService.listFilesForUser(ctx, targetUserId);
    const scanList = userFiles.slice(0, maxToScan);

    const candidates: Array<{
      fileId: string;
      filename?: string | null;
      fileType?: string | null;
      fileSize?: number | null;
      refType?: string | null;
      refId?: string | null;
    }> = [];

    // A file is unused only when nothing can still need it. "No item's attachments name it" is not
    // that: an item's picture is named by `imageFilename` and a post's pictures by the post, so
    // the sweep offered every item picture and post image for deletion (CLN-76).
    const files = (scanList as any[]).filter((uf) => !!uf?._id);
    const ownerIds = (refType: string) =>
      Array.from(new Set(files.filter((uf) => uf.refType === refType && uf.refId).map((uf) => uf.refId as string)));
    const itemOwnerIds = ownerIds('item');
    const postOwnerIds = ownerIds('post');
    const ownerItemById = new Map(
      (itemOwnerIds.length ? await this.itemRepo.findWhereIdIn(itemOwnerIds) : []).map((i) => [i._id, i]),
    );
    const livePostIds = new Set(
      (postOwnerIds.length ? await this.postRepo.findWhereIdIn(postOwnerIds) : []).map((p) => p._id),
    );
    const picturesInUse = await this.itemRepo.listImageFilenamesInUse(
      files.filter((uf) => uf.refType === 'item').map((uf) => 'uf_' + uf._id),
    );

    const isUnused = async (uf: any): Promise<boolean> => {
      // A post's pictures live as long as the post.
      if (uf.refType === 'post') return !!uf.refId && !livePostIds.has(uf.refId);
      // Any other kind is one this sweep cannot check, so it is never offered.
      if (uf.refType !== 'item' || !uf.refId) return false;
      if (picturesInUse.has('uf_' + uf._id)) return false;
      const itemsWithFile = await this.itemRepo.findItemsWithFileId(uf._id);
      if (itemsWithFile && itemsWithFile.length > 0) return false;
      const owner = ownerItemById.get(uf.refId) as any;
      if (!owner) return true;
      // An sv:2 item keeps its picture name in the encrypted blob; the server cannot tell.
      return Number(owner.encInfo?.sv ?? 1) < 2;
    };

    for (const uf of files) {
      const fileId = uf._id;
      if (await isUnused(uf)) {
        candidates.push({
          fileId,
          filename: uf?.filename ?? null,
          fileType: uf?.fileType ?? null,
          fileSize: uf?.fileSize ?? null,
          refType: uf?.refType ?? null,
          refId: uf?.refId ?? null,
        });
      }
    }

    let deletedCount = 0;
    let bytesFreed = 0;
    const errors: Array<{fileId: string; error: string}> = [];

    if (!dryRun) {
      const toDelete = candidates.slice(0, maxToDelete);
      for (const c of toDelete) {
        try {
          const r = await this.removeUserFileById(ctx, c.fileId);
          if (r?.deleted) {
            deletedCount += 1;
            const n = Number(c.fileSize ?? 0);
            if (Number.isFinite(n) && n > 0) bytesFreed += n;
          }
        } catch (e) {
          errors.push({fileId: c.fileId, error: String(e)});
        }
      }
    }

    return {
      scannedCount: scanList.length,
      candidateCount: candidates.length,
      deletedCount,
      bytesFreed,
      candidates,
      errors,
    };
  }

  //--------------------
  //-------Common ---------
  //--------------------

  async _getAllCategories() {
    // The category vocabulary is now the canonical Category Explorer "general" leaves
    // (see publishedCategoryMapping). All leaves are available for browsing/assignment.
    return CANONICAL_CATEGORIES.map((cat) => ({...cat, available: true}));
  }

  async _getAvailCategories(): Promise<string[]> {
    const cats = (await this.sysInfo.findById('cats')) as DynamicObject;

    if (!cats) return [];
    else {
      logger.info('cats', cats);
      let catsList = cats?.data?.items || [];
      return catsList;
    }
  }

  async getCategories() {
    return await this._getAllCategories();
  }

  async _getItemsByQuery(query): Promise<Item[]> {
    return await this.itemRepo.findMany(query);
  }

  async _getItemsWithIdWhere(ids: string[], query): Promise<Item[]> {
    return await this.itemRepo.findMany(query).whereIn('_id', ids);
  }

  async _getCollectionCount(accountId: string) {
    return await this.itemRepo.countRows({accountId, type: ItemTypeEnum.collection});
  }

  /** Collections someone made, leaving out the one-per-person system collections every account
   * gets (`SYSTEM_COLLECTION_SUBTYPES` in tset-sharedlib's itemFile.ts holds the same three). */
  async _getMadeCollectionCount(accountId: string) {
    return await this.itemRepo.countFromQuery(
      this.itemRepo
        .query()
        .where({accountId, type: ItemTypeEnum.collection})
        .where((q) =>
          q
            .whereNull('subType')
            .orWhereNotIn('subType', ['defaultQuickbar', 'defaultSharedCollection', 'defaultShowcaseCollection']),
        ),
    );
  }

  async _getLibraryItemCount(accountId: string) {
    return await this.itemRepo.countFromQuery(
      this.itemRepo.query().where({accountId}).whereNot({type: ItemTypeEnum.collection}),
    );
  }

  private async getAccountPlanLimits(ctx: RequestContext) {
    const account = await ctx.getAccount();
    return getDetailsByAccountType(account?.accountType);
  }

  private async assertCanCreateLibraryItem(ctx: RequestContext) {
    const limits = await this.getAccountPlanLimits(ctx);
    const maxTotalItems = Number(limits?.maxTotalItems ?? 0);
    if (!maxTotalItems) {
      return;
    }

    const itemCount = await this._getLibraryItemCount(ctx.accountId);
    if (itemCount >= maxTotalItems) {
      throw new UserMessageError(
        `You already have the maximum number (${maxTotalItems}) of library items in your account.`,
      );
    }
  }

  async updateAvailCategories(categories: string[], replace = false) {
    if (!categories || !Array.isArray(categories)) {
      console.error('Failed to update categories, with ', categories);
      return;
    }

    logger.info('Updating available categories in database', categories);
    const currentCats = replace ? [] : (await this._getAvailCategories()) || [];

    const cats = new Set([...currentCats, ...categories]);

    //TODO: silly to sort here
    const catsList = Array.from(cats).filter((v) => !!v);
    logger.info('catsList', catsList);
    await this.sysInfo.create({_id: 'cats', data: {items: catsList}});
  }

  // ROUTE-METHOD
  async getPathTree(ctx: RequestContext, targetUserId: string, itemId: string, selectedParentId = null) {
    await ctx.verifyInAccount(targetUserId);
    return await this._getPathTree(ctx, targetUserId, itemId, selectedParentId);
  }

  async _getPathTree(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
    selectedParentId = null,
    depth = 0,
    results: Array<{item: Item; others: Item[]; earlyEnd: boolean}> = [],
    maxDepth = 6,
  ): Promise<Array<{item: Item; others: Item[]; earlyEnd: boolean}>> {
    let parentsItemView = await this._getParentItemsForUser(ctx, targetUserId, itemId);
    let parents = parentsItemView ? parentsItemView.map((v) => v.details) : [];

    if (!parents || parents.length == 0) {
      return results;
    } else {
      let selectedParentIdx = 0;

      if (selectedParentId) {
        selectedParentIdx = parents.findIndex((v) => v._id == selectedParentId);
      }

      const item = parents[selectedParentIdx];
      selectedParentId = item._id;
      parents.splice(selectedParentIdx, 1);
      const earlyEnd = depth >= maxDepth;

      results.push({item: item, others: parents, earlyEnd: earlyEnd});
      if (earlyEnd) {
        return results;
      } else {
        return await this._getPathTree(ctx, targetUserId, selectedParentId, null, depth + 1, results);
      }
    }
  }

  //------------------------
  //----- Collections-------
  //------------------------

  /**
   * The second arrival of a collection create with a `newItemId` (OFS-1): its details saved over,
   * if it is the target person's (anyone else's id is refused), and the rest of a create done
   * again — its parents, their people's permissions, the change log — since the first arrival may
   * have stopped after inserting the row (OFS-15). Each step is safe to repeat; no notifications.
   */
  private async saveOverOwnNewCollection(
    ctx: RequestContext,
    existing: Item | null | undefined,
    targetUserId: string,
    details: Partial<Item>,
    options: CreateCollectionOptions,
  ): Promise<string> {
    const collectionId = await this.saveOverOwnNewItem(ctx, existing, targetUserId, details);
    await this.placeAndShareNewCollection(ctx, targetUserId, collectionId, null, options);
    return collectionId;
  }

  /**
   * A new collection put in its parents and shared with their people (or `permList`), and the
   * change logged for everyone who has it. `item` is given for the share notifications; null
   * sends none.
   */
  private async placeAndShareNewCollection(
    ctx: RequestContext,
    targetUserId: string,
    itemId: string,
    item: Item | null,
    options: CreateCollectionOptions,
  ): Promise<void> {
    const collectionIds = options?.collectionIds || [];
    const skipNotifications = !item || options?.skipNotifications === true;
    const permList = [...(options?.permList || [])];
    // Named by whoever makes it, not people of a collection it goes in.
    const named = permList.length > 0;

    // add item to parents
    for (const colId of collectionIds) {
      await this.itemRelationService._addItemToCollection(ctx, colId, itemId, ItemTypeEnum.collection);
    }

    const parentRows: Record<string, Array<{notInLibrary?: boolean | null; sharedByUserId?: string | null}>> = {};
    if (permList.length == 0 && collectionIds.length > 0) {
      const permMap: Record<string, {userId: string; permission: PermissionType}> = {};
      for (const pcolId of collectionIds) {
        const parentPerms = await this.permissionService._listAllDirectPermissionsForAllUsersPermissionToItem(pcolId);
        // One per person: an owner's own row, which may say they took it out, comes after the owner entry.
        const rowOf: Record<string, (typeof parentPerms)[number]> = {};
        for (const parentPerm of parentPerms) {
          permMap[parentPerm.userId] = parentPerm as {userId: string; permission: PermissionType};
          rowOf[parentPerm.userId] = parentPerm;
        }
        for (const [userId, row] of Object.entries(rowOf)) (parentRows[userId] ??= []).push(row);
      }
      permList.push(...Object.values(permMap));
    }

    for (const perm of permList) {
      if (perm.userId != targetUserId && PermissionTypeList.includes(perm.permission)) {
        let addedPermission = perm.permission;

        //We can only have one owner, the user adding the collection
        if (addedPermission == PermissionType.owner) addedPermission = PermissionType.editor;
        const {notInLibrary, sharedByUserId} = named
          ? await this.permissionService._libraryStateForRole(ctx, perm.userId, itemId)
          : await this.permissionService._libraryStateFromParents(
              ctx,
              perm.userId,
              itemId,
              parentRows[perm.userId] || [],
            );
        await this.permissionService._setUserPermission(
          ctx,
          perm.userId,
          itemId,
          addedPermission,
          false,
          false,
          notInLibrary,
          sharedByUserId,
        );

        if (item && ctx.currentUserId != perm.userId && perm.permission != PermissionType.owner && !skipNotifications) {
          this.permissionService._sendShareNotification(ctx, perm.userId, item, notInLibrary).catch((e) => {
            console.error('Error sending share notification', e);
          });
        }
      }
    }

    // list all users with permission
    const usersToUpdate = new Set([targetUserId]);
    for (const perm of permList) usersToUpdate.add(perm.userId);
    await this.changeLoggerService.logItemChangeForUserIds(Array.from(usersToUpdate), [itemId]);
  }

  // ROUTE-METHOD
  async createCollection(
    ctx: RequestContext,
    targetUserId: string,
    itemDetails: Item,
    options: CreateCollectionOptions = {
      collectionIds: [],
      permList: [],
      customPermissions: false,
      skipNotifications: false,
    },
    /** The id the device chose (OFS-1); see `SaveItemRequest.newItemId`. */
    newItemId?: string,
  ): Promise<string> {
    //TODO: convert to limited to avoid admins adding collections for other admin users
    await ctx.verifySelfOrAdmin(targetUserId);

    if (newItemId != null) {
      assertNewItemId(newItemId, ItemTypeEnum.collection);
      const existing = await this.itemRepo.findById(newItemId);
      if (existing) return await this.saveOverOwnNewCollection(ctx, existing, targetUserId, itemDetails, options);
    }

    const account = await this.accounts.findById(ctx.accountId);
    const planLimits = getDetailsByAccountType(account?.accountType);
    const colCount = await this._getCollectionCount(ctx.accountId);
    const maxCollections = Number(planLimits?.maxCollection ?? account?.maxCollections ?? 0);
    if (maxCollections > 0 && colCount >= maxCollections)
      throw new UserMessageError(
        `You already have the maximum number (${maxCollections}) of collections in your account.`,
      );

    const now = new Date();

    const itemId = newItemId ?? 'col_' + uuidv4();

    const itemToSave = getSanitizedItemForSaving(itemDetails);

    if (itemToSave?.encInfo != null && !hasValidEncInfoKeys((itemToSave as any).encInfo)) {
      throw new Error('Invalid encInfo for createCollection: expected encInfo.keys[]');
    }

    if (itemToSave?.encInfo != null && !payloadContainsCiphertext(itemToSave)) {
      throw new Error('Refusing to create encrypted collection without ciphertext payload');
    }

    let encrypted = checkIfItemIsEncrypted(itemToSave);

    const item: Item = {
      ...itemToSave,
      _id: itemId,
      userId: targetUserId,
      accountId: ctx.accountId,
      createdAt: now,
      updatedAt: now,
      type: ItemTypeEnum.collection,
      encrypted: encrypted,
    };

    let {collectionIds = [], permList = [], customPermissions = false, skipNotifications = false} = options;

    if (newItemId != null) {
      if (!(await this.itemRepo.createIfAbsent(item))) {
        // Another copy of this create was saved between the read and the insert.
        return await this.saveOverOwnNewCollection(
          ctx,
          await this.itemRepo.findById(newItemId),
          targetUserId,
          itemDetails,
          options,
        );
      }
    } else {
      await this.itemRepo.create(item);
    }

    try {
      await AuditLogService.instance.log(ctx, {
        action: 'collection.create',
        entityType: 'collection',
        entityId: itemId,
        relatedIds: {ownerUserId: targetUserId},
      });
    } catch (e) {
      console.error('audit_log: failed to log collection.create', e);
    }

    if (ctx.currentUserId != targetUserId && !skipNotifications) {
      this.permissionService._sendShareNotification(ctx, targetUserId, item).catch((e) => {
        console.error('Error sending share notification', e);
      });
    }

    const user = await this.users.findById(targetUserId);
    const userData = (user.userData || {}) as UserData;
    let collectionIdHistory = userData['collectionIdHistory'] || [];
    collectionIdHistory = [itemId, ...collectionIdHistory].slice(0, 5);
    userData.collectionIdHistory = collectionIdHistory;
    await this.users.updateWithId(targetUserId, {userData});

    await this.placeAndShareNewCollection(ctx, targetUserId, itemId, item, {
      collectionIds,
      permList,
      customPermissions,
      skipNotifications,
    });

    this.evenLogService
      .recordEvent({
        eventName: EventRecordName.CREATE_ACCOUNT,
        eventType: EventRecordType.EXPLICIT,
        accountId: ctx.accountId,
        userId: targetUserId,
      })
      .catch((e) => {});

    return itemId;
  }

  // ROUTE-METHOD
  async removeUserCollections(ctx: RequestContext, targetUserId: string, collectionIds = [], fullRemove = false) {
    if (fullRemove) {
      await ctx.verifySelfOrAdmin(targetUserId);

      for (const cid of collectionIds) {
        await this.permissionService._removeUserPermission(targetUserId, cid);
      }
      return {added: [...collectionIds] as string[], unchanged: [] as string[], refused: [] as string[]};
    }

    const targetUser = await ctx.getUserById(targetUserId);

    return await this.updateUserLibraryMembership(ctx, targetUserId, collectionIds, true, {
      requireClassified: targetUser?.type === UserType.restricted,
      removedByPerson: true,
    });
  }

  // ROUTE-METHOD
  async addUserCollectionsToLibrary(ctx: RequestContext, targetUserId: string, collectionIds = []) {
    return await this.updateUserLibraryMembership(ctx, targetUserId, collectionIds, false);
  }

  // ROUTE-METHOD
  async addUserItemsToLibrary(ctx: RequestContext, targetUserId: string, itemIds = []) {
    return await this.updateUserLibraryMembership(ctx, targetUserId, itemIds, false);
  }

  // ROUTE-METHOD
  /**
   * Remove on Not in library (HAT-984), for the signed-in person only. Something shared with them
   * ends their access; something they own is deleted, but only while no one else can open it — no
   * one else's row, no collection, not visible to the family or network — so a link a guardian
   * posted to the family is never deleted out from under the others.
   */
  async removeFromNotInLibrary(ctx: RequestContext, itemIds: string[] = []) {
    const userId = ctx.currentUserId;
    const removed: string[] = [];
    const refused: string[] = [];

    for (const itemId of Array.from(new Set((itemIds || []).filter(Boolean)))) {
      const permId = this.permissionService.createPermissionKey(userId, itemId);
      const row = await this.permissionsRepo.findById(permId);
      if (!row || row.notInLibrary !== true) {
        refused.push(itemId);
        continue;
      }

      const item = await this.itemRepo.findById(itemId);
      if (item && item.userId === userId) {
        const others: any = await this.permissionsRepo
          .query()
          .where({itemId} as any)
          .whereNot('userId', userId)
          .count({count: '_id'})
          .first();
        const inCollections: any = await this.itemRelations
          .query()
          .where({itemId} as any)
          .count({count: '_id'})
          .first();
        const visibleToOthers = item.visibility === 'shared' || item.visibility === 'network';
        if (Number(others?.count || 0) > 0 || Number(inCollections?.count || 0) > 0 || visibleToOthers) {
          refused.push(itemId);
          continue;
        }
        await this.changeLoggerService.logRemovalOfItems(ctx, [itemId], () => this.deleteItem(ctx, itemId));
      } else {
        await this.permissionsRepo.deleteWithId(permId);
        await this.changeLoggerService.logItemChangeForUserIds([userId], [itemId]);
      }
      removed.push(itemId);
    }

    return {removed, refused};
  }

  // ROUTE-METHOD
  async removeUserItemsFromLibrary(ctx: RequestContext, targetUserId: string, itemIds = []) {
    // Same rule as removeUserCollections: only a restricted user is limited to
    // classified items. Passing `true` for everyone refused every adult's
    // "Remove from library" (popup and item page) with "Only restricted users...".
    const targetUser = await ctx.getUserById(targetUserId);
    return await this.updateUserLibraryMembership(ctx, targetUserId, itemIds, true, {
      requireClassified: targetUser?.type === UserType.restricted,
      removedByPerson: true,
    });
  }

  /**
   * Whether the ctx user can VIEW this item, by any path: direct/inherited/admin-inherited
   * permission, account admin, collection visibility (shared within the account, network
   * within their friends), or membership in an ancestor collection they can see.
   *
   * Mirrors comment.service.validateViewAccess except that the admin pass is scoped to
   * the item's account — an account boundary must hold for library membership and
   * feedback writes, unlike comments where a bare admin pass is long-standing behavior.
   */
  async canUserViewItem(ctx: RequestContext, itemId: string): Promise<boolean> {
    const item = await ctx.getItemById(itemId);
    if (!item) return false;

    if ((await ctx.isAdmin()) && item.accountId === ctx.accountId) return true;
    if (await this.permissionService._hasAnyPermissionDirectOrAsAdmin(ctx, itemId)) return true;

    const visibility = item.visibility;
    if (item.accountId === ctx.accountId && (visibility === 'shared' || visibility === 'network')) return true;
    if (visibility === 'network' && item.userId && (await ctx.isInNetwork(item.userId))) return true;

    // Visible ancestor collection grants transitive view.
    const maxDepth = 6;
    const maxNodes = 75;
    const visited = new Set<string>();

    const initialParents = await this.itemRelationService._getParentRelationsForItem(itemId);
    let queue: Array<{colId: string; depth: number}> = (initialParents || [])
      .map((r) => r?.collectionId)
      .filter((v): v is string => typeof v === 'string' && v.length > 0)
      .map((colId) => ({colId, depth: 0}));

    while (queue.length > 0 && visited.size < maxNodes) {
      const next = queue.shift();
      if (!next) break;
      const {colId, depth} = next;
      if (!colId || visited.has(colId)) continue;
      visited.add(colId);

      if (await this.permissionService._hasAnyPermissionDirectOrAsAdmin(ctx, colId)) return true;

      const col = await ctx.getItemById(colId);
      if (col) {
        if (col.accountId === ctx.accountId && (col.visibility === 'shared' || col.visibility === 'network')) {
          return true;
        }
        if (col.visibility === 'network' && col.userId && (await ctx.isInNetwork(col.userId))) {
          return true;
        }
      }

      if (depth >= maxDepth) continue;

      const parents = await this.itemRelationService._getParentRelationsForItem(colId);
      for (const r of parents || []) {
        const pid = r?.collectionId;
        if (typeof pid === 'string' && pid.length > 0 && !visited.has(pid)) {
          queue.push({colId: pid, depth});
        }
      }
    }

    return false;
  }

  private async updateUserLibraryMembership(
    ctx: RequestContext,
    targetUserId: string,
    itemIds: string[],
    hidden: boolean,
    /** `removedByPerson`: Remove from library, not a link kept out of a library by a post. */
    options: {requireClassified?: boolean; removedByPerson?: boolean} = {},
  ) {
    await ctx.verifySelfOrAdmin(targetUserId);

    const targetUser = await ctx.getUserById(targetUserId);
    if (options.requireClassified && targetUser?.type !== UserType.restricted) {
      throw new HttpException(403, 'Only restricted users can hide classified items from their library');
    }

    // Restricted (library-only) users do not self-add visible items; a guardian
    // approves those through an access request instead. Guardians may still add
    // on their behalf.
    const targetIsRestricted = targetUser?.type === UserType.restricted;
    const selfAddAllowed = targetUserId === ctx.currentUserId && !targetIsRestricted;
    const actorIsAdmin = await ctx.isAdmin();
    const targetIsLibraryOnly = targetIsRestricted && targetUser?.options?.whitelistingEnabled === true;
    const isGuardianInAccount = async (userId: string): Promise<boolean> => {
      const user = await ctx.getUserById(userId).catch(() => null);
      return !!user && user.accountId === ctx.accountId && user.type === UserType.admin;
    };
    // Who took it out: what a child took out of their own library is theirs to put back, and what a
    // guardian took out is not. Null for a post's link kept out of a library, which nobody removed.
    const takenOutByUserId = hidden && options.removedByPerson === true ? ctx.currentUserId : null;

    const pendingUpdates: Array<{
      permId: string;
      itemId: string;
      existing: any | null;
      permission?: PermissionType | null;
    }> = [];
    const archivedIds: string[] = [];

    // What actually happened, per id. This method used to `continue` past a refusal
    // and return nothing, so the route answered `200 {success: true}` for a write it
    // had declined -- and `approveItemAdd` toasted "Added to their library", closed
    // the request as approved, and told the child it was granted, with no permission
    // written anywhere (ERR-2 / agent-observations #68).
    //
    // `refused` and `unchanged` are kept apart on purpose: "we would not do that" and
    // "it was already like that" are both non-writes, but only one of them is a
    // caller's problem.
    const refused: string[] = [];
    const unchanged: string[] = [];

    // Batch the per-item item + permission lookups (was 2 findById queries per
    // item). The per-item isInLibraryForUser check below stays as-is — batching
    // it needs a plural permission-lookup redesign (tracked separately).
    const validItemIds = (itemIds || []).filter(Boolean);
    const itemsList = await this.itemRepo.findWhereIdIn(validItemIds);
    const itemById = new Map(itemsList.map((it) => [it._id, it]));
    const permIdByItemId = new Map(
      validItemIds.map((id) => [id, this.permissionService.createPermissionKey(targetUserId, id)]),
    );
    const existingPermsList = await this.permissionsRepo.findWhereIdIn([...permIdByItemId.values()]);
    const existingPermById = new Map(existingPermsList.map((p) => [p._id, p]));

    for (const itemId of itemIds || []) {
      if (!itemId) {
        continue;
      }

      const item = itemById.get(itemId);
      if (!item) {
        throw new Error('Item not found');
      }

      if (options.requireClassified) {
        if (!isEligibleForRestrictedLibraryHide((item as any).useCriteria)) {
          throw new HttpException(403, 'Item is not eligible for library hiding');
        }
      }

      const permId = permIdByItemId.get(itemId);
      const existing = existingPermById.get(permId);

      // In library mode the library is what lets a child open a site, so a share that waits for them
      // is theirs to add only when a guardian sent it; anyone else's they ask for (HAT-1538). What
      // they took out themselves they may put back, and what a guardian took out never, whoever
      // shared it: `takenOutByUserId` tells these apart, as the sharer stays named (HAT-1576, CRF-2).
      if (!hidden && targetIsLibraryOnly && !actorIsAdmin && existing?.notInLibrary === true) {
        const takenOutBy = existing.takenOutByUserId;
        const mayAdd = takenOutBy
          ? takenOutBy === targetUserId
          : !existing.sharedByUserId || (await isGuardianInAccount(existing.sharedByUserId));
        if (!mayAdd) {
          refused.push(itemId);
          continue;
        }
      }

      const hasEffectiveLibraryAccess =
        item.userId === targetUserId
          ? true
          : await this.permissionService.isInLibraryForUser(ctx, targetUserId, itemId);

      let addedViaVisibility = false;

      if (!existing && !hasEffectiveLibraryAccess && !hidden) {
        // No permission path yet. Allow adding an item the user can already see:
        // - self-add of a visible item (non-restricted users only), or
        // - a guardian adding a visible item to a managed user's library.
        if ((selfAddAllowed || actorIsAdmin) && (await this.canUserViewItem(ctx, itemId))) {
          addedViaVisibility = true;
        }
      }

      if (!existing && !hasEffectiveLibraryAccess && !addedViaVisibility) {
        // Declined: no permission path, and not visible enough to grant one.
        refused.push(itemId);
        continue;
      }

      // Their own, and in their archive: added again it has to come out, as no library lists what is
      // archived. Not for a child in library mode, whose guardian may have put it there.
      const takeOutOfArchive =
        !hidden &&
        (item as any).archived === true &&
        item.userId === targetUserId &&
        (actorIsAdmin || !targetIsLibraryOnly);
      if (takeOutOfArchive) archivedIds.push(itemId);

      if ((existing as any)?.notInLibrary === hidden) {
        // Already in the state asked for. Not a refusal — nothing to do.
        if (!takeOutOfArchive) unchanged.push(itemId);
        continue;
      }

      pendingUpdates.push({
        permId,
        itemId,
        existing: existing || null,
        permission: addedViaVisibility ? PermissionType.viewer : null,
      });
    }

    for (const update of pendingUpdates) {
      if (!update.existing) {
        await this.permissionsRepo.create({
          _id: update.permId,
          userId: targetUserId,
          itemId: update.itemId,
          permission: update.permission ?? null,
          notInLibrary: hidden,
          takenOutByUserId,
          sharedByUserId: null,
          createdAt: new Date(),
        } as any);
        continue;
      }

      await this.permissionsRepo.updateWithId(update.permId, {
        ...update.existing,
        notInLibrary: hidden,
        takenOutByUserId,
        // A guardian's yes is recorded as theirs. With the brother or sister who first shared it still
        // named, a child who took it out could not put it back (the check above).
        ...(!hidden && actorIsAdmin && targetIsRestricted ? {sharedByUserId: ctx.currentUserId} : {}),
      } as any);
    }

    if (archivedIds.length > 0) await this.archiveItems(ctx, archivedIds, false);

    return {
      added: [...new Set([...pendingUpdates.map((u) => u.itemId), ...archivedIds])],
      unchanged,
      refused,
    };
  }

  async _createDefaultSharedCollection(
    ctx: RequestContext,
    targetUserId: string,
  ): Promise<{collectionId: string; created: boolean} | null> {
    const users = await this.users.listByAccountId(ctx.accountId);

    if (users.length == 1) {
      return null;
    }

    const targetUser = await ctx.getUserById(targetUserId);

    const permissionSt = targetUser.type == UserType.admin ? PermissionType.editor : PermissionType.viewer;

    const defaultSharedCollection = await this.itemRepo.findWhere({
      accountId: ctx.accountId,
      subType: 'defaultSharedCollection',
    });

    if (defaultSharedCollection != null) {
      console.log('Default shared collection exists, giving permission');
      await this.permissionService._setUserPermission(ctx, targetUserId, defaultSharedCollection._id, permissionSt);
      return {collectionId: defaultSharedCollection._id, created: false};
    }

    const newCollectionId = await this.createCollection(
      ctx,
      ctx.currentUserId,
      {
        name: 'Shared Collection',
        description: 'Default shared collection for all users in the account.',
        subType: 'defaultSharedCollection',
        permanent: true,
      },
      {skipNotifications: false},
    );

    await this.permissionService.setUserPermission(ctx, targetUserId, newCollectionId, permissionSt);

    // Seed a friendly welcome note so the shared collection isn't empty on first use.
    try {
      const noteId = await this._createItem(ctx, {
        type: ItemTypeEnum.note,
        name: "Welcome to your family's Shared Collection",
        info: {
          editor: 'txt',
          value:
            'Anything saved here is shared with everyone in your family. Add links, notes, and resources you want everyone to see. You can edit or delete this note anytime.',
        },
      });
      await this.itemRelationService._addItemToCollection(ctx, newCollectionId, noteId, ItemTypeEnum.note);
    } catch (e) {
      console.error('Error seeding shared collection welcome note', e);
    }

    return {collectionId: newCollectionId, created: true};
  }

  // ROUTE-METHOD
  // Creates a per-user Showcase collection on demand.
  // - Not auto-created on signup
  // - Exactly one per user (idempotent)
  async createShowcaseCollection(
    ctx: RequestContext,
    targetUserId: string,
    details?: Partial<Item>,
    options?: CreateCollectionOptions,
  ): Promise<string> {
    await ctx.verifySelfOrAdmin(targetUserId);

    const existing = await this.itemRepo.findWhere({
      accountId: ctx.accountId,
      userId: targetUserId,
      type: ItemTypeEnum.collection,
      subType: 'defaultShowcaseCollection',
    } as any);
    if (existing?._id) {
      if ((existing as any).visibility !== 'network') {
        await this.itemRepo.updateWithId(existing._id as any, {visibility: 'network'} as any);
      }
      return existing._id as any;
    }

    const baseDetails: Partial<Item> = {
      name: 'Showcase',
      description: null,
      // Default Showcase discoverability: family + confirmed friends.
      // "Private" here means "not publicly published".
      visibility: 'network' as any,
      ...details,
      // Enforce subtype + permanence regardless of caller-provided details.
      subType: 'defaultShowcaseCollection',
      permanent: true,
    };

    const collectionId = await this.createCollection(
      ctx,
      targetUserId,
      baseDetails as any,
      {
        ...(options || {}),
        skipNotifications: true,
      } as any,
    );

    return collectionId;
  }

  // ROUTE-METHOD
  // Returns the Showcase collection id for a user, or null if it doesn't exist.
  // Does NOT create it.
  async getShowcaseCollectionId(ctx: RequestContext, targetUserId: string): Promise<string | null> {
    // Showcase is a per-user system collection. Friends are cross-account, so we must
    // query by the target user's accountId (not the viewer's).
    const targetUser = await ctx.getUserById(targetUserId);

    const existing = await this.itemRepo.findWhere({
      accountId: targetUser.accountId,
      userId: targetUserId,
      type: ItemTypeEnum.collection,
      subType: 'defaultShowcaseCollection',
    } as any);

    // Do not leak whether a Showcase exists.
    if (!existing?._id) return null;

    // Owner/admin-in-account can always resolve it.
    if (ctx.currentUserId === targetUserId || (await ctx.isSelfOrAdmin(targetUserId))) {
      return existing._id as any;
    }

    // Friends/family can resolve it only when it's network-discoverable.
    try {
      await ctx.verifyInNetwork([targetUserId]);
    } catch {
      return null;
    }
    if ((existing as any).visibility !== 'network') return null;
    return existing._id as any;
  }

  // ROUTE-METHOD
  async updateQuickBar(ctx: RequestContext, itemId) {
    await this.users.updateWithId(ctx.currentUserId, {
      quickBarCollectionId: itemId,
    });
    return {};
  }

  async _getCollectionsForAccount(accountId) {
    const collections = await this._getItemsByQuery({
      accountId: accountId,
      type: ItemTypeEnum.collection,
    });
    return collections;
  }

  async _getCollectionsWithName(accountId, name) {
    const cols = await this._getItemsByQuery({
      accountId,
      name,
      type: ItemTypeEnum.collection,
    });
    return cols;
  }

  async _getCollectionsWithpublishId(accountId, publishId) {
    const cols = await this._getItemsByQuery({accountId, publishId});
    return cols;
  }

  async listChildItemIdsForCollectionWithId(collectionId: string) {
    const items = await this.itemRelations.findMany({collectionId});

    return items.filter((v) => v.itemType != ItemTypeEnum.collection).map((v) => v.itemId);
  }

  private async _listChildRelationsForCollection(collectionId: string) {
    return await this.itemRelations.findMany({collectionId});
  }

  /**
   * Returns ids of descendants that are safe to delete when deleting a collection.
   * "Safe" means the descendant has exactly one parent collection relation.
   *
   * - Traverses into child collections only when that child collection is also safe to delete.
   * - Produces child collections in post-order (children before parent).
   */
  private async _collectDeletableDescendantsForCollection(rootCollectionId: string): Promise<{
    itemIds: string[];
    collectionIdsPostOrder: string[];
  }> {
    const visitedCollections = new Set<string>();
    const itemIdsToDelete: string[] = [];
    const collectionIdsPostOrder: string[] = [];

    const stack: Array<{collectionId: string; state: 'enter' | 'exit'}> = [
      {collectionId: rootCollectionId, state: 'enter'},
    ];

    while (stack.length > 0) {
      const frame = stack.pop()!;
      const collectionId = frame.collectionId;

      if (frame.state === 'exit') {
        // Don't include root itself; caller deletes it separately.
        if (collectionId !== rootCollectionId) {
          collectionIdsPostOrder.push(collectionId);
        }
        continue;
      }

      if (visitedCollections.has(collectionId)) {
        continue;
      }
      visitedCollections.add(collectionId);

      // Post-order: push exit marker first.
      stack.push({collectionId, state: 'exit'});

      const childRelations = await this._listChildRelationsForCollection(collectionId);
      if (!childRelations || childRelations.length === 0) continue;

      const childIds = childRelations.map((r) => r.itemId).filter((id) => !!id && id !== collectionId);

      if (childIds.length === 0) continue;

      // Parent counts across ALL collections (not just within this subtree).
      const parentRelations = await this.itemRelations.findWhereIn('itemId', childIds);
      const parentCounts: Record<string, number> = {};
      for (const rel of parentRelations) {
        parentCounts[rel.itemId] = (parentCounts[rel.itemId] || 0) + 1;
      }

      for (const rel of childRelations) {
        const childId = rel.itemId;
        if (!childId || childId === collectionId) continue;

        // Only delete descendants that would otherwise be orphaned.
        if (parentCounts[childId] !== 1) continue;

        if (rel.itemType === ItemTypeEnum.collection) {
          // Only traverse into child collections we will also delete.
          stack.push({collectionId: childId, state: 'enter'});
        } else {
          itemIdsToDelete.push(childId);
        }
      }
    }

    return {itemIds: itemIdsToDelete, collectionIdsPostOrder};
  }

  /**
   * Used by routes to ensure the changelog includes all ids that will be removed,
   * so clients can remove stale items from local indices without a full reset.
   */
  async previewDeleteItemIds(ctx: RequestContext, itemId: string, deleteChildren = false): Promise<string[]> {
    if (!itemId) return [];

    const item = await this.itemRepo.findById(itemId);
    if (!item) return [itemId];

    const hasPerm = await this.permissionService._hasPermissionDirectlyOrAsAdmin(
      ctx,
      itemId,
      PermissionTypeEditableList,
    );
    if (!hasPerm) {
      throw new Error('No permission to delete item');
    }

    if (item.type !== ItemTypeEnum.collection || !deleteChildren) {
      return [itemId];
    }

    const {itemIds, collectionIdsPostOrder} = await this._collectDeletableDescendantsForCollection(itemId);

    // Include root. Order doesn't matter for changelog; keep stable-ish ordering.
    const allIds = [itemId, ...collectionIdsPostOrder, ...itemIds];
    return [...new Set(allIds)];
  }

  // ROUTE-METHOD
  // TODO: incomplete
  async removeCollectionById(ctx: RequestContext, collectionId: string, deleteItems: boolean = false) {
    // check permissions
    const collection = await this.itemRepo.findById(collectionId);
    if (!collection) {
      return true;
    }

    if (
      !(await this.permissionService._hasPermissionDirectlyOrAsAdmin(ctx, collectionId, [
        PermissionType.owner,
        PermissionType.editor,
      ]))
    ) {
      throw new Error('no permissions');
    }

    if (deleteItems) {
      let itemIds = await this.listChildItemIdsForCollectionWithId(collectionId);

      // get items with only one parent
      let relations = await this.itemRelations.findWhereIn('itemId', itemIds);
      let itemCounts = {};
      for (const relation of relations) {
        if (!itemCounts[relation.itemId]) {
          itemCounts[relation.itemId] = 0;
        }
        itemCounts[relation.itemId] += 1;
      }

      let deleteItems = [];
      for (const itemId of itemIds) {
        if (itemCounts[itemId] == 1) {
          deleteItems.push(itemId);
        }
      }
      await this.permissionsRepo.deleteWhereIn('itemId', deleteItems);

      await this.feedbackService.itemFeedbackRepo.deleteWhereIn('itemId', deleteItems);

      // TODO: delete comments?

      await this.itemRepo.deleteWhereIn('_id', deleteItems);
    }

    await this.itemRelations.deleteWhere({collectionId: collectionId});

    await this.itemRelationService._removeCollectionItems(ctx, collectionId);
    await this.permissionService._deleteCollectionFromAllUserPermissions(collectionId);
    await this.subscriptionRepo.deleteByRefIds([collectionId], SUBSCRIPTION_LIBRARY_COLLECTION_REF_TYPES);
    await this.itemRepo.deleteWithId(collectionId);

    return true;
  }

  // ROUTE-METHOD
  // CONSOLIDATED: Now handles both items and collections (merged from removeCollectionById)
  async deleteItem(ctx: RequestContext, itemId: string, deleteChildren = false) {
    console.log('Deleting item', itemId);

    if (!itemId) {
      throw new Error('No item id provided');
    }

    const item = await this.itemRepo.findById(itemId);
    if (!item) {
      return true;
    }

    let hasPerm = await this.permissionService._hasPermissionDirectlyOrAsAdmin(ctx, itemId, PermissionTypeEditableList);
    if (!hasPerm) {
      throw new Error('No permission to delete item');
    }

    // Collections deleted along with this one; whoever subscribed to them is unsubscribed below.
    let deletedCollectionIds: string[] = [];

    // Collection-specific deletion logic (merged from removeCollectionById)
    if (item.type === ItemTypeEnum.collection && deleteChildren) {
      const {itemIds, collectionIdsPostOrder} = await this._collectDeletableDescendantsForCollection(itemId);

      const allDescendantIds = [...itemIds, ...collectionIdsPostOrder];
      deletedCollectionIds = collectionIdsPostOrder;

      if (allDescendantIds.length > 0) {
        await this.permissionsRepo.deleteWhereIn('itemId', allDescendantIds);
        await this.feedbackService.itemFeedbackRepo.deleteWhereIn('itemId', allDescendantIds);

        // Remove relations where these items are children or parents.
        await this.itemRelations.deleteWhereIn('itemId', allDescendantIds);
        await this.itemRelations.deleteWhereIn('collectionId', collectionIdsPostOrder);

        // Clean up user permission references for deleted child collections.
        for (const deletedCollectionId of collectionIdsPostOrder) {
          await this.permissionService._deleteCollectionFromAllUserPermissions(deletedCollectionId);
        }

        await this.itemRepo.deleteWhereIn('_id', allDescendantIds);
      }
    }

    await this.permissionsRepo.deleteWhere({itemId: itemId});
    await this.itemRelations.deleteWhere({itemId: itemId});
    await this.itemRelations.deleteWhere({collectionId: itemId});

    let attachments = item.attachments?.entries || ([] as ItemAttachment[]);
    try {
      for (const att of attachments) {
        if (att.fileId) {
          // Check if any other items reference this fileId before deleting
          const itemsWithFile = await this.itemRepo.findItemsWithFileId(att.fileId);
          const isFileUsedElsewhere = itemsWithFile.some((item) => item._id !== itemId);

          if (!isFileUsedElsewhere) {
            // Safe to delete - no other items reference this file
            await this.userFileService._removeUserFileById(ctx, att.fileId);
          } else {
            // File is still in use by other items, don't delete
            logger.info(`File ${att.fileId} not deleted during item deletion - still referenced by other items`);
          }
        }
      }
    } catch (e) {
      console.error('Error removing attachments', e);
    }

    // A subscription to a deleted collection can never load again. A feed subscription is kept:
    // its feed URL is stored on the subscription, so it still works without the saved page.
    await this.subscriptionRepo.deleteByRefIds(
      [itemId, ...deletedCollectionIds],
      SUBSCRIPTION_LIBRARY_COLLECTION_REF_TYPES,
    );

    await this.itemRepo.deleteWithId(itemId);
    return true;
  }

  async _listUserCollectionIdsWithPermissionType(userId: string, permissionFilterList = null) {
    const permissions = await this.permissionService._listDirectPermissionsForUserWithType(
      userId,
      ItemTypeEnum.collection,
    );
    if (!permissionFilterList || permissionFilterList.length == 0) return permissions.map((v) => v.itemId);
    else {
      permissionFilterList = permissionFilterList.filter((v) => v != '');
      return permissions.filter((v) => permissionFilterList.includes(v.permission)).map((v) => v.itemId);
    }
  }

  // ROUTE-METHOD
  // TODO: Clean up needed.
  // Doesn't get permissions correctly - missing owners
  // DON"T need this except for path?? - see listLibraryCollections
  // Note, targetUserId is only used for appending the parent PATH

  async listCollectionsById(
    ctx: RequestContext,
    targetUserId: string,
    ids = null,
    includePath = null,
    includeUserPermissions = null,
    allowListAll: boolean = false,
  ): Promise<Array<ItemInfoView>> {
    await ctx.verifyInAccount(targetUserId);

    let collections: Array<Item> = [];
    if (!ids) {
      if (allowListAll) {
        let collections: Array<Item> = [];
        collections = await this._getCollectionsForAccount(ctx.accountId);
        ids = collections.map((v) => v._id);
      } else throw new Error('No ids provided');
    } else {
      // NOTE: items can be cross-account (friends). Fetch globally, then filter by access.
      collections = await this.itemRepo.findWhereIdIn(ids);

      // Only collections.
      collections = (collections || []).filter((v) => v?.type == ItemTypeEnum.collection);

      // Filter by access:
      // - An admin: every collection in their own family, never another family's (CLN-75)
      // - Direct permission (including owner)
      // - Same-account discoverable (shared/network)
      // - Cross-account discoverable (network + friend/family relationship)
      const isAdmin = await ctx.isAdmin();
      const permissions = await this.permissionService._getUserDirectPermissionLookupExcludingOwner(targetUserId);

      const allowed: Item[] = [];
      for (const col of collections) {
        if (!col?._id) continue;

        if (isAdmin && col.accountId === ctx.accountId) {
          allowed.push(col);
          continue;
        }

        // Direct permission always wins.
        const perm = (permissions as any)[col._id];
        if (perm && PermissionTypeList.includes(perm.permission)) {
          allowed.push(col);
          continue;
        }

        // Same-account visibility-derived access.
        if (col.accountId === ctx.accountId && (col.visibility === 'shared' || col.visibility === 'network')) {
          allowed.push(col);
          continue;
        }

        // Cross-account friend/family discoverability.
        if (col.visibility === 'network') {
          const ownerUserId = (col as any).userId;
          if (ownerUserId && (await ctx.isInNetwork(ownerUserId))) {
            allowed.push(col);
            continue;
          }
        }

        // Public collections (if any) should be safe to show.
        if (col.visibility === 'public') {
          allowed.push(col);
          continue;
        }
      }

      collections = allowed;

      // Reorder to match requested ids.
      const lookup = Object.fromEntries((collections || []).map((v) => [v._id, v]));
      collections = ids.map((id) => lookup[id]).filter((v) => !!v);
    }

    if (includeUserPermissions) {
      const permLookup = await this.permissionService._getPermissionLookupForAccountUsers(ctx.accountId, ids);

      for (const collection of collections) {
        collection['permList'] = permLookup[collection._id].map((v) => {
          return {
            userId: v.userId,
            permission: v.permission,
          };
        });
      }
    }

    collections = collections.filter((v) => v != null);

    let results: Array<ItemInfoView> = collections.map((v) => {
      return {itemId: v._id, details: v};
    });

    if (includePath) {
      for (const collectionData of results) {
        const pathTree = await this._getPathTree(ctx, targetUserId, collectionData.itemId);

        const pathItems = pathTree.map((v) => {
          return v.item;
        });
        collectionData.pathItems = pathItems;
      }
    }

    return results;
  }

  // ROUTE-METHOD
  // TODO: inefficient, gets all collections in account
  async listUserCollections(
    ctx: RequestContext,
    targetUserId: string,
    permissionFilterList = null,
    sharedOnly = false,
    includePath = false,
    includeUserPermissions = false,
    includeParents = false,
  ) {
    await ctx.verifyInAccount(targetUserId);

    //TODO: So inefficient
    //TODO: check current user permissions
    const targetUser = await ctx.getUserById(targetUserId);

    let isSelfOrUserAdmin = await ctx.isSelfOrAdminOfUser(targetUserId);

    if (!isSelfOrUserAdmin) {
      sharedOnly = true;
    }

    const userCollectionIds = await this._listUserCollectionIdsWithPermissionType(targetUserId, permissionFilterList);

    const colIdSet = new Set(userCollectionIds);
    const targetUserPermissionLookup =
      await this.permissionService._getUserDirectPermissionLookupExcludingOwner(targetUserId);

    // TODO: inefficient, gets all collections in account
    // TODO: Use join query with permissions
    // let collections = await this._getCollectionsForAccount(
    //   targetUser.accountId
    // );

    let collections: Item[] = await this._getItemsWithIdWhere(userCollectionIds, {
      accountId: targetUser.accountId,
      type: ItemTypeEnum.collection,
    });

    //TODO Should work as long as not too many collections in account. Could also use getByIds
    // collections = collections.filter((c) => colIdSet.has(c._id));
    if (sharedOnly) {
      collections = collections.filter((c) => c.visibility === 'shared' || c.visibility === 'network');
    }

    if (includeUserPermissions) {
      const allPermissionLookup = await this.permissionService._getPermissionLookupForAccountUsers(
        ctx.accountId,
        userCollectionIds,
      );
      for (const col of collections) {
        if (col._id != null && allPermissionLookup[col._id]) {
          let permDetailsList = allPermissionLookup[col._id];
          col['permList'] = permDetailsList.map((v) => {
            return {userId: v.userId, permission: v.permission};
          });
        }
      }
    }
    if (includeParents) {
      let parentList = await this.itemRepo
        .query()
        .from('item_relation')
        .whereIn('item_relation.itemId', userCollectionIds)
        .leftJoin('item', 'item_relation.collectionId', '=', 'item._id')
        .select('item.*', 'item_relation.itemId as childId');

      const parentMap = {};
      for (const parent of parentList) {
        if (!parentMap[parent.childId]) {
          parentMap[parent.childId] = [];
        }
        parentMap[parent.childId].push(parent);
      }
      for (const col of collections) {
        col['parents'] = parentMap[col._id] || [];
      }
    }
    //add user permission info to each collection
    for (const col of collections) {
      const permEntry = targetUserPermissionLookup[col._id];
      col['permission'] = permEntry?.permission;
      col['permissionUserId'] = permEntry?.userId;
    }

    let results: Array<ItemInfoView> = collections
      .filter((v) => v._id != null)
      .filter((v) => !v.archived)
      .map((v) => {
        return {
          itemId: v._id,
          details: v,
        };
      });

    if (includePath) {
      for (const collectionData of results) {
        const pathTree = await this._getPathTree(ctx, targetUserId, collectionData.itemId);
        collectionData.pathItems = pathTree.map((v) => v.item);
      }
    }
    return results;
  }

  //------------------------
  //------- Item -----------
  //------------------------

  // ROUTE-METHOD
  public async getParentItemsForUser(ctx: RequestContext, targetUserId: string, itemId: string, includePath = null) {
    await ctx.verifyInAccount(targetUserId);

    return await this._getParentItemsForUser(ctx, targetUserId, itemId, includePath);
  }

  public async _getParentItemsForUser(ctx: RequestContext, targetUserId: string, itemId: string, includePath = null) {
    const colIds = await this.itemRelationService._getItemParentIdsForUser(ctx, targetUserId, itemId);
    if (!colIds) return null;

    const items = await this.listCollectionsById(ctx, targetUserId, colIds, includePath);

    return items;
  }

  //
  async __debugItem(itemId) {
    let item = await this.itemRepo.findById(itemId);

    let permissionsToItem = await this.permissionsRepo.findMany({
      itemId,
    });
    let permissions = permissionsToItem.map((v) => {
      return {
        userId: v.userId,
        permission: v.permission,
      };
    });

    console.log('Item Permissions', {permissionsToItem, permissions});
  }

  // ROUTE-METHOD
  // CONSOLIDATED: Now handles both items and collections with optional collection-specific params
  async getItemInfoById(
    ctx: RequestContext,
    itemId: string,
    detailsOnly = false,
    includeUserPermissions = false,
    includeFeedback = false,
  ): Promise<ItemInfoView> {
    if (!itemId) return null;

    const itemDetails = await ctx.getItemById(itemId);
    if (!itemDetails) {
      // A miss is not a server fault. This one is hot: TaskItemService probes
      // /item/infoById with a freshly minted task id to decide create-vs-update, so
      // EVERY task a parent creates produced a 500 and four console errors
      // (agent-observations #58). Same family as ERR-1.
      //
      // NOTE this does not quiet the console on its own — RemoteRequester logs any
      // `success: false` whatever the status. Removing the noise needs the client to
      // stop asking: TaskItemService.upsertTaskItem should be told it is creating
      // rather than inferring it from a lookup that is designed to miss.
      throw new HttpException(404, 'Item not found');
    }

    let isCollection = itemDetails.type == ItemTypeEnum.collection;

    // An admin sees every collection in their own family, never another family's (CLN-75).
    const canViewCollectionByVisibilityOrNetwork = async (collectionId: string): Promise<boolean> => {
      const col = await ctx.getItemById(collectionId);
      if (!col) return false;
      if (await ctx.isAdminInAccount(col.accountId)) return true;

      // Same-account "shared" and "network" are discoverable (family members).
      if (col.accountId === ctx.accountId && (col.visibility === 'shared' || col.visibility === 'network')) {
        return true;
      }

      // Cross-account discoverability only applies for network visibility.
      if (col.visibility === 'network') {
        const ownerUserId = col.userId;
        if (ownerUserId && (await ctx.isInNetwork(ownerUserId))) {
          return true;
        }
      }

      return false;
    };

    const canViewItemViaVisibleAncestorCollection = async (): Promise<boolean> => {
      // If an item is contained in a collection the viewer can see, infer view permission.
      // This makes collection visibility transitive to its contents (items + nested collections).
      const maxDepth = 6;
      const maxNodes = 75;
      const visited = new Set<string>();

      // Start with direct parents.
      const initialParents = await this.itemRelationService._getParentRelationsForItem(itemId);
      let queue: Array<{colId: string; depth: number}> = (initialParents || [])
        .map((r) => r?.collectionId)
        .filter((v): v is string => typeof v === 'string' && v.length > 0)
        .map((colId) => ({colId, depth: 0}));

      while (queue.length > 0 && visited.size < maxNodes) {
        const next = queue.shift();
        if (!next) break;
        const {colId, depth} = next;
        if (!colId || visited.has(colId)) continue;
        visited.add(colId);

        // Direct permission to the collection (or admin) always grants view.
        const hasDirect = await this.permissionService._hasAnyPermissionDirectOrAsAdmin(ctx, colId);
        if (hasDirect) return true;

        // Visibility-derived access to the collection grants view.
        if (await canViewCollectionByVisibilityOrNetwork(colId)) return true;

        if (depth >= maxDepth) continue;

        // Traverse up: parent collections of this collection (nested collections).
        const parents = await this.itemRelationService._getParentRelationsForItem(colId);
        const parentIds = (parents || [])
          .map((r) => r?.collectionId)
          .filter((v): v is string => typeof v === 'string' && v.length > 0);
        for (const pid of parentIds) {
          if (!visited.has(pid)) queue.push({colId: pid, depth: depth + 1});
        }
      }

      return false;
    };

    // Collection visibility rules:
    // - private: requires direct permission (or admin)
    // - shared: discoverable within the same account (family members)
    // - network: discoverable within the user's network (family + confirmed friends)
    let hasPerm =
      isCollection &&
      ((itemDetails.accountId === ctx.accountId &&
        (itemDetails.visibility === 'shared' || itemDetails.visibility === 'network')) ||
        (itemDetails.visibility === 'network' && (await ctx.isInNetwork(itemDetails.userId))) ||
        (await ctx.isAdminInAccount(itemDetails.accountId)));

    if (!hasPerm) hasPerm = await this.permissionService._hasAnyPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasPerm) {
      hasPerm = await canViewItemViaVisibleAncestorCollection();
    }

    if (!hasPerm) {
      throw new Error('No permission to view item');
    }

    //optimization
    if (detailsOnly && !includeUserPermissions && !includeFeedback) {
      return {
        itemId: itemDetails._id,
        details: itemDetails,
      };
    }

    const collectionRelations = await this.itemRelationService._getItemParentRelationsForUser(
      ctx,
      ctx.currentUserId,
      itemId,
    );
    // Backwards compatibility - derive collectionIds from collectionRelations
    const collectionIds = collectionRelations.map((r) => r.collectionId);

    const data: ItemInfoView = {
      itemId,
      collectionIds,
      collectionRelations,
      details: itemDetails,
      feedback: (await this.feedbackService._getItemFeedback(ctx.currentUserId, itemId)) as any,
    };

    // Collection-specific enrichment (merged from getCollectionById)
    if (includeUserPermissions) {
      const users = await this.permissionService._getPermissionsForItemIdWithUserInfo(ctx, itemId, true);

      data['permissions'] = users.map((v) => {
        return {
          userId: v.userId,
          permission: v.permission,
        };
      });

      // Set current user's permission on the item itself for client-side permission checks
      const currentUserPerm = users.find((u) => u.userId === ctx.currentUserId);
      if (currentUserPerm) {
        data.details.permission = currentUserPerm.permission as PermissionType;
        data.details.permissionUserId = ctx.currentUserId;
      } else if (itemDetails.userId === ctx.currentUserId) {
        // User owns the item
        data.details.permission = PermissionType.owner;
        data.details.permissionUserId = ctx.currentUserId;
      }
    } else {
      // Even without includeUserPermissions, set basic permission for owner
      if (itemDetails.userId === ctx.currentUserId) {
        data.details.permission = PermissionType.owner;
        data.details.permissionUserId = ctx.currentUserId;
      }
    }

    // Whether it is in your library goes with your permission. An item you took out of your
    // library keeps the permission, so the item and collection pages, which read the record until
    // the permissions list lands (HAT-1140, HAT-1137), showed it as still in it.
    if (data.details.permissionUserId === ctx.currentUserId) {
      const ownRow = await this.permissionsRepo.findById(
        this.permissionService.createPermissionKey(ctx.currentUserId, itemId),
      );
      if (ownRow?.notInLibrary === true) data.details.notInLibrary = true;
    }

    if (includeFeedback && !data.feedback) {
      const feedback = await this.feedbackService._getItemFeedbackForUser(ctx, itemId);
      data['feedback'] = feedback;
    }

    return data;
  }

  async listItemReactions(ctx: RequestContext, itemId: string): Promise<SharedItemReactionView[]> {
    await this.getItemInfoById(ctx, itemId, true, false, false);
    return await this.feedbackService.listItemReactions(itemId);
  }

  async _createItem(
    ctx: RequestContext,
    itemDetails: Item,
    assignDirectOwnerPermission: boolean = false,
    fixedItemId: string | null = null,
  ) {
    if (itemDetails.type !== ItemTypeEnum.collection) {
      await this.assertCanCreateLibraryItem(ctx);
    }

    const now = new Date();

    if (!itemDetails.type) {
      throw new Error('Must provide type if creating new item');
    }
    const itemId =
      fixedItemId || (itemDetails.type == ItemTypeEnum.collection ? `col_${uuidv4()}` : `item_${uuidv4()}`);

    let encrypted = checkIfItemIsEncrypted(itemDetails);

    const itemUpdates = getSanitizedItemForSaving(itemDetails);

    if (itemUpdates?.encInfo != null && !hasValidEncInfoKeys((itemUpdates as any).encInfo)) {
      throw new Error('Invalid encInfo for item create: expected encInfo.keys[]');
    }

    if (itemUpdates?.encInfo != null && !payloadContainsCiphertext(itemUpdates)) {
      throw new Error('Refusing to create encrypted item without ciphertext payload');
    }

    const itemDetailsNew = {
      ...itemUpdates,
      _id: itemId,
      userId: ctx.currentUserId,
      accountId: ctx.accountId,
      createdAt: now,
      updatedAt: now,
      encrypted: encrypted,
    };

    if (fixedItemId) {
      // An id chosen before the save can arrive twice. Never merge over a row that already has
      // it: the caller decides what an existing row means.
      if (!(await this.itemRepo.createIfAbsent(itemDetailsNew))) {
        throw new HttpException(409, 'An item with this id already exists');
      }
    } else {
      await this.itemRepo.create(itemDetailsNew);
    }

    try {
      await AuditLogService.instance.log(ctx, {
        action: itemDetails.type === ItemTypeEnum.collection ? 'collection.create' : 'item.create',
        entityType: itemDetails.type === ItemTypeEnum.collection ? 'collection' : 'item',
        entityId: itemId,
        relatedIds: {ownerUserId: ctx.currentUserId},
      });
    } catch (e) {
      console.error('audit_log: failed to log item.create', e);
    }

    // if (
    //   itemDetailsNew.type == ItemType.collection ||
    //   assignDirectOwnerPermission
    // ) {
    //   await this.permissionService._setUserPermission(
    //     ctx,
    //     ctx.currentUserId,
    //     itemId,
    //     PermissionType.owner,
    //     false
    //   );
    // }

    await this.changeLoggerService.logItemChangeForUserIds([ctx.currentUserId], [itemId]);
    return itemId;
  }

  // ROUTE-METHOD
  async saveItem(ctx: RequestContext, saveRequest: SaveItemRequest): Promise<SaveItemResponse> {
    let {
      itemId,
      details,
      isNew,
      targetUserId,
      collectionIds = [],
      removeMissingCollections = false,
      quickShareUserIds = [],
      accessRequestId,
      feedbackUpdate,
      notifyOthers = false,
      notInLibrary = false,
      copyOfPostAttachment,
      copyOfFamilyItem,
      newItemId,
    } = saveRequest;

    if (!details) {
      throw 'Failed to save item.';
    }

    let accessRequestRequesterId: string | null = null;
    if (accessRequestId) {
      const accessRequest = await this.accessRequestService._getAccessRequestById(ctx, accessRequestId);
      accessRequestRequesterId = accessRequest?.requesterId || null;
    }

    const overrideActorUserId = ctx.getTempAuthUserId() || ctx.getActingUserId() || null;
    const useAccessRequestOverrideFlow =
      !!accessRequestId &&
      ctx.isOverrideActive() &&
      !!overrideActorUserId &&
      !!accessRequestRequesterId &&
      overrideActorUserId !== accessRequestRequesterId;

    const sessionCtx =
      useAccessRequestOverrideFlow && overrideActorUserId
        ? ctx.cloneWithActingUser(overrideActorUserId, {
            tempAuthUserId: overrideActorUserId,
          })
        : ctx;

    const targetCtx =
      useAccessRequestOverrideFlow && accessRequestRequesterId
        ? ctx.cloneWithActingUser(accessRequestRequesterId, {
            tempAuthUserId: accessRequestRequesterId,
          })
        : ctx;

    const directTargetCreateCtx =
      !useAccessRequestOverrideFlow && !!targetUserId && targetUserId !== ctx.currentUserId
        ? ctx.cloneWithActingUser(targetUserId, {tempAuthUserId: null})
        : ctx;

    const noCollections = collectionIds == undefined || collectionIds.length == 0;

    if (!itemId || isNew) {
      if (!useAccessRequestOverrideFlow && targetUserId && targetUserId !== ctx.currentUserId) {
        await ctx.verifySelfOrAdmin(targetUserId);
      }

      if (newItemId != null && (copyOfPostAttachment || copyOfFamilyItem || useAccessRequestOverrideFlow)) {
        throw new HttpException(400, 'newItemId is only for an item saved straight to a library');
      }

      if (copyOfPostAttachment) {
        if (targetUserId || accessRequestId) {
          throw new HttpException(400, 'A copy of a shared post attachment is only made for yourself');
        }
        const copy = await this.resolvePostAttachmentCopy(ctx, copyOfPostAttachment);
        return await this.createPostAttachmentCopy(ctx, details, copy);
      }

      if (copyOfFamilyItem) {
        if (targetUserId || accessRequestId) {
          throw new HttpException(400, 'A copy of a shared link is only made for yourself');
        }
        const copy = await this.saveCopyOfFamilyItem(ctx, details, copyOfFamilyItem);
        // The space that is on, on the device it was added from.
        if (!noCollections) await this.updateItemParents(ctx, copy.itemId, collectionIds, false, true);
        return copy;
      }

      const createCtx = useAccessRequestOverrideFlow ? targetCtx : directTargetCreateCtx;
      itemId =
        newItemId != null
          ? await this.createItemWithNewItemId(createCtx, details, noCollections, newItemId)
          : await this._createItem(createCtx, details, noCollections);
    } else {
      const updateCtx = useAccessRequestOverrideFlow
        ? await this.selectSaveItemUpdateContext(sessionCtx, targetCtx, itemId)
        : ctx;
      await this.updateItem(updateCtx, itemId, details);
    }

    const savedItem = await this.itemRepo.findById(itemId);

    // Made but kept out of the owner's library (HAT-984): a link shared in a post. Not for a child
    // in library mode, whose library is what lets them open things.
    if (isNew && notInLibrary && !useAccessRequestOverrideFlow && savedItem?.userId) {
      const owner = await ctx.getUserById(savedItem.userId);
      const ownerIsChild = owner?.type === UserType.restricted;
      if (owner && !(ownerIsChild && owner.options?.whitelistingEnabled === true)) {
        await this.updateUserLibraryMembership(ctx, savedItem.userId, [itemId], true);
        // Recorded as shared by the child themselves. If they are moved to library mode later, that
        // is what tells this link, which no guardian has seen, from something they took out of
        // their library and may put back (HAT-1538).
        if (ownerIsChild) {
          await this.permissionsRepo.updateWithId(
            this.permissionService.createPermissionKey(savedItem.userId, itemId),
            {sharedByUserId: savedItem.userId} as any,
          );
        }
        await this.changeLoggerService.logItemChangeForUserIds([savedItem.userId], [itemId]);
      }
    }

    const quickShareTargets =
      useAccessRequestOverrideFlow && savedItem?.userId
        ? quickShareUserIds.filter((userId) => userId && userId !== savedItem.userId)
        : quickShareUserIds;

    if (useAccessRequestOverrideFlow && quickShareTargets.length > 0) {
      await this.permissionService.shareItemWithUsers(sessionCtx, itemId, quickShareTargets);
    }

    if (!noCollections || removeMissingCollections) {
      const parentUpdateCtx = useAccessRequestOverrideFlow
        ? await this.selectSaveItemParentUpdateContext(
            sessionCtx,
            targetCtx,
            itemId,
            collectionIds,
            removeMissingCollections,
          )
        : ctx;

      // Telling the other people on a shared collection is the adder's choice, not automatic
      // (founder decision, 2026-09-19). Before this it fired for everyone with direct
      // permission on the collection and no form could stop it.
      await this.updateItemParents(parentUpdateCtx, itemId, collectionIds, removeMissingCollections, !notifyOthers);
    }

    if (accessRequestId) {
      await this.accessRequestService.processAccessRequest(
        useAccessRequestOverrideFlow ? sessionCtx : ctx,
        accessRequestId,
        'approved',
        null,
      );
    }

    if (!useAccessRequestOverrideFlow && quickShareUserIds && quickShareUserIds.length > 0)
      await this.permissionService.shareItemWithUsers(ctx, itemId, quickShareUserIds);

    let savedFeedback: ItemFeedbackView | undefined;

    if (feedbackUpdate) {
      await this.updateItemFeedbackValue(ctx, itemId, feedbackUpdate.attr, feedbackUpdate.value);

      const feedbackRow = await this.feedbackService._getItemFeedbackForUser(ctx, itemId);
      if (feedbackRow) {
        savedFeedback = getFeedbackData(feedbackRow);
      }
    }

    const savedAt = savedItem?.updatedAt ? new Date(savedItem.updatedAt as any) : null;
    return {
      itemId,
      feedback: savedFeedback,
      ...(savedAt && !Number.isNaN(savedAt.getTime()) ? {updatedAt: savedAt.toISOString()} : {}),
    };
  }

  /**
   * Who may have a copy of a post attachment, and its id (HAT-984): someone the post was shared
   * with, in another family than its author. Within a family the post shares the item itself. A
   * library-only child keeps asking for it instead: an item they own would open its own link.
   */
  private async resolvePostAttachmentCopy(
    ctx: RequestContext,
    request: {postId: string; key: string},
  ): Promise<{itemId: string; sharedByUserId: string}> {
    const {postId, key} = request || ({} as any);
    if (!postId || !key) throw new HttpException(400, 'postId and key are required');

    const post = await this.postRepo.findById(postId);
    if (!post || post.deletedAt) throw new HttpException(404, 'Post not found');
    if (post.userId === ctx.currentUserId || !(post.sharedWith || []).includes(ctx.currentUserId)) {
      throw new HttpException(403, 'This post was not shared with you');
    }

    const author = await ctx.getUserById(post.userId);
    if (!author || author.accountId === ctx.accountId) {
      throw new HttpException(400, 'Within a family a post shares the item itself, not a copy');
    }

    const currentUser = await ctx.getCurrentUser();
    if (currentUser?.type === UserType.restricted && currentUser?.options?.whitelistingEnabled === true) {
      throw new HttpException(403, 'Ask a guardian to add it to your library');
    }

    const attachments =
      Array.isArray(post.attachedItems) && post.attachedItems.length > 0
        ? post.attachedItems
        : Array.isArray((post.data as any)?.attachedItems)
          ? (post.data as any).attachedItems
          : [];
    const attachment = attachments.find(
      (a: any) => (a?.type === 'libItem' || a?.type === 'libItemBundle') && postAttachmentCopyKey(a) === key,
    );
    if (!attachment) throw new HttpException(404, 'That attachment is not in this post');

    return {itemId: postCopyItemId(ctx.currentUserId, postId, key), sharedByUserId: post.userId};
  }

  /**
   * A create with the id the device chose (OFS-1). The same create can arrive more than once: its
   * first answer was lost, or it is sent again with edits made since. So an id that is already
   * the saver's item has these details saved over it, and the newest edits win; an id that is
   * anyone else's is refused.
   */
  private async createItemWithNewItemId(
    ctx: RequestContext,
    details: Partial<Item>,
    assignDirectOwnerPermission: boolean,
    newItemId: string,
  ): Promise<string> {
    assertNewItemId(newItemId, details.type);

    const existing = await this.itemRepo.findById(newItemId);
    if (existing) return await this.saveOverOwnNewItem(ctx, existing, ctx.currentUserId, details);

    try {
      return await this._createItem(ctx, details as Item, assignDirectOwnerPermission, newItemId);
    } catch (e) {
      if (!(e instanceof HttpException && e.status === 409)) throw e;
      // Another copy of this create was saved between the read and the insert.
      return await this.saveOverOwnNewItem(ctx, await this.itemRepo.findById(newItemId), ctx.currentUserId, details);
    }
  }

  /** The second arrival of a create with a `newItemId`: saved over, if the item is `ownerUserId`'s. */
  private async saveOverOwnNewItem(
    ctx: RequestContext,
    existing: Item | null | undefined,
    ownerUserId: string,
    details: Partial<Item>,
  ): Promise<string> {
    if (!existing || existing.userId !== ownerUserId) {
      throw new HttpException(409, 'That item id is already in use');
    }
    await this.updateItem(ctx, existing._id, details);
    return existing._id;
  }

  /** Makes the copy once, kept out of the library and recorded as shared by the post's author. */
  private async createPostAttachmentCopy(
    ctx: RequestContext,
    details: Partial<Item>,
    copy: {itemId: string; sharedByUserId: string},
  ): Promise<{itemId: string; created: boolean}> {
    if (!(await this.createOwnCopy(ctx, details, copy.itemId))) return {itemId: copy.itemId, created: false};

    await this.permissionsRepo.create({
      _id: this.permissionService.createPermissionKey(ctx.currentUserId, copy.itemId),
      userId: ctx.currentUserId,
      itemId: copy.itemId,
      permission: null,
      notInLibrary: true,
      sharedByUserId: copy.sharedByUserId,
      createdAt: new Date(),
    } as any);
    // Again, now that it is out of the library: a device that synced since creation drops it.
    await this.changeLoggerService.logItemChangeForUserIds([ctx.currentUserId], [copy.itemId]);
    return {itemId: copy.itemId, created: true};
  }

  /**
   * An adult's own copy of a link someone in their family shared (HAT-1538), put in their library.
   * It is theirs: the sharer can delete theirs and it stays. A child keeps the one shared item, so
   * a guardian can still manage it.
   */
  private async saveCopyOfFamilyItem(
    ctx: RequestContext,
    details: Partial<Item>,
    sharedItemId: string,
  ): Promise<{itemId: string; created: boolean}> {
    const userId = ctx.currentUserId;
    const currentUser = await ctx.getCurrentUser();
    if (currentUser?.type === UserType.restricted) {
      throw new HttpException(403, 'Only an adult has their own copy of a shared link');
    }

    // Gone when the sharer deleted theirs. The post still has the link, so it can still be added.
    const shared = await this.itemRepo.findById(sharedItemId);
    if (shared && (!shared.accountId || shared.accountId !== ctx.accountId)) {
      throw new HttpException(403, 'That link is not from your family');
    }
    if (shared?.userId === userId) throw new HttpException(400, 'That link is already yours');
    if (shared?.type === ItemTypeEnum.collection || details.type === ItemTypeEnum.collection) {
      throw new HttpException(400, 'A collection is shared, not copied');
    }

    const waitingId = this.permissionService.createPermissionKey(userId, sharedItemId);
    const waiting = await this.permissionsRepo.findById(waitingId);
    const copyId = familyCopyItemId(userId, sharedItemId);
    const made = await this.createOwnCopy(ctx, details, copyId);
    if (made) {
      await this.permissionsRepo.create({
        _id: this.permissionService.createPermissionKey(userId, copyId),
        userId,
        itemId: copyId,
        permission: null,
        notInLibrary: false,
        sharedByUserId: waiting?.sharedByUserId || shared?.userId || null,
        createdAt: new Date(),
      } as any);
    } else {
      // Made before, on another device or from another post, and perhaps taken out since.
      await this.updateUserLibraryMembership(ctx, userId, [copyId], false);
    }

    // The shared one has nothing left to wait for: it would list the link twice.
    const changed = [copyId];
    if (waiting?.notInLibrary === true) {
      await this.permissionsRepo.deleteWithId(waitingId);
      changed.push(sharedItemId);
    }
    await this.changeLoggerService.logItemChangeForUserIds([userId], changed);
    return {itemId: copyId, created: made};
  }

  /** Inserts a copy under its fixed id. False when the person already has it. */
  private async createOwnCopy(ctx: RequestContext, details: Partial<Item>, copyId: string): Promise<boolean> {
    const existing = await this.itemRepo.findById(copyId);
    if (existing) {
      if (existing.userId !== ctx.currentUserId) throw new HttpException(403, 'Not your copy');
      return false;
    }
    try {
      await this._createItem(ctx, details as Item, true, copyId);
      return true;
    } catch (e: any) {
      // Another device made it first. A fixed-id insert never merges, so a second one is a 409.
      if (
        e instanceof HttpException &&
        e.status === 409 &&
        (await this.itemRepo.findById(copyId))?.userId === ctx.currentUserId
      ) {
        return false;
      }
      throw e;
    }
  }

  private async selectSaveItemUpdateContext(sessionCtx: RequestContext, targetCtx: RequestContext, itemId: string) {
    if (sessionCtx === targetCtx) {
      return sessionCtx;
    }

    if (await this.permissionService._hasEditPermissionDirectOrAsAdmin(targetCtx, itemId)) {
      return targetCtx;
    }

    if (await this.permissionService._hasEditPermissionDirectOrAsAdmin(sessionCtx, itemId)) {
      return sessionCtx;
    }

    return targetCtx;
  }

  private async selectSaveItemParentUpdateContext(
    sessionCtx: RequestContext,
    targetCtx: RequestContext,
    itemId: string,
    collectionIds: string[],
    removeMissingCollections: boolean,
  ) {
    if (sessionCtx === targetCtx) {
      return sessionCtx;
    }

    if (await this.canUpdateItemParents(targetCtx, itemId, collectionIds)) {
      return targetCtx;
    }

    if (!removeMissingCollections && (await this.canUpdateItemParents(sessionCtx, itemId, collectionIds))) {
      return sessionCtx;
    }

    return targetCtx;
  }

  private async canUpdateItemParents(ctx: RequestContext, itemId: string, collectionIds: string[]) {
    const canEditItem = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
    if (!canEditItem) {
      return false;
    }

    for (const collectionId of collectionIds || []) {
      const canEditCollection = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, collectionId);
      if (!canEditCollection) {
        return false;
      }
    }

    return true;
  }

  // ROUTE-METHOD
  // TODO: Messy
  async updateItemParents(
    ctx: RequestContext,
    itemId: string,
    collectionIds: Array<string> = [],
    removeMissingCollections = true,
    skipNotifications = false,
    subscriptionUpdate = false,
    orderLookup = {},
  ) {
    if (!itemId) {
      throw 'Failed to save item.';
    }

    let item = await this.itemRepo.findById(itemId);

    let currColIds = await this.itemRelationService._getItemParentIdsForUser(ctx, ctx.currentUserId, itemId);

    const hasPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
    if (!hasPermission) {
      console.log('No permission to edit item (saveItemCollections)', itemId);
      throw new Error('No permission to edit item');
    }

    const currentUser = await ctx.getCurrentUser();
    if (!(await ctx.isAdmin())) {
      currColIds = await this.permissionService._filterToItemIdsWithPermissionForUser(
        currentUser?._id,
        currColIds,
        PermissionTypeEditableList,
      );
    } else {
      // An admin can change any collection in their own family. A shared item can also sit in
      // another family's collections; those need edit rights, as for anyone, or a save with
      // removeMissingCollections would take the item out of them (CLN-75).
      const ownColIds = new Set(
        ((await this.itemRepo.findWhereIdInAndInAccount(currColIds, ctx.accountId)) || []).map((c) => c._id),
      );
      const otherColIds = currColIds.filter((id) => !ownColIds.has(id));
      const editableOtherColIds =
        otherColIds.length > 0
          ? await this.permissionService._filterToItemIdsWithPermissionForUser(
              currentUser?._id,
              otherColIds,
              PermissionTypeEditableList,
            )
          : [];
      currColIds = currColIds.filter((id) => ownColIds.has(id) || editableOtherColIds.includes(id));
    }

    const toAddColIds = collectionIds.filter((a: string) => !currColIds.includes(a));
    console.log('toAddIds', toAddColIds, 'selectedIds', collectionIds);

    for (const cid of toAddColIds) {
      const order = orderLookup ? orderLookup[cid] : null;
      await this.itemRelationService._addItemToCollection(ctx, cid, itemId, item.type, order, subscriptionUpdate);
    }

    if (toAddColIds.length > 0) {
      const userData = currentUser.userData || {};
      let collectionIdHistory = userData['collectionIdHistory'] || [];
      collectionIdHistory = [...toAddColIds, ...collectionIdHistory].slice(0, 5);
      userData['collectionIdHistory'] = collectionIdHistory;
      await this.users.updateWithId(ctx.currentUserId, {userData});
    }

    let toRemoveIds = [];

    if (removeMissingCollections) {
      toRemoveIds = currColIds.filter((a) => !collectionIds.includes(a));
    }

    //Check whos effected
    const removeUserIds = await this.permissionService._listUserIdsOfAllUserWithDirectPermissionsToItems(ctx, [
      ...toRemoveIds,
    ]);

    if (toRemoveIds.length > 0) {
      for (const cid of toRemoveIds) {
        await this.itemRelationService.removeItemFromCollection(ctx, cid, itemId, subscriptionUpdate, true);
      }
    }

    const addUserIds = await this.permissionService._listUserIdsOfAllUserWithDirectPermissionsToItems(ctx, [
      ...toAddColIds,
    ]);

    await this.changeLoggerService.logItemChangeForUserIds(Array.from(new Set([...addUserIds, ...removeUserIds])), [
      itemId,
    ]);

    //send notifications
    if (!skipNotifications) {
      this._notifyUsersOfItemAdded(ctx, item, addUserIds, currentUser?.username);
    }

    return;
  }

  /**
   * Tells the given people that an item landed in a collection of theirs.
   *
   * Split out of updateItemParents so it can also run on its own: in the extension popup,
   * picking a collection IS the save, so the adder cannot answer "tell them?" until after the
   * request has gone. `notifyAddedToCollections` lets a later yes still reach them.
   *
   * Never notifies the actor, and never for a collection being filed into another collection.
   */
  private _notifyUsersOfItemAdded(ctx: RequestContext, item: any, userIds: string[], actorName?: string) {
    for (const userId of userIds) {
      if (userId == ctx.currentUserId || item.type == ItemTypeEnum.collection) continue;
      const notificationData = {
        title: `You have a new item in you library!`,
        message: `<a href="/kindredapp/#/item/${item._id}">A new item</a> was added to a collection in your library by ${escapeHtml(actorName || 'someone')}.`,
        refInfo: {
          refId: item._id,
          refType: item.type,
        },
      };
      this.notificationsService.addUserNotification(
        ctx,
        NotificationType.NEW_ITEM,
        ctx.currentUserId,
        ctx.accountId,
        userId,
        notificationData,
      );
    }
  }

  /**
   * ROUTE-METHOD. Tell the people on these collections about an item the caller just added.
   *
   * The popup saves the moment a collection is picked, so this is how a checkbox ticked after
   * that still does something. It must reach nobody the add itself would not have, which takes
   * three gates, not one: the caller edits the item, the caller edits each named collection
   * (`updateItemParents` demands both), and the add being confirmed is the caller's own and
   * recent. Membership alone is not enough — `_getItemParentIdsForUser` admits a collection on
   * visibility alone, so without these an item you own, filed by someone else into a shared or
   * network collection, would let you message everyone on it.
   */
  async notifyAddedToCollections(ctx: RequestContext, itemId: string, collectionIds: string[]) {
    if (!itemId || !collectionIds?.length) return;

    // The adder needs edit rights on the item, exactly as adding it to a collection did.
    if (!(await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId))) {
      throw new HttpException(403, 'No permission to notify about this item');
    }

    const item = await this.itemRepo.findById(itemId);
    if (!item) throw new HttpException(404, 'Item not found');

    // The relation records who filed the item and when. This checkbox is answered seconds after
    // the save, so an add made by somebody else, or one from last week, is not what the caller
    // is saying yes to -- and replaying it must not notify that collection again.
    const relations = await this.itemRelationService._getParentRelationsForItem(itemId);
    const requested = new Set(collectionIds);
    const cutoff = Date.now() - NOTIFY_AFTER_ADD_WINDOW_MS;
    const ownRecent = (relations || []).filter(
      (rel: any) =>
        requested.has(rel.collectionId) &&
        rel.userId === ctx.currentUserId &&
        new Date(rel.createdAt).getTime() >= cutoff,
    );

    const targets: string[] = [];
    for (const rel of ownRecent) {
      // Seeing a collection is not adding to it. The add path checks this per collection, so
      // this one does too, in case permission was withdrawn between the add and the yes.
      if (await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, rel.collectionId)) {
        targets.push(rel.collectionId);
      }
    }
    if (!targets.length) return;

    const userIds = await this.permissionService._listUserIdsOfAllUserWithDirectPermissionsToItems(ctx, targets);
    const currentUser = await ctx.getCurrentUser();
    this._notifyUsersOfItemAdded(ctx, item, userIds, currentUser?.username);
  }

  // ROUTE-METHOD
  async updateItemFeedbackValue(ctx: RequestContext, itemId: string, attrName: string, value: any) {
    // Feedback is per-user state, but it must never be writable for items the
    // user cannot see (the route previously had no check at all).
    if (!(await this.canUserViewItem(ctx, itemId))) {
      // A refusal is not a server fault. 403 goes out as HTTP 200 with the code in
      // the body (SOFT_STATUS_CODES), so the message the client renders is unchanged
      // -- it just stops counting as a 5xx. ERR-3.
      throw new HttpException(403, 'No permission to update feedback for this item');
    }

    const feedback = computeFeedbackUpdate(attrName, value);

    await this.feedbackService._updateItemFeedback(ctx.currentUserId, itemId, feedback);
    await this.evenLogService.recordEvent({
      eventName: EventRecordName.SAVE_ITEM_FEEDBACK,
      eventType: EventRecordType.EXPLICIT,
      accountId: ctx.accountId,
      userId: ctx.currentUserId,
    });
    return feedback;
  }

  // ROUTE-METHOD
  async updateItem(
    ctx: RequestContext,
    itemId: string,
    itemDetails: Partial<Item>,
    options: {
      allowDecrypt: boolean;
      skipEncUpdate: boolean;
      /** Save only if unchanged since this time (OFS-2); see `UpdateItemRequest.ifUpdatedAt`. */
      ifUpdatedAt?: string | null;
      /** False: journal the change and leave the nudge to the request that follows (SYNC-15). */
      nudge?: boolean;
    } = {
      allowDecrypt: false,
      skipEncUpdate: false,
    },
  ): Promise<UpdateItemResponse> {
    console.log('Updating item', itemId, itemDetails, options);

    // verify permission
    const hasEditPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasEditPermission) {
      console.log('No permission to edit item (updateItem)', itemId);

      throw new Error('No permission to edit item');
    }

    // Changed since the device read it: answer with the time that won and save nothing. Checked
    // before the encInfo guards so a stale encInfo is reported as a conflict, not refused; the
    // write below checks again in the same statement, for a change made in between.
    const ifUpdatedAt = parseIfUpdatedAt(options.ifUpdatedAt);
    if (ifUpdatedAt) {
      const current = await this.itemRepo.findById(itemId);
      if (current && changedSince(current.updatedAt, ifUpdatedAt)) {
        return {conflict: true, updatedAt: new Date(current.updatedAt).toISOString()};
      }
    }
    const write = async (update: Item): Promise<boolean> => {
      if (!ifUpdatedAt) {
        await this.itemRepo.updateWithId(itemId, update);
        return true;
      }
      return (await this.itemRepo.updateWithIdIfUnchangedSince(itemId, update, ifUpdatedAt)) > 0;
    };
    const conflictNow = async (): Promise<UpdateItemResponse> => {
      const current = await this.itemRepo.findById(itemId);
      return {conflict: true, updatedAt: current?.updatedAt ? new Date(current.updatedAt).toISOString() : undefined};
    };

    const now = new Date();
    let encrypted = checkIfItemIsEncrypted(itemDetails);

    const itemUpdates = getSanitizedItemForSaving(itemDetails);

    if (!options.allowDecrypt && itemUpdates?.encInfo != null && !hasValidEncInfoKeys((itemUpdates as any).encInfo)) {
      throw new Error('Invalid encInfo for updateItem: expected encInfo.keys[]');
    }

    // don't update encInfo because it might not be an encypted field, so who cares
    if (options.skipEncUpdate && !itemUpdates.encInfo) {
      const itemDetailsUpdate = {
        ...itemUpdates,
        updatedAt: now,
      };

      if (!(await write(itemDetailsUpdate as Item))) return await conflictNow();
    } else {
      // Server-side guardrail (payload-aware):
      // - If the update includes ciphertext, encInfo may legitimately change (rewrite).
      // - If the update does NOT include ciphertext, encInfo must not change in ways that could
      //   corrupt existing ciphertext (patch/metadata-only update).
      if (!options.allowDecrypt && itemUpdates.encInfo) {
        const currentItem = await this.itemRepo.findById(itemId);

        if (!currentItem?.encInfo && !payloadContainsCiphertext(itemUpdates)) {
          throw new Error('Refusing to attach encInfo to plaintext item without ciphertext rewrite');
        }

        if (currentItem?.encInfo) {
          assertEncInfoUpdateIsSafe({
            currentEncInfo: currentItem.encInfo,
            nextEncInfo: itemUpdates.encInfo,
            context: '/item/update',
            payloadForCiphertextCheck: itemUpdates,
          });
        }
      }

      // check to make sure we have encInfo if we are updating an encrypted item, otherwise we will remove encInfo which is find for decrypting
      if (!options.allowDecrypt && !itemUpdates.encInfo) {
        let currentItem = await this.itemRepo.findById(itemId);
        if (currentItem.encInfo) {
          throw new Error('Item is encrypted, cannot update without encInfo');
        }
      }

      const info = {
        ...itemUpdates,
        updatedAt: now,
        encrypted: encrypted,
      };

      if (!(await write(info as Item))) return await conflictNow();
    }

    // Recipients come from logItemChange's own lookup, which includes people who
    // reach this item through a shared parent collection. The DIRECT-permission
    // lookup that used to be here missed them, and /item/update papered over it by
    // logging a second time at the route -- while updateItem's three other callers
    // got no such compensation. SYNC-2.
    await this.changeLoggerService.logItemChange(ctx, itemId, SyncType.itemUpdate, {
      nudge: options.nudge !== false,
      detailsOnly: Object.keys(itemUpdates).every((key) => DETAILS_ONLY_FIELDS.has(key)),
    });
    return {updatedAt: now.toISOString()};
  }

  async archiveItemUpdate(ctx: RequestContext, itemId: string, value: boolean) {
    const hasPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasPermission) {
      throw new Error("User doesn't have permission to edit item");
    } else {
      await this.itemRepo.updateWithId(itemId, {archived: value});
    }
  }

  // ROUTE-METHOD
  /**
   * Archive or unarchive many items at once (Library Health → Cleanup).
   *
   * `archived` is on the item, and every person's sync leaves archived items out, so archiving
   * one that someone else has takes it out of their library too, a child's included. When
   * archiving, those are left as they were and returned in `sharedIds` unless `includeShared`
   * is set. Unarchiving only ever gives back, so it never holds anything.
   */
  async archiveItems(ctx: RequestContext, itemIds: string[], value: boolean, includeShared = false) {
    const ids = [...new Set((Array.isArray(itemIds) ? itemIds : []).filter((id) => typeof id === 'string' && id))];
    if (ids.length > ARCHIVE_ITEMS_MAX) {
      throw new HttpException(400, `At most ${ARCHIVE_ITEMS_MAX} items at once`);
    }

    const changed: {itemId: string; userIds: string[]}[] = [];
    const sharedIds: string[] = [];
    const failedIds: string[] = [];

    for (const itemId of ids) {
      if (!(await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId))) {
        failedIds.push(itemId);
        continue;
      }
      // Everyone who has the item: also the people whose devices must hear that it changed.
      const userIds = await this.permissionService._listUserIdsWithPermissionsToItem(ctx, itemId, true);
      if (value && !includeShared && userIds.some((userId) => userId !== ctx.currentUserId)) {
        sharedIds.push(itemId);
        continue;
      }
      changed.push({itemId, userIds});
    }

    const changedIds = changed.map((c) => c.itemId);
    if (changed.length > 0) {
      await this.itemRepo.query().whereIn('_id', changedIds).update({archived: value});

      // After the write, as logRemovalOfItems does: logging first wakes devices while the item
      // still reads as it was. One journal write per set of recipients, not one per item.
      const byRecipients = new Map<string, {userIds: string[]; itemIds: string[]}>();
      for (const {itemId, userIds} of changed) {
        const key = [...userIds].sort().join(',');
        const entry = byRecipients.get(key) || {userIds, itemIds: []};
        entry.itemIds.push(itemId);
        byRecipients.set(key, entry);
      }
      for (const {userIds, itemIds} of byRecipients.values()) {
        await this.changeLoggerService.logItemChangeForUserIds(userIds, itemIds);
      }
    }

    return {changedIds, sharedIds, failedIds};
  }

  // ROUTE-METHOD
  async addItemAttachment(ctx: RequestContext, itemId: string, attachment: ItemAttachment) {
    const hasPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasPermission) {
      throw new Error("User doesn't have permission to edit item");
    } else {
      const item = await this.itemRepo.findById(itemId);
      if (!item) {
        throw new Error('Item not found');
      }

      const attachmentData = item.attachments || {entries: []};
      let attachments = attachmentData?.entries || [];

      // verify attachment has attributes
      const reqAttributes = ['id', 'type'];
      for (const attr of reqAttributes) {
        if (!attachment[attr]) {
          throw new Error(`Attachment missing required attribute: ${attr}`);
        }
      }

      // if exists, handle existing attachment
      const existingAttachment = attachments.find((a) => a.id == attachment.id);
      if (existingAttachment) {
        // Only delete the old file if we're replacing it with a different file
        // If fileIds match, we're updating the same file (don't delete it!)
        if (existingAttachment?.fileId && existingAttachment.fileId !== attachment.fileId) {
          try {
            // Check if any other items reference this fileId before deleting
            const itemsWithFile = await this.itemRepo.findItemsWithFileId(existingAttachment.fileId);
            const isFileUsedElsewhere = itemsWithFile.some((item) => item._id !== itemId);

            if (!isFileUsedElsewhere) {
              // Safe to delete - no other items reference this file
              await this.userFileService._removeUserFileById(ctx, existingAttachment.fileId);
            } else {
              // File is still in use by other items, don't delete
              logger.info(`File ${existingAttachment.fileId} not deleted - still referenced by other items`);
            }
          } catch (e) {
            console.error('Error removing old file', e);
          }
        }

        attachments = attachments.filter((a) => a.id != existingAttachment.id);
      }

      attachment.createDate = Date.now();
      attachments.push(attachment);
      attachmentData.entries = attachments;
      await this.itemRepo.updateWithId(itemId, {attachments: attachmentData});
      return attachment;
    }
  }

  // ROUTE-METHOD
  // Handles both legacy "attachment" and newer "attachmentInfo" upload flows.
  async addItemAttachmentViaUpload(
    ctx: RequestContext,
    itemId: string,
    attachment: any,
    attachmentInfo: any,
    encInfo: any,
    existingFileId?: string,
  ): Promise<{attachmentId: string; url?: string; fileId?: string}> {
    // Legacy path: caller provided a full ItemAttachment.
    if (attachment && (attachment as ItemAttachment).type && (attachment as ItemAttachment).id) {
      const att = attachment as ItemAttachment;
      const saved = await this.addItemAttachment(ctx, itemId, att);
      return {attachmentId: saved.id, fileId: saved.fileId};
    }

    if (!attachmentInfo) {
      throw new Error('Missing attachmentInfo');
    }

    const filename = String(attachmentInfo.filename || '');
    const fileType = String(attachmentInfo.fileType || '');
    const fileData = String(attachmentInfo.fileData ?? '');
    if (!filename) throw new Error('Missing attachmentInfo.filename');
    if (!fileType) throw new Error('Missing attachmentInfo.fileType');

    // Ensure the item exists and is editable (uploadFile also checks, but we need item data for attachment ID reuse).
    const hasPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);
    if (!hasPermission) {
      throw new Error("User doesn't have permission to edit item");
    }

    const item = await this.itemRepo.findById(itemId);
    if (!item) throw new Error('Item not found');

    const existing = (item.attachments?.entries || []).find(
      (a: any) => a && a.type === 'file' && a.filename === filename && a.fileType === fileType,
    ) as ItemAttachment | undefined;

    const previews = [] as any[];
    if (attachmentInfo.imagePreview) {
      previews.push({id: 'default', type: attachmentInfo.imageType || 'image', data: attachmentInfo.imagePreview});
    }

    const uploaded = await this.userFileService.uploadFile(ctx, {
      ufId: existingFileId,
      refId: itemId,
      refType: 'item',
      filename,
      fileType,
      fileData,
      previews,
      encInfo: encInfo || attachmentInfo.encInfo || null,
    });

    const attachmentId = existing?.id || 'att_' + uuidv4();
    const newAttachment: ItemAttachment = {
      id: attachmentId,
      type: 'file',
      filename,
      fileType,
      fileId: uploaded?._id,
      meta: attachmentInfo.meta || undefined,
      info: attachmentInfo.objData || undefined,
      previews,
    };

    await this.addItemAttachment(ctx, itemId, newAttachment);
    return {attachmentId, fileId: uploaded?._id};
  }

  // ROUTE-METHOD
  async removeItemAttachment(ctx: RequestContext, itemId: string, id: string) {
    const hasEditPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasEditPermission) {
      throw new Error("User doesn't have permission to edit item");
    } else {
      const item = await this.itemRepo.findById(itemId);
      if (!item) {
        throw new Error('Item not found');
      }

      const attachmentData = item.attachments || {entries: []};
      const attachments = attachmentData.entries || [];

      const attachment = attachments.find((a) => a.id == id);

      if (attachment?.fileId) {
        try {
          // Check if any other items reference this fileId before deleting
          const itemsWithFile = await this.itemRepo.findItemsWithFileId(attachment.fileId);
          const isFileUsedElsewhere = itemsWithFile.some((item) => item._id !== itemId);

          if (!isFileUsedElsewhere) {
            // Safe to delete - no other items reference this file
            await this.userFileService._removeUserFileById(ctx, attachment.fileId);
          } else {
            // File is still in use by other items, don't delete
            logger.info(`File ${attachment.fileId} not deleted - still referenced by other items`);
          }
        } catch (e) {
          console.error('Error removing file', e);
        }
      }
      const newAttachments = attachments.filter((a) => a.id != id);
      attachmentData.entries = newAttachments;
      await this.itemRepo.updateWithId(itemId, {attachments: attachmentData});
    }
  }

  // ROUTE-METHOD
  async renameItemAttachment(ctx: RequestContext, itemId: string, attachmentId: string, filename: string) {
    const hasEditPermission = await this.permissionService._hasEditPermissionDirectOrAsAdmin(ctx, itemId);

    if (!hasEditPermission) {
      throw new Error("User doesn't have permission to edit item");
    }

    const item = await this.itemRepo.findById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    const attachmentData = item.attachments || {entries: []};
    const attachments = attachmentData.entries || [];

    const attachment: any = attachments.find((a) => a.id === attachmentId);
    if (!attachment) {
      throw new Error('Attachment not found');
    }

    // Update the filename
    attachment.filename = filename;

    await this.itemRepo.updateWithId(itemId, {attachments: attachmentData});

    return {success: true};
  }
}

export default ItemService;
