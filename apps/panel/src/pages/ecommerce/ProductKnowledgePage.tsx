import { lazy, Suspense, useEffect, useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { CheckIcon, EcommerceIcon, RefreshIcon } from "../../components/icons.js";
import { ProductTableCell } from "../../components/ecommerce/ProductTableCell.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkCluster,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkFormStack,
  TkInteractiveTableRow,
  TkItemList,
  TkItemListRow,
  TkLoadingState,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPageFrame,
  TkPageHeader,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPrivate,
  TkSection,
  TkSegmented,
  TkSelectionBar,
  TkSkeleton,
  TkTableFrame,
  TkTabs,
  TkText,
  type TkBadgeTone,
  usePrivacyMode,
  TkHoverTip,
} from "../../components/design-system/index.js";
import { useToast } from "../../components/Toast.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  useWorkspaceTab,
  useWorkspaceViewId,
  useWorkspaceViewParam,
} from "../../lib/workspace-tab-context.js";
import { isBusinessDeveloperOnly } from "../../lib/permission-scope.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { MASKED_NAME_PLACEHOLDER } from "../../lib/privacy-placeholder.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import { filterBarLabels, paginationLabels, paginationSummary } from "../../lib/pattern-labels.js";
import {
  ARCHIVE_PRODUCT_KNOWLEDGE_MUTATION,
  CREATE_PRODUCT_KNOWLEDGE_MUTATION,
  DISCOVER_PRODUCTS_BY_SELLER_SKU_QUERY,
  DISCOVER_SELLER_SKU_LIMIT,
  LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION,
  PRODUCT_KNOWLEDGE_QUERY,
  PRODUCT_KNOWLEDGES_QUERY,
  RESTORE_PRODUCT_KNOWLEDGE_MUTATION,
  UNLINK_PRODUCT_KNOWLEDGE_BINDING_MUTATION,
  UPDATE_PRODUCT_KNOWLEDGE_MUTATION,
} from "../../api/product-knowledge-queries.js";
import { splitSellerSkuInput } from "./product-knowledge-seller-sku.js";
import { ProductKnowledgeExportButton } from "./components/ProductKnowledgeExportButton.js";
import { ProductKnowledgeValueStrip } from "./components/ProductKnowledgeValueStrip.js";
import {
  consumePendingReturnWizard,
  requestOnboardingWizard,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";

const ProductKnowledgeMarkdownEditor = lazy(async () => {
  const module = await import("./components/ProductKnowledgeMarkdownEditor.js");
  return { default: module.ProductKnowledgeMarkdownEditor };
});

const MARKDOWN_MAX_LENGTH = 10_000;
const PAGE_SIZE = 25;

type KnowledgeSummary = Omit<GQL.ProductKnowledge, "bindings">;
type KnowledgeDraft = {
  name: string;
  merchantPid: string;
  usageInstructionsMarkdown: string;
  qaMarkdown: string;
  creativeCasesMarkdown: string;
};
const CONTENT_TABS = ["usage", "qa", "cases"] as const;
type ContentTab = (typeof CONTENT_TABS)[number];
type Confirmation =
  | { kind: "archive"; id: string; name: string; revision: number }
  | { kind: "unlink"; bindingId: string; productTitle: string }
  | { kind: "discard"; action: "select"; selectedId: string }
  | { kind: "discard"; action: "close" | "create" }
  | null;

function draftFromKnowledge(knowledge: GQL.ProductKnowledge): KnowledgeDraft {
  return {
    name: knowledge.name,
    merchantPid: knowledge.merchantPid ?? "",
    usageInstructionsMarkdown: knowledge.usageInstructionsMarkdown,
    qaMarkdown: knowledge.qaMarkdown,
    creativeCasesMarkdown: knowledge.creativeCasesMarkdown,
  };
}

function draftIsDirty(draft: KnowledgeDraft | null, knowledge?: GQL.ProductKnowledge): boolean {
  if (!draft || !knowledge) return false;
  return (
    draft.name !== knowledge.name ||
    draft.merchantPid !== (knowledge.merchantPid ?? "") ||
    draft.usageInstructionsMarkdown !== knowledge.usageInstructionsMarkdown ||
    draft.qaMarkdown !== knowledge.qaMarkdown ||
    draft.creativeCasesMarkdown !== knowledge.creativeCasesMarkdown
  );
}

function candidateKey(
  candidate: Pick<GQL.SellerSkuProductCandidate, "shopId" | "productId">,
): string {
  return `${candidate.shopId}:${candidate.productId}`;
}

function errorCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const value = error as {
    graphQLErrors?: Array<{ extensions?: { code?: unknown } }>;
    errors?: Array<{ extensions?: { code?: unknown } }>;
  };
  const code = value.graphQLErrors?.[0]?.extensions?.code ?? value.errors?.[0]?.extensions?.code;
  return typeof code === "string" ? code : null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const ProductKnowledgePage = observer(function ProductKnowledgePage() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const privacyMode = usePrivacyMode();
  const entityStore = useEntityStore();
  const workspaceTab = useWorkspaceTab();
  const user = entityStore.currentUser;
  // A business developer reads Product Knowledge but does not maintain it
  // (ADR 085): every create, edit, link and archive control is withheld.
  const readOnly = isBusinessDeveloperOnly(user);
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const [status, setStatus] = useState<GQL.ProductKnowledgeStatus>(
    GQL.ProductKnowledgeStatus.Active,
  );
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  // The entry open in the editor lives in the address, so a link opens it.
  const [linkedId, linkKnowledge] = useWorkspaceViewId("knowledge");
  const selectedId = linkedId ?? "";
  const setSelectedId = (id: string) => linkKnowledge(id || null);
  const [draft, setDraft] = useState<KnowledgeDraft | null>(null);
  const [draftRevision, setDraftRevision] = useState(0);
  const [activeTab, setActiveTab] = useWorkspaceViewParam("tab", CONTENT_TABS, "usage");
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createPid, setCreatePid] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [sellerSku, setSellerSku] = useState("");
  const [discoveryKnowledgeId, setDiscoveryKnowledgeId] = useState("");
  const [selectedCandidates, setSelectedCandidates] = useState<Set<string>>(new Set());
  const [linkFailures, setLinkFailures] = useState<GQL.ProductKnowledgeLinkFailure[]>([]);
  const [staleConflict, setStaleConflict] = useState(false);
  const onboarding = useOnboardingState();
  const pendingReturn = onboarding.pendingReturnWizard;
  const [savedDuringGuide, setSavedDuringGuide] = useState(false);

  useEffect(() => {
    if (!pendingReturn) {
      setSavedDuringGuide(false);
    }
  }, [pendingReturn]);

  function handleReturnToWizard() {
    const ret = consumePendingReturnWizard();
    if (!ret) return;
    if (selectedId) setSelectedId("");
    setSavedDuringGuide(false);
    requestOnboardingWizard(ret.target, ret.step);
    openPanelRoute(ret.returnPath);
  }

  const returnCtaLabel =
    pendingReturn?.target === "cs" && typeof pendingReturn.step === "number"
      ? t("onboardingAssistant.pkGuideReturnCsStep", { step: pendingReturn.step })
      : pendingReturn?.target === "affiliate"
        ? t("onboardingAssistant.pkGuideReturnAffiliate")
        : t("onboardingAssistant.returnToWizardCta");

  const listQuery = useQuery<{ productKnowledges: GQL.ProductKnowledgePage }>(
    PRODUCT_KNOWLEDGES_QUERY,
    {
      variables: { input: { status, search: search || null, offset, limit: PAGE_SIZE } },
      skip: !user,
      fetchPolicy: "cache-and-network",
    },
  );
  const detailQuery = useQuery<{ productKnowledge: GQL.ProductKnowledge }>(
    PRODUCT_KNOWLEDGE_QUERY,
    {
      variables: { id: selectedId },
      skip: !user || !selectedId,
      fetchPolicy: "cache-and-network",
    },
  );
  const [discoverProducts, discovery] = useLazyQuery<{
    discoverProductsBySellerSku: GQL.SellerSkuProductDiscoveryPayload;
  }>(DISCOVER_PRODUCTS_BY_SELLER_SKU_QUERY, { fetchPolicy: "network-only" });
  const [createKnowledge, createState] = useMutation<{
    createProductKnowledge: KnowledgeSummary;
  }>(CREATE_PRODUCT_KNOWLEDGE_MUTATION);
  const [updateKnowledge, updateState] = useMutation<{
    updateProductKnowledge: GQL.ProductKnowledge;
  }>(UPDATE_PRODUCT_KNOWLEDGE_MUTATION);
  const [archiveKnowledge, archiveState] = useMutation<{
    archiveProductKnowledge: KnowledgeSummary;
  }>(ARCHIVE_PRODUCT_KNOWLEDGE_MUTATION);
  const [restoreKnowledge, restoreState] = useMutation<{
    restoreProductKnowledge: KnowledgeSummary;
  }>(RESTORE_PRODUCT_KNOWLEDGE_MUTATION);
  const [linkProducts, linkState] = useMutation<{
    linkProductsToKnowledge: GQL.LinkProductsToKnowledgePayload;
  }>(LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION);
  const [unlinkBinding] = useMutation<{
    unlinkProductKnowledgeBinding: boolean;
  }>(UNLINK_PRODUCT_KNOWLEDGE_BINDING_MUTATION);

  const items = listQuery.data?.productKnowledges.items ?? [];
  const totalCount = listQuery.data?.productKnowledges.totalCount ?? 0;
  const knowledge = detailQuery.data?.productKnowledge;
  const dirty = draftIsDirty(draft, knowledge);
  const pidIsValid = (value: string) =>
    !value.trim() || (value.trim().length <= 64 && /^[A-Za-z0-9._-]+$/.test(value.trim()));
  useEffect(() => {
    workspaceTab.setDirty(dirty);
    return () => workspaceTab.setDirty(false);
  }, [dirty, workspaceTab.tabId]); // eslint-disable-line react-hooks/exhaustive-deps
  const isArchived = knowledge?.status === GQL.ProductKnowledgeStatus.Archived;
  /** Archived knowledge and a read-only viewer both leave the content as it is. */
  const locked = isArchived || readOnly;
  const discoveryPayload =
    discoveryKnowledgeId === selectedId ? discovery.data?.discoverProductsBySellerSku : undefined;
  const candidates = discoveryPayload?.candidates ?? [];
  const selectableCandidates = candidates.filter(
    (candidate) =>
      !candidate.existingProductKnowledgeId || candidate.existingProductKnowledgeId === selectedId,
  );

  useEffect(() => {
    if (!knowledge) return;
    if (!draft || draftRevision === 0 || (!dirty && draftRevision !== knowledge.revision)) {
      setDraft(draftFromKnowledge(knowledge));
      setDraftRevision(knowledge.revision);
      setStaleConflict(false);
    }
  }, [knowledge?.id, knowledge?.revision]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [dirty]);

  function selectKnowledge(id: string) {
    if (id === selectedId) return;
    if (dirty) {
      setConfirmation({ kind: "discard", action: "select", selectedId: id });
      return;
    }
    resetSelection();
    setSelectedId(id);
  }

  function closeDetail() {
    if (dirty) {
      setConfirmation({ kind: "discard", action: "close" });
      return;
    }
    resetSelection();
  }

  function resetSelection() {
    setSelectedId("");
    setDraft(null);
    setDraftRevision(0);
    setSellerSku("");
    setDiscoveryKnowledgeId("");
    setSelectedCandidates(new Set());
    setLinkFailures([]);
    setStaleConflict(false);
  }

  async function handleCreate() {
    if (!createName.trim() || !pidIsValid(createPid)) return;
    if (dirty) {
      setConfirmation({ kind: "discard", action: "create" });
      return;
    }
    await createKnowledgeNow();
  }

  async function createKnowledgeNow() {
    try {
      const result = await createKnowledge({
        variables: { input: { name: createName, merchantPid: createPid.trim() || null } },
      });
      const created = result.data?.createProductKnowledge;
      if (!created) throw new Error(t("ecommerce.productKnowledge.createFailed"));
      setStatus(GQL.ProductKnowledgeStatus.Active);
      setSearchDraft("");
      setSearch("");
      setOffset(0);
      setCreateOpen(false);
      setCreateName("");
      setCreatePid("");
      await listQuery.refetch({
        input: {
          status: GQL.ProductKnowledgeStatus.Active,
          search: null,
          offset: 0,
          limit: PAGE_SIZE,
        },
      });
      resetSelection();
      setSelectedId(created.id);
      if (pendingReturn) setSavedDuringGuide(true);
      showToast(t("ecommerce.productKnowledge.created"));
    } catch (error) {
      showToast(
        errorCode(error) === "PRODUCT_KNOWLEDGE_PID_ALREADY_EXISTS"
          ? t("ecommerce.productKnowledge.merchantPidDuplicate")
          : t("common.operationFailed", { message: errorMessage(error) }),
        "error",
      );
    }
  }

  async function handleSave() {
    if (!knowledge || !draft || locked) return;
    try {
      const result = await updateKnowledge({
        variables: {
          input: {
            id: knowledge.id,
            expectedRevision: draftRevision,
            ...draft,
          },
        },
      });
      const updated = result.data?.updateProductKnowledge;
      if (!updated) throw new Error(t("ecommerce.productKnowledge.saveFailed"));
      setDraft(draftFromKnowledge(updated));
      setDraftRevision(updated.revision);
      setStaleConflict(false);
      await Promise.all([detailQuery.refetch(), listQuery.refetch()]);
      if (pendingReturn) setSavedDuringGuide(true);
      showToast(t("common.saved"));
    } catch (error) {
      if (
        errorCode(error) === "PRODUCT_KNOWLEDGE_REVISION_STALE" ||
        errorMessage(error).includes("PRODUCT_KNOWLEDGE_REVISION_STALE") ||
        errorMessage(error).includes("revision is stale")
      ) {
        setStaleConflict(true);
        await detailQuery.refetch();
        showToast(t("ecommerce.productKnowledge.staleConflict"), "warning");
        return;
      }
      if (errorCode(error) === "PRODUCT_KNOWLEDGE_PID_ALREADY_EXISTS") {
        showToast(t("ecommerce.productKnowledge.merchantPidDuplicate"), "error");
        return;
      }
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  async function handleArchive() {
    if (!confirmation || confirmation.kind !== "archive") return;
    try {
      await archiveKnowledge({
        variables: {
          id: confirmation.id,
          expectedRevision: confirmation.revision,
        },
      });
      setConfirmation(null);
      setSelectedId("");
      setDraft(null);
      await listQuery.refetch();
      showToast(t("ecommerce.productKnowledge.archived"));
    } catch (error) {
      setConfirmation(null);
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  async function handleRestore() {
    if (!knowledge) return;
    try {
      await restoreKnowledge({
        variables: {
          id: knowledge.id,
          expectedRevision: knowledge.revision,
        },
      });
      setSelectedId("");
      setDraft(null);
      await listQuery.refetch();
      showToast(t("ecommerce.productKnowledge.restored"));
    } catch (error) {
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  async function runDiscovery(clearLinkFailures = true) {
    const values = splitSellerSkuInput(sellerSku);
    if (values.length === 0 || locked) return;
    if (values.length > DISCOVER_SELLER_SKU_LIMIT) {
      showToast(
        t("ecommerce.productKnowledge.tooManySellerSkus", { limit: DISCOVER_SELLER_SKU_LIMIT }),
        "error",
      );
      return;
    }
    const knowledgeId = selectedId;
    setDiscoveryKnowledgeId("");
    setSelectedCandidates(new Set());
    if (clearLinkFailures) setLinkFailures([]);
    try {
      await discoverProducts({ variables: { sellerSkus: values } });
      setDiscoveryKnowledgeId(knowledgeId);
    } catch (error) {
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  function toggleCandidate(key: string) {
    setSelectedCandidates((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const selectableCandidateKeys = selectableCandidates
    .filter((candidate) => candidate.existingProductKnowledgeId !== selectedId)
    .map(candidateKey);
  // Read in render too, so the bulk button says what its next click will do.
  const allCandidatesSelected =
    selectableCandidateKeys.length > 0 &&
    selectableCandidateKeys.every((key) => selectedCandidates.has(key));

  function toggleAllCandidates() {
    setSelectedCandidates(allCandidatesSelected ? new Set() : new Set(selectableCandidateKeys));
  }

  async function handleLinkProducts() {
    if (!knowledge || selectedCandidates.size === 0) return;
    const products = candidates
      .filter((candidate) => selectedCandidates.has(candidateKey(candidate)))
      .map((candidate) => ({ shopId: candidate.shopId, productId: candidate.productId }));
    try {
      const result = await linkProducts({
        variables: {
          input: { productKnowledgeId: knowledge.id, products },
        },
      });
      const payload = result.data?.linkProductsToKnowledge;
      if (!payload) throw new Error(t("ecommerce.productKnowledge.linkFailed"));
      setSelectedCandidates(new Set());
      setLinkFailures(payload.failures);
      await Promise.all([detailQuery.refetch(), listQuery.refetch(), runDiscovery(false)]);
      if (pendingReturn) setSavedDuringGuide(true);
      if (payload.failures.length > 0) {
        showToast(
          t("ecommerce.productKnowledge.linkPartial", {
            linked: payload.linked.length,
            failed: payload.failures.length,
          }),
          "warning",
        );
      } else {
        showToast(t("ecommerce.productKnowledge.linked", { count: payload.linked.length }));
      }
    } catch (error) {
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  async function handleUnlink() {
    if (!confirmation || confirmation.kind !== "unlink") return;
    try {
      await unlinkBinding({ variables: { bindingId: confirmation.bindingId } });
      setConfirmation(null);
      await Promise.all([detailQuery.refetch(), listQuery.refetch()]);
      showToast(t("ecommerce.productKnowledge.unlinked"));
    } catch (error) {
      setConfirmation(null);
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    }
  }

  function cancelConfirmation() {
    setConfirmation(null);
  }

  function confirmDialogAction() {
    if (!confirmation) return;
    if (confirmation.kind === "archive") {
      void handleArchive();
      return;
    }
    if (confirmation.kind === "unlink") {
      void handleUnlink();
      return;
    }
    const action = confirmation;
    setConfirmation(null);
    resetSelection();
    if (action.action === "select") {
      setSelectedId(action.selectedId);
      return;
    }
    if (action.action === "create") {
      void createKnowledgeNow();
      return;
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
  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            headingLevel={2}
            title={t("auth.loginRequired")}
            description={t("auth.loginFromSidebar")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  const tabConfig: Array<{
    id: ContentTab;
    label: string;
    description: string;
    field: keyof KnowledgeDraft;
  }> = [
    {
      id: "usage",
      label: t("ecommerce.productKnowledge.usageInstructions"),
      description: t("ecommerce.productKnowledge.usageDescription"),
      field: "usageInstructionsMarkdown",
    },
    {
      id: "qa",
      label: t("ecommerce.productKnowledge.qa"),
      description: t("ecommerce.productKnowledge.qaDescription"),
      field: "qaMarkdown",
    },
    {
      id: "cases",
      label: t("ecommerce.productKnowledge.creativeCases"),
      description: t("ecommerce.productKnowledge.casesDescription"),
      field: "creativeCasesMarkdown",
    },
  ];
  const activeTabConfig = tabConfig.find((tab) => tab.id === activeTab)!;
  const activeMarkdown = draft?.[activeTabConfig.field] ?? "";
  const contentOverLimit = Boolean(
    draft &&
    [draft.usageInstructionsMarkdown, draft.qaMarkdown, draft.creativeCasesMarkdown].some(
      (value) => value.length > MARKDOWN_MAX_LENGTH,
    ),
  );
  const shopById = new Map(entityStore.shops.map((shop) => [shop.id, shop]));
  const aliasLabel = t("ecommerce.productKnowledge.shopAlias");
  const sellerSkuLabel = t("ecommerce.productKnowledge.sellerSkuLabel");
  const filterLabels = filterBarLabels(t);
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const statusLabel = (value: GQL.ProductKnowledgeStatus) =>
    value === GQL.ProductKnowledgeStatus.Active
      ? t("ecommerce.productKnowledge.active")
      : t("ecommerce.productKnowledge.archivedStatus");

  /** The shop a product sits in: its alias when the seller gave one, then the platform name. */
  function productShopLine(shopId: string, shopName: string) {
    const alias = shopById.get(shopId)?.alias?.trim();
    return (
      <TkText tone="muted" size="supporting">
        {alias ? <TkHoverTip label={`${aliasLabel}: ${alias}`}>{alias} · </TkHoverTip> : null}
        <TkPrivate title={shopName}>{shopName}</TkPrivate>
      </TkText>
    );
  }

  function submitSearch() {
    const nextSearch = searchDraft.trim();
    if (nextSearch === search) return;
    setOffset(0);
    setSearch(nextSearch);
  }

  return (
    <TkPageFrame className="product-knowledge-page">
      <TkPageHeader
        data-tutorial-id="product-knowledge-header"
        eyebrow={
          <>
            <EcommerceIcon size={14} />
            {t("ecommerce.productKnowledge.kicker")}
          </>
        }
        title={t("ecommerce.productKnowledge.pageTitle")}
        description={t("ecommerce.productKnowledge.pageSubtitle")}
      />

      {pendingReturn && (
        <TkAlert
          tone={savedDuringGuide ? "success" : "info"}
          data-testid="product-knowledge-return-wizard-banner"
          title={
            pendingReturn.target === "affiliate"
              ? savedDuringGuide
                ? t("onboardingAssistant.pkGuideAffiliateSavedTitle")
                : t("onboardingAssistant.pkGuideAffiliateTitle")
              : savedDuringGuide
                ? t("onboardingAssistant.pkGuideCsSavedTitle")
                : t("onboardingAssistant.pkGuideCsTitle")
          }
          actions={
            <TkCluster gap="sm">
              {!readOnly && !savedDuringGuide && (
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                >
                  {t("onboardingAssistant.pkGuideCreateBtn")}
                </TkButton>
              )}
              <TkButton
                type="button"
                variant="primary"
                size="sm"
                data-testid="product-knowledge-return-wizard-cta"
                onClick={handleReturnToWizard}
              >
                {returnCtaLabel}
              </TkButton>
              <TkButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => consumePendingReturnWizard()}
              >
                {t("onboardingAssistant.pkGuideStayBtn")}
              </TkButton>
            </TkCluster>
          }
        >
          {pendingReturn.target === "affiliate"
            ? savedDuringGuide
              ? t("onboardingAssistant.pkGuideAffiliateSavedBody")
              : t("onboardingAssistant.pkGuideAffiliateBody")
            : savedDuringGuide
              ? t("onboardingAssistant.pkGuideCsSavedBody", { step: pendingReturn.step ?? 3 })
              : t("onboardingAssistant.pkGuideCsBody")}
        </TkAlert>
      )}

      <ProductKnowledgeValueStrip
        items={items}
        totalCount={totalCount}
        loading={listQuery.loading && !listQuery.data}
        connectedShopCount={
          (entityStore.shops ?? []).filter(
            (shop) => shop.platform === "TIKTOK_SHOP" && shop.authStatus !== "DISCONNECTED",
          ).length
        }
      />

      <TkPanel as="section" padding="none" clip data-tutorial-id="product-knowledge-library">
        <TkPanelHeader
          headingLevel={2}
          title={
            <>
              {t("ecommerce.productKnowledge.pageTitle")}{" "}
              <TkText tone="muted">{totalCount}</TkText>
            </>
          }
          actions={
            <>
              <ProductKnowledgeExportButton
                status={status}
                search={search}
                disabled={listQuery.loading || totalCount === 0}
              />
              {readOnly ? (
                <TkBadge>{t("ecommerce.productKnowledge.readOnly")}</TkBadge>
              ) : (
                <TkButton
                  variant="primary"
                  data-tutorial-id="product-knowledge-create"
                  onClick={() => setCreateOpen(true)}
                >
                  + {t("ecommerce.productKnowledge.create")}
                </TkButton>
              )}
            </>
          }
        />

        <TkFilterBar
          label={t("ecommerce.productKnowledge.searchPlaceholder")}
          search={
            <TkField
              type="search"
              width="lg"
              label={t("ecommerce.productKnowledge.searchPlaceholder")}
              hideLabel
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder={t("ecommerce.productKnowledge.searchPlaceholder")}
            />
          }
          filters={
            <TkSegmented
              size="sm"
              label={t("ecommerce.productKnowledge.tableStatus")}
              items={[
                { id: GQL.ProductKnowledgeStatus.Active, label: statusLabel(GQL.ProductKnowledgeStatus.Active) },
                {
                  id: GQL.ProductKnowledgeStatus.Archived,
                  label: statusLabel(GQL.ProductKnowledgeStatus.Archived),
                },
              ]}
              value={status}
              onChange={(value) => {
                if (value === status) return;
                setStatus(value as GQL.ProductKnowledgeStatus);
                setOffset(0);
              }}
            />
          }
          reset={
            search || searchDraft
              ? {
                  label: filterLabels.reset,
                  onClick: () => {
                    setSearchDraft("");
                    if (search) {
                      setOffset(0);
                      setSearch("");
                    }
                  },
                }
              : undefined
          }
          refresh={{
            label: filterLabels.refresh,
            loading: listQuery.loading,
            onClick: () => void listQuery.refetch(),
          }}
          submit={{ label: filterLabels.search, onClick: submitSearch }}
        />

        {listQuery.error && items.length > 0 ? (
          <TkPanelBody>
            <TkAlert
              tone="danger"
              actions={
                <TkButton size="sm" onClick={() => void listQuery.refetch()}>
                  {t("common.refresh")}
                </TkButton>
              }
            >
              {t("common.operationFailed", { message: listQuery.error.message })}
            </TkAlert>
          </TkPanelBody>
        ) : null}

        {listQuery.error && items.length === 0 && !listQuery.loading ? (
          <TkPanelBody>
            <TkAlert
              tone="danger"
              actions={
                <TkButton size="sm" onClick={() => void listQuery.refetch()}>
                  {t("common.refresh")}
                </TkButton>
              }
            >
              {t("common.operationFailed", { message: listQuery.error.message })}
            </TkAlert>
          </TkPanelBody>
        ) : items.length === 0 && !listQuery.loading ? (
          <TkPanelBody>
            <TkEmptyState
              headingLevel={3}
              icon={<EcommerceIcon size={20} />}
              title={t("ecommerce.productKnowledge.emptyTitle")}
              description={t("ecommerce.productKnowledge.emptyBody")}
            />
          </TkPanelBody>
        ) : (
          // The first load fills the real table with placeholder rows, so nothing jumps when the
          // knowledge arrives; a refresh over loaded rows shows the frame's busy bar instead.
          <TkTableFrame
            variant="embedded"
            busy={listQuery.loading && items.length > 0}
            aria-busy={listQuery.loading || undefined}
          >
            <table>
              <thead>
                <tr>
                  <th>{t("ecommerce.productKnowledge.tableKnowledge")}</th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("ecommerce.productKnowledge.tableStatus")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("ecommerce.productKnowledge.tableCoverage")}
                  </th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                    {t("ecommerce.productKnowledge.tableProducts")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("ecommerce.productKnowledge.tableUpdated")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? <TkSkeleton variant="table-row" rows={5} columns={5} /> : null}
                {items.map((item) => {
                  const sections = [
                    item.usageInstructionsMarkdown,
                    item.qaMarkdown,
                    item.creativeCasesMarkdown,
                  ];
                  const completion = sections.filter((value) => value.trim()).length;
                  const characters = sections.reduce((total, value) => total + value.length, 0);
                  return (
                    <TkInteractiveTableRow
                      key={item.id}
                      data-tutorial-id="product-knowledge-item"
                      onActivate={() => selectKnowledge(item.id)}
                    >
                      <td>
                        <TkHoverTip as="strong" onlyWhenClipped
                          className="tk-v1-table-truncate tk-v1-table-truncate-wide"
                          label={item.name}
                        >
                          {item.name}
                        </TkHoverTip>
                        <TkText tone="muted" size="supporting" className="tk-v1-table-truncate">
                          {item.merchantPid ? (
                            <>
                              <TkPrivate title={item.merchantPid}>{item.merchantPid}</TkPrivate> ·{" "}
                            </>
                          ) : null}
                          {t("ecommerce.productKnowledge.characters", { count: characters })}
                        </TkText>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge
                          dot
                          tone={item.status === GQL.ProductKnowledgeStatus.Active ? "success" : "neutral"}
                        >
                          {statusLabel(item.status)}
                        </TkBadge>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge tone={coverageTone(completion, sections.length)}>
                          {t("ecommerce.productKnowledge.coverageCount", { count: completion })}
                        </TkBadge>
                      </td>
                      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                        {item.bindingCount}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <time dateTime={item.updatedAt}>
                          {formatLocalizedDateTime(item.updatedAt, i18n.language)}
                        </time>
                      </td>
                    </TkInteractiveTableRow>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
        )}

        {totalCount > 0 ? (
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page,
                pageSize: PAGE_SIZE,
                shown: items.length,
                total: totalCount,
              })}
              page={page}
              pageCount={pageCount}
              loading={listQuery.loading}
              onPageChange={(next) => setOffset((next - 1) * PAGE_SIZE)}
            />
          </TkPanelFooter>
        ) : null}
      </TkPanel>

      <Modal
        isOpen={Boolean(selectedId)}
        onClose={closeDetail}
        onBackdropClose={closeDetail}
        title={t("ecommerce.productKnowledge.manageTitle")}
        hideHeader
        size="2xl"
        padding="none"
      >
        <TkModalHeader
          eyebrow={t("ecommerce.productKnowledge.manageTitle")}
          title={
            knowledge && draft ? (
              <TkField
                id="product-knowledge-name"
                label={t("ecommerce.productKnowledge.name")}
                hideLabel
                width="full"
                value={draft.name}
                maxLength={120}
                readOnly={locked}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            ) : (
              t("ecommerce.productKnowledge.manageTitle")
            )
          }
          actions={
            <>
              {knowledge && draft ? (
                <>
                  <TkBadge dot tone={isArchived ? "neutral" : "success"}>
                    {statusLabel(knowledge.status)}
                  </TkBadge>
                  {dirty ? (
                    <TkBadge tone="warning">{t("ecommerce.productKnowledge.unsaved")}</TkBadge>
                  ) : (
                    <TkBadge>v{knowledge.revision}</TkBadge>
                  )}
                  {readOnly ? null : isArchived ? (
                    <TkButton
                      variant="primary"
                      disabled={restoreState.loading}
                      onClick={handleRestore}
                    >
                      {t("ecommerce.productKnowledge.restore")}
                    </TkButton>
                  ) : (
                    <>
                      <TkButton
                        variant="secondary"
                        disabled={archiveState.loading || dirty}
                        onClick={() =>
                          setConfirmation({
                            kind: "archive",
                            id: knowledge.id,
                            name: knowledge.name,
                            revision: knowledge.revision,
                          })
                        }
                      >
                        {t("ecommerce.productKnowledge.archive")}
                      </TkButton>
                      <TkButton
                        variant="primary"
                        disabled={
                          !dirty ||
                          updateState.loading ||
                          !draft.name.trim() ||
                          contentOverLimit ||
                          !pidIsValid(draft.merchantPid)
                        }
                        onClick={handleSave}
                      >
                        {updateState.loading ? t("common.saving") : t("common.save")}
                      </TkButton>
                    </>
                  )}
                </>
              ) : null}
            </>
          }
        />
        <TkModalBody scroll data-tutorial-id="product-knowledge-editor">
          {detailQuery.loading && !knowledge ? (
            <TkSkeleton variant="kv" rows={5} label={t("common.loading")} />
          ) : detailQuery.error && !knowledge ? (
            <TkAlert
              tone="danger"
              actions={
                <TkButton size="sm" onClick={() => void detailQuery.refetch()}>
                  {t("common.refresh")}
                </TkButton>
              }
            >
              {t("common.operationFailed", { message: detailQuery.error.message })}
            </TkAlert>
          ) : knowledge && draft ? (
            <TkFormStack gap="lg">
              {pendingReturn && (
                <TkAlert
                  tone={savedDuringGuide && !dirty ? "success" : "info"}
                  data-testid="product-knowledge-modal-return-banner"
                  actions={
                    <TkButton
                      type="button"
                      variant={savedDuringGuide && !dirty ? "primary" : "secondary"}
                      size="sm"
                      disabled={dirty}
                      data-testid="product-knowledge-modal-return-cta"
                      onClick={handleReturnToWizard}
                    >
                      {returnCtaLabel}
                    </TkButton>
                  }
                >
                  {savedDuringGuide && !dirty
                    ? t("onboardingAssistant.pkGuideModalSavedHint")
                    : t("onboardingAssistant.pkGuideModalEditingHint")}
                </TkAlert>
              )}
              {staleConflict ? (
                <TkAlert
                  tone="warning"
                  title={t("ecommerce.productKnowledge.staleTitle")}
                  actions={
                    <>
                      <TkButton
                        size="sm"
                        onClick={() => {
                          setDraft(draftFromKnowledge(knowledge));
                          setDraftRevision(knowledge.revision);
                          setStaleConflict(false);
                        }}
                      >
                        {t("ecommerce.productKnowledge.useServerVersion")}
                      </TkButton>
                      <TkButton
                        size="sm"
                        onClick={() => {
                          setDraftRevision(knowledge.revision);
                          setStaleConflict(false);
                        }}
                      >
                        {t("ecommerce.productKnowledge.keepDraft")}
                      </TkButton>
                    </>
                  }
                >
                  {t("ecommerce.productKnowledge.staleBody")}
                </TkAlert>
              ) : null}

              <TkField
                id="product-knowledge-merchant-pid"
                label={t("ecommerce.productKnowledge.merchantPid")}
                width="md"
                value={draft.merchantPid}
                readOnly={locked}
                onChange={(event) => setDraft({ ...draft, merchantPid: event.target.value })}
                placeholder={t("ecommerce.productKnowledge.merchantPidPlaceholder")}
                error={
                  pidIsValid(draft.merchantPid)
                    ? undefined
                    : t("ecommerce.productKnowledge.merchantPidInvalid")
                }
                hint={t("ecommerce.productKnowledge.merchantPidHint")}
              />

              <TkSection
                title={t("ecommerce.productKnowledge.contentTitle")}
                description={t("ecommerce.productKnowledge.contentSubtitle")}
                data-tutorial-id="product-knowledge-content"
              >
                <TkFormStack>
                  <TkTabs
                    variant="rail"
                    label={t("ecommerce.productKnowledge.contentTitle")}
                    items={tabConfig.map((tab) => ({
                      id: tab.id,
                      label: tab.label,
                      description: tab.description,
                      count: draft[tab.field].length,
                    }))}
                    value={activeTab}
                    onChange={(value) => setActiveTab(value as ContentTab)}
                  />
                  <TkCluster justify="between">
                    <TkText tone="muted" size="supporting" measure>
                      {t("ecommerce.productKnowledge.markdownNativeHint")}
                    </TkText>
                    <TkBadge tone={activeMarkdown.length > MARKDOWN_MAX_LENGTH ? "danger" : "neutral"}>
                      {activeMarkdown.length.toLocaleString(i18n.language)} /{" "}
                      {MARKDOWN_MAX_LENGTH.toLocaleString(i18n.language)}
                    </TkBadge>
                  </TkCluster>
                  <TkPanel padding="none" clip>
                    <Suspense fallback={<TkLoadingState label={t("common.loading")} />}>
                      <ProductKnowledgeMarkdownEditor
                        key={`${knowledge.id}:${activeTab}`}
                        value={activeMarkdown}
                        readOnly={locked}
                        placeholder={t(`ecommerce.productKnowledge.${activeTab}Placeholder`)}
                        onChange={(markdown) =>
                          setDraft({ ...draft, [activeTabConfig.field]: markdown })
                        }
                      />
                    </Suspense>
                  </TkPanel>
                  {activeMarkdown.length > MARKDOWN_MAX_LENGTH ? (
                    <TkAlert tone="danger">{t("ecommerce.productKnowledge.overLimit")}</TkAlert>
                  ) : null}
                </TkFormStack>
              </TkSection>

              <TkSection
                title={t("ecommerce.productKnowledge.bindingsTitle")}
                description={t("ecommerce.productKnowledge.bindingsSubtitle")}
                action={
                  <TkBadge tone="info">
                    {t("ecommerce.productKnowledge.productCount", {
                      count: knowledge.bindingCount,
                    })}
                  </TkBadge>
                }
                data-tutorial-id="product-knowledge-bindings"
              >
                <TkFormStack>
                  {knowledge.bindings.length > 0 ? (
                    <TkItemList>
                      {knowledge.bindings.map((binding) => (
                        <TkItemListRow
                          key={binding.id}
                          title={
                            <ProductTableCell
                              title={binding.productTitleSnapshot}
                              imageUrl={binding.productCoverImageSnapshot}
                              skus={binding.sellerSkusSnapshot}
                              skuLabel={sellerSkuLabel}
                            />
                          }
                          description={productShopLine(binding.shopId, binding.shopNameSnapshot)}
                          action={
                            readOnly ? undefined : (
                              <TkButton
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setConfirmation({
                                    kind: "unlink",
                                    bindingId: binding.id,
                                    productTitle: binding.productTitleSnapshot,
                                  })
                                }
                              >
                                {t("ecommerce.productKnowledge.unlink")}
                              </TkButton>
                            )
                          }
                        />
                      ))}
                    </TkItemList>
                  ) : (
                    <TkEmptyState title={t("ecommerce.productKnowledge.noBindings")} />
                  )}

                  {!locked ? (
                    <form
                      className="tk-v1-form-action-row"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void runDiscovery();
                      }}
                    >
                      <TkField
                        id="seller-sku-search"
                        label={t("ecommerce.productKnowledge.sellerSku")}
                        hint={t("ecommerce.productKnowledge.sellerSkuHint")}
                        width="lg"
                        value={sellerSku}
                        onChange={(event) => {
                          setSellerSku(event.target.value);
                          setDiscoveryKnowledgeId("");
                          setSelectedCandidates(new Set());
                          setLinkFailures([]);
                        }}
                        placeholder={t("ecommerce.productKnowledge.sellerSkuPlaceholder")}
                      />
                      <TkButton
                        variant="primary"
                        disabled={splitSellerSkuInput(sellerSku).length === 0 || discovery.loading}
                        type="submit"
                      >
                        {discovery.loading
                          ? t("ecommerce.productKnowledge.searching")
                          : t("ecommerce.productKnowledge.discover")}
                      </TkButton>
                    </form>
                  ) : null}

                  {!locked && discoveryPayload ? (
                    <>
                      <TkCluster justify="between">
                        <TkText tone="muted" size="supporting">
                          {t("ecommerce.productKnowledge.searchSummary", {
                            found: candidates.length,
                            successful: discoveryPayload.successfulShopCount,
                            total: discoveryPayload.searchedShopCount,
                          })}
                        </TkText>
                        {selectableCandidates.some(
                          (candidate) => !candidate.existingProductKnowledgeId,
                        ) ? (
                          <TkButton size="sm" onClick={toggleAllCandidates}>
                            {allCandidatesSelected
                              ? t("ecommerce.productKnowledge.deselectAll")
                              : t("ecommerce.productKnowledge.selectAll")}
                          </TkButton>
                        ) : null}
                      </TkCluster>
                      {/* When nothing matched and no shop failed, the no-results
                          state below already names every searched SKU. */}
                      {discoveryPayload.unmatchedSellerSkus.length > 0 &&
                      (candidates.length > 0 || discoveryPayload.shopFailures.length > 0) ? (
                        <TkAlert
                          tone="warning"
                          title={t("ecommerce.productKnowledge.unmatchedSellerSkus", {
                            count: discoveryPayload.unmatchedSellerSkus.length,
                          })}
                        >
                          <TkCluster>
                            {discoveryPayload.unmatchedSellerSkus.map((value) => (
                              <code key={value}>{value}</code>
                            ))}
                          </TkCluster>
                        </TkAlert>
                      ) : null}
                      {discoveryPayload.shopFailures.length > 0 ? (
                        <TkAlert
                          tone="warning"
                          title={t("ecommerce.productKnowledge.partialFailure")}
                          actions={
                            <TkButton
                              size="sm"
                              leadingIcon={<RefreshIcon />}
                              onClick={() => void runDiscovery()}
                            >
                              {t("common.refresh")}
                            </TkButton>
                          }
                        >
                          <ul>
                            {discoveryPayload.shopFailures.map((failure) => {
                              // The failure carries only a snapshot name; when
                              // the shop is still in the store its alias wins,
                              // otherwise the snapshot is a platform shop name
                              // and therefore sensitive.
                              const failureShop = shopDisplayLabel(
                                shopById.get(failure.shopId) ?? { shopName: failure.shopName },
                              );
                              return (
                                <li key={failure.shopId}>
                                  <TkPrivate sensitive={failureShop.sensitive}>
                                    {failureShop.text}
                                  </TkPrivate>
                                  : {failure.message}
                                </li>
                              );
                            })}
                          </ul>
                        </TkAlert>
                      ) : null}
                      {linkFailures.length > 0 ? (
                        <TkAlert
                          tone="danger"
                          title={t("ecommerce.productKnowledge.linkFailureTitle")}
                        >
                          <ul>
                            {linkFailures.map((failure) => (
                              <li key={`${failure.shopId}:${failure.productId}`}>
                                <code>{failure.productId}</code> ·{" "}
                                {failure.existingProductKnowledgeName
                                  ? t("ecommerce.productKnowledge.boundElsewhere", {
                                      name: failure.existingProductKnowledgeName,
                                    })
                                  : failure.message}
                              </li>
                            ))}
                          </ul>
                        </TkAlert>
                      ) : null}
                      {selectedCandidates.size > 0 ? (
                        <TkSelectionBar
                          label={t("ecommerce.productKnowledge.linkSelected")}
                          summary={t("ecommerce.productKnowledge.selectedCount", {
                            count: selectedCandidates.size,
                          })}
                          actions={
                            <TkButton
                              variant="primary"
                              size="sm"
                              disabled={linkState.loading}
                              onClick={handleLinkProducts}
                            >
                              {t("ecommerce.productKnowledge.linkSelected")}
                            </TkButton>
                          }
                        />
                      ) : null}
                      {candidates.length > 0 ? (
                        <TkItemList>
                          {candidates.map((candidate) => {
                            const key = candidateKey(candidate);
                            const boundElsewhere = Boolean(
                              candidate.existingProductKnowledgeId &&
                              candidate.existingProductKnowledgeId !== selectedId,
                            );
                            const boundHere = candidate.existingProductKnowledgeId === selectedId;
                            return (
                              <TkItemListRow
                                key={key}
                                title={
                                  <ProductTableCell
                                    title={candidate.productTitle}
                                    imageUrl={candidate.productCoverImage}
                                    skus={
                                      candidate.matchedSellerSkus.length > 0
                                        ? candidate.matchedSellerSkus
                                        : candidate.sellerSkus
                                    }
                                    skuLabel={sellerSkuLabel}
                                  />
                                }
                                description={productShopLine(candidate.shopId, candidate.shopName)}
                                action={
                                  boundHere ? (
                                    <TkBadge tone="success">
                                      <CheckIcon />
                                      {t("ecommerce.productKnowledge.linkedHere")}
                                    </TkBadge>
                                  ) : boundElsewhere ? (
                                    <TkBadge
                                      tone="warning"
                                      title={t("ecommerce.productKnowledge.boundElsewhere", {
                                        name: candidate.existingProductKnowledgeName,
                                      })}
                                    >
                                      {t("ecommerce.productKnowledge.linkedElsewhereShort")}
                                    </TkBadge>
                                  ) : (
                                    <TkCheckbox
                                      label={privacyMode ? MASKED_NAME_PLACEHOLDER : candidate.productTitle}
                                      hideLabel
                                      checked={selectedCandidates.has(key)}
                                      onChange={() => toggleCandidate(key)}
                                    />
                                  )
                                }
                              />
                            );
                          })}
                        </TkItemList>
                      ) : null}
                      {candidates.length === 0 && discoveryPayload.shopFailures.length === 0 ? (
                        <TkEmptyState
                          title={t("ecommerce.productKnowledge.noResults", {
                            skus: discoveryPayload.sellerSkus.join(", "),
                          })}
                        />
                      ) : null}
                    </>
                  ) : null}
                </TkFormStack>
              </TkSection>
            </TkFormStack>
          ) : !detailQuery.loading && !detailQuery.error ? (
            <TkEmptyState
              headingLevel={3}
              title={t("ecommerce.productKnowledge.emptyTitle")}
            />
          ) : null}
        </TkModalBody>
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t("ecommerce.productKnowledge.createTitle")}
        size="md"
        padding="none"
      >
        <TkModalBody>
          <TkFormStack>
            <TkField
              autoFocus
              label={t("ecommerce.productKnowledge.name")}
              width="lg"
              value={createName}
              maxLength={120}
              onChange={(event) => setCreateName(event.target.value)}
              placeholder={t("ecommerce.productKnowledge.namePlaceholder")}
              hint={t("ecommerce.productKnowledge.createHint")}
            />
            <TkField
              label={t("ecommerce.productKnowledge.merchantPid")}
              width="md"
              value={createPid}
              onChange={(event) => setCreatePid(event.target.value)}
              placeholder={t("ecommerce.productKnowledge.merchantPidPlaceholder")}
              error={pidIsValid(createPid) ? undefined : t("ecommerce.productKnowledge.merchantPidInvalid")}
            />
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" onClick={() => setCreateOpen(false)}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="primary"
              disabled={!createName.trim() || !pidIsValid(createPid) || createState.loading}
              onClick={handleCreate}
            >
              {createState.loading ? t("common.saving") : t("ecommerce.productKnowledge.create")}
            </TkButton>
          }
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onCancel={cancelConfirmation}
        onConfirm={confirmDialogAction}
        title={
          confirmation?.kind === "archive"
            ? t("ecommerce.productKnowledge.archiveTitle")
            : confirmation?.kind === "unlink"
              ? t("ecommerce.productKnowledge.unlinkTitle")
              : t("ecommerce.productKnowledge.unsaved")
        }
        message={
          confirmation?.kind === "archive"
            ? t("ecommerce.productKnowledge.archiveConfirm", { name: confirmation.name })
            : confirmation?.kind === "unlink"
              ? t("ecommerce.productKnowledge.unlinkConfirm", {
                  name: privacyMode ? MASKED_NAME_PLACEHOLDER : confirmation.productTitle,
                })
              : t("ecommerce.productKnowledge.unsavedConfirm")
        }
        confirmLabel={
          confirmation?.kind === "archive"
            ? t("ecommerce.productKnowledge.archive")
            : confirmation?.kind === "unlink"
              ? t("ecommerce.productKnowledge.unlink")
              : t("ecommerce.productKnowledge.discardChanges")
        }
        confirmVariant="danger"
      />
    </TkPageFrame>
  );
});

/** How a knowledge entry's coverage reads: all sections written, some, or none yet. */
function coverageTone(completed: number, total: number): TkBadgeTone {
  if (completed >= total) return "success";
  return completed > 0 ? "warning" : "neutral";
}
