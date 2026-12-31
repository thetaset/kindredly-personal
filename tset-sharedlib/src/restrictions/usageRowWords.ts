/**
 * A child's time in one set of words, for every screen that shows it (HAT-1469, UDL-1): the
 * extension's and webapp's Usage rows, the Companions' My time and block screens, and the one line a
 * phone shows. Change the words here, never in a component, so no screen drifts from the others.
 * Plan: docs/proposals/usage-display-one-look.md.
 *
 * One rounding rule (finding 4 of the limits simulator plan): minutes left round up and minutes used
 * round down, so used and left always add up to the limit, and nothing reads "0m left" while time is
 * left. It is the rule the extension's rows and page timer already follow.
 */

const MIN = 60_000;

/** Whole minutes left, rounded up: 30 seconds is "1m left". */
export function leftMinutes(leftMs: number): number {
  if (!Number.isFinite(leftMs) || leftMs <= 0) return 0;
  return Math.ceil(leftMs / MIN);
}

/** Whole minutes used, rounded down, so used plus left is the whole amount. */
export function usedMinutes(usedMs: number): number {
  if (!Number.isFinite(usedMs) || usedMs <= 0) return 0;
  return Math.floor(usedMs / MIN);
}

/** "1h 20m", "1h", "20m", "0m". */
export function durationLabel(minutes: number): string {
  const safe = Number.isFinite(minutes) ? Math.max(0, Math.round(minutes)) : 0;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

/** What a row knows: time used and, for a limit, its amount. `weekly` when the week's total is what limits it. */
export type UsageRowFacts = { usedMs: number; budgetMs?: number | null; weekly?: boolean };

export type UsageRowWordsResult = {
  /** "20m left", "No time left", "No time left this week"; null with no limit. */
  left: string | null;
  /** The limit's amount: "1h", "5h this week"; '' with no limit. */
  total: string;
  /** "40m of 1h used today", "40m of 5h used this week", "2h used today", "No time counted yet today". */
  used: string;
};

/**
 * A row's words. A limit always reads as time left, "No time left" once it is spent (HAT-1453);
 * only a row with no limit reads as time used.
 */
export function usageRowWords(facts: UsageRowFacts): UsageRowWordsResult {
  const budgetMs = facts.budgetMs ?? 0;
  if (!(budgetMs > 0)) {
    const used = usedMinutes(facts.usedMs);
    return { left: null, total: '', used: used > 0 ? `${durationLabel(used)} used today` : 'No time counted yet today' };
  }
  const week = !!facts.weekly;
  const totalMinutes = Math.round(budgetMs / MIN);
  const usedMs = Math.min(budgetMs, Math.max(0, facts.usedMs));
  const left = leftMinutes(budgetMs - usedMs);
  const total = durationLabel(totalMinutes);
  return {
    left: left > 0 ? `${durationLabel(left)} left` : week ? 'No time left this week' : 'No time left',
    total: week ? `${total} this week` : total,
    used: `${durationLabel(usedMinutes(usedMs))} of ${total} used ${week ? 'this week' : 'today'}`,
  };
}

/** One device's part of a limit's time today, from its report (UDL-6, HAT-1469). */
export type DeviceShare = { name: string; usedMs: number; reportedAtMs: number };

/** A device's name when nothing names it yet: listed before the Devices list is read, or built before DCP-28. */
export const UNNAMED_DEVICE = 'another device';

/**
 * "Includes 25m on Phone, reported 2:10 PM": how much of a limit's time came from one of the child's
 * devices, and when that device last sent it, so a parent can tell a late number from a wrong one.
 * Null under a minute. `reportedAt` is the time of day as the screen writes one.
 */
export function deviceShareWords(share: { name: string; usedMs: number }, reportedAt: string): string | null {
  const minutes = usedMinutes(share.usedMs);
  if (minutes < 1) return null;
  return `Includes ${durationLabel(minutes)} on ${share.name}, reported ${reportedAt}`;
}
