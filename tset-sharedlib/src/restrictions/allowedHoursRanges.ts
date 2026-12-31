/**
 * Whether a minute of the day is inside a limit's allowed hours, read one way on every device and the
 * server (HAT-737, finding 2). The reading is the one the Mac, the iPhone and Android already use
 * (`parseRule` and `rangeContains` in `deviceguard/deviceRuleModel.ts`, `DeviceRuleModel.kt`):
 * - open from the start minute and closed from the end minute, so 07:00–20:00 closes at 20:00:00;
 * - a window that ends before it starts runs past midnight, and one that starts and ends at the same
 *   time is open all day;
 * - a time that cannot be read (not `HH:MM`, or an hour past 23) drops its window, and with no window
 *   left the day has no allowed hours to keep.
 *
 * Before, the browser closed a window a millisecond after its end, never opened one that starts and
 * ends at the same time, and read a time it could not read as midnight; the server (family games)
 * closed a minute late and read a window it could not read as open now.
 */
import { parseHhmm, rangeContains, type DeviceTimeRange } from '../deviceguard/deviceRuleModel'
import type { TimeRange } from '../types/usage-limits.types'

export function withinAllowedHours(ranges: readonly TimeRange[] | null | undefined, minuteOfDay: number): boolean {
  const readable = (ranges ?? [])
    .map((range) => ({ startMin: parseHhmm(range?.start), endMin: parseHhmm(range?.end) }))
    .filter((range): range is DeviceTimeRange => range.startMin !== null && range.endMin !== null)
  if (!readable.length) return true
  return readable.some((range) => rangeContains(range, minuteOfDay))
}
