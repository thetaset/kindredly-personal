/**
 * When the engine's answer for an app could next change (HAT-737, ENG-1), so a device can arm one timer
 * instead of asking again every few seconds, and the simulator can jump straight there.
 *
 * Two things change an answer with nobody touching the settings: the clock, at the moments each step
 * lists (`Step.changesAt`: a window opening, Family Downtime starting, a pause or a grant ending,
 * midnight), and the app's own time, which only the time limits read. Between two of the clock's moments
 * only the time can change the answer, and more time only ever blocks more, so the first moment the
 * answer differs is found by halving: about 27 decisions, each under a microsecond.
 */
import type { Answer } from './answer'
import { decideApp } from './decide'
import { STEP_ORDER } from './stepOrder'
import { STEPS, type AppQuestion } from './steps'

/** The same answer: what is done, why, by which rule and step, until when, and with what words. */
export function sameAnswer(a: Answer, b: Answer): boolean {
  return (
    a.action === b.action &&
    a.reason === b.reason &&
    a.ruleId === b.ruleId &&
    a.unlockAtMs === b.unlockAtMs &&
    a.decidedBy === b.decidedBy &&
    (a.note ?? null) === (b.note ?? null) &&
    (a.appCategory ?? null) === (b.appCategory ?? null)
  )
}

function plus(usage: Map<string, number>, pkg: string, ms: number): Map<string, number> {
  const out = new Map(usage)
  out.set(pkg, (out.get(pkg) ?? 0) + ms)
  return out
}

/** The question `ms` later, with the app's time grown by as much when it is in use. */
function later(q: AppQuestion, ms: number, inUse: boolean): AppQuestion {
  if (!inUse) return { ...q, nowMs: q.nowMs + ms }
  const pkg = q.pkgs[0]
  return {
    ...q,
    nowMs: q.nowMs + ms,
    usageByPkgMs: plus(q.usageByPkgMs, pkg, ms),
    ...(q.weekUsageByPkgMs ? { weekUsageByPkgMs: plus(q.weekUsageByPkgMs, pkg, ms) } : {}),
  }
}

/**
 * The first moment after `q.nowMs` at which `decideApp`'s answer for this app could differ, if nobody
 * changes the settings; null when nothing the clock does can change it.
 *
 * With `inUse`, the app stays in front and its time counts, on its first id (`pkgs[0]`, as a device
 * counts it), so the moment its time runs out is included. Without, nothing's time counts: the device is
 * idle. Another app's time, another device's report and a new ruleset are events of their own, after
 * which the device asks again.
 *
 * A clock moment is when the answer *could* change: asked then, it may be the same. A moment from time
 * used is exact: the answer differs there and not a millisecond before.
 */
export function nextChangeAtMs(q: AppQuestion, options: { inUse: boolean }): number | null {
  if (!q.pkgs.filter(Boolean).length) return null
  const moments = STEP_ORDER.flatMap((step) => STEPS[step].changesAt(q))
  if (!moments.length) return null
  const clockMs = Math.min(...moments)
  if (!options.inUse) return clockMs

  const now = decideApp(q)
  const differs = (ms: number) => !sameAnswer(now, decideApp(later(q, ms, true)))
  // The last millisecond before the clock's moment: the same there, so the same all the way to it.
  let high = clockMs - q.nowMs - 1
  if (high < 1 || !differs(high)) return clockMs
  let low = 0
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (differs(mid)) high = mid
    else low = mid
  }
  return q.nowMs + high
}
