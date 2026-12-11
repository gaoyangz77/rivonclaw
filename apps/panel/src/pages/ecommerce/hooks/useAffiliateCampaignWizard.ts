import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY,
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY,
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../../api/shops-queries.js";
import { useToast } from "../../../components/Toast.js";
import { useAffiliateAccess } from "../../../hooks/useAffiliateAccess.js";
import { affiliateAccessMaySearchCampaigns } from "../../../lib/affiliate-access.js";
import {
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  consumeOnboardingWizardStep,
  openOnboardingAssistant,
  setLastCreatedCampaignId,
  useOnboardingState,
} from "../../../lib/onboarding-state.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { campaignStrategyOffered, defaultCampaignStrategy } from "../affiliate-campaign-access.js";
import {
  CREATOR_LIST_TEMPLATE_FILENAME,
  creatorListConfirmedCount,
  creatorListDraftAllowsContinue,
  creatorListUsernamesToWrite,
} from "../affiliate-campaign-creator-list.js";
import { buildCreatorListTemplateWorkbook } from "../affiliate-campaign-creator-list-template.js";
import type { CreatorListProgress } from "../components/AffiliateCampaignCreatorList.js";
import {
  applyCampaignAiSuggestion,
  campaignInvitationTextIssue,
} from "../affiliate-campaign-invitation-text.js";
import {
  AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH,
  isAffiliateCampaignNameValid,
} from "../affiliate-campaign-name.js";
import { sellerContactDefaultEmail } from "../affiliate-campaign-list-filters.js";
import { downloadAffiliateCreatorWorkbook } from "../affiliate-creator-export.js";
import {
  affiliateCampaignAiTemplateMissingCreatorPlaceholder,
  buildGuidedStarterDefaults,
  campaignMessageProductNameInput,
  campaignMessageProductNameTooLong,
  campaignMessageStepValid,
  campaignScopeStepIssues,
  campaignSkipsDirectMessage,
  campaignTargetStepIssues,
  campaignTemplateContentIssue,
  emptyForm,
  normalizeCampaignExplanationLocale,
  scopeFieldKey,
  SCOPE_STEP_ISSUE_MESSAGE_KEYS,
  TARGET_STEP_ISSUE_MESSAGE_KEYS,
  unsupportedAffiliateCampaignTemplateVariables,
  type CampaignForm,
  type CampaignScopeStepField,
  type CampaignTargetStepField,
} from "../affiliate-campaign-form.js";
import { campaignErrorMessage, campaignLeadProductId } from "../affiliate-campaign-view.js";
import { useAffiliateCampaignDraftCheck } from "./useAffiliateCampaignDraftCheck.js";
import {
  defaultCampaignName,
  useCampaignNamingContext,
  useFollowedCampaignDefaultName,
} from "./useCampaignDefaultName.js";
import { useCampaignWizardGuidancePreview } from "./useCampaignWizardGuidancePreview.js";
import { useCampaignWizardProducts } from "./useCampaignWizardProducts.js";
import { useCampaignWizardShopSetup } from "./useCampaignWizardShopSetup.js";
import { useCreatorListDraft } from "./useCreatorListDraft.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

export type WizardStep = 1 | 2 | 3 | 4;
export type MessageTab = "invitation" | "message";
export const WIZARD_STEPS: readonly WizardStep[] = [1, 2, 3, 4];

/**
 * What stops a step from being passed (or, in an edit, saved): the text to tell the seller, and
 * how to show it. Computing it has no side effect; `reportProblem` shows it.
 */
export interface StepProblem {
  step: 1 | 2 | 3;
  message: string;
  /** Whether the message is also toasted (a problem the field already shows inline is not). */
  toast: boolean;
  /** Which "tried to continue" flag turns on the field errors of the step. */
  attempt?: "scope" | "target";
  /** Moves focus to the field in question; runs once the step is on screen. */
  focus?: () => void;
}

export interface AffiliateCampaignWizardOptions {
  /** The authorized TikTok shops of the account (entity-store nodes, read synchronously only). */
  shops: readonly PanelShop[];
  sellerContactDefaults: Parameters<typeof sellerContactDefaultEmail>[0];
  aiReadiness: GQL.AffiliateCampaignAiReadiness | null;
  /** Campaigns the page already holds; the edited one is read from here before it is queried. */
  loadedCampaigns: readonly GQL.AffiliateCampaign[];
  isOwner: boolean;
  /** Runs after a campaign was written and the dialog closed: select it, refresh the list. */
  onSaved: (campaign: GQL.AffiliateCampaign) => Promise<void>;
}

/**
 * The create/edit Campaign dialog's state and actions (README 6.19 wizard). Form values, the
 * step, the "tried to continue" flags and the products/guidance/shop-setup hooks live here; the
 * dialog components only render and call back. Nothing here keeps an MST node: the shops are read
 * from the list at the moment an action runs.
 */
export function useAffiliateCampaignWizard({
  shops,
  sellerContactDefaults,
  aiReadiness,
  loadedCampaigns,
  isOwner,
  onSaved,
}: AffiliateCampaignWizardOptions) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const access = useAffiliateAccess();
  const onboardingState = useOnboardingState();
  const searchCampaignsAllowed = affiliateAccessMaySearchCampaigns(access);

  const [open, setOpen] = useState(false);
  const [guidedMode, setGuidedMode] = useState(false);
  const [step, setStep] = useState<WizardStep>(1);
  const [form, setForm] = useState<CampaignForm>(emptyForm);
  const [editingCampaignId, setEditingCampaignId] = useState("");
  // Inline errors appear only once the seller has tried to continue; each one clears as soon as
  // its field is valid.
  const [targetStepAttempted, setTargetStepAttempted] = useState(false);
  const [scopeStepAttempted, setScopeStepAttempted] = useState(false);
  // Once the seller types an email, choosing another shop must not replace it.
  const [sellerContactEmailEdited, setSellerContactEmailEdited] = useState(false);
  // ADR-120: a new Campaign's name follows the seller's default template until the seller types one.
  const [nameEdited, setNameEdited] = useState(false);
  const [restoringDefaultName, setRestoringDefaultName] = useState(false);
  const [generatingTemplate, setGeneratingTemplate] = useState(false);
  // Which of the two first-touch texts the message step shows.
  const [messageTab, setMessageTab] = useState<MessageTab>("invitation");

  const scopeFieldRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const targetFieldRefs = useRef<
    Partial<Record<CampaignTargetStepField, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});
  const messageProductNameRef = useRef<HTMLInputElement | null>(null);
  const invitationTextRef = useRef<HTMLTextAreaElement | null>(null);
  /** The dialog's scrolling work column. */
  const workScrollRef = useRef<HTMLDivElement | null>(null);
  const pendingFocusRef = useRef<{ step: WizardStep; run: () => void } | null>(null);

  const creatorListFile = useCreatorListDraft();
  const editing = editingCampaignId !== "";
  const isGuidedActive = guidedMode && !editing;
  const formIsCreatorList = form.strategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // The Backend forbids switching to or from a Creator list after creation (ADR-106).
  const strategyLockedToCreatorList = editing && formIsCreatorList;
  const strategyLockedToSearch = editing && !formIsCreatorList;

  const updateForm = <K extends keyof CampaignForm>(key: K, value: CampaignForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  // ---- The edited Campaign ------------------------------------------------------------------
  const editingCampaignQuery = useQuery<{ affiliateCampaigns: GQL.AffiliateCampaign[] }>(
    AFFILIATE_CAMPAIGNS_QUERY,
    {
      variables: { input: { id: editingCampaignId, limit: 1 } },
      skip: !editing,
      fetchPolicy: "cache-and-network",
    },
  );
  const editingCampaign =
    loadedCampaigns.find((campaign) => campaign.id === editingCampaignId) ??
    editingCampaignQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === editingCampaignId,
    ) ??
    null;
  // The size of the list being edited; the edited Campaign need not be the open one.
  const editingCreatorListQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & { creatorList?: CreatorListProgress | null }
    >;
  }>(AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY, {
    variables: { input: { id: editingCampaignId, limit: 1 } },
    skip: !open || !editing || !formIsCreatorList,
    fetchPolicy: "cache-and-network",
  });
  const editingCreatorListTotal =
    formIsCreatorList && editing
      ? (editingCreatorListQuery.data?.affiliateCampaigns.find(
          (campaign) => campaign.id === editingCampaignId,
        )?.creatorList?.total ?? null)
      : null;
  const capabilitiesQuery = useQuery<{
    affiliateMarketplaceCreatorRuleCapabilities: GQL.AffiliateMarketplaceCreatorRuleCapabilities;
  }>(AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY, {
    variables: { shopId: form.shopId },
    skip: !form.shopId || !searchCampaignsAllowed,
    fetchPolicy: "cache-and-network",
  });
  const capabilities = capabilitiesQuery.data?.affiliateMarketplaceCreatorRuleCapabilities;

  // Whether the Campaign in the wizard belongs to a BD: an edit asks the stored Campaign, a new one
  // the signed-in login. Only such a Creator list can exclude Creators assigned to other BDs.
  const formCampaignIsBdCreated = editing
    ? Boolean(editingCampaign?.createdByBusinessDeveloperId)
    : access.kind === GQL.AffiliateViewerKind.BusinessDeveloper;
  const formExcludesOtherBdCreators =
    formIsCreatorList && formCampaignIsBdCreated && form.excludeOtherBusinessDevelopersCreators;

  // ---- Parts ----------------------------------------------------------------------------------
  const products = useCampaignWizardProducts({
    form,
    setForm,
    wizardOpen: open,
    nameEdited,
  });
  const guidance = useCampaignWizardGuidancePreview({
    shopId: form.shopId,
    searchPlanGuidance: form.searchPlanGuidance,
    formIsCreatorList,
  });
  const shop = useCampaignWizardShopSetup({
    shops,
    shopId: form.shopId,
    wizardOpen: open,
    editing,
  });
  const { leadProductId, productPreview } = products;

  const draftCheck = useAffiliateCampaignDraftCheck({
    active: open,
    enabled: step === 4 && guidance.settled,
    fields: {
      dailyTarget: form.dailyTarget,
      endDays: form.endDays,
      strategy: form.strategy,
      verticalCreatorsOnly: form.verticalCreatorsOnly,
      outreachPacingMode: form.outreachPacingMode,
    },
    context: {
      shopId: form.shopId,
      campaignId: editingCampaignId || null,
      guidanceInterpretationId:
        guidance.isCurrent && guidance.state?.status === "ready"
          ? guidance.state.interpretationId
          : null,
      creatorListSize: formIsCreatorList
        ? creatorListConfirmedCount(creatorListFile.draft, editingCreatorListTotal)
        : null,
      uiLocale: guidance.explanationLocale as GQL.AffiliateCampaignSearchPlanExplanationLocale,
    },
    applyPatch: (patch) => setForm((current) => ({ ...current, ...patch })),
  });
  // Reaching the last step any other way than through the steps (a wizard opened straight on it)
  // still gets the interpretation the check waits for.
  useEffect(() => {
    if (open && step === 4) guidance.ensure();
  });

  const [writeCampaign, writeCampaignState] = useMutation<
    { writeAffiliateCampaign: GQL.AffiliateCampaign },
    { input: GQL.WriteAffiliateCampaignInput }
  >(WRITE_AFFILIATE_CAMPAIGN_MUTATION);
  const [suggestMessageTemplate] = useMutation<
    { suggestAffiliateCampaignMessageTemplate: GQL.AffiliateCampaignMessageTemplateSuggestion },
    { input: GQL.SuggestAffiliateCampaignMessageTemplateInput }
  >(SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION);
  const fetchCampaignNamingContext = useCampaignNamingContext();
  const saving = writeCampaignState.loading;

  useFollowedCampaignDefaultName({
    enabled: open && !editing && !nameEdited,
    shopId: form.shopId,
    productId: leadProductId,
    onName: (name) => updateForm("name", name),
    onError: (error) => showToast(campaignErrorMessage(error, t), "error"),
  });

  // ---- Derived validation state ---------------------------------------------------------------
  /** The product name the message preview names; empty until one is known. */
  const previewProductName = form.messageProductName || productPreview?.title || "";
  const messageProductNameTooLong = campaignMessageProductNameTooLong(
    form,
    productPreview?.title ?? "",
  );
  const unsupportedTemplateVariables = unsupportedAffiliateCampaignTemplateVariables(
    form.templateText,
  );
  const templateContentIssue = campaignTemplateContentIssue(form.templateText);
  const invitationTextIssue = campaignInvitationTextIssue(form.collaborationInvitationText);
  const aiTemplateMissingCreatorPlaceholder =
    form.templateSource === GQL.AffiliateCampaignMessageTemplateSource.AiGenerated &&
    affiliateCampaignAiTemplateMissingCreatorPlaceholder(form.templateText);
  // One message at a time: unsupported variables first, then the repair that AI drafts need,
  // then a content problem.
  const templateError =
    unsupportedTemplateVariables.length > 0
      ? t("ecommerce.affiliateCampaign.templateUnsupportedVariables", {
          variables: unsupportedTemplateVariables.map((variable) => `{{${variable}}}`).join(", "),
        })
      : aiTemplateMissingCreatorPlaceholder
        ? `${t("ecommerce.affiliateCampaign.templatePlaceholderRepairRequired")} {{creator_name}}`
        : templateContentIssue
          ? t(`ecommerce.affiliateCampaign.errors.${templateContentIssue}`)
          : undefined;
  // A Creator-list Campaign stores no search direction, whatever was typed before switching.
  const targetStepIssues = campaignTargetStepIssues(
    formIsCreatorList ? { ...form, searchPlanGuidance: "" } : form,
  );
  const targetFieldIssue = (field: CampaignTargetStepField) =>
    targetStepAttempted ? targetStepIssues.find((issue) => issue.field === field) : undefined;
  const targetFieldError = (field: CampaignTargetStepField) => {
    const issue = targetFieldIssue(field);
    return issue ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[issue.code]) : undefined;
  };
  // In a new Campaign the email can only be non-empty without the seller typing it when it was
  // carried over from the shop's previous Campaign.
  const sellerContactEmailPrefilled =
    !editing && !sellerContactEmailEdited && form.sellerContactEmail !== "";
  const scopeStepIssues = campaignScopeStepIssues(form, {
    leadProductFetched: Boolean(leadProductId) && productPreview?.productId === leadProductId,
  });
  const scopeFieldError = (field: CampaignScopeStepField, productIndex?: number) => {
    if (!scopeStepAttempted) return undefined;
    const issue = scopeStepIssues.find(
      (candidate) => candidate.field === field && candidate.productIndex === productIndex,
    );
    return issue ? t(SCOPE_STEP_ISSUE_MESSAGE_KEYS[issue.code]) : undefined;
  };
  const skipDirectMessage = campaignSkipsDirectMessage(form.firstTouchMode);
  const step1ProductReady = Boolean(
    form.shopId &&
    leadProductId &&
    productPreview?.productId === leadProductId &&
    isAffiliateCampaignNameValid(form.name),
  );
  const step2Ready =
    targetStepIssues.length === 0 &&
    Boolean(form.sellerContactEmail.trim()) &&
    Boolean(form.dailyTarget.trim());
  const step3Ready =
    campaignMessageStepValid(form) && !templateContentIssue && !invitationTextIssue;

  const scrollWorkToTop = () => {
    if (workScrollRef.current) workScrollRef.current.scrollTop = 0;
  };
  // Every step opens at its top: the work column keeps its scroll offset across steps otherwise. A
  // layout effect, so it runs before the passive effect that moves focus after a jump.
  useLayoutEffect(() => {
    scrollWorkToTop();
  }, [step, open]);
  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending || pending.step !== step) return;
    pendingFocusRef.current = null;
    pending.run();
  });

  const focusField = (field: HTMLElement | null | undefined) => {
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  };
  /** A field on the other tab is focused once its tab has been shown. */
  const focusMessageField = (tab: MessageTab, field: () => HTMLElement | null) => {
    if (messageTab === tab) {
      focusField(field());
      return;
    }
    setMessageTab(tab);
    window.requestAnimationFrame(() => focusField(field()));
  };

  /** The first thing that stops this step, in the order the steps' fields appear. */
  const findProblem = (target: 1 | 2 | 3): StepProblem | null => {
    if (target === 1) {
      const [issue] = scopeStepIssues;
      if (!issue) return null;
      return {
        step: 1,
        message: t(SCOPE_STEP_ISSUE_MESSAGE_KEYS[issue.code]),
        toast: true,
        attempt: "scope",
        // The shop select takes no ref, and it is the first field: show the top of the step.
        focus:
          issue.field === "shop"
            ? scrollWorkToTop
            : () => focusField(scopeFieldRefs.current[scopeFieldKey(issue.field, issue.productIndex)]),
      };
    }
    if (target === 2) {
      if (
        formIsCreatorList &&
        !creatorListDraftAllowsContinue(creatorListFile.draft, editing)
      ) {
        return {
          step: 2,
          message: t("ecommerce.affiliateCampaign.creatorList.listRequired"),
          toast: true,
        };
      }
      const [issue] = targetStepIssues;
      if (issue) {
        return {
          step: 2,
          message: t(TARGET_STEP_ISSUE_MESSAGE_KEYS[issue.code]),
          toast: true,
          attempt: "target",
          focus: () => focusField(targetFieldRefs.current[issue.field]),
        };
      }
      if (!shop.shopFacts?.dailyOutreachLimitSet) {
        return {
          step: 2,
          message: t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired"),
          toast: true,
        };
      }
      return null;
    }
    if (!campaignMessageStepValid(form)) {
      return {
        step: 3,
        message: t("ecommerce.affiliateCampaign.templateRequired"),
        toast: true,
      };
    }
    if (messageProductNameTooLong) {
      return {
        step: 3,
        message: t("ecommerce.affiliateCampaign.messageProductNameTooLong"),
        toast: true,
        focus: () => focusMessageField("message", () => messageProductNameRef.current),
      };
    }
    if (unsupportedTemplateVariables.length > 0 || aiTemplateMissingCreatorPlaceholder) {
      // The textarea already shows this one.
      return { step: 3, message: templateError ?? "", toast: false };
    }
    if (templateContentIssue) {
      return {
        step: 3,
        message: t(`ecommerce.affiliateCampaign.errors.${templateContentIssue}`),
        toast: true,
      };
    }
    if (invitationTextIssue) {
      return {
        step: 3,
        message: t(`ecommerce.affiliateCampaign.errors.${invitationTextIssue}`),
        toast: true,
        focus: () => focusMessageField("invitation", () => invitationTextRef.current),
      };
    }
    return null;
  };

  const reportProblem = (problem: StepProblem) => {
    if (problem.attempt === "scope") setScopeStepAttempted(true);
    if (problem.attempt === "target") setTargetStepAttempted(true);
    if (problem.toast) showToast(problem.message, "error");
    if (!problem.focus) return;
    if (problem.step === step) problem.focus();
    else pendingFocusRef.current = { step: problem.step, run: problem.focus };
  };

  /** Every step's problem for the rail in an edit; in a new Campaign only the current step's, once the seller tried to continue. */
  const stepProblems: Record<1 | 2 | 3, StepProblem | null> = editing
    ? { 1: findProblem(1), 2: findProblem(2), 3: findProblem(3) }
    : {
        1: step === 1 && scopeStepAttempted ? findProblem(1) : null,
        2: step === 2 && targetStepAttempted ? findProblem(2) : null,
        3: null,
      };

  // ---- Opening and closing --------------------------------------------------------------------
  const close = () => {
    if (saving) return;
    setOpen(false);
    setGuidedMode(false);
  };

  const openCreate = (options?: { guided?: boolean; step?: number }) => {
    const isGuided = Boolean(options?.guided);
    const initialStep = (
      options?.step && options.step >= 1 && options.step <= 4 ? options.step : 1
    ) as WizardStep;
    const initialShopId = isGuided && shops.length > 0 ? shops[0]!.id : "";
    setForm({
      ...emptyForm,
      shopId: initialShopId,
      sellerContactEmail: initialShopId
        ? sellerContactDefaultEmail(sellerContactDefaults, initialShopId)
        : "",
      strategy: defaultCampaignStrategy(access.campaignStrategies),
      // On by default for a BD's own list; an admin's Campaign has no BD to compare with.
      excludeOtherBusinessDevelopersCreators:
        access.kind === GQL.AffiliateViewerKind.BusinessDeveloper,
    });
    setGuidedMode(isGuided);
    setTargetStepAttempted(false);
    setScopeStepAttempted(false);
    setSellerContactEmailEdited(false);
    setNameEdited(false);
    products.setProductPreviews({});
    products.setPendingProductResolution(null);
    setEditingCampaignId("");
    guidance.reset();
    creatorListFile.reset();
    setMessageTab("invitation");
    setStep(initialStep);
    setOpen(true);
  };

  /** `startStep` 2 opens straight on the creator requirements, where a diagnosis fix points. */
  const openEdit = (campaign: GQL.AffiliateCampaign, startStep: WizardStep = 1) => {
    setGuidedMode(false);
    setForm({
      ...emptyForm,
      shopId: campaign.shopId,
      products: campaign.products.map((product) => ({
        productId: product.productId,
        commissionRate: String(product.commissionRatePercent),
        shopAdsCommissionRate: String(
          product.shopAdsCommissionRatePercent ?? product.commissionRatePercent,
        ),
      })),
      name: campaign.name,
      dailyTarget: String(campaign.dailyOutreachTarget),
      endDays: String(campaign.endDays ?? 365),
      isSampleApprovalExempt: Boolean(campaign.isSampleApprovalExempt),
      sellerContactEmail: campaign.sellerContactEmail ?? "",
      sellerContactWhatsapp: campaign.sellerContactWhatsapp ?? "",
      refreshProductSnapshot: false,
      searchPlanGuidance: campaign.searchPlanGuidance ?? "",
      strategy: campaign.selectionPolicy.strategy,
      templateText: campaign.messageTemplateText,
      templateGuidance: "",
      templateSource: campaign.messageTemplateSource,
      messageProductName:
        campaign.messageProductName ||
        campaign.productSnapshot?.title ||
        campaignLeadProductId(campaign),
      collaborationInvitationText: campaign.collaborationInvitationText,
      firstTouchMode: campaign.firstTouchMode,
      reachProtectedCreators: campaign.reachProtectedCreators,
      excludeOtherBusinessDevelopersCreators: campaign.excludeOtherBusinessDevelopersCreators,
      // A Campaign stored before the option existed reads as on.
      verticalCreatorsOnly: campaign.verticalCreatorsOnly ?? true,
      outreachPacingMode:
        campaign.outreachPacingMode ?? GQL.AffiliateCampaignOutreachPacingMode.Uniform,
    });
    setEditingCampaignId(campaign.id);
    setTargetStepAttempted(false);
    setScopeStepAttempted(false);
    setSellerContactEmailEdited(false);
    // Only the lead product has a stored snapshot; the other rows show nothing until the seller
    // fetches them.
    products.setProductPreviews(
      campaign.productSnapshot
        ? { [campaign.productSnapshot.productId]: campaign.productSnapshot }
        : {},
    );
    products.setPendingProductResolution(null);
    guidance.reset();
    creatorListFile.reset();
    setMessageTab("invitation");
    setStep(startStep);
    setOpen(true);
  };

  const navigateFromGuide = (path: string) => {
    setOpen(false);
    setGuidedMode(false);
    openPanelRoute(path);
  };

  // A new Campaign's guided wizard picks the first shop for the seller.
  useEffect(() => {
    if (!open || !guidedMode || editing || form.shopId || shops.length === 0) return;
    const firstShopId = shops[0]!.id;
    const defaultSellerEmail = !sellerContactEmailEdited
      ? sellerContactDefaultEmail(sellerContactDefaults, firstShopId)
      : "";
    setForm((current) => {
      if (current.shopId) return current;
      return {
        ...current,
        shopId: firstShopId,
        ...(defaultSellerEmail && !current.sellerContactEmail
          ? { sellerContactEmail: defaultSellerEmail }
          : {}),
      };
    });
  }, [editing, form.shopId, guidedMode, sellerContactDefaults, sellerContactEmailEdited, shops, open]);

  // ---- Steps ----------------------------------------------------------------------------------
  const nextStep = () => {
    if (step === 4) return;
    const problem = findProblem(step);
    if (problem) {
      reportProblem(problem);
      return;
    }
    if (step === 2 && guidance.currentInput) {
      // The seller reviews the checklist on this step, where the guidance can still be changed:
      // the first click interprets it and stays here.
      if (!guidance.isCurrent) {
        guidance.request();
        targetFieldRefs.current.searchPlanGuidance?.scrollIntoView({ block: "start" });
        return;
      }
      if (guidance.state?.status === "loading") return;
    }
    if (step === 1) guidance.ensure();
    setStep((current) => Math.min(4, current + 1) as WizardStep);
  };

  const previousStep = () => {
    if (step === 1) {
      close();
      return;
    }
    if (step === 3) guidance.ensure();
    setStep((current) => (current - 1) as WizardStep);
  };

  /**
   * The step rail: a new Campaign goes back only (going forward is "continue", which checks the
   * step); an edit goes to any step. Arriving at a step with a problem turns its field errors on.
   */
  const goToStep = (target: WizardStep) => {
    if (target === step) return;
    if (!editing && target > step) return;
    if (target === 3 || step === 3) guidance.ensure();
    if (editing && target !== 4) {
      const problem = stepProblems[target];
      if (problem?.attempt === "scope") setScopeStepAttempted(true);
      if (problem?.attempt === "target") setTargetStepAttempted(true);
    }
    setStep(target);
  };

  /** "修改搜索方向说明" on the last step: back to the step with the field, focused once it exists. */
  const editRequirements = () => {
    pendingFocusRef.current = {
      step: 2,
      run: () => {
        const field = targetFieldRefs.current.searchPlanGuidance;
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: "center" });
      },
    };
    setStep(2);
  };

  const canAdoptDraftStrategy = (strategy: GQL.AffiliateCampaignSelectionStrategy) =>
    campaignStrategyOffered(access.campaignStrategies, strategy) &&
    (strategy !== GQL.AffiliateCampaignSelectionStrategy.AiPreApproval ||
      Boolean(aiReadiness?.ready));

  // ---- Field actions ----------------------------------------------------------------------------
  const changeShop = (shopId: string) => {
    // Only a new Campaign whose email the seller has not typed follows the shop; an edit keeps its
    // stored address.
    const defaultEmail =
      !editing && !sellerContactEmailEdited
        ? sellerContactDefaultEmail(sellerContactDefaults, shopId)
        : null;
    setForm((current) => ({
      ...current,
      shopId,
      ...(defaultEmail === null ? {} : { sellerContactEmail: defaultEmail }),
      refreshProductSnapshot: false,
      messageProductName: "",
    }));
    products.clearResolutions();
  };

  const changeName = (name: string) => {
    setNameEdited(true);
    updateForm("name", name);
  };

  const changeSellerContactEmail = (email: string) => {
    setSellerContactEmailEdited(true);
    updateForm("sellerContactEmail", email);
  };

  /** Puts the default name back after the person typed one, and follows product changes again. */
  const restoreDefaultName = async () => {
    const shopId = form.shopId;
    const productId = leadProductId;
    setRestoringDefaultName(true);
    try {
      const name = defaultCampaignName(await fetchCampaignNamingContext(shopId, productId), productId);
      if (!name) {
        showToast(t("ecommerce.affiliateCampaign.campaignNameNoTemplate"), "warning");
        return;
      }
      updateForm("name", name);
      setNameEdited(false);
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setRestoringDefaultName(false);
    }
  };

  const applyStarterDefaults = () => {
    const fallbackEmail =
      sellerContactDefaultEmail(sellerContactDefaults, form.shopId) ||
      entityStore?.currentUser?.email ||
      "";
    setForm((current) =>
      buildGuidedStarterDefaults({
        currentForm: current,
        offeredStrategies: access.campaignStrategies,
        aiReady: Boolean(aiReadiness?.ready),
        fallbackEmail,
      }),
    );
    showToast(t("onboardingAffiliate.starterDefaultsApplied"), "success");
  };

  const downloadCreatorListTemplate = async () => {
    try {
      const { default: ExcelJS } = await import("exceljs");
      await downloadAffiliateCreatorWorkbook(
        buildCreatorListTemplateWorkbook(ExcelJS, t),
        CREATOR_LIST_TEMPLATE_FILENAME,
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const generateMessage = async () => {
    if (!productPreview) return;
    setGeneratingTemplate(true);
    try {
      // The button works in both first-touch modes: it always writes the invitation note, and
      // writes the template only when a message is sent.
      const hasPreviousDraft = skipDirectMessage
        ? form.collaborationInvitationText.trim() !== ""
        : form.templateText.trim() !== "";
      const result = await suggestMessageTemplate({
        variables: {
          input: {
            shopId: form.shopId,
            productId: leadProductId,
            uiLocale: i18n.resolvedLanguage ?? i18n.language,
            guidance: form.templateGuidance.trim() || undefined,
            mode: hasPreviousDraft
              ? GQL.AffiliateCampaignTemplateGenerationMode.Alternative
              : GQL.AffiliateCampaignTemplateGenerationMode.Initial,
            previousDraft: skipDirectMessage ? undefined : form.templateText.trim() || undefined,
            previousInvitationText: form.collaborationInvitationText.trim() || undefined,
          },
        },
      });
      const suggestion = result.data?.suggestAffiliateCampaignMessageTemplate;
      if (!suggestion) throw new Error("CAMPAIGN_AI_SUGGESTION_FAILED");
      setForm((current) => ({ ...current, ...applyCampaignAiSuggestion(current, suggestion) }));
      const requiresPlaceholderRepair =
        !skipDirectMessage && affiliateCampaignAiTemplateMissingCreatorPlaceholder(suggestion.text);
      showToast(
        t(
          requiresPlaceholderRepair
            ? "ecommerce.affiliateCampaign.templatePlaceholderRepairRequired"
            : "ecommerce.affiliateCampaign.templateReady",
        ),
        requiresPlaceholderRepair ? "error" : "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setGeneratingTemplate(false);
    }
  };

  // ---- Saving -----------------------------------------------------------------------------------
  /**
   * Creates the Campaign, or writes the edit. A new Campaign was checked step by step, so only the
   * last step's rules run again here; an edit can be saved from any step, so it checks all of them
   * and, when something is wrong, takes the seller to the first step with a problem.
   */
  const save = async () => {
    for (const target of editing ? ([1, 2, 3] as const) : ([3] as const)) {
      const problem = findProblem(target);
      if (problem) {
        if (editing) {
          reportProblem(problem);
          if (problem.step !== step) setStep(problem.step);
        } else {
          reportProblem({ ...problem, focus: undefined });
        }
        return;
      }
    }
    if (!productPreview) return;
    try {
      const campaignInput = {
        ...(editing ? { id: editingCampaignId } : {}),
        shopId: form.shopId,
        name: form.name.trim(),
        products: form.products.map((product) => ({
          productId: product.productId.trim(),
          commissionRatePercent: Number(product.commissionRate),
          shopAdsCommissionRatePercent: Number(product.shopAdsCommissionRate),
        })),
        refreshProductSnapshot: form.refreshProductSnapshot,
        searchPlanGuidance: formIsCreatorList ? null : form.searchPlanGuidance.trim() || null,
        // Omitted on an edit that chose no file: the stored list is kept.
        ...(formIsCreatorList
          ? { creatorUsernames: creatorListUsernamesToWrite(creatorListFile.draft) }
          : {}),
        searchPlanExplanationLocale: normalizeCampaignExplanationLocale(
          i18n.resolvedLanguage ?? i18n.language,
        ),
        dailyOutreachTarget: Number(form.dailyTarget),
        endDays: Number(form.endDays),
        isSampleApprovalExempt: form.isSampleApprovalExempt,
        sellerContactEmail: form.sellerContactEmail.trim(),
        sellerContactWhatsapp: form.sellerContactWhatsapp.trim(),
        // Both modes take Creators in Marketplace order; AI mode only adds a pre-screen. There is
        // no seller-set threshold to send any more.
        selectionPolicy: { strategy: form.strategy },
        firstTouchMode: form.firstTouchMode,
        // Only a Creator list may reach protected Creators; the Backend refuses it elsewhere.
        reachProtectedCreators: formIsCreatorList && form.reachProtectedCreators,
        // Only a BD's own Creator list may exclude other BDs' Creators; the Backend refuses it
        // elsewhere.
        excludeOtherBusinessDevelopersCreators: formExcludesOtherBdCreators,
        // A Creator list has no SearchPlan, so the option does not apply to it.
        ...(formIsCreatorList ? {} : { verticalCreatorsOnly: form.verticalCreatorsOnly }),
        outreachPacingMode: form.outreachPacingMode,
        messageTemplateText: form.templateText.trim(),
        // Always sent, even when empty: an empty string clears a stored note.
        collaborationInvitationText: form.collaborationInvitationText.trim(),
        messageTemplateSource: form.templateSource,
        messageProductName: campaignMessageProductNameInput(form, productPreview.title),
        status: GQL.AffiliateCampaignStatus.Active,
      } as unknown as GQL.WriteAffiliateCampaignInput;
      const result = await writeCampaign({ variables: { input: campaignInput } });
      const created = result.data?.writeAffiliateCampaign;
      if (!created) throw new Error(t("ecommerce.affiliateCampaign.createFailed"));
      if (
        !editing &&
        shop.enableAffiliateAiOnCreate &&
        shop.showAffiliateAiOffNotice &&
        shop.canEnableAffiliateAi
      ) {
        await shop.enableShopAffiliateAi({ silent: true });
      }
      if (!editing) {
        completeOnboardingMilestone("affiliateQuickstartDone");
        setLastCreatedCampaignId(created.id);
        if (isOwner && !onboardingState.assistantDismissed) {
          openOnboardingAssistant("affiliate");
        }
      }
      setOpen(false);
      setGuidedMode(false);
      await Promise.all([onSaved(created), editing ? editingCampaignQuery.refetch() : undefined]);
      showToast(
        t(
          editing
            ? "ecommerce.affiliateCampaign.updated"
            : "ecommerce.affiliateCampaign.created",
        ),
        "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  return {
    open,
    close,
    openCreate,
    openEdit,
    step,
    editing,
    editingCampaign,
    guidedMode,
    setGuidedMode,
    isGuidedActive,
    navigateFromGuide,
    form,
    updateForm,
    setForm,
    refs: { scopeFieldRefs, targetFieldRefs, messageProductNameRef, invitationTextRef, workScrollRef },
    // Navigation and saving
    nextStep,
    previousStep,
    goToStep,
    editRequirements,
    save,
    saving,
    stepProblems,
    // Derived form facts
    formIsCreatorList,
    formCampaignIsBdCreated,
    formExcludesOtherBdCreators,
    strategyLockedToCreatorList,
    strategyLockedToSearch,
    skipDirectMessage,
    step1ProductReady,
    step2Ready,
    step3Ready,
    // Field errors and hints
    scopeFieldError,
    targetFieldError,
    sellerContactEmailPrefilled,
    messageTab,
    setMessageTab,
    templateError,
    invitationTextIssue,
    messageProductNameTooLong,
    previewProductName,
    // Field actions
    changeShop,
    changeName,
    changeSellerContactEmail,
    restoreDefaultName,
    restoringDefaultName,
    applyStarterDefaults,
    downloadCreatorListTemplate,
    generateMessage,
    generatingTemplate,
    // Parts
    products,
    guidance,
    shop,
    creatorListFile,
    editingCreatorListTotal,
    capabilities,
    capabilitiesLoading: capabilitiesQuery.loading,
    draftCheck,
    canAdoptDraftStrategy,
    nameMaxLength: AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH,
  };
}

export type AffiliateCampaignWizard = ReturnType<typeof useAffiliateCampaignWizard>;

/**
 * What opens the wizard without the seller pressing "create": the onboarding assistant asking for
 * it (`pendingWizard`), and a first visit with a connected shop and no campaign yet.
 */
export function useGuidedWizardEntry({
  openCreate,
  wizardOpen,
  shopsLoading,
  portfolioLoading,
  shopCount,
  hasRealCampaigns,
  isOwner,
}: {
  openCreate: (options?: { guided?: boolean; step?: number }) => void;
  wizardOpen: boolean;
  shopsLoading: boolean;
  portfolioLoading: boolean;
  shopCount: number;
  hasRealCampaigns: boolean;
  isOwner: boolean;
}) {
  const onboardingState = useOnboardingState();
  const autoOpenedRef = useRef(false);
  const openCreateRef = useRef(openCreate);
  openCreateRef.current = openCreate;

  useEffect(() => {
    if (onboardingState.pendingWizard === "affiliate") {
      autoOpenedRef.current = true;
      consumeOnboardingWizard("affiliate");
      const requestedStep = consumeOnboardingWizardStep();
      openCreateRef.current({
        guided: true,
        ...(requestedStep !== null ? { step: requestedStep } : {}),
      });
    }
  }, [onboardingState.pendingWizard]);

  useEffect(() => {
    if (
      autoOpenedRef.current ||
      wizardOpen ||
      onboardingState.pendingWizard === "affiliate" ||
      shopsLoading ||
      portfolioLoading
    ) {
      return;
    }
    if (
      isOwner &&
      shopCount > 0 &&
      !hasRealCampaigns &&
      !onboardingState.milestones.affiliateQuickstartDone &&
      !onboardingState.dismissedModuleGuides.affiliate &&
      !onboardingState.assistantDismissed
    ) {
      autoOpenedRef.current = true;
      openCreateRef.current({ guided: true });
    }
  }, [
    portfolioLoading,
    hasRealCampaigns,
    isOwner,
    onboardingState.assistantDismissed,
    onboardingState.dismissedModuleGuides.affiliate,
    onboardingState.milestones.affiliateQuickstartDone,
    shopCount,
    shopsLoading,
  ]);
}
