import { outsideAllowedHoursNow } from '../src/restrictions/allowedHoursNow';

/** A child whose whole internet is open 7:00–20:30 every day, on Los Angeles time. */
const TZ = 'America/Los_Angeles';
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const allRule = (ranges: Array<{ start: string; end: string }>, type: 'all' | 'advanced' = 'all') => ({
  id: 'r1',
  name: 'Everything',
  type,
  timeLimits: [{ hours: 3, daysOfWeek: EVERY_DAY, timeRanges: ranges }],
});
const settings = (rules: any[], extra: Record<string, any> = {}) =>
  ({ usageLimitsData: { contentUsageLimits: rules }, ruleOverrideSettings: { ruleOverrides: [] }, accessControlSettings: {}, ...extra }) as any;
// Monday 2026-09-14 in Los Angeles (UTC-7).
const at = (hh: number, mm = 0) => Date.UTC(2026, 8, 14, hh + 7, mm);

describe('outsideAllowedHoursNow', () => {
  it('is true after the whole-internet hours close and before they open', () => {
    const s = settings([allRule([{ start: '07:00', end: '20:30' }])]);
    expect(outsideAllowedHoursNow(s, at(21, 15), TZ)).toBe(true);
    expect(outsideAllowedHoursNow(s, at(6, 0), TZ)).toBe(true);
    expect(outsideAllowedHoursNow(s, at(12, 0), TZ)).toBe(false);
  });

  it('reads a window past midnight as open across it', () => {
    const s = settings([allRule([{ start: '20:00', end: '07:00' }])]);
    expect(outsideAllowedHoursNow(s, at(23, 0), TZ)).toBe(false);
    expect(outsideAllowedHoursNow(s, at(12, 0), TZ)).toBe(true);
  });

  // HAT-737 finding 2: the family games close when devices and the browser do.
  it('closes at the end minute, as devices and the browser do', () => {
    const s = settings([allRule([{ start: '07:00', end: '20:30' }])]);
    expect(outsideAllowedHoursNow(s, at(20, 29), TZ)).toBe(false);
    expect(outsideAllowedHoursNow(s, at(20, 30), TZ)).toBe(true);
  });

  it('drops a window it cannot read and keeps the others, as devices do', () => {
    expect(outsideAllowedHoursNow(settings([allRule([{ start: 'abc', end: '20:30' }])]), at(22, 0), TZ)).toBe(false);
    expect(outsideAllowedHoursNow(settings([allRule([{ start: 'abc', end: '20:30' }, { start: '07:00', end: '20:30' }])]), at(22, 0), TZ)).toBe(true);
  });

  it('ignores a limit on one kind of site', () => {
    const s = settings([allRule([{ start: '07:00', end: '20:30' }], 'advanced')]);
    expect(outsideAllowedHoursNow(s, at(22, 0), TZ)).toBe(false);
  });

  it('is never true with no hours set, or while a guardian has paused limits', () => {
    expect(outsideAllowedHoursNow(settings([allRule([])]), at(23, 0), TZ)).toBe(false);
    const paused = settings([allRule([{ start: '07:00', end: '20:30' }])], {
      accessControlSettings: { disableUsageLimits: true },
    });
    expect(outsideAllowedHoursNow(paused, at(23, 0), TZ)).toBe(false);
  });

  it("uses tonight's extra time in place of the usual hours", () => {
    const s = settings([allRule([{ start: '07:00', end: '20:30' }])], {
      ruleOverrideSettings: {
        ruleOverrides: [
          { ruleId: 'r1', expiresAt: at(23, 59), timeLimit: { hours: 3, daysOfWeek: [1], timeRanges: [{ start: '07:00', end: '22:00' }] } },
        ],
      },
    });
    expect(outsideAllowedHoursNow(s, at(21, 15), TZ)).toBe(false);
    expect(outsideAllowedHoursNow(s, at(22, 30), TZ)).toBe(true);
  });
});
