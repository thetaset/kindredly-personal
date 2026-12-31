/**
 * Every sentence a device's block screen says, and its warning that time is running out (`warn_`,
 * finding 3), once, by the name Android's string resources use (HAT-737, AND-1). `deviceBlockCopy` builds the Mac's, the web block page's and the iPhone's words
 * from these; Android's `res/values/shield_strings.xml` is written from them
 * (`tests/androidShieldStrings.test.ts`, never by hand), so a phone cannot say other words.
 *
 * `%1$s`, `%2$s` are filled in order, as Android's `getString(id, …)` fills them. Times and weekdays
 * come in as arguments: each device writes a time its own way (a computer `16:00`, a phone in its
 * language, `4:00 PM`).
 */
export const SHIELD_STRINGS = {
  shield_family_downtime: 'Family Downtime',
  shield_family_downtime_until: 'Until %1$s.',
  shield_family_downtime_until_tomorrow: 'Until tomorrow at %1$s.',
  shield_family_downtime_until_day: 'Until %1$s at %2$s.',
  shield_family_downtime_detail: 'Screens are off for the whole family right now.',
  shield_app_blocked: '%1$s is turned off',
  shield_app_blocked_detail: 'A parent turned this app off in App controls. Ask them if you need it.',
  shield_app_blocked_category_detail: 'A parent turned off %1$s in App controls. Ask them if you need it.',
  // An app off under the Browsers setting is another browser on a phone (HAT-1348).
  shield_app_blocked_browsers_detail: 'A parent chose Browsers with Kindredly in App controls, so browse in Kindredly.',
  shield_new_app: '%1$s is new',
  shield_new_app_detail: 'New apps open once a parent allows them. Ask them if you need it.',
  shield_earn_access: 'Finish what comes first',
  // What an Earn access rule locks, named (ENG-1e, 2026-12-06): one app on a device, the rule's holds on the web.
  shield_earn_access_locked: '%1$s is locked',
  shield_earn_access_locked_plural: '%1$s are locked',
  shield_earn_access_detail: "Open Kindredly to see what's left.",
  shield_block_all: '%1$s is off for now',
  shield_block_all_detail: 'A parent turned off apps like this one.',
  shield_checkin: 'Daily Check-in first',
  shield_checkin_detail: 'A parent checks you in for today. Ask them.',
  shield_checkin_self_detail: 'Check in on Kindredly, then this opens.',
  shield_none_today: 'No %1$s today',
  shield_off_today: '%1$s is off today',
  shield_no_time_today_detail: 'A parent set no time for this today.',
  shield_not_available: "%1$s isn't available right now",
  shield_until_headline: 'No %1$s until %2$s',
  shield_until_tomorrow_headline: 'No %1$s until %2$s tomorrow',
  shield_screen_time: 'screen time',
  shield_counts_as: '%1$s counts as %2$s.',
  shield_outside_hours_overall: 'It is outside your screen time hours.',
  shield_outside_hours_for: 'This is outside the hours set for %1$s.',
  shield_outside_hours_your_screen_time: 'your screen time',
  shield_outside_hours_this: 'this',
  shield_none_left: 'No %1$s time left today',
  shield_none_left_week: 'No %1$s time left this week',
  shield_none_left_overall: 'No screen time left today',
  shield_none_left_overall_week: 'No screen time left this week',
  shield_comes_back_tomorrow: 'It comes back tomorrow.',
  shield_allowed_again_at: 'Allowed again at %1$s.',
  shield_allowed_again_tomorrow: 'Allowed again tomorrow.',
  shield_allowed_again_on_day: 'Allowed again on %1$s.',
  // Time running out (finding 3): the web's Home and the popup say the first two as lines, and a
  // device's warning says each as a sentence (the Mac's and Android's).
  warn_minute: '1 minute',
  warn_minutes: '%1$s minutes',
  warn_left_today: '%1$s of %2$s left today',
  warn_left_this_week: '%1$s of %2$s left this week',
  warn_downtime_starts_in: 'Family Downtime starts in %1$s.',
  warn_screen_time_ends_in: 'Screen time ends in %1$s.',
  warn_time_for_ends_in: 'Time for %1$s ends in %2$s.',
} as const

export type ShieldStringKey = keyof typeof SHIELD_STRINGS

/** A sentence with its `%N$s` filled in. */
export function shieldString(key: ShieldStringKey, ...args: string[]): string {
  return SHIELD_STRINGS[key].replace(/%(\d)\$s/g, (_, n: string) => args[Number(n) - 1] ?? '')
}

/** Android's `shield_strings.xml`, as `tests/androidShieldStrings.test.ts` writes it. */
export function androidShieldStringsXml(): string {
  const escape = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, "\\'").replace(/"/g, '\\"')
  const lines = Object.entries(SHIELD_STRINGS).map(([name, text]) => `    <string name="${name}">${escape(text)}</string>`)
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<!-- Written from tset-sharedlib/src/restrictions/deviceShieldStrings.ts by',
    '     tset-sharedlib/tests/androidShieldStrings.test.ts (UPDATE_ANDROID_SHIELD_STRINGS=1). Never edit by hand:',
    '     a change here is undone, and the test fails until the two match (HAT-737, AND-1). -->',
    '<resources>',
    ...lines,
    '</resources>',
    '',
  ].join('\n')
}
