import {RequestContext} from '@/base/request_context';
import {getKeyValueStore} from '@/base/runtime.factory';
import {ClientInfoRepo} from '@/db/client_info.repo';
import SSEManager from '@/services/sse.manager';
import User from 'tset-sharedlib/schemas/public/User';
import type {
  ManagedClientSessionView,
  ManagedRemoteActionCommandView,
  ManagedSessionStatus,
} from 'tset-sharedlib/shared.types';
import {sanitizeString} from '@/utils/text_utils';
import {Request} from 'express';
import {v4 as uuidv4} from 'uuid';

class ClientInfoService {
  private static readonly MANAGED_SESSION_STALE_MS = 10 * 60 * 1000;
  private static readonly REMOTE_ACTION_STATUS_TTL_SECONDS = 5 * 60;
  /** A client that has not checked in for a year is forgotten, not just hidden. */
  private static readonly CLIENT_RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

  private clientRetentionCutoff(): Date {
    return new Date(Date.now() - ClientInfoService.CLIENT_RETENTION_MS);
  }

  private normalizeManagedConnectionClientId(clientId: string | null | undefined, targetUserId: string): string {
    const value = String(clientId || '').trim();
    const prefix = `${targetUserId}-`;
    return value.startsWith(prefix) ? value.slice(prefix.length) : value;
  }

  constructor(
    private clientInfoRepo = new ClientInfoRepo(),
    private sseManager = SSEManager.getInstance(),
    private redis = getKeyValueStore(),
  ) {}

  private isPaidAccountType(accountType: string | null | undefined): boolean {
    return accountType === 'plus' || accountType === 'superplus';
  }

  private getRemoteActionSettings(targetUser: User | null | undefined) {
    return (
      (targetUser?.options as Record<string, any> | null | undefined)?.accessControlSettings?.remoteActionSettings ||
      null
    );
  }

  private async verifyManagedRemoteActionAccess(
    ctx: RequestContext,
    targetUserId: string,
    options: {requireOpenUrl?: boolean} = {},
  ) {
    await ctx.verifyAdminOverUser(targetUserId);

    const [targetUser, account, actingUser] = await Promise.all([
      ctx.getUserById(targetUserId),
      ctx.getAccount(),
      ctx.getCurrentUser(),
    ]);

    if (!targetUser || targetUser.deleted) {
      throw new Error('Target user not found');
    }
    if (targetUser.type !== 'restricted') {
      throw new Error('Remote actions are only available for restricted users');
    }
    if (!this.isPaidAccountType(account?.accountType || null)) {
      throw new Error('Remote child actions require Plus');
    }

    // Per person, on the adult sending the action. This read the account-wide
    // `extendedFeatures.remoteChildActions` flag until 2026-09-10, when every optional feature
    // became per person and nothing could write that flag any more — leaving this gate shut for
    // good. The legacy account value is still honoured as the default, exactly as the client
    // resolves it, so a family that switched this on before the move keeps it.
    const actingOptions = (actingUser?.options as Record<string, any> | null | undefined) || null;
    const legacyAccountValue = account?.sysOptions?.extendedFeatures?.['extendedFeatures.remoteChildActions'];
    const featureEnabled =
      actingOptions?.remoteChildActionsEnabled === undefined || actingOptions?.remoteChildActionsEnabled === null
        ? legacyAccountValue === true
        : actingOptions.remoteChildActionsEnabled === true;
    if (!featureEnabled) {
      throw new Error('Remote child actions are turned off for you');
    }

    const remoteActionSettings = this.getRemoteActionSettings(targetUser);
    if (!remoteActionSettings?.enabled) {
      throw new Error('Remote actions are disabled for this child');
    }

    if (options.requireOpenUrl && remoteActionSettings?.allowOpenUrl !== true) {
      throw new Error('Open URL is disabled for this child');
    }

    return {
      targetUser,
      remoteActionSettings,
      account,
    };
  }

  private remoteActionStatusKey(actionId: string): string {
    return `remote_action_status:${actionId}`;
  }

  private async saveRemoteActionStatus(action: ManagedRemoteActionCommandView): Promise<void> {
    await this.redis.setex(
      this.remoteActionStatusKey(action.actionId),
      ClientInfoService.REMOTE_ACTION_STATUS_TTL_SECONDS,
      JSON.stringify(action),
    );
  }

  private async getRemoteActionStatus(actionId: string): Promise<ManagedRemoteActionCommandView | null> {
    const raw = await this.redis.get(this.remoteActionStatusKey(actionId));
    if (!raw) return null;

    try {
      return JSON.parse(raw) as ManagedRemoteActionCommandView;
    } catch {
      return null;
    }
  }

  private async getManagedTargetMaps(targetUserId: string) {
    const [clients, liveConnections] = await Promise.all([
      this.clientInfoRepo.listByUserId(targetUserId),
      this.sseManager.getConnectionDetailsForUser(targetUserId),
    ]);

    const clientById = new Map(clients.map((client) => [String(client.clientId || ''), client]));
    const liveConnectionByClientId = new Map(
      liveConnections.map((connection) => [
        this.normalizeManagedConnectionClientId(connection.clientId, targetUserId),
        connection,
      ]),
    );

    return {
      clients,
      clientById,
      liveConnections,
      liveConnectionByClientId,
    };
  }

  private createRemoteActionView(input: {
    actionId: string;
    targetUserId: string;
    requestedByUserId: string;
    clientId: string;
    kind: 'openUrl' | 'forceSyncSettings' | 'syncActivity' | 'getScreenshot';
    status?: 'sent' | 'completed' | 'failed' | 'expired';
    createdAt?: string;
    updatedAt?: string;
    completedAt?: string | null;
    errorMessage?: string | null;
    screenshotDataUrl?: string | null;
  }): ManagedRemoteActionCommandView {
    const nowIso = new Date().toISOString();
    return {
      actionId: input.actionId,
      targetUserId: input.targetUserId,
      requestedByUserId: input.requestedByUserId,
      clientId: input.clientId,
      kind: input.kind,
      status: input.status || 'sent',
      createdAt: input.createdAt || nowIso,
      updatedAt: input.updatedAt || nowIso,
      completedAt: input.completedAt || null,
      errorMessage: input.errorMessage || null,
      screenshotDataUrl: input.screenshotDataUrl || null,
    };
  }

  private async resolveLiveRemoteCapableClientOrThrow(targetUserId: string, clientId: string) {
    const resolvedClientId = String(clientId || '').trim();
    if (!resolvedClientId) {
      throw new Error('Client is required');
    }

    const {clientById, liveConnectionByClientId} = await this.getManagedTargetMaps(targetUserId);
    const client = clientById.get(resolvedClientId);

    if (!client) {
      throw new Error('Unknown client');
    }
    if (!this.canExecuteRemoteActions(client.appType || null)) {
      throw new Error('Target client does not support remote actions');
    }

    const liveConnection = liveConnectionByClientId.get(resolvedClientId);
    if (!liveConnection) {
      throw new Error('Target client is offline');
    }

    return {
      client,
      liveConnection,
      clientId: resolvedClientId,
    };
  }

  /**
   * Clients the parent-facing surfaces list, and which can receive a pushed command of any kind.
   * A debug toast is handled generically in the client's SSEService, so it does reach a phone.
   */
  private supportsRemoteCommands(appType: string | null | undefined): boolean {
    return appType === 'extension' || appType === 'ios' || appType === 'android';
  }

  /**
   * Clients that can actually *run* a remote action. Only the extension has a
   * RemoteActionExecutorService; ios and android connect and receive the command, then drop it.
   * Kept separate from supportsRemoteCommands so tightening the action path does not also stop
   * debug toasts, which work everywhere.
   */
  private canExecuteRemoteActions(appType: string | null | undefined): boolean {
    return appType === 'extension';
  }

  private resolveManagedSessionStatus(input: {
    connectedAt?: Date | string | null;
    lastSeen?: Date | string | null;
    lastHeartbeatAt?: string | null;
    lastVerifiedAt?: string | null;
  }): ManagedSessionStatus {
    if (input.lastVerifiedAt) return 'verified-live';
    if (input.connectedAt) return 'online-unverified';

    const lastSeenMs = input.lastSeen ? new Date(input.lastSeen).getTime() : 0;
    if (lastSeenMs > 0 && Date.now() - lastSeenMs <= ClientInfoService.MANAGED_SESSION_STALE_MS) {
      return 'stale';
    }

    return 'offline';
  }

  async _loginUpdate(user: User, clientInfoData: any, req: Request) {
    if (!user) {
      throw new Error('Invalid user');
    }

    const ipAddress = req?.ip || 'UNKNOWNIP';
    const clientId = clientInfoData?.clientId || 'CLID_' + ipAddress;

    const _id = this.clientInfoRepo.createId(user._id, clientId);

    const currentClientInfo = await this.clientInfoRepo.findById(_id);
    const currentTime = new Date();

    const clientInfoUpdates = {
      ...clientInfoData,
      lastIp: ipAddress,
      lastSeen: currentTime,
      lastLogin: currentTime,
      updatedAt: currentTime,
      createdAt: currentTime,
      clientId: clientId,
      userId: user._id,
      _id,
    };

    if (currentClientInfo) {
      await this.clientInfoRepo.updateWithId(_id, {
        ...currentClientInfo,
        ...clientInfoUpdates,
      });
    } else {
      await this.clientInfoRepo.create({
        ...clientInfoUpdates,
      });
    }

    return {clientId};
  }

  // ROUTE-METHOD
  async updateDeviceToken(ctx: RequestContext, deviceToken: string) {
    const currentUserId = ctx.currentUserId;
    const clientId = sanitizeString(ctx.clientId);

    if (!currentUserId) {
      throw new Error('Invalid user');
    } else if (!clientId) {
      throw new Error('Invalid client id');
    } else if (!deviceToken) {
      throw new Error('Invalid device token');
    }

    const _id = this.clientInfoRepo.createId(currentUserId, clientId);
    const now = new Date();
    const updated = await this.clientInfoRepo.updateWithId(_id, {
      deviceToken: deviceToken,
      updatedAt: now,
    });
    // A client's row is created by `logClientActivity` without waiting, so a token sent on one of a
    // new client's first requests can arrive before its row does. The update then touched nothing and
    // still reported success, and Guard (DCP-7) would not send the token again for a day.
    if (!updated) {
      try {
        await this.clientInfoRepo.create({
          _id,
          userId: currentUserId,
          clientId,
          deviceToken,
          lastSeen: now,
          createdAt: now,
          updatedAt: now,
        });
      } catch {
        // Created in the meantime by that same request's activity log: set the token on it.
        await this.clientInfoRepo.updateWithId(_id, {deviceToken, updatedAt: now});
      }
    }
  }

  // ROUTE-METHOD
  async listClients(ctx: RequestContext, targetUserId: string) {
    await ctx.verifySelfOrAdmin(targetUserId);

    const cutoff = this.clientRetentionCutoff();
    // Drop long-dead clients rather than filtering them out on every read. Doing it
    // here keeps the table bounded without a separate sweep job, and a failed prune
    // must not take the list down with it.
    try {
      await this.clientInfoRepo.deleteInactiveForUser(targetUserId, cutoff);
    } catch (e) {
      console.error('[ClientInfo] failed to prune inactive clients', e);
    }

    const lst = await this.clientInfoRepo.listByUserId(targetUserId, {activeSince: cutoff});
    return lst;
  }

  async listManagedSessions(ctx: RequestContext, targetUserId: string): Promise<ManagedClientSessionView[]> {
    await ctx.verifySelfOrAdmin(targetUserId);

    const [clients, liveConnections] = await Promise.all([
      this.clientInfoRepo.listByUserId(targetUserId, {activeSince: this.clientRetentionCutoff()}),
      this.sseManager.getConnectionDetailsForUser(targetUserId),
    ]);

    const liveByClientId = new Map(
      liveConnections.map((entry) => [this.normalizeManagedConnectionClientId(entry.clientId, targetUserId), entry]),
    );

    return clients
      .filter((client) => this.supportsRemoteCommands(client.appType || null))
      .map((client) => {
        const liveConnection = liveByClientId.get(String(client.clientId || ''));
        const lastSeen = client.lastSeen ? new Date(client.lastSeen).toISOString() : null;
        const lastLogin = client.lastLogin ? new Date(client.lastLogin).toISOString() : null;
        const lastHeartbeatAt = liveConnection?.lastHeartbeat || null;
        const lastVerifiedAt = null;
        const status = this.resolveManagedSessionStatus({
          connectedAt: liveConnection?.connectedAt || null,
          lastSeen,
          lastHeartbeatAt,
          lastVerifiedAt,
        });

        return {
          clientId: client.clientId || '',
          clientVersion: client.clientVersion || '',
          appId: client.appId || '',
          appVersion: client.appVersion || '',
          appType: client.appType || '',
          deviceName: client.deviceName || null,
          deviceType: client.deviceType || null,
          lastSeen,
          lastLogin,
          lastHeartbeatAt,
          lastVerifiedAt,
          status,
          supportsRemoteCommands: true,
          remoteCommandReady: status === 'online-unverified' || status === 'verified-live',
          canExecuteRemoteActions: this.canExecuteRemoteActions(client.appType || null),
        } satisfies ManagedClientSessionView;
      });
  }

  async sendEncryptedDebugToast(
    ctx: RequestContext,
    input: {
      userId?: string;
      clientIds?: string[];
      encryptedPayload: string;
    },
  ): Promise<{
    targetUserId: string;
    deliveredClientIds: string[];
    skippedTargets: Array<{
      clientId: string;
      reason: 'offline' | 'unsupported' | 'unknown-client';
    }>;
  }> {
    const targetUserId = String(input?.userId || ctx.currentUserId || '').trim();
    if (!targetUserId) {
      throw new Error('Target user is required');
    }

    const encryptedPayload = String(input?.encryptedPayload || '').trim();
    if (!encryptedPayload) {
      throw new Error('Encrypted payload is required');
    }

    await ctx.verifySelfOrAdmin(targetUserId);

    const [clients, liveConnections] = await Promise.all([
      this.clientInfoRepo.listByUserId(targetUserId),
      this.sseManager.getConnectionDetailsForUser(targetUserId),
    ]);

    const clientById = new Map(clients.map((client) => [String(client.clientId || ''), client]));
    const liveConnectionByClientId = new Map(
      liveConnections.map((connection) => [
        this.normalizeManagedConnectionClientId(connection.clientId, targetUserId),
        connection,
      ]),
    );
    const requestedClientIds = Array.from(
      new Set(
        (Array.isArray(input?.clientIds) ? input.clientIds : [])
          .map((clientId) => String(clientId || '').trim())
          .filter(Boolean),
      ),
    );

    const targetClientIds =
      requestedClientIds.length > 0
        ? requestedClientIds
        : liveConnections.map((connection) => String(connection.clientId || '').trim()).filter(Boolean);

    const deliveredClientIds: string[] = [];
    const skippedTargets: Array<{
      clientId: string;
      reason: 'offline' | 'unsupported' | 'unknown-client';
    }> = [];

    for (const clientId of targetClientIds) {
      const client = clientById.get(clientId);

      if (!client) {
        skippedTargets.push({clientId, reason: 'unknown-client'});
        continue;
      }

      if (!this.supportsRemoteCommands(client.appType || null)) {
        skippedTargets.push({clientId, reason: 'unsupported'});
        continue;
      }

      const liveConnection = liveConnectionByClientId.get(clientId);
      if (!liveConnection) {
        skippedTargets.push({clientId, reason: 'offline'});
        continue;
      }

      await this.sseManager.broadcastToClient(String(liveConnection.clientId || ''), 'remoteDebugToast', {
        encryptedPayload,
        sentAt: new Date().toISOString(),
      });
      deliveredClientIds.push(clientId);
    }

    return {
      targetUserId,
      deliveredClientIds,
      skippedTargets,
    };
  }

  async queueManagedRemoteAction(
    ctx: RequestContext,
    input: {
      userId?: string;
      clientId: string;
      kind: 'openUrl' | 'forceSyncSettings' | 'syncActivity' | 'getScreenshot';
      encryptedPayload: string;
    },
  ): Promise<{
    action: ManagedRemoteActionCommandView;
    deliveredClientIds: string[];
    skippedTargets: Array<{
      clientId: string;
      reason: 'offline' | 'unsupported' | 'unknown-client';
    }>;
  }> {
    const targetUserId = String(input?.userId || '').trim();
    if (!targetUserId) {
      throw new Error('Target user is required');
    }

    const encryptedPayload = String(input?.encryptedPayload || '').trim();
    if (!encryptedPayload) {
      throw new Error('Encrypted payload is required');
    }

    // No 'getScreenshot': a one-off screenshot ran with no notice to the child and reached the server
    // unencrypted. Live View is the one way to see a child's screen (founder, 2026-10-22, EUP-4).
    if (input?.kind !== 'openUrl' && input?.kind !== 'forceSyncSettings' && input?.kind !== 'syncActivity') {
      throw new Error('Unsupported remote action');
    }

    await this.verifyManagedRemoteActionAccess(ctx, targetUserId, {
      requireOpenUrl: input.kind === 'openUrl',
    });
    const {liveConnection, clientId} = await this.resolveLiveRemoteCapableClientOrThrow(targetUserId, input.clientId);

    const action = this.createRemoteActionView({
      actionId: 'rac_' + uuidv4(),
      targetUserId,
      requestedByUserId: ctx.currentUserId,
      clientId,
      kind: input.kind,
    });

    await this.saveRemoteActionStatus(action);

    await this.sseManager.broadcastToClient(String(liveConnection.clientId || ''), 'remoteActionExecute', {
      actionId: action.actionId,
      kind: action.kind,
      encryptedPayload,
      sentAt: action.createdAt,
    });

    return {
      action,
      deliveredClientIds: [clientId],
      skippedTargets: [],
    };
  }

  async getManagedRemoteActionStatus(
    ctx: RequestContext,
    input: {actionId: string},
  ): Promise<{action: ManagedRemoteActionCommandView | null}> {
    const actionId = String(input?.actionId || '').trim();
    if (!actionId) {
      throw new Error('Action is required');
    }

    const action = await this.getRemoteActionStatus(actionId);
    if (!action) {
      return {action: null};
    }

    if (ctx.currentUserId !== action.requestedByUserId) {
      await ctx.verifyAdminOverUser(action.targetUserId);
    }

    return {
      action,
    };
  }

  async ackManagedRemoteAction(
    ctx: RequestContext,
    input: {
      actionId: string;
      status: 'completed' | 'failed';
      errorMessage?: string;
      screenshotDataUrl?: string;
    },
  ): Promise<{action: ManagedRemoteActionCommandView}> {
    const currentUser = await ctx.getCurrentUser();
    if (!currentUser || currentUser.type === 'admin') {
      throw new Error('Remote action ack is only available for restricted users');
    }

    const actionId = String(input?.actionId || '').trim();
    if (!actionId) {
      throw new Error('Action is required');
    }
    if (input?.status !== 'completed' && input?.status !== 'failed') {
      throw new Error('Invalid remote action status');
    }

    const action = await this.getRemoteActionStatus(actionId);
    if (!action || action.targetUserId !== currentUser._id) {
      throw new Error('Remote action not found');
    }

    const requestClientId = sanitizeString(ctx.clientId);
    if (requestClientId && action.clientId !== requestClientId) {
      throw new Error('Client auth error');
    }

    const nowIso = new Date().toISOString();
    const updatedAction = this.createRemoteActionView({
      ...action,
      actionId: action.actionId,
      targetUserId: action.targetUserId,
      requestedByUserId: action.requestedByUserId,
      clientId: action.clientId,
      kind: action.kind,
      status: input.status,
      createdAt: action.createdAt,
      updatedAt: nowIso,
      completedAt: nowIso,
      errorMessage: input.status === 'failed' ? String(input?.errorMessage || 'Remote action failed') : null,
      // An installed app that still answers an old screenshot request sends an image; it is not kept (EUP-4).
      screenshotDataUrl: null,
    });

    await this.saveRemoteActionStatus(updatedAction);

    return {
      action: updatedAction,
    };
  }

  async listDeviceTokens(targetUserId: string) {
    const lst = await this.clientInfoRepo.listByUserId(targetUserId);
    const tokens = lst.map((v) => v.deviceToken).filter((v) => !!v);

    return [...new Set(tokens)];
  }

  async listDeviceTokensUsedSinceXDaysAgo(targetUserId: string, days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const lst = await this.clientInfoRepo.listByUserId(targetUserId);
    const tokens = lst
      .filter((v) => !!v?.deviceToken)
      .filter((v) => v.lastSeen > since)
      .map((v) => v.deviceToken);

    return [...new Set(tokens)];
  }

  /**
   * The tokens of this person's devices that show a notification, used within `days`: every token
   * but a Companion's. Kindredly Companion registers its own token on its own client row
   * (`cmp_<deviceId>`, DCP-7, IOSC-6) to take the silent "fetch your settings" push, and shows
   * nothing for a notification, so it is no way to reach anyone (HAT-1468).
   */
  async listNoticeDeviceTokensUsedSinceXDaysAgo(targetUserId: string, days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const lst = await this.clientInfoRepo.listByUserId(targetUserId);
    const tokens = lst
      .filter((v) => !!v?.deviceToken)
      .filter((v) => !String(v.clientId || '').startsWith('cmp_'))
      .filter((v) => v.lastSeen > since)
      .map((v) => v.deviceToken);

    return [...new Set(tokens)];
  }

  async listDeviceTokensForUsers(targetUserIds: string[]) {
    const lst = await this.clientInfoRepo.findWhereIn('userId', targetUserIds);
    const tokens = lst.map((v) => v.deviceToken).filter((v) => !!v);

    return [...new Set(tokens)];
  }

  async listDeviceTokensForUsersUsedSinceXDaysAgo(targetUserIds: string[], days: number) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const lst = await this.clientInfoRepo.findWhereIn('userId', targetUserIds);
    const tokens = lst
      .filter((v) => !!v?.deviceToken)
      .filter((v) => v.lastSeen > since)
      .map((v) => v.deviceToken);

    return [...new Set(tokens)];
  }
}

export default ClientInfoService;
