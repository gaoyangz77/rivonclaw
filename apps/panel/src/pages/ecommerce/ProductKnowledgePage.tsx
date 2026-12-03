import { lazy, Suspense, useEffect, useState } from "react";
import { useApolloClient, useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { CheckIcon, EcommerceIcon, RefreshIcon, ShopIcon } from "../../components/icons.js";
import { ProductCard } from "../../components/ecommerce/ProductCard.js";
import { ModuleNuxBanner } from "../../components/onboarding/ModuleNuxBanner.js";
import { TkConfirmDialog as ConfirmDialog } from "../../components/design-system/index.js";
import { TkModal as Modal } from "../../components/design-system/index.js";
import { useToast } from "../../components/Toast.js";
import {
  TkBadge,
  TkButton,
  TkInteractiveTableRow,
  TkPanel,
  TkPrivate,
  TkTableFrame,
  usePrivacyMode,
} from "../../components/design-system/index.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  DEMO_STORE_FIXTURE,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingState,
  type DemoProductItem,
} from "../../lib/onboarding-state.js";
import {
  useWorkspaceTab,
  useWorkspaceViewId,
  useWorkspaceViewParam,
} from "../../lib/workspace-tab-context.js";
import { isBusinessDeveloperOnly } from "../../lib/permission-scope.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { MASKED_NAME_PLACEHOLDER } from "../../lib/privacy-placeholder.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import { ECOMMERCE_SEARCH_PRODUCTS_QUERY } from "../../api/shops-queries.js";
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
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import { ProductKnowledgeExportButton } from "./components/ProductKnowledgeExportButton.js";
import "./components/AffiliateUi.css";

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

function buildFourSectionMarkdownCard(params: {
  title: string;
  priceLabel?: string | null;
  category?: string | null;
  coreBenefits?: string;
  targetAudience?: string;
  creatorFaq?: string;
  forbiddenClaims?: string;
}) {
  const benefits =
    params.coreBenefits ||
    `- ${params.title}${params.priceLabel ? ` (${params.priceLabel})` : ""}${params.category ? ` · ${params.category}` : ""}\n- Highlight authentic daily use value and verified product specs for buyers & creators.`;
  const audience =
    params.targetAudience ||
    `- Shoppers actively searching for ${params.title} and practical everyday results.\n- Follow packaging instructions and verify compatibility before first use.`;
  const faq =
    params.creatorFaq ||
    `- **Q:** Who is ${params.title} best suited for?\n  **A:** Everyday buyers looking for dependable quality${params.priceLabel ? ` at ${params.priceLabel}` : ""}.\n- **Q:** How fast does it ship?\n  **A:** Ships per active TikTok Shop fulfillment SLA with standard tracking.`;
  const compliance =
    params.forbiddenClaims ||
    `- Do not make unverified medical, permanent-cure, or guaranteed outcome claims.\n- Do not mention off-platform incentives or ask buyers to alter reviews.`;

  return {
    usageInstructionsMarkdown: `## 1. Core Selling Points\n${benefits}\n\n## 2. Target Audience & Usage\n${audience}`,
    qaMarkdown: `## 3. Creator & Buyer FAQ\n${faq}`,
    creativeCasesMarkdown: `## 4. Forbidden Claims & Compliance\n${compliance}`,
  };
}

export const ProductKnowledgePage = observer(function ProductKnowledgePage() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const privacyMode = usePrivacyMode();
  const apolloClient = useApolloClient();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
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
  const [generatingFromProduct, setGeneratingFromProduct] = useState(false);
  const [highlightedKnowledgeId, setHighlightedKnowledgeId] = useState("");
  const [demoSampleCard, setDemoSampleCard] = useState<DemoProductItem | null>(null);
  const isReadOnlyDemoMode = onboarding.demoModeActive && entityStore.shops.length === 0;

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

  function handleConnectRealShopFromDemo() {
    setDemoSampleCard(null);
    setDemoModeActive(false);
    setFirstRunModalDismissed(false);
  }

  async function handleOneClickGenerate() {
    if (generatingFromProduct || readOnly) return;
    const targetShop =
      entityStore.shops.find((shop) => shop.authStatus === "AUTHORIZED") ??
      entityStore.shops[0] ??
      null;
    if (!targetShop && onboarding.demoModeActive) {
      const demoProduct = DEMO_STORE_FIXTURE.products[0];
      if (!demoProduct) {
        showToast(t("onboardingModules.knowledgeOneClickNoProduct"), "warning");
        return;
      }
      setDemoSampleCard(demoProduct);
      return;
    }
    if (!targetShop) {
      showToast(t("onboardingModules.knowledgeOneClickNoShop"), "warning");
      return;
    }

    setGeneratingFromProduct(true);
    try {
      const productRes = await apolloClient.query<{
        ecommerceSearchProducts: GQL.EcomProductSummary[];
      }>({
        query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
        variables: {
          shopId: targetShop.id,
          status: GQL.EcomProductStatus.Activate,
          limit: 10,
        },
        fetchPolicy: "network-only",
      });
      const topProduct = productRes.data?.ecommerceSearchProducts?.[0];
      if (!topProduct) {
        showToast(t("onboardingModules.knowledgeOneClickNoProduct"), "warning");
        return;
      }
      const productTitle = topProduct.title?.trim() || topProduct.productId;
      const priceLabel =
        topProduct.priceMin && topProduct.priceMax && topProduct.priceMin !== topProduct.priceMax
          ? `${topProduct.priceMin} - ${topProduct.priceMax}`
          : topProduct.priceMin ?? topProduct.priceMax ?? null;
      const sections = buildFourSectionMarkdownCard({
        title: productTitle,
        priceLabel,
      });

      const createdResult = await createKnowledge({
        variables: {
          input: {
            name: productTitle.slice(0, 120),
            merchantPid: null,
            ...sections,
          },
        },
      });
      const created = createdResult.data?.createProductKnowledge;
      if (!created) throw new Error(t("ecommerce.productKnowledge.createFailed"));

      await linkProducts({
        variables: {
          input: {
            productKnowledgeId: created.id,
            products: [{ shopId: targetShop.id, productId: topProduct.productId }],
          },
        },
      });

      setStatus(GQL.ProductKnowledgeStatus.Active);
      setSearchDraft("");
      setSearch("");
      setOffset(0);
      await listQuery.refetch({
        input: {
          status: GQL.ProductKnowledgeStatus.Active,
          search: null,
          offset: 0,
          limit: PAGE_SIZE,
        },
      });
      resetSelection();
      setHighlightedKnowledgeId(created.id);
      setSelectedId(created.id);
      showToast(t("onboardingModules.knowledgeOneClickSuccess", { productTitle }), "success");
    } catch (error) {
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
    } finally {
      setGeneratingFromProduct(false);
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
      <AffiliatePageFrame>
        <TkPanel className="section-card">
          <p>{t("common.loading")}</p>
        </TkPanel>
      </AffiliatePageFrame>
    );
  }
  if (!user) {
    return (
      <AffiliatePageFrame>
        <TkPanel className="section-card">
          <h2>{t("auth.loginRequired")}</h2>
          <p>{t("auth.loginFromSidebar")}</p>
        </TkPanel>
      </AffiliatePageFrame>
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
  const productCardLabels = {
    alias: t("ecommerce.productKnowledge.shopAlias"),
    sellerSku: t("ecommerce.productKnowledge.sellerSkuLabel"),
  };

  return (
    <AffiliatePageFrame className="product-knowledge-page">
      <AffiliatePageHeader
        className="product-knowledge-header"
        data-tutorial-id="product-knowledge-header"
        eyebrow={
          <>
            <EcommerceIcon size={14} />
            {t("ecommerce.productKnowledge.kicker")}
          </>
        }
        title={t("ecommerce.productKnowledge.pageTitle")}
        subtitle={t("ecommerce.productKnowledge.pageSubtitle")}
        actions={
          <>
            <ProductKnowledgeExportButton
              status={status}
              search={search}
              disabled={listQuery.loading || totalCount === 0}
            />
            {readOnly ? (
              <span className="badge badge-muted">{t("ecommerce.productKnowledge.readOnly")}</span>
            ) : (
              <button
                className="btn btn-primary"
                data-tutorial-id="product-knowledge-create"
                onClick={() => setCreateOpen(true)}
              >
                + {t("ecommerce.productKnowledge.create")}
              </button>
            )}
          </>
        }
      />

      <ModuleNuxBanner
        moduleKey="productKnowledge"
        title={t("onboardingModules.knowledgeGuideTitle")}
        badgeLabel={
          isReadOnlyDemoMode
            ? t("onboardingModules.knowledgeDemoCardBadge")
            : t("onboardingModules.knowledgeGuideBadge")
        }
        badgeTone={isReadOnlyDemoMode ? "warning" : "info"}
        description={t("onboardingModules.knowledgeGuideDesc")}
        ctaLabel={
          !readOnly && items.length === 0 && (entityStore.shops.length > 0 || onboarding.demoModeActive)
            ? isReadOnlyDemoMode
              ? t("onboardingModules.knowledgeOneClickDemoBtn")
              : t("onboardingModules.knowledgeOneClickBtn")
            : undefined
        }
        onCtaClick={
          !readOnly && items.length === 0 && (entityStore.shops.length > 0 || onboarding.demoModeActive)
            ? () => void handleOneClickGenerate()
            : undefined
        }
        ctaLoading={generatingFromProduct}
        ctaDisabled={generatingFromProduct}
      />

      {isReadOnlyDemoMode && demoSampleCard ? (
        <TkPanel
          variant="framed"
          padding="md"
          className="module-pk-demo-card"
          data-testid="product-knowledge-demo-card"
        >
          <div className="module-pk-demo-top">
            <div className="module-pk-demo-title-group">
              <strong>
                {demoSampleCard.title} · ${demoSampleCard.priceUsd}
              </strong>
              <TkBadge tone="warning" dot>
                {t("onboardingModules.knowledgeDemoCardBadge")}
              </TkBadge>
            </div>
            <TkButton
              variant="primary"
              size="sm"
              data-testid="product-knowledge-demo-connect"
              onClick={handleConnectRealShopFromDemo}
            >
              {t("onboardingModules.knowledgeDemoConnectCta")}
            </TkButton>
          </div>
          <p className="module-nux-banner-desc">{t("onboardingModules.knowledgeDemoCardHint")}</p>
          <div className="module-pk-demo-grid">
            <div className="module-pk-demo-section">
              <strong>{t("onboardingModules.knowledgeSectionBenefits")}</strong>
              <span>{demoSampleCard.sellingPoints.coreBenefits}</span>
            </div>
            <div className="module-pk-demo-section">
              <strong>{t("onboardingModules.knowledgeSectionAudience")}</strong>
              <span>{demoSampleCard.sellingPoints.targetAudience}</span>
            </div>
            <div className="module-pk-demo-section">
              <strong>{t("onboardingModules.knowledgeSectionFaq")}</strong>
              <span>{demoSampleCard.sellingPoints.creatorFaq}</span>
            </div>
            <div className="module-pk-demo-section">
              <strong>{t("onboardingModules.knowledgeSectionCompliance")}</strong>
              <span>{demoSampleCard.sellingPoints.forbiddenClaims}</span>
            </div>
          </div>
        </TkPanel>
      ) : null}

      <TkPanel
        as="section"
        padding="none"
        clip
        className="product-knowledge-catalog"
        data-tutorial-id="product-knowledge-library"
      >
        <div className="product-knowledge-catalog-toolbar">
          <form
            className="product-knowledge-catalog-search"
            onSubmit={(event) => {
              event.preventDefault();
              const nextSearch = searchDraft.trim();
              if (nextSearch === search) return;
              setOffset(0);
              setSearch(nextSearch);
            }}
          >
            <input
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              placeholder={t("ecommerce.productKnowledge.searchPlaceholder")}
            />
            <button type="submit">{t("ecommerce.productKnowledge.search")}</button>
          </form>
          <div className="product-knowledge-catalog-controls">
            <span className="product-knowledge-catalog-count">
              {t("ecommerce.productKnowledge.libraryCount", { count: totalCount })}
            </span>
            <div className="product-knowledge-status-switch">
              <button
                className={status === GQL.ProductKnowledgeStatus.Active ? "active" : ""}
                onClick={() => {
                  if (status !== GQL.ProductKnowledgeStatus.Active) {
                    setStatus(GQL.ProductKnowledgeStatus.Active);
                    setOffset(0);
                  }
                }}
              >
                {t("ecommerce.productKnowledge.active")}
              </button>
              <button
                className={status === GQL.ProductKnowledgeStatus.Archived ? "active" : ""}
                onClick={() => {
                  if (status !== GQL.ProductKnowledgeStatus.Archived) {
                    setStatus(GQL.ProductKnowledgeStatus.Archived);
                    setOffset(0);
                  }
                }}
              >
                {t("ecommerce.productKnowledge.archivedStatus")}
              </button>
            </div>
          </div>
        </div>

        {listQuery.loading && items.length === 0 ? (
          <div className="product-knowledge-table-state">
            <p>{t("common.loading")}</p>
          </div>
        ) : !listQuery.loading && items.length === 0 ? (
          <div className="product-knowledge-table-state">
            <EcommerceIcon size={28} />
            <strong>{t("ecommerce.productKnowledge.emptyTitle")}</strong>
            <span>{t("ecommerce.productKnowledge.emptyBody")}</span>
            {!readOnly ? (
              <div className="module-pk-empty-actions">
                <TkButton
                  variant="primary"
                  loading={generatingFromProduct}
                  disabled={generatingFromProduct}
                  data-testid="product-knowledge-one-click-generate"
                  onClick={() => void handleOneClickGenerate()}
                >
                  {generatingFromProduct
                    ? t("onboardingModules.knowledgeOneClickGenerating")
                    : isReadOnlyDemoMode
                      ? t("onboardingModules.knowledgeOneClickDemoBtn")
                      : t("onboardingModules.knowledgeOneClickBtn")}
                </TkButton>
                {isReadOnlyDemoMode ? (
                  <TkButton
                    variant="secondary"
                    size="sm"
                    onClick={handleConnectRealShopFromDemo}
                  >
                    {t("onboardingModules.knowledgeDemoConnectCta")}
                  </TkButton>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <TkTableFrame variant="embedded" className="product-knowledge-table-shell">
            <table className="product-knowledge-table">
              <thead>
                <tr>
                  <th>{t("ecommerce.productKnowledge.tableKnowledge")}</th>
                  <th>{t("ecommerce.productKnowledge.tableStatus")}</th>
                  <th>{t("ecommerce.productKnowledge.tableCoverage")}</th>
                  <th>{t("ecommerce.productKnowledge.tableProducts")}</th>
                  <th>{t("ecommerce.productKnowledge.tableUpdated")}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const sections = [
                    item.usageInstructionsMarkdown,
                    item.qaMarkdown,
                    item.creativeCasesMarkdown,
                  ];
                  const completion = sections.filter((value) => value.trim()).length;
                  const characters = sections.reduce((total, value) => total + value.length, 0);
                  const isHighlighted = item.id === highlightedKnowledgeId;
                  return (
                    <TkInteractiveTableRow
                      key={item.id}
                      data-tutorial-id="product-knowledge-item"
                      className={isHighlighted ? "module-pk-row-highlight" : undefined}
                      onActivate={() => selectKnowledge(item.id)}
                    >
                      <td>
                        <span className="product-knowledge-table-name module-pk-row-title">
                          <span>{item.name}</span>
                          {isHighlighted ? (
                            <TkBadge tone="success" dot>
                              {t("onboardingModules.knowledgeLiveBadge")}
                            </TkBadge>
                          ) : null}
                        </span>
                        <span className="product-knowledge-table-meta">
                          {item.merchantPid ? (
                            <>
                              <TkPrivate>{item.merchantPid}</TkPrivate> ·{" "}
                            </>
                          ) : null}
                          {t("ecommerce.productKnowledge.characters", { count: characters })}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`product-knowledge-status product-knowledge-status-${item.status.toLowerCase()}`}
                        >
                          {item.status === GQL.ProductKnowledgeStatus.Active
                            ? t("ecommerce.productKnowledge.active")
                            : t("ecommerce.productKnowledge.archivedStatus")}
                        </span>
                      </td>
                      <td>
                        <div className="product-knowledge-coverage">
                          <span className="product-knowledge-coverage-meter" aria-hidden="true">
                            {sections.map((value, index) => (
                              <i className={value.trim() ? "filled" : ""} key={index} />
                            ))}
                          </span>
                          <span>
                            {t("ecommerce.productKnowledge.coverageCount", { count: completion })}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="product-knowledge-product-count">
                          <ShopIcon size={14} />
                          {item.bindingCount}
                        </span>
                      </td>
                      <td>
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

        {totalCount > PAGE_SIZE ? (
          <div className="product-knowledge-pagination">
            <button
              className="btn btn-secondary"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            >
              {t("ecommerce.productKnowledge.previous")}
            </button>
            <span>
              {Math.floor(offset / PAGE_SIZE) + 1} / {Math.ceil(totalCount / PAGE_SIZE)}
            </span>
            <button
              className="btn btn-secondary"
              disabled={offset + PAGE_SIZE >= totalCount}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              {t("ecommerce.productKnowledge.next")}
            </button>
          </div>
        ) : null}
      </TkPanel>

      <Modal
        isOpen={Boolean(selectedId)}
        onClose={closeDetail}
        onBackdropClose={closeDetail}
        title={t("ecommerce.productKnowledge.manageTitle")}
        headerContent={
          knowledge && draft ? (
            <div className="product-knowledge-modal-toolbar">
              <div className="product-knowledge-name-field">
                <label className="sr-only" htmlFor="product-knowledge-name">
                  {t("ecommerce.productKnowledge.name")}
                </label>
                <input
                  id="product-knowledge-name"
                  value={draft.name}
                  maxLength={120}
                  readOnly={locked}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                />
              </div>
              <div className="product-knowledge-detail-actions">
                {dirty ? (
                  <span className="badge badge-warning">
                    {t("ecommerce.productKnowledge.unsaved")}
                  </span>
                ) : (
                  <span className="badge badge-muted">v{knowledge.revision}</span>
                )}
                {readOnly ? null : isArchived ? (
                  <button
                    className="btn btn-primary"
                    disabled={restoreState.loading}
                    onClick={handleRestore}
                  >
                    {t("ecommerce.productKnowledge.restore")}
                  </button>
                ) : (
                  <>
                    <button
                      className="btn btn-secondary"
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
                    </button>
                    <button
                      className="btn btn-primary"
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
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : null
        }
        className="product-knowledge-management-modal"
        closeLabel={t("common.close")}
        maxWidth={1320}
        padding="none"
        portal
      >
        <div className="product-knowledge-detail" data-tutorial-id="product-knowledge-editor">
          {detailQuery.loading && !knowledge ? (
            <div className="product-knowledge-detail-empty">
              <p>{t("common.loading")}</p>
            </div>
          ) : knowledge && draft ? (
            <>
              {staleConflict ? (
                <div className="product-knowledge-conflict-banner">
                  <div>
                    <strong>{t("ecommerce.productKnowledge.staleTitle")}</strong>
                    <span>{t("ecommerce.productKnowledge.staleBody")}</span>
                  </div>
                  <div>
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        if (knowledge) {
                          setDraft(draftFromKnowledge(knowledge));
                          setDraftRevision(knowledge.revision);
                          setStaleConflict(false);
                        }
                      }}
                    >
                      {t("ecommerce.productKnowledge.useServerVersion")}
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        if (knowledge) {
                          setDraftRevision(knowledge.revision);
                          setStaleConflict(false);
                        }
                      }}
                    >
                      {t("ecommerce.productKnowledge.keepDraft")}
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="product-knowledge-merchant-pid-field">
                <label htmlFor="product-knowledge-merchant-pid">
                  {t("ecommerce.productKnowledge.merchantPid")}
                </label>
                <input
                  id="product-knowledge-merchant-pid"
                  value={draft.merchantPid}
                  readOnly={locked}
                  onChange={(event) => setDraft({ ...draft, merchantPid: event.target.value })}
                  placeholder={t("ecommerce.productKnowledge.merchantPidPlaceholder")}
                  aria-invalid={!pidIsValid(draft.merchantPid)}
                />
                {!pidIsValid(draft.merchantPid) ? (
                  <span role="alert">{t("ecommerce.productKnowledge.merchantPidInvalid")}</span>
                ) : (
                  <span>{t("ecommerce.productKnowledge.merchantPidHint")}</span>
                )}
              </div>

              <section
                className="product-knowledge-content-studio"
                data-tutorial-id="product-knowledge-content"
              >
                <div className="product-knowledge-content-sections">
                  <div className="product-knowledge-content-heading">
                    <div className="product-knowledge-content-heading-title">
                      <span className="product-knowledge-section-index">01</span>
                      <div>
                        <h2>{t("ecommerce.productKnowledge.contentTitle")}</h2>
                        <p>{t("ecommerce.productKnowledge.contentSubtitle")}</p>
                      </div>
                    </div>
                    <p className="product-knowledge-markdown-note">
                      {t("ecommerce.productKnowledge.markdownNativeHint")}
                    </p>
                  </div>
                  <nav aria-label={t("ecommerce.productKnowledge.contentTitle")}>
                    {tabConfig.map((tab, index) => {
                      const markdown = draft[tab.field];
                      return (
                        <button
                          type="button"
                          key={tab.id}
                          className={activeTab === tab.id ? "active" : ""}
                          onClick={() => setActiveTab(tab.id)}
                        >
                          <span className="product-knowledge-content-number">0{index + 1}</span>
                          <span className="product-knowledge-content-copy">
                            <strong>{tab.label}</strong>
                            <small>{tab.description}</small>
                          </span>
                          <span
                            className={`product-knowledge-content-state${activeTab === tab.id ? " active" : ""}`}
                          >
                            {activeTab === tab.id
                              ? t("ecommerce.productKnowledge.editingSection")
                              : t("ecommerce.productKnowledge.characters", {
                                  count: markdown.length,
                                })}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="product-knowledge-editor-panel">
                  <div className="product-knowledge-editor-panel-heading">
                    <div>
                      <h3>{activeTabConfig.label}</h3>
                      <p>{activeTabConfig.description}</p>
                    </div>
                    <span className={activeMarkdown.length > MARKDOWN_MAX_LENGTH ? "limit" : ""}>
                      {activeMarkdown.length.toLocaleString(i18n.language)} /{" "}
                      {MARKDOWN_MAX_LENGTH.toLocaleString(i18n.language)}
                    </span>
                  </div>
                  <Suspense
                    fallback={
                      <div className="product-knowledge-editor-loading">{t("common.loading")}</div>
                    }
                  >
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
                  {activeMarkdown.length > MARKDOWN_MAX_LENGTH ? (
                    <p className="product-knowledge-editor-limit-message">
                      {t("ecommerce.productKnowledge.overLimit")}
                    </p>
                  ) : null}
                </div>
              </section>

              <section
                className="product-knowledge-bindings"
                data-tutorial-id="product-knowledge-bindings"
              >
                <div className="product-knowledge-section-heading">
                  <div>
                    <span className="product-knowledge-section-index">02</span>
                    <div>
                      <h2>{t("ecommerce.productKnowledge.bindingsTitle")}</h2>
                      <p>{t("ecommerce.productKnowledge.bindingsSubtitle")}</p>
                    </div>
                  </div>
                  <span className="badge badge-info">
                    {t("ecommerce.productKnowledge.productCount", {
                      count: knowledge.bindingCount,
                    })}
                  </span>
                </div>

                {knowledge.bindings.length > 0 ? (
                  <div className="product-knowledge-bound-grid">
                    {knowledge.bindings.map((binding) => {
                      const shop = shopById.get(binding.shopId);
                      return (
                        <ProductCard
                          key={binding.id}
                          title={binding.productTitleSnapshot}
                          imageUrl={binding.productCoverImageSnapshot}
                          shopAlias={shop?.alias}
                          shopName={binding.shopNameSnapshot}
                          sellerSkus={binding.sellerSkusSnapshot}
                          aliasLabel={productCardLabels.alias}
                          sellerSkuLabel={productCardLabels.sellerSku}
                          actions={
                            readOnly ? undefined : (
                              <button
                                className="commerce-product-card-action"
                                onClick={() =>
                                  setConfirmation({
                                    kind: "unlink",
                                    bindingId: binding.id,
                                    productTitle: binding.productTitleSnapshot,
                                  })
                                }
                              >
                                {t("ecommerce.productKnowledge.unlink")}
                              </button>
                            )
                          }
                        />
                      );
                    })}
                  </div>
                ) : (
                  <p className="product-knowledge-no-bindings">
                    {t("ecommerce.productKnowledge.noBindings")}
                  </p>
                )}

                {!locked ? (
                  <div className="product-knowledge-discovery">
                    <div className="product-knowledge-discovery-form">
                      <div>
                        <label htmlFor="seller-sku-search">
                          {t("ecommerce.productKnowledge.sellerSku")}
                        </label>
                        <span>{t("ecommerce.productKnowledge.sellerSkuHint")}</span>
                      </div>
                      <form
                        onSubmit={(event) => {
                          event.preventDefault();
                          void runDiscovery();
                        }}
                      >
                        <input
                          id="seller-sku-search"
                          value={sellerSku}
                          onChange={(event) => {
                            setSellerSku(event.target.value);
                            setDiscoveryKnowledgeId("");
                            setSelectedCandidates(new Set());
                            setLinkFailures([]);
                          }}
                          placeholder={t("ecommerce.productKnowledge.sellerSkuPlaceholder")}
                        />
                        <button
                          className="btn btn-primary"
                          disabled={
                            splitSellerSkuInput(sellerSku).length === 0 || discovery.loading
                          }
                          type="submit"
                        >
                          {discovery.loading
                            ? t("ecommerce.productKnowledge.searching")
                            : t("ecommerce.productKnowledge.discover")}
                        </button>
                      </form>
                    </div>

                    {discoveryPayload ? (
                      <div className="product-knowledge-discovery-results">
                        <div className="product-knowledge-results-summary">
                          <span>
                            {t("ecommerce.productKnowledge.searchSummary", {
                              found: candidates.length,
                              successful: discoveryPayload.successfulShopCount,
                              total: discoveryPayload.searchedShopCount,
                            })}
                          </span>
                          {selectableCandidates.some(
                            (candidate) => !candidate.existingProductKnowledgeId,
                          ) ? (
                            <button className="btn btn-secondary" onClick={toggleAllCandidates}>
                              {allCandidatesSelected
                                ? t("ecommerce.productKnowledge.deselectAll")
                                : t("ecommerce.productKnowledge.selectAll")}
                            </button>
                          ) : null}
                        </div>
                        {/* When nothing matched and no shop failed, the no-results
                            box below already names every searched SKU. */}
                        {discoveryPayload.unmatchedSellerSkus.length > 0 &&
                        (candidates.length > 0 || discoveryPayload.shopFailures.length > 0) ? (
                          <div className="product-knowledge-unmatched-skus">
                            <strong>
                              {t("ecommerce.productKnowledge.unmatchedSellerSkus", {
                                count: discoveryPayload.unmatchedSellerSkus.length,
                              })}
                            </strong>
                            {discoveryPayload.unmatchedSellerSkus.map((value) => (
                              <code key={value}>{value}</code>
                            ))}
                          </div>
                        ) : null}
                        {discoveryPayload.shopFailures.length > 0 ? (
                          <div className="product-knowledge-shop-failures">
                            <strong>{t("ecommerce.productKnowledge.partialFailure")}</strong>
                            {discoveryPayload.shopFailures.map((failure) => {
                              // The failure carries only a snapshot name; when
                              // the shop is still in the store its alias wins,
                              // otherwise the snapshot is a platform shop name
                              // and therefore sensitive.
                              const failureShop = shopDisplayLabel(
                                shopById.get(failure.shopId) ?? { shopName: failure.shopName },
                              );
                              return (
                                <span key={failure.shopId}>
                                  <TkPrivate sensitive={failureShop.sensitive}>
                                    {failureShop.text}
                                  </TkPrivate>
                                  : {failure.message}
                                </span>
                              );
                            })}
                            <button
                              className="btn btn-secondary"
                              onClick={() => void runDiscovery()}
                            >
                              <RefreshIcon />
                              {t("common.refresh")}
                            </button>
                          </div>
                        ) : null}
                        {linkFailures.length > 0 ? (
                          <div className="product-knowledge-link-failures">
                            <strong>{t("ecommerce.productKnowledge.linkFailureTitle")}</strong>
                            {linkFailures.map((failure) => (
                              <span key={`${failure.shopId}:${failure.productId}`}>
                                <code>{failure.productId}</code> ·{" "}
                                {failure.existingProductKnowledgeName
                                  ? t("ecommerce.productKnowledge.boundElsewhere", {
                                      name: failure.existingProductKnowledgeName,
                                    })
                                  : failure.message}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div className="product-knowledge-candidate-grid">
                          {candidates.map((candidate) => {
                            const key = candidateKey(candidate);
                            const boundElsewhere = Boolean(
                              candidate.existingProductKnowledgeId &&
                              candidate.existingProductKnowledgeId !== selectedId,
                            );
                            const boundHere = candidate.existingProductKnowledgeId === selectedId;
                            const shop = shopById.get(candidate.shopId);
                            return (
                              <ProductCard
                                key={key}
                                title={candidate.productTitle}
                                imageUrl={candidate.productCoverImage}
                                shopAlias={shop?.alias}
                                shopName={candidate.shopName}
                                sellerSkus={
                                  candidate.matchedSellerSkus.length > 0
                                    ? candidate.matchedSellerSkus
                                    : candidate.sellerSkus
                                }
                                aliasLabel={productCardLabels.alias}
                                sellerSkuLabel={productCardLabels.sellerSku}
                                selection={{
                                  checked: boundHere || selectedCandidates.has(key),
                                  disabled: boundElsewhere || boundHere,
                                  label: candidate.productTitle,
                                  onChange: () => toggleCandidate(key),
                                }}
                                status={
                                  boundHere ? (
                                    <span className="badge badge-success">
                                      <CheckIcon />
                                      {t("ecommerce.productKnowledge.linkedHere")}
                                    </span>
                                  ) : boundElsewhere ? (
                                    <span
                                      className="badge badge-warning"
                                      title={t("ecommerce.productKnowledge.boundElsewhere", {
                                        name: candidate.existingProductKnowledgeName,
                                      })}
                                    >
                                      {t("ecommerce.productKnowledge.linkedElsewhereShort")}
                                    </span>
                                  ) : null
                                }
                              />
                            );
                          })}
                        </div>
                        {candidates.length === 0 && discoveryPayload.shopFailures.length === 0 ? (
                          <p className="product-knowledge-no-results">
                            {t("ecommerce.productKnowledge.noResults", {
                              skus: discoveryPayload.sellerSkus.join(", "),
                            })}
                          </p>
                        ) : null}
                        {selectedCandidates.size > 0 ? (
                          <div className="product-knowledge-link-bar">
                            <span>
                              {t("ecommerce.productKnowledge.selectedCount", {
                                count: selectedCandidates.size,
                              })}
                            </span>
                            <button
                              className="btn btn-primary"
                              disabled={linkState.loading}
                              onClick={handleLinkProducts}
                            >
                              {t("ecommerce.productKnowledge.linkSelected")}
                            </button>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </section>
            </>
          ) : null}
        </div>
      </Modal>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t("ecommerce.productKnowledge.createTitle")}
        maxWidth={480}
        portal
      >
        <label className="form-label-block">
          <span>{t("ecommerce.productKnowledge.name")}</span>
          <input
            autoFocus
            value={createName}
            maxLength={120}
            onChange={(event) => setCreateName(event.target.value)}
            placeholder={t("ecommerce.productKnowledge.namePlaceholder")}
          />
        </label>
        <label className="form-label-block">
          <span>{t("ecommerce.productKnowledge.merchantPid")}</span>
          <input
            value={createPid}
            onChange={(event) => setCreatePid(event.target.value)}
            placeholder={t("ecommerce.productKnowledge.merchantPidPlaceholder")}
            aria-invalid={!pidIsValid(createPid)}
          />
        </label>
        {!pidIsValid(createPid) ? (
          <p role="alert">{t("ecommerce.productKnowledge.merchantPidInvalid")}</p>
        ) : null}
        <p className="form-hint">{t("ecommerce.productKnowledge.createHint")}</p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
            {t("common.cancel")}
          </button>
          <button
            className="btn btn-primary"
            disabled={!createName.trim() || !pidIsValid(createPid) || createState.loading}
            onClick={handleCreate}
          >
            {createState.loading ? t("common.saving") : t("ecommerce.productKnowledge.create")}
          </button>
        </div>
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
    </AffiliatePageFrame>
  );
});
