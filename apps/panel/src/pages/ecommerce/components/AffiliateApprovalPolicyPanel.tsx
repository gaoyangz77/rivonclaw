import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { Select } from "../../../components/inputs/Select.js";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import {
  TkButton,
  TkConfirmDialog as ConfirmDialog,
} from "../../../components/design-system/index.js";
import {
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { CheckIcon, CopyIcon, InfoIcon, RefreshIcon } from "../../../components/icons.js";
import {
  AFFILIATE_APPROVAL_POLICIES_QUERY,
  AFFILIATE_POLICY_CONTEXT_QUERY,
  CREATOR_MANUAL_TAGS_QUERY,
  DELETE_AFFILIATE_APPROVAL_POLICY_MUTATION,
  WRITE_AFFILIATE_APPROVAL_POLICY_MUTATION,
} from "../../../api/shops-queries.js";
import { CREATOR_SAMPLE_TIER_ORDER, creatorSampleTierLabel } from "../affiliate-creator-tiers.js";
import { AffiliateChipMultiSelect } from "./AffiliateChipMultiSelect.js";
import panelI18n from "../../../i18n/index.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { TkTabs, TkChoiceSelect } from "../../../components/design-system/index.js";

type AffiliateApprovalPolicy = GQL.AffiliateApprovalPolicy;
type AffiliatePolicyAction = GQL.ActionProposalType;

export const AFFILIATE_POLICY_ACTIONS = [
  GQL.ActionProposalType.SendMessage,
  GQL.ActionProposalType.ReviewSampleApplication,
  GQL.ActionProposalType.ManageCreatorTag,
  GQL.ActionProposalType.NoActionNeeded,
] as const;

/**
 * Mirrors AFFILIATE_POLICY_DIMENSIONS_BY_ACTION in the backend policy catalog.
 * A no-action decision and a tag change both carry no product and no campaign,
 * so those conditions are rejected by the backend and must not be offered here.
 */
export const AFFILIATE_POLICY_SUPPORTS_CAMPAIGN_AND_PRODUCT: Record<
  AffiliatePolicyAction,
  boolean
> = {
  [GQL.ActionProposalType.SendMessage]: true,
  [GQL.ActionProposalType.ReviewSampleApplication]: true,
  [GQL.ActionProposalType.ManageCreatorTag]: false,
  [GQL.ActionProposalType.NoActionNeeded]: false,
};

/** Both tag dimensions resolve from the relationship, so every action supports them. */
export const AFFILIATE_POLICY_SUPPORTS_MANUAL_TAG: Record<AffiliatePolicyAction, boolean> = {
  [GQL.ActionProposalType.SendMessage]: true,
  [GQL.ActionProposalType.ReviewSampleApplication]: true,
  [GQL.ActionProposalType.ManageCreatorTag]: true,
  [GQL.ActionProposalType.NoActionNeeded]: true,
};

export const AFFILIATE_POLICY_SUPPORTS_SAMPLE_TIER: Record<AffiliatePolicyAction, boolean> = {
  [GQL.ActionProposalType.SendMessage]: true,
  [GQL.ActionProposalType.ReviewSampleApplication]: true,
  [GQL.ActionProposalType.ManageCreatorTag]: true,
  [GQL.ActionProposalType.NoActionNeeded]: true,
};

export const AFFILIATE_POLICY_SUPPORTS_CAMPAIGN: Record<AffiliatePolicyAction, boolean> = {
  [GQL.ActionProposalType.SendMessage]: true,
  [GQL.ActionProposalType.ReviewSampleApplication]: true,
  [GQL.ActionProposalType.ManageCreatorTag]: false,
  [GQL.ActionProposalType.NoActionNeeded]: false,
};

export const AFFILIATE_POLICY_SUPPORTS_PRODUCT: Record<AffiliatePolicyAction, boolean> = {
  [GQL.ActionProposalType.SendMessage]: true,
  [GQL.ActionProposalType.ReviewSampleApplication]: true,
  [GQL.ActionProposalType.ManageCreatorTag]: false,
  [GQL.ActionProposalType.NoActionNeeded]: false,
};

type AffiliatePolicyFormState = {
  id?: string;
  action: AffiliatePolicyAction;
  enabled: boolean;
  sampleReviewDecisions: GQL.AffiliateSampleReviewDecision[];
  reason: string;
  manualTagIds: string[];
  excludedManualTagIds: string[];
  sampleTiers: GQL.CreatorSampleTier[];
  excludedSampleTiers: GQL.CreatorSampleTier[];
  campaignIds: string[];
  productIdsText: string;
};

const EMPTY_POLICY_FORM: AffiliatePolicyFormState = {
  action: GQL.ActionProposalType.SendMessage,
  enabled: true,
  sampleReviewDecisions: [],
  reason: "",
  manualTagIds: [],
  excludedManualTagIds: [],
  sampleTiers: [],
  excludedSampleTiers: [],
  campaignIds: [],
  productIdsText: "",
};

export function AffiliateApprovalPolicyPanel() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [form, setForm] = useState<AffiliatePolicyFormState>(EMPTY_POLICY_FORM);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<AffiliatePolicyAction>(
    AFFILIATE_POLICY_ACTIONS[0],
  );
  const [policyToDelete, setPolicyToDelete] = useState<AffiliateApprovalPolicy | null>(null);
  const [copiedPolicyId, setCopiedPolicyId] = useState<string | null>(null);

  const {
    data: policiesData,
    loading: policiesLoading,
    refetch: refetchPolicies,
  } = useQuery<
    { affiliateApprovalPolicies: AffiliateApprovalPolicy[] },
    { input: GQL.ReadAffiliateApprovalPoliciesInput }
  >(AFFILIATE_APPROVAL_POLICIES_QUERY, {
    variables: { input: {} },
    fetchPolicy: "cache-and-network",
  });

  const { data: contextData } = useQuery<{
    affiliateApprovalPolicyContext: GQL.AffiliateApprovalPolicyContextPayload;
  }>(AFFILIATE_POLICY_CONTEXT_QUERY, {
    fetchPolicy: "cache-and-network",
  });

  // Manual tags are seller-scoped, so the catalog comes from its own query
  // rather than being flatMapped out of the per-shop policy context.
  const { data: manualTagData } = useQuery<
    { creatorManualTags: GQL.CreatorManualTag[] },
    { input: GQL.ReadCreatorManualTagsInput }
  >(CREATOR_MANUAL_TAGS_QUERY, {
    variables: { input: {} },
    fetchPolicy: "cache-and-network",
  });

  const [writePolicy, { loading: savingPolicy }] = useMutation<
    { writeAffiliateApprovalPolicy: AffiliateApprovalPolicy },
    { input: GQL.WriteAffiliateApprovalPolicyInput }
  >(WRITE_AFFILIATE_APPROVAL_POLICY_MUTATION);

  const [deletePolicy, { loading: deletingPolicy }] = useMutation<
    { deleteAffiliateApprovalPolicy: boolean },
    { id: string }
  >(DELETE_AFFILIATE_APPROVAL_POLICY_MUTATION);

  const policies = policiesData?.affiliateApprovalPolicies ?? [];
  const contextShops = useMemo(
    () => contextData?.affiliateApprovalPolicyContext?.shops ?? [],
    [contextData],
  );
  const manualTags = useMemo(() => manualTagData?.creatorManualTags ?? [], [manualTagData]);
  const campaigns = contextShops.flatMap((shopContext) => shopContext.campaigns);
  const shopNameById = useMemo(
    () => new Map(contextShops.map((shopContext) => [shopContext.shopId, shopContext.shopName])),
    [contextShops],
  );
  const manualTagOptions = useMemo(
    () => manualTags.map((tag) => ({ id: tag.id, label: tag.name })),
    [manualTags],
  );
  const sampleTierOptions = useMemo(
    () =>
      CREATOR_SAMPLE_TIER_ORDER.map((tier) => ({
        id: tier,
        label: creatorSampleTierLabel(t, tier),
      })),
    [t],
  );
  const campaignOptions = useMemo(
    () =>
      campaigns.map((campaign) => ({
        id: campaign.id,
        label: `${shopNameById.get(campaign.shopId) ?? campaign.shopId} · ${campaign.name}`,
      })),
    [campaigns, shopNameById],
  );
  const actionOptions = useMemo(
    () =>
      AFFILIATE_POLICY_ACTIONS.map((action) => ({
        value: action,
        label: policyActionLabel(t, action),
      })),
    [t],
  );
  const actionPolicySummaries = useMemo(
    () =>
      AFFILIATE_POLICY_ACTIONS.map((action) => {
        const actionPolicies = policies.filter((policy) => policy.action === action);
        return {
          action,
          label: policyActionLabel(t, action),
          description: policyActionDescription(t, action),
          policies: actionPolicies,
          enabledCount: actionPolicies.filter((policy) => policy.enabled).length,
          globalCount: actionPolicies.filter((policy) => isGlobalPolicy(policy)).length,
        };
      }),
    [policies, t],
  );
  const selectedActionSummary =
    actionPolicySummaries.find((summary) => summary.action === selectedAction) ??
    actionPolicySummaries[0]!;
  const hasRecommendedGlobalPolicies = actionPolicySummaries.every((summary) =>
    summary.policies.some((policy) => policy.enabled && isGlobalPolicy(policy)),
  );

  function openCreate(action: AffiliatePolicyAction = selectedAction) {
    setForm({
      ...EMPTY_POLICY_FORM,
      action,
      reason: t("ecommerce.affiliateWorkspace.policies.defaultReason"),
    });
    setModalOpen(true);
  }

  function openEdit(policy: AffiliateApprovalPolicy) {
    setForm(policyToForm(policy));
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(EMPTY_POLICY_FORM);
  }

  async function savePolicy() {
    try {
      await writePolicy({
        variables: {
          input: {
            id: form.id,
            action: form.action,
            enabled: form.enabled,
            sampleReviewDecisions: form.sampleReviewDecisions,
            reason: form.reason.trim() || undefined,
            manualTagIds: form.manualTagIds,
            excludedManualTagIds: form.excludedManualTagIds,
            sampleTiers: form.sampleTiers,
            excludedSampleTiers: form.excludedSampleTiers,
            campaignIds: form.campaignIds,
            productIds: parsePolicyIds(form.productIdsText),
          },
        },
      });
      showToast(t("ecommerce.affiliateWorkspace.policies.saveSuccess"), "success");
      await refetchPolicies();
      closeModal();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function togglePolicy(policy: AffiliateApprovalPolicy) {
    try {
      await writePolicy({
        variables: {
          input: {
            id: policy.id,
            action: policy.action,
            enabled: !policy.enabled,
            sampleReviewDecisions: policy.sampleReviewDecisions ?? [],
            reason: policy.reason ?? undefined,
            manualTagIds: policy.manualTagIds,
            excludedManualTagIds: policy.excludedManualTagIds,
            sampleTiers: policy.sampleTiers,
            excludedSampleTiers: policy.excludedSampleTiers,
            campaignIds: policy.campaignIds,
            productIds: policy.productIds,
          },
        },
      });
      showToast(
        policy.enabled
          ? t("ecommerce.affiliateWorkspace.policies.disableSuccess")
          : t("ecommerce.affiliateWorkspace.policies.enableSuccess"),
        "success",
      );
      await refetchPolicies();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function confirmDeletePolicy() {
    if (!policyToDelete) return;
    try {
      const result = await deletePolicy({ variables: { id: policyToDelete.id } });
      if (!result.data?.deleteAffiliateApprovalPolicy) {
        throw new Error(t("ecommerce.affiliateWorkspace.policies.deleteNotFound"));
      }
      showToast(t("ecommerce.affiliateWorkspace.policies.deleteSuccess"), "success");
      await refetchPolicies();
      setPolicyToDelete(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function createRecommendedPolicies() {
    try {
      for (const action of AFFILIATE_POLICY_ACTIONS) {
        const existingGlobal = policies.find(
          (policy) => policy.action === action && isGlobalPolicy(policy),
        );
        await writePolicy({
          variables: {
            input: {
              id: existingGlobal?.id,
              action,
              enabled: true,
              sampleReviewDecisions: [],
              reason:
                existingGlobal?.reason || t("ecommerce.affiliateWorkspace.policies.defaultReason"),
              manualTagIds: [],
              excludedManualTagIds: [],
              sampleTiers: [],
              excludedSampleTiers: [],
              campaignIds: [],
              productIds: [],
            },
          },
        });
      }
      showToast(t("ecommerce.affiliateWorkspace.policies.recommendedSuccess"), "success");
      await refetchPolicies();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function copyPolicyId(policyId: string) {
    try {
      await navigator.clipboard.writeText(policyId);
      setCopiedPolicyId(policyId);
      setTimeout(() => setCopiedPolicyId(null), 1200);
      showToast(t("ecommerce.affiliateWorkspace.debugIdCopied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateWorkspace.copyFailed"), "error");
    }
  }

  const busy = savingPolicy || deletingPolicy;

  return (
    <div className="affiliate-policy-drawer-panel">
      <div className="shop-info-card affiliate-policy-drawer-summary">
        <div className="affiliate-policy-drawer-summary-copy">
          <span className="shop-toggle-card-label">
            {t("ecommerce.affiliateWorkspace.policies.title")}
          </span>
          <span className="form-hint">
            {hasRecommendedGlobalPolicies
              ? t("ecommerce.affiliateWorkspace.policies.recommendedReady")
              : t("ecommerce.affiliateWorkspace.policies.recommendedHint")}
          </span>
        </div>
        <div className="affiliate-policy-drawer-actions">
          <TkButton
            variant="secondary"
            size="sm"
            leadingIcon={<RefreshIcon />}
            type="button"
            onClick={() => void refetchPolicies()}
            disabled={policiesLoading}
          >
            <span>
              {policiesLoading
                ? t("common.loading")
                : t("ecommerce.affiliateWorkspace.policies.refresh")}
            </span>
          </TkButton>
          <TkButton
            variant="secondary"
            size="sm"
            type="button"
            onClick={() => void createRecommendedPolicies()}
            disabled={savingPolicy || hasRecommendedGlobalPolicies}
          >
            {t("ecommerce.affiliateWorkspace.policies.applyRecommended")}
          </TkButton>
          <TkButton variant="primary" size="sm" type="button" onClick={() => openCreate()}>
            {t("ecommerce.affiliateWorkspace.policies.createTitle")}
          </TkButton>
        </div>
      </div>

      {policiesLoading && policies.length === 0 ? (
        <div className="shop-info-card">
          <LoadingSpinner variant="inline" />
        </div>
      ) : (
        <div className="affiliate-policy-control-surface">
          {policies.length === 0 ? (
            <div className="affiliate-policy-empty-banner">
              {t("ecommerce.affiliateWorkspace.policies.empty")}
            </div>
          ) : null}

          <TkTabs
            variant="rail"
            descriptionLines={3}
            items={actionPolicySummaries.map((summary) => ({
              id: summary.action,
              label: summary.label,
              description: `${summary.description} · ${
                summary.enabledCount > 0
                  ? t("ecommerce.affiliateWorkspace.policies.approvalRequired")
                  : t("ecommerce.affiliateWorkspace.policies.autoExecute")
              }`,
              count: summary.policies.length,
              tone: summary.enabledCount > 0 ? ("warning" as const) : ("success" as const),
            }))}
            value={selectedActionSummary.action}
            onChange={(value) => setSelectedAction(value as AffiliatePolicyAction)}
            label={t("ecommerce.affiliateWorkspace.policies.actionLabel")}
          />

          <section
            className="affiliate-policy-action-detail"
            aria-label={selectedActionSummary.label}
          >
            <div className="affiliate-policy-action-detail-head">
              <div className="affiliate-policy-action-detail-copy">
                <span className="shop-toggle-card-label">
                  {t("ecommerce.affiliateWorkspace.policies.currentPolicyList")}
                </span>
              </div>
              <div className="affiliate-policy-action-detail-meta">
                <span>
                  {t("ecommerce.affiliateWorkspace.policies.enabledPolicyCount", {
                    count: selectedActionSummary.enabledCount,
                  })}
                </span>
                <span>
                  {t("ecommerce.affiliateWorkspace.policies.globalPolicyCount", {
                    count: selectedActionSummary.globalCount,
                  })}
                </span>
                <TkButton
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={() => openCreate(selectedActionSummary.action)}
                >
                  {t("ecommerce.affiliateWorkspace.policies.addForAction")}
                </TkButton>
              </div>
            </div>

            {selectedActionSummary.policies.length === 0 ? (
              <div className="affiliate-policy-action-empty affiliate-policy-action-empty-state">
                {t("ecommerce.affiliateWorkspace.policies.noPolicyForAction")}
              </div>
            ) : (
              <div className="affiliate-policy-card-list">
                {selectedActionSummary.policies.map((policy) => (
                  <AffiliatePolicyCard
                    key={policy.id}
                    policy={policy}
                    copiedPolicyId={copiedPolicyId}
                    manualTags={manualTags}
                    campaigns={campaigns}
                    busy={busy}
                    onCopyId={copyPolicyId}
                    onEdit={openEdit}
                    onToggle={togglePolicy}
                    onDelete={setPolicyToDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={
          form.id
            ? t("ecommerce.affiliateWorkspace.policies.editTitle")
            : t("ecommerce.affiliateWorkspace.policies.createTitle")
        }
        size="lg"
        padding="none"
      >
        <AffiliatePolicyForm
          actionOptions={actionOptions}
          campaignOptions={campaignOptions}
          manualTagOptions={manualTagOptions}
          sampleTierOptions={sampleTierOptions}
          form={form}
          saving={savingPolicy}
          onCancel={closeModal}
          onChange={setForm}
          onSave={savePolicy}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(policyToDelete)}
        onCancel={() => setPolicyToDelete(null)}
        onConfirm={() => void confirmDeletePolicy()}
        title={t("ecommerce.affiliateWorkspace.policies.deleteTitle")}
        message={t("ecommerce.affiliateWorkspace.policies.deleteConfirm")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
      />
    </div>
  );
}

export function AffiliatePolicyForm({
  actionOptions,
  campaignOptions,
  manualTagOptions,
  sampleTierOptions,
  form,
  saving,
  onCancel,
  onChange,
  onSave,
}: {
  actionOptions: Array<{ value: AffiliatePolicyAction; label: string }>;
  campaignOptions: Array<{ id: string; label: string }>;
  manualTagOptions: Array<{ id: string; label: string }>;
  sampleTierOptions: Array<{ id: GQL.CreatorSampleTier; label: string }>;
  form: AffiliatePolicyFormState;
  saving: boolean;
  onCancel: () => void;
  onChange: (form: AffiliatePolicyFormState) => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const supportsManualTag = AFFILIATE_POLICY_SUPPORTS_MANUAL_TAG[form.action];
  const supportsSampleTier = AFFILIATE_POLICY_SUPPORTS_SAMPLE_TIER[form.action];
  const supportsCampaign = AFFILIATE_POLICY_SUPPORTS_CAMPAIGN[form.action];
  const supportsProduct = AFFILIATE_POLICY_SUPPORTS_PRODUCT[form.action];

  return (
    <>
      <TkModalBody>
        <div className="affiliate-policy-form affiliate-policy-modal-form">
          <label className="affiliate-policy-field">
            <span>{t("ecommerce.affiliateWorkspace.policies.actionLabel")}</span>
            <Select
              value={form.action}
              onChange={(value) => {
                const action = value as AffiliatePolicyAction;
                // Drop conditions the selected action cannot express; the backend
                // rejects them and a silently retained value would look applied.
                onChange({
                  ...form,
                  action,
                  sampleReviewDecisions: action === GQL.ActionProposalType.ReviewSampleApplication
                    ? form.sampleReviewDecisions
                    : [],
                  manualTagIds: AFFILIATE_POLICY_SUPPORTS_MANUAL_TAG[action] ? form.manualTagIds : [],
                  excludedManualTagIds: AFFILIATE_POLICY_SUPPORTS_MANUAL_TAG[action]
                    ? form.excludedManualTagIds
                    : [],
                  sampleTiers: AFFILIATE_POLICY_SUPPORTS_SAMPLE_TIER[action] ? form.sampleTiers : [],
                  excludedSampleTiers: AFFILIATE_POLICY_SUPPORTS_SAMPLE_TIER[action]
                    ? form.excludedSampleTiers
                    : [],
                  campaignIds: AFFILIATE_POLICY_SUPPORTS_CAMPAIGN[action] ? form.campaignIds : [],
                  productIdsText: AFFILIATE_POLICY_SUPPORTS_PRODUCT[action] ? form.productIdsText : "",
                });
              }}
              options={actionOptions}
              ariaLabel={t("ecommerce.affiliateWorkspace.policies.actionLabel")}
            />
          </label>

          {form.action === GQL.ActionProposalType.ReviewSampleApplication ? (
            <TkChoiceSelect
              label={t("ecommerce.affiliateWorkspace.policies.sampleReviewDecisionsLabel")}
              hint={t("ecommerce.affiliateWorkspace.policies.sampleReviewDecisionsHint")}
              value={sampleReviewDecisionSelection(form.sampleReviewDecisions)}
              onChange={(value) => onChange({
                ...form,
                sampleReviewDecisions: value === "ALL" ? [] : [value as GQL.AffiliateSampleReviewDecision],
              })}
              options={[
                { value: "ALL", label: t("ecommerce.affiliateWorkspace.policies.sampleReviewAllResults") },
                { value: GQL.AffiliateSampleReviewDecision.Approve, label: t("ecommerce.affiliateWorkspace.policies.sampleReviewApproveOnly") },
                { value: GQL.AffiliateSampleReviewDecision.Reject, label: t("ecommerce.affiliateWorkspace.policies.sampleReviewRejectOnly") },
              ]}
              disabled={saving}
            />
          ) : null}

          <label className="affiliate-policy-toggle-row">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => onChange({ ...form, enabled: event.target.checked })}
            />
            <span>
              <strong>{t("ecommerce.affiliateWorkspace.policies.enabledLabel")}</strong>
              <small>{t("ecommerce.affiliateWorkspace.policies.enabledHint")}</small>
            </span>
          </label>

          <label className="affiliate-policy-field">
            <span>{t("ecommerce.affiliateWorkspace.policies.reasonLabel")}</span>
            <textarea
              value={form.reason}
              onChange={(event) => onChange({ ...form, reason: event.target.value })}
              placeholder={t("ecommerce.affiliateWorkspace.policies.reasonPlaceholder")}
              rows={3}
            />
          </label>

          {supportsManualTag ? (
            <>
              <AffiliateChipMultiSelect
                label={t("ecommerce.affiliateWorkspace.policies.manualTagsLabel")}
                emptyLabel={t("ecommerce.affiliateWorkspace.policies.allManualTags")}
                options={manualTagOptions}
                selectedIds={form.manualTagIds}
                onChange={(manualTagIds) => onChange({ ...form, manualTagIds })}
              />
              <AffiliateChipMultiSelect
                label={t("ecommerce.affiliateWorkspace.policies.excludedManualTagsLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.exclusionHint")}
                emptyLabel={t("ecommerce.affiliateWorkspace.policies.noExcludedManualTags")}
                options={manualTagOptions}
                selectedIds={form.excludedManualTagIds}
                onChange={(excludedManualTagIds) => onChange({ ...form, excludedManualTagIds })}
              />
            </>
          ) : null}

          {supportsSampleTier ? (
            <>
              <AffiliateChipMultiSelect
                label={t("ecommerce.affiliateWorkspace.policies.sampleTiersLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.sampleTierHint")}
                emptyLabel={t("ecommerce.affiliateWorkspace.policies.allSampleTiers")}
                options={sampleTierOptions}
                selectedIds={form.sampleTiers}
                onChange={(sampleTiers) => onChange({ ...form, sampleTiers })}
              />
              <AffiliateChipMultiSelect
                label={t("ecommerce.affiliateWorkspace.policies.excludedSampleTiersLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.exclusionHint")}
                emptyLabel={t("ecommerce.affiliateWorkspace.policies.noExcludedSampleTiers")}
                options={sampleTierOptions}
                selectedIds={form.excludedSampleTiers}
                onChange={(excludedSampleTiers) => onChange({ ...form, excludedSampleTiers })}
              />
            </>
          ) : null}

          {supportsCampaign ? (
            <AffiliatePolicyMultiSelect
              label={t("ecommerce.affiliateWorkspace.policies.campaignsLabel")}
              allLabel={t("ecommerce.affiliateWorkspace.policies.allCampaigns")}
              options={campaignOptions}
              selectedIds={form.campaignIds}
              onChange={(campaignIds) => onChange({ ...form, campaignIds })}
            />
          ) : null}

          {supportsProduct ? (
            <label className="affiliate-policy-field">
              <span>{t("ecommerce.affiliateWorkspace.policies.productIdsLabel")}</span>
              <textarea
                value={form.productIdsText}
                onChange={(event) => onChange({ ...form, productIdsText: event.target.value })}
                placeholder={t("ecommerce.affiliateWorkspace.policies.productIdsPlaceholder")}
                rows={4}
              />
              <small>
                {parsePolicyIds(form.productIdsText).length === 0
                  ? t("ecommerce.affiliateWorkspace.policies.allProducts")
                  : t("ecommerce.affiliateWorkspace.policies.productIdsCount", {
                      count: parsePolicyIds(form.productIdsText).length,
                    })}
              </small>
            </label>
          ) : null}

          {supportsManualTag && !supportsCampaign && !supportsProduct ? (
            <div className="affiliate-policy-match-preview">
              <InfoIcon />
              <span>{t("ecommerce.affiliateWorkspace.policies.creatorTagOnlyHint")}</span>
            </div>
          ) : null}

          <div className="affiliate-policy-match-preview">
            <InfoIcon />
            <span>
              {policyFormMatchesAll(form)
                ? t("ecommerce.affiliateWorkspace.policies.allMatchPreview", {
                    action: policyActionLabel(t, form.action),
                  })
                : t("ecommerce.affiliateWorkspace.policies.filteredMatchPreview")}
            </span>
          </div>
        </div>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" type="button" onClick={onCancel} disabled={saving}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
          >
            {saving ? t("common.saving") : t("ecommerce.affiliateWorkspace.policies.savePolicy")}
          </TkButton>
        }
      />
    </>
  );
}

function AffiliatePolicyCard({
  policy,
  copiedPolicyId,
  manualTags,
  campaigns,
  busy,
  onCopyId,
  onEdit,
  onToggle,
  onDelete,
}: {
  policy: AffiliateApprovalPolicy;
  copiedPolicyId: string | null;
  manualTags: GQL.CreatorManualTag[];
  campaigns: GQL.AffiliateCampaign[];
  busy: boolean;
  onCopyId: (policyId: string) => void;
  onEdit: (policy: AffiliateApprovalPolicy) => void;
  onToggle: (policy: AffiliateApprovalPolicy) => void;
  onDelete: (policy: AffiliateApprovalPolicy) => void;
}) {
  const { t } = useTranslation();
  const conditionSummary = buildPolicyConditionSummary(t, policy, manualTags, campaigns);
  const matchesAll = isGlobalPolicy(policy);

  return (
    <article
      className={`affiliate-policy-card${policy.enabled ? "" : " affiliate-policy-card-disabled"}`}
    >
      <div className="affiliate-policy-card-head">
        <div>
          <span
            className={`affiliate-policy-status ${policy.enabled ? "affiliate-policy-status-enabled" : "affiliate-policy-status-disabled"}`}
          >
            {policy.enabled ? t("common.enabled") : t("common.disabled")}
          </span>
          {matchesAll ? (
            <span className="affiliate-policy-global-chip">
              {t("ecommerce.affiliateWorkspace.policies.appliesToAll")}
            </span>
          ) : null}
        </div>
        <button
          className={`affiliate-id-copy-btn${copiedPolicyId === policy.id ? " affiliate-id-copy-copied" : ""}`}
          type="button"
          onClick={() => onCopyId(policy.id)}
          title={t("ecommerce.affiliateWorkspace.policies.copyPolicySystemId")}
          aria-label={t("ecommerce.affiliateWorkspace.policies.copyPolicySystemId")}
        >
          {copiedPolicyId === policy.id ? <CheckIcon /> : <CopyIcon />}
          <span>{t("ecommerce.affiliateWorkspace.policies.copyPolicySystemId")}</span>
        </button>
      </div>

      <div className="affiliate-policy-match-copy">
        <strong>{conditionSummary.title}</strong>
        <span>{conditionSummary.description}</span>
      </div>

      {policy.reason ? (
        <p className="affiliate-policy-reason">{policy.reason}</p>
      ) : (
        <p className="affiliate-policy-reason affiliate-policy-reason-empty">
          {t("ecommerce.affiliateWorkspace.policies.noReason")}
        </p>
      )}

      <div className="affiliate-policy-meta-row">
        <span>
          {t("ecommerce.affiliateWorkspace.updatedAt", {
            time: formatPolicyTime(policy.updatedAt),
          })}
        </span>
      </div>

      <div className="affiliate-policy-card-actions">
        <TkButton
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => onEdit(policy)}
          disabled={busy}
        >
          {t("common.edit")}
        </TkButton>
        <TkButton
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => onToggle(policy)}
          disabled={busy}
        >
          {policy.enabled
            ? t("ecommerce.affiliateWorkspace.policies.disable")
            : t("ecommerce.affiliateWorkspace.policies.enable")}
        </TkButton>
        <TkButton
          variant="secondary"
          size="sm"
          className="affiliate-policy-delete"
          type="button"
          onClick={() => onDelete(policy)}
          disabled={busy}
        >
          {t("common.delete")}
        </TkButton>
      </div>
    </article>
  );
}

function AffiliatePolicyMultiSelect({
  label,
  allLabel,
  options,
  selectedIds,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: Array<{ id: string; label: string }>;
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}) {
  const { t } = useTranslation();
  const knownIds = new Set(options.map((option) => option.id));
  const unknownSelectedIds = selectedIds.filter((id) => !knownIds.has(id));

  function toggle(id: string) {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    );
  }

  return (
    <div className="affiliate-policy-field">
      <span>{label}</span>
      <div className="affiliate-policy-option-grid">
        {options.length === 0 ? (
          <div className="affiliate-policy-option-empty">
            {t("ecommerce.affiliateWorkspace.policies.noSelectableOptions")}
          </div>
        ) : (
          options.map((option) => (
            <button
              key={option.id}
              className={`affiliate-policy-option${selectedIds.includes(option.id) ? " affiliate-policy-option-selected" : ""}`}
              type="button"
              onClick={() => toggle(option.id)}
            >
              {option.label}
            </button>
          ))
        )}
      </div>
      <small>
        {selectedIds.length === 0
          ? allLabel
          : t("ecommerce.affiliateWorkspace.policies.selectedCount", {
              count: selectedIds.length,
            })}
      </small>
      {unknownSelectedIds.length > 0 ? (
        <small className="affiliate-policy-unknown-count">
          {t("ecommerce.affiliateWorkspace.policies.unknownSelectedCount", {
            count: unknownSelectedIds.length,
          })}
        </small>
      ) : null}
    </div>
  );
}

type AffiliatePolicyTranslate = ReturnType<typeof useTranslation>["t"];

function policyActionLabel(t: AffiliatePolicyTranslate, action: AffiliatePolicyAction): string {
  return t(`ecommerce.affiliateWorkspace.policyActions.${action}`, { defaultValue: action });
}

function policyActionDescription(
  t: AffiliatePolicyTranslate,
  action: AffiliatePolicyAction,
): string {
  return t(`ecommerce.affiliateWorkspace.policyActionDescriptions.${action}`, {
    defaultValue: policyActionLabel(t, action),
  });
}

export function policyToForm(policy: AffiliateApprovalPolicy): AffiliatePolicyFormState {
  return {
    id: policy.id,
    action: policy.action,
    enabled: policy.enabled,
    sampleReviewDecisions: [...(policy.sampleReviewDecisions ?? [])],
    reason: policy.reason ?? "",
    manualTagIds: [...policy.manualTagIds],
    excludedManualTagIds: [...policy.excludedManualTagIds],
    sampleTiers: [...policy.sampleTiers],
    excludedSampleTiers: [...policy.excludedSampleTiers],
    campaignIds: [...policy.campaignIds],
    productIdsText: policy.productIds.join("\n"),
  };
}

function parsePolicyIds(value: string): string[] {
  return [
    ...new Set(
      value
        .split(/[\s,;]+/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function policyFormMatchesAll(form: AffiliatePolicyFormState): boolean {
  return (
    sampleReviewDecisionSelection(form.sampleReviewDecisions) === "ALL" &&
    form.manualTagIds.length === 0 &&
    form.excludedManualTagIds.length === 0 &&
    form.sampleTiers.length === 0 &&
    form.excludedSampleTiers.length === 0 &&
    form.campaignIds.length === 0 &&
    parsePolicyIds(form.productIdsText).length === 0
  );
}

type AffiliatePolicyConditionArrays = Pick<
  AffiliateApprovalPolicy,
  | "manualTagIds"
  | "excludedManualTagIds"
  | "sampleTiers"
  | "excludedSampleTiers"
  | "campaignIds"
  | "productIds"
  | "sampleReviewDecisions"
>;

export function isGlobalPolicy(policy: AffiliatePolicyConditionArrays): boolean {
  return (
    sampleReviewDecisionSelection(policy.sampleReviewDecisions) === "ALL" &&
    policy.manualTagIds.length === 0 &&
    policy.excludedManualTagIds.length === 0 &&
    policy.sampleTiers.length === 0 &&
    policy.excludedSampleTiers.length === 0 &&
    policy.campaignIds.length === 0 &&
    policy.productIds.length === 0
  );
}

export function buildPolicyConditionSummary(
  t: AffiliatePolicyTranslate,
  policy: AffiliateApprovalPolicy,
  manualTags: GQL.CreatorManualTag[],
  campaigns: GQL.AffiliateCampaign[],
): { title: string; description: string } {
  if (isGlobalPolicy(policy)) {
    return {
      title: t("ecommerce.affiliateWorkspace.policies.appliesToAll"),
      description: t("ecommerce.affiliateWorkspace.policies.appliesToAllDescription"),
    };
  }

  const pieces: string[] = [];
  if (sampleReviewDecisionSelection(policy.sampleReviewDecisions) !== "ALL") {
    pieces.push(t(`ecommerce.affiliateWorkspace.policies.${
      policy.sampleReviewDecisions.includes(GQL.AffiliateSampleReviewDecision.Approve)
        ? "sampleReviewApproveOnly"
        : "sampleReviewRejectOnly"
    }`));
  }
  const manualTagLabels = manualTags.map((tag) => ({ id: tag.id, label: tag.name }));
  const sampleTierLabels = CREATOR_SAMPLE_TIER_ORDER.map((tier) => ({
    id: tier as string,
    label: creatorSampleTierLabel(t, tier),
  }));
  if (policy.manualTagIds.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.manualTagSummary", {
        value: summarizeKnownNames(policy.manualTagIds, manualTagLabels, t),
      }),
    );
  }
  if (policy.excludedManualTagIds.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.excludedManualTagSummary", {
        value: summarizeKnownNames(policy.excludedManualTagIds, manualTagLabels, t),
      }),
    );
  }
  if (policy.sampleTiers.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.sampleTierSummary", {
        value: summarizeKnownNames(policy.sampleTiers, sampleTierLabels, t),
      }),
    );
  }
  if (policy.excludedSampleTiers.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.excludedSampleTierSummary", {
        value: summarizeKnownNames(policy.excludedSampleTiers, sampleTierLabels, t),
      }),
    );
  }
  if (policy.campaignIds.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.campaignSummary", {
        value: summarizeKnownNames(
          policy.campaignIds,
          campaigns.map((campaign) => ({ id: campaign.id, label: campaign.name })),
          t,
        ),
      }),
    );
  }
  if (policy.productIds.length > 0) {
    pieces.push(
      t("ecommerce.affiliateWorkspace.policies.productSummary", {
        count: policy.productIds.length,
      }),
    );
  }

  return {
    title: pieces.join(" · "),
    description: t("ecommerce.affiliateWorkspace.policies.filteredMatchDescription"),
  };
}

/** Both selected decisions are semantically equivalent to the legacy wildcard. */
function sampleReviewDecisionSelection(
  decisions: readonly GQL.AffiliateSampleReviewDecision[] | null | undefined,
): GQL.AffiliateSampleReviewDecision | "ALL" {
  const unique = new Set(decisions ?? []);
  return unique.size === 1 ? [...unique][0]! : "ALL";
}

function summarizeKnownNames(
  ids: string[],
  options: Array<{ id: string; label: string }>,
  t: AffiliatePolicyTranslate,
): string {
  const optionMap = new Map(options.map((option) => [option.id, option.label]));
  const knownNames = ids
    .map((id) => optionMap.get(id))
    .filter((name): name is string => Boolean(name));
  const unknownCount = ids.length - knownNames.length;
  const names = knownNames.slice(0, 2);
  if (unknownCount > 0) {
    names.push(t("ecommerce.affiliateWorkspace.policies.unknownSummary", { count: unknownCount }));
  }
  if (knownNames.length > 2) {
    names.push(
      t("ecommerce.affiliateWorkspace.policies.moreSummary", { count: knownNames.length - 2 }),
    );
  }
  return names.join(", ");
}

function formatPolicyTime(value: string): string {
  return formatLocalizedDateTime(value, panelI18n.language, undefined, value);
}
