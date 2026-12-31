/**
 * What a notice says, once for every device (HAT-737, ENG-3): the Mac's running-out warning and the
 * web's Home read these sentences.
 */
import { blockAllLine, downtimeStartsInLine, hoursEndLine, minutesText, timeNearlyOutLine, webNoticeLine } from '../src/engine/noticeWords';

const MIN = 60_000;

describe('notice words', () => {
  it('whole minutes, rounded up, never none', () => {
    expect([minutesText(1), minutesText(MIN), minutesText(MIN + 1), minutesText(8 * MIN)]).toEqual(['1 minute', '1 minute', '2 minutes', '8 minutes']);
  });

  it('time nearly out names the limit, or screen time for the whole allowance, and the week when it is the week', () => {
    expect(timeNearlyOutLine({ label: 'Games', coversEverything: false, leftMs: 8 * MIN })).toBe('8 minutes of Games left today');
    expect(timeNearlyOutLine({ label: 'Screen time', coversEverything: true, leftMs: 2 * MIN })).toBe('2 minutes of screen time left today');
    expect(timeNearlyOutLine({ label: 'Games', coversEverything: false, leftMs: 90_000, weekly: true })).toBe('2 minutes of Games left this week');
  });

  it('Block all says until when, when it ends', () => {
    expect(blockAllLine('4:00 PM')).toBe('All web access is blocked until 4:00 PM');
    expect(blockAllLine(null)).toBe('All web access is blocked');
    expect(webNoticeLine({ kind: 'block-all', untilMs: 5 }, () => '4:00 PM')).toBe('All web access is blocked until 4:00 PM');
    expect(webNoticeLine({ kind: 'paused', untilMs: null }, () => '')).toBeNull();
  });

  // Finding 3: a device's warning, the Mac's and Android's, from the same words.
  it("says a device's warning: Family Downtime starting, allowed hours ending", () => {
    expect(downtimeStartsInLine(90_000)).toBe('Family Downtime starts in 2 minutes.');
    expect(downtimeStartsInLine(20_000)).toBe('Family Downtime starts in 1 minute.');
    expect(hoursEndLine({ label: 'Games', coversEverything: false }, 5 * 60_000)).toBe('Time for Games ends in 5 minutes.');
    expect(hoursEndLine({ label: 'Screen time', coversEverything: true }, 60_000)).toBe('Screen time ends in 1 minute.');
  });
});
