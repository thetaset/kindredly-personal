/**
 * The engine's decision for a web page (HAT-737, ENG-2): the same order and walk as an app's
 * (`stepOrder.ts`, `walk`), over what the web found out about the page.
 *
 * The web keeps its own checks for now: the block rules (`findEnforceableBlockRule`), the content check,
 * social media rules, Library mode, Earn access and the Daily Check-in's own gates, and its usage
 * decision for time limits (`resolveUsageAccess`). It gathers what each found, which can take time
 * (a page's Category may not be known yet), and asks this, which is instant. What this decides is the
 * order: which finding stands when several apply, and what each lift overrules. A check moves into the
 * compile on its own later without changing a caller.
 *
 * A finding that is `undefined` was not looked for: the step is listed in `unknown`, so a caller and the
 * shadow comparison (ENG-2) can tell "nothing found" from "not asked".
 */
import type { RuleAction } from '../deviceguard/deviceRuleModel'
import type { StepRecord } from './answer'
import { walk } from './decide'
import { LIFTS, STEP_ORDER, type StepId } from './stepOrder'

/** What the web found for one step that blocks this page: what it does and what the web will say. */
export type PageFinding = {
  /** Block unless the family's mode turned it into a warning or a note (time limits only). */
  action?: RuleAction
  /** The web's own reason, which its block page and popup already read. */
  reasonCode: string
  ruleId?: string | null
  /** When it ends, if it does. */
  untilMs?: number | null
}

/**
 * What is known about a page at one moment. Each blocking step is a finding (null: looked, nothing
 * found); each step that lets the page through is true when it does.
 */
export type PageFacts = {
  /** Kindredly's own pages, the extension's and the block page: never blocked (the web's floor). */
  exempt?: boolean
  /** A guardian's yes for this page or site that ends, still running. */
  granted?: boolean
  /** A guardian's yes with no end (until the browser restarts): below Block all and the pause. */
  openEndedGrant?: boolean
  blockAll?: PageFinding | null
  familyDowntime?: PageFinding | null
  /** "Pause all restrictions". */
  paused?: boolean
  siteRule?: PageFinding | null
  content?: PageFinding | null
  socialMedia?: PageFinding | null
  library?: PageFinding | null
  alwaysAllowed?: boolean
  earnAccess?: PageFinding | null
  checkin?: PageFinding | null
  timeLimit?: PageFinding | null
}

/** Which fact each step reads; a step with none (an app's own) is never asked about a page. */
const FACT_OF: { readonly [S in StepId]?: keyof PageFacts } = {
  'safety-floor': 'exempt',
  grant: 'granted',
  'block-all': 'blockAll',
  'family-downtime': 'familyDowntime',
  pause: 'paused',
  'open-ended-grant': 'openEndedGrant',
  'site-rules': 'siteRule',
  'content-check': 'content',
  'social-media': 'socialMedia',
  'library-mode': 'library',
  'always-allowed': 'alwaysAllowed',
  'earn-access': 'earnAccess',
  checkin: 'checkin',
  'time-limits': 'timeLimit',
}

export type PageAnswer = {
  action: RuleAction
  /** The step whose finding stands; null when none does (allowed). */
  decidedBy: StepId | null
  /** That step's finding, for the web's words; null when allowed by an allow step or by nothing. */
  finding: PageFinding | null
  steps: StepRecord<PageFinding>[]
  /** The page's steps nobody looked at. */
  unknown: StepId[]
}

export function decidePage(facts: PageFacts): PageAnswer {
  const records: StepRecord<PageFinding>[] = []
  const unknown: StepId[] = []
  for (const step of STEP_ORDER) {
    const key = FACT_OF[step]
    if (!key) continue
    const fact = facts[key]
    if (fact === undefined) {
      unknown.push(step)
      continue
    }
    if (fact === null || fact === false) continue
    if (fact === true) {
      records.push({ step, opinion: step === 'always-allowed' ? { says: 'lift', steps: LIFTS[step] ?? [] } : { says: 'allow' }, overruled: false })
      continue
    }
    records.push({ step, opinion: { says: 'block', decision: fact }, overruled: false })
  }
  const decided = walk(records)
  if (!decided || decided.opinion.says === 'allow') return { action: 'allow', decidedBy: decided?.step ?? null, finding: null, steps: records, unknown }
  const finding = decided.opinion.decision
  return { action: finding.action ?? 'block', decidedBy: decided.step, finding, steps: records, unknown }
}
