import type {Request} from 'express';
import {countEnforcementHit, enforcementMode, type EnforcementSettingName} from '@/services/enforcement_switch';
import {recordSecurityEvent, SECURITY_EVENT_TYPES} from '@/services/security_event.service';

/**
 * Run one record-only check (SEC-5 step 1). Call it where the check fails; it returns true when
 * the caller must refuse. In `log` it records the request it would refuse, with the app and
 * version that sent it, and returns false; in `enforce` it records the refusal and returns true;
 * in `off` it does nothing.
 *
 * `reason` and `detail` follow the ledger's rule: ids, codes and counts only, never content.
 */
export function refuseOrRecord(
  setting: EnforcementSettingName,
  input: {
    req?: Request | null;
    ctx?: {appType?: string; appVersion?: string; currentUserId?: string | null; accountId?: string | null} | null;
    route?: string | null;
    reason: string;
    detail?: Record<string, string | number | boolean | null | undefined>;
  },
): boolean {
  const mode = enforcementMode(setting);
  if (mode === 'off') return false;
  const refused = mode === 'enforce';
  const header = (name: string) => {
    const value = input.req?.headers?.[name];
    return typeof value === 'string' ? value : undefined;
  };
  recordSecurityEvent({
    eventType: refused ? SECURITY_EVENT_TYPES.AUTHZ_REFUSED : SECURITY_EVENT_TYPES.AUTHZ_WOULD_REFUSE,
    severity: 'warn',
    ip: input.req?.ip,
    route: input.route ?? input.req?.path ?? null,
    actorUserId: input.ctx?.currentUserId || (input.req as any)?.authInfo?.userId || null,
    actorAccountId: input.ctx?.accountId || null,
    detail: {
      ...input.detail,
      setting,
      reason: input.reason,
      appType: input.ctx?.appType || header('tsapptype'),
      appVersion: input.ctx?.appVersion || header('tsappversion'),
    },
  });
  countEnforcementHit(setting, refused);
  return refused;
}
