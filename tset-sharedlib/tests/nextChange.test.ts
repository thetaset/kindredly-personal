/**
 * When an app's answer could next change (HAT-737, ENG-1b). For every app in the 74 decision cases, on
 * both platforms, and for the 175 cases of the order: the answer is the same at every moment before the
 * next change, idle and in use; and a change found from time used is exact, so a device that arms one
 * timer at it blocks on that millisecond.
 */
import { parseRuleSet, type DeviceRuleSet } from '../src/deviceguard/deviceRuleModel';
import { decideApp } from '../src/engine/decide';
import { nextChangeAtMs, sameAnswer } from '../src/engine/nextChange';
import type { AppQuestion } from '../src/engine/steps';
import { STEP_ORDER } from '../src/engine/stepOrder';
import { STEPS } from '../src/engine/steps';
import { compileDeviceSettings } from '../src/deviceguard/compileDeviceSettings';

const MIN = 60_000;
const compiled = require('../src/deviceguard/fixtures/decision-fixtures.compiled.json');
const stepOrder = require('../src/deviceguard/fixtures/step-order.json');

const map = (o: Record<string, number> | undefined) => new Map(Object.entries(o ?? {}));

/** Every app each case asks about, as a question. */
function questions(): { name: string; q: AppQuestion }[] {
  const out: { name: string; q: AppQuestion }[] = [];
  for (const c of compiled.cases) {
    const ruleSet = parseRuleSet(c.ruleSet, c.platform);
    for (const e of c.expect) {
      out.push({
        name: `${c.id} (${c.platform}) ${e.pkg}`,
        q: {
          pkgs: [e.pkg],
          nowMs: c.nowMs,
          dateKey: c.dateKey,
          ruleSet,
          usageByPkgMs: map(c.usageByPkgMs),
          ...(c.weekUsageByPkgMs ? { weekUsageByPkgMs: map(c.weekUsageByPkgMs) } : {}),
          floor: new Set(c.floor),
          ...(c.otherDevices
            ? { otherDevices: { dateKey: c.otherDevices.dateKey, perRuleMs: map(c.otherDevices.perRuleMs), weekKey: c.otherDevices.weekKey ?? null, perRuleWeekMs: map(c.otherDevices.perRuleWeekMs) } }
            : {}),
        },
      });
    }
  }
  for (const c of stepOrder.cases) {
    const ruleSet: DeviceRuleSet = parseRuleSet(
      compileDeviceSettings({ settings: c.settings, nowMs: c.clock.nowMs, familyTimeZone: c.clock.timeZone, installedApps: c.installedApps, usageSeed: { perRuleUsedMs: {} } }),
      'android',
    );
    out.push({
      name: `order: ${c.on.join(' + ')}`,
      q: { pkgs: [c.decision.pkg], nowMs: c.clock.nowMs, dateKey: c.dateKey, ruleSet, usageByPkgMs: map(c.usageByPkgMs), floor: new Set(c.floor) },
    });
  }
  return out;
}

/** The question `ms` later, the app's time grown by as much when in use: what `nextChangeAtMs` assumes. */
function later(q: AppQuestion, ms: number, inUse: boolean): AppQuestion {
  if (!inUse) return { ...q, nowMs: q.nowMs + ms };
  const grow = (m: Map<string, number>) => new Map([...m, [q.pkgs[0], (m.get(q.pkgs[0]) ?? 0) + ms]]);
  return { ...q, nowMs: q.nowMs + ms, usageByPkgMs: grow(q.usageByPkgMs), ...(q.weekUsageByPkgMs ? { weekUsageByPkgMs: grow(q.weekUsageByPkgMs) } : {}) };
}

describe('when an answer could next change (ENG-1b)', () => {
  const all = questions();

  it('asks about every app in the decision cases and the order cases', () => {
    expect(all.length).toBeGreaterThan(400);
  });

  for (const inUse of [false, true]) {
    it(`${inUse ? 'in use' : 'idle'}: the answer holds at every minute before the next change and the millisecond before it`, () => {
      const late: string[] = [];
      for (const { name, q } of all) {
        const now = decideApp(q);
        const next = nextChangeAtMs(q, { inUse });
        // Nothing can change it: a day and a week later it is the same.
        const until = next ?? q.nowMs + 8 * 24 * 60 * MIN;
        const checks = [];
        for (let ms = MIN; q.nowMs + ms < until; ms += next === null ? 6 * 60 * MIN : MIN) checks.push(ms);
        checks.push(until - q.nowMs - 1);
        for (const ms of checks) {
          if (ms > 0 && !sameAnswer(now, decideApp(later(q, ms, inUse)))) {
            late.push(`${name}: changed ${Math.round(ms / 1000)} s on, the next change given was ${next === null ? 'never' : `${Math.round((next - q.nowMs) / 1000)} s`}`);
            break;
          }
        }
      }
      expect(late).toEqual([]);
    });
  }

  it('in use, a change from time used is exact: different on that millisecond', () => {
    let fromTime = 0;
    const loose: string[] = [];
    for (const { name, q } of all) {
      const next = nextChangeAtMs(q, { inUse: true });
      const clockMs = Math.min(...STEP_ORDER.flatMap((step) => STEPS[step].changesAt(q)));
      if (next === null || next >= clockMs) continue;
      fromTime++;
      if (sameAnswer(decideApp(q), decideApp(later(q, next - q.nowMs, true)))) loose.push(name);
    }
    expect(loose).toEqual([]);
    // Enough of them run out by being used to mean something.
    expect(fromTime).toBeGreaterThan(20);
  });

  it('a game with 30 of its 60 minutes left runs out 30 minutes on in use, and idle waits for midnight', () => {
    const c = stepOrder.cases.find((x: any) => x.on.join() === 'time-limits');
    const ruleSet = parseRuleSet(compileDeviceSettings({ settings: c.settings, nowMs: c.clock.nowMs, familyTimeZone: c.clock.timeZone, installedApps: c.installedApps, usageSeed: { perRuleUsedMs: {} } }), 'android');
    const q: AppQuestion = { pkgs: [c.decision.pkg], nowMs: c.clock.nowMs, dateKey: c.dateKey, ruleSet, usageByPkgMs: map({ [c.decision.pkg]: 30 * MIN }), floor: new Set() };
    expect(nextChangeAtMs(q, { inUse: true })).toBe(q.nowMs + 30 * MIN);
    // 10:00 in Los Angeles: midnight is 14 hours on.
    expect(nextChangeAtMs(q, { inUse: false })).toBe(q.nowMs + 14 * 60 * MIN);
  });
});
