/**
 * Block all with Everything (HAT-1578, founder 2026-12-28): every app closes, Task-Related ones too,
 * where the ordinary Block all leaves them open (CMP-Q7). On a computer a browser with Kindredly in it
 * is left to Kindredly, which closes every page in it. The shared decision case 75 pins the phone and
 * the computer; this pins the compile's two lists and the browser rule, which no case can carry.
 */
import { compileBlockAll } from '../src/deviceguard/compileDeviceSettings';
import type { AppCatalogEntry } from '../src/deviceguard/deviceAppPolicy';
import { blockAllCloses, parseBlockAll, type DeviceRuleSet } from '../src/deviceguard/deviceRuleModel';
import { STEPS, type AppQuestion } from '../src/engine/steps';

const NOW = 1_789_491_600_000;

const catalog: AppCatalogEntry[] = [
  { pkg: 'com.roblox.client', label: 'Roblox', categoryId: 'games', eduValue: 'eduval_fun' },
  { pkg: 'com.google.android.calendar', label: 'Calendar', categoryId: 'productivity', eduValue: 'eduval_task' },
  { pkg: 'com.example.unknown', label: 'Something', categoryId: 'other', eduValue: 'eduval_unknown' },
];

describe('compiling Block all', () => {
  it('leaves Task-Related and Unknown apps open by default', () => {
    const compiled = compileBlockAll({ restrictAll: true, restrictAllExpires: 0 }, catalog, NOW);
    expect(compiled).toEqual({ untilMs: 0, appIds: ['android:com.roblox.client'] });
  });

  it('closes every app with Everything, and says so', () => {
    const compiled = compileBlockAll({ restrictAll: true, restrictAllExpires: NOW + 60_000, restrictAllEverything: true }, catalog, NOW);
    expect(compiled).toEqual({
      untilMs: NOW + 60_000,
      appIds: ['android:com.example.unknown', 'android:com.google.android.calendar', 'android:com.roblox.client'],
      everything: true,
    });
  });

  it('is nothing once it has run out, Everything or not', () => {
    expect(compileBlockAll({ restrictAll: true, restrictAllExpires: NOW - 1, restrictAllEverything: true }, catalog, NOW)).toBeNull();
  });

  it('reads Everything only while Block all is on', () => {
    expect(compileBlockAll({ restrictAll: false, restrictAllEverything: true }, catalog, NOW)).toBeNull();
  });

  it('parses the flag, and leaves it out of the ordinary Block all', () => {
    expect(parseBlockAll({ untilMs: 0, appIds: ['a'], everything: true })?.everything).toBe(true);
    expect(parseBlockAll({ untilMs: 0, appIds: ['a'] })).toEqual({ untilMs: 0, appIds: new Set(['a']) });
  });
});

describe('a computer browser with Kindredly in it', () => {
  const chrome = 'com.google.Chrome';
  const withKindredly = new Set([chrome]);

  function opinion(everything: boolean, kindredlyBrowsers?: ReadonlySet<string>) {
    const blockAll = { untilMs: 0, appIds: new Set([chrome]), ...(everything ? { everything: true } : {}) };
    const question = {
      pkgs: [chrome],
      nowMs: NOW,
      dateKey: '2026-09-15',
      ruleSet: { blockAll } as unknown as DeviceRuleSet,
      usageByPkgMs: new Map(),
      floor: new Set<string>(),
      kindredlyBrowsers,
    } as AppQuestion;
    return STEPS['block-all'].opinion(question);
  }

  it('is left to Kindredly while everything is blocked', () => {
    expect(opinion(true, withKindredly)).toBeNull();
    expect(blockAllCloses({ untilMs: 0, appIds: new Set([chrome]), everything: true }, [chrome], withKindredly)).toBe(false);
  });

  it('closes while everything is blocked when Kindredly is not in it', () => {
    expect(opinion(true, new Set())).toMatchObject({ says: 'block' });
    expect(opinion(true)).toMatchObject({ says: 'block' });
  });

  it('still closes under the ordinary Block all when the compile named it, as before', () => {
    expect(opinion(false, withKindredly)).toMatchObject({ says: 'block' });
  });
});
