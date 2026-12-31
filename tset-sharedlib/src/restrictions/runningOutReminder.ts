/**
 * The parent's "Running out of time reminder" (`accessControlSettings.usageStatusIndicatorThresholdMin`):
 * how long before a limit runs out the child is told. One reading for the web page's timer and the
 * devices (HAT-737, finding 3): 10 minutes unless a parent changed it, and never under 1 or over 120.
 */
export const DEFAULT_RUNNING_OUT_REMINDER_MIN = 10

export function runningOutReminderMinutes(value: unknown): number {
  const minutes = Number(value) || DEFAULT_RUNNING_OUT_REMINDER_MIN
  return Math.max(1, Math.min(120, minutes))
}
