/**
 * Today's limit as enforcement reads it, and the overrides that only move allowed hours. Shared by
 * every writer of extra time.
 *
 * The most extra time a day a limit could be given (HAT-950 rule B, `extraTimeMax`) is gone: its
 * setting was removed (HAT-1335), and a value a family saved before is no longer read (HAT-1438), so
 * a grant lands on every limit it is given to in full.
 */
import type {LimitRule, RuleOverride, TimeLimit} from '../types/usage-limits.types';

/**
 * The limit a child is held to on a weekday: that day's entry, else a legacy entry with no days at
 * all, as enforcement reads it (UsageSummaryCache, useRuleOverrides.getTodaysLimit).
 */
export function enforcedTimeLimitOn(rule: LimitRule | null | undefined, dayOfWeek: number): TimeLimit | null {
  const list = Array.isArray(rule?.timeLimits) ? rule!.timeLimits : [];
  return (
    list.find(tl => Array.isArray(tl?.daysOfWeek) && tl.daysOfWeek.includes(dayOfWeek)) ||
    list.find(tl => !Array.isArray(tl?.daysOfWeek) || tl.daysOfWeek.length === 0) ||
    null
  );
}

/** An override that only moves a limit's allowed hours for other limits' extra time (`RuleOverride.hoursFor`, HAT-1146). */
export function isHoursOnlyOverride(override: RuleOverride | null | undefined): boolean {
  return Array.isArray(override?.hoursFor) && override!.hoursFor!.length > 0;
}
