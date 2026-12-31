/**
 * The next moment a verdict could change with nobody touching anything (HAT-292).
 *
 * While no one is at the keyboard the app in front stays the same and no time is counted, so the
 * only things that can turn "allowed" into "blocked" are the clock and the network: Family Downtime
 * starting or ending, a schedule window opening or closing, a pause, a guardian's yes or extra time
 * running out, an Earn access rule holding again or opening on a day it does not apply, and the
 * family's day turning. The network arrives as an event of its own. This gives the clock's next
 * moment, so an idle Companion can sleep until then instead of asking every 30 seconds what is in
 * front.
 *
 * Every time here is on the ruleset's clock (the server's, as `decide()` reads it). Pure.
 *
 * Shared by the computer Companion and the iPhone Companion, which runs it in JavaScriptCore
 * (IOSC-3); the computer Companion's `src/rules/` re-exports it.
 */
import { startOfNextLocalDay } from './ruleEvaluator'
import { scheduleEdgesMs } from '../engine/timeLimits'
import type { DeviceRuleSet } from './deviceRuleModel'

/**
 * The earliest moment after `nowMs` at which a rule starts or stops applying, or null when none is
 * known. `recompileAtMs` is the compiled ruleset's own expiry (`CompiledState.nextRecompileAtMs`),
 * which covers extra time and other limits that end at a set time.
 */
export function nextRuleChangeAtMs(
  ruleSet: DeviceRuleSet | null | undefined,
  nowMs: number,
  recompileAtMs?: number | null,
): number | null {
  if (!ruleSet) return null
  const candidates: number[] = []
  const add = (ms: number | null | undefined) => {
    if (typeof ms === 'number' && Number.isFinite(ms) && ms > nowMs) candidates.push(ms)
  }

  add(recompileAtMs)
  const tz = ruleSet.tzOffsetMinutes
  // The family's day turning resets every budget and can change which schedule applies.
  add(startOfNextLocalDay(nowMs, tz))

  const downtime = ruleSet.familyDowntime
  if (downtime) {
    for (const interval of downtime.intervals) {
      add(interval.startMs)
      add(interval.endMs)
    }
    add(downtime.horizonEndMs)
  }

  const pause = ruleSet.restrictionsPause
  if (pause && pause.untilMs > 0) add(pause.untilMs)

  for (const grant of ruleSet.appGrants || []) add(grant.until)

  // An Earn access rule opening for a day it does not apply, or holding again at the family's midnight.
  for (const hold of ruleSet.earnAccessHolds || []) {
    for (const interval of hold.open || []) {
      add(interval.startMs)
      add(interval.endMs)
    }
  }

  // Schedule windows: every edge from yesterday to tomorrow.
  for (const rule of ruleSet.rules) for (const edge of scheduleEdgesMs(rule, nowMs, tz)) add(edge)

  return candidates.length ? Math.min(...candidates) : null
}
