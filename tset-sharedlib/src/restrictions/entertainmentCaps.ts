/**
 * Games and Social media can't exceed Entertainment (HAT-1092). A game or a social site counts toward
 * its page's category and toward Games or Social media, and whichever runs out first stops it; most
 * of them are Entertainment, so a Games amount above Entertainment's is never reached and a child
 * sees Games time he can't use. The cap makes that a rule of the limits themselves: Games and
 * Social media are never saved above Entertainment, daily against daily, weekly against weekly, a
 * daily amount against Entertainment's weekly total, and a weekly total against Entertainment's days
 * added up. Every writer (Time limits, the setup wizard, Kinbot, the server) passes its limits
 * through this.
 */

import type { LimitRule } from '../types/usage-limits.types';
import { GAME_ATTRIBUTE } from './games';
import { hasLimitException, ownTimeExceptionOf } from './limitExceptions';

// weeklyLimit.ts imports this file, so its hasWeeklyTotal is restated here rather than imported.
function hasWeeklyTotal(rule: Pick<LimitRule, 'weeklyHours'>): boolean {
  const hours = rule.weeklyHours;
  return typeof hours === 'number' && Number.isFinite(hours) && hours >= 0;
}

export const ENTERTAINMENT_RULE_ID = 'simple-entertainment';
export const LOW_VALUE_RULE_ID = 'simple-junk';
export const EDUTAINMENT_RULE_ID = 'simple-edutainment';
export const GAMES_RULE_ID = 'simple-custom-games';
/** The limits that sit inside Entertainment: Games (HAT-634), Social media, and Low Value (HAT-1389). */
export const CAPPED_BY_ENTERTAINMENT_RULE_IDS = ['simple-custom-games', 'simple-social', LOW_VALUE_RULE_ID] as const;

/**
 * Low Value is part of Entertainment's time (HAT-1389): a parent who gives Entertainment 30 minutes
 * and Low Value 10 gives 30 in all, not 40. Entertainment's limit counts Low Value pages and apps as
 * well as its own, the way it already holds Games and Social media, so a saved Entertainment limit
 * that counts only Entertainment gets Low Value added to its categories. Every matcher (the browser,
 * the desktop and Android compilers) reads a category list as any of its values, so an older app
 * enforces the saved limit with no change. Returns the same array when nothing changed.
 */
export function withLowValueInEntertainment<T extends LimitRule>(rules: T[]): T[] {
  if (!Array.isArray(rules)) return rules;
  let changed = false;
  const next = rules.map((rule) => {
    if (rule?.id !== ENTERTAINMENT_RULE_ID || !Array.isArray(rule.conditions)) return rule;
    let added = false;
    const conditions = rule.conditions.map((condition) => {
      const values = condition?.type === 'eduValue' && Array.isArray(condition.values) ? condition.values : null;
      if (!values || !values.includes('eduval_fun') || values.includes('eduval_junk')) return condition;
      added = true;
      return { ...condition, values: [...values, 'eduval_junk'] };
    });
    if (!added) return rule;
    changed = true;
    return { ...rule, conditions };
  });
  return changed ? next : rules;
}
const OWN_LIMIT_ID_BY_CATEGORY: Record<string, string> = {
  eduval_edutainment: 'simple-edutainment',
  eduval_fun: ENTERTAINMENT_RULE_ID,
  eduval_junk: LOW_VALUE_RULE_ID,
};

/**
 * Whether this limit is the category's own. Entertainment's limit counts Low Value too (HAT-1389), so
 * the first limit that counts Low Value can be Entertainment's: a category's own limit is the one
 * with its id, or one that counts that category and nothing else.
 */
export function isOwnCategoryLimit(rule: Pick<LimitRule, 'id' | 'conditions'> | null | undefined, eduValue: string): boolean {
  if (!rule) return false;
  if (rule.id === OWN_LIMIT_ID_BY_CATEGORY[eduValue]) return true;
  return (rule.conditions || []).some((c) => c?.type === 'eduValue' && Array.isArray(c.values) && c.values.length === 1 && c.values[0] === eduValue);
}

/** Of the limits that count a category, the category's own ones, or all of them when none is its own. */
export function ownCategoryLimitsFirst<T>(matches: T[], eduValue: string, ruleOf: (item: T) => Pick<LimitRule, 'id' | 'conditions'> | null | undefined): T[] {
  const own = matches.filter((item) => isOwnCategoryLimit(ruleOf(item), eduValue));
  return own.length ? own : matches;
}

/**
 * Entertainment as it counts time (HAT-1389). With "Games can have more time than Entertainment" on,
 * Entertainment leaves games out, so it never stops one, but a game's minutes still count toward it:
 * games use Entertainment's time first, then their own. Null when Entertainment counts as it matches:
 * the exception is off, or there is no Games limit.
 */
export function entertainmentCountingGames<T extends LimitRule>(rules: T[] | null | undefined): T | null {
  if (!Array.isArray(rules) || !rules.some((rule) => rule?.id === GAMES_RULE_ID)) return null;
  if (!hasLimitException(rules, 'games-past-entertainment')) return null;
  const ent = rules.find((rule) => rule?.id === ENTERTAINMENT_RULE_ID);
  if (!ent) return null;
  const excludes = (ent.excludes ?? []).filter((c) => !(c?.type === 'attribute' && (c.values ?? []).includes(GAME_ATTRIBUTE)));
  return { ...ent, excludes };
}

/** True while this limit is held inside Entertainment: Games or Social media with no exception, or Low Value. */
export function isHeldInsideEntertainment(rules: LimitRule[] | null | undefined, ruleId: string): boolean {
  if (!(CAPPED_BY_ENTERTAINMENT_RULE_IDS as readonly string[]).includes(ruleId)) return false;
  const exception = ownTimeExceptionOf(ruleId);
  return !exception || !hasLimitException(rules, exception);
}

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** An amount of hours, or null for a whole day (24 hours: a limit on allowed hours alone) or none. */
function amountHours(hours: unknown): number | null {
  return typeof hours === 'number' && Number.isFinite(hours) && hours >= 0 && hours < 24 ? hours : null;
}

/** Entertainment's daily amount on this day, or null when it gives that day no amount. */
function dailyOn(rule: LimitRule, day: number): number | null {
  for (const limit of rule.timeLimits ?? []) {
    if (Array.isArray(limit?.daysOfWeek) && limit.daysOfWeek.includes(day)) return amountHours(limit.hours);
  }
  return null;
}

/**
 * The most Entertainment can have in a week: its weekly total, or its seven days added up when every
 * day has an amount, whichever is less. Null when neither bounds the week.
 */
export function entertainmentWeekCapHours(rule: LimitRule | null | undefined): number | null {
  if (!rule) return null;
  const caps: number[] = [];
  if (hasWeeklyTotal(rule)) caps.push(rule.weeklyHours as number);
  const days = ALL_DAYS.map((day) => dailyOn(rule, day));
  if (days.every((hours) => hours !== null)) caps.push((days as number[]).reduce((a, b) => a + b, 0));
  return caps.length ? Math.min(...caps) : null;
}

/**
 * The limits with Games and Social media held inside Entertainment, and the ids of the limits that
 * were lowered. Returns the same array when nothing was. A day on which Entertainment has no amount
 * caps nothing that day; a whole-day Games entry (allowed hours alone) is no amount and is left.
 */
export function withCapsInsideEntertainment<T extends LimitRule>(sent: T[]): { rules: T[]; lowered: string[] } {
  if (!Array.isArray(sent)) return { rules: sent, lowered: [] };
  // Every writer passes through here, so here is where a saved Entertainment limit takes Low Value in.
  const rules = withLowValueInEntertainment(sent);
  const ent = rules.find((rule) => rule?.id === ENTERTAINMENT_RULE_ID);
  if (!ent) return { rules, lowered: [] };
  const entWeekly = hasWeeklyTotal(ent) ? (ent.weeklyHours as number) : null;
  const weekCap = entertainmentWeekCapHours(ent);
  const lowered: string[] = [];

  const next = rules.map((rule) => {
    // An exception (HAT-1092) gives Games or Social media time of its own: Entertainment leaves it
    // out, so it is no longer held inside it.
    if (!rule || !isHeldInsideEntertainment(rules, rule.id)) return rule;
    let changed = false;
    const timeLimits = Array.isArray(rule.timeLimits)
      ? rule.timeLimits.map((limit) => {
          const hours = amountHours(limit?.hours);
          if (hours === null) return limit;
          const caps = (limit.daysOfWeek ?? []).map((day) => dailyOn(ent, day)).filter((h): h is number => h !== null);
          if (entWeekly !== null) caps.push(entWeekly);
          if (!caps.length) return limit;
          const cap = Math.min(...caps);
          if (hours <= cap) return limit;
          changed = true;
          return { ...limit, hours: cap };
        })
      : rule.timeLimits;
    let out: T = changed ? { ...rule, timeLimits } : rule;
    if (weekCap !== null && hasWeeklyTotal(out) && (out.weeklyHours as number) > weekCap) {
      out = { ...out, weeklyHours: weekCap };
      changed = true;
    }
    if (changed) lowered.push(rule.id);
    return out;
  });
  return lowered.length ? { rules: next, lowered } : { rules, lowered };
}
