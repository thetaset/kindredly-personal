/**
 * One decision, two screens, one set of words.
 *
 * The regression this file exists for: the Mac decided in `BlockReason` and handed that value to
 * the web block page, which had nothing that understood it and rendered it as the subtitle raw. A
 * child on a spent Steam budget was shown the literal string `budget-exhausted`.
 */
import {
  deviceBlockCopy,
  deviceBlockSubtitle,
  deviceNoun,
  downtimeUntilSentence,
  isDeviceBlockReason,
  localClock,
} from '../src/restrictions/deviceBlockCopy';

const NOON = Date.UTC(2026, 7, 19, 19); // 12:00 PDT
const PDT = -420;

// A 24-hour locale, so these read the same on any machine; the 12-hour clock is tested below (UX-075).
const base = { appLabel: 'Steam', nowMs: NOON, tzOffsetMinutes: PDT, locale: 'en-GB' };

describe('deviceBlockCopy', () => {
  it('leads with the reason, not the brand', () => {
    const copy = deviceBlockCopy({ ...base, reason: 'app-blocked' });
    expect(copy.headline).toBe('Steam is turned off');
    expect(copy.headline).not.toMatch(/Kindredly|Blocked by/);
  });

  it('names a category limit by its rule, and the overall one by what it is', () => {
    expect(deviceBlockCopy({ ...base, reason: 'budget-exhausted', ruleName: 'Games' }).headline).toBe(
      'No Games time left today',
    );
    // "All Content" is the stored name and is fine in a parent's settings list. It is wrong on the
    // one screen whose whole job is telling a kid why their computer stopped.
    expect(
      deviceBlockCopy({ ...base, reason: 'budget-exhausted', ruleName: 'All Content', coversEverything: true }).headline,
    ).toBe('No screen time left today');
  });

  it('says in one sentence what is not allowed and until when, and why this app is under it (HAT-979, HAT-1403)', () => {
    const games = { ...base, ruleName: 'Games' };
    expect(deviceBlockCopy({ ...games, reason: 'outside-schedule', unlockAtMs: NOON + 4 * 3_600_000 })).toEqual({
      headline: 'No Games until 16:00',
      detail: 'Steam counts as Games.',
    });
    expect(deviceBlockCopy({ ...games, reason: 'budget-exhausted', unlockAtMs: null }).detail).toBe(
      'Steam counts as Games. It comes back tomorrow.',
    );
    expect(deviceBlockCopy({ ...games, reason: 'always-blocked' })).toEqual({
      headline: 'No Games today',
      detail: 'Steam counts as Games. A parent set no time for this today.',
    });
    expect(
      deviceBlockCopy({ ...base, ruleName: 'All Content', coversEverything: true, reason: 'outside-schedule', unlockAtMs: NOON + 3_600_000 }),
    ).toEqual({ headline: 'No screen time until 13:00', detail: 'It is outside your screen time hours.' });
  });

  it('gives a real time when there is one and stays silent when there is not', () => {
    expect(deviceBlockCopy({ ...base, reason: 'outside-schedule', unlockAtMs: NOON + 2 * 3_600_000 }).headline).toBe(
      'No Steam until 14:00',
    );
    // Tomorrow is named as tomorrow, so the time is not read as one that has already passed today.
    expect(deviceBlockCopy({ ...base, reason: 'outside-schedule', unlockAtMs: NOON + 20 * 3_600_000 }).headline).toBe(
      'No Steam until 8:00 tomorrow',
    );
    // Later than tomorrow, the day.
    expect(deviceBlockCopy({ ...base, reason: 'outside-schedule', unlockAtMs: NOON + 44 * 3_600_000 }).headline).toBe(
      'No Steam until Friday',
    );
    expect(deviceBlockCopy({ ...base, reason: 'outside-schedule' }).headline).toBe("Steam isn't available right now");
    expect(deviceBlockCopy({ ...base, reason: 'budget-exhausted', unlockAtMs: null }).detail).toBe('It comes back tomorrow.');
  });

  it('sends an unprotected browser to the fix, not to a parent', () => {
    const copy = deviceBlockCopy({ ...base, appLabel: 'Brave', reason: 'browser-unprotected' });
    expect(copy.headline).toBe('Brave does not have Kindredly');
    // Names the browser: a child with three of them needs to know which one this is about.
    expect(copy.detail).toContain('Brave');
  });

  /**
   * Safari is the reason this exists. Under browser lockdown it is closed because nothing can put
   * Kindredly into it — macOS will not let anything outside read or restrict its extensions — so
   * "ask a parent to add Kindredly to Safari" is advice nobody in the house can follow.
   */
  it('names a browser the child can actually use instead of a fix that does not exist', () => {
    const copy = deviceBlockCopy({
      ...base,
      appLabel: 'Safari',
      reason: 'browser-unprotected',
      allowedBrowsers: ['Google Chrome'],
    });
    expect(copy.detail).toBe('Use Google Chrome instead.');
    expect(copy.detail).not.toContain('add Kindredly to Safari');
  });

  it('lists a couple of ways out, and stops at three', () => {
    const detail = (allowedBrowsers: string[]) =>
      deviceBlockCopy({ ...base, appLabel: 'Safari', reason: 'browser-unprotected', allowedBrowsers }).detail;

    expect(detail(['Google Chrome', 'Firefox'])).toBe('Use Google Chrome or Firefox instead.');
    // A shield is read in one glance; six browsers would make the way out a list to parse.
    expect(detail(['Google Chrome', 'Firefox', 'Brave Browser', 'Chromium', 'Microsoft Edge'])).toBe(
      'Use Google Chrome, Firefox or Brave Browser instead.',
    );
  });

  /** A Companion built before this sent the field says what it always said. */
  it('falls back to the old advice when it knows of nowhere to send them', () => {
    for (const allowedBrowsers of [undefined, [], ['', '  ']]) {
      const copy = deviceBlockCopy({ ...base, appLabel: 'Brave', reason: 'browser-unprotected', allowedBrowsers });
      expect(copy.detail).toBe('Use a browser with Kindredly in it, or ask a parent to add Kindredly to Brave.');
    }
  });

  it('never renders a bare app id when the label is missing', () => {
    expect(deviceBlockCopy({ ...base, appLabel: '', reason: 'app-blocked' }).headline).toBe('This app is turned off');
  });

  it('sends a child held by Earn access to Kindredly, and promises no time', () => {
    // HAT-836: the steps live in Kindredly, so that is where the shield sends them. The headline names
    // the app, as the web's block page does (ENG-1e).
    expect(deviceBlockCopy({ ...base, reason: 'earn-access', ruleName: 'Chores before games', unlockAtMs: NOON + 3_600_000 })).toEqual({
      headline: 'Steam is locked',
      detail: "Open Kindredly to see what's left.",
    });
    expect(deviceBlockSubtitle({ ...base, reason: 'earn-access' })).toBe('Finish what comes first.');
  });
});

describe('Family Downtime until', () => {
  const at = (hoursFromNoon: number) => ({ ...base, reason: 'family-downtime' as const, unlockAtMs: NOON + hoursFromNoon * 3_600_000 });

  // A weekend one-off used to say "Until tomorrow." on Friday.
  it('says the day when it does not end today', () => {
    expect(downtimeUntilSentence(at(6))).toBe('Until 18:00.');
    expect(downtimeUntilSentence(at(19))).toBe('Until tomorrow at 7:00.');
    expect(downtimeUntilSentence(at(54))).toBe('Until Friday at 18:00.'); // 2026-08-19 is a Wednesday
    expect(downtimeUntilSentence(at(10 * 24))).toBe('Until Aug 29 at 12:00.');
    expect(downtimeUntilSentence({ ...base, reason: 'family-downtime' })).toBe('');
  });
});

describe('deviceBlockSubtitle', () => {
  it('never hands a child a raw reason token', () => {
    // The bug. `budget-exhausted` reached the page as `blockReason` and went straight to the
    // subtitle, because nothing on that side knew the vocabulary.
    const subtitle = deviceBlockSubtitle({ ...base, reason: 'budget-exhausted' });
    expect(subtitle).toBe("Ask a parent if you'd like more time.");
    expect(subtitle).not.toContain('budget-exhausted');
  });

  it('falls back to written copy for a reason it does not recognise', () => {
    // `blockReason` arrives as an untrusted query string. A newer device sending a newer reason
    // must degrade to a true sentence, never to the token itself.
    const subtitle = deviceBlockSubtitle({ ...base, reason: 'quantum-flux' as any, platform: 'macos' });
    expect(subtitle).toBe('A parent chooses which apps can be used on this computer.');
    expect(subtitle).not.toContain('quantum-flux');
  });

  it('names the App controls category that turned the app off (HAT-1348)', () => {
    expect(deviceBlockSubtitle({ ...base, reason: 'app-blocked', appCategory: 'browsers', platform: 'macos' })).toBe(
      'Turned off in App controls: Other browsers.',
    );
    expect(deviceBlockCopy({ ...base, reason: 'app-blocked', appLabel: 'Firefox', appCategory: 'browsers' }).detail).toBe(
      'A parent turned off Other browsers in App controls. Ask them if you need it.',
    );
    // An app turned off on its own, or a category this build does not know: the setting, no category.
    expect(deviceBlockCopy({ ...base, reason: 'app-blocked', appCategory: 'nope' }).detail).toBe(
      'A parent turned this app off in App controls. Ask them if you need it.',
    );
  });

  it('says computer on a computer and phone on a phone', () => {
    // "A parent chooses which apps can be used on this phone" was shown on a Mac.
    expect(deviceBlockSubtitle({ ...base, reason: 'app-blocked', platform: 'macos' })).toContain('this computer');
    expect(deviceBlockSubtitle({ ...base, reason: 'app-blocked', platform: 'steam' })).toContain('this computer');
    expect(deviceBlockSubtitle({ ...base, reason: 'app-blocked', platform: 'android' })).toContain('this phone');
    // Unknown platform is a phone, which is what every pre-desktop block meant.
    expect(deviceBlockSubtitle({ ...base, reason: 'app-blocked', platform: null })).toContain('this phone');
  });

  it('prefers a real unlock time over a generic ask', () => {
    expect(deviceBlockSubtitle({ ...base, reason: 'budget-exhausted', unlockAtMs: NOON + 3_600_000 })).toBe(
      'Allowed again at 13:00.',
    );
  });
});

describe('isDeviceBlockReason', () => {
  it('accepts what the device sends and refuses everything else', () => {
    expect(isDeviceBlockReason('budget-exhausted')).toBe(true);
    expect(isDeviceBlockReason('browser-unprotected')).toBe(true);
    expect(isDeviceBlockReason('earn-access')).toBe(true);
    // A web ReasonCode is a different vocabulary and must not pass as a device one.
    expect(isDeviceBlockReason('time-exceeded')).toBe(false);
    expect(isDeviceBlockReason('earn-access-pending')).toBe(false);
    expect(isDeviceBlockReason('')).toBe(false);
    expect(isDeviceBlockReason(null)).toBe(false);
  });
});

describe('localClock', () => {
  it('reads in the family timezone, never the machine one', () => {
    // The machine's timezone is a thing a child can change; the family's is not.
    expect(localClock(NOON, PDT, 'en-GB')).toBe('12:00');
    expect(localClock(NOON, 0, 'en-GB')).toBe('19:00');
  });

  // UX-075: the Mac said "Until 19:10." where the phone and the web said "7:10 PM".
  it("writes the time the way the device's own clock does", () => {
    expect(localClock(NOON, 0, 'en-US')).toMatch(/^7:00\sPM$/);
    expect(localClock(NOON, 0, 'en-GB')).toBe('19:00');
    expect(downtimeUntilSentence({ ...base, locale: 'en-US', reason: 'family-downtime', unlockAtMs: NOON + 19 * 3_600_000 })).toMatch(
      /^Until tomorrow at 7:00\sAM\.$/,
    );
  });
});

describe('deviceNoun', () => {
  it('is the single place that decides computer vs phone', () => {
    expect(deviceNoun('macos')).toBe('this computer');
    expect(deviceNoun('windows')).toBe('this computer');
    expect(deviceNoun('linux')).toBe('this computer');
    expect(deviceNoun('steam')).toBe('this computer');
    expect(deviceNoun('android')).toBe('this phone');
    expect(deviceNoun('ios')).toBe('this phone');
  });
});

describe('deviceBlockCopy for a used-up weekly total (HAT-1086)', () => {
  // Wednesday noon; the week opens again Monday 24 August at midnight PDT.
  const MONDAY = Date.UTC(2026, 7, 24, 7);

  it('says this week and the day it opens, not tomorrow', () => {
    const copy = deviceBlockCopy({ ...base, reason: 'budget-exhausted', ruleName: 'Games', unlockAtMs: MONDAY });
    expect(copy.headline).toBe('No Games time left this week');
    expect(copy.detail).toContain('Allowed again on Monday.');
    expect(deviceBlockCopy({ ...base, reason: 'budget-exhausted', coversEverything: true, unlockAtMs: MONDAY }).headline).toBe(
      'No screen time left this week',
    );
  });

  it('keeps today and tomorrow for a daily limit', () => {
    const tomorrow = Date.UTC(2026, 7, 20, 7);
    const copy = deviceBlockCopy({ ...base, reason: 'budget-exhausted', ruleName: 'Games', unlockAtMs: tomorrow });
    expect(copy.headline).toBe('No Games time left today');
    expect(copy.detail).toContain('Allowed again tomorrow.');
  });
});

/** CMP-117, CMP-118: Block all and the Daily Check-in on a phone or a computer. */
describe('Block all and the check-in', () => {
  const at = { appLabel: 'Roblox', nowMs: Date.UTC(2026, 10, 23, 18, 0), tzOffsetMinutes: 0, locale: 'en-GB' };

  it('Block all names the app, says a parent did it, and when it opens when there is an end', () => {
    expect(deviceBlockCopy({ ...at, reason: 'block-all' })).toEqual({
      headline: 'Roblox is off for now',
      detail: 'A parent turned off apps like this one.',
    });
    expect(deviceBlockCopy({ ...at, reason: 'block-all', unlockAtMs: at.nowMs + 3_600_000 }).detail).toBe(
      'Allowed again at 19:00. A parent turned off apps like this one.',
    );
  });

  it('the check-in says who does it', () => {
    expect(deviceBlockCopy({ ...at, reason: 'checkin' }).detail).toContain('A parent checks you in');
    expect(deviceBlockCopy({ ...at, reason: 'checkin-self' }).detail).toContain('Check in on Kindredly');
    expect(isDeviceBlockReason('checkin-self')).toBe(true);
  });
});
