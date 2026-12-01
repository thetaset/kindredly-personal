/**
 * Kindredly Companion — Phase 0/1 spike: rule compiler.
 *
 * Compiles the existing browser-scoped `LimitRule[]` down to a small, flat
 * `CompiledDeviceRuleSet` the on-device native evaluator (Android
 * DeviceGuardService / iOS ScreenTimePlugin) can enforce WITHOUT the main
 * app's decision engine being alive. This is the concrete proof of the
 * proposal's "reuse the LimitRule model, push it down to native" claim
 * (docs/proposals/kindredly-companion-device-app-controls.md §5.3).
 *
 * Rule/ruleset types live in tset-sharedlib/types/device-guard.types (shared
 * with the Companion satellite and parent UI); this module owns only the
 * compile step and its options.
 */

import type {
  LimitRule,
  LimitMatchCondition,
  RuleOverride,
  TimeLimit,
} from '../types/usage-limits.types';
import type { InterventionMode } from '../types/activity.types';
import type {
  CompiledDeviceRule,
  CompiledDeviceRuleSet,
  CompiledScheduleWindow,
} from '../types/device-guard.types';
import { ALL_DEVICE_APPS } from '../types/device-guard.types'
import type { CompiledAppPolicy } from '../types/device-guard.types'
import { catalogAppId, type AppCatalogEntry } from './deviceAppPolicy';
import { GAME_ATTRIBUTE, hasGameAttribute } from '../restrictions/games';
import { gamesInConditions } from '../restrictions/gamesList';
import { AI_APP_IDS, AI_ATTRIBUTE, hasAiAttribute } from '../restrictions/ai';
import { hasWeeklyTotal, weeklyBudgetMs } from '../restrictions/weeklyLimit';
import { EDUTAINMENT_RULE_ID, ENTERTAINMENT_RULE_ID, GAMES_RULE_ID, entertainmentCountingGames } from '../restrictions/entertainmentCaps';

const HR_OF_MS = 1000 * 60 * 60

export { ALL_DEVICE_APPS }
export type {
  CompiledDeviceRule,
  CompiledDeviceRuleSet,
  CompiledScheduleWindow,
  CompiledTimeRange,
} from '../types/device-guard.types'

export type CompileOptions = {
  version: number
  now: number
  tzOffsetMinutes: number
  serverTimeSkewMs?: number
  /** Account-level intervention mode (accessControlSettings.usageLimitInterventionMode); default 'block'. */
  mode?: InterventionMode
  safetyAllowlist?: string[]
  /**
   * Today's web time per rule, and (HAT-1086) this family week's under `weekKey`. The week's part is
   * kept only for rules with a weekly total; with none, the ruleset carries no week at all.
   */
  usageSeed?: CompiledDeviceRuleSet['usageSeed']
  /**
   * The child's installed apps with a resolved eduValue, so an `eduValue` limit
   * condition can reach phone apps. Defaults to empty, which reproduces the
   * pre-catalog behaviour exactly — that is what keeps every existing compiler
   * test valid unchanged.
   */
  appCatalog?: AppCatalogEntry[]
  /**
   * Which rules may reach phone apps through a CATEGORY condition (`eduValue`,
   * `socialDesignation`). Defaults to `'all'`, which is the pre-existing behaviour
   * and what every family who has not opted out gets.
   *
   * `'blocksOnly'` is the parent's "don't count phone apps toward usage limits"
   * choice. See `CATEGORY_EXPANSION` below for why that is not the same as
   * withholding the catalog.
   */
  categoryExpansion?: CategoryExpansion
  /**
   * Fully materialized protections. Optional: omitted entirely when the family has
   * nothing blocked, so their ruleset stays byte-identical to a pre-feature one
   * and `fingerprintOf` does not flap.
   */
  appPolicy?: CompiledAppPolicy
}

/**
 * CATEGORY_EXPANSION — what "don't count phone apps toward usage limits" means.
 *
 * It used to mean "withhold the app catalog entirely", which had a consequence
 * nobody chose: a category the parent set to **Blocked** also stopped blocking on the
 * phone. "Social media: Blocked" left Instagram and TikTok completely free on the
 * handset while the parent's screen said they were off.
 *
 * So the opt-out is about ACCOUNTING, not about enforcement. Under `'blocksOnly'` an
 * all-day block still expands to the matching packages; only budgeted rules stop.
 *
 * The report side (`deviceAppAttribution.ts`) still withholds categories under the
 * same setting, and that asymmetry is correct rather than a divergence: the coupling
 * invariant is "the device must never enforce a BUDGET the parent's report cannot
 * explain", and a blocked rule has no budget to spend.
 */
export type CategoryExpansion = 'all' | 'blocksOnly'

export const DEFAULT_SAFETY_ALLOWLIST = [
  'com.thetaset.companion',
  'com.thetaset.kindred',
]

function appIdConditions(conditions: LimitMatchCondition[] | undefined): LimitMatchCondition[] {
  return (conditions ?? []).filter((c) => c.type === 'appId')
}

/**
 * The apps of the games a rule names (`game` condition, HAT-634): one game's app on every platform,
 * from the games list. Named apps, like an explicit `appId`, so they need no catalog and no account
 * setting turns them off: the parent chose that game.
 */
function namedGameAppIds(rule: LimitRule): string[] {
  return gamesInConditions(rule.conditions).flatMap((game) => game.apps)
}

/**
 * The AI limit's apps (HAT-1359): its `ai` attribute matches a listed AI site on the web and the
 * listed AI apps on a phone or computer. Named apps, like a game's: no catalog needed. A rule that
 * also names sites or library items is narrowed to those on the web, so it adds no apps here.
 */
function namedAiAppIds(rule: LimitRule): string[] {
  return hasAiAttribute(rule.conditions) && !hasBrowserTarget(rule) ? [...AI_APP_IDS] : []
}

/** Conditions only a browser can test: a page's library item, its address, or what it is doing. */
const BROWSER_TARGET_TYPES = new Set<string>(['itemIds', 'urlPatterns', 'attribute'])

/**
 * A rule that names sites or library items. A category beside them narrows those sites on the
 * web ("Entertainment on YouTube": `checkConditionList` ANDs the two), so on a phone it adds
 * nothing: expanding it would count every entertainment app against a YouTube limit (HAT-596).
 */
function hasBrowserTarget(rule: LimitRule): boolean {
  // The Games and AI attributes are not browser-only targets: on a device they name the Games app
  // type (`expandGameAppIds`) and the listed AI apps (`namedAiAppIds`). Video playback, the other
  // attribute, is only knowable in a browser.
  return (rule.conditions ?? []).some((c) =>
    BROWSER_TARGET_TYPES.has(c.type) && !(c.type === 'attribute' && (c.values ?? []).every((v) => v === GAME_ATTRIBUTE || v === AI_ATTRIBUTE)))
}

/**
 * Fold today's `RuleOverride`s (bonus time, "block again at", temporary grants)
 * into the rules before compiling, so the device sees the same allowance the
 * browser does.
 *
 * This mirrors `UsageSummaryCache.buildLimitRuleListInfo`, where an override
 * REPLACES today's TimeLimit wholesale — hours and timeRanges both. The device
 * ruleset spans every day of the week, so we rewrite today's day-of-week only
 * and leave the other days as authored; overrides expire at midnight anyway.
 *
 * Without this, a parent granting extra time changes nothing on the phone and
 * the shield stays up.
 *
 * A rule with a weekly total (HAT-1086) is read as the browser reads it: the
 * override's hours above today's own amount are added to `weeklyHours` as well,
 * so the extra time gets the child past the week too. On a day with no amount
 * of its own the rule has no daily cap, so today's TimeLimit is left absent and
 * the override adds only to the week.
 */
export function applyOverrides(
  rules: LimitRule[],
  overrides: RuleOverride[] | null | undefined,
  dowIndex: number,
  now: number,
): LimitRule[] {
  const byRuleId = new Map<string, RuleOverride>()
  for (const o of overrides ?? []) {
    if (o?.ruleId && o.timeLimit && o.expiresAt > now) byRuleId.set(o.ruleId, o)
  }
  if (byRuleId.size === 0) return rules

  return rules.map((rule) => {
    const override = byRuleId.get(rule.id)
    if (!override) return rule
    if (hasWeeklyTotal(rule)) return withWeeklyOverride(rule, override, dowIndex)
    return withTodayOverride(rule, override, dowIndex)
  })
}

/** Today's TimeLimit replaced wholesale by the override's; the other days as authored. */
function withTodayOverride(rule: LimitRule, override: RuleOverride, dowIndex: number): LimitRule {
  const otherDays = (rule.timeLimits ?? [])
    .map((tl) => ({ ...tl, daysOfWeek: (tl.daysOfWeek ?? []).filter((d) => d !== dowIndex) }))
    .filter((tl) => tl.daysOfWeek.length > 0)
  const today: TimeLimit = { ...override.timeLimit, daysOfWeek: [dowIndex] }
  return { ...rule, timeLimits: [today, ...otherDays] }
}

/**
 * Extra time on a rule with a weekly total, as `UsageSummaryCache` gives it: today's amount is the
 * first TimeLimit for today, else one with no days (every day), and the extra is the override's
 * hours above it, 0 at least.
 */
function withWeeklyOverride(rule: LimitRule, override: RuleOverride, dowIndex: number): LimitRule {
  const limits = rule.timeLimits ?? []
  const todays = limits.find((tl) => (tl.daysOfWeek ?? []).includes(dowIndex))
    ?? limits.find((tl) => (tl.daysOfWeek ?? []).length === 0)
  const overrideHours = Number(override.timeLimit.hours)
  const extraHours = Number.isFinite(overrideHours) ? Math.max(0, overrideHours - (todays?.hours || 0)) : 0
  const weeklyHours = (rule.weeklyHours as number) + extraHours
  if (!todays) return { ...rule, weeklyHours }
  return { ...withTodayOverride(rule, override, dowIndex), weeklyHours }
}

/**
 * Packages whose resolved eduValue satisfies the rule's `eduValue` condition.
 *
 * This is what makes "2 hours of entertainment" mean two hours across the web AND
 * the phone. Before it, a category budget could not match a device app at all —
 * app sessions upload with no category — so a child could spend four hours in a
 * game and burn none of an entertainment limit.
 *
 * Returns nothing when the catalog is empty, which is what preserves the previous
 * behaviour for any caller that has no inventory (and every pre-existing test).
 */
export function expandEduValueAppIds(rule: LimitRule, catalog: AppCatalogEntry[]): string[] {
  const wanted = new Set(
    (rule.conditions ?? []).filter((c) => c.type === 'eduValue').flatMap((c) => c.values),
  )
  if (wanted.size === 0 || catalog.length === 0 || hasBrowserTarget(rule)) return []
  return catalog.filter((a) => wanted.has(a.eduValue)).map(catalogAppId)
}

/** `non-social` in either spelling the browser side accepts (`ActivityUtils.ts:203`). */
const NON_SOCIAL_VALUES = new Set(['non-social', 'nonsocial'])

/**
 * Packages in the `social` app category, for a rule carrying a `socialDesignation`
 * condition — the "Social media" row in the limits editor.
 *
 * Without this the row is silently browser-only: it compiles to no device rule at
 * all, so "Social media: blocked" leaves Instagram, Snapchat and TikTok completely
 * unrestricted on the child's phone while the parent's screen says they are off.
 *
 * ⚠️ Only the AFFIRMATIVE direction crosses to the phone. On the web `non-social`
 * means "everything that isn't a feed"; on a phone that is every app the child
 * owns, so expanding it would turn a narrow social limit into a whole-device budget
 * the parent never authored. Those rules expand to nothing and stay browser-only.
 *
 * The graded values (`light`/`core`/`high`/`levelN`) are all "social to at least
 * degree N", and an app is either in the social category or it is not — there is no
 * per-app level to compare against — so every affirmative form resolves the same
 * way. An empty `values` array is affirmative too, matching `checkConditionList`.
 */
export function expandSocialAppIds(rule: LimitRule, catalog: AppCatalogEntry[]): string[] {
  if (catalog.length === 0 || hasBrowserTarget(rule)) return []
  const conditions = (rule.conditions ?? []).filter((c) => c.type === 'socialDesignation')
  if (conditions.length === 0) return []
  const affirmative = conditions.some((c) => {
    const values = (c.values ?? []).map((v) => String(v).toLowerCase())
    return values.length === 0 || values.some((v) => !NON_SOCIAL_VALUES.has(v))
  })
  if (!affirmative) return []
  return catalog.filter((a) => a.categoryId === 'social').map(catalogAppId)
}

/**
 * Apps in the `games` app type, for the Games limit (HAT-634): its `game` attribute matches a listed
 * game site on the web and every game app on a phone or computer — the Games type from Android's
 * category, the curated seed, every Steam title and a Linux desktop file that says Game.
 *
 * Like Social media, only a rule that names nothing narrower expands: a Games attribute beside sites
 * or library items would narrow those sites on the web, so it adds no apps here.
 */
export function expandGameAppIds(rule: LimitRule, catalog: AppCatalogEntry[]): string[] {
  if (catalog.length === 0 || hasBrowserTarget(rule) || !hasGameAttribute(rule.conditions)) return []
  return catalog.filter((a) => a.categoryId === 'games').map(catalogAppId)
}

/**
 * A rule that turns its content off for the whole day, every day it covers — what the
 * limits editor calls **Blocked**. It stores that as `hours: 0` (see the ladder note
 * in `UsageLimitsSimpleComponent`: "A 0-min cap = blocked").
 *
 * A rule with no `timeLimits` at all is NOT this: it imposes nothing, and treating it
 * as a block would turn an unconfigured category into a device-wide ban.
 *
 * ⚠️ An override granting bonus time rewrites today's TimeLimit (`applyOverrides`
 * above), so a Blocked rule the parent has just granted time on stops matching here
 * and, under `'blocksOnly'`, stops reaching the phone for the rest of the day. That is
 * the parent's own decision taking effect, not a leak — they lifted the block.
 */
export function isAllDayBlockRule(rule: LimitRule): boolean {
  const limits = rule.timeLimits ?? []
  if (limits.length === 0) return false
  return limits.every((tl) => (tl.hours ?? 0) === 0)
}

/** Whether this rule's CATEGORY conditions may expand under the current mode. */
function categoryExpansionAllowed(rule: LimitRule, mode: CategoryExpansion): boolean {
  return mode === 'all' || isAllDayBlockRule(rule)
}

/**
 * True when a rule should enforce against device apps at all.
 *
 * Three ways in: an explicit `appId` condition (specific packages, or the
 * `ALL_DEVICE_APPS` sentinel the "Also count time in phone apps" toggle appends),
 * an `eduValue` condition that some installed app resolves to, or a
 * `socialDesignation` condition with social apps installed.
 *
 * `type: 'all'` deliberately does NOT qualify — it used to imply whole-device
 * blocking, which meant setting an overall daily limit silently shielded every app
 * on the child's phone with nothing in the UI saying so.
 *
 * ⚠️ This is UNSAFE to pass to `Array.filter` directly: filter supplies
 * `(value, index, array)`, so the index arrives as `catalog` and the array as
 * `categoryExpansion`. It type-checks either way, so the compiler will not save you —
 * both call sites pass an arrow for this reason.
 *
 * The explicit throw below is deliberate, and it is checked rather than left to
 * happen incidentally further down. Letting a non-array catalog fall through would
 * turn the mistake into rules that quietly stop reaching the phone, which is far
 * harder to notice than a crash in a test. (It used to blow up on its own inside
 * `expandEduValueAppIds`; adding the third parameter gave the bad call a path that
 * returned `false` before ever getting there, so the guard is now stated outright.)
 */
export function isDeviceAppRule(
  rule: LimitRule,
  catalog: AppCatalogEntry[] = [],
  categoryExpansion: CategoryExpansion = 'all',
): boolean {
  if (!Array.isArray(catalog)) {
    throw new TypeError('isDeviceAppRule: catalog must be an array — did you pass it bare to Array.filter?')
  }
  // First and unconditionally: an explicit appId is a per-rule opt-in the parent made
  // deliberately, and no account-level accounting preference should undo it.
  if (appIdConditions(rule.conditions).length > 0) return true
  if (namedGameAppIds(rule).length > 0) return true
  if (namedAiAppIds(rule).length > 0) return true
  if (!categoryExpansionAllowed(rule, categoryExpansion)) return false
  if (expandEduValueAppIds(rule, catalog).length > 0) return true
  if (expandGameAppIds(rule, catalog).length > 0) return true
  return expandSocialAppIds(rule, catalog).length > 0
}

/**
 * The rules that reach a device (HAT-1389): those with an app on it (`isDeviceAppRule`), and the
 * rules they share time with, so the device can work the sums itself. Edu-tainment and Entertainment
 * go together, and Entertainment goes with Games while games use its time first. One that reaches a
 * device only for that has no apps there, so it never stops one: it brings its amount and its web
 * time (the seed). Without it, Edu-tainment's web time past its own was missing from Entertainment on
 * a phone with no Edu-tainment app. In the order given. `deviceRulesOf` in `DeviceSettingsCompiler.kt`.
 */
export function deviceRulesOf(
  rules: LimitRule[],
  catalog: AppCatalogEntry[] = [],
  categoryExpansion: CategoryExpansion = 'all',
): LimitRule[] {
  const ids = new Set(rules.filter((rule) => isDeviceAppRule(rule, catalog, categoryExpansion)).map((rule) => rule.id))
  const present = new Set(rules.map((rule) => rule.id))
  const pair = (from: string, to: string) => { if (ids.has(from) && present.has(to)) ids.add(to) }
  if (entertainmentCountingGames(rules)) pair(GAMES_RULE_ID, ENTERTAINMENT_RULE_ID)
  pair(ENTERTAINMENT_RULE_ID, EDUTAINMENT_RULE_ID)
  pair(EDUTAINMENT_RULE_ID, ENTERTAINMENT_RULE_ID)
  return rules.filter((rule) => ids.has(rule.id))
}

/**
 * The apps a rule leaves out (`excludes`, HAT-1092): an exception such as "Games can have more time
 * than Entertainment" leaves every game app out of Entertainment. Read as the browser reads it
 * (`checkRuleConditions`): games by the Games app type, social media by the social category, a
 * category by the app's resolved eduValue.
 */
export function excludedAppIds(rule: LimitRule, catalog: AppCatalogEntry[]): Set<string> {
  const out = new Set<string>()
  for (const c of rule.excludes ?? []) {
    // Skipped as the browser and Guard skip it, so a malformed entry never stops the compile.
    if (!c) continue
    const values = (c.values ?? []).map((v) => String(v))
    const matches = (a: AppCatalogEntry): boolean => {
      if (c.type === 'attribute') return values.includes(GAME_ATTRIBUTE) && a.categoryId === 'games'
      if (c.type === 'socialDesignation') {
        const affirmative = values.length === 0 || values.some((v) => !NON_SOCIAL_VALUES.has(v.toLowerCase()))
        return affirmative && a.categoryId === 'social'
      }
      if (c.type === 'eduValue') return values.includes(a.eduValue)
      return false
    }
    for (const a of catalog) if (matches(a)) out.add(catalogAppId(a))
  }
  return out
}

/**
 * The apps a rule counts on a device: its named apps and games, then its categories' apps, less
 * what the rule leaves out. Apps a guardian named stay: a leave-out narrows a category, never a pick.
 * Exported so the Blocked page's app rows (`blockedPageRows`) read the same expansion the phone compiles.
 */
export function resolveAppIds(
  rule: LimitRule,
  catalog: AppCatalogEntry[] = [],
  categoryExpansion: CategoryExpansion = 'all',
): string[] | typeof ALL_DEVICE_APPS {
  const explicit = [...appIdConditions(rule.conditions).flatMap((c) => c.values), ...namedGameAppIds(rule), ...namedAiAppIds(rule)]
  if (explicit.includes(ALL_DEVICE_APPS)) return ALL_DEVICE_APPS
  if (!categoryExpansionAllowed(rule, categoryExpansion)) return [...new Set(explicit)]
  // Union, not intersection. `checkConditionList` ANDs conditions on the web side,
  // so a rule carrying two different condition types would mean something narrower
  // there than here. The one mix the authoring UI writes is a limit on sites or library
  // items in one category (HAT-596), and the category expands to no apps beside those
  // (`hasBrowserTarget`), so only the apps the parent named count. Apps with a category
  // and no site stay a union; the UI does not write that.
  //
  // De-dupe, preserve first-seen order for deterministic output.
  const excluded = excludedAppIds(rule, catalog)
  const expanded = [
    ...expandEduValueAppIds(rule, catalog),
    ...expandSocialAppIds(rule, catalog),
    ...expandGameAppIds(rule, catalog),
  ].filter((id) => !excluded.has(id))
  return [...new Set([...explicit, ...expanded])]
}

function compileRule(
  rule: LimitRule,
  priority: number,
  mode: InterventionMode,
  catalog: AppCatalogEntry[],
  categoryExpansion: CategoryExpansion,
): CompiledDeviceRule {
  const dailyBudgetMsByDow: Record<number, number> = {}
  const schedule: CompiledScheduleWindow[] = []
  for (const tl of rule.timeLimits ?? []) {
    const budgetMs = Math.max(0, Math.round(tl.hours * HR_OF_MS))
    for (const dow of tl.daysOfWeek ?? []) {
      // Multiple TimeLimits touching the same day: take the most generous budget.
      dailyBudgetMsByDow[dow] = Math.max(dailyBudgetMsByDow[dow] ?? 0, budgetMs)
    }
    if (tl.timeRanges && tl.timeRanges.length > 0) {
      schedule.push({ daysOfWeek: [...(tl.daysOfWeek ?? [])], timeRanges: tl.timeRanges.map((r) => ({ ...r })) })
    }
  }
  // HAT-1086. A day missing from `dailyBudgetMsByDow` is unlimited on every device (`budgetBlocks`
  // returns early), so a rule with only a weekly total that day is limited by the week alone.
  const weekly = weeklyBudgetMs(rule)
  return {
    ruleId: rule.id,
    name: rule.name,
    mode,
    appIds: resolveAppIds(rule, catalog, categoryExpansion),
    schedule,
    dailyBudgetMsByDow,
    priority,
    // Spread, like `coversEverything`: a rule with no weekly total emits no key, so its JSON is unchanged.
    ...(weekly !== null ? { weeklyBudgetMs: weekly } : {}),
    // Spread, so a normal rule emits no key at all and its JSON — and therefore
    // `fingerprintOf()` — is byte-identical to before. Emitting `false` everywhere
    // would re-push every ruleset once for a purely cosmetic field.
    ...(rule.type === 'all' ? { coversEverything: true } : {}),
  }
}

/**
 * The seed as a device reads it. The week's part (HAT-1086) only when a compiled rule has a weekly
 * total and the caller counted the week, and only for those rules: any other ruleset carries the
 * day's seed alone, as before.
 */
function usageSeedFor(
  seed: CompileOptions['usageSeed'],
  rules: CompiledDeviceRule[],
): CompiledDeviceRuleSet['usageSeed'] {
  if (!seed) return { dateKey: '', perRuleUsedMs: {} }
  const { weekKey, perRuleWeekUsedMs, ...day } = seed
  const weeklyIds = new Set(rules.filter((r) => r.weeklyBudgetMs !== undefined).map((r) => r.ruleId))
  if (!weekKey || weeklyIds.size === 0) return day
  const week: Record<string, number> = {}
  for (const [ruleId, ms] of Object.entries(perRuleWeekUsedMs ?? {})) {
    if (weeklyIds.has(ruleId) && typeof ms === 'number' && ms > 0) week[ruleId] = ms
  }
  return { ...day, weekKey, perRuleWeekUsedMs: week }
}

/**
 * Pure, deterministic compile. `now`/tz are passed in (not read from the
 * environment) so the output is reproducible and unit-testable.
 */
/**
 * Time one limit takes from another (HAT-1389), as fields on the compiled rules. Every device works
 * the same sums from them (`ruleEvaluator.ts`, `RuleEvaluator.kt`), and the browser the same in
 * `UsageSummaryCache`:
 * - Edu-tainment's `spillIntoRuleId`: once its own day's amount is used, it goes on in what is left of
 *   Entertainment's, and those minutes count toward Entertainment.
 * - With "Games can have more time than Entertainment" on, Entertainment's `countAlsoAppIds` are the
 *   games it leaves out, whose minutes still count toward it (it does not stop them), and Games'
 *   `budgetFromRuleId` measures Games' amount against Entertainment's whole day, games included:
 *   games use Entertainment's time first, then their own.
 * Each field is spread in only where it applies, so any other rule's JSON is unchanged.
 */
function withSharedTime(compiled: CompiledDeviceRule[], rules: LimitRule[], catalog: AppCatalogEntry[], categoryExpansion: CategoryExpansion): CompiledDeviceRule[] {
  const at = (id: string) => compiled.findIndex((rule) => rule.ruleId === id)
  const ent = at(ENTERTAINMENT_RULE_ID)
  if (ent < 0) return compiled
  const out = compiled.slice()
  const edu = at(EDUTAINMENT_RULE_ID)
  if (edu >= 0) out[edu] = { ...out[edu], spillIntoRuleId: ENTERTAINMENT_RULE_ID }
  const games = at(GAMES_RULE_ID)
  const counting = games >= 0 ? entertainmentCountingGames(rules) : null
  if (counting) {
    const withGames = resolveAppIds(counting, catalog, categoryExpansion)
    const own = out[ent].appIds
    const countAlso = Array.isArray(withGames) && Array.isArray(own) ? withGames.filter((id) => !own.includes(id)) : []
    if (countAlso.length) out[ent] = { ...out[ent], countAlsoAppIds: countAlso }
    out[games] = { ...out[games], budgetFromRuleId: ENTERTAINMENT_RULE_ID }
  }
  return out
}

export function compileDeviceRules(rules: LimitRule[], opts: CompileOptions): CompiledDeviceRuleSet {
  const mode = opts.mode ?? 'block'
  const catalog = opts.appCatalog ?? []
  const categoryExpansion = opts.categoryExpansion ?? 'all'
  const deviceRules = withSharedTime(deviceRulesOf(rules, catalog, categoryExpansion)
    .map((rule, i) => compileRule(rule, i, mode, catalog, categoryExpansion)), rules, catalog, categoryExpansion)
  return {
    version: opts.version,
    generatedAt: opts.now,
    tzOffsetMinutes: opts.tzOffsetMinutes,
    serverTimeSkewMs: opts.serverTimeSkewMs ?? 0,
    rules: deviceRules,
    safetyAllowlist: opts.safetyAllowlist ?? DEFAULT_SAFETY_ALLOWLIST,
    usageSeed: usageSeedFor(opts.usageSeed, deviceRules),
    // Spread rather than assigned, so an absent policy leaves no key at all.
    // Emitting `appPolicy: undefined` would still change the JSON and re-push.
    ...(opts.appPolicy ? { appPolicy: opts.appPolicy } : {}),
  }
}
