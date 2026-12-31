import { blockHeadline } from '../src/engine/words';
import { deviceBlockCopy, type DeviceBlockReason } from '../src/restrictions/deviceBlockCopy';
import { getReasonUICopy } from '../src/types/reason-metadata';

/**
 * ENG-1e (HAT-737, decided 2026-12-06): a block says the same first line on the web's block page as on
 * a computer's block window, Android's shield and the iPhone's, for the same step.
 */
describe('a block says the same first line on every surface', () => {
  const device = (reason: DeviceBlockReason, appLabel = 'Roblox') =>
    deviceBlockCopy({ reason, appLabel, nowMs: 0, tzOffsetMinutes: 0 }).headline;

  it('Family Downtime', () => {
    expect(getReasonUICopy('family-downtime')?.detailTitle).toBe('Family Downtime');
    expect(device('family-downtime')).toBe('Family Downtime');
  });

  it("a Daily Check-in, whether a parent clears it or the child does", () => {
    expect(getReasonUICopy('checkpoint-pending')?.detailTitle).toBe('Daily Check-in first');
    expect(device('checkin')).toBe('Daily Check-in first');
    expect(device('checkin-self')).toBe('Daily Check-in first');
  });

  it('Earn access names what is locked: one app on a device, the rule\'s holds on the web', () => {
    expect(device('earn-access')).toBe('Roblox is locked');
    expect(blockHeadline('earn-access', { what: 'Roblox' })).toBe(device('earn-access'));
    expect(blockHeadline('earn-access', { what: 'Games and YouTube', plural: true })).toBe('Games and YouTube are locked');
  });

  it('Earn access with nothing named yet says what to do, on the web as on a device', () => {
    expect(blockHeadline('earn-access')).toBe('Finish what comes first');
    expect(getReasonUICopy('earn-access-pending')?.detailTitle).toBe('Finish what comes first');
  });
});
