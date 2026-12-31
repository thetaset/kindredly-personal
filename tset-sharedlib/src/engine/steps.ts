/**
 * Each step's opinion of an app at a moment, and when that opinion could change (HAT-737, ENG-1), grown
 * from the device decision. A step says only what it thinks; `decideApp` applies the order
 * (`stepOrder.ts`), so no step here knows which steps come before or after it.
 */
import {
  DeviceRuleSet,
  blockAllActiveAt,
  blockAllCloses,
  checkinHoldingAt,
  countedUsage,
  downtimeActiveAt,
  earnAccessHoldingAt,
  grantedPkgsAt,
  restrictionsPauseActiveAt,
  ruleAppliesTo,
} from '../deviceguard/deviceRuleModel'
import type { Decision, Opinion } from './answer'
import { LIFTS, type StepId } from './stepOrder'
import { startOfNextLocalDay, startOfNextLocalWeek } from './calendar'
import { scheduleEdgesMs, timeLimitDecision, type OtherDevicesUsage } from './timeLimits'

/**
 * An app in front of a device, and what the device knows at that moment.
 *
 * @param pkgs every identity the frontmost app answers to — its bundle id, plus `steam:<appid>` for
 *   a Steam title, which is inventoried under the Steam namespace but runs under its own bundle id.
 * @param nowMs skew-adjusted wall-clock the caller wants evaluated.
 * @param dateKey local calendar day (yyyy-MM-dd) matching how `usageByPkgMs` was bucketed.
 * @param usageByPkgMs today's foreground ms per package (device app usage only).
 * @param weekUsageByPkgMs the same since Monday's start on the ruleset's clock, today's included, for a
 *   weekly total (HAT-1086). Absent, today's stands in for it, which can only undercount the week.
 * @param floor packages that can never be blocked (anti-brick).
 */
export type AppQuestion = {
  pkgs: string[]
  nowMs: number
  dateKey: string
  ruleSet: DeviceRuleSet
  usageByPkgMs: Map<string, number>
  weekUsageByPkgMs?: Map<string, number>
  floor: ReadonlySet<string>
  /**
   * Browsers this computer decided to close on its own, because they have no Kindredly in them.
   *
   * Not part of the pushed ruleset: it is a reading of THIS machine that only the Companion can
   * take, so it arrives beside the ruleset rather than inside it. See `unprotectedBrowsers.ts`,
   * which is where every guard against this bricking a machine lives.
   */
  autoBlocked?: ReadonlySet<string>
  /**
   * Browsers on this computer with Kindredly in them. An app block never closes one: Kindredly
   * already filters what it opens (HAT-1330, founder 2026-11-25: "You should not be able to block
   * browser that has kindredly installed"). Downtime, Block all and time limits still apply, except
   * Block all's Everything, which leaves them to Kindredly (HAT-1578).
   */
  kindredlyBrowsers?: ReadonlySet<string>
  /** The child's other devices' app time (DCP-27). Absent: this device's own, as before. */
  otherDevices?: OtherDevicesUsage | null
}

/**
 * A step: its opinion of the app now, or null with nothing to say; and the moments after `nowMs` at
 * which that opinion could change by the clock alone. Time being used is not the clock's:
 * `nextChangeAtMs` works that out from the time limits' own answers.
 */
export type Step = {
  opinion: (q: AppQuestion) => Opinion | null
  changesAt: (q: AppQuestion) => number[]
}

const ALLOWED: Opinion = { says: 'allow' }
const NEVER = (): number[] => []

/** The moments in `ms` after the question's. */
function after(q: AppQuestion, ms: (number | null | undefined)[]): number[] {
  return ms.filter((m): m is number => typeof m === 'number' && Number.isFinite(m) && m > q.nowMs)
}

function blocks(decision: Partial<Decision> & Pick<Decision, 'reason'>): Opinion {
  return { says: 'block', decision: { action: 'block', ruleName: null, ruleId: null, coversEverything: false, unlockAtMs: null, ...decision } }
}

/** Every step, by its id in the order. */
export const STEPS: { readonly [S in StepId]: Step } = {
  // The anti-brick floor and the phone's own safety apps: never blocked by anything.
  'safety-floor': {
    opinion: ({ pkgs, floor, ruleSet }) => (pkgs.some((pkg) => floor.has(pkg) || ruleSet.safetyAllowlist.has(pkg)) ? ALLOWED : null),
    changesAt: NEVER,
  },

  // A guardian's yes from a request (HAT-178): nothing blocks the app until it ends, as with the
  // Companion's "Ask in person". Guard's `RuleEvaluator.decide` does exactly this.
  grant: {
    opinion: ({ pkgs, ruleSet, nowMs }) => {
      const granted = grantedPkgsAt(ruleSet, nowMs)
      return granted.size && pkgs.some((pkg) => granted.has(pkg)) ? ALLOWED : null
    },
    changesAt: (q) => after(q, (q.ruleSet.appGrants || []).filter((g) => q.pkgs.includes(g.pkg)).map((g) => g.until)),
  },

  // "Block all access" (CMP-118): below the floor and a grant, which the browser lets through too,
  // and above everything else, Always allowed included, as the browser checks it first. Everything
  // (HAT-1578) names every app, browsers too; a computer's browser with Kindredly in it is left to
  // Kindredly, which closes every page in it and shows the block page a guardian unlocks from.
  'block-all': {
    opinion: ({ pkgs, ruleSet, nowMs, kindredlyBrowsers }) => {
      const blockAll = ruleSet.blockAll
      if (!blockAll || !blockAllActiveAt(blockAll, nowMs) || !blockAllCloses(blockAll, pkgs, kindredlyBrowsers)) return null
      return blocks({ reason: 'block-all', unlockAtMs: blockAll.untilMs || null })
    },
    changesAt: (q) => (q.ruleSet.blockAll && blockAllCloses(q.ruleSet.blockAll, q.pkgs, q.kindredlyBrowsers) ? after(q, [q.ruleSet.blockAll.untilMs]) : []),
  },

  // Family Downtime: always a block whatever the intervention mode. An app the family left open falls
  // THROUGH to the steps below rather than being allowed, which keeps downtime additive: an allowlisted
  // app a parent blocked stays blocked.
  'family-downtime': {
    opinion: ({ pkgs, ruleSet, nowMs }) => {
      const downtime = ruleSet.familyDowntime
      const downtimeNow = downtimeActiveAt(downtime, nowMs)
      if (!downtime || !downtimeNow || pkgs.some((pkg) => downtime.allowAppIds.has(pkg))) return null
      return blocks({ reason: 'family-downtime', unlockAtMs: downtimeNow.endMs, note: downtime.note })
    },
    changesAt: (q) => {
      const downtime = q.ruleSet.familyDowntime
      if (!downtime || q.pkgs.some((pkg) => downtime.allowAppIds.has(pkg))) return []
      return after(q, [...downtime.intervals.flatMap((i) => [i.startMs, i.endMs]), downtime.horizonEndMs])
    },
  },

  // "Pause all restrictions": below downtime, which a pause does not lift, and above every block that
  // follows. The browser lifts the same set.
  pause: {
    opinion: ({ ruleSet, nowMs }) => (restrictionsPauseActiveAt(ruleSet.restrictionsPause, nowMs) ? ALLOWED : null),
    changesAt: (q) => after(q, [q.ruleSet.restrictionsPause?.untilMs]),
  },

  // AFTER the anti-brick floor, deliberately: a floored app stays reachable even if a protection
  // names it, or a parent could lock themselves out of Finder from a settings page. The authoring
  // side subtracts the floor too, so this is belt and braces rather than the only guard.
  //
  // NOTE what does NOT happen here: an app absent from `blocked` falls THROUGH to the steps below
  // rather than being allowed. "Not blocked outright" must never come to mean "unlimited" — an app
  // the parent left alone is still governed by their time limits.
  'app-controls': {
    opinion: ({ pkgs, ruleSet, kindredlyBrowsers }) => {
      const policyPkgs = kindredlyBrowsers?.size ? pkgs.filter((pkg) => !kindredlyBrowsers.has(pkg)) : pkgs
      if (!policyPkgs.some((pkg) => ruleSet.appPolicy?.blocked.has(pkg))) return null
      // A parent's own block wins the words; only an app blocked for nothing but being new says so (NAP-6).
      const onlyNew = policyPkgs.every((pkg) => !ruleSet.appPolicy?.blocked.has(pkg) || ruleSet.appPolicy?.newApps?.has(pkg))
      const appCategory = onlyNew ? null : policyPkgs.map((pkg) => ruleSet.appPolicy?.blockedBy?.get(pkg)).find(Boolean) ?? null
      return blocks({ reason: onlyNew ? 'new-app' : 'app-blocked', ...(appCategory ? { appCategory } : {}) })
    },
    changesAt: NEVER,
  },

  // Beside the parent's own block list and, like it, AFTER the floor — so a browser hosting the
  // bridge stays reachable even if the authoring side ever stops excluding it. A distinct reason
  // because the block screen has something specific to say here: this browser can be un-blocked by
  // putting Kindredly in it, which is not true of anything else on the blocked list.
  // A page's steps: an app has no open-ended grant, site rules, content check, social media rules or Library mode of
  // its own (App controls and the time limits name apps instead).
  'open-ended-grant': { opinion: () => null, changesAt: NEVER },
  'site-rules': { opinion: () => null, changesAt: NEVER },
  'content-check': { opinion: () => null, changesAt: NEVER },
  'social-media': { opinion: () => null, changesAt: NEVER },
  'library-mode': { opinion: () => null, changesAt: NEVER },

  'browser-unprotected': {
    opinion: ({ pkgs, autoBlocked }) => (autoBlocked?.size && pkgs.some((pkg) => autoBlocked.has(pkg)) ? blocks({ reason: 'browser-unprotected' }) : null),
    changesAt: NEVER,
  },

  // Always allowed (HAT-152): lifts what `LIFTS` names; the blocks it does not name still stand.
  'always-allowed': {
    opinion: ({ pkgs, ruleSet }) => (pkgs.some((pkg) => ruleSet.alwaysAllowAppIds?.has(pkg)) ? { says: 'lift', steps: LIFTS['always-allowed'] ?? [] } : null),
    changesAt: NEVER,
  },

  // Earn access (HAT-836): a block whatever the intervention mode, as in the browser, and no time to
  // promise: the rule opens when its steps are done.
  'earn-access': {
    opinion: ({ pkgs, ruleSet, nowMs }) => {
      const hold = ruleSet.earnAccessHolds?.find((h) => earnAccessHoldingAt(h, nowMs) && pkgs.some((pkg) => h.appIds.has(pkg)))
      return hold ? blocks({ reason: 'earn-access', ruleName: hold.name, ruleId: hold.ruleId }) : null
    },
    // An Earn access rule opening for a day it does not apply, or holding again at the family's midnight.
    changesAt: (q) =>
      after(q, (q.ruleSet.earnAccessHolds || []).filter((h) => q.pkgs.some((pkg) => h.appIds.has(pkg))).flatMap((h) => (h.open || []).flatMap((i) => [i.startMs, i.endMs]))),
  },

  // The Daily Check-in (CMP-117, MAC-15): beside Earn access, which it is stored as, and like it a
  // block whatever the intervention mode, with no time to promise.
  checkin: {
    opinion: ({ pkgs, ruleSet, nowMs }) => {
      const checkin = ruleSet.checkin
      if (!checkin || !checkinHoldingAt(checkin, nowMs) || !pkgs.some((pkg) => checkin.appIds.has(pkg))) return null
      return blocks({ reason: checkin.mode === 'self' ? 'checkin-self' : 'checkin' })
    },
    changesAt: (q) => (q.ruleSet.checkin && q.pkgs.some((pkg) => q.ruleSet.checkin!.appIds.has(pkg)) ? after(q, [q.ruleSet.checkin.releasedUntilMs]) : []),
  },

  // Every limit the app counts toward, as the family's mode delivers it (`ruleAction`).
  'time-limits': {
    opinion: ({ pkgs, ruleSet, nowMs, dateKey, usageByPkgMs, weekUsageByPkgMs, otherDevices }) => {
      // Always allowed apps spend no budget, this week's either.
      const counted = countedUsage(usageByPkgMs, ruleSet)
      const decision = timeLimitDecision(pkgs, ruleSet, {
        dateKey,
        nowMs,
        usageByPkgMs: counted,
        weekUsageByPkgMs: weekUsageByPkgMs ? countedUsage(weekUsageByPkgMs, ruleSet) : counted,
        others: otherDevices ?? null,
      })
      return decision ? { says: 'block', decision } : null
    },
    // The limits' allowed hours opening and closing; the family's midnight, when every day's time
    // starts again; and Monday's, for a weekly total, its own or one its time goes on into.
    changesAt: (q) => {
      const tz = q.ruleSet.tzOffsetMinutes
      const rules = q.ruleSet.rules.filter((rule) => q.pkgs.some((pkg) => ruleAppliesTo(rule, pkg)))
      if (!rules.length) return []
      const weekly = q.ruleSet.rules.some((rule) => rule.weeklyBudgetMs !== null && rule.weeklyBudgetMs !== undefined)
      return after(q, [
        ...rules.flatMap((rule) => scheduleEdgesMs(rule, q.nowMs, tz)),
        startOfNextLocalDay(q.nowMs, tz),
        weekly ? startOfNextLocalWeek(q.nowMs, tz) : null,
      ])
    },
  },
}
