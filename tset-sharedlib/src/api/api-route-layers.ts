/**
 * API Route Layer Metadata
 * 
 * Defines which layers each route should be implemented in.
 * This is used by the route verification script to identify missing implementations.
 * 
 * Layers:
 * - 'server': Route has a backend handler in tset-server/src/routes/
 * - 'bgrouter': Route has an explicit client handler in tset-client/src/bg/routes/
 * - 'ui': Route is called from UI via typedSendReq (informational, not validated)
 * 
 * IMPORTANT: Most routes do NOT need explicit BGRouter handlers!
 * Routes without handlers automatically fall through to dataRequest -> typedRemoteRequest.
 * Only add routes to `requiresBGRouterHandler` if they need:
 * - Local caching/persistence (IndexedDB)
 * - Offline queue support
 * - Data transformation (encrypt/decrypt)
 * - Special routing logic
 */

import type { ApiRouteMap } from './api-route-map';

export type RouteLayer = 'server' | 'bgrouter' | 'ui';

/**
 * Routes that ONLY go to the server (no BGRouter involvement at all).
 * These are typically called via typedRemoteRequest directly from services,
 * bypassing the UI -> BGRouter flow entirely.
 */
export const serverOnlyRoutes: Array<keyof ApiRouteMap> = [
  // Called by RemoteRequester itself, before a sign-in ends (SEC-7 step 5)
  '/auth/token/renew',
  // Admin routes - server only, called from admin UI directly
  '/admin/account/changeSysOptions',
  '/admin/account/changeType',
  '/admin/account/delete',
  '/admin/account/info',
  '/admin/contentBundles/get',
  '/admin/contentLoader/dryRun',
  '/admin/contentLoader/execute',
  '/admin/contentLoader/uploadAsset',
  '/admin/feedGen/plan',
  '/admin/feedGen/generatePosts',
  '/admin/feedGen/searchSources',
  '/admin/feedGen/listFeeds',
  '/admin/feedGen/loadFeed',
  '/admin/published/package/export',
  '/admin/published/package/import',
  '/admin/published/relations/list',
  '/admin/published/settings/export',
  '/admin/published/enrich',
  '/admin/published/applyEnrichmentPatches',
  '/admin/published/importBatches',
  '/admin/published/intakeSummary',
  '/admin/published/approveBatch',
  '/admin/contentBundles/reset',
  '/admin/contentBundles/update',
  '/admin/contactrequest/list',
  '/admin/dataRetention/run',
  '/admin/rateLimit/get',
  '/admin/rateLimit/set',
  '/admin/enforcement/list',
  '/admin/enforcement/set',
  '/admin/security/summary',
  '/admin/aiLimits/getAccount',
  '/admin/aiExtraUsage/grant',
  '/admin/aiExtraUsage/revoke',
  '/admin/aiLimits/setHostedStopped',
  '/admin/getGalleryDBs',
  '/admin/getItems',
  '/admin/item/list',
  '/admin/published/changeBlockedStatus',
  '/admin/apps/list',
  '/admin/apps/save',
  '/admin/thinkingPuzzles/list',
  '/admin/thinkingPuzzles/save',
  '/admin/thinkingPuzzles/setStatus',
  '/admin/thinkingPuzzles/delete',
  '/admin/thinkingPuzzles/importSeed',
  '/admin/published/changeType',
  '/admin/published/changeProcessingState',
  '/admin/published/setCuration',
  '/admin/published/updateContentFields',
  '/admin/published/create',
  '/admin/published/process',
  '/admin/published/info',
  '/admin/published/replaceImage',
  '/admin/published/itemsSchemaUpdate',
  '/admin/published/list',
  '/admin/security/key0Sweep',
  '/admin/signin',
  '/admin/sse/clearAllData',
  '/admin/sse/clearHeartbeats',
  '/admin/sse/connectionStatus',
  '/admin/sse/testEvent',
  '/admin/sse/testHeartbeat',
  '/admin/updateGallerys',
  '/admin/user/changeBlockedStatus',
  '/admin/user/changeCuratorStatus',
  '/admin/user/changeVerifiedStatus',
  '/admin/user/changeLockStatus',
  '/admin/user/info',
  '/admin/user/list',
  '/admin/user/stats',
  '/admin/clients/seen',
  '/admin/signup/steps',

  // Auth routes that bypass BGRouter (handled by auth service directly)
  '/auth/signin',
  '/auth/signinlocal',
  '/auth/register',
  '/auth/tokenLogin',
  '/auth/switchUser',
  '/auth/signout',
  '/auth/provider/apple',

  // SSE/streaming endpoint
  '/sync/events',

  // Store/payment routes
  '/store/config',
  '/store/createSubscription',
  '/store/webhooks',

  // System routes
  '/system/contactRequest',
  '/system/status',
  '/system/version',
];

/**
 * Routes that are CLIENT-ONLY (no server handler, handled entirely in BGRouter).
 * These routes operate on local state, browser APIs, or native features.
 */
export const clientOnlyRoutes: Array<keyof ApiRouteMap> = [
  '/deviceFolder/connect',
  '/deviceFolder/myIceServers',
  '/deviceFolder/myList',
  '/deviceFolder/search',
  '/deviceFolder/thumbs',
  '/appbuild/seal',
  '/appbuild/cache/get',
  '/appbuild/cache/set',
  '/auth/localFamilyStatus',
  '/auth/eraseLocalFamily',
  '/auth/deleteDeviceOnlyData',
  '/item/localLibrary/summary',
  '/item/localLibrary/read',
  '/item/localLibrary/file',
  '/item/localLibrary/removeCopied',
  '/auth/resetLocalPin',
  '/auth/deviceOnlyFilter/checkAge',
  '/auth/deviceOnlyAge',
  '/auth/verifyOwnPinpass',
  '/auth/verifyParentPinpass',
  '/auth/switchNeedsFullPassword',
  '/auth/signInEnded/status',
  '/auth/adminCodeSignOut',
  '/client/hometab',
  '/item/attachment/pieces/start',
  '/item/attachment/pieces/finish',
  '/userfile/pieces/put',
  '/userfile/pieces/open',
  '/userfile/pieces/read',
  '/userfile/pieces/close',
  '/client/widget/status',
  '/client/frame/ticket',
  '/client/frame/redeem',
  '/client/frame/tabPage',
  '/native/speechStart',
  '/native/speechStop',
  '/nativeClientCheck',
  '/nativeDesktopStatus',
  '/nativeDesktopBridgeState',
  '/nativeDesktopOpenControls',
  '/nativeDesktopRelaunchBrowsers',
  '/nativeDesktopLockdown',
  '/nativeDesktopSetCheckup',
  '/nativeDesktopAuthorizeChallenge',
  '/nativeMessage',
  '/test/client/dbtest',
  '/test/client/debugInfo',
  '/test/client/run',
  '/localstore/lookupMetaTemp',
  '/localstore/reset',
  '/localstore/saveMetaTemp',
  '/activityMonitor/startFrameEventTrackingForCurrentTab',
  '/activityMonitor/update',
  '/collection/showcase/repairFriendEncryption',
  '/collection/healChildEncryptionKeys',
  '/item/facetCounts',
  // Task state is client-side and encrypted, so the check-in's task gate can
  // only be answered in the background. There is no server handler by design.
  '/checkpoint/taskgate/status',
  // Earn access steps are tasks, lessons and usage, read on a device (HAT-836). The child's write,
  // /user/earnAccess/open, has a server handler; these do not, by design.
  '/earnAccess/status',
  '/earnAccess/assertOpen',
  '/user/earnAccess/approve',
  '/earnAccess/rules/put',
  '/earnAccess/rules/remove',
  // Page notes are encrypted notes found by page through an index on the device (PGN-2).
  '/pageNotes/forUrl',
  '/pageNotes/save',
  '/pageNotes/reminderFor',
  '/pageNotes/read',
  '/pageNotes/choices',
  '/pageNotes/carryOn',
  '/pageNotes/pages',
  '/pageNotes/openOnPage',
  // Events are items whose times live in the encrypted `info` blob, so listing
  // and expanding them can only happen on a signed-in client.
  '/event_items/upsert',
  '/event_items/get',
  '/event_items/archive',
  '/event_items/listForUser',
  '/event/occurrences/listByRange',
  // Which server this device talks to is a device setting -- there is nobody to ask but the
  // device itself, and discovery has to work with no server reachable at all.
  '/serverSettings/get',
  '/serverSettings/update',
  '/serverSettings/refresh',
  '/serverSettings/discover',
  '/serverSettings/checkUrl',
  // Whether THIS person is locked right now depends on the device's clock and its account copy;
  // the server stores the schedule, the device answers the question.
  '/familyDowntime/state',
  // A dev build's clock is this device's alone (HAT-1482), and so are its minutes already used (RAC-2).
  '/dev/clock',
  '/dev/minutesUsed',
  // A pinned search's words are encrypted and opened with the person's own key (HAT-1107).
  '/search/pinned/seal',
  '/search/pinned/open',
  // A person's spaces are encrypted with their own key, and the one that is on is kept on the device (SPC-1).
  '/space/list',
  '/space/create',
  '/space/update',
  '/space/remove',
  '/space/setActive',
  // The library's links and the known sites, read from this device for the native Home (PNH-5).
  '/search/homeSuggestSources',
];

/**
 * Routes that REQUIRE explicit BGRouter handlers.
 * Only routes that need caching, offline support, or transformation belong here.
 * Most routes should NOT be in this list - they use the dataRequest fallback.
 */
export const requiresBGRouterHandler: Array<keyof ApiRouteMap> = [
  // Routes with local caching via DataAccessRegistry
  '/account/info',
  '/account/users',
  '/user/current',
  '/user/prefs/get',
  '/user/options/get',
  
  // Routes with encryption/decryption
  '/encryption/status',
  '/encryption/encrypt',
  '/encryption/decrypt',
  
  // Routes with complex local state management
  '/item/query',
  '/item/infoById',
  '/item/save',
  '/item/update',
  '/collection/items',
  
  // Sync-related routes
  '/sync/update',
  '/sync/getStatus',
  // Offline saves (HAT-1225): the changes this device has not sent, read and acted on here.
  '/sync/unsent/list',
  '/sync/unsent/retry',
  '/sync/unsent/discard',
  '/sync/unsent/send',
  
  // Search with local index
  '/search/main',

  // Client-upload publishing orchestration (UI -> BG)
  '/published/publishCollectionClientUpload',

  // Connected AI apps pairing: the device's key pair and the adult's secret key (HAT-616)
  '/mcpRelayDevice/pairStart',
  '/mcpRelayDevice/pairFinish',
];

/**
 * Routes that are intentionally DEPRECATED or UNUSED.
 * These should be removed in future cleanup.
 */
export const deprecatedRoutes: Array<keyof ApiRouteMap> = [
  '/', // Root health check only
  '/content/imageClassifyLegacy',
];

/**
 * Get the expected layers for a route.
 * Default: server only (BGRouter handler optional via fallback)
 */
export function getRouteLayers(route: keyof ApiRouteMap): RouteLayer[] {
  if (serverOnlyRoutes.includes(route)) {
    return ['server'];
  }
  if (clientOnlyRoutes.includes(route)) {
    return ['bgrouter'];
  }
  if (deprecatedRoutes.includes(route)) {
    return []; // Should not be implemented anywhere
  }
  // Default: needs server, BGRouter is optional (handled by fallback)
  return ['server'];
}

/**
 * Check if a route is expected to have a server implementation.
 */
export function expectsServerHandler(route: keyof ApiRouteMap): boolean {
  return !clientOnlyRoutes.includes(route) && !deprecatedRoutes.includes(route);
}

/**
 * Check if a route REQUIRES an explicit BGRouter handler.
 * Most routes don't - they use the dataRequest fallback.
 */
export function requiresExplicitBGRouterHandler(route: keyof ApiRouteMap): boolean {
  return clientOnlyRoutes.includes(route) || requiresBGRouterHandler.includes(route);
}
