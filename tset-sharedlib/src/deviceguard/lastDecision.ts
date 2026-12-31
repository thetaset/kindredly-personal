/**
 * What a Companion's test build says it decided for the app in front, and the block screen it last showed:
 * its answer to "what are you showing, and why" (HAT-1501, TST-4). The real-app runs read it at every
 * checked step beside the screen and the engine, and a step passes only when the three agree.
 *
 * Kept only in a test build, never a store one:
 *   - the computer Companion, unpackaged: `last-decision.json` in its data folder (`createLastDecisionFile`,
 *     tset-electron `src/rules/lastDecisionFile.ts`);
 *   - the Android Companion, a debug build: `adb shell content query --uri <LAST_DECISION_URI>`, one row whose
 *     `json` column is this (`LastDecision.kt`, `DecisionProvider.kt`).
 */
import type { StepId } from '../engine/stepOrder'

export const LAST_DECISION_FILE = 'last-decision.json'
export const LAST_DECISION_URI = 'content://com.thetaset.companion.debug.decision'

export type LastDecision = {
  /** The latest decision for the app in front, never the Companion's own window; null before the first. */
  decision: {
    pkg: string
    action: 'allow' | 'warn' | 'block'
    /** The engine's step that decided (`STEP_ORDER`); null when none did: allowed, nothing standing. */
    decidedBy: StepId | null
    ruleName: string | null
    ruleId: string | null
    reason: string | null
    /** The device's own clock, not the rules' set one. */
    atMs: number
  } | null
  /** The last block screen shown: the decision it was drawn from, and its words as drawn. */
  blockScreen: {
    pkg: string
    decidedBy: StepId | null
    ruleName: string | null
    reason: string | null
    /** Its first line, and the line under it (null when it has none). */
    headline: string | null
    detail: string | null
    /** The device's own clock: when it went up for this app, and when it came down (null while it is up). */
    shownAtMs: number
    hiddenAtMs: number | null
  } | null
}
