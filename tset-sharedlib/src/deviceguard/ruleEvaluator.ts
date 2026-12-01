/**
 * Pure, deterministic decision for a single foreground app. No Electron, no filesystem, no clock of
 * its own — the caller feeds it a pre-fetched usage map and the anti-brick floor, so every
 * schedule/budget/day combination is a fixture rather than a manual test on a real Mac.
 *
 * Port of Android's `rules/RuleEvaluator.kt`. Faithful to the browser engine's semantics
 * (UsageSummaryCache.buildUsageSummary):
 *   - a rule's `timeRanges` are ALLOWED windows — outside them the rule blocks;
 *   - `dailyBudgetMsByDow[dow]` is the day's budget — usage >= budget blocks;
 *   - combined web+app budgets start from `usageSeed` (today's web usage);
 *   - a rule imposes no constraint on a day it has neither a budget nor an applicable window;
 *   - a weekly total (`weeklyBudgetMs`, HAT-1086) limits every day beside it: the seed's week plus
 *     this device's app time since Monday reaching it blocks until next Monday.
 *
 * Shared by the computer Companion and the iPhone Companion, which runs it in JavaScriptCore
 * (IOSC-3); the computer Companion's `src/rules/` re-exports it.
 */
import {
  DeviceRule,
  DeviceRuleSet,
  RuleAction,
  countedUsage,
  downtimeActiveAt,
  blockAllActiveAt,
  checkinHoldingAt,
  earnAccessHoldingAt,
  grantedPkgsAt,
  restrictionsPauseActiveAt,
  ruleAction,
  ruleAppliesTo,
  rangeContains,
} from './deviceRuleModel'
import type { DeviceBlockReason } from '../restrictions/deviceBlockCopy'

/**
 * Why a rule is blocking, so the block window can say something true instead of just "blocked".
 *
 * An alias, not a copy. These values leave this process — the block window hands them to the web
 * block page as a `blockReason` query parameter — so the definition lives where both sides can
 * read it. When they were two separate unions, the web page had no idea what `budget-exhausted`
 * meant and printed it at a child verbatim.
 */
export type BlockReason = DeviceBlockReason

export type Decision = {
  action: RuleAction
  ruleName: string | null
  /**
   * The winning rule's id, or null when no rule decided this (an outright protection, an
   * unprotected browser, or an allow).
   *
   * Only the shield uses it, and only to LEAVE SOMETHING OUT: `timeLeft.ts` returns a row per rule
   * with a budget today, and the rule that is doing the blocking is already the headline. Without
   * an id to match on, "Games — none left" gets printed underneath "Your time for Games is used
   * up". Matched on id rather than name because two rules may share a name.
   */
  ruleId: string | null
  /** The winning rule is the overall allowance — say so plainly, don't name it. */
  coversEverything: boolean
  reason: BlockReason | null
  /**
   * Wall-clock (on the same skew-adjusted scale as `nowMs`) when this block lifts, or null when
   * there is nothing honest to promise — an all-day block, or a schedule with no opening this week.
   */
  unlockAtMs: number | null
  /** The person's Blocked message, for a Family Downtime block window. */
  note?: string | null
  /** For `app-blocked`: the App controls category that turned it off, for the block screen (HAT-1348). */
  appCategory?: string | null
}

export const ALLOW: Decision = { action: 'allow', ruleName: null, ruleId: null, coversEverything: false, reason: null, unlockAtMs: null }

const DAY_MS = 24 * 60 * 60 * 1000

/** Local midnight following `nowMs`, expressed on the same absolute scale. */
export function startOfNextLocalDay(nowMs: number, tzOffsetMinutes: number): number {
  const localMs = nowMs + tzOffsetMinutes * 60_000
  return (Math.floor(localMs / DAY_MS) + 1) * DAY_MS - tzOffsetMinutes * 60_000
}

/** 00:00 of the day `nowMs` falls in, in the ruleset's timezone: the family's day. */
export function startOfLocalDay(nowMs: number, tzOffsetMinutes: number): number {
  return startOfNextLocalDay(nowMs, tzOffsetMinutes) - DAY_MS
}

/** That day's `yyyy-MM-dd` in the ruleset's timezone: the key the usage seed is sent under. */
export function localDayKey(nowMs: number, tzOffsetMinutes: number): string {
  return new Date(nowMs + tzOffsetMinutes * 60_000).toISOString().slice(0, 10)
}

/** 0=Sun..6=Sat, in the ruleset's timezone. Epoch day 0 (1970-01-01) was a Thursday. */
export function dayOfWeek(nowMs: number, tzOffsetMinutes: number): number {
  const localMs = nowMs + tzOffsetMinutes * 60_000
  const epochDay = Math.floor(localMs / DAY_MS)
  return (((epochDay + 4) % 7) + 7) % 7
}

/** Minutes since local midnight, in the ruleset's timezone. */
export function minuteOfDay(nowMs: number, tzOffsetMinutes: number): number {
  const localMs = nowMs + tzOffsetMinutes * 60_000
  return Math.floor((((localMs % DAY_MS) + DAY_MS) % DAY_MS) / 60_000)
}

/** Monday 00:00 of the week `nowMs` falls in, in the ruleset's timezone: the family week (HAT-1086). */
export function startOfLocalWeek(nowMs: number, tzOffsetMinutes: number): number {
  const epochDay = Math.floor((nowMs + tzOffsetMinutes * 60_000) / DAY_MS)
  const sinceMonday = (dayOfWeek(nowMs, tzOffsetMinutes) + 6) % 7
  return (epochDay - sinceMonday) * DAY_MS - tzOffsetMinutes * 60_000
}

/** Next Monday 00:00, when a used-up weekly total opens again. */
export function startOfNextLocalWeek(nowMs: number, tzOffsetMinutes: number): number {
  return startOfLocalWeek(nowMs, tzOffsetMinutes) + 7 * DAY_MS
}

/** That Monday's `yyyy-MM-dd`: the key the seed's week is counted under (`familyWeekKey` in sharedlib). */
export function localWeekKey(nowMs: number, tzOffsetMinutes: number): string {
  return new Date(startOfLocalWeek(nowMs, tzOffsetMinutes) + tzOffsetMinutes * 60_000).toISOString().slice(0, 10)
}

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
 * no opening in that span returns null rather than a misleading date.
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
    if (laterStarts.length) return cursor + (Math.min(...laterStarts) - minute) * 60_000
    cursor = startOfNextLocalDay(cursor, tz)
  }
  return null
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
 * @param pkgs every identity the frontmost app answers to — its bundle id, plus `steam:<appid>` for
 *   a Steam title, which is inventoried under the Steam namespace but runs under its own bundle id.
 * @param nowMs skew-adjusted wall-clock the caller wants evaluated.
 * @param dateKey local calendar day (yyyy-MM-dd) matching how `usageByPkgMs` was bucketed.
 * @param usageByPkgMs today's foreground ms per package (device app usage only).
 * @param weekUsageByPkgMs the same since Monday's start on the ruleset's clock, today's included, for a
 *   weekly total (HAT-1086). Absent, today's stands in for it, which can only undercount the week.
 * @param floor packages that can never be blocked (anti-brick).
 */
export function decide(input: {
  pkgs: string[]
  nowMs: number
  dateKey: string
  ruleSet: DeviceRuleSet
  usageByPkgMs: Map<string, number>
  weekUsageByPkgMs?: Map<string, number>
  floor: ReadonlySet<string>
  /**
   * Browsers this computer decided to close on its own, because they have no Kindredly in them.
   *
   * Not part of the pushed ruleset: it is a reading of THIS machine that only the Companion can
   * take, so it arrives beside the ruleset rather than inside it. See `unprotectedBrowsers.ts`,
   * which is where every guard against this bricking a machine lives.
   */
  autoBlocked?: ReadonlySet<string>
  /**
   * Browsers on this computer with Kindredly in them. An app block never closes one: Kindredly
   * already filters what it opens (HAT-1330, founder 2026-11-25: "You should not be able to block
   * browser that has kindredly installed"). Downtime, Block all and time limits still apply.
   */
  kindredlyBrowsers?: ReadonlySet<string>
  /** The child's other devices' app time (DCP-27). Absent: this device's own, as before. */
  otherDevices?: OtherDevicesUsage | null
}): Decision {
  const { nowMs, dateKey, ruleSet, usageByPkgMs, floor } = input
  const pkgs = input.pkgs.filter(Boolean)
  if (!pkgs.length) return ALLOW
  if (pkgs.some((pkg) => floor.has(pkg) || ruleSet.safetyAllowlist.has(pkg))) return ALLOW
  // A guardian's yes from a request (HAT-178): nothing blocks the app until it ends, as with the
  // Companion's "Ask in person". Guard's `RuleEvaluator.decide` does exactly this.
  const granted = grantedPkgsAt(ruleSet, nowMs)
  if (granted.size && pkgs.some((pkg) => granted.has(pkg))) return ALLOW

  // "Block all access" (CMP-118): below the floor and a grant, which the browser lets through too,
  // and above everything else, Always allowed included, as the browser checks it first. Guard's
  // `RuleEvaluator.decide` does exactly this.
  const blockAll = ruleSet.blockAll
  if (blockAll && blockAllActiveAt(blockAll, nowMs) && pkgs.some((pkg) => blockAll.appIds.has(pkg))) {
    return { action: 'block', ruleName: null, ruleId: null, coversEverything: false, reason: 'block-all', unlockAtMs: blockAll.untilMs || null }
  }

  // Always allowed (HAT-152): past Family Downtime and every time limit below, but not an app block.
  const alwaysAllowed = pkgs.some((pkg) => ruleSet.alwaysAllowAppIds?.has(pkg))

  // Family Downtime: after the floor, before everything else, and always a block whatever the
  // intervention mode. An app the family left open falls THROUGH to the checks below rather than
  // being allowed, which keeps downtime additive: an allowlisted app a parent blocked stays blocked.
  const downtime = ruleSet.familyDowntime
  const downtimeNow = downtimeActiveAt(downtime, nowMs)
  if (!alwaysAllowed && downtime && downtimeNow && !pkgs.some((pkg) => downtime.allowAppIds.has(pkg))) {
    return {
      action: 'block',
      ruleName: null,
      ruleId: null,
      coversEverything: false,
      reason: 'family-downtime',
      unlockAtMs: downtimeNow.endMs,
      note: downtime.note,
    }
  }

  // "Pause all restrictions": below downtime, which a pause does not lift, and above every block that
  // follows. The browser lifts the same set; Guard's `RuleEvaluator.decide` does exactly this.
  if (restrictionsPauseActiveAt(ruleSet.restrictionsPause, nowMs)) return ALLOW

  // AFTER the anti-brick floor, deliberately: a floored app stays reachable even if a protection
  // names it, or a parent could lock themselves out of Finder from a settings page. The authoring
  // side subtracts the floor too, so this is belt and braces rather than the only guard.
  //
  // NOTE what does NOT happen here: an app absent from `blocked` falls THROUGH to the rule loop
  // rather than returning ALLOW. Only the floor short-circuits. "Not blocked outright" must never
  // come to mean "unlimited" — an app the parent left alone is still governed by their time limits.
  const policyPkgs = input.kindredlyBrowsers?.size ? pkgs.filter((pkg) => !input.kindredlyBrowsers!.has(pkg)) : pkgs
  if (policyPkgs.some((pkg) => ruleSet.appPolicy?.blocked.has(pkg))) {
    // A parent's own block wins the words; only an app blocked for nothing but being new says so (NAP-6).
    const onlyNew = policyPkgs.every((pkg) => !ruleSet.appPolicy?.blocked.has(pkg) || ruleSet.appPolicy?.newApps?.has(pkg))
    const appCategory = onlyNew ? null : policyPkgs.map((pkg) => ruleSet.appPolicy?.blockedBy?.get(pkg)).find(Boolean) ?? null
    return {
      action: 'block',
      ruleName: null,
      ruleId: null,
      coversEverything: false,
      reason: onlyNew ? 'new-app' : 'app-blocked',
      unlockAtMs: null,
      ...(appCategory ? { appCategory } : {}),
    }
  }

  // Beside the parent's own block list and, like it, AFTER the floor — so a browser hosting the
  // bridge stays reachable even if the authoring side ever stops excluding it. A distinct reason
  // because the block screen has something specific to say here: this browser can be un-blocked by
  // putting Kindredly in it, which is not true of anything else on the blocked list.
  if (input.autoBlocked?.size && pkgs.some((pkg) => input.autoBlocked!.has(pkg))) {
    return {
      action: 'block',
      ruleName: null,
      ruleId: null,
      coversEverything: false,
      reason: 'browser-unprotected',
      unlockAtMs: null,
    }
  }

  // No time limit closes an Always allowed app; the blocks above still did.
  if (alwaysAllowed) return ALLOW

  // Earn access (HAT-836): below every block above and Always allowed, above the time limits. A block
  // whatever the intervention mode, as in the browser, and no time to promise: the rule opens when its
  // steps are done. Guard's `RuleEvaluator.decide` does exactly this.
  const hold = ruleSet.earnAccessHolds?.find((h) => earnAccessHoldingAt(h, nowMs) && pkgs.some((pkg) => h.appIds.has(pkg)))
  if (hold) {
    return { action: 'block', ruleName: hold.name, ruleId: hold.ruleId, coversEverything: false, reason: 'earn-access', unlockAtMs: null }
  }

  // The Daily Check-in (CMP-117, MAC-15): beside Earn access, which it is stored as, and like it a
  // block whatever the intervention mode, with no time to promise. Guard does exactly this.
  const checkin = ruleSet.checkin
  if (checkin && checkinHoldingAt(checkin, nowMs) && pkgs.some((pkg) => checkin.appIds.has(pkg))) {
    return { action: 'block', ruleName: null, ruleId: null, coversEverything: false, reason: checkin.mode === 'self' ? 'checkin-self' : 'checkin', unlockAtMs: null }
  }

  // Derive the weekday/clock from the ruleset's tz offset rather than the machine's own timezone: a
  // child changing the system clock must not be able to slide out of a schedule window. Pure
  // arithmetic, so this is also deterministic under test.
  const dow = dayOfWeek(nowMs, ruleSet.tzOffsetMinutes)
  const minute = minuteOfDay(nowMs, ruleSet.tzOffsetMinutes)
  // Always allowed apps spend no budget, this week's either.
  const counted = countedUsage(usageByPkgMs, ruleSet)
  const usage: RuleUsage = {
    dateKey,
    nowMs,
    usageByPkgMs: counted,
    weekUsageByPkgMs: input.weekUsageByPkgMs ? countedUsage(input.weekUsageByPkgMs, ruleSet) : counted,
    others: input.otherDevices ?? null,
  }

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
  if (!winner || !winningBlock) return ALLOW

  return {
    action: ruleAction(winner),
    ruleName: winner.name,
    ruleId: winner.ruleId,
    coversEverything: winner.coversEverything,
    reason: winningBlock.reason,
    unlockAtMs: unlockAtMs(winner, nowMs, ruleSet.tzOffsetMinutes, winningBlock),
  }
}
