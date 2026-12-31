/**
 * DCP-27: app time added up across a child's devices — the parts every Companion runs alike.
 *
 * Each device sends its own app time per limit (`ownUsageReport`), sealed with the child's usage key,
 * through `/companion/usage/sync`, and gets back the other devices' latest reports through the same
 * call. Opened, they are kept per device (`mergeOtherReport`) and added up for today and this week
 * (`othersUsageFor`), which `decide` takes as `otherDevices`. The sealing is each platform's own
 * (Node's crypto on the computer, CryptoKit on the iPhone); what is in a report, and how reports add
 * up, is here, so a computer and an iPhone never disagree about it (IOSC-11).
 * Design: docs/proposals/app-time-across-devices.md.
 */
import type { DeviceUsageReport } from '../types/device-guard.types'
import { UNNAMED_DEVICE } from '../restrictions/usageRowWords'
import { countedUsage, type DeviceRuleSet } from './deviceRuleModel'
import { appUsedMs, localWeekKey, type OtherDevicesUsage } from './ruleEvaluator'

export type { DeviceUsageReport }

/** Per other device: the largest of its reports seen for its latest day (and week). */
export type OthersState = Record<string, DeviceUsageReport & { receivedAtMs: number }>

/**
 * This device's own app time per limit: what `decide` counts for each rule before the seed and
 * the other devices, so a report never includes another device's time or web time. `name` is what
 * Kindredly's Devices page calls this device (DCP-28).
 */
export function ownUsageReport(input: {
  ruleSet: DeviceRuleSet
  dateKey: string
  nowMs: number
  usageByPkgMs: Map<string, number>
  weekUsageByPkgMs?: Map<string, number>
  name?: string
}): DeviceUsageReport {
  const day = countedUsage(input.usageByPkgMs, input.ruleSet)
  const week = input.weekUsageByPkgMs ? countedUsage(input.weekUsageByPkgMs, input.ruleSet) : null
  const perRuleUsedMs: Record<string, number> = {}
  const perRuleWeekUsedMs: Record<string, number> = {}
  for (const rule of input.ruleSet.rules) {
    perRuleUsedMs[rule.ruleId] = Math.round(appUsedMs(rule, day))
    if (week) perRuleWeekUsedMs[rule.ruleId] = Math.round(appUsedMs(rule, week))
  }
  const name = reportName(input.name)
  return {
    dateKey: input.dateKey,
    perRuleUsedMs,
    ...(week ? { weekKey: localWeekKey(input.nowMs, input.ruleSet.tzOffsetMinutes), perRuleWeekUsedMs } : {}),
    ...(name ? { name } : {}),
  }
}

/** A sender's name as a report carries it: trimmed, at most 64 characters, or none. */
function reportName(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 64) : ''
}

function numbers(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[k] = v
  }
  return out
}

/**
 * `YYYY-MM-DD`: the only form a device's day or week takes (`localDayKey`, `localWeekKey`, Guard's
 * `LocalDate`). Reports are held and compared by it as text, so any other form would sort wrongly.
 */
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/

/** A report as opened from JSON, or null when it is not one. A week in any other form is left out. */
export function parseUsageReport(value: unknown): DeviceUsageReport | null {
  const v = value as Partial<DeviceUsageReport> | null
  if (!v || typeof v.dateKey !== 'string' || !DAY_KEY.test(v.dateKey)) return null
  const perRuleUsedMs = numbers(v.perRuleUsedMs)
  if (!perRuleUsedMs) return null
  const perRuleWeekUsedMs = typeof v.weekKey === 'string' && DAY_KEY.test(v.weekKey) ? numbers(v.perRuleWeekUsedMs) : null
  const name = reportName(v.name)
  return {
    dateKey: v.dateKey,
    perRuleUsedMs,
    ...(perRuleWeekUsedMs ? { weekKey: v.weekKey, perRuleWeekUsedMs } : {}),
    ...(name ? { name } : {}),
  }
}

/** Today and this week on the reader's clock (the ruleset's, server-corrected), as `decide` keys them. */
export type ReportClock = { dateKey: string; weekKey: string }

/** A report without its week when that week is later than this one. */
function withoutLaterWeek<T extends DeviceUsageReport>(report: T, today: ReportClock): T {
  if (!report.weekKey || report.weekKey <= today.weekKey) return report
  const rest = { ...report }
  delete rest.weekKey
  delete rest.perRuleWeekUsedMs
  return rest
}

/**
 * What is held, without anything dated after today. A held day later than today made every real
 * report from that device refused (`mergeOtherReport` keeps the later day), so a device whose clock
 * once ran ahead, or a held copy someone edited to 9999-12-31, stopped counting for good.
 */
export function withoutLaterReports(state: OthersState, today: ReportClock): OthersState {
  const out: OthersState = {}
  for (const [deviceId, held] of Object.entries(state)) {
    if (held.dateKey > today.dateKey) continue
    out[deviceId] = withoutLaterWeek(held, today)
  }
  return out
}

function maxEach(a: Record<string, number> | undefined, b: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = { ...(a || {}) }
  for (const [k, v] of Object.entries(b || {})) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

/**
 * A device's new report, kept with what was held for it. On the same day the larger of each limit's
 * time stays, so a later report never lowers a day; a later day replaces it. The week the same way.
 *
 * With `today`, a report dated after it (a device whose clock runs ahead) is not taken, and a held
 * one dated after it is replaced: otherwise it would refuse every real report from that device.
 */
export function mergeOtherReport(
  state: OthersState,
  deviceId: string,
  incoming: DeviceUsageReport,
  receivedAtMs: number,
  today?: ReportClock,
): OthersState {
  if (today && incoming.dateKey > today.dateKey) return state
  const report = today ? withoutLaterWeek(incoming, today) : incoming
  const stored = state[deviceId]
  const held = stored && today && stored.dateKey > today.dateKey ? undefined : stored
  if (held && held.dateKey > report.dateKey) return state
  const sameDay = !!held && held.dateKey === report.dateKey
  const sameWeek = !!held && !!report.weekKey && held.weekKey === report.weekKey
  // The latest name a device gave; a report from before names (DCP-28) keeps the one held.
  const name = report.name || held?.name
  return {
    ...state,
    [deviceId]: {
      dateKey: report.dateKey,
      perRuleUsedMs: sameDay ? maxEach(held!.perRuleUsedMs, report.perRuleUsedMs) : { ...report.perRuleUsedMs },
      ...(report.weekKey
        ? {
            weekKey: report.weekKey,
            perRuleWeekUsedMs: sameWeek ? maxEach(held!.perRuleWeekUsedMs, report.perRuleWeekUsedMs) : { ...(report.perRuleWeekUsedMs || {}) },
          }
        : {}),
      ...(name ? { name } : {}),
      receivedAtMs,
    },
  }
}

/** The other devices' time added up, for today and this week; null when none counts. */
export function othersUsageFor(state: OthersState, dateKey: string, weekKey: string): OtherDevicesUsage | null {
  const perRuleMs = new Map<string, number>()
  const perRuleWeekMs = new Map<string, number>()
  let any = false
  for (const held of Object.values(state)) {
    if (held.dateKey === dateKey) {
      any = true
      for (const [k, v] of Object.entries(held.perRuleUsedMs)) perRuleMs.set(k, (perRuleMs.get(k) ?? 0) + v)
    }
    if (held.weekKey === weekKey && held.perRuleWeekUsedMs) {
      any = true
      for (const [k, v] of Object.entries(held.perRuleWeekUsedMs)) perRuleWeekMs.set(k, (perRuleWeekMs.get(k) ?? 0) + v)
    }
  }
  return any ? { dateKey, perRuleMs, weekKey, perRuleWeekMs } : null
}

/** One other device's part of a limit's time, for "Includes 25m on Phone, reported 2:10 PM". */
export type OtherDeviceShare = { deviceId: string; name: string; usedMs: number; reportedAtMs: number }

/**
 * Each other device's part of each limit's time, today's and this week's, from the reports
 * `othersUsageFor` adds up (DCP-28): what My time lists under a limit, as the Usage page does
 * (UDL-6). A minute or more only; a device that gave no name is "another device".
 */
export function othersSharesFor(
  state: OthersState,
  dateKey: string,
  weekKey: string,
): { day: Record<string, OtherDeviceShare[]>; week: Record<string, OtherDeviceShare[]> } {
  const day: Record<string, OtherDeviceShare[]> = {}
  const week: Record<string, OtherDeviceShare[]> = {}
  const add = (into: Record<string, OtherDeviceShare[]>, deviceId: string, held: OthersState[string], times: Record<string, number>) => {
    for (const [ruleId, usedMs] of Object.entries(times)) {
      if (usedMs < 60_000) continue
      const shares = (into[ruleId] ??= [])
      shares.push({ deviceId, name: held.name || UNNAMED_DEVICE, usedMs, reportedAtMs: held.receivedAtMs })
    }
  }
  for (const [deviceId, held] of Object.entries(state)) {
    if (held.dateKey === dateKey) add(day, deviceId, held, held.perRuleUsedMs)
    if (held.weekKey === weekKey && held.perRuleWeekUsedMs) add(week, deviceId, held, held.perRuleWeekUsedMs)
  }
  return { day, week }
}

/**
 * What the server answered, kept: each listed device's newly opened report merged into what was
 * held, and a device the server no longer lists (unlinked) dropped, today included.
 */
export function takeOtherReports(
  held: OthersState,
  received: { deviceId: string; receivedAtMs: number; report: unknown }[],
  listed: string[],
): OthersState {
  const keep = new Set(listed)
  let state: OthersState = Object.fromEntries(Object.entries(held).filter(([id]) => keep.has(id)))
  for (const item of received) {
    const report = parseUsageReport(item.report)
    if (report) state = mergeOtherReport(state, String(item.deviceId), report, Number(item.receivedAtMs) || 0)
  }
  return state
}
