/**
 * What a notice says (HAT-737, ENG-3), once for every device: the Mac's running-out warning and the
 * web's Home read the same sentences. Each device writes a time its own way, so a time comes in
 * already written (`4:00 PM` on the web, `16:00` on a computer).
 */
import { shieldString } from '../restrictions/deviceShieldStrings'
import { leftMinutes } from '../restrictions/usageRowWords'
import type { Notice } from './notices'

/**
 * "1 minute", "8 minutes": whole minutes, rounded up as on every other screen (HAT-1469). From the
 * device words (`deviceShieldStrings.ts`), which Android's strings are written from too.
 */
export function minutesText(ms: number): string {
  const minutes = Math.max(1, leftMinutes(ms))
  return minutes === 1 ? shieldString('warn_minute') : shieldString('warn_minutes', String(minutes))
}

/** "8 minutes of Games left today", "2 minutes of screen time left this week". */
export function timeNearlyOutLine(notice: { label: string; coversEverything: boolean; leftMs: number; weekly?: boolean }): string {
  const what = notice.coversEverything ? shieldString('shield_screen_time') : notice.label
  return shieldString(notice.weekly ? 'warn_left_this_week' : 'warn_left_today', minutesText(notice.leftMs), what)
}

/** A device's warning: "Family Downtime starts in 2 minutes." */
export function downtimeStartsInLine(inMs: number): string {
  return shieldString('warn_downtime_starts_in', minutesText(inMs))
}

/** A device's warning: "Screen time ends in 5 minutes.", "Time for Games ends in 5 minutes." */
export function hoursEndLine(hours: { label: string; coversEverything: boolean }, inMs: number): string {
  return hours.coversEverything
    ? shieldString('warn_screen_time_ends_in', minutesText(inMs))
    : shieldString('warn_time_for_ends_in', hours.label, minutesText(inMs))
}

/** "All web access is blocked until 4:00 PM", or with no end, "All web access is blocked". */
export function blockAllLine(until: string | null): string {
  return until ? `All web access is blocked until ${until}` : 'All web access is blocked'
}

/** The line for a notice a web page shows; null for one it has no line for yet. */
export function webNoticeLine(notice: Notice, clock: (ms: number) => string): string | null {
  switch (notice.kind) {
    case 'block-all':
      return blockAllLine(notice.untilMs ? clock(notice.untilMs) : null)
    case 'time-nearly-out':
      return timeNearlyOutLine(notice)
    default:
      return null
  }
}
