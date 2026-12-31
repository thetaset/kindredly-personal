/**
 * What the engine answers about one thing at one moment (HAT-737, ENG-1). `Decision` is the answer a
 * device has always read (`deviceguard/ruleEvaluator.ts` re-exports it); `Answer` adds the explanation:
 * which step decided, and what every step thought.
 */
import type { RuleAction } from '../deviceguard/deviceRuleModel'
import type { DeviceBlockReason } from '../restrictions/deviceBlockCopy'
import type { StepId } from './stepOrder'

/**
 * Why a rule is blocking, so the block window can say something true instead of just "blocked".
 *
 * An alias, not a copy. These values leave this process — the block window hands them to the web
 * block page as a `blockReason` query parameter — so the definition lives where both sides can
 * read it. When they were two separate unions, the web page had no idea what `budget-exhausted`
 * meant and printed it at a child verbatim.
 */
export type BlockReason = DeviceBlockReason

export type Decision = {
  action: RuleAction
  ruleName: string | null
  /**
   * The winning rule's id, or null when no rule decided this (an outright protection, an
   * unprotected browser, or an allow).
   *
   * Only the shield uses it, and only to LEAVE SOMETHING OUT: `timeLeft.ts` returns a row per rule
   * with a budget today, and the rule that is doing the blocking is already the headline. Without
   * an id to match on, "Games — none left" gets printed underneath "Your time for Games is used
   * up". Matched on id rather than name because two rules may share a name.
   */
  ruleId: string | null
  /** The winning rule is the overall allowance — say so plainly, don't name it. */
  coversEverything: boolean
  reason: BlockReason | null
  /**
   * Wall-clock (on the same skew-adjusted scale as `nowMs`) when this block lifts, or null when
   * there is nothing honest to promise — an all-day block, or a schedule with no opening this week.
   */
  unlockAtMs: number | null
  /** The person's Blocked message, for a Family Downtime block window. */
  note?: string | null
  /** For `app-blocked`: the App controls category that turned it off, for the block screen (HAT-1348). */
  appCategory?: string | null
}

export const ALLOW: Decision = { action: 'allow', ruleName: null, ruleId: null, coversEverything: false, reason: null, unlockAtMs: null }

/**
 * What one step thinks of the target, before the order is applied:
 * - `allow`: let it through here; no later step is asked (the safety floor, a grant, a pause);
 * - `lift`: overrule the named steps, wherever they are in the order (Always allowed);
 * - `block`: the step's block, as the family's mode delivers it, so `decision.action` is `warn` in
 *   reminder mode and `allow` in track-only, with the reason kept.
 */
export type Opinion<D = Decision> =
  | { says: 'allow' }
  | { says: 'lift'; steps: readonly StepId[] }
  | { says: 'block'; decision: D }

/** One step's part in an answer: what it thought, and whether an earlier allow or a lift overruled it. */
export type StepRecord<D = Decision> = { step: StepId; opinion: Opinion<D>; overruled: boolean }

export type Answer = Decision & {
  /** The step whose opinion is the answer; null when no step had one that stood. */
  decidedBy: StepId | null
  /** Every step that had an opinion, in the order. A step with nothing to say is left out. */
  steps: StepRecord[]
}
