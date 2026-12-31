/**
 * "This isn't Entertainment" (HAT-1579): a child out of time on a page says it is in the wrong
 * category, and the AI category check may move that page, for that child, to Educational or
 * Task-Related. When it isn't sure, a parent decides.
 *
 * What the block page offers, what the server checks and what a parent can fix in one tap are the
 * same questions, so they are answered here once.
 */
import type { AccessRequestDetails, ReasonCode } from '../types/activity.types';
import type { EduValue } from '../content.types';
import type { LimitMatchCondition } from '../types/usage-limits.types';
import { isAiReclassifyReasonCode } from '../types/reason-code.utils';
import { cleanURL, isRootWebsiteURL, isYTURL, resolveAssistantScope } from '../url.utils';

/**
 * The child's own switch, on their Time limits page. Absent is off.
 *
 * Its own switch rather than AI auto approval's (founder, 2026-12-28): that one approves sites,
 * works only in Library mode and needs guidelines. What a page is does not depend on any of them.
 */
export function isCategoryCheckOn(options: { categoryCheckEnabled?: unknown } | null | undefined): boolean {
  return options?.categoryCheckEnabled === true;
}

/** The categories a page may be moved to. The check only ever gives a child time, never takes it. */
export const CATEGORY_CHECK_TARGETS = ['eduval_educational', 'eduval_task'] as const;

/** Tracking and sharing tags: the same page with or without them. */
const TRACKING_PARAM = /^(utm_.+|fbclid|gclid|mc_cid|mc_eid|igshid|si)$/i;

export function isTrackingParam(name: string): boolean {
  return TRACKING_PARAM.test(name);
}

function pageParts(url: string | null | undefined): { host: string; path: string; query: URLSearchParams } | null {
  const text = String(url || '').trim();
  if (!text || /\s/.test(text)) return null;
  // A stored target has no scheme; a page's address does. Anything else is not a web page.
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(text)?.[1]?.toLowerCase();
  const isHostPort = /^[a-z0-9.-]+:\d/i.test(text);
  if (scheme && !isHostPort && scheme !== 'http' && scheme !== 'https') return null;

  let parsed: URL;
  try {
    parsed = new URL(cleanURL(text) || '');
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  if (!host.includes('.') && host !== 'localhost') return null;

  // The case is kept in the path as well as the query: on some sites it is part of the address.
  const path = parsed.pathname.replace(/\/+$/, '');
  const kept = [...parsed.searchParams].filter(([key]) => !isTrackingParam(key));
  kept.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { host, path, query: new URLSearchParams(kept) };
}

/**
 * One page's address, as a `page` rule stores it: `youtube.com/watch?v=abc`, `khanacademy.org/math`.
 *
 * The query stays, because on many sites it is the page. A `url_prefix` rule drops it, so the same
 * correction, or block, on one YouTube video would have covered every video on YouTube.
 */
export function pageRuleTarget(url: string | null | undefined): string | null {
  const page = pageParts(url);
  if (!page) return null;
  const query = page.query.toString();
  return `${page.host}${page.path}${query ? `?${query}` : ''}`;
}

/** Is this address the page a `page` rule names? The whole address, never a page under it. */
export function pageRuleMatches(target: string | null | undefined, url: string | null | undefined): boolean {
  const wanted = pageRuleTarget(target);
  return !!wanted && wanted === pageRuleTarget(url);
}

/**
 * Does a block on one page cover this address (UX-143)? Wider than `pageRuleMatches`: whatever is
 * added to an address still opens the same page, so `?id=5&x=1` must not get past a block on `?id=5`.
 */
export function pageBlockMatches(target: string | null | undefined, url: string | null | undefined): boolean {
  const wanted = pageParts(target);
  const seen = pageParts(url);
  if (!wanted || !seen || wanted.host !== seen.host) return false;
  if (wanted.path.toLowerCase() !== seen.path.toLowerCase()) return false;
  return [...wanted.query].every(([key, value]) => seen.query.getAll(key).includes(value));
}

export type CategoryRuleTarget = {
  targetKind: 'page' | 'domain';
  targetValue: string;
  /** As the request records it, so the width a parent reads is the width that was written. */
  scope: 'specific' | 'site';
};

/**
 * What a correction made from this page covers, or null for an address that is not a web page.
 *
 * A whole site only when the AI asked for one and the address says the site is one kind of thing.
 * YouTube never is, and an address that needs its query (a video, a search) is on a site whose pages
 * differ from each other.
 */
export function categoryRuleTarget(url: string | null | undefined, proposedScope?: unknown): CategoryRuleTarget | null {
  const page = pageRuleTarget(url);
  if (!page) return null;

  const wholeSite = proposedScope === 'site'
    && !page.includes('?')
    && !isYTURL(String(url))
    && resolveAssistantScope('site', String(url)) === 'site';
  return wholeSite
    ? { targetKind: 'domain', targetValue: page.split('/')[0], scope: 'site' }
    : { targetKind: 'page', targetValue: page, scope: 'specific' };
}

/** The front page of a site is not a lesson, and its category says nothing about the rest. */
function isOnePage(url: string | null | undefined): boolean {
  return !!pageRuleTarget(url) && !isRootWebsiteURL(String(url));
}

/**
 * The category a child may say is wrong on this block, or null when saying so could change nothing.
 *
 * Only for a limit that ran out and holds the page because of its category: Overall, Video or Games
 * hold it whatever its category is, so the box would promise time it cannot give.
 */
export function categoryAChildMayDispute(input: {
  reasonCode: ReasonCode | null | undefined;
  url: string | null | undefined;
  limitConditions: readonly Pick<LimitMatchCondition, 'type' | 'values'>[] | null | undefined;
  /** What the page counts as, when the device knows. */
  pageCategory: string | null | undefined;
}): EduValue | null {
  if (!isAiReclassifyReasonCode(input.reasonCode) || !isOnePage(input.url)) return null;

  const held = (input.limitConditions || []).find((c) => c?.type === 'eduValue')?.values as string[] | undefined;
  if (!held?.length || CATEGORY_CHECK_TARGETS.some((target) => held.includes(target))) return null;

  const category = input.pageCategory && held.includes(input.pageCategory) ? input.pageCategory : held[0];
  return category === 'eduval_unknown' ? null : (category as EduValue);
}

/** Did the child say the page is in the wrong category? */
export function saysWrongCategory(details: AccessRequestDetails | null | undefined): boolean {
  return details?.wrongCategory === true;
}

/**
 * May the AI look at this time request's category? The child said it is wrong, there is one page to
 * look at, and no parent has set that page's category: a parent's own rule is theirs to change.
 */
export function mayCheckCategory(details: AccessRequestDetails | null | undefined): boolean {
  return saysWrongCategory(details)
    && details?.categorySetByParent !== true
    && isAiReclassifyReasonCode(details?.reasonCode)
    && isOnePage(details?.url);
}
