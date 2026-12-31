/**
 * TypeScript mirror of the `CompiledDeviceRuleSet` that `compileDeviceSettings` makes
 * (`types/device-guard.types`), parsed from its JSON. Pure data — evaluation lives in `ruleEvaluator.ts`.
 *
 * One file for the computer Companion and the iPhone Companion (IOSC-3), which runs it in
 * JavaScriptCore: nothing here may read `process`, the console or the device's clock.
 *
 * This is a deliberate port of Android's `rules/DeviceRuleModel.kt`, field for field and default
 * for default. The two devices consume the same wire format from the same compiler, and the whole
 * class of bug this guards against is "a renamed field compiles cleanly on both sides and shows up
 * only as a computer that quietly stopped enforcing a parent's limit". When changing anything here,
 * change it there too — `compiledRuleSet.golden.json` is the fixture both sides are pinned to.
 *
 * Package-id normalization: the compiler emits ids as raw package names, but the wire contract
 * allows a `<platform>:` prefix. Only THIS platform's prefix is stripped — an `android:` id must
 * stay distinguishable on a Mac rather than quietly becoming a bundle id, and `steam:<appid>` is
 * kept intact because for a Steam title that prefix IS the identity (the computer Companion's
 * `steamAlias.ts`). A computer strips every computer prefix, as it always has; an iPhone strips
 * only `ios:`, because many apps have one bundle id on a Mac and on an iPhone, and a guardian's yes
 * on the Mac must not open the app on the iPhone.
 */

/** The device a ruleset is read on: one of the computers, or an iPhone (IOSC-3). */
/**
 * `android` is read here only by the simulator (HAT-737, AND-3), to decide a phone's ruleset as
 * Guard's own parser (`DeviceRuleModel.kt`) reads it; Guard decides with its own Kotlin.
 */
export type RuleSetPlatform = 'macos' | 'windows' | 'linux' | 'ios' | 'android'

export const ALL_DEVICE_APPS = 'all-device-apps'

export type RuleAction = 'allow' | 'warn' | 'block'

/**
 * Map the compiler's InterventionMode string to the on-device action, exactly as Android's
 * `actionForMode` in `DeviceRuleModel.kt` does.
 *
 * This used to be "block, else warn", so a family that chose `track-only` (watch and say nothing)
 * got reminder banners on a Mac, and a mode this build does not know softened to a reminder. Guard
 * already did it the way below, for the reasons written there (UX-018). The shared decision fixture
 * `14-track-only-mode` found the difference (DCP-6).
 *
 * An unrecognised mode is BLOCK, not WARN: a value this build does not understand is more safely
 * read as "enforce" than as "soften", so a newer server sending a new mode cannot quietly turn a
 * child's limits into reminders.
 */
export function actionForMode(mode: string): RuleAction {
  switch (String(mode || '').toLowerCase()) {
    case 'block':
      return 'block'
    case 'warn':
    case 'reminder':
      return 'warn'
    case 'track-only':
      return 'allow'
    default:
      return 'block'
  }
}

/** A half-open ALLOWED window, minutes since local midnight. Wraps past midnight if end <= start. */
export type DeviceTimeRange = { startMin: number; endMin: number }

export function rangeContains(range: DeviceTimeRange, minuteOfDay: number): boolean {
  return range.endMin > range.startMin
    ? minuteOfDay >= range.startMin && minuteOfDay < range.endMin
    : minuteOfDay >= range.startMin || minuteOfDay < range.endMin // wraps midnight
}

export type DeviceScheduleWindow = { daysOfWeek: Set<number>; timeRanges: DeviceTimeRange[] }

export type DeviceRule = {
  ruleId: string
  name: string
  mode: string
  /** null == every device app (the ALL_DEVICE_APPS sentinel). */
  appIds: Set<string> | null
  schedule: DeviceScheduleWindow[]
  dailyBudgetMsByDow: Map<number, number>
  /**
   * The weekly total in ms (HAT-1086), or null when the rule has none. It limits every day, a day
   * with no `dailyBudgetMsByDow` entry too, from Monday's start on the ruleset's clock. Optional so
   * a rule built before it existed reads as none.
   */
  weeklyBudgetMs?: number | null
  priority: number
  /**
   * This rule is the child's overall allowance, not a limit on one kind of thing.
   *
   * Purely for what the child is told. `name` is authored for the parent's editor, and the overall
   * rule's stored name is the internal "All Content" — fine in a settings list, wrong on the one
   * screen whose entire job is explaining to a kid why their computer stopped. With this set the
   * block window says "your screen time" instead of naming the rule.
   */
  coversEverything: boolean
  /**
   * Time one limit takes from another (HAT-1389), as sharedlib's `CompiledDeviceRule` says. Optional
   * so a rule built before them reads as none.
   * - `spillIntoRuleId` (Edu-tainment): past its own day's budget it goes on in that rule's.
   * - `countAlsoAppIds` (Entertainment): apps whose minutes count toward it, though it never stops them.
   * - `budgetFromRuleId` (Games): its budget is measured against that rule's whole day too.
   */
  spillIntoRuleId?: string | null
  countAlsoAppIds?: Set<string> | null
  budgetFromRuleId?: string | null
}

export function ruleAppliesTo(rule: DeviceRule, pkg: string): boolean {
  return rule.appIds === null || rule.appIds.has(pkg)
}

export function ruleAction(rule: DeviceRule): RuleAction {
  return actionForMode(rule.mode)
}

/**
 * The parent's app protections, already flattened by the extension's `compileAppPolicy` into the
 * one thing the device needs: a set of packages that are off, full stop.
 *
 * Categories are NOT sent. Expanding "block app stores" into concrete packages happens on the
 * authoring side against the shipped seed map, so a store the child installs next month is covered
 * without this process knowing anything about categories — and it stays a single set-membership
 * test on a hot path.
 */
/** `newApps`: the blocked apps that are blocked only for being new (NAP-6), for the shield's words. */
/** `blockedBy`: this computer's id → the App controls category that blocked it (HAT-1348). */
export type DeviceBlockPolicy = { blocked: Set<string>; newApps?: Set<string>; blockedBy?: Map<string, string> }

/** One stretch of Family Downtime, epoch ms, end exclusive. */
export type DowntimeInterval = { startMs: number; endMs: number }

/**
 * Family Downtime as the server worked it out: actual times, never a schedule, so this computer never
 * has to know the family's midnight or daylight-saving rules. Port of Android's
 * `CompiledFamilyDowntime`. Past `horizonEndMs` the times are treated as absent.
 */
export type DeviceFamilyDowntime = {
  intervals: DowntimeInterval[]
  horizonEndMs: number
  allowAppIds: Set<string>
  note: string | null
}

/** The stretch running at `nowMs`, or null. */
export function downtimeActiveAt(downtime: DeviceFamilyDowntime | null | undefined, nowMs: number): DowntimeInterval | null {
  if (!downtime || nowMs >= downtime.horizonEndMs) return null
  return downtime.intervals.find((i) => nowMs >= i.startMs && nowMs < i.endMs) || null
}

/** The Browsers setting (HAT-1348); `DeviceBrowsersLevel` in tset-sharedlib. */
export type BrowsersLevel = 'any' | 'withKindredly' | 'lockedDown'

export type DeviceRuleSet = {
  /** The Browsers setting as a guardian chose it, or absent when nobody did (HAT-1348). */
  browsers?: BrowsersLevel
  /** The parent's running-out reminder (HAT-737, finding 3); absent from an older compile. */
  runningOutWarnMs?: number
  version: number
  generatedAt: number
  /**
   * Minutes to ADD to UTC to get the family's local time (UTC+2 => +120), i.e. the negation of JS
   * `Date.getTimezoneOffset()`. Schedule windows are evaluated against this rather than the
   * machine's own timezone, so changing the clock cannot defeat a rule.
   */
  tzOffsetMinutes: number
  serverTimeSkewMs: number
  rules: DeviceRule[]
  safetyAllowlist: Set<string>
  usageSeedDateKey: string
  usageSeedPerRuleMs: Map<string, number>
  /**
   * This family week's web time per rule, today's included, and the Monday it was counted under
   * (HAT-1086). Counted only while that is still this week. Empty from a ruleset with no weekly total.
   */
  usageSeedWeekKey?: string
  usageSeedPerRuleWeekMs?: Map<string, number>
  /**
   * Null when the parent has blocked nothing — which is also what an older extension that predates
   * protections sends, so absent must behave exactly as it did before the field existed.
   */
  appPolicy: DeviceBlockPolicy | null
  /** Absent or null when the family has none, and from an older extension that predates it. */
  familyDowntime?: DeviceFamilyDowntime | null
  /**
   * "Pause all restrictions" (`restrictionsPause` in sharedlib). `untilMs` 0 means until the guardian
   * turns it off. Absent or null when no pause is in force, and from an older compile.
   */
  restrictionsPause?: DeviceRestrictionsPause | null
  /**
   * Always allowed apps (HAT-152): open during Family Downtime and past every time limit, and their
   * time counts toward no budget. An app block still closes one. Absent from an older compile.
   */
  alwaysAllowAppIds?: Set<string>
  /**
   * A phone's apps whose time is not screen time (HAT-952): they spend no budget, as on Guard. Only a
   * phone's compile has them, so a computer's ruleset never does.
   */
  notCountedAppIds?: Set<string>
  /**
   * Apps a guardian allowed from a request, each until `until` (HAT-178). Nothing blocks one until
   * then, as with "Ask in person"; checked on every decision, so the block returns on time offline.
   */
  appGrants?: { pkg: string; until: number }[]
  /**
   * Earn access rules (HAT-836), each with the apps it closes while it holds (`earnAccessHoldingAt`).
   * Empty when none can hold an app here.
   */
  earnAccessHolds?: DeviceEarnAccessHold[]
  /** "Block all access" (CMP-118): the apps it closes until `untilMs`, 0 meaning until turned off. */
  blockAll?: DeviceBlockAll | null
  /** The Daily Check-in (CMP-117): the apps it closes until `releasedUntilMs`. */
  checkin?: DeviceCheckin | null
}

/** Guard's `CompiledBlockAll`. `everything`: a guardian chose Everything (HAT-1578). */
export type DeviceBlockAll = { untilMs: number; appIds: Set<string>; everything?: boolean }

/** Guard's `CompiledCheckin`. `self`: the child checks in; `guardian`: a parent does. */
export type DeviceCheckin = { mode: 'self' | 'guardian'; releasedUntilMs: number; appIds: Set<string> }

export function blockAllActiveAt(blockAll: DeviceBlockAll | null | undefined, nowMs: number): boolean {
  return !!blockAll && (blockAll.untilMs === 0 || nowMs < blockAll.untilMs)
}

/**
 * Whether Block all names one of the app's packages. Everything (HAT-1578) leaves a computer's browser
 * with Kindredly in it to Kindredly, which closes every page there; Guard has no such browsers.
 */
export function blockAllCloses(blockAll: DeviceBlockAll, pkgs: readonly string[], kindredlyBrowsers?: ReadonlySet<string>): boolean {
  const named = pkgs.filter((pkg) => blockAll.appIds.has(pkg))
  if (!named.length) return false
  if (!blockAll.everything || !kindredlyBrowsers?.size) return true
  return named.some((pkg) => !kindredlyBrowsers.has(pkg))
}

/** Holding until today's is done; the release lasts until the check-in's reset, so this needs only the clock. */
export function checkinHoldingAt(checkin: DeviceCheckin | null | undefined, nowMs: number): boolean {
  return !!checkin && !(checkin.releasedUntilMs > nowMs)
}

/** Never throws, like `parseEarnAccess`. No apps means nothing to close: null. */
export function parseBlockAll(value: unknown, platform?: RuleSetPlatform): DeviceBlockAll | null {
  if (!isRecord(value)) return null
  const appIds = stringSet(value.appIds, platform)
  const untilMs = Number(value.untilMs)
  if (!appIds.size) return null
  const ends = { untilMs: Number.isFinite(untilMs) && untilMs > 0 ? untilMs : 0, appIds }
  return value.everything === true ? { ...ends, everything: true } : ends
}

export function parseCheckin(value: unknown, platform?: RuleSetPlatform): DeviceCheckin | null {
  if (!isRecord(value)) return null
  const appIds = stringSet(value.appIds, platform)
  if (!appIds.size) return null
  const releasedUntilMs = Number(value.releasedUntilMs)
  return {
    // Anything but `self` is a parent's: the stricter reading, as the browser's legacy mode is.
    mode: value.mode === 'self' ? 'self' : 'guardian',
    releasedUntilMs: Number.isFinite(releasedUntilMs) && releasedUntilMs > 0 ? releasedUntilMs : 0,
    appIds,
  }
}

/**
 * One Earn access rule with its apps as local ids. Guard's `CompiledEarnAccessHold`.
 *
 * `open` is when the rule is open (opened for its day or week, or a day it does not apply), worked out
 * in the family timezone by the compile, so the rule holds again at the family's midnight with no
 * recompile and no push (EA-15). Absent from an older compile, which sent only the rules holding
 * when it ran: such a rule holds until the next ruleset.
 */
export type DeviceEarnAccessHold = { ruleId: string; name: string; appIds: Set<string>; open?: DowntimeInterval[] }

/** Whether the rule holds at `nowMs`: always, unless now is inside one of its open times. */
export function earnAccessHoldingAt(hold: DeviceEarnAccessHold, nowMs: number): boolean {
  return !hold.open?.some((i) => nowMs >= i.startMs && nowMs < i.endMs)
}

/**
 * Never throws, like `parseAppPolicy`: a malformed `earnAccess` must not reject the ruleset and strand
 * the computer without its time limits. A rule with no id or no apps is dropped; malformed open times
 * are dropped, which leaves the rule holding.
 *
 * `rules` is read when it is there, and `holds` (what an older device reads) only when it is not.
 */
export function parseEarnAccess(value: unknown, platform?: RuleSetPlatform): DeviceEarnAccessHold[] {
  if (!isRecord(value)) return []
  const timed = Array.isArray(value.rules)
  const list = timed ? value.rules : value.holds
  if (!Array.isArray(list)) return []
  const out: DeviceEarnAccessHold[] = []
  for (const raw of list) {
    if (!isRecord(raw)) continue
    const ruleId = optString(raw.ruleId)
    const appIds = stringSet(raw.appIds, platform)
    if (!ruleId || !appIds.size) continue
    out.push({ ruleId, name: optString(raw.name), appIds, ...(timed ? { open: parseIntervals(raw.open) } : {}) })
  }
  return out
}

/** The apps a guardian's grants allow at `nowMs`, as local ids. */
export function grantedPkgsAt(ruleSet: Pick<DeviceRuleSet, 'appGrants'> | null | undefined, nowMs: number): Set<string> {
  const out = new Set<string>()
  for (const grant of ruleSet?.appGrants || []) if (grant.until > nowMs) out.add(grant.pkg)
  return out
}

function parseAppGrants(value: unknown, platform: RuleSetPlatform): { pkg: string; until: number }[] {
  if (!Array.isArray(value)) return []
  const out: { pkg: string; until: number }[] = []
  for (const entry of value) {
    if (!isRecord(entry)) continue
    const pkg = normalizePkg(entry.appId, platform)
    const until = Number(entry.until)
    if (pkg && Number.isFinite(until) && until > 0) out.push({ pkg, until })
  }
  return out
}

/**
 * Today's usage without the Always allowed apps and a phone's apps that are not screen time, which
 * spend no budget. Guard's `RuleEvaluator` leaves them out the same way, so the two agree on when a
 * budget is spent.
 */
export function countedUsage(usageByPkgMs: Map<string, number>, ruleSet: DeviceRuleSet): Map<string, number> {
  const always = ruleSet.alwaysAllowAppIds
  const notCounted = ruleSet.notCountedAppIds
  if (!always?.size && !notCounted?.size) return usageByPkgMs
  return new Map([...usageByPkgMs].filter(([pkg]) => !always?.has(pkg) && !notCounted?.has(pkg)))
}

/** A guardian's pause of every block but Family Downtime, as Guard's `CompiledRestrictionsPause`. */
export type DeviceRestrictionsPause = { untilMs: number }

export function restrictionsPauseActiveAt(pause: DeviceRestrictionsPause | null | undefined, nowMs: number): boolean {
  return !!pause && (pause.untilMs === 0 || nowMs < pause.untilMs)
}

/** Prefixes that name this device family, and so are noise in front of a local app id. */
const COMPUTER_PREFIXES = ['macos:', 'windows:', 'linux:']
const IPHONE_PREFIXES = ['ios:']
const ANDROID_PREFIXES = ['android:']

/**
 * `macos:com.foo` -> `com.foo` on a computer (absent `platform` is a computer, as callers written
 * before the iPhone are), `ios:selection:1` -> `selection:1` on an iPhone, `android:com.foo` ->
 * `com.foo` on an Android phone. Any other platform's prefix, `steam:730` included, passes through.
 */
export function normalizePkg(id: unknown, platform?: RuleSetPlatform): string {
  const raw = String(id ?? '').trim()
  const prefixes = platform === 'ios' ? IPHONE_PREFIXES : platform === 'android' ? ANDROID_PREFIXES : COMPUTER_PREFIXES
  for (const prefix of prefixes) {
    if (raw.startsWith(prefix)) return raw.slice(prefix.length)
  }
  return raw
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function optNumber(value: unknown, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function optString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function stringSet(value: unknown, platform: RuleSetPlatform | undefined): Set<string> {
  if (!Array.isArray(value)) return new Set()
  const out = new Set<string>()
  for (const entry of value) {
    if (typeof entry !== 'string') continue
    const pkg = normalizePkg(entry, platform)
    if (pkg) out.add(pkg)
  }
  return out
}

function intSet(value: unknown): Set<number> {
  if (!Array.isArray(value)) return new Set()
  const out = new Set<number>()
  for (const entry of value) {
    const n = Number(entry)
    if (Number.isFinite(n)) out.add(Math.trunc(n))
  }
  return out
}

function numberMap(value: unknown): Map<string, number> {
  const out = new Map<string, number>()
  if (!isRecord(value)) return out
  for (const [key, raw] of Object.entries(value)) out.set(key, optNumber(raw, 0))
  return out
}

/** "HH:MM" -> minutes since midnight, or null if malformed. */
export function parseHhmm(value: unknown): number | null {
  const text = String(value ?? '').trim()
  if (!text) return null
  const parts = text.split(':')
  if (parts.length !== 2) return null
  const h = Number(parts[0])
  const m = Number(parts[1])
  if (!Number.isInteger(h) || !Number.isInteger(m)) return null
  if (h < 0 || h > 23 || m < 0 || m > 59) return null
  return h * 60 + m
}

/**
 * Never throws, unlike `parseRule`.
 *
 * A malformed protections blob must not take the whole ruleset down with it: rejecting the push
 * would strand the device on a stale set and silently kill the child's TIME LIMITS over a field
 * that is only about app protections. Degrading to "nothing blocked" loses protections, which the
 * next sync restores; losing the limits is a bigger, quieter failure. `DeviceRuleModelAppPolicyTest`
 * pins exactly this on Android.
 *
 * Absent, `{}`, `{blocked: []}` and any wrong-typed value all collapse to the identical `null` state
 * so the evaluator takes one branch, not "membership of an empty set".
 */
export function parseAppPolicy(value: unknown, platform: RuleSetPlatform): DeviceBlockPolicy | null {
  if (!isRecord(value)) return null
  try {
    // This device's ids out of platform-qualified ones: its own prefix dropped, Steam's kept.
    const ownIds = (list: unknown[]): Set<string> => {
      const out = new Set<string>()
      for (const entry of list) {
        if (typeof entry !== 'string') continue
        if (entry.startsWith(`${platform}:`)) out.add(entry.slice(platform.length + 1))
        else if (entry.startsWith('steam:')) out.add(entry)
      }
      return out
    }
    if ('scopedBlocked' in value) {
      if (!Array.isArray(value.scopedBlocked)) return null
      const blocked = ownIds(value.scopedBlocked)
      const newApps = Array.isArray(value.newApps) ? ownIds(value.newApps) : new Set<string>()
      if (!blocked.size) return null
      const blockedBy = new Map<string, string>()
      if (isRecord(value.blockedBy)) {
        for (const [category, ids] of Object.entries(value.blockedBy)) {
          if (!Array.isArray(ids)) continue
          for (const id of ids) {
            if (typeof id !== 'string') continue
            // A bare package is a category's own app, the same id here; a qualified one is ours or not.
            if (!id.includes(':')) blockedBy.set(id, category)
            else for (const own of ownIds([id])) blockedBy.set(own, category)
          }
        }
      }
      return { blocked, ...(newApps.size ? { newApps } : {}), ...(blockedBy.size ? { blockedBy } : {}) }
    }
    const blocked = stringSet(value.blocked, platform)
    return blocked.size ? { blocked } : null
  } catch {
    return null
  }
}

/** Start and end times, dropping any that are not a real stretch of time. Never throws. */
function parseIntervals(value: unknown): DowntimeInterval[] {
  const intervals: DowntimeInterval[] = []
  for (const raw of Array.isArray(value) ? value : []) {
    if (!isRecord(raw)) continue
    const startMs = Number(raw.startMs)
    const endMs = Number(raw.endMs)
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && startMs >= 0 && endMs > startMs) {
      intervals.push({ startMs, endMs })
    }
  }
  return intervals
}

/**
 * Never throws, like `parseAppPolicy` and for the same reason: a malformed downtime blob must not
 * reject the ruleset and strand the computer without its time limits. It degrades to none.
 */
export function parseFamilyDowntime(value: unknown, platform?: RuleSetPlatform): DeviceFamilyDowntime | null {
  if (!isRecord(value)) return null
  try {
    const intervals = parseIntervals(value.intervals)
    const note = typeof value.note === 'string' ? value.note.trim() : ''
    return {
      intervals,
      horizonEndMs: optNumber(value.horizonEndMs, 0),
      allowAppIds: stringSet(value.allowAppIds, platform),
      note: note || null,
    }
  } catch {
    return null
  }
}

/**
 * Never throws. A malformed pause degrades to "not paused": the blocks stay up, which a guardian can
 * see and fix, rather than a computer that is silently unrestricted.
 */
export function parseRestrictionsPause(value: unknown): DeviceRestrictionsPause | null {
  if (!isRecord(value) || !('untilMs' in value)) return null
  const untilMs = Number(value.untilMs)
  return Number.isFinite(untilMs) && untilMs >= 0 ? { untilMs } : null
}

function parseRule(value: unknown, platform: RuleSetPlatform): DeviceRule {
  if (!isRecord(value)) throw new Error('rule is not an object')

  // appIds is either the string sentinel "all-device-apps" or an array of package ids.
  const rawAppIds = value.appIds
  let appIds: Set<string> | null
  if (rawAppIds === ALL_DEVICE_APPS) {
    appIds = null
  } else if (Array.isArray(rawAppIds)) {
    const set = stringSet(rawAppIds, platform)
    appIds = set.has(ALL_DEVICE_APPS) ? null : set
  } else {
    appIds = new Set() // matches nothing (defensive; the compiler never emits this)
  }

  const schedule: DeviceScheduleWindow[] = []
  if (Array.isArray(value.schedule)) {
    for (const rawWindow of value.schedule) {
      if (!isRecord(rawWindow)) continue
      const timeRanges: DeviceTimeRange[] = []
      if (Array.isArray(rawWindow.timeRanges)) {
        for (const rawRange of rawWindow.timeRanges) {
          if (!isRecord(rawRange)) continue
          const startMin = parseHhmm(rawRange.start)
          const endMin = parseHhmm(rawRange.end)
          // Malformed ranges are dropped, never thrown — one bad window must not cost the ruleset.
          if (startMin !== null && endMin !== null) timeRanges.push({ startMin, endMin })
        }
      }
      schedule.push({ daysOfWeek: intSet(rawWindow.daysOfWeek), timeRanges })
    }
  }

  const dailyBudgetMsByDow = new Map<number, number>()
  if (isRecord(value.dailyBudgetMsByDow)) {
    for (const [key, raw] of Object.entries(value.dailyBudgetMsByDow)) {
      const dow = Number(key)
      if (Number.isInteger(dow)) dailyBudgetMsByDow.set(dow, optNumber(raw, 0))
    }
  }

  return {
    ruleId: optString(value.ruleId),
    name: optString(value.name),
    mode: optString(value.mode, 'block'),
    appIds,
    schedule,
    dailyBudgetMsByDow,
    // A weekly total that is not a number, or is negative, is none, as `hasWeeklyTotal` reads it.
    weeklyBudgetMs: typeof value.weeklyBudgetMs === 'number' && Number.isFinite(value.weeklyBudgetMs) && value.weeklyBudgetMs >= 0
      ? value.weeklyBudgetMs
      : null,
    priority: optNumber(value.priority, 0),
    coversEverything: value.coversEverything === true,
    spillIntoRuleId: typeof value.spillIntoRuleId === 'string' && value.spillIntoRuleId ? value.spillIntoRuleId : null,
    countAlsoAppIds: Array.isArray(value.countAlsoAppIds) ? stringSet(value.countAlsoAppIds, platform) : null,
    budgetFromRuleId: typeof value.budgetFromRuleId === 'string' && value.budgetFromRuleId ? value.budgetFromRuleId : null,
  }
}

/**
 * Parse (and validate) the wire JSON. **Throws on malformed input so callers reject it** — that is
 * what keeps the previously stored ruleset in force instead of stranding the device on "nothing is
 * blocked".
 */
export function parseRuleSet(value: unknown, platform: RuleSetPlatform): DeviceRuleSet {
  if (!isRecord(value)) throw new Error('ruleset is not an object')

  const rules: DeviceRule[] = []
  if (Array.isArray(value.rules)) {
    for (const raw of value.rules) rules.push(parseRule(raw, platform))
  }

  const seed = isRecord(value.usageSeed) ? value.usageSeed : null

  return {
    version: optNumber(value.version, 0),
    generatedAt: optNumber(value.generatedAt, 0),
    tzOffsetMinutes: optNumber(value.tzOffsetMinutes, 0),
    serverTimeSkewMs: optNumber(value.serverTimeSkewMs, 0),
    rules,
    safetyAllowlist: stringSet(value.safetyAllowlist, platform),
    usageSeedDateKey: optString(seed?.dateKey),
    usageSeedPerRuleMs: numberMap(seed?.perRuleUsedMs),
    usageSeedWeekKey: optString(seed?.weekKey),
    usageSeedPerRuleWeekMs: numberMap(seed?.perRuleWeekUsedMs),
    appPolicy: parseAppPolicy(value.appPolicy, platform),
    familyDowntime: parseFamilyDowntime(value.familyDowntime, platform),
    restrictionsPause: parseRestrictionsPause(value.restrictionsPause),
    alwaysAllowAppIds: stringSet(value.alwaysAllowAppIds, platform),
    ...(Array.isArray(value.notCountedAppIds) ? { notCountedAppIds: stringSet(value.notCountedAppIds, platform) } : {}),
    appGrants: parseAppGrants(value.appGrants, platform),
    earnAccessHolds: parseEarnAccess(value.earnAccess, platform),
    blockAll: parseBlockAll(value.blockAll, platform),
    checkin: parseCheckin(value.checkin, platform),
    ...(value.browsers === 'any' || value.browsers === 'withKindredly' || value.browsers === 'lockedDown'
      ? { browsers: value.browsers as BrowsersLevel }
      : {}),
    ...(typeof value.runningOutWarnMs === 'number' && value.runningOutWarnMs > 0 ? { runningOutWarnMs: value.runningOutWarnMs } : {}),
  }
}
