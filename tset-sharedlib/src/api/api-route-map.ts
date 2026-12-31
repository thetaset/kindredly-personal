import type { DeviceGrant } from "../restrictions/deviceGrants";
import type { OptionRevisions } from "../restrictions/optionRevisions";
import type {
  FamilyDowntimeAllow,
  FamilyDowntimeSchedule,
  FamilyDowntimeSettings,
  FamilyDowntimeView,
} from "../restrictions/familyDowntime";
import type { AdditionalLink, ItemFeed, SiteStyleEntryV1 } from "../types/item.types";
import type { FindWorkRequest, FindWorkResponse } from "../types/work.types";
import type {
  ReadSharedLinksResponse,
  SearchSharedLinksResponse,
  SharedLinksChangesRequest,
  SharedLinksChangesResponse,
} from "../types/shared-links.types";
import type { PostMedia } from "../reddit-media.utils";
import type { AiImageCredits } from "../ai-image-credits";
import type { OwnAiProviderId, OwnAiStatusView } from "../own-ai";
import type { FamilyHiddenReason } from "../publish.rules";
import type {
  AccessRequestAddResponse,
  AccountInfoResponse,
  SiteStyleForUrlRequest,
  PageChangeListRequest,
  PageChangeListResponse,
  PageChangeSaveRequest,
  PageChangeSaveResponse,
  PageChangeSetForRequest,
  PageChangeSetForResponse,
  PageChangeDeleteRequest,
  PageChangeDeleteResponse,
  PageChangeOpenOnPageRequest,
  PageChangeOpenOnPageResponse,
  PageChangePeopleRequest,
  PageChangePeopleResponse,
  PageChangeForPageRequest,
  PageChangeForPageResponse,
  PageChangeTargetRequest,
  PageChangeTargetResponse,
  PageChangeDraftRequest,
  PageChangeDraftResponse,
  PageChangeDraftEditRequest,
  PageChangeDraftEditResponse,
  PageChangeDraftSaveRequest,
  PageChangeDraftSaveResponse,
  PageChangeDraftShowRequest,
  PageChangeDraftShowResponse,
  PageChangeDraftPickRequest,
  PageChangeDraftPickResponse,
  PageChangePickedRequest,
  PageChangePickedResponse,
  PageChangeStartRequest,
  PageChangeStartResponse,
  SiteStyleGenerateRequest,
  SiteStyleGenerateResponse,
  SiteStyleListRequest,
  SiteStyleRevertEntryRequest,
  SiteStyleRevertEntryResponse,
  SiteStyleSaveEntryRequest,
  SiteStyleSaveEntryResponse,
  SiteStyleMatchReportsRequest,
  SiteStyleMatchReportsResponse,
  SiteStyleReportMatchRequest,
  SiteStyleReportMatchResponse,
  SiteStyleListResponse,
  SiteStyleForUrlResponse,
  AIItemSuggestRequest,
  AIItemSuggestResponse,
  AIItemUpdateRequest,
  AIItemUpdateResponse,
  AISendMessageRequest,
  AISendMessageResponse,
  AISendMessageStreamRequest,
  AITaskModelEntry,
  AISessionResponse,
  AITextRequest,
  AITextResponse,
  AIUsageGetSummaryRequest,
  AIUsageGetSummaryResponse,
  AiExtraUsageGrantView,
  AiLimitState,
  AttachmentAddResponse,
  AccessEvaluateRequest,
  AccessEvaluateResponse,
  AdminContentBundleCatalogResponse,
  AdminSetupCatalogResponse,
  AdminUpdateSetupCatalogRequest,
  GetSetupCatalogRequest,
  GetSetupCatalogResponse,
  AdminPuzzleContentListRequest,
  AdminPuzzleContentListResponse,
  AdminPuzzleContentSaveRequest,
  AdminPuzzleContentSaveResponse,
  AdminPuzzleContentSetStatusRequest,
  AdminPuzzleContentDeleteRequest,
  AdminPuzzleContentDeleteResponse,
  AdminPuzzleContentImportSeedRequest,
  AdminPuzzleContentImportSeedResponse,
  ThinkingPuzzlesCatalogRequest,
  ThinkingPuzzlesCatalogResponse,
  AdminContentLoaderDryRunRequest,
  AdminContentLoaderDryRunResponse,
  AdminContentLoaderExecuteRequest,
  AdminContentLoaderExecuteResponse,
  AdminContentLoaderUploadAssetRequest,
  AdminContentLoaderUploadAssetResponse,
  AdminContentSourceSearchPodcastsRequest,
  AdminContentSourceSearchPodcastsResponse,
  AdminContentSourceParseFeedRequest,
  AdminContentSourceParseFeedResponse,
  AdminContentSourceFetchUrlsRequest,
  AdminContentSourceFetchUrlsResponse,
  AdminContentSourceCreateDraftRequest,
  AdminContentSourceCreateDraftResponse,
  AdminContentSourceListDraftsResponse,
  AdminContentSourceGetDraftRequest,
  AdminContentSourceGetDraftResponse,
  AdminContentSourceAppendCandidatesRequest,
  AdminContentSourceAppendCandidatesResponse,
  AdminContentSourceRemoveCandidateRequest,
  AdminContentSourceRemoveCandidateResponse,
  AdminContentSourcePromoteDraftRequest,
  AdminContentSourcePromoteDraftResponse,
  AdminFeedGenPlanRequest,
  AdminFeedGenPlanResponse,
  AdminFeedGenGeneratePostsRequest,
  AdminFeedGenGeneratePostsResponse,
  AdminFeedGenSearchSourcesRequest,
  AdminFeedGenSearchSourcesResponse,
  AdminFeedGenListFeedsResponse,
  AdminFeedGenLoadFeedRequest,
  AdminFeedGenLoadFeedResponse,
  AdminPublishedPackageExportRequest,
  AdminPublishedPackageExportResponse,
  AdminPublishedSettingsExportResponse,
  AdminPublishedChangeTypeRequest,
  AdminPublishedChangeTypeResponse,
  AdminPublishedDeleteRequest,
  AdminPublishedDeleteResponse,
  AdminPublishedInfoResponse,
  AdminPublishedReplaceImageRequest,
  AdminPublishedReplaceImageResponse,
  AdminPublishedAssignBannerImageRequest,
  AdminPublishedProcessRequest,
  AdminPublishedProcessResponse,
  AdminPublishedPackageImportRequest,
  AdminPublishedPackageImportResponse,
  AdminPublishedEnrichRequest,
  AdminPublishedEnrichResponse,
  AdminPublishedApplyPatchesRequest,
  AdminPublishedApplyPatchesResponse,
  AdminPublishedImportBatchesRequest,
  AdminPublishedImportBatchesResponse,
  AdminPublishedIntakeSummaryRequest,
  AdminPublishedIntakeSummaryResponse,
  AdminPublishedApproveBatchRequest,
  AdminPublishedApproveBatchResponse,
  AdminUpdateContentBundleCatalogRequest,
  ChatStreamCompleteEvent,
  CollectionListByIdsRequest,
  CollectionListByUserRequest,
  CreateCommentRequest,
  CreateCollectionRequest,
  CopyUserSettingsRequest,
  CopyUserSettingsResponse,
  AckManagedRemoteActionRequest,
  AckManagedRemoteActionResponse,
  GetManagedRemoteActionStatusRequest,
  GetManagedRemoteActionStatusResponse,
  QueueManagedRemoteActionRequest,
  QueueManagedRemoteActionResponse,
  GetLiveViewFramesRequest,
  GetLiveViewFramesResponse,
  PushLiveViewFrameRequest,
  PushLiveViewFrameResponse,
  StartLiveViewRequest,
  StartLiveViewResponse,
  StopLiveViewRequest,
  StopLiveViewResponse,
  RequestActivitySyncAllRequest,
  RequestActivitySyncAllResponse,
  SendManagedClientDebugToastRequest,
  SendManagedClientDebugToastResponse,
  ContentLookupRequest,
  ContentLookupResponse,
  CreatePostRequest,
  CreatePostResponse,
  CreateGroupedPostRequest,
  CreateGroupedPostResponse,
  ListByShareGroupRequest,
  PodcastFeedLookupRequest,
  PodcastFeedLookupResponse,
  PostReadReceiptListRequest,
  PostReadReceiptListResponse,
  PostReadReceiptMarkRequest,
  PostReadReceiptMarkResponse,
  CreateUserRequest,
  EncryptionStatusResponse,
  FileUploadRequest,
  FamilyPolicyRuleDeleteRequest,
  FamilyPolicyRuleDeleteResponse,
  FamilyPolicyRuleListRequest,
  FamilyPolicyRuleListResponse,
  FamilyPolicyRuleUpsertRequest,
  FamilyPolicyRuleUpsertResponse,
  FriendListResponse,
  FriendTakeActionRequest,
  GenerateImageRequest,
  GenerateImageResponse,
  AddItemToUserLibraryRequest,
  GetArchivedItemsRequest,
  GetHiddenItemsRequest,
  GetItemRelationshipInfoRequest,
  GetPublishedViewRequest,
  RemoveItemFromUserLibraryRequest,
  LibraryCleanupCandidatesRequest,
  LibraryCleanupCandidatesResponse,
  LibraryDuplicateCandidatesRequest,
  LibraryDuplicateCandidatesResponse,
  MergeLibraryDuplicatesRequest,
  MergeLibraryDuplicatesResponse,
  RecommendContentBundlesRequest,
  RecommendContentBundlesResponse,
  GetRankedMatchesForURLRequest,
  GetUrlRuleExplanationRequest,
  GetUrlRuleExplanationResponse,
  GetUncategorizedItemsRequest,
  GetUsageSummaryRequest,
  GetUserPrefsResponse,
  ImportFromPublishedRequest,
  ItemImageApprovalGetRequest,
  ItemImageApprovalGetResponse,
  ItemImageApprovalListByIdsRequest,
  ItemImageApprovalListByIdsResponse,
  ItemImageApprovalSetRequest,
  ItemImageApprovalSetResponse,
  InviteCreateRequest,
  ItemQueryRequest,
  ItemQueryResponse,
  ListItemsWithFeedbackRequest,
  ListTaskOccurrencesByRangeRequest,
  ListTaskOccurrencesByRangeResponse,
  ListKeysResponse,
  ListKeysWithStatusResponse,
  ListLibraryRootRequest,
  ListRecentAccessibleByUserRequest,
  ListSharedByUserRequest,
  ListSharedWithUserRequest,
  LogVisitRequest,
  MetadataResponse,
  PasskeyAuthenticateRequest,
  PasskeyAuthenticateResponse,
  PasskeyChallengeRequest,
  PasskeyChallengeResponse,
  PasskeyCredential,
  PasskeyDeleteRequest,
  RemoveRecoveryKeyFromServerRequest,
  PasskeyListResponse,
  PasskeyRegisterRequest,
  PasskeyRegisterResponse,
  PermissionOverrideRequest,
  PipelineResultsResponse,
  ReadLaterFeedRequest,
  RediscoverQueueRequest,
  RegisterRequest,
  RegisterResponse,
  RemoveLogEntryRequest,
  RemoveLogEntriesRequest,
  RemoveLogEntriesResponse,
  SaveCollectionItemDetailsRequest,
  SaveItemRequest,
  SaveItemResponse,
  SavePostAttachmentToLibraryRequest,
  SavePostAttachmentToLibraryResponse,
  SaveMetaTempRequest,
  SearchHistoryRequest,
  SearchHistoryResponse,
  HistorySessionsListRequest,
  HistorySessionsListResponse,
  HistorySessionPagesRequest,
  HistorySessionPagesResponse,
  HistorySessionsSearchRequest,
  HistorySessionsSearchResponse,
  SearchMainRequest,
  SearchPlace,
  PinnedSearch,
  PinnedSearchesPref,
  ActiveSpace,
  Space,
  SpaceCreateRequest,
  SpaceListResponse,
  SpaceUpdateRequest,
  SignInRequest,
  AuthResponse,
  StandaloneAppBootstrapRequest,
  StandaloneAppBootstrapResponse,
  StandaloneAppListRequest,
  StandaloneAppListResponse,
  FamilyGameTurnNoticeRequest,
  FamilyGameTurnNoticeResponse,
  FamilyGameTurnSeenRequest,
  FamilyGameTurnSeenResponse,
  SubscribeToPublishedRequest,
  SwitchUserRequest,
  SharedFeedbackFeedListRequest,
  SharedFeedbackFeedListResponse,
  SharedFeedbackFeedMarkSeenRequest,
  SharedFeedbackFeedMarkSeenResponse,
  SyncStatusResponse,
  TempDisableBlockingStatusResponse,
  SourcePriorityClassificationResponse,
  UpdateActivityLogRequest,
  RecordInAppActivityRequest,
  UpdateItemRequest,
  UpdateItemResponse,
  UnsentChangeView,
  UpdatePostEncInfoRequest,
  UpdateProfileImageRequest,
  UpdatePublicProfileRequest,
  UpdateUserInfoRequest,
  UrlContentSuggestionRequest,
  UrlContentSuggestionResponse,
  UsageSummaryResponse,
  UserTaskRequest,
  UserTaskStreamRequest,
  StreamCompleteEvent,
  TokenData,
  RefStateUpsertRequest,
  RefStateUpsertResponse,
  RefStateListRequest,
  RefStateListResponse,
  RefStateDeleteRequest,
  RefStateDeleteResponse,
  BannerCatalogSearchRequest,
  BannerCatalogSearchResponse,
  BannerRecommendRequest,
  BannerRecommendResponse,
  AdminBannerListResponse,
  AdminBannerGenerateRequest,
  AdminBannerGenerateResponse,
  AdminBannerGenerateFromPromptRequest,
  AdminBannerGenerateFromPromptResponse,
  AdminBannerSuggestPromptRequest,
  AdminBannerSuggestPromptResponse,
  AdminBannerPublishRequest,
  AdminBannerPublishResponse,
  AdminBannerTestLocalRequest,
  AdminBannerTestLocalResponse,
  AdminBannerGeneratorSaveRequest,
  AdminBannerGeneratorSelectRequest,
  AdminBannerGeneratorDeleteRequest,
  AdminBannerGeneratorResponse,
  AdminBannerSaveRequest,
  AdminBannerCreateRequest,
  AdminBannerMutateResponse,
  AdminBannerBulkStyleRequest,
  AdminBannerBulkStyleResponse,
  AdminBannerStyleAddRequest,
  AdminBannerStyleDeleteRequest,
  AdminBannerStylesResponse,
  AdminBannerEnhanceRequest,
  AdminBannerEnhanceResponse,
  AdminBannerInpaintRequest,
  AdminBannerInpaintResponse,
  AdminBannerCategoryAddRequest,
  AdminBannerCategoryAddResponse,
  AdminBannerHideRequest,
  AdminBannerDeleteRequest,
  AdminBannerDeleteResponse,
  AdminBannerSuggestionsRequest,
  AdminBannerSuggestionsResponse,
  AdminBannerSuggestionAddRequest,
  FreeImageSearchRequest,
  FreeImageSearchResponse,
  FreeImageFetchRequest,
  FreeImageFetchResponse,
  AdminCategorySetsResponse,
  AdminCategorySetSaveRequest,
  AdminCategorySetDeleteRequest,
  AdminCategorySetUploadIconRequest,
  AdminCategorySetUploadIconResponse,
  AdminCategoryCoverageResponse,
  CategorySetsResponse,
  PublishedCategoryCoverageResponse,
  GalleryGroup,
  AdminAiConfigResponse,
  AdminAiConfigSaveRequest,
  AdminDashboardStatsResponse,
  EmbeddingCacheClearRequest,
  EmbeddingCacheClearResponse,
  EmbeddingCacheGetRequest,
  EmbeddingCacheGetResponse,
  EmbeddingCachePutRequest,
  EmbeddingCachePutResponse,
  EmbeddingCacheStatsRequest,
  EmbeddingCacheStatsResponse,
  CurationQueueEntry,
  CuratorItemHistoryResponse,
  CuratorAddLinksResponse,
  CuratorApproveResponse,
  CuratorListEntry,
  CuratorManifestPreviewResponse,
  CuratorManifestImportResponse,
  CurationProposalQueueEntry,
  CurationProposalApplyRequest,
  CurationProposalApplyResponse,
  AgentKeyView,
  McpRelayStatus,
  McpRelayConnectionView,
  McpRelaySessionView,
  McpRelayReplyRequest,
  McpPermissionRequestView,
  DeviceUnlockRequestView,
  DeviceUnlockStatus,
  McpPermissionStatus,
  McpRelayOauthClientRegistration,
  McpRelayOauthTokenResponse,
  McpJsonRpcMessage,
  McpJsonRpcResponse,
  CurationReviewAiDraft,
  CurationReviewCuratorView,
  CurationReviewForCuratorResponse,
  CurationReviewListForItemResponse,
  CurationReviewQueueEntry,
  CurationReviewSaveRequest,
  OwnerPublishStatus,
  PublishResult,
  GetServerSettingsRequest,
  ServerSettingsView,
  UpdateServerSettingsRequest,
  DiscoverServersRequest,
  DiscoverServersResponse,
  CheckServerUrlRequest,
  CheckServerUrlResponse,
  ItemAttachmentPiecesStartRequest,
  FilePiecesStartResponse,
  FilePiecesPutRequest,
  FilePiecesPutResponse,
  ItemAttachmentPiecesFinishRequest,
  ItemAttachmentPiecesFinishResponse,
  FilePiecesOpenRequest,
  FilePiecesOpenResponse,
  FilePiecesReadRequest,
  FilePiecesReadResponse,
  FilePiecesCloseRequest,
  ProjectOutlineRequest,
  ProjectOutlineResponse,
  ProjectFillPartRequest,
  ProjectFillPartResponse,
  ProjectChangePartRequest,
  ProjectChangePartResponse,
} from "./api-types";

import type { AccountType } from "../types/user.types";
import type { HomeSuggestSiteRule } from "../types/home-suggest.types";
import type { ReasonCode } from "../types/activity.types";
import type { InspirationSettings } from "../inspiration/inspiration";
import type { BlockPageDefaultEntry, BlockPageDefaults, BlockPageDefaultsForDevices } from "../inspiration/blockPageDefaults";

/** One record-only check, as the admin console's Security page lists it (SEC-5 step 1). */
export type AdminEnforcementSetting = {
  /** The check's environment variable, e.g. PROXY_TYPE_ENFORCEMENT. */
  name: string;
  label: string;
  /** The security audit issue it fixes, e.g. SEC-3. */
  issue: string;
  mode: "off" | "log" | "enforce";
  source: "runtime_override" | "environment";
  envDefault: "off" | "log" | "enforce";
  wouldRefuse: number;
  refused: number;
  /** Non-null when the last override read failed; the reported mode is then stale. */
  lastError: string | null;
};

/** The admin page's view of the defaults (HAT-1268). */
export type AdminBlockPageDefaultsResponse = {
  defaults: BlockPageDefaults | null;
  published: Record<string, { name: string; shown: number; missing?: true }>;
};
import type { StoredFamilyPolicyRule } from "../types/family-policy.types";
import type { DeviceGuardStatus, DeviceAppInventory, DeviceAppPolicy, CompanionDeviceView, DeviceAdminCodeView, CompanionProbeResult, CompanionOpenTarget, CompanionAppDecision, DesktopBridgeStatus, CompiledDeviceRuleSet, DeviceSettingsCurrentRequest, DeviceSettingsCurrentResponse, DeviceUsageSyncRequest, DeviceUsageSyncResponse } from "../types/device-guard.types";
import type { LessonGenRequest, LessonGenResponse, LessonGradeRequest, LessonGradeResponse } from "../lesson.utils";
import type { AiAppPendingPermission, McpRelaySealedEnvelope, McpRelayPairingRedeemed, McpUploadClaim, McpUploadPageView, McpUploadStatus, McpUploadView } from "./mcp-relay.types";
import type { DeviceFolderHostView, DeviceFolderIceServer, DeviceFolderListItem, DeviceFolderRelayState, DeviceFolderRefusalReason, DeviceFolderSealedFrame, DeviceFolderSearchRefusal, DeviceFolderSearchResult, DeviceFolderPerson, DeviceFolderShareRequest, DeviceFolderSharing, DeviceFolderSort, DeviceFolderUpdateRequest, DeviceFolderView } from "./device-folders.types";
import type { HtmlFileCheckResult, HtmlFileScan } from "../types/html-file.types";
import type { LibraryCheckRequest, LibraryCheckResult } from "../types/library-check.types";
import type {
  TrackImproveRequest,
  TrackImproveResponse,
  TrackSyllabusRequest,
  TrackSyllabusResponse,
  TrackWriteItemRequest,
  TrackWriteItemResponse,
} from "../track-generation";

import type { KeyEntry } from "../shared.types";
import type { EncryptionDisabledResponse, KeyBackupView, RecoveryKeyView } from "../types/encryption.types";

import UserFile from "../schemas/public/UserFile";
import type PublishedRelation from "../schemas/public/PublishedRelation";
import type {
  ActivityLogEntry,
  AuthInfo,
  ClassificationRequestInfo,
  ClientInfoView,
  ManagedClientSessionView,
  CommentInfo,
  EncInfo,
  EncStatus,
  FeedListResponse,
  FileRefInfo,
  ItemChangeLogUpdate,
  // Domain types only (NOT request/response types)
  ItemInfoView,
  ItemInfoViewWithSearchFields,
  ItemMeta,
  ItemReaction,
  SharedItemReactionView,
  ItemRelationshipInfo,
  MatchResult,
  MiscNotificationStats,
  Notification,
  PathTreeNode,
  PermissionType,
  PermissionWithUser,
  PluginListResponse,
  Post,
  Published,
  PublishedFeedItem,
  PublishedInfoView,
  PublishedMapFeedRow,
  ReactionInfo,
  ResourceFetchInfoResponse,
  ServerVersionInfo,
  PersonalUpdateInfo,
  StreamResult,
  SubscriptionInfo,
  SubscriptionRefType,
  UserFeed,
  UserOptions,
  UserPublic,
  UserType,
  UserView,
} from "../shared.types";
import { AccountOptions } from "../schemas/public/Account";
import type { SystemOptions } from "../schemas/public/Account";
import type { TaskCompletion, TaskDefinition } from "../types/task.types";
import type { EventDefinition, EventOccurrenceView } from "../types/event.types";

// Types previously referenced with inline import() syntax, which the request-schema generator
// cannot resolve. Same types, ordinary imports.
import type {SiteOverridesEnvelope} from '../content.types';
import type {ClassifierVersion} from '../classifiers/classifierVersion';
import type {
  ClassifierActivationRecord,
  ClassifierActiveVersion,
  ClassifierTextModelReport,
  ClassifierTextModelSummary,
  ClassifierScorecardAnswer,
  ClassifierScorecardMetrics,
  ClassifierScorecardRecord,
  ClassifierSynthBatch,
  ClassifierRecipe,
  ClassifierWeakSpots,
  ClassifierSynthPage,
  ClassifierVersionSummary,
  LabelingPromptHistoryEntry,
} from './api-types';
import type {EduValue} from '../shared.types';
import type {ArticleAnalyzeRequest, ArticleAnalyzeResponse} from '../types/articleTrust.types';
import type {CheckpointRelease, CheckpointTaskGateStatus} from '../types/usage-limits.types';
import type {EarnAccessHold, EarnAccessOpening, EarnAccessRule, EarnAccessStatus} from '../types/earn-access.types';
import type { PageNoteReadResult, PageNoteReminder, PageNoteSaveRequest, PageNoteSaveResult, PageNoteSummary, PageNotesForUrl } from '../pageNote.utils';
import type {TaskCompletionStatus} from '../types/task.types';
import type {ArtifactDeleteRequest, ArtifactDeleteResponse, ContinueListRequest, ContinueListResponse, ContinueRecordRequest, ContinueRecordResponse, ContinueRemoveRequest, ContinueRemoveResponse, ArtifactGetRequest, ArtifactGetResponse, ArtifactListRequest, ArtifactListResponse, ArtifactSyncPendingRequest, ArtifactSyncPendingResponse, ArtifactUpsertRequest, ArtifactUpsertResponse, GetClassificationEvalProgramStatusRequest, GetClassificationEvalProgramStatusResponse, GetGroupedEntriesSinceRequest, GetGroupedEntriesSinceResponse, PlatformAlertReceiverView, GetSessionSummarySnapshotRequest, GetSessionSummarySnapshotResponse, GetTimeSpentRequest, GetTimeSpentResponse, GetUsageByDayRequest, GetUsageByDayResponse, GetTopicAttentionRequest, GetTopicAttentionResponse, GetUsageInsightsReportRequest, GetUsageInsightsReportResponse, GetUsageSessionsSinceRequest, GetUsageSessionsSinceResponse, InvalidateActivityMonitorsRequest, InvalidateActivityMonitorsResponse, LearnedClassifierArtifact, ReportClassificationIssueRequest, ReportClassificationIssueResponse, SaveUserActivityLogResponse, UploadClassificationDatasetSamplesRequest, UploadClassificationDatasetSamplesResponse, UploadImageClassificationSamplesRequest, UploadImageClassificationSamplesResponse, UsageLogCollapseMode, UserActivityLogListResponse, SharePagesRequest, SharePagesResponse, SharePagesNowResponse} from './api-types';

/** Queue widths as the classifier currently has them, with the build's defaults alongside. */
export type ImageClassifyQueueWidths = {
  maxConcurrentFetches: number;
  maxConcurrentClassifications: number;
  defaults: {maxConcurrentFetches: number; maxConcurrentClassifications: number};
};

/** Durable verdict cache state. `supported` is the browser; `available` is this profile. */
export type ImageVerdictCacheStatus = {
  supported: boolean;
  available: boolean;
  disabled: boolean;
  entries: number;
  schema: number;
  /** The cache's key namespace: schema + runtime + model tag, or null before it is published. */
  namespace: {schema: number; runtime: string; modelTag: string} | null;
  lastSweepAt: number;
  stats: {lookups: number; hits: number; writes: number; swept: number};
};

export interface ApiRouteMap {
  "/": { request: {}; response: void };

  '/standaloneApp/bootstrap': {
    request: StandaloneAppBootstrapRequest;
    response: StandaloneAppBootstrapResponse;
  };

  '/standaloneApp/list': {
    request: StandaloneAppListRequest;
    response: StandaloneAppListResponse;
  };

  '/familyGame/turnNotice': {
    request: FamilyGameTurnNoticeRequest;
    response: FamilyGameTurnNoticeResponse;
  };

  '/familyGame/turnSeen': {
    request: FamilyGameTurnSeenRequest;
    response: FamilyGameTurnSeenResponse;
  };

  // Local encryption at rest (client-side) - currently dev-only controls
  "/localAtRest/getSettings": {
    request: { accountId: string };
    response: {
      settings: {
        enabled: boolean;
        rememberDeviceMode: 'sessionOnly' | 'notImplementedYet';
        autoInitKeyset: boolean;
      };
      hasWrappedKeyset: boolean;
      keysetCreatedAtMs: number | null;
    };
  };
  "/localAtRest/setSettings": {
    request: {
      accountId: string;
      patch: {
        enabled?: boolean;
        rememberDeviceMode?: 'sessionOnly' | 'notImplementedYet';
        autoInitKeyset?: boolean;
      };
    };
    response: {
      settings: {
        enabled: boolean;
        rememberDeviceMode: 'sessionOnly' | 'notImplementedYet';
        autoInitKeyset: boolean;
      };
      hasWrappedKeyset: boolean;
      keysetCreatedAtMs: number | null;
    };
  };
  "/localAtRest/lock": {
    request: { accountId?: string };
    response: { ok: true };
  };
  "/localAtRest/initKeyset": {
    request: { accountId: string };
    response: { ok: boolean; created: boolean; keysetCreatedAtMs: number | null };
  };

  "/localAtRest/getKeyAccess": {
    request: { accountId: string };
    response: { ok: boolean; hasKeyManager: boolean; hasAcntSecretKey: boolean };
  };

  "/localAtRest/sampleEncryptDecrypt": {
    request: {
      accountId: string;
      payload: any;
      ctx?: { schemaVersion?: number; recordType?: string; recordId?: string; fieldPath?: string };
    };
    response: {
      ok: boolean;
      envelope: { format: 'atrest-v1'; alg: 'AES-GCM'; keyId: string; iv: string; data: string };
      decrypted: any;
      aad: { schemaVersion: number; acntId: string; recordType: string; recordId: string; fieldPath?: string };
    };
  };

  "/localAtRest/migrateAiSessionKv": {
    request: { accountId: string };
    response: {
      ok: boolean;
      migrated: number;
      skipped: number;
      errors: Array<{ key: string; error: string }>;
    };
  };

  "/localAtRest/userKv/get": {
    request: { key: string };
    response: any;
  };

  "/localAtRest/userKv/set": {
    request: { key: string; value: any };
    response: { ok: true };
  };

  "/localAtRest/userKv/clear": {
    request: { key: string };
    response: { ok: true };
  };

  // Article trust: source-reputation lookup + rule-based analysis.
  // Backend-driven and non-LLM by default (optional LLM enrichment is off by default).
  "/article/analyze": {
    request: ArticleAnalyzeRequest;
    response: ArticleAnalyzeResponse;
  };

  // Tasks
  "/task/list": {
    request: { assignedToUserId?: string; includeArchived?: boolean };
    response: { tasks: TaskDefinition[] };
  };
  "/task/upsert": {
    request: { task: TaskDefinition };
    response: { task: TaskDefinition };
  };
  "/task/archive": {
    request: { taskId: string; archived: boolean };
    response: { success: true };
  };
  "/task/complete": {
    request: { completion: TaskCompletion };
    response: { completion: TaskCompletion };
  };
  "/task/skip": {
    request: { completion: TaskCompletion };
    response: { completion: TaskCompletion };
  };
  "/task/snooze": {
    request: { taskId: string; snoozeMs?: number };
    response: { task: TaskDefinition };
  };
  "/task/uncomplete": {
    request: { taskId: string; userId: string; occurrenceStartMs: number };
    response: { success: true };
  };
  "/task/subtask/set": {
    request: { taskId: string; userId: string; occurrenceStartMs: number; key: string; done: boolean };
    response: { subtasksDoneKeys: string[]; completed: boolean };
  };
  "/task/status/list": {
    request: { userId: string; nowMs?: number };
    response: {
      nowMs: number;
      due: Array<{
        task: TaskDefinition;
        occurrenceStartMs: number;
        completed: boolean;
        completionStatus?: TaskCompletionStatus;
        completionAtMs?: number;
        completionNote?: string;
        completedByUserId?: string;
        dueAtMs?: number;
        overdue?: boolean;
        subtasksDoneKeys?: string[];
      }>;
    };
  };
  "/task/occurrences/listByRange": {
    request: ListTaskOccurrencesByRangeRequest;
    response: ListTaskOccurrencesByRangeResponse;
  };

  // Daily Check-in task gate. Client background route only — there is no server
  // handler, because task state is client-side and encrypted. Read-only: the
  // gate that refuses a clear lives on /user/checkpoint/clear.
  "/checkpoint/taskgate/status": {
    request: { userId?: string | null; forceRefresh?: boolean };
    response: CheckpointTaskGateStatus;
  };

  // Calendar events. Client background routes only — there are no server
  // handlers, for the same reason tasks have none: an event is an item whose
  // times, title and location live in the encrypted `info` blob, so only a
  // signed-in client can read or expand them.
  "/event_items/upsert": {
    request: { event: EventDefinition };
    response: { event: EventDefinition };
  };
  "/event_items/get": {
    request: { eventId: string };
    response: { event: EventDefinition | null };
  };
  "/event_items/archive": {
    request: { eventId: string; archived: boolean };
    response: { success: true };
  };
  "/event_items/listForUser": {
    request: { userId: string; includeArchived?: boolean };
    response: { events: EventDefinition[] };
  };
  "/event/occurrences/listByRange": {
    request: { userId: string; startMs: number; endMs: number };
    response: { nowMs: number; occurrences: EventOccurrenceView[] };
  };

  "/user/showcase/get": {
    request: { tempAuthToken?: TokenData };
    response: {
      entries: Array<{
        publishId: string;
        addedAtMs?: number;
        label?: string | null;
        groupId?: string | null;
      }>;
      config?: Record<string, any> | null;
      publicEnabled: boolean;
    };
  };
  "/user/showcase/update": {
    request: {
      entries?: Array<{
        publishId: string;
        addedAtMs?: number;
        label?: string | null;
        groupId?: string | null;
      }>;
      /** Back-compat: older clients can still send a list of publishIds. */
      publishIds?: string[];
      config?: Record<string, any> | null;
      publicEnabled?: boolean;
      tempAuthToken?: TokenData;
    };
    response: void;
  };

  // Library Showcase Collection (private, per-user system collection)
  "/collection/showcase/create": {
    request: Partial<CreateCollectionRequest> & { userId?: string };
    response: string; // collectionId
  };
  "/collection/showcase/get": {
    request: { userId?: string };
    response: string | null; // collectionId
  };

  "/collection/showcase/repairFriendEncryption": {
    request: { userId?: string };
    response:
      | { success: true; itemCount: number }
      | { success: false; message: string };
  };

  "/collection/healChildEncryptionKeys": {
    request: { collectionId: string; maxDepth?: number };
    response: { success: true; maxDepth: number } | { success: false; message: string };
  };
  "/user/showcase/getByPublicId": {
    request: { publicId: string };
    response: {
      entries: Array<{
        publishId: string;
        addedAtMs?: number;
        label?: string | null;
        groupId?: string | null;
      }>;
      config?: Record<string, any> | null;
    };
  };

  "/user/showcase/getByUserId": {
    request: { userId: string };
    response: {
      entries: Array<{
        publishId: string;
        addedAtMs?: number;
        label?: string | null;
        groupId?: string | null;
      }>;
      config?: Record<string, any> | null;
    };
  };

  // Task Items (v1: Tasks as Items)
  "/task_items/upsert": {
    request: { task: TaskDefinition };
    response: { task: TaskDefinition };
  };
  "/task_items/listAssigned": {
    request: { userId: string; includeArchived?: boolean };
    response: { tasks: Array<TaskDefinition> };
  };
  "/task_items/assignees": {
    request: { taskId: string };
    response: { assignees: Array<{ _id: string; label: string }> };
  };
  // The collections each task is in, for the Tasks page's labels and collection filters.
  // Client background route only. Only collections the signed-in person can read are
  // returned, so a collection they cannot open is never named. `collectionIds` names
  // extra collections (a remembered filter) that no listed task is in.
  "/task_items/collections": {
    request: { taskIds: string[]; collectionIds?: string[] };
    response: {
      collectionIdsByTaskId: Record<string, string[]>;
      collections: Array<{ _id: string; name: string }>;
    };
  };
  // Turn a note into a task, or a task into a note, keeping the same item (collections, sharing
  // and history stay). Client background route only; the "Convert to…" rows in an item's More.
  "/task_items/convertFromNote": {
    request: { itemId: string };
    response: { task: TaskDefinition };
  };
  "/task_items/convertToNote": {
    request: { itemId: string };
    response: { itemId: string };
  };
  /** Attach a library item to a task (HAT-1083); the task's people are let open it. */
  "/task_items/attachItem": {
    request: { taskId: string; itemId: string };
    response: { taskId: string; alreadyAttached: boolean; sharedWithUserIds: string[]; shareFailedUserIds: string[] };
  };
  /** The tasks this person can see, each saying whether it points at the item and whether they can attach it. */
  "/task_items/listForItem": {
    request: { itemId: string };
    response: {
      tasks: Array<{ taskId: string; title: string; attached: boolean; canAttach: boolean; sharesWith: string[]; updatedAt: number }>;
    };
  };

  // Task completion via RefState (user-owned)
  "/task_completion/upsert": {
    request: {
      taskId: string;
      occurrenceStartMs: number;
      completed: boolean;
      note?: string;
      evidenceSummary?: { type: 'manual' | 'activity' | 'item_reference' | 'questionnaire'; details?: any };
      completionData?: any;
    };
    response: { entry: any };
  };
  "/task_completion/listForTask": {
    request: { taskId: string; ownerId?: string; limit?: number };
    response: { entries: any[]; nextCursorUpdatedAt?: string };
  };

  // Lesson progress & quiz scores via RefState (user-owned, item-scoped)
  "/lesson_progress/get": {
    request: { lessonItemId: string; ownerId?: string };
    response: { position: any; attemptsByQuiz: Record<string, any> };
  };
  "/lesson_progress/savePosition": {
    request: {
      lessonItemId: string;
      ownerId?: string;
      completedThroughKey?: string | null;
      currentStepKey?: string | null;
      visitedStepKeys?: string[];
      progressPct?: number;
      completed?: boolean;
      completedAtMs?: number;
      bestOverallScorePct?: number;
      lastOverallScorePct?: number;
      startedAtMs?: number;
    };
    response: { entry: any };
  };
  "/lesson_progress/recordQuizAttempt": {
    request: {
      lessonItemId: string;
      ownerId?: string;
      quizStepKey: string;
      answers: Record<string, any>;
      earned: number;
      total: number;
      pct: number;
      passed: boolean;
    };
    response: any;
  };
  "/lesson_progress/reset": {
    request: { lessonItemId: string; ownerId?: string; quizStepKeys: string[] };
    response: { success: boolean };
  };
  /** A child finished a part of a built-in lesson pack: tells the family's guardians (HAT-577). */
  "/lesson_progress/partDone": { request: {}; response: { notified: boolean } };

  // A reader's answer to a learning track item's check, via RefState (user-owned). Never scored.
  "/track_progress/getCheck": {
    request: { refType: 'item' | 'published'; refId: string; ownerId?: string; checkKey: string };
    response: { answer: any | null };
  };
  "/track_progress/saveCheck": {
    request: {
      refType: 'item' | 'published';
      refId: string;
      ownerId?: string;
      checkKey: string;
      answer: string[] | boolean;
      correct: boolean;
    };
    response: { answer: any };
  };

  // Background route: proxies to the server's /article/analyze, or short-circuits to
  // { status: 'offline' } in local mode.
  "/monitor/analyzeContent": {
    request: { url?: string; title?: string; text?: string; byline?: string };
    response: any;
  };

  // Dev-only dataset generation: drives real tabs through the classification pipeline so
  // its output can be exported as labelled samples. Background-only, never a server route.
  "/datasetgen/status": {
    request: {};
    response: { localMode: boolean; canRunTabs: boolean; running: boolean };
  };
  "/datasetgen/run": {
    request: { urls?: string[]; concurrency?: number; dwellMs?: number; loadTimeoutMs?: number };
    response: any;
  };
  "/datasetgen/export": {
    request: {};
    response: { count: number; records: Array<Record<string, any>> };
  };
  "/datasetgen/clear": {
    request: {};
    response: any;
  };

  // Personal lesson generation (user-scoped, metered). Returns a plaintext draft
  // the builder shows for review/edit before the client encrypts + saves it.
  "/usertask/lessonGen/generate": {
    request: LessonGenRequest;
    response: LessonGenResponse;
  };
  "/usertask/lessonGen/grade": {
    request: LessonGradeRequest;
    response: LessonGradeResponse;
  };
  // Learning tracks made with Kindredly AI (TRK-14…16): Plus only, metered, nothing saved on the
  // server. The page saves what the maker keeps.
  "/usertask/track/syllabus": {
    request: TrackSyllabusRequest;
    response: TrackSyllabusResponse;
  };
  "/usertask/track/writeItem": {
    request: TrackWriteItemRequest;
    response: TrackWriteItemResponse;
  };
  "/usertask/track/improve": {
    request: TrackImproveRequest;
    response: TrackImproveResponse;
  };
  // Projects filled with Kindredly AI (HAT-1064, PRJ-6): Plus only, adults only, metered, nothing
  // saved on the server. The project page writes what comes back.
  "/usertask/project/outline": {
    request: ProjectOutlineRequest;
    response: ProjectOutlineResponse;
  };
  "/usertask/project/fillPart": {
    request: ProjectFillPartRequest;
    response: ProjectFillPartResponse;
  };
  "/usertask/project/changePart": {
    request: ProjectChangePartRequest;
    response: ProjectChangePartResponse;
  };
  "/access_request/add": {
    request: { key: string; type?: string; details?: any; message?: string };
    response: AccessRequestAddResponse;
  };
  "/access_request/listall": {
    request: {};
    response: Array<{
      id: string;
      userId: string;
      resourceId: string;
      status: string;
    }>;
  };
  "/access_request/listForUser": {
    request: { userId?: string };
    response: Array<{
      id: string;
      resourceId: string;
      status: string;
      requestedAt: number;
    }>;
  };
  "/access_request/process": {
    request: { id: string; status: string; approverNote?: string };
    response: void;
  };
  "/access_request/remove": { request: { id: string }; response: void };
  "/access_request/reviewStatus": {
    // `userId`: an admin asking about one child (AI Usage lists each child's checks left). The
    // server resolves it with `getTargetUserId` and refuses anyone but that child or an admin.
    request: { userId?: string };
    // `enabled`: AI auto approval of sites. `categoryCheck`: the AI category check (HAT-1579), absent
    // from a server older than it. They share one weekly count, given when either is on.
    response: { enabled: boolean; categoryCheck?: boolean; remainingThisWeek: number | null };
  };
  "/account/content/getTermDict": {
    request: { key: string };
    response: { terms: string[] };
  };
  "/account/delete": { request: { confirmation: string }; response: void };
  "/account/getSpaceUsage": {
    request: {};
    response: {
      tables: Array<{ tableName: string; filesize: number; filerow: number }>;
      userFileData: number;
      totalUsage: number;
    };
  };

  "/account/extendedFeatures/get": {
    request: {};
    response: { extendedFeatures: NonNullable<SystemOptions["extendedFeatures"]> };
  };

  "/account/extendedFeatures/update": {
    request: { updates: NonNullable<SystemOptions["extendedFeatures"]> };
    response: { success: true };
  };

  /**
   * Family-wide key custody policy (D5). Turning it on is refused while any member
   * still has key material on the server, so the response reports who is blocking.
   */
  "/account/keyStoragePolicy/update": {
    request: { noServerKeyStorage: boolean };
    response: {
      noServerKeyStorage: boolean;
      blockedBy?: Array<{ userId: string; displayedName: string }>;
    };
  };
  "/account/info": {
    request: { forceSubSync?: boolean };
    response: AccountInfoResponse;
  };
  "/account/invites/cancel": { request: { code: string }; response: void };
  "/account/invites/list": {
    request: {};
    response: Array<{
      id: string;
      code: string;
      email?: string;
      status: string;
    }>;
  };
  "/account/options/update": {
    request: { options: AccountOptions };
    response: void;
  };
  "/account/assistantReview/update": {
    request: {
      targetUserId?: string;
      entry?: { presets: string[]; customText: string } | null;
      /**
       * Append one line to the existing free text instead of replacing the entry.
       *
       * Exists because the alternative — read the entry, concatenate, send it back —
       * is exactly the lost-update race this route was created to close: two
       * guardians appending at the same moment would each overwrite the other.
       * Mutually exclusive with `entry`.
       */
      appendCustomText?: string;
      /**
       * Save or remove one reusable template. A patch for the same reason the rest of this
       * route is: sending the whole array back would let two guardians drop each other's.
       * Mutually exclusive with `entry` and `appendCustomText`.
       */
      template?:
        | {save: {id?: string; name: string; entry: {presets: string[]; customText: string}}}
        | {remove: string};
    };
    response: void;
  };

  /**
   * Family Downtime (`restrictions/familyDowntime.ts`). Admin-only, each a patch on the account's
   * `familyDowntime` under a row lock, so two admins saving at once keep both edits. Every write
   * returns the stored settings.
   *
   * `update` replaces only the fields it is sent. Recurring schedules need the family timezone.
   */
  "/account/familyDowntime/update": {
    request: { enabled?: boolean; schedules?: FamilyDowntimeSchedule[]; allow?: FamilyDowntimeAllow };
    response: { familyDowntime: FamilyDowntimeSettings };
  };
  /** A one-off, including "Start now". Refused with a sentence when the times cannot be saved. */
  "/account/familyDowntime/oneOff/add": {
    request: { startAt: number; endAt: number };
    response: { familyDowntime: FamilyDowntimeSettings };
  };
  "/account/familyDowntime/oneOff/remove": {
    request: { id: string };
    response: { familyDowntime: FamilyDowntimeSettings };
  };
  /** Ends the downtime running now, for everyone. Tomorrow's schedule is untouched. */
  "/account/familyDowntime/endNow": {
    request: {};
    response: { familyDowntime: FamilyDowntimeSettings };
  };
  /** The calling admin only, until the downtime running now ends. Refused when it is not on. */
  "/account/familyDowntime/dismiss": {
    request: {};
    response: { familyDowntime: FamilyDowntimeSettings };
  };
  /**
   * Background only. The signed-in person's Family Downtime right now, from this device's account
   * copy. `view` is null when signed out.
   */
  "/familyDowntime/state": {
    request: {};
    response: { view: FamilyDowntimeView | null };
  };

  // A dev build's clock for what the limits read (HAT-1482): read it, or set it with `offsetMs` (how far
  // ahead of the real time; 0 is the real time). Registered only in a dev build.
  "/dev/clock": {
    request: { offsetMs?: number };
    response: { offsetMs: number; nowMs: number; measuredSkewMs: number };
  };
  // A dev build's minutes already used today, per limit (HAT-1495, RAC-2): read them, or set them with
  // `minutes` ({ ruleId: minutes }, every value 0 ends them). Counted as one more device's report, never
  // logged or uploaded. Registered only in a dev build.
  "/dev/minutesUsed": {
    request: { minutes?: Record<string, number>; name?: string };
    response: { dateKey: string; name: string | null; perRuleMs: Record<string, number> };
  };

  // RefState: generic state storage with optional client-side encryption
  "/ref_state/user/upsert": {
    request: RefStateUpsertRequest;
    response: RefStateUpsertResponse;
  };
  "/ref_state/user/list": {
    request: RefStateListRequest;
    response: RefStateListResponse;
  };
  "/ref_state/user/delete": {
    request: RefStateDeleteRequest;
    response: RefStateDeleteResponse;
  };
  "/ref_state/account/upsert": {
    request: RefStateUpsertRequest;
    response: RefStateUpsertResponse;
  };
  "/ref_state/account/list": {
    request: RefStateListRequest;
    response: RefStateListResponse;
  };
  "/ref_state/account/delete": {
    request: RefStateDeleteRequest;
    response: RefStateDeleteResponse;
  };
  "/familyPolicyRule/upsert": {
    request: FamilyPolicyRuleUpsertRequest;
    response: FamilyPolicyRuleUpsertResponse;
  };
  "/familyPolicyRule/list": {
    request: FamilyPolicyRuleListRequest;
    response: FamilyPolicyRuleListResponse;
  };
  "/familyPolicyRule/delete": {
    request: FamilyPolicyRuleDeleteRequest;
    response: FamilyPolicyRuleDeleteResponse;
  };

  // Local-only: item-attached site CSS, resolved in the client background
  "/sitestyle/saveEntry": {
    request: SiteStyleSaveEntryRequest;
    response: SiteStyleSaveEntryResponse;
  };

  "/sitestyle/revertEntry": {
    request: SiteStyleRevertEntryRequest;
    response: SiteStyleRevertEntryResponse;
  };

  "/sitestyle/generate": {
    request: SiteStyleGenerateRequest;
    response: SiteStyleGenerateResponse;
  };

  "/sitestyle/reportMatch": {
    request: SiteStyleReportMatchRequest;
    response: SiteStyleReportMatchResponse;
  };

  "/sitestyle/matchReports": {
    request: SiteStyleMatchReportsRequest;
    response: SiteStyleMatchReportsResponse;
  };

  "/sitestyle/list": {
    request: SiteStyleListRequest;
    response: SiteStyleListResponse;
  };

  "/sitestyle/forUrl": {
    request: SiteStyleForUrlRequest;
    response: SiteStyleForUrlResponse;
  };

  // Local-only: a parent's page changes (HAT-1232), stored as family rules
  "/sitestyle/pageChanges/list": {
    request: PageChangeListRequest;
    response: PageChangeListResponse;
  };

  "/sitestyle/pageChanges/save": {
    request: PageChangeSaveRequest;
    response: PageChangeSaveResponse;
  };

  "/sitestyle/pageChanges/setFor": {
    request: PageChangeSetForRequest;
    response: PageChangeSetForResponse;
  };

  "/sitestyle/pageChanges/delete": {
    request: PageChangeDeleteRequest;
    response: PageChangeDeleteResponse;
  };

  "/sitestyle/pageChanges/openOnPage": {
    request: PageChangeOpenOnPageRequest;
    response: PageChangeOpenOnPageResponse;
  };

  "/sitestyle/pageChanges/people": {
    request: PageChangePeopleRequest;
    response: PageChangePeopleResponse;
  };

  "/sitestyle/pageChanges/forPage": {
    request: PageChangeForPageRequest;
    response: PageChangeForPageResponse;
  };

  "/sitestyle/pageChanges/target": {
    request: PageChangeTargetRequest;
    response: PageChangeTargetResponse;
  };

  "/sitestyle/pageChanges/draft": {
    request: PageChangeDraftRequest;
    response: PageChangeDraftResponse;
  };

  "/sitestyle/pageChanges/draft/edit": {
    request: PageChangeDraftEditRequest;
    response: PageChangeDraftEditResponse;
  };

  "/sitestyle/pageChanges/draft/save": {
    request: PageChangeDraftSaveRequest;
    response: PageChangeDraftSaveResponse;
  };

  "/sitestyle/pageChanges/draft/show": {
    request: PageChangeDraftShowRequest;
    response: PageChangeDraftShowResponse;
  };

  "/sitestyle/pageChanges/draft/pick": {
    request: PageChangeDraftPickRequest;
    response: PageChangeDraftPickResponse;
  };

  "/sitestyle/pageChanges/picked": {
    request: PageChangePickedRequest;
    response: PageChangePickedResponse;
  };

  "/sitestyle/pageChanges/start": {
    request: PageChangeStartRequest;
    response: PageChangeStartResponse;
  };

  // Local-only session state (handled in client background, not the server)
  "/ref_state/session/upsert": {
    request: RefStateUpsertRequest;
    response: RefStateUpsertResponse;
  };
  "/ref_state/session/list": {
    request: RefStateListRequest;
    response: RefStateListResponse;
  };
  "/ref_state/session/delete": {
    request: RefStateDeleteRequest;
    response: RefStateDeleteResponse;
  };

  // Artifacts: local-first store with immediate sync (client background)
  "/artifact/upsert": {
    request: ArtifactUpsertRequest;
    response: ArtifactUpsertResponse;
  };
  "/artifact/get": {
    request: ArtifactGetRequest;
    response: ArtifactGetResponse;
  };
  "/artifact/list": {
    request: ArtifactListRequest;
    response: ArtifactListResponse;
  };
  "/artifact/delete": {
    request: ArtifactDeleteRequest;
    response: ArtifactDeleteResponse;
  };
  "/artifact/syncPending": {
    request: ArtifactSyncPendingRequest;
    response: ArtifactSyncPendingResponse;
  };

  // Continue: what a person has started, with where they were (client background, CNT-1)
  "/continue/record": {
    request: ContinueRecordRequest;
    response: ContinueRecordResponse;
  };
  "/continue/list": {
    request: ContinueListRequest;
    response: ContinueListResponse;
  };
  "/continue/remove": {
    request: ContinueRemoveRequest;
    response: ContinueRemoveResponse;
  };
  "/account/stats": {
    request: {};
    response: { userCount: number; itemCount: number; collectionCount: number };
  };
  "/account/users": { request: {}; response: UserView[] };
  "/activity/clearHistory": { request: { userId?: string }; response: void };
  "/activity/expireRemoteState": { request: { userId?: string | null }; response: any };
  "/activity/getCurrentUsageSummary": {
    request: GetUsageSummaryRequest;
    response: UsageSummaryResponse;
  };
  "/activity/getUsageInsightsReport": {
    request: GetUsageInsightsReportRequest;
    response: GetUsageInsightsReportResponse;
  };
  "/activity/getTimeSpent": {
    request: GetTimeSpentRequest;
    response: GetTimeSpentResponse;
  };
  "/activity/usageByDay": {
    request: GetUsageByDayRequest;
    response: GetUsageByDayResponse;
  };
  "/activity/lookupChannelNames": {
    request: { channelIds: string[] };
    response: { names: Record<string, string> };
  };
  "/activity/getTopicAttention": {
    request: GetTopicAttentionRequest;
    response: GetTopicAttentionResponse;
  };
  "/activity/getUrlRuleExplanation": {
    request: GetUrlRuleExplanationRequest;
    response: GetUrlRuleExplanationResponse;
  };
  "/activity/getPipelineSettings": {
    request: { userId?: string; createdAt: number };
    response: any;
  };
  "/activity/getUsageSince": {
    request: { userId?: string; createdAt: number; collapseMode?: UsageLogCollapseMode };
    response: any[];
  };
  "/activity/getGroupedEntriesSince": {
    request: GetGroupedEntriesSinceRequest;
    response: GetGroupedEntriesSinceResponse;
  };
  "/activity/getSessionsSince": {
    request: GetUsageSessionsSinceRequest;
    response: GetUsageSessionsSinceResponse;
  };
  "/activity/getSessionSummarySnapshot": {
    request: GetSessionSummarySnapshotRequest;
    response: GetSessionSummarySnapshotResponse;
  };
  "/activity/list": {
    request: { userId?: string; limit?: number };
    response: any[];
  };
  "/activity/removeLogEntry": {
    request: RemoveLogEntryRequest;
    response: void;
  };
  "/activity/removeLogEntries": {
    request: RemoveLogEntriesRequest;
    response: RemoveLogEntriesResponse;
  };
  "/activity/reportClassificationIssue": {
    request: ReportClassificationIssueRequest;
    response: ReportClassificationIssueResponse;
  };
  "/activity/getClassificationEvalProgramStatus": {
    request: GetClassificationEvalProgramStatusRequest;
    response: GetClassificationEvalProgramStatusResponse;
  };
  "/activity/uploadClassificationDatasetSamples": {
    request: UploadClassificationDatasetSamplesRequest;
    response: UploadClassificationDatasetSamplesResponse;
  };
  "/activity/uploadImageClassificationSamples": {
    request: UploadImageClassificationSamplesRequest;
    response: UploadImageClassificationSamplesResponse;
  };
  "/activity/sharePages": { request: SharePagesRequest; response: SharePagesResponse };
  "/activity/sharePagesNow": { request: {}; response: SharePagesNowResponse };
  "/activity/syncUsageLog": { request: {}; response: any };
  "/activityMonitor/startFrameEventTrackingForCurrentTab": {
    request: { url: string; userId?: string };
    response: void;
  };
  "/activityMonitor/update": {
    request: UpdateActivityLogRequest;
    response: void;
  };
  "/activityMonitor/recordInApp": {
    request: RecordInAppActivityRequest;
    response: void;
  };
  "/admin/account/changeSysOptions": {
    request: { accountId: string; optionName: string; optionValue: any };
    response: void;
  };
  /** A family's 5-hour and weekly AI limits as they stand, and its grants of extra AI usage. */
  "/admin/aiLimits/getAccount": {
    request: { accountId: string };
    response: { state: AiLimitState; grants: AiExtraUsageGrantView[] };
  };
  /** Give a family extra AI usage, spent once a limit is used up. `expiresAt` is ISO, or null for none. */
  "/admin/aiExtraUsage/grant": {
    request: { accountId: string; usd: number; expiresAt?: string | null; note?: string | null };
    response: AiExtraUsageGrantView;
  };
  /** Revoke a grant: what is left of it can no longer be spent. */
  "/admin/aiExtraUsage/revoke": {
    request: { grantId: string };
    response: AiExtraUsageGrantView;
  };
  /** Turn hosted AI off or back on for a family. */
  "/admin/aiLimits/setHostedStopped": {
    request: { accountId: string; stopped: boolean };
    response: { accountId: string; stopped: boolean };
  };
  "/admin/account/changeType": {
    request: { accountId: string; accountType: AccountType };
    response: void;
  };
  /** Delete a family and every member (HAT-710). `confirmation` must be "DELETE". */
  "/admin/account/delete": {
    request: { accountId: string; confirmation: string };
    response: { deleted: boolean; members: number };
  };
  "/admin/account/info": {
    request: { accountId: string };
    response: {
      id: string;
      name: string;
      accountType: AccountType;
      deleted?: boolean;
      users: UserView[];
    };
  };
  "/admin/rollout/readiness": {
    request: { accountId: string };
    response: {
      reports: Array<{
        capKey: string;
        description: string;
        minClientVersion: string;
        ready: boolean;
        enabled: boolean;
        activeWindowDays: number;
        fleet: Array<{
          userId: string | null;
          appType: string | null;
          appVersion: string | null;
          lastSeen: string | null;
          ok: boolean;
          reason?: string;
        }>;
        blockedBy: string[];
      }>;
    };
  };
  "/admin/rollout/setReady": {
    request: { accountId: string; capKey: string; enabled: boolean; force?: boolean };
    response: { capKey: string; enabled: boolean; ready: boolean; blockedBy: string[] };
  };
  "/admin/contactrequest/list": {
    request: { pageInfo?: any };
    response: { records: any[]; count: number | null };
  };
  "/admin/contactrequest/update": {
    request: { id: string; processed: boolean; processNote?: string | null };
    response: any;
  };
  "/admin/alertReceivers/list": {
    request: {};
    response: { receivers: PlatformAlertReceiverView[] };
  };
  "/admin/alertReceivers/add": {
    request: { usernameOrEmail: string; note?: string };
    response: { receivers: PlatformAlertReceiverView[] };
  };
  "/admin/alertReceivers/remove": {
    request: { userId: string };
    response: { receivers: PlatformAlertReceiverView[] };
  };
  "/admin/user/stats": {
    request: {};
    response: { total: number; active7: number; active30: number; new30: number; disabled: number };
  };
  /**
   * New families by the week they signed up (Monday, UTC), newest first, and how far they got (ADP-1).
   * Each count is a part of the one before it.
   *
   * `visits`: visits to the website that week, counted from its own request logs (ADP-2); null while
   * the week is still being counted, and where `websiteVisits` is `off` (no logs on this server) or
   * `unread` (the logs could not be read). A server from before ADP-2 sends neither.
   */
  "/admin/signup/steps": {
    request: {};
    response: {
      weeks: Array<{ weekStart: string; families: number; withChild: number; childSignedIn: number; childSeenLater: number; visits?: number | null }>;
      countedAt: string;
      websiteVisits?: 'off' | 'unread' | 'counting' | 'counted';
    };
  };
  /** Clients seen in each window, per app, platform and version; `seen` lines up with `windowsDays` (HAT-802). */
  "/admin/clients/seen": {
    request: {};
    response: {
      windowsDays: number[];
      rows: Array<{ appId: string | null; appType: string | null; appVersion: string | null; seen: number[] }>;
      totals: number[];
      countedAt: string;
    };
  };
  "/admin/dataRetention/run": {
    request: {};
    response: {
      tableResults: Array<{ table: string; deleted: number }>;
      deletedTotal: number;
      durationMs: number;
      completedAt: string;
    };
  };
  "/admin/rateLimit/get": {
    request: {};
    response: {
      enabled: boolean;
      /** Whether the live value comes from the runtime override or RATE_LIMITING_ENABLED. */
      source: "runtime_override" | "environment";
      envDefaultEnabled: boolean;
      /** Non-null when the last override read failed; the reported value is then stale. */
      lastError: string | null;
      pollIntervalMs: number;
    };
  };
  "/admin/rateLimit/set": {
    /** `disabled: null` clears the override and reverts to RATE_LIMITING_ENABLED. */
    request: { disabled: boolean | null };
    response: {
      enabled: boolean;
      source: "runtime_override" | "environment";
      envDefaultEnabled: boolean;
      lastError: string | null;
      pollIntervalMs: number;
    };
  };
  /**
   * Checks that ship record-only (SEC-5 step 1), each with its live mode and what it refused or
   * would have refused today and yesterday (UTC).
   */
  "/admin/enforcement/list": {
    request: {};
    response: Array<AdminEnforcementSetting>;
  };
  /** `mode: null` clears the runtime override and hands the check back to its environment variable. */
  "/admin/enforcement/set": {
    request: { name: string; mode: "off" | "log" | "enforce" | null };
    response: Array<AdminEnforcementSetting>;
  };
  /**
   * The security ledger, summarised for the admin console.
   *
   * One call rather than three: the page shows totals, sources and a recent list together,
   * and splitting them would let the three disagree about which window they describe.
   */
  "/admin/security/summary": {
    request: {
      /** Window to summarise. Server clamps to a small allowed set. */
      hours?: number;
    };
    response: {
      windowHours: number;
      generatedAt: string;
      totalOccurrences: number;
      counts: Array<{
        eventType: string;
        severity: "info" | "warn" | "critical";
        /** Sum of coalesced occurrences, not the row count. */
        occurrences: number;
        rows: number;
      }>;
      /** Grouped to a /24 or /48 — the ledger never stores a raw address. */
      sources: Array<{ ipPrefix: string; occurrences: number }>;
      recent: Array<{
        _id: string;
        eventType: string;
        severity: "info" | "warn" | "critical";
        ipPrefix: string | null;
        route: string | null;
        actorAccountId: string | null;
        actorUserId: string | null;
        occurrences: number;
        createdAt: string;
      }>;
      /** What the digest would raise for this window right now. */
      findings: Array<{
        key: string;
        severity: "warn" | "critical";
        title: string;
        detail: Record<string, string | number>;
      }>;
      /** Shown beside the events, because "is limiting even on?" changes how to read them. */
      rateLimiting: {
        enabled: boolean;
        source: "runtime_override" | "environment";
      };
    };
  };
  "/admin/security/key0Sweep": {
    request: {
      /** Defaults to TRUE — mutation is opt-in. Pass false to actually tombstone. */
      dryRun?: boolean;
    };
    response: {
      dryRun: boolean;
      /** Live password-wrapped user-secret copies examined, across all users. */
      scanned: number;
      /** Users with a real password — their entry is a genuine unlock method, never touched. */
      skippedUserHasPassword: number;
      /** Entry's owner missing or deleted — left alone. */
      skippedUserMissing: number;
      /** Positively identified: the payload decrypts under the KEY-0 constant. */
      confirmedConstant: number;
      /** Tombstoned this run (0 on a dry run). */
      removed: number;
      /** Password-wrapped but NOT openable with the constant — left alone. */
      notConstant: number;
      /** Owners of confirmed entries, capped at 200. */
      confirmedUserIds: string[];
    };
  };
  "/admin/cache/list": {
    request: {
      filterBy: { resourceType?: string; sourceId?: string; search?: string } | null;
      pageInfo: {
        currentPage: number;
        perPage?: number;
        includeTotalRows?: boolean;
        sortBy?: string;
        sortDesc?: boolean;
      };
    };
    response: { records: any[]; count: number | null };
  };
  "/admin/cache/info": {
    request: { id: string };
    response: any;
  };
  "/admin/cache/stats": {
    request: {};
    response: any;
  };
  "/admin/cache/update": {
    request: {
      id: string;
      meta?: ItemMeta | null;
      extendedInfo?: any;
      sourceId?: string;
    };
    response: any;
  };
  "/admin/cache/delete": {
    request: { id: string };
    response: any;
  };
  "/admin/cache/deleteExpired": {
    request: {};
    response: { deletedCount: number };
  };
  "/admin/classificationEval/stats": {
    request: {};
    response: {
      feedbackReports: number;
      datasetSamples: number;
      distinctDatasets: number;
    };
  };
  "/admin/classificationEval/feedback/list": {
    request: {
      filterBy?: { userId?: string; search?: string } | null;
      pageInfo: {
        currentPage: number;
        perPage?: number;
        includeTotalRows?: boolean;
        sortBy?: string;
        sortDesc?: boolean;
      };
    };
    response: { records: any[]; count: number | null };
  };
  "/admin/classificationEval/feedback/delete": {
    request: { id: number };
    response: boolean;
  };
  "/admin/classificationEval/samples/list": {
    request: {
      filterBy?: { userId?: string; datasetId?: string; search?: string; mismatchOnly?: boolean; notConfirmedOnly?: boolean } | null;
      pageInfo: {
        currentPage: number;
        perPage?: number;
        includeTotalRows?: boolean;
        sortBy?: string;
        sortDesc?: boolean;
      };
    };
    response: { records: any[]; count: number | null };
  };
  "/admin/classificationEval/datasets/list": {
    request: {
      filterBy?: { userId?: string; search?: string } | null;
      pageInfo: {
        currentPage: number;
        perPage?: number;
        includeTotalRows?: boolean;
        sortBy?: string;
        sortDesc?: boolean;
      };
    };
    response: {
      records: Array<{
        datasetId: string;
        rowCount: number;
        sampleCountTotal: number;
        userCount: number;
        lastSeenAt: string | null;
        comparableCount: number;
        mismatchCount: number;
        accuracy: number | null;
        // Registry decoration (null/defaulted when the dataset has no registry row).
        name?: string | null;
        task?: string;
        role?: string;
        frozen?: boolean;
      }>;
      count: number | null;
    };
  };
  "/admin/classificationEval/datasets/delete": {
    request: { datasetId: string };
    response: { deletedCount: number };
  };
  "/admin/classificationEval/datasets/buildFromCatalog": {
    request: {
      datasetId: string;
      perClass?: number;
      classes?: string[];
      curatedOnly?: boolean;
      includeStarterUrls?: boolean;
    };
    response: {
      datasetId: string;
      requested: number;
      fetched: number;
      inserted: number;
      skippedDuplicate: number;
      perClassRequested: Record<string, number>;
      perClassInserted: Record<string, number>;
      errors: Array<{ url: string; error: string }>;
    };
  };
  "/admin/classificationEval/datasets/buildFromUrls": {
    request: {
      datasetId: string;
      urls?: string[];
      feedUrls?: string[];
      eduValueHint?: string;
      maxPerFeed?: number;
    };
    response: {
      datasetId: string;
      requested: number;
      fetched: number;
      inserted: number;
      skippedDuplicate: number;
      errors: Array<{ url: string; error: string }>;
    };
  };
  "/admin/classificationEval/datasets/runGroundTruth": {
    request: {
      datasetId: string;
      maxSamples?: number;
      model?: string;
      onlyUnlabeled?: boolean;
      offset?: number;
      promptOverride?: string;
      sampleIds?: number[];
    };
    response: {
      datasetId: string;
      scanned: number;
      updated: number;
      failed: number;
      skipped: number;
      model: string;
    };
  };
  "/admin/classificationEval/datasets/runReplayClassification": {
    request: {
      datasetId: string;
      maxSamples?: number;
      classifierType?: 'source_priority' | 'task_runner';
      modelVersion?: string;
      runLabel?: string;
      modelConfigJson?: string;
    };
    response: {
      datasetId: string;
      runId: string;
      classifierType: string;
      scanned: number;
      updated: number;
      failed: number;
      skipped: number;
    };
  };
  "/admin/classificationEval/datasets/compareRuns": {
    request: {
      datasetId: string;
      runIdA: string;
      runIdB: string;
      maxSamples?: number;
    };
    response: {
      datasetId: string;
      runIdA: string;
      runIdB: string;
      scanned: number;
      bothPresent: number;
      mismatches: number;
      matches: number;
      missingRunA: number;
      missingRunB: number;
      mismatchSampleIds: number[];
    };
  };
  "/admin/classificationEval/samples/delete": {
    request: { id: number };
    response: boolean;
  };
  "/admin/classificationEval/samples/savePrediction": {
    request: { sampleId: number; eduValue: string | null; scores?: Record<string, number>; source?: string };
    response: { updated: boolean; eduValue: string | null };
  };
  "/admin/classificationEval/samples/saveLabelOverride": {
    request: { sampleId: number; humanOverride: string | null };
    response: { updated: boolean; humanOverride: string | null };
  };
  /** A person's topics for a page (CLS-11): Topics tree topic ids, [] for none fits, null to clear. */
  "/admin/classificationEval/samples/saveTopics": {
    request: { sampleId: number; topics: string[] | null };
    response: { updated: boolean; topics: string[] | null };
  };
  "/admin/classificationEval/datasets/recrawlPageText": {
    request: { datasetId: string; maxSamples?: number; offset?: number; onlyMissing?: boolean; sampleIds?: number[]; includeMetadata?: boolean };
    response: {
      datasetId: string;
      scanned: number;
      updated: number;
      failed: number;
      skipped: number;
      items: Array<{
        id: number;
        title: boolean;
        description: boolean;
        body: boolean;
        bodyReason: string | null;
        metaReason: string | null;
        outcome: "updated" | "failed" | "skipped";
      }>;
    };
  };
  "/admin/classificationEval/datasets/exportTrainingSamples": {
    request: { datasetId: string; offset?: number; limit?: number; onlyLabeled?: boolean };
    response: {
      datasetId: string;
      offset: number;
      limit: number;
      total: number;
      rows: Array<{
        id: number;
        /** The page's address: its canonical address, else the address it was read at. */
        url?: string | null;
        pageData: {
          pageTitle: string | null;
          description: string | null;
          extractedText: string | null;
          /** A YouTube page's channel (CLS-22) and YouTube's own category (CLS-23), when captured. */
          channel?: { handle?: string; name?: string };
          youtubeGenre?: string;
        };
        groundTruth: any;
        sessionContext: any;
      }>;
    };
  };
  "/admin/classificationEval/datasets/exportFull": {
    request: { datasetId: string; offset?: number; limit?: number };
    response: {
      datasetId: string;
      offset: number;
      limit: number;
      total: number;
      rows: Array<{
        id: number;
        datasetId: string;
        sourceType: string;
        sourceId: string | null;
        sampleCount: number;
        lastSeenAt: string | null;
        createdAt: string | null;
        details: any;
      }>;
    };
  };
  "/admin/classificationEval/datasets/import": {
    request: {
      datasetId: string;
      rows: Array<{ details?: any; sourceType?: string | null; sampleCount?: number }>;
      preserveGroundTruth?: boolean;
    };
    response: { datasetId: string; received: number; inserted: number; updated: number; skipped: number };
  };
  "/admin/classificationEval/models/publish": {
    request: {
      version?: string;
      kind?: string;
      embeddingModelId?: string;
      artifact: LearnedClassifierArtifact;
      metrics?: any;
      datasetSnapshot?: any;
      activate?: boolean;
    };
    response: { version: string; kind: string; active: boolean; _id: number };
  };
  "/admin/classificationEval/models/list": {
    request: { kind?: string; limit?: number };
    response: { records: any[]; count: number };
  };
  "/admin/classificationEval/models/get": {
    request: { version: string };
    response: { record: any | null };
  };
  "/admin/classificationEval/models/activate": {
    request: { version: string };
    response: { version: string; active: boolean };
  };
  "/admin/classificationEval/models/delete": {
    request: { version: string };
    response: { deleted: boolean };
  };
  "/admin/classificationEval/anchors/generateCandidates": {
    request: { eduValueClass: string; n?: number; model?: string };
    response: { eduValueClass: string; phrases: string[]; model: string };
  };
  "/admin/classificationEval/anchors/save": {
    request: {
      version?: string;
      label?: string;
      anchors: Record<string, string[]>;
      metrics?: any;
      datasetId?: string;
      activate?: boolean;
    };
    response: { version: string; active: boolean; _id: number };
  };
  "/admin/classificationEval/anchors/list": {
    request: { limit?: number };
    response: {
      records: Array<{
        _id: number;
        version: string;
        label: string | null;
        anchors: Record<string, string[]>;
        metrics: any | null;
        datasetId: string | null;
        active: boolean;
        createdAt: string;
      }>;
    };
  };
  "/admin/classificationEval/anchors/activate": {
    request: { version: string };
    response: { version: string; active: boolean };
  };
  "/admin/classificationEval/anchors/getActive": {
    request: {};
    response: {
      version: string | null;
      label: string | null;
      anchors: Record<string, string[]> | null;
      metrics: any | null;
      datasetId: string | null;
      lastUpdatedAt: string | null;
    };
  };
  "/admin/classificationEval/anchors/delete": {
    request: { version: string };
    response: { deleted: boolean };
  };
  /**
   * Seeding a test set (CLS-6): the AI's label becomes the Final label wherever it is the Category
   * the page was picked for (a curated catalog item's, a starter page's, or the admin's hint).
   * Pages a person already labelled are left alone; the rest are counted for review.
   */
  "/admin/classificationEval/datasets/acceptAgreeing": {
    request: { datasetId: string };
    response: { datasetId: string; accepted: number; toReview: number; alreadyConfirmed: number; unlabelled: number };
  };
  /** The labelling prompt in use, the default, the hash labels made with it record, and every earlier one (CLS-5). */
  "/admin/classificationEval/labelPrompt/get": {
    request: {};
    response: { prompt: string; isCustom: boolean; default: string; hash: string; history: LabelingPromptHistoryEntry[] };
  };
  "/admin/classificationEval/labelPrompt/save": {
    request: { prompt: string };
    response: { prompt: string; isCustom: boolean; hash: string };
  };
  "/admin/classificationEval/labelPrompt/reset": {
    request: {};
    response: { prompt: string; isCustom: boolean; hash: string };
  };
  /** Classifier versions (CLS-3): every saved version, newest first, then the bundled 'v1'. */
  "/admin/classifier/versions/list": {
    request: {};
    response: { versions: ClassifierVersionSummary[] };
  };
  "/admin/classifier/versions/get": {
    request: { id: string };
    response: { version: ClassifierVersion };
  };
  /**
   * Saves a new version, written once and never removed. The server sets its id ('v2', 'v3', …),
   * createdAt, and parent (the draft's own when it names a version that exists, else the active one).
   */
  "/admin/classifier/versions/save": {
    request: { version: Omit<ClassifierVersion, "id" | "parent" | "createdAt"> & { id?: string; parent?: string | null; createdAt?: string } };
    response: { id: string; hash: string };
  };
  /**
   * Makes a saved version, or the bundled 'v1', the active one. `reason` is required: it goes in the
   * activation log. Going back ('v1', or a version that has been active before) is never checked.
   * Any other version needs `datasetId`, a test set on which it and the active version both have a
   * current scorecard, and is refused (409) when it scores more than a point lower, answers Unknown
   * more than two points more often, or gets any page of a pinned set wrong.
   */
  "/admin/classifier/versions/activate": {
    request: { id: string; reason: string; datasetId?: string };
    response: { active: ClassifierActiveVersion };
  };
  "/admin/classifier/activations/list": {
    request: { limit?: number };
    response: { activations: ClassifierActivationRecord[] };
  };
  /** HAT-1436: the apps that read pages without the text model, over the last `days` days (default 7). */
  "/admin/classifier/textModel/summary": {
    request: { days?: number };
    response: ClassifierTextModelSummary;
  };
  /**
   * Scores a version on a dataset (CLS-7) from the classifier's answer for each page. The server
   * reads the gold labels itself; an answer naming a page not in the dataset is refused.
   */
  "/admin/classifier/scorecards/save": {
    request: { versionId: string; datasetId: string; answers: ClassifierScorecardAnswer[] };
    response: { id: number; metrics: ClassifierScorecardMetrics; datasetSignature: string };
  };
  /** Saved scorecards, newest first. */
  /** Synthetic page batches (CLS-9), newest first. */
  "/admin/classifier/synth/list": {
    request: { limit?: number };
    response: { batches: ClassifierSynthBatch[] };
  };
  "/admin/classifier/synth/get": {
    request: { batchId: number };
    response: { batch: ClassifierSynthBatch; pages: ClassifierSynthPage[] };
  };
  /**
   * Accept a ready batch into a training set (role train or hard), the pages in `keepSampleIds`
   * only, each one the blind relabel agreed with; or drop it (`accept: false`). `reason` is kept.
   */
  "/admin/classifier/synth/decide": {
    request: { batchId: number; accept: boolean; reason: string; keepSampleIds?: number[]; intoDatasetId?: string };
    response: { batch: ClassifierSynthBatch };
  };
  /** CLS-10: a version's weak spots, the active one's by default. */
  "/admin/classifier/weakSpots": {
    request: { versionId?: string };
    response: ClassifierWeakSpots;
  };
  "/admin/classifier/recipes/list": {
    request: { status?: 'open' | 'closed'; limit?: number };
    response: { recipes: ClassifierRecipe[] };
  };
  "/admin/classifier/recipes/save": {
    request: { category: string; kind: string; topicId?: string | null; notes: string; pages: number };
    response: { recipe: ClassifierRecipe };
  };
  "/admin/classifier/recipes/close": {
    request: { recipeId: number };
    response: { recipe: ClassifierRecipe };
  };
  "/admin/classifier/scorecards/list": {
    request: { versionId?: string; datasetId?: string; includeAnswers?: boolean; limit?: number };
    response: { scorecards: ClassifierScorecardRecord[] };
  };
  "/admin/classificationEval/datasets/create": {
    request: {
      datasetId: string;
      name?: string;
      description?: string;
      task?: string;
      role?: string;
      frozen?: boolean;
      sources: Array<{
        datasetId: string;
        mode?: "all" | "sample";
        limit?: number;
        onlyLabeled?: boolean;
        onlyDisagreements?: boolean;
        classes?: string[];
        samplingStrategy?: "first" | "random" | "balanced" | "newest" | "confidence";
        seed?: number;
      }>;
      dedupeByUrl?: boolean;
      excludeUrlsFrom?: string[];
    };
    response: { datasetId: string; inserted: number; perSource: Array<{ datasetId: string; copied: number }> };
  };
  "/admin/classificationEval/datasets/updateMeta": {
    request: { datasetId: string; name?: string; description?: string; task?: string; role?: string; frozen?: boolean };
    response: { datasetId: string; created: boolean };
  };
  "/admin/classificationEval/evalRuns/save": {
    request: {
      evalRunId?: string;
      task?: string;
      target?: string;
      testSetDatasetId: string;
      candidateKind: string;
      candidateRef?: any;
      candidateLabel?: string;
      runConfig?: any;
      status?: string;
      metrics: any;
      predictions: Array<{ sampleId: number; gold: string; predicted: string | null; scores?: Record<string, number> | null }>;
    };
    response: { evalRunId: string; testSetSignature: string; _id: number };
  };
  "/admin/classificationEval/evalRuns/list": {
    request: { testSetDatasetId?: string; task?: string; target?: string; candidateKind?: string; limit?: number };
    response: { records: any[]; count: number };
  };
  "/admin/classificationEval/evalRuns/get": {
    request: { evalRunId: string };
    response: { run: any; predictions: any[] } | null;
  };
  "/admin/classificationEval/evalRuns/delete": {
    request: { evalRunId: string };
    response: { deleted: boolean };
  };
  "/admin/classificationEval/models/classifySamples": {
    request: { datasetId: string; classifierType?: "source_priority" | "task_runner"; sampleIds?: number[]; maxSamples?: number };
    response: {
      datasetId: string;
      classifierType: string;
      predictions: Array<{ sampleId: number; predicted: string | null; restricted: boolean; confidence: number | null }>;
      scanned: number;
      failed: number;
      skipped: number;
    };
  };
  "/admin/classificationEval/models/classifyLlm": {
    request: { datasetId: string; model?: string; promptOverride?: string; sampleIds?: number[]; maxSamples?: number };
    response: {
      datasetId: string;
      model: string;
      predictions: Array<{ sampleId: number; predicted: string | null; restricted: boolean; confidence: number | null }>;
      scanned: number;
      failed: number;
      skipped: number;
    };
  };
  "/admin/contentBundles/get": {
    request: {};
    response: AdminContentBundleCatalogResponse;
  };
  "/admin/contentBundles/update": {
    request: AdminUpdateContentBundleCatalogRequest;
    response: AdminContentBundleCatalogResponse;
  };
  "/admin/contentBundles/reset": {
    request: {};
    response: AdminContentBundleCatalogResponse;
  };
  "/admin/setupCatalog/get": {
    request: {};
    response: AdminSetupCatalogResponse;
  };
  "/admin/setupCatalog/update": {
    request: AdminUpdateSetupCatalogRequest;
    response: AdminSetupCatalogResponse;
  };
  "/admin/setupCatalog/reset": {
    request: {};
    response: AdminSetupCatalogResponse;
  };
  /**
   * Kindredly's default collections for Block page customization (HAT-1268). `published` says,
   * for each chosen published collection, its name and how many of its items can show (pictures
   * stored on Kindredly's server and notes), or that it can no longer be read.
   */
  "/admin/blockPage/defaults/get": {
    request: {};
    response: AdminBlockPageDefaultsResponse;
  };
  "/admin/blockPage/defaults/save": {
    request: { collections: BlockPageDefaultEntry[] };
    response: AdminBlockPageDefaultsResponse;
  };
  /** Back to what ships: the built-in collections and the age rule. */
  "/admin/blockPage/defaults/reset": {
    request: {};
    response: AdminBlockPageDefaultsResponse;
  };
  // Thinking Puzzles content store (self-contained; not tied to published or library items)
  "/admin/thinkingPuzzles/list": {
    request: AdminPuzzleContentListRequest;
    response: AdminPuzzleContentListResponse;
  };
  "/admin/thinkingPuzzles/save": {
    request: AdminPuzzleContentSaveRequest;
    response: AdminPuzzleContentSaveResponse;
  };
  "/admin/thinkingPuzzles/setStatus": {
    request: AdminPuzzleContentSetStatusRequest;
    response: AdminPuzzleContentSaveResponse;
  };
  "/admin/thinkingPuzzles/delete": {
    request: AdminPuzzleContentDeleteRequest;
    response: AdminPuzzleContentDeleteResponse;
  };
  "/admin/thinkingPuzzles/importSeed": {
    request: AdminPuzzleContentImportSeedRequest;
    response: AdminPuzzleContentImportSeedResponse;
  };
  "/admin/contentLoader/dryRun": {
    request: AdminContentLoaderDryRunRequest;
    response: AdminContentLoaderDryRunResponse;
  };
  "/admin/contentLoader/execute": {
    request: AdminContentLoaderExecuteRequest;
    response: AdminContentLoaderExecuteResponse;
  };
  "/admin/contentLoader/uploadAsset": {
    request: AdminContentLoaderUploadAssetRequest;
    response: AdminContentLoaderUploadAssetResponse;
  };
  "/admin/contentSource/searchPodcasts": {
    request: AdminContentSourceSearchPodcastsRequest;
    response: AdminContentSourceSearchPodcastsResponse;
  };
  "/admin/contentSource/parseFeed": {
    request: AdminContentSourceParseFeedRequest;
    response: AdminContentSourceParseFeedResponse;
  };
  "/admin/contentSource/fetchUrls": {
    request: AdminContentSourceFetchUrlsRequest;
    response: AdminContentSourceFetchUrlsResponse;
  };
  "/admin/contentSource/draft/create": {
    request: AdminContentSourceCreateDraftRequest;
    response: AdminContentSourceCreateDraftResponse;
  };
  "/admin/contentSource/draft/list": {
    request: {};
    response: AdminContentSourceListDraftsResponse;
  };
  "/admin/contentSource/draft/get": {
    request: AdminContentSourceGetDraftRequest;
    response: AdminContentSourceGetDraftResponse;
  };
  "/admin/contentSource/draft/append": {
    request: AdminContentSourceAppendCandidatesRequest;
    response: AdminContentSourceAppendCandidatesResponse;
  };
  "/admin/contentSource/draft/removeCandidate": {
    request: AdminContentSourceRemoveCandidateRequest;
    response: AdminContentSourceRemoveCandidateResponse;
  };
  "/admin/contentSource/draft/promote": {
    request: AdminContentSourcePromoteDraftRequest;
    response: AdminContentSourcePromoteDraftResponse;
  };
  "/admin/feedGen/plan": {
    request: AdminFeedGenPlanRequest;
    response: AdminFeedGenPlanResponse;
  };
  "/admin/feedGen/generatePosts": {
    request: AdminFeedGenGeneratePostsRequest;
    response: AdminFeedGenGeneratePostsResponse;
  };
  "/admin/feedGen/searchSources": {
    request: AdminFeedGenSearchSourcesRequest;
    response: AdminFeedGenSearchSourcesResponse;
  };
  "/admin/feedGen/listFeeds": {
    request: Record<string, never>;
    response: AdminFeedGenListFeedsResponse;
  };
  "/admin/feedGen/loadFeed": {
    request: AdminFeedGenLoadFeedRequest;
    response: AdminFeedGenLoadFeedResponse;
  };
  "/admin/getGalleryDBs": {
    request: { dbId?: string };
    response: {
      galleryDBData: Array<{ _id: string; groupIds: string[] }>;
      galleryGroupDBData: GalleryGroup[];
    };
  };
  "/admin/getItems": {
    request: { itemIds: string[] };
    /**
     * `hidden`: why families don't see an id (absent = they do). `unlisted`: rows `items` leaves out
     * (unpublished, not out yet), so they keep a name. Older servers send neither.
     */
    response: { items: Published[]; hidden?: Record<string, FamilyHiddenReason>; unlisted?: Published[] };
  };
  "/admin/item/list": {
    request: { filterBy?: any; pageInfo?: any };
    response: ItemInfoView[];
  };
  "/admin/published/changeBlockedStatus": {
    request: { itemId: string; blocked: boolean; message?: string };
    response: void;
  };
  "/admin/published/changeType": {
    request: AdminPublishedChangeTypeRequest;
    response: AdminPublishedChangeTypeResponse;
  };
  "/admin/apps/list": {
    request: Record<string, never>;
    response: Published[];
  };
  "/admin/apps/save": {
    request: {
      publishId?: string | null;
      title: string;
      summary?: string | null;
      path: string;
      categories?: string[] | null;
      icon?: string | null;
      accent?: string | null;
      eyebrow?: string | null;
      webappOnly?: boolean | null;
      imageFilename?: string | null;
    };
    response: Published;
  };
  "/admin/published/delete": {
    request: AdminPublishedDeleteRequest;
    response: AdminPublishedDeleteResponse;
  };
  "/admin/published/changeProcessingState": {
    request: {
      itemId: string;
      state: 'pending_metadata' | 'needs_review';
    };
    response: void;
  };
  "/admin/published/setCuration": {
    request: {
      itemId: string;
      curated: boolean;
      curatorComment?: string;
    };
    response: void;
  };
  "/admin/published/process": {
    request: AdminPublishedProcessRequest;
    response: AdminPublishedProcessResponse;
  };
  "/admin/published/create": {
    request: {
      type: string;
      subType?: string | null;
      name: string;
      description?: string;
      url?: string;
      textContent?: string;
      categories?: string[];
      useCriteria?: string[];
      // false (default) = create as an unpublished draft in the pipeline; true = publish now.
      published?: boolean;
    };
    response: { item: Published; heldForReview: boolean };
  };
  // Kindredly's own tracks (TRK-22): the family routes' calls, on Kindredly's account.
  "/admin/track/syllabus": {
    request: TrackSyllabusRequest;
    response: TrackSyllabusResponse;
  };
  "/admin/track/writeItem": {
    request: TrackWriteItemRequest;
    response: TrackWriteItemResponse;
  };
  // Improve on Kindredly's own feeds (TRK-21): run on Kindredly's account; a rewrite changes the
  // published item only when an admin keeps it.
  "/admin/track/improve": {
    request: TrackImproveRequest;
    response: TrackImproveResponse;
  };
  "/admin/published/keepTrackItem": {
    request: { itemId: string; title: string; item: unknown; expectedBody: string };
    response: { item: Published };
  };
  "/admin/published/updateContentFields": {
    request: {
      itemId: string;
      name?: string;
      description?: string;
      textContent?: string;
      categories?: string[];
      useCriteria?: string[];
      patterns?: string[];
      additionalLinks?: any[];
      feeds?: any[];
      url?: string;
      excludeFromSearch?: boolean;
      // Publish state. false = Unpublish (also hides from search); true = re-list.
      published?: boolean;
      // Semantic kind (podcast, yt_channel, website, …) — drives the Explore "Kind" facet.
      // Empty string clears it back to null.
      subType?: string | null;
    };
    response: { item: Published };
  };
  "/admin/published/attachment/add": {
    request: {
      itemId: string;
      filename: string;
      fileType: string;
      fileData: string;
    };
    response: { item: Published };
  };
  "/admin/published/attachment/remove": {
    request: {
      itemId: string;
      attachmentId: string;
    };
    response: { item: Published };
  };
  "/admin/published/attachment/get": {
    request: {
      itemId: string;
      attachmentId: string;
    };
    response: { filename: string; fileType: string; fileData: string };
  };
  "/admin/published/bulkCategories": {
    request: {
      itemIds: string[];
      add?: string[];
      remove?: string[];
    };
    response: { updated: number };
  };
  "/admin/published/remapCategories": {
    // Rewrite published.categories across all rows: { oldId: newId | null } (null/'' drops).
    // The reusable rename / merge / delete tool so the taxonomy is never a one-way door.
    request: {
      remap: Record<string, string | null>;
    };
    response: {
      total: number;
      updated: number;
      dropped: Record<string, number>;
    };
  };
  "/admin/published/info": {
    request: { itemId: string };
    response: AdminPublishedInfoResponse;
  };
  "/admin/published/replaceImage": {
    request: AdminPublishedReplaceImageRequest;
    response: AdminPublishedReplaceImageResponse;
  };
  "/admin/published/assignBannerImage": {
    request: AdminPublishedAssignBannerImageRequest;
    response: AdminPublishedReplaceImageResponse;
  };
  "/admin/published/package/export": {
    request: AdminPublishedPackageExportRequest;
    response: AdminPublishedPackageExportResponse;
  };
  "/admin/published/package/import": {
    request: AdminPublishedPackageImportRequest;
    response: AdminPublishedPackageImportResponse;
  };
  "/admin/published/enrich": {
    request: AdminPublishedEnrichRequest;
    response: AdminPublishedEnrichResponse;
  };
  "/admin/published/applyEnrichmentPatches": {
    request: AdminPublishedApplyPatchesRequest;
    response: AdminPublishedApplyPatchesResponse;
  };
  "/admin/published/importBatches": {
    request: AdminPublishedImportBatchesRequest;
    response: AdminPublishedImportBatchesResponse;
  };
  "/admin/published/intakeSummary": {
    request: AdminPublishedIntakeSummaryRequest;
    response: AdminPublishedIntakeSummaryResponse;
  };
  "/admin/published/approveBatch": {
    request: AdminPublishedApproveBatchRequest;
    response: AdminPublishedApproveBatchResponse;
  };
  "/admin/published/itemsSchemaUpdate": { request: void; response: void };
  "/admin/published/list": {
    request: { filterBy?: any; pageInfo?: any };
    response: { records: Published[]; count: number | null };
  };
  /** Every `published_relation` row, unfiltered, in `_id` order after `afterId`. Used by scripts/syncPublished.mjs. */
  "/admin/published/relations/list": {
    request: { afterId?: string | null; limit?: number };
    response: { rows: PublishedRelation[]; total: number };
  };
  "/admin/published/settings/export": { request: void; response: AdminPublishedSettingsExportResponse };
  "/admin/signin": {
    /** `code`: the authenticator code or a recovery code, once one is set up (HAT-529). */
    request: { username: string; password: string; code?: string };
    response: { token: string; user: UserView };
  };
  "/admin/secondFactor/status": {
    request: {};
    response: { enabled: boolean; enabledAt: string | null; recoveryCodesLeft: number };
  };
  /** A new key, pending until a code from it is confirmed. */
  "/admin/secondFactor/start": {
    request: {};
    response: { key: string; otpauthUri: string };
  };
  /** Turns the code on; the recovery codes are returned once. */
  "/admin/secondFactor/confirm": {
    request: { code: string };
    response: { recoveryCodes: string[] };
  };
  "/admin/secondFactor/disable": {
    request: { code: string };
    response: { ok: true };
  };
  "/admin/diagnostics/list": {
    request: {};
    response: { checks: Array<{ id: string; title: string; description: string }> };
  };
  "/admin/diagnostics/run": {
    request: { checkId: string };
    response: {
      checkId: string;
      status: "ok" | "warn" | "fail";
      summary: string;
      recommendation?: string;
      details?: Record<string, string | number | boolean | null>;
      ranAt: string;
    };
  };
  "/admin/sse/clearAllData": { request: {}; response: void };
  "/admin/sse/clearHeartbeats": { request: {}; response: void };
  "/admin/sse/connectionStatus": {
    request: {};
    response: {
      connected: number;
      totalConnections: number;
      activeChannels: string[];
    };
  };
  "/admin/sse/testEvent": {
    request: { userId?: string; eventType?: string };
    response: void;
  };
  "/admin/sse/testHeartbeat": { request: { userId?: string }; response: void };
  "/admin/updateGallerys": {
    request: { dbId: string; galleryDBData?: any; galleryGroupDBData?: any };
    response: void;
  };
  "/admin/user/changeBlockedStatus": {
    request: { publicUserId: string; blocked: boolean; message?: string };
    response: void;
  };
  "/admin/user/changeCuratorStatus": {
    request: {
      publicUserId: string;
      curator: boolean;
      curatorApprovalBy?: string;
    };
    response: void;
  };
  "/admin/user/changeVerifiedStatus": {
    request: {
      publicUserId: string;
      verifiedType: "contributor" | null;
      message?: string;
    };
    response: void;
  };
  "/admin/user/changeLockStatus": {
    request: { userId: string; disabled: boolean };
    response: void;
  };
  "/admin/user/info": { request: { userId: string }; response: UserView };
  "/admin/user/list": {
    request: { filterBy?: any; pageInfo?: any };
    response: Array<{
      id: string;
      username: string;
      email?: string;
      accountType: string;
    }>;
  };
  "/ai/deleteSession": { request: { sessionId: string }; response: void };
  /**
   * Background only: Setup review's checks, run on this device without the assistant, for an
   * admin's Overview to say how many things need fixing (HAT-1424). Only warn and fail.
   */
  "/ai/setupReview/findings": { request: {}; response: { findings: Array<{ checkId: string; title: string; status: "warn" | "fail" }> } };
  /** Background only: holds a chat-attached file on this device and returns a token for `addfile`. */
  "/ai/stageFile": { request: { fileData: string; fileType?: string; filename?: string }; response: { fileToken: string } };
  "/ai/getCurrentSessionId": { request: {}; response: string | null };
  "/ai/getSessionById": {
    request: { id: string };
    response: AISessionResponse;
  };
  "/ai/itemSuggestGenerator": {
    request: AIItemSuggestRequest;
    response: AIItemSuggestResponse;
  };
  "/ai/itemUpdateGenerator": {
    request: AIItemUpdateRequest;
    response: AIItemUpdateResponse;
  };
  "/ai/sendMessage": {
    request: AISendMessageRequest;
    response: AISendMessageResponse;
  };
  "/ai/sendMessageStream": {
    request: AISendMessageStreamRequest;
    response: ChatStreamCompleteEvent;
  };
  "/ai/usage/getSummary": {
    request: AIUsageGetSummaryRequest;
    response: AIUsageGetSummaryResponse;
  };
  "/ai/sendActionResult": {
    request: { sessionId: string; actionResult: any; context?: any; mode?: string; model?: string };
    response: ChatStreamCompleteEvent;
  };
  // Client-only bgroute: aborts the in-flight stream and halts the agent loop
  // for a session. No server handler (the fetch abort closes the SSE request).
  "/ai/cancel": {
    request: { sessionId: string };
    response: { success: boolean; cancelled: boolean };
  };
  "/ai/approval/respond": {
    request: { requestId: string; approved: boolean };
    response: { success: boolean };
  };
  "/ai/changeset/respond": {
    request: { changeSetId: string; decision: "apply" | "discard" };
    response: { success: boolean };
  };
  "/ai/changeset/undo": {
    request: { changeSetId: string };
    response: { success: boolean; changeSetId?: string; undoResults?: any; error?: string; alreadyUndone?: boolean };
  };
  /** Client-only: the record lives in account-scoped ref_state, read through the background. */
  "/ai/changeset/history": {
    request: { limit?: number };
    response: { success: boolean; entries: any[] };
  };
  "/ai/sessionList": { request: {}; response: AISessionResponse[] };
  "/ai/uiBridge/respond": {
    request: { requestId: string; result?: any };
    response: any;
  };
  // Client-only bgroute. No server handler. Use this rather than getSessionById +
  // updateSession: that pair round-trips a display copy of a guide session (privacy
  // tokens already rendered as real names) back into storage.
  "/ai/appendResponseToSession": {
    request: { sessionId: string; response: { id: string; respToUser: string } };
    response: { success: boolean; saved: boolean };
  };
  "/ai/setCurrentSessionId": { request: { id: string }; response: void };
  "/ai/updateSession": { request: { session: any }; response: { success: boolean } };
  /** Client-only: a helper chat's turn the helper refused, kept in the conversation (HAI). `success` false: not a helper chat. */
  "/ai/appendRefusedTurn": {
    request: { sessionId: string; message: string; reply: string; replyId: string };
    response: { success: boolean; message?: string };
  };
  /** Client-only: Kinbot's conversations that mention the words, each with the line that matched (HAT-1224). */
  "/ai/searchSessions": {
    request: { query: string };
    response: Array<{ id: string; snippet: string }>;
  };
  /** Client-only: renames merge into the persisted record in the background. No server handler. */
  "/ai/renameSession": {
    request: { sessionId: string; name: string };
    response: { success: boolean };
  };
  "/ai/textRequest": { request: AITextRequest; response: AITextResponse };
  /** The collection builder's copy/paste JSON format spec, admin-editable server-side. */
  "/ai/collectionAuthoringPrompt": { request: {}; response: { formatSpec: string } };
  /**
   * A child's newest Kinbot message, checked before it goes to the family's own AI (HAT-966). A
   * `reply` is what Kinbot says instead of calling the model.
   */
  "/ai/childMessageCheck": {
    request: { text: string };
    response: { verdict: 'ok' | 'selfHarm' | 'sexual'; reply?: string };
  };
  /**
   * Helper AI's topic check (HAT-1105, HAI-3): the device's check prompt and a child's newest
   * message, read by the helper's model. Only a verdict comes back, null when the model gave none.
   */
  "/ai/helperTopicCheck": {
    request: { mode: 'helper'; system: string; text: string };
    response: { verdict: 'on_topic' | 'off_topic' | 'unsafe' | 'injection' | null };
  };
  // Client-only (extension/native) direct-provider bgroutes. No server handler.
  "/ai/provider/listOllamaModels": {
    request: { endpoint: string };
    response: { ok: boolean; models: { name: string }[]; error?: string };
  };
  "/ai/provider/syncOriginRule": { request: {}; response: { success: boolean } };
  /**
   * Client-only image generation. No server handler: the background decides whether this
   * device's pictures come from Kindredly.ai (which does have a server route,
   * `/usertask/generateImage`) or from an image server the family runs, which our server
   * cannot reach at all.
   */
  "/ai/image/generate": {
    request: { prompt: string };
    response: { imageData?: string; imageUrl?: string; taskId: string };
  };
  "/ai/image/probeLocal": {
    request: { endpoint: string };
    response: { ok: boolean; models: string[]; error?: string };
  };
  /** The family's image credits: how many Kindredly.ai images are left, and when the next comes back. */
  "/ai/image/credits": {
    request: Record<string, never>;
    response: AiImageCredits;
  };
  /**
   * The active chat provider. A route rather than a direct settings read because `scope: 'client'`
   * settings live in the CURRENT origin's storage — a hosted frame reading them sees its own empty
   * store, never the extension's — and because it lets the AI bridge proxy the answer.
   */
  "/ai/provider/getConfig": {
    request: {};
    response: {
      supported: boolean;
      provider: "server" | "ollama" | "browser" | "browser-ff" | "own";
      endpoint: string;
      model: string;
      thinking: boolean;
      /** Firefox's on-device model id. Chrome's built-in model has no name to choose. */
      browserModelId: string;
      /**
       * The family's own AI account (HAT-966), as "OpenAI · model", or null when none is connected or
       * this device cannot open it. `ownAiStatus` says which.
       */
      ownAiLabel: string | null;
      ownAiStatus: "none" | "locked" | "connected";
    };
  };
  "/ai/provider/setConfig": {
    request: {
      provider?: "server" | "ollama" | "browser" | "browser-ff" | "own";
      endpoint?: string;
      model?: string;
      thinking?: boolean;
      browserModelId?: string;
    };
    response: { success: boolean; message?: string };
  };
  // The family's own AI account (HAT-966). Client-only bgroutes: the key is encrypted with the
  // family's account key and never reaches Kindredly's server. Writes are admin only.
  "/ai/ownAi/status": { request: {}; response: OwnAiStatusView };
  "/ai/ownAi/listModels": {
    request: { provider: OwnAiProviderId; baseUrl?: string; apiKey?: string };
    response: { ok: true; models: { id: string; label: string }[] } | { ok: false; error: string };
  };
  "/ai/ownAi/test": {
    request: { provider: OwnAiProviderId; baseUrl?: string; apiKey?: string; model: string };
    response: { ok: true } | { ok: false; error: string };
  };
  /** Tests the connection with one short request, then saves it for the family. */
  "/ai/ownAi/save": {
    request: { provider: OwnAiProviderId; baseUrl?: string; apiKey?: string; model: string };
    response: { success: boolean; message?: string; status?: OwnAiStatusView };
  };
  "/ai/ownAi/remove": { request: {}; response: { success: boolean; message?: string } };
  /** Sign in with OpenRouter: trade its code for a key (PKCE). */
  "/ai/ownAi/openRouterExchange": {
    request: { code: string; codeVerifier: string };
    response: { ok: true; key: string } | { ok: false; error: string };
  };
  /** Summarise a conversation's earlier turns now, so it keeps fitting its model (HAT-074). */
  "/ai/compactSession": {
    request: { sessionId: string };
    response: { success: boolean; message?: string };
  };
  /**
   * Words hidden from AI (HAT-254): this person's names and phrases that are swapped for placeholders
   * before anything reaches a model. Stored end-to-end encrypted in their own ref_state row.
   */
  "/ai/hiddenWords/get": {
    request: {};
    response: { words: string[] };
  };
  /** Replace the list; returns it as saved (trimmed, de-duplicated, capped). */
  "/ai/hiddenWords/set": {
    request: { words: string[] };
    response: { success: boolean; words?: string[]; message?: string };
  };
  /**
   * The model and reasoning level each AI task runs with on this device, and the models it could
   * use, each with how well it suits the task and why (HAT-071).
   */
  "/ai/taskModels/list": {
    request: {};
    response: { tasks: AITaskModelEntry[] };
  };
  /** Save a task's model (null = the default) and/or reasoning level (null = the task's own). */
  "/ai/taskModels/set": {
    request: { taskId: string; engineId?: string | null; reasoningEffort?: "none" | "low" | "medium" | "high" | null };
    response: { success: boolean; message?: string; tasks?: AITaskModelEntry[] };
  };
  /**
   * Can the Chrome/Edge built-in model run here? Answered from the background, where inference
   * happens — an extension service worker's availability can differ from a page's.
   */
  "/ai/provider/browserStatus": {
    request: {};
    response: {
      apiPresent: boolean;
      availability: "unavailable" | "downloadable" | "downloading" | "available";
      contextWindow?: number;
      reason?: string;
    };
  };
  "/ai/provider/firefoxStatus": {
    request: { modelId?: string };
    response: { apiPresent: boolean; permissionGranted: boolean; modelId: string; reason?: string };
  };
  /**
   * Downloads Firefox's on-device model. In the background, unlike Chrome's, which the settings
   * page drives itself: `browser.trial.ml` installs one engine per extension, so a second caller
   * would fight this one. Progress arrives on the `ai-browser-model-progress` bus event.
   */
  "/ai/provider/firefoxDownload": {
    request: { modelId?: string };
    response: { ok: boolean; error?: string };
  };
  "/ai/provider/firefoxDeleteModels": { request: {}; response: { ok: boolean; error?: string } };
  "/auth/checkPassword": {
    request: { password: string; userId?: string };
    response: { valid: boolean };
  };
  // The signed-in person's own PIN, hashed on the device. The iPhone app asks for it when it
  // opens on a parent (HAT-403).
  "/auth/checkPin": {
    request: { pin: string };
    response: { valid: boolean };
  };
  "/auth/client/info": { request: any; response: void };
  "/auth/completeEmailVerification": {
    request: { verificationCode: string; confirm: boolean };
    response: void;
  };
  "/auth/desktopHandoff/create": {
    request: {};
    response: { tokenData: TokenData };
  };
  /**
   * A new sign-in for the same session, from an app that sends `tscaps: token-renew` (SEC-7 step 5).
   * Refused for a temporary or Companion token and for a session that has ended.
   */
  "/auth/token/renew": {
    request: {};
    response: { tokenData: TokenData };
  };
  "/auth/mintCompanionToken": {
    /**
     * `targetUserId`: an admin linking a device for a child they administer (desktop Companion).
     * `tempAuthToken`: a parent's approval from `/auth/permissionOverride`, entered on a child's
     * phone; a child's session cannot link without it (HAT-930).
     */
    request: { deviceId: string; deviceName?: string; targetUserId?: string; tempAuthToken?: TokenData };
    response: { token: string; deviceId: string };
  };
  "/auth/createUser": { request: CreateUserRequest; response: UserView };
  "/auth/forceResetPassword": { request: { userId?: string }; response: void };
  "/auth/genUniqueUsername": {
    request: {};
    response: { username: string; displayedName: string };
  };
  "/auth/linkAuthAccount": {
    request: { loginType: string; loginPayload?: any; loginUserDetails?: any };
    response: void;
  };
  "/auth/permissionOverride": {
    request: PermissionOverrideRequest;
    response: { tokenData: TokenData; success: boolean; overrideUserId: string };
  };
  "/auth/providerLogin/confirmSession": {
    request: { sessionToken: string };
    response: void;
  };
  /**
   * `showsCode` (SEC-4): this app shows the 3-digit `code` when the page asks for it, and sends
   * `pollSecret` with every `/status`. Older apps send neither and get neither.
   */
  "/auth/providerLogin/create": {
    request: { showsCode?: boolean };
    response: { sessionToken: string; failToken: string; url?: string; code?: string; pollSecret?: string };
  };
  "/auth/providerLogin/fail": {
    request: { sessionToken: string; failToken: string; status?: "failed" | "cancelled" | "expired"; message?: string };
    response: { success: boolean };
  };
  /**
   * SEC-4: what the page Google or Apple returned to needs before it finishes a sign-in. `startedOn`
   * names the app, browser and system the session was started on; `confirmNeeded` says to ask.
   */
  "/auth/providerLogin/describe": {
    request: { sessionToken: string };
    response: {
      status: "pending" | "authorized" | "registration-required" | "failed" | "cancelled" | "expired";
      sameNetwork: boolean | null;
      startedOn: { appType: string | null; browser: string | null; os: string | null } | null;
      startedAgoSec: number | null;
      confirmNeeded: boolean;
      /** Ask for the code the app that started it shows, as well as a yes. */
      codeNeeded?: boolean;
    };
  };
  /** SEC-4: finishes an Apple sign-in that waited for the person's yes. `codeWrong`: ask for the code again. */
  "/auth/providerLogin/confirmPending": {
    request: { sessionToken: string; confirmToken: string; code?: string };
    response: { token?: string; codeWrong?: boolean; codeTriesLeft?: number };
  };
  "/auth/providerLogin/status": {
    request: { sessionToken: string; pollSecret?: string };
    response: {
      status: "pending" | "authorized" | "registration-required" | "failed" | "cancelled" | "expired";
      authorized: boolean;
      tokenData: TokenData | null;
      message?: string;
      user?: UserView;
      /** The page asked for this app's code: show it. Only to the app that sent `pollSecret`. */
      codeAsked?: boolean;
      registrationData?: {
        accessToken: string;
        loginType: "google" | "apple";
        email?: string;
        isPrivateEmail?: boolean;
        sourceId?: string;
        sessionToken?: string;
        failToken?: string;
        authType?: string;
        accountInvitationCode?: string;
      } | null;
    };
  };
  "/auth/providerLogin/verify": {
    /**
     * `confirmed`: the person said, on the confirm screen, that they started this sign-in (SEC-4);
     * `code`: what they typed, when the app that started it shows one. `codeWrong`: ask again.
     */
    request: { accessToken: string; sessionToken: string; loginType?: string; state?: string; strictRegisterIntent?: boolean; confirmed?: boolean; code?: string };
    response: { verified?: boolean; token?: string; registrationRequired?: boolean; existingAccount?: boolean; message?: string; codeWrong?: boolean; codeTriesLeft?: number };
  };
  "/auth/recoverAccountAccess": {
    request: { verificationCode: string; clientInfoData?: ClientInfoView };
    response: AuthResponse;
  };
  "/auth/recoverPassword": {
    request: { email?: string; username?: string; verificationCode?: string };
    response: { password: string | null };
  };
  "/auth/register": { request: RegisterRequest; response: AuthResponse };
  "/auth/completeEncryptionSetup": {
    request: { method: "passkey" | "server" };
    response: { success: boolean };
  };
  "/auth/removeRecoveryKeyFromServer": {
    request: RemoveRecoveryKeyFromServerRequest;
    response: void;
  };
  "/auth/resetPassword": {
    request: {
      email?: string;
      token?: string;
      newPassword?: string;
      verificationCode?: string;
      password?: string;
    };
    response: void;
  };
  "/auth/resetPasswordRequest": {
    request: { email: string };
    response: {
      requestAccepted: boolean;
      recoverable: boolean;
      nextStep: 'reset-password' | 'account-recovery';
      reason?: 'no_server_recovery_material';
      message?: string;
    };
  };
  "/auth/saveRecoveryKeyOnServer": {
    request: { userId?: string; recoveryKey: string };
    response: void;
  };
  "/auth/setStoredRecoveryKey": {
    request: { password: string; userId?: string };
    response: any;
  };
  "/auth/signin": { request: SignInRequest; response: AuthResponse };
  "/auth/signinlocal": { request: Record<string, any>; response: AuthResponse };
  // Device-only family checks on this device (client bg routes only; HAT-403, UX-085).
  "/auth/localFamilyStatus": { request: {}; response: { exists: boolean; hasPin: boolean; pinNeeded: boolean } };
  "/auth/eraseLocalFamily": { request: {}; response: { erased: boolean } };
  // Delete Kindredly data on this device, from Family & Account, with the parent's PIN (HAT-1421).
  "/auth/deleteDeviceOnlyData": { request: { pinpass: string }; response: { deleted: boolean } };
  // Forgot PIN in Device Only Mode: the phone's own lock sets a new parent PIN (HAT-1397).
  "/auth/resetLocalPin": { request: { pin: string }; response: { reset: boolean } };
  // The family filter on a Device Only Mode phone lifts once the phone says 18 or over (HAT-1410),
  // with what the phone said, and why it gave no age when it gave none (HAT-1421).
  "/auth/deviceOnlyFilter/checkAge": {
    request: {};
    response: { lifted: boolean; age: "adult" | "child" | "unknown"; why?: "declined" | "unsupported" | "failed" };
  };
  // Forgot PIN on a Device Only Mode phone asks the phone's age before the new PIN (HAT-1421).
  "/auth/deviceOnlyAge": {
    request: {};
    response: { age: "adult" | "child" | "unknown"; why?: "declined" | "unsupported" | "failed" };
  };
  // The iPhone app's PIN checks: its lock on a parent, and a parent's approval of a child's
  // download (client bg routes only; HAT-403).
  "/auth/verifyOwnPinpass": { request: { pinpass?: string }; response: { valid: boolean } };
  "/auth/verifyParentPinpass": { request: { pinpass?: string }; response: { valid: boolean } };
  // Switch User asks a parent for their full password, not a PIN, when a child's device has never
  // had them signed in (client bg route only; HAT-670).
  "/auth/switchNeedsFullPassword": { request: { userId: string }; response: { needed: boolean } };
  // Whether this child's device's sign-in ended, for its notice and Ask a parent (client bg route
  // only; SEC-7 step 8). `childUsername` only when the child has a password of their own.
  "/auth/signInEnded/status": {
    request: {};
    response: {
      ended: boolean;
      endedAtMs: number | null;
      childName: string;
      childUsername: string | null;
      childHasPassword: boolean;
      // A phone that can be signed out with the admin code (R12).
      adminCodeReady: boolean;
    };
  };
  // A child's phone signed out with the admin code a parent reads (client bg route only; SEC-7 R12).
  "/auth/adminCodeSignOut": { request: { code: string }; response: { signedOut: true } };
  // After the next sign-in, the phone tells the parents it was signed out with the admin code.
  "/auth/adminCodeSignOutReport": { request: { childUserId: string; atMs: number }; response: { alerted: boolean } };
  "/auth/getRestrictedUser": { request: {}; response: UserView };
  "/auth/signout": { request: {}; response: void };
  // Ends every sign-in of a person, or of a child an admin manages (SEC-7). Acting on yourself
  // keeps the sign-in it was sent with.
  "/auth/signoutEverywhere": { request: { userId?: string }; response: { revokedCount: number } };
  // Ends a child's sign-ins on one device, from their Signed-in sessions page (SEC-7 step 8, R10).
  "/auth/signoutDevice": { request: { userId: string; clientId: string }; response: { revokedCount: number } };
  // Whether those two take effect yet, or are only recorded (SEC-7 step 3).
  "/auth/signOutEffect": { request: {}; response: { device: boolean; everywhere: boolean } };
  // Extension → hosted-webapp transparent sign-in handoff (client bg routes only; never hit the server).
  "/auth/handoffExport": {
    request: {};
    response: {
      token: string;
      encPassword: string | null;
      userId: string;
      userSnapshot: UserView;
    } | null;
  };
  "/auth/handoffImport": {
    request: {
      token: string;
      encPassword?: string | null;
      userId: string;
      userSnapshot: UserView;
    };
    response: { success: boolean };
  };
  "/auth/startEmailVerification": {
    request: { verificationCode: string };
    response: void;
  };
  "/auth/switchUser": { request: SwitchUserRequest; response: AuthResponse };
  "/auth/tokenLogin": {
    request: { token: string; clientInfoData?: ClientInfoView };
    response: AuthResponse;
  };
  "/auth/updatePassword": {
    request: { password: string; passwordCopy?: string | null; userId?: string; currentPassword?: string; forceSkipCheck?: boolean; keyFollows?: boolean };
    response: void;
  };
  "/auth/updatePIN": {
    request: { userId: string; pin: string };
    response: void;
  };
  "/auth/verifyPassword": {
    request: { password: string; userId?: string };
    response: { valid: boolean };
  };
  "/auth/passkey/challenge": {
    request: PasskeyChallengeRequest;
    response: PasskeyChallengeResponse;
  };
  "/auth/passkey/register": {
    request: PasskeyRegisterRequest;
    response: PasskeyRegisterResponse;
  };
  "/auth/passkey/authenticate": {
    request: PasskeyAuthenticateRequest;
    response: PasskeyAuthenticateResponse;
  };
  "/auth/passkey/login": {
    request: PasskeyAuthenticateRequest;
    response: AuthResponse;
  };
  "/auth/passkey/list": {
    request: { userId?: string };
    response: PasskeyListResponse;
  };
  "/auth/passkey/delete": {
    request: PasskeyDeleteRequest;
    response: { success: boolean };
  };
  "/auth/provider/apple": {
    request: { id_token: string; state: string; code: string; error?: string };
    response: { token: string; user?: UserView };
  };
  "/client/hometab": { request: {}; response: boolean };
  "/client/openAppPage": { request: { path?: string }; response: boolean };
  /** Background only: a page that needs live updates while on screen (a family game) holds the server connection open. */
  "/client/holdLiveUpdates": { request: { holder: string; hold: boolean }; response: { held: boolean } };
  // Companion device-guard (client-only bg routes; Android child device)
  "/companion/provision": {
    /** `targetUserId`: link for this child (a guardian setting up a child's phone or computer). Default: the active user. */
    request: { deviceName?: string; targetUserId?: string; childDisplayName?: string };
    response: { ok: boolean; deviceId?: string; error?: string };
  };
  "/companion/unlink": {
    request: {};
    response: { ok: boolean; error?: string };
  };
  "/companion/status": {
    request: {};
    response: CompanionProbeResult;
  };
  "/companion/open": {
    request: { target: CompanionOpenTarget };
    response: { ok: boolean; error?: string };
  };
  /** On the child device: would Kindredly Guard block this Android package right now? */
  "/companion/app/decision": {
    request: { pkg: string };
    response: CompanionAppDecision;
  };
  /** On the child device: open this Android package's launcher activity. */
  "/companion/app/open": {
    request: { pkg: string };
    response: { ok: boolean; error?: string };
  };
  "/companion/rules/push": {
    request: { forceRefresh?: boolean };
    response: { ok: boolean; rulesCount?: number; unchanged?: boolean; error?: string };
  };
  "/companion/inventory/sync": {
    request: { targetUserId?: string };
    response: { ok: boolean; count?: number; error?: string };
  };
  "/companion/inventory/list": {
    request: { childUserId?: string };
    response: { inventories: DeviceAppInventory[] };
  };
  "/companion/devices/list": {
    request: { childUserId: string };
    /** `latestSettingsVersion`: the child's current device settings version; null when unknown (DCP-10). */
    response: { devices: CompanionDeviceView[]; latestSettingsVersion?: number | null };
  };
  /**
   * The admin code for each of a child's devices (CMP-5, CMP-62), for the parent's Admin code page.
   * Background only: the device keys are unwrapped there and never leave it.
   */
  "/companion/devices/adminCodes": {
    request: { childUserId: string };
    // `phoneApps`: the child's phone apps' one code, or null when none has made one (SEC-7 R12).
    response: { devices: DeviceAdminCodeView[]; phoneApps?: { codes: { window: number; code: string }[] } | null };
  };
  /**
   * The parent's app protections for one child. `policy: null` means never
   * configured, which the UI shows differently from "configured to block nothing".
   */
  "/companion/policy/get": {
    request: { childUserId?: string };
    response: { policy: DeviceAppPolicy | null };
  };
  "/companion/policy/save": {
    request: { childUserId?: string; policy: DeviceAppPolicy };
    response: { ok: boolean };
  };
  /**
   * Background route (HAT-902): App controls edits applied to the policy as stored when they run,
   * as the App controls page's switches apply theirs: app types on or off, then one app at a time.
   * Kinbot's Apply card sends it, so a switch the parent flipped meanwhile is kept.
   */
  "/companion/policy/edit": {
    request: {
      childUserId?: string;
      categories?: Record<string, boolean>;
      apps?: { pkg: string; policyKey: string; categoryId: string; decision: 'allow' | 'block' }[];
    };
    response: { ok: boolean };
  };
  /**
   * Background route (SMB-16): the social sites a person's library opens, as Block social media
   * Exceptions entries, read from this device's index of that library.
   */
  "/socialMedia/librarySites": {
    request: { userId?: string | null };
    response: { entries: string[] };
  };
  /**
   * SERVER route (unlike the rest of /companion/*): confirms a parent authorized
   * turning uninstall protection off. Requires a live permission-override token,
   * which the server verifies — the child is signed in on this phone, so the
   * decision can't be made client-side.
   */
  "/companion/protection/authorizeRemoval": {
    request: { deviceId?: string };
    response: { authorized: boolean; adminUserId?: string; at?: number; reason?: string };
  };
  /**
   * Server route: the extension asks for its removal-alert link when someone signs in
   * (HAT-129). `link` is null unless the signed-in user is a child. The extension
   * hands it to `runtime.setUninstallURL`, pointed at `/extension/removed`.
   */
  "/extension/removalAlert/register": {
    request: {};
    response: { link: { u: string; c: string; s: string } | null };
  };
  /** Opened by the browser as the extension is removed; tells the family's admins. Returns an HTML page. */
  "/extension/removed": { request: { u?: string; c?: string; s?: string }; response: void };
  /**
   * Server route: the child's own device reports newly installed apps so the
   * account's parents get a notification.
   *
   * The only server addition in the phone-apps feature. It lives here rather than
   * riding an existing route because the DETECTION has to happen on the child's
   * device — that is the one place holding both the decrypted inventory and the
   * decrypted policy. The app NAMES are sent in the clear deliberately: the
   * inventory stays encrypted, but a notification a parent can actually read has
   * to carry readable text, and "Roblox was installed" is not browsing history.
   */
  "/companion/apps/reportNew": {
    /**
     * `platform` is the app list's (absent = Android), so the notice says phone or computer.
     * `waiting`: the reported apps the device holds for a guardian (New apps start blocked, NAP-6),
     * so the notice says "waiting" only when the device itself does.
     */
    request: { pkgs: string[]; labels?: string[]; platform?: string; waiting?: string[] };
    response: { ok: boolean; notified?: number };
  };
  /**
   * SERVER route, device token only (NAP-5, DCP-22). The desktop Companion storing its own app list,
   * so a guardian's App controls is current with no browser open on that computer.
   *
   * End-to-end encrypted with the device's own key, exactly as its app-time upload is
   * (`encryptForPush`), so the guardian's client reads it with the code that reads the browser's copy.
   * The row is the token's child's, under the token's device: the body names neither.
   */
  "/companion/apps/inventory": {
    request: { data: { encryptedData: string }; encInfo: { v: number; iv: string; keys: unknown[] } };
    response: { ok: boolean };
  };
  /**
   * SERVER route, device token only. Answers with NO `ruleSet` since DCP-2 (2026-09-13).
   *
   * The server's compile could not read `appPolicy` or `appInventory` (end-to-end encrypted), so
   * its ruleset never held an app block, and Guard replacing its sealed set with it lifted every
   * block (UX-063). A missing `ruleSet` makes Guard keep what it has. An EMPTY ruleset would clear
   * every block, so the server never sends one. Replaced by `/companion/settings/current` (DCP-5).
   */
  "/companion/rules/current": {
    request: { tzOffsetMinutes?: number };
    response: { ruleSet?: CompiledDeviceRuleSet };
  };
  /**
   * SERVER route, device-agent token only (DCP-5). The settings a device compiles its own rules
   * from (D2), with the per-user settings version. The user comes from the token; the body carries
   * only the version the device last applied, and `settings` is omitted when it is unchanged.
   * A device keeps its sealed app blocks whenever `settings.appPolicy` is null.
   */
  "/companion/settings/current": {
    request: DeviceSettingsCurrentRequest;
    response: DeviceSettingsCurrentResponse;
  };
  /**
   * DCP-27: a linked device's sealed app-time report and its pull of the child's other devices' in
   * one call; the child and the device come from the token. DCP-9: a signed-in browser reports its own
   * web time the same way, filed as `web_<clientId>` from its `tsclientid` header.
   */
  "/companion/usage/sync": {
    request: DeviceUsageSyncRequest;
    response: DeviceUsageSyncResponse;
  };
  /**
   * SERVER route (DCP-10): a user's current device settings version, for the user or a guardian over
   * them. Compared with a device's reported `appliedSettingsVersion` to say whether a save arrived.
   */
  "/companion/settings/version": {
    request: { userId?: string };
    response: { version: number };
  };
  /**
   * Ask this user's devices to upload what they have recorded, now.
   *
   * A device buffers its app sessions and posts them on a fifteen-minute cycle, which is the
   * shortest period WorkManager will schedule. A guardian who opens Usage or History ten seconds
   * after their child put the phone down is reading a report that is correct and stale, and the
   * feature reads as broken. This is the nudge that closes that gap: it carries no data either
   * way, only "send what you have".
   *
   * `sent` is how many device tokens it reached, which is NOT how many will answer — a phone that
   * is off, offline or has no Guard on it is counted and will never reply. The caller must not
   * report it as devices heard from.
   */
  "/companion/devices/requestUpload": {
    request: { userId?: string };
    response: { sent: number };
  };
  /**
   * SERVER route, device-agent token only, GET (DCP-8): an SSE stream for the desktop Companion that
   * carries only the content-free `deviceSettingsChanged`, answered with a fetch of
   * `/companion/settings/current`. Returns an event stream, not JSON.
   */
  "/companion/settings/events": { request: {}; response: void }; // SSE endpoint - returns event stream
  /**
   * SERVER route, device-agent token only (HAT-1321): share a folder from this computer. Needs a
   * guardian's approval typed here, and a Plus family. The folder's path never leaves the computer.
   */
  "/companion/deviceFolders/share": {
    request: DeviceFolderShareRequest;
    response: { folderId?: string; refused?: DeviceFolderRefusalReason };
  };
  /**
   * SERVER route, device-agent token only (HAT-1321): the people a folder here can be shared with —
   * the family but the folder's owner (with `folderId`) or the approving admin.
   */
  "/companion/deviceFolders/family": {
    request: { approval: string; folderId?: string };
    /** `current`: with `folderId`, who the folder is shared with now. */
    response: { people?: DeviceFolderPerson[]; current?: DeviceFolderSharing; refused?: DeviceFolderRefusalReason };
  };
  /**
   * SERVER route, device-agent token only (HAT-1321): change who may open a folder here and whether
   * they may add files. `newKey`: someone lost access, so the computer makes a new folder key.
   */
  "/companion/deviceFolders/update": {
    request: DeviceFolderUpdateRequest;
    response: { newKey?: boolean; refused?: DeviceFolderRefusalReason };
  };
  /** SERVER route, device-agent token only (HAT-1321): stop sharing one of this computer's folders. */
  "/companion/deviceFolders/stop": {
    request: { folderId: string };
    response: { stopped: boolean };
  };
  /** SERVER route, device-agent token only (HAT-1321): the folders this computer serves, with everyone's role. */
  "/companion/deviceFolders/mine": {
    request: {};
    response: { folders: DeviceFolderHostView[] };
  };
  /**
   * SERVER route, device-agent token only, GET (HAT-1321): the host's stream of members' sealed
   * frames (`deviceFolderFrame`). Returns an event stream, not JSON.
   */
  "/companion/deviceFolders/events": { request: {}; response: void }; // SSE endpoint - returns event stream
  /**
   * SERVER route, device-agent token only (HAT-1321): the host's sealed answer to one frame, or
   * `refused: true` when the host would not open it.
   */
  "/companion/deviceFolders/answer": {
    request: { frameId: string; replyTo: string; frame?: DeviceFolderSealedFrame; refused?: true };
    response: { accepted: boolean };
  };
  /**
   * SERVER route, device-agent token only (HAT-1321): the host's sealed copies of a folder key, one
   * per person who may open it. The server stores what it cannot open.
   */
  "/companion/deviceFolders/keys": {
    request: { folderId: string; keys: Array<{ userId: string; wrappedKey: string }> };
    response: { stored?: number; refused?: DeviceFolderRefusalReason };
  };
  /** SERVER route (HAT-1321): the device folders this person may open, and whether each computer is on. */
  "/deviceFolder/list": {
    request: {};
    response: { folders: DeviceFolderView[] };
  };
  /**
   * Client-only bgroute (HAT-1321): the device folders this person may open, with whether this device
   * holds each folder's key. The sealed keys stay in the background.
   */
  "/deviceFolder/myList": {
    request: {};
    response: { folders: DeviceFolderListItem[] };
  };
  /**
   * Client-only bgroute (HAT-1321): a direct connection's handshake. The page's WebRTC offer goes to
   * the folder's computer sealed, and its answer comes back opened.
   */
  "/deviceFolder/connect": {
    request: { folderId: string; offer: { type: 'offer'; sdp: string } };
    response:
      | { ok: true; answer: { type: 'answer'; sdp: string } }
      | { ok: false; reason: DeviceFolderSearchRefusal | 'no_direct' };
  };
  /**
   * SERVER route (HAT-1321): the STUN and TURN servers this person's app tries when it connects to
   * a folder's computer. TURN, from Cloudflare, only while the fallback is set up and they are under
   * this month's allowance; `relay` says which. Same checks as a frame: a role on the folder, Plus.
   */
  "/deviceFolder/iceServers": {
    request: { folderId: string };
    response: { iceServers?: DeviceFolderIceServer[]; relay?: DeviceFolderRelayState; refused?: DeviceFolderRefusalReason };
  };
  /** Client-only bgroute (HAT-1321): `/deviceFolder/iceServers` for a page, which holds the connection. */
  "/deviceFolder/myIceServers": {
    request: { folderId: string };
    response: { iceServers: DeviceFolderIceServer[]; relay: DeviceFolderRelayState };
  };
  /** Client-only bgroute (HAT-1321): search one folder on its computer; sealed and opened in the background. */
  "/deviceFolder/search": {
    /** `dir`: a folder inside the shared one ('' the top); with no query, that folder's level (HAT-1338). */
    request: { folderId: string; query?: string; offset?: number; dir?: string; sort?: DeviceFolderSort };
    response: DeviceFolderSearchResult;
  };
  /** Client-only bgroute (HAT-1321): small pictures of up to 8 files, made on the folder's computer. */
  "/deviceFolder/thumbs": {
    request: { folderId: string; paths: string[] };
    /** `later`: not made in time or too many for one answer; ask again (HAT-1373). */
    response: { thumbs: Record<string, string>; later?: string[] };
  };
  /** SERVER route (HAT-1321): one sealed frame to a folder's computer, and its sealed answer. */
  "/deviceFolder/frame": {
    request: DeviceFolderSealedFrame;
    response: { frame?: DeviceFolderSealedFrame; refused?: DeviceFolderRefusalReason };
  };
  /**
   * SERVER route: a parent removes one of a child's devices — disconnect and forget,
   * in that order.
   *
   * One endpoint rather than the client orchestrating a revoke plus four deletes,
   * because the order is the whole guarantee and only the server can hold it. The
   * worst partial failure — rows deleted, credential still live — is a device that
   * vanished from the parent's list and carried on reporting.
   *
   * Idempotent: removing an already-removed device revokes nothing and deletes
   * nothing, and says so rather than failing.
   */
  "/companion/devices/remove": {
    request: { childUserId: string; deviceId: string };
    response: { ok: boolean; revokedSessions: number; deletedRows: number };
  };
  /**
   * A Companion unlinked at the computer, taking itself off the parent's list (CMP-70). Device
   * token only; `approval` is what `/auth/desktopCompanionAuthorize` issued for a parent's PIN at
   * that computer. The child and device come from the token. Same removal as the route above.
   */
  "/companion/devices/removeSelf": {
    request: { approval: string };
    response: { ok: boolean; revokedSessions: number; deletedRows: number };
  };
  /** Client bg route: authorize with the server, then tell Guard to stand down. */
  "/companion/protection/disable": {
    request: {};
    response: { ok: boolean; error?: string };
  };
  /** Client bg route: record the parent's opt-in and open Guard's protection screen. */
  "/companion/protection/enable": {
    request: {};
    response: { ok: boolean; error?: string };
  };
  "/client/widget/status": { request: {}; response: any };
  /** Client bg route, from a page script: the one-time ticket for a Kindredly page it frames over the site (SEC-31). */
  "/client/frame/ticket": {
    request: { ticket: string; purpose: "pageNotes" | "pageChange" | "widget" };
    response: { ok: boolean };
  };
  /** Client bg route, from the framed page: whether it may draw (SEC-31). */
  "/client/frame/redeem": {
    request: { ticket?: string | null; purpose?: string | null };
    response: { ok: boolean; reason?: string; check: "report" | "enforce" };
  };
  /** Client bg route, from a framed page: the page its tab shows, as the browser reports it (SEC-31). */
  "/client/frame/tabPage": {
    request: {};
    response: { url: string | null; title: string | null };
  };
  "/collection/listByUser": {
    request: CollectionListByUserRequest;
    response: ItemInfoView[];
  };
  "/collection/suggest": {
    request: { query?: string; url?: string };
    response: ItemInfoView[];
  };
  /** Client bg route: collections strong enough for the popup to offer unasked. */
  "/collection/suggestConfident": {
    request: { query?: string; url?: string };
    response: Array<
      | { collection: ItemInfoView; collectionId: string; reason: "site"; host: string; count: number }
      | { collection: ItemInfoView; collectionId: string; reason: "name" }
    >;
  };
  "/collection/recent": {
    request: { userId?: string; limit?: number };
    response: ItemInfoView[];
  };
  "/collection/related": {
    request: { collectionId: string };
    response: ItemInfoView[];
  };
  // HAT-1056: library items that fit a collection's name and description, on the device.
  "/collection/findItemsFor": {
    request: { name: string; description?: string | null; excludeCollectionId?: string; limit?: number };
    response: {
      matches: Array<{
        itemId: string;
        name: string;
        url: string | null;
        subType?: string | null;
        collectionNames: string[];
        collectionIds?: string[];
        score: number;
        strong: boolean;
        by: "meaning" | "words";
      }>;
    };
  };
  // HAT-1082: collections to suggest merging into this one, found on the device, for Merge.
  "/collection/mergeSuggestions": {
    request: { collectionId: string };
    response: {
      /** False when too few of this collection's items had a vector to compare what it is about; only shared items count then. */
      compared: boolean;
      /** Best first. `itemCount` is everything directly in it, collections too: what a merge moves. */
      collections: Array<{ collectionId: string; name: string; itemCount: number; inBoth: number }>;
    };
  };
  // HAT-1058: a collection's own items in groups by meaning, on the device, for Split.
  "/collection/splitGroups": {
    request: { collectionId: string };
    response: {
      /** The collection's items that could be grouped: not its collections, archived or hidden ones. */
      total: number;
      /** Largest first, each item most typical first; `name` is '' where no words are shared. */
      groups: Array<{ name: string; items: Array<{ itemId: string; name: string; url: string | null }> }>;
      /** Of `total`, how many fit no group. */
      left: number;
      /** False when the on-device model gave too few of its items a vector: `groups` is empty because nothing was compared. */
      compared: boolean;
    };
  };
  "/collection/create": { request: SaveItemRequest; response: string };
  "/collection/decrypt": {
    request: { collectionId: string; [key: string]: any };
    response: { data: any; encInfo?: any };
  };
  "/collection/encrypt": {
    request: { collectionId: string; [key: string]: any };
    response: { data: any; encInfo?: any };
  };
  "/collection/getItemRelInfo": {
    request: GetItemRelationshipInfoRequest;
    response: ItemRelationshipInfo;
  };
  "/collection/itemDetails/save": {
    request: SaveCollectionItemDetailsRequest;
    response: void;
  };
  "/collection/order/update": {
    request: { collectionId: string; itemOrder?: any; itemIds?: string[] };
    response: void;
  };
  "/collection/removeFromUserLibrary": {
    request: { collectionIds: string[]; fullRemove?: boolean };
    response: void;
  };
  "/collection/addToUserLibrary": {
    request: { collectionIds: string[] };
    response: void;
  };
  "/collection/items": {
    /** localOnly: this device's copy with viewer permissions, never sent to the server (HAT-747). */
    request: { collectionId: string; typeFilter?: string; userId?: string; localOnly?: boolean };
    response: ItemInfoView[];
  };
  "/collection/structure": {
    request: Record<string, never>;
    response: { relations: Array<{ collectionId: string; itemId: string; itemType: string }> };
  };
  "/collection/shareWithFriend": {
    request: { collectionId: string; friendUserId: string; permission: PermissionType };
    response: { success: boolean };
  };
  /**
   * Client-only: the command bar's execution path for gated tools. Handled in the
   * background (AIToolGate via AICommandSurface), never forwarded to the server.
   */
  "/command/runTool": {
    request: { toolId: string; params?: Record<string, unknown>; sessionId: string };
    response: { success: boolean; result?: any; error?: string };
  };
  "/comment/create": {
    request: CreateCommentRequest;
    response: { commentId: string; encInfo?: any };
  };
  "/comment/delete": { request: { commentId: string }; response: void };
  "/comment/list": {
    request: {
      userId?: string;
      refId: string;
      refType: "post" | "item";
      pageInfo?: any;
    };
    response: { records: CommentInfo[]; count: number | null };
  };
  "/content/clearPipelineResults": {
    request: { userId?: string };
    response: void;
  };
  "/content/getBlockPageReason": {
    request: { srcType?: string; srcId?: string; ts?: number; url?: string | null };
    /**
     * `earnAccessRuleId`: the Earn access rule behind an `earn-access-pending` block (HAT-836), and
     * `earnAccessHolds` what it holds, so the page names it in its first frame ("Games are locked").
     * `usageRuleId`: the time limit behind a time block (HAT-972).
     */
    response: { reasonCode: ReasonCode | null; earnAccessRuleId?: string | null; earnAccessHolds?: EarnAccessHold[] | null; usageRuleId?: string | null };
  };
  "/content/getLoggedBlockingEntry": {
    request: { url: string; srcType?: string; srcId?: string; ts?: number };
    response: {
      logs: ActivityLogEntry[];
      targetLog: ActivityLogEntry | null;
    };
  };
  "/content/getLoggedInfoForItemId": { request: any; response: any };
  "/content/getLoggedInfoForLimitRuleId": {
    request: { limitRuleId: string; targetUserId?: string; daysBack?: number };
    response: any;
  };
  "/content/getLoggedInfoForURL": {
    request: { url: string; targetUserId?: string };
    response: any;
  };
  "/content/getPipelineResultsForId": {
    request: { id: string };
    response: any;
  };
  "/content/reclassifyFromPipelineResultId": {
    request: { id: string };
    response: any;
  };
  "/content/getTermDict": { request: { key: string }; response: any };
  "/content/checkAdultUrlSignal": {
    request: { url: string };
    response: any;
  };
  "/content/imageClassify": { request: { images: any }; response: Array<any> };
  "/content/imageClassifier/recoverInjection": {
    request: { url?: string };
    response: { injected: boolean; reason?: string } | any;
  };
  // Dev-only image-classifier perf instrumentation, driven by ImageClassTest.vue.
  "/content/imageClassifyRequestPerf/report": {
    request: any;
    response: { ok: boolean };
  };
  "/content/imageClassifyRequestPerf/get": {
    request: {};
    response: any;
  };
  "/content/imageClassifyRequestPerf/reset": {
    request: {};
    response: any;
  };
  "/content/imageClassifyCache/clear": {
    request: {};
    response: { clearedEntries: number };
  };
  /**
   * Content-script entry point: what the classifier should do on this tab before any
   * image is fetched. Resolved from the sender tab, so the request carries nothing.
   */
  "/content/imageClassifier/bootstrap": {
    request: {};
    response: { mode: string; reason?: string } | any;
  };
  /**
   * Dev-only: the classifier's queue widths, so one page can be measured at several
   * widths without a rebuild. `set` returns the widths as they now stand, so the caller
   * never has to guess how a null or an out-of-range value was clamped.
   */
  "/content/imageClassifyQueueWidths/get": {
    request: {};
    response: ImageClassifyQueueWidths;
  };
  "/content/imageClassifyQueueWidths/set": {
    request: {maxConcurrentFetches?: number | null; maxConcurrentClassifications?: number | null};
    response: ImageClassifyQueueWidths;
  };
  /**
   * Dev-only: the durable verdict cache — what it holds, its kill switch, and a clear.
   * `set` returns the count it cleared alongside the status the clear left behind.
   */
  "/content/imageVerdictCache/status": {
    request: {};
    response: ImageVerdictCacheStatus;
  };
  "/content/imageVerdictCache/set": {
    request: {disabled?: boolean; clear?: boolean};
    response: {cleared: number; status: ImageVerdictCacheStatus};
  };
  /**
   * Client-only: the local image-classification decision-sample buffer (developer
   * tools + page reports). Nothing here leaves the device; upload is a separate,
   * opted-in path.
   */
  "/content/imageClassifySamples/list": {
    request: { limit?: number };
    response: { total: number; samples: any[] };
  };
  "/content/imageClassifySamples/markReported": {
    request: { url?: string };
    response: { imageKeys: string[]; blocked: number; total: number };
  };
  "/content/imageClassifySamples/clear": {
    request: {};
    response: { ok: boolean };
  };
  "/content/imageClassifySkip/get": {
    request: { url: string };
    response: { skip: boolean };
  };
  "/content/imageClassifyRuntimeConfig/get": {
    request: {};
    response: {
      primaryRuntime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateRuntime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateTrafficPercent: number;
      shadowCompare: boolean;
      shadowSamplePercent: number;
    };
  };
  "/content/imageClassifyRuntimeConfig/set": {
    request: {
      primaryRuntime?: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateRuntime?: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateTrafficPercent?: number;
      shadowCompare?: boolean;
      shadowSamplePercent?: number;
    };
    response: {
      primaryRuntime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateRuntime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
      candidateTrafficPercent: number;
      shadowCompare: boolean;
      shadowSamplePercent: number;
    };
  };
  "/content/imageClassifyBenchmark": {
    request: {
      image: string;
      runtimes?: Array<'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw'>;
      iterations?: number;
      nativePayloadModes?: Array<'js-pixels-png-base64' | 'original-base64' | 'js-resized-jpeg-base64' | 'original-base64-trace'>;
      nativeDecodeStrategies?: Array<'bitmap-resize' | 'bitmap-draw' | 'image-decoder'>;
      nativeResizeQualities?: Array<'high' | 'medium' | 'low'>;
      nativeJpegQualities?: number[];
      nativeConcurrencyLevels?: number[];
    };
    response: {
      iterations: number;
      selectedRuntimes: Array<'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw'>;
      selectedNativePayloadModes?: Array<'js-pixels-png-base64' | 'original-base64' | 'js-resized-jpeg-base64' | 'original-base64-trace'>;
      selectedNativeDecodeStrategies?: Array<'bitmap-resize' | 'bitmap-draw' | 'image-decoder'>;
      selectedNativeResizeQualities?: Array<'high' | 'medium' | 'low'>;
      selectedNativeJpegQualities?: number[];
      selectedNativeConcurrencyLevels?: number[];
      availableRuntimes: Array<'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw'>;
      unavailableRuntimes: Array<{ runtime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw'; error: string }>;
      results: Array<{
        runtime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
        variant?: string;
        ok: boolean;
        warmupMs: number | null;
        runsMs: number[];
        avgMs: number | null;
        medianMs: number | null;
        result?: {
          flagged: boolean;
          predictions: Array<{ className: string; probability: number }>;
          error?: string;
          runtimeRequested?: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
          runtimeUsed?: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
          runtimeFallback?: boolean;
          timingsMs?: {
            decode?: number;
            preprocess?: number;
            inference?: number;
            postprocess?: number;
            total?: number;
          };
        };
        error?: string;
      }>;
    };
  };
  "/content/imageClassifyRuntimeAvailability": {
    request: {};
    response: {
      checkedAt: number;
      runtimes: Array<{
        runtime: 'tfjs-nsfw' | 'onnx-nsfw' | 'native-nsfw';
        available: boolean;
        detail: string;
        assetUrl?: string;
      }>;
    };
  };
  "/content/imageClassifyRuntimeDiagnostics": {
    request: {};
    response: {
      checkedAt: number;
      tfjs: {
        activeBackend: string;
        availableBackends: {
          wasm: boolean;
          webgl: boolean;
          cpu: boolean;
        };
        modelLoaded: boolean;
      };
      onnx: {
        executionProviders: string[];
        sessionLoaded: boolean;
        candidateModelUrls: string[];
      };
    };
  };
  "/content/imageClassifyLegacy": {
    request: { images: Array<{ data: string }> };
    response: any;
  };
  "/content/listPipelineResults": {
    request: { userId?: string | null };
    response: PipelineResultsResponse;
  };
  "/content/preblurRegistration/refresh": {
    request: {};
    response: {
      supported: boolean;
      enabled: boolean;
      registered: boolean;
      action: 'registered' | 'unregistered' | 'unchanged' | 'unsupported';
      userId: string | null;
    };
  };
  "/content/performDeepClassification": {
    request: { type: string; info: ClassificationRequestInfo };
    response: any;
  };
  "/content/performDeepMetaCheck": { request: any; response: any };
  "/content/performDocClassification": {
    request: { url: string; text: string };
    response: { success: boolean; error?: string };
  };
  "/content/suggestUrlContent": {
    request: UrlContentSuggestionRequest;
    response: UrlContentSuggestionResponse;
  };
  "/content/classificationPolicy/get": {
    request: {};
    response: {
      enabled: boolean;
      hasPolicy: boolean;
      lastRefreshAt: number | null;
      lastRefreshError: string | null;
      version: string | null;
      updatedAt: string | null;
      domainOverridesCount: number;
    };
  };
  "/content/classificationPolicy/refresh": {
    request: {};
    response: {
      ok: boolean;
      reason?: string;
      hasPolicy: boolean;
      lastRefreshAt: number | null;
      version?: string | null;
      updatedAt?: string | null;
      domainOverridesCount?: number;
    };
  };
  "/content/classificationOverrides/reload": {
    request: {};
    response: { ok: true };
  };
  "/content/familyPolicyRules/list": {
    request: FamilyPolicyRuleListRequest;
    response: FamilyPolicyRuleListResponse;
  };
  "/content/familyPolicyRules/upsert": {
    request: FamilyPolicyRuleUpsertRequest;
    response: FamilyPolicyRuleUpsertResponse;
  };
  "/content/familyPolicyRules/delete": {
    request: FamilyPolicyRuleDeleteRequest;
    response: FamilyPolicyRuleDeleteResponse;
  };
  /**
   * Kinbot's "unblock survev.io" (HAT-627 #8): removes this person's own Blocked-page rules for one
   * site. Throws when there are none; a block shared with others stays, and `sharedBlock` says so.
   */
  "/content/familyPolicyRules/unblockSite": {
    request: { site: string; userId: string };
    response: { removed: number; sharedBlock: boolean };
  };
  /** A guardian's own check of an item under curation review. Encrypted; the server never reads it. */
  "/content/familyCurationChecks/list": {
    request: {};
    response: { checks: StoredFamilyPolicyRule[] };
  };
  "/content/familyCurationChecks/set": {
    request: { publishId: string; note?: string | null };
    response: { ok: boolean; rule?: StoredFamilyPolicyRule; synced?: boolean; syncError?: string | null };
  };
  "/content/familyCurationChecks/clear": {
    request: { publishId: string };
    response: { ok: boolean; deleted: number; syncError?: string | null };
  };
  "/content/familyPolicyBlockRules/sync": {
    request: { patterns?: string[] };
    response: {
      syncedPatterns?: string[];
      added?: string[];
      removed?: string[];
      ok?: boolean;
      success?: boolean;
    } | any;
  };
  /** Correct the classification of several logged visits at once (background route, HAT-271). */
  "/content/fixClassificationForVisits": {
    request: {
      eduValue: EduValue;
      targetUserId?: string | null;
      note?: string;
      visits: Array<{ url: string; startTime: number; endTime?: number | null; pipelineResultId?: string | null }>;
    };
    response: {
      success: boolean;
      error?: string;
      result?: { updatedActivityLogEntries: number; rewroteRemoteActivityRows: number; unsavedRows: number };
    };
  };
  "/content/fixPipelineClassification": {
    request: {
      pipelineResultId?: string | null;
      eduValue: EduValue;
      url?: string;
      startTime?: number;
      endTime?: number;
      monitorId?: string;
      targetUserId?: string | null;
      note?: string;
    };
    response: {
      success: boolean;
      error?: string;
      result?: {
        pipelineResultId: string | null;
        eduValue: EduValue;
        updatedPipeline: boolean;
        updatedActivityLog: boolean;
        updatedActivityLogEntries: number;
        rewroteRemoteActivityRows: number;
      };
    };
  };
  /** Background only (HAT-806): the closer video check's switch, for pages with no extension storage. */
  "/content/videoCloseWatch/get": {
    request: {};
    response: { on: boolean };
  };
  /** Background only (HAT-921): what an HTML file may show the person opening it, by their own filtering. */
  "/content/htmlFileCheck": {
    request: HtmlFileScan;
    response: HtmlFileCheckResult;
  };
  /** Background only (HAT-1477): whether a child may read a book, PDF, note or file's words, by their own filtering. */
  "/content/libraryCheck": {
    request: LibraryCheckRequest;
    response: LibraryCheckResult;
  };
  /**
   * Background only (HAT-806): a video frame cut from a screenshot of the sender's tab and checked like
   * any picture. `null` outside an extension or when the tab is not on screen. The result carries more
   * than this (the decision detail, timings); these are the fields the content script reads.
   */
  "/content/videoFrameFromScreen": {
    request: {
      id: string;
      rect: { x: number; y: number; width: number; height: number };
      devicePixelRatio: number;
      decisionConfig?: { imageAggressionLevel?: 'strict' | 'moderate' | 'relaxed' | 'off'; disableSexyBlocking?: boolean };
    };
    response: {
      id: string;
      flagged: boolean;
      predictions: Array<{ className: string; probability: number }>;
      error?: string;
      undecodable?: boolean;
      unavailable?: boolean;
      pending?: boolean;
    } | null;
  };
  "/content/classificationLab": {
    request: {
      url?: string;
      title?: string;
      extractedText?: string;
      anchorMode?: 'current' | 'baseline' | 'updated' | 'compare';
    };
    response: any;
  };
  "/content/classifyLibraryMetadata": {
    request: {
      maxItems?: number;
      concurrency?: number;
      minScoreToLabel?: number;
      includeItemSamples?: boolean;
    };
    response: {
      ok: true;
      totalItems: number;
      requestedMaxItems: number;
      processed: number;
      skipped: number;
      durationMs: number;
      itemsPerSec: number | null;
      minScoreToLabel: number;
      concurrency: number;
      byLabel: Record<string, number>;
      errors: Array<{ itemId: string; error: string }>;
      samples?: Array<{ itemId: string; title: string; url: string; topLabel: string | null; topScore: number | null }>;
    };
  };
  "/content/savePipelineResults": { request: any; response: any };
  "/content/updateStatus": { request: any; response: any };
  "/data/categories": {
    request: {};
    response: Array<{ id: string; name: string; count?: number }>;
  };
  /** @deprecated Use /data/contentInfo with options.includeClassification instead. Kept for backward compatibility. */
  "/data/classifyContentType": {
    request: { info: { url: string; features?: Record<string, unknown> } };
    response: SourcePriorityClassificationResponse;
  };
  "/data/contentInfo": {
    request: ContentLookupRequest;
    response: ContentLookupResponse;
  };
  "/data/learnedClassifierModel/getActive": {
    request: { kind?: string };
    response: {
      model: {
        version: string;
        kind: string;
        embeddingModelId: string;
        artifact: LearnedClassifierArtifact;
        createdAt: string | null;
      } | null;
    };
  };
  /** The classifier version apps should use (CLS-4); the bundled 'v1' when none was activated. */
  /**
   * The classifier version apps should use. `activated: false` means nothing has been activated on
   * this server: an app keeps the version it ships. Servers before 2026-11-10 leave it out.
   */
  "/data/classifier/active": {
    /** `textModel` (HAT-1436): sent with the first check of each day; servers before it ignore it. */
    request: { textModel?: ClassifierTextModelReport };
    response: { active: ClassifierActiveVersion; activated?: boolean };
  };
  /** One classifier version by id: a saved one, or the bundled 'v1'. */
  "/data/classifier/get": {
    request: { id: string };
    response: { version: ClassifierVersion };
  };
  "/data/siteOverrides/getActive": {
    request: Record<string, never>;
    response: {
      overrides: SiteOverridesEnvelope | null;
    };
  };
  /** @deprecated Use /data/contentInfo with options.includeMetadata instead. Kept for backward compatibility. */
  "/data/meta": { request: { url: string }; response: ItemMeta };
  /** @deprecated Use /data/contentInfo with options.includeResourceInfo instead. Kept for backward compatibility. */
  /**
   * Read full page (HAT-619): the device loads the page in a real browser engine (a background tab
   * in the extension, a sheet in the iPhone app), reads it once its scripts ran, and closes it.
   * Background only; the address never reaches the server.
   */
  "/data/readFullPage": {
    request: { url: string };
    response: {
      status: "read" | "blocked" | "unsupported" | "failed";
      meta?: ItemMeta | null;
      reason?: string | null;
    };
  };
  /**
   * A shared post's own picture, pictures or video, so it can be saved instead of the link
   * (HAT-635). Read on the device from the post's feed; null when it holds none or the site did
   * not answer. Background only.
   */
  "/data/postMedia": {
    request: { url: string };
    response: { media: PostMedia | null };
  };
  "/data/resourceInfo": {
    request: { url: string };
    response: ResourceFetchInfoResponse;
  };
  "/data/podcastFeedLookup": {
    request: PodcastFeedLookupRequest;
    response: PodcastFeedLookupResponse;
  };
  /** Where a short link (`vm.tiktok.com/…`, `t.co/…`) leads, for an item being saved (SMB-4). `url` is null when it could not be followed. */
  "/data/resolveShortLink": {
    request: { url: string };
    response: { url: string | null };
  };
  /** A call an app makes to a checked outside service, such as weather (HAT-629). `notSetUp` when this server has no key for it in production; the host then makes the call the old way. */
  "/data/appService": {
    request: { url: string };
    response: { notSetUp: true } | { status: number; contentType: string; body: string };
  };
  /** A book, film, TV series, album or song by name, for Kinbot's addWork (HAT-794): its own page, picture, summary, and where to read, watch or listen. */
  "/data/findWork": {
    request: FindWorkRequest;
    response: FindWorkResponse;
  };

  "/data/raw": {
    request: { url: string; mediaType?: any };
    response: { base64Data?: string; mimeType?: string };
  };
  "/data/file": {
    request: { url: string; filename?: string };
    response: { data: Buffer | string; contentType: string; filename?: string };
  };
  "/data/metaWithBanner": {
    request: { url: string };
    response: { meta: any | null; image: any | null };
  };
  "/data/text": {
    request: { url: string; options?: any };
    response: { data: any; contentType?: string; status: number };
  };
  "/device/updateInfo": { request: { deviceToken: string }; response: void };

  // Library Health & Recommendations
  "/libraryHealth/analyze": {
    request: {
      forceRefresh?: boolean;
      maxItems?: number;
      duplicateThreshold?: number;
      staleDaysThreshold?: number;
    };
    response: {
      recommendations: any[];
      smartCollections: any[];
      healthScore: any;
      durationMs: number;
      itemsAnalyzed: number;
      errors?: string[];
    };
  };
  "/libraryHealth/getRecommendations": {
    request: { includeAll?: boolean };
    response: { recommendations: any[]; healthScore?: any };
  };
  "/libraryHealth/dismissRecommendation": {
    request: { recommendationId: string };
    response: { success: boolean };
  };
  "/libraryHealth/snoozeRecommendation": {
    request: { recommendationId: string; days: number };
    response: { success: boolean };
  };
  "/libraryHealth/applyRecommendation": {
    request: { recommendationId: string; recommendation?: any };
    response: {
      success: boolean;
      message?: string;
      changed?: number;
      failed?: Array<{ id: string; name: string; error: string }>;
      collectionId?: string;
      collectionName?: string;
    };
  };
  "/libraryHealth/getSmartCollections": {
    request: {};
    response: { smartCollections: any[] };
  };
  "/libraryHealth/getPreferences": {
    request: {};
    response: { preferences: any };
  };
  "/libraryHealth/updatePreferences": {
    request: { preferences: any };
    response: { success: boolean };
  };
  "/libraryHealth/clearCache": {
    request: {};
    response: { success: boolean };
  };
  "/libraryHealth/getStats": {
    request: {};
    response: { stats: any };
  };
  "/libraryHealth/getAnalyzableItems": {
    request: { maxItems?: number };
    response: { items: Array<{ id: string; name: string; url: string; text: string }> };
  };

  "/libraryHealth/listCollections": {
    request: { maxCollections?: number };
    response: { collections: Array<{ id: string; name: string; description: string }> };
  };

  "/libraryHealth/getSimilarCollections": {
    request: {
      sourceCollectionId?: string;
      sourceItemId?: string;
      sourceText?: string;
      sourceLabel?: string;
      method: 'rollup' | 'neighborVote';
      topK?: number;
      minScore?: number;
      maxCollections?: number;
      maxSourceItems?: number;
      neighborTopKPerItem?: number;
      maxItemsToIndex?: number;
    };
    response: {
      method: 'rollup' | 'neighborVote';
      sourceCollectionId?: string;
      sourceItemId?: string;
      sourceLabel?: string;
      results: Array<{
        collectionId: string;
        collectionName: string;
        score: number;
        reason?: string;
        debugTopSupportingItems?: Array<{ itemId: string; score: number }>;
      }>;
      debug?: any;
    };
  };

  "/embedding/batchEmbeddings": { request: any; response: any };
  "/embedding/clearCache": { request: {}; response: { success: boolean } };
  "/embedding/clusterItems": {
    request: {
      items: Array<{ id: string; embedding: number[] }>;
      k?: number;
      maxIterations?: number;
    };
    response: { clusters: any[] };
  };
  "/embedding/configure": { request: any; response: { success: boolean } };
  "/embedding/detectDuplicates": {
    request: {
      itemText: string;
      existingItems: Array<{ id: string; text: string; embedding?: number[] }>;
    };
    response: { duplicates: any[] };
  };
  "/embedding/findSimilar": { request: any; response: any };
  "/embedding/findSimilarItems": {
    request: {
      itemText: string;
      candidateItems: Array<{ id: string; text: string; embedding?: number[] }>;
      topK?: number;
    };
    response: { results: any[] };
  };
  "/embedding/generateEmbedding": { request: any; response: any };
  "/embedding/getStats": { request: {}; response: any };
  "/embedding/suggestCollections": {
    request: {
      itemText: string;
      collections: Array<{ id: string; name: string; description?: string }>;
      topK?: number;
    };
    response: { suggestions: any[] };
  };
  "/embedding/suggestTags": {
    request: {
      itemText: string;
      availableTags: Array<{ tag: string; name: string; description?: string }>;
      topK?: number;
    };
    response: { suggestions: any[] };
  };

  // Dedicated per-item embedding cache (background-only; inference stays in bg).
  "/itemEmbedding/getMany": {
    request: { items: Array<{ itemId: string; text: string }> };
    response: { results: Array<{ itemId: string; embedding: number[] }> };
  };
  "/itemEmbedding/stats": {
    request: {};
    response: { count: number; byModel: Record<string, number>; approxBytes: number };
  };

  // Dedicated per-page activity embedding cache (background-only; local-first, never synced).
  "/activityEmbedding/getBySession": {
    request: { activitySessionId: string };
    response: { results: Array<{ key: string; embedding: number[] }> };
  };
  "/activityEmbedding/stats": {
    request: {};
    response: { count: number; byModel: Record<string, number>; approxBytes: number };
  };

  "/embeddingCache/get": { request: EmbeddingCacheGetRequest; response: EmbeddingCacheGetResponse };
  "/embeddingCache/put": { request: EmbeddingCachePutRequest; response: EmbeddingCachePutResponse };
  "/embeddingCache/stats": { request: EmbeddingCacheStatsRequest; response: EmbeddingCacheStatsResponse };
  "/embeddingCache/clear": { request: EmbeddingCacheClearRequest; response: EmbeddingCacheClearResponse };
  "/encryption/allUserStatuses": {
    request: {};
    response: { userId: string; encStatus: EncStatus }[];
  };
  "/encryption/clearCachedEncValues": {
    request: { userId?: string };
    response: void;
  };
  "/encryption/createAccountBackupKey": { request: any; response: any };
  "/encryption/decrypt": {
    request: { encrypted: any; userId?: string };
    response: { data: any; encInfo?: any };
  };
  "/encryption/decryptCollectionOnly": {
    request: { collectionId: string };
    response: { ok: true };
  };
  "/encryption/enable": {
    request: { password: string; userId?: string };
    response: { cachedUserSecretKeyString: string | null } | EncryptionDisabledResponse;
  };
  /** Encrypts the whole request with the user secret. `null`: no key on this device, or device-only mode. */
  "/encryption/encrypt": {
    request: { data: any; userId?: string };
    response: string | null;
  };
  "/encryption/diagnoseEncInfo": {
    request: {
      encInfo: any | null;
      sample?: { field?: string; value?: unknown } | null;
    };
    response: {
      userEncSetup: boolean;
      encInfo: {
        totalKeys: number;
        missingUnwrappingKeyIds: string[];
        availableUnwrappingKeyIds: string[];
        unwrapSucceededUnwrappingKeyIds?: string[];
        unwrapFailed?: Array<{ unwrappingKeyId: string; error: string }>;
      };
      sample?: { attempted: boolean; ok: boolean; error?: string };
      sampleField?: string | null;
      diagnosis?: { cause: string; message?: string };
    };
  };
  "/encryption/reencryptUsingExistingEncInfo": {
    request: { itemId: string };
    response: { ok: true };
  };
  "/encryption/userLibrary/diagnose": {
    request: { userId: string; forceRefresh?: boolean; sampleSize?: number };
    response: {
      userId: string;
      summary: {
        total: number;
        encrypted: number;
        unencrypted: number;
        staleFlags: number;
        decryptFailed: number;
        decryptableEncrypted: number;
        collections: number;
        nonCollections: number;
      };
      candidates: {
        unencryptedCount: number;
        decryptableEncryptedCount: number;
        decryptFailedCount: number;
      };
      sample: {
        unencrypted: Array<{ itemId: string; type?: string; name?: string; encrypted?: boolean; decrypted?: boolean }>;
        decryptFailed: Array<{ itemId: string; type?: string; name?: string; encrypted?: boolean; decrypted?: boolean }>;
      };
    };
  };
  "/encryption/userLibrary/heal": {
    request: { userId: string; action: 'encryptUnencrypted' | 'reencryptDecryptable'; maxItems?: number };
    response: {
      ok: true;
      action: 'encryptUnencrypted' | 'reencryptDecryptable';
      requestedCandidates: number;
      processed: number;
      successCount?: number;
      failedCount?: number;
      failed?: Array<{ itemId: string; error: string }>;
    };
  };
  "/encryption/rekeyKeepingWrappingKeys": {
    request: { itemId: string };
    response: { ok: boolean; usedWrappingKeyIds?: string[] };
  };
  "/encryption/wipeAndRekey": {
    request: { itemId: string };
    response: { ok: boolean; usedWrappingKeyIds?: string[] };
  };
  /** Makes and saves a new recovery key; read it with `/encryption/getRecoveryKey`. */
  "/encryption/generateRecoveryKey": {
    request: { userId?: string };
    response: void | EncryptionDisabledResponse;
  };
  /** `null` in device-only mode. */
  "/encryption/getKeyBackup": {
    request: { userId?: string };
    response: KeyBackupView | null;
  };
  "/encryption/getKeys": { request: { userId?: string }; response: any };
  /** `null` in device-only mode. */
  "/encryption/getRecoveryKey": {
    request: { userId?: string };
    response: RecoveryKeyView | null;
  };
  "/encryption/keyCopy/remove": {
    request: { userId?: string };
    response: { removed: boolean };
  };
  "/encryption/replaceRecoveryKey": {
    request: { userId?: string };
    response: RecoveryKeyView | EncryptionDisabledResponse;
  };
  "/encryption/listKeys": { request: { userId?: string }; response: any[] };
  "/encryption/listKeysWithStatus": {
    request: { userId?: string };
    response: ListKeysResponse;
  };
  // The handler reads `recoveryKey` and `password` (encryption.bgroute.ts:626); `secretKey` was
  // never a field it looked at, so every real caller failed the typecheck.
  "/encryption/recoverUsingKey": {
    request: { recoveryKey: string; password?: string; userId?: string };
    response: void | EncryptionDisabledResponse;
  };
  "/encryption/removeRecoveryKeyFromServer": { request: RemoveRecoveryKeyFromServerRequest; response: void };
  "/encryption/saveRecoveryKeyOnServer": {
    request: { userId?: string };
    response: void;
  };
  /** With `userId`: shared with that person (`true` when done). Without: shared with everyone who needs it (how many). */
  "/encryption/shareAccountKey": {
    request: { userId?: string };
    response: boolean | number | void;
  };
  /** `{ enabled: false }` in device-only mode. */
  "/encryption/status": {
    request: { userId?: string };
    response: EncStatus | { enabled: false };
  };
  /** `true` when the secret was wrapped. Refused (403) in device-only mode. */
  "/encryption/wrapSecretWithPasskey": {
    request: { prfOutput?: number[]; credentialId: string; discoverablePrfOutput?: number[] };
    response: boolean;
  };
  /** Refused (403) when the passkey does not unlock this device's data, and in device-only mode. */
  "/encryption/unlockWithPasskey": {
    request: { prfOutput: number[] };
    response: { success: true };
  };
  "/feed/getByPostId": {
    request: { postId: string };
    response: UserFeed | null;
  };
  "/feed/list": {
    request: {
      userId?: string;
      pageInfo?: {
        currentPage?: number;
        perPage?: number;
        includeTotalRows?: boolean;
      };
      includeComments?: boolean;
      newOnly?: boolean;
    };
    response: FeedListResponse;
  };
  "/feed/searchPosts": {
    request: {
      userId?: string;
      limit?: number;
      includeComments?: boolean;
      createdAfter?: string;
      cursor?: {
        createdAt: string;
        feedId: string;
      };
    };
    response: FeedListResponse;
  };
  /** The signed-in person's own feed, always: links and words only, for Search (HAT-1539). */
  "/feed/sharedLinks/changes": {
    request: SharedLinksChangesRequest;
    response: SharedLinksChangesResponse;
  };
  "/feed/sharedFeedback/list": {
    request: SharedFeedbackFeedListRequest;
    response: SharedFeedbackFeedListResponse;
  };
  "/feed/sharedFeedback/markSeen": {
    request: SharedFeedbackFeedMarkSeenRequest;
    response: SharedFeedbackFeedMarkSeenResponse;
  };
  "/feed/proxy": { request: { url: string; type?: string }; response: string };
  /**
   * Background-only. Reads and consumes the feed offer the extension's navigation
   * watcher recorded for a tab, when a clicked RSS link was downloaded instead of
   * navigated to.
   */
  "/feed/pendingOffer": {
    request: { tabId?: number };
    response: { feedUrl: string; detectedAt: number } | null;
  };
  "/feed/resolveYouTubeFeedUrl": {
    request: { url: string; meta?: Record<string, any> | null; currentFeedURL?: string | null };
    response: string | null;
  };
  "/feed/removeById": { request: { feedId: string }; response: void };
  "/feed/removePost": {
    request: { userId?: string; postId: string; type: string };
    response: void;
  };
  "/feed/updateReadStatus": {
    request: { postId: string; isRead: boolean; commentIds?: string[] };
    response: void;
  };
  "/feed/updateReadStatusForMultipleEntries": {
    request: { ids: string[]; isRead: boolean };
    response: void;
  };
  "/following/add": {
    request: { userId?: string; refType: string; refId: string };
    response: void;
  };
  "/following/listByUserId": {
    request: { userId: string };
    response: Array<{ userId: string; followedAt: number }>;
  };
  "/following/listWithDetailsByUserId": {
    request: { userId: string };
    response: Array<{
      userId: string;
      username: string;
      displayName?: string;
      followedAt: number;
    }>;
  };
  "/following/remove": {
    request: { userId?: string; refId: string };
    response: void;
  };
  /** Helper AI (HAT-1105), background only: the helpers in your library, or a child's. */
  "/helper/list": {
    request: { userId?: string };
    response: { items: ItemInfoView[] };
  };
  /** Helper AI, background only: view-only with the people it is for, editor with the other adults. */
  "/helper/share": {
    request: { itemId: string; viewerIds?: string[]; editorIds?: string[] };
    response: { shared: number };
  };
  /** Helper AI, background only: one chat as the child saw it, under their key (HAI-10). */
  "/helper/chat/save": {
    request: { helperId: string; sessionId: string; data: unknown };
    response: { saved: true };
  };
  /** Helper AI, background only: a person's chats with a helper, or a child's for their guardian. */
  "/helper/chat/list": {
    request: { helperId: string; ownerId?: string };
    /** `readable` false: this device couldn't decrypt it, and `data` is null. */
    response: { chats: Array<{ key: string; updatedAt: string | null; readable: boolean; data: unknown }> };
  };
  "/helper/chat/delete": {
    request: { helperId: string; sessionId: string; ownerId?: string };
    response: { deleted: true };
  };
  /** Helper AI, background only: a guardian's AI check of one chat, in their own ref state. */
  "/helper/review/save": {
    request: { helperId: string; key: string; data: unknown };
    response: { saved: true };
  };
  "/helper/review/list": {
    request: { helperId: string };
    response: { reviews: Array<{ key: string; updatedAt: string | null; readable: boolean; data: unknown }> };
  };
  "/helper/review/delete": {
    request: { helperId: string; key: string };
    response: { deleted: true };
  };
  /** Helper AI, background only: a family helper's shared chat, under the family's key (HAI-8). */
  "/helper/family/list": {
    request: { helperId: string };
    response: { messages: Array<{ key: string; updatedAt: string | null; readable: boolean; data: unknown }> };
  };
  /** `key` starts with the sender's own id and `_`: the server refuses any other. */
  "/helper/family/post": {
    request: { helperId: string; key: string; data: unknown };
    response: { saved: true };
  };
  /** Your own message, or anyone's as a guardian. */
  "/helper/family/delete": {
    request: { helperId: string; key: string };
    response: { deleted: true };
  };
  /** Helper AI, background only: a child's helper asked their adults a question; they get a notice. */
  "/helper/notifyQuestion": {
    request: {};
    response: { notified: boolean };
  };
  /** Helper AI, background only: a child asked for a helper; their family's adults get a notice. */
  "/helper/notifyAsked": {
    request: {};
    response: { notified: boolean };
  };
  /** Helper AI, background only: one person's progress with a helper, read with their key. */
  "/helper/progress/load": {
    request: { helperId: string; ownerId?: string };
    response: { data: unknown | null };
  };
  /** Helper AI, background only: one person's progress, encrypted with their key whoever writes it. */
  "/helper/progress/save": {
    request: { helperId: string; ownerId?: string; data: unknown };
    response: { saved: true };
  };
  /** Helper AI, background only: the topic check before a child's message, sent to `/ai/helperTopicCheck`. */
  "/helper/topicCheck": {
    request: { system: string; text: string };
    response: { verdict: 'on_topic' | 'off_topic' | 'unsafe' | 'injection' | null };
  };
  "/invite/checkCode": {
    request: { code: string };
    response: { isValidCode: boolean };
  };
  "/invite/create": {
    request: InviteCreateRequest;
    response: { code: string; id: string };
  };
  "/invite/getInfo": {
    request: { code: string };
    response: { email?: string; accountName?: string; valid: boolean };
  };
  /** Sign-up asks whether a family invite is waiting for this email (HAT-537). Google and Apple get
   * the invite itself; an email sign-up only learns one exists, and it is emailed again. */
  "/invite/findForSignup": {
    request: { loginType: string; loginPayload?: Record<string, any> | null; email?: string | null };
    response: { invited: boolean; code?: string; inviterName?: string; inviterEmail?: string; emailed?: boolean };
  };
  /** Whether the caller's own family is empty enough to delete for this invite (HAT-539). */
  "/invite/joinInsteadCheck": {
    request: { code: string };
    response: {
      canJoinInstead: boolean;
      reason: "same-family" | "not-admin" | "other-people" | "paid-plan" | "has-data" | null;
      otherPeople: number;
    };
  };
  /** Deletes the caller's own family, when it is still empty, so they can sign up through the invite. */
  "/invite/joinInstead": {
    request: { code: string };
    response: { code: string };
  };
  "/item/addToCollections": {
    request: {
      itemId: string;
      collectionIds: string[];
      removeCollectionIds?: string[];
      tempAuthToken?: TokenData;
    };
    response: void;
  };
  "/item/archiveUpdate": {
    request: { itemId: string; value: boolean };
    response: void;
  };
  /**
   * Archive or unarchive up to 500 items at once (Library Health → Cleanup). Archive is on the
   * item, so it leaves everyone's library: when archiving, an item other people have is left as
   * it was and listed in `sharedIds` unless `includeShared` is set.
   */
  "/item/archiveMany": {
    request: { itemIds: string[]; value: boolean; includeShared?: boolean };
    response: { changedIds: string[]; sharedIds: string[]; failedIds: string[] };
  };
  "/item/attachment/add": {
    request: {
      itemId: string;
      attachment?: any;
      attachmentInfo?: any;
      encInfo?: any;
      existingFileId?: string;
      /** False when the request that follows nudges the other devices (SYNC-15). Absent nudges. */
      nudge?: boolean;
    };
    response: AttachmentAddResponse;
  };
  "/item/attachment/remove": {
    request: { itemId: string; attachmentId: string };
    response: void;
  };
  "/item/attachment/rename": {
    request: { itemId: string; attachmentId: string; filename: string };
    response: void;
  };
  "/item/createPageSnapshot": {
    request: { itemId: string; snapshot: any };
    response: string;
  };
  "/item/decryptItems": {
    request: { itemIds?: string[] };
    response: { data: any; encInfo?: any };
  };
  "/item/delete": {
    request: { itemId: string; deleteChildren?: boolean };
    response: void;
  };
  "/item/encryptItems": {
    request: { itemIds?: string[]; userId?: string };
    response: { data: any; encInfo?: any };
  };
  "/item/feedback/value/update": {
    request: { itemId: string; attr: string; value: any };
    response: void;
  };
  "/item/infoById": {
    request: {
      itemId: string;
      targetUserId?: string;
      detailsOnly?: boolean;
      includeUserPermissions?: boolean;
      includeFeedback?: boolean;
    };
    response: ItemInfoView;
  };
  "/item/familyPolicy/imageApproval/get": {
    request: ItemImageApprovalGetRequest;
    response: ItemImageApprovalGetResponse;
  };
  "/item/familyPolicy/imageApproval/set": {
    request: ItemImageApprovalSetRequest;
    response: ItemImageApprovalSetResponse;
  };
  "/item/familyPolicy/imageApproval/listByIds": {
    request: ItemImageApprovalListByIdsRequest;
    response: ItemImageApprovalListByIdsResponse;
  };

  "/item/listByIds": {
    request: {
      userId?: string;
      ids: string[];
      includeUserPermissions?: boolean;
      includeFeedback?: boolean;
      /** Only what this device holds; ids it lacks are left out instead of fetched. */
      localOnly?: boolean;
    };
    response: ItemInfoView[];
  };
  "/item/listAll": {
    request: {
      userId?: string;
      ids?: string[];
      includeUserPermissions?: boolean;
      includeFeedback?: boolean;
    };
    response: ItemInfoView[];
  };
  "/item/findByAttribute": {
    request: { key: string; value: string };
    response: ItemInfoView[];
  };
  "/item/listWithFeedback": {
    request: ListItemsWithFeedbackRequest;
    response: ItemInfoView[];
  };
  "/collection/listByIds": {
    request: CollectionListByIdsRequest;
    response: ItemInfoView[];
  };

  "/library/root": {
    request: ListLibraryRootRequest;
    response: ItemInfoView[];
  };
  "/library/archived": {
    request: GetArchivedItemsRequest;
    response: ItemInfoView[];
  };
  /** Archive search (HAT-884): the ids of every archived item in this person's library. */
  "/library/archivedIds": {
    request: { userId?: string };
    response: { itemIds: string[] };
  };
  /** Archived items by id, at most 500 at once, with the permission checks a sync page has. */
  "/library/archivedByIds": {
    request: { userId?: string; itemIds: string[] };
    response: ItemInfoView[];
  };
  "/library/hidden": {
    request: GetHiddenItemsRequest;
    response: ItemInfoView[];
  };
  "/library/uncategorized": {
    request: GetUncategorizedItemsRequest;
    response: ItemInfoView[];
  };
  "/item/listSharedWithUser": {
    request: ListSharedWithUserRequest;
    response: ItemInfoView[];
  };
  "/item/notInLibrary/list": {
    request: { userId?: string; limit?: number; countOnly?: boolean };
    response: { items: ItemInfoView[]; total: number };
  };
  "/item/notInLibrary/remove": {
    request: { itemIds: string[] };
    response: { removed: string[]; refused: string[] };
  };
  "/item/listRecentAccessibleByUser": {
    request: ListRecentAccessibleByUserRequest;
    response: ItemInfoView[];
  };
  "/item/listSharedByUser": {
    request: ListSharedByUserRequest;
    response: ItemInfoView[];
  };

  "/item/matchesForPubIds": {
    request: { pubIds: string[]; userId?: string };
    response: Array<{ pubId: string; item: ItemInfoView }>;
  };
  "/item/matchesForURLs": {
    request: { urls: string[]; userId?: string };
    response: Array<{ url: string; item: ItemInfoView }>;
  };
  "/item/matchForPublished": {
    request: { itemId: string };
    response: ItemInfoView | null;
  };
  "/item/meta/refreshWithIds": {
    request: { itemIds?: string[]; force?: boolean; updateSubType?: boolean };
    response: MetadataResponse;
  };
  "/item/meta/saveRefreshed": {
    request: { itemId: string; meta: ItemMeta };
    response: boolean;
  };
  "/item/parents/bychildid": {
    request: { itemId: string; userId?: string; includePath?: boolean };
    response: ItemInfoView[];
  };
  "/item/pathtree": {
    request: { itemId: string; userId?: string };
    response: PathTreeNode[];
  };
  "/item/permissions/list": {
    request: { itemId: string; userId?: string };
    response: PermissionWithUser[];
  };
  "/item/permissions/update": {
    request: { itemId: string; userId: string; permission: PermissionType };
    response: void;
  };
  "/item/permissions/remove": {
    request: { itemId: string; userId: string };
    response: void;
  };
  "/item/permissionsAndReactions/list": {
    request: { itemId: string; userId?: string };
    response: { permissions: PermissionWithUser[]; reactions: ItemReaction[] };
  };
  "/item/reactions/list": {
    request: { itemId: string; userId?: string };
    response: SharedItemReactionView[];
  };
  "/item/query": { request: ItemQueryRequest; response: ItemQueryResponse };
  "/item/cleanupCandidates": {
    request: LibraryCleanupCandidatesRequest;
    response: LibraryCleanupCandidatesResponse;
  };
  "/item/duplicates/candidates": {
    request: LibraryDuplicateCandidatesRequest;
    response: LibraryDuplicateCandidatesResponse;
  };
  "/item/duplicates/merge": {
    request: MergeLibraryDuplicatesRequest;
    response: MergeLibraryDuplicatesResponse;
  };
  "/item/readLaterFeed": {
    request: ReadLaterFeedRequest;
    response: ItemInfoView[];
  };
  /**
   * Local lookup — items assigned any of `kinds` (bg handler only). `kinds` is an
   * encrypted column, so the server can never answer this.
   */
  "/item/listByKinds": {
    request: { kinds: string[]; limit?: number };
    response: ItemInfoView[];
  };
  /** Local lookup — app-kind-tagged items plus library Kindredly apps (bg handler only). */
  "/item/listLibraryApps": {
    request: { kinds: string[] };
    response: ItemInfoView[];
  };
  /**
   * Item counts bucketed along one browse axis, for the Library's browse grids.
   * Local index only (bg handler); keyed by the raw facet key, never a display label.
   */
  "/item/facetCounts": {
    request: { dimension: "type" | "usage" | "status"; inSpace?: boolean };
    response: Record<string, number>;
  };
  "/item/rediscover": {
    request: RediscoverQueueRequest;
    response: ItemInfoView[];
  };
  "/item/quickbar/update": { request: { itemId: string }; response: void };
  "/item/removeFromParent": {
    request: { itemId: string; collectionId: string };
    response: void;
  };
  "/item/save": {
    request: SaveItemRequest;
    response: SaveItemResponse;
  };
  "/post/attachment/saveToLibrary": {
    request: SavePostAttachmentToLibraryRequest;
    response: SavePostAttachmentToLibraryResponse;
  };
  "/item/localLibrary/summary": {
    request: { includeRestricted?: boolean };
    response: any;
  };
  // HAT-1437: a Device Only Mode library still on this device, read by an admin signed in to an
  // account so the page can copy it in, then removed item by item once copied. Device only.
  "/item/localLibrary/read": {
    request: Record<string, never>;
    response: {
      items: Array<Record<string, any> & {
        itemId: string;
        details: Record<string, any>;
        collectionRelations: Array<{ collectionId: string; order: number | null; details?: Record<string, any> }>;
      }>;
      pictureTypes: Record<string, string>;
    };
  };
  "/item/localLibrary/file": {
    request: { fileId: string };
    response: { fileType: string; data: string };
  };
  "/item/localLibrary/removeCopied": {
    request: { itemIds: string[] };
    response: { removedItems: number; removedFiles: number };
  };
  "/item/banner/localize": {
    request: { itemId: string };
    response: { queued: boolean };
  };
  "/item/setUserPermission": {
    request: { itemId: string; permission: PermissionType };
    response: void;
  };
  "/item/shareWithUsers": {
    request: {
      itemId: string;
      userIds: string[];
      permission: PermissionType;
      notInLibrary?: boolean;
      forceViewerForCrossAccount?: boolean;
      /** Something else tells them, such as the post it is in. */
      skipNotification?: boolean;
      /** A post gives it, so taking a friend off the post takes it back (CRF-15). */
      viaPost?: boolean;
    };
    response: { shared: number; users: string[] };
  };
  "/item/shareWithFriend": {
    request: { itemId: string; friendUserId: string; permission: PermissionType };
    response: { success: boolean };
  };
  "/item/similar/byURL": {
    request: { url: string; itemId?: string; targetUserId?: string };
    response: ItemInfoViewWithSearchFields[];
  };
  "/item/savedState/byURL": {
    request: { url: string };
    /**
     * `notes`: the person's own page notes about the page, for the notes dot (PGN-8). `openNotes`:
     * the phone's Save page asked to open notes on this page (PGN-7), once; `openNoteId` the note.
     * `openPageChange`: a phone's Save page, settings, Kinbot or the MCP asked for Change this page on
     * this site (HAT-1232); `pageChangeRequest` is what to change, filled in (HAT-1235).
     */
    response: { saved: boolean; itemId: string | null; notes: number; openNotes?: boolean; openNoteId?: string | null; openPageChange?: boolean; pageChangeRequest?: string };
  };
  /**
   * The signed-in person's own notes about a page (Page notes, PGN-2). Background route: notes are
   * encrypted, and the page-to-note lookup lives on the device.
   */
  "/pageNotes/forUrl": {
    request: { url: string };
    response: PageNotesForUrl;
  };
  /** Start a page note, or save the text of one. The note never claims the page (background route). */
  "/pageNotes/save": {
    request: PageNoteSaveRequest;
    response: PageNoteSaveResult;
  };
  /**
   * The person's notes this page can be added to (HAT-926, Add to a note): their own, newest
   * first, not already about the page, and without links; `withLinks` counts the ones left out for
   * their links. Background route.
   */
  "/pageNotes/choices": {
    request: { url: string };
    response: { notes: PageNoteSummary[]; withLinks: number };
  };
  /**
   * The page note the person wrote in last, when that was today and this page can be added to it
   * (HAT-1059, PGN-15): Take notes on a page with no notes carries on in it. Background route.
   */
  "/pageNotes/carryOn": {
    request: { url: string };
    response: { note: PageNoteSummary | null };
  };
  /**
   * Every page the person has their own notes about, as page keys (`pageNoteKey`): the amber dot on
   * feed cards (PGN-21). Read from the device's page-note index. Background route.
   */
  "/pageNotes/pages": {
    request: {};
    response: { keys: string[] };
  };
  /** A page note's whole text, for the iPhone's notes sheet (PGN-6). Background route. */
  "/pageNotes/read": {
    request: { itemId: string };
    response: PageNoteReadResult;
  };
  /**
   * The phone's Save page asks for notes on its page (PGN-7): the browser opens them when it is
   * back on that page, through `/item/savedState/byURL`'s `openNotes`, and then says `opened`,
   * which uses the request up. Background route.
   */
  "/pageNotes/openOnPage": {
    request: { url: string; itemId?: string | null; opened?: boolean };
    response: { ok: boolean };
  };
  /**
   * The signed-in person's reminder that covers this page, if any (PGN-9). Background route: the
   * page script asks it with the channel the page names.
   */
  "/pageNotes/reminderFor": {
    request: { url: string; channelIds?: string[] };
    response: { reminder: PageNoteReminder | null };
  };
  "/item/addToUserLibrary": {
    request: AddItemToUserLibraryRequest;
    response: void;
  };
  "/item/removeFromUserLibrary": {
    request: RemoveItemFromUserLibraryRequest;
    response: void;
  };
  "/item/transferOwnership": {
    request: { itemId: string; userId: string };
    response: void;
  };
  "/item/update": { request: UpdateItemRequest; response: UpdateItemResponse };
  "/item/notifyAddedToCollections": {
    request: {
      itemId: string;
      /** Only collections the item is already in are notified; the rest are ignored. */
      collectionIds: string[];
    };
    response: void;
  };
  "/item/updateParents": {
    request: {
      itemId: string;
      collectionIds: string[];
      removeMissingCollections?: boolean;
      /** Tell the other people on those collections. Off unless the adder says so. */
      notifyOthers?: boolean;
    };
    response: void;
  };
  "/item/updatePermissions": {
    request: { itemId: string; permissionUpdates: any };
    response: { success: boolean; updated: number };
  };
  "/item/userPermissionLookup": {
    request: { tempAuthToken?: TokenData; targetUserId?: string };
    response: {
      permission: PermissionType;
      direct: boolean;
      inheritedFrom?: string[];
    };
  };
  "/item/findWithPublishId": {
    request: { publishId: string; publishIdBlindKey?: string; targetUserId?: string };
    response: ItemInfoView[];
  };
  "/items/match": {
    request: GetRankedMatchesForURLRequest;
    response: MatchResult[];
  };
  "/localstore/lookupMetaTemp": {
    request: { id: string };
    response: { id: string; data: any; timestamp?: number } | null;
  };
  "/localstore/reset": { request: {}; response: { success: boolean } };
  "/localstore/saveMetaTemp": { request: SaveMetaTempRequest; response: void };
  "/native/speechStart": {
    request: { lang?: string; onDevice?: boolean; keepAlive?: boolean };
    response: { success: boolean; message?: string };
  };
  "/native/speechStop": { request: {}; response: { success: boolean } };
  "/nativeClientCheck": { request: {}; response: { success: boolean } };
  "/nativeMessage": {
    request: { type: string; data?: any };
    response: { success: boolean; message: string };
  };
  "/nativeDesktopStatus": {
    request: {};
    response: { success: boolean; bridge?: DesktopBridgeStatus; data?: any; error?: string };
  };
  "/nativeDesktopBridgeState": {
    request: {};
    response: { success: boolean; bridge: DesktopBridgeStatus };
  };
  "/nativeDesktopOpenControls": {
    request: {};
    response: { success: boolean; type?: string; error?: string };
  };
  /** Ask the Companion to quit and reopen the browsers still waiting on a restart. */
  "/nativeDesktopRelaunchBrowsers": {
    request: { entryIds?: string[] };
    response: {
      success: boolean;
      type?: string;
      data?: { relaunched?: string[]; failed?: { browserAppName: string; error: string }[] };
      error?: string;
    };
  };
  "/nativeDesktopLockdown": {
    request: {
      action: 'apply' | 'remove';
      grant: { expAtSec: number; overrideUserId?: string };
      extensionId?: string;
      updateUrl?: string;
    };
    response: { success: boolean; data?: any; error?: string };
  };
  "/nativeDesktopSetCheckup": {
    request: {
      audience?: string;
      firstRunDismissedAt?: string;
      /** Keyed by check id; the value is a `CheckupDisposition`, carried opaquely. */
      dispositions?: Record<string, unknown>;
    };
    response: { success: boolean; error?: string };
  };
  "/nativeDesktopAuthorizeChallenge": {
    request: {
      challengeId: string;
      grant: { expAtSec: number; overrideUserId?: string };
    };
    response: { success: boolean; data?: any; error?: string };
  };
  "/plans/list": {
    request: {};
    response: Array<{
      id: string;
      name: string;
      price: number;
      features: string[];
    }>;
  };
  "/plugin/list": {
    request: { userId?: string };
    response: PluginListResponse;
  };
  "/post/create": {
    request: CreatePostRequest;
    response: CreatePostResponse;
  };
  "/post/createGrouped": {
    request: CreateGroupedPostRequest;
    response: CreateGroupedPostResponse;
  };
  "/post/listByShareGroup": {
    request: ListByShareGroupRequest;
    response: Post[];
  };
  "/post/readReceipt/mark": {
    request: PostReadReceiptMarkRequest;
    response: PostReadReceiptMarkResponse;
  };
  "/post/readReceipt/list": {
    request: PostReadReceiptListRequest;
    response: PostReadReceiptListResponse;
  };
  "/post/delete": { request: { postId: string }; response: void };
  "/post/list": {
    request: { userId?: string; pageInfo?: any };
    response: Post[];
  };
  "/post/updateSharedWith": {
    request: { postId: string; sharedWith: string[] };
    response: void;
  };
  "/post/updateEncInfo": {
    request: UpdatePostEncInfoRequest;
    response: void;
  };
  "/pubfile/get": {
    request: { fileId?: string; pubId?: string; filename?: string };
    // Base64 file bytes. Published files are stored plaintext, so callers writing them into a
    // library item must supply the item's encInfo on upload to get them encrypted at rest.
    response: string;
  };
  "/published/collectionItemFeed": {
    request: { itemId: string };
    response: PublishedFeedItem[];
  };
  "/published/collectionsByUser": {
    request: {
      userId?: string;
      publicId?: string;
      viewAsUserId?: string;
      includeAll?: boolean;
    };
    response: Array<{ id: string; title: string; itemCount?: number }>;
  };
  "/published/countView": { request: { itemId: string }; response: void };
  "/published/filteredSearch": {
    request: { searchData?: any; pageInfo?: any };
    response: { rows: Published[]; moreAvailable: boolean };
  };
  "/published/categoryCoverage": {
    request: Record<string, never>;
    response: PublishedCategoryCoverageResponse;
  };
  "/content/bundle/recommend": {
    request: RecommendContentBundlesRequest;
    response: RecommendContentBundlesResponse;
  };
  /**
   * Kindredly's default collections for Block page customization and each chosen published
   * collection's pictures and notes (HAT-1268). Public: the same for everyone, signed in or not.
   * `defaults` is null when nothing is chosen, and on a server with no admin page.
   */
  "/blockPage/defaults": {
    request: {};
    response: BlockPageDefaultsForDevices;
  };
  "/setup/catalog/get": {
    request: GetSetupCatalogRequest;
    response: GetSetupCatalogResponse;
  };
  // Auth-optional: the puzzle app is `requiresLogin: false`, so guests must be able to read it.
  "/thinkingPuzzles/catalog": {
    request: ThinkingPuzzlesCatalogRequest;
    response: ThinkingPuzzlesCatalogResponse;
  };
  "/published/flag": {
    /**
     * A report of a catalog item. `reason` is a CATALOG_REPORT_REASONS code. `details.flagReason`
     * and `details.flagComment` are still read from older clients; who is reporting comes from the
     * session, never from the request.
     */
    request: { itemId: string; reason?: string; comment?: string | null; details?: Record<string, any> };
    /** `underReview`: the item is out of recommendations until a curator finishes the review. */
    response: { reviewOpen: boolean; underReview: boolean; alreadyReported: boolean };
  };
  "/published/get": {
    request: { itemId: string };
    response: PublishedInfoView;
  };
  "/published/getGalleryGroupAndItems": {
    // `limit` caps a collection group's items (default 12).
    request: { groupId: string; dbId?: string; limit?: number };
    response: { group: GalleryGroup; items: any[]; moreAvailable?: boolean };
  };
  "/published/curationQueue": {
    request: {};
    response: CurationQueueEntry[];
  };
  // Curator workspace (docs/trackers/curator-workspace-tracker.md): curators, not admins, on /curate.
  "/published/curate/history": {
    request: { itemId: string };
    response: CuratorItemHistoryResponse;
  };
  "/published/curate/archive": {
    request: { itemId: string };
    response: { archivedAt: string };
  };
  "/published/curate/restore": {
    request: { itemId: string };
    response: void;
  };
  /** Only an archived item can be deleted (founder, 2026-10-30). */
  "/published/curate/delete": {
    request: { itemId: string };
    response: void;
  };
  "/published/curate/setBlocked": {
    request: { itemId: string; blocked: boolean; message?: string | null };
    response: void;
  };
  "/published/curate/changeType": {
    request: { itemId: string; type: string; subType?: string | null };
    response: void;
  };
  "/published/curate/addLinks": {
    request: { urls: string[] };
    response: CuratorAddLinksResponse;
  };
  "/published/curate/approve": {
    request: { itemIds: string[] };
    response: CuratorApproveResponse;
  };
  /** 'waiting': Kindredly's own items added and not yet published; 'archived': what curators archived. */
  "/published/curate/list": {
    request: { which: 'waiting' | 'archived' };
    response: CuratorListEntry[];
  };
  /** Body, feeds and other addresses; a family's body stays theirs. Name, picture and topics go through `/published/info/update`. */
  "/published/curate/updateContent": {
    request: { itemId: string; textContent?: string; feeds?: ItemFeed[]; additionalLinks?: AdditionalLink[] };
    response: void;
  };
  /** A content-loader manifest, read without writing anything (CWS-6). */
  "/published/curate/manifestPreview": {
    request: { manifestText: string };
    response: CuratorManifestPreviewResponse;
  };
  /** Adds the previewed rows unpublished, waiting in the queue; never publishes and never changes a family's item. */
  "/published/curate/manifestImport": {
    request: { manifestText: string; manifestHash: string };
    response: CuratorManifestImportResponse;
  };
  // Curation review (docs/specs/curation-review.md). `listForItem` is public; the rest are curators only.
  "/curationReview/listForItem": {
    request: { itemId: string };
    response: CurationReviewListForItemResponse;
  };
  "/curationReview/queue": {
    request: {};
    response: CurationReviewQueueEntry[];
  };
  "/curationReview/getForCurator": {
    /** `ensureOpen`: open a review now if none is open, so the curator can start one. */
    request: { itemId: string; ensureOpen?: boolean };
    response: CurationReviewForCuratorResponse;
  };
  "/curationReview/saveDraft": {
    request: CurationReviewSaveRequest;
    response: { version: number };
  };
  "/curationReview/finalize": {
    request: CurationReviewSaveRequest;
    response: CurationReviewCuratorView;
  };
  "/curationReview/screenshot/upload": {
    /** A PNG, JPEG or WebP data URL, at most 2 MB. Returns the public image filename to attach to a check. */
    request: { reviewId: string; imageData: string };
    response: { filename: string };
  };
  /** Pending changes an AI proposed, one per item, oldest first. Curators only. */
  "/curationProposal/queue": {
    request: {};
    response: CurationProposalQueueEntry[];
  };
  "/curationProposal/apply": {
    request: CurationProposalApplyRequest;
    response: CurationProposalApplyResponse;
  };
  "/curationProposal/remove": {
    request: { proposalId: string };
    response: { ok: true };
  };
  "/curationProposal/reject": {
    request: { proposalId: string; note?: string | null };
    response: { ok: true };
  };
  /**
   * The curation MCP endpoint (docs/guides/curation-agent-mcp.md): one JSON-RPC message or a batch,
   * stateless. Takes an agent key (`kag_…`), never a JWT. A batch of only notifications gets 202.
   */
  "/agent/mcp/curation": {
    request: McpJsonRpcMessage | McpJsonRpcMessage[];
    response: McpJsonRpcResponse | McpJsonRpcResponse[];
  };
  /**
   * The classifier MCP endpoint (CLS-9, docs/guides/classifier-synth-mcp.md): weak spots, the key's
   * batches, and send_batch. Takes an agent key made for synthetic pages, never a JWT.
   */
  "/agent/mcp/classifier": {
    request: McpJsonRpcMessage | McpJsonRpcMessage[];
    response: McpJsonRpcResponse | McpJsonRpcResponse[];
  };
  /**
   * The classifier versions MCP endpoint (HAT-1111, docs/guides/classifier-versions-mcp.md): list, save,
   * score and activate versions, under the same drop test as the admin page. Takes an agent key made
   * for classifier versions, never a JWT.
   */
  "/agent/mcp/classifier-versions": {
    request: McpJsonRpcMessage | McpJsonRpcMessage[];
    response: McpJsonRpcResponse | McpJsonRpcResponse[];
  };
  /**
   * Connected AI apps (HAT-616, docs/proposals/connected-ai-apps.md). The settings page reads this;
   * the relay checks the same conditions on every call.
   */
  "/mcpRelay/status": {
    request: {};
    response: McpRelayStatus;
  };
  /** The family switch. An adult only; turning it on needs Kindredly's grant and Family AI On. */
  "/mcpRelay/setEnabled": {
    request: { enabled: boolean };
    response: McpRelayStatus;
  };
  "/mcpRelay/connections/list": {
    request: {};
    response: McpRelayConnectionView[];
  };
  /** A URL connection for an AI app that takes a bearer token. The token is returned once. */
  "/mcpRelay/connections/create": {
    request: { clientName: string };
    response: { connection: McpRelayConnectionView; token: string };
  };
  "/mcpRelay/connections/remove": {
    request: { connectionId: string };
    response: { removed: boolean };
  };
  /**
   * One Kindredly answers an AI app at a time (HAT-814). The AI apps answering on the Kindredly
   * making this request, or asking for Agree; the bar at the top of Kindredly reads it.
   */
  "/mcpRelay/session/state": {
    /** front: Kindredly was just opened or brought to the front here, so it is the one used last. */
    request: { front?: boolean };
    response: McpRelaySessionView[];
  };
  /**
   * Agree: the Kindredly making this request answers the AI app. `grant` (HAT-1506): this Agree
   * allows the AI app until Remove. A Kindredly older than that sends none, and its Agree lasts as
   * its own bar says.
   */
  "/mcpRelay/session/agree": {
    request: { connectionId: string; grant?: boolean };
    response: { agreed: boolean };
  };
  "/mcpRelay/session/deny": {
    request: { connectionId: string };
    response: { denied: boolean };
  };
  /** Disconnect: the AI app's next call asks again. */
  "/mcpRelay/session/end": {
    request: { connectionId: string };
    response: { ended: boolean };
  };
  /** The answering device hands back one call's result. */
  "/mcpRelay/reply": {
    request: McpRelayReplyRequest;
    response: { accepted: boolean };
  };
  /**
   * The relay's MCP endpoint for a URL connection: one JSON-RPC message or a batch, stateless.
   * Takes the connection's token (`kmr_…`), never a JWT. Answers nothing itself: every tool list and
   * tool call goes to one of the adult's open devices.
   */
  "/mcpRelay/mcp": {
    request: McpJsonRpcMessage | McpJsonRpcMessage[];
    response: McpJsonRpcResponse | McpJsonRpcResponse[];
  };
  /**
   * An AI app asking an adult's permission (HAT-690). The device answering the AI app creates the
   * request with what is asked encrypted; any of the adult's devices lists and decides it; the asking
   * call reads its status and takes the approval once.
   */
  "/mcpPermission/create": {
    request: { blob: string; argsHash: string };
    response: { _id: string };
  };
  "/mcpPermission/list": {
    request: {};
    response: McpPermissionRequestView[];
  };
  "/mcpPermission/decide": {
    request: { requestId: string; approved: boolean };
    response: { decided: boolean };
  };
  "/mcpPermission/status": {
    request: { requestId: string };
    response: { status: McpPermissionStatus };
  };
  "/mcpPermission/take": {
    request: { argsHash: string };
    response: { approved: boolean };
  };
  /**
   * A file an AI app sends by link (HAT-964). The device answering the AI app makes the link, with
   * what the file is for encrypted; the AI app's code sends the bytes to `/mcpRelay/upload?t=…`
   * (no JWT: the link is the credential), or the person opens it and picks the file on the
   * `/connect/upload` page. A Kindredly of the adult takes a sent file once, files it, and finishes.
   */
  "/mcpUpload/create": {
    request: { blob: string };
    response: { _id: string; url: string; expiresAt: string };
  };
  /** The page the person opened the link on. Null for a link that is wrong, expired or not theirs. */
  "/mcpUpload/open": {
    request: { token: string };
    response: McpUploadView | null;
  };
  "/mcpUpload/list": {
    request: {};
    response: McpUploadView[];
  };
  "/mcpUpload/claim": {
    request: { uploadId: string };
    response: McpUploadClaim | null;
  };
  "/mcpUpload/finish": {
    request: { uploadId: string; added: boolean };
    response: { finished: boolean };
  };
  /** The upload link itself: the bytes as the body, `t` the link's token. Not called by a client. */
  "/mcpRelay/upload": {
    request: { t: string };
    response: { status: McpUploadStatus; message: string };
  };
  "/deviceUnlock/create": {
    request: { publicKey: string; deviceLabel?: string };
    response: { _id: string; pickupToken: string; expiresAt: string };
  };
  "/deviceUnlock/list": {
    request: {};
    response: DeviceUnlockRequestView[];
  };
  "/deviceUnlock/approve": {
    request: { requestId: string; wrappedKey: string };
    response: { approved: boolean };
  };
  "/deviceUnlock/deny": {
    request: { requestId: string };
    response: { denied: boolean };
  };
  "/deviceUnlock/take": {
    request: { requestId: string; pickupToken: string };
    response: { status: DeviceUnlockStatus; wrappedKey?: string };
  };
  "/deviceUnlock/cancel": {
    request: { requestId: string; pickupToken: string };
    response: { cancelled: boolean };
  };
  "/deviceApproval/start": {
    request: {};
    response: { requestId: string; publicKey: string; words: string[]; expiresAt: string };
  };
  "/deviceApproval/scanned": {
    request: { requestId: string; publicKey: string };
    response: { deviceLabel: string; createdAt: string };
  };
  "/deviceApproval/check": {
    request: { requestId: string };
    response: { status: 'waiting' | 'opened' | 'denied' | 'expired' | 'failed' };
  };
  "/deviceApproval/cancel": {
    request: {};
    response: { cancelled: boolean };
  };
  "/deviceApproval/list": {
    request: {};
    response: Array<{ _id: string; deviceLabel: string; createdAt: string; words: string[] }>;
  };
  "/deviceApproval/approve": {
    request: { requestId: string };
    response: { approved: boolean };
  };
  "/deviceApproval/deny": {
    request: { requestId: string };
    response: { denied: boolean };
  };
  /**
   * End-to-end encrypted connection (MCP-16): a device starts pairing with its public key and gets
   * the first half of the pairing code; the second half (the pair secret) never reaches the server.
   */
  "/mcpRelay/pairing/start": {
    request: { extPub: string };
    response: { connectionId: string; redeemToken: string };
  };
  /** Called by the program an AI app runs, with the first half of the pairing code. No sign-in. */
  "/mcpRelay/pairing/redeem": {
    request: { redeemToken: string; shimPub: string; clientName?: string };
    response: McpRelayPairingRedeemed;
  };
  /** The pairing device waits for the program's public key here. */
  "/mcpRelay/pairing/status": {
    request: { connectionId: string };
    response: { shimPub: string | null };
  };
  /** The device stores the channel key encrypted with the adult's own secret key. */
  "/mcpRelay/pairing/finish": {
    request: { connectionId: string; wrappedKey: string };
    response: { finished: boolean };
  };
  /** Any of the adult's devices reads the encrypted channel key, to open a sealed call. */
  "/mcpRelay/connections/key": {
    request: { connectionId: string };
    response: { wrappedKey: string | null };
  };
  /**
   * Background only (never the server): start pairing on this device. Returns the whole pairing code
   * to show, `<redeemToken>.<pairSecret>`; the pair secret never leaves the device otherwise.
   */
  "/mcpRelayDevice/pairStart": {
    request: {};
    response: { connectionId: string; code: string };
  };
  /** Background only: finish pairing once the program has used the code. Ask again until done. */
  "/mcpRelayDevice/pairFinish": {
    request: { connectionId: string };
    response: { done: false } | { done: true; code: string };
  };
  /** Background only (HAT-690): an AI app's permission requests waiting on the adult, opened with their key. */
  "/aiAppPermission/pending": {
    request: {};
    response: AiAppPendingPermission[];
  };
  /** Background only (HAT-690): Agree or Deny. `decided` false: the request was already answered or expired. */
  "/aiAppPermission/decide": {
    request: { requestId: string; approved: boolean };
    response: { decided: boolean };
  };
  /** Background only (HAT-964): the page an AI app's upload link opens on. `null`: used or expired. */
  "/mcpUploadPage/open": {
    request: { token: string };
    response: McpUploadPageView | null;
  };
  /** Background only (HAT-964): the picked file, filed from this device so it never reaches the server unencrypted. */
  "/mcpUploadPage/add": {
    request: { token: string; fileData: string; fileType: string; filename: string };
    response: { itemId: string };
  };
  /** Background only (HAT-1169): a page taking an AI app's check of a Kindredly App (`claim`), then its `report`. */
  "/aiAppCheck/answer": {
    request: { checkId: string; claim?: boolean; report?: unknown };
    response: { taken: boolean };
  };
  /** The program's sealed call. Takes its token (`kmr_…`); the server cannot open the envelope. */
  "/mcpRelay/call": {
    request: { envelope: McpRelaySealedEnvelope };
    response: { envelope?: McpRelaySealedEnvelope; error?: string };
  };
  /** OAuth sign-in for an AI app (MCP-20): the consent page reads the request it is answering. */
  "/mcpRelay/oauth/request": {
    request: { requestId: string };
    /** `refusal` is why the signed-in person cannot allow it, or null when they can. */
    response: { clientName: string; redirectHost: string; refusal: string | null };
  };
  /** Allow or deny. Allow creates the connection; the browser then goes to `redirectUrl`. */
  "/mcpRelay/oauth/decide": {
    request: { requestId: string; allow: boolean };
    response: { redirectUrl: string };
  };
  /** Dynamic Client Registration (RFC 7591), called by the AI app. Public clients only. */
  "/mcpRelay/oauth/register": {
    request: { redirect_uris: string[]; client_name?: string; token_endpoint_auth_method?: "none" };
    response: McpRelayOauthClientRegistration;
  };
  /** The token endpoint (RFC 6749), called by the AI app, form-encoded. Authorization code + PKCE, or refresh. */
  "/mcpRelay/oauth/token": {
    request: {
      grant_type: "authorization_code" | "refresh_token";
      code?: string;
      code_verifier?: string;
      redirect_uri?: string;
      client_id?: string;
      refresh_token?: string;
    };
    response: McpRelayOauthTokenResponse;
  };
  /** A browser navigation (GET) from the AI app; redirects to the consent page in the app. */
  "/mcpRelay/oauth/authorize": {
    request: {
      response_type: "code";
      client_id: string;
      redirect_uri: string;
      code_challenge: string;
      code_challenge_method: "S256";
      state?: string;
    };
    response: void;
  };
  /** OAuth discovery (GET): RFC 9728 protected-resource metadata for `/mcpRelay/mcp`. */
  "/mcpRelay/.well-known/oauth-protected-resource": {
    request: {};
    response: Record<string, unknown>;
  };
  /** OAuth discovery (GET): RFC 8414 authorization-server metadata. */
  "/mcpRelay/.well-known/oauth-authorization-server": {
    request: {};
    response: Record<string, unknown>;
  };
  /** The same document, where OpenID Connect discovery looks (GET). */
  "/mcpRelay/.well-known/openid-configuration": {
    request: {};
    response: Record<string, unknown>;
  };
  "/admin/agentKeys/list": {
    request: {};
    response: AgentKeyView[];
  };
  /** Returns the key once; only its hash is stored. */
  "/admin/agentKeys/create": {
    /** `scope` defaults to 'curation-propose'. */
    request: { label: string; scope?: AgentKeyView["scope"] };
    response: { key: string; agentKey: AgentKeyView };
  };
  "/admin/agentKeys/revoke": {
    request: { keyId: string };
    response: AgentKeyView;
  };
  "/curationReview/requestAiDraft": {
    /** At most once every ten minutes per review. */
    request: { reviewId: string };
    response: CurationReviewAiDraft;
  };
  "/published/info/update": {
    request: { itemId: string; data: any };
    response: void;
  };
  "/published/item/importFromPublished": {
    request: ImportFromPublishedRequest;
    response: string;
  };
  "/published/listForMap": {
    request: { limit?: number };
    response: { rows: PublishedMapFeedRow[] };
  };
  // Despite the name, the groups themselves, in the gallery's order.
  "/published/listGroupIdsForGallery": {
    request: { galleryId: string; dbId?: string };
    response: GalleryGroup[];
  };
  "/published/listChildren": {
    request: { itemId: string };
    response: PublishedInfoView[];
  };
  "/published/listRecent": {
    request: { count?: number; curatedOnly?: boolean };
    response: Array<{
      id: string;
      title: string;
      createdAt: number;
      authorId: string;
    }>;
  };
  "/published/listWithEasyIds": {
    request: { ids: string[] };
    response: Published[];
  };
  "/published/listWithChild": {
    request: { itemId: string };
    response: Array<{ id: string; title: string; childItems?: any[] }>;
  };
  "/published/listWithIds": {
    request: { ids: string[] };
    response: Array<{ id: string; title: string; items?: any[] }>;
  };
  "/published/matchForURL": { request: { url: string }; response: Published[] };
  "/published/ownerStatus": {
    request: { itemId: string };
    response: OwnerPublishStatus;
  };
  "/published/publishCollection": {
    request: {
      itemId: string;
      tempAuthToken?: TokenData;
      actionApprovalRequestId?: string;
    };
    response: PublishResult;
  };
  "/published/publishCollectionClient/init": {
    request: {
      collectionId: string;
      publishVisibilityCode: number;
      actionApprovalRequestId?: string;
      publishType?: string;
      publishConfig?: any;
      publishName?: string | null;
      publishDescription?: string | null;
      description?: string | null;
      categories?: string[];
      useCriteria?: any;
      tempAuthToken?: TokenData;
      /**
       * Optional temporary, unencrypted UserFile id (no "uf_" prefix) containing the banner image bytes.
       * The server will copy it into published storage.
       */
      bannerTempUserFileId?: string | null;
      /**
       * For non-UserFile images (e.g. a URL), you can pass through an existing image filename.
       */
      bannerImageFilename?: string | null;
      /** A learning track's outline (`kindredly.track.v1`), kept as the published copy's `data.track`. */
      track?: unknown;
    };
    response: { publishId: string };
  };
  "/published/publishCollectionClient/addChild": {
    request: {
      parentPublishId: string;
      actionApprovalRequestId?: string;
      tempAuthToken?: TokenData;
      child: {
        itemId: string;
        /** Decrypted item details payload (server will treat as plaintext for publishing). */
        details: any;
        /** Decrypted collection relation payload (order/details/availability). */
        collectionRelation?: any;
      };
    };
    response: { childPublishId: string };
  };
  "/published/publishCollectionClient/finalize": {
    request: {
      collectionId: string;
      publishId: string;
      childPublishIds: string[];
      actionApprovalRequestId?: string;
      tempAuthToken?: TokenData;
    };
    response: PublishResult;
  };
  /**
   * UI -> BG orchestration route for client-upload publishing. Background decrypts locally and streams plaintext to server.
   */
  "/published/publishCollectionClientUpload": {
    request: {
      collectionId: string;
      publishVisibilityCode: number;
      actionApprovalRequestId?: string;
      publishType?: string;
      publishConfig?: any;
      publishName?: string | null;
      publishDescription?: string | null;
      description?: string | null;
      categories?: string[];
      useCriteria?: any;
      tempAuthToken?: TokenData;
    };
    response: PublishResult;
  };
  "/published/publishItem": {
    request: { itemId: string; itemData: any };
    response: PublishResult;
  };
  "/published/reviewsByUser": {
    request: { userId: string };
    response: Array<{
      id: string;
      itemId: string;
      rating?: number;
      review?: string;
    }>;
  };
  "/published/subscribe": {
    request: SubscribeToPublishedRequest;
    response: any;
  };
  "/published/subscription/update": {
    request: { collectionId?: string; publishId?: string };
    response: void;
  };
  "/published/unpublish": { request: { publishId: string }; response: void };
  "/published/updateCurationStatus": {
    request: {
      itemId: string;
      approved: boolean;
      comment?: string | null;
      /** Curator's Choice: 'curator' sets the mark (and curated), null clears it; left out, unchanged (CCH-1). */
      choice?: 'curator' | null;
      /** Required when a family's suggestion is not added; one of DECLINE_REASONS. */
      declineReason?: string | null;
    };
    response: void;
  };
  "/published/updateEasyId": {
    request: { itemId: string; easyId: string };
    response: void;
  };
  "/published/view": {
    request: GetPublishedViewRequest;
    response: { info: Published; items: Published[] };
  };
  "/reaction/list": {
    request: { refId: string; refType: "post" | "item" };
    response: ReactionInfo[];
  };
  "/reaction/save": {
    request: { refId: string; refType: string; reaction: string };
    response: void;
  };

  "/review/getForUser": {
    request: { publishId: string };
    response: { _id: string; overallRating: number; comment?: string } | null;
  };
  "/review/listForItem": {
    request: {
      publishId: string;
      pageInfo?: {
        currentPage?: number;
        perPage?: number;
        includeTotalRows?: boolean;
      };
    };
    response: { records: any[]; count: number };
  };
  "/review/save": {
    request: {
      publishId: string;
      data: { reviewId?: string; overallRating: number; comment?: string };
    };
    response: { reviewId: string; success: boolean };
  };
  "/search/main": { request: SearchMainRequest; response: ItemInfoView[] };
  "/search/autocomplete": {
    request: { query: string; userId?: string; place?: SearchPlace; inSpace?: boolean };
    response: any[];
  };
  /** Home's Recent items (HAT-1545): new items and recently opened ones, newest first; bg handler only. */
  "/search/homeRecent": {
    request: { inSpace?: boolean };
    response: any[];
  };
  "/search/browser-address-autocomplete": {
    request: { query: string; limit?: number };
    response: any[];
  };
  /** Chrome's "tt" keyword (HAT-1366): library items of every kind; bg handler only. */
  "/search/omnibox": {
    request: { query: string; limit?: number };
    response: Array<{ itemId: string; title: string; type: string; kindName: string | null; url: string | null }>;
  };
  "/search/history": {
    request: SearchHistoryRequest;
    response: SearchHistoryResponse;
  };
  /** Links shared in posts, from this device's own list (HAT-1539); bg handlers only. */
  "/search/sharedLinks": {
    request: { query: string };
    response: SearchSharedLinksResponse;
  };
  /** One step of bringing that list up to date; asked for while Search is open. */
  "/search/sharedLinks/read": {
    request: Record<string, never>;
    response: ReadSharedLinksResponse;
  };
  /** Topic sessions from the person's own history, for Recent history (HAT-1476); bg handlers only. */
  "/historySessions/list": {
    request: HistorySessionsListRequest;
    response: HistorySessionsListResponse;
  };
  "/historySessions/pages": {
    request: HistorySessionPagesRequest;
    response: HistorySessionPagesResponse;
  };
  "/historySessions/search": {
    request: HistorySessionsSearchRequest;
    response: HistorySessionsSearchResponse;
  };
  "/search/embedded": { request: any; response: any };
  "/search/status": { request: {}; response: { indexRebuilding: boolean } };
  /**
   * Local lookup (bg handler only) — the search engines and reference sites this person
   * has, by kind marker or by their homepage being in the library URL index. `kinds` is
   * encrypted and the index is on-device, so the server can never answer this.
   */
  "/search/lookupProviders": {
    request: {};
    response: {
      providers: Array<{
        id: string;
        role: "engine" | "reference";
        displayName: string;
        iconName: string;
        origin: string;
        marked: boolean;
      }>;
      indexHydrated: boolean;
    };
  };
  /**
   * Local lookup (bg handler only) — what the native Home searches before the web app is up
   * (PNH-5): the library's links, most recently used first, and the classifier version's
   * known-site rules. The web app filters them and writes the phone's suggestion files.
   */
  "/search/homeSuggestSources": {
    request: { links?: boolean; rules?: boolean };
    response: {
      /** The person the background has signed in, whose links these are. */
      userId: string | null;
      classifierVersionId: string;
      rules: HomeSuggestSiteRule[];
      /** Each with its library item, whether Kindredly opens it itself (HAT-1409), and what it is. */
      links: Array<{ title: string; url: string; itemId: string; inApp: boolean; kindName: string | null }>;
      /** Library items with no web address: notes, collections, files (HAT-1415). */
      items: Array<{ title: string; itemId: string; kindName: string | null }>;
    };
  };
  // Read-only telemetry: library size (sampled, not scanned) plus a rolling
  // sample of recent search timings split by phase. Never carries query text.
  "/search/diagnostics": {
    request: {};
    response: {
      libraryStats: {
        itemCount: number;
        sampledRows: number;
        meanRowBytes: number;
        p95RowBytes: number;
        approxTotalBytes: number;
      } | null;
      summary: {
        sampleSize: number;
        p50Ms: number;
        p95Ms: number;
        maxMs: number;
        meanItemsScanned: number;
        meanScanMs: number;
        meanRankMs: number;
        meanEnrichMs: number;
        // Per-engine split. The corpus serves what it can; filtered and
        // browse-mode queries can only be answered by the full scan.
        corpusEngine: {
          sampleSize: number;
          p50Ms: number;
          p95Ms: number;
          maxMs: number;
          meanEnrichMs: number;
          // Cold = the packed record had to be read back. The MV3 case.
          coldSampleSize: number;
          coldP50Ms: number;
          warmSampleSize: number;
          warmP50Ms: number;
          meanQueryMs: number;
          meanHydrateMs: number;
          meanHydratedItems: number;
          rebuildCount: number;
          meanRebuildMs: number;
          corpusItems: number;
          corpusBytes: number;
        };
        scanEngine: {
          sampleSize: number;
          p50Ms: number;
          p95Ms: number;
          maxMs: number;
          meanEnrichMs: number;
        };
        // Read right after agreement: an engine that always falls back shows a
        // healthy p50 while doing nothing.
        fallbackRate: number;
        fallbackReasons: Record<string, number>;
        // Packed-corpus shadow engine. Warm and cold are reported separately
        // because the extension is MV3 and a blended number would hide the
        // service-worker-eviction case that matters most.
        shadow: {
          sampleSize: number;
          okCount: number;
          agreementRate: number;
          meanJaccard: number;
          warmSampleSize: number;
          warmP50Ms: number;
          warmP95Ms: number;
          coldSampleSize: number;
          coldP50Ms: number;
          coldP95Ms: number;
          meanLoadMs: number;
          meanWarmAcquireMs: number;
          meanQueryMs: number;
          rebuildCount: number;
          meanRebuildMs: number;
          corpusItems: number;
          corpusBytes: number;
        };
      };
      shadowEnabled: boolean;
      corpusEngineEnabled: boolean;
      recentSearches: Array<{
        at: string;
        // Absent on events recorded before the corpus was promoted; treat as 'scan'.
        engine?: "scan" | "corpus";
        fellBackReason?: "filters" | "browse-mode" | "flag-off" | "error";
        hydrateMs?: number;
        corpus?: {
          warm: boolean;
          loadMs: number;
          rebuildMs: number;
          deltaMs: number;
          deltaItems: number;
          queryMs: number;
          hydratedItems: number;
          corpusItems: number;
          corpusBytes: number;
        };
        queryLength: number;
        queryCount: number;
        itemsScanned: number;
        candidatesMatched: number;
        scanMs: number;
        rankMs: number;
        enrichMs: number;
        totalMs: number;
        shadow?: {
          ok: boolean;
          error?: string;
          warm: boolean;
          loadMs: number;
          rebuildMs: number;
          acquireMs: number;
          candidateMs: number;
          scoreMs: number;
          totalMs: number;
          corpusItems: number;
          corpusBytes: number;
          candidateCount: number;
          comparedQueries: number;
          topNMatch: boolean;
          jaccard: number;
          firstMismatchRank: number | null;
        };
      }>;
    };
  };
  "/search/setShadowEnabled": {
    request: { enabled: boolean };
    response: { enabled: boolean };
  };
  "/search/setCorpusEngineEnabled": {
    request: { enabled: boolean };
    response: { enabled: boolean };
  };
  "/search/terms": {
    request: { type: string; userId?: string };
    response: Array<{ key: string; text: string; count: number }>;
  };
  // Searches pinned to Home (HAT-1107), encrypted on this device before the pref is saved.
  "/search/pinned/seal": {
    request: { searches: PinnedSearch[] };
    response: PinnedSearchesPref;
  };
  "/search/pinned/open": {
    request: { pref: PinnedSearchesPref | null };
    response: { searches: PinnedSearch[] };
  };
  // Spaces (HAT-1517, SPC-1): the person's own list, encrypted on this device, and the one that is on here.
  "/space/list": { request: { refresh?: boolean }; response: SpaceListResponse };
  "/space/create": { request: SpaceCreateRequest; response: { space: Space } };
  "/space/update": { request: SpaceUpdateRequest; response: { space: Space } };
  // Removes the setup only: the space's collection and everything in it stay.
  "/space/remove": { request: { spaceId: string }; response: SpaceListResponse };
  "/space/setActive": { request: { spaceId: string | null }; response: { active: ActiveSpace | null } };
  "/access/evaluate": {
    request: AccessEvaluateRequest;
    response: AccessEvaluateResponse;
  };
  "/sentry/clearTempDisableBlocking": { request: {}; response: void };
  "/sentry/getTempDisableBlockingStatus": {
    request: {};
    response: TempDisableBlockingStatusResponse;
  };
  "/sentry/giveTempAccess": {
    request: { patternList?: string[]; exactUrlList?: string[]; durationMinutes?: number | null };
    response: any;
  };
  "/sentry/givePrivilegedTempAccess": {
    request: { patternList?: string[]; exactUrlList?: string[]; durationMinutes?: number | null };
    response: any;
  };
  "/sentry/hasPrivilegedTempAccess": {
    request: { url?: string };
    response: boolean;
  };
  "/sentry/recheckRecentImagePageBlock": {
    request: { url: string; context?: any };
    response: any;
  };
  "/sentry/recheckEarlyUrlBlock": {
    request: { url: string; context?: any };
    response: any;
  };
  "/sentry/processRequestsForBlocking": {
    request: { url: string; context?: any };
    response: any;
  };
  "/sentry/processRequestsForInjection": {
    request: { url: string; context?: any };
    response: any;
  };
  "/sentry/tempDisableBlocking": {
    request: { minutes: number };
    response: any;
  };
  /** Walk a blocked tab back to the last page that was actually allowed. */
  "/sentry/rewindToSafety": {
    request: { tabId?: number };
    response: { started: boolean };
  };
  /** Whether that tab has an earlier page to return to at all. */
  "/sentry/hasBackTarget": {
    request: { tabId?: number };
    response: { hasBackTarget: boolean };
  };
  "/serverSettings/get": { request: GetServerSettingsRequest; response: ServerSettingsView | null };
  "/serverSettings/refresh": { request: {}; response: void };
  "/serverSettings/update": { request: UpdateServerSettingsRequest; response: void };
  /** Looks for a Kindredly server on this machine, on a named box, and optionally across a /24. */
  "/serverSettings/discover": { request: DiscoverServersRequest; response: DiscoverServersResponse };
  /** Confirms a hand-typed server address before it is saved. */
  "/serverSettings/checkUrl": { request: CheckServerUrlRequest; response: CheckServerUrlResponse };
  "/store/config": {
    request: {};
    response: { publicKey: string; environment: string };
  };
  "/store/createSubscription": {
    request: { planId: string; provider: string; paymentMethodId?: string };
    response: { subscriptionId: string; status: string };
  };
  "/store/webhooks": {
    request: { event: string; data: any };
    response: { success: boolean };
  };
  "/subscription/add": {
    request: {
      userId?: string;
      refId: string;
      refType: SubscriptionRefType;
      data?: any;
      encInfo?: EncInfo;
    };
    // The new subscription's id, or the existing one's when the person already follows it.
    response: string;
  };
  // `expectedUpdatedAt` is the `updatedAt` the caller read. When the row has been written since,
  // nothing is saved and the answer is `conflict: true` with the row's current `updatedAt`.
  "/subscription/edit": {
    request: { subscriptionId: string; data: any; encInfo: EncInfo; expectedUpdatedAt?: string | null };
    response: { updated: boolean; conflict?: boolean; updatedAt?: string | null };
  };
  "/subscription/listForRef": {
    request: { refId: string; refType: string };
    response: SubscriptionInfo[];
  };
  "/subscription/listForUser": {
    request: { userId?: string; targetUserId?: string };
    response: SubscriptionInfo[];
  };
  "/subscription/remove": {
    request: { refId: string; refType: string };
    response: void;
  };
  "/subscription/removeById": {
    request: { subscriptionId: string };
    response: void;
  };
  "/sync/clearAll": { request: {}; response: { success: boolean } };
  "/sync/clearOld": { request: { before: number }; response: void };
  "/sync/events": { request: { since?: number }; response: void }; // SSE endpoint - returns event stream
  "/sync/getAllOperations": { request: {}; response: { operations: any[] } };
  "/sync/getPending": { request: {}; response: { count: number } };
  "/sync/getStatus": { request: {}; response: SyncStatusResponse };
  "/sync/updateClient": {
    request: { quick?: boolean; overrideIndexRebuild?: boolean };
    response: boolean;
  };
  "/sync/fullResetLog": {
    request: {};
    response: { at: string; userId: string; source: string; reasons: string[] }[];
  };
  // Offline saves (HAT-1225): background only.
  "/sync/unsent/list": { request: {}; response: UnsentChangeView[] };
  "/sync/unsent/retry": { request: { key: string }; response: void };
  "/sync/unsent/discard": { request: { key: string }; response: void };
  "/sync/unsent/send": { request: {}; response: void };
  "/sync/retryFailed": { request: {}; response: void };
  "/sync/retryOperation": { request: { operationId: string }; response: void };
  "/sync/trigger": { request: {}; response: void };
  "/sync/update": {
    request: {
      // The legacy cursor: a wall-clock date. Superseded by lastRevision, kept for
      // clients that have not upgraded. Declared `number` and parsed with `new Date()`,
      // which is exactly why the revision needed a field of its own -- a bare revision
      // like 51291 would have parsed as 1970.
      lastUpdate?: number;
      // SYNC-4. The changelog id this client has already seen, from a previous
      // response's `revision`. Takes precedence over lastUpdate when both are sent.
      lastRevision?: number;
      userId?: string;
      // Client supports chunked full sync (server may respond with chunkedItemIds).
      chunked?: boolean;
      // Fetch details for one page of item ids (max 500 per request).
      fetchItemIds?: string[];
    };
    response: ItemChangeLogUpdate;
  };
  "/system/contactRequest": {
    // diagnostics: optional client-assembled bug-report bundle (redacted client-side);
    // the server folds it into userInfo.diagnostics for storage.
    // urgent: bug reports only — marks the platform alert high-priority.
    request: { contactType?: string; userInfo?: any; message: string; diagnostics?: any; urgent?: boolean };
    response: void;
  };
  // --- Realm recovery on a home box (REALM-8 / REALM-14) --------------------
  // Unauthenticated by necessity: an empty box has nobody to sign in as, and after a restore
  // nobody has a credential yet. The recovery phrase is the authority for everything that reads
  // family data, and the whole surface is refused unless the server is running the `lite` profile.
  "/realm/restore/list": {
    request: {};
    response: {
      available: boolean;
      snapshots: Array<{
        objectName: string;
        realmId: string;
        snapshotId: string;
        createdAt: string;
        bundleFormatVersion: number;
        sizeBytes: number;
      }>;
    };
  };
  "/realm/restore/preflight": {
    request: { objectName: string; phrase: string };
    response: {
      realmId: string;
      snapshotId: string;
      createdAt: string;
      isLatest: boolean;
      memberCount: number;
      recordCount: number;
      blobCount: number;
      excluded: string[];
      verifyOk: boolean;
      verifyProblems: string[];
      authorityOk: boolean;
      destinationHasRealm: boolean;
      ahead: Array<{ userId: string; liveRevision: number; bundleRevision: number }>;
      unlockMethods: {
        byPassword: string[];
        byRecoveryKey: string[];
        strandedMembers: string[];
        none: boolean;
      };
    };
  };
  "/realm/restore/run": {
    request: { objectName: string; phrase: string; acceptNoUnlockMethod?: boolean; allowUnverified?: boolean };
    response: {
      realmId: string;
      snapshotId: string;
      createdAt: string;
      memberIds: string[];
      recordsWritten: number;
      recordsSkipped: Array<{ table: string; recordId: string; reason: string }>;
      droppedColumns: string[];
      blobsWritten: number;
      blobsMissing: string[];
      excluded: string[];
      restoredWithoutUnlockMethod?: boolean;
      claimWindowExpiresAt: string;
    };
  };
  "/realm/claim/list": {
    request: { realmId: string };
    response: {
      windowOpen: boolean;
      members: Array<{
        userId: string;
        username: string | null;
        displayedName: string | null;
        type: string | null;
        passwordClaimable: boolean;
        alreadyHasCredential: boolean;
      }>;
    };
  };
  "/realm/claim/withPassword": {
    request: { realmId: string; userId: string; password: string };
    response: { userId: string; username: string };
  };
  "/system/status": {
    request: {};
    response: {
      underAccountLimit?: boolean;
      allowInviteCode?: boolean | null;
      /** A server the family runs itself: email is optional at sign-up (HAT-1027). */
      personalServer?: boolean;
      /** Set up already, so a new family needs a sign-up link from its admin (HAT-1022). */
      signupNeedsLink?: boolean;
    };
  };
  // --- The person who set up a self-hosted server (HAT-1022) ----------------
  // Refused on Kindredly's own servers and for anyone but that person. Both links stand in for the
  // email a self-hosted server cannot send; the family still chooses its own password.
  "/box/admin/status": {
    request: {};
    response: {
      isBoxAdmin: boolean;
      families: Array<{
        accountId: string;
        createdAt: string | null;
        members: Array<{
          userId: string;
          username: string | null;
          displayedName: string | null;
          type: string;
          canReset: boolean;
        }>;
      }>;
    };
  };
  "/box/admin/signupLink": { request: {}; response: { code: string; expiresAt: string } };
  "/box/admin/resetLink": {
    request: { userId: string };
    response: { code: string; kind: "reset" | "recovery"; expiresAt: string };
  };
  "/system/version": { request: {}; response: ServerVersionInfo };
  "/system/updateCheck": { request: {}; response: PersonalUpdateInfo };
  "/test/client/dbtest": { request: any; response: any };
  "/test/client/debugInfo": { request: {}; response: any };
  "/test/client/run": {
    request: { name: string; params?: any };
    response: any;
  };
  "/test/client/sendRemoteDebugToast": {
    request: SendManagedClientDebugToastRequest;
    response: SendManagedClientDebugToastResponse;
  };
  "/user/activity/clearUsageLog": { request: {}; response: void };
  "/user/activity/deleteAll": { request: {}; response: void };
  "/user/activity/list": {
    request: { userId?: string; options: any; limit?: number };
    response: Array<{
      id: string;
      timestamp: number;
      url?: string;
      title?: string;
    }>;
  };
  "/user/activity/logList": {
    request: { userId?: string; type?: string; options?: any };
    response: UserActivityLogListResponse;
  };
  "/activity/logNewVisit": {
    request: { itemId: string; userId?: string };
    response: void;
  };
  "/user/activity/push": {
    request: {
      userId?: string;
      monitorId: string;
      createdAt: number;
      updatedAt: number;
      type: string;
      data: any;
      encInfo?: any;
      complete?: boolean;
    };
    response: SaveUserActivityLogResponse;
  };
  "/user/activity/invalidateMonitors": {
    request: InvalidateActivityMonitorsRequest;
    response: InvalidateActivityMonitorsResponse;
  };
  "/user/activity/reportClassificationIssue": {
    request: ReportClassificationIssueRequest;
    response: ReportClassificationIssueResponse;
  };
  "/user/activity/getClassificationEvalProgramStatus": {
    request: GetClassificationEvalProgramStatusRequest;
    response: GetClassificationEvalProgramStatusResponse;
  };
  "/user/activity/uploadClassificationDatasetSamples": {
    request: UploadClassificationDatasetSamplesRequest;
    response: UploadClassificationDatasetSamplesResponse;
  };
  "/user/activity/uploadImageClassificationSamples": {
    request: UploadImageClassificationSamplesRequest;
    response: UploadImageClassificationSamplesResponse;
  };
  "/user/activity/sharePages": { request: SharePagesRequest; response: SharePagesResponse };
  "/user/activity/pushEntries": { request: { entries: any[] }; response: void };
  "/user/activity/removeEntry": { request: { id: string }; response: void };
  "/activity/updateItemVisitHistory": {
    request: { updateList: { id: string; visitTime: string }[] };
    response: void;
  };

  "/audit_log/list": {
    request: {
      userId?: string;
      limit?: number;
      cursor?: { createdAt: string; id: string };
    };
    response: {
      entries: Array<{
        _id: string;
        actorUserId: string;
        action: string;
        entityType: string;
        entityId: string;
        relatedIds?: any;
        createdAt: string;
      }>;
      nextCursor?: { createdAt: string; id: string };
    };
  };

  "/user/client/heartbeat": {
    request: { status?: DeviceGuardStatus };
    response: {
      serverTimeMs: number;
      /**
       * A parent's approvals, in a form the device can apply to the ruleset it already cached.
       *
       * Here rather than on a channel of its own because this is the one call a Companion makes
       * with no browser running, which is exactly the situation an approval has to survive. Read
       * `restrictions/deviceGrants` before adding a kind: a grant may only ever LOOSEN.
       */
      grants?: DeviceGrant[];
    };
  };
  "/user/client/list": {
    request: { userId?: string };
    response: ClientInfoView[];
  };
  "/user/client/updateDeviceToken": {
    request: { deviceToken: string };
    response: void;
  };
  "/user/client/listManagedSessions": {
    request: { userId?: string };
    response: ManagedClientSessionView[];
  };
  "/user/client/sendDebugToast": {
    request: SendManagedClientDebugToastRequest;
    response: SendManagedClientDebugToastResponse;
  };
  "/user/client/remoteAction/queue": {
    request: QueueManagedRemoteActionRequest;
    response: QueueManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/openUrl": {
    request: { userId?: string; clientId: string; url: string };
    response: QueueManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/localDecision": {
    request: { token: string; approved: boolean };
    response: { matched: boolean };
  };
  "/user/client/remoteAction/forceSyncSettings": {
    request: { userId?: string; clientId: string; refreshCurrentUser?: boolean; refreshUserPrefs?: boolean };
    response: QueueManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/syncActivity": {
    request: { userId?: string; clientId: string };
    response: QueueManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/getScreenshot": {
    request: { userId?: string; clientId: string };
    response: QueueManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/status": {
    request: GetManagedRemoteActionStatusRequest;
    response: GetManagedRemoteActionStatusResponse;
  };
  "/user/client/remoteAction/ack": {
    request: AckManagedRemoteActionRequest;
    response: AckManagedRemoteActionResponse;
  };
  "/user/client/remoteAction/syncActivityAll": {
    request: RequestActivitySyncAllRequest;
    response: RequestActivitySyncAllResponse;
  };
  /**
   * Client-only wrappers over /user/liveView/*: the background decrypts each
   * device's frame before handing it to the UI, so the frames stay E2E-encrypted
   * on the wire and the UI never touches key material.
   */
  "/liveView/start": {
    request: { userIds: string[]; cadenceMs?: number };
    response: { success: boolean; result: { session: any; devices: any[] } };
  };
  "/liveView/latest": {
    request: { sessionId: string; clientId?: string; cadenceMs?: number };
    response: { success: boolean; result: { session: any; devices: any[] } };
  };
  "/liveView/stop": {
    request: { sessionId: string };
    response: { success: boolean; result: any };
  };
  "/user/liveView/start": {
    request: StartLiveViewRequest;
    response: StartLiveViewResponse;
  };
  "/user/liveView/latest": {
    request: GetLiveViewFramesRequest;
    response: GetLiveViewFramesResponse;
  };
  "/user/liveView/stop": {
    request: StopLiveViewRequest;
    response: StopLiveViewResponse;
  };
  "/user/liveView/pushFrame": {
    request: PushLiveViewFrameRequest;
    response: PushLiveViewFrameResponse;
  };
  "/user/current": { request: {}; response: UserView };
  "/user/debug": { request: { data?: any }; response: { [key: string]: any } };
  "/user/debug/statusCheck": {
    request: {};
    response: { status: string; details?: any };
  };
  "/user/delete": { request: { userIdToDelete?: string }; response: void };
  "/user/email/update": {
    request: { userId?: string; email: string };
    response: void;
  };

  // Integrations: Gmail OAuth (refresh token stored server-side; access tokens minted on demand)
  "/user/integrations/gmail/oauth/status": {
    request: {};
    response: { connected: boolean };
  };
  "/user/integrations/gmail/oauth/disconnect": {
    request: {};
    response: {};
  };
  "/user/integrations/gmail/oauth/exchangeCode": {
    request: { code: string; redirectUri: string };
    response: { accessToken: string; expiresInSec: number; scope?: string; obtainedAtMs: number };
  };
  "/user/integrations/gmail/oauth/accessToken": {
    request: {};
    response: { accessToken: string; expiresInSec: number; scope?: string; obtainedAtMs: number };
  };
  "/user/encryption/deleteRecoveryKey": {
    request: { userId?: string };
    response: void;
  };
  /**
   * KEY-0 repair. Removes the password-wrapped copy of a user's secret when that user has
   * no password — for SSO accounts that copy was wrapped under a key derived from a null
   * password, which is a global constant. Refuses when the user actually has a password.
   */
  "/user/encryption/deletePasswordWrappedSecret": {
    request: { userId?: string };
    response: { removed: boolean };
  };
  "/user/encryption/listKeys": {
    request: { userId?: string };
    response: ListKeysResponse;
  };
  "/user/encryption/removeAllAccountKeys": { request: {}; response: void };
  "/user/encryption/removeKeys": {
    request: { userId?: string; deleteAccountKeys?: boolean };
    response: void;
  };
  "/user/encryption/saveAccountKeys": {
    request: { keyList: KeyEntry[]; userId?: string };
    response: void;
  };
  "/user/encryption/saveUserKeys": {
    request: { keyList: KeyEntry[]; userId?: string };
    response: void;
  };
  "/user/encryption/createKeyEntryForUser": {
    request: { targetUserId: string; keyEntry: KeyEntry };
    response: { id: string };
  };
  "/encryption/updateSettings": {
    request: { userId?: string; encSettings: Record<string, any> };
    response: void;
  };
  "/user/friend/list": {
    request: { userId?: string };
    response: FriendListResponse;
  };
  "/user/friend/profile": {
    request: { userId?: string; friendUserId: string };
    response: {
      userId: string;
      username: string;
      displayName?: string;
      profileImage?: string;
    };
  };
  "/user/friend/request": {
    request: {
      requestData: { email: string; inviterName?: string; message?: string };
      userId?: string;
    };
    response: { requestId: string; status: string };
  };
  "/user/friend/takeAction": {
    request: FriendTakeActionRequest;
    response: void;
  };
  "/user/image/upload": { request: UpdateProfileImageRequest; response: void };
  "/user/info": { request: { userId: string }; response: UserView | null };
  "/user/info/update": { request: UpdateUserInfoRequest; response: void };
  "/user/info/updateUsername": {
    request: { userId?: string; username: string };
    response: void;
  };
  "/activity/logVisit": { request: LogVisitRequest; response: void };
  "/user/migrate": {
    request: { email: string; inviteVerification: { code: string } };
    response: { success: boolean; message?: string };
  };
  "/user/miscStats": {
    request: { userId?: string };
    response: MiscNotificationStats;
  };
  "/user/mypublicprofile": { request: {}; response: UserPublic | null };
  "/user/notification/clear": { request: {}; response: void };
  "/user/notification/count": {
    request: {};
    response: { count: number; unread: number };
  };
  "/user/notification/list": {
    request: { userId?: string; pageInfo?: any };
    response: Notification[];
  };
  "/user/notification/markAllAsRead": { request: {}; response: void };
  /**
   * Server route, a child's own device: they finished a part of a built-in lesson pack (HAT-577).
   * Carries nothing: lesson progress is end-to-end encrypted, and the notice names the child and the
   * pack, never the part. Capped per child per day.
   */
  "/user/notification/lessonPartDone": { request: {}; response: { notified: boolean } };
  /** A child's device: they asked for a Helper AI helper (HAT-1105). Carries nothing. */
  "/user/notification/helperAsked": { request: {}; response: { notified: boolean } };
  /** A child's device: their helper asked their adults a question (HAT-1105). Carries nothing. */
  "/user/notification/helperQuestion": { request: {}; response: { notified: boolean } };
  "/user/notification/markRead": { request: { ids: string[] }; response: void };
  "/user/notification/markUnread": {
    request: { ids: string[] };
    response: void;
  };
  "/user/notification/remove": { request: { id: string }; response: void };
  "/user/options/get": {
    request: { userId?: string };
    response: { [key: string]: any };
  };
  // `ifRevision` is the revision of the limits and of extra time the caller read (RVW-9, S6). When
  // either is stored newer and this save would change it, nothing is saved and the answer is
  // `conflict: true` with the stored revisions. A server from before revisions answers `{}`.
  "/user/options/update": {
    request: {
      userId?: string;
      options?: Partial<UserOptions>;
      tempAuthToken?: TokenData;
      ifRevision?: Partial<OptionRevisions>;
    };
    response: { revisions?: OptionRevisions; conflict?: boolean };
  };
  /**
   * Mark your OWN daily check-in done for today.
   *
   * Deliberately takes no userId and no settings: it is the one write a
   * restricted user is allowed to make against their own access control, so it
   * touches nothing but `checkpointRelease` and refuses in guardian mode.
   * Everything else still goes through the admin-gated /user/options/update.
   */
  "/user/checkpoint/clear": {
    request: {};
    response: { release: CheckpointRelease };
  };
  /**
   * Set your OWN Block page customization (HAT-1267): `off`, and which of Kindredly's collections. Like
   * /user/checkpoint/clear, a write a restricted user may make for themselves: it takes no userId,
   * writes only `accessControlSettings.inspiration`, and keeps the collections a guardian added
   * from their own library. A guardian setting a child's goes through /user/options/update.
   */
  "/user/blockPage/setOwn": {
    request: { off?: boolean; collections?: string[] };
    response: { inspiration: InspirationSettings };
  };
  /**
   * A guardian approves a child's Daily Check-in for today (background route; Kinbot's Approve
   * check-in, HAT-627). Not approved when the check-in is not holding them now.
   */
  "/user/checkpoint/approve": {
    request: { userId: string };
    response: { approved: boolean; reason?: string; release?: CheckpointRelease };
  };
  /**
   * Give one child extra time today from Manage activity on a time block (HAT-1192). The same
   * computation the guardian's extra-time window uses, including the limit's daily ceiling. Today
   * only. `granted: false` carries the sentence to show, never a silent no-op.
   */
  "/user/extraTime/grant": {
    request: { userId: string; minutes?: number; ruleId?: string };
    response: {
      granted: boolean;
      minutes?: number;
      minutesLabel?: string;
      ruleNames?: string;
      error?: string;
    };
  };
  /**
   * Open one of your OWN Earn access rules once its steps are done (HAT-836). Like
   * /user/checkpoint/clear, the one Earn access write a restricted user may make: it acts only on
   * the caller, writes only that rule's opening, and refuses a rule that waits for a guardian. The
   * steps are checked on the device before this is sent (the server cannot read encrypted tasks).
   */
  "/user/earnAccess/open": {
    /**
     * `userId`: a guardian opening a child's rule; left out, your own. `confirmed`: sent by the I've
     * done it tap (HAT-912), the only thing that counts a rule's confirm step as done; checked on the
     * device, ignored by the server.
     */
    request: { ruleId: string; userId?: string; tempAuthToken?: TokenData; confirmed?: true };
    response: { opening: EarnAccessOpening };
  };
  /**
   * A guardian opens a child's Earn access rule for this period (background route). Not approved when
   * the rule is off or already open.
   */
  "/user/earnAccess/approve": {
    /** `tempAuthToken`: a guardian's PIN at the child's device. */
    request: { userId: string; ruleId: string; tempAuthToken?: TokenData };
    response: { approved: boolean; reason?: string; opening?: EarnAccessOpening };
  };
  /**
   * How far each Earn access rule's steps are (background route only: tasks and lessons are
   * encrypted, so only a device can check them). Read-only; opening is /user/earnAccess/open.
   */
  "/earnAccess/status": {
    request: { userId?: string | null; forceRefresh?: boolean };
    response: EarnAccessStatus;
  };
  /**
   * Throws unless the person signed in may open this rule now. Called by /user/earnAccess/open.
   * `confirmed`: the I've done it tap, which counts the rule's confirm step as done (HAT-912).
   */
  "/earnAccess/assertOpen": {
    request: { ruleId: string; confirmed?: true };
    response: { allowed: true };
  };
  /**
   * Change one person's Earn access rules by id, against their rules as stored now (background
   * route). `put` adds or replaces, `update` only replaces a rule still there, `add` only adds one
   * that is not. Read fresh at the moment of writing, so a page or a Kinbot card opened minutes ago
   * changes only its own rules. An adult's own rule is stored without approval.
   */
  "/earnAccess/rules/put": {
    request: { userId?: string | null; put?: EarnAccessRule[]; update?: EarnAccessRule[]; add?: EarnAccessRule[] };
    response: { rules: EarnAccessRule[] };
  };
  /** Remove one Earn access rule by id, against the rules as stored now (background route). */
  "/earnAccess/rules/remove": {
    request: { userId?: string | null; ruleId: string };
    response: { rules: EarnAccessRule[] };
  };
  "/user/settings/copy": {
    request: CopyUserSettingsRequest;
    response: CopyUserSettingsResponse;
  };
  /**
   * Admin-only. Writes `message` as the Blocked message of every family member who has none, and
   * leaves every message someone already wrote alone. Changes that one field and nothing else in
   * `accessControlSettings`. Returns who was changed.
   */
  "/user/blockedMessage/fillBlank": {
    request: { message: string };
    response: { updatedUserIds: string[] };
  };
  "/user/plugin/list": {
    request: { userId?: string };
    response:  PluginListResponse;
  };
  "/user/plugin/update": {
    request: { userId?: string; pluginIds: string[] };
    response: void;
  };
  "/user/prefs/defaultsByKey": {
    request: { key: string };
    response: { [key: string]: any };
  };
  "/user/prefs/get": {
    request: { userId?: string; keys: string[] };
    response: GetUserPrefsResponse;
  };
  "/user/prefs/getValue": {
    request: { userId?: string; key: string };
    response: { value: any };
  };
  "/user/prefs/update": { request: { userId?: string; updates: any }; response: boolean };
  "/user/profile/get": {
    request: { userId?: string; viewAsUserId?: string };
    response: UserView;
  };
  "/user/profileImage/update": {
    request: UpdateProfileImageRequest;
    response: void;
  };
  "/user/public/get": { request: { id: string }; response: UserPublic | null };
  "/user/public/update": {
    request: { data: UpdatePublicProfileRequest };
    response: string;
  };
  "/user/publicProfileImage/upload": {
    request: UpdateProfileImageRequest;
    response: string;
  };
  "/user/sendEmailVerification": {
    request: { userId?: string };
    response: void;
  };
  "/user/userType/update": {
    request: { userId: string; type: UserType };
    response: void;
  };
  "/user/publishing/update": {
    request: { userId: string; canPublishPublicly: boolean };
    response: void;
  };
  "/userdata/proxy": {
    request: { url: string };
    response: { data: any; contentType?: string };
  };
  "/userdata/proxyr": {
    request: { url: string; method?: string; type?: string };
    response: StreamResult;
  };
  "/userfile/getById": {
    request: { fileId: string; previewId?: string };
    response: {
      data: any;
      userFile?: UserFile;
      /** Which bytes came back: the preview's id, or null for the original. Absent from servers older than PERF-3. */
      resolvedPreviewId?: string | null;
      deliveryMetrics?: {
        source: 'account-db' | 'remote-multipart' | 'remote-binary' | 'remote-legacy' | 'remote-chunked';
        remoteFetchMs: number;
        decryptMs: number;
        remoteTransferredBytes: number;
        totalMs: number;
      };
    } | null;
  };
  // A file kept on this device so it opens with no connection, such as a saved article's copy
  // (HAT-1416): background only, never sent to the server.
  "/userfile/onDevice": {
    request: { fileId: string };
    response: { onDevice: boolean };
  };
  "/userfile/keepOnDevice": {
    request: { fileId: string };
    response: { onDevice: boolean };
  };
  // Files in pieces (IFX-14): background only, never sent to the server as such.
  "/item/attachment/pieces/start": {
    request: ItemAttachmentPiecesStartRequest;
    response: FilePiecesStartResponse;
  };
  "/item/attachment/pieces/finish": {
    request: ItemAttachmentPiecesFinishRequest;
    response: ItemAttachmentPiecesFinishResponse;
  };
  "/userfile/pieces/put": {
    request: FilePiecesPutRequest;
    response: FilePiecesPutResponse;
  };
  "/userfile/pieces/open": {
    request: FilePiecesOpenRequest;
    response: FilePiecesOpenResponse;
  };
  "/userfile/pieces/read": {
    request: FilePiecesReadRequest;
    response: FilePiecesReadResponse;
  };
  "/userfile/pieces/close": {
    request: FilePiecesCloseRequest;
    response: {};
  };
  // App Builder: this account's seal on a build saved with an app (background only; see
  // tset-client/src/crypto/AppBuildSeal.ts). The digests are SHA-256 of the build's JS and CSS.
  "/appbuild/seal": {
    request: { format: string; runtime: number; hash: string; jsDigest: string; cssDigest: string; libs: string[] };
    response: { seal: string | null };
  };
  // The build this account made of an app on this device, kept so the next open runs it without
  // building (HAT-1115; tset-client/src/bg/services/appBuildCache.ts). Background only.
  "/appbuild/cache/get": {
    request: { itemId: string };
    response: { build: unknown | null };
  };
  "/appbuild/cache/set": {
    request: { itemId: string; build: unknown };
    response: { saved: boolean };
  };
  "/userfile/getMetaById": {
    request: { fileId: string; previewId?: string };
    response: { userFile: UserFile } | null;
  };
  "/userfile/updateEncInfo": {
    request: { fileId: string; encInfo: EncInfo | null };
    response: { success: true };
  };
  "/userfile/listByUser": {
    request: { userId?: string };
    response: FileRefInfo[];
  };
  "/userfile/listFilesByRef": {
    request: { refId: string; refType: string };
    response: FileRefInfo[];
  };
  "/userfile/remove": {
    request: { fileId: string };
    response: {
      deleted: boolean;
      removedAttachmentCount: number;
      detachedFromItemCount: number;
      blockedItemIds: string[];
      remainingItemIds: string[];
    };
  };
  "/userfile/cleanupUnused": {
    request: {
      userId?: string;
      dryRun?: boolean;
      maxToScan?: number;
      maxToDelete?: number;
    };
    response: {
      scannedCount: number;
      candidateCount: number;
      deletedCount: number;
      bytesFreed: number;
      candidates: Array<{
        fileId: string;
        filename?: string | null;
        fileType?: string | null;
        fileSize?: number | null;
        refType?: string | null;
        refId?: string | null;
      }>;
      errors: Array<{ fileId: string; error: string }>;
    };
  };
  "/media/banner/search": {
    request: BannerCatalogSearchRequest;
    response: BannerCatalogSearchResponse;
  };
  "/media/banner/recommend": {
    request: BannerRecommendRequest;
    response: BannerRecommendResponse;
  };
  "/admin/banner/list": {
    request: Record<string, never>;
    response: AdminBannerListResponse;
  };
  "/admin/banner/generate": {
    request: AdminBannerGenerateRequest;
    response: AdminBannerGenerateResponse;
  };
  "/admin/banner/generateFromPrompt": {
    request: AdminBannerGenerateFromPromptRequest;
    response: AdminBannerGenerateFromPromptResponse;
  };
  "/admin/banner/suggestPrompt": {
    request: AdminBannerSuggestPromptRequest;
    response: AdminBannerSuggestPromptResponse;
  };
  "/admin/banner/publish": {
    request: AdminBannerPublishRequest;
    response: AdminBannerPublishResponse;
  };
  "/admin/banner/testLocal": {
    request: AdminBannerTestLocalRequest;
    response: AdminBannerTestLocalResponse;
  };
  "/admin/banner/generator/save": {
    request: AdminBannerGeneratorSaveRequest;
    response: AdminBannerGeneratorResponse;
  };
  "/admin/banner/generator/select": {
    request: AdminBannerGeneratorSelectRequest;
    response: AdminBannerGeneratorResponse;
  };
  "/admin/banner/generator/delete": {
    request: AdminBannerGeneratorDeleteRequest;
    response: AdminBannerGeneratorResponse;
  };
  "/admin/banner/save": {
    request: AdminBannerSaveRequest;
    response: AdminBannerMutateResponse;
  };
  "/admin/banner/create": {
    request: AdminBannerCreateRequest;
    response: AdminBannerMutateResponse;
  };
  "/admin/banner/style/bulk": {
    request: AdminBannerBulkStyleRequest;
    response: AdminBannerBulkStyleResponse;
  };
  "/admin/banner/style/add": {
    request: AdminBannerStyleAddRequest;
    response: AdminBannerStylesResponse;
  };
  "/admin/banner/style/delete": {
    request: AdminBannerStyleDeleteRequest;
    response: AdminBannerStylesResponse;
  };
  "/admin/banner/enhance": {
    request: AdminBannerEnhanceRequest;
    response: AdminBannerEnhanceResponse;
  };
  "/admin/banner/inpaint": {
    request: AdminBannerInpaintRequest;
    response: AdminBannerInpaintResponse;
  };
  "/admin/banner/category/add": {
    request: AdminBannerCategoryAddRequest;
    response: AdminBannerCategoryAddResponse;
  };
  "/admin/banner/hide": {
    request: AdminBannerHideRequest;
    response: AdminBannerMutateResponse;
  };
  "/admin/banner/delete": {
    request: AdminBannerDeleteRequest;
    response: AdminBannerDeleteResponse;
  };
  "/admin/banner/suggestions": {
    request: AdminBannerSuggestionsRequest;
    response: AdminBannerSuggestionsResponse;
  };
  "/admin/banner/suggestion/add": {
    request: AdminBannerSuggestionAddRequest;
    response: AdminBannerMutateResponse;
  };
  "/admin/banner/freeimage/search": {
    request: FreeImageSearchRequest;
    response: FreeImageSearchResponse;
  };
  "/admin/banner/freeimage/fetch": {
    request: FreeImageFetchRequest;
    response: FreeImageFetchResponse;
  };
  "/media/categorySets": {
    request: Record<string, never>;
    response: CategorySetsResponse;
  };
  "/admin/categorySets/list": {
    request: Record<string, never>;
    response: AdminCategorySetsResponse;
  };
  "/admin/categorySets/coverage": {
    request: Record<string, never>;
    response: AdminCategoryCoverageResponse;
  };
  "/admin/categorySets/save": {
    request: AdminCategorySetSaveRequest;
    response: AdminCategorySetsResponse;
  };
  "/admin/categorySets/delete": {
    request: AdminCategorySetDeleteRequest;
    response: AdminCategorySetsResponse;
  };
  "/admin/categorySets/reset": {
    request: Record<string, never>;
    response: AdminCategorySetsResponse;
  };
  "/admin/categorySets/uploadIcon": {
    request: AdminCategorySetUploadIconRequest;
    response: AdminCategorySetUploadIconResponse;
  };
  "/admin/aiconfig/get": {
    request: Record<string, never>;
    response: AdminAiConfigResponse;
  };
  "/admin/aiconfig/save": {
    request: AdminAiConfigSaveRequest;
    response: AdminAiConfigResponse;
  };
  "/admin/aiconfig/reset": {
    request: Record<string, never>;
    response: AdminAiConfigResponse;
  };
  "/admin/dashboard/stats": {
    request: Record<string, never>;
    response: AdminDashboardStatsResponse;
  };
  "/userfile/upload": { request: FileUploadRequest; response: FileRefInfo };
  "/userfile/uploadChunkedInit": {
    request: Omit<FileUploadRequest, 'fileData' | 'previews'> & {
      fileSize: number;
      chunkSize: number;
      chunkCount: number;
    };
    response: FileRefInfo;
  };
  "/userfile/uploadPreview": {
    // Thumbnails ride separately from the file: the binary and chunked upload routes carry
    // metadata in a header, where a base64 JPEG does not fit. `iv` is the preview's own
    // AES-GCM iv — it is never the file's, which already covers the file's own bytes.
    request: { fileId: string; previewId?: string; data: string; iv?: string };
    response: { fileId: string; previewId: string };
  };
  "/userfile/getCiphertextChunkRange": {
    request: { fileId: string; startChunk: number; chunkCount: number };
    // Binary octet-stream (framed chunks). Use RemoteRequester.remoteRequestRaw().
    response: any;
  };
  /** Server side of `/ai/image/credits`. Calls no model. */
  "/usertask/imageCredits": {
    request: Record<string, never>;
    response: AiImageCredits;
  };
  "/usertask/generateImage": {
    request: GenerateImageRequest;
    response: GenerateImageResponse;
  };
  "/usertask/request": { request: UserTaskRequest; response: any[] };
  "/usertask/stream": {
    request: UserTaskStreamRequest;
    response: StreamCompleteEvent;
  };

  // Wikipedia Deep Dive (background feature)
  "/wikiDeepDive/start": {
    request: {
      draftId: string;
      sessionId: string;
      titleOrUrl: string;
      numPosts?: number;
      guidance?: string;
      contentMode?: 'generated' | 'excerpt_only';
      pageStrategy?: 'single_page' | 'distinct_pages';
      focus?: string;
      approvedPageTitles?: string[];
      plannerModel?: string;
    };
    response: { success: boolean; message?: string };
  };
  "/wikiDeepDive/propose": {
    request: {
      draftId: string;
      sessionId: string;
      titleOrUrl: string;
      numPosts?: number;
      guidance?: string;
      contentMode?: 'generated' | 'excerpt_only';
      pageStrategy?: 'single_page' | 'distinct_pages';
      focus?: string;
      notes?: string;
      plannerModel?: string;
    };
    response: { proposal: { pages: Array<{ title: string; reason?: string }> } };
  };
  "/wikiDeepDive/getDraft": {
    request: { draftId: string };
    response: { draft: any | null };
  };
  "/wikiDeepDive/cancel": {
    request: { draftId: string };
    response: { success: true };
  };
  "/wikiDeepDive/clearDraft": {
    request: { draftId: string };
    response: { success: true };
  };
}

export type RouteRequest<K extends keyof ApiRouteMap> = ApiRouteMap[K] extends {
  request: infer R;
}
  ? R
  : never;

export type RouteResponse<
  K extends keyof ApiRouteMap
> = ApiRouteMap[K] extends { response: infer R } ? R : never;

/**
 * ParameterizedRouteMap - Routes with dynamic path parameters
 *
 * These routes require path parameters to be substituted at runtime.
 * Use helper functions to build the final URL with parameters.
 *
 * Example:
 *   buildRoute('/content/:refType/:refId/:filename', { refType: 'item', refId: '123', filename: 'doc.pdf' })
 *   => '/content/item/123/doc.pdf'
 */
export interface ParameterizedRouteMap {
  "/content/:refType/:refId/:filename": {
    params: { refType: string; refId: string; filename: string };
    request: {};
    response: { data: Buffer | string; contentType: string; filename: string };
  };
  "/image/get/:filename": {
    params: { filename: string };
    request: {};
    response: { data: Buffer | string; contentType: string };
  };
  "/userfile/get/:id": {
    params: { id: string };
    request: {};
    response: { data: Buffer | string; contentType: string; filename?: string };
  };
}

/**
 * Helper type to extract path parameters from a parameterized route
 */
export type RouteParams<
  T extends keyof ParameterizedRouteMap
> = ParameterizedRouteMap[T]["params"];

/**
 * Helper function to build a parameterized route URL
 */
export function buildParameterizedRoute<K extends keyof ParameterizedRouteMap>(
  route: K,
  params: RouteParams<K>
): string {
  let url = route as string;
  for (const [key, value] of Object.entries(params)) {
    url = url.replace(`:${key}`, encodeURIComponent(String(value)));
  }
  return url;
}

/**
 * Routes where authentication is optional (auth not required, but token used if available).
 * All other routes require authentication by default.
 *
 * These routes will:
 * - Proceed without auth token if user is not logged in
 * - Include auth token if user IS logged in (for personalized responses)
 *
 * Server uses `authenticateOptionalJWT` for these routes.
 */
export const authOptionalRoutes: Array<keyof ApiRouteMap> = [
  // Root/health check
  "/",

  // Auth routes (user is logging in, registering, or recovering access)
  "/auth/signin",
  "/auth/signinlocal",
  "/auth/register",
  "/auth/tokenLogin",
  "/auth/providerLogin/fail",
  "/auth/providerLogin/describe",
  "/auth/providerLogin/confirmPending",
  "/auth/recoverAccountAccess",
  "/auth/resetPassword",
  "/auth/resetPasswordRequest",
  "/auth/recoverPassword",
  "/auth/startEmailVerification",
  "/auth/completeEmailVerification",
  "/auth/genUniqueUsername",
  "/auth/providerLogin/create",
  "/auth/providerLogin/status",
  "/auth/providerLogin/verify",
  "/auth/providerLogin/confirmSession",
  "/auth/provider/apple",
  "/auth/passkey/challenge",
  "/auth/passkey/login",
  // Admin signin (separate auth flow)
  "/admin/signin",

  // Invite checking (before user has account)
  "/invite/checkCode",
  "/invite/getInfo",
  "/invite/findForSignup",

  // Published/public content (viewable without login)
  "/published/get",
  "/published/listChildren",
  "/published/view",
  "/published/countView",
  "/published/filteredSearch",
  "/published/categoryCoverage",
  "/published/listRecent",
  "/published/listForMap",
  "/published/matchForURL",
  "/published/collectionsByUser",
  "/published/reviewsByUser",
  "/published/getGalleryGroupAndItems",
  "/published/listGroupIdsForGallery",
  "/published/listWithIds",
  "/published/listWithChild",
  "/published/collectionItemFeed",
  // A finished curation review is read wherever the item page is
  "/curationReview/listForItem",

  // Thinking Puzzles catalog — the app is `requiresLogin: false`, so guest play reads it too
  "/thinkingPuzzles/catalog",

  // Kindredly's default block page collections (HAT-1268): the block page may show before sign-in
  "/blockPage/defaults",

  // Public user profiles
  "/user/public/get",

  // Reviews (can view without auth)
  "/review/listForItem",

  // Realm recovery on a home box: an empty box has nobody to authenticate as, and after a restore
  // nobody has a credential yet. Gated on the `lite` profile and on the recovery phrase instead.
  "/realm/restore/list",
  "/realm/restore/preflight",
  "/realm/restore/run",
  "/realm/claim/list",
  "/realm/claim/withPassword",

  // System routes
  "/system/status",
  "/system/version",
  "/system/contactRequest",

  // Plugin list (public)
  "/plugin/list",

  // Plans list (viewable before signup)
  "/plans/list",

  // Store config (needed for payment setup)
  "/store/config",

  // Server settings (needed for client config)
  "/serverSettings/get",

  // Finding and testing a personal server -- all of it happens before anyone signs in
  "/serverSettings/discover",
  "/serverSettings/checkUrl",

  // Public file access
  "/pubfile/get",

  // Resource categories (public browsing)
  "/data/categories",
];

/**
 * Helper to check if a route requires authentication
 */
export function isAuthOptionalRoute(path: string): boolean {
  return authOptionalRoutes.includes(path as keyof ApiRouteMap);
}
