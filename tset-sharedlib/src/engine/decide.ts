/**
 * The engine's decision for an app (HAT-737, ENG-1): every step's opinion, then the order
 * (`stepOrder.ts`) applied once. Pure: the time is `nowMs`, never a clock.
 *
 * The device decision (`deviceguard/ruleEvaluator.decide`) is this answer without its explanation, so
 * the Mac, the iPhone and every fixture run it; Guard's `RuleEvaluator.kt` is held to the same order by
 * `tests/stepOrder.test.ts`.
 */
import { ALLOW, type Answer, type Opinion, type StepRecord } from './answer'
import { STEP_ORDER, type StepId } from './stepOrder'
import { STEPS, type AppQuestion } from './steps'

/**
 * The one walk, for an app or a page: `records` are the steps that had an opinion, in the order. An
 * allow ends the walk; a block is the answer; a step a lift names, or one after the answer, is marked
 * overruled. Null when no opinion stands: allowed.
 */
export function walk<D>(records: StepRecord<D>[]): { step: StepId; opinion: Extract<Opinion<D>, { says: 'allow' | 'block' }> } | null {
  const lifted = new Set<StepId>(records.flatMap(({ opinion }) => (opinion.says === 'lift' ? opinion.steps : [])))
  let decided: { step: StepId; opinion: Extract<Opinion<D>, { says: 'allow' | 'block' }> } | null = null
  for (const record of records) {
    if (decided || lifted.has(record.step)) {
      record.overruled = true
      continue
    }
    const { opinion } = record
    if (opinion.says !== 'lift') decided = { step: record.step, opinion }
  }
  return decided
}

/** Every step's opinion of an app, then the order applied once. */
export function decideApp(question: AppQuestion): Answer {
  const pkgs = question.pkgs.filter(Boolean)
  if (!pkgs.length) return { ...ALLOW, decidedBy: null, steps: [] }
  const q = pkgs.length === question.pkgs.length ? question : { ...question, pkgs }

  const records: StepRecord[] = []
  for (const step of STEP_ORDER) {
    const opinion = STEPS[step].opinion(q)
    if (opinion) records.push({ step, opinion, overruled: false })
  }
  const decided = walk(records)
  if (!decided) return { ...ALLOW, decidedBy: null, steps: records }
  const decision = decided.opinion.says === 'block' ? decided.opinion.decision : ALLOW
  return { ...decision, decidedBy: decided.step, steps: records }
}
