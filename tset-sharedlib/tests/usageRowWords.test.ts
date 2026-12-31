import { deviceShareWords, durationLabel, leftMinutes, usageRowWords, usedMinutes } from '../src/restrictions/usageRowWords';
import { formatTimeLeftLine } from '../src/restrictions/deviceBlockCopy';

const MIN = 60_000;

/** HAT-1469, UDL-1: one set of words for a child's time on every screen. */
describe('usageRowWords', () => {
  it('rounds time left up and time used down, so the two add up to the limit', () => {
    for (const usedMs of [0, 9_000, 30_000, 59_999, 10 * MIN + 1, 29 * MIN + 30_000]) {
      expect(leftMinutes(30 * MIN - usedMs) + usedMinutes(usedMs)).toBe(30);
    }
    expect(leftMinutes(30_000)).toBe(1);
    expect(leftMinutes(0)).toBe(0);
    expect(leftMinutes(Number.NaN)).toBe(0);
    expect(usedMinutes(-5)).toBe(0);
  });

  it('a limit reads as time left, with its amount and what was used', () => {
    expect(usageRowWords({ usedMs: 40 * MIN, budgetMs: 60 * MIN })).toEqual({
      left: '20m left',
      total: '1h',
      used: '40m of 1h used today',
    });
    // Nine seconds in: not "0 of 30 used" beside "29m left" (CMP-35).
    expect(usageRowWords({ usedMs: 9_000, budgetMs: 30 * MIN })).toMatchObject({ left: '30m left', used: '0m of 30m used today' });
  });

  it('a spent limit still reads as time left, never as time used (HAT-1453)', () => {
    expect(usageRowWords({ usedMs: 75 * MIN, budgetMs: 60 * MIN }).left).toBe('No time left');
    expect(usageRowWords({ usedMs: 75 * MIN, budgetMs: 60 * MIN }).used).toBe('1h of 1h used today');
  });

  it('a weekly total says so', () => {
    expect(usageRowWords({ usedMs: 4 * 60 * MIN, budgetMs: 5 * 60 * MIN, weekly: true })).toEqual({
      left: '1h left',
      total: '5h this week',
      used: '4h of 5h used this week',
    });
    expect(usageRowWords({ usedMs: 5 * 60 * MIN, budgetMs: 5 * 60 * MIN, weekly: true }).left).toBe('No time left this week');
  });

  it('no limit reads as time used', () => {
    expect(usageRowWords({ usedMs: 2 * 60 * MIN })).toEqual({ left: null, total: '', used: '2h used today' });
    expect(usageRowWords({ usedMs: 30_000, budgetMs: 0 }).used).toBe('No time counted yet today');
  });

  it('durations read as the extension writes them', () => {
    expect([0, 20, 60, 80].map(durationLabel)).toEqual(['0m', '20m', '1h', '1h 20m']);
  });

  it('the block screen line follows the same rounding', () => {
    expect(formatTimeLeftLine(30_000)).toBe('1m left');
    expect(formatTimeLeftLine(90_000)).toBe('2m left');
    expect(formatTimeLeftLine(80 * MIN)).toBe('1h 20m left');
    expect(formatTimeLeftLine(0)).toBe('none left');
  });
});

describe('deviceShareWords (UDL-6)', () => {
  it('says how much of a limit came from a device, and when it reported', () => {
    expect(deviceShareWords({ name: 'Phone', usedMs: 25 * 60_000 + 59_000 }, '2:10 PM')).toBe('Includes 25m on Phone, reported 2:10 PM');
    expect(deviceShareWords({ name: 'MacBook Air', usedMs: 80 * 60_000 }, '14:10')).toBe('Includes 1h 20m on MacBook Air, reported 14:10');
  });

  it('says nothing under a minute', () => {
    expect(deviceShareWords({ name: 'Phone', usedMs: 59_000 }, '2:10 PM')).toBeNull();
  });
});
