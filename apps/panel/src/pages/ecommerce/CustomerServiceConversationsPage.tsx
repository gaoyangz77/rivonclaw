import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import { CustomerServiceReplyComposer } from "./components/CustomerServiceReplyComposer.js";
import { useToast } from "../../components/Toast.js";
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  InfoIcon,
  ModuleIcon,
  TagIcon,
  RefreshIcon,
} from "../../components/icons.js";
import { getHost, hostSupports } from "../../host/index.js";
import panelI18n from "../../i18n/index.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import {
  shopDisplayLabel,
  shopSelectSearchTerms,
  type ShopDisplayLabel,
} from "../../lib/shop-display.js";
import { shopFollowsUpManually } from "../../lib/bad-review.js";
import { csSummaryErrorKey } from "../../lib/cs-one-shot-error.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import {
  consumeOnboardingWizard,
  consumeOnboardingWizardStep,
  dismissModuleGuide,
  resolveEffectiveMilestones,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import {
  CustomerServiceQuickstartWizard,
  type QuickstartShopHandle,
  type WizardStep,
} from "./components/CustomerServiceQuickstartWizard.js";
import { badReviewStatusLabel } from "./bad-review-labels.js";
import { MarkdownMessage } from "../../components/markdown/MarkdownMessage.js";
import { RemoteMediaImage } from "../../components/images/RemoteMediaImage.js";
import { MediaGallery, MediaPreview } from "../../components/media/MediaGallery.js";
import { ConversationOrderList } from "./components/ConversationOrderList.js";
import { ConversationOrderCardActions } from "./components/ConversationOrderCardActions.js";
import { ConversationCouponPicker } from "./components/ConversationCouponPicker.js";
import {
  OrderAfterSalesSection,
  OrderLogisticsSection,
  OrderRecipientSection,
} from "./components/ConversationOrderDetails.js";
import {
  formatCompactDateTime,
  formatOrderMoney,
  platformValueLabel,
} from "./customer-service-order-utils.js";
import {
  BadReviewBadge,
  CustomerServiceConversationRow,
  CustomerServiceOrderDraftRow,
  EscalationStateBadge,
} from "./components/CustomerServiceConversationRow.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFormStack,
  TkIconButton,
  TkInfoTip,
  TkKeyValueList,
  TkLoadingState,
  TkMenu,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkCollapsible,
  TkPageFrame,
  TkSignalTrace,
  TkSkeleton,
  TkPagination,
  TkPanel,
  TkPanelFooter,
  TkPrivate,
  TkSection,
  TkTabs,
  TkText,
  TkTextArea,
  TkTooltip,
} from "../../components/design-system/index.js";
import { paginationLabels, paginationSummary } from "../../lib/pattern-labels.js";
import type { TkMenuItem, TkTabItem } from "../../components/design-system/index.js";
import type { Instance } from "mobx-state-tree";
import type {
  CustomerServiceWorkspaceModel,
  ConversationAiFilter,
  ConversationBadReviewFilter,
  ConversationCategory,
} from "../../store/models/CustomerServiceWorkspaceModel.js";
import { DEFAULT_CONVERSATION_CATEGORY } from "../../store/models/CustomerServiceWorkspaceModel.js";
import { useStoreViewInAddress } from "../../lib/workspace-tab-context.js";

type Conversation = GQL.CustomerServiceConversationInboxItem;
type OrderDraft = GQL.CustomerServiceOrderWithoutConversation;
const CONVERSATION_COUNTS_REFRESH_DEBOUNCE_MS = 2000;

const CONVERSATION_CATEGORY_TABS: ReadonlyArray<{
  id: ConversationCategory;
  labelKey: string;
}> = [
  { id: "all", labelKey: "conversationTabAll" },
  { id: "escalated", labelKey: "conversationTabEscalated" },
  { id: "pending", labelKey: "conversationTabPending" },
  { id: "resolved", labelKey: "conversationTabResolved" },
];

const CONVERSATION_SEARCH_ERROR_KEYS: Readonly<Record<string, string>> = {
  CS_ORDER_SEARCH_INVALID: "ecommerce.customerServiceWorkspace.orderSearchInvalid",
  CS_ORDER_SEARCH_LIMIT: "ecommerce.customerServiceWorkspace.orderSearchTooMany",
  CS_SEARCH_TOO_LONG: "ecommerce.customerServiceWorkspace.conversationSearchTooLong",
};
type ConversationMessage = GQL.CustomerServiceMessageSummary & {
  isRoutineServiceMessage?: boolean;
  isSystemMessage?: boolean;
  isSummaryMessage?: boolean;
  summaryUpdatedAt?: string | null;
  summaryMessageCount?: number | null;
};
type Escalation = GQL.CsEscalation;
const MESSAGE_TRANSLATION_ERROR_KEYS: Record<string, string> = {
  CS_MESSAGE_TRANSLATION_SUBSCRIPTION_REQUIRED:
    "ecommerce.customerServiceWorkspace.messageTranslationSubscriptionRequired",
  CS_MESSAGE_TRANSLATION_QUOTA_EXHAUSTED:
    "ecommerce.customerServiceWorkspace.messageTranslationQuotaExhausted",
};
type ParsedRichMessage =
  | { kind: "image"; url: string; width?: string | number; height?: string | number }
  | {
      kind: "video";
      url: string;
      cover?: string;
      width?: string | number;
      height?: string | number;
      duration?: string | number;
    }
  | { kind: "product"; ids: Array<{ labelKey: string; value: string }> }
  | { kind: "order"; ids: Array<{ labelKey: string; value: string }> }
  | { kind: "logistics"; ids: Array<{ labelKey: string; value: string }> }
  | { kind: "coupon"; ids: Array<{ labelKey: string; value: string }> };
type DismissEscalationConfirm =
  | { kind: "conversation"; conversation: Conversation }
  | { kind: "single" };
type EndSessionConfirm = { conversation: Conversation };
type ConversationOrderContext = {
  orderId: string;
  order: GQL.EcomOrder | null;
  returns: GQL.EcomReturn[];
};
type OlderMessagesScrollSnapshot = {
  conversationKey: string;
  scrollHeight: number;
  scrollTop: number;
};
type MessageListScrollState = {
  conversationKey: string;
  shouldStickToBottom: boolean;
};
const mediaElementStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "contain",
};

export function CustomerServiceRemoteImageLink({
  alt,
  rich,
}: {
  alt: string;
  rich: Extract<ParsedRichMessage, { kind: "image" }>;
}) {
  // The resolved address belongs to the picture it was resolved for, so a new picture starts
  // without one. Not reset in an effect: `RemoteMediaImage` reports the address from its own effect,
  // which runs before this component's, and a reset here would wipe it and leave nothing to open.
  const [resolved, setResolved] = useState<{ sourceUrl: string; url: string } | null>(null);
  const resolvedUrl = resolved?.sourceUrl === rich.url ? resolved.url : undefined;
  const sourceUrl = rich.url;
  const handleResolvedUrlChange = useCallback(
    (url: string) => setResolved({ sourceUrl, url }),
    [sourceUrl],
  );

  const frame = (
    <span className="cs-message-media-frame" style={mediaFrameStyle(rich)}>
      <RemoteMediaImage
        alt={alt}
        className="cs-message-image"
        height={rich.height}
        loading="lazy"
        onResolvedUrlChange={handleResolvedUrlChange}
        sourceUrl={rich.url}
        style={mediaElementStyle}
        width={rich.width}
      />
    </span>
  );

  if (!resolvedUrl) return <span className="cs-message-image-link">{frame}</span>;
  return (
    <MediaPreview
      className="cs-message-image-link"
      item={{ kind: "image", src: resolvedUrl, alt }}
    >
      {frame}
    </MediaPreview>
  );
}

export const CustomerServiceConversationsPage = observer(function ConversationsPage({
  onNavigate,
}: {
  onNavigate?: (path: string) => void;
} = {}) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const runtimeStatus = useRuntimeStatus();
  const onboardingState = useOnboardingState();
  const workspace = entityStore.customerServiceWorkspace;
  const [quickstartOpen, setQuickstartOpen] = useState(false);
  const [quickstartInitialStep, setQuickstartInitialStep] = useState<WizardStep | null>(null);
  const autoOpenedQuickstartRef = useRef(false);
  const [conversationDetailsOpen, setConversationDetailsOpen] = useState(false);
  const [openConversationOrderKey, setOpenConversationOrderKey] = useState<string | null>(null);
  const conversationOrderOpen =
    openConversationOrderKey !== null &&
    openConversationOrderKey ===
      `${workspace.selectedConversationShopId}:${workspace.selectedConversationId}`;
  const [openConversationCouponKey, setOpenConversationCouponKey] = useState<string | null>(null);
  const conversationCouponOpen =
    openConversationCouponKey !== null &&
    openConversationCouponKey ===
      `${workspace.selectedConversationShopId}:${workspace.selectedConversationId}`;
  const [conversationAdvancedFiltersOpen, setConversationAdvancedFiltersOpen] = useState(
    workspace.conversationAiFilter !== "all" ||
      workspace.conversationBadReviewFilter !== "all",
  );
  const [dismissEscalationConfirm, setDismissEscalationConfirm] =
    useState<DismissEscalationConfirm | null>(null);
  const [endSessionConfirm, setEndSessionConfirm] = useState<EndSessionConfirm | null>(null);
  const [reviewModalConversation, setReviewModalConversation] = useState<Conversation | null>(null);
  const conversationDetailsRef = useRef<HTMLDivElement | null>(null);
  const conversationOrderRef = useRef<HTMLDivElement | null>(null);
  const conversationCouponRef = useRef<HTMLDivElement | null>(null);
  const conversationOrderTriggerRef = useRef<HTMLButtonElement | null>(null);
  const conversationCouponTriggerRef = useRef<HTMLButtonElement | null>(null);
  const conversationListRef = useRef<HTMLDivElement | null>(null);
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const olderMessagesScrollRef = useRef<OlderMessagesScrollSnapshot | null>(null);
  const messageListScrollStateRef = useRef<MessageListScrollState>({
    conversationKey: "",
    shouldStickToBottom: true,
  });
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const shops = entityStore.shops;
  const isDemoMode = onboardingState.demoModeActive && shops.length === 0;
  const isOwner = user?.isOwner ?? true;
  const anyShopCsEnabled = shops.some((candidate) =>
    Boolean(candidate.services?.customerService?.enabled),
  );
  const effectiveMilestones = resolveEffectiveMilestones(onboardingState, {
    shopCount: shops.length,
    hasAnyCsEnabled: anyShopCsEnabled,
  });
  const quickstartShop =
    ((workspace.conversationShopId
      ? shops.find((candidate) => candidate.id === workspace.conversationShopId)
      : null) ??
      shops.find((candidate) => candidate.services?.customerService?.enabled) ??
      shops.find((candidate) => candidate.authStatus === "AUTHORIZED") ??
      shops[0] ??
      null) as unknown as QuickstartShopHandle | null;

  useEffect(() => {
    if (onboardingState.pendingWizard === "cs" && consumeOnboardingWizard("cs") === "cs") {
      const requestedStep = consumeOnboardingWizardStep();
      setQuickstartInitialStep(
        requestedStep === 1 || requestedStep === 2 || requestedStep === 3 || requestedStep === 4
          ? requestedStep
          : null,
      );
      autoOpenedQuickstartRef.current = true;
      setQuickstartOpen(true);
      return;
    }
    const isRealShopUnconfigured =
      isOwner &&
      shops.length > 0 &&
      !isDemoMode &&
      !anyShopCsEnabled &&
      !effectiveMilestones.csQuickstartDone &&
      !onboardingState.dismissedModuleGuides.cs &&
      !onboardingState.assistantDismissed &&
      (!quickstartShop?.services?.customerService?.enabled ||
        !quickstartShop?.services?.customerService?.businessPrompt?.trim());
    if (isRealShopUnconfigured && !autoOpenedQuickstartRef.current) {
      autoOpenedQuickstartRef.current = true;
      setQuickstartOpen(true);
    }
  }, [
    onboardingState.pendingWizard,
    effectiveMilestones.csQuickstartDone,
    onboardingState.dismissedModuleGuides.cs,
    onboardingState.assistantDismissed,
    isOwner,
    anyShopCsEnabled,
    shops.length,
    isDemoMode,
    quickstartShop,
  ]);
  // A Desktop run needs a local provider key; on the web host the backend runs on the cloud model.
  const hasActiveLlmProvider = entityStore.providerKeys.some((key) => key.isDefault);
  const canRunAi = !hostSupports("csBridge") || hasActiveLlmProvider;

  useEffect(() => {
    if (user) entityStore.ensureShopsLoaded().catch(() => {});
  }, [entityStore, user]);

  // The category tab and the open conversation are part of the address. A conversation the first
  // page of its category does not list is not opened: the list load clears it, here as anywhere.
  useStoreViewInAddress({
    current: () => ({
      view:
        workspace.conversationCategory === DEFAULT_CONVERSATION_CATEGORY
          ? null
          : workspace.conversationCategory,
      shop: workspace.selectedConversationId ? workspace.selectedConversationShopId : null,
      conversation: workspace.selectedConversationId,
    }),
    apply: (linked) => {
      // Another page has just asked for an order's conversation: that request stands.
      if (workspace.pendingFocusOrderId) return;
      // An address that names no tab is the default one; a tab it names that does not exist is ignored.
      const category = linked.view
        ? CONVERSATION_CATEGORY_TABS.find((tab) => tab.id === linked.view)?.id
        : DEFAULT_CONVERSATION_CATEGORY;
      if (category && category !== workspace.conversationCategory) {
        workspace.setConversationCategory(category);
      }
      if (linked.shop && linked.conversation) {
        workspace.selectConversation(linked.shop, linked.conversation);
      }
    },
  });

  useEffect(() => {
    if (!user) return;
    workspace.fetchConversations();
  }, [
    user,
    workspace,
    workspace.conversationShopId,
    workspace.conversationCategory,
    workspace.conversationAiFilter,
    workspace.conversationBadReviewFilter,
    workspace.conversationSearch,
    workspace.conversationPage,
    workspace.conversationPageSize,
  ]);

  useEffect(() => {
    if (!workspace.selectedConversationId) return;
    olderMessagesScrollRef.current = null;
    setConversationDetailsOpen(false);
    setOpenConversationOrderKey(null);
    setOpenConversationCouponKey(null);
    workspace.fetchConversationMessages(i18n.language);
    workspace.fetchSelectedConversationOrderIds();
    workspace.fetchConversationSummary();
  }, [
    workspace,
    workspace.selectedConversationId,
    workspace.selectedConversationShopId,
    i18n.language,
  ]);

  const conversationItems = workspace.filteredConversationItems as Conversation[];
  const conversationSearchErrorKey =
    CONVERSATION_SEARCH_ERROR_KEYS[workspace.conversationsErrorCode ?? ""];
  const conversationMessages = workspace.displayConversationMessages as ConversationMessage[];
  const selectedConversation = workspace.selectedConversation as Conversation | null;
  const selectedConversationOrderContext =
    workspace.selectedConversationOrderContext as ConversationOrderContext | null;
  const conversationOrderIds = workspace.selectedConversationOrderIds;
  const expandedOrderId = workspace.selectedConversationExpandedOrderId;
  useEffect(() => {
    if (
      conversationOrderOpen &&
      expandedOrderId &&
      !workspace.selectedConversationOrderIdsLoading
    ) {
      void workspace.fetchSelectedConversationOrderContext();
      void workspace.fetchSelectedConversationOrderTracking();
      void workspace.fetchSelectedConversationOrderCancellations();
    }
  }, [
    workspace,
    conversationOrderOpen,
    expandedOrderId,
    workspace.selectedConversationOrderIdsLoading,
    workspace.selectedConversationShopId,
    workspace.selectedConversationId,
  ]);
  const selectedEscalation = workspace.selectedEscalation as Escalation | null;
  const selectedConversationKey = selectedConversation
    ? `${selectedConversation.shopId}:${selectedConversation.conversationId}`
    : "";
  const translationActive = workspace.messageTranslationActive;
  const translatableMessages = workspace.translatableConversationMessages;
  const translatableMessageCount = translatableMessages.length;
  const newestTranslatableMessageId = translatableMessages.at(-1)?.messageId ?? "";

  // ADR-109: translate whatever was loaded and has no translation yet. The deps are primitives
  // that change exactly when the loaded message set, the language or the conversation changes.
  useEffect(() => {
    if (!translationActive) return;
    void workspace.translateLoadedMessages(i18n.language);
  }, [
    workspace,
    translationActive,
    translatableMessageCount,
    newestTranslatableMessageId,
    i18n.language,
    selectedConversationKey,
  ]);

  useLayoutEffect(() => {
    if (!selectedConversation || workspace.conversationMessagesLoading) return;
    const frame = window.requestAnimationFrame(() => {
      const list = messageListRef.current;
      if (!list) return;
      const scrollState = messageListScrollStateRef.current;
      const olderSnapshot = olderMessagesScrollRef.current;
      if (olderSnapshot) {
        if (olderSnapshot.conversationKey !== selectedConversationKey) {
          olderMessagesScrollRef.current = null;
          return;
        }
        if (workspace.conversationMessagesLoadingMore) return;
        olderMessagesScrollRef.current = null;
        list.scrollTop = Math.max(
          0,
          list.scrollHeight - olderSnapshot.scrollHeight + olderSnapshot.scrollTop,
        );
        scrollState.conversationKey = selectedConversationKey;
        scrollState.shouldStickToBottom = false;
        return;
      }
      if (scrollState.conversationKey !== selectedConversationKey) {
        list.scrollTop = list.scrollHeight;
        scrollState.conversationKey = selectedConversationKey;
        scrollState.shouldStickToBottom = true;
        return;
      }
      if (scrollState.shouldStickToBottom) {
        list.scrollTop = list.scrollHeight;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    selectedConversationKey,
    workspace.conversationMessagesLoading,
    workspace.conversationMessagesLoadingMore,
    conversationMessages.length,
  ]);

  useEffect(() => {
    if (!conversationDetailsOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (conversationDetailsRef.current?.contains(event.target as Node)) return;
      setConversationDetailsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setConversationDetailsOpen(false);
      conversationDetailsRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [conversationDetailsOpen]);

  useEffect(() => {
    if (!conversationOrderOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (conversationOrderRef.current?.contains(event.target as Node)) return;
      setOpenConversationOrderKey(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenConversationOrderKey(null);
      conversationOrderTriggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [conversationOrderOpen]);

  useEffect(() => {
    if (!conversationCouponOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (conversationCouponRef.current?.contains(event.target as Node)) return;
      setOpenConversationCouponKey(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenConversationCouponKey(null);
      conversationCouponTriggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [conversationCouponOpen]);

  useEffect(() => {
    // Counts cannot be adjusted locally (an off-page row's old category is unknown), so a burst
    // of events triggers a single trailing refetch.
    let countsTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = getHost().events.subscribe("cs-conversation-changed", (raw) => {
      workspace.ingestConversationChanged(raw);
      void workspace.refreshMessagesAfterConversationChanged(raw, i18n.language);
      if (countsTimer) clearTimeout(countsTimer);
      countsTimer = setTimeout(() => {
        countsTimer = null;
        workspace.fetchConversationCounts();
      }, CONVERSATION_COUNTS_REFRESH_DEBOUNCE_MS);
    });
    return () => {
      unsubscribe();
      if (countsTimer) clearTimeout(countsTimer);
    };
  }, [workspace, i18n.language]);

  const counts = workspace.conversationCounts;
  const conversationCategoryTabs: TkTabItem[] = CONVERSATION_CATEGORY_TABS.map(
    ({ id, labelKey }) => ({
      id,
      label: t(`ecommerce.customerServiceWorkspace.${labelKey}`),
      count: counts ? counts[id] : undefined,
      buttonProps: { "data-tutorial-id": `cs-conversation-tab-${id}` },
    }),
  );

  const shopOptions = [
    { value: "", label: t("ecommerce.customerServiceWorkspace.allShops") },
    // ADR-141: conversations exist for every connected shop, whether or not its AI answers them.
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

  function shopLabel(shopId: string): ShopDisplayLabel {
    return shopDisplayLabel(
      shops.find((candidate) => candidate.id === shopId),
      shopId,
    );
  }

  const orderDrafts = workspace.orderDraftsOnPage as OrderDraft[];

  async function copyMeta(label: string, value: string) {
    try {
      await copyTextToClipboard(value);
      workspace.setCopiedMeta(`${label}:${value}`);
      showToast(t("common.copied"), "success");
      window.setTimeout(() => {
        if (workspace.copiedMeta === `${label}:${value}`) workspace.setCopiedMeta(null);
      }, 1400);
    } catch {
      showToast(t("ecommerce.customerServiceWorkspace.copyFailed"), "error");
    }
  }

  async function toggleConversationAi(item: Conversation) {
    try {
      await workspace.setConversationAiEnabled(item, !item.aiEnabled);
      showToast(
        item.aiEnabled
          ? t("ecommerce.customerServiceWorkspace.aiDisabledToast")
          : t("ecommerce.customerServiceWorkspace.aiEnabledToast"),
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function startConversation(item: Conversation) {
    try {
      await workspace.startConversationAiRun(item);
      showToast(t("ecommerce.customerServiceWorkspace.startAiSuccess"), "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("ecommerce.customerServiceWorkspace.startAiFailed"),
        "error",
      );
    }
  }

  async function summarizeConversation() {
    if (!selectedConversation || workspace.conversationSummaryGenerating) return;
    try {
      await workspace.generateConversationSummary(i18n.language);
      showToast(t("ecommerce.customerServiceWorkspace.summaryCreated"), "success");
    } catch {
      showToast(t(csSummaryErrorKey(workspace.conversationSummaryErrorCode)), "error");
    }
  }

  async function dismissConversationEscalations(item: Conversation) {
    try {
      await workspace.dismissConversationEscalations(item);
      setDismissEscalationConfirm(null);
      showToast(
        t("ecommerce.customerServiceWorkspace.dismissConversationEscalationsSuccess"),
        "success",
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function respondToEscalation() {
    try {
      const result = await workspace.respondToSelectedEscalation();
      if (!result) return;
      showToast(t("ecommerce.customerServiceWorkspace.respondSuccess"), "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function dismissEscalation() {
    try {
      const result = await workspace.dismissSelectedEscalation();
      if (!result) return;
      setDismissEscalationConfirm(null);
      showToast(t("ecommerce.customerServiceWorkspace.dismissEscalationSuccess"), "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkLoadingState label={t("common.loading")} />
        </TkPanel>
      </TkPageFrame>
    );
  }

  if (!user && !isDemoMode) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            title={t("auth.loginRequired")}
            description={t("auth.loginFromSidebar")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  const conversationShellStyle =
    workspace.conversationListWidth == null
      ? undefined
      : ({
          "--cs-conversation-list-width": `${workspace.conversationListWidth}px`,
        } as CSSProperties);

  function startConversationResize(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.currentTarget;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startWidth =
      conversationListRef.current?.getBoundingClientRect().width ??
      workspace.conversationListWidth ??
      320;
    target.setPointerCapture?.(pointerId);
    const move = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      workspace.setConversationListWidth(startWidth + moveEvent.clientX - startX);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
      target.removeEventListener("lostpointercapture", stop);
      if (target.hasPointerCapture?.(pointerId)) {
        target.releasePointerCapture?.(pointerId);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    target.addEventListener("lostpointercapture", stop);
  }

  function handleConversationResizeKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const currentWidth =
      conversationListRef.current?.getBoundingClientRect().width ??
      workspace.conversationListWidth ??
      320;
    const step = event.shiftKey ? 48 : 24;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      workspace.setConversationListWidth(currentWidth - step);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      workspace.setConversationListWidth(currentWidth + step);
    } else if (event.key === "Home") {
      event.preventDefault();
      workspace.setConversationListWidth(280);
    } else if (event.key === "End") {
      event.preventDefault();
      workspace.setConversationListWidth(620);
    }
  }

  async function openConversationEscalation(item: Conversation) {
    try {
      const escalation = await workspace.openConversationEscalation(item);
      if (!escalation)
        showToast(t("ecommerce.customerServiceWorkspace.escalationUnavailable"), "error");
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function endConversationSession(conversation: Conversation) {
    try {
      const result = await workspace.endConversationSession(conversation);
      if (!result) return;
      setEndSessionConfirm(null);
      showToast(t("ecommerce.customerServiceWorkspace.endSessionSuccess"), "success");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t("ecommerce.customerServiceWorkspace.endSessionFailed"),
        "error",
      );
    }
  }

  async function loadOlderConversationMessages() {
    const list = messageListRef.current;
    if (!list || !workspace.canLoadOlderConversationMessages) return;
    const conversationKey = selectedConversation
      ? `${selectedConversation.shopId}:${selectedConversation.conversationId}`
      : "";
    olderMessagesScrollRef.current = {
      conversationKey,
      scrollHeight: list.scrollHeight,
      scrollTop: list.scrollTop,
    };
    messageListScrollStateRef.current.shouldStickToBottom = false;
    const loaded = await workspace.fetchOlderConversationMessages(i18n.language);
    if (!loaded) olderMessagesScrollRef.current = null;
  }

  function handleMessageListScroll() {
    const list = messageListRef.current;
    if (!list) return;
    const distanceFromBottom = list.scrollHeight - list.scrollTop - list.clientHeight;
    messageListScrollStateRef.current = {
      conversationKey: selectedConversationKey,
      shouldStickToBottom: distanceFromBottom < 48,
    };
    if (list.scrollTop > 36 || !workspace.canLoadOlderConversationMessages) return;
    void loadOlderConversationMessages();
  }

  function renderMessageContent(message: ConversationMessage) {
    const rich = parseRichMessage(message);
    if (!rich) {
      const translation =
        translationActive && message.messageId
          ? workspace.messageTranslationFor(message.messageId, i18n.language)
          : undefined;
      return (
        <>
          <p>{message.text || message.type || "-"}</p>
          {translation && !translation.sameLanguage && translation.translatedText ? (
            <div className="cs-message-translation">
              <span className="cs-message-translation-label">
                {t("ecommerce.customerServiceWorkspace.messageTranslationLabel")}
              </span>
              <p>{translation.translatedText}</p>
            </div>
          ) : null}
        </>
      );
    }

    if (rich.kind === "image") {
      return (
        <CustomerServiceRemoteImageLink
          alt={t("ecommerce.customerServiceWorkspace.imageMessage")}
          rich={rich}
        />
      );
    }

    if (rich.kind === "video") {
      return (
        // The bubble shows the first frame; the video plays in the shared viewer.
        <MediaPreview
          item={{
            kind: "video",
            src: rich.url,
            poster: rich.cover,
            alt: t("ecommerce.customerServiceWorkspace.videoMessage"),
          }}
        >
          <span className="cs-message-media-frame" style={mediaFrameStyle(rich)}>
            <video
              className="cs-message-video"
              height={rich.height}
              muted
              playsInline
              preload="metadata"
              poster={rich.cover}
              src={rich.url}
              style={mediaElementStyle}
              title={t("ecommerce.customerServiceWorkspace.videoMessage")}
              width={rich.width}
            />
          </span>
        </MediaPreview>
      );
    }

    const titleKey =
      rich.kind === "product"
        ? "productCard"
        : rich.kind === "order"
          ? "orderCard"
          : rich.kind === "coupon"
            ? "couponCard"
            : "logisticsCard";
    return (
      <div className="cs-message-card-body">
        <div className="cs-message-card-title">
          {t(`ecommerce.customerServiceWorkspace.${titleKey}`)}
        </div>
        <div className="cs-message-card-ids">
          {rich.ids.map((id) => (
            <button
              className="cs-message-card-id tk-v1-transition-surface"
              key={`${id.labelKey}:${id.value}`}
              type="button"
              onClick={() =>
                void copyMeta(t(`ecommerce.customerServiceWorkspace.${id.labelKey}`), id.value)
              }
            >
              <span>{t(`ecommerce.customerServiceWorkspace.${id.labelKey}`)}</span>
              <code>{id.value}</code>
              <CopyIcon size={13} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const csLiveRuleEnabled = !isDemoMode && Boolean(quickstartShop?.services?.customerService?.enabled);

  const conversationFilterControls = (
    <>
      <TkChoiceSelect
        label={t("ecommerce.customerServiceWorkspace.filterShop")}
        hideLabel
        className="cs-conversation-shop-select"
        value={workspace.conversationShopId}
        onChange={(value) => workspace.setConversationShopId(value)}
        options={shopOptions}
        searchable
        searchPlaceholder={t("common.searchShops")}
      />
      <TkField
        label={t("ecommerce.customerServiceWorkspace.filterSearch")}
        hideLabel
        className="cs-conversation-search-field"
        value={workspace.conversationSearchDraft}
        onChange={(event) => workspace.setConversationSearchDraft(event.target.value)}
        onPaste={(event) => {
          const pasted = event.clipboardData.getData("text");
          if (!/[\r\n]/.test(pasted)) return;
          event.preventDefault();
          const input = event.currentTarget;
          const start = input.selectionStart ?? input.value.length;
          const end = input.selectionEnd ?? start;
          workspace.setConversationSearchDraft(
            input.value.slice(0, start) +
              pasted.replace(/\r\n?|\n/g, ",") +
              input.value.slice(end),
          );
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") workspace.applyConversationSearch();
        }}
        placeholder={t("ecommerce.customerServiceWorkspace.conversationSearchPlaceholder")}
        suffix={
          <>
            {workspace.conversationSearch ? (
              <TkIconButton
                label={t("ecommerce.customerServiceWorkspace.clearSearch")}
                variant="ghost"
                size="sm"
                onClick={() => workspace.clearConversationSearch()}
              >
                <CloseIcon aria-hidden="true" />
              </TkIconButton>
            ) : null}
            <TkIconButton
              label={t("ecommerce.customerServiceWorkspace.search")}
              variant="ghost"
              size="sm"
              onClick={() => workspace.applyConversationSearch()}
            >
              <Search size={14} aria-hidden="true" />
            </TkIconButton>
          </>
        }
      />
      <div className="cs-conversation-filter-buttons">
        <TkButton
          size="sm"
          aria-expanded={conversationAdvancedFiltersOpen}
          aria-controls="cs-advanced-filters"
          className={`cs-advanced-filter-toggle${conversationAdvancedFiltersOpen ? " active" : ""}`}
          leadingIcon={<ChevronRightIcon aria-hidden="true" />}
          onClick={() => setConversationAdvancedFiltersOpen((value) => !value)}
        >
          {conversationAdvancedFiltersOpen
            ? t("ecommerce.customerServiceWorkspace.hideAdvancedFilters")
            : t("ecommerce.customerServiceWorkspace.showAdvancedFilters")}
        </TkButton>
        <TkIconButton
          size="sm"
          label={
            workspace.conversationsLoading
              ? t("common.loading")
              : t("ecommerce.customerServiceWorkspace.refresh")
          }
          disabled={workspace.conversationsLoading}
          onClick={() => workspace.fetchConversations()}
        >
          <RefreshIcon aria-hidden="true" />
        </TkIconButton>
        {csLiveRuleEnabled ? (
          // The AI is answering: an AI Teal signal mark (static; the screen's one running signal is
          // kept for the AI at work).
          <TkBadge
            tone="accent"
            dot
            aria-haspopup="dialog"
            title={t("onboardingCs.liveStatusBar")}
            onClick={() => setQuickstartOpen(true)}
          >
            {t("onboardingCs.editRulesBtn")}
          </TkBadge>
        ) : null}
      </div>
    </>
  );

  return (
    <TkPageFrame className="cs-workspace-page" layout="workspace">
      <h1 className="sr-only">
        {t("ecommerce.customerServiceWorkspace.conversationsPageTitle")}
      </h1>

      {!isDemoMode &&
        isOwner &&
        !anyShopCsEnabled &&
        !effectiveMilestones.csQuickstartDone &&
        !onboardingState.dismissedModuleGuides.cs &&
        !onboardingState.assistantDismissed && (
          <TkPanel variant="subtle" padding="sm" className="cs-nux-page-banner">
            <div className="cs-nux-page-banner-row">
              <div className="cs-nux-page-banner-copy">
                <strong>{t("onboardingCs.bannerTitle")}</strong>
                <span>{t("onboardingCs.bannerDescription")}</span>
              </div>
              <div className="cs-nux-page-banner-actions">
                <TkButton variant="primary" size="sm" onClick={() => setQuickstartOpen(true)}>
                  {t("onboardingCs.bannerCta")}
                </TkButton>
                <TkButton variant="ghost" size="sm" onClick={() => dismissModuleGuide("cs")}>
                  {t("onboardingCs.bannerDismiss")}
                </TkButton>
              </div>
            </div>
          </TkPanel>
        )}

      <TkPanel as="section" padding="none" clip className="cs-workspace-panel">
        <div className="cs-conversation-categories" data-tutorial-id="cs-header">
          <TkTabs
            variant="line"
            scrollable
            label={t("ecommerce.customerServiceWorkspace.filterConversationStatus")}
            items={conversationCategoryTabs}
            value={workspace.conversationCategory}
            onChange={(value) => workspace.setConversationCategory(value as ConversationCategory)}
          />
          <div
            className="cs-conversation-topbar-controls"
            data-tutorial-id="cs-conversation-filters"
          >
            {conversationFilterControls}
          </div>
          {/* A list error (e.g. an invalid search) also fails the counts; show only the list's. */}
          {workspace.conversationCountsError && !workspace.conversationsError ? (
            <TkAlert tone="danger">
              {t("ecommerce.customerServiceWorkspace.conversationCountsLoadFailed")}
            </TkAlert>
          ) : null}
        </div>

        {/* Advanced filters open in place: the row grows and fades in instead of popping. */}
        <TkCollapsible id="cs-advanced-filters" open={conversationAdvancedFiltersOpen}>
          <div className="cs-conversation-filter-secondary">
            <TkChoiceSelect
              label={t("ecommerce.customerServiceWorkspace.filterAiState")}
              hideLabel
              width="sm"
              value={workspace.conversationAiFilter}
              onChange={(value) =>
                workspace.setConversationAiFilter(value as ConversationAiFilter)
              }
              options={[
                { value: "all", label: t("ecommerce.customerServiceWorkspace.aiAll") },
                {
                  value: "enabled",
                  label: t("ecommerce.customerServiceWorkspace.aiEnabled"),
                },
                {
                  value: "disabled",
                  label: t("ecommerce.customerServiceWorkspace.aiDisabled"),
                },
              ]}
            />
            <TkChoiceSelect
              label={t("ecommerce.customerServiceWorkspace.filterBadReviewState")}
              hideLabel
              width="sm"
              value={workspace.conversationBadReviewFilter}
              onChange={(value) =>
                workspace.setConversationBadReviewFilter(value as ConversationBadReviewFilter)
              }
              options={[
                {
                  value: "all",
                  label: t("ecommerce.customerServiceWorkspace.badReviewAll"),
                },
                {
                  value: "hasBadReview",
                  label: t("ecommerce.customerServiceWorkspace.hasBadReview"),
                },
              ]}
            />
          </div>
        </TkCollapsible>

        <div
          className="cs-conversation-shell"
          style={conversationShellStyle}
          data-tutorial-id="cs-conversation-workspace"
        >
          <div
            className="cs-conversation-list"
            ref={conversationListRef}
            data-tutorial-id="cs-conversation-list"
            aria-busy={workspace.conversationsLoading || undefined}
          >
            <div className="cs-conversation-list-scroll">
              {workspace.conversationsError && (
                <TkAlert tone="danger">
                  {conversationSearchErrorKey
                    ? t(conversationSearchErrorKey)
                    : workspace.conversationsError}
                </TkAlert>
              )}
              {workspace.conversationsLoading && conversationItems.length === 0 ? (
                // The first load holds the shape of the inbox, so rows land without a jump; the
                // dimming overlay below announces the wait.
                <TkSkeleton variant="list" rows={6} />
              ) : conversationItems.length === 0 && orderDrafts.length === 0 ? (
                <TkEmptyState title={t("ecommerce.customerServiceWorkspace.conversationEmpty")} />
              ) : (
                <>
                  {orderDrafts.map((order) => (
                    <CustomerServiceOrderDraftRow
                      key={`draft:${order.shopId}:${order.orderId}`}
                      active={workspace.openingOrderKey === `${order.shopId}:${order.orderId}`}
                      pending={workspace.isOrderStarting(order.shopId, order.orderId)}
                      error={workspace.startOrderError(order.shopId, order.orderId)}
                      orderId={order.orderId}
                      shopLabel={shopLabel(order.shopId)}
                      timeLabel={order.createTime ? formatCompactDateTime(order.createTime) : "-"}
                      statusLabel={platformValueLabel(t, "orderStatus", order.status)}
                      amountLabel={
                        order.totalAmount
                          ? formatOrderMoney(order.totalAmount, order.currency, i18n.language)
                          : ""
                      }
                      onSelect={() => void workspace.openOrderDraft(order.shopId, order.orderId)}
                    />
                  ))}
                  {conversationItems.map((item) => (
                    <CustomerServiceConversationRow
                      key={`${item.shopId}:${item.conversationId}`}
                      item={item}
                      active={
                        selectedConversation?.conversationId === item.conversationId &&
                        selectedConversation?.shopId === item.shopId
                      }
                      buyerName={buyerLabel(item)}
                      shopLabel={shopLabel(item.shopId)}
                      timeLabel={
                        item.latestMessageTime ? formatCompactDateTime(item.latestMessageTime) : "-"
                      }
                      onSelect={() =>
                        workspace.selectConversation(item.shopId, item.conversationId)
                      }
                      onOpenBadReviews={() => setReviewModalConversation(item)}
                    />
                  ))}
                </>
              )}
            </div>
            {/* The queue's one pager (README 6.21): range and total at the start, previous and next at the end. */}
            <TkPanelFooter>
              <TkPagination
                {...paginationLabels(t)}
                compact
                summary={
                  workspace.conversationTotal === 0
                    ? paginationSummary(t, { page: 1, pageSize: 1, shown: 0, total: 0 })
                    : t("patternParts.pagination.range", {
                        from: workspace.conversationPageStart,
                        to: workspace.conversationPageEnd,
                        total: workspace.conversationTotal,
                      })
                }
                page={workspace.conversationPage}
                pageCount={workspace.conversationPageCount}
                loading={workspace.conversationsLoading}
                onPageChange={(page) => workspace.setConversationPage(page)}
              />
            </TkPanelFooter>
            {/* Dims the list while it reloads, so a tab, page or filter switch visibly takes effect. */}
            {workspace.conversationsLoading ? (
              <div className="cs-conversation-list-loading">
                <TkLoadingState label={t("common.loading")} size="inline" />
              </div>
            ) : null}
          </div>

          <div
            className="cs-conversation-resizer tk-v1-transition-surface"
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-valuemin={280}
            aria-valuemax={620}
            aria-valuenow={Math.round(workspace.conversationListWidth ?? 320)}
            aria-label={t("ecommerce.customerServiceWorkspace.resizeConversationList")}
            onPointerDown={startConversationResize}
            onKeyDown={handleConversationResizeKeyDown}
          />

          <div className="cs-conversation-detail" data-tutorial-id="cs-conversation-detail">
            {selectedConversation ? (
              <>
                <div className="cs-conversation-summary">
                  <div className="cs-conversation-detail-head">
                    <div>
                      <div className="cs-conversation-title-row">
                        <h2>{buyerLabel(selectedConversation)}</h2>
                        <BadReviewBadge
                          conversation={selectedConversation}
                          onClick={() => setReviewModalConversation(selectedConversation)}
                          variant="detail"
                        />
                        {selectedConversation.openEscalationCount > 0 && (
                          <EscalationStateBadge
                            conversation={selectedConversation}
                            onClick={() => void openConversationEscalation(selectedConversation)}
                            variant="detail"
                          />
                        )}
                      </div>
                      <TkPrivate
                        as="p"
                        sensitive={shopLabel(selectedConversation.shopId).sensitive}
                        title={shopLabel(selectedConversation.shopId).text}
                      >
                        {shopLabel(selectedConversation.shopId).text}
                      </TkPrivate>
                    </div>
                  </div>
                  <div className="cs-conversation-tools">
                    <TkButton
                      size="sm"
                      onClick={() => void summarizeConversation()}
                      disabled={
                        workspace.conversationSummaryGenerating ||
                        workspace.conversationMessagesLoading
                      }
                    >
                      {workspace.conversationSummaryGenerating
                        ? t("common.loading")
                        : t("ecommerce.customerServiceWorkspace.summarize")}
                    </TkButton>
                    {selectedConversation.openEscalationCount > 0 && (
                      <TkTooltip
                        label={t("ecommerce.customerServiceWorkspace.dismissEscalationTooltip")}
                        placement="bottom"
                        trigger={(tipProps) => (
                          <TkButton
                            {...tipProps}
                            size="sm"
                            onClick={() =>
                              setDismissEscalationConfirm({
                                kind: "conversation",
                                conversation: selectedConversation,
                              })
                            }
                            disabled={workspace.isConversationEscalationClearing(
                              selectedConversation.conversationId,
                            )}
                          >
                            {workspace.isConversationEscalationClearing(
                              selectedConversation.conversationId,
                            )
                              ? t("common.loading")
                              : t("ecommerce.customerServiceWorkspace.dismissEscalation")}
                          </TkButton>
                        )}
                      />
                    )}
                    <TkButton
                      size="sm"
                      loading={workspace.messageTranslationLoading}
                      onClick={() => workspace.toggleMessageTranslation()}
                    >
                      {translationActive
                        ? t("ecommerce.customerServiceWorkspace.showOriginalMessages")
                        : t("ecommerce.customerServiceWorkspace.translateMessages")}
                    </TkButton>
                    <button
                      className={
                        selectedConversation.aiEnabled ? "cs-ai-switch enabled" : "cs-ai-switch"
                      }
                      data-tutorial-id="cs-ai-control"
                      type="button"
                      role="switch"
                      aria-checked={selectedConversation.aiEnabled}
                      onClick={() => void toggleConversationAi(selectedConversation)}
                      disabled={workspace.isConversationAiUpdating(
                        selectedConversation.conversationId,
                      )}
                    >
                      <span className="cs-ai-switch-track" aria-hidden="true">
                        <span className="cs-ai-switch-thumb" />
                      </span>
                      <span>
                        {selectedConversation.aiEnabled
                          ? t("ecommerce.customerServiceWorkspace.aiEnabled")
                          : t("ecommerce.customerServiceWorkspace.aiDisabled")}
                      </span>
                    </button>
                    {(conversationOrderIds.length > 0 ||
                      workspace.selectedConversationOrderIdsLoading ||
                      workspace.selectedConversationOrderIdsError) && (
                      <div
                        className={
                          conversationOrderOpen
                            ? "cs-conversation-order open"
                            : "cs-conversation-order"
                        }
                        ref={conversationOrderRef}
                      >
                        <TkButton
                          ref={conversationOrderTriggerRef}
                          size="sm"
                          className={
                            conversationOrderOpen
                              ? "cs-conversation-order-trigger active"
                              : "cs-conversation-order-trigger"
                          }
                          data-tutorial-id="cs-order-context"
                          leadingIcon={<ModuleIcon size={14} />}
                          aria-expanded={conversationOrderOpen}
                          onClick={() => {
                            const nextOpen = !conversationOrderOpen;
                            setOpenConversationOrderKey(nextOpen ? selectedConversationKey : null);
                            if (nextOpen) {
                              setConversationDetailsOpen(false);
                              setOpenConversationCouponKey(null);
                            }
                          }}
                        >
                          {t("ecommerce.customerServiceWorkspace.order")}
                        </TkButton>
                        <div
                          className="cs-conversation-order-layer"
                          hidden={!conversationOrderOpen}
                        >
                          <div className="cs-conversation-order-popover">
                            <ConversationOrderList
                              orderIds={conversationOrderIds}
                              expandedOrderId={expandedOrderId}
                              loadingIds={workspace.selectedConversationOrderIdsLoading}
                              idsError={workspace.selectedConversationOrderIdsError}
                              loadingDetail={workspace.selectedConversationOrderContextLoading}
                              detailError={workspace.selectedConversationOrderContextError}
                              onToggle={(orderId) => workspace.toggleConversationOrder(orderId)}
                              onRetryIds={() => void workspace.fetchSelectedConversationOrderIds()}
                              onRefresh={() => {
                                void workspace.fetchSelectedConversationOrderContext(true);
                                void workspace.fetchSelectedConversationOrderTracking(true);
                                void workspace.fetchSelectedConversationOrderCancellations(true);
                              }}
                              headerActions={
                                selectedConversationOrderContext?.order ? (
                                  <ConversationOrderCardActions
                                    workspace={workspace}
                                    shopId={selectedConversation.shopId}
                                    conversationId={selectedConversation.conversationId}
                                    orderId={selectedConversationOrderContext.orderId}
                                    packageIds={orderPackageIds(
                                      selectedConversationOrderContext.order,
                                    )}
                                  />
                                ) : null
                              }
                            >
                              {selectedConversationOrderContext ? (
                                <ConversationOrderPopover
                                  context={selectedConversationOrderContext}
                                  workspace={workspace}
                                  shopId={selectedConversation.shopId}
                                  copiedMeta={workspace.copiedMeta}
                                  locale={i18n.language}
                                  onCopy={copyMeta}
                                />
                              ) : null}
                            </ConversationOrderList>
                          </div>
                        </div>
                      </div>
                    )}
                    <div
                      className={
                        conversationCouponOpen
                          ? "cs-conversation-coupon open"
                          : "cs-conversation-coupon"
                      }
                      ref={conversationCouponRef}
                    >
                      <TkButton
                        ref={conversationCouponTriggerRef}
                        size="sm"
                        className={
                          conversationCouponOpen
                            ? "cs-conversation-coupon-trigger active"
                            : "cs-conversation-coupon-trigger"
                        }
                        leadingIcon={<TagIcon size={14} />}
                        aria-expanded={conversationCouponOpen}
                        onClick={() => {
                          const nextOpen = !conversationCouponOpen;
                          setOpenConversationCouponKey(nextOpen ? selectedConversationKey : null);
                          if (nextOpen) {
                            setConversationDetailsOpen(false);
                            setOpenConversationOrderKey(null);
                          }
                        }}
                      >
                        {t("ecommerce.customerServiceWorkspace.coupon")}
                      </TkButton>
                      <div
                        className="cs-conversation-coupon-layer"
                        hidden={!conversationCouponOpen}
                      >
                        <div className="cs-conversation-coupon-popover">
                          <ConversationCouponPicker
                            workspace={workspace}
                            shopId={selectedConversation.shopId}
                            conversationId={selectedConversation.conversationId}
                            open={conversationCouponOpen}
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className={
                        conversationDetailsOpen
                          ? "cs-conversation-more open"
                          : "cs-conversation-more"
                      }
                      ref={conversationDetailsRef}
                    >
                      <TkMenu
                        label={t("crons.moreActions")}
                        triggerLabel="···"
                        triggerAriaLabel={t("crons.moreActions")}
                        triggerSize="sm"
                        placement="bottom-end"
                        items={[
                          {
                            id: "details",
                            label: t("ecommerce.customerServiceWorkspace.details"),
                            onSelect: () => {
                              setConversationDetailsOpen((open) => {
                                const nextOpen = !open;
                                if (nextOpen) {
                                  setOpenConversationOrderKey(null);
                                  setOpenConversationCouponKey(null);
                                }
                                return nextOpen;
                              });
                            },
                          },
                          ...((selectedConversation.isOpen !== false
                            ? [
                                {
                                  id: "end-session",
                                  label: workspace.isConversationSessionEnding(
                                    selectedConversation.conversationId,
                                  )
                                    ? t("common.loading")
                                    : t("ecommerce.customerServiceWorkspace.endSession"),
                                  description:
                                    selectedConversation.openEscalationCount > 0
                                      ? t(
                                          "ecommerce.customerServiceWorkspace.endSessionDisabledTooltip",
                                        )
                                      : undefined,
                                  tone: "danger",
                                  disabled:
                                    selectedConversation.openEscalationCount > 0 ||
                                    workspace.isConversationSessionEnding(
                                      selectedConversation.conversationId,
                                    ),
                                  onSelect: () =>
                                    setEndSessionConfirm({ conversation: selectedConversation }),
                                },
                              ]
                            : []) satisfies TkMenuItem[]),
                        ]}
                      />
                      <div
                        className="cs-conversation-popover"
                        hidden={!conversationDetailsOpen}
                      >
                        <div className="cs-conversation-popover-head">
                          <span>{t("ecommerce.customerServiceWorkspace.conversationDetails")}</span>
                          {selectedConversation.openEscalationCount > 0 && (
                            <EscalationStateBadge
                              conversation={selectedConversation}
                              onClick={() => void openConversationEscalation(selectedConversation)}
                              variant="detail"
                            />
                          )}
                        </div>
                        <div className="cs-conversation-facts">
                          <CopyMetaButton
                            label={t("ecommerce.customerServiceWorkspace.conversation")}
                            value={selectedConversation.conversationId}
                            copied={
                              workspace.copiedMeta ===
                              `${t("ecommerce.customerServiceWorkspace.conversation")}:${selectedConversation.conversationId}`
                            }
                            onCopy={copyMeta}
                          />
                          {selectedConversation.buyerUserId && (
                            <CopyMetaButton
                              label={t("ecommerce.customerServiceWorkspace.buyer")}
                              value={selectedConversation.buyerUserId}
                              copied={
                                workspace.copiedMeta ===
                                `${t("ecommerce.customerServiceWorkspace.buyer")}:${selectedConversation.buyerUserId}`
                              }
                              onCopy={copyMeta}
                            />
                          )}
                          {selectedConversation.buyerImUserId && (
                            <CopyMetaButton
                              label={t("ecommerce.customerServiceWorkspace.buyerIm")}
                              value={selectedConversation.buyerImUserId}
                              copied={
                                workspace.copiedMeta ===
                                `${t("ecommerce.customerServiceWorkspace.buyerIm")}:${selectedConversation.buyerImUserId}`
                              }
                              onCopy={copyMeta}
                            />
                          )}
                          {selectedConversation.buyerNickname && (
                            <CopyMetaButton
                              label={t("ecommerce.customerServiceWorkspace.buyerAlias")}
                              value={selectedConversation.buyerNickname}
                              copied={
                                workspace.copiedMeta ===
                                `${t("ecommerce.customerServiceWorkspace.buyerAlias")}:${selectedConversation.buyerNickname}`
                              }
                              onCopy={copyMeta}
                            />
                          )}
                          {selectedConversation.orderId && (
                            <CopyMetaButton
                              label={t("ecommerce.customerServiceWorkspace.order")}
                              value={selectedConversation.orderId}
                              copied={
                                workspace.copiedMeta ===
                                `${t("ecommerce.customerServiceWorkspace.order")}:${selectedConversation.orderId}`
                              }
                              onCopy={copyMeta}
                            />
                          )}
                        </div>
                        <div className="cs-conversation-popover-footer">
                          <TkButton
                            variant="primary"
                            size="sm"
                            onClick={() => void startConversation(selectedConversation)}
                            disabled={
                              !canRunAi ||
                              workspace.isConversationStarting(selectedConversation.conversationId)
                            }
                            title={
                              !canRunAi
                                ? t("ecommerce.customerServiceWorkspace.llmUnavailableTooltip")
                                : undefined
                            }
                          >
                            {workspace.isConversationStarting(selectedConversation.conversationId)
                              ? t("common.loading")
                              : t("ecommerce.customerServiceWorkspace.startAi")}
                          </TkButton>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="cs-message-panel"
                  aria-label={t("ecommerce.customerServiceWorkspace.messages")}
                >
                  {workspace.conversationMessagesError && (
                    <TkAlert
                      tone="danger"
                      actions={
                        <TkButton
                          size="sm"
                          variant="secondary"
                          onClick={() => void workspace.fetchConversationMessages(i18n.language)}
                        >
                          {t("ecommerce.customerServiceWorkspace.orderRetry")}
                        </TkButton>
                      }
                    >
                      {workspace.conversationMessagesError}
                    </TkAlert>
                  )}
                  {workspace.conversationSummaryErrorCode && (
                    <TkAlert
                      tone="danger"
                      actions={
                        <TkButton
                          size="sm"
                          variant="secondary"
                          onClick={() => void summarizeConversation()}
                        >
                          {t("ecommerce.customerServiceWorkspace.orderRetry")}
                        </TkButton>
                      }
                    >
                      {t(csSummaryErrorKey(workspace.conversationSummaryErrorCode))}
                    </TkAlert>
                  )}
                  {workspace.messageTranslationLoading && (
                    // The AI at work on this conversation: the shared signal trace (README 7).
                    <TkSignalTrace
                      compact
                      state="thinking"
                      label={t("ecommerce.customerServiceWorkspace.aiSignal.translating")}
                    />
                  )}
                  {translationActive && workspace.messageTranslationErrorCode && (
                    <TkAlert tone="danger">
                      {t(
                        MESSAGE_TRANSLATION_ERROR_KEYS[workspace.messageTranslationErrorCode] ??
                          "ecommerce.customerServiceWorkspace.messageTranslationFailed",
                      )}
                    </TkAlert>
                  )}
                  {workspace.conversationSummaryGenerating && (
                    <div className="cs-message-working-overlay" role="status" aria-live="polite">
                      <div className="cs-message-working-card">
                        <span className="cs-message-working-spinner" aria-hidden="true" />
                        <div>
                          <strong>
                            {t("ecommerce.customerServiceWorkspace.summaryGenerating")}
                          </strong>
                          <p>{t("ecommerce.customerServiceWorkspace.summaryGeneratingHint")}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {workspace.conversationMessagesLoading &&
                  workspace.conversationMessages.length === 0 ? (
                    <TkSkeleton variant="thread" rows={4} label={t("common.loading")} />
                  ) : workspace.conversationMessages.length === 0 &&
                    !workspace.conversationSummary ? (
                    <TkEmptyState title={t("ecommerce.customerServiceWorkspace.noMessages")} />
                  ) : (
                    <MediaGallery>
                      <div
                        className="cs-message-list"
                        ref={messageListRef}
                        onScroll={handleMessageListScroll}
                      >
                        {workspace.conversationMessagesLoadingMore && (
                          <div className="cs-message-loading-older">{t("common.loading")}</div>
                        )}
                        {conversationMessages.map((message) => (
                          <div
                            className={messageClassName(message)}
                            key={message.messageId ?? `${message.createTime}-${message.text}`}
                          >
                            {message.isSummaryMessage ? (
                              <>
                                <div className="cs-summary-message-title">
                                  <span>{t("ecommerce.customerServiceWorkspace.summaryTitle")}</span>
                                  <small>
                                    {message.summaryUpdatedAt
                                      ? formatCompactDateTime(message.summaryUpdatedAt)
                                      : ""}
                                  </small>
                                </div>
                                <div className="cs-summary-markdown">
                                  <MarkdownMessage text={message.text || "-"} />
                                </div>
                                {message.summaryMessageCount ? (
                                  <div className="cs-summary-message-foot">
                                    {t("ecommerce.customerServiceWorkspace.summaryMessageCount", {
                                      count: message.summaryMessageCount,
                                    })}
                                  </div>
                                ) : null}
                              </>
                            ) : message.isSystemMessage ? (
                              <p>
                                {message.text ||
                                  message.type ||
                                  t("ecommerce.customerServiceWorkspace.systemMessage")}
                              </p>
                            ) : (
                              <>
                                <div className="cs-message-meta">
                                  <span>
                                    {message.sender?.nickname || message.sender?.role || "-"}
                                  </span>
                                  <time className="cs-message-time">
                                    {message.createTime
                                      ? formatCompactDateTime(message.createTime)
                                      : ""}
                                  </time>
                                </div>
                                {renderMessageContent(message)}
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </MediaGallery>
                  )}
                  <CustomerServiceReplyComposer
                    key={selectedConversationKey}
                    shopId={selectedConversation.shopId}
                    conversationId={selectedConversation.conversationId}
                  />
                </div>
              </>
            ) : workspace.openingOrderKey ? (
              <TkLoadingState label={t("common.loading")} className="cs-conversation-detail-empty" />
            ) : (
              <TkEmptyState
                className="cs-conversation-detail-empty"
                title={t("ecommerce.customerServiceWorkspace.selectConversation")}
              />
            )}
          </div>
        </div>
      </TkPanel>

      <Modal
        isOpen={Boolean(selectedEscalation)}
        onClose={() => workspace.closeEscalationModal()}
        title={
          selectedEscalation ? selectedEscalation.id : t("ecommerce.customerServiceWorkspace.title")
        }
        size="lg"
        padding="none"
        hideHeader
      >
        {selectedEscalation && (
          <EscalationDetailModal
            selected={selectedEscalation}
            shopLabel={shopLabel}
            copyMeta={copyMeta}
            respondToEscalation={respondToEscalation}
            requestDismissEscalation={() => setDismissEscalationConfirm({ kind: "single" })}
          />
        )}
      </Modal>
      <DismissEscalationConfirmModal
        confirm={dismissEscalationConfirm}
        isBusy={
          dismissEscalationConfirm?.kind === "conversation"
            ? workspace.isConversationEscalationClearing(
                dismissEscalationConfirm.conversation.conversationId,
              )
            : workspace.dismissingEscalation
        }
        onClose={() => setDismissEscalationConfirm(null)}
        onConfirm={() => {
          if (!dismissEscalationConfirm) return;
          if (dismissEscalationConfirm.kind === "conversation") {
            void dismissConversationEscalations(dismissEscalationConfirm.conversation);
            return;
          }
          void dismissEscalation();
        }}
      />
      <EndSessionConfirmModal
        confirm={endSessionConfirm}
        isBusy={Boolean(
          endSessionConfirm &&
          workspace.isConversationSessionEnding(endSessionConfirm.conversation.conversationId),
        )}
        onClose={() => setEndSessionConfirm(null)}
        onConfirm={() => {
          if (!endSessionConfirm) return;
          void endConversationSession(endSessionConfirm.conversation);
        }}
      />
      <BadReviewModal
        conversation={reviewModalConversation}
        onClose={() => setReviewModalConversation(null)}
        shopLabel={shopLabel}
      />
      <CustomerServiceQuickstartWizard
        isOpen={quickstartOpen}
        onClose={() => {
          setQuickstartOpen(false);
          setQuickstartInitialStep(null);
        }}
        shop={quickstartShop}
        isDemo={isDemoMode}
        initialStep={quickstartInitialStep}
        myDeviceId={runtimeStatus.deviceId || null}
        onCompleted={() => {
          void entityStore.fetchShops().catch(() => {});
          if (user) void workspace.fetchConversations();
        }}
        onOpenChannels={() => {
          if (onNavigate) {
            onNavigate("/connections/channels");
          } else {
            openPanelRoute("/connections/channels");
          }
        }}
        onOpenSettings={() => {
          if (onNavigate) {
            onNavigate("/commerce/customer-service/rules");
          } else {
            openPanelRoute("/commerce/customer-service/rules");
          }
        }}
        onNotify={(message, tone) => showToast(message, tone)}
      />
    </TkPageFrame>
  );
});

const EscalationDetailModal = observer(function EscalationDetailModal({
  selected,
  shopLabel,
  copyMeta,
  respondToEscalation,
  requestDismissEscalation,
}: {
  selected: Escalation;
  shopLabel: (shopId: string) => ShopDisplayLabel;
  copyMeta: (label: string, value: string) => Promise<void>;
  respondToEscalation: () => Promise<void>;
  requestDismissEscalation: () => void;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const workspace = entityStore.customerServiceWorkspace;

  const shop = shopLabel(selected.shopId);

  return (
    <>
      {/* Record detail (README 6.19): the id once, in the header, with the status and the copy chips. */}
      <TkModalHeader
        title={selected.id}
        meta={
          <>
            <TkBadge
              tone={selected.status === GQL.CsEscalationStatus.Pending ? "warning" : "info"}
            >
              {escalationStatusLabel(selected.status, t)}
            </TkBadge>
            <CopyMetaButton
              label={t("ecommerce.customerServiceWorkspace.conversation")}
              value={selected.conversationId}
              copied={
                workspace.copiedMeta ===
                `${t("ecommerce.customerServiceWorkspace.conversation")}:${selected.conversationId}`
              }
              onCopy={copyMeta}
            />
            <CopyMetaButton
              label={t("ecommerce.customerServiceWorkspace.buyer")}
              value={selected.buyerUserId}
              copied={
                workspace.copiedMeta ===
                `${t("ecommerce.customerServiceWorkspace.buyer")}:${selected.buyerUserId}`
              }
              onCopy={copyMeta}
            />
            {selected.orderId && (
              <CopyMetaButton
                label={t("ecommerce.customerServiceWorkspace.order")}
                value={selected.orderId}
                copied={
                  workspace.copiedMeta ===
                  `${t("ecommerce.customerServiceWorkspace.order")}:${selected.orderId}`
                }
                onCopy={copyMeta}
              />
            )}
          </>
        }
      />
      <TkModalBody scroll>
        <TkFormStack>
          <TkKeyValueList
            labelWidth="sm"
            items={[
              {
                id: "shop",
                label: t("ecommerce.customerServiceWorkspace.filterShop"),
                value: shop.text,
                sensitive: shop.sensitive,
              },
              {
                id: "buyer",
                label: t("ecommerce.customerServiceWorkspace.buyer"),
                value: escalationBuyerLabel(selected),
              },
              {
                id: "updated",
                label: t("ecommerce.customerServiceWorkspace.updatedAt"),
                value: `${formatCompactDateTime(selected.updatedAt)} · ${t(
                  "ecommerce.customerServiceWorkspace.version",
                  { version: selected.version },
                )}`,
              },
              {
                id: "created",
                label: t("ecommerce.customerServiceWorkspace.createdAt"),
                value: formatDateTime(selected.createdAt),
              },
            ]}
          />
          <TkSection title={t("ecommerce.customerServiceWorkspace.reason")}>
            <TkText as="p" className="cs-escalation-text">
              {selected.reason}
            </TkText>
          </TkSection>
          {selected.context && (
            <TkSection title={t("ecommerce.customerServiceWorkspace.context")}>
              <pre className="cs-escalation-text">{selected.context}</pre>
            </TkSection>
          )}
          <TkTextArea
            label={t("ecommerce.customerServiceWorkspace.managerGuidance")}
            value={workspace.escalationGuidance}
            onChange={(event) => workspace.setEscalationGuidance(event.target.value)}
            placeholder={t("ecommerce.customerServiceWorkspace.managerGuidancePlaceholder")}
          />
          <TkCluster>
            <TkCheckbox
              label={t("ecommerce.customerServiceWorkspace.markResolved")}
              checked={workspace.escalationResolved}
              onChange={(checked) => workspace.setEscalationResolved(checked)}
            />
            <TkInfoTip label={t("ecommerce.customerServiceWorkspace.finalDecisionTooltip")} />
          </TkCluster>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        actions={
          <TkTooltip
            label={t("ecommerce.customerServiceWorkspace.dismissEscalationTooltip")}
            placement="top"
            trigger={(tipProps) => (
              <TkButton
                {...tipProps}
                onClick={requestDismissEscalation}
                disabled={workspace.dismissingEscalation || workspace.respondingEscalation}
              >
                {workspace.dismissingEscalation
                  ? t("common.loading")
                  : t("ecommerce.customerServiceWorkspace.dismissEscalation")}
              </TkButton>
            )}
          />
        }
        primary={
          <TkButton
            variant="primary"
            onClick={() => void respondToEscalation()}
            disabled={workspace.respondingEscalation || !workspace.escalationGuidance.trim()}
          >
            {workspace.respondingEscalation
              ? t("common.loading")
              : t("ecommerce.customerServiceWorkspace.sendResponse")}
          </TkButton>
        }
      />
    </>
  );
});

function BadReviewModal({
  conversation,
  onClose,
  shopLabel,
}: {
  conversation: Conversation | null;
  onClose: () => void;
  shopLabel: (shopId: string) => ShopDisplayLabel;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { showToast } = useToast();
  const [startingReviewId, setStartingReviewId] = useState<string | null>(null);
  const shopId = conversation?.shopId ?? null;
  const manualShop = shopFollowsUpManually(entityStore.shops.find((shop) => shop.id === shopId));
  const reviews = conversation?.recentBadReviews ?? [];
  const startFollowUp = (reviewId: string) => {
    if (!shopId) return;
    setStartingReviewId(reviewId);
    entityStore.ecommerceBadReview
      .startFollowUp(shopId, reviewId)
      .then((started) => {
        entityStore.customerServiceWorkspace.showConversation(started);
        onClose();
      })
      .catch((err: unknown) => showToast(err instanceof Error ? err.message : String(err), "error"))
      .finally(() => setStartingReviewId(null));
  };
  const worstRating = reviews.reduce<number | null>((lowest, review) => {
    if (typeof review.rating !== "number") return lowest;
    return lowest == null ? review.rating : Math.min(lowest, review.rating);
  }, null);
  const latestReviewTime = reviews
    .map((review) => Number(review.reviewCreateTime ?? 0))
    .filter((value) => Number.isFinite(value) && value > 0)
    .sort((a, b) => b - a)[0];
  return (
    <Modal
      isOpen={Boolean(conversation)}
      onClose={onClose}
      title={t("ecommerce.customerServiceWorkspace.badReviewModalTitle")}
      size="xl"
      padding="none"
      hideHeader
    >
      {conversation && (
        <>
          <TkModalHeader
            title={t("ecommerce.customerServiceWorkspace.badReviewModalTitle")}
            meta={
              <>
                <span>{buyerLabel(conversation)}</span>
                <TkPrivate as="span" sensitive={shopLabel(conversation.shopId).sensitive}>
                  {shopLabel(conversation.shopId).text}
                </TkPrivate>
                <span>
                  {t("ecommerce.customerServiceWorkspace.badReviewConversation")}{" "}
                  <code>{conversation.conversationId}</code>
                </span>
              </>
            }
          />
          <TkModalBody scroll>
            <div className="cs-bad-review-modal">
              <div className="cs-bad-review-summary">
                <div className="cs-bad-review-summary-item danger">
                  <span>{t("ecommerce.customerServiceWorkspace.badReviewCount")}</span>
                  <strong>{reviews.length}</strong>
                </div>
                <div className="cs-bad-review-summary-item">
                  <span>{t("ecommerce.customerServiceWorkspace.badReviewWorstRating")}</span>
                  <strong>
                    {worstRating == null
                      ? "-"
                      : t("ecommerce.customerServiceWorkspace.badReviewRating", {
                          rating: worstRating,
                        })}
                  </strong>
                </div>
                <div className="cs-bad-review-summary-item">
                  <span>{t("ecommerce.customerServiceWorkspace.badReviewLatest")}</span>
                  <strong>{latestReviewTime ? formatCompactDateTime(latestReviewTime) : "-"}</strong>
                </div>
              </div>
              <div className="cs-bad-review-list">
                {reviews.map((review) => (
                  <article className="cs-bad-review-card" key={review.id}>
                    <div className="cs-bad-review-card-head">
                      <div className="cs-bad-review-rating-block">
                        <span className="cs-bad-review-rating-number">{review.rating ?? "-"}</span>
                        <span>{t("ecommerce.customerServiceWorkspace.badReviewStars")}</span>
                      </div>
                      <div className="cs-bad-review-card-title">
                        <strong>
                          {review.title || t("ecommerce.customerServiceWorkspace.badReviewUntitled")}
                        </strong>
                        <span>
                          {review.reviewCreateTime
                            ? formatCompactDateTime(review.reviewCreateTime)
                            : "-"}
                        </span>
                      </div>
                      <div className="cs-bad-review-card-actions">
                        <span
                          className={`cs-bad-review-status ${badReviewFollowUpClass(review.followUpStatus)}`}
                        >
                          {badReviewFollowUpLabel(review.followUpStatus, t)}
                        </span>
                        {review.handlingStatus ? (
                          <span className="cs-bad-review-status">
                            {badReviewStatusLabel(t, review.handlingStatus)}
                          </span>
                        ) : null}
                        {manualShop &&
                        conversation?.buyerUserId &&
                        review.handlingStatus !== GQL.ProductReviewHandlingStatus.InProgress ? (
                          <TkButton
                            size="sm"
                            variant="primary"
                            loading={startingReviewId === review.id}
                            onClick={() => startFollowUp(review.id)}
                          >
                            {t("ecommerce.badReview.actions.startFollowUp")}
                          </TkButton>
                        ) : null}
                      </div>
                    </div>
                    <p
                      className={
                        review.content || review.title
                          ? "cs-bad-review-content"
                          : "cs-bad-review-content empty"
                      }
                    >
                      {review.content || t("ecommerce.customerServiceWorkspace.badReviewNoContent")}
                    </p>
                    <div className="cs-bad-review-meta-grid">
                      <BadReviewMeta
                        label={t("ecommerce.customerServiceWorkspace.order")}
                        value={review.orderId}
                      />
                      <BadReviewMeta
                        label={t("ecommerce.customerServiceWorkspace.badReviewSku")}
                        value={review.sellerSkus}
                        sensitive
                      />
                      <BadReviewMeta
                        label={t("ecommerce.customerServiceWorkspace.badReviewProduct")}
                        value={review.productId}
                      />
                      <BadReviewMeta
                        label={t("ecommerce.customerServiceWorkspace.badReviewPlatformReviewId")}
                        value={review.platformReviewId}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </TkModalBody>
        </>
      )}
    </Modal>
  );
}

function BadReviewMeta({
  label,
  value,
  sensitive = false,
}: {
  label: string;
  value?: string | null;
  /** Set for seller-authored values such as a seller SKU; ids stay readable. */
  sensitive?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="cs-bad-review-meta-item">
      <span>{label}</span>
      <TkPrivate as="code" sensitive={sensitive}>
        {value}
      </TkPrivate>
    </div>
  );
}

const DismissEscalationConfirmModal = observer(function DismissEscalationConfirmModal({
  confirm,
  isBusy,
  onClose,
  onConfirm,
}: {
  confirm: DismissEscalationConfirm | null;
  isBusy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  const count =
    confirm?.kind === "conversation" ? Number(confirm.conversation.openEscalationCount ?? 0) : 1;

  return (
    <Modal
      isOpen={Boolean(confirm)}
      onClose={onClose}
      title={t("ecommerce.customerServiceWorkspace.dismissEscalation")}
      size="sm"
      preventBackdropClose={isBusy}
      padding="none"
    >
      <TkModalBody>
        <div className="cs-dismiss-escalation-modal">
          <div className="cs-dismiss-escalation-icon">
            <InfoIcon size={18} />
          </div>
          <div>
            <p className="cs-dismiss-escalation-copy">
              {confirm?.kind === "conversation"
                ? t("ecommerce.customerServiceWorkspace.dismissConversationEscalationsConfirm", {
                    count,
                  })
                : t("ecommerce.customerServiceWorkspace.confirmDismissEscalation")}
            </p>
            <p className="cs-dismiss-escalation-hint">
              {t("ecommerce.customerServiceWorkspace.dismissEscalationTooltip")}
            </p>
          </div>
        </div>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton onClick={onClose} disabled={isBusy}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="danger" onClick={onConfirm} disabled={isBusy}>
            {isBusy ? t("common.loading") : t("ecommerce.customerServiceWorkspace.dismissEscalation")}
          </TkButton>
        }
      />
    </Modal>
  );
});

const EndSessionConfirmModal = observer(function EndSessionConfirmModal({
  confirm,
  isBusy,
  onClose,
  onConfirm,
}: {
  confirm: EndSessionConfirm | null;
  isBusy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  const conversation = confirm?.conversation;

  return (
    <Modal
      isOpen={Boolean(confirm)}
      onClose={onClose}
      title={t("ecommerce.customerServiceWorkspace.endSession")}
      size="sm"
      preventBackdropClose={isBusy}
      padding="none"
    >
      <TkModalBody>
        <div className="cs-end-session-modal">
          <div className="cs-end-session-icon">
            <InfoIcon size={18} />
          </div>
          <div>
            <p className="cs-end-session-copy">
              {t("ecommerce.customerServiceWorkspace.endSessionConfirmTitle")}
            </p>
            <p className="cs-end-session-hint">
              {t("ecommerce.customerServiceWorkspace.endSessionConfirmBody")}
            </p>
            {conversation && (
              <div className="cs-end-session-target">
                <span>{t("ecommerce.customerServiceWorkspace.conversation")}</span>
                <code>{shortId(conversation.conversationId)}</code>
              </div>
            )}
          </div>
        </div>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton onClick={onClose} disabled={isBusy}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="danger" onClick={onConfirm} disabled={isBusy}>
            {isBusy ? t("common.loading") : t("ecommerce.customerServiceWorkspace.endSession")}
          </TkButton>
        }
      />
    </Modal>
  );
});

function ConversationOrderPopover({
  context,
  workspace,
  shopId,
  copiedMeta,
  locale,
  onCopy,
}: {
  context: ConversationOrderContext;
  workspace: Instance<typeof CustomerServiceWorkspaceModel>;
  shopId: string;
  copiedMeta: string | null;
  locale: string;
  onCopy: (label: string, value: string) => Promise<void>;
}) {
  const { t } = useTranslation();
  const { order, returns } = context;
  const orderIdLabel = t("ecommerce.customerServiceWorkspace.orderIdLabel");
  return (
    <div className="cs-order-context">
      <section className="cs-order-context-section">
        {order ? (
          <div className="cs-order-context-summary">
            <span className="cs-order-status">
              {platformValueLabel(t, "orderStatus", order.status) ||
                t("ecommerce.customerServiceWorkspace.unknownStatus")}
            </span>
            <strong>{formatOrderMoney(order.totalAmount, order.currency, locale)}</strong>
          </div>
        ) : (
          <p className="cs-order-empty">
            {t("ecommerce.customerServiceWorkspace.orderUnavailable")}
          </p>
        )}
        <div className="cs-order-context-meta">
          <CopyMetaButton
            label={orderIdLabel}
            value={order?.orderId ?? context.orderId}
            copied={copiedMeta === `${orderIdLabel}:${order?.orderId ?? context.orderId}`}
            onCopy={onCopy}
          />
          {order && (
            <div>
              <span>{t("ecommerce.customerServiceWorkspace.orderedAt")}</span>
              <strong>{formatCompactDateTime(order.createTime)}</strong>
            </div>
          )}
          {order?.paidTime ? (
            <div>
              <span>{t("ecommerce.customerServiceWorkspace.paidAt")}</span>
              <strong>{formatCompactDateTime(order.paidTime)}</strong>
            </div>
          ) : null}
          {order?.deliveryTime ? (
            <div>
              <span>{t("ecommerce.customerServiceWorkspace.deliveredAt")}</span>
              <strong>{formatCompactDateTime(order.deliveryTime)}</strong>
            </div>
          ) : null}
          {order?.paymentMethodName ? (
            <div>
              <span>{t("ecommerce.customerServiceWorkspace.paymentMethod")}</span>
              <strong>{order.paymentMethodName}</strong>
            </div>
          ) : null}
        </div>
      </section>

      {order && (
        <OrderLogisticsSection
          workspace={workspace}
          shopId={shopId}
          orderId={context.orderId}
          shippingProvider={order.shippingProvider}
          trackingNumbers={orderTrackingNumbers(order)}
          packageIds={orderPackageIds(order)}
          copiedMeta={copiedMeta}
          onCopy={onCopy}
        />
      )}

      {order && (
        <OrderRecipientSection
          order={order}
          orderId={context.orderId}
          copiedMeta={copiedMeta}
          onCopy={onCopy}
        />
      )}

      {order && (
        <section className="cs-order-context-section">
          <h3>
            {t("ecommerce.customerServiceWorkspace.orderItems", {
              count: order.lineItems?.length ?? 0,
            })}
          </h3>
          <div className="cs-order-items">
            {(order.lineItems ?? []).map((item, index) => {
              // The line item names the seller's own product; only the generic
              // placeholder that stands in for a missing name is not sensitive.
              const itemName = item.productName ?? item.skuName ?? null;
              return (
                <div
                  className="cs-order-item"
                  key={item.orderLineItemId ?? `${item.skuId ?? "item"}:${index}`}
                >
                  <div className="cs-order-item-image">
                    {item.skuImage ? (
                      <RemoteMediaImage
                        alt={itemName ?? t("ecommerce.customerServiceWorkspace.orderItem")}
                        loading="lazy"
                        sensitive
                        sourceUrl={item.skuImage}
                      />
                    ) : (
                      <ModuleIcon size={18} />
                    )}
                  </div>
                  <div className="cs-order-item-copy">
                    <TkPrivate as="strong" sensitive={itemName !== null}>
                      {itemName ?? t("ecommerce.customerServiceWorkspace.orderItem")}
                    </TkPrivate>
                    {item.skuName && <TkPrivate as="span">{item.skuName}</TkPrivate>}
                    <div className="cs-order-item-foot">
                      {item.sellerSku && (
                        <button
                          className="cs-order-item-sku"
                          type="button"
                          onClick={() =>
                            void onCopy(
                              t("ecommerce.customerServiceWorkspace.sellerSku"),
                              item.sellerSku!,
                            )
                          }
                        >
                          <span>{t("ecommerce.customerServiceWorkspace.sellerSku")}</span>
                          {/* The tooltip spelled the SKU out, so it moves off
                              the button and onto the masked code itself. */}
                          <TkPrivate
                            as="code"
                            title={`${t("ecommerce.customerServiceWorkspace.sellerSku")}: ${item.sellerSku}`}
                          >
                            {item.sellerSku}
                          </TkPrivate>
                          {copiedMeta ===
                          `${t("ecommerce.customerServiceWorkspace.sellerSku")}:${item.sellerSku}` ? (
                            <CheckIcon size={12} />
                          ) : (
                            <CopyIcon size={12} />
                          )}
                        </button>
                      )}
                      {item.quantity ? <span>x{item.quantity}</span> : null}
                    </div>
                  </div>
                  <small>
                    {formatOrderMoney(item.salePrice, item.currency ?? order.currency, locale)}
                  </small>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <OrderAfterSalesSection
        workspace={workspace}
        shopId={shopId}
        orderId={context.orderId}
        returns={returns}
        currency={order?.currency}
        locale={locale}
      />
    </div>
  );
}

/** Order-level number first; some orders only carry it on their line items. */
function orderTrackingNumbers(order: GQL.EcomOrder): string[] {
  const numbers = order.trackingNumber
    ? [order.trackingNumber]
    : (order.lineItems ?? []).map((item) => item.trackingNumber);
  return [...new Set(numbers.map((value) => value?.trim()).filter((v): v is string => Boolean(v)))];
}

function orderPackageIds(order: GQL.EcomOrder): string[] {
  return [
    ...new Set(
      (order.lineItems ?? [])
        .map((item) => item.packageId?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ].slice(0, 5);
}

function CopyMetaButton({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: (label: string, value: string) => Promise<void>;
}) {
  return (
    <button
      className={`cs-meta-copy${copied ? " cs-meta-copy-copied" : ""}`}
      type="button"
      title={`${label}: ${value}`}
      aria-label={`${label}: ${value}`}
      onClick={() => void onCopy(label, value)}
    >
      <span>{label}</span>
      <code>{shortId(value)}</code>
      {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
    </button>
  );
}

function buyerLabel(item: Conversation): string {
  const nickname = item.buyerNickname?.trim();
  if (nickname) return nickname;
  return shortId(item.buyerUserId || item.buyerImUserId || item.conversationId);
}

function escalationBuyerLabel(escalation: Escalation): string {
  return escalation.buyerNickname?.trim() || escalation.buyerUserId;
}

function badReviewFollowUpLabel(
  status: GQL.ProductReviewFollowUpStatus,
  t: (key: string) => string,
): string {
  if (status === GQL.ProductReviewFollowUpStatus.Attached)
    return t("ecommerce.customerServiceWorkspace.badReviewStatusAttached");
  if (status === GQL.ProductReviewFollowUpStatus.FailedToReachout)
    return t("ecommerce.customerServiceWorkspace.badReviewStatusFailed");
  if (status === GQL.ProductReviewFollowUpStatus.Resolved)
    return t("ecommerce.customerServiceWorkspace.badReviewStatusResolved");
  if (status === GQL.ProductReviewFollowUpStatus.NotRequired)
    return t("ecommerce.customerServiceWorkspace.badReviewStatusNotRequired");
  if (status === GQL.ProductReviewFollowUpStatus.Suppressed)
    return t("ecommerce.customerServiceWorkspace.badReviewStatusSuppressed");
  return t("ecommerce.customerServiceWorkspace.badReviewStatusPending");
}

function badReviewFollowUpClass(status: GQL.ProductReviewFollowUpStatus): string {
  if (status === GQL.ProductReviewFollowUpStatus.Attached) return "attached";
  if (status === GQL.ProductReviewFollowUpStatus.FailedToReachout) return "failed";
  if (status === GQL.ProductReviewFollowUpStatus.Resolved) return "resolved";
  if (
    status === GQL.ProductReviewFollowUpStatus.NotRequired ||
    status === GQL.ProductReviewFollowUpStatus.Suppressed
  )
    return "muted";
  return "pending";
}

function normalizeMessageType(message: Pick<ConversationMessage, "type">): string {
  return String(message.type ?? "").toUpperCase();
}

function readJsonPayload(text: string | null | undefined): Record<string, any> | null {
  if (!text?.trim()) return null;
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readStringPayload(
  payload: Record<string, any> | null,
  keys: string[],
): string | undefined {
  if (!payload) return undefined;
  for (const key of keys) {
    const value = payload[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return undefined;
}

function readTextId(text: string | null | undefined, patterns: RegExp[]): string | undefined {
  if (!text) return undefined;
  for (const pattern of patterns) {
    const match = text.match(pattern);
    const value = match?.[1]?.trim().replace(/[.;,，。]+$/u, "");
    if (value) return value;
  }
  return undefined;
}

function uniqueIds(
  ids: Array<{ labelKey: string; value?: string }>,
): Array<{ labelKey: string; value: string }> {
  const seen = new Set<string>();
  const result: Array<{ labelKey: string; value: string }> = [];
  for (const id of ids) {
    const value = id.value?.trim();
    if (!value) continue;
    const key = `${id.labelKey}:${value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ labelKey: id.labelKey, value });
  }
  return result;
}

function mediaFrameStyle(media: {
  width?: string | number;
  height?: string | number;
}): CSSProperties | undefined {
  const width = Number(media.width);
  const height = Number(media.height);
  const base: CSSProperties = {
    display: "block",
    overflow: "hidden",
    borderRadius: 6,
    lineHeight: 0,
    marginTop: 6,
  };
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      ...base,
      width: 220,
      height: 220,
    };
  }
  const maxWidth = 320;
  const maxHeight = 360;
  const scale = Math.min(maxWidth / width, maxHeight / height, 1);
  const displayWidth = Math.round(Math.max(96, width * scale));
  const displayHeight = Math.round(Math.max(96, height * scale));
  return {
    ...base,
    aspectRatio: `${width} / ${height}`,
    width: displayWidth,
    height: displayHeight,
  };
}

function parseRichMessage(message: ConversationMessage): ParsedRichMessage | null {
  const type = normalizeMessageType(message);
  const payload = readJsonPayload(message.text);
  const isVideoPayload = Boolean(
    payload &&
    (typeof payload.cover === "string" ||
      typeof payload.vid === "string" ||
      typeof payload.duration === "string" ||
      String(payload.format ?? "").toLowerCase() === "mp4" ||
      String(payload.mime_type ?? "")
        .toLowerCase()
        .startsWith("video/")),
  );

  if (type === "VIDEO" || isVideoPayload) {
    const url = readStringPayload(payload, ["url"]);
    const cover = readStringPayload(payload, ["cover"]);
    return url
      ? {
          kind: "video",
          url,
          cover,
          width: payload?.width,
          height: payload?.height,
          duration: payload?.duration,
        }
      : null;
  }

  if (type === "IMAGE" || Boolean(payload?.url && !isVideoPayload && type === "")) {
    const url = readStringPayload(payload, ["url"]);
    return url ? { kind: "image", url, width: payload?.width, height: payload?.height } : null;
  }

  if (type === "PRODUCT_CARD" || type === "BUYER_ENTER_FROM_PRODUCT") {
    const ids = uniqueIds([
      {
        labelKey: "productIdLabel",
        value:
          readStringPayload(payload, ["product_id", "productId"]) ??
          readTextId(message.text, [/Product ID:\s*([^\n;]+)/i]),
      },
    ]);
    return ids.length > 0 ? { kind: "product", ids } : null;
  }

  if (type === "ORDER_CARD" || type === "BUYER_ENTER_FROM_ORDER") {
    const ids = uniqueIds([
      {
        labelKey: "orderIdLabel",
        value:
          readStringPayload(payload, ["order_id", "orderId"]) ??
          readTextId(message.text, [/Order ID:\s*([^\n;]+)/i, /order_no=([^&\s]+)/i]),
      },
    ]);
    return ids.length > 0 ? { kind: "order", ids } : null;
  }

  if (type === "LOGISTICS_CARD") {
    const ids = uniqueIds([
      {
        labelKey: "orderIdLabel",
        value:
          readStringPayload(payload, ["order_id", "orderId"]) ??
          readTextId(message.text, [/Order ID:\s*([^\n;]+)/i, /order_no=([^&\s]+)/i]),
      },
      {
        labelKey: "packageIdLabel",
        value:
          readStringPayload(payload, ["package_id", "packageId"]) ??
          readTextId(message.text, [/Package ID:\s*([^\n;]+)/i]),
      },
      {
        labelKey: "trackingIdLabel",
        value: readTextId(message.text, [/Tracking ID:\s*([^\n;]+)/i]),
      },
    ]);
    return ids.length > 0 ? { kind: "logistics", ids } : null;
  }

  if (type === "COUPON_CARD") {
    const ids = uniqueIds([
      { labelKey: "couponIdLabel", value: readStringPayload(payload, ["coupon_id", "couponId"]) },
    ]);
    return ids.length > 0 ? { kind: "coupon", ids } : null;
  }

  return null;
}

function messageClassName(message: ConversationMessage): string {
  const classes = ["cs-message"];
  if (message.isSummaryMessage) {
    classes.push("system", "summary");
    return classes.join(" ");
  }
  const rich = parseRichMessage(message);
  if (message.isSystemMessage && !rich) {
    classes.push("system");
    return classes.join(" ");
  }
  classes.push(message.sender?.role === "BUYER" ? "buyer" : "service");
  if (rich) classes.push("rich", rich.kind === "image" || rich.kind === "video" ? "media" : "card");
  if (message.isRoutineServiceMessage) classes.push("routine");
  return classes.join(" ");
}

function escalationStatusLabel(status: GQL.CsEscalationStatus, t: (key: string) => string): string {
  if (status === GQL.CsEscalationStatus.InProgress)
    return t("ecommerce.customerServiceWorkspace.statusInProgress");
  if (status === GQL.CsEscalationStatus.Resolved)
    return t("ecommerce.customerServiceWorkspace.statusResolved");
  if (status === GQL.CsEscalationStatus.Closed)
    return t("ecommerce.customerServiceWorkspace.statusClosed");
  return t("ecommerce.customerServiceWorkspace.statusPending");
}

function formatDateTime(value?: string | null): string {
  return formatLocalizedDateTime(value, panelI18n.language, undefined, "-");
}

function shortId(value: string): string {
  if (value.length <= 14) return value;
  return `${value.slice(0, 6)}...${value.slice(-5)}`;
}

async function copyTextToClipboard(value: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!ok) throw new Error("copy failed");
}
