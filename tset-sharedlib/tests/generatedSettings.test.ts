/**
 * Made-up settings that Guard's own compile must match (HAT-737, AND-2).
 *
 * Each case takes the parts a guardian sets from different hand-written decision cases (DCP-6) that
 * share a clock: the limits with their extra time, App controls, Block all, "Pause all restrictions",
 * "Pause just usage limits", Earn access, the Daily Check-in, reminder mode, Always allowed, a
 * guardian's grants and Family Downtime. Parts the hand-written cases check one or two at a time are
 * checked together. This test compiles each case as a phone does (`compileDeviceSettings`) and writes
 * the ruleset, with the shared evaluator's answer for every installed app, to
 * `src/deviceguard/fixtures/generated-settings.json`. Guard's `GeneratedSettingsTest.kt` compiles the
 * same settings with its own compiler and must give the same ruleset and the same answers.
 *
 * After changing the compiler, a decision case or this file, write it again, then run Guard's tests:
 *   cd tset-sharedlib && UPDATE_GENERATED_SETTINGS=1 npx jest tests/generatedSettings.test.ts
 *   cd tset-client/android && ./gradlew :companion:testDebugUnitTest
 */
import * as fs from 'fs';
import * as path from 'path';
import { compileDeviceSettings, dateKeyInTimeZone } from '../src/deviceguard/compileDeviceSettings';
import { parseRuleSet } from '../src/deviceguard/deviceRuleModel';
import { decide } from '../src/deviceguard/ruleEvaluator';
import { FIXTURE_DIR, compileZone, loadSources, settingsForPlatform } from './decisionFixtureSources';

const FILE = path.join(FIXTURE_DIR, 'generated-settings.json');
const CASES = 60;

/** The parts of the settings a guardian sets, each taken whole from one case. */
const TOP_PARTS = ['appPolicy', 'familyDowntime', 'alwaysAllowAppIds', 'appGrants'] as const;
const ACCESS_PARTS: Record<string, string[]> = {
  blockAll: ['restrictAll', 'restrictAllExpires'],
  pauseAll: ['disableRestrictions', 'disableRestrictionsTimeStamp', 'disableRestrictionsExpires'],
  pauseLimits: ['disableUsageLimits', 'disableUsageLimitsExpires'],
  earnAccess: ['earnAccessSettings', 'earnAccessOpenings'],
  checkin: ['checkpointSettings', 'checkpointRelease'],
  reminderMode: ['usageLimitInterventionMode'],
};

/** mulberry32: the same numbers for the same seed on every machine, as the simulator's days. */
function numbersFrom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** One case made from seed `seed`: which hand-written case gave each part, and the settings they make. */
function generateCase(seed: number, sources: any[]) {
  const next = numbersFrom(seed);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)];
  const chance = (p: number) => next() < p;

  // Parts are only combined from cases with one clock: their end times are written against it. A
  // case that decides later than it compiles (EA-15) is left out; these decide as they compile.
  const compiledThen = sources.filter((c) => typeof c.clock.decideAtMs !== 'number');
  const base = pick(compiledThen);
  const sameClock = compiledThen.filter((c) => c.clock.nowMs === base.clock.nowMs && compileZone(c) === compileZone(base));
  const limits = pick(sameClock);
  const from: Record<string, string> = { limits: limits.id };
  const donors = [limits];
  const settings: any = {
    usageLimitsData: limits.settings.usageLimitsData,
    ruleOverrideSettings: limits.settings.ruleOverrideSettings,
    ...(limits.settings.schoolDays ? { schoolDays: limits.settings.schoolDays } : {}),
    appPolicy: null,
    appPolicyStatus: 'absent',
    accessControlSettings: {},
  };
  for (const part of TOP_PARTS) {
    const having = sameClock.filter((c) => c.settings[part] != null);
    if (!having.length || !chance(part === 'appPolicy' ? 0.7 : part === 'familyDowntime' ? 0.2 : 0.4)) continue;
    const donor = pick(having);
    settings[part] = donor.settings[part];
    if (part === 'appPolicy') settings.appPolicyStatus = donor.settings.appPolicyStatus;
    from[part] = donor.id;
    donors.push(donor);
  }
  for (const [part, keys] of Object.entries(ACCESS_PARTS)) {
    const having = sameClock.filter((c) => c.settings.accessControlSettings?.[keys[0]] !== undefined);
    if (!having.length || !chance(0.35)) continue;
    const donor = pick(having);
    for (const key of keys) {
      if (donor.settings.accessControlSettings[key] !== undefined) settings.accessControlSettings[key] = donor.settings.accessControlSettings[key];
    }
    from[part] = donor.id;
    donors.push(donor);
  }

  // Every app the parts name is installed; the first case to list an app describes it.
  const installedApps = new Map<string, any>();
  for (const donor of donors) for (const app of donor.installedApps) if (!installedApps.has(app.pkg)) installedApps.set(app.pkg, app);
  return {
    seed,
    from,
    clock: { nowMs: base.clock.nowMs, timeZone: compileZone(base) },
    settings: settingsForPlatform(settings, 'android'),
    installedApps: [...installedApps.values()],
    usageSeed: limits.usageSeed,
    usageByPkgMs: limits.usage.appMsByPkg,
    floor: [...new Set(donors.flatMap((donor) => donor.floor))],
  };
}

function compileCase(c: ReturnType<typeof generateCase>) {
  const ruleSet = compileDeviceSettings({
    settings: c.settings,
    nowMs: c.clock.nowMs,
    familyTimeZone: c.clock.timeZone,
    installedApps: c.installedApps.map((app: any) => ({ ...app, platform: 'android' })),
    usageSeed: c.usageSeed,
  });
  const parsed = parseRuleSet(ruleSet, 'android');
  const dateKey = dateKeyInTimeZone(c.clock.nowMs, c.clock.timeZone);
  const decisions = c.installedApps.map(({ pkg }: { pkg: string }) => {
    const d = decide({
      pkgs: [pkg],
      nowMs: c.clock.nowMs,
      dateKey,
      ruleSet: parsed,
      usageByPkgMs: new Map(Object.entries(c.usageByPkgMs as Record<string, number>)),
      floor: new Set(c.floor),
    });
    return { pkg, action: d.action, reason: d.reason, ruleId: d.ruleId, unlockAtMs: d.unlockAtMs };
  });
  return { ...c, dateKey, ruleSet, decisions };
}

describe('generated settings (AND-2)', () => {
  const sources = loadSources();
  const cases = Array.from({ length: CASES }, (_, i) => compileCase(generateCase(i + 1, sources)));
  const file = {
    about: 'Written by tset-sharedlib/tests/generatedSettings.test.ts (UPDATE_GENERATED_SETTINGS=1), never by hand (HAT-737, AND-2).',
    cases,
  };

  it('the file Guard reads is up to date', () => {
    const text = `${JSON.stringify(file, null, 1)}\n`;
    if (process.env.UPDATE_GENERATED_SETTINGS === '1') fs.writeFileSync(FILE, text);
    expect(fs.existsSync(FILE)).toBe(true);
    expect(JSON.parse(fs.readFileSync(FILE, 'utf8'))).toEqual(JSON.parse(text));
  });

  it('every part is combined with others in several cases', () => {
    const parts = ['limits', ...TOP_PARTS, ...Object.keys(ACCESS_PARTS)];
    const together = (part: string) => cases.filter((c) => part in c.from && Object.keys(c.from).length >= 3).length;
    expect(parts.filter((part) => together(part) < 3).map((part) => `${part}: ${together(part)}`)).toEqual([]);
  });

  it('every kind of answer comes up', () => {
    const answers = new Set(cases.flatMap((c) => c.decisions.map((d: any) => d.reason ?? d.action)));
    for (const reason of ['allow', 'budget-exhausted', 'app-blocked', 'family-downtime', 'earn-access', 'block-all', 'checkin']) {
      expect([...answers]).toContain(reason);
    }
  });
});
