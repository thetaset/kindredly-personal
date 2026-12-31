/**
 * What a child is told without anything being blocked (HAT-737, ENG-1b; HAT-1444): the heads-ups and
 * status lines every surface reads from one place, as decision 3 set them (2026-12-03): Family Downtime
 * from 30 minutes before it starts; time nearly out at the parent's running-out reminder; Block all,
 * the pause, a waiting check-in or Earn access while they are true.
 *
 * Each step that has something to say says it here, beside its opinion in `steps.ts`, from plain
 * facts (`ChildFacts`), so a device builds them from its ruleset (`childStatus`) and the web from its
 * own settings and time-left rows, and both say the same. `noticesFor` asks the steps in the one order
 * and stops after a step that covers everything (Block all on, Family Downtime on, everything paused):
 * what the steps after it would say is not true for the child then. Which surface shows which notice
 * is the surfaces' table (ENG-3), not the engine's.
 */
import {
  blockAllActiveAt,
  checkinHoldingAt,
  downtimeActiveAt,
  earnAccessHoldingAt,
  restrictionsPauseActiveAt,
} from '../deviceguard/deviceRuleModel'
import { timeLeftToday } from '../deviceguard/timeLeft'
import { DEFAULT_RUNNING_OUT_REMINDER_MIN } from '../restrictions/runningOutReminder'
import { startOfNextLocalDay } from './calendar'
import { STEP_ORDER, type StepId } from './stepOrder'
import type { AppQuestion } from './steps'

/** How long before Family Downtime starts a child is told it is coming (decision 3). */
export const FAMILY_DOWNTIME_SOON_MS = 30 * 60_000

export type Notice =
  | { kind: 'block-all'; untilMs: number | null }
  | { kind: 'family-downtime-soon'; startsAtMs: number; endsAtMs: number }
  | { kind: 'family-downtime'; endsAtMs: number; note: string | null }
  | { kind: 'paused'; untilMs: number | null }
  | { kind: 'earn-access-waiting'; ruleId: string; name: string }
  | { kind: 'checkin-waiting'; mode: 'self' | 'guardian' }
  | {
      kind: 'time-nearly-out'
      ruleId: string
      /** "Screen time" for the overall allowance, else the limit's name, as the time-left rows read. */
      label: string
      coversEverything: boolean
      leftMs: number
      /** The week's total is what runs out (HAT-1086). */
      weekly: boolean
    }

/** While one of these is on, nothing a later step says is true for the child. */
const COVERS_EVERYTHING: ReadonlySet<Notice['kind']> = new Set(['block-all', 'family-downtime', 'paused'])

/** The child in general, rather than one app: what a device knows at that moment. */
export type ChildQuestion = Omit<AppQuestion, 'pkgs' | 'floor' | 'autoBlocked' | 'kindredlyBrowsers'>

/** A time-left row, least time first, as `timeLeftToday` (devices) and `buildTimeLeftToday` (web) give them. */
export type TimeLeftFact = { ruleId: string; label: string; coversEverything: boolean; leftMs: number; weekly?: boolean }

/**
 * What the steps that tell the child something read, at `nowMs`. A device fills them from its ruleset;
 * the web from its settings, Family Downtime and its own time-left rows.
 */
export type ChildFacts = {
  nowMs: number
  /** Block all, while on. */
  blockAll?: { untilMs: number | null } | null
  /** Family Downtime on now, or the next stretch. */
  familyDowntime?: { onUntilMs: number | null; note: string | null; next: { startsAtMs: number; endsAtMs: number } | null } | null
  /** "Pause all restrictions", while on. */
  paused?: { untilMs: number | null } | null
  earnAccessWaiting?: { ruleId: string; name: string }[]
  checkinWaiting?: { mode: 'self' | 'guardian' } | null
  /** Today's time-left rows, least first; a limit Earn access holds or the pause lifts left out. */
  timeLeft?: TimeLeftFact[]
  /** The parent's running-out reminder; 10 minutes unless set. */
  runningOutWarnMs?: number
}

/** The steps that tell the child something, by their id in the order. */
export const NOTICES: { readonly [S in StepId]?: (f: ChildFacts) => Notice[] } = {
  'block-all': ({ blockAll }) => (blockAll ? [{ kind: 'block-all', untilMs: blockAll.untilMs }] : []),

  'family-downtime': ({ familyDowntime, nowMs }) => {
    if (!familyDowntime) return []
    if (familyDowntime.onUntilMs !== null) return [{ kind: 'family-downtime', endsAtMs: familyDowntime.onUntilMs, note: familyDowntime.note }]
    const next = familyDowntime.next
    return next && next.startsAtMs > nowMs && next.startsAtMs - nowMs <= FAMILY_DOWNTIME_SOON_MS ? [{ kind: 'family-downtime-soon', ...next }] : []
  },

  pause: ({ paused }) => (paused ? [{ kind: 'paused', untilMs: paused.untilMs }] : []),

  'earn-access': ({ earnAccessWaiting }) => (earnAccessWaiting ?? []).map((h) => ({ kind: 'earn-access-waiting' as const, ...h })),

  checkin: ({ checkinWaiting }) => (checkinWaiting ? [{ kind: 'checkin-waiting', mode: checkinWaiting.mode }] : []),

  // The limit that runs out first, once it is within the parent's running-out reminder: the same
  // numbers the time-left rows show, so a heads-up never disagrees with the block that follows it.
  // Time used is not the clock's: a surface asks again when its usage does.
  'time-limits': ({ timeLeft, runningOutWarnMs }) => {
    const warnMs = runningOutWarnMs ?? DEFAULT_RUNNING_OUT_REMINDER_MIN * 60_000
    const row = (timeLeft ?? []).find((r) => r.leftMs > 0)
    if (!row || row.leftMs > warnMs) return []
    return [{ kind: 'time-nearly-out', ruleId: row.ruleId, label: row.label, coversEverything: row.coversEverything, leftMs: row.leftMs, weekly: !!row.weekly }]
  },
}

/** What the child is told, in the one order; nothing after a step that covers everything. */
export function noticesFor(facts: ChildFacts): Notice[] {
  const notices: Notice[] = []
  for (const step of STEP_ORDER) {
    const said = NOTICES[step]?.(facts) ?? []
    notices.push(...said)
    if (said.some((n) => COVERS_EVERYTHING.has(n.kind))) break
  }
  return notices
}

/** When what facts say could next change by the clock: an end, a heads-up's 30 minutes, a start. */
export function noticesChangeAtMs(facts: ChildFacts, extra: (number | null | undefined)[] = []): number | null {
  const d = facts.familyDowntime
  const moments = [
    facts.blockAll?.untilMs,
    facts.paused?.untilMs,
    d?.onUntilMs,
    d?.next ? d.next.startsAtMs - FAMILY_DOWNTIME_SOON_MS : null,
    d?.next?.startsAtMs,
    ...extra,
  ].filter((m): m is number => typeof m === 'number' && Number.isFinite(m) && m > facts.nowMs)
  return moments.length ? Math.min(...moments) : null
}

/** A device's facts, from its ruleset and usage. */
export function childFactsOf(q: ChildQuestion): ChildFacts {
  const { ruleSet, nowMs } = q
  const downtime = ruleSet.familyDowntime
  const on = downtimeActiveAt(downtime, nowMs)
  const next = downtime?.intervals.find((i) => i.startMs > nowMs && i.startMs < downtime.horizonEndMs) ?? null
  const checkin = ruleSet.checkin
  return {
    nowMs,
    blockAll: blockAllActiveAt(ruleSet.blockAll, nowMs) ? { untilMs: ruleSet.blockAll!.untilMs || null } : null,
    familyDowntime: downtime ? { onUntilMs: on ? on.endMs : null, note: downtime.note, next: next ? { startsAtMs: next.startMs, endsAtMs: next.endMs } : null } : null,
    paused: restrictionsPauseActiveAt(ruleSet.restrictionsPause, nowMs) ? { untilMs: ruleSet.restrictionsPause!.untilMs || null } : null,
    earnAccessWaiting: (ruleSet.earnAccessHolds ?? []).filter((h) => h.appIds.size && earnAccessHoldingAt(h, nowMs)).map((h) => ({ ruleId: h.ruleId, name: h.name })),
    checkinWaiting: checkin && checkin.appIds.size && checkinHoldingAt(checkin, nowMs) ? { mode: checkin.mode } : null,
    timeLeft: timeLeftToday({ ...q, ruleSet }),
    runningOutWarnMs: ruleSet.runningOutWarnMs,
  }
}

/**
 * What a device's child is told now, and when that could next change by the clock: every stretch's
 * edges and heads-up, every end, an Earn access rule opening or holding, and midnight.
 */
export function childStatus(q: ChildQuestion): { notices: Notice[]; nextChangeAtMs: number | null } {
  const facts = childFactsOf(q)
  const { ruleSet, nowMs } = q
  const downtime = ruleSet.familyDowntime
  const moments = [
    ...(downtime ? [...downtime.intervals.flatMap((i) => [i.startMs - FAMILY_DOWNTIME_SOON_MS, i.startMs, i.endMs]), downtime.horizonEndMs] : []),
    ...(ruleSet.earnAccessHolds ?? []).flatMap((h) => (h.open ?? []).flatMap((i) => [i.startMs, i.endMs])),
    ruleSet.checkin?.releasedUntilMs,
    ruleSet.rules.length ? startOfNextLocalDay(nowMs, ruleSet.tzOffsetMinutes) : null,
  ]
  return { notices: noticesFor(facts), nextChangeAtMs: noticesChangeAtMs(facts, moments) }
}
