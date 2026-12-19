import { MessageTranslationPreview } from "../../components/inputs/MessageTranslationPreview.js";
import { useMessageTranslation, type TranslationSendOutcome } from "../../hooks/useMessageTranslation.js";
import { creatorLanguageSamples, siteLanguage, translationIdentity } from "../../lib/message-translation.js";
import { LoadedListBackToTop } from "../../components/navigation/LoadedListBackToTop.js";
import { CompactProductField } from "../../components/ecommerce/CompactProductField.js";
import { affiliateMessageAccountOptions } from "./components/affiliate-message-accounts.js";
import { AffiliateCampaignInvitationComposer } from "./components/AffiliateCampaignInvitationComposer.js";
import {
  AffiliateMessageAttachmentCard,
  affiliateAttachmentTypeLabelKey,
} from "./components/AffiliateMessageAttachmentCard.js";
import { AffiliateSampleShipment } from "./components/AffiliateSampleShipment.js";
import { AffiliateSampleContentSection } from "./components/AffiliateSampleContentSection.js";
import { AffiliateCreatorContentsPanel } from "./components/AffiliateCreatorContentsPanel.js";
import { AffiliateShopScopeControl } from "./components/AffiliateShopScopeControl.js";
import { groupContentPreviewsBySample } from "./affiliate-sample-content.js";
import {
  affiliateTimelinePageInfo,
  mergeSampleDetailPages,
  mergePlatformDetailPages,
} from "./affiliate-loaded-pages.js";
import { useAffiliateLoadedQuery } from "./hooks/useAffiliateLoadedQuery.js";
import { useAffiliateSampleIgnore } from "./hooks/useAffiliateSampleIgnore.js";
import { AffiliateSampleReviewDialog } from "./components/AffiliateSampleReviewDialog.js";
import { AffiliateCreatorExportButton } from "./components/AffiliateCreatorExportButton.js";
import { AffiliateClaimCreatorButton } from "./components/AffiliateClaimCreatorButton.js";
import { AffiliateReleaseCreatorButton } from "./components/AffiliateReleaseCreatorButton.js";
import { AffiliateMessageSendError } from "./components/AffiliateMessageSendError.js";
import { CreatorPerformanceInsights } from "./components/CreatorPerformanceInsights.js";
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type ComponentProps,
} from "react";
import { useTranslation } from "react-i18next";
import panelI18n from "../../i18n/index.js";
import {
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedTime,
} from "../../lib/format-datetime.js";
import { observer } from "mobx-react-lite";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { getSnapshot, isStateTreeNode } from "mobx-state-tree";
import { Select } from "../../components/inputs/Select.js";
import { MessageEmojiButton } from "../../components/inputs/MessageEmojiButton.js";
import { MessageAttachmentPreviews } from "../../components/inputs/MessageAttachmentPreviews.js";
import { MediaGallery } from "../../components/media/MediaGallery.js";
import { useMessageAttachmentDrafts } from "../../hooks/useMessageAttachmentDrafts.js";
import {
  useLoadedRowInAddress,
  useWorkspaceViewId,
  useWorkspaceViewParam,
} from "../../lib/workspace-tab-context.js";
import {
  AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE,
  AffiliateBusinessDeveloperSelect,
  affiliateBusinessDeveloperSearchTerms,
} from "../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import {
  TkAlert,
  TkBadge,
  type TkBadgeTone,
  TkButton,
  TkChatMessage,
  TkChatRefCard,
  TkChatRefStack,
  TkChatThread,
  TkCheckbox,
  TkChoiceCards,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkFormGroup,
  TkFormStack,
  TkInfoTip,
  TkIconButton,
  TkInset,
  TkInteractiveTableRow,
  TkLaneLegend,
  TkLaneRow,
  TkLaneTimeline,
  TkRowList,
  TkRowListHeader,
  TkRowListRow,
  TkSideDrawer,
  TkCopyChip,
  TkKeyValueList,
  TkMetric,
  TkNumberTicker,
  TkModalBody,
  TkModalPanes,
  TkModalFooter,
  TkModalHeader,
  TkMenu,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPersonCell,
  TkPrivate,
  TkProgress,
  TkRecordCard,
  TkRecordCardFoot,
  TkRecordCardHead,
  TkRecordName,
  tkFocusRegionClass,
  TkRoundAvatar,
  TkStackedBadge,
  TkSignalTrace,
  TkSkeleton,
  TkStatGrid,
  TkTimeline,
  TkTimelineDot,
  TkTimelineGap,
  TkTimelineItem,
  TkSwitch,
  TkPageEnter,
  TkText,
  TkTextArea,
  tkTextClass,
  tkTextRole,
  TkSegmented,
  TkStack,
  TkTableFrame,
  TkTabs,
  usePrivacyMode,
  TkHoverTip,
  TkTooltip,
} from "../../components/design-system/index.js";
import { MASKED_NAME_PLACEHOLDER } from "../../lib/privacy-placeholder.js";
import {
  filterBarLabels,
  paginationJumpLabels,
  paginationLabels,
  paginationPageSizeLabels,
  paginationSummary,
} from "../../lib/pattern-labels.js";
import {
  shopDisplayLabel,
  shopSelectSearchTerms,
  type ShopDisplayLabel,
} from "../../lib/shop-display.js";
import { LoadingSpinner } from "../../components/LoadingSpinner.js";
import { TkConfirmDialog as ConfirmDialog } from "../../components/design-system/index.js";
import { TkModal as Modal } from "../../components/design-system/index.js";
import {
  TK_CHART_TONE,
  TkBarRow,
  TkCellStack,
  TkChartHistogram,
  TkChartLegend,
  TkDecisionBundle,
  TkDecisionCell,
  TkDecisionFacts,
  TkDecisionLead,
  TkDecisionReason,
  TkDecisionRow,
  TkDisclosure,
  TkDisclosureTrigger,
  TkFigureBadge,
  TkIconTile,
  TkSelectableList,
  TkSelectableListItem,
  TkTag,
  tkAvatarClass,
  tkAvatarFallbackClass,
  type TkChartTone,
} from "../../components/design-system/index.js";
import { useToast } from "../../components/Toast.js";
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  InfoIcon,
  RefreshIcon,
  ShopIcon,
  UserIcon,
} from "../../components/icons.js";
import { RemoteMediaImage } from "../../components/images/RemoteMediaImage.js";
import { getHost } from "../../host/index.js";
import { CLOUD_REST } from "@rivonclaw/core/api-contract";
import { cloudFetchJson } from "../../api/cloud-client.js";
import { uploadFileInChunks } from "../../api/chunked-upload.js";
import { graphQLErrorCode, graphQLErrorExtensions } from "../../lib/graphql-error-code.js";
import {
  businessDeveloperShopScopeErrorKey,
  ownerAssignmentCandidates,
} from "../../lib/affiliate-bd-shop-scope.js";
import {
  AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS,
  useAffiliateWorkbenchRefresh,
} from "./useAffiliateWorkbenchRefresh.js";
import {
  affiliateProposalDecisionApplied,
  latestAffiliateProposal,
} from "./affiliate-proposal-state.js";
import { sampleOrderIdForCard } from "./affiliate-sample-order-id.js";
import { hasFullAffiliateControl, isBusinessDeveloperOnly } from "../../lib/permission-scope.js";
import { useAffiliateAccess } from "../../hooks/useAffiliateAccess.js";
import { useAffiliateStaffDirectory } from "../../hooks/useAffiliateStaffDirectory.js";
import {
  affiliateAccessCreatorTab,
  affiliateAccessMaySeeCreatorTab,
  affiliateAccessMaySeeSurface,
  type AffiliateCreatorDetailTab,
} from "../../lib/affiliate-access.js";
import {
  affiliateStaffDeveloperOptions,
  mergeAffiliateStaffDevelopers,
} from "../../lib/affiliate-staff-directory.js";
import { AffiliateStaffNotice } from "../../components/ecommerce/AffiliateStaffNotice.js";
import { AffiliateAllocationControl } from "./components/AffiliateAllocationControl.js";
import {
  AFFILIATE_WORKBENCH_MY_BD_VALUE,
  affiliateWorkbenchBdInput,
  affiliateWorkbenchBdOptions,
} from "./affiliate-workbench-bd-filter.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  AffiliateSampleIgnoreButton,
  AffiliateSampleShopIdentity,
  SampleReviewResult,
  AffiliateSampleOriginBadge,
  affiliateSampleSourceLabel,
  affiliateSampleStatusLabel,
} from "./components/AffiliateSampleReview.js";
import { AffiliateActorLabel } from "../../components/ecommerce/AffiliateActorLabel.js";
import { formatAffiliateActor } from "../../lib/affiliate-actor.js";
import { AffiliateCreatorManagementActions } from "./components/AffiliateCreatorManagementActions.js";
import { AffiliateDeveloperDetailHost } from "../../components/affiliate-team/AffiliateDeveloperDetailHost.js";
import { AffiliateProtectionDirectory } from "./components/AffiliateProtectionDirectory.js";
import { sortAffiliateSamplesPendingFirst } from "./affiliate-sample-order.js";
import {
  CreatorPerformanceCaption,
  CreatorPerformanceCompactRow,
  CreatorPerformanceSnapshotCard,
} from "./components/AffiliateCreatorPerformanceSnapshot.js";
import {
  CreatorDetailScopeControl,
  CreatorGlobalInformation,
} from "./components/CreatorDetailScopeControl.js";
import { useCreatorScopeConversation } from "./components/useCreatorScopeConversation.js";
import {
  matchesCreatorShop,
  matchesCreatorProposalShop,
  creatorProposalRequiresGlobalView,
  creatorScopeTimeline,
  mergeCreatorScopeTimeline,
  creatorScopeWorkSummary,
} from "./creator-detail-scope.js";
import {
  AFFILIATE_ACTION_PROPOSALS_QUERY,
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_ESCALATION_PAGE_QUERY,
  AFFILIATE_RESOLVE_ESCALATION_MUTATION,
  AFFILIATE_COLLABORATION_DETAIL_QUERY,
  REFRESH_AFFILIATE_MESSAGE_TARGET_COLLABORATION_MUTATION,
  REFRESH_AFFILIATE_MESSAGE_CARDS_MUTATION,
  AFFILIATE_COLLABORATIONS_QUERY,
  AFFILIATE_CREATOR_CONTACT_STATE_QUERY,
  AFFILIATE_CREATOR_PROFILE_QUERY,
  AFFILIATE_CREATOR_RELATIONSHIP_DETAIL_QUERY,
  AFFILIATE_CREATORS_QUERY,
  AFFILIATE_CREATOR_SYSTEM_TAG_DEFINITIONS_QUERY,
  AFFILIATE_RELATIONSHIP_PLATFORM_COLLABORATIONS_QUERY,
  AFFILIATE_RELATIONSHIP_SAMPLE_APPLICATIONS_QUERY,
  AFFILIATE_SAMPLE_APPLICATION_STATE_QUERY,
  AFFILIATE_RELATIONSHIP_TIMELINE_QUERY,
  AFFILIATE_OPERATIONAL_PROJECTION_HEALTH_QUERY,
  AFFILIATE_OPEN_COLLABORATION_SETTINGS_QUERY,
  AFFILIATE_PRODUCT_SUMMARIES_QUERY,
  ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
  UPDATE_AFFILIATE_CREATOR_RELATIONSHIP_SELLER_METADATA_MUTATION,
  CREATOR_MANUAL_TAGS_QUERY,
  CREATE_AFFILIATE_OPEN_COLLABORATION_MUTATION,
  CREATE_AFFILIATE_TARGET_COLLABORATION_MUTATION,
  DECIDE_ACTION_PROPOSAL_MUTATION,
  EDIT_AFFILIATE_OPEN_COLLABORATION_SAMPLE_RULE_MUTATION,
  EDIT_AFFILIATE_OPEN_COLLABORATION_SETTINGS_MUTATION,
  REMOVE_AFFILIATE_OPEN_COLLABORATION_MUTATION,
  REMOVE_AFFILIATE_TARGET_COLLABORATION_MUTATION,
  REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
  REOPEN_SOFT_REJECTED_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
  SEND_AFFILIATE_CREATOR_MESSAGE_MUTATION,
  MARK_AFFILIATE_CONVERSATION_HANDLED_MUTATION,
  SET_AFFILIATE_CREATOR_EMAIL_MUTATION,
  SET_AFFILIATE_CREATOR_WHATSAPP_MUTATION,
  PROTECT_AFFILIATE_CREATOR_RELATIONSHIP_MUTATION,
  REMOVE_AFFILIATE_CREATOR_RELATIONSHIP_PROTECTION_MUTATION,
  UPDATE_AFFILIATE_TARGET_COLLABORATION_MUTATION,
} from "../../api/shops-queries.js";
import {
  creatorSampleTierDisplay,
  creatorSampleTierLabel,
  highestCreatorSampleTier,
} from "./affiliate-creator-tiers.js";
import { creatorSystemTagLabel } from "./affiliate-creator-system-tags.js";
import { AffiliateCreatorFilterGroups } from "./components/AffiliateCreatorFilterGroups.js";
import {
  AffiliateProposalStock,
  type AffiliateProposalStockItem,
} from "./components/AffiliateProposalStock.js";
import {
  AffiliateCreatorManualTagEditor,
  type CreatorManualTagChange,
  type CreatorSystemTagChange,
} from "./components/AffiliateCreatorManualTagEditor.js";
import { AffiliateMetricLabel } from "./components/AffiliateMetricLabel.js";
import {
  AffiliateWorkbenchEntityTabs,
  type AffiliateWorkbenchEntityOpenTarget,
} from "./components/AffiliateWorkbenchEntityTabs.js";
import { AffiliateLifecycleValueStrip } from "./components/AffiliateLifecycleValueStrip.js";
import { AffiliateWorkbenchTimeFilter } from "./components/AffiliateWorkbenchTimeFilter.js";
import {
  ALL_TIME_WORKBENCH_FILTER,
  affiliateWorkbenchTimeBounds,
  affiliateWorkbenchTimeFilterKey,
  affiliateWorkbenchTimeSelection,
  type AffiliateWorkbenchTimeFilter as AffiliateWorkbenchTimeFilterValue,
} from "./affiliate-workbench-time-filter.js";
import { ProductSummaryCard, formatProductSummaryPrice } from "./components/ProductSummaryCard.js";
import {
  AffiliateDetailModal,
  AffiliatePageFrame,
  AffiliatePageHeader,
  AffiliateToolbar,
  affiliateEntityCardClassName,
  type AffiliateEntityCardVariant,
} from "../../components/affiliate-team/AffiliateUi.js";
import "./components/AffiliateUi.css";
import "./components/AffiliateMessageTargetCollaborationCard.css";
import "./AffiliateWorkbenchPage.css";
import {
  AFFILIATE_WORKBENCH_TABS,
  affiliateWorkbenchKind,
  affiliateWorkbenchTabs,
  affiliateWorkbenchTabTutorialId,
  type AffiliateWorkbenchTab,
} from "./affiliate-workbench-tabs.js";
import {
  AFFILIATE_CREATORS_PAGE_TABS,
  resolveAffiliateCreatorsTab,
  visibleAffiliateCreatorsTabs,
  type AffiliateCreatorsPageTab,
} from "./affiliate-creators-tabs.js";
import { AffiliateMessageSourceLabel } from "./components/AffiliateMessageSourceLabel.js";

type CreatorRelationshipWorkItem = {
  relationshipId: string;
  shopId: string;
  creatorId?: string | null;
  creatorOpenId?: string | null;
  creatorImId?: string | null;
  processingStatus: GQL.AffiliateRelationshipProcessingStatus;
  requiredAction: GQL.AffiliateRelationshipRequiredAction;
  processReasons: GQL.AffiliateWorkProcessReason[];
  lastInboundAt?: string | null;
  lastOutboundAt?: string | null;
  nextSellerActionAt?: string | null;
  stateUpdatedAt?: string | null;
  creatorProfile?: GQL.AffiliateCreatorIdentity | null;
  creatorRelation?: GQL.AffiliateCreatorRelationship | null;
  activeCollaborations: GQL.AffiliateCollaboration[];
  ambiguousCollaborations: GQL.AffiliateCollaboration[];
  focusCollaboration?: GQL.AffiliateCollaboration | null;
  pendingProposals: GQL.ActionProposal[];
  focusedProposal?: GQL.ActionProposal | null;
  productContext?: GQL.AffiliateWorkProductContext | null;
  primarySampleApplication?: GQL.SampleApplicationRecord | null;
  relatedSampleApplications?: GQL.SampleApplicationRecord[];
  workItem?: GQL.AffiliateWorkItem | null;
};

/** The id a creator's detail can be opened by again (from a link); a row without one has none. */
function creatorRelationshipIdOf(item: CreatorRelationshipDetailItem): string | null {
  return item.creatorRelation?.id ?? item.workItems?.[0]?.relationshipId ?? null;
}

export type CreatorRelationshipDetailItem = {
  creatorId: string;
  creatorProfile?: GQL.AffiliateCreatorIdentity | null;
  creatorRelation?: GQL.AffiliateCreatorRelationship | null;
  shopState?: GQL.AffiliateCreatorRelationshipShopState | null;
  managementItem?: AffiliateCreatorManagementItem | null;
  workItems?: CreatorRelationshipWorkItem[];
};

type AffiliateCreatorMessageProductReference = {
  productId: string;
  productSummary?: GQL.EcomProductSummary | null;
};

type AffiliateCreatorMessageSampleApplicationReference = {
  platformApplicationId: string;
  sampleApplicationRecord?: GQL.SampleApplicationRecord | null;
};

type AffiliateCreatorMessageTargetCollaborationReference = {
  platformTargetCollaborationId: string;
  affiliateCollaboration?: GQL.AffiliateCollaboration | null;
};

type AffiliateConversationMessage = GQL.AffiliateCreatorMessageHistoryItem & {
  conversationIndex?: string | number | null;
  createTime?: number | null;
  rawContent?: string | null;
  senderId?: string | null;
  productRefs?: AffiliateCreatorMessageProductReference[] | null;
  sampleApplicationRefs?: AffiliateCreatorMessageSampleApplicationReference[] | null;
  targetCollaborationRefs?: AffiliateCreatorMessageTargetCollaborationReference[] | null;
};

type StagedAffiliateAttachment = {
  draftAssetId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  inline: boolean;
};

const HISTORY_STATUS_FILTERS = [
  "ALL",
  GQL.AffiliateCollaborationStatus.Active,
  GQL.AffiliateCollaborationStatus.Paused,
  GQL.AffiliateCollaborationStatus.Expiring,
  GQL.AffiliateCollaborationStatus.Terminating,
  GQL.AffiliateCollaborationStatus.Expired,
  GQL.AffiliateCollaborationStatus.Cancelled,
  GQL.AffiliateCollaborationStatus.Failed,
] as const;

type HistoryStatusFilter = (typeof HISTORY_STATUS_FILTERS)[number];
type HistoryTypeFilter = "ALL" | GQL.AffiliateCollaborationType;
/** Backend `extensions.code` for an approval TikTok refused; the application stays pending. */
const SAMPLE_APPROVAL_REFUSED_BY_PLATFORM = "SAMPLE_APPROVAL_REFUSED_BY_PLATFORM";
const CREATOR_RELATIONSHIP_WORK_PAGE_SIZE = 24;
const AFFILIATE_TIMELINE_PAGE_SIZE = 25;
const AFFILIATE_CREATORS_PAGE_SIZE = 24;
const AFFILIATE_PROPOSAL_PAGE_SIZE = 20;
export const AFFILIATE_PROPOSAL_PAGE_SIZE_OPTIONS = [25, 50] as const;
export type AffiliateProposalPageSize = (typeof AFFILIATE_PROPOSAL_PAGE_SIZE_OPTIONS)[number];
const DEFAULT_AFFILIATE_PROPOSAL_PAGE_SIZE: AffiliateProposalPageSize = 25;
/** Chips beyond this many collapse into a single "+N" chip. */
const CREATOR_MANUAL_TAG_CHIP_LIMIT = 3;
const PROJECTION_DATASET_I18N_KEY: Record<string, string> = {
  COLLABORATIONS: "ecommerce.affiliateWorkspace.projectionDataset.COLLABORATIONS",
  SAMPLE_APPLICATIONS: "ecommerce.affiliateWorkspace.projectionDataset.SAMPLE_APPLICATIONS",
};
const PROJECTION_STATUS_I18N_KEY: Record<string, string> = {
  NOT_STARTED: "ecommerce.affiliateWorkspace.projectionStatus.NOT_STARTED",
  SYNCING: "ecommerce.affiliateWorkspace.projectionStatus.SYNCING",
  READY: "ecommerce.affiliateWorkspace.projectionStatus.READY",
  DEGRADED: "ecommerce.affiliateWorkspace.projectionStatus.DEGRADED",
  BOOTSTRAPPING: "ecommerce.affiliateWorkspace.projectionStatus.BOOTSTRAPPING",
  PROVIDER_WINDOW_LIMITED: "ecommerce.affiliateWorkspace.projectionStatus.PROVIDER_WINDOW_LIMITED",
};
type AffiliateCreatorManagementItem = GQL.AffiliateCreatorManagementItem;
type CollaborationWorkViewModel = {
  badge: string;
  badgeTone: "attention" | "waiting" | "done" | "blocked";
  stage: string;
  title: string;
  description: string;
  ownerLabel: string;
};

/**
 * Canonical backend-frozen prediction evidence (ADR-058 cutover): the typed
 * `predictionEvidence` field on a snapshot, written verbatim by the backend.
 * Null evidence means the prediction request itself failed (rendered from the
 * snapshot's own status/message); a snapshot with status OK but no evidence
 * is a data-contract violation and renders an explicit error state. There is
 * no legacy-shape fallback.
 */
export type AffiliatePredictionEvidenceState =
  | { kind: "EVIDENCE"; evidence: GQL.AffiliatePredictionEvidence }
  | { kind: "REQUEST_FAILED"; status: string; message: string | null }
  | { kind: "CONTRACT_VIOLATION" };

type AffiliatePredictionSignalLike = {
  status: GQL.AffiliateModelSignalStatus;
  error?: {
    code: GQL.AffiliatePredictionErrorCode;
    message?: string | null;
  } | null;
};

type AffiliatePredictionSnapshotView = {
  status: string;
  message?: string | null;
  predictionEvidence?: GQL.AffiliatePredictionEvidence | null;
  output?: unknown;
  sourceCacheId?: string | null;
  scenario?: string | null;
  capturedAt?: string | null;
  predictedAt?: string | null;
  subject?: {
    sampleApplicationRecordId?: string | null;
    platformApplicationId?: string | null;
    productId?: string | null;
  } | null;
  resolvedContext?: {
    shopId?: string | null;
    sampleApplicationRecordId?: string | null;
    platformApplicationId?: string | null;
    productId?: string | null;
    productTitle?: string | null;
  } | null;
};

export type AffiliateSampleProposalReviewRow = {
  stepId: string;
  shopId: string | null;
  sampleApplicationRecordId: string | null;
  platformApplicationId: string | null;
  productId: string | null;
  productTitle: string | null;
  productSellerSku: string | null;
  /** The product this Sample acts on, resolved from the proposal's per-product
   * summaries. Feeds the compact product strip; null when no summary matches. */
  productSummary: GQL.EcomProductSummary | null;
  /** Current stock summed across the product's SKUs; null when the backend
   * could not produce a complete total (any SKU without a stock number). */
  productTotalAvailableQuantity: number | null;
  decision: GQL.AffiliateSampleReviewDecision;
  executionMode: GQL.AffiliateSampleReviewExecutionMode;
  rejectReason: string | null;
  rejectReasonExplanation: string | null;
  predictionSnapshot: AffiliatePredictionSnapshotView | null;
};

function affiliateSnapshot<T>(value: T | null | undefined): any {
  if (!value) return null;
  return isStateTreeNode(value as any) ? getSnapshot(value as any) : value;
}

function mergeById<T>(
  items: T[],
  identity: (item: T) => string | null | undefined = (item) => (item as { id?: string | null }).id,
): T[] {
  const merged = new Map<string, T>();
  for (const item of items) {
    const id = identity(item);
    if (!id) continue;
    merged.set(id, item);
  }
  return [...merged.values()];
}

export function selectAffiliateProposalItems<T>(
  queryItems: T[] | undefined,
  storedItems: T[],
): T[] {
  return queryItems === undefined ? storedItems : queryItems;
}

export function hydrateAffiliateProposalProjection(
  projection: {
    proposal: unknown;
    affiliateCollaboration?: unknown | null;
    sampleApplicationRecord?: unknown | null;
    creatorProfile?: unknown | null;
    productSummary?: unknown | null;
  },
  authoritativeProposal?: GQL.ActionProposal,
): GQL.ActionProposal {
  const storedProposal = affiliateSnapshot(projection.proposal) ?? {};
  const proposal = authoritativeProposal
    ? latestAffiliateProposal(affiliateSnapshot(authoritativeProposal), storedProposal)
    : storedProposal;
  return {
    ...proposal,
    affiliateCollaboration: affiliateSnapshot(
      projection.affiliateCollaboration ?? (proposal as any).affiliateCollaboration,
    ),
    sampleApplicationRecord: affiliateSnapshot(
      projection.sampleApplicationRecord ?? (proposal as any).sampleApplicationRecord,
    ),
    creatorProfile: affiliateSnapshot(
      projection.creatorProfile ?? (proposal as any).creatorProfile,
    ),
    productSummary: affiliateSnapshot(
      projection.productSummary ?? (proposal as any).productSummary,
    ),
  } as GQL.ActionProposal;
}

type AffiliateWorkspaceStore = {
  upsertAffiliateActionProposal?: (proposal: GQL.ActionProposal | null | undefined) => void;
  upsertAffiliateCreatorRelationship?: (
    relationship: GQL.AffiliateCreatorRelationship | null | undefined,
  ) => void;
  upsertAffiliateCreatorProfile?: (
    profile: GQL.AffiliateCreatorIdentity | null | undefined,
  ) => void;
  upsertAffiliateProductSummary?: (product: GQL.EcomProductSummary | null | undefined) => void;
  upsertAffiliateSampleApplicationRecord?: (
    sample: GQL.SampleApplicationRecord | null | undefined,
  ) => void;
  relationshipProjection?: (creatorRelationshipId: string) => unknown;
  proposalProjection?: (proposalId: string) => unknown;
};

function relationshipProjectionSnapshot(
  workspace: AffiliateWorkspaceStore | null | undefined,
  creatorRelationshipId: string | null | undefined,
): any | null {
  if (!workspace || !creatorRelationshipId) return null;
  return affiliateSnapshot(workspace.relationshipProjection?.(creatorRelationshipId));
}

function proposalProjectionSnapshot(
  workspace: AffiliateWorkspaceStore | null | undefined,
  proposalId: string | null | undefined,
): any | null {
  if (!workspace || !proposalId) return null;
  return affiliateSnapshot(workspace.proposalProjection?.(proposalId));
}

function productContextFromProjection(
  projection: any | null | undefined,
): GQL.AffiliateWorkProductContext | null {
  const product = projection?.productSummaries?.[0] ?? projection?.productSummary ?? null;
  if (!product?.productId) return null;
  return {
    productId: product.productId,
    title: product.title ?? null,
    imageUrl: product.coverImage ?? null,
    source: "relationship",
  } as GQL.AffiliateWorkProductContext;
}

const PROPOSAL_FILTERS = [
  GQL.ActionProposalStatus.Pending,
  "ALL",
  GQL.ActionProposalStatus.Approved,
  GQL.ActionProposalStatus.Executed,
  GQL.ActionProposalStatus.ExecutionFailed,
  GQL.ActionProposalStatus.Rejected,
  GQL.ActionProposalStatus.RevisionRequested,
  GQL.ActionProposalStatus.Superseded,
  GQL.ActionProposalStatus.Expired,
] as const;

type ProposalFilter = (typeof PROPOSAL_FILTERS)[number];

const PROPOSAL_TYPE_FILTERS = [
  "ALL",
  GQL.ActionProposalType.NoActionNeeded,
  GQL.ActionProposalType.SendMessage,
  GQL.ActionProposalType.ReviewSampleApplication,
  GQL.ActionProposalType.ManageCreatorTag,
] as const;

type ProposalTypeFilter = (typeof PROPOSAL_TYPE_FILTERS)[number];

type AgentWorkspaceView = "PENDING" | "ALL";
const AFFILIATE_ESCALATION_PAGE_SIZE = 25;

interface AffiliateEscalationPanelRow {
  id: string;
  creatorRelationshipId: string;
  businessDeveloperId?: string | null;
  reason: string;
  question: string;
  context?: string | null;
  status: "OPEN" | "RESOLVED" | "CLOSED";
  notificationStatus: string;
  notificationAttemptCount: number;
  notificationLastError?: string | null;
  createdAt: string;
  updatedAt: string;
  creatorName?: string | null;
  creatorUsername?: string | null;
  creatorAvatarUrl?: string | null;
  businessDeveloperName?: string | null;
  sourceAgendaItemsSnapshotJson: string;
}

interface AffiliateEscalationPageData {
  affiliateEscalationPage: {
    items: AffiliateEscalationPanelRow[];
    totalCount: number;
    offset: number;
    limit: number;
  };
}

type AffiliateActionProposalPageData = {
  affiliateActionProposalPage: {
    items: GQL.ActionProposal[];
    nextCursor?: string | null;
    hasMore: boolean;
  };
};

type ReadAffiliateActionProposalPageInput = GQL.ReadActionProposalsInput & {
  cursor?: string | null;
};

type AffiliateProposalPageBuffer = {
  queryKey: string;
  items: GQL.ActionProposal[];
  nextCursor: string | null;
  hasMore: boolean;
};

export function affiliateProposalPageQueryKey(filters: {
  userId?: string | null;
  shopId?: string | null;
  businessDeveloperId?: string | null;
  status?: GQL.ActionProposalStatus;
  type?: GQL.ActionProposalType;
  search?: string | null;
  /**
   * `affiliateWorkbenchTimeFilterKey` of the active range. A backend cursor is
   * bound to the range that minted it and is rejected outright when replayed
   * under another, so the range keys the buffer like every other filter.
   */
  timeRange?: string | null;
}): string {
  return JSON.stringify([
    filters.userId ?? "",
    filters.shopId ?? "",
    filters.businessDeveloperId ?? "",
    filters.status ?? "ALL",
    filters.type ?? "ALL",
    filters.timeRange ?? "",
    filters.search?.trim() ?? "",
  ]);
}

export function emptyAffiliateProposalPageBuffer(queryKey: string): AffiliateProposalPageBuffer {
  return {
    queryKey,
    items: [],
    nextCursor: null,
    hasMore: false,
  };
}

export function replaceAffiliateProposalPageBuffer(
  queryKey: string,
  page: AffiliateActionProposalPageData["affiliateActionProposalPage"],
): AffiliateProposalPageBuffer {
  return {
    queryKey,
    items: page.items,
    nextCursor: page.nextCursor ?? null,
    hasMore: page.hasMore,
  };
}

export function appendAffiliateProposalPageBuffer(
  current: AffiliateProposalPageBuffer,
  queryKey: string,
  page: AffiliateActionProposalPageData["affiliateActionProposalPage"],
): AffiliateProposalPageBuffer {
  if (current.queryKey !== queryKey) return current;
  return {
    queryKey,
    items: mergeAffiliateProposalPage(current.items, page.items),
    nextCursor: page.nextCursor ?? null,
    hasMore: page.hasMore,
  };
}

export function mergeAffiliateProposalPage(
  current: GQL.ActionProposal[],
  incoming: GQL.ActionProposal[],
): GQL.ActionProposal[] {
  return mergeById([...current, ...incoming]);
}

/**
 * Cursor stack behind the paged "all Agent work" view. The backend proposal
 * page is cursor-only (no offset, no total), so previous/next navigation is
 * modelled as a stack of the cursors that fetched each visited page:
 * `cursors[n]` fetches page `n`, page 0 is always fetched from `null`, and the
 * invariant `cursors.length === pageIndex + 1` holds after every transition.
 */
export type AffiliateProposalPageCursorStack = {
  filterKey: string;
  pageSize: AffiliateProposalPageSize;
  pageIndex: number;
  cursors: (string | null)[];
};

export function initialAffiliateProposalPageCursorStack(
  filterKey: string,
  pageSize: AffiliateProposalPageSize = DEFAULT_AFFILIATE_PROPOSAL_PAGE_SIZE,
): AffiliateProposalPageCursorStack {
  return { filterKey, pageSize, pageIndex: 0, cursors: [null] };
}

/** Returns the stack unchanged for the same filters, otherwise a fresh page 0 keeping the page size. */
export function resetAffiliateProposalPageCursorStack(
  stack: AffiliateProposalPageCursorStack,
  filterKey: string,
): AffiliateProposalPageCursorStack {
  if (stack.filterKey === filterKey) return stack;
  return initialAffiliateProposalPageCursorStack(filterKey, stack.pageSize);
}

/** Changing the page size invalidates every cursor (they are scoped to the limit), so it restarts at page 0. */
export function resizeAffiliateProposalPageCursorStack(
  stack: AffiliateProposalPageCursorStack,
  pageSize: AffiliateProposalPageSize,
): AffiliateProposalPageCursorStack {
  if (stack.pageSize === pageSize) return stack;
  return initialAffiliateProposalPageCursorStack(stack.filterKey, pageSize);
}

export function advanceAffiliateProposalPageCursorStack(
  stack: AffiliateProposalPageCursorStack,
  nextCursor: string | null | undefined,
): AffiliateProposalPageCursorStack {
  if (!nextCursor) return stack;
  return {
    ...stack,
    pageIndex: stack.pageIndex + 1,
    cursors: [...stack.cursors.slice(0, stack.pageIndex + 1), nextCursor],
  };
}

export function retreatAffiliateProposalPageCursorStack(
  stack: AffiliateProposalPageCursorStack,
): AffiliateProposalPageCursorStack {
  if (stack.pageIndex === 0) return stack;
  return {
    ...stack,
    pageIndex: stack.pageIndex - 1,
    cursors: stack.cursors.slice(0, stack.pageIndex),
  };
}

export function affiliateProposalPageCursor(
  stack: AffiliateProposalPageCursorStack,
): string | null {
  return stack.cursors[stack.pageIndex] ?? null;
}

/** Buffer key for one displayed page: the filters plus the page position, so a stale page response never lands on another page. */
export function affiliateProposalPagedQueryKey(
  filterKey: string,
  stack: AffiliateProposalPageCursorStack,
): string {
  return JSON.stringify([filterKey, stack.pageIndex, stack.pageSize]);
}

export function parseAffiliateProposalPageSize(value: string): AffiliateProposalPageSize {
  const pageSize = AFFILIATE_PROPOSAL_PAGE_SIZE_OPTIONS.find(
    (candidate) => String(candidate) === value,
  );
  if (!pageSize) {
    throw new Error(`Unsupported affiliate proposal page size: ${value}`);
  }
  return pageSize;
}

export function sortAffiliateProposalsNewestFirst(
  proposals: GQL.ActionProposal[],
): GQL.ActionProposal[] {
  return [...proposals].sort((left, right) => {
    const createdDifference =
      proposalTimestamp(right.createdAt) - proposalTimestamp(left.createdAt);
    if (createdDifference !== 0) return createdDifference;
    return right.id.localeCompare(left.id);
  });
}

export type AgentWorkBundle = {
  rootProposalId: string;
  proposal: GQL.ActionProposal;
  revisionHistory: GQL.ActionProposalRevisionSummary[];
};

export function groupAgentWorkBundles(proposals: GQL.ActionProposal[]): AgentWorkBundle[] {
  const bundles = new Map<string, AgentWorkBundle>();
  for (const proposal of proposals) {
    const rootProposalId = proposal.revisionRootProposalId || proposal.id;
    const existing = bundles.get(rootProposalId);
    const historyById = new Map<string, GQL.ActionProposalRevisionSummary>();
    for (const version of [
      ...(existing?.revisionHistory ?? []),
      ...(proposal.revisionHistory ?? []),
    ]) {
      historyById.set(version.id, version);
    }
    const current =
      !existing || proposal.revisionNumber > existing.proposal.revisionNumber
        ? proposal
        : existing.proposal;
    bundles.set(rootProposalId, {
      rootProposalId,
      proposal: current,
      revisionHistory: [...historyById.values()].sort(
        (left, right) =>
          left.revisionNumber - right.revisionNumber ||
          Date.parse(left.createdAt) - Date.parse(right.createdAt),
      ),
    });
  }
  return [...bundles.values()].sort(
    (left, right) => Date.parse(right.proposal.createdAt) - Date.parse(left.proposal.createdAt),
  );
}

function proposalTimestamp(value: string | null | undefined): number {
  if (!value) return 0;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function applyAffiliateProposalChange(
  current: GQL.ActionProposal[],
  proposal: GQL.ActionProposal,
  filters: {
    status?: GQL.ActionProposalStatus;
    type?: GQL.ActionProposalType;
    shopId?: string;
    businessDeveloperId?: string;
  },
): GQL.ActionProposal[] {
  const existingIndex = current.findIndex((candidate) => candidate.id === proposal.id);
  const targetsShop =
    !filters.shopId ||
    // Honest per-shop membership: the proposal's own acted-on shop set. The
    // steps and relationship clauses keep transitional coverage for change
    // payloads that do not yet carry shopIds (Desktop SSE mirror).
    (proposal.shopIds ?? []).includes(filters.shopId) ||
    proposal.steps.some((step) => step.shopId === filters.shopId) ||
    proposal.creatorRelationship?.shopStates.some((state) => state.shopId === filters.shopId);
  const hasBusinessDeveloperSnapshot = proposal.businessDeveloperIdSnapshot != null;
  const targetsBusinessDeveloper =
    filters.businessDeveloperId === AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE
      ? !hasBusinessDeveloperSnapshot
      : filters.businessDeveloperId === AFFILIATE_WORKBENCH_MY_BD_VALUE
        ? hasBusinessDeveloperSnapshot
        : !filters.businessDeveloperId || proposal.businessDeveloperIdSnapshot === filters.businessDeveloperId;
  const matches =
    (!filters.status || proposal.status === filters.status) &&
    (!filters.type || proposal.type === filters.type) &&
    targetsBusinessDeveloper &&
    (targetsShop || existingIndex >= 0);
  if (!matches) {
    return existingIndex < 0
      ? current
      : current.filter((candidate) => candidate.id !== proposal.id);
  }
  if (existingIndex < 0) return [proposal, ...current];
  return [proposal, ...current.filter((candidate) => candidate.id !== proposal.id)];
}

type AffiliateInsightSubject = {
  key: string;
  kind: "user" | "shop";
  label: string;
  /** Whether `label` is a platform shop name, and so must be masked. */
  labelSensitive: boolean;
  searchTerms?: readonly string[];
  shopId?: string;
};

type AffiliateInsightModelScope = "user" | "region" | "shop";

type AffiliateModelAvailabilityView = {
  modelFamily: string;
  modelStage: string;
  status: string;
  featureTemporalBasis: string;
  requestedTenantScope: string;
  requestedTenantId: string;
  effectiveTenantScope?: string | null;
  effectiveTenantId?: string | null;
  modelVersionKey?: string | null;
  bentomlTag?: string | null;
  contractHash?: string | null;
  contractStatus: string;
  trainedAt?: string | null;
  reason?: string | null;
  evaluationSummary?: GQL.AffiliateMlModelEfficiencySummary | null;
};

export function affiliateModelStagePresentation(
  availability: AffiliateModelAvailabilityView[],
  family: "EXPECTED_SALES" | "HUMAN_DECISION",
  stage: "UNIFIED",
) {
  const entry =
    availability.find(
      (candidate) => candidate.modelFamily === family && candidate.modelStage === stage,
    ) ?? null;
  const ready =
    (entry?.status === "READY" || entry?.status === "FALLBACK") && entry.contractStatus === "MATCH";
  const rawEvaluation = entry?.evaluationSummary ?? null;
  const evaluationSummary =
    family === "EXPECTED_SALES" &&
    stage === "UNIFIED" &&
    ready &&
    rawEvaluation?.comparisonAvailable === true
      ? rawEvaluation
      : null;
  return {
    entry,
    ready,
    evaluationSummary,
    isCurrent: ready,
    statusKey: ready ? "bestAvailableCurrentReview" : "modelDataAccumulating",
  };
}

export function affiliateExpectedSalesModelAvailabilityState(
  availability: AffiliateModelAvailabilityView[] | null | undefined,
): {
  status: "ready" | "fallback" | "unavailable";
  effectiveTenantScope: string | null;
} {
  const presentation = affiliateModelStagePresentation(
    availability ?? [],
    "EXPECTED_SALES",
    "UNIFIED",
  );
  if (!presentation.ready || !presentation.entry) {
    return { status: "unavailable", effectiveTenantScope: null };
  }
  return {
    status: presentation.entry.status === "READY" ? "ready" : "fallback",
    effectiveTenantScope: presentation.entry.effectiveTenantScope ?? null,
  };
}

type AffiliateInsightRow = {
  key: string;
  subjectKey: string;
  kind: "user" | "shop";
  label: string;
  shopId?: string;
  modelScope: AffiliateInsightModelScope;
  availability: AffiliateModelAvailabilityView[];
  automaticSelection?: GQL.AffiliateExpectedSalesAutomaticSelection | null;
  failed?: boolean;
};

export function AffiliateManagementPage() {
  return <AffiliateCreatorsPage />;
}

/** Reloads the model insights. Sits in the header of the Affiliate data page while the Intelligence tab shows. */
export const AffiliateIntelligenceRefreshButton = observer(function AffiliateIntelligenceRefreshButton() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  return (
    <AffiliateToolbar className="affiliate-intelligence-controls">
      <TkButton
        variant="secondary"
        leadingIcon={<RefreshIcon />}
        type="button"
        data-tutorial-id="affiliate-intelligence-refresh"
        onClick={() => entityStore.fetchAffiliateMlInsights().catch(() => {})}
        disabled={entityStore.affiliateMlInsightsLoading}
      >
        <span>
          {entityStore.affiliateMlInsightsLoading
            ? t("common.loading")
            : t("ecommerce.affiliateWorkspace.intelligenceRefresh")}
        </span>
      </TkButton>
    </AffiliateToolbar>
  );
});

export const AffiliateIntelligencePage = observer(function AffiliateIntelligencePage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const shops = entityStore.shops.filter(
    (shop) => shop.services?.affiliateService?.enabled === true,
  );
  // The scope shown (the account's model, or one shop's) is part of the address.
  const [linkedScopeKey, linkScope] = useWorkspaceViewId("scope");
  const selectedScopeKey = linkedScopeKey ?? "user";
  const setSelectedScopeKey = (key: string) => linkScope(key === "user" ? null : key);

  useEffect(() => {
    if (user) {
      entityStore.ensureShopsLoaded().catch(() => {});
    }
  }, [entityStore, user]);

  const insightSubjects: AffiliateInsightSubject[] = [
    {
      key: "user",
      kind: "user",
      label: t("ecommerce.affiliateWorkspace.intelligenceUserModel"),
      labelSensitive: false,
    },
    ...shops.map((shop) => {
      const label = shopDisplayLabel(shop);
      return {
        key: `shop:${shop.id}`,
        kind: "shop" as const,
        shopId: shop.id,
        label: label.text,
        labelSensitive: label.sensitive,
        searchTerms: shopSelectSearchTerms(shop, shop.id),
      };
    }),
  ];

  useEffect(() => {
    if (user) {
      entityStore.fetchAffiliateMlInsights().catch(() => {});
    }
  }, [entityStore, shops.length, user]);

  const insightRows = useMemo<AffiliateInsightRow[]>(() => {
    const rows: AffiliateInsightRow[] = [];
    const hasError = Boolean(entityStore.affiliateMlInsightsError);
    for (const subject of insightSubjects) {
      const scopes: AffiliateInsightModelScope[] =
        subject.kind === "user" ? ["user"] : ["user", "region", "shop"];
      for (const modelScope of scopes) {
        const cached = entityStore.affiliateMlInsightRow(subject.key, modelScope);
        rows.push({
          key: `${subject.key}:${modelScope}`,
          subjectKey: subject.key,
          kind: subject.kind,
          label: subject.label,
          shopId: subject.shopId,
          modelScope,
          availability: (cached?.availability ?? []) as AffiliateModelAvailabilityView[],
          automaticSelection: (cached?.automaticSelection ??
            null) as GQL.AffiliateExpectedSalesAutomaticSelection | null,
          failed: hasError && !cached,
        });
      }
    }
    return rows;
  }, [
    entityStore,
    entityStore.affiliateMlInsightRows.length,
    entityStore.affiliateMlInsightsError,
    entityStore.affiliateMlInsightsLoadedAt,
    insightSubjects,
  ]);

  useEffect(() => {
    if (
      insightSubjects.length > 0 &&
      !insightSubjects.some((subject) => subject.key === selectedScopeKey)
    ) {
      setSelectedScopeKey("user");
    }
  }, [insightSubjects, selectedScopeKey]);

  if (authChecking) {
    return (
      <TkPageEnter>
        <AffiliateLoadingState />
      </TkPageEnter>
    );
  }

  if (!user) {
    return (
      <AffiliatePageFrame>
        <TkPanel>
          <TkEmptyState title={t("auth.loginRequired")} description={t("auth.loginFromSidebar")} />
        </TkPanel>
      </AffiliatePageFrame>
    );
  }

  return (
    <AffiliatePageFrame className="affiliate-workbench affiliate-intelligence-page">
      <AffiliateMlInsightsPanel
        loading={entityStore.affiliateMlInsightsLoading}
        error={entityStore.affiliateMlInsightsError}
        subjects={insightSubjects}
        rows={insightRows}
        selectedKey={selectedScopeKey}
        onSelect={setSelectedScopeKey}
        onRetry={() => void entityStore.fetchAffiliateMlInsights()}
      />
    </AffiliatePageFrame>
  );
});

/**
 * The workbench: one page, five tabs. The tab an address names is open; an address that names none
 * opens `defaultTab`, which the route states (a former workbench address opens its own old tab).
 */
export function AffiliateWorkbenchPage({ defaultTab }: { defaultTab: AffiliateWorkbenchTab }) {
  return <AffiliateWorkbenchSurface defaultTab={defaultTab} />;
}

const AffiliateWorkbenchSurface = observer(function AffiliateWorkbenchSurface({
  defaultTab,
}: {
  defaultTab: AffiliateWorkbenchTab;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  // Derived on every render so it follows the signed-in user (ADR 085).
  const businessDeveloperOnly = isBusinessDeveloperOnly(user);
  // Staff (ADR-112, ADR-113) work from what their permissions allow. The BD roster is not theirs to read.
  const access = useAffiliateAccess();
  const staffAccess = access.kind === "STAFF";
  const staffDirectory = useAffiliateStaffDirectory(access);
  const [workbenchTab, setWorkbenchTab] = useWorkspaceViewParam<AffiliateWorkbenchTab>(
    "view",
    AFFILIATE_WORKBENCH_TABS,
    defaultTab,
  );
  // What the tab on screen shows decides the filters, queries and BD restriction below, as the two
  // workbenches did when they were separate pages.
  const kind = affiliateWorkbenchKind(workbenchTab);
  const restrictedWorkbenchOwner = businessDeveloperOnly && kind === "AGENT";
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const shops = entityStore.shops;
  const [selectedManualShopIds, setSelectedManualShopIds] = useState<string[] | null>(null);
  // One BD choice per kind: the options differ (only the staff queues offer "assigned"), so a
  // choice made on one kind must not reach the queries of the other.
  const [agentBusinessDeveloperSelection, setAgentBusinessDeveloperSelection] = useState<
    string | null
  >(null);
  const [manualBusinessDeveloperSelection, setManualBusinessDeveloperSelection] = useState<
    string | null
  >(null);
  const businessDeveloperSelection =
    kind === "AGENT" ? agentBusinessDeveloperSelection : manualBusinessDeveloperSelection;
  const setSelectedBusinessDeveloperId =
    kind === "AGENT" ? setAgentBusinessDeveloperSelection : setManualBusinessDeveloperSelection;
  const selectedBusinessDeveloperId = restrictedWorkbenchOwner
    ? businessDeveloperSelection === AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE
      ? AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE
      : AFFILIATE_WORKBENCH_MY_BD_VALUE
    : businessDeveloperSelection === AFFILIATE_WORKBENCH_MY_BD_VALUE
      ? ""
      : (businessDeveloperSelection ?? "");
  const agentWorkspaceView: AgentWorkspaceView = workbenchTab === "ALL_AGENT" ? "ALL" : "PENDING";
  const [proposalFilter, setProposalFilter] = useState<ProposalFilter>("ALL");
  const [proposalTypeFilter, setProposalTypeFilter] = useState<ProposalTypeFilter>("ALL");
  const [attentionSearch, setAttentionSearch] = useState("");
  const [debouncedAttentionSearch, setDebouncedAttentionSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedAttentionSearch(attentionSearch.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [attentionSearch]);
  /**
   * One range for the three Agent-work tabs: pending review, all Agent work and
   * escalations all filter their own `createdAt`, so a single control serves
   * them and the selection survives a tab switch.
   */
  const [agentWorkTimeFilter, setAgentWorkTimeFilter] =
    useState<AffiliateWorkbenchTimeFilterValue>(ALL_TIME_WORKBENCH_FILTER);
  const agentWorkTimeSelection = affiliateWorkbenchTimeSelection(agentWorkTimeFilter);
  const agentWorkTimeBounds = affiliateWorkbenchTimeBounds(agentWorkTimeSelection);
  const agentWorkTimeArgs = agentWorkTimeBounds
    ? { createdAtGe: agentWorkTimeBounds.geIso, createdAtLt: agentWorkTimeBounds.ltIso }
    : {};
  const agentWorkTimeRangeKey = affiliateWorkbenchTimeFilterKey(agentWorkTimeSelection);
  const [escalationOffset, setEscalationOffset] = useState(0);
  const [selectedEscalation, setSelectedEscalation] = useState<AffiliateEscalationPanelRow | null>(
    null,
  );
  const [selectedAgentWorkBundle, setSelectedAgentWorkBundle] = useState<AgentWorkBundle | null>(
    null,
  );
  const [selectedRelationship, setSelectedRelationship] =
    useState<CreatorRelationshipDetailItem | null>(null);
  const [selectedEntityTarget, setSelectedEntityTarget] =
    useState<AffiliateWorkbenchEntityOpenTarget | null>(null);
  // The creator opened from a work item is part of the address by its relationship id. A link
  // opens the creator on the samples tab; which message was being answered is not carried.
  const [linkedCreatorId, linkCreator] = useWorkspaceViewId("creator");
  const entityTarget: AffiliateWorkbenchEntityOpenTarget | null =
    selectedEntityTarget ??
    (linkedCreatorId && !selectedRelationship
      ? { creatorRelationshipId: linkedCreatorId, initialTab: "samples" }
      : null);
  const [workbenchEntityRefreshRevision, setWorkbenchEntityRefreshRevision] = useState(0);
  // True only while a refresh the user started with the refresh button is loading.
  const [manualProposalRefresh, setManualProposalRefresh] = useState(false);
  const workbenchTabs = affiliateWorkbenchTabs();

  useEffect(() => {
    if (user) {
      entityStore.ensureShopsLoaded().catch(() => {});
    }
  }, [entityStore, user]);

  const { data: businessDeveloperData, loading: businessDevelopersLoading } = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
    skip: !user || staffAccess,
  });

  useEffect(() => {
    if (businessDeveloperData) {
      entityStore.affiliateWorkspace.replaceAffiliateBusinessDevelopers(
        businessDeveloperData.affiliateBusinessDevelopers,
      );
    }
  }, [businessDeveloperData, entityStore.affiliateWorkspace]);

  // Both facets contribute: a region admin holding VIEW reads this page too (ADR-113).
  const staffDevelopers = mergeAffiliateStaffDevelopers(
    staffDirectory.teamDevelopers,
    staffDirectory.regionDevelopers,
  );
  const businessDeveloperOptions = staffAccess
    ? affiliateStaffDeveloperOptions(staffDevelopers, {
        all: t(
          access.isTeamLead && !access.isRegionAdmin
            ? "ecommerce.affiliateStaff.allMyTeam"
            : "ecommerce.affiliateWorkspace.allBusinessDevelopers",
        ),
        publicPool: {
          value: AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE,
          label: t("ecommerce.affiliateWorkspace.publicCreatorsFilter"),
        },
      })
    : affiliateWorkbenchBdOptions(
        businessDeveloperOnly,
        businessDeveloperData?.affiliateBusinessDevelopers ?? [],
        {
          all: t("ecommerce.affiliateWorkspace.allBusinessDevelopers"),
          own: t("ecommerce.affiliateWorkspace.myCreatorsFilter"),
          public: t("ecommerce.affiliateWorkspace.publicCreatorsFilter"),
          assigned: t("ecommerce.affiliateWorkspace.assignedCreatorsFilter"),
        },
        kind,
      );
  const proposalFilterOptions = useMemo(
    () =>
      PROPOSAL_FILTERS.map((filter) => ({
        value: filter,
        label: t(`ecommerce.affiliateWorkspace.proposalFilters.${filter}`, {
          defaultValue: filter,
        }),
      })),
    [t],
  );
  const proposalTypeFilterOptions = useMemo(
    () =>
      PROPOSAL_TYPE_FILTERS.map((filter) => ({
        value: filter,
        label:
          filter === "ALL"
            ? t("ecommerce.affiliateWorkspace.proposalTypeFilters.ALL")
            : formatActionProposalTypeLabel(filter, t),
      })),
    [t],
  );

  const proposalStatus = useMemo(() => {
    if (agentWorkspaceView === "PENDING") return GQL.ActionProposalStatus.Pending;
    return proposalFilter === "ALL" ? undefined : proposalFilter;
  }, [agentWorkspaceView, proposalFilter]);
  const proposalType = useMemo(() => {
    return proposalTypeFilter === "ALL" ? undefined : proposalTypeFilter;
  }, [proposalTypeFilter]);
  const proposalFilterKey = affiliateProposalPageQueryKey({
    userId: user?.userId,
    shopId: "",
    businessDeveloperId: selectedBusinessDeveloperId,
    status: proposalStatus,
    type: proposalType,
    timeRange: agentWorkTimeRangeKey,
    search: debouncedAttentionSearch,
  });
  // The "all Agent work" view is a paged table; the pending view keeps its
  // load-more stream. Only the paged view carries a cursor stack, and a filter
  // change resets it to page 0 (derived here, the same way the buffer is).
  const pagedProposalView = agentWorkspaceView === "ALL";
  const [proposalPageStack, setProposalPageStack] = useState<AffiliateProposalPageCursorStack>(() =>
    initialAffiliateProposalPageCursorStack(proposalFilterKey),
  );
  const activeProposalPageStack = resetAffiliateProposalPageCursorStack(
    proposalPageStack,
    proposalFilterKey,
  );
  const proposalPageRequest = pagedProposalView
    ? {
        limit: activeProposalPageStack.pageSize,
        cursor: affiliateProposalPageCursor(activeProposalPageStack),
      }
    : { limit: AFFILIATE_PROPOSAL_PAGE_SIZE, cursor: null };
  const proposalQueryKey = pagedProposalView
    ? affiliateProposalPagedQueryKey(proposalFilterKey, activeProposalPageStack)
    : proposalFilterKey;
  const agentProposalsVisible =
    Boolean(user) && ["PENDING_AGENT", "ALL_AGENT"].includes(workbenchTab);
  const proposalPages = useAffiliateLoadedQuery<
    GQL.ActionProposal,
    GQL.AffiliateActionProposalPage,
    ReadAffiliateActionProposalPageInput,
    "affiliateActionProposalPage"
  >(AFFILIATE_ACTION_PROPOSALS_QUERY, {
    field: "affiliateActionProposalPage",
    input: {
      shopId: null,
      ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
      status: proposalStatus,
      type: proposalType,
      search: debouncedAttentionSearch || null,
      ...agentWorkTimeArgs,
      limit: proposalPageRequest.limit,
      cursor: proposalPageRequest.cursor,
    } as ReadAffiliateActionProposalPageInput,
    queryKey: proposalQueryKey,
    enabled: agentProposalsVisible,
    rowKey: (proposal: GQL.ActionProposal) => proposal.id,
    onError: (error) =>
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error"),
  });
  const {
    data: proposalData,
    loading: proposalsLoading,
    refetch: refetchProposals,
    fetchMore: fetchMoreProposals,
  } = proposalPages;
  const loadedProposals = proposalData?.affiliateActionProposalPage.items ?? [];
  const proposalCursor = proposalData?.affiliateActionProposalPage.nextCursor ?? null;
  const hasMoreProposals = proposalData?.affiliateActionProposalPage.hasMore ?? false;
  const loadingMoreProposals = proposalPages.paginationLoading;
  const loadMoreProposals = proposalPages.loadMore;

  const {
    data: escalationData,
    loading: escalationsLoading,
    error: escalationsError,
    refetch: refetchEscalations,
  } = useQuery<AffiliateEscalationPageData>(AFFILIATE_ESCALATION_PAGE_QUERY, {
    variables: {
      input: {
        status: "OPEN",
        ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
        search: debouncedAttentionSearch || null,
        ...agentWorkTimeArgs,
        offset: escalationOffset,
        limit: AFFILIATE_ESCALATION_PAGE_SIZE,
      },
    },
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
    skip: !user || workbenchTab !== "ESCALATIONS",
  });

  useEffect(() => {
    setEscalationOffset(0);
  }, [agentWorkTimeRangeKey, debouncedAttentionSearch, selectedBusinessDeveloperId]);

  useEffect(() => {
    const totalCount = escalationData?.affiliateEscalationPage.totalCount;
    if (totalCount == null || escalationOffset === 0 || escalationOffset < totalCount) return;
    setEscalationOffset(
      Math.max(
        0,
        Math.floor(Math.max(0, totalCount - 1) / AFFILIATE_ESCALATION_PAGE_SIZE) *
          AFFILIATE_ESCALATION_PAGE_SIZE,
      ),
    );
  }, [escalationData?.affiliateEscalationPage.totalCount, escalationOffset]);

  useEffect(() => {
    return getHost().events.subscribe("affiliate-escalation-changed", () => {
      if (workbenchTab === "ESCALATIONS") void refetchEscalations();
    });
  }, [refetchEscalations, workbenchTab]);

  const [decideActionProposal, { loading: decidingProposal }] = useMutation<
    { decideActionProposal: GQL.ActionProposal },
    { input: GQL.DecideActionProposalInput }
  >(DECIDE_ACTION_PROPOSAL_MUTATION);

  useEffect(() => {
    for (const proposal of proposalData?.affiliateActionProposalPage.items ?? []) {
      entityStore.affiliateWorkspace.upsertAffiliateActionProposal(proposal);
    }
  }, [entityStore.affiliateWorkspace, proposalData?.affiliateActionProposalPage]);

  function goToPreviousProposalPage(): void {
    setProposalPageStack(retreatAffiliateProposalPageCursorStack(activeProposalPageStack));
  }

  useAffiliateWorkbenchRefresh(
    useCallback(() => setWorkbenchEntityRefreshRevision((revision) => revision + 1), []),
    null,
    {
      sources: ["workbench", "proposal"],
      minIntervalMs: AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS,
    },
  );
  // Rows already update in place from the proposal event; this refetch is only for rows entering
  // or leaving the page.
  useAffiliateWorkbenchRefresh(
    useCallback(() => {
      if (agentProposalsVisible) void refetchProposals();
    }, [agentProposalsVisible, refetchProposals]),
    null,
    { sources: ["proposal"], minIntervalMs: AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS },
  );

  function goToNextProposalPage(): void {
    if (!hasMoreProposals || !proposalCursor) return;
    setProposalPageStack(
      advanceAffiliateProposalPageCursorStack(activeProposalPageStack, proposalCursor),
    );
  }

  function changeProposalPageSize(value: string): void {
    setProposalPageStack(
      resizeAffiliateProposalPageCursorStack(
        activeProposalPageStack,
        parseAffiliateProposalPageSize(value),
      ),
    );
  }

  useEffect(() => {
    const unsubscribeProposal = getHost().events.subscribe(
      "affiliate-action-proposal-changed",
      (payload) => {
        const proposal = (payload as { proposal?: GQL.ActionProposal } | null)?.proposal;
        if (!proposal?.id) return;
        entityStore.affiliateWorkspace.upsertAffiliateActionProposal(proposal);
      },
    );
    return unsubscribeProposal;
  }, [
    entityStore.affiliateWorkspace,
    proposalQueryKey,
    proposalStatus,
    proposalType,
    selectedBusinessDeveloperId,
  ]);

  const proposalItemsFromQuery = loadedProposals.map((proposal) =>
    hydrateAffiliateProposalProjection(
      proposalProjectionSnapshot(entityStore.affiliateWorkspace, proposal.id) ?? { proposal },
      proposal,
    ),
  );
  const visibleProposalItems = sortAffiliateProposalsNewestFirst(
    proposalItemsFromQuery.filter(
      (proposal) =>
        (!proposalType || proposal.type === proposalType) &&
        (!proposalStatus || proposal.status === proposalStatus),
    ),
  );
  const visibleAgentWorkBundles = groupAgentWorkBundles(visibleProposalItems);

  // The escalation and the Agent work under review are rows of the lists on screen. Their ids are
  // in the address while they are open; a link opens one only if the loaded list has it.
  useLoadedRowInAddress<AffiliateEscalationPanelRow>("escalation", {
    open: selectedEscalation,
    idOf: (row) => row.id,
    rows: escalationData?.affiliateEscalationPage.items ?? [],
    loaded:
      workbenchTab !== "ESCALATIONS" || (!escalationsLoading && escalationData !== undefined),
    onOpen: setSelectedEscalation,
  });
  useLoadedRowInAddress<AgentWorkBundle>("work", {
    open: selectedAgentWorkBundle,
    idOf: (bundle) => bundle.rootProposalId,
    rows: visibleAgentWorkBundles,
    loaded: !agentProposalsVisible || (!proposalsLoading && proposalData !== undefined),
    onOpen: setSelectedAgentWorkBundle,
  });

  async function decideProposal(
    proposal: GQL.ActionProposal,
    status: GQL.ActionProposalStatus,
    note?: string,
    sampleReviewOverride?: GQL.ActionProposalSampleReviewOverrideInput,
  ): Promise<boolean> {
    try {
      const creatorRelationshipId =
        proposal.creatorRelationshipId ?? proposal.sourceWorkBoundary?.creatorRelationshipId;
      if (!creatorRelationshipId) {
        throw new Error(t("ecommerce.affiliateWorkspace.copyFailed"));
      }
      const decisionNote = actionProposalDecisionNote(
        t,
        proposal,
        status,
        note,
        sampleReviewOverride,
      );
      const decidedAt = new Date().toISOString();
      // Keep the card disabled while submitting. Do not invent a terminal
      // state and then roll it back over a newer server/SSE decision.
      const result = await decideActionProposal({
        variables: {
          input: {
            id: proposal.id,
            creatorRelationshipId,
            status,
            sampleReviewOverride,
            decision: {
              decidedAt,
              note: decisionNote,
            },
          },
        },
      });
      const updatedProposal = result.data?.decideActionProposal;
      if (!updatedProposal) throw new Error(t("ecommerce.updateFailed"));
      if (updatedProposal) {
        entityStore.affiliateWorkspace.upsertAffiliateActionProposal(updatedProposal);
        setSelectedAgentWorkBundle((current) => {
          if (!current) return current;
          const updatedRootProposalId =
            updatedProposal.revisionRootProposalId || updatedProposal.id;
          if (current.rootProposalId !== updatedRootProposalId) return current;
          return {
            ...current,
            proposal: updatedProposal,
            revisionHistory: updatedProposal.revisionHistory ?? current.revisionHistory,
          };
        });
      }
      showToast(
        updatedProposal.status === GQL.ActionProposalStatus.ExecutionFailed
          ? updatedProposal.executionResult?.errorMessage || t("ecommerce.updateFailed")
          : affiliateProposalDecisionApplied(status, updatedProposal.status)
          ? actionProposalDecisionSuccessMessage(t, proposal, status, sampleReviewOverride)
          : t("ecommerce.affiliateWorkspace.proposalStateChanged"),
        updatedProposal.status === GQL.ActionProposalStatus.ExecutionFailed ? "error"
          : affiliateProposalDecisionApplied(status, updatedProposal.status) ? "success" : "warning",
      );
      return true;
    } catch (err) {
      // A lost response can follow a committed decision. Reconcile instead of
      // resurrecting the captured Pending snapshot. The Pending list alone
      // cannot return a terminal row: also read this proposal's exact time
      // window so an open review modal receives its authoritative state.
      const reconciled = await Promise.allSettled([
        refetchProposals(),
        fetchMoreProposals({
          variables: {
            input: {
              creatorRelationshipId:
                proposal.creatorRelationshipId ??
                proposal.sourceWorkBoundary?.creatorRelationshipId,
              createdAtGe: proposal.createdAt,
              createdAtLt: new Date(Date.parse(proposal.createdAt) + 1).toISOString(),
              limit: 50,
            },
          },
          updateQuery: (current) => current,
        }),
      ]);
      const currentPage = reconciled[1];
      if (currentPage?.status === "fulfilled") {
        const current = currentPage.value.data?.affiliateActionProposalPage?.items.find(
          (item) => item.id === proposal.id,
        );
        if (current) entityStore.affiliateWorkspace.upsertAffiliateActionProposal(current);
      }
      showToast(proposalDecisionErrorMessage(t, err), "error");
      return false;
    }
  }

  async function refetchActive() {
    await refetchProposals();
  }

  async function refreshAgentWorkManually() {
    setManualProposalRefresh(true);
    try {
      await refetchActive();
    } finally {
      setManualProposalRefresh(false);
    }
  }

  function shopLabel(shopId: string): ShopDisplayLabel {
    const shop = shops.find((candidate) => candidate.id === shopId);
    // Only alias and shop name, as before: an unknown shop reads better than a
    // raw id in the proposal surfaces this feeds.
    return shopDisplayLabel(
      { alias: shop?.alias, shopName: shop?.shopName },
      t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownShop"),
    );
  }

  function openCreatorDetail(proposal: GQL.ActionProposal): void {
    if (proposal.viewerCanAccessCurrentCreator === false) return;
    const detailItem = relationshipWorkItemFromProposal(proposal, entityStore.affiliateWorkspace);
    const detail = detailItem
      ? relationshipDetailFromWorkItem(detailItem)
      : proposal.creatorProfile
        ? relationshipDetailFromProfile(proposal.creatorProfile)
        : null;
    if (!detail) return;
    setSelectedRelationship(detail);
  }

  if (authChecking) {
    return (
      <TkPageEnter>
        <AffiliateLoadingState />
      </TkPageEnter>
    );
  }

  if (!user) {
    return (
      <AffiliatePageFrame>
        <TkPanel>
          <TkEmptyState title={t("auth.loginRequired")} description={t("auth.loginFromSidebar")} />
        </TkPanel>
      </AffiliatePageFrame>
    );
  }

  return (
    <AffiliatePageFrame
      className={`affiliate-workbench affiliate-workbench-queues affiliate-${kind.toLowerCase()}-workbench`}
    >
      <AffiliatePageHeader
        className="affiliate-workbench-header"
        // The header's tutorial target follows the kind of tab that is open, so each tutorial keeps
        // pointing at the header it was written for.
        {...(kind === "AGENT"
          ? { "data-tutorial-id": "affiliate-attention-header" }
          : { "data-tutorial-id": "affiliate-manual-workbench-header" })}
        title={t("ecommerce.affiliateWorkspace.workbench.title")}
        subtitle={t("ecommerce.affiliateWorkspace.workbench.subtitle")}
      />
      <AffiliateStaffNotice />
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={shops}
        activeWorkbenchTab={workbenchTab}
        onSelectWorkbenchTab={setWorkbenchTab}
        counts={{
          samples: entityStore.sidebarCounts.count("affiliateWorkbenchSamples"),
          messages: entityStore.sidebarCounts.count("affiliateWorkbenchMessages"),
          pendingAgent:
            workbenchTab === "PENDING_AGENT" &&
            !proposalsLoading &&
            proposalData !== undefined &&
            proposalTypeFilter === "ALL" &&
            !debouncedAttentionSearch &&
            agentWorkTimeFilter.preset === ALL_TIME_WORKBENCH_FILTER.preset
              ? visibleAgentWorkBundles.length
              : undefined,
          pendingAgentHasMore:
            workbenchTab === "PENDING_AGENT" &&
            !proposalsLoading &&
            proposalData !== undefined &&
            proposalTypeFilter === "ALL" &&
            !debouncedAttentionSearch &&
            agentWorkTimeFilter.preset === ALL_TIME_WORKBENCH_FILTER.preset
              ? hasMoreProposals
              : false,
          escalations:
            (workbenchTab === "ESCALATIONS" &&
            !debouncedAttentionSearch &&
            agentWorkTimeFilter.preset === ALL_TIME_WORKBENCH_FILTER.preset
              ? escalationData?.affiliateEscalationPage.totalCount
              : undefined) ?? entityStore.sidebarCounts.count("affiliateWorkbenchEscalations"),
        }}
        permissions={{
          canManageProtections:
            hasFullAffiliateControl(user) && !staffAccess && !businessDeveloperOnly,
          canManageRules: hasFullAffiliateControl(user) && !businessDeveloperOnly && !staffAccess,
          canViewAnalytics: affiliateAccessMaySeeSurface(access, "ANALYTICS"),
          canViewCreators: affiliateAccessMaySeeSurface(access, "CREATORS"),
        }}
      />
      <TkTabs
        items={workbenchTabs.map(({ id, labelKey, countKey }) => ({
          id,
          label: t(`ecommerce.affiliateWorkspace.workbench.tabs.${labelKey}`),
          // The numbers are the sidebar's (read there, kept fresh by its events); a count that
          // could not be read shows none rather than a stale or zero one.
          count: countKey ? entityStore.sidebarCounts.count(countKey) : undefined,
          buttonProps: { "data-tutorial-id": affiliateWorkbenchTabTutorialId(id) },
        }))}
        value={workbenchTab}
        onChange={(value) => setWorkbenchTab(value as AffiliateWorkbenchTab)}
        label={t("ecommerce.affiliateWorkspace.workbench.title")}
        data-tutorial-id="affiliate-attention-scope"
      />

      <LoadedListBackToTop
        enabled={workbenchTab === "PENDING_AGENT" && proposalPages.pageCount > 1}
      />
      {workbenchTab === "SAMPLES" || workbenchTab === "MESSAGES" ? (
        <AffiliateWorkbenchEntityTabs
          tab={workbenchTab}
          selectedShopIds={selectedManualShopIds}
          shops={shops
            .filter((shop) => shop.authStatus === GQL.ShopAuthStatus.Authorized)
            .map((shop) => ({
              id: shop.id,
              shopName: shop.shopName,
              alias: shop.alias,
              region: shop.region,
            }))}
          onSelectShops={setSelectedManualShopIds}
          businessDeveloperOptions={businessDeveloperOptions}
          selectedBusinessDeveloperId={selectedBusinessDeveloperId}
          onSelectBusinessDeveloper={setSelectedBusinessDeveloperId}
          refreshRevision={workbenchEntityRefreshRevision}
          onOpen={(target) => {
            setSelectedEntityTarget(target);
            linkCreator(target.creatorRelationshipId);
          }}
        />
      ) : (
        <TkPanel padding="none" clip>
          <AgentWorkFilterBar
            tab={workbenchTab}
            businessDeveloperFilter={
              <TkChoiceSelect
                width="md"
                label={t("ecommerce.affiliateWorkspace.businessDeveloperFilter")}
                options={businessDeveloperOptions}
                searchable
                searchPlaceholder={t(
                  "ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder",
                )}
                value={selectedBusinessDeveloperId}
                onChange={setSelectedBusinessDeveloperId}
                disabled={
                  staffAccess
                    ? staffDirectory.loading && staffDevelopers.length === 0
                    : businessDevelopersLoading && businessDeveloperOptions.length === 1
                }
              />
            }
            businessDeveloperActive={Boolean(selectedBusinessDeveloperId)}
            statusFilter={
              <TkChoiceSelect
                label={t("ecommerce.affiliateWorkspace.statusFilter")}
                value={proposalFilter}
                onChange={(value) => setProposalFilter(value as ProposalFilter)}
                options={proposalFilterOptions}
                width="sm"
              />
            }
            typeFilter={
              <TkChoiceSelect
                label={t("ecommerce.affiliateWorkspace.typeFilter")}
                value={proposalTypeFilter}
                onChange={(value) => setProposalTypeFilter(value as ProposalTypeFilter)}
                options={proposalTypeFilterOptions}
                width="sm"
              />
            }
            timeFilter={
              <AffiliateWorkbenchTimeFilter
                value={agentWorkTimeFilter}
                onChange={setAgentWorkTimeFilter}
                selection={agentWorkTimeSelection}
              />
            }
            timeActive={agentWorkTimeFilter.preset !== ALL_TIME_WORKBENCH_FILTER.preset}
            search={
              <TkField
                type="search"
                label={t("ecommerce.affiliateWorkspace.searchFilter")}
                width="lg"
                value={attentionSearch}
                onChange={(event) => setAttentionSearch(event.target.value)}
                placeholder={t("ecommerce.affiliateWorkspace.searchPlaceholder")}
              />
            }
            refresh={{
              label: filterBarLabels(t).refresh,
              onClick: () =>
                workbenchTab === "ESCALATIONS"
                  ? void refetchEscalations()
                  : void refreshAgentWorkManually(),
              loading: workbenchTab === "ESCALATIONS" ? escalationsLoading : proposalsLoading,
            }}
          />
          {workbenchTab !== "ESCALATIONS" ? (
            <AgentWorkSyncSignal
              checking={manualProposalRefresh && visibleAgentWorkBundles.length > 0}
            />
          ) : null}
          {workbenchTab === "ESCALATIONS" ? (
            <AffiliateEscalationQueue
                items={escalationData?.affiliateEscalationPage.items ?? []}
                totalCount={escalationData?.affiliateEscalationPage.totalCount ?? 0}
                offset={escalationOffset}
                pageSize={AFFILIATE_ESCALATION_PAGE_SIZE}
                loading={escalationsLoading}
                error={escalationsError}
                onRetry={() => void refetchEscalations()}
                onOpen={setSelectedEscalation}
                onPageChange={setEscalationOffset}
              />
          ) : proposalsLoading && visibleAgentWorkBundles.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-attention-queue">
              <AffiliateListSkeleton />
            </TkPanelBody>
          ) : proposalPages.error && visibleAgentWorkBundles.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-attention-queue">
              <AffiliateQueryErrorState
                error={proposalPages.error}
                onRetry={() => void refetchProposals()}
              />
            </TkPanelBody>
          ) : visibleAgentWorkBundles.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-attention-queue">
              <TkEmptyState
                title={
                  agentWorkspaceView === "PENDING"
                    ? t("ecommerce.affiliateWorkspace.emptyApprovals")
                    : t("ecommerce.affiliateWorkspace.emptyProposalEntities")
                }
              />
            </TkPanelBody>
          ) : (
            <AgentWorkBundleTable
              bundles={visibleAgentWorkBundles}
              shopLabelForId={shopLabel}
              onOpen={setSelectedAgentWorkBundle}
              onOpenCreator={(bundle) => openCreatorDetail(bundle.proposal)}
            />
          )}
          {workbenchTab === "ALL_AGENT" &&
          (loadedProposals.length > 0 || activeProposalPageStack.pageIndex > 0) ? (
            <TkPanelFooter data-tutorial-id="affiliate-agent-work-pagination">
              <TkPagination
                {...paginationLabels(t)}
                summary={paginationSummary(t, {
                  page: activeProposalPageStack.pageIndex + 1,
                  pageSize: activeProposalPageStack.pageSize,
                  shown: loadedProposals.length,
                })}
                page={activeProposalPageStack.pageIndex + 1}
                hasNext={hasMoreProposals && Boolean(proposalCursor)}
                loading={proposalsLoading}
                onPageChange={(page) =>
                  page > activeProposalPageStack.pageIndex + 1
                    ? goToNextProposalPage()
                    : goToPreviousProposalPage()
                }
                pageSize={{
                  ...paginationPageSizeLabels(t),
                  value: activeProposalPageStack.pageSize,
                  options: AFFILIATE_PROPOSAL_PAGE_SIZE_OPTIONS,
                  onChange: (size) => changeProposalPageSize(String(size)),
                }}
              />
            </TkPanelFooter>
          ) : workbenchTab === "PENDING_AGENT" && (hasMoreProposals || loadingMoreProposals) ? (
            <TkPanelFooter>
              <TkText tone="muted" size="supporting">
                {t("ecommerce.affiliateWorkspace.loadedProposalCount", {
                  count: loadedProposals.length,
                })}
              </TkText>
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => void loadMoreProposals()}
                disabled={loadingMoreProposals}
              >
                {loadingMoreProposals
                  ? t("ecommerce.affiliateWorkspace.loadingMoreProposals")
                  : t("ecommerce.affiliateWorkspace.loadMoreProposals")}
              </TkButton>
            </TkPanelFooter>
          ) : workbenchTab === "PENDING_AGENT" && loadedProposals.length > 0 ? (
            <TkPanelFooter>
              <TkText tone="muted" size="supporting">
                {t("ecommerce.affiliateWorkspace.allProposalsLoaded", {
                  count: loadedProposals.length,
                })}
              </TkText>
            </TkPanelFooter>
          ) : null}
        </TkPanel>
      )}

      {selectedAgentWorkBundle ? (
        <AgentWorkBundleDetailModal
          bundle={selectedAgentWorkBundle}
          shopLabelForId={shopLabel}
          decidingProposal={decidingProposal}
          affiliateWorkspace={entityStore.affiliateWorkspace}
          covered={Boolean(selectedRelationship)}
          onClose={() => setSelectedAgentWorkBundle(null)}
          onOpenCreator={() => openCreatorDetail(selectedAgentWorkBundle.proposal)}
          onApprove={(item) => decideProposal(item, GQL.ActionProposalStatus.Approved)}
          onReject={(item, override) =>
            decideProposal(item, GQL.ActionProposalStatus.Rejected, undefined, override)
          }
          onRequestRevision={(item, revisionNote) =>
            decideProposal(item, GQL.ActionProposalStatus.RevisionRequested, revisionNote)
          }
          onIgnore={(item) => decideProposal(item, GQL.ActionProposalStatus.Ignored)}
        />
      ) : null}

      {selectedEscalation ? (
        <AffiliateEscalationDetailModal
          escalation={selectedEscalation}
          onResolved={() => void refetchEscalations()}
          onClose={() => setSelectedEscalation(null)}
        />
      ) : null}

      {selectedRelationship ? (
        <CreatorRelationshipDetailModal
          item={selectedRelationship}
          selectedShopId=""
          businessDeveloperOnly={businessDeveloperOnly}
          onDecideProposal={async (proposal, status, note, override) => {
            const handled = await decideProposal(proposal, status, note, override);
            if (handled) {
              setWorkbenchEntityRefreshRevision((revision) => revision + 1);
            }
            return handled;
          }}
          onClose={() => setSelectedRelationship(null)}
        />
      ) : null}

      {entityTarget ? (
        <CreatorRelationshipDetailModal
          relationshipId={entityTarget.creatorRelationshipId}
          selectedShopId={entityTarget.selectedShopId ?? ""}
          initialTab={entityTarget.initialTab}
          replyToLifecycleEventId={entityTarget.replyToLifecycleEventId}
          hasPendingProposal={entityTarget.hasPendingProposal}
          businessDeveloperOnly={businessDeveloperOnly}
          onWorkbenchEntityChanged={() => {
            setWorkbenchEntityRefreshRevision((revision) => revision + 1);
          }}
          onDecideProposal={async (proposal, status, note, override) => {
            const handled = await decideProposal(proposal, status, note, override);
            if (handled) {
              setWorkbenchEntityRefreshRevision((revision) => revision + 1);
            }
            return handled;
          }}
          onClose={() => {
            setSelectedEntityTarget(null);
            linkCreator(null);
          }}
        />
      ) : null}
    </AffiliatePageFrame>
  );
});

/**
 * The filter row of the three AI-work tabs (README 6.20). The row holds at most three filters in
 * the area's fixed order (status, type, time, then business developer); the rest go behind
 * "more filters", so each tab shows the filters it has in the same places.
 */
function AgentWorkFilterBar({
  tab,
  search,
  statusFilter,
  typeFilter,
  timeFilter,
  timeActive,
  businessDeveloperFilter,
  businessDeveloperActive,
  refresh,
}: {
  tab: AffiliateWorkbenchTab;
  search: ReactNode;
  statusFilter: ReactNode;
  typeFilter: ReactNode;
  timeFilter: ReactNode;
  timeActive: boolean;
  businessDeveloperFilter: ReactNode;
  businessDeveloperActive: boolean;
  refresh: { label: string; onClick: () => void; loading?: boolean };
}) {
  const { t } = useTranslation();
  const labels = filterBarLabels(t);
  const ordered: Array<{ key: string; node: ReactNode; active: boolean }> = [
    ...(tab === "ALL_AGENT" ? [{ key: "status", node: statusFilter, active: false }] : []),
    ...(tab === "ESCALATIONS" ? [] : [{ key: "type", node: typeFilter, active: false }]),
    { key: "time", node: timeFilter, active: timeActive },
    { key: "bd", node: businessDeveloperFilter, active: businessDeveloperActive },
  ];
  const inRow = ordered.slice(0, 3);
  const hidden = ordered.slice(3);
  return (
    <TkFilterBar
      label={labels.label}
      data-tutorial-id="affiliate-attention-filters"
      search={search}
      filters={inRow.map((entry) => (
        <Fragment key={entry.key}>{entry.node}</Fragment>
      ))}
      moreFilters={
        hidden.length
          ? {
              label: labels.more,
              activeCount: hidden.filter((entry) => entry.active).length,
              content: hidden.map((entry) => <Fragment key={entry.key}>{entry.node}</Fragment>),
            }
          : undefined
      }
      refresh={refresh}
    />
  );
}

export function parseAffiliateEscalationSnapshot(value: string): {
  agendaItems: Array<Record<string, unknown>>;
  latestRequiredAction: string;
} {
  try {
    const parsed = JSON.parse(value) as { agendaItems?: Array<Record<string, unknown>> };
    const agendaItems = Array.isArray(parsed.agendaItems) ? parsed.agendaItems : [];
    const latest = [...agendaItems].sort(
      (left, right) =>
        String(right.updatedAt ?? "").localeCompare(String(left.updatedAt ?? "")) ||
        String(right.key ?? "").localeCompare(String(left.key ?? "")),
    )[0];
    return {
      agendaItems,
      // Every agenda item carries a requiredAction enum; key is an internal id, never display text.
      latestRequiredAction: String(latest?.requiredAction ?? ""),
    };
  } catch {
    return { agendaItems: [], latestRequiredAction: "" };
  }
}

function AffiliateEscalationQueue({
  items,
  totalCount,
  offset,
  pageSize,
  loading,
  error,
  onRetry,
  onOpen,
  onPageChange,
}: {
  items: AffiliateEscalationPanelRow[];
  totalCount: number;
  offset: number;
  pageSize: number;
  loading: boolean;
  error?: Error | null;
  onRetry: () => void;
  onOpen: (item: AffiliateEscalationPanelRow) => void;
  onPageChange: (offset: number) => void;
}) {
  const { t } = useTranslation();
  if (loading && items.length === 0) {
    return (
      <TkPanelBody data-tutorial-id="affiliate-workbench-escalations">
        <AffiliateListSkeleton />
      </TkPanelBody>
    );
  }
  if (error && items.length === 0) {
    return (
      <TkPanelBody data-tutorial-id="affiliate-workbench-escalations">
        <AffiliateQueryErrorState error={error} onRetry={onRetry} />
      </TkPanelBody>
    );
  }
  if (items.length === 0) {
    return (
      <TkPanelBody data-tutorial-id="affiliate-workbench-escalations">
        <TkEmptyState title={t("ecommerce.affiliateWorkspace.escalations.empty")} />
      </TkPanelBody>
    );
  }
  return (
    <>
      <TkTableFrame compact variant="embedded" data-tutorial-id="affiliate-workbench-escalations">
        <table className="affiliate-escalation-table">
          <thead>
            <tr>
              <th scope="col">{t("ecommerce.affiliateWorkspace.agentWorkTable.creator")}</th>
              <th scope="col">{t("ecommerce.affiliateWorkspace.escalations.question")}</th>
              <th scope="col" className="tk-v1-table-cell-shrink">
                {t("ecommerce.affiliateWorkspace.agentWorkTable.time")}
              </th>
              <th scope="col" className="tk-v1-table-cell-shrink">
                {t("ecommerce.affiliateWorkspace.escalations.notificationStatus")}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const snapshot = parseAffiliateEscalationSnapshot(item.sourceAgendaItemsSnapshotJson);
              const creatorName =
                item.creatorName || item.creatorUsername || item.creatorRelationshipId;
              const waitingLabel = t("ecommerce.affiliateWorkspace.escalations.waitingSince", {
                value: formatLocalizedDateTime(item.createdAt, panelI18n.language),
              });
              return (
                <TkInteractiveTableRow
                  key={item.id}
                  className="affiliate-escalation-table-row"
                  aria-label={`${t(
                    "ecommerce.affiliateWorkspace.escalations.detailTitle",
                  )}: ${creatorName}`}
                  onActivate={() => onOpen(item)}
                >
                  <td>
                    <TkPersonCell
                      name={creatorName}
                      detail={
                        item.businessDeveloperName ||
                        t("ecommerce.affiliateWorkspace.escalations.unassignedBd")
                      }
                      avatar={
                        <CreatorAvatarImage
                          avatarUrl={item.creatorAvatarUrl}
                          round="sm"
                          name={creatorName}
                        />
                      }
                    />
                  </td>
                  <td>
                    <TkCellStack
                      className="affiliate-escalation-table-request"
                      primary={<TkHoverTip onlyWhenClipped label={item.question}>{item.question}</TkHoverTip>}
                      secondary={item.reason}
                      secondaryTitle={item.reason}
                      tertiary={
                        snapshot.latestRequiredAction
                          ? affiliateWorkspaceEnumLabel(
                              t,
                              "requiredActions",
                              snapshot.latestRequiredAction,
                            )
                          : t("ecommerce.affiliateWorkspace.escalations.noAgendaPreview")
                      }
                    />
                  </td>
                  <td className="tk-v1-table-cell-shrink">
                    <TkHoverTip as="time" dateTime={item.createdAt} label={waitingLabel}>
                      {waitingLabel}
                    </TkHoverTip>
                  </td>
                  <td className="tk-v1-table-cell-shrink">
                    <TkCluster justify="between" nowrap>
                      <TkBadge
                        dot
                        tone={affiliateEscalationNotificationTone(item.notificationStatus)}
                      >
                        {t(
                          `ecommerce.affiliateWorkspace.escalations.notification.${item.notificationStatus}`,
                        )}
                      </TkBadge>
                      <TkText tone="muted" size="lead" aria-hidden="true">
                        ›
                      </TkText>
                    </TkCluster>
                  </td>
                </TkInteractiveTableRow>
              );
            })}
          </tbody>
        </table>
      </TkTableFrame>
      <TkPanelFooter>
        <TkPagination
          {...paginationLabels(t)}
          summary={paginationSummary(t, {
            page: Math.floor(offset / pageSize) + 1,
            pageSize,
            shown: items.length,
            total: totalCount,
          })}
          page={Math.floor(offset / pageSize) + 1}
          pageCount={Math.max(1, Math.ceil(totalCount / pageSize))}
          loading={loading}
          onPageChange={(page) => onPageChange((page - 1) * pageSize)}
        />
      </TkPanelFooter>
    </>
  );
}

function affiliateEscalationNotificationTone(
  status: string,
): "neutral" | "success" | "warning" | "danger" {
  switch (status) {
    case "SENT":
      return "success";
    case "PENDING":
    case "CLAIMED":
      return "warning";
    case "FAILED":
    case "UNROUTABLE":
      return "danger";
    default:
      return "neutral";
  }
}

function AffiliateEscalationDetailModal({
  escalation,
  onClose,
  onResolved,
}: {
  escalation: AffiliateEscalationPanelRow;
  onClose: () => void;
  onResolved: () => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  // Answering the Agent is daily work: staff do it only with the OPERATE permission (ADR-113).
  const access = useAffiliateAccess();
  // One free-text answer, sent as `decision`: staff say what they decided and
  // what the Agent should do next in the same breath, exactly as they would to
  // a colleague. Submitting resolves the escalation; there is no interim state.
  const [answer, setAnswer] = useState("");
  const [resolveEscalation, { loading: resolving }] = useMutation<
    { affiliateResolve: { ok: boolean; escalationId: string; status: string } },
    { input: { escalationId: string; decision: string } }
  >(AFFILIATE_RESOLVE_ESCALATION_MUTATION);
  const snapshot = parseAffiliateEscalationSnapshot(escalation.sourceAgendaItemsSnapshotJson);
  const creatorName =
    escalation.creatorName || escalation.creatorUsername || escalation.creatorRelationshipId;
  const businessDeveloperName =
    escalation.businessDeveloperName || t("ecommerce.affiliateWorkspace.escalations.unassignedBd");
  const waitingLabel = t("ecommerce.affiliateWorkspace.escalations.waitingSince", {
    value: formatLocalizedDateTime(escalation.createdAt, panelI18n.language),
  });
  // The frozen agenda is shown as the work it names, never as raw JSON: staff
  // are here to answer the question, not to debug the snapshot.
  const relatedWork = [
    ...new Set(
      snapshot.agendaItems
        .map((item) => String(item.requiredAction ?? item.workKind ?? ""))
        .filter(Boolean),
    ),
  ];
  const canSubmit = answer.trim().length > 0 && !resolving;
  const answerId = `affiliate-escalation-answer-${escalation.id}`;

  async function submitAnswer() {
    if (!canSubmit) return;
    try {
      await resolveEscalation({
        variables: { input: { escalationId: escalation.id, decision: answer.trim() } },
      });
      showToast(t("ecommerce.affiliateWorkspace.escalations.resolveSuccess"), "success");
      onResolved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  return (
    <AffiliateDetailModal
      onClose={onClose}
      ariaLabel={t("ecommerce.affiliateWorkspace.escalations.detailTitle")}
      className="affiliate-escalation-detail-modal"
      size="xl"
    >
      <TkModalHeader
        eyebrow={t("ecommerce.affiliateWorkspace.escalations.detailTitle")}
        title={creatorName}
        meta={
          <>
            <span>{`${businessDeveloperName} · ${waitingLabel}`}</span>
            {relatedWork.map((work) => (
              <TkBadge key={work} tone="neutral">
                {affiliateWorkspaceEnumLabel(t, "requiredActions", work)}
              </TkBadge>
            ))}
            <SystemIdCopy
              value={escalation.id}
              labelKey="ecommerce.affiliateWorkspace.escalations.copyEscalationId"
            />
            <SystemIdCopy
              value={escalation.creatorRelationshipId}
              labelKey="ecommerce.affiliateWorkspace.escalations.copyRelationshipId"
            />
          </>
        }
        actions={
          <TkBadge dot tone="warning">
            {t("ecommerce.affiliateWorkspace.escalations.statusOpen")}
          </TkBadge>
        }
      />
      <TkModalBody scroll>
        <TkFormStack>
          <TkKeyValueList
            columns="single"
            items={[
              {
                id: "question",
                label: t("ecommerce.affiliateWorkspace.escalations.agentQuestion"),
                value: escalation.question,
              },
              {
                id: "reason",
                label: t("ecommerce.affiliateWorkspace.escalations.reason"),
                value: escalation.reason,
              },
              ...(escalation.context
                ? [
                    {
                      id: "context",
                      label: t("ecommerce.affiliateWorkspace.escalations.context"),
                      value: escalation.context
                        .split("\n")
                        .filter((line) => line.trim())
                        .map((line, index) => (
                          <TkText as="p" key={index}>
                            {line}
                          </TkText>
                        )),
                    },
                  ]
                : []),
            ]}
          />
          {!access.canOperate ? (
            <TkAlert tone="info">{t("ecommerce.affiliateStaff.escalationReadOnly")}</TkAlert>
          ) : (
            <form
              id={answerId}
              onSubmit={(event) => {
                event.preventDefault();
                void submitAnswer();
              }}
            >
              <TkTextArea
                label={t("ecommerce.affiliateWorkspace.escalations.answerLabel")}
                hint={t("ecommerce.affiliateWorkspace.escalations.answerHint")}
                size="sm"
                value={answer}
                disabled={resolving}
                placeholder={t("ecommerce.affiliateWorkspace.escalations.answerPlaceholder")}
                onChange={(event) => setAnswer(event.target.value)}
              />
            </form>
          )}
        </TkFormStack>
      </TkModalBody>
      {access.canOperate ? (
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" type="button" onClick={onClose} disabled={resolving}>
              {t("common.close")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="primary"
              type="submit"
              form={answerId}
              loading={resolving}
              disabled={!canSubmit}
            >
              {t("ecommerce.affiliateWorkspace.escalations.submit")}
            </TkButton>
          }
        />
      ) : null}
    </AffiliateDetailModal>
  );
}

function AffiliateMlInsightsPanel({
  loading,
  error,
  subjects,
  rows,
  selectedKey,
  onSelect,
  onRetry,
}: {
  loading: boolean;
  error?: string | null;
  subjects: AffiliateInsightSubject[];
  rows: AffiliateInsightRow[];
  selectedKey: string;
  onSelect: (key: string) => void;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  const [activeModelScope, setActiveModelScope] = useState<AffiliateInsightModelScope>("user");
  const selectedSubject =
    subjects.find((subject) => subject.key === selectedKey) ??
    subjects.find((subject) =>
      rows.some((row) => row.subjectKey === subject.key && row.availability.length > 0),
    ) ??
    subjects[0] ??
    null;
  const selectedRows = selectedSubject
    ? rows.filter((row) => row.subjectKey === selectedSubject.key)
    : [];
  const accountModelRow = selectedRows.find((row) => row.modelScope === "user") ?? null;
  const regionModelRow = selectedRows.find((row) => row.modelScope === "region") ?? null;
  const storeModelRow = selectedRows.find((row) => row.modelScope === "shop") ?? null;
  const selectedRow =
    (activeModelScope === "shop"
      ? storeModelRow
      : activeModelScope === "region"
        ? regionModelRow
        : accountModelRow) ??
    selectedRows.find((row) => row.availability.length > 0) ??
    selectedRows[0] ??
    rows.find((row) => row.availability.length > 0) ??
    rows[0] ??
    null;
  const availability = selectedRow?.availability ?? [];
  const productionPresentation = affiliateModelStagePresentation(
    availability,
    "EXPECTED_SALES",
    "UNIFIED",
  );

  useEffect(() => {
    if (selectedSubject?.kind === "user") {
      setActiveModelScope("user");
    }
  }, [selectedSubject?.kind, selectedSubject?.key]);

  if (loading && rows.length === 0) {
    return <AffiliateLoadingState />;
  }

  if (error && rows.length === 0) {
    return (
      <TkPanelBody>
        <AffiliateQueryErrorState error={{ message: error }} onRetry={onRetry} />
      </TkPanelBody>
    );
  }

  if (!selectedSubject) {
    return (
      <TkEmptyState
        size="compact"
        title={t("ecommerce.affiliateWorkspace.mlInsightsEmpty", {
          defaultValue:
            "No affiliate ML evaluation is available yet. Run the training pipeline after affiliate history is ready.",
        })}
      />
    );
  }

  return (
    <div className="affiliate-ml-insights affiliate-intelligence-dashboard">
      <AffiliateInsightScopeRail
        subjects={subjects}
        rows={rows}
        selectedKey={selectedSubject.key}
        onSelect={onSelect}
      />

      <div className="affiliate-intelligence-main">
        {selectedSubject.kind === "shop" ? (
          <AffiliateModelSourceSwitch
            accountRow={accountModelRow}
            activeModelScope={activeModelScope}
            automaticSelection={
              selectedRows.find((row) => row.automaticSelection)?.automaticSelection ?? null
            }
            regionRow={regionModelRow}
            storeRow={storeModelRow}
            onChange={setActiveModelScope}
          />
        ) : null}
        {availability.length === 0 ? (
          <TkPanel data-tutorial-id="affiliate-intelligence-analysis">
            <TkEmptyState
              icon={<InfoIcon />}
              title={
                <TkPrivate sensitive={selectedSubject.labelSensitive}>
                  {selectedSubject.label}
                </TkPrivate>
              }
              description={
                selectedRows.some((row) => row.failed)
                  ? t("ecommerce.affiliateWorkspace.intelligenceModelUnavailableHint")
                  : t("ecommerce.affiliateWorkspace.modelAvailabilityEmpty")
              }
            />
          </TkPanel>
        ) : productionPresentation.evaluationSummary ? (
          <AffiliateProductionModelDashboard
            selectedSubject={selectedSubject}
            selectedRow={selectedRow}
            summary={productionPresentation.evaluationSummary}
          />
        ) : (
          <div
            className="affiliate-model-stage-grid"
            data-tutorial-id="affiliate-intelligence-analysis"
          >
            <AffiliateModelStageCard availability={availability} stage="UNIFIED" />
          </div>
        )}
      </div>
    </div>
  );
}

function AffiliateProductionModelDashboard({
  selectedSubject,
  selectedRow,
  summary,
}: {
  selectedSubject: AffiliateInsightSubject;
  selectedRow: AffiliateInsightRow | null;
  summary: GQL.AffiliateMlModelEfficiencySummary;
}) {
  const { t } = useTranslation();
  const humanApprovedCount = summary.historicalSelectedCount;
  const humanExpectedUnits = summary.historicalExpectedUnits;
  const modelExpectedUnits = summary.modelExpectedUnits;
  const liftRatio = summary.expectedSalesLiftRatio;
  const sellerSafeMetrics = affiliateSellerSafeMetrics(summary);
  const outperformanceProbability = sellerSafeMetrics.outperformanceProbability;
  const dataFoundationLevel = sellerSafeMetrics.dataFoundationLevel;
  const rangeLevel = sellerSafeMetrics.primaryRangeLevel;
  const rangeLower = sellerSafeMetrics.primaryRangeLowerBound;
  const rangeUpper = sellerSafeMetrics.primaryRangeUpperBound;
  const maxUnits = Math.max(modelExpectedUnits ?? 0, humanExpectedUnits ?? 0, 1);
  const modelBarValue = Math.max(0, ((modelExpectedUnits ?? 0) / maxUnits) * 100);
  const humanBarValue = Math.max(0, ((humanExpectedUnits ?? 0) / maxUnits) * 100);
  const liftPercent = liftRatio == null ? null : (liftRatio - 1) * 100;
  const liftLabel = formatSignedPercent(liftPercent);
  const modelLabel =
    selectedRow?.modelScope === "shop"
      ? t("ecommerce.affiliateWorkspace.intelligenceStoreModel")
      : selectedRow?.modelScope === "region"
        ? t("ecommerce.affiliateWorkspace.intelligenceRegionModel")
        : t("ecommerce.affiliateWorkspace.intelligenceAccountModel");
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const claimBody =
    liftPercent != null && liftPercent > 0
      ? translate("ecommerce.affiliateWorkspace.intelligenceClaimPrecisionBody", {
          lift: liftLabel,
          count: formatInteger(humanApprovedCount),
        })
      : translate("ecommerce.affiliateWorkspace.intelligenceClaimPrecisionNeutral", {
          lift: liftLabel,
          count: formatInteger(humanApprovedCount),
        });

  if (!summary.comparisonAvailable) {
    return (
      <TkPanel data-tutorial-id="affiliate-intelligence-analysis">
        <TkEmptyState
          icon={<InfoIcon />}
          title={t("ecommerce.affiliateWorkspace.intelligenceClaimPrecisionTitle")}
          description={t("ecommerce.affiliateWorkspace.intelligenceComparisonUnavailable")}
        />
      </TkPanel>
    );
  }

  return (
    <>
      <TkAlert
        tone="success"
        badge={
          <TkBadge tone="success">
            {t("ecommerce.affiliateWorkspace.intelligenceClaimPrecisionTitle")}
          </TkBadge>
        }
        title={modelLabel}
      />
      <div
        className="affiliate-intelligence-claim-section"
        data-tutorial-id="affiliate-intelligence-analysis"
      >
        <TkPanel as="section" padding="none">
          <TkPanelHeader
            headingLevel={2}
            eyebrow={
              <>
                <TkPrivate sensitive={selectedSubject.labelSensitive}>
                  {selectedSubject.label}
                </TkPrivate>
                {selectedSubject.kind === "shop" ? ` · ${modelLabel}` : null}
              </>
            }
            title={t("ecommerce.affiliateWorkspace.intelligenceClaimPrecisionTitle")}
            description={claimBody}
            actions={
              <div className="affiliate-intelligence-card-aside">
                {liftPercent != null ? (
                  <TkFigureBadge
                    tone={liftPercent < 0 ? "danger" : "success"}
                    value={liftLabel}
                    caption={t("ecommerce.affiliateWorkspace.intelligenceChartSameBudget")}
                  />
                ) : null}
                <TkText tone="secondary" size="supporting">
                  {translate("ecommerce.affiliateWorkspace.intelligenceSameBudgetStory", {
                    count: formatInteger(humanApprovedCount),
                  })}
                </TkText>
              </div>
            }
          />
          <TkPanelBody>
            <div className="affiliate-intelligence-card-body">
              <div className="affiliate-intelligence-race">
                <AffiliateRaceRow
                  icon={<AffiliateSparkIcon />}
                  label={t("ecommerce.affiliateWorkspace.intelligenceModelSelector")}
                  value={formatNumber(modelExpectedUnits, 1)}
                  barValue={modelBarValue}
                  variant="model"
                />
                <AffiliateRaceRow
                  icon={<UserIcon />}
                  label={t("ecommerce.affiliateWorkspace.intelligenceHumanSelector")}
                  value={formatNumber(humanExpectedUnits, 1)}
                  barValue={humanBarValue}
                  variant="human"
                />
              </div>

              <TkStatGrid minItemWidth="sm">
                {outperformanceProbability != null ? (
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.intelligenceOutperformanceProbability")}
                    labelInfo={t(
                      "ecommerce.affiliateWorkspace.intelligenceOutperformanceProbabilityTooltip",
                    )}
                    value={formatPercent(outperformanceProbability)}
                    valueTone="success"
                  />
                ) : null}
                {rangeLower != null && rangeUpper != null ? (
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.intelligencePrimaryRange", {
                      level: rangeLevel == null ? "" : Math.round(rangeLevel * 100),
                    })}
                    labelInfo={t("ecommerce.affiliateWorkspace.intelligencePrimaryRangeTooltip")}
                    value={formatLiftRatioRange(rangeLower, rangeUpper)}
                  />
                ) : null}
                {dataFoundationLevel ? (
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.intelligenceDataFoundation")}
                    labelInfo={t("ecommerce.affiliateWorkspace.intelligenceDataFoundationTooltip")}
                    value={
                      <TkBadge tone="info">
                        {t(
                          `ecommerce.affiliateWorkspace.intelligenceDataFoundationLevels.${dataFoundationLevel.toLowerCase()}`,
                        )}
                      </TkBadge>
                    }
                  />
                ) : null}
              </TkStatGrid>
            </div>
          </TkPanelBody>
        </TkPanel>
      </div>
      {summary.sameBudgetComparison ? (
        <AffiliateBudgetDistributionPanel
          comparison={summary.sameBudgetComparison}
          historicalApplicationCount={summary.historicalApplicationCount}
          historicalSelectedCount={summary.historicalSelectedCount}
          historicalExpectedUnits={summary.historicalExpectedUnits}
          modelExpectedUnits={summary.modelExpectedUnits}
          modelSelectedCount={summary.modelSelectedCount}
        />
      ) : null}
      {summary.sameThresholdComparison ? (
        <AffiliateThresholdComparisonPanel
          comparison={summary.sameThresholdComparison}
          historicalApplicationCount={summary.historicalApplicationCount}
        />
      ) : null}
      <TkAlert tone="info">
        {t("ecommerce.affiliateWorkspace.intelligenceSellerSafeDisclaimer")}
        <TkInfoTip label={t("ecommerce.affiliateWorkspace.intelligenceLegalDisclaimer")} />
      </TkAlert>
    </>
  );
}

type AffiliateHistogramSeries = {
  key: string;
  label: string;
  buckets: GQL.AffiliateMlHistogramBucket[] | null | undefined;
  expectedTotal?: number | null;
};

function AffiliateBudgetDistributionPanel({
  comparison,
  historicalApplicationCount,
  historicalSelectedCount,
  historicalExpectedUnits,
  modelExpectedUnits,
  modelSelectedCount,
}: {
  comparison: GQL.AffiliateMlSameBudgetComparison;
  historicalApplicationCount: number;
  historicalSelectedCount: number;
  historicalExpectedUnits?: number | null;
  modelExpectedUnits?: number | null;
  modelSelectedCount: number;
}) {
  const { t } = useTranslation();
  return (
    <AffiliateClaimDistributionPanel
      title={t("ecommerce.affiliateWorkspace.intelligenceBudgetStatsTitle")}
      headline={t("ecommerce.affiliateWorkspace.intelligenceBudgetStatsHeadline")}
      hint={t("ecommerce.affiliateWorkspace.intelligenceBudgetStatsHint")}
      stats={[
        {
          label: t("ecommerce.affiliateWorkspace.intelligenceHistoricalApplications"),
          value: formatInteger(historicalApplicationCount),
        },
        {
          label: t("ecommerce.affiliateWorkspace.intelligenceHistoricalSelectedCount"),
          value: formatInteger(historicalSelectedCount),
        },
        {
          label: t("ecommerce.affiliateWorkspace.intelligenceHistoricalExpectedUnits"),
          value: formatNumber(historicalExpectedUnits, 1),
        },
        {
          label: t("ecommerce.affiliateWorkspace.intelligenceModelExpectedUnits"),
          value: formatNumber(modelExpectedUnits, 1),
        },
      ]}
      series={[
        {
          key: "actual",
          label: t("ecommerce.affiliateWorkspace.intelligenceHistoricalApprovedActual"),
          buckets: comparison.historicalActualUnitsHistogram,
          expectedTotal: comparison.historicalActualObservedCount,
        },
        {
          key: "historical",
          label: t("ecommerce.affiliateWorkspace.intelligenceHistoricalApprovedExpected"),
          buckets: comparison.historicalExpectedUnitsHistogram,
          expectedTotal: historicalSelectedCount,
        },
        {
          key: "model",
          label: t("ecommerce.affiliateWorkspace.intelligenceModelSelectedExpected"),
          buckets: comparison.modelExpectedUnitsHistogram,
          expectedTotal: modelSelectedCount,
        },
      ]}
    />
  );
}

function AffiliateThresholdComparisonPanel({
  comparison,
  historicalApplicationCount,
}: {
  comparison: GQL.AffiliateMlSameThresholdComparison;
  historicalApplicationCount: number;
}) {
  const { t } = useTranslation();
  const historicalQualifiedCount = comparison.historicalQualifiedCount;
  const modelQualifiedCount = comparison.modelQualifiedCount;
  const maximumCount = Math.max(historicalQualifiedCount ?? 0, modelQualifiedCount ?? 0, 1);
  const liftPercent =
    comparison.qualifiedCreatorLiftRatio == null
      ? null
      : (comparison.qualifiedCreatorLiftRatio - 1) * 100;
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;

  return (
    <section className="affiliate-intelligence-claim-section">
      <TkPanel as="section" padding="none">
        <TkPanelHeader
          headingLevel={2}
          eyebrow={t("ecommerce.affiliateWorkspace.intelligenceChartSameSalesBar")}
          title={t("ecommerce.affiliateWorkspace.intelligenceClaimReachTitle")}
          description={translate("ecommerce.affiliateWorkspace.intelligenceClaimReachBody", {
            bar: formatNumber(comparison.minimumExpectedSalesUnits, 1),
            creators: formatInteger(modelQualifiedCount),
            overlooked: formatInteger(comparison.modelQualifiedHistoricalRejectedCount),
          })}
          actions={
            liftPercent != null ? (
              <TkFigureBadge
                tone={liftPercent < 0 ? "danger" : "success"}
                value={formatSignedPercent(liftPercent)}
                caption={t("ecommerce.affiliateWorkspace.intelligenceChartSameSalesBar")}
              />
            ) : undefined
          }
        />
        <TkPanelBody>
          <div className="affiliate-intelligence-race">
            <AffiliateRaceRow
              icon={<AffiliateTargetIcon />}
              label={t("ecommerce.affiliateWorkspace.intelligenceModelQualifiedCreators")}
              value={formatInteger(modelQualifiedCount)}
              barValue={Math.max(0, ((modelQualifiedCount ?? 0) / maximumCount) * 100)}
              variant="model"
            />
            <AffiliateRaceRow
              icon={<AffiliateShieldIcon />}
              label={t("ecommerce.affiliateWorkspace.intelligenceHumanQualifiedCreators")}
              value={formatInteger(historicalQualifiedCount)}
              barValue={Math.max(0, ((historicalQualifiedCount ?? 0) / maximumCount) * 100)}
              variant="human"
            />
          </div>
        </TkPanelBody>
      </TkPanel>
      <AffiliateClaimDistributionPanel
        title={t("ecommerce.affiliateWorkspace.intelligenceReachStatsTitle")}
        headline={t("ecommerce.affiliateWorkspace.intelligenceReachStatsHeadline")}
        hint={translate("ecommerce.affiliateWorkspace.intelligenceClaimReachBody", {
          bar: formatNumber(comparison.minimumExpectedSalesUnits, 1),
          creators: formatInteger(modelQualifiedCount),
          overlooked: formatInteger(comparison.modelQualifiedHistoricalRejectedCount),
        })}
        stats={[
          {
            label: t("ecommerce.affiliateWorkspace.intelligenceApprovalBar"),
            value: formatNumber(comparison.minimumExpectedSalesUnits, 1),
          },
          {
            label: t("ecommerce.affiliateWorkspace.intelligenceHumanQualifiedCreators"),
            value: formatInteger(historicalQualifiedCount),
          },
          {
            label: t("ecommerce.affiliateWorkspace.intelligenceModelQualifiedCreators"),
            value: formatInteger(modelQualifiedCount),
          },
          {
            label: t("ecommerce.affiliateWorkspace.intelligenceOverlookedQualifiedCreators"),
            value: formatInteger(comparison.modelQualifiedHistoricalRejectedCount),
          },
        ]}
        series={[
          {
            key: "historical",
            label: t("ecommerce.affiliateWorkspace.intelligenceHumanQualifiedExpected"),
            buckets: comparison.historicalExpectedUnitsHistogram,
            expectedTotal: historicalQualifiedCount,
          },
          {
            key: "model",
            label: t("ecommerce.affiliateWorkspace.intelligenceModelQualifiedExpected"),
            buckets: comparison.modelExpectedUnitsHistogram,
            expectedTotal: modelQualifiedCount,
          },
          {
            key: "below",
            label: t("ecommerce.affiliateWorkspace.intelligenceBelowBarExpected"),
            buckets: comparison.belowThresholdModelExpectedUnitsHistogram,
            expectedTotal:
              comparison.belowThresholdCount ??
              Math.max(0, historicalApplicationCount - (modelQualifiedCount ?? 0)),
          },
        ]}
      />
    </section>
  );
}

function AffiliateClaimDistributionPanel({
  title,
  headline,
  hint,
  stats,
  series,
}: {
  title: string;
  headline: string;
  hint: string;
  stats: Array<{ label: string; value: string }>;
  series: AffiliateHistogramSeries[];
}) {
  const { t } = useTranslation();
  const completeSeries = series.flatMap((item) => {
    const buckets = item.buckets ?? [];
    const total = histogramTotal(buckets);
    if (buckets.length === 0 || (item.expectedTotal != null && total !== item.expectedTotal)) {
      return [];
    }
    return [{ ...item, buckets, total }];
  });
  const hasCompleteData = completeSeries.length === series.length;

  return (
    <TkPanel as="section" padding="none" className="data-card-hover">
      <TkPanelHeader
        headingLevel={2}
        eyebrow={title}
        title={headline}
        description={hint}
      />
      <TkPanelBody>
        <div className="affiliate-intelligence-distribution-body">
          <TkStatGrid minItemWidth="xs">
            {stats.map((item) => (
              <TkMetric key={item.label} label={item.label} value={item.value} />
            ))}
          </TkStatGrid>
          {hasCompleteData ? (
            <AffiliateHistogramChart series={completeSeries} />
          ) : (
            <TkEmptyState
              size="compact"
              title={t("ecommerce.affiliateWorkspace.intelligenceDistributionIncomplete")}
            />
          )}
        </div>
      </TkPanelBody>
    </TkPanel>
  );
}

function AffiliateHistogramChart({
  series,
}: {
  series: Array<
    AffiliateHistogramSeries & {
      buckets: GQL.AffiliateMlHistogramBucket[];
      total: number;
    }
  >;
}) {
  const labels = mergedHistogramLabels(series.map((item) => item.buckets));
  const shares = series.map((item) => ({
    ...item,
    tone: histogramTone(item.key),
    values: labels.map((label) => {
      const count = item.buckets.find((bucket) => bucket.key === label.key)?.count ?? 0;
      return item.total > 0 ? count / item.total : 0;
    }),
  }));

  return (
    <TkPanel variant="subtle" padding="sm" className="affiliate-intelligence-histogram-panel">
      <TkChartLegend
        items={shares.map((item) => ({
          key: item.key,
          label: item.label,
          tone: item.tone,
          count: formatInteger(item.total),
        }))}
      />
      <TkChartHistogram
        label={shares.map((item) => item.label).join(" versus ")}
        groups={labels}
        series={shares.map((item) => ({
          key: item.key,
          tone: item.tone,
          values: item.values,
          titles: labels.map((label, index) => {
            const count = item.buckets.find((bucket) => bucket.key === label.key)?.count ?? 0;
            return `${item.label} · ${label.label}: ${formatPercent(item.values[index] ?? 0)} (${formatInteger(count)})`;
          }),
        }))}
      />
    </TkPanel>
  );
}

function histogramTotal(buckets: GQL.AffiliateMlHistogramBucket[]): number {
  return buckets.reduce((total, bucket) => total + bucket.count, 0);
}

function mergedHistogramLabels(
  bucketLists: GQL.AffiliateMlHistogramBucket[][],
): GQL.AffiliateMlHistogramBucket[] {
  const labels = new Map<string, GQL.AffiliateMlHistogramBucket>();
  for (const buckets of bucketLists) {
    for (const bucket of buckets) {
      if (!labels.has(bucket.key)) {
        labels.set(bucket.key, { key: bucket.key, label: bucket.label, count: 0 });
      }
    }
  }
  return Array.from(labels.values());
}

/** The colour role of a histogram series: past approvals in the accent, the AI's picks in success. */
function histogramTone(key: string): TkChartTone {
  if (key === "actual") return "accent";
  if (key === "model") return "success";
  if (key === "below") return "faint";
  return "muted";
}

function AffiliateModelStageCard({
  availability,
  stage,
}: {
  availability: AffiliateModelAvailabilityView[];
  stage: "UNIFIED";
}) {
  const { t } = useTranslation();
  const stageTitle = t("ecommerce.affiliateWorkspace.bestAvailableModel");
  const presentation = affiliateModelStagePresentation(availability, "EXPECTED_SALES", stage);
  const summary = presentation.evaluationSummary;
  const comparisonAvailable = Boolean(presentation.ready && summary?.comparisonAvailable);
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader headingLevel={2} eyebrow="Expected Sales" title={stageTitle} />
      <TkPanelBody>
        <div className="affiliate-model-stage-body">
          <TkText tone="secondary" size="supporting">
            {t("ecommerce.affiliateWorkspace.bestAvailableExplanation")}
          </TkText>
          {comparisonAvailable && summary ? (
            <TkStatGrid minItemWidth="xs">
              <TkMetric
                label={t("ecommerce.affiliateWorkspace.evaluationSamples")}
                value={formatInteger(summary.historicalApplicationCount)}
              />
              <TkMetric
                label={t("ecommerce.affiliateWorkspace.intelligenceHistoricalSelectedCount")}
                value={formatInteger(summary.historicalSelectedCount)}
              />
              <TkMetric
                label={t("ecommerce.affiliateWorkspace.intelligenceModelSelectedCount")}
                value={formatInteger(summary.modelSelectedCount)}
              />
              <TkMetric
                label={t("ecommerce.affiliateWorkspace.evaluationLift")}
                value={formatSignedPercent(
                  summary.expectedSalesLiftRatio == null
                    ? null
                    : (summary.expectedSalesLiftRatio - 1) * 100,
                )}
              />
            </TkStatGrid>
          ) : (
            <TkText tone="secondary" size="supporting">
              {t("ecommerce.affiliateWorkspace.intelligenceComparisonUnavailable")}
            </TkText>
          )}
        </div>
      </TkPanelBody>
    </TkPanel>
  );
}

function AffiliateInsightScopeRail({
  subjects,
  rows,
  selectedKey,
  onSelect,
}: {
  subjects: AffiliateInsightSubject[];
  rows: AffiliateInsightRow[];
  selectedKey: string;
  onSelect: (key: string) => void;
}) {
  const { t } = useTranslation();
  const [shopSearch, setShopSearch] = useState("");
  const normalizedShopSearch = shopSearch.trim().toLocaleLowerCase();
  const visibleSubjects = normalizedShopSearch
    ? subjects.filter(
        (subject) =>
          subject.kind === "user" ||
          [subject.label, ...(subject.searchTerms ?? [])].some((term) =>
            term.toLocaleLowerCase().includes(normalizedShopSearch),
          ),
      )
    : subjects;
  return (
    <div
      className="affiliate-intelligence-scope-picker"
      data-tutorial-id="affiliate-intelligence-scopes"
    >
      <TkField
        type="search"
        width="md"
        label={t("common.searchShops")}
        hideLabel
        value={shopSearch}
        onChange={(event) => setShopSearch(event.target.value)}
        placeholder={t("common.searchShops")}
      />
      <TkPanel variant="subtle" padding="none">
        <TkPanelBody scroll padding="sm" className="affiliate-intelligence-scope-body">
          <TkSelectableList layout="rail">
            {visibleSubjects.map((subject) => {
              const subjectRows = rows.filter((row) => row.subjectKey === subject.key);
              const modelStates = subjectRows.map((row) =>
                affiliateExpectedSalesModelAvailabilityState(row.availability),
              );
              const ready = modelStates.some((state) => state.status === "ready");
              const fallback = !ready
                ? (modelStates.find((state) => state.status === "fallback") ?? null)
                : null;
              const available = ready || Boolean(fallback);
              const failed = !available && subjectRows.some((row) => row.failed);
              const status = ready
                ? t("ecommerce.affiliateWorkspace.modelReady")
                : fallback
                  ? affiliateModelFallbackLabel(fallback.effectiveTenantScope, t)
                  : failed
                    ? t("ecommerce.affiliateWorkspace.intelligenceModelUnavailable")
                    : t("ecommerce.affiliateWorkspace.intelligenceNoModel");
              return (
                <TkSelectableListItem
                  key={subject.key}
                  selected={selectedKey === subject.key}
                  muted={!available}
                  onSelect={() => onSelect(subject.key)}
                  icon={
                    <TkIconTile tone="accent" size="sm">
                      {subject.kind === "user" ? <UserIcon /> : <ShopIcon />}
                    </TkIconTile>
                  }
                  title={
                    <TkPrivate sensitive={subject.labelSensitive} title={subject.label}>
                      {subject.label}
                    </TkPrivate>
                  }
                  description={status}
                  trailing={available ? <CheckIcon /> : <InfoIcon />}
                />
              );
            })}
          </TkSelectableList>
        </TkPanelBody>
      </TkPanel>
    </div>
  );
}

function AffiliateModelSourceSwitch({
  accountRow,
  activeModelScope,
  automaticSelection,
  regionRow,
  storeRow,
  onChange,
}: {
  accountRow: AffiliateInsightRow | null;
  activeModelScope: AffiliateInsightModelScope;
  automaticSelection: GQL.AffiliateExpectedSalesAutomaticSelection | null;
  regionRow: AffiliateInsightRow | null;
  storeRow: AffiliateInsightRow | null;
  onChange: (scope: AffiliateInsightModelScope) => void;
}) {
  const { t } = useTranslation();
  const rows = [
    {
      key: "user" as AffiliateInsightModelScope,
      label: t("ecommerce.affiliateWorkspace.intelligenceAccountModel"),
      description: t("ecommerce.affiliateWorkspace.intelligenceAccountModelHint"),
      row: accountRow,
    },
    {
      key: "region" as AffiliateInsightModelScope,
      label: t("ecommerce.affiliateWorkspace.intelligenceRegionModel"),
      description: t("ecommerce.affiliateWorkspace.intelligenceRegionModelHint"),
      row: regionRow,
    },
    {
      key: "shop" as AffiliateInsightModelScope,
      label: t("ecommerce.affiliateWorkspace.intelligenceStoreModel"),
      description: t("ecommerce.affiliateWorkspace.intelligenceStoreModelHint"),
      row: storeRow,
    },
  ];
  return (
    <TkPanel variant="subtle" padding="sm" className="affiliate-intelligence-model-source">
      <TkText strong tone="secondary" size="supporting">
        {t("ecommerce.affiliateWorkspace.intelligenceModelSourceSelector")}
      </TkText>
      <TkTabs
        variant="rail"
        className="affiliate-intelligence-model-source-options"
        label={t("ecommerce.affiliateWorkspace.intelligenceModelSourceSelector")}
        items={rows.map((item) => {
          const modelState = affiliateExpectedSalesModelAvailabilityState(item.row?.availability);
          const automaticallySelected =
            automaticSelection?.requestedTenantScope?.toLowerCase() === item.key;
          const status =
            modelState.status === "ready"
              ? t("ecommerce.affiliateWorkspace.modelReady")
              : modelState.status === "fallback"
                ? affiliateModelFallbackLabel(modelState.effectiveTenantScope, t)
                : item.row?.failed
                  ? t("ecommerce.affiliateWorkspace.intelligenceModelUnavailable")
                  : t("ecommerce.affiliateWorkspace.intelligenceNoModel");
          return {
            id: item.key,
            label: item.label,
            description: `${status} · ${item.description}${
              automaticallySelected
                ? ` · ${t("ecommerce.affiliateWorkspace.intelligenceAutomaticallySelected")}`
                : ""
            }`,
            tone:
              modelState.status === "ready"
                ? ("success" as const)
                : modelState.status === "fallback"
                  ? ("warning" as const)
                  : ("default" as const),
            buttonProps: { disabled: !item.row },
          };
        })}
        value={activeModelScope}
        onChange={(value) => onChange(value as AffiliateInsightModelScope)}
      />
    </TkPanel>
  );
}

function affiliateModelFallbackLabel(
  effectiveTenantScope: string | null,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  const scope =
    effectiveTenantScope === "SHOP"
      ? t("ecommerce.affiliateWorkspace.intelligenceStoreModel")
      : effectiveTenantScope === "REGION"
        ? t("ecommerce.affiliateWorkspace.intelligenceRegionModel")
        : t("ecommerce.affiliateWorkspace.intelligenceAccountModel");
  return t("ecommerce.affiliateWorkspace.modelFallback", { scope });
}

function AffiliateRaceRow({
  icon,
  label,
  value,
  barValue,
  variant,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  barValue: number;
  variant: "model" | "human";
}) {
  return (
    <TkBarRow
      icon={icon}
      label={label}
      value={value}
      share={barValue}
      tone={variant === "model" ? "success" : "neutral"}
    />
  );
}

function AffiliateTargetIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </svg>
  );
}

function AffiliateShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.6-2.7 8-7 10-4.3-2-7-5.4-7-10V6l7-3z" />
      <path d="M8.5 12.2l2.1 2.1 4.9-5" />
    </svg>
  );
}

function AffiliateSparkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8L18 15z" />
    </svg>
  );
}

function formatInteger(value: number | null | undefined): string {
  return value == null ? "—" : new Intl.NumberFormat().format(value);
}

function formatNumber(value: number | null | undefined, digits = 1): string {
  return value == null
    ? "—"
    : new Intl.NumberFormat(undefined, {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      }).format(value);
}

function formatPercent(value: number | null | undefined): string {
  return value == null
    ? "—"
    : new Intl.NumberFormat(undefined, {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(value);
}

function formatSignedPercent(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "—";
  if (Object.is(value, -0) || Math.abs(value) < 0.05) return "0.0%";
  return `${value > 0 ? "+" : ""}${formatNumber(value, 1)}%`;
}

function formatLiftRatioRange(lower: number, upper: number): string {
  return `${formatSignedPercent((lower - 1) * 100)} – ${formatSignedPercent((upper - 1) * 100)}`;
}

export function affiliateSellerSafeMetrics(summary: GQL.AffiliateMlModelEfficiencySummary) {
  return {
    outperformanceProbability: summary.outperformanceProbability ?? null,
    dataFoundationLevel: summary.dataFoundationLevel ?? null,
    primaryRangeLevel: summary.expectedSalesLiftRatioPrimaryRangeLevel ?? null,
    primaryRangeLowerBound: summary.expectedSalesLiftRatioPrimaryRangeLowerBound ?? null,
    primaryRangeUpperBound: summary.expectedSalesLiftRatioPrimaryRangeUpperBound ?? null,
  };
}

function formatDate(value: string | Date | null | undefined): string {
  return formatLocalizedDateTime(value, panelI18n.language);
}

function actionProposalDisplayShopIds(proposal: GQL.ActionProposal): string[] {
  const actedOnShopIds = [
    ...(proposal.shopIds ?? []),
    ...(proposal.steps ?? []).map((step) => step.shopId),
  ].filter((shopId): shopId is string => Boolean(shopId));
  if (actedOnShopIds.length > 0) return [...new Set(actedOnShopIds)];

  const relationshipShopIds = (proposal.creatorRelationship?.shopStates ?? [])
    .map((state) => state.shopId)
    .filter(Boolean);
  if (relationshipShopIds.length > 0) return [...new Set(relationshipShopIds)];

  // FROZEN-LEGACY (focusShopId): only proposals from before shopIds/steps need
  // the old single-shop anchor as a display fallback.
  return proposal.focusShopId ? [proposal.focusShopId] : [];
}

function filterAffiliateCollaborations(
  records: GQL.AffiliateCollaboration[],
  search: string,
  shopLabel: (shopId: string) => ShopDisplayLabel,
): GQL.AffiliateCollaboration[] {
  const query = search.trim().toLowerCase();
  if (!query) return records;
  return records.filter((record) =>
    affiliateCollaborationSearchText(record, shopLabel).includes(query),
  );
}

function affiliateCollaborationSearchText(
  record: GQL.AffiliateCollaboration,
  shopLabel: (shopId: string) => ShopDisplayLabel,
): string {
  const values = [
    record.id,
    record.shopId,
    shopLabel(record.shopId).text,
    ...record.creatorIds,
    ...record.creatorOpenIds,
    ...record.productIds,
    record.platformCollaborationId,
    record.campaignId,
    record.status,
    record.type,
  ];
  return values
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .join(" ")
    .toLowerCase();
}

function affiliateCollaborationMatchesHistoryStatusFilter(
  record: GQL.AffiliateCollaboration,
  filter: HistoryStatusFilter,
): boolean {
  if (filter === "ALL") return true;
  return record.status === filter;
}

function AffiliateLoadingState() {
  const { t } = useTranslation();
  return (
    <LoadingSpinner variant="page" label={t("ecommerce.affiliateWorkspace.loadingEntities")} />
  );
}

/**
 * The AI re-checking the work queue over rows already on screen (README 7): a compact signal trace
 * while it checks, then "up to date" in success for the settle time before it calms and leaves.
 * Shown only for a refresh the user started with the refresh button; push, focus and filter loads
 * stay silent. The first load is the list skeleton instead, so the trace never stacks on top of it.
 */
function AgentWorkSyncSignal({ checking }: { checking: boolean }) {
  const { t } = useTranslation();
  const [state, setState] = useState<"idle" | "thinking" | "complete">("idle");

  useEffect(() => {
    if (checking) setState("thinking");
    else setState((current) => (current === "thinking" ? "complete" : current));
  }, [checking]);

  useEffect(() => {
    if (state !== "complete") return;
    // Settle (900ms green), then a beat calm before the line goes away.
    const timer = window.setTimeout(() => setState("idle"), AGENT_WORK_SYNC_LINGER_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state === "idle") return null;
  return (
    <TkPanelBody>
      <TkSignalTrace
        compact
        state={state}
        label={
          state === "thinking"
            ? t("ecommerce.affiliateWorkspace.workbenchSignal.checking")
            : t("ecommerce.affiliateWorkspace.workbenchSignal.upToDate")
        }
        detail={
          state === "thinking"
            ? t("ecommerce.affiliateWorkspace.workbenchSignal.checkingDetail")
            : undefined
        }
      />
    </TkPanelBody>
  );
}

const AGENT_WORK_SYNC_LINGER_MS = 1800;

/** First load of a queue or creator list: its shape in placeholders, so rows land without a jump. */
function AffiliateListSkeleton() {
  const { t } = useTranslation();
  return <TkSkeleton variant="list" rows={5} label={t("ecommerce.affiliateWorkspace.loadingEntities")} />;
}

function AffiliateQueryErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  const message = error instanceof Error ? error.message : String(error);
  return (
    <TkAlert
      tone="danger"
      role="alert"
      title={t("common.error", { defaultValue: "Unable to load data" })}
      actions={
        <TkButton variant="secondary" size="sm" type="button" onClick={onRetry}>
          {t("common.retry", { defaultValue: "Retry" })}
        </TkButton>
      }
    >
      {message}
    </TkAlert>
  );
}

/**
 * The creators page: creators, the protected list and platform collaborations as tabs. The tab an
 * address names is open; an address that names none opens `defaultTab` (the former platform
 * collaborations address opens its own tab).
 */
export const AffiliateCreatorsPage = observer(function AffiliateCreatorsPage({
  defaultTab = "creators",
}: {
  defaultTab?: AffiliateCreatorsPageTab;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  // A business developer cannot open the BD roster detail or reassign owners (ADR 085).
  const businessDeveloperOnly = isBusinessDeveloperOnly(user);
  // Staff logins (ADR-112) read through their own BD directory and cannot open the roster either.
  const access = useAffiliateAccess();
  const staffAccess = access.kind === "STAFF";
  const staffDirectory = useAffiliateStaffDirectory(access);
  // Creator ownership work (add, import, tags, protected Creators) belongs to full Affiliate
  // control, the people who may open the Team page (ADR-140).
  const canManageCreators = hasFullAffiliateControl(user);
  const [creatorsTab, setCreatorsTab] = useWorkspaceViewParam<AffiliateCreatorsPageTab>(
    "view",
    AFFILIATE_CREATORS_PAGE_TABS,
    defaultTab,
  );
  const visibleTabs = visibleAffiliateCreatorsTabs({
    canManageCreators,
    canSeePlatformCollaborations: affiliateAccessMaySeeSurface(access, "HISTORY"),
  });
  // A link to a tab means nothing to someone who may not see it.
  const activeTab = resolveAffiliateCreatorsTab(creatorsTab, visibleTabs);
  // Bumped when a Creator change may have changed the protected list, which then reads again.
  const [protectionRevision, setProtectionRevision] = useState(0);
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const affiliateShops = entityStore.shops.filter(
    // Manual Creator CRM is available without enabling the Affiliate Agent.
    (shop) =>
      shop.platform === GQL.ShopPlatform.TiktokShop &&
      shop.authStatus === GQL.ShopAuthStatus.Authorized,
  );
  // The picked shops; null is every shop. The region-then-shops control picks them.
  const [selectedShopIds, setSelectedShopIds] = useState<string[] | null>(null);
  const [selectedManualTagIds, setSelectedManualTagIds] = useState<string[]>([]);
  const [manualTagMatchMode, setManualTagMatchMode] = useState<GQL.TagMatchMode>(
    GQL.TagMatchMode.Any,
  );
  const [selectedSystemTags, setSelectedSystemTags] = useState<GQL.AffiliateCreatorSystemTag[]>([]);
  const [systemTagMatchMode, setSystemTagMatchMode] = useState<GQL.TagMatchMode>(
    GQL.TagMatchMode.Any,
  );
  const [selectedSampleTiers, setSelectedSampleTiers] = useState<GQL.CreatorSampleTier[]>([]);
  const [selectedShopSampleTiers, setSelectedShopSampleTiers] = useState<GQL.CreatorSampleTier[]>(
    [],
  );
  const [needsAttentionOnly, setNeedsAttentionOnly] = useState(false);
  const [includeCreatorsWithoutUsername, setIncludeCreatorsWithoutUsername] = useState(false);
  const [creatorBusinessDeveloperSelection, setSelectedBusinessDeveloperId] = useState("");
  const selectedBusinessDeveloperId = creatorBusinessDeveloperSelection;
  const [creatorSearch, setCreatorSearch] = useState("");
  const [debouncedCreatorSearch, setDebouncedCreatorSearch] = useState("");
  const [creatorPage, setCreatorPage] = useState(1);
  // The creator whose detail is open is part of the address by its relationship id. Opened from the
  // list, the detail starts from the row; opened from a link, it loads by the id alone.
  const [linkedCreatorId, linkCreator] = useWorkspaceViewId("creator");
  const [selectedRelationship, setSelectedRelationship] =
    useState<CreatorRelationshipDetailItem | null>(null);
  const [detailBusinessDeveloperId, setDetailBusinessDeveloperId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      entityStore.ensureShopsLoaded().catch(() => {});
    }
  }, [entityStore, user]);

  const affiliateShopRegionCount = new Set(
    affiliateShops.map((shop) => shop.region).filter(Boolean),
  ).size;
  // A shop that has left the list (deauthorized, removed) no longer filters it.
  const creatorShopIds =
    selectedShopIds?.filter((shopId) => affiliateShops.some((shop) => shop.id === shopId)) ?? null;
  const creatorShopScope = JSON.stringify(creatorShopIds);
  // Sync status, performance freshness, the per-shop progress filter and a creator's shop
  // details name one shop: they follow the pick only when it is a single shop.
  const singleShopId = creatorShopIds?.length === 1 ? creatorShopIds[0] : "";
  function shopLabel(shopId: string): ShopDisplayLabel {
    return shopDisplayLabel(
      entityStore.shops.find((candidate) => candidate.id === shopId),
      shopId,
    );
  }

  // Manual tags are seller-scoped, so this catalog takes no shop and no campaign
  // input. The previous read went through the policy-context query, which never
  // returned a top-level `creatorTags` field, leaving the dropdown permanently empty.
  const { data: manualTagCatalogData } = useQuery<
    { creatorManualTags: GQL.CreatorManualTag[] },
    { input: GQL.ReadCreatorManualTagsInput }
  >(CREATOR_MANUAL_TAGS_QUERY, {
    variables: { input: {} },
    fetchPolicy: "cache-and-network",
    skip: !user,
  });
  const manualTagCatalog = manualTagCatalogData?.creatorManualTags ?? [];
  const { data: systemTagDefinitionData } = useQuery<{
    affiliateCreatorSystemTagDefinitions: GQL.AffiliateCreatorSystemTagDefinition[];
  }>(AFFILIATE_CREATOR_SYSTEM_TAG_DEFINITIONS_QUERY, {
    fetchPolicy: "cache-and-network",
    skip: !user,
  });
  const systemTagDefinitions = systemTagDefinitionData?.affiliateCreatorSystemTagDefinitions ?? [];
  const { data: businessDeveloperData, loading: businessDevelopersLoading } = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
    skip: !user || staffAccess,
  });
  const businessDevelopers = businessDeveloperData?.affiliateBusinessDevelopers ?? [];
  const staffDevelopers = mergeAffiliateStaffDevelopers(
    staffDirectory.teamDevelopers,
    staffDirectory.regionDevelopers,
  );
  const businessDeveloperById = new Map(
    businessDevelopers.map((developer) => [developer.id, developer] as const),
  );
  // What a Creator card names its owner by: the roster for a supervisor or BD, the staff directory otherwise.
  const ownerLabelById = new Map<
    string,
    Pick<GQL.AffiliateBusinessDeveloper, "id" | "displayName" | "archivedAt">
  >([
    ...staffDevelopers.map((developer) => [developer.id, developer] as const),
    ...businessDeveloperById,
  ]);

  const { data: projectionHealthData, refetch: refetchProjectionHealth } = useQuery<
    { affiliateOperationalProjectionHealth: GQL.AffiliateOperationalProjectionHealthPayload },
    { shopId: string }
  >(AFFILIATE_OPERATIONAL_PROJECTION_HEALTH_QUERY, {
    variables: { shopId: singleShopId },
    fetchPolicy: "cache-and-network",
    // Projection health is a work view: staff read it with VIEW (ADR-113).
    skip: !user || !singleShopId || (staffAccess && !access.canView),
  });
  const projectionHealth = projectionHealthData?.affiliateOperationalProjectionHealth;
  const projectionHistoryIncomplete =
    projectionHealth?.datasets.some((dataset) => !dataset.complete) ?? false;
  const projectionDatasetLabel = (dataset: string) =>
    t(PROJECTION_DATASET_I18N_KEY[dataset] ?? dataset, { defaultValue: dataset });
  const projectionStatusLabel = (status: string) =>
    t(PROJECTION_STATUS_I18N_KEY[status] ?? status, { defaultValue: status });
  const projectionLastSyncedText = projectionHealth
    ? `${t("ecommerce.affiliateWorkspace.projectionLastSynced")}: ${formatDate(
        projectionHealth.datasets
          .map((dataset) => dataset.lastHeadSyncAt ?? dataset.lastSuccessfulSyncAt)
          .filter((value): value is string => Boolean(value))
          .sort()
          .at(0) ?? null,
      )}${
        projectionHistoryIncomplete
          ? ` · ${projectionHealth.datasets
              .map(
                (dataset) =>
                  `${projectionDatasetLabel(dataset.dataset)}: ${projectionStatusLabel(dataset.historyStatus)}`,
              )
              .join(" · ")}`
          : ""
      }`
    : "";

  const manualTagCatalogSignature = manualTagCatalog.map((tag) => tag.id).join(",");
  useEffect(() => {
    // A deleted or renamed-away catalog row must not keep filtering the list.
    const available = new Set(
      manualTagCatalogSignature ? manualTagCatalogSignature.split(",") : [],
    );
    setSelectedManualTagIds((current) => {
      const next = current.filter((tagId) => available.has(tagId));
      return next.length === current.length ? current : next;
    });
  }, [manualTagCatalogSignature]);

  useEffect(() => {
    // The per-shop tier filter only exists while a shop is selected.
    if (!singleShopId) setSelectedShopSampleTiers([]);
  }, [singleShopId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedCreatorSearch(creatorSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [creatorSearch]);

  const creatorFilters: GQL.ReadAffiliateCreatorsInput = {
    ...(creatorShopIds !== null ? { shopIds: creatorShopIds } : {}),
    manualTagIds: selectedManualTagIds.length ? selectedManualTagIds : undefined,
    manualTagMatchMode: selectedManualTagIds.length ? manualTagMatchMode : undefined,
    systemTags: selectedSystemTags.length ? selectedSystemTags : undefined,
    systemTagMatchMode: selectedSystemTags.length ? systemTagMatchMode : undefined,
    sampleTiers: selectedSampleTiers.length ? selectedSampleTiers : undefined,
    shopSampleTiers:
      singleShopId && selectedShopSampleTiers.length ? selectedShopSampleTiers : undefined,
    needsAttentionOnly,
    includeCreatorsWithoutUsername: includeCreatorsWithoutUsername || undefined,
    ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
    search: debouncedCreatorSearch || undefined,
  };

  const { data, loading, error: creatorsError, refetch } = useQuery<
    { affiliateCreators: GQL.AffiliateCreatorManagementPage },
    { input: GQL.ReadAffiliateCreatorsInput }
  >(AFFILIATE_CREATORS_QUERY, {
    variables: {
      input: {
        ...creatorFilters,
        offset: (creatorPage - 1) * AFFILIATE_CREATORS_PAGE_SIZE,
        limit: AFFILIATE_CREATORS_PAGE_SIZE,
      },
    },
    fetchPolicy: "cache-and-network",
    skip: !user,
  });
  useAffiliateWorkbenchRefresh(
    useCallback(() => {
      void refetch();
    }, [refetch]),
    null,
    {
      sources: ["proposal", "workItem"],
      refreshOnFocus: false,
      minIntervalMs: AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS,
    },
  );

  const creatorPageResult = data?.affiliateCreators;
  const creatorItems = creatorPageResult?.items ?? [];
  const hasMoreCreators = creatorPageResult?.hasMore ?? false;
  // How many of the filters under "more filters" are set, shown on its toggle.
  const creatorMoreFilterCount = [
    selectedSampleTiers.length > 0,
    selectedShopSampleTiers.length > 0,
    selectedSystemTags.length > 0,
    selectedManualTagIds.length > 0,
    needsAttentionOnly,
    includeCreatorsWithoutUsername,
  ].filter(Boolean).length;

  useEffect(() => {
    setCreatorPage(1);
  }, [
    debouncedCreatorSearch,
    manualTagMatchMode,
    systemTagMatchMode,
    needsAttentionOnly,
    includeCreatorsWithoutUsername,
    selectedBusinessDeveloperId,
    selectedManualTagIds,
    selectedSystemTags,
    selectedSampleTiers,
    creatorShopScope,
    selectedShopSampleTiers,
  ]);

  useEffect(() => {
    if (!creatorPageResult) return;
    if (creatorPageResult.items.length === 0) {
      setCreatorPage((page) => Math.max(1, page - 1));
    }
  }, [creatorPageResult]);

  /** A Creator was added or updated: read the list again, and the protected list with it. */
  async function refreshAfterCreatorChange() {
    await refetch();
    setProtectionRevision((revision) => revision + 1);
  }

  if (authChecking) {
    return (
      <TkPageEnter>
        <AffiliateLoadingState />
      </TkPageEnter>
    );
  }

  if (!user) {
    return (
      <AffiliatePageFrame>
        <TkPanel>
          <TkEmptyState title={t("auth.loginRequired")} description={t("auth.loginFromSidebar")} />
        </TkPanel>
      </AffiliatePageFrame>
    );
  }

  return (
    <AffiliatePageFrame className="affiliate-workbench">
      <AffiliatePageHeader
        className="affiliate-workbench-header"
        data-tutorial-id="affiliate-creators-header"
        title={t("ecommerce.affiliateWorkspace.creatorsTitle")}
        subtitle={t("ecommerce.affiliateWorkspace.creatorsSubtitle")}
        actions={
          canManageCreators && activeTab !== "platform" ? (
            <AffiliateToolbar
              className="affiliate-workbench-controls"
              data-tutorial-id="affiliate-creators-controls"
            >
              <AffiliateCreatorManagementActions onChanged={refreshAfterCreatorChange} />
            </AffiliateToolbar>
          ) : undefined
        }
      />

      <AffiliateStaffNotice />

      {visibleTabs.length > 1 && (
        <TkTabs
          items={visibleTabs.map((id) => ({
            id,
            label: t(`ecommerce.affiliateWorkspace.creatorsTabs.${id}`),
          }))}
          value={activeTab}
          onChange={(value) => setCreatorsTab(value as AffiliateCreatorsPageTab)}
          label={t("ecommerce.affiliateWorkspace.creatorsTabs.label")}
        />
      )}

      {activeTab === "protections" && (
        <AffiliateProtectionDirectory revision={protectionRevision} />
      )}

      {activeTab === "platform" && <AffiliatePlatformCollaborationsPanel />}

      {activeTab === "creators" && projectionHealth && !projectionHealth.ready ? (
        <TkAlert role="status" title={t("ecommerce.affiliateWorkspace.projectionSyncing")}>
          {projectionHealth.datasets
              .map(
                (dataset) =>
                  `${projectionDatasetLabel(dataset.dataset)}: ${projectionStatusLabel(dataset.status)}`,
              )
              .join(" · ")}
        </TkAlert>
      ) : activeTab === "creators" && projectionHealth?.ready ? (
        projectionHistoryIncomplete ? (
          <TkAlert title={t("ecommerce.affiliateWorkspace.projectionHistorySyncing")}>
            {projectionLastSyncedText}
          </TkAlert>
        ) : (
          <TkText tone="muted" size="supporting">
            <strong>{t("ecommerce.affiliateWorkspace.projectionCurrentReady")}</strong>{" "}
            {projectionLastSyncedText}
          </TkText>
        )
      ) : null}

      {activeTab === "creators" && (
        <TkPanel padding="none" clip>
          <TkPanelHeader
            headingLevel={2}
            title={t("ecommerce.affiliateWorkspace.creatorsPanelTitle")}
            description={t("ecommerce.affiliateWorkspace.creatorsPanelHint")}
            actions={
              !businessDeveloperOnly && !staffAccess ? (
                <AffiliateCreatorExportButton input={creatorFilters} />
              ) : undefined
            }
          />
          <TkFilterBar
            label={filterBarLabels(t).label}
            search={
              <TkField
                type="search"
                width="lg"
                label={t("ecommerce.affiliateWorkspace.searchFilter")}
                value={creatorSearch}
                onChange={(event) => setCreatorSearch(event.target.value)}
                placeholder={t("ecommerce.affiliateWorkspace.creatorSearchPlaceholder")}
              />
            }
            filters={[
              <AffiliateShopScopeControl
                key="shop"
                label={t("ecommerce.affiliateWorkspace.workbench.colShop")}
                shops={affiliateShops}
                selected={creatorShopIds ?? affiliateShops.map((shop) => shop.id)}
                onChange={(next) =>
                  setSelectedShopIds(next.length === affiliateShops.length ? null : next)
                }
                showRegion={affiliateShopRegionCount > 1}
              />,
              <AffiliateBusinessDeveloperSelect
                key="businessDeveloper"
                developers={businessDevelopers}
                value={selectedBusinessDeveloperId}
                onChange={setSelectedBusinessDeveloperId}
                includeUnassigned
                options={
                  staffAccess
                    ? affiliateStaffDeveloperOptions(staffDevelopers, {
                        // A team lead's default is their team; a region admin's is every BD.
                        all: t(
                          access.isTeamLead && !access.isRegionAdmin
                            ? "ecommerce.affiliateStaff.allMyTeam"
                            : "ecommerce.affiliateWorkspace.allBusinessDevelopers",
                        ),
                        publicPool: {
                          value: AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE,
                          label: t("ecommerce.affiliateTeam.aiTeam"),
                        },
                      })
                    : undefined
                }
                width="md"
                disabled={
                  staffAccess
                    ? staffDirectory.loading && staffDevelopers.length === 0
                    : businessDevelopersLoading && businessDevelopers.length === 0
                }
              />,
            ]}
            moreFilters={{
              label: filterBarLabels(t).more,
              activeCount: creatorMoreFilterCount,
              content: (
                <AffiliateCreatorFilterGroups
                  manualTagCatalog={manualTagCatalog}
                  manualTagMatchMode={manualTagMatchMode}
                  systemTagDefinitions={systemTagDefinitions}
                  systemTagMatchMode={systemTagMatchMode}
                  needsAttentionOnly={needsAttentionOnly}
                  includeCreatorsWithoutUsername={includeCreatorsWithoutUsername}
                  selectedManualTagIds={selectedManualTagIds}
                  selectedSystemTags={selectedSystemTags}
                  selectedSampleTiers={selectedSampleTiers}
                  selectedShopSampleTiers={selectedShopSampleTiers}
                  shopSelected={Boolean(singleShopId)}
                  onManualTagMatchModeChange={setManualTagMatchMode}
                  onSystemTagMatchModeChange={setSystemTagMatchMode}
                  onNeedsAttentionOnlyChange={setNeedsAttentionOnly}
                  onIncludeCreatorsWithoutUsernameChange={setIncludeCreatorsWithoutUsername}
                  onSelectedManualTagIdsChange={setSelectedManualTagIds}
                  onSelectedSystemTagsChange={setSelectedSystemTags}
                  onSelectedSampleTiersChange={setSelectedSampleTiers}
                  onSelectedShopSampleTiersChange={setSelectedShopSampleTiers}
                />
              ),
            }}
            refresh={{
              label: filterBarLabels(t).refresh,
              onClick: () => {
                void refetch();
                if (singleShopId) void refetchProjectionHealth();
              },
              loading,
            }}
          />

          {loading && creatorItems.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-creators-results">
              <AffiliateListSkeleton />
            </TkPanelBody>
          ) : creatorsError && creatorItems.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-creators-results">
              <AffiliateQueryErrorState error={creatorsError} onRetry={() => void refetch()} />
            </TkPanelBody>
          ) : creatorItems.length === 0 ? (
            <TkPanelBody data-tutorial-id="affiliate-creators-results">
              <TkEmptyState title={t("ecommerce.affiliateWorkspace.emptyCreators")} />
            </TkPanelBody>
          ) : (
            <>
              <TkRowList
                className="affiliate-creator-compact-list"
                aria-label={t("ecommerce.affiliateWorkspace.creatorsTitle")}
              >
                <TkRowListHeader className="affiliate-creator-compact-list-header" aria-hidden="true">
                  <span>{t("ecommerce.affiliateWorkspace.workbench.colCreator")}</span>
                  <span>{t("ecommerce.affiliateWorkspace.creatorCooperationShops")}</span>
                  <span>{t("ecommerce.affiliateWorkspace.creatorDetail.profileFacts")}</span>
                  <span>{t("ecommerce.affiliateWorkspace.workbench.colStatus")}</span>
                  <span>{t("ecommerce.affiliateTeam.businessDeveloper")}</span>
                </TkRowListHeader>
                <div className="affiliate-creator-compact-list-caption">
                  <CreatorPerformanceCaption scopeShopId={singleShopId} />
                </div>
                {creatorItems.map((item) => (
                  <CreatorRelationshipCompactCard
                    key={item.creatorId}
                    item={item}
                    shopLabel={shopLabel}
                    businessDeveloper={
                      item.creatorRelation?.businessDeveloperId
                        ? (ownerLabelById.get(item.creatorRelation.businessDeveloperId) ?? null)
                        : null
                    }
                    onOpenBusinessDeveloper={
                      businessDeveloperOnly || staffAccess ? null : setDetailBusinessDeveloperId
                    }
                    onOpenRelationship={(relationship) => {
                      setSelectedRelationship(relationship);
                      linkCreator(creatorRelationshipIdOf(relationship));
                    }}
                    scopeShopId={singleShopId}
                    allocation={
                      access.canAllocate ? { onChanged: async () => void (await refetch()) } : null
                    }
                  />
                ))}
              </TkRowList>
              <TkPanelFooter>
                <TkPagination
                  {...paginationLabels(t)}
                  summary={paginationSummary(t, {
                    page: creatorPage,
                    pageSize: AFFILIATE_CREATORS_PAGE_SIZE,
                    shown: creatorItems.length,
                  })}
                  page={creatorPage}
                  hasNext={hasMoreCreators}
                  loading={loading}
                  onPageChange={setCreatorPage}
                />
              </TkPanelFooter>
            </>
          )}
        </TkPanel>
      )}

      {selectedRelationship || linkedCreatorId ? (
        <CreatorRelationshipDetailModal
          item={selectedRelationship ?? undefined}
          relationshipId={selectedRelationship ? undefined : (linkedCreatorId ?? undefined)}
          selectedShopId={singleShopId}
          businessDeveloperOnly={businessDeveloperOnly}
          onClose={() => {
            setSelectedRelationship(null);
            linkCreator(null);
          }}
        />
      ) : null}
      {detailBusinessDeveloperId && businessDeveloperById.get(detailBusinessDeveloperId) ? (
        <AffiliateDeveloperDetailHost
          developer={businessDeveloperById.get(detailBusinessDeveloperId)!}
          onClose={() => setDetailBusinessDeveloperId(null)}
        />
      ) : null}
    </AffiliatePageFrame>
  );
});

function CreatorRelationshipCompactCard({
  item,
  shopLabel,
  businessDeveloper,
  onOpenBusinessDeveloper,
  onOpenRelationship,
  scopeShopId,
  allocation,
}: {
  item: AffiliateCreatorManagementItem;
  scopeShopId: string;
  shopLabel: (shopId: string) => ShopDisplayLabel;
  businessDeveloper: Pick<GQL.AffiliateBusinessDeveloper, "id" | "displayName" | "archivedAt"> | null;
  /** Null when the viewer may not open the BD roster detail (a BD-only member or staff). */
  onOpenBusinessDeveloper: ((businessDeveloperId: string) => void) | null;
  onOpenRelationship: (item: CreatorRelationshipDetailItem) => void;
  /** A staff login holding ALLOCATE (ADR-113) allocates from the card; null for everyone else. */
  allocation: { onChanged: () => Promise<unknown> } | null;
}) {
  const { t } = useTranslation();
  const profile = item.creatorProfile;
  const name = profile
    ? creatorPrimaryName(profile, t("ecommerce.affiliateWorkspace.unknownCreator"))
    : item.creatorId;
  const handle = profile ? creatorTikTokHandle(profile) : null;
  const manualTags = item.creatorRelation?.manualTags ?? [];
  const systemTags = item.creatorRelation?.systemTags ?? [];
  const visibleSystemTags = systemTags.slice(0, 2);
  const hiddenSystemTagCount = systemTags.length - visibleSystemTags.length;
  const visibleManualTags = manualTags.slice(0, CREATOR_MANUAL_TAG_CHIP_LIMIT);
  const hiddenManualTagCount = manualTags.length - visibleManualTags.length;
  const latestRecord = item.latestAffiliateCollaboration;
  const lifecycleStage = latestRecord?.type ?? null;
  const lifecycleLabel = lifecycleStage
    ? t(`ecommerce.affiliateWorkspace.collaborationTypes.${lifecycleStage}`, {
        defaultValue: lifecycleStage,
      })
    : t("ecommerce.affiliateWorkspace.creatorNotInCollaboration");
  const sampleStatus = item.latestSampleApplicationRecord?.sampleWorkStatus ?? null;
  const latestSample = item.latestSampleApplicationRecord ?? null;
  const sampleStatusLabel = latestSample ? affiliateSampleStatusLabel(latestSample, t) : "—";
  const sampleStatusDescription = sampleStatus
    ? t(`ecommerce.affiliateWorkspace.sampleWorkStatusDescriptions.${sampleStatus}`, {
        defaultValue: t("ecommerce.affiliateWorkspace.sampleWorkStatusDescriptions.DEFAULT"),
      })
    : null;
  const relationshipShopIds = Array.from(
    new Set(
      [
        ...(item.creatorRelation?.shopStates ?? []).map((state) => state.shopId),
        item.shopState?.shopId,
        latestRecord?.shopId,
      ].filter((shopId): shopId is string => Boolean(shopId)),
    ),
  );
  const followerCount = formatCount(item.creatorPerformance?.followerCount);
  // Absent means no rung has been reached, which is not the lowest rung. Keep
  // the field visible with an explicit empty state rather than inventing one.
  const sampleTier =
    item.creatorRelation?.highestSampleTier ??
    highestCreatorSampleTier(
      (item.creatorRelation?.shopStates ?? []).map((state) => state.sampleTier),
    );
  const observedContentCount = item.latestSampleApplicationRecord?.observedContentCount ?? null;
  const relationshipDetail = relationshipDetailFromManagementItem(item);
  const businessDeveloperLabel = item.creatorRelation?.businessDeveloperId
    ? businessDeveloper
      ? `${businessDeveloper.displayName}${businessDeveloper.archivedAt ? ` · ${t("ecommerce.affiliateTeam.archivedStatus")}` : ""}`
      : "—"
    : t("ecommerce.affiliateTeam.aiTeam");

  return (
    <TkRowListRow
      interactive
      className="affiliate-creator-compact-card"
      data-tutorial-id="affiliate-creators-results"
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("button, a, input, select, textarea, [role='button'], [role='combobox']")
        ) {
          return;
        }
        onOpenRelationship(relationshipDetail);
      }}
    >
      <section className="affiliate-creator-compact-identity">
        <div className="affiliate-creator-row-main">
          <CreatorAvatarImage
            avatarUrl={profile?.avatarUrl}
            className={tkAvatarClass("lg")}
            fallbackClassName={tkAvatarFallbackClass}
            name={name}
            onOpen={() => onOpenRelationship(relationshipDetail)}
          />
          <div className="affiliate-creator-row-copy">
            <div className="affiliate-creator-row-title">
              <CreatorName name={name} onOpen={() => onOpenRelationship(relationshipDetail)} />
            </div>
            <div className="affiliate-creator-row-meta">
              <CreatorPlatformHandle handle={handle} />
              {item.market ? (
                <TkBadge tone="accent">{item.market}</TkBadge>
              ) : null}
            </div>
            <div className="affiliate-creator-row-state">
              <TkBadge tone={item.needsAttention ? "warning" : "success"}>
                {item.needsAttention
                  ? t("ecommerce.affiliateWorkspace.creatorNeedsAttention")
                  : t("ecommerce.affiliateWorkspace.creatorStable")}
              </TkBadge>
            </div>
          </div>
        </div>
      </section>

      <section className="affiliate-creator-compact-relationship">
        <div className="affiliate-creator-compact-detail-row affiliate-creator-compact-progress-row">
          <span className={tkTextClass({ tone: "muted", size: "supporting", truncate: true })}>
            {t("ecommerce.affiliateWorkspace.sampleTierColumnLabel")}
          </span>
          <div className="affiliate-creator-compact-values">
            {sampleTier ? (
              <TkTag title={t("ecommerce.affiliateWorkspace.sampleTierColumnHint")}>
                {creatorSampleTierLabel(t, sampleTier)}
              </TkTag>
            ) : (
              <span className={tkTextClass({ tone: "muted" })}>—</span>
            )}
          </div>
          <span className={`${tkTextClass({ tone: "muted", size: "supporting", truncate: true })} affiliate-creator-compact-label-secondary`}>
            {t("ecommerce.affiliateWorkspace.creatorCooperationShops")}
          </span>
          <div className="affiliate-creator-compact-values affiliate-creator-shop-list">
            {relationshipShopIds.length ? (
              relationshipShopIds.map((shopId) => (
                <TkTag key={shopId} tone="neutral" className="affiliate-creator-shop-pill">
                  <TkPrivate as="span" sensitive={shopLabel(shopId).sensitive}>
                    {shopLabel(shopId).text}
                  </TkPrivate>
                </TkTag>
              ))
            ) : (
              <span className={tkTextClass({ tone: "muted" })}>—</span>
            )}
          </div>
        </div>
        {systemTags.length > 0 || manualTags.length > 0 ? (
          <div className="affiliate-creator-compact-detail-row">
            <span className={tkTextClass({ tone: "muted", size: "supporting", truncate: true })}>
              {t("ecommerce.affiliateWorkspace.systemTagFilterLabel")}
            </span>
            <div className="affiliate-creator-compact-values">
              {visibleSystemTags.length ? (
                <>
                  {visibleSystemTags.map((tag) => (
                    <TkTag key={tag} tone="warning" title={t("ecommerce.affiliateWorkspace.systemTags.hint")}>
                      {creatorSystemTagLabel(t, tag)}
                    </TkTag>
                  ))}
                  {hiddenSystemTagCount > 0 ? (
                    <TkTag
                      dashed
                      title={systemTags.map((tag) => creatorSystemTagLabel(t, tag)).join(", ")}
                    >
                      +{hiddenSystemTagCount}
                    </TkTag>
                  ) : null}
                </>
              ) : (
                <span className={tkTextClass({ tone: "muted" })}>—</span>
              )}
            </div>
            <span className={`${tkTextClass({ tone: "muted", size: "supporting", truncate: true })} affiliate-creator-compact-label-secondary`}>
              {t("ecommerce.affiliateWorkspace.manualTagFilterLabel")}
            </span>
            <div className="affiliate-creator-compact-values">
              {visibleManualTags.length ? (
                <>
                  {visibleManualTags.map((tag) => (
                    <TkTag key={tag.id} title={tag.name}>
                      {tag.name}
                    </TkTag>
                  ))}
                  {hiddenManualTagCount > 0 ? (
                    <TkTag dashed title={manualTags.map((tag) => tag.name).join(", ")}>
                      +{hiddenManualTagCount}
                    </TkTag>
                  ) : null}
                </>
              ) : (
                <span className={tkTextClass({ tone: "muted" })}>—</span>
              )}
            </div>
          </div>
        ) : null}
      </section>

      <dl className="affiliate-creator-compact-metrics">
        <div>
          <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.creatorDetail.followers")}</dt>
          <dd className={tkTextClass({ size: "lead", strong: true, numeric: true })}>{followerCount || "—"}</dd>
        </div>
        <div>
          <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.agentWorkDetail.activeSampleApplications")}</dt>
          <dd className={tkTextClass({ size: "lead", strong: true, numeric: true })}>{formatCount(item.activeSampleApplicationCount)}</dd>
        </div>
        <div>
          <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.relationshipPanelPlatformCollaborations")}</dt>
          <dd className={tkTextClass({ size: "lead", strong: true, numeric: true })}>{formatCount(item.activeCollaborationCount)}</dd>
        </div>
        <div>
          <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.sampleApplication.contentCount")}</dt>
          <dd className={tkTextClass({ size: "lead", strong: true, numeric: true })}>{observedContentCount == null ? "—" : formatCount(observedContentCount)}</dd>
        </div>
      </dl>

      <section className="affiliate-creator-compact-status">
        <dl className="affiliate-creator-compact-facts">
          <div>
            <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.creatorLifecycle")}</dt>
            <TkHoverTip as="dd" onlyWhenClipped className={tkTextClass({ size: "supporting", numeric: true })} label={lifecycleLabel}>{lifecycleLabel}</TkHoverTip>
          </div>
          <div>
            <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.creatorSampleStatus")}</dt>
            <TkHoverTip as="dd" onlyWhenClipped={!sampleStatusDescription} className={tkTextClass({ size: "supporting", numeric: true })} label={sampleStatusDescription ?? sampleStatusLabel}>
              <TkCluster>
                {latestSample ? <AffiliateSampleOriginBadge sampleApplication={latestSample} /> : null}
                {sampleStatusLabel}
              </TkCluster>
            </TkHoverTip>
          </div>
          <div>
            <dt className={tkTextClass({ tone: "muted", size: "supporting" })}>{t("ecommerce.affiliateWorkspace.creatorLastInteraction")}</dt>
            <TkHoverTip as="dd" onlyWhenClipped className={tkTextClass({ size: "supporting", numeric: true })} label={item.lastInteractionAt ? formatProposalTime(item.lastInteractionAt) : "—"}>
              {item.lastInteractionAt ? formatProposalTime(item.lastInteractionAt) : "—"}
            </TkHoverTip>
          </div>
        </dl>
      </section>

      <section className="affiliate-creator-compact-owner">
        <span className={`${tkTextClass({ tone: "muted", size: "supporting" })} affiliate-creator-compact-owner-label`}>
          {t("ecommerce.affiliateTeam.businessDeveloper")}
        </span>
        {businessDeveloper && onOpenBusinessDeveloper ? (
          <TkButton
            variant="link"
            className="affiliate-creator-owner-link"
            type="button"
            title={businessDeveloperLabel}
            onClick={(event) => {
              event.stopPropagation();
              onOpenBusinessDeveloper(businessDeveloper.id);
            }}
            onKeyDown={(event) => event.stopPropagation()}
          >
            {businessDeveloperLabel}
          </TkButton>
        ) : (
          <TkHoverTip onlyWhenClipped className={`${tkTextClass({ size: "body" })} affiliate-creator-owner-value`} label={businessDeveloperLabel}>
            {businessDeveloperLabel}
          </TkHoverTip>
        )}
        {allocation && item.creatorRelation?.id ? (
          <AffiliateAllocationControl
            creatorRelationshipId={item.creatorRelation.id}
            businessDeveloperId={item.creatorRelation.businessDeveloperId ?? null}
            onChanged={allocation.onChanged}
          />
        ) : null}
      </section>

      <CreatorPerformanceCompactRow source={item.creatorRelation} scopeShopId={scopeShopId} />
    </TkRowListRow>
  );
}

export function AffiliateCollaborationCard({
  collaboration,
  shopLabel,
  productSummary,
  productSummaries,
  contextLabels = [],
  variant = "listing",
  compact = false,
  onOpen,
}: {
  collaboration: GQL.AffiliateCollaboration | GQL.AffiliateMessageTargetCollaboration;
  shopLabel: ShopDisplayLabel;
  productSummary?: GQL.EcomProductSummary | null;
  productSummaries?: GQL.EcomProductSummary[];
  contextLabels?: string[];
  variant?: AffiliateEntityCardVariant;
  compact?: boolean;
  onOpen?: () => void;
}) {
  const { t } = useTranslation();
  const creatorIds = "creatorIds" in collaboration ? (collaboration.creatorIds ?? []) : [];
  const creatorOpenIds = "creatorOpenIds" in collaboration ? (collaboration.creatorOpenIds ?? []) : [];
  const productIds = collaboration.productIds ?? [];
  const products = collaboration.products ?? [];
  const creatorCount = creatorIds.length || creatorOpenIds.length;
  const productCount = productIds.length;
  const targetCommissionRates = products
    .filter(
      (product) =>
        !["DELETED", "DELETING"].includes(product.collaborationStatus?.toUpperCase() ?? ""),
    )
    .map((product) => affiliateBpsPercentValue(product.commission?.rate));
  const targetAdsCommissionRates = products
    .filter(
      (product) =>
        !["DELETED", "DELETING"].includes(product.collaborationStatus?.toUpperCase() ?? ""),
    )
    .map((product) => affiliateBpsPercentValue(product.commission?.shopAdsCommissionRate));
  const statusDisplay = {
    primary: affiliateCollaborationStatusLabel(t, collaboration.status),
    secondary: affiliateCollaborationTypeLabel(t, collaboration.type),
  };
  const tone: CollaborationWorkViewModel["badgeTone"] =
    collaboration.status === GQL.AffiliateCollaborationStatus.Active
      ? "done"
      : collaboration.status === GQL.AffiliateCollaborationStatus.Expiring ||
          collaboration.status === GQL.AffiliateCollaborationStatus.Terminating
        ? "attention"
        : "waiting";
  const isInteractive = Boolean(onOpen);
  const visibleProductIds = variant === "embedded" ? productIds : productIds.slice(0, 1);
  const productForId = (productId: string | undefined) =>
    productSummaries?.find((product) => product.productId === productId) ??
    (productSummary?.productId === productId ? productSummary : null);

  return (
    <TkRecordCard
      flat={compact || variant === "embedded"}
      interactive={isInteractive}
      className={affiliateEntityCardClassName(
        variant,
        isInteractive,
        [
          "affiliate-collaboration-card",
          "affiliate-collaboration-record-card",
          compact ? "affiliate-collaboration-chat-card" : "",
          variant === "embedded" ? "affiliate-entity-card-embedded" : "",
          isInteractive ? "affiliate-collaboration-card-interactive" : "",
        ]
          .filter(Boolean)
          .join(" "),
      )}
      data-tutorial-id={variant === "listing" ? "affiliate-history-results" : undefined}
      onClick={
        isInteractive
          ? (event) => {
              if (
                event.target instanceof Element &&
                event.target.closest(
                  "button, a, input, select, textarea, [role='button'], [role='combobox']",
                )
              ) {
                return;
              }
              onOpen?.();
            }
          : undefined
      }
    >
      <TkRecordCardHead className="affiliate-work-item-head">
        <div className="affiliate-creator-text">
          {isInteractive ? (
            <TkRecordName className="affiliate-creator-name affiliate-creator-name-static" onClick={onOpen}>
              {compact ? (
                <>
                  <strong>
                    {t("ecommerce.affiliateWorkspace.conversation.targetCollaborationCardLabel")}
                  </strong>
                  {collaboration.name ? (
                    <TkPrivate className={`${tkTextClass({ tone: "muted", truncate: true })} affiliate-chat-invitation-name`}>
                      {collaboration.name}
                    </TkPrivate>
                  ) : null}
                </>
              ) : (
                <>
                  {affiliateCollaborationTypeLabel(t, collaboration.type)} ·{" "}
                  <TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate>
                </>
              )}
            </TkRecordName>
          ) : (
            <div className={`${tkTextRole.title} affiliate-creator-name-static`}>
              {compact ? (
                <>
                  <strong>
                    {t("ecommerce.affiliateWorkspace.conversation.targetCollaborationCardLabel")}
                  </strong>
                  {collaboration.name ? (
                    <TkPrivate className={`${tkTextClass({ tone: "muted", truncate: true })} affiliate-chat-invitation-name`}>
                      {collaboration.name}
                    </TkPrivate>
                  ) : null}
                </>
              ) : (
                <>
                  {affiliateCollaborationTypeLabel(t, collaboration.type)} ·{" "}
                  <TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate>
                </>
              )}
            </div>
          )}
          {!compact ? <div className={`${tkTextRole.caption} affiliate-work-item-meta`}>
            {contextLabels.length > 0 ? (
              <span>{contextLabels.join(" · ")}</span>
            ) : (
              <span>
                {formatProposalTime(
                  collaboration.platformUpdatedAt ?? collaboration.lastObservedAt,
                )}
              </span>
            )}
            <SystemIdCopy value={collaboration.id} />
            <PlatformIdCopy value={collaboration.platformCollaborationId} />
          </div> : null}
        </div>
        <RelationshipStatusBadge display={compact ? { primary: statusDisplay.primary } : statusDisplay} tone={tone} />
      </TkRecordCardHead>

      <div className="affiliate-collaboration-card-body affiliate-collaboration-record-card-body">
        {!compact ? <section className="affiliate-card-section affiliate-card-section-primary">
          <div className={`${tkTextRole.label} affiliate-card-section-label`}>
            {t("ecommerce.affiliateWorkspace.historyTitle")}
          </div>
          <div className={`${tkTextClass({ size: "body", strong: true, lines: 2 })} affiliate-card-section-title`}>
            {productForId(productIds[0])?.title ? (
              <TkPrivate>{productForId(productIds[0])?.title}</TkPrivate>
            ) : collaboration.name ? (
              collaboration.name
            ) : (
              <>
                {affiliateCollaborationTypeLabel(t, collaboration.type)} ·{" "}
                <TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate>
              </>
            )}
          </div>
          <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>
            {affiliateCollaborationStatusLabel(t, collaboration.status)} ·{" "}
            {affiliateCollaborationTypeLabel(t, collaboration.type)}
          </div>
        </section> : null}

        {visibleProductIds.length > 0 ? (
          visibleProductIds.map((productId) => (
            <ProductSummaryCard
              key={`${collaboration.shopId}:${productId}`}
              product={productForId(productId)}
              productId={productId}
              shopId={collaboration.shopId}
              label={compact ? undefined : t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
              allowInlineLoad={false}
              allowDetailOpen={variant !== "listing"}
              variant={compact || variant === "listing" ? "compact" : "embedded"}
              bare={compact}
            />
          ))
        ) : (
          <ProductSummaryCard
            product={null}
            productId={undefined}
            shopId={collaboration.shopId}
            label={compact ? undefined : t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
            allowInlineLoad={false}
            allowDetailOpen={variant !== "listing"}
            variant={compact || variant === "listing" ? "compact" : "embedded"}
            bare={compact}
          />
        )}

        <TkKeyValueList
          labelWidth="sm"
          items={[
            ...(!compact
              ? [
                  {
                    id: "status",
                    label: t("ecommerce.affiliateWorkspace.sampleApplication.status"),
                    value: affiliateCollaborationStatusLabel(t, collaboration.status),
                  },
                ]
              : []),
            ...(!compact && "creatorIds" in collaboration
              ? [
                  {
                    id: "creators",
                    label: t("ecommerce.affiliateWorkspace.collaborationOperations.creators"),
                    value: formatInteger(creatorCount),
                  },
                ]
              : []),
            ...(!compact
              ? [
                  {
                    id: "products",
                    label: t("ecommerce.affiliateWorkspace.labels.relatedProduct"),
                    value: formatInteger(productCount),
                  },
                ]
              : []),
            ...(collaboration.type === GQL.AffiliateCollaborationType.Target
              ? [
                  {
                    id: "commission",
                    label: t(
                      "ecommerce.affiliateWorkspace.collaborationOperations.commissionPercent",
                    ),
                    value: affiliateCommissionPercentRange(targetCommissionRates),
                  },
                  {
                    id: "adsCommission",
                    label: t(
                      "ecommerce.affiliateWorkspace.collaborationOperations.adsCommissionPercent",
                    ),
                    value: affiliateCommissionPercentRange(targetAdsCommissionRates),
                  },
                ]
              : [
                  {
                    id: "commission",
                    label: t("ecommerce.affiliateWorkspace.collaborationOperations.commissionRate"),
                    value:
                      collaboration.commissionRate == null
                        ? "—"
                        : formatPercent(collaboration.commissionRate),
                  },
                ]),
          ]}
        />
      </div>
    </TkRecordCard>
  );
}

type AffiliateCollaborationDetailQueryData = {
  affiliateCollaborationDetail: {
    collaboration: GQL.AffiliateCollaboration;
    creators: GQL.AffiliateCreatorIdentity[];
    sampleApplications: GQL.SampleApplicationRecord[];
    productSummaries: GQL.AffiliateRelationshipProductSummary[];
  };
};

function AffiliateCollaborationDetailModal({
  collaborationId,
  shopLabel,
  canManage,
  onClose,
  onChanged,
}: {
  collaborationId: string;
  shopLabel: (shopId: string) => ShopDisplayLabel;
  /** Editing and removing a collaboration is supervision work (ADR 085); reading is not. */
  canManage: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const { data, loading, error, refetch } = useQuery<
    AffiliateCollaborationDetailQueryData,
    { input: { id: string } }
  >(AFFILIATE_COLLABORATION_DETAIL_QUERY, {
    variables: { input: { id: collaborationId } },
    fetchPolicy: "cache-and-network",
  });
  const detail = data?.affiliateCollaborationDetail;
  const collaboration = detail?.collaboration;
  const [removeOpen, removeOpenState] = useMutation<
    { removeAffiliateOpenCollaboration: GQL.RemoveAffiliateOpenCollaborationPayload },
    { input: GQL.RemoveAffiliateOpenCollaborationInput }
  >(REMOVE_AFFILIATE_OPEN_COLLABORATION_MUTATION);
  const [removeTarget, removeTargetState] = useMutation<
    { removeAffiliateTargetCollaboration: GQL.RemoveAffiliateTargetCollaborationPayload },
    { input: GQL.RemoveAffiliateTargetCollaborationInput }
  >(REMOVE_AFFILIATE_TARGET_COLLABORATION_MUTATION);
  const removing = removeOpenState.loading || removeTargetState.loading;

  async function refreshAfterChange(): Promise<void> {
    await refetch();
    onChanged();
  }

  async function removeCollaboration(): Promise<void> {
    if (!collaboration || removing) return;
    try {
      const input = { shopId: collaboration.shopId, collaborationId: collaboration.id };
      if (collaboration.type === GQL.AffiliateCollaborationType.Open) {
        await removeOpen({ variables: { input } });
      } else {
        await removeTarget({ variables: { input } });
      }
      showToast(t("ecommerce.affiliateWorkspace.collaborationOperations.removeSuccess"), "success");
      setRemoveConfirmOpen(false);
      onChanged();
      onClose();
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error
          ? mutationError.message
          : t("ecommerce.affiliateWorkspace.collaborationOperations.operationFailed"),
        "error",
      );
    }
  }

  return (
    <>
      <AffiliateDetailModal
        className="affiliate-platform-collaboration-detail-modal"
        ariaLabel={t("ecommerce.affiliateWorkspace.collaborationOperations.detailsTitle")}
        onClose={onClose}
        size="2xl"
      >
        <TkModalHeader
          eyebrow={
            collaboration
              ? collaboration.type === GQL.AffiliateCollaborationType.Open
                ? t("ecommerce.affiliateWorkspace.collaborationOperations.openProductProgram")
                : t("ecommerce.affiliateWorkspace.collaborationOperations.targetInvitation")
              : undefined
          }
          title={
            collaboration?.name ||
            t("ecommerce.affiliateWorkspace.collaborationOperations.detailsTitle")
          }
          description={
            collaboration
              ? collaboration.type === GQL.AffiliateCollaborationType.Open
                ? t("ecommerce.affiliateWorkspace.collaborationOperations.openProductProgramHint")
                : t("ecommerce.affiliateWorkspace.collaborationOperations.targetInvitationHint")
              : undefined
          }
          meta={
            collaboration ? (
              <>
                <TkBadge>{affiliateCollaborationTypeLabel(t, collaboration.type)}</TkBadge>
                <TkBadge tone={collaboration.status === GQL.AffiliateCollaborationStatus.Active ? "success" : "neutral"}>
                  {affiliateCollaborationStatusLabel(t, collaboration.status)}
                </TkBadge>
                <TkPrivate as="span" sensitive={shopLabel(collaboration.shopId).sensitive}>
                  {shopLabel(collaboration.shopId).text}
                </TkPrivate>
                <PlatformIdCopy value={collaboration.platformCollaborationId} />
              </>
            ) : undefined
          }
          actions={
            collaboration && canManage ? (
              <TkButton
                variant={editing ? "secondary" : "primary"}
                type="button"
                onClick={() => setEditing((value) => !value)}
              >
                {editing
                  ? t("common.cancel")
                  : t("ecommerce.affiliateWorkspace.collaborationOperations.editConfiguration")}
              </TkButton>
            ) : undefined
          }
        />
        <TkModalBody scroll className="affiliate-platform-collaboration-detail-body">
          {error ? (
            <AffiliateQueryErrorState error={error} onRetry={() => void refetch()} />
          ) : loading && !detail ? (
            <AffiliateLoadingState />
          ) : collaboration && detail ? (
            <>
                <TkStatGrid minItemWidth="sm">
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.creators")}
                    value={
                      <TkNumberTicker
                        value={detail.creators.length || collaboration.creatorOpenIds.length}
                        format={formatInteger}
                      />
                    }
                  />
                  <TkMetric
                    label={t(
                      "ecommerce.affiliateWorkspace.collaborationOperations.sampleApplications",
                    )}
                    value={
                      <TkNumberTicker
                        value={detail.sampleApplications.length}
                        format={formatInteger}
                      />
                    }
                  />
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
                    value={formatInteger(collaboration.productIds.length)}
                  />
                  <TkMetric
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.lastObserved")}
                    value={formatProposalTime(collaboration.lastObservedAt)}
                  />
                </TkStatGrid>

              <div className="affiliate-platform-collaboration-workspace">
                <main className="affiliate-platform-collaboration-primary-panel">
                  <TkPanel as="section" variant="subtle" padding="none" className="affiliate-platform-collaboration-linked-section is-products">
<TkPanelHeader headingLevel={3} title={t("ecommerce.affiliateWorkspace.labels.relatedProduct")} actions={<TkBadge>{formatInteger(collaboration.productIds.length)}</TkBadge>} />
<TkPanelBody>
                    {collaboration.productIds.length > 0 ? (
                      <div className="affiliate-platform-collaboration-detail-grid">
                        {collaboration.productIds.map((productId) => (
                          <ProductSummaryCard
                            key={`${collaboration.shopId}:${productId}`}
                            product={
                              detail.productSummaries.find(
                                (entry) => entry.product.productId === productId,
                              )?.product ?? null
                            }
                            productId={productId}
                            shopId={collaboration.shopId}
                            label={t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
                            allowInlineLoad={false}
                            variant="compact"
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="affiliate-platform-collaboration-empty-row">
                        <TkText as="span" tone="muted" aria-hidden="true">—</TkText>
                        <TkText as="p" tone="muted" size="supporting">{t("ecommerce.affiliateWorkspace.productContextMissing")}</TkText>
                      </div>
                    )}
                  </TkPanelBody>
</TkPanel>

                  <AffiliateCollaborationConfigurationSnapshot collaboration={collaboration} />
                </main>

                <aside className="affiliate-platform-collaboration-context-panel">
                  <TkPanel as="section" variant="subtle" padding="none" className="affiliate-platform-collaboration-linked-section is-creators">
<TkPanelHeader headingLevel={3} title={t("ecommerce.affiliateWorkspace.collaborationOperations.creators")} actions={<TkBadge>{formatInteger(detail.creators.length)}</TkBadge>} />
<TkPanelBody>
                    {detail.creators.length > 0 ? (
                      <div className="affiliate-platform-collaboration-identity-list">
                        {detail.creators.map((creator) => (
                          <TkInset
                            padding="sm"
                            className="affiliate-platform-collaboration-identity"
                            key={creator.id}
                          >
                            <CreatorAvatarImage
                              avatarUrl={creator.avatarUrl}
                              round="sm"
                              fallbackClassName={tkAvatarFallbackClass}
                              name={creatorPrimaryName(
                                creator,
                                t("ecommerce.affiliateWorkspace.unknownCreator"),
                              )}
                            />
                            <div>
                              <TkText as="strong" strong>
                                {creatorPrimaryName(
                                  creator,
                                  t("ecommerce.affiliateWorkspace.unknownCreator"),
                                )}
                              </TkText>
                              <TkText tone="muted" size="supporting">
                                {creatorTikTokHandle(creator) ?? creator.creatorOpenId}
                              </TkText>
                            </div>
                          </TkInset>
                        ))}
                      </div>
                    ) : (
                      <div className="affiliate-platform-collaboration-empty-row">
                        <TkText as="span" tone="muted" aria-hidden="true">—</TkText>
                        <TkText as="p" tone="muted" size="supporting">
                          {collaboration.type === GQL.AffiliateCollaborationType.Open
                            ? t(
                                "ecommerce.affiliateWorkspace.collaborationOperations.noExpandedOpenCreators",
                              )
                            : t("ecommerce.affiliateWorkspace.collaborationOperations.noCreators")}
                        </TkText>
                      </div>
                    )}
                  </TkPanelBody>
</TkPanel>

                  <TkPanel as="section" variant="subtle" padding="none" className="affiliate-platform-collaboration-linked-section is-samples">
<TkPanelHeader headingLevel={3} title={t(
                          "ecommerce.affiliateWorkspace.collaborationOperations.samplesAndFulfillment",
                        )} actions={<TkBadge>{formatInteger(detail.sampleApplications.length)}</TkBadge>} />
<TkPanelBody>
                    {detail.sampleApplications.length > 0 ? (
                      <div className="affiliate-entity-card-list">
                        {detail.sampleApplications.map((sample) => (
                          <SampleApplicationSummaryCard
                            key={sample.id}
                            sampleApplication={sample}
                            productSummary={
                              detail.productSummaries.find(
                                (entry) =>
                                  entry.shopId === sample.shopId &&
                                  entry.product.productId === sample.productId,
                              )?.product ?? null
                            }
                            shopId={sample.shopId}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="affiliate-platform-collaboration-empty-row">
                        <TkText as="span" tone="muted" aria-hidden="true">—</TkText>
                        <TkText as="p" tone="muted" size="supporting">
                          {t(
                            "ecommerce.affiliateWorkspace.collaborationOperations.noSampleApplications",
                          )}
                        </TkText>
                      </div>
                    )}
                  </TkPanelBody>
</TkPanel>
                </aside>
              </div>
            </>
          ) : null}
        </TkModalBody>
        {canManage && collaboration && detail && editing ? (
          <TkSideDrawer
            aria-label={t(
              "ecommerce.affiliateWorkspace.collaborationOperations.editConfiguration",
            )}
            title={t("ecommerce.affiliateWorkspace.collaborationOperations.editConfiguration")}
            closeLabel={t("common.close")}
            onClose={() => setEditing(false)}
          >
              {collaboration.type === GQL.AffiliateCollaborationType.Open ? (
                <AffiliateOpenCollaborationEditor
                  collaboration={collaboration}
                  onSaved={async () => {
                    setEditing(false);
                    await refreshAfterChange();
                  }}
                />
              ) : (
                <AffiliateTargetCollaborationEditor
                  collaboration={collaboration}
                  onSaved={async () => {
                    setEditing(false);
                    await refreshAfterChange();
                  }}
                />
              )}
          </TkSideDrawer>
        ) : null}
        {canManage && collaboration && detail ? (
          <TkModalFooter
            start={
              <TkCluster>
                <TkText as="div" size="supporting">
                  <strong>
                    {t("ecommerce.affiliateWorkspace.collaborationOperations.stopCollaboration")}
                  </strong>{" "}
                  <TkText tone="muted">
                    {t("ecommerce.affiliateWorkspace.collaborationOperations.stopCollaborationHint")}
                  </TkText>
                </TkText>
                <TkButton variant="danger" type="button" onClick={() => setRemoveConfirmOpen(true)}>
                  {t("ecommerce.affiliateWorkspace.collaborationOperations.removeFromPlatform")}
                </TkButton>
              </TkCluster>
            }
          />
        ) : null}
      </AffiliateDetailModal>

      <ConfirmDialog
        isOpen={removeConfirmOpen}
        onCancel={() => setRemoveConfirmOpen(false)}
        onConfirm={() => void removeCollaboration()}
        title={t("ecommerce.affiliateWorkspace.collaborationOperations.removeConfirmTitle")}
        message={t("ecommerce.affiliateWorkspace.collaborationOperations.removeConfirmMessage", {
          type: collaboration ? affiliateCollaborationTypeLabel(t, collaboration.type) : "",
        })}
        confirmLabel={
          removing
            ? t("common.loading")
            : t("ecommerce.affiliateWorkspace.collaborationOperations.removeConfirmAction")
        }
        cancelLabel={t("common.cancel")}
      />
    </>
  );
}

type AffiliateCollaborationShopOption = {
  value: string;
  label: string;
  sensitive?: boolean;
  searchTerms?: readonly string[];
};

type AffiliateTargetProductDraft = {
  productId: string;
  commissionPercent: string;
  adsCommissionPercent: string;
};

export function affiliateCommissionPercentToBps(value: string): number {
  const percent = Number(value);
  const bps = Math.round(percent * 100);
  if (!Number.isFinite(percent) || bps < 100 || bps > 8000) {
    throw new Error("Commission must be between 1% and 80%");
  }
  return bps;
}

export function affiliateDelimitedIdentifiers(value: string): string[] {
  return [
    ...new Set(
      value
        .split(/[\s,;]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function optionalAffiliateNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function affiliateBpsPercentValue(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "";
  return String(value / 100);
}

export function affiliateCommissionPercentRange(values: readonly string[]): string {
  const rates = [
    ...new Set(
      values.flatMap((value) => {
        const trimmed = value.trim();
        if (!trimmed) return [];
        const parsed = Number(trimmed);
        return Number.isFinite(parsed) && parsed >= 0 ? [parsed] : [];
      }),
    ),
  ].sort((left, right) => left - right);
  if (rates.length === 0) return "—";
  const first = formatPercent(rates[0]! / 100);
  const last = formatPercent(rates[rates.length - 1]! / 100);
  return first === last ? first : `${first}–${last}`;
}

function affiliateDateTimeLocalValue(value: string | number | null | undefined): string {
  if (value == null || value === "") return "";
  const date = typeof value === "number" ? new Date(value * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function affiliateDateTimeLocalToIso(value: string): string {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new Error("A valid date and time is required");
  return date.toISOString();
}

function affiliateDateTimeLocalToUnixSeconds(value: string): number {
  return Math.floor(new Date(affiliateDateTimeLocalToIso(value)).getTime() / 1000);
}

function targetProductDrafts(
  collaboration: Pick<GQL.AffiliateCollaboration, "products" | "productIds">,
): AffiliateTargetProductDraft[] {
  const activeProducts = collaboration.products.filter((product) => {
    const status = product.collaborationStatus?.toUpperCase();
    return product.productId && status !== "DELETED" && status !== "DELETING";
  });
  if (activeProducts.length > 0) {
    return activeProducts.map((product) => ({
      productId: product.productId ?? product.id ?? "",
      commissionPercent: affiliateBpsPercentValue(product.commission?.rate),
      adsCommissionPercent: affiliateBpsPercentValue(product.commission?.shopAdsCommissionRate),
    }));
  }
  return collaboration.productIds.map((productId) => ({
    productId,
    commissionPercent: "",
    adsCommissionPercent: "",
  }));
}

function collaborationSampleRuleIsEnabled(
  rule: GQL.EcomOpenCollaborationSampleRule | null | undefined,
): boolean {
  if (!rule) return false;
  return !["DEACTIVATED", "DISABLED", "INACTIVE"].includes(rule.status?.toUpperCase() ?? "");
}

function AffiliateCollaborationConfigurationSnapshot({
  collaboration,
  showHeading = true,
}: {
  collaboration: GQL.AffiliateCollaboration | GQL.AffiliateMessageTargetCollaboration;
  showHeading?: boolean;
}) {
  const { t } = useTranslation();
  const sampleRule = "openSampleRule" in collaboration ? collaboration.openSampleRule : undefined;
  const facts =
    collaboration.type === GQL.AffiliateCollaborationType.Open
      ? [
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.commissionRate"),
            value:
              collaboration.commissionRate == null
                ? "—"
                : formatPercent(collaboration.commissionRate),
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.sampleRule"),
            value: collaborationSampleRuleIsEnabled(sampleRule)
              ? t("ecommerce.affiliateWorkspace.collaborationOperations.enabled")
              : t("ecommerce.affiliateWorkspace.collaborationOperations.disabled"),
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.sampleQuota"),
            value: sampleRule?.sampleQuota == null ? "—" : formatInteger(sampleRule.sampleQuota),
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.sampleWindow"),
            value: sampleRule?.isSampleTimeUnlimited
              ? t("ecommerce.affiliateWorkspace.collaborationOperations.unlimited")
              : sampleRule?.startTime && sampleRule.endTime
                ? `${formatProposalTime(new Date(sampleRule.startTime * 1000).toISOString())} – ${formatProposalTime(new Date(sampleRule.endTime * 1000).toISOString())}`
                : "—",
          },
        ]
      : [
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.name"),
            value: collaboration.name || "—",
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.startTime"),
            value: collaboration.startTime ? formatProposalTime(collaboration.startTime) : "—",
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.endTime"),
            value: collaboration.endTime ? formatProposalTime(collaboration.endTime) : "—",
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.freeSamples"),
            value: collaboration.freeSampleRule?.hasFreeSample
              ? t("ecommerce.affiliateWorkspace.collaborationOperations.enabled")
              : t("ecommerce.affiliateWorkspace.collaborationOperations.disabled"),
          },
          {
            label: t("ecommerce.affiliateWorkspace.collaborationOperations.sellerContact"),
            value: collaboration.sellerContactInfo?.email || "—",
          },
        ];

  return (
    <TkPanel
      as="section"
      padding="none"
      className="affiliate-platform-collaboration-config-snapshot"
    >
      {showHeading ? (
        <TkPanelHeader
          headingLevel={3}
          title={t("ecommerce.affiliateWorkspace.collaborationOperations.currentConfiguration")}
        />
      ) : null}
      <TkPanelBody>
      <TkFormStack gap="sm">
      <TkKeyValueList
        labelWidth="sm"
        items={facts.map((fact) => ({ id: fact.label, label: fact.label, value: fact.value }))}
      />
      {collaboration.type === GQL.AffiliateCollaborationType.Target ? (
        <div className="affiliate-platform-product-commission-snapshot">
          {targetProductDrafts(collaboration).map((product) => (
            <TkInset
              padding="sm"
              className="affiliate-platform-product-commission-row"
              key={product.productId}
            >
              <TkText mono>{product.productId}</TkText>
              <TkText tone="secondary" size="supporting">
                {t("ecommerce.affiliateWorkspace.collaborationOperations.commissionPercent")}:{" "}
                {affiliateCommissionPercentRange([product.commissionPercent])}
              </TkText>
              <TkText tone="secondary" size="supporting">
                {t("ecommerce.affiliateWorkspace.collaborationOperations.adsCommissionPercent")}:{" "}
                {affiliateCommissionPercentRange([product.adsCommissionPercent])}
              </TkText>
            </TkInset>
          ))}
        </div>
      ) : null}
      {collaboration.type === GQL.AffiliateCollaborationType.Open ? (
        <TkAlert>
          {t("ecommerce.affiliateWorkspace.collaborationOperations.commissionLockedHint")}
        </TkAlert>
      ) : null}
      </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
}

function AffiliateOpenCollaborationEditor({
  collaboration,
  onSaved,
}: {
  collaboration: GQL.AffiliateCollaboration;
  onSaved: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const rule = collaboration.openSampleRule;
  const [enabled, setEnabled] = useState(collaborationSampleRuleIsEnabled(rule));
  const [sampleQuota, setSampleQuota] = useState(
    rule?.sampleQuota == null ? "" : String(rule.sampleQuota),
  );
  const [unlimited, setUnlimited] = useState(rule?.isSampleTimeUnlimited ?? true);
  const [startTime, setStartTime] = useState(affiliateDateTimeLocalValue(rule?.startTime));
  const [endTime, setEndTime] = useState(affiliateDateTimeLocalValue(rule?.endTime));
  const [minimumFollowerCount, setMinimumFollowerCount] = useState(
    rule?.thresholds?.minimumFollowerCount == null
      ? ""
      : String(rule.thresholds.minimumFollowerCount),
  );
  const [minimumGmv, setMinimumGmv] = useState(
    rule?.thresholds?.minimumGmv == null ? "" : String(rule.thresholds.minimumGmv),
  );
  const [avgEcVideoViews, setAvgEcVideoViews] = useState(
    rule?.thresholds?.avgEcVideoViews == null ? "" : String(rule.thresholds.avgEcVideoViews),
  );
  const [categoryIds, setCategoryIds] = useState(rule?.thresholds?.categoryIds?.join(", ") ?? "");
  const [predictedFulfillmentRank, setPredictedFulfillmentRank] = useState(
    rule?.thresholds?.predictedFulfillmentRank ?? "",
  );
  const [saveRule, saveRuleState] = useMutation<
    {
      editAffiliateOpenCollaborationSampleRule: GQL.EditAffiliateOpenCollaborationSampleRulePayload;
    },
    { input: GQL.EditAffiliateOpenCollaborationSampleRuleInput }
  >(EDIT_AFFILIATE_OPEN_COLLABORATION_SAMPLE_RULE_MUTATION);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    try {
      const input: GQL.EditAffiliateOpenCollaborationSampleRuleInput = {
        shopId: collaboration.shopId,
        collaborationId: collaboration.id,
        activateStatus: enabled
          ? GQL.AffiliateOpenSampleRuleActivation.Activate
          : GQL.AffiliateOpenSampleRuleActivation.Deactivate,
      };
      if (enabled) {
        input.sampleRule = {
          sampleQuota: optionalAffiliateNumber(sampleQuota),
          isSampleTimeUnlimited: unlimited,
          startTime: unlimited ? undefined : affiliateDateTimeLocalToUnixSeconds(startTime),
          endTime: unlimited ? undefined : affiliateDateTimeLocalToUnixSeconds(endTime),
        };
        input.thresholds = {
          minimumFollowerCount: optionalAffiliateNumber(minimumFollowerCount),
          minimumGmv: optionalAffiliateNumber(minimumGmv),
          avgEcVideoViews: optionalAffiliateNumber(avgEcVideoViews),
          categoryIds: categoryIds.trim() ? affiliateDelimitedIdentifiers(categoryIds) : undefined,
          predictedFulfillmentRank: predictedFulfillmentRank.trim() || undefined,
        };
      }
      await saveRule({ variables: { input } });
      showToast(t("ecommerce.affiliateWorkspace.collaborationOperations.saveSuccess"), "success");
      await onSaved();
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error
          ? mutationError.message
          : t("ecommerce.affiliateWorkspace.collaborationOperations.operationFailed"),
        "error",
      );
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <TkFormStack>
        <TkFormGroup
          headingLevel={3}
          title={
            <>
              {t("ecommerce.affiliateWorkspace.collaborationOperations.editOpenSampleRule")}{" "}
              <TkBadge tone="warning">{t("ecommerce.affiliateWorkspace.collaborationOperations.writesImmediately")}</TkBadge>
            </>
          }
          description={t("ecommerce.affiliateWorkspace.collaborationOperations.platformConfiguration")}
        >
          <TkAlert>{t("ecommerce.affiliateWorkspace.collaborationOperations.commissionLockedHint")}</TkAlert>
          <TkSwitch
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.enableSampleRule")}
            description={t("ecommerce.affiliateWorkspace.collaborationOperations.enableSampleRuleHint")}
            checked={enabled}
            onChange={setEnabled}
          />
        </TkFormGroup>
        {enabled ? (
          <>
            <TkFormGroup title={t("ecommerce.affiliateWorkspace.collaborationOperations.sampleQuota")}>
              <TkField
                width="xs"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.sampleQuota")}
                hideLabel
                type="number"
                min={0}
                value={sampleQuota}
                onChange={(event) => setSampleQuota(event.target.value)}
              />
              <TkSwitch
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.unlimitedSampleWindow")}
                checked={unlimited}
                onChange={setUnlimited}
              />
              {!unlimited ? (
                <div className="tk-v1-form-action-row">
                  <TkField
                    width="sm"
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.startTime")}
                    type="datetime-local"
                    value={startTime}
                    onChange={(event) => setStartTime(event.target.value)}
                    required
                  />
                  <TkField
                    width="sm"
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.endTime")}
                    type="datetime-local"
                    value={endTime}
                    onChange={(event) => setEndTime(event.target.value)}
                    required
                  />
                </div>
              ) : null}
            </TkFormGroup>
            <TkFormGroup title={t("ecommerce.affiliateWorkspace.collaborationOperations.creatorThresholds")}>
              <TkField
                width="sm"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.minimumFollowers")}
                type="number"
                min={0}
                value={minimumFollowerCount}
                onChange={(event) => setMinimumFollowerCount(event.target.value)}
              />
              <TkField
                width="sm"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.minimumGmv")}
                type="number"
                min={0}
                value={minimumGmv}
                onChange={(event) => setMinimumGmv(event.target.value)}
              />
              <TkField
                width="sm"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.averageVideoViews")}
                type="number"
                min={0}
                value={avgEcVideoViews}
                onChange={(event) => setAvgEcVideoViews(event.target.value)}
              />
              <TkField
                width="lg"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.categoryIds")}
                hint={t("ecommerce.affiliateWorkspace.collaborationOperations.delimitedHint")}
                value={categoryIds}
                onChange={(event) => setCategoryIds(event.target.value)}
              />
              <TkField
                width="md"
                label={t("ecommerce.affiliateWorkspace.collaborationOperations.fulfillmentRank")}
                value={predictedFulfillmentRank}
                onChange={(event) => setPredictedFulfillmentRank(event.target.value)}
              />
            </TkFormGroup>
          </>
        ) : null}
        <div className="tk-v1-form-action-row">
          <TkText tone="muted" size="supporting">
            {t("ecommerce.affiliateWorkspace.collaborationOperations.immediateProjectionHint")}
          </TkText>
          <TkButton variant="primary" type="submit" disabled={saveRuleState.loading}>
            {saveRuleState.loading
              ? t("common.loading")
              : t("ecommerce.affiliateWorkspace.collaborationOperations.saveChanges")}
          </TkButton>
        </div>
      </TkFormStack>
    </form>
  );
}

function AffiliateTargetCollaborationEditor({
  collaboration,
  onSaved,
}: {
  collaboration: GQL.AffiliateCollaboration;
  onSaved: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const activeCreatorOpenIds = collaboration.targetCreators
    .filter(
      (creator) =>
        !["DELETED", "DELETING"].includes(creator.collaborationStatus?.toUpperCase() ?? ""),
    )
    .map((creator) => creator.creatorOpenId)
    .filter((value): value is string => Boolean(value));
  const [name, setName] = useState(collaboration.name ?? "");
  const [endTime, setEndTime] = useState(affiliateDateTimeLocalValue(collaboration.endTime));
  const [creatorOpenIds, setCreatorOpenIds] = useState(
    (activeCreatorOpenIds.length > 0 ? activeCreatorOpenIds : collaboration.creatorOpenIds).join(
      "\n",
    ),
  );
  const [products, setProducts] = useState<AffiliateTargetProductDraft[]>(
    targetProductDrafts(collaboration),
  );
  const [email, setEmail] = useState(collaboration.sellerContactInfo?.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(
    collaboration.sellerContactInfo?.phoneNumber ?? "",
  );
  const [whatsapp, setWhatsapp] = useState(collaboration.sellerContactInfo?.whatsapp ?? "");
  const [telegram, setTelegram] = useState(collaboration.sellerContactInfo?.telegram ?? "");
  const [line, setLine] = useState(collaboration.sellerContactInfo?.line ?? "");
  const [hasFreeSample, setHasFreeSample] = useState<boolean | null>(
    collaboration.freeSampleRule?.hasFreeSample ?? null,
  );
  const [isSampleApprovalExempt, setIsSampleApprovalExempt] = useState<boolean | null>(
    collaboration.freeSampleRule?.isSampleApprovalExempt ?? null,
  );
  const [updateTarget, updateTargetState] = useMutation<
    { updateAffiliateTargetCollaboration: GQL.UpdateAffiliateTargetCollaborationPayload },
    { input: GQL.UpdateAffiliateTargetCollaborationInput }
  >(UPDATE_AFFILIATE_TARGET_COLLABORATION_MUTATION);

  const missingSafetyFields = [
    !name.trim() ? t("ecommerce.affiliateWorkspace.collaborationOperations.name") : null,
    !endTime ? t("ecommerce.affiliateWorkspace.collaborationOperations.endTime") : null,
    affiliateDelimitedIdentifiers(creatorOpenIds).length === 0
      ? t("ecommerce.affiliateWorkspace.collaborationOperations.creatorOpenIds")
      : null,
    products.length === 0 ||
    products.some((product) => !product.productId.trim() || !product.commissionPercent.trim())
      ? t("ecommerce.affiliateWorkspace.collaborationOperations.productsAndCommission")
      : null,
    !email.trim() ? t("ecommerce.affiliateWorkspace.collaborationOperations.sellerContact") : null,
    hasFreeSample == null || isSampleApprovalExempt == null
      ? t("ecommerce.affiliateWorkspace.collaborationOperations.freeSampleRule")
      : null,
  ].filter((value): value is string => Boolean(value));

  function updateProduct(index: number, patch: Partial<AffiliateTargetProductDraft>): void {
    setProducts((items) =>
      items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (missingSafetyFields.length > 0) {
      showToast(
        t("ecommerce.affiliateWorkspace.collaborationOperations.missingSafetyFields"),
        "error",
      );
      return;
    }
    try {
      const result = await updateTarget({
        variables: {
          input: {
            shopId: collaboration.shopId,
            collaborationId: collaboration.id,
            name: name.trim(),
            endTime: affiliateDateTimeLocalToIso(endTime),
            creatorOpenIds: affiliateDelimitedIdentifiers(creatorOpenIds),
            products: products.map((product) => ({
              productId: product.productId.trim(),
              commissionRateBps: affiliateCommissionPercentToBps(product.commissionPercent),
              targetAdCommissionRateBps: product.adsCommissionPercent.trim()
                ? affiliateCommissionPercentToBps(product.adsCommissionPercent)
                : undefined,
            })),
            sellerContactInfo: {
              email: email.trim(),
              phoneNumber: phoneNumber.trim() || undefined,
              whatsapp: whatsapp.trim() || undefined,
              telegram: telegram.trim() || undefined,
              line: line.trim() || undefined,
            },
            freeSampleRule: {
              hasFreeSample: hasFreeSample!,
              isSampleApprovalExempt: isSampleApprovalExempt!,
            },
          },
        },
      });
      const partialFailure =
        result.data?.updateAffiliateTargetCollaboration.providerResult.updateFailed;
      showToast(
        partialFailure
          ? t("ecommerce.affiliateWorkspace.collaborationOperations.partialUpdateWarning")
          : t("ecommerce.affiliateWorkspace.collaborationOperations.saveSuccess"),
        partialFailure ? "warning" : "success",
      );
      await onSaved();
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error
          ? mutationError.message
          : t("ecommerce.affiliateWorkspace.collaborationOperations.operationFailed"),
        "error",
      );
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <TkFormStack>
        <TkFormGroup
          headingLevel={3}
          title={
            <>
              {t("ecommerce.affiliateWorkspace.collaborationOperations.editTargetCollaboration")}{" "}
              <TkBadge tone="warning">{t("ecommerce.affiliateWorkspace.collaborationOperations.writesImmediately")}</TkBadge>
            </>
          }
          description={t("ecommerce.affiliateWorkspace.collaborationOperations.platformConfiguration")}
        >
          <TkAlert>{t("ecommerce.affiliateWorkspace.collaborationOperations.targetFullStateHint")}</TkAlert>
          {missingSafetyFields.length > 0 ? (
            <TkAlert tone="warning" role="alert" title={t("ecommerce.affiliateWorkspace.collaborationOperations.editBlockedTitle")}>
              {t("ecommerce.affiliateWorkspace.collaborationOperations.editBlockedHint", {
                fields: missingSafetyFields.join(", "),
              })}
            </TkAlert>
          ) : null}
          <TkField
            width="lg"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.name")}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <TkField
            width="sm"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.endTime")}
            type="datetime-local"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
            required
          />
          <TkTextArea
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.creatorOpenIds")}
            hint={t("ecommerce.affiliateWorkspace.collaborationOperations.fullListHint")}
            rows={4}
            value={creatorOpenIds}
            onChange={(event) => setCreatorOpenIds(event.target.value)}
            required
          />
        </TkFormGroup>

        <AffiliateTargetProductRows
          products={products}
          onChange={setProducts}
          onUpdate={updateProduct}
        />

        <AffiliateSellerContactFields
          email={email}
          phoneNumber={phoneNumber}
          whatsapp={whatsapp}
          telegram={telegram}
          line={line}
          onEmailChange={setEmail}
          onPhoneNumberChange={setPhoneNumber}
          onWhatsappChange={setWhatsapp}
          onTelegramChange={setTelegram}
          onLineChange={setLine}
        />

        <TkFormGroup title={t("ecommerce.affiliateWorkspace.collaborationOperations.freeSampleRule")}>
          <AffiliateBinaryChoice
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.freeSamples")}
            value={hasFreeSample}
            onChange={setHasFreeSample}
          />
          <AffiliateBinaryChoice
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.sampleApprovalExempt")}
            value={isSampleApprovalExempt}
            onChange={setIsSampleApprovalExempt}
          />
        </TkFormGroup>
        <div className="tk-v1-form-action-row">
          <TkText tone="muted" size="supporting">
            {t("ecommerce.affiliateWorkspace.collaborationOperations.immediateProjectionHint")}
          </TkText>
          <TkButton
            variant="primary"
            type="submit"
            disabled={updateTargetState.loading || missingSafetyFields.length > 0}
          >
            {updateTargetState.loading
              ? t("common.loading")
              : t("ecommerce.affiliateWorkspace.collaborationOperations.saveChanges")}
          </TkButton>
        </div>
      </TkFormStack>
    </form>
  );
}

function AffiliateSellerContactFields({
  email,
  phoneNumber,
  whatsapp,
  telegram,
  line,
  onEmailChange,
  onPhoneNumberChange,
  onWhatsappChange,
  onTelegramChange,
  onLineChange,
}: {
  email: string;
  phoneNumber: string;
  whatsapp: string;
  telegram: string;
  line: string;
  onEmailChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onWhatsappChange: (value: string) => void;
  onTelegramChange: (value: string) => void;
  onLineChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <TkFormGroup title={t("ecommerce.affiliateWorkspace.collaborationOperations.sellerContact")}>
      <TkField
        width="lg"
        label={t("ecommerce.affiliateWorkspace.collaborationOperations.email")}
        type="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        required
      />
      <TkField
        width="md"
        label={t("ecommerce.affiliateWorkspace.collaborationOperations.phoneNumber")}
        value={phoneNumber}
        onChange={(event) => onPhoneNumberChange(event.target.value)}
      />
      <TkField
        width="md"
        label="WhatsApp"
        value={whatsapp}
        onChange={(event) => onWhatsappChange(event.target.value)}
      />
      <TkField
        width="md"
        label="Telegram"
        value={telegram}
        onChange={(event) => onTelegramChange(event.target.value)}
      />
      <TkField
        width="md"
        label="LINE"
        value={line}
        onChange={(event) => onLineChange(event.target.value)}
      />
    </TkFormGroup>
  );
}

function AffiliateTargetProductRows({
  products,
  onChange,
  onUpdate,
}: {
  products: AffiliateTargetProductDraft[];
  onChange: (products: AffiliateTargetProductDraft[]) => void;
  onUpdate: (index: number, patch: Partial<AffiliateTargetProductDraft>) => void;
}) {
  const { t } = useTranslation();
  return (
    <TkFormGroup
      title={t("ecommerce.affiliateWorkspace.collaborationOperations.productsAndCommission")}
      description={t("ecommerce.affiliateWorkspace.collaborationOperations.fullProductListHint")}
    >
      {products.map((product, index) => (
        <div className="tk-v1-form-action-row" key={`${product.productId}:${index}`}>
          <TkField
            width="md"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.productId")}
            value={product.productId}
            onChange={(event) => onUpdate(index, { productId: event.target.value })}
            required
          />
          <TkField
            width="xs"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.commissionPercent")}
            type="number"
            min={1}
            max={80}
            step={0.01}
            value={product.commissionPercent}
            onChange={(event) => onUpdate(index, { commissionPercent: event.target.value })}
            required
          />
          <TkField
            width="xs"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.adsCommissionPercent")}
            type="number"
            min={1}
            max={80}
            step={0.01}
            value={product.adsCommissionPercent}
            onChange={(event) => onUpdate(index, { adsCommissionPercent: event.target.value })}
          />
          <TkIconButton
            variant="ghost"
            label={t("ecommerce.affiliateWorkspace.collaborationOperations.removeProduct")}
            onClick={() => onChange(products.filter((_, itemIndex) => itemIndex !== index))}
          >
            ×
          </TkIconButton>
        </div>
      ))}
      <div>
        <TkButton
          variant="secondary"
          type="button"
          onClick={() =>
            onChange([
              ...products,
              { productId: "", commissionPercent: "", adsCommissionPercent: "" },
            ])
          }
        >
          {t("ecommerce.affiliateWorkspace.collaborationOperations.addProduct")}
        </TkButton>
      </div>
    </TkFormGroup>
  );
}

/** A yes / no choice that may start unanswered (a rule the platform has not reported). */
function AffiliateBinaryChoice({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean | null;
  onChange: (value: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="tk-v1-field">
      <span className="tk-v1-label">{label}</span>
      <TkSegmented
        label={label}
        items={[
          { id: "true", label: t("common.yes") },
          { id: "false", label: t("common.no") },
        ]}
        value={value == null ? "" : String(value)}
        onChange={(next) => onChange(next === "true")}
      />
    </div>
  );
}

function AffiliateCollaborationCreateModal({
  defaultShopId,
  shopOptions,
  onClose,
  onChanged,
}: {
  defaultShopId: string;
  shopOptions: AffiliateCollaborationShopOption[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [mode, setMode] = useState<"OPEN" | "TARGET">("OPEN");
  const [shopId, setShopId] = useState(defaultShopId || shopOptions[0]?.value || "");
  const [openProductId, setOpenProductId] = useState("");
  const [openCommissionPercent, setOpenCommissionPercent] = useState("20");
  const [targetName, setTargetName] = useState("");
  const [targetMessage, setTargetMessage] = useState("");
  const [targetEndTime, setTargetEndTime] = useState(
    affiliateDateTimeLocalValue(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()),
  );
  const [targetCreatorOpenIds, setTargetCreatorOpenIds] = useState("");
  const [targetProducts, setTargetProducts] = useState<AffiliateTargetProductDraft[]>([
    { productId: "", commissionPercent: "20", adsCommissionPercent: "" },
  ]);
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [contactTelegram, setContactTelegram] = useState("");
  const [contactLine, setContactLine] = useState("");
  const [hasFreeSample, setHasFreeSample] = useState<boolean | null>(true);
  const [isSampleApprovalExempt, setIsSampleApprovalExempt] = useState<boolean | null>(false);
  const [createOpen, createOpenState] = useMutation<
    { createAffiliateOpenCollaboration: GQL.CreateAffiliateOpenCollaborationPayload },
    { input: GQL.CreateAffiliateOpenCollaborationInput }
  >(CREATE_AFFILIATE_OPEN_COLLABORATION_MUTATION);
  const [createTarget, createTargetState] = useMutation<
    { createAffiliateTargetCollaboration: GQL.CreateAffiliateTargetCollaborationPayload },
    { input: GQL.CreateAffiliateTargetCollaborationInput }
  >(CREATE_AFFILIATE_TARGET_COLLABORATION_MUTATION);
  const submitting = createOpenState.loading || createTargetState.loading;

  function updateTargetProduct(index: number, patch: Partial<AffiliateTargetProductDraft>): void {
    setTargetProducts((items) =>
      items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!shopId) {
      showToast(t("ecommerce.affiliateWorkspace.collaborationOperations.selectShop"), "error");
      return;
    }
    try {
      if (mode === "OPEN") {
        await createOpen({
          variables: {
            input: {
              shopId,
              productId: openProductId.trim(),
              commissionRateBps: affiliateCommissionPercentToBps(openCommissionPercent),
            },
          },
        });
      } else {
        const result = await createTarget({
          variables: {
            input: {
              shopId,
              name: targetName.trim(),
              message: targetMessage.trim() || undefined,
              endTime: affiliateDateTimeLocalToIso(targetEndTime),
              creatorOpenIds: affiliateDelimitedIdentifiers(targetCreatorOpenIds),
              products: targetProducts.map((product) => ({
                productId: product.productId.trim(),
                targetCommissionRateBps: affiliateCommissionPercentToBps(product.commissionPercent),
                shopAdsCommissionRateBps: product.adsCommissionPercent.trim()
                  ? affiliateCommissionPercentToBps(product.adsCommissionPercent)
                  : undefined,
              })),
              sellerContactInfo: {
                email: contactEmail.trim(),
                phoneNumber: contactPhone.trim() || undefined,
                whatsapp: contactWhatsapp.trim() || undefined,
                telegram: contactTelegram.trim() || undefined,
                line: contactLine.trim() || undefined,
              },
              freeSampleRule: {
                hasFreeSample: hasFreeSample ?? false,
                isSampleApprovalExempt: isSampleApprovalExempt ?? false,
              },
            },
          },
        });
        if (!result.data?.createAffiliateTargetCollaboration.collaboration) {
          showToast(
            t("ecommerce.affiliateWorkspace.collaborationOperations.targetCreateConflict"),
            "warning",
          );
          return;
        }
      }
      showToast(t("ecommerce.affiliateWorkspace.collaborationOperations.createSuccess"), "success");
      onChanged();
      onClose();
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error
          ? mutationError.message
          : t("ecommerce.affiliateWorkspace.collaborationOperations.operationFailed"),
        "error",
      );
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="lg"
      title={t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaboration")}
      hideHeader
      padding="none"
      className="affiliate-collaboration-modal affiliate-platform-collaboration-create-modal"
      backdropClassName="affiliate-creator-detail-backdrop"
      ariaLabel={t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaboration")}
    >
      <form className="tk-v1-modal-form-shell" onSubmit={(event) => void submit(event)}>
        <TkModalHeader
          eyebrow={t("ecommerce.affiliateWorkspace.collaborationOperations.platformOperation")}
          title={t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaboration")}
          description={t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaborationHint")}
        />
        <TkModalBody scroll>
          <TkFormStack>
            <TkChoiceSelect
              width="md"
              label={t("ecommerce.affiliateWorkspace.collaborationOperations.shop")}
              value={shopId}
              onChange={setShopId}
              options={shopOptions}
              searchable
              searchPlaceholder={t("common.searchShops")}
            />
            <TkChoiceCards
              options={[
                {
                  value: "OPEN",
                  title: affiliateCollaborationTypeLabel(t, GQL.AffiliateCollaborationType.Open),
                  description: t(
                    "ecommerce.affiliateWorkspace.collaborationOperations.openCreateChoice",
                  ),
                },
                {
                  value: "TARGET",
                  title: affiliateCollaborationTypeLabel(t, GQL.AffiliateCollaborationType.Target),
                  description: t(
                    "ecommerce.affiliateWorkspace.collaborationOperations.targetCreateChoice",
                  ),
                },
              ]}
              value={mode}
              onChange={setMode}
              label={t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaboration")}
            />
            <TkAlert>
              {mode === "OPEN"
                ? t("ecommerce.affiliateWorkspace.collaborationOperations.openCreateRailHint")
                : t("ecommerce.affiliateWorkspace.collaborationOperations.targetCreateRailHint")}
            </TkAlert>
            {mode === "OPEN" ? (
              <TkFormGroup
                title={
                  <>
                    {t("ecommerce.affiliateWorkspace.collaborationOperations.enableProduct")}{" "}
                    <TkBadge tone="warning">{t("ecommerce.affiliateWorkspace.collaborationOperations.writesImmediately")}</TkBadge>
                  </>
                }
              >
                <TkField
                  width="md"
                  label={t("ecommerce.affiliateWorkspace.collaborationOperations.productId")}
                  value={openProductId}
                  onChange={(event) => setOpenProductId(event.target.value)}
                  required
                />
                <TkField
                  width="xs"
                  label={t("ecommerce.affiliateWorkspace.collaborationOperations.commissionPercent")}
                  hint={t("ecommerce.affiliateWorkspace.collaborationOperations.commissionRangeHint")}
                  type="number"
                  min={1}
                  max={80}
                  step={0.01}
                  value={openCommissionPercent}
                  onChange={(event) => setOpenCommissionPercent(event.target.value)}
                  required
                />
                <TkAlert title={t("ecommerce.affiliateWorkspace.collaborationOperations.commissionLockedTitle")}>
                  {t("ecommerce.affiliateWorkspace.collaborationOperations.commissionLockedCreateHint")}
                </TkAlert>
              </TkFormGroup>
            ) : (
              <>
                <TkFormGroup
                  title={
                    <>
                      {t("ecommerce.affiliateWorkspace.collaborationOperations.createInvitation")}{" "}
                      <TkBadge tone="warning">{t("ecommerce.affiliateWorkspace.collaborationOperations.writesImmediately")}</TkBadge>
                    </>
                  }
                >
                  <TkField
                    width="lg"
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.name")}
                    value={targetName}
                    onChange={(event) => setTargetName(event.target.value)}
                    required
                  />
                  <TkField
                    width="sm"
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.endTime")}
                    type="datetime-local"
                    value={targetEndTime}
                    onChange={(event) => setTargetEndTime(event.target.value)}
                    required
                  />
                  <TkTextArea
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.message")}
                    size="sm"
                    value={targetMessage}
                    onChange={(event) => setTargetMessage(event.target.value)}
                  />
                  <TkTextArea
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.creatorOpenIds")}
                    hint={t("ecommerce.affiliateWorkspace.collaborationOperations.delimitedHint")}
                    rows={4}
                    value={targetCreatorOpenIds}
                    onChange={(event) => setTargetCreatorOpenIds(event.target.value)}
                    required
                  />
                </TkFormGroup>
                <AffiliateTargetProductRows
                  products={targetProducts}
                  onChange={setTargetProducts}
                  onUpdate={updateTargetProduct}
                />
                <AffiliateSellerContactFields
                  email={contactEmail}
                  phoneNumber={contactPhone}
                  whatsapp={contactWhatsapp}
                  telegram={contactTelegram}
                  line={contactLine}
                  onEmailChange={setContactEmail}
                  onPhoneNumberChange={setContactPhone}
                  onWhatsappChange={setContactWhatsapp}
                  onTelegramChange={setContactTelegram}
                  onLineChange={setContactLine}
                />
                <TkFormGroup title={t("ecommerce.affiliateWorkspace.collaborationOperations.freeSampleRule")}>
                  <AffiliateBinaryChoice
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.freeSamples")}
                    value={hasFreeSample}
                    onChange={setHasFreeSample}
                  />
                  <AffiliateBinaryChoice
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.sampleApprovalExempt")}
                    value={isSampleApprovalExempt}
                    onChange={setIsSampleApprovalExempt}
                  />
                </TkFormGroup>
              </>
            )}
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          start={
            <TkText tone="muted" size="supporting">
              {t("ecommerce.affiliateWorkspace.collaborationOperations.immediateProjectionHint")}
            </TkText>
          }
          cancel={
            <TkButton variant="secondary" type="button" onClick={onClose}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton variant="primary" type="submit" disabled={submitting}>
              {submitting
                ? t("common.loading")
                : t("ecommerce.affiliateWorkspace.collaborationOperations.createOnTikTok")}
            </TkButton>
          }
        />
      </form>
    </Modal>
  );
}

function AffiliateOpenCollaborationSettingsModal({
  defaultShopId,
  shopOptions,
  onClose,
}: {
  defaultShopId: string;
  shopOptions: AffiliateCollaborationShopOption[];
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [shopId, setShopId] = useState(defaultShopId || shopOptions[0]?.value || "");
  const [enabled, setEnabled] = useState(false);
  const [commissionPercent, setCommissionPercent] = useState("");
  const { data, loading, error, refetch } = useQuery<
    { affiliateOpenCollaborationSettings: GQL.EcomOpenCollaborationSettings },
    { shopId: string }
  >(AFFILIATE_OPEN_COLLABORATION_SETTINGS_QUERY, {
    variables: { shopId },
    skip: !shopId,
    fetchPolicy: "network-only",
  });
  const [saveSettings, saveSettingsState] = useMutation<
    { editAffiliateOpenCollaborationSettings: GQL.EditAffiliateOpenCollaborationSettingsPayload },
    { input: GQL.EditAffiliateOpenCollaborationSettingsInput }
  >(EDIT_AFFILIATE_OPEN_COLLABORATION_SETTINGS_MUTATION);

  useEffect(() => {
    const setting = data?.affiliateOpenCollaborationSettings.autoAddProduct;
    if (!setting) return;
    setEnabled(setting.enable ?? false);
    setCommissionPercent(affiliateBpsPercentValue(setting.commissionRate));
  }, [data]);

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    try {
      await saveSettings({
        variables: {
          input: {
            shopId,
            autoAddProduct: {
              enable: enabled,
              commissionRateBps: affiliateCommissionPercentToBps(commissionPercent),
            },
          },
        },
      });
      showToast(
        t("ecommerce.affiliateWorkspace.collaborationOperations.settingsSaveSuccess"),
        "success",
      );
      await refetch();
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error
          ? mutationError.message
          : t("ecommerce.affiliateWorkspace.collaborationOperations.operationFailed"),
        "error",
      );
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="md"
      title={t("ecommerce.affiliateWorkspace.collaborationOperations.openSettings")}
      hideHeader
      padding="none"
      className="affiliate-platform-settings-modal affiliate-platform-auto-add-modal"
      backdropClassName="affiliate-creator-detail-backdrop"
      ariaLabel={t("ecommerce.affiliateWorkspace.collaborationOperations.openSettings")}
    >
      <form className="tk-v1-modal-form-shell" onSubmit={(event) => void submit(event)}>
        <TkModalHeader
          eyebrow={t("ecommerce.affiliateWorkspace.collaborationOperations.settingsScopeTitle")}
          title={t("ecommerce.affiliateWorkspace.collaborationOperations.openSettings")}
          description={t("ecommerce.affiliateWorkspace.collaborationOperations.openSettingsHint")}
        />
        <TkModalBody scroll>
          <TkFormStack>
            <TkChoiceSelect
              width="md"
              label={t("ecommerce.affiliateWorkspace.collaborationOperations.shop")}
              value={shopId}
              onChange={setShopId}
              options={shopOptions}
              searchable
              searchPlaceholder={t("common.searchShops")}
            />
            {error ? <AffiliateQueryErrorState error={error} onRetry={() => void refetch()} /> : null}
            {loading ? (
              <AffiliateLoadingState />
            ) : (
              <>
                <TkFormGroup
                  title={t("ecommerce.affiliateWorkspace.collaborationOperations.autoAddProducts")}
                  description={t("ecommerce.affiliateWorkspace.collaborationOperations.autoAddProductsHint")}
                >
                  <TkSwitch
                    label={
                      enabled
                        ? t("ecommerce.affiliateWorkspace.collaborationOperations.enabled")
                        : t("ecommerce.affiliateWorkspace.collaborationOperations.disabled")
                    }
                    checked={enabled}
                    onChange={setEnabled}
                  />
                  <TkField
                    width="xs"
                    label={t("ecommerce.affiliateWorkspace.collaborationOperations.defaultCommissionPercent")}
                    hint={t("ecommerce.affiliateWorkspace.collaborationOperations.commissionRangeHint")}
                    type="number"
                    min={1}
                    max={80}
                    step={0.01}
                    suffix="%"
                    value={commissionPercent}
                    onChange={(event) => setCommissionPercent(event.target.value)}
                    required
                  />
                </TkFormGroup>
                <TkAlert title={t("ecommerce.affiliateWorkspace.collaborationOperations.settingsScopeTitle")}>
                  {t("ecommerce.affiliateWorkspace.collaborationOperations.settingsScopeHint")}
                </TkAlert>
              </>
            )}
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          start={
            <TkText tone="muted" size="supporting">
              {t("ecommerce.affiliateWorkspace.collaborationOperations.writesImmediately")}
            </TkText>
          }
          cancel={
            <TkButton variant="secondary" type="button" onClick={onClose}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="primary"
              type="submit"
              disabled={loading || saveSettingsState.loading || !commissionPercent}
            >
              {saveSettingsState.loading
                ? t("common.loading")
                : t("ecommerce.affiliateWorkspace.collaborationOperations.saveSettings")}
            </TkButton>
          }
        />
      </form>
    </Modal>
  );
}

function RelationshipPlatformCollaborationCard({
  item,
  shopLabel,
  productSummaries,
}: {
  item: GQL.AffiliateRelationshipPlatformCollaborationItem;
  shopLabel: ShopDisplayLabel;
  productSummaries: GQL.EcomProductSummary[];
}) {
  const { t } = useTranslation();
  const collaboration = item.collaboration;
  const sourceLabels = item.sources.map((source) =>
    source === GQL.AffiliateRelationshipPlatformCollaborationSource.TargetMembership
      ? t("ecommerce.affiliateWorkspace.platformCollaborationTargetMembership", {
          defaultValue: "Target membership",
        })
      : t("ecommerce.affiliateWorkspace.platformCollaborationSampleReference", {
          defaultValue: "Referenced by a sample application",
        }),
  );

  return (
    <AffiliateCollaborationCard
      collaboration={collaboration}
      shopLabel={shopLabel}
      productSummaries={productSummaries}
      contextLabels={sourceLabels}
      variant="listing"
    />
  );
}

function RelationshipStatusBadge({
  display,
  tone,
}: {
  display: { primary: string; secondary?: string | null };
  tone: CollaborationWorkViewModel["badgeTone"];
}) {
  const badgeTone =
    tone === "attention"
      ? "danger"
      : tone === "waiting"
        ? "accent"
        : tone === "done"
          ? "success"
          : "neutral";
  return (
    <div className="affiliate-work-item-badges">
      {display.secondary ? (
        <TkStackedBadge tone={badgeTone} detail={display.secondary}>
          {display.primary}
        </TkStackedBadge>
      ) : (
        <TkBadge tone={badgeTone}>{display.primary}</TkBadge>
      )}
    </div>
  );
}

type RelationshipTimelineEntryModel = {
  id: string;
  type: "event" | "time-passed";
  lane: RelationshipTimelineLane;
  time: string;
  kind: string;
  /** Who performed the event, when the backend recorded a human or Agent actor. */
  actor: GQL.AffiliateActorDisplay | null;
  title: string;
  detail: string;
  cardPayload?: AffiliateCreatorMessageRawCardPayload | null;
  sampleApplication?: GQL.SampleApplicationRecord | null;
};

function buildRelationshipTimelineEntries(
  items: GQL.AffiliateRelationshipTimelineItem[],
  sampleApplications: GQL.SampleApplicationRecord[],
  t: ReturnType<typeof useTranslation>["t"],
): RelationshipTimelineEntryModel[] {
  const sampleById = new Map<string, GQL.SampleApplicationRecord>();
  const sampleByPlatformId = new Map<string, GQL.SampleApplicationRecord>();
  for (const sample of sampleApplications) {
    sampleById.set(sample.id, sample);
    if (sample.platformApplicationId) sampleByPlatformId.set(sample.platformApplicationId, sample);
  }

  return items.map((item) => {
    const cardPayload = relationshipTimelineCardPayload(item);
    const sampleApplication = item.relatedIds.sampleApplicationRecordId
      ? (sampleById.get(item.relatedIds.sampleApplicationRecordId) ?? null)
      : cardPayload?.kind === "sample" && cardPayload.id
        ? (sampleByPlatformId.get(cardPayload.id) ?? null)
        : null;
    return {
      id: item.id,
      type:
        item.kind === GQL.AffiliateRelationshipTimelineItemKind.TimePassed
          ? ("time-passed" as const)
          : ("event" as const),
      lane: relationshipTimelineLane(item),
      time: item.occurredAt,
      kind: relationshipTimelineKindLabel(item, t),
      actor: item.actor ?? null,
      title: relationshipTimelineTitle(item, t),
      detail: relationshipTimelineDetail(item, t),
      cardPayload,
      sampleApplication,
    };
  });
}

export type RelationshipTimelineLane = "creator" | "operator" | "system";

export function relationshipTimelineLane(
  item: GQL.AffiliateRelationshipTimelineItem,
): RelationshipTimelineLane {
  if (item.message?.direction === GQL.AffiliateCreatorMessageDirection.Creator) return "creator";
  if (item.message?.direction === GQL.AffiliateCreatorMessageDirection.Seller) return "operator";
  const event = item.businessEvent ?? item.actionEvent;
  const actorRole = item.actorRole ?? event?.actorRole;
  if (actorRole === GQL.AffiliateLifecycleActorRole.Creator) return "creator";
  if (
    actorRole === GQL.AffiliateLifecycleActorRole.Staff ||
    actorRole === GQL.AffiliateLifecycleActorRole.Agent
  ) {
    return "operator";
  }
  return "system";
}

function relationshipTimelineKindLabel(
  item: GQL.AffiliateRelationshipTimelineItem,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (item.kind === GQL.AffiliateRelationshipTimelineItemKind.TimePassed) {
    return t("ecommerce.affiliateWorkspace.timePassed", { defaultValue: "Time passed" });
  }
  const event = item.businessEvent ?? item.actionEvent;
  const actorKey = relationshipHistoryActorRoleKey(item.actorRole ?? event?.actorRole);
  return t(`ecommerce.affiliateWorkspace.historyActors.${actorKey}`, {
    defaultValue: formatAffiliateEnumLabel(actorKey),
  });
}

function relationshipTimelineTitle(
  item: GQL.AffiliateRelationshipTimelineItem,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (item.message) {
    const direction = item.message.direction
      ? t(`ecommerce.affiliateWorkspace.messageDirections.${item.message.direction}`, {
          defaultValue: formatAffiliateEnumLabel(item.message.direction),
        })
      : "";
    const channel = relationshipMessageChannelLabel(item.message, t);
    return [channel, direction].filter(Boolean).join(" · ");
  }
  if (item.timePassed) {
    return t("ecommerce.affiliateWorkspace.timePassedDuration", {
      defaultValue: "{{duration}} passed",
      duration: relationshipTimelineDuration(item.timePassed.durationSeconds, t),
    });
  }
  const event = item.businessEvent ?? item.actionEvent;
  if (event) {
    return t(`ecommerce.affiliateWorkspace.lifecycleEvents.${event.eventType}`, {
      defaultValue: formatAffiliateEnumLabel(event.eventType),
    });
  }
  return item.summary;
}

/**
 * Detail lines for timeline events whose backend summary is a fixed English template. They are
 * rendered from the event's structured fields in the seller's language; null falls back to the
 * summary (AI-written summaries are already in the account's AI language).
 */
export function relationshipTimelineEventDetailLines(
  event: Pick<
    GQL.AffiliateRelationshipTimelineEvent,
    "eventType" | "manualTagName" | "manualTagDeletedFromCatalog" | "systemTag" | "samplePlatformStatus"
  >,
  t: ReturnType<typeof useTranslation>["t"],
): string[] | null {
  switch (event.eventType) {
    case GQL.AffiliateLifecycleEventType.TagAdded:
    case GQL.AffiliateLifecycleEventType.TagRemoved: {
      if (!event.manualTagName) return null;
      const lines = [
        t("ecommerce.affiliateWorkspace.timelineDetails.manualTag", { name: event.manualTagName }),
      ];
      if (event.manualTagDeletedFromCatalog) {
        lines.push(t("ecommerce.affiliateWorkspace.timelineDetails.manualTagDeletedFromCatalog"));
      }
      return lines;
    }
    case GQL.AffiliateLifecycleEventType.CreatorSystemTagAdded:
    case GQL.AffiliateLifecycleEventType.CreatorSystemTagRemoved:
      return event.systemTag
        ? [
            t("ecommerce.affiliateWorkspace.timelineDetails.systemTag", {
              name: creatorSystemTagLabel(t, event.systemTag),
            }),
          ]
        : null;
    case GQL.AffiliateLifecycleEventType.ContentDetected:
      // The event title already says the creator published content.
      return [];
    case GQL.AffiliateLifecycleEventType.SampleApplicationTerminalStateFirstObserved:
      return event.samplePlatformStatus
        ? [
            t("ecommerce.affiliateWorkspace.timelineDetails.samplePlatformStatus", {
              status: t(
                `ecommerce.affiliateWorkspace.timelineDetails.samplePlatformStatuses.${event.samplePlatformStatus}`,
              ),
            }),
          ]
        : null;
    default:
      return null;
  }
}

/** What a non-text message part is, in the seller's language (image, sample request card, ...). */
export function affiliateHistoryPartLabel(
  part: Pick<GQL.AffiliateHistoryPart, "kind" | "mimeType" | "providerType">,
  t: ReturnType<typeof useTranslation>["t"],
): string | null {
  const prefix = "ecommerce.affiliateWorkspace.conversation.";
  switch (part.kind) {
    case GQL.AffiliateHistoryPartKind.Text:
      return null;
    case GQL.AffiliateHistoryPartKind.Attachment:
      return t(affiliateAttachmentTypeLabelKey(part));
    case GQL.AffiliateHistoryPartKind.FreeSampleCard:
      return t(`${prefix}sampleApplicationCardLabel`);
    case GQL.AffiliateHistoryPartKind.ProductCard:
      return t(`${prefix}productCardLabel`);
    case GQL.AffiliateHistoryPartKind.TargetCollaborationCard:
      return t(`${prefix}targetCollaborationCardLabel`);
    default:
      return part.providerType === "IMAGE" || part.providerType === "EMOTICONS"
        ? t(affiliateAttachmentTypeLabelKey(part))
        : t(`${prefix}platformCardLabel`);
  }
}

export function relationshipTimelineDetail(
  item: GQL.AffiliateRelationshipTimelineItem,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  const lines: string[] = [];
  if (item.message?.subject) lines.push(item.message.subject);
  const messageText =
    item.message?.textPreview && !parsePlatformCardPayload(item.message.textPreview)
      ? item.message.textPreview
      : null;
  if (messageText) lines.push(messageText);
  if (item.message && !messageText) {
    for (const part of item.message.parts ?? []) {
      const label = affiliateHistoryPartLabel(part, t);
      if (label) lines.push(label);
    }
  }
  const event = item.businessEvent ?? item.actionEvent;
  const localizedEventLines = event ? relationshipTimelineEventDetailLines(event, t) : null;
  if (localizedEventLines) {
    lines.push(...localizedEventLines);
  } else if (
    event?.displaySummary &&
    normalizeTimelineText(event.displaySummary) !==
      normalizeTimelineText(formatAffiliateEnumLabel(event.eventType))
  ) {
    lines.push(event.displaySummary);
  }
  if (item.timePassed) {
    lines.push(
      t("ecommerce.affiliateWorkspace.timePassedHint", {
        defaultValue: "Elapsed time between timeline items; filtered-out events may exist.",
      }),
    );
  }
  // A message's summary is the backend's English fallback (direction + message type); messages
  // are described by their parts above instead.
  if (!lines.length && item.summary && !event && !item.message) lines.push(item.summary);
  const facts = [
    item.relatedIds.productId
      ? t("ecommerce.affiliateWorkspace.productIdShort", {
          productId: formatCompactIdentifier(item.relatedIds.productId, 24),
        })
      : null,
    item.relatedIds.platformApplicationId
      ? `${t("ecommerce.affiliateWorkspace.sampleApplication.applicationId")} ${formatCompactIdentifier(item.relatedIds.platformApplicationId, 24)}`
      : null,
    item.message?.shopName ?? item.message?.accountLabel ?? null,
  ].filter((fact): fact is string => Boolean(fact));
  if (facts.length) lines.push(facts.join(" · "));
  return [...new Set(lines)].join("\n");
}

function normalizeTimelineText(value: string): string {
  return value.toLocaleLowerCase().replace(/[\s_-]+/gu, "");
}

function relationshipTimelineDuration(
  durationSeconds: number,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  const totalHours = Math.max(Math.floor(durationSeconds / 3600), 1);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0 && hours > 0) {
    return t("ecommerce.affiliateWorkspace.timePassedDaysHours", {
      defaultValue: "{{days}}d {{hours}}h",
      days,
      hours,
    });
  }
  if (days > 0) {
    return t("ecommerce.affiliateWorkspace.timePassedDays", {
      defaultValue: "{{days}}d",
      days,
    });
  }
  return t("ecommerce.affiliateWorkspace.timePassedHours", {
    defaultValue: "{{hours}}h",
    hours: totalHours,
  });
}

function relationshipHistoryActorRoleKey(role?: GQL.AffiliateLifecycleActorRole | null): string {
  switch (role) {
    case GQL.AffiliateLifecycleActorRole.Agent:
      return "AGENT_ACTION";
    case GQL.AffiliateLifecycleActorRole.Staff:
      return "STAFF_ACTION";
    case GQL.AffiliateLifecycleActorRole.Creator:
      return "CREATOR_ACTION";
    case GQL.AffiliateLifecycleActorRole.Platform:
      return "PLATFORM_EVENT";
    case GQL.AffiliateLifecycleActorRole.System:
    default:
      return "SYSTEM_RECORD";
  }
}

function relationshipMessageChannelLabel(
  message: GQL.AffiliateRelationshipTimelineMessage,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (message.channel === GQL.AffiliateMessageChannel.PlatformChat) {
    return t("ecommerce.affiliateWorkspace.messageChannels.PLATFORM_CHAT", {
      defaultValue: "Platform chat",
    });
  }
  return (
    message.channelLabel ??
    t(`ecommerce.affiliateWorkspace.messageChannels.${message.channel}`, {
      defaultValue: formatAffiliateEnumLabel(message.channel),
    })
  );
}

function relationshipTimelineCardPayload(
  item: GQL.AffiliateRelationshipTimelineItem,
): AffiliateCreatorMessageRawCardPayload | null {
  if (item.message?.textPreview) return parsePlatformCardPayload(item.message.textPreview);
  return null;
}

/** The named actor replaces the generic Staff / Agent action marker when the backend resolved one. */
function RelationshipTimelineKind({ entry }: { entry: RelationshipTimelineEntryModel }) {
  return entry.actor ? <AffiliateActorLabel actor={entry.actor} /> : <span>{entry.kind}</span>;
}

function RelationshipTimelineEntry({ entry }: { entry: RelationshipTimelineEntryModel }) {
  if (entry.type === "time-passed") {
    return (
      <TkTimelineGap as="div" title={entry.detail}>
        {entry.title}
      </TkTimelineGap>
    );
  }
  const samplePayload =
    entry.cardPayload?.kind === "sample" && entry.cardPayload.id
      ? {
          platformApplicationId: entry.cardPayload.id,
          sampleApplicationRecord: entry.sampleApplication ?? null,
        }
      : null;
  return (
    <TkLaneRow
      lane={entry.lane}
      key={entry.id}
      meta={
        <>
          <RelationshipTimelineKind entry={entry} />
          <span>{formatProposalTime(entry.time)}</span>
        </>
      }
    >
          <div className={`${tkTextRole.title} affiliate-work-item-title`}>{entry.title}</div>
          {entry.detail ? <WorkItemPreview>{entry.detail}</WorkItemPreview> : null}
          {samplePayload ? (
            <TkChatRefStack className="affiliate-conversation-card-stack affiliate-timeline-card-stack">
              <AffiliateCreatorMessageSampleRefCard refItem={samplePayload} />
            </TkChatRefStack>
          ) : entry.cardPayload ? (
            <TkChatRefStack className="affiliate-conversation-card-stack affiliate-timeline-card-stack">
              <AffiliateCreatorMessageRawPayloadCard payload={entry.cardPayload} />
            </TkChatRefStack>
          ) : null}
    </TkLaneRow>
  );
}

/**
 * The platform collaborations tab of the creators page. It brings its own controls (shop, open
 * collaboration rules, new collaboration, refresh) and filters, and keeps the collaboration that is
 * open in the address. The page around it owns the sign-in and loading states.
 */
const AffiliatePlatformCollaborationsPanel = observer(function AffiliatePlatformCollaborationsPanel() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  // A business developer reads collaborations but does not create, edit or remove them,
  // nor change shop-wide open collaboration settings (ADR 085).
  const access = useAffiliateAccess();
  // Staff logins (ADR-112) read collaborations with VIEW and change none, whatever they hold (ADR-113).
  const canManageCollaborations = !isBusinessDeveloperOnly(user) && access.canManageCollaborations;
  const shops = entityStore.shops;
  const [selectedShopId, setSelectedShopId] = useState("");
  const [historyStatusFilter, setHistoryStatusFilter] = useState<HistoryStatusFilter>("ALL");
  const [historyTypeFilter, setHistoryTypeFilter] = useState<HistoryTypeFilter>(
    GQL.AffiliateCollaborationType.Open,
  );
  const [historySearch, setHistorySearch] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  // The collaboration whose detail is open is part of the address.
  const [selectedCollaborationId, setSelectedCollaborationId] = useWorkspaceViewId("collaboration");
  const [createCollaborationOpen, setCreateCollaborationOpen] = useState(false);
  const [openSettingsOpen, setOpenSettingsOpen] = useState(false);

  useEffect(() => {
    if (user) {
      entityStore.ensureShopsLoaded().catch(() => {});
    }
  }, [entityStore, user]);

  const shopOptions = [
    { value: "", label: t("ecommerce.affiliateWorkspace.allShops") },
    // ADR-141: Affiliate data covers every connected shop, whether or not the AI works it.
    ...shops
      .map((shop) => {
        const label = shopDisplayLabel(shop, shop.id);
        return {
          value: shop.id,
          label: label.text,
          sensitive: label.sensitive,
          searchTerms: shopSelectSearchTerms(shop, shop.id),
        };
      }),
  ];
  const historyStatusFilterOptions = useMemo(
    () =>
      HISTORY_STATUS_FILTERS.map((filter) => ({
        value: filter,
        label:
          filter === "ALL"
            ? t("ecommerce.affiliateWorkspace.historyFilters.ALL")
            : affiliateCollaborationStatusLabel(t, filter),
      })),
    [t],
  );

  const collaborationStatus = useMemo(() => {
    if (historyStatusFilter === "ALL") return undefined;
    return historyStatusFilter;
  }, [historyStatusFilter]);
  const {
    data: collaborationsData,
    loading,
    error,
    refetch,
  } = useQuery<
    { affiliateCollaborations: GQL.AffiliateCollaboration[] },
    { input: GQL.ReadAffiliateCollaborationsInput }
  >(AFFILIATE_COLLABORATIONS_QUERY, {
    variables: {
      input: {
        shopId: selectedShopId || null,
        type: historyTypeFilter === "ALL" ? null : historyTypeFilter,
        status: collaborationStatus,
        limit: 200,
      },
    },
    fetchPolicy: "cache-and-network",
    skip: !user,
  });

  useAffiliateWorkbenchRefresh(
    useCallback(() => {
      void refetch();
    }, [refetch]),
    null,
    {
      sources: ["proposal", "workItem"],
      refreshOnFocus: false,
      minIntervalMs: AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS,
    },
  );

  const collaborations = collaborationsData?.affiliateCollaborations ?? [];
  const searchedItems = filterAffiliateCollaborations(
    collaborations,
    historySearch,
    shopLabel,
  ).filter((record) =>
    affiliateCollaborationMatchesHistoryStatusFilter(record, historyStatusFilter),
  );
  const historyTypeOptions = useMemo(
    () => [
      {
        value: GQL.AffiliateCollaborationType.Open,
        label: affiliateCollaborationTypeLabel(t, GQL.AffiliateCollaborationType.Open),
      },
      {
        value: GQL.AffiliateCollaborationType.Target,
        label: affiliateCollaborationTypeLabel(t, GQL.AffiliateCollaborationType.Target),
      },
      {
        value: "ALL",
        label: t("ecommerce.affiliateWorkspace.allCollaborationTypes", {
          defaultValue: "All collaboration types",
        }),
      },
    ],
    [t],
  );
  const visibleItems = searchedItems;
  const historyPageCount = Math.max(
    1,
    Math.ceil(visibleItems.length / CREATOR_RELATIONSHIP_WORK_PAGE_SIZE),
  );
  const pagedVisibleItems = useMemo(() => {
    const start = (historyPage - 1) * CREATOR_RELATIONSHIP_WORK_PAGE_SIZE;
    return visibleItems.slice(start, start + CREATOR_RELATIONSHIP_WORK_PAGE_SIZE);
  }, [historyPage, visibleItems]);
  const pageProductRefs = useMemo(
    () =>
      mergeById(
        pagedVisibleItems.flatMap((collaboration) =>
          collaboration.productIds.map((productId) => ({
            shopId: collaboration.shopId,
            productId,
          })),
        ),
        (ref) => `${ref.shopId}:${ref.productId}`,
      ),
    [pagedVisibleItems],
  );
  const { data: pageProductData } = useQuery<
    { affiliateProductSummaries: GQL.AffiliateRelationshipProductSummary[] },
    { input: GQL.AffiliateProductSummaryBatchInput }
  >(AFFILIATE_PRODUCT_SUMMARIES_QUERY, {
    variables: { input: { refs: pageProductRefs } },
    skip: !user || pageProductRefs.length === 0,
    fetchPolicy: "cache-first",
  });
  const pageProductSummaries = pageProductData?.affiliateProductSummaries ?? [];

  useEffect(() => {
    setHistoryPage(1);
  }, [historyStatusFilter, historyTypeFilter, historySearch, selectedShopId]);

  useEffect(() => {
    setHistoryPage((page) => Math.min(page, historyPageCount));
  }, [historyPageCount]);

  function shopLabel(shopId: string): ShopDisplayLabel {
    return shopDisplayLabel(
      shops.find((candidate) => candidate.id === shopId),
      shopId,
    );
  }

  return (
    <>
      <TkPanel padding="none" clip>
        <TkPanelHeader
          headingLevel={2}
          title={
            <>
              {t("ecommerce.affiliateWorkspace.historyTitle")}{" "}
              <TkInfoTip label={t("ecommerce.affiliateWorkspace.historySubtitle")} />
            </>
          }
          actions={
            canManageCollaborations ? (
              <>
                <TkButton
                  onClick={() => setOpenSettingsOpen(true)}
                  disabled={shopOptions.length <= 1}
                >
                  {t("ecommerce.affiliateWorkspace.collaborationOperations.openSettings")}
                </TkButton>
                <TkButton
                  variant="primary"
                  onClick={() => setCreateCollaborationOpen(true)}
                  disabled={shopOptions.length <= 1}
                >
                  {t("ecommerce.affiliateWorkspace.collaborationOperations.newCollaboration")}
                </TkButton>
              </>
            ) : undefined
          }
        />
        <TkFilterBar
          label={filterBarLabels(t).label}
          data-tutorial-id="affiliate-history-filters"
          search={
            <TkField
              type="search"
              width="lg"
              label={t("ecommerce.affiliateWorkspace.searchFilter")}
              value={historySearch}
              onChange={(event) => setHistorySearch(event.target.value)}
              placeholder={t("ecommerce.affiliateWorkspace.searchPlaceholder")}
            />
          }
          filters={[
            <TkChoiceSelect
              key="shop"
              label={t("ecommerce.affiliateWorkspace.workbench.colShop")}
              width="md"
              value={selectedShopId}
              onChange={setSelectedShopId}
              options={shopOptions}
              searchable
              searchPlaceholder={t("common.searchShops")}
            />,
            <TkChoiceSelect
              key="status"
              width="sm"
              label={t("ecommerce.affiliateWorkspace.statusFilter")}
              value={historyStatusFilter}
              onChange={(value) => {
                setHistoryStatusFilter(value as HistoryStatusFilter);
              }}
              options={historyStatusFilterOptions}
            />,
            <TkChoiceSelect
              key="type"
              width="sm"
              label={t("ecommerce.affiliateWorkspace.collaborationOperations.collaborationType")}
              value={historyTypeFilter}
              onChange={(value) => setHistoryTypeFilter(value as HistoryTypeFilter)}
              options={historyTypeOptions}
            />,
          ]}
          refresh={{
            label: filterBarLabels(t).refresh,
            onClick: () => void refetch(),
            loading,
          }}
        />

        {error ? (
          <TkPanelBody data-tutorial-id="affiliate-history-results">
            <AffiliateQueryErrorState error={error} onRetry={() => void refetch()} />
          </TkPanelBody>
        ) : loading && visibleItems.length === 0 ? (
          <TkPanelBody data-tutorial-id="affiliate-history-results">
            <AffiliateLoadingState />
          </TkPanelBody>
        ) : visibleItems.length === 0 ? (
          <TkPanelBody data-tutorial-id="affiliate-history-results">
            <TkEmptyState title={t("ecommerce.affiliateWorkspace.emptyHistory")} />
          </TkPanelBody>
        ) : (
          <>
            <TkPanelBody>
              <div className="affiliate-collaboration-list affiliate-platform-collaboration-list">
                {pagedVisibleItems.map((record) => (
                  <AffiliateCollaborationCard
                    key={record.id}
                    collaboration={record}
                    shopLabel={shopLabel(record.shopId)}
                    productSummary={
                      pageProductSummaries.find(
                        (entry) =>
                          entry.shopId === record.shopId &&
                          entry.product.productId === record.productIds[0],
                      )?.product ?? null
                    }
                    onOpen={() => setSelectedCollaborationId(record.id)}
                  />
                ))}
              </div>
            </TkPanelBody>
            <TkPanelFooter>
              <TkPagination
                {...paginationLabels(t)}
                summary={paginationSummary(t, {
                  page: historyPage,
                  pageSize: CREATOR_RELATIONSHIP_WORK_PAGE_SIZE,
                  shown: pagedVisibleItems.length,
                  total: visibleItems.length,
                })}
                page={historyPage}
                pageCount={historyPageCount}
                onPageChange={setHistoryPage}
                jump={paginationJumpLabels(t)}
              />
            </TkPanelFooter>
          </>
        )}
      </TkPanel>

      {createCollaborationOpen ? (
        <AffiliateCollaborationCreateModal
          defaultShopId={selectedShopId}
          shopOptions={shopOptions.filter((option) => option.value)}
          onClose={() => setCreateCollaborationOpen(false)}
          onChanged={() => void refetch()}
        />
      ) : null}

      {openSettingsOpen ? (
        <AffiliateOpenCollaborationSettingsModal
          defaultShopId={selectedShopId}
          shopOptions={shopOptions.filter((option) => option.value)}
          onClose={() => setOpenSettingsOpen(false)}
        />
      ) : null}

      {selectedCollaborationId ? (
        <AffiliateCollaborationDetailModal
          collaborationId={selectedCollaborationId}
          shopLabel={shopLabel}
          canManage={canManageCollaborations}
          onClose={() => setSelectedCollaborationId(null)}
          onChanged={() => void refetch()}
        />
      ) : null}
    </>
  );
});

function affiliateCreatorMessageKey(message: AffiliateConversationMessage): string {
  if (message.messageRef) return `message:${message.messageRef}`;
  if ("conversationIndex" in message && message.conversationIndex != null) {
    return `platform-index:${message.conversationIndex}`;
  }
  const channel = "channel" in message ? message.channel : "PLATFORM_CHAT";
  const sender = "senderId" in message ? (message.senderId ?? "") : "";
  return `${channel}:${message.createdAt ?? "unknown"}:${sender}:${JSON.stringify(message.parts ?? [])}`;
}

function affiliateCreatorMessageTimestamp(message: AffiliateConversationMessage): number {
  const value =
    message.createdAt ??
    (typeof message.createTime === "number"
      ? new Date(message.createTime * 1000).toISOString()
      : null);
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortAffiliateCreatorMessagesOldestFirst(
  items: AffiliateConversationMessage[],
): AffiliateConversationMessage[] {
  return [...items].sort(
    (left, right) =>
      affiliateCreatorMessageTimestamp(left) - affiliateCreatorMessageTimestamp(right),
  );
}

function AffiliateCreatorMessageRow({
  message,
  creatorRelationshipId,
  onRefresh,
}: {
  message: AffiliateConversationMessage;
  creatorRelationshipId: string;
  onRefresh: () => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const direction = message.direction ?? GQL.AffiliateCreatorMessageDirection.System;
  const text =
    message.parts
      .filter((part) => part.kind === GQL.AffiliateHistoryPartKind.Text)
      .map((part) => part.text?.trim())
      .filter((value): value is string => Boolean(value))
      .join("\n\n") ||
    ("rawContent" in message ? message.rawContent?.trim() : "") ||
    "";
  const time =
    message.createdAt ??
    (typeof message.createTime === "number"
      ? new Date(message.createTime * 1000).toISOString()
      : null);
  const productRefs = "productRefs" in message ? (message.productRefs ?? []) : [];
  const sampleRefs =
    "sampleApplicationRefs" in message ? (message.sampleApplicationRefs ?? []) : [];
  const targetRefs =
    "targetCollaborationRefs" in message ? (message.targetCollaborationRefs ?? []) : [];
  const directionKey = String(direction).toLowerCase();
  const hasCardRefs = Boolean(productRefs.length || sampleRefs.length || targetRefs.length);
  const rawCardPayload = text ? parsePlatformCardPayload(text) : null;
  const shouldShowText = Boolean(text && !rawCardPayload);

  return (
    <TkChatMessage
      side={directionKey === "creator" ? "start" : directionKey === "seller" ? "end" : "center"}
      className={`affiliate-conversation-message-row affiliate-conversation-message-${directionKey}`}
      meta={
        <>
          <span>
            {t(`ecommerce.affiliateWorkspace.conversation.directions.${direction}`, {
              defaultValue: direction,
            })}
          </span>
          {time ? <span>{formatProposalTime(time)}</span> : null}
          {message.sentBy ? (
            <span>
              {t("ecommerce.affiliateWorkspace.actor.sentBy", {
                actor: formatAffiliateActor(message.sentBy, t),
              })}
            </span>
          ) : null}
          <AffiliateMessageSourceLabel message={message} />
        </>
      }
      text={shouldShowText ? text : null}
    >
      {hasCardRefs ? (
        <TkChatRefStack className="affiliate-conversation-card-stack">
          {productRefs.map((ref) => (
            <AffiliateCreatorMessageProductRefCard key={`product:${ref.productId}`} refItem={ref} />
          ))}
          {sampleRefs.map((ref) => (
            <AffiliateCreatorMessageSampleRefCard
              key={`sample:${ref.platformApplicationId}`}
              refItem={ref}
            />
          ))}
          {targetRefs.map((ref) => (
            <AffiliateCreatorMessageTargetRefCard
              key={`target:${ref.platformTargetCollaborationId}`}
              refItem={ref}
            />
          ))}
        </TkChatRefStack>
      ) : null}
      {rawCardPayload && !hasCardRefs ? (
        <TkChatRefStack className="affiliate-conversation-card-stack">
          <AffiliateCreatorMessageRawPayloadCard payload={rawCardPayload} />
        </TkChatRefStack>
      ) : null}
      {message.parts.some((part) => part.kind !== GQL.AffiliateHistoryPartKind.Text) ? (
        <TkChatRefStack className="affiliate-conversation-card-stack">
          {message.parts.map((part, index) => (
            <AffiliateHistoryPartView
              key={`${message.messageRef}:${index}`}
              part={part}
              creatorRelationshipId={creatorRelationshipId}
              shopLabel={{ text: message.shopName ?? message.shopId ?? "", sensitive: true }}
              shopId={message.shopId}
              onRefresh={onRefresh}
            />
          ))}
        </TkChatRefStack>
      ) : null}
    </TkChatMessage>
  );
}

/** Uses only the batched message projection; neither this card nor its products query on mount. */
export function AffiliateMessageTargetCollaborationCard({ part, creatorRelationshipId, shopLabel, onRefresh }: {
  part: GQL.AffiliateHistoryPart;
  creatorRelationshipId: string;
  shopLabel: ShopDisplayLabel;
  onRefresh: () => Promise<unknown>;
}) {
  const { t } = useTranslation();
  // Loading a card refreshes it from the platform, a write that needs OPERATE for staff (ADR-113).
  const readOnly = !useAffiliateAccess().canOperate;
  const [detailOpen, setDetailOpen] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refresh] = useMutation<
    { refreshAffiliateMessageTargetCollaboration: GQL.AffiliateMessageTargetCollaboration },
    { input: GQL.RefreshAffiliateMessageTargetCollaborationInput }
  >(REFRESH_AFFILIATE_MESSAGE_TARGET_COLLABORATION_MUTATION);
  const collaboration = part.targetCollaboration;
  // Product-card DTOs are derived from the invitation snapshot, never a second product request.
  const products: GQL.EcomProductSummary[] = (collaboration?.products ?? []).flatMap(product => {
    const productId = product.productId ?? product.id;
    return productId ? [{ productId, title: product.title, coverImage: product.mainImageUrl ?? product.imageUrl, status: product.status }] : [];
  });
  async function loadDetails() {
    const referenceToken = part.targetCollaborationRefreshToken;
    if (!referenceToken || refreshing) return;
    setRefreshing(true);
    setRefreshError(null);
    try {
      await refresh({ variables: { input: { creatorRelationshipId, referenceToken } } });
      await onRefresh();
    } catch (error) {
      setRefreshError(error instanceof Error ? error.message : String(error));
    } finally { setRefreshing(false); }
  }
  return (
    <div className="affiliate-conversation-card-stack affiliate-message-target-card">
      {collaboration ? <>
        <AffiliateCollaborationCard collaboration={collaboration} shopLabel={shopLabel}
          productSummaries={products} variant="embedded" compact onOpen={() => setDetailOpen(true)} />
        <TkDisclosure
          className="affiliate-message-target-config"
          label={t("ecommerce.affiliateWorkspace.collaborationOperations.currentConfiguration")}
        >
          <AffiliateCollaborationConfigurationSnapshot collaboration={collaboration} showHeading={false} />
          {collaboration.message ? <TkText as="div" preserveBreaks className="affiliate-conversation-message-text"><TkPrivate>{collaboration.message}</TkPrivate></TkText> : null}
        </TkDisclosure>
      </> : <TkChatRefCard
        tone="collaboration"
        className="affiliate-conversation-card affiliate-conversation-target-card"
      >
        <strong>{t("ecommerce.affiliateWorkspace.conversation.targetCollaborationCardTitle")}</strong>
        {part.targetCollaborationId ? <PlatformIdCopy value={part.targetCollaborationId} /> : null}
      </TkChatRefCard>}
      {part.targetCollaborationRefreshToken ? <div className="affiliate-platform-collaboration-empty-row">
        <TkText as="p" tone="muted" size="supporting">{t("ecommerce.affiliateWorkspace.messageTargetCard.missing")}</TkText>
        {readOnly ? null : <TkButton variant="secondary" type="button" disabled={refreshing} onClick={() => void loadDetails()}>
          {refreshing ? t("common.loading") : t("ecommerce.affiliateWorkspace.messageTargetCard.load")}
        </TkButton>}
      </div> : null}
      {refreshError ? <TkText as="div" role="alert" preserveBreaks>{t("ecommerce.affiliateWorkspace.messageTargetCard.failed")} {refreshError}</TkText> : null}
      {detailOpen && collaboration ? <AffiliateCollaborationDetailModal collaborationId={collaboration.id}
        shopLabel={() => shopLabel} canManage={false} onClose={() => setDetailOpen(false)} onChanged={() => {}} /> : null}
    </div>
  );
}

export function AffiliateMessageEntityCard({ part, creatorRelationshipId, shopId, onRefresh }: {
  part: GQL.AffiliateHistoryPart; creatorRelationshipId: string; shopId: string; onRefresh: () => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const readOnly = !useAffiliateAccess().canOperate;
  const [refresh, { loading }] = useMutation(REFRESH_AFFILIATE_MESSAGE_CARDS_MUTATION);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const prefix = "ecommerce.affiliateWorkspace.messageCards.";
  const sample = part.kind === GQL.AffiliateHistoryPartKind.FreeSampleCard;
  const product = part.kind === GQL.AffiliateHistoryPartKind.ProductCard;
  async function load() {
    const token = part.cardRefreshToken;
    if (!token || loading) return;
    setErrorKey(null);
    try {
      await refresh({ variables: { input: { creatorRelationshipId, referenceTokens: [token] } } });
      await onRefresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorKey(message.includes("SAMPLE_CARD_NOT_FOUND") ? "sampleNotFound" : message.includes("SAMPLE_CARD_PROJECTION_PENDING") ? "samplePending" : "failed");
    }
  }
  return <div className="affiliate-message-entity-card">
    {sample && part.sampleApplication ? <SampleApplicationSummaryCard sampleApplication={part.sampleApplication}
      productSummary={part.productSummary} shopId={shopId} compact /> : <>
      <strong>{t(`ecommerce.affiliateWorkspace.conversation.${sample ? "sampleApplicationCardLabel" : product ? "productCardLabel" : "platformCardLabel"}`)}</strong>
      {product ? <ProductSummaryCard product={part.productSummary} productId={part.productId} shopId={shopId}
        allowInlineLoad={false} variant="compact" /> : <span>{t(`${prefix}unavailable`)}</span>}
      {sample && part.platformSampleApplicationId ? <PlatformIdCopy value={part.platformSampleApplicationId} /> : null}
    </>}
    {part.cardRefreshToken && !readOnly ? <TkButton type="button" variant="secondary" size="sm" disabled={loading} onClick={() => void load()}>
      {loading ? t("common.loading") : t(`${prefix}load`)}
    </TkButton> : null}
    {errorKey ? <span role="alert">{t(`${prefix}${errorKey}`)}</span> : null}
  </div>;
}

function AffiliateHistoryPartView({
  part,
  creatorRelationshipId,
  shopLabel,
  shopId,
  onRefresh,
}: {
  part: GQL.AffiliateHistoryPart;
  creatorRelationshipId: string;
  shopLabel: ShopDisplayLabel;
  shopId?: string | null;
  onRefresh: () => Promise<unknown>;
}) {
  if (part.kind === GQL.AffiliateHistoryPartKind.Text) return null;
  if (part.kind === GQL.AffiliateHistoryPartKind.TargetCollaborationCard) {
    return <AffiliateMessageTargetCollaborationCard part={part} creatorRelationshipId={creatorRelationshipId} shopLabel={shopLabel} onRefresh={onRefresh} />;
  }
  if (part.kind === GQL.AffiliateHistoryPartKind.Attachment) {
    return <AffiliateMessageAttachmentCard part={part} creatorRelationshipId={creatorRelationshipId} />;
  }
  return <AffiliateMessageEntityCard part={part} creatorRelationshipId={creatorRelationshipId} shopId={shopId ?? part.sampleApplication?.shopId ?? ""} onRefresh={onRefresh} />;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type AffiliateCreatorMessageRawCardPayload = {
  id: string | null;
  kind: "product" | "sample" | "target" | "unknown";
};

function AffiliateCreatorMessageRawPayloadCard({
  payload,
}: {
  payload: AffiliateCreatorMessageRawCardPayload;
}) {
  const { t } = useTranslation();
  const label =
    payload.kind === "product"
      ? t("ecommerce.affiliateWorkspace.conversation.productCardLabel")
      : payload.kind === "sample"
        ? t("ecommerce.affiliateWorkspace.conversation.sampleApplicationCardLabel")
        : payload.kind === "target"
          ? t("ecommerce.affiliateWorkspace.conversation.targetCollaborationCardLabel")
          : t("ecommerce.affiliateWorkspace.conversation.platformCardLabel");
  return (
    <TkChatRefCard
      tone="collaboration"
      className="affiliate-conversation-card affiliate-conversation-target-card"
      leading={
        payload.kind === "product"
          ? "P"
          : payload.kind === "sample"
            ? "S"
            : payload.kind === "target"
              ? "T"
              : "C"
      }
    >
      <strong>{label}</strong>
      {payload.id ? (
        <div className="affiliate-conversation-card-meta">
          <PlatformIdCopy value={payload.id} />
        </div>
      ) : null}
    </TkChatRefCard>
  );
}

function AffiliateCreatorMessageProductRefCard({
  refItem,
}: {
  refItem: AffiliateCreatorMessageProductReference;
}) {
  const { t } = useTranslation();
  const product = refItem.productSummary;
  const price = formatConversationProductPrice(product);
  return (
    <TkChatRefCard
      tone="product"
      className="affiliate-conversation-card affiliate-conversation-product-card"
      leading={
        product?.coverImage ? (
          <RemoteMediaImage alt="" loading="lazy" sensitive sourceUrl={product.coverImage} />
        ) : null
      }
    >
      <strong>{t("ecommerce.affiliateWorkspace.conversation.productCardLabel")}</strong>
      <TkPrivate as="span" sensitive={Boolean(product?.title)}>
        {product?.title || t("ecommerce.affiliateWorkspace.productContextConfirmed")}
      </TkPrivate>
      <div className="affiliate-conversation-card-meta">
        {price ? <TkBadge tone="success">{price}</TkBadge> : null}
        {product?.status ? (
          <span>
            {t(`ecommerce.productCard.statusLabels.${product.status}`, {
              defaultValue: formatAffiliateEnumLabel(product.status),
            })}
          </span>
        ) : null}
        <PlatformIdCopy value={refItem.productId} />
      </div>
    </TkChatRefCard>
  );
}

function AffiliateCreatorMessageSampleRefCard({
  refItem,
}: {
  refItem: AffiliateCreatorMessageSampleApplicationReference;
}) {
  const { t } = useTranslation();
  const sample = refItem.sampleApplicationRecord;
  return (
    <TkChatRefCard
      tone="sample"
      className="affiliate-conversation-card affiliate-conversation-sample-card"
      leading="S"
    >
      <strong>{t("ecommerce.affiliateWorkspace.conversation.sampleApplicationCardLabel")}</strong>
      {sample?.sampleWorkStatus ? (
        <TkCluster>
          <AffiliateSampleOriginBadge sampleApplication={sample} />
          <span>{affiliateSampleStatusLabel(sample, t)}</span>
        </TkCluster>
      ) : null}
      <div className="affiliate-conversation-card-meta">
        <PlatformIdCopy value={refItem.platformApplicationId} />
        {sample?.observedContentCount != null ? (
          <span>
            {t("ecommerce.affiliateWorkspace.sampleApplication.contentCount")}:{" "}
            {sample.observedContentCount}
          </span>
        ) : null}
      </div>
    </TkChatRefCard>
  );
}

function AffiliateCreatorMessageTargetRefCard({
  refItem,
}: {
  refItem: AffiliateCreatorMessageTargetCollaborationReference;
}) {
  const { t } = useTranslation();
  const collaboration = refItem.affiliateCollaboration;
  const productCount = collaboration?.productIds?.length ?? 0;
  return (
    <TkChatRefCard
      tone="collaboration"
      className="affiliate-conversation-card affiliate-conversation-target-card"
      leading="T"
    >
      <strong>{t("ecommerce.affiliateWorkspace.conversation.targetCollaborationCardLabel")}</strong>
      {collaboration?.status ? (
        <span>{affiliateCollaborationStatusLabel(t, collaboration.status)}</span>
      ) : null}
      <div className="affiliate-conversation-card-meta">
        <PlatformIdCopy value={refItem.platformTargetCollaborationId} />
        {productCount > 0 ? (
          <span>
            {t("ecommerce.affiliateWorkspace.conversation.productCount", { count: productCount })}
          </span>
        ) : null}
      </div>
    </TkChatRefCard>
  );
}

function parsePlatformCardPayload(value: string): AffiliateCreatorMessageRawCardPayload | null {
  const text = value.trim();
  if (!text.startsWith("{") || !text.endsWith("}")) return null;
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    const targetId =
      stringRecordValue(parsed, "target_collaboration_id") ??
      stringRecordValue(parsed, "invitation_group_id");
    if (targetId) return { id: targetId, kind: "target" };
    const sampleId =
      stringRecordValue(parsed, "application_id") ?? stringRecordValue(parsed, "apply_id");
    if (sampleId) return { id: sampleId, kind: "sample" };
    const productId = stringRecordValue(parsed, "product_id");
    if (productId) return { id: productId, kind: "product" };
    return null;
  } catch {
    return null;
  }
}

function stringRecordValue(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function formatConversationProductPrice(
  product: GQL.EcomProductSummary | null | undefined,
): string | null {
  if (!product?.priceMin) return null;
  const currency = product.skus?.find((sku) => sku.currency)?.currency;
  const min = formatConversationMoney(product.priceMin, currency);
  if (product.priceMax && product.priceMax !== product.priceMin) {
    const max = formatConversationMoney(product.priceMax, currency);
    return min && max ? `${min} - ${max}` : `${product.priceMin} - ${product.priceMax}`;
  }
  return min ?? product.priceMin;
}

function formatConversationMoney(
  amount: string | null | undefined,
  currency?: GQL.EcomProductSkuCurrency | null,
): string | null {
  if (!amount) return null;
  const value = Number.parseFloat(amount);
  if (!Number.isFinite(value)) return amount;
  const normalizedCurrency =
    typeof currency === "string" && currency.length === 3 ? currency : "USD";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: normalizedCurrency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return amount;
  }
}

export type AffiliateProposalManualTagRow = {
  key: string;
  operation: GQL.CreatorTagOperation;
  manualTagId: string | null;
  systemTag: GQL.AffiliateCreatorSystemTag | null;
  /** Current catalog name. Null only when the tag was deleted after the proposal froze. */
  tagName: string | null;
  contextShopId: string | null;
};

/**
 * Manual tag changes a proposal will apply.
 *
 * Names come from `referencedManualTags`, which the backend resolves for exactly
 * this: an ADD names a tag the Relationship does not carry yet, and a renamed
 * tag must show its current name, so neither can be recovered by joining against
 * the Relationship's own tags.
 */
export function proposalManualTagRows(
  proposal: GQL.ActionProposal,
): AffiliateProposalManualTagRow[] {
  const nameById = new Map(
    (proposal.referencedManualTags ?? []).map((tag) => [tag.id, tag.name] as const),
  );
  const sources: Array<{ key: string; intent: GQL.ActionProposalCreatorTagIntent }> = [];
  for (const step of proposal.steps ?? []) {
    if (step.creatorTagIntent) sources.push({ key: step.stepId, intent: step.creatorTagIntent });
  }
  if (sources.length === 0 && proposal.creatorTagIntent) {
    sources.push({ key: proposal.id, intent: proposal.creatorTagIntent });
  }
  return sources
    .filter(({ intent }) => Boolean(intent.manualTagId || intent.systemTag))
    .map(({ key, intent }) => ({
      key,
      operation: intent.operation,
      manualTagId: intent.manualTagId ?? null,
      systemTag: intent.systemTag ?? null,
      tagName: intent.manualTagId ? (nameById.get(intent.manualTagId) ?? null) : null,
      contextShopId: intent.contextShopId ?? null,
    }));
}

function renderCreatorTagIntentSummary(
  proposal: GQL.ActionProposal,
  intent: GQL.ActionProposalCreatorTagIntent,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  const tagName = (proposal.referencedManualTags ?? []).find(
    (tag) => tag.id === intent.manualTagId,
  )?.name;
  const displayName = intent.systemTag
    ? creatorSystemTagLabel(t, intent.systemTag)
    : (tagName ?? intent.manualTagId ?? t("ecommerce.affiliateWorkspace.manualTags.deletedTag"));
  return t(
    intent.operation === GQL.CreatorTagOperation.Add
      ? "ecommerce.shopDrawer.affiliate.manualTagAddPreview"
      : "ecommerce.shopDrawer.affiliate.manualTagRemovePreview",
    { name: displayName },
  );
}

function ProposalManualTagChanges({
  rows,
  relationshipLabel,
}: {
  rows: AffiliateProposalManualTagRow[];
  relationshipLabel: string;
}) {
  const { t } = useTranslation();
  if (rows.length === 0) return null;
  return (
    <TkPanel
      as="section"
      variant="subtle"
      tone="accent"
      padding="sm"
      className="affiliate-card-section"
    >
      <div className={`${tkTextRole.label} affiliate-card-section-label`}>
        {t("ecommerce.affiliateWorkspace.manualTags.proposalSectionLabel")}
      </div>
      <div className="affiliate-manual-tag-change-list">
        {rows.map((row) => (
          <div className="affiliate-manual-tag-change" key={row.key}>
            <TkBadge tone={row.operation === GQL.CreatorTagOperation.Add ? "success" : "warning"}>
              {t(
                row.operation === GQL.CreatorTagOperation.Add
                  ? "ecommerce.affiliateWorkspace.manualTags.operationAdd"
                  : "ecommerce.affiliateWorkspace.manualTags.operationRemove",
              )}
            </TkBadge>
            <TkText strong>
              {row.systemTag
                ? creatorSystemTagLabel(t, row.systemTag)
                : (row.tagName ?? t("ecommerce.affiliateWorkspace.manualTags.deletedTag"))}
            </TkText>
            {row.systemTag ? (
              <TkText tone="muted" size="supporting">
                {t("ecommerce.affiliateWorkspace.systemTags.proposalScope")}
              </TkText>
            ) : null}
            <TkText tone="muted" size="supporting">
              {t("ecommerce.affiliateWorkspace.manualTags.proposalTarget", {
                name: relationshipLabel,
              })}
            </TkText>
          </div>
        ))}
      </div>
    </TkPanel>
  );
}

function renderAgentWorkRecommendationTitle(
  proposal: GQL.ActionProposal,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  const sampleReviewRows = proposalSampleReviewRows(proposal);
  if (sampleReviewRows.length <= 1) return renderProposalRecommendationTitle(proposal, t);
  const summary = summarizeSampleProposalReviewRows(sampleReviewRows);
  const ignoreCount = sampleReviewRows.filter(
    (row) => sampleReviewDisposition(row) === "IGNORE",
  ).length;
  return t("ecommerce.affiliateWorkspace.sampleReviewActions.summary", {
    count: sampleReviewRows.length,
    approveCount: summary.approveCount,
    rejectCount: summary.rejectCount - ignoreCount,
    ignoreCount,
  });
}

type AgentWorkTableAction = {
  key: string;
  label: string;
  tone: "approve" | "reject" | "message" | "neutral";
};

function proposalHasMessageIntent(proposal: GQL.ActionProposal): boolean {
  return Boolean(
    proposal.messageIntent || (proposal.steps ?? []).some((step) => Boolean(step.messageIntent)),
  );
}

const AGENT_WORK_TYPE_BADGE_TONE: Partial<Record<GQL.ActionProposalType, TkBadgeTone>> = {
  [GQL.ActionProposalType.SendMessage]: "info",
  [GQL.ActionProposalType.ReviewSampleApplication]: "warning",
  [GQL.ActionProposalType.NoActionNeeded]: "success",
};

const AGENT_WORK_ACTION_BADGE_TONE: Record<AgentWorkTableAction["tone"], TkBadgeTone> = {
  reject: "danger",
  approve: "success",
  message: "neutral",
  neutral: "neutral",
};

export function agentWorkTableActions(
  proposal: GQL.ActionProposal,
  t: ReturnType<typeof useTranslation>["t"],
): AgentWorkTableAction[] {
  const sampleRows = proposalSampleReviewRows(proposal);
  const actions: AgentWorkTableAction[] = [];
  if (sampleRows.some((row) => sampleReviewDisposition(row) === "REJECT")) {
    actions.push({
      key: "reject-sample",
      label: t("ecommerce.affiliateWorkspace.agentWorkTable.actions.rejectSample"),
      tone: "reject",
    });
  }
  if (sampleRows.some((row) => sampleReviewDisposition(row) === "IGNORE")) {
    actions.push({
      key: "ignore-sample",
      label: t("ecommerce.affiliateWorkspace.agentWorkTable.actions.ignoreSample"),
      tone: "neutral",
    });
  }
  if (sampleRows.some((row) => row.decision === GQL.AffiliateSampleReviewDecision.Approve)) {
    actions.push({
      key: "approve-sample",
      label: t("ecommerce.affiliateWorkspace.agentWorkTable.actions.approveSample"),
      tone: "approve",
    });
  }
  if (sampleRows.length === 0 && proposalHasMessageIntent(proposal)) {
    actions.push({
      key: "send-message",
      label: t("ecommerce.affiliateWorkspace.agentWorkTable.actions.sendMessage"),
      tone: "message",
    });
  }
  if (actions.length === 0) {
    actions.push({
      key: "no-action",
      label: t("ecommerce.affiliateWorkspace.agentWorkTable.actions.noAction"),
      tone: "neutral",
    });
  }
  return actions;
}

/** Who decided the proposal; renders nothing while it is undecided. */
/** A proposal's status as a badge; the label carries it, the tone only adds emphasis. */
/** A message the AI will send (or sent), shown as the text it contains. */
function WorkItemPreview({ children }: { children: ReactNode }) {
  return (
    <TkInset tone="surface" padding="sm" className="affiliate-work-item-preview">
      <TkText as="div" tone="secondary" size="supporting" preserveBreaks>
        {children}
      </TkText>
    </TkInset>
  );
}

function ProposalStatusBadge({ status }: { status: GQL.ActionProposalStatus }) {
  const { t } = useTranslation();
  const tone =
    status === GQL.ActionProposalStatus.Pending
      ? "warning"
      : status === GQL.ActionProposalStatus.Approved || status === GQL.ActionProposalStatus.Executed
        ? "success"
        : status === GQL.ActionProposalStatus.ExecutionFailed
          ? "danger"
          : "neutral";
  return (
    <TkBadge tone={tone}>
      {t(`ecommerce.affiliateWorkspace.proposalFilters.${status}`, { defaultValue: status })}
    </TkBadge>
  );
}

function ProposalDecidedBy({ proposal }: { proposal: Pick<GQL.ActionProposal, "decisionActor"> }) {
  const { t } = useTranslation();
  if (!proposal.decisionActor) return null;
  return (
    <small className={`${tkTextRole.fine} affiliate-agent-work-decided-by`}>
      {t("ecommerce.affiliateWorkspace.actor.decidedBy", {
        actor: formatAffiliateActor(proposal.decisionActor, t),
      })}
    </small>
  );
}

export const AgentWorkBundleTable = observer(function AgentWorkBundleTable({
  bundles,
  shopLabelForId,
  onOpen,
  onOpenCreator,
}: {
  bundles: AgentWorkBundle[];
  shopLabelForId: (shopId: string) => ShopDisplayLabel;
  onOpen: (bundle: AgentWorkBundle) => void;
  onOpenCreator: (bundle: AgentWorkBundle) => void;
}) {
  const { t } = useTranslation();

  return (
    <TkTableFrame
      compact
      variant="embedded"
      className="affiliate-agent-work-table-shell"
      data-tutorial-id="affiliate-attention-queue"
    >
      <table className="affiliate-agent-work-table">
        <thead>
          <tr>
            <th scope="col" className="tk-v1-table-cell-shrink">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.time")}
            </th>
            <th scope="col">{t("ecommerce.affiliateWorkspace.agentWorkTable.shop")}</th>
            <th scope="col">{t("ecommerce.affiliateWorkspace.agentWorkTable.creator")}</th>
            <th scope="col" className="tk-v1-table-cell-shrink">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.type")}
            </th>
            <th scope="col">{t("ecommerce.affiliateWorkspace.agentWorkTable.work")}</th>
            <th scope="col" className="tk-v1-table-cell-shrink">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.status")}
            </th>
            <th scope="col" className="tk-v1-table-cell-numeric">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.creatorMetrics.followers")}
            </th>
            <th scope="col" className="tk-v1-table-cell-numeric">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.creatorMetrics.avgViews")}
            </th>
            <th scope="col" className="tk-v1-table-cell-numeric">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.creatorMetrics.engagementRate")}
            </th>
            <th scope="col" className="tk-v1-table-cell-numeric">
              {t("ecommerce.affiliateWorkspace.agentWorkTable.creatorMetrics.shoppableVideos")}
            </th>
          </tr>
        </thead>
        <tbody>
          {bundles.map((bundle) => {
            const proposal = bundle.proposal;
            const creatorName = proposal.creatorProfile
              ? creatorPrimaryName(
                  proposal.creatorProfile,
                  t("ecommerce.affiliateWorkspace.unknownCreator"),
                )
              : t("ecommerce.affiliateWorkspace.unknownCreator");
            const creatorUsername = proposal.creatorProfile
              ? normalizeTikTokUsername(proposal.creatorProfile.username)
              : null;
            const creatorNickname = proposal.creatorProfile?.nickname?.trim() || null;
            const creatorSecondaryName =
              creatorNickname && normalizeTikTokUsername(creatorNickname) !== creatorUsername
                ? creatorNickname
                : null;
            const recommendationTitle = renderAgentWorkRecommendationTitle(proposal, t);
            const workActions = agentWorkTableActions(proposal, t);
            const shopLabels = actionProposalDisplayShopIds(proposal).map(shopLabelForId);
            const primaryShopLabel: ShopDisplayLabel = shopLabels[0] ?? {
              text: t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownShop"),
              sensitive: false,
            };
            const additionalShopCount = Math.max(0, shopLabels.length - 1);
            const openLabel = t("ecommerce.affiliateWorkspace.agentWorkTable.openDetail", {
              creator: creatorName,
              work: recommendationTitle,
            });

            return (
              <TkInteractiveTableRow
                key={bundle.rootProposalId}
                className="affiliate-agent-work-table-row"
                data-tutorial-id="affiliate-attention-bundle"
                aria-label={openLabel}
                onActivate={() => onOpen(bundle)}
              >
                <td className="affiliate-agent-work-table-time tk-v1-table-cell-shrink">
                  <TkCellStack
                    nowrap
                    primary={
                      <TkText as="time" numeric dateTime={proposal.createdAt}>
                        {formatProposalTableTime(proposal.createdAt)}
                      </TkText>
                    }
                    secondary={formatProposalTableDate(proposal.createdAt)}
                  />
                </td>
                <td className="affiliate-agent-work-table-shop">
                  <TkCluster gap="sm" nowrap>
                    {/* The tooltip lists every shop, so it carries the same
                        sensitivity as the label it belongs to. */}
                    <TkPrivate
                      as="strong"
                      className={`${tkTextClass({ strong: true, truncate: true })} affiliate-agent-work-table-shop-name`}
                      sensitive={shopLabels.some((label) => label.sensitive)}
                      title={shopLabels.map((label) => label.text).join(" · ")}
                    >
                      {primaryShopLabel.text}
                    </TkPrivate>
                    {additionalShopCount > 0 ? (
                      <TkText tone="muted" strong>
                        {t("ecommerce.affiliateWorkspace.agentWorkTable.moreShops", {
                          count: additionalShopCount,
                        })}
                      </TkText>
                    ) : null}
                  </TkCluster>
                </td>
                <td className="affiliate-agent-work-table-creator">
                  <TkPersonCell
                    className="affiliate-agent-work-table-creator-button"
                    truncate
                    name={creatorUsername ? `@${creatorUsername}` : creatorName}
                    detail={creatorSecondaryName ?? undefined}
                    openLabel={`${t("ecommerce.affiliateWorkspace.openCreatorDetail")}: ${creatorName}`}
                    disabled={proposal.viewerCanAccessCurrentCreator === false}
                    onOpen={() => onOpenCreator(bundle)}
                    avatar={
                      <CreatorAvatarImage
                        avatarUrl={proposal.creatorProfile?.avatarUrl}
                        round="sm"
                        className="affiliate-remote-avatar-image"
                        name={creatorName}
                      />
                    }
                  />
                </td>
                <td className="affiliate-agent-work-table-type tk-v1-table-cell-shrink">
                  <TkBadge tone={AGENT_WORK_TYPE_BADGE_TONE[proposal.type] ?? "neutral"}>
                    {formatActionProposalTypeLabel(proposal.type, t)}
                  </TkBadge>
                </td>
                <td className="affiliate-agent-work-table-work">
                  <div
                    className="affiliate-agent-work-table-actions"
                    aria-label={recommendationTitle}
                  >
                    {workActions.map((action) => (
                      <TkBadge key={action.key} tone={AGENT_WORK_ACTION_BADGE_TONE[action.tone]}>
                        {action.label}
                      </TkBadge>
                    ))}
                  </div>
                </td>
                <td className="affiliate-agent-work-table-status tk-v1-table-cell-shrink">
                  <div className="affiliate-agent-work-status-stack">
                    <ProposalStatusBadge status={proposal.status} />
                    <ProposalDecidedBy proposal={proposal} />
                  </div>
                </td>
                <td className="tk-v1-table-cell-numeric">
                  {formatCount(proposal.creatorFollowerCount) ?? "—"}
                </td>
                <td className="tk-v1-table-cell-numeric">
                  {formatCount(proposal.creatorAverageVideoViews) ?? "—"}
                </td>
                <td className="tk-v1-table-cell-numeric">
                  {formatPerformanceRate(proposal.creatorEngagementRate) ?? "—"}
                </td>
                <td className="tk-v1-table-cell-numeric">
                  {formatCount(proposal.creatorShoppableVideoCount) ?? "—"}
                </td>
              </TkInteractiveTableRow>
            );
          })}
        </tbody>
      </table>
    </TkTableFrame>
  );
});

export const AgentWorkBundleDetailModal = observer(function AgentWorkBundleDetailModal({
  bundle,
  shopLabelForId,
  decidingProposal,
  affiliateWorkspace,
  covered,
  onClose,
  onOpenCreator,
  onApprove,
  onReject,
  onRequestRevision,
  onIgnore,
}: {
  bundle: AgentWorkBundle;
  shopLabelForId: (shopId: string) => ShopDisplayLabel;
  decidingProposal: boolean;
  affiliateWorkspace: AffiliateWorkspaceStore;
  covered: boolean;
  onClose: () => void;
  onOpenCreator: (profile: GQL.AffiliateCreatorIdentity) => void;
  onApprove: (proposal: GQL.ActionProposal) => Promise<boolean>;
  onReject: (
    proposal: GQL.ActionProposal,
    override: GQL.ActionProposalSampleReviewOverrideInput,
  ) => Promise<boolean>;
  onRequestRevision: (proposal: GQL.ActionProposal, note: string) => Promise<boolean>;
  onIgnore: (proposal: GQL.ActionProposal) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  // Deciding on a proposal is daily work: staff do it only with OPERATE, and each
  // proposal's `viewerCanApprove` still decides its own approve button (ADR-113).
  const access = useAffiliateAccess();
  const currentProjection = proposalProjectionSnapshot(affiliateWorkspace, bundle.proposal.id);
  const proposal = currentProjection
    ? hydrateAffiliateProposalProjection(currentProjection, bundle.proposal)
    : bundle.proposal;
  const shopLabels = actionProposalDisplayShopIds(proposal).map(shopLabelForId);
  const primaryShopLabel: ShopDisplayLabel = shopLabels[0] ?? {
    text: t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownShop"),
    sensitive: false,
  };
  const isPending = proposal.status === GQL.ActionProposalStatus.Pending;
  const canDecide = isPending && access.canOperate;
  const titleId = `affiliate-agent-work-detail-${proposal.id}`;
  const relationshipId =
    proposal.creatorRelationshipId ?? proposal.sourceWorkBoundary?.creatorRelationshipId ?? null;
  const contextEndAt = proposal.sourceWorkBoundary?.versionAt ?? proposal.createdAt;
  const canAccessCurrentCreator = proposal.viewerCanAccessCurrentCreator !== false;
  const {
    data: reviewRelationshipData,
    loading: reviewRelationshipLoading,
    error: reviewRelationshipError,
  } = useQuery<
    { affiliateCreatorRelationshipDetail: GQL.AffiliateCreatorRelationshipDetailPayload },
    { input: GQL.AffiliateCreatorRelationshipDetailInput }
  >(AFFILIATE_CREATOR_RELATIONSHIP_DETAIL_QUERY, {
    variables: { input: { creatorRelationshipId: relationshipId ?? "" } },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId || !canAccessCurrentCreator,
  });
  const {
    data: reviewTimelineData,
    loading: reviewTimelineLoading,
    error: reviewTimelineError,
  } = useQuery<
    { affiliateRelationshipTimeline: GQL.AffiliateRelationshipTimelinePayload },
    { input: GQL.AffiliateRelationshipTimelineInput }
  >(AFFILIATE_RELATIONSHIP_TIMELINE_QUERY, {
    variables: {
      input: {
        creatorRelationshipId: relationshipId ?? "",
        endAt: contextEndAt,
        limit: 10,
      },
    },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId || !canAccessCurrentCreator,
  });
  const {
    data: reviewProposalHistoryData,
    loading: reviewProposalHistoryLoading,
    error: reviewProposalHistoryError,
    refetch: refetchReviewProposals,
  } = useQuery<AffiliateActionProposalPageData, { input: ReadAffiliateActionProposalPageInput }>(
    AFFILIATE_ACTION_PROPOSALS_QUERY,
    {
      variables: {
        input: {
          creatorRelationshipId: relationshipId ?? "",
          // Include this exact proposal even when newer proposals filled the
          // first history page while the review modal was open.
          ...(proposal.createdAt ? {
            createdAtLt: new Date(Date.parse(proposal.createdAt) + 1).toISOString(),
          } : {}),
          limit: 8,
        },
      },
      fetchPolicy: "cache-and-network",
      skip: !relationshipId,
    },
  );

  useEffect(() => {
    for (const current of reviewProposalHistoryData?.affiliateActionProposalPage.items ?? []) {
      affiliateWorkspace.upsertAffiliateActionProposal?.(current);
    }
  }, [affiliateWorkspace, reviewProposalHistoryData?.affiliateActionProposalPage]);
  useAffiliateWorkbenchRefresh(
    useCallback(() => {
      void refetchReviewProposals();
    }, [refetchReviewProposals]),
    relationshipId,
  );

  useEffect(() => {
    if (covered) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [covered, onClose]);

  return (
    <AffiliateDetailModal
      backdropClassName="affiliate-agent-work-detail-backdrop"
      className="affiliate-agent-work-detail-modal"
      ariaLabelledBy={titleId}
      tutorialId="affiliate-attention-detail"
      onClose={onClose}
      size="xl"
    >
      <TkModalHeader
        className="affiliate-agent-work-detail-header"
        title={<span id={titleId}>{t("ecommerce.affiliateWorkspace.agentWorkDetail.title")}</span>}
        meta={
          <>
            <TkPrivate as="strong" sensitive={primaryShopLabel.sensitive}>
              {primaryShopLabel.text}
            </TkPrivate>
            <span>{formatActionProposalTypeLabel(proposal.type, t)}</span>
            <ProposalStatusBadge status={proposal.status} />
            <ProposalDecidedBy proposal={proposal} />
          </>
        }
      />
      <TkModalBody scroll tone="subtle" className="affiliate-agent-work-detail-body">
        <AgentWorkReviewContext
          proposal={proposal}
          contextEndAt={contextEndAt}
          relationshipDetail={reviewRelationshipData?.affiliateCreatorRelationshipDetail ?? null}
          timelineItems={(reviewTimelineData?.affiliateRelationshipTimeline?.items ?? []).filter(
            (item) => item.relatedIds.actionProposalId !== proposal.id,
          )}
          previousAgentWork={(reviewProposalHistoryData?.affiliateActionProposalPage?.items ?? [])
            .filter(
              (item) =>
                item.id !== proposal.id &&
                proposalTimestamp(item.createdAt) <= proposalTimestamp(proposal.createdAt),
            )
            .slice(0, 4)}
          loading={
            reviewRelationshipLoading || reviewTimelineLoading || reviewProposalHistoryLoading
          }
          failed={Boolean(
            reviewRelationshipError || reviewTimelineError || reviewProposalHistoryError,
          )}
          shopLabelForId={shopLabelForId}
        />
        <div
          className={`${tkFocusRegionClass} affiliate-agent-work-detail-main`}
          data-tutorial-id="affiliate-attention-detail-decision"
        >
          <AgentWorkBundleCard
            proposal={proposal}
            revisionHistory={bundle.revisionHistory}
            shopLabel={primaryShopLabel}
            shopLabelForId={shopLabelForId}
            decidingProposal={decidingProposal}
            allowDecisionActions={canDecide}
            variant="embedded"
            reviewLayout
            showRevisionHistory={false}
            affiliateWorkspace={affiliateWorkspace}
            onOpenCreator={onOpenCreator}
            onApprove={canDecide ? onApprove : undefined}
            onReject={canDecide ? onReject : undefined}
            onRequestRevision={canDecide ? onRequestRevision : undefined}
            onIgnore={canDecide ? onIgnore : undefined}
          />
        </div>
      </TkModalBody>
    </AffiliateDetailModal>
  );
});

function AgentWorkReviewContext({
  proposal,
  contextEndAt,
  relationshipDetail,
  timelineItems,
  previousAgentWork,
  loading,
  failed,
  shopLabelForId,
}: {
  proposal: GQL.ActionProposal;
  contextEndAt: string;
  relationshipDetail: GQL.AffiliateCreatorRelationshipDetailPayload | null;
  timelineItems: GQL.AffiliateRelationshipTimelineItem[];
  previousAgentWork: GQL.ActionProposal[];
  loading: boolean;
  failed: boolean;
  shopLabelForId: (shopId: string) => ShopDisplayLabel;
}) {
  const { t } = useTranslation();
  const source = proposal.sourceWorkBoundary;
  const contextEntries = buildRelationshipTimelineEntries(timelineItems, [], t).slice(-8);
  const counts = relationshipDetail?.counts;
  const triggerFacts = [
    source?.workKind
      ? {
          label: t("ecommerce.affiliateWorkspace.agentWorkDetail.triggerWorkKind"),
          value: t(`ecommerce.affiliateWorkspace.workKinds.${source.workKind}`, {
            defaultValue: formatAffiliateEnumLabel(source.workKind),
          }),
        }
      : null,
    source?.triggerKind
      ? {
          label: t("ecommerce.affiliateWorkspace.agentWorkDetail.triggerKind"),
          value: t(`ecommerce.affiliateWorkspace.triggerKinds.${source.triggerKind}`, {
            defaultValue: formatAffiliateEnumLabel(source.triggerKind),
          }),
        }
      : null,
    source?.triggerChannel
      ? {
          label: t("ecommerce.affiliateWorkspace.agentWorkDetail.triggerChannel"),
          value: t(`ecommerce.affiliateWorkspace.messageChannels.${source.triggerChannel}`, {
            defaultValue: formatAffiliateEnumLabel(source.triggerChannel),
          }),
        }
      : null,
    source?.triggerShopId
      ? {
          label: t("ecommerce.affiliateWorkspace.agentWorkDetail.triggerShop"),
          value: shopLabelForId(source.triggerShopId).text,
          sensitive: shopLabelForId(source.triggerShopId).sensitive,
        }
      : null,
  ].filter((fact): fact is { label: string; value: string; sensitive?: boolean } => Boolean(fact));

  return (
    <TkPanel
      as="aside"
      padding="none"
      className="affiliate-agent-review-context"
      data-tutorial-id="affiliate-attention-detail-context"
      aria-label={t("ecommerce.affiliateWorkspace.agentWorkDetail.contextTitle")}
    >
      <TkPanelHeader
        className="affiliate-agent-review-context-head"
        headingLevel={3}
        title={
          <>
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.contextTitle")}{" "}
            <TkInfoTip label={t("ecommerce.affiliateWorkspace.agentWorkDetail.contextSubtitle")} />
          </>
        }
        description={
          <TkBadge tone="accent">
            <time dateTime={contextEndAt}>
              {t("ecommerce.affiliateWorkspace.agentWorkDetail.contextAsOf", {
                time: formatProposalTime(contextEndAt),
              })}
            </time>
          </TkBadge>
        }
      />
      <TkPanelBody scroll padding="sm" tabIndex={0} className="affiliate-agent-review-context-body">

      {triggerFacts.length > 0 ? (
        <section className="affiliate-agent-review-context-section">
          <TkText as="h4" strong>
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.triggerContext")}
          </TkText>
          <TkKeyValueList
            labelWidth="sm"
            items={triggerFacts.map((fact) => ({
              id: `${fact.label}-${fact.value}`,
              label: fact.label,
              value: fact.value,
              sensitive: fact.sensitive ?? false,
            }))}
          />
        </section>
      ) : null}

      <section className="affiliate-agent-review-context-section">
        <div className="affiliate-agent-review-context-section-head">
          <TkText as="h4" strong>
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.currentBusinessContext")}
          </TkText>
          <TkText tone="muted" size="supporting">
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.currentBusinessContextHint")}
          </TkText>
        </div>
        {reviewContextHasCurrentFacts(relationshipDetail) ? (
          <TkStatGrid minItemWidth="sm">
            <TkMetric
              label={t("ecommerce.affiliateWorkspace.creatorLastContactedAt")}
              value={
                relationshipDetail?.lastContactedAt
                  ? formatProposalTime(relationshipDetail.lastContactedAt)
                  : t("ecommerce.affiliateWorkspace.noRecentContact")
              }
            />
            <TkMetric
              label={t("ecommerce.affiliateWorkspace.creatorDetail.followers")}
              value={formatCount(relationshipDetail?.performance?.followerCount) ?? "—"}
            />
            <TkMetric
              label={t("ecommerce.affiliateWorkspace.agentWorkDetail.activeSampleApplications")}
              value={
                <TkNumberTicker
                  value={counts?.activeSampleApplicationCount ?? 0}
                  format={formatInteger}
                />
              }
            />
            <TkMetric
              label={t("ecommerce.affiliateWorkspace.relationshipPanelPlatformCollaborations")}
              value={
                <TkNumberTicker
                  value={counts?.activePlatformCollaborationCount ?? 0}
                  format={formatInteger}
                />
              }
            />
          </TkStatGrid>
        ) : loading ? (
          <TkStatGrid minItemWidth="sm">
            {[0, 1, 2, 3].map((index) => (
              <TkSkeleton
                key={index}
                variant="metric"
                label={index === 0 ? t("common.loading") : undefined}
              />
            ))}
          </TkStatGrid>
        ) : (
          <TkText as="div" tone="muted" size="supporting" className="affiliate-agent-review-context-state">
            —
          </TkText>
        )}
      </section>

      <section className="affiliate-agent-review-context-section affiliate-agent-review-history-section">
        <TkText as="h4" strong>
          {t("ecommerce.affiliateWorkspace.agentWorkDetail.recentContext")}
        </TkText>
        {failed && contextEntries.length === 0 ? (
          <TkText
            as="div"
            tone="danger"
            size="supporting"
            className="affiliate-agent-review-context-state"
          >
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.contextLoadFailed")}
          </TkText>
        ) : loading && contextEntries.length === 0 ? (
          <TkText as="div" tone="muted" size="supporting" className="affiliate-agent-review-context-state">
            {t("common.loading")}
          </TkText>
        ) : contextEntries.length > 0 ? (
          <TkTimeline className="affiliate-agent-review-history">
            {contextEntries.map((entry) =>
              entry.type === "time-passed" ? (
                <TkTimelineGap key={entry.id}>{entry.title}</TkTimelineGap>
              ) : (
                <TkTimelineItem
                  key={entry.id}
                  meta={
                    <>
                      <RelationshipTimelineKind entry={entry} />
                      <time dateTime={entry.time}>{formatProposalTime(entry.time)}</time>
                    </>
                  }
                >
                  <TkInset padding="sm">
                    <TkText as="strong" size="supporting" strong>
                      {entry.title}
                    </TkText>
                    {entry.detail ? (
                      <TkText as="p" tone="secondary" size="supporting" lines={4} preserveBreaks>
                        {entry.detail}
                      </TkText>
                    ) : null}
                  </TkInset>
                </TkTimelineItem>
              ),
            )}
          </TkTimeline>
        ) : (
          <TkText as="div" tone="muted" size="supporting" className="affiliate-agent-review-context-state">
            {t("ecommerce.affiliateWorkspace.agentWorkDetail.noRecentContext")}
          </TkText>
        )}
        {previousAgentWork.length > 0 ? (
          <div className="affiliate-agent-review-previous-work">
            <TkText as="h4" strong>
              {t("ecommerce.affiliateWorkspace.agentWorkDetail.previousAgentWork")}
            </TkText>
            <div className="affiliate-agent-review-previous-work-list">
              {previousAgentWork.map((item) => (
                <TkInset as="article" tone="info" padding="sm" key={item.id}>
                  <div className="affiliate-agent-review-previous-work-meta">
                    <TkText tone="muted" size="supporting" strong>
                      {formatActionProposalTypeLabel(item.type, t)}
                    </TkText>
                    <TkText tone="muted" size="supporting" strong>
                      {t(`ecommerce.affiliateWorkspace.proposalFilters.${item.status}`, {
                        defaultValue: item.status,
                      })}
                    </TkText>
                    <TkText as="time" dateTime={item.createdAt} tone="muted" size="supporting" strong>
                      {formatProposalTime(item.createdAt)}
                    </TkText>
                  </div>
                  <TkText as="p" tone="secondary" size="supporting" lines={3}>
                    {item.operatorSummary}
                  </TkText>
                </TkInset>
              ))}
            </div>
          </div>
        ) : null}
      </section>
      </TkPanelBody>
    </TkPanel>
  );
}

function reviewContextHasCurrentFacts(
  detail: GQL.AffiliateCreatorRelationshipDetailPayload | null,
): boolean {
  return Boolean(detail?.lastContactedAt || detail?.performance || detail?.counts);
}

export const AgentWorkBundleCard = observer(function AgentWorkBundleCard({
  proposal: initialProposal,
  revisionHistory = initialProposal.revisionHistory ?? [],
  shopLabel,
  shopLabelForId,
  decidingProposal = false,
  variant = "full",
  allowDecisionActions,
  showRevisionHistory = false,
  reviewLayout = false,
  affiliateWorkspace,
  onOpenRelationshipWork,
  onOpenCreator,
  onApprove,
  onReject,
  onRequestRevision,
  onIgnore,
}: {
  proposal: GQL.ActionProposal;
  revisionHistory?: GQL.ActionProposalRevisionSummary[];
  shopLabel: ShopDisplayLabel;
  shopLabelForId?: (shopId: string) => ShopDisplayLabel;
  decidingProposal?: boolean;
  variant?: AffiliateEntityCardVariant | "full";
  allowDecisionActions?: boolean;
  showRevisionHistory?: boolean;
  /** A bounded review pane keeps identity and decisions outside the content scroll. */
  reviewLayout?: boolean;
  affiliateWorkspace?: AffiliateWorkspaceStore;
  onOpenRelationshipWork?: (item: CreatorRelationshipWorkItem) => void;
  onOpenCreator?: (profile: GQL.AffiliateCreatorIdentity) => void;
  onApprove?: (proposal: GQL.ActionProposal) => Promise<boolean>;
  onReject?: (
    proposal: GQL.ActionProposal,
    override: GQL.ActionProposalSampleReviewOverrideInput,
  ) => Promise<boolean>;
  onRequestRevision?: (proposal: GQL.ActionProposal, note: string) => Promise<boolean>;
  onIgnore?: (proposal: GQL.ActionProposal) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [compactOpen, setCompactOpen] = useState(false);
  const [ignoreOpen, setIgnoreOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisionOpen, setRevisionOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState("");
  const currentProjection = proposalProjectionSnapshot(affiliateWorkspace, initialProposal.id);
  const proposal = currentProjection
    ? hydrateAffiliateProposalProjection(currentProjection, initialProposal)
    : initialProposal;
  const creatorName = proposal.creatorProfile
    ? creatorPrimaryName(proposal.creatorProfile, t("ecommerce.affiliateWorkspace.unknownCreator"))
    : t("ecommerce.affiliateWorkspace.unknownCreator");
  const creatorHandle = proposal.creatorProfile
    ? creatorTikTokHandle(proposal.creatorProfile)
    : null;
  const creatorPlatformId = proposal.creatorProfile
    ? creatorPlatformIdentity(proposal.creatorProfile)
    : null;
  const openCreator =
    proposal.viewerCanAccessCurrentCreator !== false && proposal.creatorProfile && onOpenCreator
      ? () => onOpenCreator(proposal.creatorProfile as GQL.AffiliateCreatorIdentity)
      : undefined;
  const sampleReviewRows = proposalSampleReviewRows(proposal);
  const manualTagRows = proposalManualTagRows(proposal);
  const recommendationTitle = renderAgentWorkRecommendationTitle(proposal, t);
  const executionDescription =
    sampleReviewRows.length > 0 ? null : renderProposalExecutionDescription(proposal, t);
  const { text: messagePreview, contentCleared: messageContentCleared } =
    resolveProposalMessageDisplay(proposal);
  const showsBundledMessage = sampleReviewRows.length > 0 && proposalHasMessageIntent(proposal);
  const predictionSnapshot =
    sampleReviewRows.length === 0 &&
    proposal.type === GQL.ActionProposalType.ReviewSampleApplication
      ? findProposalPredictionSnapshot(proposal)
      : null;
  const resolvedVariant = variant === "full" ? "listing" : variant;
  const isCompact = resolvedVariant === "compact";
  const bodyExpanded = !isCompact || compactOpen;
  const canDecide =
    proposal.status === GQL.ActionProposalStatus.Pending &&
    Boolean(onApprove) &&
    (allowDecisionActions ?? !isCompact);
  const canRequestRevision = canDecide && Boolean(onRequestRevision);
  // Ignoring drops the work without touching the platform. A Sample review
  // carries its own Ignore disposition, which records the local decision
  // before the application expires; offering the generic one there would let
  // an application lapse with nothing recorded, so it stays out.
  const canIgnore = canDecide && Boolean(onIgnore) && sampleReviewRows.length === 0;
  const sampleDecisionOverrideTarget = proposalSampleDecisionOverrideTarget(proposal);
  const canRejectOverride = canDecide && Boolean(onReject && sampleDecisionOverrideTarget);
  const approveActionLabel =
    sampleReviewRows.length === 1 && sampleDecisionOverrideTarget != null
      ? t(
          `ecommerce.affiliateWorkspace.sampleReviewActions.confirm.${sampleReviewDisposition(sampleReviewRows[0]!)}`,
        )
      : sampleReviewRows.length > 0
        ? t("ecommerce.affiliateWorkspace.sampleDecisionBundle.approveBundle")
        : proposal.type === GQL.ActionProposalType.NoActionNeeded
          ? t("ecommerce.affiliateWorkspace.noActionDecision.confirm")
          : t("common.approve", { defaultValue: "Approve" });
  const trimmedRevisionNote = revisionNote.trim();
  const proposalStepCount = proposal.steps?.length ?? 0;
  const proposalStepCountLabel =
    proposalStepCount > 1
      ? t("ecommerce.affiliateWorkspace.activity.proposalStepCount", { count: proposalStepCount })
      : null;
  const revisionCount = Math.max(proposal.revisionNumber ?? 1, revisionHistory.length);
  const hasRevisionHistory = showRevisionHistory && revisionCount > 1;
  const detailItem = relationshipWorkItemFromProposal(proposal, affiliateWorkspace);
  const canOpenRelationshipWork = !isCompact && Boolean(detailItem && onOpenRelationshipWork);
  const openPrimaryTarget = () => {
    if (canOpenRelationshipWork && detailItem && onOpenRelationshipWork)
      onOpenRelationshipWork(detailItem);
  };
  const shouldShowProductSummary =
    sampleReviewRows.length === 0 && getProposalActionProductId(proposal) != null;
  const statusBadge = <ProposalStatusBadge status={proposal.status} />;
  const revisionEditor =
    canDecide && revisionOpen ? (
      <TkInset
        padding="sm"
        className="affiliate-proposal-revision-box"
        onClick={(event) => event.stopPropagation()}
      >
        <TkTextArea
          id={`proposal-revision-${proposal.id}`}
          label={t("ecommerce.shopDrawer.affiliate.proposalRevisionNoteLabel")}
          hint={t("ecommerce.shopDrawer.affiliate.proposalRevisionNoteHint")}
          size="sm"
          rows={3}
          maxLength={1200}
          showCount
          value={revisionNote}
          placeholder={t("ecommerce.shopDrawer.affiliate.proposalRevisionNotePlaceholder")}
          disabled={decidingProposal}
          onChange={(event) => setRevisionNote(event.target.value)}
        />
      </TkInset>
    ) : null;
  const ignoreConfirmPanel =
    canIgnore && ignoreOpen ? (
      <TkAlert
        tone="warning"
        title={t("ecommerce.shopDrawer.affiliate.proposalIgnoreConfirmTitle")}
      >
        {t("ecommerce.shopDrawer.affiliate.proposalIgnoreConfirmHint")}
      </TkAlert>
    ) : null;
  const decisionActions = canDecide ? (
    <div className="affiliate-work-item-actions">
      {revisionOpen ? (
        <TkButton
          variant="secondary"
          type="button"
          disabled={decidingProposal}
          onClick={(event) => {
            event.stopPropagation();
            setRevisionOpen(false);
            setRevisionNote("");
          }}
        >
          {t("common.cancel", { defaultValue: "Cancel" })}
        </TkButton>
      ) : (
        <>
          {canRejectOverride && decidingProposal ? (
            <TkButton variant="secondary" disabled>
              {t("ecommerce.affiliateWorkspace.sampleReviewActions.change")}
            </TkButton>
          ) : canRejectOverride ? (
            <TkMenu
              label={t("ecommerce.affiliateWorkspace.sampleReviewActions.change")}
              triggerLabel={t("ecommerce.affiliateWorkspace.sampleReviewActions.change")}
              placement="top-end"
              items={sampleReviewOverrideOptions(proposal).map((option) => ({
                id: sampleReviewDisposition(option),
                label: t(
                  `ecommerce.affiliateWorkspace.sampleReviewActions.changeTo.${sampleReviewDisposition(option)}`,
                ),
                description:
                  sampleReviewDisposition(option) === "IGNORE"
                    ? t("ecommerce.affiliateWorkspace.sampleReviewActions.ignoreHint")
                    : undefined,
                onSelect: () => {
                  void onReject?.(proposal, option);
                },
              }))}
            />
          ) : null}
          {canRequestRevision ? (
            <TkButton
              variant="secondary"
              type="button"
              disabled={decidingProposal}
              onClick={(event) => {
                event.stopPropagation();
                setRevisionOpen(true);
              }}
            >
              {t("ecommerce.shopDrawer.affiliate.requestProposalRevision")}
            </TkButton>
          ) : null}
          {canIgnore ? (
            <TkButton
              variant="secondary"
              type="button"
              disabled={decidingProposal}
              onClick={(event) => {
                event.stopPropagation();
                if (!ignoreOpen) {
                  setIgnoreOpen(true);
                  return;
                }
                const ignorePromise = onIgnore?.(proposal);
                if (ignorePromise) {
                  void ignorePromise.then((succeeded) => {
                    if (!succeeded) setIgnoreOpen(false);
                  });
                }
              }}
            >
              {ignoreOpen
                ? t("ecommerce.shopDrawer.affiliate.confirmProposalIgnore")
                : t("ecommerce.shopDrawer.affiliate.ignoreProposal")}
            </TkButton>
          ) : null}
        </>
      )}
      <TkButton
        variant="primary"
        type="button"
        disabled={decidingProposal || (revisionOpen && !trimmedRevisionNote)
          || (!revisionOpen && !ignoreOpen && proposal.viewerCanApprove === false)}
        onClick={(event) => {
          event.stopPropagation();
          if (ignoreOpen) {
            setIgnoreOpen(false);
            return;
          }
          if (revisionOpen) {
            if (!trimmedRevisionNote) return;
            const revisionPromise = onRequestRevision?.(proposal, trimmedRevisionNote);
            if (revisionPromise) {
              void revisionPromise.then((succeeded) => {
                if (!succeeded) return;
                setRevisionOpen(false);
                setRevisionNote("");
              });
            }
            return;
          }
          void onApprove?.(proposal);
        }}
      >
        {ignoreOpen
          ? t("common.cancel", { defaultValue: "Cancel" })
          : revisionOpen
            ? t("ecommerce.shopDrawer.affiliate.sendProposalRevisionRequest")
            : approveActionLabel}
      </TkButton>
    </div>
  ) : null;

  if (!isCompact) {
    return (
      <TkRecordCard
        flat={reviewLayout}
        className={affiliateEntityCardClassName(
          resolvedVariant,
          canOpenRelationshipWork,
          [
            "affiliate-work-item-card",
            "affiliate-work-item-needs_attention",
            "affiliate-action-proposal-card-row",
            reviewLayout ? "affiliate-proposal-review-layout" : "",
            canOpenRelationshipWork ? "affiliate-work-item-clickable" : "",
          ]
            .filter(Boolean)
            .join(" "),
        )}
        role={canOpenRelationshipWork ? "button" : undefined}
        tabIndex={canOpenRelationshipWork ? 0 : undefined}
        onClick={() => {
          if (canOpenRelationshipWork) openPrimaryTarget();
        }}
        onKeyDown={(event) => {
          if (!canOpenRelationshipWork) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openPrimaryTarget();
          }
        }}
      >
        <div className="affiliate-proposal-row-shell">
          <TkRecordCardHead className="affiliate-proposal-row-identity">
            <div className="affiliate-creator-block">
              <CreatorAvatarImage
                avatarUrl={proposal.creatorProfile?.avatarUrl}
                round="sm"
                className="affiliate-remote-avatar-image"
                name={creatorName}
                onOpen={openCreator}
              />
              <div className="affiliate-creator-text">
                <CreatorName name={creatorName} onOpen={openCreator} />
                <CreatorPlatformId handle={creatorHandle} platformId={creatorPlatformId} />
                <div className={`${tkTextRole.caption} affiliate-work-item-meta`}>
                  <TkPrivate as="span" sensitive={shopLabel.sensitive}>
                    {shopLabel.text}
                  </TkPrivate>
                  <span>{formatProposalTime(proposal.createdAt)}</span>
                </div>
              </div>
            </div>
            <div className="affiliate-proposal-row-id-actions">
              <SystemIdCopy value={proposal.id} />
            </div>
          </TkRecordCardHead>

          <div
            className={`${tkFocusRegionClass} affiliate-proposal-row-main`}
            role={reviewLayout ? "region" : undefined}
            aria-label={
              reviewLayout ? t("ecommerce.affiliateWorkspace.agentWorkDetail.title") : undefined
            }
            tabIndex={reviewLayout ? 0 : undefined}
          >
            <div
              className="affiliate-proposal-row-heading"
              data-tutorial-id="affiliate-attention-queue"
            >
              <div>
                <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                  {t("ecommerce.affiliateWorkspace.labels.aiRecommendation")}
                </div>
                {sampleReviewRows.length === 0 ? (
                  <div className={`${tkTextRole.title} affiliate-card-section-title`}>{recommendationTitle}</div>
                ) : null}
              </div>
              <div className="affiliate-work-bundle-heading-meta">
                {!reviewLayout ? statusBadge : null}
                {hasRevisionHistory ? (
                  <TkBadge
                    tone="accent"
                    aria-expanded={historyOpen}
                    onClick={(event) => {
                      event.stopPropagation();
                      setHistoryOpen((value) => !value);
                    }}
                  >
                    {t("ecommerce.affiliateWorkspace.revisionHistory.versionCount", {
                      version: proposal.revisionNumber,
                      count: revisionCount,
                    })}
                  </TkBadge>
                ) : null}
              </div>
            </div>
            {proposal.operatorSummary ? (
              <div className={`${tkTextRole.copy} affiliate-card-section-copy affiliate-proposal-row-summary`}>
                {proposal.operatorSummary}
              </div>
            ) : null}
            {proposal.humanReviewRequest ? (
              <div className="affiliate-card-section affiliate-card-section-primary">
                <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                  {t("ecommerce.affiliateWorkspace.labels.needsYourAction")}
                </div>
                <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>
                  {proposal.humanReviewRequest.question}
                </div>
              </div>
            ) : null}
            <div className="affiliate-proposal-row-context">
              {sampleReviewRows.length > 0 ? (
                <ProposalSampleDecisionBundle
                  proposal={proposal}
                  rows={sampleReviewRows}
                  shopLabelForId={shopLabelForId ?? (() => shopLabel)}
                />
              ) : null}
              <ProposalManualTagChanges rows={manualTagRows} relationshipLabel={creatorName} />
              {showsBundledMessage ? (
                <TkInset as="section" tone="info" padding="sm" className="affiliate-card-section affiliate-card-bundled-message-section">
                  <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                    {t("ecommerce.affiliateWorkspace.agentWorkDetail.bundledMessage")}
                  </div>
                  {messagePreview ? (
                    <WorkItemPreview>{messagePreview}</WorkItemPreview>
                  ) : messageContentCleared ? (
                    <div className={`${tkTextRole.caption} affiliate-card-section-copy affiliate-message-content-cleared`}>
                      {t(
                        "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_CONTENT_CLEARED",
                      )}
                    </div>
                  ) : (
                    <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>
                      {t("ecommerce.affiliateWorkspace.agentWorkDetail.bundledMessageUnavailable")}
                    </div>
                  )}
                </TkInset>
              ) : null}
              <ProposalPredictionComparison snapshot={predictionSnapshot} />
              {shouldShowProductSummary ? (
                <ProposalProductSummary
                  proposal={proposal}
                  label={t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
                />
              ) : null}
              {executionDescription ? (
                <TkInset as="section" tone="subtle" padding="sm" className="affiliate-card-section affiliate-card-execution-section">
                  <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                    {t(
                      proposal.status === GQL.ActionProposalStatus.Pending
                        ? "ecommerce.affiliateWorkspace.labels.whatWillHappen"
                        : "ecommerce.affiliateWorkspace.labels.currentSituation",
                    )}
                  </div>
                  <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>{executionDescription}</div>
                  {messagePreview ? (
                    <WorkItemPreview>{messagePreview}</WorkItemPreview>
                  ) : messageContentCleared ? (
                    <div className={`${tkTextRole.caption} affiliate-card-section-copy affiliate-message-content-cleared`}>
                      {t(
                        "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_CONTENT_CLEARED",
                      )}
                    </div>
                  ) : null}
                </TkInset>
              ) : null}
            </div>
            {reviewLayout && historyOpen ? (
              <AgentWorkRevisionHistory
                currentProposalId={proposal.id}
                versions={revisionHistory}
              />
            ) : null}
          </div>

          <TkRecordCardFoot
            as="aside"
            className="affiliate-proposal-row-decision"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="affiliate-proposal-row-decision-meta">
              <span>{formatActionProposalTypeLabel(proposal.type, t)}</span>
              {proposalStepCountLabel ? <span>{proposalStepCountLabel}</span> : null}
              <strong>{formatProposalTime(proposal.createdAt)}</strong>
            </div>
            {reviewLayout ? revisionEditor : null}
            {reviewLayout ? ignoreConfirmPanel : null}
            {decisionActions}
          </TkRecordCardFoot>
        </div>
        {!reviewLayout && historyOpen ? (
          <AgentWorkRevisionHistory currentProposalId={proposal.id} versions={revisionHistory} />
        ) : null}
        {!reviewLayout ? ignoreConfirmPanel : null}
        {!reviewLayout ? revisionEditor : null}
      </TkRecordCard>
    );
  }

  return (
    <TkRecordCard
      flat={isCompact}
      className={affiliateEntityCardClassName(
        resolvedVariant,
        canOpenRelationshipWork,
        [
          "affiliate-work-item-card",
          "affiliate-work-item-needs_attention",
          isCompact ? "affiliate-action-proposal-card-compact" : "",
          canOpenRelationshipWork ? "affiliate-work-item-clickable" : "",
        ]
          .filter(Boolean)
          .join(" "),
      )}
      role={canOpenRelationshipWork ? "button" : undefined}
      tabIndex={canOpenRelationshipWork ? 0 : undefined}
      onClick={() => {
        if (canOpenRelationshipWork) openPrimaryTarget();
      }}
      onKeyDown={(event) => {
        if (!canOpenRelationshipWork) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openPrimaryTarget();
        }
      }}
    >
      <TkRecordCardHead className="affiliate-work-item-head">
        <div className="affiliate-creator-block">
          <CreatorAvatarImage
            avatarUrl={proposal.creatorProfile?.avatarUrl}
            round="sm"
            className="affiliate-remote-avatar-image"
            name={creatorName}
            onOpen={openCreator}
          />
          <div className="affiliate-creator-text">
            <CreatorName name={creatorName} onOpen={openCreator} />
            <CreatorPlatformId handle={creatorHandle} platformId={creatorPlatformId} />
            <div className={`${tkTextRole.caption} affiliate-work-item-meta`}>
              <TkPrivate as="span" sensitive={shopLabel.sensitive}>
                {shopLabel.text}
              </TkPrivate>
              <span>{formatProposalTime(proposal.createdAt)}</span>
              {proposalStepCountLabel ? <span>{proposalStepCountLabel}</span> : null}
              <SystemIdCopy value={proposal.id} />
            </div>
          </div>
        </div>
        <div className="affiliate-work-item-badges">{statusBadge}</div>
      </TkRecordCardHead>

      <div className="affiliate-work-item-body">
        <section className="affiliate-card-section affiliate-card-section-primary">
          <div className={`${tkTextRole.label} affiliate-card-section-label`}>
            {t("ecommerce.affiliateWorkspace.labels.aiRecommendation")}
          </div>
          <div className={`${tkTextRole.title} affiliate-card-section-title`}>{recommendationTitle}</div>
          {proposal.operatorSummary ? (
            <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>{proposal.operatorSummary}</div>
          ) : null}
          {proposal.humanReviewRequest ? (
            <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>
              {proposal.humanReviewRequest.question}
            </div>
          ) : null}
          {isCompact ? (
            <div className={`${tkTextRole.caption} affiliate-card-section-footline`}>
              <span>{formatActionProposalTypeLabel(proposal.type, t)}</span>
              {proposalStepCountLabel ? <span>{proposalStepCountLabel}</span> : null}
              <span>{formatProposalTime(proposal.createdAt)}</span>
            </div>
          ) : null}
        </section>
        {bodyExpanded ? (
          <>
            {sampleReviewRows.length > 0 ? (
              <ProposalSampleDecisionBundle
                proposal={proposal}
                rows={sampleReviewRows}
                shopLabelForId={shopLabelForId ?? (() => shopLabel)}
              />
            ) : null}
            <ProposalManualTagChanges rows={manualTagRows} relationshipLabel={creatorName} />
            {showsBundledMessage ? (
              <TkInset as="section" tone="info" padding="sm" className="affiliate-card-section affiliate-card-bundled-message-section">
                <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                  {t("ecommerce.affiliateWorkspace.agentWorkDetail.bundledMessage")}
                </div>
                {messagePreview ? (
                  <WorkItemPreview>{messagePreview}</WorkItemPreview>
                ) : messageContentCleared ? (
                  <div className={`${tkTextRole.caption} affiliate-card-section-copy affiliate-message-content-cleared`}>
                    {t(
                      "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_CONTENT_CLEARED",
                    )}
                  </div>
                ) : (
                  <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>
                    {t("ecommerce.affiliateWorkspace.agentWorkDetail.bundledMessageUnavailable")}
                  </div>
                )}
              </TkInset>
            ) : null}
            <ProposalPredictionComparison snapshot={predictionSnapshot} />
            {shouldShowProductSummary ? (
              <ProposalProductSummary
                proposal={proposal}
                label={t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
              />
            ) : null}
            {executionDescription ? (
              <TkInset as="section" tone="subtle" padding="sm" className="affiliate-card-section affiliate-card-execution-section">
                <div className={`${tkTextRole.label} affiliate-card-section-label`}>
                  {t(
                    proposal.status === GQL.ActionProposalStatus.Pending
                      ? "ecommerce.affiliateWorkspace.labels.whatWillHappen"
                      : "ecommerce.affiliateWorkspace.labels.currentSituation",
                  )}
                </div>
                <div className={`${tkTextRole.copy} affiliate-card-section-copy`}>{executionDescription}</div>
                {messagePreview ? (
                  <WorkItemPreview>{messagePreview}</WorkItemPreview>
                ) : messageContentCleared ? (
                  <div className={`${tkTextRole.caption} affiliate-card-section-copy affiliate-message-content-cleared`}>
                    {t(
                      "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_CONTENT_CLEARED",
                    )}
                  </div>
                ) : null}
              </TkInset>
            ) : null}
          </>
        ) : null}
      </div>

      {isCompact ? (
        <TkButton
          variant="ghost"
          size="sm"
          className="affiliate-inline-detail-toggle"
          onClick={(event) => {
            event.stopPropagation();
            setCompactOpen((value) => !value);
          }}
        >
          {compactOpen
            ? t("ecommerce.affiliateWorkspace.sampleApplication.hideDetails")
            : t("ecommerce.affiliateWorkspace.sampleApplication.showDetails")}
        </TkButton>
      ) : null}

      {canDecide ? (
        <>
          {ignoreConfirmPanel}
          {revisionEditor}
          {decisionActions}
        </>
      ) : null}
    </TkRecordCard>
  );
});

function AgentWorkRevisionHistory({
  currentProposalId,
  versions,
}: {
  currentProposalId: string;
  versions: GQL.ActionProposalRevisionSummary[];
}) {
  const { t } = useTranslation();
  if (versions.length < 2) return null;

  return (
    <TkInset
      as="section"
      className="affiliate-work-bundle-revision-history"
      aria-label={t("ecommerce.affiliateWorkspace.revisionHistory.title")}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="affiliate-work-bundle-revision-head">
        <TkText strong>{t("ecommerce.affiliateWorkspace.revisionHistory.title")}</TkText>
        <TkText tone="muted" size="supporting">
          {t("ecommerce.affiliateWorkspace.revisionHistory.hint")}
        </TkText>
      </div>
      <TkTimeline>
        {versions.map((version) => (
          <TkTimelineItem
            key={version.id}
            current={version.id === currentProposalId}
            meta={
              <>
                <TkText strong>V{version.revisionNumber}</TkText>
                <span>{formatActionProposalTypeLabel(version.type, t)}</span>
                <span>
                  {t(`ecommerce.affiliateWorkspace.proposalFilters.${version.status}`, {
                    defaultValue: version.status,
                  })}
                </span>
                <time dateTime={version.createdAt}>{formatProposalTime(version.createdAt)}</time>
              </>
            }
          >
            <TkText as="p" tone="secondary" size="supporting" preserveBreaks>
              {version.operatorSummary}
            </TkText>
            {version.decision?.note ? (
              <TkInset as="blockquote" padding="sm" dashed>
                <TkText as="div" tone="secondary" size="supporting" preserveBreaks>
                  {version.decision.note}
                </TkText>
              </TkInset>
            ) : null}
          </TkTimelineItem>
        ))}
      </TkTimeline>
    </TkInset>
  );
}

export function summarizeSampleProposalReviewRows(rows: AffiliateSampleProposalReviewRow[]): {
  approveCount: number;
  rejectCount: number;
} {
  return rows.reduce(
    (summary, row) => {
      if (row.decision === GQL.AffiliateSampleReviewDecision.Approve) {
        summary.approveCount += 1;
      } else if (row.decision === GQL.AffiliateSampleReviewDecision.Reject) {
        summary.rejectCount += 1;
      }
      return summary;
    },
    { approveCount: 0, rejectCount: 0 },
  );
}

export function sampleReviewDisposition(intent: {
  decision?: GQL.AffiliateSampleReviewDecision | null;
  executionMode?: GQL.AffiliateSampleReviewExecutionMode | null;
}): "APPROVE" | "REJECT" | "IGNORE" {
  if (intent.executionMode === GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry) {
    return "IGNORE";
  }
  return intent.decision === GQL.AffiliateSampleReviewDecision.Approve ? "APPROVE" : "REJECT";
}

export function sampleReviewOverrideOptions(
  proposal: GQL.ActionProposal,
): GQL.ActionProposalSampleReviewOverrideInput[] {
  if (proposalSampleDecisionOverrideTarget(proposal) == null) return [];
  const source = proposal.steps?.length ? proposal.steps[0]! : proposal;
  const suggested = sampleReviewDisposition(source.sampleReviewIntent!);
  return [
    {
      decision: GQL.AffiliateSampleReviewDecision.Approve,
      executionMode: GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
    },
    {
      decision: GQL.AffiliateSampleReviewDecision.Reject,
      executionMode: GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
    },
    {
      decision: GQL.AffiliateSampleReviewDecision.Reject,
      executionMode: GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
    },
  ].filter((option) => sampleReviewDisposition(option) !== suggested);
}

export function proposalSampleDecisionOverrideTarget(
  proposal: GQL.ActionProposal,
): GQL.AffiliateSampleReviewDecision | null {
  const sources = proposal.steps?.length ? proposal.steps : [proposal];
  if (
    sources.length !== 1 ||
    proposal.type !== GQL.ActionProposalType.ReviewSampleApplication ||
    !isPureSampleReviewProposalSource(proposal) ||
    !isPureSampleReviewProposalSource(sources[0]!)
  ) {
    return null;
  }
  const agentDecision = sources[0]!.sampleReviewIntent?.decision;
  const executionMode =
    sources[0]!.sampleReviewIntent?.executionMode ??
    GQL.AffiliateSampleReviewExecutionMode.PlatformAction;
  if (executionMode === GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry) {
    return GQL.AffiliateSampleReviewDecision.Approve;
  }
  if (agentDecision === GQL.AffiliateSampleReviewDecision.Approve) {
    return GQL.AffiliateSampleReviewDecision.Reject;
  }
  if (agentDecision === GQL.AffiliateSampleReviewDecision.Reject) {
    return GQL.AffiliateSampleReviewDecision.Approve;
  }
  return null;
}

function actionProposalDecisionNote(
  t: ReturnType<typeof useTranslation>["t"],
  proposal: GQL.ActionProposal,
  status: GQL.ActionProposalStatus,
  note?: string,
  override?: GQL.ActionProposalSampleReviewOverrideInput,
): string {
  return (
    note?.trim() ||
    (status === GQL.ActionProposalStatus.Approved
      ? t("ecommerce.shopDrawer.affiliate.proposalApprovedNote")
      : status === GQL.ActionProposalStatus.Ignored
        ? t("ecommerce.shopDrawer.affiliate.proposalIgnoredNote")
        : status === GQL.ActionProposalStatus.RevisionRequested
          ? t("ecommerce.shopDrawer.affiliate.proposalRevisionRequestedNote")
          : proposalSampleDecisionOverrideTarget(proposal) != null
            ? t("ecommerce.affiliateWorkspace.sampleDecisionBundle.overrideNote", {
                action: override
                  ? t(
                      `ecommerce.affiliateWorkspace.sampleReviewActions.label.${sampleReviewDisposition(override)}`,
                    )
                  : "",
              })
            : t("ecommerce.shopDrawer.affiliate.proposalRejectedNote"))
  );
}

/** TikTok's refusal of an approval, quoting the code and message TikTok returned. */
function sampleApprovalRefusedMessage(
  t: ReturnType<typeof useTranslation>["t"],
  error: unknown,
): string {
  const extensions = graphQLErrorExtensions(error);
  return t("ecommerce.affiliateWorkspace.sampleApprovalRefused", {
    code: String(extensions?.providerCode ?? ""),
    message: String(extensions?.providerMessage ?? ""),
  });
}

/** The toast for a failed proposal decision; TikTok's refusal of an approval gets its own wording. */
function proposalDecisionErrorMessage(
  t: ReturnType<typeof useTranslation>["t"],
  error: unknown,
): string {
  if (graphQLErrorCode(error) === SAMPLE_APPROVAL_REFUSED_BY_PLATFORM) {
    return sampleApprovalRefusedMessage(t, error);
  }
  return error instanceof Error ? error.message : t("ecommerce.updateFailed");
}

function actionProposalDecisionSuccessMessage(
  t: ReturnType<typeof useTranslation>["t"],
  proposal: GQL.ActionProposal,
  status: GQL.ActionProposalStatus,
  override?: GQL.ActionProposalSampleReviewOverrideInput,
): string {
  return status === GQL.ActionProposalStatus.Approved
    ? t("ecommerce.shopDrawer.affiliate.proposalApproveSuccess")
    : status === GQL.ActionProposalStatus.Ignored
      ? t("ecommerce.shopDrawer.affiliate.proposalIgnoreSuccess")
      : status === GQL.ActionProposalStatus.RevisionRequested
        ? t("ecommerce.shopDrawer.affiliate.proposalRevisionRequestSuccess")
        : proposalSampleDecisionOverrideTarget(proposal) != null
          ? t("ecommerce.affiliateWorkspace.sampleDecisionBundle.overrideSuccess", {
              action: override
                ? t(
                    `ecommerce.affiliateWorkspace.sampleReviewActions.label.${sampleReviewDisposition(override)}`,
                  )
                : "",
            })
          : t("ecommerce.shopDrawer.affiliate.proposalRejectSuccess");
}

function isPureSampleReviewProposalSource(source: {
  type?: GQL.ActionProposalType | null;
  candidateDecisionIntent?: unknown;
  messageIntent?: unknown;
  sampleReviewIntent?: GQL.ActionProposalSampleReviewIntent | null;
  sampleShipmentIntent?: unknown;
  creatorTagIntent?: unknown;
  blockCreatorIntent?: unknown;
  campaignProductUpdateIntent?: unknown;
  approvalPolicyUpdateIntent?: unknown;
}): boolean {
  return (
    source.type === GQL.ActionProposalType.ReviewSampleApplication &&
    source.sampleReviewIntent != null &&
    source.candidateDecisionIntent == null &&
    source.messageIntent == null &&
    source.sampleShipmentIntent == null &&
    source.creatorTagIntent == null &&
    source.blockCreatorIntent == null &&
    source.campaignProductUpdateIntent == null &&
    source.approvalPolicyUpdateIntent == null
  );
}

/** The list query already hydrates SKU inventory. Deduplicate repeated sample
 * products within a shop; never substitute product-wide stock for a SKU. */
export function proposalSkuStockItems(
  rows: AffiliateSampleProposalReviewRow[],
): AffiliateProposalStockItem[] {
  const items = new Map<string, AffiliateProposalStockItem>();
  for (const row of rows) {
    const productKey = [row.shopId, row.productSummary?.productId ?? row.productId ?? row.stepId];
    const productName = row.productTitle?.trim() || row.productSummary?.title?.trim() || null;
    if (!row.productSummary?.skus?.length) {
      const id = JSON.stringify([...productKey, null]);
      items.set(id, { id, skuId: null, label: productName, quantity: null });
      continue;
    }
    for (const sku of row.productSummary.skus) {
      const id = JSON.stringify([...productKey, sku.skuId]);
      items.set(id, {
        id,
        skuId: sku.skuId,
        label: sku.sellerSku?.trim() || productName,
        quantity: sku.totalAvailableQuantity ?? null,
      });
    }
  }
  return [...items.values()];
}

export function proposalSampleReviewRows(
  proposal: GQL.ActionProposal,
): AffiliateSampleProposalReviewRow[] {
  const sampleSteps = (proposal.steps ?? []).filter(
    (step) =>
      step.type === GQL.ActionProposalType.ReviewSampleApplication ||
      Boolean(step.sampleReviewIntent),
  );
  const sources: Array<{
    stepId: string;
    shopId: string | null;
    sampleApplicationRecordId: string | null;
    productId: string | null;
    predictionCacheIds: string[];
    sampleReviewIntent: GQL.ActionProposalSampleReviewIntent;
  }> =
    sampleSteps.length > 0
      ? sampleSteps
          .filter(
            (
              step,
            ): step is GQL.ActionProposalStep & {
              sampleReviewIntent: GQL.ActionProposalSampleReviewIntent;
            } => Boolean(step.sampleReviewIntent),
          )
          .map((step) => ({
            stepId: step.stepId,
            shopId: step.shopId ?? null,
            sampleApplicationRecordId:
              step.sampleReviewIntent.sampleApplicationRecordId ??
              step.sampleApplicationRecordId ??
              null,
            productId: step.productId ?? null,
            predictionCacheIds: step.predictionCacheIds ?? [],
            sampleReviewIntent: step.sampleReviewIntent,
          }))
      : proposal.sampleReviewIntent
        ? [
            {
              stepId: proposal.id,
              // FROZEN-LEGACY (focusShopId): stepless pre-steps-era proposals only;
              // their single frozen anchor is the honest shop of the one intent.
              shopId: proposal.focusShopId ?? null,
              sampleApplicationRecordId:
                proposal.sampleReviewIntent.sampleApplicationRecordId ??
                proposal.sampleApplicationRecordId ??
                null,
              productId: proposal.productId ?? proposal.sampleApplicationRecord?.productId ?? null,
              predictionCacheIds: proposal.predictionCacheIds ?? [],
              sampleReviewIntent: proposal.sampleReviewIntent,
            },
          ]
        : [];

  const snapshots = (proposal.predictionSnapshots ?? []) as AffiliatePredictionSnapshotView[];
  return sources.map((source) => {
    const snapshot = findPredictionSnapshotForSampleSource(snapshots, source, sources.length === 1);
    const productId =
      source.productId ??
      snapshot?.resolvedContext?.productId ??
      snapshot?.subject?.productId ??
      null;
    // A stepless single-Sample proposal may carry no product id at all; its one
    // frozen summary is still that Sample's product.
    const productSummary =
      resolveProposalProductSummary(proposal, productId) ??
      (sources.length === 1 ? (proposal.productSummary ?? null) : null);
    const productSellerSku =
      productSummary?.skus
        ?.map((sku) => sku.sellerSku?.trim())
        .find((sellerSku): sellerSku is string => Boolean(sellerSku)) ?? null;
    return {
      stepId: source.stepId,
      shopId: source.shopId,
      sampleApplicationRecordId: source.sampleApplicationRecordId,
      platformApplicationId: source.sampleReviewIntent.platformApplicationId ?? null,
      productId,
      productTitle: snapshot?.resolvedContext?.productTitle ?? productSummary?.title ?? null,
      productSellerSku,
      productSummary,
      productTotalAvailableQuantity: productSummary?.totalAvailableQuantity ?? null,
      decision: source.sampleReviewIntent.decision,
      executionMode:
        source.sampleReviewIntent.executionMode ??
        GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
      rejectReason: source.sampleReviewIntent.rejectReason ?? null,
      rejectReasonExplanation: source.sampleReviewIntent.rejectReasonExplanation?.trim() || null,
      predictionSnapshot: snapshot,
    };
  });
}

/** The frozen summary for one product the proposal acts on. `productSummaries`
 * carries every product a multi-step bundle touches; the singular
 * `productSummary` is only the primary one, so it is the fallback. */
export function resolveProposalProductSummary(
  proposal: Pick<GQL.ActionProposal, "productSummary" | "productSummaries">,
  productId: string | null | undefined,
): GQL.EcomProductSummary | null {
  if (!productId) return null;
  return (
    (proposal.productSummaries ?? []).find((summary) => summary.productId === productId) ??
    (proposal.productSummary?.productId === productId ? proposal.productSummary : null)
  );
}

/**
 * The label is one plain string, so only the title branch can be blurred by
 * marking the node that renders it. The seller-SKU branch is a composite —
 * `Seller SKU ABC-123` — whose leading label must stay readable, so the SKU
 * itself is substituted instead. Callers must therefore be `observer()`:
 * unlike the CSS blur, a substituted string goes stale until a re-render.
 */
export function sampleReviewRowProductLabel(
  row: AffiliateSampleProposalReviewRow,
  t: ReturnType<typeof useTranslation>["t"],
  privacyMode: boolean,
): string {
  return (
    row.productTitle ||
    (row.productSellerSku
      ? `${t("ecommerce.affiliateWorkspace.sampleDecisionBundle.sellerSku")} ${
          privacyMode ? MASKED_NAME_PLACEHOLDER : row.productSellerSku
        }`
      : row.productId || t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownProduct"))
  );
}

function findPredictionSnapshotForSampleSource(
  snapshots: AffiliatePredictionSnapshotView[],
  source: {
    predictionCacheIds: string[];
    sampleApplicationRecordId: string | null;
    productId: string | null;
    shopId: string | null;
    sampleReviewIntent: GQL.ActionProposalSampleReviewIntent;
  },
  allowSingleSnapshotFallback: boolean,
): AffiliatePredictionSnapshotView | null {
  if (!snapshots.length) return null;
  const cacheIds = new Set(source.predictionCacheIds);
  const platformApplicationId = source.sampleReviewIntent.platformApplicationId ?? null;
  const ranked = snapshots
    .map((snapshot) => {
      let score = 0;
      if (snapshot.sourceCacheId && cacheIds.has(snapshot.sourceCacheId)) score += 100;
      if (
        source.sampleApplicationRecordId &&
        (snapshot.subject?.sampleApplicationRecordId === source.sampleApplicationRecordId ||
          snapshot.resolvedContext?.sampleApplicationRecordId === source.sampleApplicationRecordId)
      )
        score += 80;
      if (
        platformApplicationId &&
        (snapshot.subject?.platformApplicationId === platformApplicationId ||
          snapshot.resolvedContext?.platformApplicationId === platformApplicationId)
      )
        score += 70;
      if (
        score > 0 &&
        source.productId &&
        (snapshot.subject?.productId === source.productId ||
          snapshot.resolvedContext?.productId === source.productId)
      )
        score += 10;
      if (score > 0 && source.shopId && snapshot.resolvedContext?.shopId === source.shopId) {
        score += 5;
      }
      return { snapshot, score };
    })
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return sortPredictionSnapshotsByCaptureTime([a.snapshot, b.snapshot])[0] === a.snapshot
        ? -1
        : 1;
    });
  if (ranked[0]) return ranked[0].snapshot;
  if (allowSingleSnapshotFallback && snapshots.length === 1) return snapshots[0];
  return null;
}

/** Creator sales metrics shown once per bundle: every Sample in a proposal
 * belongs to the same Creator, so they sit above the rows, not inside each. */
function ProposalSampleCreatorMetrics({ proposal }: { proposal: GQL.ActionProposal }) {
  const { t } = useTranslation();
  const metrics = [
    {
      key: "gmv",
      label: t("ecommerce.affiliateWorkspace.sampleDecisionBundle.creatorMetrics.gmv"),
      value: formatPerformanceMoney(proposal.creatorGmv),
    },
    {
      key: "avgViews",
      label: t("ecommerce.affiliateWorkspace.sampleDecisionBundle.creatorMetrics.avgViews"),
      value: formatCount(proposal.creatorAverageVideoViews),
    },
    {
      key: "postRate",
      label: t("ecommerce.affiliateWorkspace.sampleDecisionBundle.creatorMetrics.postRate"),
      value: formatPerformanceRate(proposal.creatorPostRate),
    },
  ];
  return (
    <TkDecisionLead
      aria-label={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.creatorMetrics.title")}
      title={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.creatorMetrics.title")}
      items={metrics.map((metric) => ({
        id: metric.key,
        label: metric.label,
        value: metric.value ?? "—",
      }))}
    />
  );
}

// `observer()` because this renders the privacy-substituted seller-SKU product label.
export const ProposalSampleDecisionBundle = observer(function ProposalSampleDecisionBundle({
  proposal,
  rows,
  shopLabelForId,
}: {
  proposal: GQL.ActionProposal;
  rows: AffiliateSampleProposalReviewRow[];
  shopLabelForId: (shopId: string) => ShopDisplayLabel;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const summary = summarizeSampleProposalReviewRows(rows);
  return (
    <TkDecisionBundle
      aria-label={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.title")}
      eyebrow={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.title")}
      summary={t("ecommerce.affiliateWorkspace.sampleReviewActions.summary", {
        count: rows.length,
        approveCount: summary.approveCount,
        rejectCount:
          summary.rejectCount -
          rows.filter((row) => sampleReviewDisposition(row) === "IGNORE").length,
        ignoreCount: rows.filter((row) => sampleReviewDisposition(row) === "IGNORE").length,
      })}
      note={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.approvalScope")}
      lead={<ProposalSampleCreatorMetrics proposal={proposal} />}
    >
        {rows.map((row, index) => {
          const evidenceState = resolvePredictionEvidenceState(row.predictionSnapshot);
          const evidence = evidenceState?.kind === "EVIDENCE" ? evidenceState.evidence : null;
          const highlightTarget = evidence ? predictionEvidenceHighlightTarget(evidence) : "NONE";
          const unavailableLabel = t(
            "ecommerce.affiliateWorkspace.sampleDecisionBundle.unavailable",
          );
          const evidenceStateFallback =
            evidenceState?.kind === "CONTRACT_VIOLATION"
              ? t("ecommerce.affiliateWorkspace.predictionComparison.evidenceMissing")
              : evidenceState?.kind === "REQUEST_FAILED"
                ? `${unavailableLabel} (${evidenceState.status})`
                : unavailableLabel;
          const expectedSales =
            evidence?.expectedSales.status === GQL.AffiliateModelSignalStatus.Ready &&
            evidence.expectedSales.value
              ? formatExpectedSalesUnits(evidence.expectedSales.value.units)
              : null;
          const expectedSalesFallback = evidence
            ? (predictionSignalFallbackLabel(evidence.expectedSales, unavailableLabel) ??
              unavailableLabel)
            : evidenceStateFallback;
          const humanDecision =
            evidence?.humanDecision.status === GQL.AffiliateModelSignalStatus.Ready &&
            evidence.humanDecision.value
              ? evidence.humanDecision.value.wouldApprove
              : null;
          const humanDecisionFallback = evidence
            ? (predictionSignalFallbackLabel(evidence.humanDecision, unavailableLabel) ??
              unavailableLabel)
            : evidenceStateFallback;
          const approves = row.decision === GQL.AffiliateSampleReviewDecision.Approve;
          const productLabel = sampleReviewRowProductLabel(row, t, privacyMode);
          const productPrice = formatProductSummaryPrice(row.productSummary);
          const productCoverImage = row.productSummary?.coverImage ?? null;
          const rejectReasonLabel = row.rejectReason
            ? t(
                `ecommerce.affiliateWorkspace.sampleDecisionBundle.rejectReasons.${row.rejectReason}`,
                {
                  defaultValue: formatAffiliateEnumLabel(row.rejectReason),
                },
              )
            : null;
          const decisionLabel = t(
            `ecommerce.affiliateWorkspace.sampleReviewActions.label.${sampleReviewDisposition(row)}`,
          );
          return (
            <TkDecisionRow
              key={row.stepId}
              index={index + 1}
              identity={
                <>
                  <div className="affiliate-sample-decision-product">
                    <CompactProductField
                      title={row.productTitle || row.productSummary?.title}
                      imageUrl={productCoverImage}
                      skus={
                        row.productSellerSku
                          ? [row.productSellerSku]
                          : row.productSummary?.skus?.map((sku) => sku.sellerSku)
                      }
                      skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                      productId={row.productId}
                      productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                      emptyTitle={productLabel}
                    />
                    {productPrice ? (
                      <TkText as="div" tone="secondary" size="supporting" strong>
                        {productPrice}
                      </TkText>
                    ) : null}
                  </div>
                  <TkDecisionFacts>
                    <span>
                      {t("ecommerce.affiliateWorkspace.sampleDecisionBundle.localApplication")}
                    </span>
                    <SystemIdCopy value={row.sampleApplicationRecordId} compact />
                    <PlatformIdCopy value={row.platformApplicationId} compact />
                    <span>
                      {t("ecommerce.affiliateWorkspace.sampleDecisionBundle.shop")}：
                      {row.shopId ? (
                        <TkPrivate sensitive={shopLabelForId(row.shopId).sensitive}>
                          {shopLabelForId(row.shopId).text}
                        </TkPrivate>
                      ) : (
                        t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownShop")
                      )}
                    </span>
                  </TkDecisionFacts>
                  <AffiliateProposalStock items={proposalSkuStockItems([row])} />
                </>
              }
              reason={
                !approves && (rejectReasonLabel || row.rejectReasonExplanation) ? (
                  <TkDecisionReason title={rejectReasonLabel}>
                    {row.rejectReasonExplanation}
                  </TkDecisionReason>
                ) : null
              }
            >
              <TkDecisionCell
                tone={highlightTarget === "EXPECTED_SALES" ? "signal" : "history"}
                label={t("ecommerce.affiliateWorkspace.predictionComparison.expectedSales")}
                value={expectedSales ?? expectedSalesFallback}
              />
              <TkDecisionCell
                label={t("ecommerce.affiliateWorkspace.sampleDecisionBundle.agentDecision")}
                detail={t(
                  row.executionMode === GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry
                    ? "ecommerce.affiliateWorkspace.sampleDecisionBundle.softRejectExecution"
                    : "ecommerce.affiliateWorkspace.sampleDecisionBundle.platformExecution",
                )}
              >
                <div>
                  <TkBadge
                    tone={
                      approves
                        ? "success"
                        : sampleReviewDisposition(row) === "IGNORE"
                          ? "neutral"
                          : "danger"
                    }
                  >
                    {decisionLabel}
                  </TkBadge>
                </div>
              </TkDecisionCell>
              <TkDecisionCell
                tone={highlightTarget === "HUMAN_DECISION" ? "signal" : "history"}
                label={t(
                  highlightTarget === "HUMAN_DECISION"
                    ? "ecommerce.affiliateWorkspace.predictionComparison.merchantApprovalTendency"
                    : "ecommerce.affiliateWorkspace.sampleDecisionBundle.historicalStaff",
                )}
                value={
                  humanDecision == null
                    ? humanDecisionFallback
                    : t(
                        humanDecision
                          ? "ecommerce.affiliateWorkspace.sampleDecisionBundle.approve"
                          : "ecommerce.affiliateWorkspace.sampleDecisionBundle.reject",
                      )
                }
              />
            </TkDecisionRow>
          );
        })}
    </TkDecisionBundle>
  );
});

function ProposalPredictionComparison({
  snapshot,
}: {
  snapshot: AffiliatePredictionSnapshotView | null;
}) {
  const { t } = useTranslation();
  if (!snapshot) return null;
  const evidenceState = resolvePredictionEvidenceState(snapshot);
  if (!evidenceState || evidenceState.kind !== "EVIDENCE") {
    // REQUEST_FAILED: the prediction request itself failed — render the
    // snapshot's own status/message. CONTRACT_VIOLATION: snapshot OK but the
    // frozen evidence is absent — surface it explicitly, never guess.
    return (
      <TkPanel
        as="section"
        variant="subtle"
        tone="accent"
        padding="sm"
        aria-label={t("ecommerce.affiliateWorkspace.predictionComparison.title")}
      >
        <TkText strong tone="secondary" size="supporting">
          {t("ecommerce.affiliateWorkspace.predictionComparison.title")}
        </TkText>
        <TkText tone="muted" size="supporting">
          {evidenceState?.kind === "REQUEST_FAILED"
            ? `${t("ecommerce.affiliateWorkspace.predictionComparison.modelUnavailable")} · ${formatAffiliateEnumLabel(evidenceState.status)}${
                evidenceState.message ? ` · ${evidenceState.message}` : ""
              }`
            : t("ecommerce.affiliateWorkspace.predictionComparison.evidenceMissing")}
        </TkText>
      </TkPanel>
    );
  }
  const evidence = evidenceState.evidence;
  const highlightTarget = predictionEvidenceHighlightTarget(evidence);
  const expectedSalesSignal = evidence.expectedSales;
  const humanDecisionSignal = evidence.humanDecision;
  const expectedSalesValue =
    expectedSalesSignal.status === GQL.AffiliateModelSignalStatus.Ready
      ? (expectedSalesSignal.value ?? null)
      : null;
  const humanDecisionValue =
    humanDecisionSignal.status === GQL.AffiliateModelSignalStatus.Ready
      ? (humanDecisionSignal.value ?? null)
      : null;
  const unavailableLabel = t("ecommerce.affiliateWorkspace.predictionComparison.modelUnavailable");

  const predictionJudgmentLabel = getPredictionSalesJudgmentLabel(
    expectedSalesValue?.units ?? null,
    t,
  );
  const humanDecisionLabel = humanDecisionValue
    ? humanDecisionValue.wouldApprove
      ? t("ecommerce.affiliateWorkspace.predictionComparison.humanWouldApprove")
      : t("ecommerce.affiliateWorkspace.predictionComparison.humanWouldReject")
    : humanDecisionSignal.status === GQL.AffiliateModelSignalStatus.Ready
      ? t("ecommerce.affiliateWorkspace.predictionComparison.humanInsufficient")
      : (predictionSignalFallbackLabel(humanDecisionSignal, unavailableLabel) ?? unavailableLabel);
  const probability =
    typeof humanDecisionValue?.approvalProbability === "number"
      ? formatPercent(humanDecisionValue.approvalProbability)
      : null;

  return (
    <TkPanel
      as="section"
      variant="subtle"
      tone="accent"
      padding="sm"
      aria-label={t("ecommerce.affiliateWorkspace.predictionComparison.title")}
    >
      <div className="affiliate-prediction-comparison-body">
        <TkText strong tone="secondary" size="supporting">
          {t("ecommerce.affiliateWorkspace.predictionComparison.title")}
        </TkText>
        <TkStatGrid minItemWidth="xs">
          <TkMetric
            label={t("ecommerce.affiliateWorkspace.predictionComparison.predictionJudgment")}
            value={predictionJudgmentLabel}
          />
          <TkMetric
            highlight={highlightTarget === "HUMAN_DECISION"}
            label={t(
              highlightTarget === "HUMAN_DECISION"
                ? "ecommerce.affiliateWorkspace.predictionComparison.merchantApprovalTendency"
                : "ecommerce.affiliateWorkspace.predictionComparison.humanDecision",
            )}
            value={humanDecisionLabel}
            notes={[
              ...(probability
                ? [
                    t("ecommerce.affiliateWorkspace.predictionComparison.humanApprovalProbability", {
                      probability,
                    }),
                  ]
                : []),
              ...(highlightTarget === "HUMAN_DECISION"
                ? [
                    t(
                      "ecommerce.affiliateWorkspace.predictionComparison.merchantApprovalTendencyHint",
                    ),
                  ]
                : []),
              ...(humanDecisionSignal.selection?.effectiveScope
                ? [
                    t("ecommerce.affiliateWorkspace.predictionComparison.effectiveScope", {
                      scope: humanDecisionSignal.selection.effectiveScope,
                    }),
                  ]
                : []),
            ]}
          />
          <TkMetric
            highlight={highlightTarget === "EXPECTED_SALES"}
            label={t("ecommerce.affiliateWorkspace.predictionComparison.expectedSales")}
            value={
              expectedSalesValue
                ? t("ecommerce.affiliateWorkspace.predictionComparison.expectedSalesValue", {
                    units: formatExpectedSalesUnits(expectedSalesValue.units),
                  })
                : expectedSalesSignal.status === GQL.AffiliateModelSignalStatus.Ready
                  ? t("ecommerce.affiliateWorkspace.predictionComparison.unknown")
                  : (predictionSignalFallbackLabel(expectedSalesSignal, unavailableLabel) ??
                    unavailableLabel)
            }
            notes={
              expectedSalesSignal.selection?.effectiveScope
                ? [
                    t("ecommerce.affiliateWorkspace.predictionComparison.effectiveScope", {
                      scope: expectedSalesSignal.selection.effectiveScope,
                    }),
                  ]
                : undefined
            }
          />
        </TkStatGrid>
      </div>
    </TkPanel>
  );
}

export type AffiliatePredictionHighlightTarget = "EXPECTED_SALES" | "HUMAN_DECISION" | "NONE";

/**
 * 1:1 mapping from the backend-frozen evidence mode to the highlighted cell.
 * No derivation: the backend already resolved the either-or evidence contract
 * (ADR-058) when it froze the evidence.
 */
export function predictionEvidenceHighlightTarget(
  evidence: Pick<GQL.AffiliatePredictionEvidence, "evidenceMode">,
): AffiliatePredictionHighlightTarget {
  if (evidence.evidenceMode === GQL.AffiliatePredictionEvidenceMode.ExpectedSalesTrusted) {
    return "EXPECTED_SALES";
  }
  if (evidence.evidenceMode === GQL.AffiliatePredictionEvidenceMode.MerchantApprovalTendency) {
    return "HUMAN_DECISION";
  }
  return "NONE";
}

/**
 * Fallback text for a family signal that has no displayable value.
 * READY → null (the value renders instead). NOT_AVAILABLE → the plain
 * unavailable text: it is the sanctioned absence, never annotated with a
 * status code. ERROR → unavailable text plus the family's real error code.
 * The signal status itself is never printed, so "不可用 (OK)" cannot occur.
 */
export function predictionSignalFallbackLabel(
  signal: AffiliatePredictionSignalLike,
  unavailableText: string,
): string | null {
  if (signal.status === GQL.AffiliateModelSignalStatus.Ready) return null;
  if (signal.status === GQL.AffiliateModelSignalStatus.Error) {
    return `${unavailableText} (${signal.error?.code || "ERROR"})`;
  }
  return unavailableText;
}

export function SampleApplicationSummaryCard({
  sampleApplication,
  compact = false,
  productSummary,
  shopId,
  allowProductLoad = false,
  embedded = false,
  variant,
  contents,
}: {
  sampleApplication: GQL.SampleApplicationRecord;
  compact?: boolean;
  productSummary?: GQL.EcomProductSummary | null;
  shopId?: string | null;
  allowProductLoad?: boolean;
  embedded?: boolean;
  variant?: AffiliateEntityCardVariant;
  /**
   * The creator's posted contents for this sample. Only the creator detail supplies it (it knows the
   * relationship and has loaded the previews); a card rendered anywhere else keeps the one-line
   * "content posted" count row.
   */
  contents?: {
    creatorRelationshipId: string;
    previews: readonly GQL.AffiliateSampleContent[];
    previewsReady: boolean;
  };
}) {
  const { t } = useTranslation();
  const [detailOpen, setDetailOpen] = useState(false);
  const sampleOrder = sampleApplication.order;
  const sampleOrderId = sampleOrderIdForCard(sampleOrder?.platformOrderId);
  const trackingNumber = sampleOrder?.trackingNumber ?? sampleApplication.trackingNumber;
  const carrier = sampleOrder?.carrier ?? sampleApplication.carrier;
  const status = affiliateSampleStatusLabel(sampleApplication, t);
  const partnerName = sampleApplication.partnerName?.trim();
  const sourceLabel = affiliateSampleSourceLabel(sampleApplication.sourceCollaboration, t);
  const detailFields = [
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.applicationId"),
      value: sampleApplication.platformApplicationId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.status"),
      value: status,
    },
    // Only an application linked to a target collaboration has a known source.
    ...(sourceLabel
      ? [{
          label: t("ecommerce.affiliateWorkspace.sampleSource.label"),
          value: sourceLabel,
        }]
      : []),
    // Only a partner-managed application has a service provider to show.
    ...(partnerName
      ? [{
          label: t("ecommerce.affiliateWorkspace.sampleApplication.partner"),
          value: partnerName,
        }]
      : []),
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.productId"),
      value: sampleApplication.productId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.collaborationId"),
      value:
        sampleApplication.platformCollaborationId ?? sampleApplication.affiliateCollaborationId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.openCollaborationId"),
      value: sampleApplication.platformOpenCollaborationId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.targetCollaborationId"),
      value: sampleApplication.platformTargetCollaborationId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.latestContent"),
      value: sampleApplication.latestObservedContentId,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.latestContentAt"),
      value: sampleApplication.latestObservedContentAt
        ? formatProposalTime(sampleApplication.latestObservedContentAt)
        : null,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.latestContentViews"),
      value:
        sampleApplication.latestObservedContentViewCount != null
          ? formatCompactNumber(sampleApplication.latestObservedContentViewCount)
          : null,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.carrier"),
      value: carrier,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.shippedAt"),
      value: sampleApplication.shippedAt ? formatProposalTime(sampleApplication.shippedAt) : null,
    },
    {
      label: t("ecommerce.affiliateWorkspace.sampleApplication.deliveredAt"),
      value: sampleApplication.deliveredAt
        ? formatProposalTime(sampleApplication.deliveredAt)
        : null,
    },
  ].filter(
    (field): field is { label: string; value: string } =>
      typeof field.value === "string" && field.value.trim().length > 0,
  );
  const contentCount = sampleApplication.observedContentCount ?? 0;
  const resolvedVariant = variant ?? (embedded ? "embedded" : "listing");
  const isEmbedded = resolvedVariant === "embedded" || embedded;

  if (compact) return <article className="affiliate-message-sample-card">
    <div className="affiliate-message-entity-title">
      <strong>{t("ecommerce.affiliateWorkspace.conversation.sampleApplicationCardLabel")}</strong>
      <AffiliateSampleOriginBadge sampleApplication={sampleApplication} />
      <TkBadge tone="neutral">{t("ecommerce.affiliateWorkspace.messageCards.currentState", { status })}</TkBadge>
    </div>
    <ProductSummaryCard product={productSummary} productId={sampleApplication.productId}
      shopId={shopId ?? sampleApplication.shopId} allowInlineLoad={false} variant="compact"
      appliedForSku={{ skuId: sampleApplication.skuId, skuName: sampleApplication.skuName, skuImageUrl: sampleApplication.skuImageUrl }} />
    {sampleApplication.commissionRate != null ? <span>
      {t("ecommerce.affiliateWorkspace.collaborationOperations.commissionPercent")}: {formatPercent(sampleApplication.commissionRate)}
    </span> : null}
    <TkDisclosure
      className="affiliate-message-target-config"
      label={t("ecommerce.affiliateWorkspace.sampleApplication.showDetails")}
    >
      <TkKeyValueList
        labelWidth="sm"
        items={[
          ...detailFields.map((field) => ({ id: field.label, label: field.label, value: field.value })),
          { id: "orderId", label: t("ecommerce.affiliateWorkspace.sampleApplication.orderId"), value: sampleOrderId || "—" },
          { id: "updatedAt", label: t("ecommerce.affiliateWorkspace.sampleApplication.updatedAt"), value: factValue(formatProposalTime(sampleApplication.lastObservedAt)) },
        ]}
      />
      <AffiliateSampleShipment sample={sampleApplication} />
    </TkDisclosure>
  </article>;

  return (
    <TkRecordCard
      as="article"
      flat={isEmbedded}
      className={affiliateEntityCardClassName(
        resolvedVariant,
        false,
        [
          "affiliate-collaboration-sample-card",
          isEmbedded ? "affiliate-collaboration-sample-card-embedded" : "",
          detailOpen ? "affiliate-collaboration-sample-card-expanded" : "",
        ]
          .filter(Boolean)
          .join(" "),
      )}
    >
      <TkRecordCardHead className="affiliate-collaboration-sample-card-head">
        <div>
          <TkText as="span" tone="muted" size="supporting" strong className="affiliate-collaboration-sample-card-kicker">
            {t("ecommerce.affiliateWorkspace.sampleApplication.title")}
          </TkText>
          <AffiliateSampleShopIdentity shopId={sampleApplication.shopId ?? shopId} />
          <TkPrivate
            as="strong"
            sensitive={Boolean(productSummary?.title)}
            className={`${tkTextClass({ size: "supporting", strong: true, lines: 2 })} affiliate-collaboration-sample-card-title`}
          >
            {productSummary?.title ||
              sampleApplication.platformApplicationId ||
              t("ecommerce.affiliateWorkspace.sampleApplication.title")}
          </TkPrivate>
          <div className="affiliate-entity-card-identifiers">
            <SystemIdCopy value={sampleApplication.id} />
            <PlatformIdCopy
              value={sampleApplication.platformApplicationId}
              labelKey="ecommerce.affiliateWorkspace.copySamplePlatformId"
            />
          </div>
        </div>
        {/* Two badges side by side: the source mark is never nested inside the status pill. */}
        <div className="affiliate-collaboration-sample-status-group">
          <AffiliateSampleOriginBadge sampleApplication={sampleApplication} />
          <span className="affiliate-collaboration-sample-status">
            <TkBadge tone="accent">{status}</TkBadge>
          </span>
        </div>
      </TkRecordCardHead>
      {!isEmbedded ? (
        <ProductSummaryCard
          product={productSummary ?? null}
          productId={sampleApplication.productId}
          shopId={shopId ?? sampleApplication.shopId}
          label={t("ecommerce.affiliateWorkspace.labels.relatedProduct")}
          allowInlineLoad={allowProductLoad}
          appliedForSku={{
            skuId: sampleApplication.skuId,
            skuName: sampleApplication.skuName,
            skuImageUrl: sampleApplication.skuImageUrl,
          }}
        />
      ) : null}
      <TkKeyValueList
        className="affiliate-sample-facts"
        labelWidth="sm"
        items={[
          {
            id: "orderId",
            label: t("ecommerce.affiliateWorkspace.sampleApplication.orderId"),
            value: sampleOrderId ? (
              <CopyInlineValue
                value={sampleOrderId}
                displayValue={sampleOrderId}
                className="affiliate-id-copy-button affiliate-platform-id-copy"
                tone="accent"
                copiedMessageKey="ecommerce.affiliateWorkspace.platformIdCopied"
                copyLabelKey="ecommerce.affiliateWorkspace.sampleApplication.copyOrderId"
              />
            ) : (
              t("ecommerce.affiliateWorkspace.sampleApplication.noOrderYet")
            ),
          },
          ...(contents
            ? []
            : [
                {
                  id: "contentProgress",
                  label: t("ecommerce.affiliateWorkspace.sampleApplication.contentProgress"),
                  value: t("ecommerce.affiliateWorkspace.sampleApplication.contentProgressValue", {
                    count: contentCount,
                  }),
                },
              ]),
          {
            id: "shippingProgress",
            label: t("ecommerce.affiliateWorkspace.sampleApplication.shippingProgress"),
            value:
              trackingNumber || t("ecommerce.affiliateWorkspace.sampleApplication.noTrackingYet"),
          },
          {
            id: "updatedAt",
            label: t("ecommerce.affiliateWorkspace.sampleApplication.updatedAt"),
            value: factValue(formatProposalTime(sampleApplication.updatedAt)),
          },
        ]}
      />
      {contents ? (
        <AffiliateSampleContentSection
          sample={sampleApplication}
          creatorRelationshipId={contents.creatorRelationshipId}
          previews={contents.previews}
          previewsReady={contents.previewsReady}
        />
      ) : null}
      <AffiliateSampleShipment sample={sampleApplication} />
      <SampleReviewResult sampleApplication={sampleApplication} />
      {detailOpen ? (
        <TkKeyValueList
          labelWidth="sm"
          items={detailFields.map((field) => ({ id: field.label, label: field.label, value: field.value }))}
        />
      ) : null}
      <div className="affiliate-collaboration-sample-footer">
        <TkButton
          variant="secondary"
          size="sm"
          aria-expanded={detailOpen}
          onClick={() => setDetailOpen((value) => !value)}
        >
          {detailOpen
            ? t("ecommerce.affiliateWorkspace.sampleApplication.hideDetails")
            : t("ecommerce.affiliateWorkspace.sampleApplication.showDetails")}
        </TkButton>
      </div>
    </TkRecordCard>
  );
}

type AffiliateSampleApplicationStateQueryData = {
  affiliateSampleApplicationState: GQL.AffiliateSampleApplicationStatePayload;
};

type AffiliateSampleApplicationStateQueryVariables = {
  creatorRelationshipId: string;
  sampleApplicationRecordId: string;
};

/**
 * One current agenda item with entity-aware disclosure.
 *
 * The relationship detail query is the fast path: when it already supplied the
 * Sample Application, expanding this card performs no request. A missing entity
 * is hydrated by its stable relationship + record IDs only after disclosure,
 * keeping the overview resilient without turning the relationship list into an
 * N+1 query surface.
 */
function RelationshipAgendaCard({
  agenda,
  creatorRelationshipId,
  sampleApplication,
  productSummary,
  shopLabel,
}: {
  agenda: GQL.AffiliateRelationshipAgendaItem;
  creatorRelationshipId: string;
  sampleApplication?: GQL.SampleApplicationRecord | null;
  productSummary?: GQL.EcomProductSummary | null;
  shopLabel: ShopDisplayLabel;
}) {
  const { t } = useTranslation();
  const sampleApplicationRecordId = agenda.sampleApplicationRecordId ?? null;
  const hasSampleEntity = Boolean(
    sampleApplicationRecordId && sampleApplication?.id === sampleApplicationRecordId,
  );
  const [detailsOpen, setDetailsOpen] = useState(Boolean(sampleApplicationRecordId));
  const [loadSampleApplication, sampleState] = useLazyQuery<
    AffiliateSampleApplicationStateQueryData,
    AffiliateSampleApplicationStateQueryVariables
  >(AFFILIATE_SAMPLE_APPLICATION_STATE_QUERY, {
    fetchPolicy: "cache-first",
  });

  useEffect(() => {
    if (!detailsOpen || !sampleApplicationRecordId || hasSampleEntity || sampleState.called) {
      return;
    }
    void loadSampleApplication({
      variables: { creatorRelationshipId, sampleApplicationRecordId },
    });
  }, [
    creatorRelationshipId,
    detailsOpen,
    hasSampleEntity,
    loadSampleApplication,
    sampleApplicationRecordId,
    sampleState.called,
  ]);

  const hydratedSample =
    sampleState.data?.affiliateSampleApplicationState.sampleApplication ??
    sampleApplication ??
    null;
  const hasEntityDisclosure = Boolean(sampleApplicationRecordId);

  return (
    <TkInset
      as="section"
      tone="accent"
      padding="lg"
      className={`affiliate-relationship-work-current-work affiliate-relationship-agenda-card${
        detailsOpen && hasEntityDisclosure ? " is-expanded" : ""
      }`}
    >
      <div className="affiliate-relationship-work-current-work-main">
        <TkText as="span" tone="muted" size="supporting" strong>
          <TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate> ·{" "}
          {affiliateWorkspaceEnumLabel(t, "agendaOwners", agenda.owner)}
        </TkText>
        <TkText as="h3" size="title" strong>
          {t(`ecommerce.affiliateWorkspace.workKinds.${agenda.workKind}`, {
            defaultValue: formatAffiliateEnumLabel(agenda.workKind),
          })}
        </TkText>
        <TkText as="p" tone="secondary" size="supporting">
          {agenda.reasons
            .map((reason) => affiliateWorkspaceEnumLabel(t, "processReasons", reason))
            .join(" · ") ||
            affiliateWorkspaceEnumLabel(t, "requiredActions", agenda.requiredAction)}
        </TkText>
      </div>
      <div className="affiliate-relationship-agenda-card-controls">
        <RelationshipStatusBadge
          display={{
            primary: affiliateWorkspaceEnumLabel(t, "requiredActions", agenda.requiredAction),
            secondary: affiliateWorkspaceEnumLabel(t, "agendaSourceTypes", agenda.sourceType),
          }}
          tone={relationshipStatusTone(relationshipProcessingStatusFromAgendaOwner(agenda.owner))}
        />
        {hasEntityDisclosure ? (
          <TkDisclosureTrigger
            expanded={detailsOpen}
            onToggle={() => setDetailsOpen((open) => !open)}
            label={
              detailsOpen
                ? t("ecommerce.affiliateWorkspace.sampleApplication.hideDetails")
                : t("ecommerce.affiliateWorkspace.sampleApplication.showDetails")
            }
          />
        ) : null}
      </div>
      {detailsOpen && hasEntityDisclosure ? (
        <div className="affiliate-relationship-agenda-entity">
          {sampleState.loading && !hydratedSample ? (
            <TkInset tone="surface" dashed className="affiliate-relationship-agenda-entity-state">
              <TkText tone="muted" size="supporting">{t("common.loading")}</TkText>
            </TkInset>
          ) : null}
          {sampleState.error && !hydratedSample ? (
            <TkInset tone="danger" dashed className="affiliate-relationship-agenda-entity-state is-error" role="alert">
              <TkText tone="danger" size="supporting">{sampleState.error.message}</TkText>
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => void sampleState.refetch()}
              >
                {t("common.retry", { defaultValue: "Retry" })}
              </TkButton>
            </TkInset>
          ) : null}
          {!sampleState.loading && !sampleState.error && !hydratedSample ? (
            <TkInset tone="surface" dashed className="affiliate-relationship-agenda-entity-state">
              <TkText tone="muted" size="supporting">
                {t("ecommerce.affiliateWorkspace.sampleApplication.none")}
              </TkText>
            </TkInset>
          ) : null}
          {hydratedSample ? (
            <SampleApplicationSummaryCard
              sampleApplication={hydratedSample}
              productSummary={productSummary}
              shopId={agenda.shopId ?? hydratedSample.shopId}
              allowProductLoad
              variant="compact"
            />
          ) : null}
        </div>
      ) : null}
    </TkInset>
  );
}

/** A fact's value, or the dash a record detail shows for one that is not known. */
function factValue(value: ReactNode): ReactNode {
  return value == null || value === "" ? "—" : value;
}

function ProposalProductSummary({
  proposal,
  label,
}: {
  proposal: GQL.ActionProposal;
  label?: string;
}) {
  const productId = getProposalActionProductId(proposal);
  const product = resolveProposalProductSummary(proposal, productId);
  return (
    <ProductSummaryCard
      product={product}
      productId={productId}
      // FROZEN-LEGACY-UNTIL-REMOVAL (focusShopId): product context is one
      // shop's catalog; the removal batch derives it from the product-bearing
      // step instead of the fabricated anchor.
      shopId={proposal.focusShopId}
      label={label}
    />
  );
}

function relationshipWorkItemFromProposal(
  proposal: GQL.ActionProposal,
  workspace?: AffiliateWorkspaceStore,
): CreatorRelationshipWorkItem | null {
  const projection = relationshipProjectionSnapshot(workspace, proposal.creatorRelationshipId);
  const proposalProjection = proposalProjectionSnapshot(workspace, proposal.id);
  const hydratedProposal = hydrateAffiliateProposalProjection(proposalProjection ?? { proposal });
  const relationshipId =
    hydratedProposal.creatorRelationshipId ??
    hydratedProposal.sourceWorkBoundary?.creatorRelationshipId;
  if (!relationshipId) return null;
  const projectionCollaborations = (projection?.affiliateCollaborations ??
    []) as GQL.AffiliateCollaboration[];
  const projectionPendingProposals = (
    (projection?.actionProposals ?? []) as GQL.ActionProposal[]
  ).filter((item) => item.status === GQL.ActionProposalStatus.Pending);
  const focusCollaboration = (hydratedProposal.affiliateCollaboration ??
    projectionCollaborations.find(
      (record) => record.id === hydratedProposal.affiliateCollaborationId,
    ) ??
    projectionCollaborations[0] ??
    null) as GQL.AffiliateCollaboration | null;
  const relationship =
    projection?.creatorRelationship ?? hydratedProposal.creatorRelationship ?? null;
  const activeCollaborations = mergeById([
    ...(focusCollaboration ? [focusCollaboration] : []),
    ...projectionCollaborations,
  ]);
  const pendingProposals = mergeById([
    ...(hydratedProposal.status === GQL.ActionProposalStatus.Pending ? [hydratedProposal] : []),
    ...projectionPendingProposals,
  ]);
  return {
    relationshipId,
    // FROZEN-LEGACY-UNTIL-REMOVAL (focusShopId): CreatorRelationshipWorkItem
    // carries a single shop slot; the removal batch owns its multi-shop rule.
    shopId: hydratedProposal.focusShopId,
    creatorId: relationship?.creatorId ?? hydratedProposal.creatorId ?? null,
    creatorOpenId: hydratedProposal.creatorProfile?.creatorOpenId ?? null,
    creatorImId: hydratedProposal.creatorProfile?.creatorImId ?? null,
    processingStatus: GQL.AffiliateRelationshipProcessingStatus.StaffRequired,
    requiredAction: GQL.AffiliateRelationshipRequiredAction.NoAction,
    processReasons: [],
    lastInboundAt: relationship?.lastInboundAt ?? null,
    lastOutboundAt: relationship?.lastOutboundAt ?? null,
    nextSellerActionAt: relationship?.workSummary?.nextActionAt ?? null,
    stateUpdatedAt:
      relationship?.stateUpdatedAt ?? hydratedProposal.updatedAt ?? hydratedProposal.createdAt,
    creatorProfile: projection?.creatorProfile ?? hydratedProposal.creatorProfile ?? null,
    creatorRelation: relationship,
    activeCollaborations,
    ambiguousCollaborations: [],
    focusCollaboration,
    pendingProposals,
    focusedProposal: hydratedProposal,
    productContext:
      productContextFromProposal(hydratedProposal) ??
      productContextFromProjection(proposalProjection ?? projection),
    primarySampleApplication: projection?.sampleApplications?.[0] ?? null,
    relatedSampleApplications: projection?.sampleApplications ?? [],
    workItem: null,
  };
}

function relationshipProcessingStatusFromAgendaOwner(
  owner: GQL.AffiliateRelationshipAgendaOwner,
): GQL.AffiliateRelationshipProcessingStatus {
  if (owner === GQL.AffiliateRelationshipAgendaOwner.Agent) {
    return GQL.AffiliateRelationshipProcessingStatus.AgentRequired;
  }
  if (owner === GQL.AffiliateRelationshipAgendaOwner.Staff) {
    return GQL.AffiliateRelationshipProcessingStatus.StaffRequired;
  }
  return GQL.AffiliateRelationshipProcessingStatus.ExternalWaiting;
}

// The agenda cannot see PENDING proposals (its builder loads only
// REVISION_REQUESTED ones), so an item stays AGENT-owned after the Agent has
// produced its proposal; with one pending, the decision waits on staff.
// Mirrors the backend's reconcileProcessingStatusWithOpenProposal.
export function reconcileAgendaProcessingStatusWithPendingProposals(
  status: GQL.AffiliateRelationshipProcessingStatus,
  hasPendingProposals: boolean,
): GQL.AffiliateRelationshipProcessingStatus {
  if (hasPendingProposals && status === GQL.AffiliateRelationshipProcessingStatus.AgentRequired) {
    return GQL.AffiliateRelationshipProcessingStatus.StaffRequired;
  }
  return status;
}

function relationshipDetailFromProfile(
  profile: GQL.AffiliateCreatorIdentity,
): CreatorRelationshipDetailItem {
  return {
    creatorId: profile.id,
    creatorProfile: profile,
    creatorRelation: null,
    shopState: null,
    managementItem: null,
    workItems: [],
  };
}

function relationshipDetailFromWorkItem(
  item: CreatorRelationshipWorkItem,
): CreatorRelationshipDetailItem {
  return {
    creatorId: item.creatorProfile?.id ?? item.creatorId ?? item.creatorRelation?.creatorId ?? "",
    creatorProfile: item.creatorProfile ?? null,
    creatorRelation: item.creatorRelation ?? null,
    shopState:
      item.creatorRelation?.shopStates?.find((state) => state.shopId === item.shopId) ?? null,
    managementItem: null,
    workItems: [item],
  };
}

function relationshipDetailFromManagementItem(
  item: AffiliateCreatorManagementItem,
  workItems: CreatorRelationshipWorkItem[] = [],
): CreatorRelationshipDetailItem {
  return {
    creatorId: item.creatorId,
    creatorProfile: item.creatorProfile ?? null,
    creatorRelation: item.creatorRelation ?? null,
    shopState: item.shopState ?? null,
    managementItem: item,
    workItems,
  };
}

function productContextFromProposal(
  proposal: GQL.ActionProposal,
): GQL.AffiliateWorkProductContext | null {
  const productId =
    proposal.affiliateCollaboration?.productIds[0] ?? getProposalActionProductId(proposal);
  if (!productId) return null;
  return {
    productId,
    title: proposal.productSummary?.title ?? null,
    imageUrl: proposal.productSummary?.coverImage ?? null,
    source: proposal.affiliateCollaboration?.productIds[0] ? "collaboration" : "proposal",
  } as GQL.AffiliateWorkProductContext;
}

function productSummaryFromWorkContext(
  context: GQL.AffiliateWorkProductContext | null | undefined,
): GQL.EcomProductSummary | null {
  if (!context?.productId) return null;
  return {
    productId: context.productId,
    title: context.title ?? null,
    coverImage: context.imageUrl ?? null,
    status: null,
    priceMin: null,
    priceMax: null,
    skus: [],
  } as GQL.EcomProductSummary;
}

function affiliateWorkspaceEnumLabel(
  t: ReturnType<typeof useTranslation>["t"],
  group: "agendaOwners" | "agendaSourceTypes" | "processReasons" | "requiredActions" | "workKinds",
  value: string,
): string {
  return t(`ecommerce.affiliateWorkspace.${group}.${value}`, {
    defaultValue: formatAffiliateEnumLabel(value),
  });
}

function relationshipStatusTone(
  status: GQL.AffiliateRelationshipProcessingStatus,
): CollaborationWorkViewModel["badgeTone"] {
  if (status === GQL.AffiliateRelationshipProcessingStatus.AgentRequired) return "attention";
  if (status === GQL.AffiliateRelationshipProcessingStatus.StaffRequired) return "blocked";
  if (status === GQL.AffiliateRelationshipProcessingStatus.ExternalWaiting) return "waiting";
  return "done";
}

function CreatorName({ name, onOpen }: { name: string; onOpen?: () => void }) {
  const { t } = useTranslation();
  function openCreator(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    onOpen?.();
  }

  return (
    <TkRecordName
      className="affiliate-creator-name"
      title={onOpen ? t("ecommerce.affiliateWorkspace.openCreatorDetail") : name}
      onClick={openCreator}
      disabled={!onOpen}
    >
      {name}
    </TkRecordName>
  );
}

function CreatorAvatarImage({
  avatarUrl,
  className,
  fallbackClassName,
  name,
  onOpen,
  round,
}: {
  avatarUrl?: string | null;
  /** Layout hook of the avatar (the image, or the circle when `round` is set). */
  className?: string;
  fallbackClassName?: string;
  name: string;
  onOpen?: () => void;
  /** Draw the creator as a `TkRoundAvatar` of this size instead of the class-contract picture. */
  round?: "sm" | "md";
}) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  const initial = name.trim().slice(0, 1).toUpperCase() || "?";
  const handleImageError = useCallback(() => setFailed(true), []);
  const openLabel = t("ecommerce.affiliateWorkspace.openCreatorDetail");

  useEffect(() => {
    setFailed(false);
  }, [avatarUrl]);

  const image =
    avatarUrl && !failed ? (
      <RemoteMediaImage
        alt=""
        cachePolicy="force"
        className={round ? undefined : className}
        loading="lazy"
        onImageError={handleImageError}
        sourceUrl={avatarUrl}
      />
    ) : null;

  if (round) {
    return (
      <TkRoundAvatar
        name={name}
        size={round}
        className={className}
        onErrorCapture={handleImageError}
        onOpen={onOpen}
        openLabel={openLabel}
      >
        {image}
      </TkRoundAvatar>
    );
  }

  const avatar = image ? (
    <span className="affiliate-avatar-image-guard" onErrorCapture={handleImageError}>
      {image}
    </span>
  ) : (
    <div className={`${className ?? ""} ${fallbackClassName ?? ""}`.trim()} aria-hidden="true">
      {initial}
    </div>
  );

  if (!onOpen) return avatar;

  return (
    <TkTooltip
      label={openLabel}
      trigger={(tipProps) => (
        <button
          {...tipProps}
          className="tk-v1-avatar-button affiliate-creator-avatar-button"
          type="button"
          aria-label={openLabel}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onOpen();
          }}
        >
          {avatar}
        </button>
      )}
    />
  );
}

function CreatorContactPanel({
  relationshipId,
  canEdit,
}: {
  relationshipId: string;
  canEdit: boolean;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { data, loading, error, refetch } = useQuery<
    { affiliateCreatorContactState: GQL.AffiliateCreatorContactStatePayload },
    { input: GQL.AffiliateCreatorContactStateInput }
  >(AFFILIATE_CREATOR_CONTACT_STATE_QUERY, {
    variables: { input: { creatorRelationshipId: relationshipId } },
    fetchPolicy: "cache-and-network",
  });
  const [email, setEmail] = useState("");
  const [whatsApp, setWhatsApp] = useState("");
  const [saveEmail, saveEmailState] = useMutation<
    { setAffiliateCreatorEmail: GQL.AffiliateCreatorRelationship },
    { input: GQL.SetCreatorEmailContactInput }
  >(SET_AFFILIATE_CREATOR_EMAIL_MUTATION);
  const [saveWhatsApp, saveWhatsAppState] = useMutation<
    { setAffiliateCreatorWhatsApp: GQL.SetCreatorWhatsAppContactPayload },
    { input: GQL.SetCreatorWhatsAppContactInput }
  >(SET_AFFILIATE_CREATOR_WHATSAPP_MUTATION);
  const contactState = data?.affiliateCreatorContactState;
  const emailContact = contactState?.channelContacts.find(
    (contact) => contact.channel === GQL.AffiliateMessageChannel.Email,
  );
  const whatsAppContact = contactState?.channelContacts.find(
    (contact) => contact.channel === GQL.AffiliateMessageChannel.Whatsapp,
  );

  useEffect(() => {
    setEmail(emailContact?.creatorEmail ?? "");
    setWhatsApp(whatsAppContact?.creatorPhone ?? "");
  }, [emailContact?.creatorEmail, whatsAppContact?.creatorPhone]);

  async function updateEmail(): Promise<void> {
    const nextEmail = email.trim();
    if (!nextEmail || saveEmailState.loading) return;
    try {
      await saveEmail({
        variables: { input: { creatorRelationshipId: relationshipId, email: nextEmail } },
      });
      await refetch();
      showToast(t("ecommerce.affiliateTeam.saved"), "success");
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error ? mutationError.message : t("ecommerce.updateFailed"),
        "error",
      );
    }
  }

  async function updateWhatsApp(): Promise<void> {
    const creatorPhone = whatsApp.trim();
    if (!creatorPhone || saveWhatsAppState.loading) return;
    try {
      await saveWhatsApp({
        variables: {
          input: { creatorRelationshipId: relationshipId, creatorPhone },
        },
      });
      await refetch();
      showToast(t("ecommerce.affiliateTeam.saved"), "success");
    } catch (mutationError) {
      showToast(
        mutationError instanceof Error ? mutationError.message : t("ecommerce.updateFailed"),
        "error",
      );
    }
  }

  return (
    <TkInset as="section" tone="subtle" padding="md" className="affiliate-relationship-work-side-card affiliate-creator-contact-panel">
      <div className="affiliate-relationship-work-side-card-head">
        <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipContacts")}</TkText>
        {loading ? <small>{t("common.loading")}</small> : null}
      </div>
      {error ? (
        <TkButton
          variant="link"
          size="sm"
          className="affiliate-inline-link-button"
          onClick={() => void refetch()}
        >
          {t("common.retry", { defaultValue: "Retry" })}
        </TkButton>
      ) : (
        <>
          <div className="affiliate-creator-contact-field">
              <TkField
                label={t("auth.email")}
                type="email"
                value={email}
                placeholder="creator@example.com"
                onChange={(event) => setEmail(event.target.value)}
              />
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                disabled={!canEdit || !email.trim() || saveEmailState.loading}
                onClick={() => void updateEmail()}
              >
                {t("common.save")}
              </TkButton>
          </div>
          <div className="affiliate-creator-contact-field">
              <TkField
                label="WhatsApp"
                value={whatsApp}
                placeholder="+1 555 000 0000"
                onChange={(event) => setWhatsApp(event.target.value)}
              />
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                disabled={!canEdit || !whatsApp.trim() || saveWhatsAppState.loading}
                onClick={() => void updateWhatsApp()}
              >
                {t("common.save")}
              </TkButton>
          </div>
          <TkCluster>
            <TkBadge tone={contactState?.hasUsableEmailContact ? "success" : "neutral"}>
              {t("auth.email")} ·{" "}
              {contactState?.hasUsableEmailContact ? t("common.yes") : t("common.no")}
            </TkBadge>
            <TkBadge tone={contactState?.hasUsableWhatsAppContact ? "success" : "neutral"}>
              WhatsApp · {contactState?.hasUsableWhatsAppContact ? t("common.yes") : t("common.no")}
            </TkBadge>
          </TkCluster>
        </>
      )}
    </TkInset>
  );
}

export function CreatorRelationshipDetailModal(
  props: ComponentProps<typeof CreatorRelationshipDetailContent>,
) {
  const id =
    props.relationshipId ??
    props.item?.creatorRelation?.id ??
    props.item?.workItems?.[0]?.relationshipId ??
    "";
  // A different Creator starts with global scope and cannot inherit drafts or page cursors.
  return <CreatorRelationshipDetailContent key={id} {...props} />;
}

/**
 * Why the seller UID cannot be edited, as an i18n key, or null when it can (or the detail is still loading).
 * A business developer looking at a public, unprotected creator can claim it first; everyone else is told who may edit.
 */
export function creatorSellerUidLockedHintKey(input: {
  detailLoaded: boolean;
  canEdit: boolean;
  viewerIsBusinessDeveloper: boolean;
  hasOwner: boolean;
  isProtected: boolean;
}): string | null {
  if (!input.detailLoaded || input.canEdit) return null;
  if (input.viewerIsBusinessDeveloper && !input.hasOwner && !input.isProtected) {
    return "ecommerce.affiliateWorkspace.sellerProvidedUidClaimFirst";
  }
  return "ecommerce.affiliateWorkspace.sellerProvidedUidOwnerOnly";
}

const CreatorRelationshipDetailContent = observer(function CreatorRelationshipDetailContent({
  item,
  relationshipId: relationshipIdOverride,
  selectedShopId,
  initialTab = "overview",
  replyToLifecycleEventId,
  hasPendingProposal = false,
  businessDeveloperOnly,
  onWorkbenchEntityChanged,
  onDecideProposal,
  onClose,
}: {
  item?: CreatorRelationshipDetailItem;
  relationshipId?: string;
  selectedShopId: string;
  /**
   * The viewer works in the business developer (BD) workspace only (ADR 085):
   * the Creator's owning BD is shown, not reassigned, and the shared tag
   * catalog is used, not redefined. Derived once by the page shell.
   */
  businessDeveloperOnly: boolean;
  initialTab?: AffiliateCreatorDetailTab;
  replyToLifecycleEventId?: string;
  hasPendingProposal?: boolean;
  onWorkbenchEntityChanged?: () => void;
  onDecideProposal?: (
    proposal: GQL.ActionProposal,
    status: GQL.ActionProposalStatus,
    note?: string,
    sampleReviewOverride?: GQL.ActionProposalSampleReviewOverrideInput,
  ) => Promise<boolean>;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const affiliateWorkspace = entityStore.affiliateWorkspace;
  // Staff logins (ADR-112): a region admin reads fewer tabs, and neither kind reads the BD roster.
  const access = useAffiliateAccess();
  const staffAccess = access.kind === "STAFF";
  const staffDirectory = useAffiliateStaffDirectory(access);
  const [activeTab, setActiveTab] = useState<AffiliateCreatorDetailTab>(() =>
    affiliateAccessCreatorTab(access, initialTab),
  );
  const [scopeShopId, setScopeShopId] = useState("");
  const [pendingScopeShopId, setPendingScopeShopId] = useState<string | null>(null);
  const [contextInspectorOpen, setContextInspectorOpen] = useState(() =>
    typeof window === "undefined" || typeof window.matchMedia !== "function"
      ? true
      : window.matchMedia("(min-width: 1081px)").matches,
  );
  const [contextInspectorSection, setContextInspectorSection] = useState<
    "overview" | "contacts" | "management"
  >("overview");
  // Summary/counts stay available from relationshipDetail; each collection belongs
  // to its visible tab. Do not refetch skipped queries from background events.
  const managementVisible = contextInspectorOpen && contextInspectorSection === "management";
  const profileVisible = activeTab === "profile";
  const samplesVisible = activeTab === "samples";
  const platformVisible = activeTab === "platform";
  const proposalsVisible = activeTab === "overview";
  const timelineVisible = activeTab === "activity" || (managementVisible && !scopeShopId);
  const globalManagementTimelineVisible = managementVisible && Boolean(scopeShopId);
  // Decisions can finish after the operator switches tabs.
  const visibleQueriesRef = useRef({ samplesVisible, proposalsVisible, timelineVisible });
  useLayoutEffect(() => {
    visibleQueriesRef.current = { samplesVisible, proposalsVisible, timelineVisible };
  }, [samplesVisible, proposalsVisible, timelineVisible]);
  const [proposalHistoryOpen, setProposalHistoryOpen] = useState(false);
  const [decidingProposalId, setDecidingProposalId] = useState<string | null>(null);
  const tabPanelRef = useRef<HTMLDivElement>(null);
  const [composerText, setComposerText] = useState("");
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const composerFileInputRef = useRef<HTMLInputElement | null>(null);
  const [composerChannel, setComposerChannel] = useState<"AUTO" | GQL.AffiliateMessageChannel>(
    "AUTO",
  );
  const [composerShopId, setComposerShopId] = useState(selectedShopId);
  const [composerContactId, setComposerContactId] = useState("");
  const [composerSubject, setComposerSubject] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [sendingInvitation, setSendingInvitation] = useState(false);
  const messageSendInFlightRef = useRef(false);
  const messageSendAttemptRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const messageHistoryRefreshRevisionRef = useRef(0);
  const messageHistoryRefreshInFlightRef = useRef(false);
  const messageHistoryMountedRef = useRef(true);
  useEffect(() => {
    messageHistoryMountedRef.current = true;
    return () => { messageHistoryMountedRef.current = false; };
  }, []);
  const [messageHistorySync, setMessageHistorySync] = useState<"refreshing" | "failed" | null>(
    null,
  );
  const [messageSendError, setMessageSendError] = useState<string | null>(null);
  const [markingConversationHandled, setMarkingConversationHandled] = useState(false);
  const [pendingReplyToLifecycleEventId, setPendingReplyToLifecycleEventId] =
    useState(replyToLifecycleEventId);
  const [sampleReviewCommand, setSampleReviewCommand] = useState<{
    sampleApplicationRecordId: string;
    creatorRelationshipId: string;
    projectionRevision: number;
    reviewDispositionRevision: number;
    kind: "APPROVE" | "PLATFORM_REJECT" | "SOFT_REJECT" | "REOPEN";
  } | null>(null);
  const [sampleRejectReason, setSampleRejectReason] = useState<GQL.AffiliateSampleRejectReason>(
    GQL.AffiliateSampleRejectReason.NotMatch,
  );
  const [sampleRejectExplanation, setSampleRejectExplanation] = useState("");
  const [sampleReviewNote, setSampleReviewNote] = useState("");
  const sampleIgnore = useAffiliateSampleIgnore(sampleReviewCommand?.sampleApplicationRecordId);
  const conversationViewportRef = useRef<HTMLDivElement | null>(null);
  const conversationAutoScrollPendingRef = useRef(true);
  const conversationScrollRelationshipRef = useRef<string | null>(null);
  const conversationOlderRequestsRef = useRef(new Set<string>());
  const activityBottomRef = useRef<HTMLDivElement | null>(null);
  const activityLoadedOlderRef = useRef(false);
  const activityInitialScopeRef = useRef<string | null>(null);
  const fallbackProfile = item?.creatorProfile ?? null;
  const management = item?.managementItem ?? null;
  const relationshipId =
    relationshipIdOverride ??
    item?.creatorRelation?.id ??
    item?.workItems?.[0]?.relationshipId ??
    null;
  useEffect(() => {
    setActiveTab(affiliateAccessCreatorTab(access, initialTab));
    setScopeShopId("");
    setPendingScopeShopId(null);
    setContextInspectorSection("overview");
    setProposalHistoryOpen(false);
    setDecidingProposalId(null);
  }, [access, initialTab, relationshipId]);
  useEffect(() => {
    setPendingReplyToLifecycleEventId(replyToLifecycleEventId);
  }, [relationshipId, replyToLifecycleEventId]);
  useEffect(() => {
    setMessageSendError(null);
  }, [relationshipId, composerShopId, composerChannel, composerContactId]);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const desktopInspector = window.matchMedia("(min-width: 1081px)");
    const syncInspectorWithViewport = () => setContextInspectorOpen(desktopInspector.matches);
    syncInspectorWithViewport();
    desktopInspector.addEventListener("change", syncInspectorWithViewport);
    return () => desktopInspector.removeEventListener("change", syncInspectorWithViewport);
  }, []);
  useEffect(() => {
    tabPanelRef.current?.scrollTo({ top: 0, left: 0 });
  }, [activeTab]);
  const {
    data: relationshipDetailData,
    loading: relationshipDetailLoading,
    error: relationshipDetailError,
    refetch: refetchRelationshipDetail,
  } = useQuery<
    { affiliateCreatorRelationshipDetail: GQL.AffiliateCreatorRelationshipDetailPayload },
    { input: GQL.AffiliateCreatorRelationshipDetailInput }
  >(AFFILIATE_CREATOR_RELATIONSHIP_DETAIL_QUERY, {
    variables: { input: { creatorRelationshipId: relationshipId ?? "" } },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId,
  });
  const relationshipDetail = relationshipDetailData?.affiliateCreatorRelationshipDetail ?? null;
  const canEditCreatorConfiguration = relationshipDetail?.viewerCanEditCreatorConfiguration === true;
  const canPerformDailyOperations = relationshipDetail?.viewerCanPerformDailyOperations === true;
  const relationship = relationshipDetail?.creatorRelationship ?? item?.creatorRelation ?? null;
  const effectiveComposerChannel = composerChannel === "AUTO"
    ? relationship?.lastInboundChannel ?? GQL.AffiliateMessageChannel.PlatformChat : composerChannel;
  const composerUsesShop = effectiveComposerChannel === GQL.AffiliateMessageChannel.PlatformChat;
  const { data: composerContactData, loading: composerContactsLoading, error: composerContactsError, refetch: refetchComposerContacts } = useQuery<
    { affiliateCreatorContactState: GQL.AffiliateCreatorContactStatePayload },
    { input: GQL.AffiliateCreatorContactStateInput }
  >(AFFILIATE_CREATOR_CONTACT_STATE_QUERY, {
    variables: { input: { creatorRelationshipId: relationshipId ?? "" } },
    skip: !relationshipId || activeTab !== "conversation" || !canPerformDailyOperations || composerUsesShop,
    fetchPolicy: "cache-and-network",
  });
  const composerContactState = composerContactData?.affiliateCreatorContactState;
  const composerAccountOptions = affiliateMessageAccountOptions(composerContactState, effectiveComposerChannel, Boolean(relationship?.businessDeveloperId));
  const preferredComposerAccountId = effectiveComposerChannel === GQL.AffiliateMessageChannel.Whatsapp
    ? composerContactState?.preferredWhatsAppAccount?.id : composerContactState?.preferredEmailAccount?.id;
  const effectiveComposerContactId = composerAccountOptions.some(option => option.value === composerContactId) ? composerContactId
    : pendingReplyToLifecycleEventId ? composerAccountOptions[0]?.value ?? ""
      : composerAccountOptions.find(option => option.accountBindingId === preferredComposerAccountId)?.value
        ?? (composerAccountOptions.length === 1 ? composerAccountOptions[0].value : "");
  const composerRouteReady = composerUsesShop
    ? Boolean(composerShopId && (!scopeShopId || composerShopId === scopeShopId))
    : Boolean(effectiveComposerContactId && !composerContactsLoading && !composerContactsError);
  useEffect(() => { setComposerContactId(""); setComposerChannel("AUTO"); setComposerSubject(""); }, [relationshipId]);
  const [sellerUidEditing, setSellerUidEditing] = useState(false);
  const [sellerUidDraft, setSellerUidDraft] = useState(relationship?.sellerProvidedUid ?? "");
  const [sellerNoteEditing, setSellerNoteEditing] = useState(false);
  const [sellerNoteDraft, setSellerNoteDraft] = useState(relationship?.sellerNote ?? "");
  useEffect(() => {
    setSellerUidEditing(false);
    setSellerUidDraft(relationship?.sellerProvidedUid ?? "");
    setSellerNoteEditing(false);
    setSellerNoteDraft(relationship?.sellerNote ?? "");
  }, [relationshipId, relationship?.sellerProvidedUid, relationship?.sellerNote]);
  const cooperationProgressTier = scopeShopId
    ? relationship?.shopStates.find((state) => state.shopId === scopeShopId)?.sampleTier
    : (relationship?.highestSampleTier ??
      highestCreatorSampleTier(
        (relationship?.shopStates ?? (item?.shopState ? [item.shopState] : [])).map(
          (state) => state.sampleTier,
        ),
      ));
  const {
    data: creatorProfileData,
    loading: creatorProfileLoading,
    refetch: refetchCreatorProfile,
  } = useQuery<
    { affiliateCreatorProfile: GQL.AffiliateCreatorProfilePayload },
    { input: GQL.AffiliateCreatorProfileInput }
  >(AFFILIATE_CREATOR_PROFILE_QUERY, {
    variables: {
      input: {
        creatorRelationshipId: relationshipId ?? "",
        preferredShopId: selectedShopId || undefined,
      },
    },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId || !profileVisible,
  });
  const authoritativeProfile = creatorProfileData?.affiliateCreatorProfile ?? null;
  const profile = authoritativeProfile?.creator ?? relationshipDetail?.creator ?? fallbackProfile;
  const name = profile
    ? creatorPrimaryName(profile, t("ecommerce.affiliateWorkspace.unknownCreator"))
    : (item?.creatorId ?? "");
  const handle = profile ? creatorTikTokHandle(profile) : null;
  const platformId = profile ? creatorPlatformIdentity(profile) : null;
  const performance =
    authoritativeProfile?.performance ??
    relationshipDetail?.performance ??
    management?.creatorPerformance ??
    (profile ? latestCreatorPerformance(profile) : null);
  const marketplaceBio = profile?.bioDescription?.trim() || null;
  const blocked = Boolean(relationship?.blocked);
  const rawShopStates = relationship?.shopStates ?? (item?.shopState ? [item.shopState] : []);
  const relationshipShopName = (shopId: string): ShopDisplayLabel => {
    const shop = entityStore.shops.find((candidate) => candidate.id === shopId);
    return shopDisplayLabel(
      { alias: shop?.alias, shopName: shop?.shopName },
      t("ecommerce.affiliateWorkspace.sampleDecisionBundle.unknownShop"),
    );
  };
  const [relationshipOwnerId, setRelationshipOwnerId] = useState(
    relationship?.businessDeveloperId ?? "",
  );
  const [pendingOwnershipConfirmation, setPendingOwnershipConfirmation] = useState<
    { kind: "OWNER"; nextOwnerId: string } | { kind: "PROTECTION" } | null
  >(null);
  useEffect(() => {
    setRelationshipOwnerId(relationship?.businessDeveloperId ?? "");
  }, [relationship?.businessDeveloperId]);
  const relationshipProtection = relationshipDetail?.protection ?? null;
  // The disabled "Add UID" button says why: the tag carries the tip, because a disabled button gets no hover.
  const sellerUidLockedHintKey = creatorSellerUidLockedHintKey({
    detailLoaded: relationshipDetail != null,
    canEdit: canEditCreatorConfiguration,
    viewerIsBusinessDeveloper: businessDeveloperOnly,
    hasOwner: Boolean(relationshipOwnerId),
    isProtected: relationshipProtection != null,
  });
  const sellerUidLockedHint = sellerUidLockedHintKey ? t(sellerUidLockedHintKey) : undefined;
  const { data: developerData } = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId || !managementVisible || staffAccess,
  });
  useEffect(() => {
    if (developerData)
      affiliateWorkspace.replaceAffiliateBusinessDevelopers(
        developerData.affiliateBusinessDevelopers,
      );
  }, [affiliateWorkspace, developerData]);
  const [assignDeveloper, assignDeveloperState] = useMutation(
    ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
  );
  const [updateSellerMetadata, updateSellerMetadataState] = useMutation(
    UPDATE_AFFILIATE_CREATOR_RELATIONSHIP_SELLER_METADATA_MUTATION,
  );
  const [protectRelationship, protectRelationshipState] = useMutation(
    PROTECT_AFFILIATE_CREATOR_RELATIONSHIP_MUTATION,
  );
  const [removeRelationshipProtection, removeRelationshipProtectionState] = useMutation(
    REMOVE_AFFILIATE_CREATOR_RELATIONSHIP_PROTECTION_MUTATION,
  );
  // Offer only developers whose shop access covers at least one of this
  // Creator's shops (ADR-110); the backend refuses any other assignment. The
  // current owner stays listed even if it is now out of scope, so the select
  // can still show it, but it is flagged.
  const regionByShopId = new Map(
    entityStore.shops.map((shop) => [shop.id, shop.region ?? null] as const),
  );
  const creatorShopIds = rawShopStates.map((state) => state.shopId);
  // Staff allocate with ALLOCATE; the picker lists only the BDs they may name for
  // this Creator and the Backend refuses a Creator outside their reach (ADR-113).
  const canAllocateCreator = access.canAllocate && Boolean(relationshipId);
  const ownerOptions = ownerAssignmentCandidates<
    (typeof affiliateWorkspace.businessDevelopers)[number]
  >(
    affiliateWorkspace.businessDevelopers,
    creatorShopIds,
    regionByShopId,
    relationshipOwnerId,
  ).map(({ developer, covered }) => ({
    value: developer.id,
    label: developer.displayName,
    searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
    ...(covered
      ? {}
      : {
          badge: t("ecommerce.affiliateTeam.ownerOutOfShopScopeBadge"),
          badgeTone: "warning" as const,
        }),
  }));
  const relationshipOwner = relationshipOwnerId
    ? (affiliateWorkspace.getBusinessDeveloper(relationshipOwnerId) ??
      (relationshipDetail?.businessDeveloper?.id === relationshipOwnerId
        ? relationshipDetail.businessDeveloper
        : null))
    : null;
  // A staff login never loads the BD roster, so it names the owner from its own directory.
  const staffOwnerName = staffAccess
    ? mergeAffiliateStaffDevelopers(
        staffDirectory.teamDevelopers,
        staffDirectory.regionDevelopers,
      ).find((developer) => developer.id === relationshipOwnerId)?.displayName
    : undefined;
  const effectiveAiLabel = relationshipProtection
    ? t("ecommerce.affiliateWorkspace.relationshipProtected")
    : relationshipOwner?.agentAssistanceMode === GQL.AffiliateAgentAssistanceMode.HumanOnly
      ? t("ecommerce.affiliateTeam.humanOnly")
      : t("ecommerce.affiliateTeam.aiAssisted");
  const ownershipBusy =
    assignDeveloperState.loading ||
    protectRelationshipState.loading ||
    removeRelationshipProtectionState.loading;
  const includedShopIds =
    relationshipDetail?.includedShopIds ?? rawShopStates.map((state) => state.shopId);
  const allShopActivitySummaries =
    relationshipDetail?.shopActivitySummaries ??
    includedShopIds.map((shopId) => ({
      shopId,
      lastContactedAt:
        rawShopStates.find((state) => state.shopId === shopId)?.lastContactedAt ?? null,
      lastBusinessActivityAt: null,
      agendaItemCount: 0,
      sampleApplicationCount: 0,
      platformCollaborationCount: 0,
      pendingProposalCount: 0,
      contentCount: 0,
    }));
  const shopActivitySummaries = allShopActivitySummaries.filter((summary) =>
    matchesCreatorShop(summary.shopId, scopeShopId),
  );
  const scopedShopSummary = scopeShopId ? shopActivitySummaries[0] : null;
  // Store summaries are TOTAL counts, not active-only counts. Keep labels consistent in both views.
  const scopedSampleCount = scopeShopId
    ? scopedShopSummary?.sampleApplicationCount
    : relationshipDetail?.counts.sampleApplicationCount;
  const scopedContentCount = scopeShopId
    ? scopedShopSummary?.contentCount
    : relationshipDetail?.counts.contentCount;
  const scopedCollaborationCount = scopeShopId
    ? scopedShopSummary?.platformCollaborationCount
    : relationshipDetail?.counts.platformCollaborationCount;
  const scopedPendingProposalCount = scopeShopId
    ? scopedShopSummary?.pendingProposalCount
    : relationshipDetail?.counts.pendingProposalCount;
  const scopedLastContactedAt = scopeShopId
    ? scopedShopSummary?.lastContactedAt
    : relationshipDetail?.lastContactedAt;
  const scopedLastBusinessActivityAt = scopeShopId
    ? scopedShopSummary?.lastBusinessActivityAt
    : relationshipDetail?.lastBusinessActivityAt;
  const {
    messages: conversationMessages,
    loading: conversationLoading,
    error: conversationError,
    refetch: refetchConversationMessages,
    hasOlder: canLoadOlderConversation,
    loadOlder: fetchOlderScopeMessages,
  } = useCreatorScopeConversation(relationshipId, scopeShopId, activeTab === "conversation");
  const scopeKey = `${relationshipId ?? ""}:${scopeShopId}`;
  const composerTranslationRoute = JSON.stringify(["affiliate", relationshipId, effectiveComposerChannel,
    composerUsesShop ? composerShopId : effectiveComposerContactId]);
  const composerTranslationSession = JSON.stringify([translationIdentity(entityStore.currentUser), composerTranslationRoute, scopeKey, pendingReplyToLifecycleEventId]);
  const composerTranslationSessionRef = useRef(composerTranslationSession);
  useLayoutEffect(() => { composerTranslationSessionRef.current = composerTranslationSession; }, [composerTranslationSession]);
  const translationEvidence = creatorLanguageSamples(conversationMessages, effectiveComposerChannel, composerShopId);
  const translation = useMessageTranslation({
    routeKey: composerTranslationRoute, contextKey: JSON.stringify([scopeKey, pendingReplyToLifecycleEventId]),
    draftFingerprint: () => JSON.stringify([composerText, composerSubject, attachmentDrafts.items.map(item => [item.id, item.value?.inline])]), text: composerText, ...translationEvidence,
    fallbackLanguage: siteLanguage(composerUsesShop
      ? entityStore.shops.find(shop => shop.id === composerShopId)?.region
      : authoritativeProfile?.market ?? performance?.market ?? management?.market),
    disabled: !canPerformDailyOperations || !composerRouteReady || sendingMessage || sendingInvitation || markingConversationHandled,
    send: text => submitComposerMessage(text),
  });
  const attachmentDrafts = useMessageAttachmentDrafts<StagedAffiliateAttachment>({
    scopeKey: `${translationIdentity(entityStore.currentUser)}:${scopeKey}`,
    allowFiles: true,
    disabled: !canPerformDailyOperations || sendingMessage || sendingInvitation || translation.locked,
    stage: async (file, signal) => {
      if (!relationshipId) throw new Error("Creator relationship is required");
      const uploadId = await uploadFileInChunks({
        file, purpose: "AFFILIATE_DRAFT_ATTACHMENT", signal,
      });
      const payload = await cloudFetchJson<StagedAffiliateAttachment>(
        CLOUD_REST["ecommerce.affiliateDraftAttachmentFromUpload"].path, {
          method: "POST", signal,
          body: JSON.stringify({ creatorRelationshipId: relationshipId, uploadId, source: "HUMAN_UPLOAD" }),
        },
      );
      return { ...payload, inline: false };
    },
    onError: message => showToast(message, "error"),
  });
  const uploadingAttachments = attachmentDrafts.uploading;
  const stagedAttachments = attachmentDrafts.items.flatMap(item => item.value ? [item.value] : []);
  const tooManyMessageParts = stagedAttachments.length + (composerText.trim() ? 1 : 0) > 10;
  const activeScopeKeyRef = useRef(scopeKey);
  useLayoutEffect(() => {
    activeScopeKeyRef.current = scopeKey;
  }, [scopeKey]);
  useEffect(() => {
    if (scopeShopId) {
      setComposerShopId(scopeShopId);
    } else if (includedShopIds.length === 1) {
      setComposerShopId(includedShopIds[0]);
    } else if (!includedShopIds.includes(composerShopId)) {
      setComposerShopId(includedShopIds.includes(selectedShopId) ? selectedShopId : "");
    }
  }, [composerShopId, includedShopIds, selectedShopId, scopeShopId]);

  function applyScope(nextShopId: string): void {
    setPendingScopeShopId(null);
    setScopeShopId(nextShopId);
    setComposerShopId(
      nextShopId || (includedShopIds.includes(selectedShopId) ? selectedShopId : ""),
    );
    setComposerText("");
    setComposerSubject("");
    attachmentDrafts.clear();
    setComposerChannel("AUTO");
    setComposerContactId("");
    setPendingReplyToLifecycleEventId(undefined);
    setSampleReviewCommand(null);
    setProposalHistoryOpen(false);
    conversationAutoScrollPendingRef.current = true;
    activityLoadedOlderRef.current = false;
    tabPanelRef.current?.scrollTo({ top: 0, left: 0 });
  }
  function changeScope(nextShopId: string): void {
    if (
      nextShopId === scopeShopId || translation.locked ||
      sendingMessage || sendingInvitation ||
      uploadingAttachments ||
      decidingProposalId ||
      reviewSampleState.loading ||
      reopenSampleState.loading ||
      sampleIgnore.busy ||
      (nextShopId && !includedShopIds.includes(nextShopId))
    )
      return;
    if (composerText.trim() || composerSubject.trim() || attachmentDrafts.items.length) {
      setPendingScopeShopId(nextShopId);
    } else applyScope(nextShopId);
  }
  const [sendAffiliateCreatorMessage] = useMutation<
    { sendAffiliateCreatorMessage: GQL.SendAffiliateCreatorMessagePayload },
    { input: GQL.SendAffiliateCreatorMessageInput }
  >(SEND_AFFILIATE_CREATOR_MESSAGE_MUTATION);
  const [markAffiliateConversationHandled] = useMutation<
    { markAffiliateConversationHandled: boolean },
    { input: GQL.MarkAffiliateConversationHandledInput }
  >(MARK_AFFILIATE_CONVERSATION_HANDLED_MUTATION);
  const [reviewAffiliateSampleApplication, reviewSampleState] = useMutation<
    { reviewAffiliateSampleApplication: GQL.AffiliateWorkbenchSampleRow },
    { input: GQL.ReviewAffiliateSampleApplicationInput }
  >(REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION);
  const [reopenSoftRejectedAffiliateSampleApplication, reopenSampleState] = useMutation<
    { reopenSoftRejectedAffiliateSampleApplication: GQL.AffiliateWorkbenchSampleRow },
    { input: GQL.ReopenSoftRejectedAffiliateSampleApplicationInput }
  >(REOPEN_SOFT_REJECTED_AFFILIATE_SAMPLE_APPLICATION_MUTATION);
  const detailEntityInput: GQL.AffiliateRelationshipEntityPageInput = {
    creatorRelationshipId: relationshipId ?? "",
    shopId: scopeShopId || null,
    limit: 25,
  };
  const sampleQuery = useAffiliateLoadedQuery<
    GQL.SampleApplicationRecord,
    GQL.AffiliateRelationshipSampleApplicationPage,
    GQL.AffiliateRelationshipEntityPageInput,
    "affiliateRelationshipSampleApplications"
  >(AFFILIATE_RELATIONSHIP_SAMPLE_APPLICATIONS_QUERY, {
    field: "affiliateRelationshipSampleApplications",
    input: detailEntityInput,
    queryKey: `${scopeKey}:samples`,
    enabled: Boolean(relationshipId) && samplesVisible,
    rowKey: (sample: GQL.SampleApplicationRecord) => sample.id,
    mergePages: mergeSampleDetailPages,
  });
  const platformQuery = useAffiliateLoadedQuery<
    GQL.AffiliateRelationshipPlatformCollaborationItem,
    GQL.AffiliateRelationshipPlatformCollaborationPage,
    GQL.AffiliateRelationshipEntityPageInput,
    "affiliateRelationshipPlatformCollaborations"
  >(AFFILIATE_RELATIONSHIP_PLATFORM_COLLABORATIONS_QUERY, {
    field: "affiliateRelationshipPlatformCollaborations",
    input: detailEntityInput,
    queryKey: `${scopeKey}:platform`,
    enabled: Boolean(relationshipId) && platformVisible,
    rowKey: (entry: GQL.AffiliateRelationshipPlatformCollaborationItem) => entry.collaboration.id,
    mergePages: mergePlatformDetailPages,
  });
  const proposalQuery = useAffiliateLoadedQuery<
    GQL.ActionProposal,
    GQL.AffiliateActionProposalPage,
    GQL.AffiliateRelationshipEntityPageInput,
    "affiliateActionProposalPage"
  >(AFFILIATE_ACTION_PROPOSALS_QUERY, {
    field: "affiliateActionProposalPage",
    input: detailEntityInput,
    queryKey: `${scopeKey}:proposals`,
    enabled: Boolean(relationshipId) && proposalsVisible,
    rowKey: (proposal: GQL.ActionProposal) => proposal.id,
  });
  const [decideRelationshipActionProposal] = useMutation<
    { decideActionProposal: GQL.ActionProposal },
    { input: GQL.DecideActionProposalInput }
  >(DECIDE_ACTION_PROPOSAL_MUTATION);
  const samplePage = sampleQuery.data?.affiliateRelationshipSampleApplications;
  const platformPage = platformQuery.data?.affiliateRelationshipPlatformCollaborations;
  const proposalPage = proposalQuery.data?.affiliateActionProposalPage;
  useEffect(() => {
    for (const current of proposalPage?.items ?? []) {
      affiliateWorkspace.upsertAffiliateActionProposal?.(current);
    }
  }, [affiliateWorkspace, proposalPage]);
  useEffect(
    () =>
      getHost().events.subscribe("affiliate-action-proposal-changed", (payload) => {
        const current = (payload as { proposal?: GQL.ActionProposal } | null)?.proposal;
        if (current?.creatorRelationshipId === relationshipId) {
          affiliateWorkspace.upsertAffiliateActionProposal?.(current);
        }
      }),
    [affiliateWorkspace, relationshipId],
  );
  const relationshipSampleApplications = sortAffiliateSamplesPendingFirst(
    mergeById([
      ...(item?.workItems ?? []).flatMap((workItem) => [
        ...(workItem.primarySampleApplication ? [workItem.primarySampleApplication] : []),
        ...(workItem.relatedSampleApplications ?? []),
        ...(workItem.workItem?.sampleApplicationRecord
          ? [workItem.workItem.sampleApplicationRecord]
          : []),
      ]),
      ...(samplePage?.items ?? []),
    ]).filter((sample) => matchesCreatorShop(sample.shopId, scopeShopId)),
  );
  const samplePreviewsById = groupContentPreviewsBySample(samplePage?.contentPreviews ?? []);
  const platformCollaborations = (platformPage?.items ?? []).filter((entry) =>
    matchesCreatorShop(entry.collaboration.shopId, scopeShopId),
  );
  // The list/work-item payload already carries the exact pending proposal that
  // produced the queue row. Use it only until the detail query arrives; the
  // newest query/SSE revision in the entity store owns each proposal's state.
  const relationshipProposals = mergeById([
    // Row snapshots seed only the first render, never resurrect a proposal
    // omitted by a completed authoritative detail query.
    ...(proposalPage ? [] : (item?.workItems ?? [])).flatMap((workItem) => [
      ...workItem.pendingProposals,
      ...(workItem.focusedProposal ? [workItem.focusedProposal] : []),
    ]),
    ...(proposalPage?.items ?? []),
  ])
    .map((proposal) =>
      hydrateAffiliateProposalProjection(
        proposalProjectionSnapshot(affiliateWorkspace, proposal.id) ?? { proposal },
        proposal,
      ),
    )
    .filter((proposal) => matchesCreatorProposalShop(proposal, scopeShopId));
  const visiblePendingProposals = relationshipProposals.filter(
    (proposal) =>
      proposal.status === GQL.ActionProposalStatus.Pending,
  );
  const historicalProposals = relationshipProposals.filter(
    (proposal) => proposal.status !== GQL.ActionProposalStatus.Pending,
  );
  const productSummaries = mergeById(
    [
      ...(item?.workItems ?? []).flatMap((workItem) => {
        const product = productSummaryFromWorkContext(workItem.productContext);
        return product ? [{ shopId: workItem.shopId, product }] : [];
      }),
      ...(samplePage?.productSummaries ?? []),
      ...(platformPage?.productSummaries ?? []),
    ],
    (entry) => `${entry.shopId}:${entry.product.productId}`,
  );
  const productSummaryFor = (shopId: string, productId: string | null | undefined) =>
    productSummaries.find(
      (entry) => entry.shopId === shopId && entry.product.productId === productId,
    )?.product ?? null;
  const relationshipAgenda = (relationship?.agendaItems ?? []).filter(
    (agenda) =>
      matchesCreatorShop(agenda.shopId, scopeShopId) &&
      (!agenda.shopId || includedShopIds.includes(agenda.shopId)),
  );
  const relationshipSummary = scopeShopId
    ? creatorScopeWorkSummary(relationshipAgenda)
    : relationship?.workSummary;
  const relationshipAggregateStatus =
    (relationshipSummary?.agentRequiredCount ?? 0) > 0
      ? GQL.AffiliateRelationshipProcessingStatus.AgentRequired
      : (relationshipSummary?.staffRequiredCount ?? 0) > 0
        ? GQL.AffiliateRelationshipProcessingStatus.StaffRequired
        : (relationshipSummary?.externalWaitingCount ?? 0) > 0
          ? GQL.AffiliateRelationshipProcessingStatus.ExternalWaiting
          : GQL.AffiliateRelationshipProcessingStatus.Idle;
  const relationshipStatusDisplay = relationship
    ? {
        primary: t(`ecommerce.affiliateWorkspace.statusLabels.${relationshipAggregateStatus}`, {
          defaultValue: formatAffiliateEnumLabel(relationshipAggregateStatus),
        }),
        secondary: relationshipAgenda[0]
          ? affiliateWorkspaceEnumLabel(t, "workKinds", relationshipAgenda[0].workKind)
          : null,
      }
    : {
        primary: management?.needsAttention
          ? t("ecommerce.affiliateWorkspace.creatorNeedsAttention")
          : t("ecommerce.affiliateWorkspace.creatorStable"),
        secondary: null,
      };
  const relationshipTone = relationship
    ? relationshipStatusTone(relationshipAggregateStatus)
    : management?.needsAttention
      ? "attention"
      : "done";
  const currentTitle = visiblePendingProposals[0]
    ? renderProposalRecommendationTitle(visiblePendingProposals[0], t)
    : relationshipAgenda[0]
      ? t(`ecommerce.affiliateWorkspace.workKinds.${relationshipAgenda[0].workKind}`, {
          defaultValue: formatAffiliateEnumLabel(relationshipAgenda[0].workKind),
        })
      : !scopeShopId && management?.needsAttention
        ? t("ecommerce.affiliateWorkspace.creatorNeedsAttention")
        : t("ecommerce.affiliateWorkspace.relationshipNoCurrentWork");
  const currentSummary = relationshipAgenda[0]?.reasons?.length
    ? relationshipAgenda[0].reasons
        .map((reason) => affiliateWorkspaceEnumLabel(t, "processReasons", reason))
        .join(" · ")
    : !scopeShopId && management?.needsAttention
      ? t("ecommerce.affiliateWorkspace.relationshipNeedsManualReview")
      : t("ecommerce.affiliateWorkspace.relationshipNoCurrentWorkHint");

  const refreshSentHistoryRef = useRef(refetchConversationMessages);
  useLayoutEffect(() => { refreshSentHistoryRef.current = refetchConversationMessages; }, [refetchConversationMessages]);
  const newestConversationMessageKey = conversationMessages.at(-1)
    ? affiliateCreatorMessageKey(conversationMessages.at(-1)!)
    : null;
  useLayoutEffect(() => {
    if (activeTab === "conversation" && conversationScrollRelationshipRef.current !== scopeKey) {
      conversationScrollRelationshipRef.current = scopeKey;
      conversationAutoScrollPendingRef.current = true;
    }
    if (
      activeTab !== "conversation" ||
      !conversationAutoScrollPendingRef.current ||
      conversationLoading ||
      conversationMessages.length === 0
    ) {
      return;
    }
    const viewport = conversationViewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    conversationAutoScrollPendingRef.current = false;
  }, [activeTab, conversationLoading, newestConversationMessageKey, scopeKey]);

  async function submitComposerMessage(translatedText?: string): Promise<TranslationSendOutcome> {
    if (!canPerformDailyOperations || messageSendInFlightRef.current || sendingInvitation || uploadingAttachments || markingConversationHandled ||
      !relationshipId || !composerRouteReady || !attachmentDrafts.ready || tooManyMessageParts ||
      (translation.locked && translatedText === undefined)) return { complete: false };
    const body = translatedText ?? composerText;
    const sendingSession = composerTranslationSession;
    let freezeText = translatedText !== undefined;
    const parts: GQL.AffiliateOutboundMessagePartInput[] = [];
    if (body.trim())
      parts.push({ kind: GQL.AffiliateMessagePartKind.Text, text: body.trim() });
    parts.push(
      ...stagedAttachments.map((asset) => ({
        kind: GQL.AffiliateMessagePartKind.Attachment,
        draftAssetId: asset.draftAssetId,
        emailDisposition: asset.inline
          ? GQL.AffiliateEmailAttachmentDisposition.Inline
          : GQL.AffiliateEmailAttachmentDisposition.Attachment,
      })),
    );
    if (!parts.length) return { complete: false };
    const input: GQL.SendAffiliateCreatorMessageInput = {
      shopId: composerUsesShop ? composerShopId : undefined,
      creatorRelationshipId: relationshipId,
      parts,
      preferredChannel: effectiveComposerChannel,
      channelContactId: composerUsesShop ? undefined : effectiveComposerContactId || undefined,
      emailSubject: effectiveComposerChannel === GQL.AffiliateMessageChannel.Email ? composerSubject.trim() || undefined : undefined,
      replyToLifecycleEventId: pendingReplyToLifecycleEventId,
    };
    const fingerprint = JSON.stringify(input);
    if (messageSendAttemptRef.current?.fingerprint !== fingerprint) {
      messageSendAttemptRef.current = { fingerprint, key: `human-ui:${crypto.randomUUID()}` };
    }
    input.idempotencyKey = messageSendAttemptRef.current.key;
    // React's disabled state does not protect two clicks before the next render.
    messageSendInFlightRef.current = true;
    setMessageSendError(null);
    setSendingMessage(true);
    try {
      const result = await sendAffiliateCreatorMessage({ variables: { input } });
      if (composerTranslationSessionRef.current !== sendingSession) return { complete: false };
      const delivery = result.data?.sendAffiliateCreatorMessage.delivery;
      if (!delivery) throw new Error(t("ecommerce.updateFailed"));
      freezeText = delivery.status === GQL.AffiliateDeliveryStatus.PartiallySent ||
        (delivery.status === GQL.AffiliateDeliveryStatus.Failed &&
          !["TikTokApiError", "TikTokShopRateLimitAcquireTimeoutError"].includes(delivery.errorCode ?? "")) ||
        Boolean(delivery.parts?.some(part =>
          part.status === GQL.AffiliateDeliveryPartStatus.Sent || part.status === GQL.AffiliateDeliveryPartStatus.Submitted));
      if (delivery.status === GQL.AffiliateDeliveryStatus.Failed) {
        // Only explicit platform non-acceptance permits a new attempt. A generic
        // FAILED can also represent a provider transport timeout after acceptance.
        if (
          ["TikTokApiError", "TikTokShopRateLimitAcquireTimeoutError"].includes(
            delivery.errorCode ?? "",
          )
        ) {
          messageSendAttemptRef.current = null;
        }
        throw new Error(delivery.errorMessage || `Delivery ${delivery.status}`);
      }
      if (delivery.status === GQL.AffiliateDeliveryStatus.PartiallySent ||
        delivery.status === GQL.AffiliateDeliveryStatus.Cancelled) {
        throw new Error(delivery.errorMessage || `Delivery ${delivery.status}`);
      }
      messageSendAttemptRef.current = null;
      setComposerText("");
      setComposerSubject("");
      attachmentDrafts.clear();
      setPendingReplyToLifecycleEventId(undefined);
      conversationAutoScrollPendingRef.current = true;
      onWorkbenchEntityChanged?.();
      showToast(t("ecommerce.affiliateWorkspace.messageSubmitted"), "success");
      // Delivery is complete independently of a slow/failed history read. Never
      // report a history error as send failure or invite resending accepted text.
      refreshSentMessageHistory();
      return { complete: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (composerTranslationSessionRef.current === sendingSession) setMessageSendError(message);
      return { complete: false, freezeText, error: message };
    } finally {
      messageSendInFlightRef.current = false;
      setSendingMessage(false);
    }
  }

  function refreshSentMessageHistory(): void {
    ++messageHistoryRefreshRevisionRef.current;
    setMessageHistorySync("refreshing");
    if (messageHistoryRefreshInFlightRef.current) return;
    messageHistoryRefreshInFlightRef.current = true;
    void (async () => {
      let revision: number;
      try {
        do {
          revision = messageHistoryRefreshRevisionRef.current;
          try {
            await refreshSentHistoryRef.current();
            if (messageHistoryMountedRef.current && revision === messageHistoryRefreshRevisionRef.current)
              setMessageHistorySync(null);
          } catch {
            if (messageHistoryMountedRef.current && revision === messageHistoryRefreshRevisionRef.current)
              setMessageHistorySync("failed");
          }
          // A second accepted send must read again after the current request;
          // otherwise Apollo can deduplicate it into the first send's stale read.
        } while (messageHistoryMountedRef.current && revision !== messageHistoryRefreshRevisionRef.current);
      } finally {
        messageHistoryRefreshInFlightRef.current = false;
      }
    })();
  }

  async function markConversationHandled(): Promise<void> {
    if (!canPerformDailyOperations || !relationshipId || !pendingReplyToLifecycleEventId) return;
    setMarkingConversationHandled(true);
    try {
      const result = await markAffiliateConversationHandled({
        variables: {
          input: {
            creatorRelationshipId: relationshipId,
            lifecycleEventId: pendingReplyToLifecycleEventId,
          },
        },
      });
      if (result.data?.markAffiliateConversationHandled !== true) {
        throw new Error("The conversation was not marked as handled.");
      }
      setPendingReplyToLifecycleEventId(undefined);
      onWorkbenchEntityChanged?.();
      showToast(t("ecommerce.affiliateWorkspace.manualMessageHandled"), "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error), "error");
      onWorkbenchEntityChanged?.();
    } finally {
      setMarkingConversationHandled(false);
    }
  }

  async function executeSampleReviewCommand(): Promise<void> {
    if (!canPerformDailyOperations || !sampleReviewCommand || sampleIgnore.busy) return;
    try {
      if (sampleReviewCommand.kind === "REOPEN") {
        await reopenSoftRejectedAffiliateSampleApplication({
          variables: {
            input: {
              sampleApplicationRecordId: sampleReviewCommand.sampleApplicationRecordId,
              creatorRelationshipId: sampleReviewCommand.creatorRelationshipId,
              projectionRevision: sampleReviewCommand.projectionRevision,
              reviewDispositionRevision: sampleReviewCommand.reviewDispositionRevision,
            },
          },
        });
      } else {
        const rejecting = sampleReviewCommand.kind !== "APPROVE";
        const input: GQL.ReviewAffiliateSampleApplicationInput = {
          sampleApplicationRecordId: sampleReviewCommand.sampleApplicationRecordId,
          creatorRelationshipId: sampleReviewCommand.creatorRelationshipId,
          projectionRevision: sampleReviewCommand.projectionRevision,
          reviewDispositionRevision: sampleReviewCommand.reviewDispositionRevision,
          decision: rejecting
            ? GQL.AffiliateSampleReviewDecision.Reject
            : GQL.AffiliateSampleReviewDecision.Approve,
          executionMode:
            sampleReviewCommand.kind === "SOFT_REJECT"
              ? GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry
              : GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
          rejectReason: rejecting ? sampleRejectReason : null,
          rejectReasonExplanation:
            rejecting && sampleRejectReason === GQL.AffiliateSampleRejectReason.Other
              ? sampleRejectExplanation.trim()
              : null,
          reviewNote: sampleReviewNote.trim() || null,
        };
        if (sampleReviewCommand.kind === "SOFT_REJECT") {
          const result = await sampleIgnore.execute(input);
          if (result === "CHANGED") {
            closeSampleReviewDialog();
            onWorkbenchEntityChanged?.();
            showToast(t("ecommerce.affiliateWorkspace.workbench.ignoreStateChanged"), "warning");
            return;
          }
          if (result !== "SAVED") return;
        } else {
          await reviewAffiliateSampleApplication({ variables: { input } });
        }
      }
      setSampleReviewCommand(null);
      setSampleRejectExplanation("");
      setSampleReviewNote("");
      showToast(t("ecommerce.affiliateWorkspace.workbench.sampleReviewSaved"), "success");
      onWorkbenchEntityChanged?.();
      // A saved decision must not turn into a reported write failure when a
      // display refresh fails. The dialog is already closed at this boundary.
      void Promise.all([
        ...(visibleQueriesRef.current.samplesVisible ? [sampleQuery.refetch()] : []),
        ...(visibleQueriesRef.current.proposalsVisible ? [proposalQuery.refetch()] : []),
        refetchRelationshipDetail(),
      ]).catch(() =>
        showToast(t("ecommerce.affiliateWorkspace.workbench.reviewRefreshFailed"), "warning"),
      );
    } catch (error) {
      if (graphQLErrorCode(error) === SAMPLE_APPROVAL_REFUSED_BY_PLATFORM) {
        // TikTok refused the approval and the backend released its claim, which
        // moved the record to a new revision. The open dialog holds the old one,
        // so it closes and the refreshed card is what the next attempt starts from.
        setSampleReviewCommand(null);
        setSampleRejectExplanation("");
        setSampleReviewNote("");
        showToast(sampleApprovalRefusedMessage(t, error), "error");
        onWorkbenchEntityChanged?.();
        void Promise.all([
          ...(visibleQueriesRef.current.samplesVisible ? [sampleQuery.refetch()] : []),
          refetchRelationshipDetail(),
        ]).catch(() =>
          showToast(t("ecommerce.affiliateWorkspace.workbench.reviewRefreshFailed"), "warning"),
        );
        return;
      }
      showToast(error instanceof Error ? error.message : String(error), "error");
    }
  }

  function closeSampleReviewDialog(): void {
    if (sampleIgnore.busy) return;
    setSampleReviewCommand(null);
    setSampleRejectExplanation("");
    setSampleReviewNote("");
  }
  const activityQuery = useAffiliateLoadedQuery<
    GQL.AffiliateRelationshipTimelineItem,
    GQL.AffiliateRelationshipTimelinePayload,
    GQL.AffiliateRelationshipTimelineInput,
    "affiliateRelationshipTimeline"
  >(AFFILIATE_RELATIONSHIP_TIMELINE_QUERY, {
    field: "affiliateRelationshipTimeline",
    input: {
      creatorRelationshipId: relationshipId ?? "",
      shopIds: scopeShopId ? [scopeShopId] : undefined,
      limit: AFFILIATE_TIMELINE_PAGE_SIZE,
    } as GQL.AffiliateRelationshipTimelineInput,
    queryKey: `${scopeKey}:activity`,
    enabled: Boolean(relationshipId) && timelineVisible,
    rowKey: (entry: GQL.AffiliateRelationshipTimelineItem) => entry.id,
    pageInfo: affiliateTimelinePageInfo,
    mergePages: mergeCreatorScopeTimeline,
  });
  const {
    data: relationshipTimelineData,
    loading: relationshipTimelineLoading,
    error: relationshipTimelineError,
    refetch: refetchRelationshipTimeline,
  } = activityQuery;

  async function decideRelationshipProposal(
    proposal: GQL.ActionProposal,
    status: GQL.ActionProposalStatus,
    note?: string,
    sampleReviewOverride?: GQL.ActionProposalSampleReviewOverrideInput,
  ): Promise<boolean> {
    if (!canPerformDailyOperations) return false;
    const creatorRelationshipId =
      proposal.creatorRelationshipId ??
      proposal.sourceWorkBoundary?.creatorRelationshipId ??
      relationshipId;
    if (!creatorRelationshipId) {
      showToast(t("ecommerce.affiliateWorkspace.copyFailed"), "error");
      return false;
    }

    setDecidingProposalId(proposal.id);

    try {
      if (onDecideProposal) {
        const handled = await onDecideProposal(proposal, status, note, sampleReviewOverride);
        if (!handled) {
          if (visibleQueriesRef.current.proposalsVisible) await proposalQuery.refetch();
          return false;
        }
      } else {
        const decidedAt = new Date().toISOString();
        const result = await decideRelationshipActionProposal({
          variables: {
            input: {
              id: proposal.id,
              creatorRelationshipId,
              status,
              sampleReviewOverride,
              decision: {
                decidedAt,
                note: actionProposalDecisionNote(t, proposal, status, note, sampleReviewOverride),
              },
            },
          },
        });
        const updatedProposal = result.data?.decideActionProposal;
        if (!updatedProposal) throw new Error(t("ecommerce.updateFailed"));
        if (updatedProposal) {
          affiliateWorkspace.upsertAffiliateActionProposal(updatedProposal);
        }
        showToast(
          updatedProposal.status === GQL.ActionProposalStatus.ExecutionFailed
            ? updatedProposal.executionResult?.errorMessage || t("ecommerce.updateFailed")
            : affiliateProposalDecisionApplied(status, updatedProposal.status)
            ? actionProposalDecisionSuccessMessage(t, proposal, status, sampleReviewOverride)
            : t("ecommerce.affiliateWorkspace.proposalStateChanged"),
          updatedProposal.status === GQL.ActionProposalStatus.ExecutionFailed ? "error"
            : affiliateProposalDecisionApplied(status, updatedProposal.status) ? "success" : "warning",
        );
      }

      await Promise.allSettled([
        ...(visibleQueriesRef.current.proposalsVisible ? [proposalQuery.refetch()] : []),
        refetchRelationshipDetail(),
        ...(visibleQueriesRef.current.timelineVisible ? [refetchRelationshipTimeline()] : []),
      ]);
      return true;
    } catch (error) {
      await Promise.allSettled([
        ...(visibleQueriesRef.current.proposalsVisible ? [proposalQuery.refetch()] : []), refetchRelationshipDetail(),
      ]);
      showToast(proposalDecisionErrorMessage(t, error), "error");
      return false;
    } finally {
      setDecidingProposalId((current) => (current === proposal.id ? null : current));
    }
  }

  const relationshipTimeline = relationshipTimelineData?.affiliateRelationshipTimeline;
  const { data: globalManagementTimelineData, refetch: refetchGlobalManagementTimeline } = useQuery<
    { affiliateRelationshipTimeline: GQL.AffiliateRelationshipTimelinePayload },
    { input: GQL.AffiliateRelationshipTimelineInput }
  >(AFFILIATE_RELATIONSHIP_TIMELINE_QUERY, {
    variables: {
      input: { creatorRelationshipId: relationshipId ?? "", limit: AFFILIATE_TIMELINE_PAGE_SIZE },
    },
    fetchPolicy: "cache-and-network",
    skip: !relationshipId || !globalManagementTimelineVisible,
  });
  useAffiliateWorkbenchRefresh(
    useCallback(() => {
      void refetchRelationshipDetail();
      void refetchConversationMessages();
      if (profileVisible) void refetchCreatorProfile();
      if (samplesVisible) void sampleQuery.refetch();
      if (platformVisible) void platformQuery.refetch();
      if (proposalsVisible) void proposalQuery.refetch();
      if (timelineVisible) void refetchRelationshipTimeline();
      if (globalManagementTimelineVisible) void refetchGlobalManagementTimeline();
    }, [
      refetchRelationshipDetail,
      refetchConversationMessages,
      profileVisible,
      refetchCreatorProfile,
      samplesVisible,
      sampleQuery.refetch,
      platformVisible,
      platformQuery.refetch,
      proposalsVisible,
      proposalQuery.refetch,
      timelineVisible,
      refetchRelationshipTimeline,
      globalManagementTimelineVisible,
      refetchGlobalManagementTimeline,
    ]),
    relationshipId,
    { sources: ["workbench", "proposal", "workItem"] },
  );
  const managementTimelineItems = scopeShopId
    ? (globalManagementTimelineData?.affiliateRelationshipTimeline.items ?? [])
    : (relationshipTimeline?.items ?? []);
  const lastManualTagChange = latestManualTagChange(managementTimelineItems);
  const lastSystemTagChange = latestSystemTagChange(managementTimelineItems);
  const canLoadOlderActivity = Boolean(
    relationshipTimeline?.hasOlder && relationshipTimeline.olderCursor,
  );
  const activityEntries = buildRelationshipTimelineEntries(
    creatorScopeTimeline(relationshipTimeline?.items ?? [], scopeShopId),
    relationshipSampleApplications,
    t,
  );
  useEffect(() => {
    if (activeTab !== "activity") return;
    if (activityLoadedOlderRef.current) {
      activityLoadedOlderRef.current = false;
      return;
    }
    if (activityInitialScopeRef.current === scopeKey || activityEntries.length === 0) return;
    activityInitialScopeRef.current = scopeKey;
    window.requestAnimationFrame(() => {
      activityBottomRef.current?.scrollIntoView({ block: "end" });
    });
  }, [activeTab, activityEntries.length, scopeKey]);
  const allTabItems = [
    {
      id: "overview" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelCurrentWork"),
      count:
        (scopedPendingProposalCount ?? visiblePendingProposals.length) || relationshipAgenda.length,
    },
    {
      id: "conversation" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelCommunication"),
      count: conversationMessages.length,
    },
    {
      id: "samples" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelSamples", {
        defaultValue: "Samples & fulfillment",
      }),
      count: scopedSampleCount ?? relationshipSampleApplications.length,
    },
    {
      id: "contents" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelContents"),
      count: scopedContentCount ?? undefined,
    },
    {
      id: "platform" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelPlatformCollaborations", {
        defaultValue: "Platform collaborations",
      }),
      count: scopedCollaborationCount ?? platformCollaborations.length,
    },
    {
      id: "profile" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelProfile", {
        defaultValue: "Creator profile",
      }),
      count: performance ? 1 : 0,
    },
    {
      id: "activity" as const,
      label: t("ecommerce.affiliateWorkspace.relationshipPanelActivity"),
      count: scopeShopId
        ? canLoadOlderActivity
          ? undefined
          : activityEntries.length
        : (relationshipDetail?.counts.lifecycleEventCount ?? activityEntries.length),
    },
  ];
  const tabItems = allTabItems.filter((tab) => affiliateAccessMaySeeCreatorTab(access, tab.id));

  async function loadOlderConversationMessages(): Promise<void> {
    if (!canLoadOlderConversation || conversationLoading || !relationshipId) return;
    const requestScopeKey = scopeKey;
    if (conversationOlderRequestsRef.current.has(requestScopeKey)) return;
    conversationOlderRequestsRef.current.add(requestScopeKey);
    const viewport = conversationViewportRef.current;
    const previousScrollHeight = viewport?.scrollHeight ?? 0;
    const previousScrollTop = viewport?.scrollTop ?? 0;
    conversationAutoScrollPendingRef.current = false;
    try {
      await fetchOlderScopeMessages();
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      return;
    } finally {
      conversationOlderRequestsRef.current.delete(requestScopeKey);
    }
    window.requestAnimationFrame(() => {
      if (activeScopeKeyRef.current !== requestScopeKey) return;
      const currentViewport = conversationViewportRef.current;
      if (!currentViewport) return;
      currentViewport.scrollTop =
        previousScrollTop + Math.max(0, currentViewport.scrollHeight - previousScrollHeight);
    });
  }

  function loadOlderActivity(): void {
    if (!canLoadOlderActivity || activityQuery.loading) return;
    activityLoadedOlderRef.current = true;
    void activityQuery.loadMore();
  }
  function loadMoreSamples(): void {
    void sampleQuery.loadMore();
  }
  function loadMorePlatformCollaborations(): void {
    void platformQuery.loadMore();
  }
  function loadMoreProposals(): void {
    void proposalQuery.loadMore();
  }

  /** A shop-scope refusal gets its own explanation; anything else keeps the backend message. */
  function showOwnershipError(error: unknown): void {
    const scopeErrorKey = businessDeveloperShopScopeErrorKey(error);
    showToast(
      scopeErrorKey
        ? t(scopeErrorKey)
        : error instanceof Error
          ? error.message
          : t("ecommerce.updateFailed"),
      "error",
    );
  }

  function updateRelationshipOwner(nextOwnerId: string): void {
    if (!relationshipId || ownershipBusy || nextOwnerId === relationshipOwnerId) return;
    setPendingOwnershipConfirmation({ kind: "OWNER", nextOwnerId });
  }

  async function applyRelationshipOwner(nextOwnerId: string): Promise<void> {
    if (!relationshipId || ownershipBusy || nextOwnerId === relationshipOwnerId) return;
    try {
      const result = await assignDeveloper({
        variables: {
          input: { creatorRelationshipId: relationshipId, businessDeveloperId: nextOwnerId },
        },
      });
      const relationship = (result.data as any)?.assignAffiliateBusinessDeveloper;
      if (relationship) affiliateWorkspace.upsertAffiliateCreatorRelationship(relationship);
      setRelationshipOwnerId(nextOwnerId);
      showToast(t("ecommerce.affiliateTeam.saved"), "success");
    } catch (error) {
      showOwnershipError(error);
    }
  }

  async function saveSellerMetadata(
    field: "sellerProvidedUid" | "sellerNote",
    value: string,
  ): Promise<void> {
    if (!relationshipId || updateSellerMetadataState.loading) return;
    try {
      await updateSellerMetadata({
        variables: {
          input: { creatorRelationshipId: relationshipId, [field]: value.trim() || null },
        },
      });
      await refetchRelationshipDetail();
      if (field === "sellerProvidedUid") setSellerUidEditing(false);
      else setSellerNoteEditing(false);
      showToast(t("ecommerce.affiliateWorkspace.sellerMetadataSaved"), "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function toggleRelationshipProtection(): void {
    if (!relationshipId || ownershipBusy) return;
    setPendingOwnershipConfirmation({ kind: "PROTECTION" });
  }

  async function applyRelationshipProtectionChange(): Promise<void> {
    if (!relationshipId || ownershipBusy) return;
    try {
      if (relationshipProtection) {
        await removeRelationshipProtection({
          variables: { creatorRelationshipId: relationshipId },
        });
      } else {
        await protectRelationship({
          variables: {
            input: {
              creatorRelationshipId: relationshipId,
              businessDeveloperId: relationshipOwnerId || null,
            },
          },
        });
      }
      await refetchRelationshipDetail();
      showToast(t("ecommerce.affiliateTeam.saved"), "success");
    } catch (error) {
      showOwnershipError(error);
    }
  }

  function confirmOwnershipChange(): void {
    const confirmation = pendingOwnershipConfirmation;
    if (!confirmation) return;
    setPendingOwnershipConfirmation(null);
    if (confirmation.kind === "OWNER") {
      void applyRelationshipOwner(confirmation.nextOwnerId);
      return;
    }
    void applyRelationshipProtectionChange();
  }

  if (relationshipDetailError && !relationshipDetail) {
    return (
      <AffiliateDetailModal
        backdropClassName="affiliate-creator-detail-backdrop"
        className="affiliate-collaboration-modal"
        onClose={onClose}
        size="2xl"
      >
        <TkModalBody>
          <AffiliateQueryErrorState
            error={relationshipDetailError}
            onRetry={() => void refetchRelationshipDetail()}
          />
        </TkModalBody>
      </AffiliateDetailModal>
    );
  }

  return (
    <>
      <AffiliateDetailModal
        backdropClassName="affiliate-creator-detail-backdrop"
        className="affiliate-collaboration-modal affiliate-relationship-detail-modal affiliate-relationship-work-modal"
        ariaLabel={name}
        onClose={onClose}
        size="2xl"
      >
        <TkModalHeader
          className="affiliate-relationship-work-modal-header"
          title={
            <span className="affiliate-relationship-work-modal-heading">
              <CreatorAvatarImage
                avatarUrl={profile?.avatarUrl}
                round="md"
                className="affiliate-relationship-work-modal-avatar"
                name={name}
              />
              <span>{name}</span>
            </span>
          }
          meta={
            <>
              <TkBadge
                tone="info"
                title={
                  scopeShopId
                    ? `${t("ecommerce.affiliateWorkspace.creatorScope.selectedShop")} · ${t("ecommerce.affiliateWorkspace.sampleTierColumnLabel")}`
                    : t("ecommerce.affiliateWorkspace.sampleTierColumnHint")
                }
              >
                {`${t("ecommerce.affiliateWorkspace.sampleTierColumnLabel")} ${creatorSampleTierDisplay(t, cooperationProgressTier)}`}
              </TkBadge>
              <TkText tone="muted">
                {t("ecommerce.affiliateWorkspace.creatorRelationshipPrimaryObject")}
              </TkText>
              <CreatorPlatformId handle={handle} platformId={platformId} showProfileLink />
              {sellerUidEditing ? (
                <div className="affiliate-relationship-seller-uid">
                  <TkText tone="muted" size="supporting">
                    {t("ecommerce.affiliateWorkspace.sellerProvidedUid")}
                  </TkText>
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveSellerMetadata("sellerProvidedUid", sellerUidDraft);
                    }}
                  >
                    <TkField
                      width="md"
                      label={t("ecommerce.affiliateWorkspace.sellerProvidedUid")}
                      hideLabel
                      value={sellerUidDraft}
                      onChange={(event) => setSellerUidDraft(event.target.value)}
                      maxLength={128}
                      autoFocus
                    />
                    <TkButton
                      variant="primary"
                      size="sm"
                      type="submit"
                      disabled={updateSellerMetadataState.loading}
                    >
                      {t("common.save")}
                    </TkButton>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={() => {
                        setSellerUidDraft(relationship?.sellerProvidedUid ?? "");
                        setSellerUidEditing(false);
                      }}
                    >
                      {t("common.cancel")}
                    </TkButton>
                  </form>
                </div>
              ) : (
                <TkTag tone="neutral" title={sellerUidLockedHint}>
                  {t("ecommerce.affiliateWorkspace.sellerProvidedUid")}{" "}
                  <TkButton
                    variant="link"
                    type="button"
                    disabled={!canEditCreatorConfiguration}
                    onClick={() => setSellerUidEditing(true)}
                  >
                    {relationship?.sellerProvidedUid ||
                      t("ecommerce.affiliateWorkspace.addSellerProvidedUid")}
                  </TkButton>
                </TkTag>
              )}
              {relationshipId ? <SystemIdCopy value={relationshipId} /> : null}
            </>
          }
          actions={
            <>
            <CreatorDetailScopeControl
              value={scopeShopId}
              onChange={changeScope}
              disabled={
                sendingMessage || sendingInvitation ||
                uploadingAttachments ||
                Boolean(decidingProposalId) ||
                reviewSampleState.loading ||
                reopenSampleState.loading ||
                !relationshipDetail
              }
              shops={includedShopIds.map((id) => ({
                id,
                ...relationshipShopName(id),
                searchTerms: shopSelectSearchTerms(
                  entityStore.shops.find((candidate) => candidate.id === id),
                  id,
                ),
              }))}
            />
            <TkButton
              variant="secondary"
              size="sm"
              className="affiliate-relationship-inspector-mobile-toggle"
              type="button"
              aria-expanded={contextInspectorOpen}
              onClick={() => setContextInspectorOpen((open) => !open)}
            >
              {t("ecommerce.affiliateWorkspace.relationshipInformation")}
            </TkButton>
            </>
          }
        />
        {relationshipDetail && !canPerformDailyOperations ? (
          <TkAlert className="affiliate-relationship-readonly-banner">
            {staffAccess
              ? t("ecommerce.affiliateStaff.creatorViewOnly")
              : t("ecommerce.affiliateWorkspace.workbench.otherBdReadOnly")}
          </TkAlert>
        ) : null}
        <TkModalPanes
          asideLabel={t("ecommerce.affiliateWorkspace.relationshipInformation")}
          asideOpen={contextInspectorOpen}
          asideTabs={
            <TkTabs
              items={[
                {
                  id: "overview",
                  label: t("ecommerce.affiliateWorkspace.relationshipInspectorOverview"),
                },
                ...(access.canReadCreatorContacts
                  ? [
                      {
                        id: "contacts",
                        label: t("ecommerce.affiliateWorkspace.relationshipInspectorContacts"),
                      },
                    ]
                  : []),
                {
                  id: "management",
                  label: t("ecommerce.affiliateWorkspace.relationshipInspectorManagement"),
                },
              ]}
              value={contextInspectorSection}
              onChange={(value) =>
                setContextInspectorSection(value as "overview" | "contacts" | "management")
              }
              label={t("ecommerce.affiliateWorkspace.relationshipInformation")}
            />
          }
          aside={
            <TkStack gap="sm">
              {contextInspectorSection === "overview" ? (
                <TkInset as="section" tone="accent" padding="md" className="affiliate-relationship-work-side-card affiliate-relationship-work-side-card-primary">
                  <div className="affiliate-relationship-work-side-card-head">
                    <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipProfileSummary")}</TkText>
                    <TkBadge>
                      {t("ecommerce.affiliateWorkspace.creatorScope.globalInformation")}
                    </TkBadge>
                    {profile ? (
                      <TkButton
                        variant="link"
                        size="sm"
                        className="affiliate-inline-link-button"
                        onClick={() => setActiveTab("profile")}
                      >
                        {t("ecommerce.affiliateWorkspace.openCreatorDetail")}
                      </TkButton>
                    ) : null}
                  </div>
                  <div className={`${tkTextRole.label} affiliate-relationship-work-side-meta`}>
                    {handle ? <span>{handle}</span> : null}
                    <span>
                      {t("ecommerce.affiliateWorkspace.creatorDetail.followers")}:{" "}
                      {formatCount(performance?.followerCount)}
                    </span>
                    {(authoritativeProfile?.market ?? performance?.market ?? management?.market) ? (
                      <TkBadge tone="accent">
                        {authoritativeProfile?.market ?? performance?.market ?? management?.market}
                      </TkBadge>
                    ) : null}
                  </div>
                  {marketplaceBio ? (
                    <TkText as="p" tone="secondary" size="supporting" lines={4} preserveBreaks className="affiliate-relationship-creator-bio">
                      {marketplaceBio}
                    </TkText>
                  ) : null}
                </TkInset>
              ) : null}
              {contextInspectorSection === "overview" ? (
                <CreatorPerformanceSnapshotCard source={relationship} scopeShopId={scopeShopId} />
              ) : null}
              {contextInspectorSection !== "overview" ? <CreatorGlobalInformation /> : null}
              {contextInspectorOpen && contextInspectorSection === "contacts" && relationshipId ? (
                <CreatorContactPanel relationshipId={relationshipId} canEdit={canEditCreatorConfiguration} />
              ) : null}
              {managementVisible ? (
                <TkInset as="section" tone="subtle" padding="md" className="affiliate-relationship-work-side-card affiliate-relationship-owner-card">
                  <div className="affiliate-relationship-work-side-card-head">
                    <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipOwner")}</TkText>
                    <strong>{effectiveAiLabel}</strong>
                  </div>
                  {businessDeveloperOnly || staffAccess ? (
                    <div className="affiliate-relationship-owner-value">
                      <span>{t("ecommerce.affiliateWorkspace.relationshipOwnerLabel")}</span>
                      <strong>
                        {relationshipOwnerId
                          ? (relationshipOwner?.displayName ?? staffOwnerName ?? "—")
                          : t("ecommerce.affiliateTeam.aiTeam")}
                      </strong>
                    </div>
                  ) : (
                    <label>
                      <span>{t("ecommerce.affiliateWorkspace.relationshipOwnerLabel")}</span>
                      <Select
                        value={relationshipOwnerId}
                        onChange={updateRelationshipOwner}
                        options={ownerOptions}
                        placeholder={t("ecommerce.affiliateTeam.aiTeam")}
                        ariaLabel={t("ecommerce.affiliateWorkspace.relationshipOwnerLabel")}
                        searchable
                        searchPlaceholder={t(
                          "ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder",
                        )}
                        disabled={!relationshipId || ownershipBusy}
                      />
                      <TkText as="small" tone="muted" size="supporting">
                        {t("ecommerce.affiliateTeam.ownerShopScopeHint")}
                      </TkText>
                    </label>
                  )}
                  {businessDeveloperOnly && !relationshipOwnerId && relationshipId && !relationshipProtection ? (
                    <AffiliateClaimCreatorButton
                      creatorRelationshipId={relationshipId}
                      onClaimed={async (businessDeveloperId) => {
                        setRelationshipOwnerId(businessDeveloperId);
                        await refetchRelationshipDetail();
                      }}
                    />
                  ) : null}
                  {canAllocateCreator && relationshipId ? (
                    <AffiliateAllocationControl
                      creatorRelationshipId={relationshipId}
                      businessDeveloperId={relationshipOwnerId || null}
                      onChanged={async () => {
                        await refetchRelationshipDetail();
                      }}
                    />
                  ) : null}
                  {/* Release is allocation. Staff get it from the allocation control above, and only with
                      ALLOCATE (ADR-113), so this standalone button is for supervisors and BDs. */}
                  {relationshipOwnerId &&
                  canEditCreatorConfiguration &&
                  !staffAccess &&
                  relationshipId ? (
                    <AffiliateReleaseCreatorButton
                      creatorRelationshipId={relationshipId}
                      businessDeveloperId={relationshipOwnerId}
                      onReleased={async () => {
                        setRelationshipOwnerId("");
                        await refetchRelationshipDetail();
                      }}
                    />
                  ) : null}
                  {/* Protection decides automatic assignment and stays admin-only for staff, whatever the flag says (ADR-113). */}
                  {!staffAccess ? (
                  <div className="affiliate-relationship-protection-control">
                    <span>{t("ecommerce.affiliateWorkspace.relationshipAiParticipation")}</span>
                    <strong>
                      {relationshipProtection
                        ? t("ecommerce.affiliateWorkspace.relationshipProtected")
                        : t("ecommerce.affiliateWorkspace.relationshipAiEnabled")}
                    </strong>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={toggleRelationshipProtection}
                      disabled={!canEditCreatorConfiguration || !relationshipId || ownershipBusy}
                    >
                      {relationshipProtection
                        ? t("ecommerce.affiliateTeam.removeProtection", {
                            defaultValue: "Remove protection",
                          })
                        : t("ecommerce.affiliateTeam.addProtectedCreator")}
                    </TkButton>
                    {relationshipProtection?.note ? (
                      <small>{relationshipProtection.note}</small>
                    ) : null}
                  </div>
                  ) : null}
                  {relationshipOwner?.agentAssistanceMode ===
                  GQL.AffiliateAgentAssistanceMode.HumanOnly ? (
                    <small>
                      {t("ecommerce.affiliateWorkspace.relationshipHumanOnlyHint", {
                        name: relationshipOwner.displayName,
                      })}
                    </small>
                  ) : null}
                </TkInset>
              ) : null}
              {managementVisible && relationshipId ? (
                <TkInset as="section" tone="subtle" padding="md" className="affiliate-relationship-work-side-card affiliate-relationship-seller-note-card">
                  <div className="affiliate-relationship-work-side-card-head">
                    <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.sellerNote")}</TkText>
                    {!sellerNoteEditing && canEditCreatorConfiguration ? (
                      <TkButton
                        variant="link"
                        size="sm"
                        className="affiliate-inline-link-button"
                        onClick={() => setSellerNoteEditing(true)}
                      >
                        {relationship?.sellerNote ? t("common.edit") : t("common.add")}
                      </TkButton>
                    ) : null}
                  </div>
                  {sellerNoteEditing ? (
                    <div className="affiliate-relationship-seller-note-editor">
                      <TkTextArea
                        label={t("ecommerce.affiliateWorkspace.sellerNote")}
                        hideLabel
                        value={sellerNoteDraft}
                        onChange={(event) => setSellerNoteDraft(event.target.value)}
                        maxLength={5000}
                        rows={6}
                        placeholder={t("ecommerce.affiliateWorkspace.sellerNotePlaceholder")}
                      />
                      <div>
                        <TkText tone="muted" size="supporting">
                          {sellerNoteDraft.length}/5000
                        </TkText>
                        <TkButton
                          variant="secondary"
                          size="sm"
                          type="button"
                          onClick={() => {
                            setSellerNoteDraft(relationship?.sellerNote ?? "");
                            setSellerNoteEditing(false);
                          }}
                        >
                          {t("common.cancel")}
                        </TkButton>
                        <TkButton
                          variant="primary"
                          size="sm"
                          type="button"
                          disabled={updateSellerMetadataState.loading}
                          onClick={() => void saveSellerMetadata("sellerNote", sellerNoteDraft)}
                        >
                          {t("common.save")}
                        </TkButton>
                      </div>
                    </div>
                  ) : relationship?.sellerNote ? (
                    <TkText
                      as="p"
                      tone="secondary"
                      breakAnywhere
                      preserveBreaks
                      className="affiliate-relationship-seller-note-text"
                    >
                      {relationship.sellerNote}
                    </TkText>
                  ) : (
                    <TkText as="p" tone="muted" size="supporting" className="affiliate-relationship-seller-note-empty">
                      {t("ecommerce.affiliateWorkspace.sellerNoteEmpty")}
                    </TkText>
                  )}
                </TkInset>
              ) : null}
              {managementVisible && relationshipId && canEditCreatorConfiguration ? (
                <AffiliateCreatorManualTagEditor
                  relationshipId={relationshipId}
                  manualTags={relationship?.manualTags ?? []}
                  systemTags={relationship?.systemTags ?? []}
                  lastChange={lastManualTagChange}
                  lastSystemTagChange={lastSystemTagChange}
                  canEditTagDefinitions={!businessDeveloperOnly && !staffAccess}
                  onChanged={() => {
                    void refetchRelationshipDetail();
                    if (timelineVisible) void refetchRelationshipTimeline();
                    if (globalManagementTimelineVisible) void refetchGlobalManagementTimeline();
                  }}
                />
              ) : null}
              {contextInspectorSection === "overview" ? (
                <TkInset as="section" tone="subtle" padding="md" className="affiliate-relationship-work-side-card">
                  <div className="affiliate-relationship-work-side-card-head">
                    <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipCurrentDecision")}</TkText>
                    <RelationshipStatusBadge
                      display={relationshipStatusDisplay}
                      tone={relationshipTone}
                    />
                  </div>
                  {relationshipProtection ? (
                    <TkAlert tone="warning">
                      {t("ecommerce.affiliateWorkspace.protectionDispatchBlocked", {
                        defaultValue:
                          "This Creator is protected. The work remains visible for staff, but AI dispatch is blocked.",
                      })}
                    </TkAlert>
                  ) : null}
                  <TkKeyValueList
                    columns="single"
                    labelWidth="sm"
                    items={[
                      {
                        id: "pendingProposals",
                        label: t("ecommerce.affiliateWorkspace.relationshipWorkPendingProposals"),
                        value: factValue(scopedPendingProposalCount ?? visiblePendingProposals.length),
                      },
                      {
                        id: "samples",
                        label: t("ecommerce.affiliateWorkspace.relationshipPanelSamples"),
                        value: factValue(scopedSampleCount ?? "—"),
                      },
                      {
                        id: "collaborations",
                        label: t(
                          "ecommerce.affiliateWorkspace.relationshipPanelPlatformCollaborations",
                          {
                            defaultValue: "Active platform collaborations",
                          },
                        ),
                        value: factValue(scopedCollaborationCount ?? "—"),
                      },
                      {
                        id: "blocked",
                        label: `${t("ecommerce.affiliateWorkspace.creatorBlocked")} · ${t("ecommerce.affiliateWorkspace.creatorScope.globalInformation")}`,
                        value: blocked ? t("common.yes") : t("common.no"),
                      },
                      {
                        id: "lastContactedAt",
                        label: t("ecommerce.affiliateWorkspace.creatorLastContactedAt", {
                          defaultValue: "Last contacted",
                        }),
                        value: scopedLastContactedAt ? formatProposalTime(scopedLastContactedAt) : "—",
                      },
                      {
                        id: "lastBusinessActivityAt",
                        label: t("ecommerce.affiliateWorkspace.creatorLastBusinessActivityAt", {
                          defaultValue: "Last business activity",
                        }),
                        value: scopedLastBusinessActivityAt
                          ? formatProposalTime(scopedLastBusinessActivityAt)
                          : "—",
                      },
                    ]}
                  />
                </TkInset>
              ) : null}
              {contextInspectorSection === "overview" && shopActivitySummaries.length > 0 ? (
                <TkInset as="section" tone="subtle" padding="md" className="affiliate-relationship-work-side-card">
                  <div className="affiliate-relationship-work-side-card-head">
                    <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipShopStates")}</TkText>
                  </div>
                  <div className="affiliate-relationship-shop-state-list">
                    {shopActivitySummaries.slice(0, 4).map((summary) => (
                      <TkInset tone="surface" padding="sm" className="affiliate-relationship-shop-state" key={summary.shopId}>
                        <TkPrivate
                          as="strong"
                          className={tkTextClass({ size: "supporting", strong: true })}
                          sensitive={relationshipShopName(summary.shopId).sensitive}
                        >
                          {relationshipShopName(summary.shopId).text}
                        </TkPrivate>
                        <TkText strong tone="secondary" className="affiliate-relationship-shop-tier">
                          {t("ecommerce.affiliateWorkspace.sampleTierColumnLabel")}:{" "}
                          {creatorSampleTierDisplay(
                            t,
                            rawShopStates.find((state) => state.shopId === summary.shopId)
                              ?.sampleTier,
                          )}
                        </TkText>
                        <TkText as="span" tone="muted" size="supporting" strong>
                          {t("ecommerce.affiliateWorkspace.creatorLastContactedAt", {
                            defaultValue: "Last contacted",
                          })}
                          :{" "}
                          {summary.lastContactedAt
                            ? formatProposalTime(summary.lastContactedAt)
                            : t("ecommerce.affiliateWorkspace.noRecentContact")}
                        </TkText>
                        <TkText as="span" tone="muted" size="supporting" strong>
                          {t("ecommerce.affiliateWorkspace.creatorLastBusinessActivityAt", {
                            defaultValue: "Last business activity",
                          })}
                          :{" "}
                          {summary.lastBusinessActivityAt
                            ? formatProposalTime(summary.lastBusinessActivityAt)
                            : t("ecommerce.affiliateWorkspace.creatorScope.noRecentActivity")}
                        </TkText>
                        <TkText as="span" tone="muted" size="supporting" strong>
                          {t("ecommerce.affiliateWorkspace.creatorScope.shopCounts", {
                            agenda: summary.agendaItemCount,
                            samples: summary.sampleApplicationCount,
                            collaborations: summary.platformCollaborationCount,
                            proposals: summary.pendingProposalCount,
                          })}
                        </TkText>
                      </TkInset>
                    ))}
                    {shopActivitySummaries.length > 4 ? (
                      <TkInset tone="surface" padding="sm" className={`${tkTextRole.label} affiliate-relationship-shop-state affiliate-relationship-shop-state-more`}>
                        {t("ecommerce.affiliateWorkspace.relationshipMoreShopStates", {
                          count: shopActivitySummaries.length - 4,
                        })}
                      </TkInset>
                    ) : null}
                  </div>
                </TkInset>
              ) : null}
            </TkStack>
          }
          tabs={
            <TkTabs
              items={tabItems}
              value={activeTab}
              onChange={(value) => {
                const nextTab = value as typeof activeTab;
                if (nextTab === "conversation") {
                  conversationAutoScrollPendingRef.current = true;
                }
                setActiveTab(nextTab);
              }}
              label={t("ecommerce.affiliateWorkspace.relationshipInformation")}
            />
          }
          scrollRef={tabPanelRef}
        >
          <div className={activeTab === "conversation" ? "affiliate-conversation-tab-panel" : undefined}>
            <LoadedListBackToTop
              enabled={
                (activeTab === "overview" && proposalQuery.pageCount > 1) ||
                (activeTab === "samples" && sampleQuery.pageCount > 1) ||
                (activeTab === "platform" && platformQuery.pageCount > 1)
              }
            />
            {activeTab === "profile" ? (
              <>
                <CreatorGlobalInformation profile />
                <CreatorProfilePanel
                  profile={profile}
                  performance={performance}
                  payload={authoritativeProfile}
                  loading={creatorProfileLoading}
                  onRefresh={() => void refetchCreatorProfile()}
                />
              </>
            ) : null}
            {activeTab === "overview" ? (
              <div className="affiliate-relationship-work-overview-panel">
                {relationshipDetailLoading && !relationshipDetail ? (
                  <AffiliateLoadingState />
                ) : null}
                {proposalQuery.error ? (
                  <AffiliateQueryErrorState
                    error={proposalQuery.error}
                    onRetry={() => void proposalQuery.refetch()}
                  />
                ) : null}
                {relationshipAgenda.length === 0 && visiblePendingProposals.length === 0 ? (
                  <TkInset as="section" tone="accent" padding="lg" className="affiliate-relationship-work-current-work">
                    <div className="affiliate-relationship-work-current-work-main">
                      <TkText as="span" tone="muted" size="supporting" strong>
                        {t("ecommerce.affiliateWorkspace.relationshipCurrentDecision")}
                      </TkText>
                      <TkText as="h3" size="title" strong>
                        {currentTitle}
                      </TkText>
                      <TkText as="p" tone="secondary" size="supporting">
                        {currentSummary}
                      </TkText>
                    </div>
                    <div className="affiliate-relationship-work-current-work-status">
                      <RelationshipStatusBadge
                        display={relationshipStatusDisplay}
                        tone={relationshipTone}
                      />
                    </div>
                    <div className="affiliate-relationship-work-current-work-actions">
                      <TkInset tone="surface" padding="sm">
                        <TkText as="span" tone="muted" size="supporting" strong>{t("ecommerce.affiliateWorkspace.relationshipPanelSamples")}</TkText>
                        <TkText as="strong" strong>{scopedSampleCount ?? "—"}</TkText>
                        <TkText as="small" tone="muted" size="supporting" strong>
                          {scopeShopId
                            ? t("ecommerce.affiliateWorkspace.creatorScope.selectedShop")
                            : t("ecommerce.affiliateWorkspace.relationshipAcrossShops")}
                        </TkText>
                      </TkInset>
                      <TkInset tone="surface" padding="sm">
                        <TkText as="span" tone="muted" size="supporting" strong>
                          {t("ecommerce.affiliateWorkspace.relationshipPanelCommunication")}
                        </TkText>
                        <TkText as="strong" strong>{conversationMessages.length}</TkText>
                        <TkText as="small" tone="muted" size="supporting" strong>
                          {t("ecommerce.affiliateWorkspace.relationshipCommunicationHint")}
                        </TkText>
                      </TkInset>
                    </div>
                  </TkInset>
                ) : null}
                {relationshipAgenda.length > 0 && visiblePendingProposals.length === 0 ? (
                  <section className="affiliate-relationship-work-overview-section">
                    <TkText as="h3" size="supporting" strong>
                      {t("ecommerce.affiliateWorkspace.relationshipPanelCurrentWork")}
                    </TkText>
                    <div className="affiliate-relationship-work-overview-proposal-list">
                      {relationshipAgenda.map((agenda) => {
                        const sampleApplication = agenda.sampleApplicationRecordId
                          ? relationshipSampleApplications.find(
                              (sample) => sample.id === agenda.sampleApplicationRecordId,
                            )
                          : null;
                        return (
                          <RelationshipAgendaCard
                            key={agenda.key}
                            agenda={agenda}
                            creatorRelationshipId={relationshipId ?? ""}
                            sampleApplication={sampleApplication}
                            productSummary={productSummaryFor(
                              agenda.shopId ?? sampleApplication?.shopId ?? "",
                              agenda.productId ?? sampleApplication?.productId,
                            )}
                            shopLabel={
                              agenda.shopId
                                ? relationshipShopName(agenda.shopId)
                                : {
                                    text: t(
                                      "ecommerce.affiliateWorkspace.relationshipAcrossShops",
                                    ),
                                    sensitive: false,
                                  }
                            }
                          />
                        );
                      })}
                    </div>
                  </section>
                ) : null}
                {visiblePendingProposals.length > 0 ? (
                  <section className="affiliate-relationship-work-overview-section">
                    <TkText as="h3" size="supporting" strong>
                      {t("ecommerce.affiliateWorkspace.relationshipWorkPendingProposals")}
                    </TkText>
                    <div className="affiliate-relationship-work-overview-proposal-list">
                      {visiblePendingProposals.map((proposal) =>
                        creatorProposalRequiresGlobalView(proposal, scopeShopId) ? (
                          <TkAlert
                            key={proposal.id}
                            title={t(
                              "ecommerce.affiliateWorkspace.creatorScope.crossShopProposal",
                            )}
                            actions={
                              <TkButton variant="secondary" onClick={() => changeScope("")}>
                                {t("ecommerce.affiliateWorkspace.creatorScope.backToGlobal")}
                              </TkButton>
                            }
                          >
                            {t("ecommerce.affiliateWorkspace.creatorScope.crossShopProposalHint")}
                          </TkAlert>
                        ) : (
                          <AgentWorkBundleCard
                            key={proposal.id}
                            proposal={proposal}
                            shopLabel={{
                              ...(scopeShopId
                                ? relationshipShopName(scopeShopId)
                                : {
                                    text: t(
                                      "ecommerce.affiliateWorkspace.relationshipAcrossShops",
                                    ),
                                    sensitive: false,
                                  }),
                            }}
                            shopLabelForId={relationshipShopName}
                            decidingProposal={decidingProposalId === proposal.id}
                            variant="embedded"
                            allowDecisionActions={canPerformDailyOperations}
                            affiliateWorkspace={affiliateWorkspace}
                            onApprove={(item) =>
                              decideRelationshipProposal(item, GQL.ActionProposalStatus.Approved)
                            }
                            onReject={(item, override) =>
                              decideRelationshipProposal(
                                item,
                                GQL.ActionProposalStatus.Rejected,
                                undefined,
                                override,
                              )
                            }
                            onRequestRevision={(item, revisionNote) =>
                              decideRelationshipProposal(
                                item,
                                GQL.ActionProposalStatus.RevisionRequested,
                                revisionNote,
                              )
                            }
                            onIgnore={(item) =>
                              decideRelationshipProposal(item, GQL.ActionProposalStatus.Ignored)
                            }
                          />
                        ),
                      )}
                    </div>
                  </section>
                ) : null}
                {historicalProposals.length > 0 ? (
                  <section className="affiliate-relationship-work-overview-section affiliate-relationship-proposal-history-section">
                    <TkDisclosure
                      label={t("ecommerce.affiliateWorkspace.relationshipProposalHistory")}
                      count={historicalProposals.length}
                      open={proposalHistoryOpen}
                      onOpenChange={setProposalHistoryOpen}
                    >
                    {proposalHistoryOpen ? (
                      <div className="affiliate-relationship-work-overview-proposal-list">
                        {historicalProposals.map((proposal) =>
                          creatorProposalRequiresGlobalView(proposal, scopeShopId) ? (
                            <TkAlert
                              key={proposal.id}
                              title={t(
                                "ecommerce.affiliateWorkspace.creatorScope.crossShopProposal",
                              )}
                              actions={
                                <TkButton variant="secondary" onClick={() => changeScope("")}>
                                  {t("ecommerce.affiliateWorkspace.creatorScope.backToGlobal")}
                                </TkButton>
                              }
                            >
                              {t(
                                "ecommerce.affiliateWorkspace.creatorScope.crossShopProposalHint",
                              )}
                            </TkAlert>
                          ) : (
                            <AgentWorkBundleCard
                              key={proposal.id}
                              proposal={proposal}
                              // FROZEN-LEGACY-UNTIL-REMOVAL (focusShopId):
                              // single-shop label slot, same rule as the timeline.
                              shopLabel={relationshipShopName(proposal.focusShopId)}
                              shopLabelForId={relationshipShopName}
                              variant="compact"
                            />
                          ),
                        )}
                      </div>
                    ) : null}
                    </TkDisclosure>
                  </section>
                ) : null}
                {proposalPage?.hasMore ? (
                  <TkButton
                    variant="secondary"
                    disabled={proposalQuery.loading}
                    onClick={loadMoreProposals}
                  >
                    {proposalQuery.loading
                      ? t("common.loading")
                      : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
                  </TkButton>
                ) : null}
              </div>
            ) : null}
            {activeTab === "samples" ? (
              <div className="affiliate-relationship-work-collaboration-detail-list affiliate-relationship-sample-list">
                {sampleQuery.error ? (
                  <AffiliateQueryErrorState
                    error={sampleQuery.error}
                    onRetry={() => void sampleQuery.refetch()}
                  />
                ) : null}
                {sampleQuery.loading && relationshipSampleApplications.length === 0 ? (
                  <AffiliateLoadingState />
                ) : null}
                {relationshipSampleApplications.map((sample) => {
                  const canPlatformReview =
                    canPerformDailyOperations && sample.sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingReview;
                  const commandBase = {
                    sampleApplicationRecordId: sample.id,
                    creatorRelationshipId: sample.creatorRelationshipId,
                    projectionRevision: sample.projectionRevision,
                    reviewDispositionRevision: sample.reviewDispositionRevision,
                  };
                  return (
                    <TkPanel
                      className="affiliate-workbench-sample-review-card"
                      variant="framed"
                      padding="sm"
                      key={sample.id}
                    >
                      <SampleApplicationSummaryCard
                        sampleApplication={sample}
                        productSummary={productSummaryFor(sample.shopId, sample.productId)}
                        shopId={sample.shopId}
                        variant="compact"
                        contents={
                          relationshipId
                            ? {
                                creatorRelationshipId: relationshipId,
                                previews: samplePreviewsById.get(sample.id) ?? [],
                                previewsReady: Boolean(samplePage),
                              }
                            : undefined
                        }
                      />
                      {sample.merchantReviewNote ? (
                        <TkInset padding="sm">
                          <TkText as="div" tone="secondary" size="supporting">
                            <TkText strong tone="default">
                              {t("ecommerce.affiliateWorkspace.workbench.reviewNoteRecorded")}
                            </TkText>
                            <TkPrivate
                              as="p"
                              className={`${tkTextClass({ tone: "secondary", size: "supporting", preserveBreaks: true })} affiliate-workbench-review-note-text`}
                            >
                              {sample.merchantReviewNote}
                            </TkPrivate>
                          </TkText>
                        </TkInset>
                      ) : null}
                      {canPerformDailyOperations ? <TkCluster justify="end" className="affiliate-workbench-sample-review-actions">
                        {sample.reviewDisposition ===
                        GQL.AffiliateSampleReviewDisposition.SoftRejected ? (
                          canPlatformReview ? (
                            <TkButton
                              variant="secondary"
                              onClick={() =>
                                setSampleReviewCommand({ ...commandBase, kind: "REOPEN" })
                              }
                            >
                              {t("ecommerce.affiliateWorkspace.workbench.reopen")}
                            </TkButton>
                          ) : null
                        ) : (
                          <>
                            <TkButton
                              variant="primary"
                              disabled={!canPlatformReview}
                              onClick={() =>
                                setSampleReviewCommand({ ...commandBase, kind: "APPROVE" })
                              }
                            >
                              {t("ecommerce.affiliateWorkspace.workbench.approveSample")}
                            </TkButton>
                            <TkButton
                              variant="secondary"
                              disabled={!canPlatformReview}
                              onClick={() =>
                                setSampleReviewCommand({
                                  ...commandBase,
                                  kind: "PLATFORM_REJECT",
                                })
                              }
                            >
                              {t("ecommerce.affiliateWorkspace.workbench.platformReject")}
                            </TkButton>
                            <AffiliateSampleIgnoreButton
                              disabled={!canPlatformReview}
                              onClick={() =>
                                setSampleReviewCommand({ ...commandBase, kind: "SOFT_REJECT" })
                              }
                            />
                          </>
                        )}
                        {sample.sampleWorkStatus === GQL.SampleWorkStatus.PlatformStatusUnknown &&
                        sample.reviewDisposition === GQL.AffiliateSampleReviewDisposition.Open ? (
                          <TkText tone="warning" size="supporting">
                            {t("ecommerce.affiliateWorkspace.workbench.sampleSyncUnknown")}
                          </TkText>
                        ) : null}
                      </TkCluster> : null}
                    </TkPanel>
                  );
                })}
                {!sampleQuery.loading &&
                !sampleQuery.error &&
                relationshipSampleApplications.length === 0 ? (
                  <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">
                    {t("ecommerce.affiliateWorkspace.sampleApplication.none")}
                  </TkText>
                ) : null}
                {samplePage?.hasMore ? (
                  <TkButton
                    variant="secondary"
                    disabled={sampleQuery.loading}
                    onClick={loadMoreSamples}
                  >
                    {sampleQuery.loading
                      ? t("common.loading")
                      : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
                  </TkButton>
                ) : null}
              </div>
            ) : null}
            {activeTab === "contents" && relationshipId ? (
              <AffiliateCreatorContentsPanel
                creatorRelationshipId={relationshipId}
                scopeShopId={scopeShopId}
                scopeKey={scopeKey}
                shopLabelFor={relationshipShopName}
              />
            ) : null}
            {activeTab === "platform" ? (
              <div className="affiliate-relationship-work-collaboration-detail-list affiliate-relationship-platform-list">
                {platformQuery.error ? (
                  <AffiliateQueryErrorState
                    error={platformQuery.error}
                    onRetry={() => void platformQuery.refetch()}
                  />
                ) : null}
                {platformQuery.loading && platformCollaborations.length === 0 ? (
                  <AffiliateLoadingState />
                ) : null}
                {platformCollaborations.map((entry) => (
                  <RelationshipPlatformCollaborationCard
                    key={entry.collaboration.id}
                    item={entry}
                    shopLabel={relationshipShopName(entry.collaboration.shopId)}
                    productSummaries={(entry.collaboration.productIds ?? [])
                      .map((productId) =>
                        productSummaryFor(entry.collaboration.shopId, productId),
                      )
                      .filter((product): product is GQL.EcomProductSummary => Boolean(product))}
                  />
                ))}
                {!platformQuery.loading &&
                !platformQuery.error &&
                platformCollaborations.length === 0 ? (
                  <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">
                    {t("ecommerce.affiliateWorkspace.relationshipWorkNoCollaborations")}
                  </TkText>
                ) : null}
                {platformPage?.hasMore ? (
                  <TkButton
                    variant="secondary"
                    disabled={platformQuery.loading}
                    onClick={loadMorePlatformCollaborations}
                  >
                    {platformQuery.loading
                      ? t("common.loading")
                      : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
                  </TkButton>
                ) : null}
              </div>
            ) : null}
            {activeTab === "conversation" ? (
              <div className="affiliate-conversation-tab">
                <TkChatThread className="affiliate-conversation-preview" ref={conversationViewportRef}
                  onScroll={(event) => {
                    const viewport = event.currentTarget;
                    if (viewport.scrollTop <= 48 && viewport.scrollHeight > viewport.clientHeight)
                      void loadOlderConversationMessages();
                  }}>
                  {scopeShopId ? (
                    <p className="affiliate-creator-scope-note">
                      {t("ecommerce.affiliateWorkspace.creatorScope.sharedMessagesHint")}
                    </p>
                  ) : null}
                  {canLoadOlderConversation ? (
                    <TkButton
                      variant="secondary"
                      className="affiliate-conversation-load-more"
                      disabled={conversationLoading}
                      onClick={() => void loadOlderConversationMessages()}
                    >
                      {conversationLoading
                        ? t("common.loading")
                        : t("ecommerce.affiliateWorkspace.conversation.loadOlder")}
                    </TkButton>
                  ) : null}
                  {conversationError ? (
                    <AffiliateQueryErrorState
                      error={conversationError}
                      onRetry={() => void refetchConversationMessages()}
                    />
                  ) : null}
                  {conversationError ? null : conversationLoading &&
                    conversationMessages.length === 0 ? (
                    <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">{t("common.loading")}</TkText>
                  ) : conversationMessages.length === 0 ? (
                    <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">
                      {t(
                        canLoadOlderConversation
                          ? "ecommerce.affiliateWorkspace.creatorScope.noLoadedMessages"
                          : "ecommerce.affiliateWorkspace.conversation.noMessages",
                      )}
                    </TkText>
                  ) : (
                    <MediaGallery>
                      {conversationMessages.map((message) => (
                        <AffiliateCreatorMessageRow
                          key={affiliateCreatorMessageKey(message)}
                          message={message}
                          creatorRelationshipId={relationshipId!}
                          onRefresh={refetchConversationMessages}
                        />
                      ))}
                    </MediaGallery>
                  )}
                </TkChatThread>
                {canPerformDailyOperations ? <TkInset tone="accent" padding="sm" className="affiliate-message-composer">
                  <MessageTranslationPreview controller={translation} />
                  <div className="affiliate-message-composer-head">
                    <div>
                      <TkText as="strong" size="supporting" strong>{t("ecommerce.affiliateWorkspace.messageComposerTitle")}</TkText>
                      <TkText tone="muted" size="supporting" truncate>{t("ecommerce.affiliateWorkspace.messageComposerPartsHint")}</TkText>
                    </div>
                  </div>
                  <div className="affiliate-message-composer-route">
                    <Select value={effectiveComposerChannel} className="affiliate-message-composer-channel"
                      disabled={translation.locked || sendingMessage || sendingInvitation || uploadingAttachments}
                      onChange={value => { setComposerChannel(value as GQL.AffiliateMessageChannel); setComposerContactId(""); setComposerSubject(""); }}
                      options={[
                        { value: GQL.AffiliateMessageChannel.PlatformChat, label: t("ecommerce.affiliateWorkspace.messageChannels.PLATFORM_CHAT") },
                        { value: GQL.AffiliateMessageChannel.Whatsapp, label: "WhatsApp" },
                        { value: GQL.AffiliateMessageChannel.Email, label: t("ecommerce.affiliateWorkspace.messageChannels.EMAIL") },
                      ]} ariaLabel={t("ecommerce.affiliateWorkspace.campaignReply.channel")} />
                    {composerUsesShop ? <>
                      <Select value={composerShopId} onChange={setComposerShopId} className="affiliate-message-composer-identity"
                        disabled={translation.locked || sendingMessage || sendingInvitation || Boolean(scopeShopId)}
                        ariaLabel={t("ecommerce.affiliateWorkspace.selectMessageShop")}
                        options={(scopeShopId ? [scopeShopId] : includedShopIds).map(shopId => {
                          const label = relationshipShopName(shopId);
                          return { value: shopId, label: label.text, sensitive: label.sensitive,
                            searchTerms: shopSelectSearchTerms(entityStore.shops.find(candidate => candidate.id === shopId), shopId) };
                        })} placeholder={t("ecommerce.affiliateWorkspace.selectMessageShop")} searchable searchPlaceholder={t("common.searchShops")} />
                      {relationshipId && composerShopId ? <AffiliateCampaignInvitationComposer
                        key={`${relationshipId}:${composerShopId}`} shopId={composerShopId} creatorRelationshipId={relationshipId}
                        replyToLifecycleEventId={pendingReplyToLifecycleEventId}
                        disabled={translation.locked || sendingMessage || uploadingAttachments || markingConversationHandled}
                        onBusyChange={setSendingInvitation}
                        onSent={() => {
                          setPendingReplyToLifecycleEventId(undefined);
                          conversationAutoScrollPendingRef.current = true;
                          onWorkbenchEntityChanged?.();
                          showToast(t("ecommerce.affiliateWorkspace.campaignInvitation.sent"), "success");
                          refreshSentMessageHistory();
                        }} /> : null}
                    </> : <Select value={effectiveComposerContactId} onChange={setComposerContactId}
                      className="affiliate-message-composer-identity" disabled={translation.locked || sendingMessage || sendingInvitation || composerContactsLoading}
                      options={composerAccountOptions} searchable
                      placeholder={composerContactsLoading ? t("common.loading") : t("ecommerce.affiliateWorkspace.campaignReply.account")}
                      searchPlaceholder={t("ecommerce.affiliateWorkspace.campaignReply.searchAccounts")}
                      ariaLabel={t("ecommerce.affiliateWorkspace.campaignReply.account")} />}
                    {effectiveComposerChannel === GQL.AffiliateMessageChannel.Email ? <TkField className="affiliate-message-composer-subject"
                      label={t("ecommerce.affiliateWorkspace.messageComposerEmailSubject")} hideLabel
                      value={composerSubject} disabled={translation.locked || sendingMessage}
                      onChange={event => setComposerSubject(event.target.value)}
                      placeholder={t("ecommerce.affiliateWorkspace.messageComposerEmailSubject")} /> : null}
                  </div>
                  {!composerUsesShop && composerContactsError ? <AffiliateQueryErrorState error={composerContactsError} onRetry={() => void refetchComposerContacts()} />
                    : !composerUsesShop && !composerContactsLoading && !composerAccountOptions.length ? <TkText as="p" tone="muted" size="supporting">{t("ecommerce.affiliateWorkspace.campaignReply.noAccounts")}</TkText> : null}
                  {messageHistorySync ? (
                    <TkAlert
                      tone={messageHistorySync === "failed" ? "warning" : "info"}
                      title={t(
                        `ecommerce.affiliateWorkspace.messageSendError.${messageHistorySync === "failed" ? "historyFailed" : "historyRefreshing"}`,
                      )}
                      actions={
                        messageHistorySync === "failed" ? (
                          <TkButton
                            size="sm"
                            variant="secondary"
                            onClick={refreshSentMessageHistory}
                          >
                            {t("common.refresh")}
                          </TkButton>
                        ) : undefined
                      }
                    >
                      {t("ecommerce.affiliateWorkspace.messageSendError.doNotResend")}
                    </TkAlert>
                  ) : null}
                  {messageSendError ? (
                    <AffiliateMessageSendError
                      message={messageSendError}
                      onDismiss={() => setMessageSendError(null)}
                    />
                  ) : null}
                  <TkTextArea
                    className="affiliate-message-composer-text"
                    label={t("ecommerce.affiliateWorkspace.messageComposerPlaceholder")}
                    hideLabel
                    size="sm"
                    ref={composerTextareaRef}
                    value={composerText}
                    disabled={translation.locked || sendingMessage}
                    onChange={(event) => setComposerText(event.target.value)}
                    onPaste={attachmentDrafts.onPaste}
                    placeholder={t("ecommerce.affiliateWorkspace.messageComposerPlaceholder")}
                    rows={2}
                  />
                  <MessageAttachmentPreviews
                    items={attachmentDrafts.items}
                    onRemove={attachmentDrafts.remove}
                    disabled={translation.locked || sendingMessage || sendingInvitation}
                    extra={item => effectiveComposerChannel === GQL.AffiliateMessageChannel.Email && item.value && item.file.type.startsWith("image/") ? (
                      <TkCheckbox
                        label={t("ecommerce.affiliateWorkspace.messageComposerInline")}
                        checked={item.value.inline}
                        disabled={translation.locked || sendingMessage || sendingInvitation}
                        onChange={(inline) => attachmentDrafts.updateValue(item.id, { ...item.value!, inline })}
                      />
                    ) : null}
                  />
                  {tooManyMessageParts ? <TkAlert tone="warning">{t("messageAttachments.tooManyParts")}</TkAlert> : null}
                  <div className="affiliate-message-composer-footer">
                    <div className="affiliate-message-composer-footer-tools">
                      <MessageEmojiButton
                        key={`${scopeKey}:${effectiveComposerChannel}:${composerShopId}:${composerContactId}`}
                        textareaRef={composerTextareaRef}
                        onValueChange={setComposerText}
                        disabled={translation.locked || sendingMessage || sendingInvitation}
                      />
                      <input
                        ref={composerFileInputRef}
                        hidden
                        type="file"
                        multiple
                        disabled={translation.locked || sendingMessage || sendingInvitation || uploadingAttachments || attachmentDrafts.items.length >= 10}
                        onChange={(event) => {
                          void attachmentDrafts.addFiles(event.currentTarget.files);
                          event.currentTarget.value = "";
                        }}
                      />
                      <TkButton
                        variant="secondary"
                        size="sm"
                        type="button"
                        disabled={translation.locked || sendingMessage || sendingInvitation || uploadingAttachments || attachmentDrafts.items.length >= 10}
                        onClick={() => composerFileInputRef.current?.click()}
                      >
                        {uploadingAttachments
                          ? t("common.loading")
                          : t("ecommerce.affiliateWorkspace.messageComposerAddFiles")}
                      </TkButton>
                      <TkText tone="muted" size="supporting" truncate>
                        {t("ecommerce.affiliateWorkspace.messageComposerAttachmentCount", {
                          count: attachmentDrafts.items.length,
                        })}
                      </TkText>
                    </div>
                    <div className="affiliate-message-composer-footer-actions">
                      {pendingReplyToLifecycleEventId && hasPendingProposal ? (
                        <TkText tone="muted" size="supporting">
                          {t("ecommerce.affiliateWorkspace.manualMessageProposalHint")}
                        </TkText>
                      ) : pendingReplyToLifecycleEventId ? (
                        <TkButton
                          variant="secondary"
                          size="sm"
                          type="button"
                          disabled={
                            translation.locked || markingConversationHandled || sendingMessage || sendingInvitation || uploadingAttachments
                          }
                          onClick={() => void markConversationHandled()}
                        >
                          {markingConversationHandled
                            ? t("common.loading")
                            : t("ecommerce.affiliateWorkspace.manualMessageNoReplyNeeded")}
                        </TkButton>
                      ) : null}
                      <TkButton type="button" variant="secondary" size="sm"
                        disabled={translation.locked || !entityStore.currentUser || !composerText.trim() || !composerRouteReady ||
                          sendingMessage || sendingInvitation || markingConversationHandled || uploadingAttachments || !attachmentDrafts.ready || tooManyMessageParts}
                        onClick={() => void translation.generate()}>{t("messageTranslation.button")}</TkButton>
                      <TkButton
                        variant="primary"
                        size="sm"
                        type="button"
                        disabled={
                          translation.locked || !composerRouteReady ||
                          sendingMessage || sendingInvitation ||
                          markingConversationHandled ||
                          uploadingAttachments || !attachmentDrafts.ready || tooManyMessageParts ||
                          (!composerText.trim() && stagedAttachments.length === 0)
                        }
                        onClick={() => void submitComposerMessage()}
                      >
                        {sendingMessage ? t("common.loading") : t("chat.send")}
                      </TkButton>
                    </div>
                  </div>
                </TkInset> : null}
              </div>
            ) : null}
            {activeTab === "activity" ? (
              <TkLaneTimeline>
                <TkLaneLegend
                  creator={t("ecommerce.affiliateWorkspace.historyActors.CREATOR_ACTION")}
                  system={t("ecommerce.affiliateWorkspace.historyActors.SYSTEM_RECORD")}
                  operator={t("ecommerce.affiliateWorkspace.historyActors.STAFF_ACTION")}
                />
                {relationshipTimelineError ? (
                  <AffiliateQueryErrorState
                    error={relationshipTimelineError}
                    onRetry={() => void refetchRelationshipTimeline()}
                  />
                ) : null}
                {canLoadOlderActivity ? (
                  <TkButton
                    variant="secondary"
                    className="affiliate-conversation-load-more"
                    type="button"
                    disabled={relationshipTimelineLoading}
                    onClick={loadOlderActivity}
                  >
                    {relationshipTimelineLoading
                      ? t("common.loading")
                      : t("ecommerce.affiliateWorkspace.activity.loadOlder")}
                  </TkButton>
                ) : null}
                {relationshipTimelineLoading && activityEntries.length === 0 ? (
                  <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">{t("common.loading")}</TkText>
                ) : activityEntries.length > 0 ? (
                  activityEntries.map((entry) => (
                    <RelationshipTimelineEntry key={entry.id} entry={entry} />
                  ))
                ) : relationshipTimelineError ? null : (
                  <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">
                    {t("ecommerce.affiliateWorkspace.noActivityYet")}
                  </TkText>
                )}
                <div ref={activityBottomRef} aria-hidden="true" />
              </TkLaneTimeline>
            ) : null}
          </div>
        </TkModalPanes>
      </AffiliateDetailModal>
      <ConfirmDialog
        isOpen={pendingScopeShopId !== null}
        title={t("ecommerce.affiliateWorkspace.creatorScope.changeView")}
        message={t("ecommerce.affiliateWorkspace.creatorScope.discardDraftHint")}
        confirmLabel={t("ecommerce.affiliateWorkspace.creatorScope.discardAndSwitch")}
        cancelLabel={t("common.cancel")}
        onCancel={() => setPendingScopeShopId(null)}
        onConfirm={() => {
          if (pendingScopeShopId !== null) applyScope(pendingScopeShopId);
        }}
      />
      <AffiliateSampleReviewDialog
        open={Boolean(sampleReviewCommand)}
        kind={sampleReviewCommand?.kind ?? "APPROVE"}
        busy={reviewSampleState.loading || reopenSampleState.loading || sampleIgnore.busy}
        ignorePhase={sampleIgnore.phase}
        rejectReason={sampleRejectReason}
        rejectExplanation={sampleRejectExplanation}
        reviewNote={sampleReviewNote}
        onRejectReason={setSampleRejectReason}
        onRejectExplanation={setSampleRejectExplanation}
        onReviewNote={setSampleReviewNote}
        onClose={closeSampleReviewDialog}
        onConfirm={() => void executeSampleReviewCommand()}
        onCheck={() => void executeSampleReviewCommand()}
      />
      <ConfirmDialog
        isOpen={Boolean(pendingOwnershipConfirmation)}
        onCancel={() => setPendingOwnershipConfirmation(null)}
        onConfirm={confirmOwnershipChange}
        title={
          pendingOwnershipConfirmation?.kind === "OWNER"
            ? t("ecommerce.affiliateWorkspace.relationshipOwner")
            : t("ecommerce.affiliateWorkspace.relationshipAiParticipation")
        }
        message={
          pendingOwnershipConfirmation?.kind === "OWNER"
            ? t("ecommerce.affiliateWorkspace.relationshipOwnerChangeConfirm")
            : t("ecommerce.affiliateWorkspace.relationshipProtectionChangeConfirm")
        }
        confirmLabel={
          pendingOwnershipConfirmation?.kind === "OWNER"
            ? t("ecommerce.affiliateTeam.assignDeveloper")
            : relationshipProtection
              ? t("ecommerce.affiliateTeam.removeProtection", { defaultValue: "Remove protection" })
              : t("ecommerce.affiliateTeam.addProtectedCreator")
        }
        cancelLabel={t("common.cancel")}
        confirmVariant={pendingOwnershipConfirmation?.kind === "OWNER" ? "primary" : "danger"}
      />
    </>
  );
});

const CreatorProfilePanel = observer(function CreatorProfilePanel({
  profile,
  performance,
  payload,
  loading,
  onRefresh,
}: {
  profile: GQL.AffiliateCreatorIdentity | null;
  performance: GQL.AffiliateCreatorPerformanceCurrent | null;
  payload: GQL.AffiliateCreatorProfilePayload | null;
  loading: boolean;
  onRefresh: () => void;
}) {
  const { t, i18n } = useTranslation();
  const categoryStore = useEntityStore();
  const categoryLocale = (i18n.resolvedLanguage ?? i18n.language).split(/[-_]/)[0];
  useEffect(() => {
    void categoryStore.ensureCategories(categoryLocale).catch(error => {
      console.warn("Failed to refresh product category dictionary", error);
    });
  }, [categoryStore, categoryLocale]);
  if (!profile) {
    return (
      <TkText as="div" tone="muted" size="supporting" className="affiliate-proposal-empty">
        {loading
          ? t("common.loading")
          : t("ecommerce.affiliateWorkspace.creatorDetail.profileUnavailable", {
              defaultValue: "Creator profile is not available yet.",
            })}
      </TkText>
    );
  }
  const handle = creatorTikTokHandle(profile);
  const platformId = creatorPlatformIdentity(profile);
  const marketplaceBio = profile.bioDescription?.trim() || null;
  const marketplaceMetrics = buildMarketplaceMetricRows(performance, t);
  const unknownValue = t("ecommerce.affiliateWorkspace.creatorDetail.unknown");
  const categoryIds = performance?.categoryIds ?? [];
  const categorySummary = categoryIds?.length ? categoryIds.slice(0, 8).map(id =>
    id === "-1" ? t("ecommerce.affiliateWorkspace.creatorPerformance.other")
      : (performance?.market ? categoryStore.productCategoryName(categoryLocale, performance.market, id) : null)
        ?? t("ecommerce.affiliateWorkspace.creatorPerformance.categoryId", { id }),
  ).join(", ") : null;

  const freshnessLabel = payload
    ? t(`ecommerce.affiliateWorkspace.creatorDetail.freshness.${payload.freshnessStatus}`, {
        defaultValue: formatAffiliateEnumLabel(payload.freshnessStatus),
      })
    : t("ecommerce.affiliateWorkspace.creatorDetail.cachedData", { defaultValue: "Cached data" });

  return (
    <div className="affiliate-creator-profile-panel">
      <TkPanel variant="subtle" padding="none">
        <TkPanelHeader
          headingLevel={3}
          eyebrow={t("ecommerce.affiliateWorkspace.relationshipPanelProfile")}
          title={t("ecommerce.affiliateWorkspace.creatorDetail.marketplacePerformance")}
          actions={
        <div className="affiliate-creator-profile-freshness">
          <TkBadge tone={payload?.refreshErrorCode ? "warning" : "success"}>{freshnessLabel}</TkBadge>
          <TkButton
            variant="secondary"
            size="sm"
            type="button"
            disabled={loading}
            onClick={onRefresh}
          >
            {loading
              ? t("common.loading")
              : t("ecommerce.affiliateWorkspace.creatorDetail.refresh", {
                  defaultValue: "Refresh profile",
                })}
          </TkButton>
        </div>
          }
        />
      </TkPanel>

      {payload?.refreshErrorMessage ? (
        <TkAlert
          tone="warning"
          title={t("ecommerce.affiliateWorkspace.creatorDetail.refreshFailed", {
            defaultValue: "Refresh failed",
          })}
        >
          {payload.refreshErrorMessage}
        </TkAlert>
      ) : null}

      <div className="affiliate-creator-profile-dashboard">
        <div className="affiliate-creator-profile-main">
          <TkPanel as="section" variant="framed" padding="md" className="affiliate-creator-detail-section affiliate-creator-profile-performance">
            <div className={`${tkTextRole.label} affiliate-card-section-label`}>
              {t("ecommerce.affiliateWorkspace.creatorDetail.marketplacePerformance")}
            </div>
            {marketplaceMetrics.length ? (
              <TkStatGrid minItemWidth="sm">
                {marketplaceMetrics.map((metric) => (
                  <TkMetric
                    key={metric.label}
                    label={metric.label}
                    value={metric.value || unknownValue}
                  />
                ))}
              </TkStatGrid>
            ) : (
              <TkInset padding="sm" className="affiliate-creator-detail-copy"><TkText as="div" tone="secondary" size="supporting">
                {t("ecommerce.affiliateWorkspace.creatorDetail.noMarketplacePerformance")}
              </TkText></TkInset>
            )}
          </TkPanel>
        </div>

        <aside className="affiliate-creator-profile-sidebar">
          <TkPanel as="section" variant="framed" padding="md" className="affiliate-creator-detail-section affiliate-creator-profile-facts">
            <div className={`${tkTextRole.label} affiliate-card-section-label`}>
              {t("ecommerce.affiliateWorkspace.creatorDetail.profileFacts")}
            </div>
            <TkKeyValueList
              columns="single"
              labelWidth="sm"
              items={[
                {
                  id: "followers",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.followers"),
                  value: formatCount(performance?.followerCount) || unknownValue,
                },
                {
                  id: "market",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.market"),
                  value: (payload?.market ?? performance?.market) || unknownValue,
                },
                {
                  id: "platform",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.platform"),
                  value:
                    t(`ecommerce.platform.${profile.platform}`, {
                      defaultValue: profile.platform,
                    }) || unknownValue,
                },
                {
                  id: "preciseData",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.preciseData"),
                  value: performance
                    ? performance.preciseDataAuthorized
                      ? t("common.yes")
                      : t("common.no")
                    : unknownValue,
                },
                {
                  id: "lastUpdated",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.lastUpdated"),
                  value: performance?.observedAt
                    ? formatProposalTime(performance.observedAt)
                    : profile.lastObservedAt
                      ? formatProposalTime(profile.lastObservedAt)
                      : unknownValue,
                },
                {
                  id: "source",
                  label: t("ecommerce.affiliateWorkspace.creatorDetail.source"),
                  value: performance?.sourceType
                    ? t(
                        `ecommerce.affiliateWorkspace.creatorDetail.sourceTypes.${performance.sourceType}`,
                        { defaultValue: formatAffiliateEnumLabel(performance.sourceType) },
                      )
                    : unknownValue,
                },
              ]}
            />
          </TkPanel>
        </aside>

        {!loading || performance?.details ? (
          <CreatorPerformanceInsights details={performance?.details} market={performance?.market} />
        ) : null}

        <div className="affiliate-creator-profile-footer-grid">
          <TkPanel as="section" variant="framed" padding="md" className="affiliate-creator-detail-section">
            <div className={`${tkTextRole.label} affiliate-card-section-label`}>
              {t("ecommerce.affiliateWorkspace.creatorDetail.bio")}
            </div>
            <TkInset padding="sm" className="affiliate-creator-detail-copy affiliate-creator-detail-bio"><TkText as="div" tone="secondary" size="supporting" preserveBreaks>
              {marketplaceBio || t("ecommerce.affiliateWorkspace.creatorDetail.noBio")}
            </TkText></TkInset>
          </TkPanel>
          <TkPanel as="section" variant="framed" padding="md" className="affiliate-creator-detail-section">
            <div className={`${tkTextRole.label} affiliate-card-section-label`}>
              {t("ecommerce.affiliateWorkspace.creatorDetail.creatorSignals")}
            </div>
            <TkInset padding="sm" className="affiliate-creator-detail-copy"><TkText as="div" tone="secondary" size="supporting">
              {categorySummary
                ? t("ecommerce.affiliateWorkspace.creatorDetail.categorySummary", {
                    categories: categorySummary,
                  })
                : t("ecommerce.affiliateWorkspace.creatorDetail.noSignals")}
            </TkText></TkInset>
          </TkPanel>
          <TkPanel as="section" variant="framed" padding="md" className="affiliate-creator-detail-section affiliate-creator-profile-identifiers">
            <div className={`${tkTextRole.label} affiliate-card-section-label`}>
              {t("ecommerce.affiliateWorkspace.creatorDetail.identifiers")}
            </div>
            <TkInset padding="none" className="affiliate-creator-detail-id-list">
              {handle ? (
                <CreatorDetailCopyRow
                  label={t("ecommerce.affiliateWorkspace.creatorDetail.tiktokHandle")}
                  value={normalizeTikTokUsername(handle) ?? ""}
                  copyLabelKey="ecommerce.affiliateWorkspace.copyCreatorHandle"
                  copiedMessageKey="ecommerce.affiliateWorkspace.creatorHandleCopied"
                />
              ) : null}
              {platformId ? (
                <CreatorDetailCopyRow
                  label={t("ecommerce.affiliateWorkspace.creatorPlatformIdLabel")}
                  value={platformId}
                  copyLabelKey="ecommerce.affiliateWorkspace.copyCreatorPlatformId"
                  copiedMessageKey="ecommerce.affiliateWorkspace.creatorPlatformIdCopied"
                />
              ) : null}
              {profile.creatorImId ? (
                <CreatorDetailCopyRow
                  label={t("ecommerce.affiliateWorkspace.creatorDetail.creatorImId")}
                  value={profile.creatorImId}
                  copyLabelKey="ecommerce.affiliateWorkspace.copyCreatorPlatformId"
                  copiedMessageKey="ecommerce.affiliateWorkspace.creatorPlatformIdCopied"
                />
              ) : null}
              {profile.profileTtUri ? (
                <CreatorDetailCopyRow
                  label={t("ecommerce.affiliateWorkspace.creatorDetail.profileUri")}
                  value={profile.profileTtUri}
                  copyLabelKey="ecommerce.affiliateWorkspace.copyCreatorPlatformId"
                  copiedMessageKey="ecommerce.affiliateWorkspace.creatorPlatformIdCopied"
                />
              ) : null}
            </TkInset>
          </TkPanel>
        </div>
      </div>
    </div>
  );
});

function latestCreatorPerformance(
  profile: GQL.AffiliateCreatorIdentity,
): GQL.AffiliateCreatorPerformanceCurrent | null {
  const projections = profile.currentPerformance ?? [];
  return (
    [...projections].sort(
      (left, right) => new Date(right.observedAt).getTime() - new Date(left.observedAt).getTime(),
    )[0] ?? null
  );
}

function buildMarketplaceMetricRows(
  performance: GQL.AffiliateCreatorPerformanceCurrent | null,
  t: ReturnType<typeof useTranslation>["t"],
): Array<{ label: string; value: string }> {
  if (!performance) return [];
  const rows: Array<{ label: string; value: string | null }> = [
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.totalGmv"),
      value: formatPerformanceMoney(performance.gmv),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.videoGmv"),
      value: formatPerformanceMoney(performance.videoGmv),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.liveGmv"),
      value: formatPerformanceMoney(performance.liveGmv),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.gpm"),
      value: formatPerformanceMoney(performance.gpm),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.unitsSold"),
      value: formatCount(performance.unitsSold),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.ecVideos"),
      value: formatCount(performance.videoCount),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.ecLives"),
      value: formatCount(performance.liveCount),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.avgVideoViews"),
      value: formatCount(performance.averageVideoViews),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.engagementRate"),
      value: formatPerformanceRate(performance.engagementRate),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.rating"),
      value: performance.ratingScore == null ? null : String(performance.ratingScore),
    },
    {
      label: t("ecommerce.affiliateWorkspace.creatorDetail.pps"),
      value: performance.pps == null ? null : String(performance.pps),
    },
    {
      // Sample-to-post rate is its own platform metric; engagement rate has its
      // own row above and must never stand in for it.
      label: t("ecommerce.affiliateWorkspace.creatorDetail.postRate"),
      value: formatPerformanceRate(performance.postRate),
    },
  ];
  return rows.filter((row): row is { label: string; value: string } => Boolean(row.value));
}

function formatPerformanceMoney(
  metric: GQL.AffiliateCreatorPerformanceMoneyMetric | null | undefined,
): string | null {
  if (!metric) return null;
  if (metric.amount != null) {
    return formatCreatorMoney(String(metric.amount), metric.currency);
  }
  if (metric.minimumAmount != null && metric.maximumAmount != null) {
    const minText =
      formatCreatorMoney(String(metric.minimumAmount), metric.currency) ??
      String(metric.minimumAmount);
    const maxText =
      formatCreatorMoney(String(metric.maximumAmount), metric.currency) ??
      String(metric.maximumAmount);
    return `${minText} - ${maxText}`;
  }
  return null;
}

function formatCreatorMoney(
  amount: string | null | undefined,
  currency?: string | null,
): string | null {
  if (!amount) return null;
  const numeric = Number(amount);
  if (!Number.isFinite(numeric) || !currency) return amount;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: Number.isInteger(numeric) ? 0 : 2,
    }).format(numeric);
  } catch {
    return `${currency} ${amount}`;
  }
}

function formatPerformanceRate(value: number | null | undefined): string | null {
  if (value == null || !Number.isFinite(value)) return null;
  const percentage = value <= 1 ? value * 100 : value;
  return `${percentage.toFixed(1)}%`;
}

function CreatorDetailCopyRow({
  label,
  value,
  muted,
  copyLabelKey,
  copiedMessageKey,
  tone = "platform",
}: {
  label: string;
  value: string;
  muted?: boolean;
  copyLabelKey: string;
  copiedMessageKey: string;
  tone?: "platform" | "system";
}) {
  return (
    <TkInset
      padding="sm"
      dashed={muted}
      className="affiliate-creator-detail-id-row"
    >
      <TkText tone="muted" size="supporting">
        {label}
      </TkText>
      <CopyInlineValue
        value={value}
        className={`affiliate-id-copy-button ${tone === "system" ? "affiliate-system-id-copy" : "affiliate-platform-id-copy"} affiliate-creator-detail-copy-button`}
        tone={tone === "system" ? "muted" : "accent"}
        copiedMessageKey={copiedMessageKey}
        copyLabelKey={copyLabelKey}
      />
    </TkInset>
  );
}

function CreatorPlatformId({
  handle,
  platformId,
  showProfileLink = false,
}: {
  handle: string | null;
  platformId: string | null;
  /** The creator detail header also offers the creator's TikTok profile, opened in a new tab. */
  showProfileLink?: boolean;
}) {
  if (!handle && !platformId) return null;
  return (
    <span className="affiliate-creator-platform-row">
      {handle ? (
        <>
          <span className={`${tkTextRole.label} affiliate-creator-platform-label`}>TikTok</span>
          <CreatorHandleCopy handle={handle} />
          {showProfileLink ? <CreatorTikTokProfileLink handle={handle} /> : null}
        </>
      ) : null}
      <PlatformIdCopy
        value={platformId}
        labelKey="ecommerce.affiliateWorkspace.copyCreatorPlatformId"
      />
    </span>
  );
}

function CreatorPlatformHandle({ handle }: { handle: string | null }) {
  if (!handle) return null;
  return (
    <span className="affiliate-creator-platform-row">
      <span className={`${tkTextRole.label} affiliate-creator-platform-label`}>TikTok</span>
      <CreatorHandleCopy handle={handle} />
    </span>
  );
}

/** A creator's public TikTok profile page, or null when the handle names no username. */
export function creatorTikTokProfileUrl(handle: string | null | undefined): string | null {
  const username = normalizeTikTokUsername(handle);
  return username ? `https://www.tiktok.com/@${encodeURIComponent(username)}` : null;
}

function CreatorTikTokProfileLink({ handle }: { handle: string }) {
  const { t } = useTranslation();
  const url = creatorTikTokProfileUrl(handle);
  if (!url) return null;
  return (
    <TkIconButton
      label={t("ecommerce.affiliateWorkspace.openCreatorTikTokProfile")}
      size="sm"
      variant="ghost"
      onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
    >
      <ExternalLinkIcon />
    </TkIconButton>
  );
}

function CreatorHandleCopy({ handle }: { handle: string }) {
  const username = normalizeTikTokUsername(handle);
  if (!username) return null;
  return (
    <CopyInlineValue
      value={username}
      displayValue={`@${username}`}
      className="affiliate-id-copy-button affiliate-platform-id-copy"
      tone="accent"
      copyLabelKey="ecommerce.affiliateWorkspace.copyCreatorHandle"
      copiedMessageKey="ecommerce.affiliateWorkspace.creatorHandleCopied"
    />
  );
}

function SystemIdCopy({
  value,
  compact = false,
  labelKey = "ecommerce.affiliateWorkspace.copySystemId",
}: {
  value?: string | null;
  compact?: boolean;
  labelKey?: string;
}) {
  if (!value) return null;
  return (
    <CopyInlineValue
      value={value}
      compact={compact}
      className="affiliate-id-copy-button affiliate-system-id-copy"
      tone="muted"
      copiedMessageKey="ecommerce.affiliateWorkspace.systemIdCopied"
      copyLabelKey={labelKey}
    />
  );
}

function PlatformIdCopy({
  value,
  compact = false,
  labelKey = "ecommerce.affiliateWorkspace.copyPlatformId",
}: {
  value?: string | null;
  compact?: boolean;
  labelKey?: string;
}) {
  if (!value) return null;
  return (
    <CopyInlineValue
      value={value}
      compact={compact}
      className="affiliate-id-copy-button affiliate-platform-id-copy"
      tone="accent"
      copiedMessageKey="ecommerce.affiliateWorkspace.platformIdCopied"
      copyLabelKey={labelKey}
    />
  );
}

function CopyInlineValue({
  value,
  displayValue,
  compact = false,
  className,
  tone,
  copiedMessageKey,
  copyLabelKey,
}: {
  value: string;
  displayValue?: string;
  compact?: boolean;
  className: string;
  tone: "muted" | "accent";
  copiedMessageKey: string;
  copyLabelKey: string;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  async function copyValue(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error(t("ecommerce.affiliateWorkspace.copyFailed"));
      }
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showToast(t(copiedMessageKey), "success");
      window.setTimeout(() => setCopied(false), 1200);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("ecommerce.affiliateWorkspace.copyFailed"),
        "error",
      );
    }
  }

  // A copy chip inside a clickable row must not open the row, but Escape still reaches the dialog.
  function stopRowActivation(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") event.stopPropagation();
  }

  if (compact)
    return (
      <TkIconButton
        label={copied ? t(copiedMessageKey) : t(copyLabelKey)}
        size="sm"
        variant="ghost"
        onClick={copyValue}
        onKeyDown={stopRowActivation}
      >
        <CopyIcon />
      </TkIconButton>
    );

  return (
    <TkCopyChip
      className={className}
      tone={tone}
      onClick={copyValue}
      onKeyDown={stopRowActivation}
      aria-label={t(copyLabelKey)}
      title={copied ? t(copiedMessageKey) : t(copyLabelKey)}
    >
      {displayValue ?? (copied ? t(copiedMessageKey) : t(copyLabelKey))}
    </TkCopyChip>
  );
}

function creatorPrimaryName(profile: GQL.AffiliateCreatorIdentity, fallback: string): string {
  const nickname = profile.nickname?.trim();
  const username = normalizeTikTokUsername(profile.username);
  if (nickname) return nickname;
  if (username) return `@${username}`;
  return fallback;
}

function creatorTikTokHandle(profile: GQL.AffiliateCreatorIdentity): string | null {
  const username = normalizeTikTokUsername(profile.username);
  if (!username) return null;
  const nickname = profile.nickname?.trim();
  if (!nickname || nickname === username || nickname === `@${username}`) return null;
  return `@${username}`;
}

function creatorPlatformIdentity(profile: GQL.AffiliateCreatorIdentity): string | null {
  return profile.creatorOpenId || profile.creatorImId || null;
}

function normalizeTikTokUsername(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.replace(/^@+/, "");
}

export function getProposalActionProductId(proposal: GQL.ActionProposal | null): string | null {
  if (!proposal) return null;
  const directProductId =
    proposal.messageIntent?.parts.find((part) => part.productId)?.productId ??
    proposal.campaignProductUpdateIntent?.productId ??
    (proposal.sampleReviewIntent ? proposal.productId : null) ??
    null;
  if (directProductId) return directProductId;
  for (const step of proposal.steps ?? []) {
    const stepProductId =
      step.messageIntent?.parts.find((part) => part.productId)?.productId ??
      step.campaignProductUpdateIntent?.productId ??
      (step.sampleReviewIntent ? step.productId : null) ??
      null;
    if (stepProductId) return stepProductId;
  }
  return null;
}

function findProposalPredictionSnapshot(
  proposal: GQL.ActionProposal,
): AffiliatePredictionSnapshotView | null {
  const snapshots = proposal.predictionSnapshots ?? [];
  if (!snapshots.length) return null;
  return (
    sortPredictionSnapshotsByCaptureTime(snapshots as AffiliatePredictionSnapshotView[])[0] ?? null
  );
}

function sortPredictionSnapshotsByCaptureTime(
  snapshots: AffiliatePredictionSnapshotView[],
): AffiliatePredictionSnapshotView[] {
  return [...snapshots].sort((a, b) => {
    const aTime = new Date(a.capturedAt ?? a.predictedAt ?? 0).getTime();
    const bTime = new Date(b.capturedAt ?? b.predictedAt ?? 0).getTime();
    return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
  });
}

/**
 * Classifies a snapshot's backend-frozen evidence:
 * - EVIDENCE: the typed `predictionEvidence` field is present (written
 *   verbatim by the backend at prediction time).
 * - REQUEST_FAILED: evidence is null and the snapshot's own status is not OK
 *   — the prediction request itself failed; render from status/message.
 * - CONTRACT_VIOLATION: snapshot status OK but evidence absent — the backend
 *   contract guarantees evidence on successful requests, so surface it loudly
 *   instead of guessing.
 */
export function resolvePredictionEvidenceState(
  snapshot: AffiliatePredictionSnapshotView | null,
): AffiliatePredictionEvidenceState | null {
  if (!snapshot) return null;
  if (snapshot.predictionEvidence) {
    return { kind: "EVIDENCE", evidence: snapshot.predictionEvidence };
  }
  if (snapshot.status !== "OK") {
    return {
      kind: "REQUEST_FAILED",
      status: snapshot.status,
      message: snapshot.message ?? null,
    };
  }
  return { kind: "CONTRACT_VIOLATION" };
}

function getPredictionSalesJudgmentLabel(
  expectedSalesUnits: number | null,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (typeof expectedSalesUnits !== "number") {
    return t("ecommerce.affiliateWorkspace.predictionComparison.forecastAvailable");
  }
  if (expectedSalesUnits < 1) {
    return t("ecommerce.affiliateWorkspace.predictionComparison.lowExpectedSales");
  }
  if (expectedSalesUnits < 3) {
    return t("ecommerce.affiliateWorkspace.predictionComparison.modestExpectedSales");
  }
  return t("ecommerce.affiliateWorkspace.predictionComparison.strongExpectedSales");
}

function formatProposalTime(value: string | null | undefined): string {
  return formatLocalizedDateTime(value, panelI18n.language, undefined, value ?? "—");
}

function formatProposalTableTime(value: string | null | undefined): string {
  return formatLocalizedTime(value, panelI18n.language);
}

function formatProposalTableDate(value: string | null | undefined): string {
  return formatLocalizedDate(
    value,
    panelI18n.language,
    { year: "numeric", month: "short", day: "2-digit" },
    value ?? "—",
  );
}

function formatCount(value?: number | null): string | null {
  if (value == null) return null;
  return new Intl.NumberFormat(undefined, {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: value >= 10000 ? 1 : 0,
  }).format(value);
}

function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: Math.abs(value) < 10 ? 1 : 0,
  }).format(value);
}

export function formatExpectedSalesUnits(value: number): string {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** The seller's name for a TikTok collaboration type (README wording rule: never the enum). */
function affiliateCollaborationTypeLabel(
  t: ReturnType<typeof useTranslation>["t"],
  type: string | null | undefined,
): string {
  if (!type) return "—";
  return t(`ecommerce.affiliateWorkspace.collaborationTypes.${type}`, {
    defaultValue: formatAffiliateEnumLabel(type),
  });
}

/** The seller's name for a TikTok collaboration status. */
function affiliateCollaborationStatusLabel(
  t: ReturnType<typeof useTranslation>["t"],
  status: string | null | undefined,
): string {
  if (!status) return "—";
  return t(`ecommerce.affiliateWorkspace.collaborationStatuses.${status}`, {
    defaultValue: formatAffiliateEnumLabel(status),
  });
}

function formatAffiliateEnumLabel(value: string | null | undefined): string {
  if (!value) return "—";
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatCompactIdentifier(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  if (maxLength <= 8) return value.slice(0, maxLength);
  const sideLength = Math.floor((maxLength - 1) / 2);
  const tailLength = maxLength - sideLength - 1;
  return `${value.slice(0, sideLength)}…${value.slice(-tailLength)}`;
}

/**
 * The manual tag audit trail is the ordinary lifecycle event stream — there is
 * no separate tag history query — so the most recent change is the newest
 * TAG_ADDED / TAG_REMOVED item on the relationship timeline.
 */
export function latestManualTagChange(
  items: readonly GQL.AffiliateRelationshipTimelineItem[],
): CreatorManualTagChange | null {
  let latest: CreatorManualTagChange | null = null;
  for (const item of items) {
    const eventType = item.businessEvent?.eventType ?? item.actionEvent?.eventType ?? null;
    if (
      eventType !== GQL.AffiliateLifecycleEventType.TagAdded &&
      eventType !== GQL.AffiliateLifecycleEventType.TagRemoved
    ) {
      continue;
    }
    if (latest && latest.occurredAt >= item.occurredAt) continue;
    latest = {
      occurredAt: item.occurredAt,
      added: eventType === GQL.AffiliateLifecycleEventType.TagAdded,
      actorType: item.actorType ?? null,
      summary: item.summary,
    };
  }
  return latest;
}

export function latestSystemTagChange(
  items: readonly GQL.AffiliateRelationshipTimelineItem[],
): CreatorSystemTagChange | null {
  let latest: CreatorSystemTagChange | null = null;
  for (const item of items) {
    const eventType = item.businessEvent?.eventType ?? item.actionEvent?.eventType ?? null;
    if (
      eventType !== GQL.AffiliateLifecycleEventType.CreatorSystemTagAdded &&
      eventType !== GQL.AffiliateLifecycleEventType.CreatorSystemTagRemoved
    ) {
      continue;
    }
    if (latest && latest.occurredAt >= item.occurredAt) continue;
    latest = {
      occurredAt: item.occurredAt,
      added: eventType === GQL.AffiliateLifecycleEventType.CreatorSystemTagAdded,
      actorType: item.actorType ?? null,
      summary: item.summary,
    };
  }
  return latest;
}

function formatActionProposalTypeLabel(
  value: string | null | undefined,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (!value) return "—";
  return t(`ecommerce.shopDrawer.affiliate.proposalTypes.${value}`, {
    defaultValue: formatAffiliateEnumLabel(value),
  });
}

function renderProposalRecommendationTitle(
  proposal: GQL.ActionProposal,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (proposal.type === GQL.ActionProposalType.NoActionNeeded) {
    return t("ecommerce.affiliateWorkspace.proposalRecommendationTitles.NO_ACTION_NEEDED");
  }
  if (proposal.type === GQL.ActionProposalType.ReviewSampleApplication) {
    const source = proposal.steps?.length ? proposal.steps[0] : proposal;
    if (source?.sampleReviewIntent?.decision) {
      return t("ecommerce.affiliateWorkspace.sampleReviewActions.suggestion", {
        action: t(
          `ecommerce.affiliateWorkspace.sampleReviewActions.label.${sampleReviewDisposition(source.sampleReviewIntent)}`,
        ),
      });
    }
    return t("ecommerce.shopDrawer.affiliate.proposalTypes.REVIEW_SAMPLE_APPLICATION");
  }
  if (proposal.type === GQL.ActionProposalType.SendMessage) {
    return t("ecommerce.affiliateWorkspace.proposalRecommendationTitles.SEND_MESSAGE");
  }
  if (proposal.type === GQL.ActionProposalType.ManageCreatorTag) {
    const rows = proposalManualTagRows(proposal);
    if (rows.length === 1) {
      const row = rows[0]!;
      return t(
        row.operation === GQL.CreatorTagOperation.Add
          ? "ecommerce.affiliateWorkspace.proposalRecommendationTitles.ADD_CREATOR_TAG"
          : "ecommerce.affiliateWorkspace.proposalRecommendationTitles.REMOVE_CREATOR_TAG",
        {
          name: row.systemTag
            ? creatorSystemTagLabel(t, row.systemTag)
            : (row.tagName ?? t("ecommerce.affiliateWorkspace.manualTags.deletedTag")),
        },
      );
    }
    return t("ecommerce.affiliateWorkspace.proposalRecommendationTitles.MANAGE_CREATOR_TAG", {
      count: rows.length,
    });
  }
  return t(`ecommerce.shopDrawer.affiliate.proposalTypes.${proposal.type}`, {
    defaultValue: proposal.type,
  });
}

function renderProposalExecutionDescription(
  proposal: GQL.ActionProposal,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (proposal.type === GQL.ActionProposalType.NoActionNeeded) {
    // A gated no-action proposal is still a decision waiting on staff, so the
    // "what will happen" copy must describe the pending outcome, not a past run.
    return t(
      proposal.status === GQL.ActionProposalStatus.Pending
        ? "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.NO_ACTION_NEEDED_PENDING"
        : "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.NO_ACTION_NEEDED",
    );
  }
  if (proposal.type === GQL.ActionProposalType.ReviewSampleApplication) {
    const decision = proposal.sampleReviewIntent?.decision;
    if (decision === GQL.AffiliateSampleReviewDecision.Approve) {
      return t("ecommerce.affiliateWorkspace.proposalExecutionDescriptions.APPROVE_SAMPLE_REQUEST");
    }
    if (decision === GQL.AffiliateSampleReviewDecision.Reject) {
      return t("ecommerce.affiliateWorkspace.proposalExecutionDescriptions.REJECT_SAMPLE_REQUEST");
    }
    return t("ecommerce.affiliateWorkspace.proposalExecutionDescriptions.REVIEW_SAMPLE_REQUEST");
  }
  if (proposal.type === GQL.ActionProposalType.SendMessage) {
    // The same card renders a proposal before and after it runs, so the copy has
    // to follow the proposal's own tense instead of always promising a future send.
    if (proposalDraftIsRetained(proposal)) {
      return t("ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE");
    }
    return t(
      proposalMessageWasDelivered(proposal)
        ? "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_EXECUTED"
        : "ecommerce.affiliateWorkspace.proposalExecutionDescriptions.SEND_MESSAGE_NOT_SENT",
    );
  }
  if (proposal.type === GQL.ActionProposalType.ManageCreatorTag) {
    const rows = proposalManualTagRows(proposal);
    return t("ecommerce.affiliateWorkspace.proposalExecutionDescriptions.MANAGE_CREATOR_TAG", {
      count: rows.length,
    });
  }
  return renderProposalPreview(proposal, t);
}

function getProposalMessagePreview(proposal: GQL.ActionProposal): string | null {
  const directText = proposal.messageIntent?.parts
    .find((part) => part.kind === GQL.AffiliateMessagePartKind.Text)
    ?.text?.trim();
  if (directText) return directText;
  for (const step of proposal.steps ?? []) {
    const text = step.messageIntent?.parts
      .find((part) => part.kind === GQL.AffiliateMessagePartKind.Text)
      ?.text?.trim();
    if (text) return text;
  }
  return null;
}

/**
 * A proposal's review draft is only readable while the proposal is still open:
 * the backend scrubs creator-facing draft text the moment it reaches a terminal
 * state, keeping just the hash and length.
 */
function proposalDraftIsRetained(proposal: GQL.ActionProposal): boolean {
  return (
    proposal.status === GQL.ActionProposalStatus.Pending ||
    proposal.status === GQL.ActionProposalStatus.RevisionRequested ||
    proposal.status === GQL.ActionProposalStatus.Approved
  );
}

/**
 * Delivery statuses that mean the message actually reached the provider on its
 * way to the creator. A proposal can end in EXECUTION_FAILED while still
 * carrying a deliveryId, so the id's presence alone never proves a send.
 */
const DELIVERED_MESSAGE_STATUSES = new Set<GQL.AffiliateDeliveryStatus>([
  GQL.AffiliateDeliveryStatus.Sent,
  GQL.AffiliateDeliveryStatus.PartiallySent,
  GQL.AffiliateDeliveryStatus.Submitted,
]);

export function proposalMessageWasDelivered(proposal: GQL.ActionProposal): boolean {
  const status = proposal.deliveredMessage?.status ?? proposal.executionResult?.deliveryStatus;
  return Boolean(status) && DELIVERED_MESSAGE_STATUSES.has(status as GQL.AffiliateDeliveryStatus);
}

/**
 * Text actually delivered to the creator, read back from the linked Delivery.
 * This is the only message body still available once the review draft is gone.
 */
function getProposalDeliveredMessageText(proposal: GQL.ActionProposal): string | null {
  const parts = proposal.deliveredMessage?.parts;
  if (!parts || parts.length === 0) return null;
  const text = [...parts]
    .sort((left, right) => left.sequence - right.sequence)
    .filter((part) => part.kind === GQL.AffiliateMessagePartKind.Text)
    .map((part) => part.text?.trim())
    .filter((value): value is string => Boolean(value))
    .join("\n");
  return text || null;
}

/**
 * What the card should put in its message box.
 *
 * A proposal that is still open shows its review draft. Once it closes, the
 * draft is gone and only the linked Delivery can still say what the creator
 * actually received. When neither exists the card must say the wording was
 * cleared rather than render an empty box.
 */
export function resolveProposalMessageDisplay(proposal: GQL.ActionProposal): {
  text: string | null;
  contentCleared: boolean;
} {
  const text = getProposalMessagePreview(proposal) ?? getProposalDeliveredMessageText(proposal);
  if (text) return { text, contentCleared: false };
  if (proposalDraftIsRetained(proposal)) return { text: null, contentCleared: false };
  const hadMessageIntent =
    Boolean(proposal.messageIntent) ||
    (proposal.steps ?? []).some((step) => Boolean(step.messageIntent));
  return { text: null, contentCleared: hadMessageIntent };
}

function renderProposalPreview(
  proposal: GQL.ActionProposal,
  t: ReturnType<typeof useTranslation>["t"],
): string {
  if (proposal.messageIntent) {
    const pending =
      proposal.status === GQL.ActionProposalStatus.Pending ||
      proposal.status === GQL.ActionProposalStatus.RevisionRequested;
    const previews = proposal.messageIntent.parts.map((part) => {
      if (part.kind === GQL.AffiliateMessagePartKind.Text) {
        if (part.text?.trim()) return part.text.trim();
        return part.textHash
          ? `TEXT · ${part.textLength ?? 0} chars · SHA-256 ${part.textHash.slice(0, 12)}`
          : "TEXT";
      }
      if (part.kind === GQL.AffiliateMessagePartKind.Attachment) {
        return `${part.fileName ?? "Attachment"} · ${part.mimeType ?? "unknown"} · ${part.sizeBytes != null ? formatFileSize(part.sizeBytes) : "?"} · SHA-256 ${part.sha256?.slice(0, 12) ?? "—"}`;
      }
      return `${formatAffiliateEnumLabel(part.kind)} · ${part.productId ?? part.targetCollaborationId ?? part.sampleApplicationId ?? "—"}`;
    });
    if (!pending && previews.length > 0) {
      return `${t("ecommerce.affiliateWorkspace.proposalMessageCleared", {
        defaultValue: "Content cleared by retention policy",
      })}\n${previews.join("\n")}`;
    }
    return (
      previews.join("\n") ||
      t("ecommerce.shopDrawer.affiliate.messageIntentFallback", {
        type: "MESSAGE",
      })
    );
  }
  if (proposal.sampleReviewIntent) {
    return t("ecommerce.shopDrawer.affiliate.sampleReviewPreview", {
      decision: t(
        `ecommerce.shopDrawer.affiliate.sampleReviewDecisions.${proposal.sampleReviewIntent.decision}`,
        {
          defaultValue: proposal.sampleReviewIntent.decision,
        },
      ),
      applicationId: proposal.sampleReviewIntent.platformApplicationId,
    });
  }
  if (proposal.sampleShipmentIntent) {
    return t("ecommerce.shopDrawer.affiliate.sampleShipmentPreview", {
      applicationId:
        proposal.sampleShipmentIntent.platformApplicationId ??
        proposal.sampleShipmentIntent.sampleApplicationRecordId,
      quantity: proposal.sampleShipmentIntent.quantity ?? 1,
    });
  }
  if (proposal.blockCreatorIntent) {
    return t("ecommerce.shopDrawer.affiliate.blockCreatorPreview", {
      creatorId: proposal.blockCreatorIntent.creatorId,
    });
  }
  if (proposal.creatorTagIntent) {
    return renderCreatorTagIntentSummary(proposal, proposal.creatorTagIntent, t);
  }
  if (proposal.campaignProductUpdateIntent) {
    return t("ecommerce.shopDrawer.affiliate.campaignProductPreview", {
      productId: proposal.campaignProductUpdateIntent.productId,
    });
  }
  if (proposal.approvalPolicyUpdateIntent) {
    return t("ecommerce.shopDrawer.affiliate.approvalPolicyPreview", {
      action: proposal.approvalPolicyUpdateIntent.action,
    });
  }
  if (proposal.candidateDecisionIntent) {
    return t("ecommerce.shopDrawer.affiliate.candidateDecisionPreview", {
      count: proposal.candidateDecisionIntent.candidateIds.length,
      status: proposal.candidateDecisionIntent.status,
    });
  }
  return proposal.operatorSummary;
}
