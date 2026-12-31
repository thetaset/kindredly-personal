/**
 * What a child is told without anything being blocked (HAT-737, ENG-1b; decision 3): each notice only
 * while it is true, in the one order, nothing after a step that covers everything, and the moment the
 * list could next change.
 */
import { compileDeviceSettings, dateKeyInTimeZone } from '../src/deviceguard/compileDeviceSettings';
import { parseRuleSet } from '../src/deviceguard/deviceRuleModel';
import { FAMILY_DOWNTIME_SOON_MS, childStatus, type ChildQuestion } from '../src/engine/notices';
import { settingsForPlatform } from './decisionFixtureSources';

const NOW = 1789491600000; // Tuesday 15 September 2026, 10:00 in Los Angeles
const ZONE = 'America/Los_Angeles';
const PKG = 'com.roblox.client';
const MIN = 60_000;
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const GAMES = { id: 'simple-custom-games', name: 'Games', type: 'advanced', conditions: [{ type: 'attribute', values: ['game'] }], timeLimits: [{ hours: 1, daysOfWeek: EVERY_DAY }] };

function ask(parts: { settings?: any; access?: any; limits?: any[]; usedMin?: number; atMs?: number }): ChildQuestion {
  const settings = settingsForPlatform(
    {
      usageLimitsData: { contentUsageLimits: parts.limits ?? [], temporaryRules: [] },
      ruleOverrideSettings: { ruleOverrides: [] },
      accessControlSettings: parts.access ?? {},
      appPolicy: null,
      appPolicyStatus: 'absent',
      ...parts.settings,
    },
    'android',
  );
  const ruleSet = parseRuleSet(
    compileDeviceSettings({ settings, nowMs: NOW, familyTimeZone: ZONE, installedApps: [{ pkg: PKG, label: 'Roblox', platform: 'android' }] as any, usageSeed: { perRuleUsedMs: {} } }),
    'android',
  );
  const nowMs = parts.atMs ?? NOW;
  return { nowMs, dateKey: dateKeyInTimeZone(nowMs, ZONE), ruleSet, usageByPkgMs: new Map([[PKG, (parts.usedMin ?? 0) * MIN]]) };
}

const kinds = (q: ChildQuestion) => childStatus(q).notices.map((n) => n.kind);
const downtime = (startMs: number, endMs: number) => ({ familyDowntime: { intervals: [{ startMs, endMs }], horizonEndMs: NOW + 30 * 24 * 60 * MIN, allowAppIds: [], note: 'Screens are resting.' } });

describe('what a child is told (notices)', () => {
  it('nothing on an ordinary morning', () => {
    expect(childStatus(ask({ limits: [GAMES], usedMin: 10 })).notices).toEqual([]);
  });

  it('Family Downtime from 30 minutes before it starts, then while it is on', () => {
    const start = NOW + 20 * MIN;
    expect(childStatus(ask({ settings: downtime(start, start + 60 * MIN) })).notices).toEqual([{ kind: 'family-downtime-soon', startsAtMs: start, endsAtMs: start + 60 * MIN }]);
    const later = NOW + 40 * MIN;
    const early = ask({ settings: downtime(later, later + 60 * MIN) });
    expect(childStatus(early).notices).toEqual([]);
    expect(childStatus(early).nextChangeAtMs).toBe(later - FAMILY_DOWNTIME_SOON_MS);
    expect(childStatus(ask({ settings: downtime(NOW - MIN, NOW + 60 * MIN) })).notices).toEqual([{ kind: 'family-downtime', endsAtMs: NOW + 60 * MIN, note: 'Screens are resting.' }]);
  });

  it('time nearly out at the parent’s reminder: 10 minutes unless changed, and not once it is used up', () => {
    expect(childStatus(ask({ limits: [GAMES], usedMin: 52 })).notices).toEqual([
      { kind: 'time-nearly-out', ruleId: 'simple-custom-games', label: 'Games', coversEverything: false, leftMs: 8 * MIN, weekly: false },
    ]);
    expect(kinds(ask({ limits: [GAMES], usedMin: 45 }))).toEqual([]);
    expect(kinds(ask({ limits: [GAMES], usedMin: 60 }))).toEqual([]);
    expect(kinds(ask({ limits: [GAMES], usedMin: 52, access: { usageStatusIndicatorThresholdMin: 5 } }))).toEqual([]);
    expect(kinds(ask({ limits: [GAMES], usedMin: 56, access: { usageStatusIndicatorThresholdMin: 5 } }))).toEqual(['time-nearly-out']);
  });

  it('Earn access and a check-in waiting, in the order of the steps; Games held by Earn access is not time nearly out', () => {
    const earn = { earnAccessSettings: { version: 1, rules: [{ id: 'chores-first', name: 'Chores before games', enabled: true, holds: ['games'], steps: [{ id: 's1', type: 'task', taskId: 'task-dishes' }], approval: false, reset: 'day' }] } };
    const checkin = { checkpointSettings: { version: 1, enabled: true, mode: 'guardian' } };
    expect(childStatus(ask({ limits: [GAMES], usedMin: 52, access: { ...earn, ...checkin } })).notices).toEqual([
      { kind: 'earn-access-waiting', ruleId: 'chores-first', name: 'Chores before games' },
      { kind: 'checkin-waiting', mode: 'guardian' },
    ]);
    // Its time cannot be spent while the rule holds, so 8 minutes left would be a promise the block breaks (CMP-129).
    expect(kinds(ask({ limits: [GAMES], usedMin: 52, access: checkin }))).toEqual(['checkin-waiting', 'time-nearly-out']);
  });

  it('Block all, Family Downtime and the pause each say everything: nothing after them', () => {
    const checkin = { checkpointSettings: { version: 1, enabled: true, mode: 'guardian' } };
    expect(kinds(ask({ limits: [GAMES], usedMin: 52, access: { restrictAll: true, restrictAllExpires: 0, ...checkin } }))).toEqual(['block-all']);
    expect(kinds(ask({ limits: [GAMES], usedMin: 52, access: checkin, settings: downtime(NOW - MIN, NOW + 60 * MIN) }))).toEqual(['family-downtime']);
    const paused = ask({ limits: [GAMES], usedMin: 52, access: { disableRestrictions: true, disableRestrictionsTimeStamp: NOW - 5 * MIN, disableRestrictionsExpires: NOW + 15 * MIN, ...checkin } });
    expect(childStatus(paused)).toEqual({ notices: [{ kind: 'paused', untilMs: NOW + 15 * MIN }], nextChangeAtMs: NOW + 15 * MIN });
  });

  // Family Downtime comes before Block all in the one order (decision 9), so its heads-up is said first.
  it('Block all on with Family Downtime coming says both, Family Downtime first, and Family Downtime alone once Block all ends', () => {
    const start = NOW + 20 * MIN;
    const q = ask({ access: { restrictAll: true, restrictAllExpires: NOW + 10 * MIN }, settings: downtime(start, start + 60 * MIN) });
    expect(childStatus(q)).toEqual({
      notices: [
        { kind: 'family-downtime-soon', startsAtMs: start, endsAtMs: start + 60 * MIN },
        { kind: 'block-all', untilMs: NOW + 10 * MIN },
      ],
      nextChangeAtMs: NOW + 10 * MIN,
    });
    expect(kinds({ ...q, nowMs: NOW + 10 * MIN })).toEqual(['family-downtime-soon']);
  });
});
