/**
 * The iPhone Companion's plan (IOSC-3): what to close now, each moment in the next week when that
 * changes, and how much time each limit has left each day, worked out from the settings Kindredly sends.
 *
 * Why a plan rather than a check whenever an app opens, as on Android and the computer: iOS never tells
 * the Companion which app is in front and never lets it run to look at the clock. It closes apps with
 * a Screen Time shield the Companion sets, changes the shield at moments the Companion scheduled ahead
 * (DeviceActivity), and counts time with thresholds set ahead. So the iPhone works every decision out
 * in advance, here, and its extensions apply them at the planned moments without compiling anything
 * (IOSC-4, IOSC-9).
 *
 * The decisions are `compileDeviceSettings` and `decide()`, the compile and the evaluator every device
 * runs, so a child's iPhone and computer never disagree about the same settings. Pure: the clock, the
 * zone and the time used come in. The iPhone runs this file in JavaScriptCore, so nothing here may read
 * `process`, the console or the device's clock.
 *
 * A "target" is anything a shield can close by itself: one of the child's app groups
 * (`selection:<uuid>`), an app named by its App Store id, or whatever id the caller gives the apps no
 * group names. Rules name them as on every device, `ios:<id>` on the wire and `<id>` here.
 */
import type { DeviceAppInventoryEntry, DeviceSettings, DeviceUsageReport } from '../types/device-guard.types'
import { compileDeviceSettings, dateKeyInTimeZone, nextExpiryMs, type DeviceSettingsCompileInput } from './compileDeviceSettings'
import { parseRuleSet, restrictionsPauseActiveAt, ruleAction, type DeviceRule, type DeviceRuleSet, type RuleAction } from './deviceRuleModel'
import { decide, localWeekKey, nextScheduleOpenMs, type BlockReason, type Decision, type OtherDevicesUsage } from './ruleEvaluator'
import { othersUsageFor, ownUsageReport, takeOtherReports, type OthersState } from './usageShare'
import { nextRuleChangeAtMs } from './nextRuleChange'
import { timeLeftToday } from './timeLeft'
import { familyClock, familyWeekKey, familyWeekStartMs, isKnownTimeZone } from './familyClock'

/**
 * A week. The iPhone plans again only when the Companion runs (opened, a push, a background refresh), and
 * iOS may not run it for days: swiped away, Background App Refresh off, Low Power Mode. Until the plan
 * runs out its extensions keep applying it (HAT-1468 #26: two days left Downtime unstarted and no limit
 * counted from the third). They hold only the next moments and two days of limits at once (iOS takes
 * about 20 schedules), and reach further as each passes.
 */
export const IOS_PLAN_HORIZON_MS = 7 * 24 * 60 * 60 * 1000

/** How finely a daylight-saving change is looked for: every zone in use changes on a quarter hour. */
const OFFSET_SCAN_MS = 15 * 60 * 1000

export type IosPlanInput = {
  settings: DeviceSettings
  /** The family's zone; absent, or one this runtime does not know, means the iPhone's own (D3). */
  familyTimeZone?: string | null
  deviceTimeZone: string
  /** The iPhone's clock with the server's skew already added. */
  nowMs: number
  serverTimeSkewMs?: number
  /** The locale the shield writes times in ("en-US" 7:00 PM); absent, the engine's own (UX-075). */
  locale?: string | null
  /** The iPhone's app groups and named apps, `platform: 'ios'`, as Kindredly's App limits lists them. */
  installedApps: DeviceAppInventoryEntry[]
  /** What to decide for, as rules name them here (no `ios:`). */
  targets: string[]
  /**
   * Targets nothing may close: the apps a guardian picked to stay open (Kindredly, Phone), as the
   * safety floor on Android. The shield leaves them out anyway; here so the plan says the same.
   */
  floor?: string[]
  /** Today's time per target on this iPhone, in the family's day. */
  usageByTargetMs?: Record<string, number>
  /** This family week's time per target on this iPhone, today's included (HAT-1086). */
  weekUsageByTargetMs?: Record<string, number>
  /**
   * This iPhone's time per target per family day, keyed by the day's start (IOSC-11). When given, today's
   * and this week's time are taken from it, in place of the two above.
   */
  usageByDayMs?: Record<string, Record<string, number>>
  /** Today's web time per rule, as `compileDeviceSettings` takes it. */
  usageSeed?: DeviceSettingsCompileInput['usageSeed']
  /** The child's other devices' app time per limit (DCP-27). Worked out here instead when `othersListed` is given. */
  otherDevices?: { dateKey: string; perRuleMs: Record<string, number>; weekKey?: string | null; perRuleWeekMs?: Record<string, number> } | null
  /** The other devices' reports as held from earlier syncs (the plan's own `othersHeld`, kept by the iPhone). */
  othersHeld?: OthersState | null
  /** Reports the last `/companion/usage/sync` brought, opened by the iPhone (IOSC-11). */
  otherReports?: { deviceId: string; receivedAtMs: number; report: unknown }[]
  /** The devices that sync listed: one held but no longer listed (unlinked) stops counting. */
  othersListed?: string[]
  /** How far ahead to plan. */
  horizonMs?: number
}

/** `decide()`'s answer for one target, as plain data. */
export type IosDecision = {
  action: RuleAction
  reason: BlockReason | null
  ruleId: string | null
  ruleName: string | null
  coversEverything: boolean
  unlockAtMs: number | null
  note?: string | null
  appCategory?: string | null
}

export type IosPlanStep = { atMs: number; decisions: Record<string, IosDecision> }

/**
 * A limit with time on it in one family day (or that day's week): what a DeviceActivity threshold
 * counts, and what the shield closes once it is reached (IOSC-9). Today's, and each later day's to the
 * plan's end as it stands at that day's midnight, so the iPhone counts them with the Companion closed.
 */
export type IosBudget = {
  ruleId: string
  /** "Screen time" for the overall allowance, else the limit's name. */
  label: string
  coversEverything: boolean
  /** The targets whose time counts toward it; null is every app on the iPhone. */
  countedTargets: string[] | null
  /**
   * Those of `countedTargets` (or of every target) whose time spends none of it: Always allowed, not
   * screen time, nothing may close (`countedUsage`). iOS counts a limit on every app over every app, so
   * the iPhone adds their time to the threshold as it is reached; a limit on groups counts without them.
   */
  uncountedTargets: string[]
  /**
   * What it closes once used up: the decision every one of `closesTargets` gets until
   * `exhausted.unlockAtMs`. Null is every target. Never an Always allowed app, nor one nothing may close.
   */
  closesTargets: string[] | null
  leftMs: number
  /** The weekly total is what runs out first (HAT-1086). */
  weekly: boolean
  exhausted: IosDecision
  /** The family day it counts in, 00:00 to the next 00:00. */
  dayStartMs: number
  dayEndMs: number
  /**
   * What the iPhone's threshold counts to over the whole day: `leftMs` and this iPhone's own time today
   * in `countedTargets` but `uncountedTargets`, which iOS counts again from the day's start
   * (`includesPastActivity`).
   */
  thresholdMs: number
}

export type IosPlan = {
  /** The zone the plan was worked out in. */
  timeZone: string
  now: IosPlanStep
  /** Each later moment, up to `horizonEndMs`, when any target's decision changes, with every target's decision then. */
  changes: IosPlanStep[]
  budgets: IosBudget[]
  horizonEndMs: number
  /** A guardian's "Pause all restrictions" in force now; `untilMs` 0 is until they end it. Null when none is. */
  pause: { untilMs: number } | null
  /** The time limits and schedules compiled for now, for the parent's card ("2 limits loaded"). */
  rulesCount: number
  /** This iPhone's own app time per limit, for the iPhone to seal and send (DCP-27); null with no time given. */
  usageReport: DeviceUsageReport | null
  /** The other devices' reports kept, for the next plan's `othersHeld`; null when none were given. */
  othersHeld: OthersState | null
  /** Today's family day, and each later one the plan reaches: when the iPhone counts each day's time. */
  familyDays: { startMs: number; endMs: number }[]
}

/** Today's and this family week's time per target from the time per day. */
function usageFromDays(byDay: Record<string, Record<string, number>>, todayStartMs: number, weekStartMs: number) {
  const today: Record<string, number> = { ...(byDay[String(todayStartMs)] ?? {}) }
  const week: Record<string, number> = {}
  for (const [start, usage] of Object.entries(byDay)) {
    const ms = Number(start)
    if (!(ms >= weekStartMs && ms <= todayStartMs)) continue
    for (const [target, used] of Object.entries(usage)) week[target] = (week[target] ?? 0) + used
  }
  return { usageByTargetMs: today, weekUsageByTargetMs: week }
}

function asDecision(d: Decision): IosDecision {
  return {
    action: d.action,
    reason: d.reason,
    ruleId: d.ruleId,
    ruleName: d.ruleName,
    coversEverything: d.coversEverything,
    unlockAtMs: d.unlockAtMs,
    ...(d.note ? { note: d.note } : {}),
    ...(d.appCategory ? { appCategory: d.appCategory } : {}),
  }
}

function toMap(record: Record<string, number> | undefined): Map<string, number> {
  return new Map(Object.entries(record || {}))
}

/** The zone the plan runs in: the family's, else the iPhone's, as `zoneFor` on the computer. */
export function planTimeZone(familyTimeZone: string | null | undefined, deviceTimeZone: string): string {
  return isKnownTimeZone(familyTimeZone) ? familyTimeZone : deviceTimeZone
}

/** 00:00 of the family's next day: a day is 23 to 25 hours, so 36 hours past today's start is always tomorrow. */
export function nextFamilyDayStartMs(nowMs: number, zone: string): number {
  return familyClock(familyClock(nowMs, zone).dayStartMs + 36 * 60 * 60 * 1000, zone).dayStartMs
}

/** The first quarter hour after `fromMs`, before `untilMs`, when the zone's offset is no longer `offset`. */
function nextOffsetChangeMs(fromMs: number, untilMs: number, zone: string, offset: number): number | null {
  for (let t = Math.floor(fromMs / OFFSET_SCAN_MS) * OFFSET_SCAN_MS + OFFSET_SCAN_MS; t < untilMs; t += OFFSET_SCAN_MS) {
    if (familyClock(t, zone).offsetMinutes !== offset) return t
  }
  return null
}

/**
 * One compiled ruleset and how long it holds: until bonus time, a reward rule or a pause in the settings
 * runs out, the family's day ends, or the clocks change. A compile on a later day than today's leaves
 * out today's web time, which `compileDeviceSettings` would otherwise count as that day's.
 */
type Segment = { ruleSet: DeviceRuleSet; endMs: number }

function compileSegment(input: IosPlanInput, zone: string, atMs: number, today: string): Segment {
  const laterDay = dateKeyInTimeZone(atMs, zone) !== today
  const seed = input.usageSeed
  const usageSeed = laterDay && seed ? { ...seed, perRuleUsedMs: {} } : seed
  const ruleSet = parseRuleSet(
    compileDeviceSettings({
      settings: input.settings,
      nowMs: atMs,
      familyTimeZone: zone,
      installedApps: input.installedApps,
      ...(usageSeed ? { usageSeed } : {}),
      serverTimeSkewMs: input.serverTimeSkewMs ?? 0,
    }),
    'ios',
  )
  const dayEnd = nextFamilyDayStartMs(atMs, zone)
  const expiry = nextExpiryMs(input.settings, atMs) ?? Number.POSITIVE_INFINITY
  const offsetChange = nextOffsetChangeMs(atMs, Math.min(dayEnd, expiry), zone, ruleSet.tzOffsetMinutes) ?? Number.POSITIVE_INFINITY
  return { ruleSet, endMs: Math.min(dayEnd, expiry, offsetChange) }
}

/**
 * Every target's decision at `atMs`. On a later family day than today, today's time no longer counts,
 * and this week's counts only within the same family week.
 */
function decideAll(input: IosPlanInput, ruleSet: DeviceRuleSet, zone: string, atMs: number, today: { dateKey: string; weekKey: string }): IosPlanStep {
  const clock = familyClock(atMs, zone)
  const sameDay = clock.dateKey === today.dateKey
  const sameWeek = familyWeekKey(clock) === today.weekKey
  const usageByPkgMs = sameDay ? toMap(input.usageByTargetMs) : new Map<string, number>()
  const weekUsage = input.weekUsageByTargetMs ? (sameWeek ? toMap(input.weekUsageByTargetMs) : new Map<string, number>()) : undefined
  const otherDevices = otherDevicesUsage(input)
  const floor = new Set(input.floor ?? [])
  const decisions: Record<string, IosDecision> = {}
  for (const target of input.targets) {
    decisions[target] = asDecision(
      decide({
        pkgs: [target],
        nowMs: atMs,
        dateKey: clock.dateKey,
        ruleSet,
        usageByPkgMs,
        ...(weekUsage ? { weekUsageByPkgMs: weekUsage } : {}),
        floor,
        otherDevices,
      }),
    )
  }
  return { atMs, decisions }
}

function otherDevicesUsage(input: IosPlanInput): OtherDevicesUsage | null {
  const others = input.otherDevices
  if (!others) return null
  return {
    dateKey: others.dateKey,
    perRuleMs: toMap(others.perRuleMs),
    weekKey: others.weekKey ?? null,
    perRuleWeekMs: toMap(others.perRuleWeekMs),
  }
}

function sameDecisions(a: IosPlanStep, b: IosPlanStep): boolean {
  return JSON.stringify(a.decisions) === JSON.stringify(b.decisions)
}

/** The targets a rule names, or null for a rule on every app. */
function targetsOf(ids: Set<string> | null, targets: string[]): string[] | null {
  return ids === null ? null : targets.filter((target) => ids.has(target))
}

/**
 * What a limit closes once it is used up: a block in the family's mode, until its time comes back
 * (tomorrow, or Monday for a weekly total) at the first moment its schedule allows.
 */
function exhaustedDecision(rule: DeviceRule, ruleSet: DeviceRuleSet, weekly: boolean, nextDayMs: number, nextWeekMs: number): IosDecision {
  return {
    action: ruleAction(rule),
    reason: 'budget-exhausted',
    ruleId: rule.ruleId,
    ruleName: rule.name,
    coversEverything: rule.coversEverything,
    unlockAtMs: nextScheduleOpenMs(rule, weekly ? nextWeekMs : nextDayMs, ruleSet.tzOffsetMinutes),
  }
}

/**
 * The limits with time on them at `atMs`. On a later family day than today, today's time no longer
 * counts, and this week's counts only within the same family week.
 */
function budgetsOf(input: IosPlanInput, ruleSet: DeviceRuleSet, zone: string, atMs: number, today: { dateKey: string; weekKey: string }): IosBudget[] {
  const clock = familyClock(atMs, zone)
  const sameDay = clock.dateKey === today.dateKey
  const usageByPkgMs = sameDay ? toMap(input.usageByTargetMs) : new Map<string, number>()
  const weekUsage = input.weekUsageByTargetMs ? (familyWeekKey(clock) === today.weekKey ? toMap(input.weekUsageByTargetMs) : new Map<string, number>()) : undefined
  const rows = timeLeftToday({
    ruleSet,
    usageByPkgMs,
    ...(weekUsage ? { weekUsageByPkgMs: weekUsage } : {}),
    otherDevices: otherDevicesUsage(input),
    dateKey: clock.dateKey,
    nowMs: atMs,
  })
  const nextDayMs = nextFamilyDayStartMs(atMs, zone)
  // What nothing may close, as `decide` leaves it open whatever the limit (HAT-152).
  const open = new Set([...(input.floor ?? []), ...ruleSet.safetyAllowlist, ...(ruleSet.alwaysAllowAppIds ?? [])])
  // Time that spends no budget: those, and a phone's apps that are not screen time (`countedUsage`).
  const uncounted = (target: string) => open.has(target) || ruleSet.notCountedAppIds?.has(target) === true
  // Next Monday 00:00. From today's midday, so a clock change in between cannot move a day across midnight.
  const daysToMonday = 7 - ((clock.dayOfWeek + 6) % 7)
  const nextWeekMs = familyClock(clock.dayStartMs + 12 * 60 * 60 * 1000 + daysToMonday * 24 * 60 * 60 * 1000, zone).dayStartMs
  const budgets: IosBudget[] = []
  for (const row of rows) {
    const rule = ruleSet.rules.find((r) => r.ruleId === row.ruleId)
    if (!rule) continue
    const counted = rule.appIds === null ? null : new Set([...rule.appIds, ...(rule.countAlsoAppIds ?? [])])
    const countedTargets = targetsOf(counted, input.targets)
    const closes = targetsOf(rule.appIds, input.targets)
    const closesTargets = closes === null && !input.targets.some((target) => open.has(target)) ? null : (closes ?? input.targets).filter((target) => !open.has(target))
    // Always allowed apps spend no budget (`countedUsage`), so their time is not in the threshold either;
    // the iPhone adds what iOS counts of it as it goes (`uncountedTargets`).
    const uncountedTargets = (countedTargets ?? input.targets).filter(uncounted)
    const countedHereMs = (countedTargets ?? input.targets).reduce((sum, target) => sum + (uncounted(target) ? 0 : usageByPkgMs.get(target) ?? 0), 0)
    budgets.push({
      ruleId: row.ruleId,
      label: row.label,
      coversEverything: row.coversEverything,
      countedTargets,
      uncountedTargets,
      closesTargets,
      leftMs: row.leftMs,
      weekly: row.weekly === true,
      exhausted: exhaustedDecision(rule, ruleSet, row.weekly === true, nextDayMs, nextWeekMs),
      dayStartMs: clock.dayStartMs,
      dayEndMs: nextDayMs,
      thresholdMs: row.leftMs + countedHereMs,
    })
  }
  return budgets
}

/**
 * The plan. `now` holds at `nowMs`; each of `changes` holds from its `atMs` until the next. A change
 * that only time spent can cause (a limit running out) is not in `changes`: that is `budgets`, today's
 * and then each later day's.
 */
export function planForIphone(asked: IosPlanInput): IosPlan {
  const zone = planTimeZone(asked.familyTimeZone, asked.deviceTimeZone)
  const horizonEndMs = asked.nowMs + (asked.horizonMs ?? IOS_PLAN_HORIZON_MS)
  const todayClock = familyClock(asked.nowMs, zone)
  const today = { dateKey: todayClock.dateKey, weekKey: familyWeekKey(todayClock) }
  const given = asked.usageByDayMs ? { ...asked, ...usageFromDays(asked.usageByDayMs, todayClock.dayStartMs, familyWeekStartMs(todayClock)) } : asked

  let segment = compileSegment(given, zone, given.nowMs, today.dateKey)
  // The other devices' time (DCP-27): the reports held and just brought, added up for today and this
  // week as `decide` keys them.
  const thisWeek = localWeekKey(given.nowMs, segment.ruleSet.tzOffsetMinutes)
  const othersHeld = given.othersListed ? takeOtherReports(given.othersHeld ?? {}, given.otherReports ?? [], given.othersListed) : given.othersHeld ?? null
  const others = othersHeld ? othersUsageFor(othersHeld, today.dateKey, thisWeek) : null
  const input: IosPlanInput = othersHeld
    ? {
        ...given,
        otherDevices: others
          ? { dateKey: others.dateKey, perRuleMs: Object.fromEntries(others.perRuleMs), weekKey: others.weekKey, perRuleWeekMs: Object.fromEntries(others.perRuleWeekMs) }
          : null,
      }
    : given
  const usageReport = input.usageByTargetMs
    ? ownUsageReport({
        ruleSet: segment.ruleSet,
        dateKey: today.dateKey,
        nowMs: input.nowMs,
        usageByPkgMs: toMap(input.usageByTargetMs),
        ...(input.weekUsageByTargetMs ? { weekUsageByPkgMs: toMap(input.weekUsageByTargetMs) } : {}),
      })
    : null

  const now = decideAll(input, segment.ruleSet, zone, input.nowMs, today)
  const budgets = budgetsOf(input, segment.ruleSet, zone, input.nowMs, today)
  const familyDays = [{ startMs: todayClock.dayStartMs, endMs: nextFamilyDayStartMs(input.nowMs, zone) }]
  // Each later family day the plan reaches, with its limits as they stand at its midnight.
  for (let dayMs = familyDays[0].endMs; dayMs < horizonEndMs; dayMs = nextFamilyDayStartMs(dayMs, zone)) {
    budgets.push(...budgetsOf(input, compileSegment(input, zone, dayMs, today.dateKey).ruleSet, zone, dayMs, today))
    familyDays.push({ startMs: dayMs, endMs: nextFamilyDayStartMs(dayMs, zone) })
  }
  const paused = segment.ruleSet.restrictionsPause
  const pause = paused && restrictionsPauseActiveAt(paused, input.nowMs) ? { untilMs: paused.untilMs } : null
  const rulesCount = segment.ruleSet.rules.length

  const changes: IosPlanStep[] = []
  let last = now
  let atMs = input.nowMs
  for (;;) {
    const ruleSet = segment.ruleSet
    // The moments `nextRuleChangeAtMs` knows, the compile's own end, and the two ends the computer
    // Companion learns from a recompile instead: Block all access and the check-in's release.
    const candidates = [
      nextRuleChangeAtMs(ruleSet, atMs, segment.endMs),
      ruleSet.blockAll?.untilMs || null,
      ruleSet.checkin?.releasedUntilMs || null,
    ].filter((ms): ms is number => typeof ms === 'number' && Number.isFinite(ms) && ms > atMs)
    if (!candidates.length) break
    atMs = Math.min(...candidates)
    if (atMs >= horizonEndMs) break
    if (atMs >= segment.endMs) segment = compileSegment(input, zone, atMs, today.dateKey)
    const step = decideAll(input, segment.ruleSet, zone, atMs, today)
    if (!sameDecisions(step, last)) changes.push(step)
    last = step
  }

  return { timeZone: zone, now, changes, budgets, horizonEndMs, pause, rulesCount, usageReport, othersHeld, familyDays }
}
