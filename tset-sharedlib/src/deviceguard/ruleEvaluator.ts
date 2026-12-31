/**
 * Pure, deterministic decision for a single foreground app. No Electron, no filesystem, no clock of
 * its own — the caller feeds it a pre-fetched usage map and the anti-brick floor, so every
 * schedule/budget/day combination is a fixture rather than a manual test on a real Mac.
 *
 * Port of Android's `rules/RuleEvaluator.kt`. Since ENG-1 (HAT-737) it is the engine's answer
 * (`engine/decide.ts`) without its explanation: the steps and their one order live in `src/engine`,
 * with the family's calendar (`engine/calendar.ts`) and the time limits (`engine/timeLimits.ts`),
 * which this file re-exports so its importers are unchanged.
 *
 * Shared by the computer Companion and the iPhone Companion, which runs it in JavaScriptCore
 * (IOSC-3); the computer Companion's `src/rules/` re-exports it.
 */
import { decideApp } from '../engine/decide'
import type { Answer, Decision } from '../engine/answer'
import type { AppQuestion } from '../engine/steps'

export { ALLOW, type Answer, type BlockReason, type Decision } from '../engine/answer'
export type { StepId } from '../engine/stepOrder'
export {
  dayOfWeek,
  localDayKey,
  localWeekKey,
  minuteOfDay,
  startOfLocalDay,
  startOfLocalWeek,
  startOfNextLocalDay,
  startOfNextLocalWeek,
} from '../engine/calendar'
export {
  appUsedMs,
  dayMeasure,
  dayTotalMs,
  dayUsedMs,
  nextScheduleOpenMs,
  weekUsedMs,
  type OtherDevicesUsage,
  type RuleUsage,
} from '../engine/timeLimits'

/** What a device does with the app in front now: allow, warn or block, and why. See `AppQuestion`. */
export function decide(input: AppQuestion): Decision {
  const { decidedBy, steps, ...decision } = decideApp(input)
  return decision
}

/**
 * The same decision with the step that decided it (`decidedBy`) and every step's opinion, for a caller
 * that asks: a Companion's test build reports the step with what it shows (HAT-1501, TST-4).
 */
export function decideWithSteps(input: AppQuestion): Answer {
  return decideApp(input)
}
