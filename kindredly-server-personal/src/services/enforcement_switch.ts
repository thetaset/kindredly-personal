import {config} from '@/config';
import {getKeyValueStore} from '@/base/runtime.factory';
import {logger} from '@/utils/logger';

/**
 * The switch for checks that ship record-only (SEC-5 step 1).
 *
 * A new access check can refuse something a real app still does, so each one starts in `log`:
 * it records every request it would refuse, with the app and version that sent it, and lets the
 * request through. Once a week of records shows only probes, the founder switches it to `enforce`
 * on the admin console's Security page, and back to `log` the same way.
 *
 * Built like services/rate_limit_switch.ts: the environment variable is the boot default, one
 * key-value entry overrides it fleet-wide within `POLL_INTERVAL_MS`, and the request path reads
 * a cached value. If the store can't be read, the last known value stands.
 */

export type EnforcementMode = 'off' | 'log' | 'enforce';
export type EnforcementSettingName = keyof typeof config.enforcement;

/** Every record-only check, by its environment variable. A check is added here as its fix lands. */
export const ENFORCEMENT_CHECKS: Record<EnforcementSettingName, {label: string; issue: string}> = {
  PROXY_TYPE_ENFORCEMENT: {label: 'Proxy answers match the type asked for', issue: 'SEC-3'},
  USERFILE_ACCESS_ENFORCEMENT: {
    label: 'File lists and /content/ only for what the person may see',
    issue: 'SEC-5',
  },
  USERFILE_WRITE_ENFORCEMENT: {label: 'Uploads only to item, post-draft and publish files', issue: 'SEC-6'},
  ITEM_PEOPLE_ENFORCEMENT: {label: "An item's people only for someone who may open it", issue: 'SEC-19'},
  PREVIOUS_JWT_SECRET_CHECK: {
    label: 'Sign-ins made with an old sign-in secret only for sign-ins this server knows',
    issue: 'SEC-2',
  },
  TEMP_TOKEN_CHECK: {label: 'Five-minute tokens are not a sign-in, and a handoff is exchanged once', issue: 'SEC-16'},
  PUBFILE_ACCESS_ENFORCEMENT: {label: "A publish's files only for someone who can still see it", issue: 'SEC-29'},
  PROVIDER_SESSION_CHECK: {
    label: 'A Google or Apple sign-in finished on another network asks first, and is refused without a yes',
    issue: 'SEC-4',
  },
  PROVIDER_STATUS_SECRET_CHECK: {
    label: "A Google or Apple sign-in's token goes only to the app that started it, and only once",
    issue: 'SEC-4',
  },
  UNENCRYPTED_WRITE_CHECK: {
    label: 'Saves that should be encrypted arrive encrypted, from a family with account keys',
    issue: 'SEC-42',
  },
};

const OVERRIDE_KEY = 'kindredly:enforcement:overrides';
const COUNT_KEY_PREFIX = 'kindredly:enforcement:count:';
const COUNT_TTL_SECONDS = 3 * 24 * 60 * 60;
const POLL_INTERVAL_MS = 5_000;
const MODES: EnforcementMode[] = ['off', 'log', 'enforce'];

let overrides: Partial<Record<EnforcementSettingName, EnforcementMode>> = {};
let poller: NodeJS.Timeout | null = null;
let lastError: string | null = null;

function isSettingName(name: string): name is EnforcementSettingName {
  return Object.prototype.hasOwnProperty.call(ENFORCEMENT_CHECKS, name);
}

function parseOverrides(raw: string | null): Partial<Record<EnforcementSettingName, EnforcementMode>> {
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  const out: Partial<Record<EnforcementSettingName, EnforcementMode>> = {};
  for (const [name, mode] of Object.entries(parsed || {})) {
    if (isSettingName(name) && MODES.includes(mode as EnforcementMode)) out[name] = mode as EnforcementMode;
  }
  return out;
}

async function readOverrides(): Promise<void> {
  try {
    overrides = parseOverrides(await getKeyValueStore().get(OVERRIDE_KEY));
    lastError = null;
  } catch (error: any) {
    // Keep the last known values, as the rate-limit switch does.
    lastError = error?.message || String(error);
  }
}

function ensurePoller() {
  if (poller || process.env.NODE_ENV === 'test') return;
  // On an appliance nothing else writes the key (the store is in-process and the admin route is
  // withheld), so the environment governs and polling would only read an unchanging Map.
  if (config.profile === 'lite') return;
  void readOverrides();
  poller = setInterval(() => void readOverrides(), POLL_INTERVAL_MS);
  if (typeof poller.unref === 'function') poller.unref();
}

/** The live mode of one check. Synchronous: safe on every request. */
export function enforcementMode(name: EnforcementSettingName): EnforcementMode {
  ensurePoller();
  return overrides[name] ?? config.enforcement[name];
}

/** Set one check's mode fleet-wide, or clear the override (`null`) to hand it back to the environment. */
export async function setEnforcementMode(name: EnforcementSettingName, mode: EnforcementMode | null): Promise<void> {
  const store = getKeyValueStore();
  const next = {...parseOverrides(await store.get(OVERRIDE_KEY))};
  if (mode == null) delete next[name];
  else next[name] = mode;
  await store.set(OVERRIDE_KEY, JSON.stringify(next));
  overrides = next;
  logger.warn(`[enforcement] ${name} is now ${mode ?? `${config.enforcement[name]} (environment)`} fleet-wide`);
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Count one request the check refused or would have refused, for the admin console. Never throws. */
export function countEnforcementHit(name: EnforcementSettingName, refused: boolean): void {
  const key = `${COUNT_KEY_PREFIX}${name}:${refused ? 'refused' : 'would'}:${dayKey(new Date())}`;
  const store = getKeyValueStore();
  void store
    .incr(key)
    .then((n) => (n === 1 ? store.expire(key, COUNT_TTL_SECONDS) : undefined))
    .catch(() => undefined);
}

/** Every check with its live mode and what it did today and yesterday, for the admin console. */
export async function listEnforcementSettings() {
  ensurePoller();
  const store = getKeyValueStore();
  const now = new Date();
  const days = [dayKey(now), dayKey(new Date(now.getTime() - 24 * 60 * 60 * 1000))];
  return Promise.all(
    (Object.keys(ENFORCEMENT_CHECKS) as EnforcementSettingName[]).map(async (name) => {
      const keys = (['would', 'refused'] as const).flatMap((kind) =>
        days.map((day) => `${COUNT_KEY_PREFIX}${name}:${kind}:${day}`),
      );
      const counts = await store.mget(keys).catch(() => keys.map(() => null));
      const sum = (from: number) => Number(counts[from] || 0) + Number(counts[from + 1] || 0);
      return {
        name,
        ...ENFORCEMENT_CHECKS[name],
        mode: enforcementMode(name),
        source: overrides[name] ? ('runtime_override' as const) : ('environment' as const),
        envDefault: config.enforcement[name],
        /** Today and yesterday (UTC). */
        wouldRefuse: sum(0),
        refused: sum(2),
        lastError,
      };
    }),
  );
}

export function isEnforcementSettingName(name: unknown): name is EnforcementSettingName {
  return typeof name === 'string' && isSettingName(name);
}

/** Test seam — resets module state between suites. */
export function __resetEnforcementSwitchForTests() {
  if (poller) clearInterval(poller);
  poller = null;
  overrides = {};
  lastError = null;
}
