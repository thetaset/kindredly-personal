/**
 * A web page decided in the one order (HAT-737, ENG-2): for every one, two and three of the page's
 * findings together, the step that stands is the one the order file picks, as for an app (AND-4).
 */
import { decidePage, type PageFacts, type PageFinding } from '../src/engine/decidePage';
import { LIFTS, STEP_ORDER, STEP_SAYS, type StepId } from '../src/engine/stepOrder';

const finding = (reasonCode: string, extra: Partial<PageFinding> = {}): PageFinding => ({ reasonCode, ...extra });

/** Each page step turned on. */
const ON: Partial<Record<StepId, PageFacts>> = {
  'safety-floor': { exempt: true },
  grant: { granted: true },
  'block-all': { blockAll: finding('restrict-all') },
  'family-downtime': { familyDowntime: finding('family-downtime', { untilMs: 2 }) },
  pause: { paused: true },
  'open-ended-grant': { openEndedGrant: true },
  'site-rules': { siteRule: finding('custom-blocked-url', { ruleId: 'r1' }) },
  'content-check': { content: finding('restricted') },
  'social-media': { socialMedia: finding('social-media') },
  'library-mode': { library: finding('not-in-library') },
  'always-allowed': { alwaysAllowed: true },
  'earn-access': { earnAccess: finding('earn-access-pending', { ruleId: 'chores' }) },
  checkin: { checkin: finding('checkpoint-pending') },
  'time-limits': { timeLimit: finding('time-limit', { ruleId: 'games' }) },
};
const PAGE_STEPS = STEP_ORDER.filter((step) => ON[step]);

function stepTheOrderPicks(on: readonly StepId[]): StepId | null {
  const lifted = new Set(on.flatMap((step) => (STEP_SAYS[step] === 'lift' ? LIFTS[step] ?? [] : [])));
  return STEP_ORDER.find((step) => on.includes(step) && !lifted.has(step) && STEP_SAYS[step] !== 'lift') ?? null;
}

function groupsOf(steps: readonly StepId[], size: number): StepId[][] {
  if (size === 0) return [[]];
  return steps.flatMap((step, i) => groupsOf(steps.slice(i + 1), size - 1).map((rest) => [step, ...rest]));
}

/** Every page fact looked at and nothing found, then these turned on. */
const NOTHING: PageFacts = {
  exempt: false, granted: false, blockAll: null, familyDowntime: null, paused: false, openEndedGrant: false, siteRule: null, content: null,
  socialMedia: null, library: null, alwaysAllowed: false, earnAccess: null, checkin: null, timeLimit: null,
};
const factsFor = (on: StepId[]): PageFacts => Object.assign({}, NOTHING, ...on.map((step) => ON[step]));

describe('a page in the one order (ENG-2)', () => {
  it('asks the page about fourteen steps, an app’s own excepted', () => {
    expect(PAGE_STEPS).toHaveLength(14);
    expect(decidePage(NOTHING)).toEqual({ action: 'allow', decidedBy: null, finding: null, steps: [], unknown: [] });
  });

  it('the step the order picks decides every one, two and three findings together', () => {
    const wrong: string[] = [];
    let cases = 0;
    for (const size of [1, 2, 3]) {
      for (const on of groupsOf(PAGE_STEPS, size)) {
        cases++;
        const answer = decidePage(factsFor(on));
        const step = stepTheOrderPicks(on);
        const blocks = step !== null && STEP_SAYS[step] === 'block';
        if (answer.decidedBy !== step || answer.action !== (blocks ? 'block' : 'allow')) wrong.push(`${on.join(' + ')}: ${step} expected, ${answer.decidedBy} decided`);
      }
    }
    expect(wrong).toEqual([]);
    expect(cases).toBe(14 + 91 + 364);
  });

  it('Always allowed lifts Family Downtime, Library mode, Earn access, the check-in and time, never a site rule or Block all', () => {
    for (const lifted of ['family-downtime', 'library-mode', 'earn-access', 'checkin', 'time-limits'] as StepId[]) {
      expect(decidePage(factsFor([lifted, 'always-allowed'])).action).toBe('allow');
    }
    for (const stands of ['block-all', 'site-rules', 'content-check', 'social-media'] as StepId[]) {
      expect(decidePage(factsFor([stands, 'always-allowed'])).decidedBy).toBe(stands);
    }
  });

  it('a time limit in reminder or track-only mode is the answer, as a warning or a note', () => {
    expect(decidePage({ ...NOTHING, timeLimit: finding('time-limit', { action: 'warn' }) })).toMatchObject({ action: 'warn', decidedBy: 'time-limits' });
    expect(decidePage({ ...NOTHING, timeLimit: finding('time-limit', { action: 'allow' }) })).toMatchObject({ action: 'allow', decidedBy: 'time-limits' });
  });

  it('says which steps nobody looked at, and lets the page through on what is known', () => {
    const answer = decidePage({ familyDowntime: null, timeLimit: finding('time-limit') });
    expect(answer.decidedBy).toBe('time-limits');
    expect(answer.unknown).toEqual(['safety-floor', 'grant', 'block-all', 'pause', 'open-ended-grant', 'site-rules', 'content-check', 'social-media', 'library-mode', 'always-allowed', 'earn-access', 'checkin']);
  });

  it('keeps the finding that stands, for the web’s words', () => {
    const answer = decidePage(factsFor(['family-downtime', 'time-limits']));
    expect(answer.finding).toEqual({ reasonCode: 'family-downtime', untilMs: 2 });
    expect(answer.steps.map((s) => [s.step, s.overruled])).toEqual([['family-downtime', false], ['time-limits', true]]);
  });
});
