/**
 * What a child may know about their own day, computed from the ruleset that actually blocks them.
 *
 * ## Why not reuse the webapp's usage panel
 *
 * Because the number would be a different number. The webapp's `UsageSummarySimple` is built on
 * `UsageStatus`, which the extension derives from the activity log and the account's limits. This
 * process has neither: no account, no library, no activity log. What it has is the compiled
 * ruleset and its own session store — and those are precisely what `decide()` consults when it
 * puts a block on screen.
 *
 * Deriving this from anything else would let the Companion tell a child they have twenty minutes
 * left and then shield them anyway, which is worse than saying nothing at all. So the arithmetic
 * below is `budgetBlocks`', deliberately, down to the stale-seed rule.
 *
 * ## What it deliberately does not do
 *
 * No countdown, no "time remaining" that ticks. `nowMs` is injected and read once by the caller;
 * a live clock turns this into something to sit and watch, which is the pattern kids most reliably
 * game and the reason the block window has never had one either.
 *
 * Pure, so a child's own screen can be a fixture rather than something you need a Mac and an
 * afternoon of Steam to exercise.
 *
 * Shared by the computer Companion and the iPhone Companion, which runs it in JavaScriptCore
 * (IOSC-3); the computer Companion's `src/rules/` re-exports it.
 */
import { dayMeasure, dayOfWeek, weekUsedMs, type OtherDevicesUsage } from './ruleEvaluator'
import { countedUsage, earnAccessHoldingAt, restrictionsPauseActiveAt, type DeviceRule, type DeviceRuleSet } from './deviceRuleModel'

export type TimeLeftRow = {
  ruleId: string
  /** The rule's name, except for the overall allowance — see `coversEverything`. */
  label: string
  /** This is the child's whole allowance rather than a limit on one kind of thing. */
  coversEverything: boolean
  usedMs: number
  budgetMs: number
  /** Never negative: "minus six minutes" is not a thing a child can act on. */
  leftMs: number
  state: 'roomy' | 'low' | 'none'
  /**
   * The weekly total is what is left (HAT-1086): it runs out before today's amount, or today has
   * none. `usedMs` and `budgetMs` are then the week's. Absent otherwise.
   */
  weekly?: boolean
}

/** Below this, the row stops being reassuring and starts being a heads-up. */
export const LOW_REMAINING_MS = 15 * 60_000

/**
 * Today's rows, most-constrained first.
 *
 * Rules with no budget today are omitted entirely rather than shown as unlimited: "no limit" is
 * not news, and a list padded with it buries the one line that matters. A rule with a weekly total
 * (HAT-1086) has one every day, and shows whichever of the day and the week runs out first.
 *
 * None while "Pause all restrictions" is on, which lifts every time limit in `decide()`, and none
 * for a rule whose every app Earn access is holding: `decide()` blocks those before any time limit,
 * so "Games 1h left" beside a locked Games was a promise the block screen broke (CMP-129).
 */
export function timeLeftToday(input: {
  ruleSet: DeviceRuleSet | null
  usageByPkgMs: Map<string, number>
  /** This device's app time since Monday, today's included, as `decide` takes it. */
  weekUsageByPkgMs?: Map<string, number>
  /** The child's other devices' app time (DCP-27), as `decide` takes it. */
  otherDevices?: OtherDevicesUsage | null
  dateKey: string
  nowMs: number
}): TimeLeftRow[] {
  const ruleSet = input.ruleSet
  if (!ruleSet || restrictionsPauseActiveAt(ruleSet.restrictionsPause, input.nowMs)) return []
  const dow = dayOfWeek(input.nowMs, ruleSet.tzOffsetMinutes)
  // Always allowed apps spend no budget, as in `decide` (HAT-152).
  const usageByPkgMs = countedUsage(input.usageByPkgMs, ruleSet)
  const weekUsageByPkgMs = input.weekUsageByPkgMs ? countedUsage(input.weekUsageByPkgMs, ruleSet) : usageByPkgMs

  const rows: TimeLeftRow[] = []
  const usage = { dateKey: input.dateKey, nowMs: input.nowMs, usageByPkgMs, weekUsageByPkgMs, others: input.otherDevices }
  for (const rule of ruleSet.rules) {
    // A rule that reaches this device only for the time it shares with another (HAT-1389) has no
    // app here to spend it: not a row.
    if (rule.appIds !== null && rule.appIds.size === 0) continue
    const weeklyMs = rule.weeklyBudgetMs ?? null
    // `decide`'s own arithmetic (`dayMeasure`), so this screen and the block agree: a seed from
    // another day (or week) is stale and must not count, or a child sees yesterday's spend deducted
    // this morning. Games measures against Entertainment's whole day too, and Edu-tainment's day is
    // its own budget then what is left of Entertainment's (HAT-1389).
    const day = dayMeasure(rule, dow, ruleSet, usage)
    if (!day && weeklyMs === null) continue // unlimited today — not news
    if (heldByEarnAccess(rule, ruleSet, input.nowMs)) continue

    const week = weeklyMs === null ? null : { usedMs: weekUsedMs(rule, input.nowMs, ruleSet, weekUsageByPkgMs, input.otherDevices), budgetMs: weeklyMs }
    const left = (part: { usedMs: number; budgetMs: number }) => part.budgetMs - part.usedMs
    const limiting = !day ? week! : !week ? day : left(week) < left(day) ? week : day

    const leftMs = Math.max(0, left(limiting))
    rows.push({
      ruleId: rule.ruleId,
      // The overall rule's stored name is the internal "All Content" — fine in a parent's settings
      // list, wrong on a screen written for the child it is about.
      label: rule.coversEverything ? 'Screen time' : rule.name,
      coversEverything: rule.coversEverything,
      usedMs: limiting.usedMs,
      budgetMs: limiting.budgetMs,
      leftMs,
      state: leftMs <= 0 ? 'none' : leftMs <= LOW_REMAINING_MS ? 'low' : 'roomy',
      ...(limiting === week ? { weekly: true } : {}),
    })
  }

  // Least time first: the row a child needs is the one about to run out, not the one alphabetically
  // first. The overall allowance breaks ties downward — it is the ceiling on everything else.
  return rows.sort((a, b) => a.leftMs - b.leftMs || Number(b.coversEverything) - Number(a.coversEverything))
}

/**
 * Every app the rule covers is behind an Earn access rule that holds now, so none of its time can
 * be spent. The overall allowance (every app) never is: Earn access names apps, not all of them.
 */
function heldByEarnAccess(rule: DeviceRule, ruleSet: DeviceRuleSet, nowMs: number): boolean {
  if (!rule.appIds?.size) return false
  const holding = (ruleSet.earnAccessHolds ?? []).filter((hold) => earnAccessHoldingAt(hold, nowMs))
  if (!holding.length) return false
  return [...rule.appIds].every((pkg) => holding.some((hold) => hold.appIds.has(pkg)))
}

/**
 * "1h 20m left", "20m left", "none left".
 *
 * Re-exported rather than defined here. It used to live in this file, and a near-identical copy
 * lived in `CompanionMe.vue` with a comment saying it "mirrors" this one — because the two surfaces
 * are in different packages and a Vue file cannot import from `tset-electron`. A comment promising
 * two functions agree is not a guarantee that they do. It is now one function in
 * `tset-sharedlib/restrictions/deviceBlockCopy`, which both packages already import.
 */
export { formatTimeLeftLine } from '../restrictions/deviceBlockCopy'
