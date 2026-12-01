/**
 * Reading the shared decision fixtures' sources (DCP-6), for the tests that compile them: the compiled
 * file's (`deviceDecisionFixtures.test.ts`) and the iPhone plan's (`iosPlan.test.ts`).
 */
import * as fs from 'fs';
import * as path from 'path';

export const FIXTURE_DIR = path.resolve(__dirname, '../src/deviceguard/fixtures');
export const SOURCE_DIR = path.join(FIXTURE_DIR, 'decisions');
export const COMPILED_PATH = path.join(FIXTURE_DIR, 'decision-fixtures.compiled.json');

export function loadSources(): any[] {
  return fs
    .readdirSync(SOURCE_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, f), 'utf8')));
}

/**
 * The Apps page keys a per-app policy entry by `policyKeyFor(app)`: the bare id on Android,
 * `<platform>:<id>` on a Mac or an iPhone. Sources use the Android key; this gives the other
 * compiles the key their Apps page would have written.
 */
export function settingsForPlatform(settings: any, platform: 'android' | 'macos' | 'ios') {
  // Always allowed app ids are stored `<platform>:<id>`; sources write the bare id, and each platform
  // gets its own prefix, which its evaluator strips (HAT-152).
  if (Array.isArray(settings.alwaysAllowAppIds)) {
    settings = {
      ...settings,
      alwaysAllowAppIds: settings.alwaysAllowAppIds.map((id: string) => (id.includes(':') ? id : `${platform}:${id}`)),
    };
  }
  // A guardian's grants name apps the same way (HAT-178).
  if (Array.isArray(settings.appGrants)) {
    settings = {
      ...settings,
      appGrants: settings.appGrants.map((g: {appId: string; until: number}) => ({
        ...g,
        appId: g.appId.includes(':') ? g.appId : `${platform}:${g.appId}`,
      })),
    };
  }
  if (platform === 'android' || !settings.appPolicy) return settings;
  const entries: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(settings.appPolicy.entries || {})) {
    entries[key.includes(':') ? key : `${platform}:${key}`] = entry;
  }
  // Apps marked seen are keyed by app id (NAP-6): the Android one in a source, this platform's here.
  const seenApps = settings.appPolicy.seenApps
    ? Object.fromEntries(Object.entries(settings.appPolicy.seenApps).map(([id, at]) => [id.replace(/^android:/, `${platform}:`), at]))
    : undefined;
  return { ...settings, appPolicy: { ...settings.appPolicy, entries, ...(seenApps ? { seenApps } : {}) } };
}

/**
 * The zone a case compiles in: the family's, or the device's own when the family has none, as Guard
 * falls back to the phone's zone (`GuardRuleCompile.zoneFor`) and the browser to the device clock.
 */
export function compileZone(c: any): string {
  return c.clock.familyTimeZone ?? c.clock.deviceTimeZone;
}

/**
 * When the device decides. A case compiles at `clock.nowMs`; one with `clock.decideAtMs` decides then,
 * on the ruleset compiled earlier, as a device with no settings of its own to recompile from does
 * (EA-15). Guard's native compile still compiles at `clock.nowMs`.
 */
export function decideAtMs(c: any): number {
  return typeof c.clock.decideAtMs === 'number' ? c.clock.decideAtMs : c.clock.nowMs;
}
