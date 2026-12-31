/**
 * Time limits and allowed hours (HAT-737, ENG-1): how much of a rule's day and week is used, whether
 * it blocks now, which blocking rule names the block, and when it lifts. Moved unchanged from the
 * device decision (`deviceguard/ruleEvaluator.ts`, which re-exports it); the time-limits step
 * (`steps.ts`) runs it. Faithful to the browser engine's semantics
 * (UsageSummaryCache.buildUsageSummary):
 *   - a rule's `timeRanges` are ALLOWED windows — outside them the rule blocks;
 *   - `dailyBudgetMsByDow[dow]` is the day's budget — usage >= budget blocks;
 *   - combined web+app budgets start from `usageSeed` (today's web usage);
 *   - a rule imposes no constraint on a day it has neither a budget nor an applicable window;
 *   - a weekly total (`weeklyBudgetMs`, HAT-1086) limits every day beside it: the seed's week plus
 *     this device's app time since Monday reaching it blocks until next Monday.
 */
import { DeviceRule, DeviceRuleSet, rangeContains, ruleAction, ruleAppliesTo } from '../deviceguard/deviceRuleModel'
import type { BlockReason, Decision } from './answer'
import { dayOfWeek, localWeekKey, minuteOfDay, startOfNextLocalDay, startOfNextLocalWeek } from './calendar'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * DCP-27: the child's other devices' app time per limit, added up from their latest reports
 * (`upload/usageShare.ts`). Counted only while its day, or its week, is this one, as the seed is.
 * Never web time: that is the seed's, so nothing is counted twice.
 */
export type OtherDevicesUsage = {
  dateKey: string
  perRuleMs: Map<string, number>
  weekKey: string | null
  perRuleWeekMs: Map<string, number>
}

function othersDayMs(rule: DeviceRule, dateKey: string, others: OtherDevicesUsage | null | undefined): number {
  return others && others.dateKey === dateKey ? others.perRuleMs.get(rule.ruleId) ?? 0 : 0
}

function othersWeekMs(rule: DeviceRule, weekKey: string, others: OtherDevicesUsage | null | undefined): number {
  return others && others.weekKey === weekKey ? others.perRuleWeekMs.get(rule.ruleId) ?? 0 : 0
}

/**
 * This device's app time on the rule's apps, and on the apps that only count toward it
 * (`countAlsoAppIds`, HAT-1389): what is shared with the child's other devices, and never any time
 * spilled into it from another rule, which each device works out from its own totals.
 */
export function appUsedMs(rule: DeviceRule, usageByPkgMs: Map<string, number>): number {
  if (rule.appIds === null) return [...usageByPkgMs.values()].reduce((sum, ms) => sum + ms, 0)
  const counted = rule.countAlsoAppIds?.size ? new Set([...rule.appIds, ...rule.countAlsoAppIds]) : rule.appIds
  return [...counted].reduce((sum, id) => sum + (usageByPkgMs.get(id) ?? 0), 0)
}

/**
 * Today's time on the rule: today's web time from the seed, the child's other devices' app time
 * (DCP-27), then this device's own app time.
 */
export function dayUsedMs(
  rule: DeviceRule,
  dateKey: string,
  ruleSet: DeviceRuleSet,
  usageByPkgMs: Map<string, number>,
  others?: OtherDevicesUsage | null,
): number {
  // A seed from a different day is stale and must not count against today.
  const seed = ruleSet.usageSeedDateKey === dateKey ? ruleSet.usageSeedPerRuleMs.get(rule.ruleId) ?? 0 : 0
  return seed + othersDayMs(rule, dateKey, others) + appUsedMs(rule, usageByPkgMs)
}

/**
 * This family week's time on the rule (HAT-1086): the week's web time from the seed, counted only
 * while its week is this one, then this device's own app time since Monday. The seed is web-only,
 * so nothing is counted twice.
 */
export function weekUsedMs(
  rule: DeviceRule,
  nowMs: number,
  ruleSet: DeviceRuleSet,
  weekUsageByPkgMs: Map<string, number>,
  others?: OtherDevicesUsage | null,
): number {
  const thisWeek = localWeekKey(nowMs, ruleSet.tzOffsetMinutes)
  const weekKey = ruleSet.usageSeedWeekKey
  const seed = weekKey && weekKey === thisWeek
    ? ruleSet.usageSeedPerRuleWeekMs?.get(rule.ruleId) ?? 0
    : 0
  return seed + othersWeekMs(rule, thisWeek, others) + appUsedMs(rule, weekUsageByPkgMs)
}

/** Blocks when today has an applicable allowed-window and now falls outside all of them. */
function scheduleBlocks(rule: DeviceRule, dow: number, minute: number): boolean {
  const rangesToday = rule.schedule.filter((w) => w.daysOfWeek.has(dow)).flatMap((w) => w.timeRanges)
  if (!rangesToday.length) return false // no schedule constraint today
  return !rangesToday.some((r) => rangeContains(r, minute))
}

/**
 * Today's whole time on the rule (HAT-1389): its own (`dayUsedMs`), and what each rule that spills
 * into it has used past that rule's own budget today. The same sums as the browser's
 * `UsageSummaryCache` and Guard's `RuleEvaluator.kt`.
 */
export function dayTotalMs(rule: DeviceRule, dow: number, ruleSet: DeviceRuleSet, dateKey: string, usageByPkgMs: Map<string, number>, others?: OtherDevicesUsage | null): number {
  let total = dayUsedMs(rule, dateKey, ruleSet, usageByPkgMs, others)
  for (const source of ruleSet.rules) {
    if (source.spillIntoRuleId !== rule.ruleId || source.ruleId === rule.ruleId) continue
    const own = source.dailyBudgetMsByDow.get(dow)
    // Blocked (no time) is blocked: only a budget of its own goes on into another rule's.
    if (own === undefined || own <= 0) continue
    total += Math.max(0, dayUsedMs(source, dateKey, ruleSet, usageByPkgMs, others) - own)
  }
  return total
}

/**
 * A rule's day as its budget measures it, or null with no budget today (HAT-1389). `usedMs` meets
 * `budgetMs` exactly when the day is used up; `timeLeftToday` reads the same two numbers.
 * - Games with `budgetFromRuleId` use that rule's time first, then their own: they stop once their
 *   own time meets their amount, or that rule's whole day meets the larger of the two amounts. With
 *   no more than that rule's amount they have no time of their own, as Games with no exception.
 * - Edu-tainment with `spillIntoRuleId` goes on past its own budget in what is left of that rule's
 *   day: while that rule has a daily budget and its week is not used up. With neither a daily budget
 *   nor a weekly total that rule has no end today, and nor does Edu-tainment; with a weekly total
 *   alone there is no day's time to go on in. Blocked (a budget of 0) never goes on.
 */
export function dayMeasure(rule: DeviceRule, dow: number, ruleSet: DeviceRuleSet, usage: RuleUsage): { usedMs: number; budgetMs: number } | null {
  const budgetMs = rule.dailyBudgetMsByDow.get(dow)
  if (budgetMs === undefined) return null // unlimited today
  const byId = (id: string | null | undefined) => (id ? ruleSet.rules.find((r) => r.ruleId === id) ?? null : null)
  const total = (r: DeviceRule) => dayTotalMs(r, dow, ruleSet, usage.dateKey, usage.usageByPkgMs, usage.others)
  let usedMs = total(rule)
  const from = byId(rule.budgetFromRuleId)
  const fromBudgetMs = from?.dailyBudgetMsByDow.get(dow)
  if (from && fromBudgetMs !== undefined) usedMs = Math.max(usedMs, total(from) - Math.max(0, fromBudgetMs - budgetMs))
  const into = budgetMs > 0 ? byId(rule.spillIntoRuleId) : null
  if (!into || weekBlocks(into, ruleSet, usage)) return { usedMs, budgetMs }
  const intoBudgetMs = into.dailyBudgetMsByDow.get(dow)
  if (intoBudgetMs === undefined) return into.weeklyBudgetMs === null || into.weeklyBudgetMs === undefined ? null : { usedMs, budgetMs }
  return { usedMs, budgetMs: usedMs + Math.max(0, budgetMs - usedMs) + Math.max(0, intoBudgetMs - total(into)) }
}

/** Blocks when today has a budget and the rule's day, as `dayMeasure` measures it, is used up. */
function budgetBlocks(rule: DeviceRule, dow: number, ruleSet: DeviceRuleSet, usage: RuleUsage): boolean {
  const day = dayMeasure(rule, dow, ruleSet, usage)
  return !!day && day.usedMs >= day.budgetMs
}

/** Blocks when the rule has a weekly total and this week's time has met it, whatever day it is. */
function weekBlocks(rule: DeviceRule, ruleSet: DeviceRuleSet, usage: RuleUsage): boolean {
  const weeklyMs = rule.weeklyBudgetMs
  if (weeklyMs === null || weeklyMs === undefined) return false
  return weekUsedMs(rule, usage.nowMs, ruleSet, usage.weekUsageByPkgMs, usage.others) >= weeklyMs
}

type RuleBlock = { reason: BlockReason; budgetBlocked: boolean; weekBlocked: boolean }

export type RuleUsage = {
  dateKey: string
  nowMs: number
  usageByPkgMs: Map<string, number>
  weekUsageByPkgMs: Map<string, number>
  others?: OtherDevicesUsage | null
}

/** Null when the rule imposes no constraint right now. */
function evaluateRule(rule: DeviceRule, dow: number, minute: number, ruleSet: DeviceRuleSet, usage: RuleUsage): RuleBlock | null {
  const outsideWindow = scheduleBlocks(rule, dow, minute)
  const budgetBlocked = budgetBlocks(rule, dow, ruleSet, usage)
  const weekBlocked = weekBlocks(rule, ruleSet, usage)
  if (!outsideWindow && !budgetBlocked && !weekBlocked) return null
  // A window gives the child a concrete time, so it wins the message when both apply; the budget
  // still feeds the unlock calculation via budgetBlocked. A weekly total of 0 is no time all week,
  // which, like a day's 0, has no time to promise.
  const reason: BlockReason = outsideWindow
    ? 'outside-schedule'
    : rule.dailyBudgetMsByDow.get(dow) === 0 || (weekBlocked && rule.weeklyBudgetMs === 0)
      ? 'always-blocked'
      : 'budget-exhausted'
  return { reason, budgetBlocked, weekBlocked }
}

/**
 * First instant at or after `fromMs` that the rule's schedule permits. Scans a week; a schedule with
 * no opening in that span returns null rather than a misleading date. A later opening is the start of
 * its minute: asked at 10:59:15 for an 11:00 window, 11:00:00, not 11:00:15 (HAT-737, finding 4).
 */
export function nextScheduleOpenMs(rule: DeviceRule, fromMs: number, tz: number): number | null {
  if (!rule.schedule.length) return fromMs
  let cursor = fromMs
  for (let i = 0; i < 8; i++) {
    const dow = dayOfWeek(cursor, tz)
    const minute = minuteOfDay(cursor, tz)
    const ranges = rule.schedule.filter((w) => w.daysOfWeek.has(dow)).flatMap((w) => w.timeRanges)
    // No window on this day means no constraint on this day (matching scheduleBlocks).
    if (!ranges.length) return cursor
    if (ranges.some((r) => rangeContains(r, minute))) return cursor
    const laterStarts = ranges.map((r) => r.startMin).filter((start) => start > minute)
    // From the start of this minute: `minute` is whole, `cursor` may carry seconds.
    if (laterStarts.length) return Math.floor(cursor / 60_000) * 60_000 + (Math.min(...laterStarts) - minute) * 60_000
    cursor = startOfNextLocalDay(cursor, tz)
  }
  return null
}

/**
 * Every edge of the rule's allowed hours from yesterday to tomorrow, on the ruleset's clock. Yesterday
 * for a window that runs past midnight into today; tomorrow is as far ahead as matters, since the next
 * midnight caps any wait anyway.
 */
export function scheduleEdgesMs(rule: DeviceRule, nowMs: number, tz: number): number[] {
  const edges: number[] = []
  const todayStart = startOfNextLocalDay(nowMs, tz) - DAY_MS
  for (let day = -1; day < 2; day++) {
    const dayStart = todayStart + day * DAY_MS
    // Midday, so a daylight-saving shift cannot put the weekday on the wrong side of midnight.
    const dow = dayOfWeek(dayStart + DAY_MS / 2, tz)
    for (const window of rule.schedule) {
      if (!window.daysOfWeek.has(dow)) continue
      for (const range of window.timeRanges) {
        edges.push(dayStart + range.startMin * 60_000)
        // A range that wraps midnight ends the next day.
        edges.push(dayStart + (range.endMin <= range.startMin ? range.endMin + 1440 : range.endMin) * 60_000)
      }
    }
  }
  return edges
}

/** Which of two blocking rules names the block: the overall allowance, then the lower priority index. */
function winsOver(rule: DeviceRule, winner: DeviceRule): boolean {
  if (rule.coversEverything !== winner.coversEverything) return rule.coversEverything
  return rule.priority < winner.priority
}

/**
 * When the block lifts. An exhausted budget resets at local midnight, a used-up weekly total at next
 * Monday's (HAT-1086); a schedule lifts at its next opening. When both apply we look for the next
 * opening at or after the reset, so we never promise a time the schedule would still refuse.
 */
function unlockAtMs(rule: DeviceRule, nowMs: number, tz: number, block: RuleBlock): number | null {
  // A zero budget resets to zero, so there is no honest time to give.
  if (block.reason === 'always-blocked') return null
  const base = block.weekBlocked
    ? startOfNextLocalWeek(nowMs, tz)
    : block.budgetBlocked ? startOfNextLocalDay(nowMs, tz) : nowMs
  return nextScheduleOpenMs(rule, base, tz)
}

/**
 * The time limits' answer for an app, or null when none of the limits it counts toward blocks now.
 * `usage` is already counted (`countedUsage`): Always allowed apps spend no budget.
 */
export function timeLimitDecision(pkgs: string[], ruleSet: DeviceRuleSet, usage: RuleUsage): Decision | null {
  const { nowMs } = usage
  // Derive the weekday/clock from the ruleset's tz offset rather than the machine's own timezone: a
  // child changing the system clock must not be able to slide out of a schedule window. Pure
  // arithmetic, so this is also deterministic under test.
  const dow = dayOfWeek(nowMs, ruleSet.tzOffsetMinutes)
  const minute = minuteOfDay(nowMs, ruleSet.tzOffsetMinutes)

  // The overall allowance wins the reported name whenever it blocks (HAT-1403): while it does, no
  // other rule's time matters, and "No Games until 16:00" over a spent screen time was a time that
  // never came. Then the lowest priority index. All rules share one mode, so the action is uniform
  // across whichever rules block. Guard's `RuleEvaluator.kt` picks the same way.
  let winner: DeviceRule | null = null
  let winningBlock: RuleBlock | null = null
  for (const rule of ruleSet.rules) {
    if (!pkgs.some((pkg) => ruleAppliesTo(rule, pkg))) continue
    const block = evaluateRule(rule, dow, minute, ruleSet, usage)
    if (!block) continue
    if (!winner || winsOver(rule, winner)) {
      winner = rule
      winningBlock = block
    }
  }
  if (!winner || !winningBlock) return null

  return {
    action: ruleAction(winner),
    ruleName: winner.name,
    ruleId: winner.ruleId,
    coversEverything: winner.coversEverything,
    reason: winningBlock.reason,
    unlockAtMs: unlockAtMs(winner, nowMs, ruleSet.tzOffsetMinutes, winningBlock),
  }
}
