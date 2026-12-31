/**
 * What the iPhone's shield says (IOSC-4): `deviceBlockCopy`'s words, the words every device's block
 * screen uses, for each closed target in each step of the plan. Worked out here, with the plan,
 * because iOS draws the shield from an extension that has a few megabytes and no engine.
 *
 * The words can name a day ("No screen time until 7:00 AM tomorrow"), so a step that runs past the
 * family's midnight gets them again from that midnight, and the extension shows the last set that
 * began by now. Only the extension knows the app's name (iOS hands it over as it draws), so the
 * words carry `IOS_SHIELD_APP_NAME` where the name goes.
 */
import { buildAccessRequestDraft, type AccessRequestDraft } from '../restrictions/accessRequestDraft'
import { deviceBlockCopy } from '../restrictions/deviceBlockCopy'
import { IOS_OTHER_APPS } from '../restrictions/deviceAppIds'
import { familyClock } from './familyClock'
import { nextFamilyDayStartMs, type IosBudget, type IosDecision, type IosPlan, type IosPlanStep } from './iosPlan'

/** Stands for the app's name in the words; the shield puts the name iOS gives it in its place. */
export const IOS_SHIELD_APP_NAME = '{app}'

/**
 * The shield's title and subtitle from `fromMs`. An empty subtitle is none. `ask`: the request its Ask
 * a parent button files (IOSC-10), worked out for that day, as the computer's block window files it;
 * absent where nothing a child asks for lifts the block (Family Downtime).
 */
export type IosShieldWords = { fromMs: number; title: string; subtitle: string; ask?: AccessRequestDraft }

export type IosPlanStepWithWords = IosPlanStep & {
  /** For each target the step closes, its words, earliest first. */
  words: Record<string, IosShieldWords[]>
}

/** A limit with the words its shield says once used up (IOSC-9); none for a reminder. */
export type IosBudgetWithWords = IosBudget & { words: IosShieldWords[] }

export type IosPlanWithWords = Omit<IosPlan, 'now' | 'changes' | 'budgets'> & {
  now: IosPlanStepWithWords
  changes: IosPlanStepWithWords[]
  budgets: IosBudgetWithWords[]
}

/**
 * What Ask a parent files for `target` at `atMs`: the computer's draft (`draftForBlockedContext` in
 * tset-electron), with the group's name as the app's. iOS never tells the Companion which app in Other
 * apps it was, so an ask from there names Other apps.
 */
function askFor(target: string, label: string, decision: IosDecision, atMs: number): AccessRequestDraft | undefined {
  // Nothing a child asks for lifts Family Downtime, so no way to ask is offered (the computer's rule).
  if (decision.reason === 'family-downtime') return undefined
  const srcId = `ios:${target}`
  const details = { srcType: 'app', srcId, srcTitle: label, ...(decision.reason ? { reasonCode: decision.reason } : {}) }
  const built =
    decision.reason === 'earn-access' && decision.ruleId
      ? buildAccessRequestDraft({
          type: 'earnAccess',
          details: { earnAccessRuleId: decision.ruleId, ...(decision.ruleName ? { earnAccessRuleName: decision.ruleName } : {}), ...details },
          nowMs: atMs,
        })
      : buildAccessRequestDraft({ type: decision.reason === 'budget-exhausted' ? 'time' : 'url', key: srcId, details, nowMs: atMs })
  return built.ok ? built.draft : undefined
}

/** A closing decision's words from `fromMs`, again from each family midnight before `untilMs`. */
function wordsOf(decision: IosDecision, fromMs: number, untilMs: number, zone: string, locale: string | null | undefined, ask?: (atMs: number) => AccessRequestDraft | undefined): IosShieldWords[] {
  const moments = [fromMs]
  for (let t = nextFamilyDayStartMs(fromMs, zone); t < untilMs; t = nextFamilyDayStartMs(t, zone)) moments.push(t)
  const list: IosShieldWords[] = []
  for (const at of moments) {
    const copy = deviceBlockCopy({
      reason: decision.reason,
      appLabel: IOS_SHIELD_APP_NAME,
      unlockAtMs: decision.unlockAtMs,
      nowMs: at,
      tzOffsetMinutes: familyClock(at, zone).offsetMinutes,
      locale,
      ruleName: decision.ruleName,
      coversEverything: decision.coversEverything,
      platform: 'ios',
      note: decision.note ?? null,
      appCategory: decision.appCategory ?? null,
    })
    const draft = ask?.(at)
    const previous = list[list.length - 1]
    if (previous && previous.title === copy.headline && previous.subtitle === copy.detail && JSON.stringify(previous.ask) === JSON.stringify(draft)) continue
    list.push({ fromMs: at, title: copy.headline, subtitle: copy.detail, ...(draft ? { ask: draft } : {}) })
  }
  return list
}

function wordsFor(step: IosPlanStep, untilMs: number, zone: string, labels: Record<string, string>, locale: string | null | undefined): Record<string, IosShieldWords[]> {
  const words: Record<string, IosShieldWords[]> = {}
  for (const [target, decision] of Object.entries(step.decisions)) {
    // A reminder never closes anything on an iPhone, so it has no shield to word.
    if (decision.action !== 'block') continue
    words[target] = wordsOf(decision, step.atMs, untilMs, zone, locale, (at) => askFor(target, labels[target] ?? target, decision, at))
  }
  return words
}

/**
 * The plan with each step's shield words, and each limit's. `labels`: each target's name as Kindredly
 * shows it (the guardian's name for a group), for the asks.
 */
export function withShieldWords(plan: IosPlan, labels: Record<string, string> = {}, locale?: string | null): IosPlanWithWords {
  const steps = [plan.now, ...plan.changes]
  const worded = steps.map((step, i) => ({ ...step, words: wordsFor(step, steps[i + 1]?.atMs ?? plan.horizonEndMs, plan.timeZone, labels, locale) }))
  const budgets = plan.budgets.map((budget) => ({
    ...budget,
    // From the day's start or now, whichever is later, until it opens again. Every target the limit
    // closes shows these words, so the ask names its first, or Other apps for a limit on every app; a
    // used-up limit's ask is for more time, which is the day's, not an app's.
    words:
      budget.exhausted.action === 'block'
        ? wordsOf(budget.exhausted, Math.max(plan.now.atMs, budget.dayStartMs), budget.exhausted.unlockAtMs ?? budget.dayEndMs, plan.timeZone, locale, (at) => {
            const target = budget.closesTargets?.[0] ?? IOS_OTHER_APPS
            return askFor(target, labels[target] ?? target, budget.exhausted, at)
          })
        : [],
  }))
  return { ...plan, now: worded[0], changes: worded.slice(1), budgets }
}
