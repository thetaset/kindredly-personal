import fs from 'fs';
import path from 'path';
import { deviceBlockCopy, localClock, type DeviceBlockCopyInput, type DeviceBlockReason } from '../src/restrictions/deviceBlockCopy';
import { APP_CATEGORY_BY_ID } from '../src/kinds/appCategories';

/**
 * What a phone's block screen must say, case by case, written from the shared words (HAT-737, AND-1).
 * Android's `ShieldWordsTest` replays each case through its own choice of sentence and the strings
 * written from the same words, so a phone choosing a different sentence fails there.
 *
 * Times and weekdays are left as `{clock}` and `{weekday}`: a phone writes them in its own language.
 * After changing the shared words or these cases:
 *   cd tset-sharedlib && UPDATE_SHIELD_WORDS_CASES=1 npx jest tests/shieldWordsCases.test.ts
 */
const CASES_PATH = path.resolve(__dirname, '../src/deviceguard/fixtures/shield-words-cases.json');

const MIN = 60_000;
const HOUR = 60 * MIN;
// Wednesday 2 December 2026, 12:00, on the family's clock (UTC here).
const NOW = Date.UTC(2026, 11, 2, 12);
const TODAY_16 = NOW + 4 * HOUR;
const TOMORROW_07 = NOW + 19 * HOUR;
const SATURDAY_07 = NOW + 3 * 24 * HOUR - 5 * HOUR;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Case = Omit<DeviceBlockCopyInput, 'nowMs' | 'tzOffsetMinutes' | 'platform'> & { id: string };

const CASES: Case[] = [
  { id: 'downtime-until-today', reason: 'family-downtime', appLabel: 'YouTube', unlockAtMs: TODAY_16 },
  { id: 'downtime-until-tomorrow', reason: 'family-downtime', appLabel: 'YouTube', unlockAtMs: TOMORROW_07 },
  { id: 'downtime-until-saturday', reason: 'family-downtime', appLabel: 'YouTube', unlockAtMs: SATURDAY_07 },
  { id: 'downtime-note', reason: 'family-downtime', appLabel: 'YouTube', unlockAtMs: TODAY_16, note: 'Dinner time!' },
  { id: 'downtime-no-end', reason: 'family-downtime', appLabel: 'YouTube' },
  { id: 'app-blocked', reason: 'app-blocked', appLabel: 'TikTok' },
  { id: 'app-blocked-category', reason: 'app-blocked', appLabel: 'TikTok', appCategory: 'social' },
  { id: 'app-blocked-browsers', reason: 'app-blocked', appLabel: 'Firefox', appCategory: 'browsers' },
  { id: 'new-app', reason: 'new-app', appLabel: 'Minecraft' },
  { id: 'earn-access', reason: 'earn-access', appLabel: 'Minecraft' },
  { id: 'block-all-until', reason: 'block-all', appLabel: 'Minecraft', unlockAtMs: TODAY_16 },
  { id: 'block-all', reason: 'block-all', appLabel: 'Minecraft' },
  { id: 'checkin', reason: 'checkin', appLabel: 'Minecraft' },
  { id: 'checkin-self', reason: 'checkin-self', appLabel: 'Minecraft' },
  { id: 'always-blocked-rule', reason: 'always-blocked', appLabel: 'Roblox', ruleName: 'Games' },
  { id: 'always-blocked-no-rule', reason: 'always-blocked', appLabel: 'Roblox' },
  { id: 'always-blocked-overall', reason: 'always-blocked', appLabel: 'Roblox', ruleName: 'All Content', coversEverything: true },
  { id: 'outside-today', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: TODAY_16 },
  { id: 'outside-tomorrow', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: TOMORROW_07 },
  { id: 'outside-saturday', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: SATURDAY_07 },
  { id: 'outside-overall-tomorrow', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'All Content', coversEverything: true, unlockAtMs: TOMORROW_07 },
  { id: 'outside-no-time-rule', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'Games' },
  { id: 'outside-no-time-own-rule', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'Roblox' },
  { id: 'outside-no-time-overall', reason: 'outside-schedule', appLabel: 'Roblox', ruleName: 'All Content', coversEverything: true },
  { id: 'outside-no-time-no-rule', reason: 'outside-schedule', appLabel: 'Roblox' },
  { id: 'budget-tomorrow', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: TOMORROW_07 },
  { id: 'budget-today', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: TODAY_16 },
  { id: 'budget-week', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'Games', unlockAtMs: SATURDAY_07 },
  { id: 'budget-overall', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'All Content', coversEverything: true, unlockAtMs: TOMORROW_07 },
  { id: 'budget-overall-week', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'All Content', coversEverything: true, unlockAtMs: SATURDAY_07 },
  { id: 'budget-no-time', reason: 'budget-exhausted', appLabel: 'Roblox', ruleName: 'Games' },
  { id: 'budget-no-rule', reason: 'budget-exhausted', appLabel: 'Roblox' },
];

/** Android's name for a reason (`RuleEvaluator.BlockReason`). */
const kotlinReason = (reason: DeviceBlockReason) => reason.toUpperCase().replace(/-/g, '_');

function placeholders(text: string, unlockAtMs: number | null | undefined): string {
  if (unlockAtMs == null) return text;
  const weekday = WEEKDAYS[new Date(unlockAtMs).getUTCDay()];
  return text.split(localClock(unlockAtMs, 0)).join('{clock}').split(weekday).join('{weekday}');
}

function written() {
  return {
    generatedBy: 'tset-sharedlib/tests/shieldWordsCases.test.ts — regenerate, never edit by hand',
    nowMs: NOW,
    cases: CASES.map(({ id, ...input }) => {
      const copy = deviceBlockCopy({ ...input, nowMs: NOW, tzOffsetMinutes: 0, platform: 'android' });
      return {
        id,
        reason: kotlinReason(input.reason as DeviceBlockReason),
        appLabel: input.appLabel,
        ruleName: input.ruleName ?? null,
        coversEverything: input.coversEverything === true,
        unlockAtMs: input.unlockAtMs ?? null,
        note: input.note ?? null,
        appCategory: input.appCategory ?? null,
        categoryLabel: (input.appCategory && APP_CATEGORY_BY_ID[input.appCategory]?.label) || null,
        headline: placeholders(copy.headline, input.unlockAtMs),
        detail: placeholders(copy.detail, input.unlockAtMs),
      };
    }),
  };
}

describe('shield words cases for Android', () => {
  it('are what the shared words say', () => {
    const serialized = `${JSON.stringify(written(), null, 2)}\n`;
    if (process.env.UPDATE_SHIELD_WORDS_CASES === '1') fs.writeFileSync(CASES_PATH, serialized);
    expect(fs.existsSync(CASES_PATH)).toBe(true);
    expect(JSON.parse(fs.readFileSync(CASES_PATH, 'utf8'))).toEqual(JSON.parse(serialized));
  });
});
