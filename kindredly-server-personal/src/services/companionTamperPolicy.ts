/**
 * Decides when a parent should be told that protection on a child's device (Kindredly Companion on
 * a phone or a computer) was tampered with.
 *
 * Pure and dependency-free on purpose, so every rule is unit-tested.
 *
 * Only what a running Companion reports alerts a guardian: a tamper event, protection turned off,
 * Screen Time access turned off, a streak of closes. A device that stops reporting is never flagged,
 * on any device (founder, 2026-12-03; computers since HAT-447): a phone switched off overnight, in a
 * tunnel or out of battery, or an iPhone iOS has not woken, looks identical to one Companion was
 * removed from, and alerting on silence taught parents to ignore the alerts that matter. Its device
 * card still says when it last reported. The main app's own report that Companion is gone
 * (`mainAppMissing`) is an event, and still alerts.
 */

import {
  isDesktopPlatform,
  isDevicePlatform,
  platformPrefixOf,
  toDeviceAppId,
} from 'tset-sharedlib/restrictions/deviceAppIds';
import {DEVICE_GUARD_QUIET_GAP_MS} from 'tset-sharedlib/types/device-guard.types';
import type {DeviceTamperKind} from 'tset-sharedlib/types/device-guard.types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/**
 * A device that reported within this long is current, and an incident still open for it is closed.
 * WorkManager periodic work routinely stretches from its 15-minute period to well over an hour under
 * Doze. Shared with the parent-facing device card, which says "not reporting" past it.
 */
export const GAP_OPEN_INCIDENT_MS = DEVICE_GUARD_QUIET_GAP_MS;
/**
 * A computer's Companion closed this many times within `QUIT_STREAK_WINDOW_MS` is someone trying to
 * stop it, and a guardian hears about it. Once is a crash, a dead display or a curious click: it
 * restarts itself in seconds, so it is recorded on the device card and nobody is told (HAT-447).
 */
export const QUIT_STREAK_COUNT = 3;
export const QUIT_STREAK_WINDOW_MS = HOUR;

export type TamperIncident = {
  /** When the device was last known healthy. */
  openedAt: number;
  /** `gap` only in a row saved while a device's silence still alerted (before 2026-12-03). */
  kind: 'gap' | 'event';
  lastEventKind?: DeviceTamperKind;
  lastNotifiedAt?: number;
  notifyCount: number;
  resolvedAt?: number;
  /**
   * The newest tamper event (`tamper.lastEventAt`) already reported to the parents. Carried into
   * every later incident, including a gap incident and a resolved one, because the device keeps
   * reporting that same event until a newer one replaces it.
   */
  reportedEventAt?: number;
  /**
   * When the Companion was closed (`companionQuit`) within the last `QUIT_STREAK_WINDOW_MS`, not yet
   * told to anyone. Cleared by the alert a streak sends. Carried into every later incident.
   */
  recentQuitAt?: number[];
};

export type DeviceSnapshot = {
  deviceId: string;
  /** The device's own name: a computer's host name. Phones report none. */
  deviceLabel?: string;
  /** From the status row. Absent means Android, as every Guard build before the field. */
  platform?: string;
  provisioned?: boolean;
  /** ref_state row updatedAt — when the device last checked in. */
  lastSeenAt: number | null;
  tamperLastEventAt?: number;
  tamperLastEventKind?: DeviceTamperKind;
};

export type TamperDecision =
  | {action: 'none'; incident?: TamperIncident}
  /** Save the incident and tell nobody: a single close of a computer's Companion (HAT-447). */
  | {action: 'record'; incident: TamperIncident}
  /** Save the incident and tell the guardians now. */
  | {action: 'notify'; incident: TamperIncident; reason: TamperReason}
  /** Save the incident as closed; nobody is told. */
  | {action: 'resolve'; incident: TamperIncident};

export type TamperReason = {kind: 'event'; eventKind: DeviceTamperKind} | {kind: 'quitStreak'; count: number};

/**
 * Kindredly's report, from the same device, that the Companion is gone (CHP-18): the device's own
 * `witnessByDevice` row. `at` is when it was first seen gone, the same for as long as it stays gone,
 * so the alert is sent once; `seenAt` the latest look.
 */
export type CompanionWitness = {companionInstalled?: boolean; at?: number; seenAt?: number};

/**
 * When the Companion on this device was first seen gone, or null (CHP-18), from the device's own row.
 * Android's older row named no device and is not read: a child's tablet that never had a Companion
 * wrote it, and the guardian was told the Companion was removed from the phone (CRF-5). Only while
 * the device has not checked in since: one still reporting has its Companion.
 */
export function witnessFor(snapshot: DeviceSnapshot, row: CompanionWitness | null): number | null {
  if (!row || row.companionInstalled !== false || typeof row.at !== 'number') return null;
  const seenAt = typeof row.seenAt === 'number' ? row.seenAt : row.at;
  if (snapshot.lastSeenAt != null && snapshot.lastSeenAt >= seenAt) return null;
  return row.at;
}

/**
 * Decide what to do about one device on one tick.
 *
 * @param now caller-supplied so this is deterministic under test.
 */
export function evaluateDevice(snapshot: DeviceSnapshot, incident: TamperIncident | null, now: number): TamperDecision {
  // Never alert about a device that was never linked — an abandoned half-setup
  // is not a tamper, and nagging about it trains parents to dismiss us.
  if (snapshot.provisioned !== true) return {action: 'none', incident: incident ?? undefined};

  const open = incident && !incident.resolvedAt ? incident : null;
  const recentQuitAt = incident?.recentQuitAt ?? [];

  // An explicit tamper event: the device was still alive when it reported, so this is
  // unambiguous and worth an immediate push.
  if (isNewEvent(snapshot, incident)) {
    const at = snapshot.tamperLastEventAt!;
    const kind = snapshot.tamperLastEventKind;
    const event = {openedAt: at, kind: 'event' as const, lastEventKind: kind, reportedEventAt: at};
    const notified = {lastNotifiedAt: now, notifyCount: (open?.notifyCount ?? 0) + 1};
    // Closed, and back by itself. Only a streak of them is a sign someone is trying (HAT-447).
    if (kind === 'companionQuit') {
      const streak = [...recentQuitAt.filter((quitAt) => quitAt > at - QUIT_STREAK_WINDOW_MS && quitAt < at), at];
      if (streak.length < QUIT_STREAK_COUNT) {
        return {action: 'record', incident: {...event, notifyCount: open?.notifyCount ?? 0, recentQuitAt: streak}};
      }
      // The alert spends the streak: the next one takes three more.
      return {
        action: 'notify',
        incident: {...event, ...notified},
        reason: {kind: 'quitStreak', count: streak.length},
      };
    }
    return {
      action: 'notify',
      incident: {...event, ...notified, ...(recentQuitAt.length ? {recentQuitAt} : {})},
      reason: {kind: 'event', eventKind: kind ?? 'adminDisabled'},
    };
  }

  const gap = snapshot.lastSeenAt == null ? null : now - snapshot.lastSeenAt;

  // Checked in recently: close an incident still open. Nobody is told, ever. An event alert's device
  // never stopped reporting, and "reporting again" after silence answers an alert that no longer
  // exists (founder, 2026-12-03).
  if (open && gap != null && gap < GAP_OPEN_INCIDENT_MS) {
    return {action: 'resolve', incident: {...open, resolvedAt: now}};
  }

  // A device that has not reported for a night, or a month, is never flagged: it is off far more
  // often than tampered with, and its card says when it last reported (HAT-447, founder 2026-12-03).
  return {action: 'none', incident: incident ?? undefined};
}

/**
 * The newest tamper event this device's parents were already told about. Rows written before
 * `reportedEventAt` existed fall back to an event incident's `openedAt`, which is that event.
 */
function reportedEventAt(incident: TamperIncident | null): number | undefined {
  if (!incident) return undefined;
  return incident.reportedEventAt ?? (incident.kind === 'event' ? incident.openedAt : undefined);
}

function isNewEvent(snapshot: DeviceSnapshot, incident: TamperIncident | null): boolean {
  const at = snapshot.tamperLastEventAt;
  if (!at) return false;
  // Only fire on an event we haven't already reported: compare against what was
  // reported, not against wall-clock recency, so a replayed heartbeat carrying the
  // same timestamp can't re-alert.
  //
  // Compared against the incident whether or not it is still open. A device keeps sending its
  // last event in every heartbeat, indefinitely. Comparing only against an OPEN incident re-sent
  // the alert after every close: a September 5 "Usage access was turned off" reached a guardian
  // again on September 13, with usage access on (OnePlus 6T, DCP device run).
  const reported = reportedEventAt(incident);
  if (reported === undefined) return true;
  // A Companion that never came back can't be removed again: the same removal, seen later (CRF-4).
  if (
    snapshot.tamperLastEventKind === 'companionRemoved' &&
    incident?.lastEventKind === 'companionRemoved' &&
    (snapshot.lastSeenAt == null || snapshot.lastSeenAt <= reported)
  )
    return false;
  return at > reported;
}

/** The kind of device, for copy sent about one (DCP-17). */
function deviceKind(platform: string | undefined): 'computer' | 'phone' {
  return isDesktopPlatform(platform) ? 'computer' : 'phone';
}

/**
 * Whose device an alert is about, as a guardian says it: "Emma's computer (sunic)", "Emma's phone".
 * The device's own name follows when it has one — a computer reports its host name, a phone none —
 * so two of Emma's computers can be told apart. Never the device id: "Device lnx-dbf4" is what every
 * alert said, because this read a field no device sends (HAT-195).
 */
export function whoseDevice(input: {
  childName?: string | null;
  deviceLabel?: string | null;
  platform?: string;
}): string {
  const kind = deviceKind(input.platform);
  const name = String(input.childName || '').trim();
  const label = String(input.deviceLabel || '').trim();
  const owner = name ? `${name}'s ${kind}` : `a ${kind}`;
  return label && label.toLowerCase() !== kind ? `${owner} (${label})` : owner;
}

/**
 * Parent-facing copy. Kept here so the wording is unit-testable alongside the thresholds.
 * `device` is `whoseDevice`'s answer.
 *
 * Every body names the device as well as the title. The push shows the body under a fixed
 * "Device Protection Alert" title, so a body that said "this computer" told a guardian with two
 * children nothing about whose it was (HAT-447).
 */
export function describeReason(reason: TamperReason, device: string): {title: string; body: string} {
  if (reason.kind === 'quitStreak') {
    return {
      title: `Kindredly keeps being closed on ${device}`,
      body: `Kindredly was closed ${reason.count} times within an hour on ${device}. It restarted itself each time and is protecting again.`,
    };
  }
  const copy = EVENT_COPY[reason.eventKind];
  const body = copy ? copy(device) : `Something changed in the protection settings on ${device}.`;
  return {title: `Protection changed on ${device}`, body};
}

/**
 * The new-app notice, saying phone or computer from the device whose app list it came from. `listed`
 * is the names already joined and capped by the caller.
 */
/**
 * The "New app" notice. `device` is `whoseDevice`'s answer ("Emma's computer (orbit)"); without it,
 * the child's name and the kind of device.
 *
 * The push shows `title` over `shortMessage`, so the push names the apps (HAT-1016): it used to say
 * "1 new app on Emma's computer." under "New Notification", and a guardian had to open Kindredly to
 * learn which app it was. `steamGame` says the one app is a Steam game, which is the "what is it" a
 * name like "Among Us" does not answer.
 */
export function describeNewApps(input: {
  total: number;
  listed: string;
  childName: string;
  platform?: unknown;
  device?: string;
  steamGame?: boolean;
}): {
  title: string;
  message: string;
  shortMessage: string;
} {
  const kind = deviceKind(typeof input.platform === 'string' ? input.platform : undefined);
  const {total, childName} = input;
  const device = String(input.device || '').trim() || `${childName}'s ${kind}`;
  const steam = total === 1 && input.steamGame;
  return {
    title: total === 1 ? `New app on ${device}` : `${total} new apps on ${device}`,
    message: steam
      ? `${input.listed}, a game from Steam, appeared on ${device}.`
      : `${input.listed} appeared on ${device}.`,
    shortMessage: steam ? `${input.listed}, a game from Steam` : input.listed,
  };
}

/** A long app name cut at a word, for a button: "Fortnite Installer for Heroic…". */
function shortName(label: string, max = 32): string {
  if (label.length <= max) return label;
  const cut = label.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,:;(–-]+$/, '')}…`;
}

/**
 * Everything the "New app" notice holds, from what the device reported (HAT-1016).
 *
 * `pkgs` are the ids the device lists its apps by, a Steam game as `steam:<appid>`; `labels` their
 * names, in the same order. The notice carries where it leads: one app opens its own screen on All
 * apps and has Block on the notice; several open All apps, where the new ones come first.
 */
/**
 * Whether the device holds every app it reported for a guardian (New apps start blocked, NAP-6, NAP-8),
 * from the `waiting` list it sent. A device that sends none, an older build, holds none.
 */
export function deviceHoldsAll(pkgs: string[], waiting: unknown): boolean {
  const holding = new Set(Array.isArray(waiting) ? waiting.filter((p): p is string => typeof p === 'string') : []);
  return pkgs.length > 0 && pkgs.every((p) => holding.has(p));
}

export function newAppsNotice(input: {
  childUserId: string;
  childName: string;
  platform?: string;
  device: string;
  pkgs: string[];
  labels: string[];
  maxNamed: number;
  /**
   * New apps start blocked is on and this device blocks them (NAP-6): the notice says the app waits
   * for the guardian, and its button is Allow.
   */
  waiting?: boolean;
}): {
  copy: {title: string; message: string; shortMessage: string};
  path: string;
  appIds: string[];
  actions: Array<{name: string; label: string; data: Record<string, string>}>;
} {
  const total = input.pkgs.length || input.labels.length;
  const shown = (input.labels.length ? input.labels : input.pkgs).slice(0, input.maxNamed);
  const extra = total > shown.length ? ` and ${total - shown.length} more` : '';
  // The id App controls names each app by: a Steam game carries its own prefix.
  const devicePlatform = isDevicePlatform(input.platform) ? input.platform : 'android';
  const appIds = input.pkgs.map((pkg) => (platformPrefixOf(pkg) ? pkg : toDeviceAppId(devicePlatform, pkg)));
  const allApps = `/manage/user/${input.childUserId}/blocked/apps`;
  const copy = describeNewApps({
    total,
    listed: `${shown.join(', ')}${extra}`,
    childName: input.childName,
    platform: input.platform,
    device: input.device,
    steamGame: total === 1 && Boolean(appIds[0]?.startsWith('steam:')),
  });
  if (input.waiting) {
    copy.title = total === 1 ? `New app waiting on ${input.device}` : `${total} new apps waiting on ${input.device}`;
    copy.message = `${copy.message} ${total === 1 ? 'It is blocked until you allow it.' : 'They are blocked until you allow them.'}`;
    copy.shortMessage = `${copy.shortMessage}, blocked until you allow ${total === 1 ? 'it' : 'them'}`;
  }
  if (total !== 1 || !appIds[0]) {
    return {
      copy,
      path: allApps,
      appIds,
      actions: [{name: 'openPath', label: 'See the new apps', data: {path: allApps}}],
    };
  }
  const label = String(input.labels[0] || input.pkgs[0]);
  // The name too: the app may not be in the child's stored list yet, which is where it would come from.
  const path = `${allApps}?app=${encodeURIComponent(appIds[0])}&name=${encodeURIComponent(label)}`;
  return {
    copy,
    path,
    appIds,
    actions: [
      // The name comes from the child's device; the button renders it as text.
      input.waiting
        ? {
            name: 'allowDeviceApp',
            label: `Allow ${shortName(label)}`,
            data: {childUserId: input.childUserId, appId: appIds[0], label},
          }
        : {
            name: 'blockDeviceApp',
            label: `Block ${shortName(label)}`,
            data: {childUserId: input.childUserId, appId: appIds[0], label},
          },
      {name: 'openPath', label: 'Open', data: {path}},
    ],
  };
}

const EVENT_COPY: Record<DeviceTamperKind, (device: string) => string> = {
  adminDisableRequested: (device) => `Someone started turning off uninstall protection on ${device}.`,
  adminDisabled: (device) =>
    `Uninstall protection was turned off on ${device}. Kindredly Companion can now be removed.`,
  screenGuardDisabled: (device) => `Kindredly Companion's accessibility switch was turned off on ${device}.`,
  uninstallScreen: (device) => `Someone opened the screen used to remove apps on ${device}.`,
  // Android's setting name alone told a guardian nothing (founder, 2026-09-14): the effect, then where to fix it.
  usageAccessRevoked: (device) =>
    `Kindredly Companion was turned off in Usage access settings on ${device}, so app time isn't being recorded.`,
  mainAppMissing: (device) => `The Kindredly app was removed from ${device}.`,
  // Desktop. Says what happened AND that it is already fixed, because the alert would otherwise
  // read as "your child's computer is unprotected right now", which it is not.
  companionQuit: (device) => `Kindredly was closed on ${device}. It restarted itself and is protecting again.`,
  // Desktop. Not phrased as an alarm: the overwhelmingly likely reader is the parent who did it,
  // standing at the computer, fixing a rule that was wrong. It still has to be SENT, because from
  // this side a paused Companion and a tampered-with one are indistinguishable — and a parent who
  // did not do this has just learned their PIN is out.
  escapeHatch: (device) => `The admin code paused limits on ${device} for 15 minutes. They come back on their own.`,
  // Linux, and the start-up removed on a Mac or Windows (CHP-18). Someone tried to stop Kindredly
  // coming back; it still does, and that is said too (CMP-48).
  companionTampered: (device) => `Someone tried to stop Kindredly from restarting on ${device}. It's still running.`,
  // Linux. What was done, and that it is undone (CMP-69).
  linkRemoved: (device) =>
    `Kindredly's link to your family was deleted on ${device}. It put the link back and is protecting again.`,
  stayDownForged: (device) =>
    `Kindredly was kept closed on ${device} for up to 30 minutes without the admin code. It's running again.`,
  // Kindredly on the same device saw the Companion gone (CHP-18). "Removed" is true whether it was
  // deleted, uninstalled or offloaded.
  companionRemoved: (device) =>
    `Kindredly Companion was removed from ${device}, so your limits don't apply there until it's installed again.`,
  // Linux (CHP-18): what was done, what it let the child do, and that it is undone.
  browserRulesRemoved: (device) =>
    `Browser lockdown was removed on ${device}, so private windows could be opened there. Kindredly turned it back on.`,
  // Linux (CHP-8): what was done, and that it changed nothing.
  usageRemoved: (device) =>
    `Today's app time was deleted on ${device}. Kindredly kept its own count, so your limits still apply.`,
  // Linux (CHP-13): what was done, and that it is undone.
  companionCodeAdded: (device) =>
    `Someone ran Kindredly with their own code added on ${device}. Kindredly restarted without it and is protecting again.`,
  // iPhone (IOSC-13): the effect, as for Android's usage access.
  screenTimeAccessRevoked: (device) =>
    `Screen Time access for Kindredly Companion was turned off on ${device}, so your limits don't apply there.`,
};
