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
import { countedUsage, type DeviceRuleSet } from './deviceRuleModel'
import { appUsedMs, localWeekKey, type OtherDevicesUsage } from './ruleEvaluator'

export type { DeviceUsageReport }

/** Per other device: the largest of its reports seen for its latest day (and week). */
export type OthersState = Record<string, DeviceUsageReport & { receivedAtMs: number }>

/**
 * This device's own app time per limit: what `decide` counts for each rule before the seed and
 * the other devices, so a report never includes another device's time or web time.
 */
export function ownUsageReport(input: {
  ruleSet: DeviceRuleSet
  dateKey: string
  nowMs: number
  usageByPkgMs: Map<string, number>
  weekUsageByPkgMs?: Map<string, number>
}): DeviceUsageReport {
  const day = countedUsage(input.usageByPkgMs, input.ruleSet)
  const week = input.weekUsageByPkgMs ? countedUsage(input.weekUsageByPkgMs, input.ruleSet) : null
  const perRuleUsedMs: Record<string, number> = {}
  const perRuleWeekUsedMs: Record<string, number> = {}
  for (const rule of input.ruleSet.rules) {
    perRuleUsedMs[rule.ruleId] = Math.round(appUsedMs(rule, day))
    if (week) perRuleWeekUsedMs[rule.ruleId] = Math.round(appUsedMs(rule, week))
  }
  return {
    dateKey: input.dateKey,
    perRuleUsedMs,
    ...(week ? { weekKey: localWeekKey(input.nowMs, input.ruleSet.tzOffsetMinutes), perRuleWeekUsedMs } : {}),
  }
}

function numbers(value: unknown): Record<string, number> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[k] = v
  }
  return out
}

/** A report as opened from JSON, or null when it is not one. */
export function parseUsageReport(value: unknown): DeviceUsageReport | null {
  const v = value as Partial<DeviceUsageReport> | null
  if (!v || typeof v.dateKey !== 'string') return null
  const perRuleUsedMs = numbers(v.perRuleUsedMs)
  if (!perRuleUsedMs) return null
  const perRuleWeekUsedMs = typeof v.weekKey === 'string' ? numbers(v.perRuleWeekUsedMs) : null
  return { dateKey: v.dateKey, perRuleUsedMs, ...(perRuleWeekUsedMs ? { weekKey: v.weekKey, perRuleWeekUsedMs } : {}) }
}

function maxEach(a: Record<string, number> | undefined, b: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = { ...(a || {}) }
  for (const [k, v] of Object.entries(b || {})) out[k] = Math.max(out[k] ?? 0, v)
  return out
}

/**
 * A device's new report, kept with what was held for it. On the same day the larger of each limit's
 * time stays, so a later report never lowers a day; a later day replaces it. The week the same way.
 */
export function mergeOtherReport(state: OthersState, deviceId: string, report: DeviceUsageReport, receivedAtMs: number): OthersState {
  const held = state[deviceId]
  if (held && held.dateKey > report.dateKey) return state
  const sameDay = !!held && held.dateKey === report.dateKey
  const sameWeek = !!held && !!report.weekKey && held.weekKey === report.weekKey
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
