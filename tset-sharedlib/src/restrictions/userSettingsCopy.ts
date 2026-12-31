import type { UserSettingsCopySourceSnapshot } from '../api';
import { normalizeAllowList } from './alwaysAllowed';
import { normalizeSocialMediaSettings } from './socialMedia';

export const USER_SETTINGS_COPY_FILTERING_PREF_KEYS = [
  'filters.strictnessPresetId',
  'filters.contentFilters',
  'filters.blockedUrlPatterns',
  'filters.serverDeepLookupEnabled',
] as const;

export const USER_SETTINGS_COPY_WEBSITE_PREF_KEYS = [
  'contentOpenBehaviorOverrides',
  'youtubeVideoOpenBehavior',
  'youtubeHideSearch',
  'youtubeHideComments',
  'youtubeHideRecommendations',
  'youtubeHideOtherDistractions',
  'redditHideSearch',
  'redditHideComments',
  'redditHideOtherDistractions',
  'tiktokPlayOnce',
  'instagramPlayOnce',
  'youtubeShortsPlayOnce',
  'googleAILimit',
] as const;

type ResolvedContentFilters = {
  blockAdult: boolean;
  safeSearch: boolean;
  blurThumbnails: boolean;
  imageFlagging: boolean;
  blockPagesWithManyInappropriateImages: boolean;
  imageAggressionLevel: 'strict' | 'moderate' | 'relaxed' | 'off';
  disableSexyBlocking: boolean;
  monitorVideos: boolean;
  blockShortFormVideo: boolean;
  blockSocialMedia: boolean;
  blockInappropriateTopics: boolean;
  languageRestrictionLevel: 'strict' | 'moderate' | 'lenient';
  blockStrongLanguage: boolean;
  blockStrongSexualTerms: boolean;
  blockStrongProfanityTerms: boolean;
  censorBadWords: boolean;
  disableAllExplicitImageScanning: boolean;
};

type StrictnessPresetId = 'strict' | 'moderate' | 'relaxed' | 'light' | 'custom';
type NamedStrictnessPresetId = Exclude<StrictnessPresetId, 'custom'>;

const STRICTNESS_PRESET_FILTER_PATCHES: Record<NamedStrictnessPresetId, Partial<ResolvedContentFilters>> = {
  strict: {
    languageRestrictionLevel: 'strict',
    blockStrongSexualTerms: true,
    blockStrongProfanityTerms: true,
    censorBadWords: true,
    blockInappropriateTopics: true,
  },
  moderate: {
    languageRestrictionLevel: 'moderate',
    blockStrongSexualTerms: true,
    blockStrongProfanityTerms: true,
    censorBadWords: true,
    blockInappropriateTopics: true,
  },
  relaxed: {
    languageRestrictionLevel: 'lenient',
    blockStrongSexualTerms: true,
    blockStrongProfanityTerms: true,
    censorBadWords: true,
    blockInappropriateTopics: true,
  },
  // HAT-111, same as the client's: censors profanity, blocks only sexual content.
  light: {
    languageRestrictionLevel: 'lenient',
    blockAdult: true,
    blockStrongSexualTerms: true,
    blockStrongProfanityTerms: false,
    censorBadWords: true,
    blockInappropriateTopics: false,
  },
};

const STRICTNESS_INDEPENDENT_FILTER_KEYS: Array<keyof ResolvedContentFilters> = [
  'blurThumbnails',
  'blockPagesWithManyInappropriateImages',
  'imageAggressionLevel',
  'disableSexyBlocking',
  'monitorVideos',
];

const DEFAULT_FILTERS: ResolvedContentFilters = {
  blockAdult: true,
  safeSearch: true,
  blurThumbnails: false,
  imageFlagging: true,
  blockPagesWithManyInappropriateImages: true,
  imageAggressionLevel: 'moderate',
  disableSexyBlocking: false,
  monitorVideos: false,
  blockShortFormVideo: false,
  blockSocialMedia: false,
  blockInappropriateTopics: true,
  languageRestrictionLevel: 'strict',
  blockStrongLanguage: true,
  blockStrongSexualTerms: true,
  blockStrongProfanityTerms: true,
  censorBadWords: true,
  disableAllExplicitImageScanning: false,
};

const RESTRICTED_OVERRIDES: Partial<ResolvedContentFilters> = {
  blurThumbnails: true,
  censorBadWords: true,
};

function cloneValue<T>(value: T): T {
  if (value == null) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

function isNamedStrictnessPresetId(value: unknown): value is NamedStrictnessPresetId {
  return value === 'strict' || value === 'moderate' || value === 'relaxed' || value === 'light';
}

function pickStrictnessIndependentFilters(
  rawContentFilters?: Record<string, unknown> | null,
): Partial<ResolvedContentFilters> {
  const picked: Partial<ResolvedContentFilters> = {};

  for (const key of STRICTNESS_INDEPENDENT_FILTER_KEYS) {
    if (rawContentFilters && key in rawContentFilters) {
      (picked as Record<string, unknown>)[key] = rawContentFilters[key as string];
    }
  }

  return picked;
}

function toBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeImageAggressionLevel(
  value: unknown,
  fallback: ResolvedContentFilters['imageAggressionLevel'],
): ResolvedContentFilters['imageAggressionLevel'] {
  const level = typeof value === 'string' ? value : '';
  if (level === 'strict' || level === 'moderate' || level === 'relaxed' || level === 'off') {
    return level;
  }
  if (level === 'aggressive') return 'strict';
  if (level === 'balanced') return 'moderate';
  if (level === 'lenient') return 'relaxed';
  return fallback;
}

function normalizeLanguageRestrictionLevel(
  value: unknown,
  fallback: ResolvedContentFilters['languageRestrictionLevel'],
): ResolvedContentFilters['languageRestrictionLevel'] {
  const level = typeof value === 'string' ? value : '';
  if (level === 'strict' || level === 'moderate' || level === 'lenient') {
    return level;
  }
  return fallback;
}

function normalizeBlockedPattern(input: string): string | null {
  const trimmed = String(input || '').trim().toLowerCase();
  if (!trimmed) return null;

  let candidate = trimmed
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '');

  if (!candidate || candidate.startsWith('/')) return null;

  const slashIndex = candidate.indexOf('/');
  const hostPart = slashIndex >= 0 ? candidate.slice(0, slashIndex) : candidate;
  const pathPart = slashIndex >= 0 ? candidate.slice(slashIndex) : '';

  const hostname = hostPart.trim();
  if (!hostname || !/^[a-z0-9.-]+$/.test(hostname)) return null;
  if (!hostname.includes('.') && hostname !== 'localhost') return null;

  const normalizedPath = pathPart
    ? '/' + pathPart.replace(/^\/+/, '').replace(/\/$/, '')
    : '';

  return `${hostname}${normalizedPath}`;
}

function normalizeBlockedPatternList(raw: unknown): string[] {
  const values = Array.isArray(raw) ? raw : [];
  const normalized = values
    .map((value) => normalizeBlockedPattern(String(value || '')))
    .filter((value): value is string => !!value);
  return Array.from(new Set(normalized)).sort((a, b) => a.localeCompare(b));
}


function resolveContentFilters(
  rawFilters?: Record<string, unknown> | null,
  restrictedUser = false,
  policyLockedUser = false,
): ResolvedContentFilters {
  const defaults = restrictedUser
    ? { ...DEFAULT_FILTERS, ...RESTRICTED_OVERRIDES }
    : DEFAULT_FILTERS;

  const filters = rawFilters && typeof rawFilters === 'object' ? rawFilters : {};

  const hasLanguageRestrictionLevel = typeof filters.languageRestrictionLevel === 'string';
  const legacyBlockStrongLanguage = toBoolean(filters.blockStrongLanguage, defaults.blockStrongLanguage);
  const legacyDerivedLanguageLevel: ResolvedContentFilters['languageRestrictionLevel'] =
    legacyBlockStrongLanguage ? 'strict' : 'lenient';
  const languageRestrictionLevel = normalizeLanguageRestrictionLevel(
    filters.languageRestrictionLevel,
    hasLanguageRestrictionLevel ? defaults.languageRestrictionLevel : legacyDerivedLanguageLevel,
  );

  const blockStrongLanguage = languageRestrictionLevel !== 'lenient';

  const resolved: ResolvedContentFilters = {
    blockAdult: toBoolean(filters.blockAdult, defaults.blockAdult),
    safeSearch: toBoolean(filters.safeSearch, defaults.safeSearch),
    blurThumbnails: toBoolean(filters.blurThumbnails, defaults.blurThumbnails),
    imageFlagging: toBoolean(filters.imageFlagging, defaults.imageFlagging),
    blockPagesWithManyInappropriateImages: toBoolean(
      filters.blockPagesWithManyInappropriateImages,
      defaults.blockPagesWithManyInappropriateImages,
    ),
    imageAggressionLevel: normalizeImageAggressionLevel(filters.imageAggressionLevel, defaults.imageAggressionLevel),
    disableSexyBlocking: toBoolean(filters.disableSexyBlocking, defaults.disableSexyBlocking),
    monitorVideos: toBoolean(filters.monitorVideos, defaults.monitorVideos),
    blockShortFormVideo: false,
    blockSocialMedia: false,
    blockInappropriateTopics: toBoolean(filters.blockInappropriateTopics, defaults.blockInappropriateTopics),
    languageRestrictionLevel,
    blockStrongLanguage,
    blockStrongSexualTerms: toBoolean(filters.blockStrongSexualTerms, defaults.blockStrongSexualTerms),
    blockStrongProfanityTerms: toBoolean(filters.blockStrongProfanityTerms, defaults.blockStrongProfanityTerms),
    censorBadWords: toBoolean(filters.censorBadWords, defaults.censorBadWords),
    disableAllExplicitImageScanning: false,
  };

  if (restrictedUser) {
    resolved.censorBadWords = true;
  }

  if (resolved.imageAggressionLevel === 'off') {
    resolved.imageFlagging = false;
  } else {
    resolved.imageFlagging = true;
  }

  return resolved;
}

function resolveEffectiveContentFiltersFromAdvancedPrefs(
  advancedPrefs: Record<string, unknown> | null | undefined,
  restrictedUser = false,
  policyLockedUser = false,
): { contentFilters: ResolvedContentFilters; presetId: StrictnessPresetId } {
  const rawPresetId = advancedPrefs?.['filters.strictnessPresetId'];
  const rawContentFilters =
    (advancedPrefs?.['filters.contentFilters'] || null) as Record<string, unknown> | null;

  if (isNamedStrictnessPresetId(rawPresetId)) {
    const independentOverlay = pickStrictnessIndependentFilters(rawContentFilters);
    return {
      contentFilters: resolveContentFilters(
        {
          ...(STRICTNESS_PRESET_FILTER_PATCHES[rawPresetId] || {}),
          ...independentOverlay,
        },
        restrictedUser,
        policyLockedUser,
      ),
      presetId: rawPresetId,
    };
  }

  return {
    contentFilters: resolveContentFilters(rawContentFilters, restrictedUser, policyLockedUser),
    presetId: 'custom',
  };
}

function resolveRestrictedSiteToggle(
  userType: string | null | undefined,
  configuredValue: boolean | null | undefined,
): boolean {
  if (configuredValue === true || configuredValue === false) {
    return configuredValue;
  }
  return userType === 'restricted';
}

function resolveYouTubeOpenBehavior(
  userType: string | null | undefined,
  configuredValue: unknown,
): 'inApp' | 'external' {
  if (configuredValue === 'inApp' || configuredValue === 'external') {
    return configuredValue;
  }
  return userType === 'restricted' ? 'inApp' : 'external';
}

function resolveYouTubeDistractionSetting(
  userType: string | null | undefined,
  configuredValue: boolean | null | undefined,
): boolean {
  return resolveRestrictedSiteToggle(userType, configuredValue);
}

function resolveRedditDistractionSetting(
  userType: string | null | undefined,
  configuredValue: boolean | null | undefined,
): boolean {
  return resolveRestrictedSiteToggle(userType, configuredValue);
}

/**
 * The parts of a child's `accessControlSettings` that are that child's own: a pause, Block all, Live
 * View and remote actions. Copying time limits never copies them, and never removes them from the
 * child being copied to.
 */
const TARGET_OWN_ACCESS_CONTROL_KEYS = [
  'disableRestrictions',
  'disableRestrictionsExpires',
  'disableRestrictionsTimeStamp',
  'disableUsageLimits',
  'disableUsageLimitsExpires',
  'disableUsageLimitsTimeStamp',
  'restrictAll',
  'restrictAllExpires',
  'restrictAllTimeStamp',
  'restrictAllEverything',
  'remoteActionSettings',
  'liveViewSettings',
] as const;

export function sanitizeUsageLimitsAccessControlSettings(raw: Record<string, unknown> | null | undefined) {
  if (!raw || typeof raw !== 'object') return null;

  const next = cloneValue(raw) as Record<string, unknown>;
  for (const key of TARGET_OWN_ACCESS_CONTROL_KEYS) delete next[key];

  return Object.keys(next).length > 0 ? next : null;
}

/**
 * The copied `accessControlSettings` with the target's own values put back. The copy replaces the
 * target's object whole, so without this copying time limits turned off the target's Live View and
 * remote actions and ended their pause (UX-087).
 */
export function keepTargetOwnAccessControlSettings(
  copied: Record<string, unknown> | null | undefined,
  target: Record<string, unknown> | null | undefined,
) {
  const next = cloneValue(copied && typeof copied === 'object' ? copied : {}) as Record<string, unknown>;
  if (target && typeof target === 'object') {
    for (const key of TARGET_OWN_ACCESS_CONTROL_KEYS) {
      if (key in target) next[key] = cloneValue(target[key]);
    }
  }

  return Object.keys(next).length > 0 ? next : null;
}

export function buildContentFilteringCopySnapshot(
  sourceOptions: Record<string, unknown>,
  sourcePrefs: Record<string, unknown>,
  targetUserType: string | null,
): UserSettingsCopySourceSnapshot {
  const restrictedTarget = targetUserType === 'restricted';
  const effective = resolveEffectiveContentFiltersFromAdvancedPrefs(
    sourcePrefs,
    restrictedTarget,
    false,
  );

  const strictnessPresetId = sourcePrefs?.['filters.strictnessPresetId'];
  const blockedPatterns = normalizeBlockedPatternList(sourcePrefs?.['filters.blockedUrlPatterns']);
  const normalizedFilters = resolveContentFilters(
    effective.contentFilters as Record<string, unknown>,
    restrictedTarget,
    false,
  );

  const whitelistingEnabled = sourceOptions?.whitelistingEnabled === true;
  const contentFilteringEnabled = whitelistingEnabled || sourceOptions?.contentFilteringEnabled === true;

  return {
    optionsPatch: {
      whitelistingEnabled,
      contentFilteringEnabled,
      // The assistant-review switch is a per-child grant on user.options, so it
      // copies here rather than as a pref. Its guidelines are family-wide and so
      // need no copying; a per-child override deliberately does NOT travel, since
      // "judge this child differently" is the one thing that is about the child.
      assistantReviewEnabled: sourceOptions?.assistantReviewEnabled === true,
    },
    preferenceUpdates: {
      'filters.strictnessPresetId': isNamedStrictnessPresetId(strictnessPresetId)
        ? strictnessPresetId
        : 'custom',
      'filters.contentFilters': normalizedFilters,
      'filters.blockedUrlPatterns': blockedPatterns,
      'filters.serverDeepLookupEnabled': sourcePrefs?.['filters.serverDeepLookupEnabled'] === true,
    },
  };
}

export function buildUsageLimitsCopySnapshot(
  sourceOptions: Record<string, unknown>,
): UserSettingsCopySourceSnapshot {
  const usageLimitsData = cloneValue((sourceOptions?.usageLimitsData || null) as Record<string, unknown> | null);
  const accessControlSettings = sanitizeUsageLimitsAccessControlSettings(
    (sourceOptions?.accessControlSettings || null) as Record<string, unknown> | null,
  );

  return {
    optionsPatch: {
      usageLimitsData,
      accessControlSettings,
      // Always allowed goes with the limits it lifts (HAT-152). A library item on it opens only for
      // someone whose library has that item.
      alwaysAllowed: normalizeAllowList(sourceOptions?.alwaysAllowed),
      // Block social media goes with the Social media limit it writes (SMB-6): copying one without
      // the other leaves a 0-minute limit that a setting saying "off" cannot explain. Null removes it.
      socialMedia: normalizeSocialMediaSettings(sourceOptions?.socialMedia),
      // AI category check is set among the limits it answers for (HAT-1579).
      categoryCheckEnabled: sourceOptions?.categoryCheckEnabled === true,
    },
    preferenceUpdates: {},
  };
}

export function buildWebsiteSettingsCopySnapshot(
  sourcePrefs: Record<string, unknown>,
  sourceUserType: string | null,
): UserSettingsCopySourceSnapshot {
  const contentOpenBehaviorOverrides = sourcePrefs.contentOpenBehaviorOverrides && typeof sourcePrefs.contentOpenBehaviorOverrides === 'object'
    ? cloneValue(sourcePrefs.contentOpenBehaviorOverrides as Record<string, unknown>)
    : null;
  const youtubeOpenBehavior = resolveYouTubeOpenBehavior(
    sourceUserType,
    sourcePrefs.youtubeVideoOpenBehavior,
  );
  const youtubeHideSearch = resolveYouTubeDistractionSetting(
    sourceUserType,
    sourcePrefs.youtubeHideSearch as boolean | null | undefined,
  );
  const youtubeHideComments = resolveYouTubeDistractionSetting(
    sourceUserType,
    sourcePrefs.youtubeHideComments as boolean | null | undefined,
  );
  const youtubeHideRecommendations = resolveYouTubeDistractionSetting(
    sourceUserType,
    sourcePrefs.youtubeHideRecommendations as boolean | null | undefined,
  );
  const youtubeHideOtherDistractions = resolveYouTubeDistractionSetting(
    sourceUserType,
    sourcePrefs.youtubeHideOtherDistractions as boolean | null | undefined,
  );
  const redditHideSearch = resolveRedditDistractionSetting(
    sourceUserType,
    sourcePrefs.redditHideSearch as boolean | null | undefined,
  );
  const redditHideComments = resolveRedditDistractionSetting(
    sourceUserType,
    sourcePrefs.redditHideComments as boolean | null | undefined,
  );
  const redditHideOtherDistractions = resolveRedditDistractionSetting(
    sourceUserType,
    sourcePrefs.redditHideOtherDistractions as boolean | null | undefined,
  );
  // One video, then stop (SMB-20): on for a child unless a guardian turned it off.
  const tiktokPlayOnce = resolveRestrictedSiteToggle(sourceUserType, sourcePrefs.tiktokPlayOnce as boolean | null | undefined);
  const instagramPlayOnce = resolveRestrictedSiteToggle(sourceUserType, sourcePrefs.instagramPlayOnce as boolean | null | undefined);
  const youtubeShortsPlayOnce = resolveRestrictedSiteToggle(
    sourceUserType,
    sourcePrefs.youtubeShortsPlayOnce as boolean | null | undefined,
  );
  // Unset unless a parent chose a level, for every user type.
  const googleAILimit = sourcePrefs.googleAILimit === 'noChat' || sourcePrefs.googleAILimit === 'hideAll'
    ? sourcePrefs.googleAILimit
    : null;

  return {
    optionsPatch: {},
    preferenceUpdates: {
      ...(contentOpenBehaviorOverrides ? { contentOpenBehaviorOverrides } : {}),
      youtubeVideoOpenBehavior: youtubeOpenBehavior,
      youtubeHideSearch,
      youtubeHideComments,
      youtubeHideRecommendations,
      youtubeHideOtherDistractions,
      redditHideSearch,
      redditHideComments,
      redditHideOtherDistractions,
      tiktokPlayOnce,
      instagramPlayOnce,
      youtubeShortsPlayOnce,
      googleAILimit,
    },
  };
}