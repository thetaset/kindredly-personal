import {RefStateRepo} from '@/db/ref_state.repo';
import {UserRepo} from '@/db/user.repo';
import NotificationService from '@/services/notification.service';
import {container} from '@/inversify.config';
import {RequestContext} from '@/base/request_context';
import {NotificationType, RequestTypes} from '@/typing/enum_strings';
import {escapeHtml} from '@/utils/text_utils';
import {
  describeReason,
  whoseDevice,
  evaluateDevice,
  witnessFor,
  type CompanionWitness,
  type DeviceSnapshot,
  type TamperIncident,
} from './companionTamperPolicy';

const REF_TYPE = 'device-guard';
const REF_ID = 'companion';
const STATE_STATUS = 'status';
const STATE_INCIDENT = 'tamperIncident';
/** One row per device, by device id, written by Kindredly on that device (CHP-18). */
const STATE_WITNESS_BY_DEVICE = 'witnessByDevice';

/** Keyset page size for the cross-owner sweep. */
const PAGE_SIZE = 500;

/**
 * Tells a child's guardians when protection on one of the child's devices was tampered with, from
 * what the device reported and from the main Kindredly app's own report that Companion is gone.
 *
 * A device that stops reporting is never flagged, on any device (founder, 2026-12-03): a phone that
 * is off looks identical to one Companion was removed from. Its device card says when it last
 * reported.
 *
 * It costs the child's phone **zero** battery: it reads only what the device already reports for
 * the parent dashboard. Nothing new is polled or transmitted.
 *
 * Decisions live in the pure `companionTamperPolicy` module so the rules are unit-tested; this class
 * is only I/O and delivery.
 */
export class CompanionTamperWatchService {
  private static _staticInstance: CompanionTamperWatchService | null = null;

  static get instance(): CompanionTamperWatchService {
    if (!this._staticInstance) this._staticInstance = new CompanionTamperWatchService();
    return this._staticInstance;
  }

  private readonly refStateRepo = new RefStateRepo();
  private readonly userRepo = new UserRepo();
  // NotificationService takes an injected SetupService, so it must come from the container.
  private readonly notificationService = container.resolve(NotificationService);

  /**
   * Per-device serialization for the load → evaluate → save cycle.
   *
   * Every step of that cycle is idempotent on its own, but interleaved it is not:
   * two heartbeats arriving together (the expedited tamper upload and the next
   * periodic one both carry the same `tamper.lastEventAt`) each load the incident
   * before either saves, so `isNewEvent` sees no record of the event and both
   * notify. Observed on a real device: two identical alerts 57 ms apart.
   *
   * A promise chain per device is enough because the writer is this process. A
   * multi-instance deployment could still interleave across instances; the saved
   * `reportedEventAt` bounds that to at most one extra alert rather than a loop, and
   * the fix there would be a conditional update, not a bigger lock.
   */
  private readonly deviceLocks = new Map<string, Promise<unknown>>();

  private withDeviceLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const prior = this.deviceLocks.get(key) ?? Promise.resolve();
    const next = prior.then(fn, fn);
    // Only clear if we are still the tail, or a later waiter would lose its predecessor.
    const settled = next
      .catch(() => undefined)
      .then(() => {
        if (this.deviceLocks.get(key) === settled) this.deviceLocks.delete(key);
      });
    this.deviceLocks.set(key, settled);
    return next;
  }

  async run(now = Date.now()): Promise<{scanned: number; notified: number; resolved: number}> {
    const startedAt = Date.now();
    let scanned = 0;
    let notified = 0;
    let resolved = 0;

    let cursorUpdatedAt: Date | undefined;
    let cursorId: string | undefined;

    for (;;) {
      const rows = await this.refStateRepo.listAllByStateKey({
        refType: REF_TYPE,
        refId: REF_ID,
        stateKey: STATE_STATUS,
        limit: PAGE_SIZE,
        cursorUpdatedAt,
        cursorId,
      });
      if (rows.length === 0) break;

      // Group by owner: the main app's report is read once per child.
      const byOwner = new Map<string, typeof rows>();
      for (const row of rows) {
        const list = byOwner.get(row.ownerId) ?? [];
        list.push(row);
        byOwner.set(row.ownerId, list);
      }

      for (const [ownerId, ownerRows] of byOwner) {
        const snapshots = ownerRows.map((r) => toSnapshot(r));
        // Kindredly's own report from the same device that the Companion is gone, folded in as a
        // tamper event. Only meaningful because we are already looking at a provisioned status row:
        // an install that never had one says nothing here. Each row reaches its own device only (CHP-18).
        const witnesses = await this.companionWitnesses(ownerId);
        for (const s of snapshots) {
          const witnessAt = witnessFor(s, witnesses.get(s.deviceId) ?? null);
          if (witnessAt && s.provisioned && !(s.tamperLastEventAt && s.tamperLastEventAt >= witnessAt)) {
            s.tamperLastEventAt = witnessAt;
            s.tamperLastEventKind = 'companionRemoved';
          }
        }
        for (let i = 0; i < ownerRows.length; i++) {
          scanned++;
          try {
            const outcome = await this.evaluateOne(ownerId, snapshots[i], now);
            if (outcome === 'notified') notified++;
            else if (outcome === 'resolved') resolved++;
          } catch (e) {
            // One bad row must never stop the sweep — the whole point is coverage.
            console.error('[CompanionTamperWatch] device failed', ownerRows[i].stateSubKey, e);
          }
        }
      }

      const last = rows[rows.length - 1];
      cursorUpdatedAt = last.updatedAt;
      cursorId = last._id;
      if (rows.length < PAGE_SIZE) break;
    }

    console.log(
      '[CompanionTamperWatch] complete scanned=',
      scanned,
      'notified=',
      notified,
      'resolved=',
      resolved,
      'durationMs=',
      Date.now() - startedAt,
    );
    return {scanned, notified, resolved};
  }

  private async evaluateOne(
    ownerId: string,
    snapshot: DeviceSnapshot,
    now: number,
  ): Promise<'none' | 'notified' | 'resolved'> {
    return this.withDeviceLock(`${ownerId}:${snapshot.deviceId}`, () => this.evaluateOneLocked(ownerId, snapshot, now));
  }

  private async evaluateOneLocked(
    ownerId: string,
    snapshot: DeviceSnapshot,
    now: number,
  ): Promise<'none' | 'notified' | 'resolved'> {
    const incident = await this.loadIncident(ownerId, snapshot.deviceId);
    const decision = evaluateDevice(snapshot, incident, now);

    switch (decision.action) {
      case 'none':
        return 'none';

      case 'record':
        await this.saveIncident(ownerId, snapshot.deviceId, decision.incident);
        return 'none';

      case 'resolve':
        await this.saveIncident(ownerId, snapshot.deviceId, decision.incident);
        return 'resolved';

      case 'notify':
        await this.saveIncident(ownerId, snapshot.deviceId, decision.incident);
        await this.notifyParents(ownerId, snapshot, (device) => describeReason(decision.reason, device));
        return 'notified';
    }
  }

  /**
   * Called from the heartbeat route right after a device checks in.
   *
   * The 30-minute sweep catches the main app's report and an event this path missed;
   * this is the fast path for a device telling us something happened — a child on the
   * device-admin deactivation screen. Waiting up to half an hour for that would
   * often mean telling the parent after protection is already gone.
   *
   * Deliberately does nothing unless the report contains a tamper event, and
   * shares `evaluateDevice` with the sweep so the dedupe rules can't drift apart.
   */
  async noteHeartbeat(ownerId: string, status: any, now = Date.now()): Promise<boolean> {
    const eventAt = status?.tamper?.lastEventAt;
    if (!eventAt) return false;
    const snapshot: DeviceSnapshot = {
      deviceId: status.deviceId ?? '',
      // `deviceLabel` is what the Companion sends; this read `deviceName`, which nothing sends.
      deviceLabel: status.deviceLabel || status.deviceName || undefined,
      platform: status.platform,
      provisioned: status.provisioned === true,
      lastSeenAt: now,
      tamperLastEventAt: eventAt,
      tamperLastEventKind: status.tamper?.lastEventKind,
    };
    if (!snapshot.deviceId) return false;

    // Locked for the same reason as the sweep, and this is where it actually bites:
    // a tamper triggers an expedited upload, and the periodic upload lands moments
    // later carrying the identical `lastEventAt`.
    return this.withDeviceLock(`${ownerId}:${snapshot.deviceId}`, async () => {
      const incident = await this.loadIncident(ownerId, snapshot.deviceId);
      const decision = evaluateDevice(snapshot, incident, now);
      // A single close is counted toward a streak, and nobody is told (HAT-447).
      if (decision.action === 'record') {
        await this.saveIncident(ownerId, snapshot.deviceId, decision.incident);
        return false;
      }
      if (decision.action !== 'notify') return false;

      // Saved BEFORE notifying: if delivery throws, the event stays recorded and the
      // next heartbeat won't re-alert. Losing one alert to a transient push failure is
      // better than re-alerting on every check-in for the rest of the day.
      await this.saveIncident(ownerId, snapshot.deviceId, decision.incident);
      await this.notifyParents(ownerId, snapshot, (device) => describeReason(decision.reason, device));
      return true;
    });
  }

  /** Kindredly's reports of a Companion gone, by the device each is about. */
  private async companionWitnesses(ownerId: string): Promise<Map<string, CompanionWitness>> {
    const rows = await this.refStateRepo.listByRef({
      refType: REF_TYPE,
      refId: REF_ID,
      ownerType: 'user',
      ownerId,
      stateKey: STATE_WITNESS_BY_DEVICE,
      // One per device the child has: far fewer than this.
      limit: 200,
    });
    const byDevice = new Map<string, CompanionWitness>();
    for (const row of rows) {
      if (row.stateSubKey && row.data && typeof row.data === 'object') byDevice.set(row.stateSubKey, row.data);
    }
    return byDevice;
  }

  private async loadIncident(ownerId: string, deviceId: string): Promise<TamperIncident | null> {
    const rows = await this.refStateRepo.listByRef({
      refType: REF_TYPE,
      refId: REF_ID,
      ownerType: 'user',
      ownerId,
      stateKey: STATE_INCIDENT,
      stateSubKey: deviceId,
      limit: 1,
    });
    return (rows[0]?.data as TamperIncident) ?? null;
  }

  /**
   * Incident state must live in the database, not the queue: `scheduleRecurringJobs`
   * drains and re-registers every job scheduler on each boot, so anything held in
   * BullMQ would be lost on deploy and every open incident would re-alert.
   */
  private async saveIncident(ownerId: string, deviceId: string, incident: TamperIncident): Promise<void> {
    await this.refStateRepo.upsert({
      _id: `${ownerId}:${REF_ID}:${STATE_INCIDENT}:${deviceId}`,
      refType: REF_TYPE,
      refId: REF_ID,
      ownerType: 'user',
      ownerId,
      stateKey: STATE_INCIDENT,
      stateSubKey: deviceId,
      data: incident,
      encrypted: false,
      encInfo: null,
    } as any);
  }

  private async notifyParents(
    childUserId: string,
    snapshot: DeviceSnapshot,
    describe: (device: string) => {title: string; body: string},
  ): Promise<void> {
    const child = await this.userRepo.findById(childUserId);
    if (!child?.accountId) return;
    // Whose device it is, by the child's name: the device is linked to them (HAT-195).
    const copy = describe(
      whoseDevice({
        childName: child.displayedName || child.username,
        deviceLabel: snapshot.deviceLabel,
        platform: snapshot.platform,
      }),
    );
    const ctx = new RequestContext({
      currentUserId: childUserId,
      accountId: child.accountId,
      request: {type: RequestTypes.taskRunner},
    });
    // addAccountNotification already targets the account's admins and honours each
    // one's notification preferences, so parents keep control of the channel.
    await this.notificationService.addAccountNotification(
      ctx,
      NotificationType.DEVICE_PROTECTION_ALERT,
      childUserId,
      child.accountId,
      {
        title: copy.title,
        // HTML in the notice and the email; it names the child and the device, which they can set.
        message: escapeHtml(copy.body),
        shortMessage: copy.body,
        refInfo: {resourceType: 'companionDevice', resourceId: snapshot.deviceId, requestType: 'tamper'},
      },
      true,
    );
  }
}

function toSnapshot(row: {stateSubKey: string; data: any; updatedAt: Date}): DeviceSnapshot {
  const status = row.data ?? {};
  return {
    deviceId: row.stateSubKey || status.deviceId || '',
    deviceLabel: status.deviceLabel || status.deviceName || undefined,
    platform: status.platform || undefined,
    provisioned: status.provisioned === true,
    lastSeenAt: row.updatedAt ? new Date(row.updatedAt).getTime() : null,
    tamperLastEventAt: status.tamper?.lastEventAt,
    tamperLastEventKind: status.tamper?.lastEventKind,
  };
}
