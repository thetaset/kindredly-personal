/**
 * The family's day and week on a ruleset's clock (HAT-737, ENG-1): pure arithmetic on a fixed offset, so
 * a child changing the device's clock or zone cannot slide out of a window, and a test can ask about any
 * moment. Moved unchanged from the device decision (`deviceguard/ruleEvaluator.ts`), which re-exports it.
 */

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
