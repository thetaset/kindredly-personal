/**
 * One order of checks (HAT-737, AND-4). Each step that settings can turn on gets one small part that makes
 * it have an opinion of Roblox, taken from a hand-written decision case; every one, two and three of them
 * together make a case. The step that must decide each case is worked out here from the order file alone
 * (`src/engine/stepOrder.ts`): the first step present that no present lift names. The shared decision must
 * be decided by that step, and Guard's `StepOrderTest.kt` must give the same answer from its own compile,
 * so a change to the order fails Android's tests until its `RuleEvaluator.kt` follows.
 *
 * After changing the order, a step's part or the compile, write the file again, then run Guard's tests:
 *   cd tset-sharedlib && UPDATE_STEP_ORDER=1 npx jest tests/stepOrder.test.ts
 *   cd tset-client/android && ./gradlew :companion:testDebugUnitTest
 */
import * as fs from 'fs';
import * as path from 'path';
import { compileDeviceSettings, dateKeyInTimeZone } from '../src/deviceguard/compileDeviceSettings';
import { parseRuleSet } from '../src/deviceguard/deviceRuleModel';
import { decideApp } from '../src/engine/decide';
import { LIFTS, STEP_ORDER, STEP_SAYS, type StepId } from '../src/engine/stepOrder';
import { FIXTURE_DIR, settingsForPlatform } from './decisionFixtureSources';

const FILE = path.join(FIXTURE_DIR, 'step-order.json');
const NOW = 1789491600000; // Tuesday 15 September 2026, 10:00 in Los Angeles
const ZONE = 'America/Los_Angeles';
const PKG = 'com.roblox.client';
const MIN = 60_000;

type Part = {
  settings?: Record<string, any>;
  access?: Record<string, any>;
  limits?: any[];
  floor?: string[];
  usage?: Record<string, number>;
  reason: string | null;
};

/**
 * What turns each step on for Roblox. Steps the settings cannot turn on are left out: the Mac's
 * `browser-unprotected` is a reading of the computer, checked below with `autoBlocked`.
 */
const PARTS: Partial<Record<StepId, Part>> = {
  // 12-safety-floor
  'safety-floor': { floor: [PKG], reason: null },
  // 26-app-grant-active
  grant: { settings: { appGrants: [{ appId: PKG, until: NOW + 15 * MIN }] }, reason: null },
  // 58-block-all-closes-all-but-task-apps
  'block-all': { access: { restrictAll: true, restrictAllExpires: 0 }, reason: 'block-all' },
  // 18-family-downtime-inside
  'family-downtime': {
    settings: { familyDowntime: { intervals: [{ startMs: NOW - 60 * MIN, endMs: NOW + 60 * MIN }], horizonEndMs: NOW + 30 * 24 * 60 * MIN, allowAppIds: [], note: 'Screens are resting.' } },
    reason: 'family-downtime',
  },
  // 20-restrictions-pause-active
  pause: { access: { disableRestrictions: true, disableRestrictionsTimeStamp: NOW - 5 * MIN, disableRestrictionsExpires: NOW + 15 * MIN }, reason: null },
  // 12-safety-floor's App controls entry
  'app-controls': { settings: { appPolicy: { version: 1, blockedCategories: [], entries: { [PKG]: { pkg: PKG, decision: 'block', updatedAt: 1 } }, updatedAt: 1 }, appPolicyStatus: 'readable' }, reason: 'app-blocked' },
  // 24-always-allowed-past-limits
  'always-allowed': { settings: { alwaysAllowAppIds: [PKG] }, reason: null },
  // 30-earn-access-holds-games
  'earn-access': {
    access: { earnAccessSettings: { version: 1, rules: [{ id: 'chores-first', name: 'Chores before games', enabled: true, holds: ['games'], steps: [{ id: 's1', type: 'task', taskId: 'task-dishes' }], approval: false, reset: 'day' }] } },
    reason: 'earn-access',
  },
  // 61-checkin-holds-limited-apps: the check-in holds apps a limit applies to, so it brings an unused one.
  checkin: {
    access: { checkpointSettings: { version: 1, enabled: true, mode: 'guardian' } },
    limits: [{ id: 'r-fun', name: 'Fun', type: 'advanced', conditions: [{ type: 'eduValue', values: ['eduval_fun'] }], timeLimits: [{ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }] }],
    reason: 'checkin',
  },
  // 28-games-limit
  'time-limits': {
    limits: [{ id: 'simple-custom-games', name: 'Games', type: 'advanced', conditions: [{ type: 'attribute', values: ['game'] }], timeLimits: [{ hours: 1, daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }] }],
    usage: { [PKG]: 61 * MIN },
    reason: 'budget-exhausted',
  },
};

const TURNED_ON = STEP_ORDER.filter((step) => PARTS[step]);

/** The step the order says decides when these steps are on: the first one no lift names. Null: none, so allowed. */
function stepTheOrderPicks(on: readonly StepId[]): StepId | null {
  const lifted = new Set(on.flatMap((step) => (STEP_SAYS[step] === 'lift' ? LIFTS[step] ?? [] : [])));
  return STEP_ORDER.find((step) => on.includes(step) && !lifted.has(step) && STEP_SAYS[step] !== 'lift') ?? null;
}

function groupsOf(steps: readonly StepId[], size: number): StepId[][] {
  if (size === 0) return [[]];
  return steps.flatMap((step, i) => groupsOf(steps.slice(i + 1), size - 1).map((rest) => [step, ...rest]));
}

function caseFor(on: StepId[]) {
  const parts = on.map((step) => PARTS[step]!);
  const settings: any = settingsForPlatform({
    usageLimitsData: { contentUsageLimits: parts.flatMap((p) => p.limits ?? []), temporaryRules: [] },
    ruleOverrideSettings: { ruleOverrides: [] },
    accessControlSettings: Object.assign({}, ...parts.map((p) => p.access ?? {})),
    appPolicy: null,
    appPolicyStatus: 'absent',
    ...Object.assign({}, ...parts.map((p) => p.settings ?? {})),
  }, 'android');
  const installedApps = [{ pkg: PKG, label: 'Roblox', platform: 'android' }];
  const floor = parts.flatMap((p) => p.floor ?? []);
  const usageByPkgMs: Record<string, number> = Object.assign({}, ...parts.map((p) => p.usage ?? {}));
  const ruleSet = compileDeviceSettings({ settings, nowMs: NOW, familyTimeZone: ZONE, installedApps: installedApps as any, usageSeed: { perRuleUsedMs: {} } });
  const dateKey = dateKeyInTimeZone(NOW, ZONE);
  const answer = decideApp({
    pkgs: [PKG],
    nowMs: NOW,
    dateKey,
    ruleSet: parseRuleSet(ruleSet, 'android'),
    usageByPkgMs: new Map(Object.entries(usageByPkgMs)),
    floor: new Set(floor),
  });
  const step = stepTheOrderPicks(on);
  return {
    on,
    step,
    clock: { nowMs: NOW, timeZone: ZONE },
    dateKey,
    settings,
    installedApps,
    floor,
    usageByPkgMs,
    ruleSet,
    decidedBy: answer.decidedBy,
    decision: { pkg: PKG, action: answer.action, reason: answer.reason, ruleId: answer.ruleId, unlockAtMs: answer.unlockAtMs },
  };
}

describe('one order of checks (AND-4)', () => {
  const cases = [1, 2, 3].flatMap((size) => groupsOf(TURNED_ON, size)).map(caseFor);
  const file = {
    about: 'Written by tset-sharedlib/tests/stepOrder.test.ts (UPDATE_STEP_ORDER=1), never by hand (HAT-737, AND-4).',
    order: STEP_ORDER,
    // Without the rulesets: AND-2 compares whole rulesets, this compares answers.
    cases: cases.map(({ ruleSet, ...rest }) => rest),
  };

  it('each step, alone, has its opinion of Roblox', () => {
    for (const step of TURNED_ON) {
      const alone = cases.find((c) => c.on.length === 1 && c.on[0] === step)!;
      const decides = STEP_SAYS[step] === 'lift' ? null : step;
      expect({ step, decidedBy: alone.decidedBy, reason: alone.decision.reason }).toEqual({ step, decidedBy: decides, reason: PARTS[step]!.reason });
    }
  });

  it('the step the order picks decides every one, two and three steps together', () => {
    const wrong = cases.filter((c) => c.decidedBy !== c.step || c.decision.reason !== (c.step ? PARTS[c.step]!.reason : null));
    expect(wrong.map((c) => `${c.on.join(' + ')}: the order picks ${c.step}, decided by ${c.decidedBy} (${c.decision.action}, ${c.decision.reason})`)).toEqual([]);
  });

  it('Always allowed lifts Family Downtime before it, but not Block all', () => {
    expect(stepTheOrderPicks(['family-downtime', 'always-allowed'])).toBeNull();
    expect(stepTheOrderPicks(['block-all', 'always-allowed'])).toBe('block-all');
    const both = cases.find((c) => c.on.join() === 'family-downtime,always-allowed')!;
    expect(both.decision.action).toBe('allow');
  });

  it('the Mac closes a browser without Kindredly after App controls and before Always allowed', () => {
    const ruleSet = parseRuleSet(caseFor(['always-allowed']).ruleSet, 'android');
    const ask = (autoBlocked: string[]) =>
      decideApp({ pkgs: [PKG], nowMs: NOW, dateKey: dateKeyInTimeZone(NOW, ZONE), ruleSet, usageByPkgMs: new Map(), floor: new Set(), autoBlocked: new Set(autoBlocked) });
    expect(ask([PKG]).decidedBy).toBe('browser-unprotected');
    expect(ask([]).decidedBy).toBeNull();
  });

  it('the explanation keeps every step that had an opinion, in order, the overruled ones marked', () => {
    const c = cases.find((x) => x.on.join() === 'family-downtime,block-all,time-limits')!;
    const answer = decideApp({
      pkgs: [PKG],
      nowMs: NOW,
      dateKey: c.dateKey,
      ruleSet: parseRuleSet(c.ruleSet, 'android'),
      usageByPkgMs: new Map(Object.entries(c.usageByPkgMs)),
      floor: new Set(),
    });
    expect(answer.steps.map((s) => [s.step, s.opinion.says, s.overruled])).toEqual([
      ['family-downtime', 'block', false],
      ['block-all', 'block', true],
      ['time-limits', 'block', true],
    ]);
  });

  it('a guardian’s yes does not open an app during Family Downtime (decision 9)', () => {
    expect(stepTheOrderPicks(['family-downtime', 'grant'])).toBe('family-downtime');
    // A yes still opens an app through Block all, as before.
    expect(stepTheOrderPicks(['grant', 'block-all'])).toBe('grant');
    const both = cases.find((c) => c.on.join() === 'family-downtime,grant')!;
    expect(both.decision).toMatchObject({ action: 'block', reason: 'family-downtime' });
  });

  it('the file Guard reads is up to date', () => {
    const text = `${JSON.stringify(file, null, 1)}\n`;
    if (process.env.UPDATE_STEP_ORDER === '1') fs.writeFileSync(FILE, text);
    expect(fs.existsSync(FILE)).toBe(true);
    expect(JSON.parse(fs.readFileSync(FILE, 'utf8'))).toEqual(JSON.parse(text));
  });
});
