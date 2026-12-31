/**
 * The one order of checks (HAT-737, ENG-1, AND-4). `decideApp` asks every step in this order; the
 * first opinion that stands is the answer. Guard's `RuleEvaluator.kt` keeps its own copy of the order,
 * and `tests/stepOrder.test.ts` writes cases from this file that Guard must answer alike, so changing
 * the order here fails Android's tests until the Kotlin follows.
 *
 * Each step either lets the thing through (no later step is asked), lifts named steps, or blocks:
 * - the safety floor, a guardian's grant and "Pause all restrictions" let through;
 * - Always allowed lifts the steps in `LIFTS`, even Family Downtime before it, but never Block all or
 *   App controls;
 * - every other step blocks (or warns, in reminder mode).
 *
 * Family Downtime comes before a guardian's yes (decision 9, founder, 2026-12-04): nothing a guardian
 * said yes to earlier opens during it, on any device, as extra time never lifts it either.
 *
 * A page and an app are asked in the same order: the web's own steps (block and allow rules, the
 * content check, social media rules, Library mode) sit where App controls sit for an app, and a step
 * with nothing to say about the thing asked is skipped (`decidePage`, `decideApp`). Where the web's
 * four paths order them differently today, each difference is decided once, not carried over (plan →
 * "The web's four paths").
 */

export const STEP_ORDER = [
  'safety-floor',
  'family-downtime',
  'grant',
  'block-all',
  'pause',
  // A page's: a guardian's yes with no end, which lasts until the browser restarts. Below Block all
  // and the pause, as the web has always had it; a yes with an end is `grant`. Devices give none.
  'open-ended-grant',
  'app-controls',
  // A page's: the family's block and allow rules for sites, the content check (adult, violence,
  // images), social media rules and Library mode.
  'site-rules',
  'content-check',
  'social-media',
  'library-mode',
  // The Mac only: a browser without Kindredly in it, closed by the Companion (`unprotectedBrowsers.ts`).
  'browser-unprotected',
  'always-allowed',
  'earn-access',
  'checkin',
  'time-limits',
] as const

export type StepId = (typeof STEP_ORDER)[number]

/** What each step's opinion can be, when it has one. */
export const STEP_SAYS: { readonly [S in StepId]: 'allow' | 'lift' | 'block' } = {
  'safety-floor': 'allow',
  grant: 'allow',
  'block-all': 'block',
  'family-downtime': 'block',
  pause: 'allow',
  'open-ended-grant': 'allow',
  'app-controls': 'block',
  'site-rules': 'block',
  'content-check': 'block',
  'social-media': 'block',
  'library-mode': 'block',
  'browser-unprotected': 'block',
  'always-allowed': 'lift',
  'earn-access': 'block',
  checkin: 'block',
  'time-limits': 'block',
}

/** The steps a lifting step overrules, wherever they are in the order. */
export const LIFTS: { readonly [S in StepId]?: readonly StepId[] } = {
  // Always allowed (HAT-152): past Family Downtime, Library mode, Earn access, the Daily Check-in and
  // every time limit, but not Block all, an app the parent blocked or a site rule.
  'always-allowed': ['family-downtime', 'library-mode', 'earn-access', 'checkin', 'time-limits'],
}
