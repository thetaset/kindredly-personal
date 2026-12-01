/**
 * Whether a child is outside the hours their whole-internet limit allows, right now: their bedtime,
 * or any other time of day a guardian closed everything.
 *
 * Read with the same steps a device compiles limits with (`compileDeviceSettings`): the authored
 * limits plus unexpired reward rules, School days, then today's extra time, all on the family's
 * clock. Only an `all` rule counts. A limit on one kind of site (Games, Social media) closes that
 * kind, not the child's evening, so it is not their bedtime.
 *
 * A guardian's pause, and a day with no hours set, are never outside the allowed hours.
 */

import { activeLimitRules, isPaused } from '../deviceguard/compileDeviceSettings'
import { applyOverrides } from '../deviceguard/deviceRuleCompiler'
import { familyClock } from '../deviceguard/familyClock'
import type { DeviceSettings } from '../types/device-guard.types'
import type { TimeRange } from '../types/usage-limits.types'
import { applySchoolDays } from './schoolDays'

function minutesOf(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim())
  if (!m) return null
  return Number(m[1]) * 60 + Number(m[2])
}

/** The same reading as the browser's `nowIsInTimeRange`: a window that ends before it starts runs past midnight. */
function inAnyRange(ranges: TimeRange[], minuteOfDay: number): boolean {
  return ranges.some((range) => {
    const start = minutesOf(range.start)
    const end = minutesOf(range.end)
    if (start === null || end === null) return true
    if (end < start) return minuteOfDay >= start || minuteOfDay <= end
    return minuteOfDay >= start && minuteOfDay <= end
  })
}

export function outsideAllowedHoursNow(
  settings: Pick<DeviceSettings, 'usageLimitsData' | 'ruleOverrideSettings' | 'accessControlSettings' | 'schoolDays'>,
  nowMs: number,
  familyTimeZone: string | null | undefined,
): boolean {
  const full = settings as DeviceSettings
  if (isPaused(full, nowMs)) return false
  const clock = familyClock(nowMs, familyTimeZone)
  const rules = applyOverrides(
    applySchoolDays(activeLimitRules(full, nowMs), settings.schoolDays, clock),
    settings.ruleOverrideSettings?.ruleOverrides,
    clock.dayOfWeek,
    nowMs,
  )
  const minuteOfDay = Math.floor(clock.msOfDay / 60_000)
  return rules.some((rule) => {
    if (rule?.type !== 'all') return false
    const today = (rule.timeLimits ?? []).find((tl) => (tl.daysOfWeek ?? []).includes(clock.dayOfWeek))
    const ranges = today?.timeRanges ?? []
    return ranges.length > 0 && !inAnyRange(ranges, minuteOfDay)
  })
}
