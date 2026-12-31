/**
 * The iPhone Companion's plan (IOSC-3): the shared decision fixtures (DCP-6) through `planForIphone`,
 * and the plan's own moments and limits.
 *
 * Each source case is compiled for an iPhone (`ios:` ids), and the decision in force at the case's
 * moment must be the one every other device gives. The same inputs and answers are written to
 * `src/deviceguard/fixtures/ios-plan-fixtures.json`, which the iPhone's XCTest runs through the
 * bundled engine in JavaScriptCore (`EngineTests.swift`). Regenerate, never edit by hand:
 *   cd tset-sharedlib && UPDATE_DECISION_FIXTURES=1 npx jest tests/iosPlan.test.ts
 */
import * as fs from 'fs';
import * as path from 'path';
import { planForIphone, type IosPlan, type IosPlanInput } from '../src/deviceguard/iosPlan';
import { companionPlan } from '../src/deviceguard/iosEngine';
import { IOS_SHIELD_APP_NAME } from '../src/deviceguard/iosShieldWords';
import { FIXTURE_DIR, decideAtMs, loadSources, settingsForPlatform } from './decisionFixtureSources';

const IOS_FIXTURES_PATH = path.join(FIXTURE_DIR, 'ios-plan-fixtures.json');

type Expectation = { pkg: string; action: string; reason: string | null; ruleId: string | null };

/** The steps in force at `atMs`: the last one that began by then. */
function stepAt(plan: IosPlan, atMs: number) {
  return [plan.now, ...plan.changes].filter((step) => step.atMs <= atMs).pop()!;
}

function inputFor(c: any): IosPlanInput {
  const expectations = iphoneExpectations(c);
  return {
    settings: settingsForPlatform(c.settings, 'ios'),
    familyTimeZone: c.clock.familyTimeZone ?? null,
    deviceTimeZone: c.clock.deviceTimeZone,
    nowMs: c.clock.nowMs,
    installedApps: c.installedApps.map((app: any) => ({ ...app, platform: 'ios' })),
    targets: [...new Set(expectations.map((e) => e.pkg))],
    floor: c.floor,
    usageByTargetMs: c.usage.appMsByPkg,
    ...(c.usage.weekAppMsByPkg ? { weekUsageByTargetMs: c.usage.weekAppMsByPkg } : {}),
    ...(c.usageSeed ? { usageSeed: c.usageSeed } : {}),
    ...(c.usage.otherDevices ? { otherDevices: c.usage.otherDevices } : {}),
  };
}

/**
 * Cases an iPhone cannot have, each with why. Every one is in the iPhone tracker's "Differs from
 * Android" table.
 */
const NOT_ON_IPHONE: Record<string, string> = {
  // iOS never tells an app what else is installed, so no app is ever new to the Companion: a guardian
  // puts each app in a group by hand (`canEnforceAppBlocking('ios')` is false for the same reason).
  '42-new-app-waiting': 'no new apps on an iPhone',
  // A limit on one game names its app on each platform from the games list. An iPhone's apps are
  // groups a guardian makes, which no list can name; such a limit reaches one through its group.
  '29-one-game-limit': 'a game is named by its app id, an iPhone app by its group',
};

/** A case's answers for an iPhone: its own when it has them, else the default, as Android takes it. */
function iphoneExpectations(c: any): Expectation[] {
  return c.expectDeviceByPlatform?.ios ?? c.expectDevice;
}

describe('shared decision fixtures on the iPhone plan (DCP-6, IOSC-3)', () => {
  const sources = loadSources().filter((c) => !NOT_ON_IPHONE[c.id]);
  const fixtures = sources.map((c) => ({
    id: c.id,
    behaviour: c.behaviour,
    decideAtMs: decideAtMs(c),
    input: inputFor(c),
    expect: iphoneExpectations(c),
  }));

  it('the file the iPhone reads is up to date', () => {
    const serialized = `${JSON.stringify({ generatedBy: 'tset-sharedlib/tests/iosPlan.test.ts — regenerate, never edit by hand', cases: fixtures }, null, 2)}\n`;
    if (process.env.UPDATE_DECISION_FIXTURES === '1') fs.writeFileSync(IOS_FIXTURES_PATH, serialized);
    expect(fs.existsSync(IOS_FIXTURES_PATH)).toBe(true);
    expect(JSON.parse(fs.readFileSync(IOS_FIXTURES_PATH, 'utf8'))).toEqual(JSON.parse(serialized));
  });

  for (const f of fixtures) {
    describe(`${f.id}: ${f.behaviour}`, () => {
      const step = stepAt(planForIphone(f.input), f.decideAtMs);
      for (const e of f.expect) {
        it(`${e.pkg} → ${e.action}${e.reason ? ` (${e.reason})` : ''}`, () => {
          const d = step.decisions[e.pkg];
          expect({ action: d.action, reason: d.reason, ruleId: d.ruleId }).toEqual({ action: e.action, reason: e.reason, ruleId: e.ruleId });
        });
      }
    });
  }
});

describe('planForIphone', () => {
  const HOUR = 60 * 60 * 1000;
  // Tuesday 2026-09-15 12:00 in Los Angeles (19:00 UTC).
  const NOON = Date.UTC(2026, 8, 15, 19, 0);
  const base: IosPlanInput = {
    settings: {
      usageLimitsData: { contentUsageLimits: [], temporaryRules: [] },
      ruleOverrideSettings: { ruleOverrides: [] },
      accessControlSettings: {},
      appPolicy: null,
      appPolicyStatus: 'absent',
    } as any,
    familyTimeZone: 'America/Los_Angeles',
    deviceTimeZone: 'UTC',
    nowMs: NOON,
    installedApps: [{ pkg: 'selection:games', label: 'Games', platform: 'ios' } as any],
    targets: ['selection:games', 'other-apps'],
  };
  const allApps = (timeLimit: Record<string, unknown>) => ({
    ...base.settings,
    usageLimitsData: {
      contentUsageLimits: [
        { id: 'r-all', name: 'All apps', type: 'advanced', conditions: [{ type: 'appId', values: ['all-device-apps'] }], timeLimits: [timeLimit] },
      ],
      temporaryRules: [],
    },
  }) as any;

  it('nothing set: everything open now and nothing changes', () => {
    const plan = planForIphone(base);
    expect(plan.now.decisions['selection:games'].action).toBe('allow');
    expect(plan.now.decisions['other-apps'].action).toBe('allow');
    expect(plan.changes).toEqual([]);
    expect(plan.budgets).toEqual([]);
    expect(plan.timeZone).toBe('America/Los_Angeles');
    expect(plan.pause).toBeNull();
    expect(plan.rulesCount).toBe(0);
  });

  it('a window opens and closes on time, today and tomorrow', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 24, daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timeRanges: [{ start: '15:00', end: '17:00' }] }),
    });
    expect(plan.now.decisions['other-apps']).toMatchObject({ action: 'block', reason: 'outside-schedule', unlockAtMs: NOON + 3 * HOUR });
    expect(plan.rulesCount).toBe(1);
    expect(plan.changes.slice(0, 4).map((s) => [(s.atMs - NOON) / HOUR, s.decisions['other-apps'].action])).toEqual([
      [3, 'allow'],
      [5, 'block'],
      [27, 'allow'],
      [29, 'block'],
    ]);
  });

  it('Family Downtime starts and ends at its own times, and an app left open stays open', () => {
    const plan = planForIphone({
      ...base,
      settings: {
        ...base.settings,
        familyDowntime: { intervals: [{ startMs: NOON + 8 * HOUR, endMs: NOON + 19 * HOUR }], horizonEndMs: NOON + 30 * 24 * HOUR, allowAppIds: ['ios:selection:games'], note: 'Bedtime' },
      } as any,
    });
    expect(plan.changes.map((s) => (s.atMs - NOON) / HOUR)).toEqual([8, 19]);
    expect(plan.changes[0].decisions['other-apps']).toMatchObject({ action: 'block', reason: 'family-downtime', note: 'Bedtime', unlockAtMs: NOON + 19 * HOUR });
    expect(plan.changes[0].decisions['selection:games'].action).toBe('allow');
  });

  it('a limit gives its time left, what counts toward it and what it closes', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000 },
    });
    expect(plan.now.decisions['other-apps'].action).toBe('allow');
    expect(plan.budgets[0]).toEqual(
      expect.objectContaining({
        ruleId: 'r-all',
        leftMs: 40 * 60 * 1000,
        countedTargets: null,
        closesTargets: null,
        weekly: false,
        // Used up, it closes until the family's midnight.
        exhausted: expect.objectContaining({ action: 'block', reason: 'budget-exhausted', ruleId: 'r-all', unlockAtMs: NOON + 12 * HOUR }),
        dayStartMs: NOON - 12 * HOUR,
        dayEndMs: NOON + 12 * HOUR,
        // iOS counts this iPhone's time again from midnight, so its 20 minutes are added back.
        thresholdMs: HOUR,
      }),
    );
  });

  // IOSC-9: the iPhone counts tomorrow with the Companion closed, so tomorrow's limits come too.
  it('tomorrow’s limits come with the plan, with today’s time not counted', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000 },
    });
    expect(plan.budgets.slice(0, 2).map((b) => [(b.dayStartMs - NOON) / HOUR, b.leftMs / 60000, b.thresholdMs / 60000])).toEqual([
      [-12, 40, 60],
      [12, 60, 60],
    ]);
    expect(plan.budgets[1].exhausted.unlockAtMs).toBe(NOON + 36 * HOUR);
  });

  // HAT-1468 #26: the plan is made again only when the Companion runs, which iOS may not let it do for
  // days. Two days of plan left Downtime unstarted and no limit counted from the third day.
  it('plans a week ahead: each day’s windows and each day’s limits', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timeRanges: [{ start: '15:00', end: '17:00' }] }),
    });
    expect(plan.horizonEndMs).toBe(NOON + 7 * 24 * HOUR);
    // Today's and the seven days after it; the last starts on the seventh day's midnight, before the plan's end.
    expect(plan.familyDays.map((d) => (d.startMs - NOON) / HOUR)).toEqual([-12, 12, 36, 60, 84, 108, 132, 156]);
    expect(plan.budgets.map((b) => (b.dayStartMs - NOON) / HOUR)).toEqual([-12, 12, 36, 60, 84, 108, 132, 156]);
    // The sixth day's window opens and closes on time with the Companion never run again.
    const sixth = plan.changes.filter((s) => s.atMs >= NOON + 5 * 24 * HOUR && s.atMs < NOON + 6 * 24 * HOUR);
    expect(sixth.map((s) => [(s.atMs - NOON) / HOUR, s.decisions['other-apps'].action])).toEqual([
      [123, 'allow'],
      [125, 'block'],
    ]);
    expect(plan.changes.every((s) => s.atMs < plan.horizonEndMs)).toBe(true);
  });

  it('a limit on every app never closes an Always allowed group', () => {
    const plan = planForIphone({
      ...base,
      settings: { ...allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }), alwaysAllowAppIds: ['ios:selection:games'] } as any,
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000 },
    });
    expect(plan.budgets[0].closesTargets).toEqual(['other-apps']);
    // Its time spends nothing, so none is added back to the threshold.
    expect(plan.budgets[0].thresholdMs).toBe(HOUR);
    // iOS counts every app, this group too: the iPhone adds the group's time to the threshold as it goes (HAT-1468 #25).
    expect(plan.budgets[0].uncountedTargets).toEqual(['selection:games']);
  });

  // HAT-1468 #25: a group whose time is not screen time spends nothing either, and is named for the
  // iPhone to add back, as an Always allowed one is.
  it('a group that is not screen time spends no limit, and its time is not in the threshold', () => {
    const plan = planForIphone({
      ...base,
      installedApps: [{ pkg: 'selection:games', label: 'Games', platform: 'ios', notScreenTime: true } as any],
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000, 'other-apps': 10 * 60 * 1000 },
    });
    expect(plan.budgets[0]).toMatchObject({ leftMs: 50 * 60 * 1000, thresholdMs: HOUR, uncountedTargets: ['selection:games'] });
    // A limit that counts nothing it does not charge names nothing.
    expect(planForIphone({ ...base, settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }) }).budgets[0].uncountedTargets).toEqual([]);
  });

  // IOSC-11: this iPhone's own time per limit, for it to seal and send, and the other devices' time
  // from the reports a sync brought.
  it('reports this iPhone’s own time per limit', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000 },
    });
    expect(plan.usageReport).toEqual({ dateKey: '2026-09-15', perRuleUsedMs: { 'r-all': 20 * 60 * 1000 } });
    expect(planForIphone(base).usageReport).toBeNull();
  });

  it('time per day gives today’s and this week’s, and the family’s days come with the plan', () => {
    const today = NOON - 12 * HOUR;
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      // Monday's 25 minutes count toward the week, last Sunday's do not (the week starts on Monday).
      usageByDayMs: {
        [String(today)]: { 'selection:games': 20 * 60 * 1000 },
        [String(today - 24 * HOUR)]: { 'selection:games': 25 * 60 * 1000 },
        [String(today - 48 * HOUR)]: { 'selection:games': 99 * 60 * 1000 },
      },
    });
    expect(plan.budgets[0].leftMs).toBe(40 * 60 * 1000);
    expect(plan.usageReport?.perRuleUsedMs['r-all']).toBe(20 * 60 * 1000);
    expect(plan.usageReport?.perRuleWeekUsedMs?.['r-all']).toBe(45 * 60 * 1000);
    expect(plan.familyDays.slice(0, 2)).toEqual([
      { startMs: today, endMs: today + 24 * HOUR },
      { startMs: today + 24 * HOUR, endMs: today + 48 * HOUR },
    ]);
  });

  it('another device’s time today comes off this iPhone’s limit, and its threshold', () => {
    const mac = { deviceId: 'mac-1', receivedAtMs: NOON - HOUR, report: { dateKey: '2026-09-15', perRuleUsedMs: { 'r-all': 30 * 60 * 1000 } } };
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 20 * 60 * 1000 },
      othersListed: ['mac-1'],
      otherReports: [mac],
    });
    expect(plan.budgets[0].leftMs).toBe(10 * 60 * 1000);
    // iOS counts this iPhone's 20 minutes again from midnight; the Mac's 30 it never sees.
    expect(plan.budgets[0].thresholdMs).toBe(30 * 60 * 1000);
    expect(plan.othersHeld).toEqual({ 'mac-1': { ...mac.report, receivedAtMs: NOON - HOUR } });
    // Yesterday's report counts nothing today.
    const stale = planForIphone({ ...base, settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }), othersListed: ['mac-1'], otherReports: [{ ...mac, report: { ...mac.report, dateKey: '2026-09-14' } }] });
    expect(stale.budgets[0].leftMs).toBe(HOUR);
  });

  it('a device held from an earlier sync stops counting once the server no longer lists it', () => {
    const held = { 'mac-1': { dateKey: '2026-09-15', perRuleUsedMs: { 'r-all': 30 * 60 * 1000 }, receivedAtMs: NOON - HOUR } };
    const settings = allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] });
    expect(planForIphone({ ...base, settings, othersHeld: held }).budgets[0].leftMs).toBe(30 * 60 * 1000);
    const unlinked = planForIphone({ ...base, settings, othersHeld: held, othersListed: [], otherReports: [] });
    expect(unlinked.budgets[0].leftMs).toBe(HOUR);
    expect(unlinked.othersHeld).toEqual({});
  });

  it('a day used up opens again at the family midnight, with today’s time no longer counted', () => {
    const plan = planForIphone({
      ...base,
      settings: allApps({ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
      usageByTargetMs: { 'selection:games': 2 * HOUR },
    });
    expect(plan.now.decisions['other-apps']).toMatchObject({ action: 'block', reason: 'budget-exhausted' });
    expect(plan.changes[0]).toMatchObject({ atMs: NOON + 12 * HOUR });
    expect(plan.changes[0].decisions['other-apps'].action).toBe('allow');
  });

  it('a guardian’s pause ends on time', () => {
    const plan = planForIphone({
      ...base,
      settings: {
        ...allApps({ hours: 0, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }),
        accessControlSettings: { disableRestrictions: true, disableRestrictionsExpires: NOON + 2 * HOUR },
      } as any,
    });
    expect(plan.now.decisions['other-apps'].action).toBe('allow');
    expect(plan.pause).toEqual({ untilMs: NOON + 2 * HOUR });
    expect(plan.changes[0].atMs).toBe(NOON + 2 * HOUR);
    expect(plan.changes[0].decisions['other-apps']).toMatchObject({ action: 'block', reason: 'always-blocked' });
  });

  it('Block all access closes Other apps and every group until it ends (IOSC-4, IOSC-7)', () => {
    const plan = planForIphone({
      ...base,
      installedApps: [...base.installedApps, { pkg: 'other-apps', label: 'Other apps', platform: 'ios' } as any],
      settings: { ...base.settings, accessControlSettings: { restrictAll: true, restrictAllExpires: NOON + HOUR } } as any,
    });
    expect(plan.now.decisions['other-apps']).toMatchObject({ action: 'block', reason: 'block-all' });
    // A group left open would keep its apps open while every other app is closed.
    expect(plan.now.decisions['selection:games']).toMatchObject({ action: 'block', reason: 'block-all' });
    expect(plan.changes.map((s) => [(s.atMs - NOON) / HOUR, s.decisions['other-apps'].action, s.decisions['selection:games'].action])).toEqual([[1, 'allow', 'allow']]);
  });

  // IOSC-8: the guardian's kind is the group's category, so a category the family blocks closes it.
  it('a group is closed by a blocked category of its kind, and only of its kind', () => {
    const withKind = (categoryHint: string) =>
      planForIphone({
        ...base,
        installedApps: [{ pkg: 'selection:games', label: 'Games', platform: 'ios', categoryHint } as any],
        settings: {
          ...base.settings,
          appPolicy: { version: 1, blockedCategories: ['games'], entries: {}, updatedAt: 1 },
          appPolicyStatus: 'ok',
        } as any,
      });
    expect(withKind('games').now.decisions['selection:games'].action).toBe('block');
    expect(withKind('learning').now.decisions['selection:games'].action).toBe('allow');
  });

  // CHP-14: a child's iPhone names the common browsers by bundle id, each an app of the Browsers kind.
  describe('a browser named by its bundle id', () => {
    const SAFARI = 'com.apple.mobilesafari';
    const CHROME = 'com.google.chrome.ios';
    const named = (appPolicy: unknown, access: Record<string, unknown> = {}) =>
      planForIphone({
        ...base,
        installedApps: [
          { pkg: 'other-apps', label: 'Other apps', platform: 'ios' } as any,
          { pkg: SAFARI, label: SAFARI, platform: 'ios', categoryHint: 'browsers' } as any,
          { pkg: CHROME, label: CHROME, platform: 'ios', categoryHint: 'browsers' } as any,
        ],
        targets: ['other-apps', SAFARI, CHROME],
        settings: { ...base.settings, appPolicy, appPolicyStatus: appPolicy ? 'ok' : 'absent', accessControlSettings: access } as any,
      });
    const policy = (browsers?: string) => ({ version: 1, blockedCategories: [], entries: {}, updatedAt: 1, ...(browsers ? { browsers } : {}) });
    const actions = (plan: ReturnType<typeof planForIphone>) => [SAFARI, CHROME, 'other-apps'].map((t) => plan.now.decisions[t].action);

    it('closes with no choice saved, under Browsers with Kindredly and under Locked down, and nothing else does', () => {
      expect(actions(named(policy()))).toEqual(['block', 'block', 'allow']);
      expect(actions(named(policy('withKindredly')))).toEqual(['block', 'block', 'allow']);
      expect(actions(named(policy('lockedDown')))).toEqual(['block', 'block', 'allow']);
    });

    it('stays open under Any browser', () => {
      expect(actions(named(policy('any')))).toEqual(['allow', 'allow', 'allow']);
    });

    it('closes during Block all access, and opens during a guardian’s pause', () => {
      expect(actions(named(policy('any'), { restrictAll: true, restrictAllExpires: NOON + HOUR }))).toEqual(['block', 'block', 'block']);
      expect(actions(named(policy(), { disableRestrictions: true, disableRestrictionsExpires: NOON + HOUR }))).toEqual(['allow', 'allow', 'allow']);
    });
  });

  it('the clocks going back move tomorrow’s window with them', () => {
    // Saturday 2026-10-31 12:00 in Los Angeles; the clocks go back at 02:00 on Sunday.
    const saturdayNoon = Date.UTC(2026, 9, 31, 19, 0);
    const plan = planForIphone({
      ...base,
      nowMs: saturdayNoon,
      settings: allApps({ hours: 24, daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timeRanges: [{ start: '15:00', end: '17:00' }] }),
    });
    const sundayOpen = plan.changes.find((s) => s.atMs > saturdayNoon + 20 * HOUR && s.decisions['other-apps'].action === 'allow')!;
    // 15:00 on Sunday is 23:00 UTC (UTC-8), 28 hours after Saturday's noon, not 27.
    expect(sundayOpen.atMs).toBe(Date.UTC(2026, 10, 1, 23, 0));
  });
});

describe('companionPlan: the shield’s words (IOSC-4)', () => {
  const HOUR = 60 * 60 * 1000;
  // Tuesday 2026-09-15 12:00 in Los Angeles (19:00 UTC).
  const NOON = Date.UTC(2026, 8, 15, 19, 0);
  const input = (settings: Record<string, unknown>): IosPlanInput => ({
    settings: {
      usageLimitsData: { contentUsageLimits: [], temporaryRules: [] },
      ruleOverrideSettings: { ruleOverrides: [] },
      accessControlSettings: {},
      appPolicy: null,
      appPolicyStatus: 'absent',
      ...settings,
    } as any,
    familyTimeZone: 'America/Los_Angeles',
    deviceTimeZone: 'UTC',
    nowMs: NOON,
    installedApps: [{ pkg: 'other-apps', label: 'Other apps', platform: 'ios' } as any],
    targets: ['other-apps'],
    // A 24-hour locale, so the words read the same on any machine (UX-075).
    locale: 'en-GB',
  });
  const window = (start: string, end: string) => ({
    usageLimitsData: {
      contentUsageLimits: [
        // The child's overall screen time, which the block screen calls that rather than by its stored name.
        { id: 'r-all', name: 'All Content', type: 'all', conditions: [{ type: 'appId', values: ['all-device-apps'] }], timeLimits: [{ hours: 24, daysOfWeek: [0, 1, 2, 3, 4, 5, 6], timeRanges: [{ start, end }] }] },
      ],
      temporaryRules: [],
    },
  });

  it('an open target has no words, a closed one has the block screen’s', () => {
    const plan = companionPlan(input(window('15:00', '17:00')));
    expect(plan.now.words['other-apps']).toEqual([{ fromMs: NOON, title: 'No screen time until 15:00', subtitle: expect.any(String), ask: expect.any(Object) }]);
    const open = plan.changes.find((s) => s.decisions['other-apps'].action === 'allow')!;
    expect(open.words).toEqual({});
  });

  it('a block across midnight says “tomorrow” until midnight, then the time alone', () => {
    const plan = companionPlan(input(window('15:00', '17:00')));
    // Closed from 17:00 today until 15:00 tomorrow.
    const evening = plan.changes.find((s) => s.atMs === NOON + 5 * HOUR)!;
    expect(evening.words['other-apps'].map((w) => [(w.fromMs - NOON) / HOUR, w.title])).toEqual([
      [5, 'No screen time until 15:00 tomorrow'],
      [12, 'No screen time until 15:00'],
    ]);
  });

  it('across the night the clocks go back, every shield names 15:00, when it opens', () => {
    // Saturday 2026-10-31 12:00 in Los Angeles (PDT, 19:00 UTC); the clocks go back at 02:00 Sunday.
    // Before the change the unlock is reckoned at summer time, and the words are too; the plan
    // changes at the clocks' change, from when both are reckoned at winter time.
    const SATURDAY_NOON = Date.UTC(2026, 9, 31, 19, 0);
    const SUNDAY_15 = Date.UTC(2026, 10, 1, 23, 0);
    const plan = companionPlan({ ...input(window('15:00', '17:00')), nowMs: SATURDAY_NOON });
    expect(plan.changes.find((s) => s.atMs > SATURDAY_NOON + 5 * HOUR && s.decisions['other-apps'].action === 'allow')?.atMs).toBe(SUNDAY_15);
    const titles = plan.changes
      .filter((s) => s.atMs >= SATURDAY_NOON + 5 * HOUR && s.atMs < SUNDAY_15)
      .flatMap((s) => s.words['other-apps'].map((w) => w.title));
    expect(titles).toEqual(['No screen time until 15:00 tomorrow', 'No screen time until 15:00', 'No screen time until 15:00']);
  });

  it('the app’s name is left for the shield to fill in', () => {
    const plan = companionPlan(input({ accessControlSettings: { restrictAll: true } }));
    expect(plan.now.words['other-apps'][0].title).toBe(`${IOS_SHIELD_APP_NAME} is off for now`);
  });

  it('a limit has the words its shield says once used up, from now and from tomorrow’s midnight', () => {
    const plan = companionPlan(
      input({
        usageLimitsData: {
          contentUsageLimits: [{ id: 'r-all', name: 'All Content', type: 'all', conditions: [{ type: 'appId', values: ['all-device-apps'] }], timeLimits: [{ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }] }],
          temporaryRules: [],
        },
      }),
    );
    expect(plan.budgets.slice(0, 2).map((b) => b.words.map((w) => (w.fromMs - NOON) / HOUR))).toEqual([[0], [12]]);
    expect(plan.budgets[0].words[0].title).toEqual(expect.any(String));
    expect(plan.budgets[0].words[0].title.length).toBeGreaterThan(0);
  });

  // IOSC-10: Ask a parent files the computer's request, named by the group as Kindredly shows it.
  it('each set of words carries the request Ask a parent files, as the computer files it', () => {
    const plan = companionPlan(input(window('15:00', '17:00')));
    expect(plan.now.words['other-apps'][0].ask).toEqual({
      key: 'ios:other-apps',
      type: 'url',
      details: { srcType: 'app', srcId: 'ios:other-apps', srcTitle: 'Other apps', reasonCode: 'outside-schedule', url: 'ios:other-apps' },
    });
    // A used-up limit asks for more time, the day's.
    const limited = companionPlan(
      input({
        usageLimitsData: {
          contentUsageLimits: [{ id: 'r-all', name: 'All Content', type: 'all', conditions: [{ type: 'appId', values: ['all-device-apps'] }], timeLimits: [{ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }] }],
          temporaryRules: [],
        },
      }),
    );
    expect(limited.budgets[0].words[0].ask).toMatchObject({ type: 'time', details: expect.objectContaining({ srcTitle: 'Other apps', reasonCode: 'budget-exhausted' }) });
  });

  it('Family Downtime says when it ends and the family’s note, and never offers asking', () => {
    const plan = companionPlan(
      input({ familyDowntime: { intervals: [{ startMs: NOON - HOUR, endMs: NOON + 2 * HOUR }], horizonEndMs: NOON + 30 * 24 * HOUR, note: 'Dinner' } }),
    );
    expect(plan.now.words['other-apps']).toEqual([{ fromMs: NOON, title: 'Family Downtime', subtitle: 'Until 14:00. Dinner' }]);
    expect(plan.now.words['other-apps'][0].ask).toBeUndefined();
  });
});
