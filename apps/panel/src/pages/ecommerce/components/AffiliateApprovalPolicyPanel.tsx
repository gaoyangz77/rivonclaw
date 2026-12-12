import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChipSelect,
  TkChoiceSelect,
  TkCluster,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkFormStack,
  TkIconButton,
  TkLoadingState,
  TkMenu,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSwitch,
  TkSwitchControl,
  TkTableFrame,
  TkText,
  TkTextArea,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { CopyIcon, RefreshIcon } from "../../../components/icons.js";
import {
  AFFILIATE_APPROVAL_POLICIES_QUERY,
  AFFILIATE_POLICY_CONTEXT_QUERY,
  CREATOR_MANUAL_TAGS_QUERY,
  DELETE_AFFILIATE_APPROVAL_POLICY_MUTATION,
  WRITE_AFFILIATE_APPROVAL_POLICY_MUTATION,
} from "../../../api/shops-queries.js";
import { CREATOR_SAMPLE_TIER_ORDER, creatorSampleTierLabel } from "../affiliate-creator-tiers.js";
import { affiliateChipSelectText } from "./affiliateChipSelectText.js";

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
  // The id of the rule waiting for the delete confirmation, read against the current list.
  const [policyIdToDelete, setPolicyIdToDelete] = useState<string | null>(null);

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
        };
      }),
    [policies, t],
  );
  const hasRecommendedGlobalPolicies = actionPolicySummaries.every((summary) =>
    summary.policies.some((policy) => policy.enabled && isGlobalPolicy(policy)),
  );

  function openCreate(action: AffiliatePolicyAction = AFFILIATE_POLICY_ACTIONS[0]) {
    setForm({
      ...EMPTY_POLICY_FORM,
      action,
      reason: t("ecommerce.affiliateWorkspace.policies.defaultReason"),
    });
    setModalOpen(true);
  }

  function openEdit(policyId: string) {
    const policy = policies.find((item) => item.id === policyId);
    if (!policy) return;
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

  async function togglePolicy(policyId: string) {
    const policy = policies.find((item) => item.id === policyId);
    if (!policy) return;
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
    if (!policyIdToDelete) return;
    try {
      const result = await deletePolicy({ variables: { id: policyIdToDelete } });
      if (!result.data?.deleteAffiliateApprovalPolicy) {
        throw new Error(t("ecommerce.affiliateWorkspace.policies.deleteNotFound"));
      }
      showToast(t("ecommerce.affiliateWorkspace.policies.deleteSuccess"), "success");
      await refetchPolicies();
      setPolicyIdToDelete(null);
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
      showToast(t("ecommerce.affiliateWorkspace.debugIdCopied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateWorkspace.copyFailed"), "error");
    }
  }

  const busy = savingPolicy || deletingPolicy;
  const policiesKey = "ecommerce.affiliateWorkspace.policies";

  return (
    <TkPanel as="section" padding="none" clip>
      <TkPanelHeader
        headingLevel={2}
        title={t("ecommerce.affiliateTeam.globalApprovalPolicies", {
          defaultValue: "Account-wide approval policies",
        })}
        description={t("ecommerce.affiliateTeam.globalApprovalPoliciesHint", {
          defaultValue:
            "Applies to every Affiliate shop under this seller account. SEND_MESSAGE rules review the exact draft before provider delivery.",
        })}
        actions={
          <>
            <TkIconButton
              size="sm"
              label={t(`${policiesKey}.refresh`)}
              loading={policiesLoading}
              disabled={policiesLoading}
              onClick={() => void refetchPolicies()}
            >
              <RefreshIcon />
            </TkIconButton>
            <TkButton
              size="sm"
              onClick={() => void createRecommendedPolicies()}
              disabled={savingPolicy || hasRecommendedGlobalPolicies}
            >
              {t(`${policiesKey}.applyRecommended`)}
            </TkButton>
            <TkButton variant="primary" size="sm" onClick={() => openCreate()}>
              {t(`${policiesKey}.createTitle`)}
            </TkButton>
          </>
        }
      />
      <TkPanelBody>
        <TkText as="p" tone="muted" measure>
          {hasRecommendedGlobalPolicies
            ? t(`${policiesKey}.recommendedReady`)
            : t(`${policiesKey}.recommendedHint`)}
        </TkText>
      </TkPanelBody>
      {policiesLoading && policies.length === 0 ? (
        <TkPanelBody>
          <TkLoadingState size="inline" label={t("common.loading")} />
        </TkPanelBody>
      ) : policies.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState title={t(`${policiesKey}.empty`)} />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded">
          <table className="affiliate-wide-table">
            <thead>
              <tr>
                <th>{t(`${policiesKey}.actionLabel`)}</th>
                <th>{t(`${policiesKey}.conditionsColumn`)}</th>
                <th className="tk-v1-table-cell-shrink">{t(`${policiesKey}.approvalColumn`)}</th>
                <th className="tk-v1-table-cell-shrink">{t(`${policiesKey}.enabledLabel`)}</th>
                <th className="tk-v1-table-cell-end">{t(`${policiesKey}.rowActions`)}</th>
              </tr>
            </thead>
            <tbody>
              {actionPolicySummaries.map((summary) => {
                // The action and whether it needs approval hold for every rule of the action.
                const actionCell = (
                  <>
                    <TkHoverTip as="div" onlyWhenClipped className="tk-v1-table-record-name" label={summary.label}>
                      {summary.label}
                    </TkHoverTip>
                    <TkText as="div" tone="muted">
                      {summary.description}
                    </TkText>
                  </>
                );
                const approvalBadge =
                  summary.enabledCount > 0 ? (
                    <TkBadge tone="warning">{t(`${policiesKey}.approvalRequired`)}</TkBadge>
                  ) : (
                    <TkBadge tone="success">{t(`${policiesKey}.autoExecute`)}</TkBadge>
                  );
                if (summary.policies.length === 0) {
                  return (
                    <tr key={summary.action}>
                      <td>{actionCell}</td>
                      <td>
                        <TkText tone="muted">{t(`${policiesKey}.noPolicyForAction`)}</TkText>
                      </td>
                      <td className="tk-v1-table-cell-shrink">{approvalBadge}</td>
                      <td className="tk-v1-table-cell-shrink" />
                      <td className="tk-v1-table-cell-end">
                        <TkButton size="sm" onClick={() => openCreate(summary.action)}>
                          {t(`${policiesKey}.createTitle`)}
                        </TkButton>
                      </td>
                    </tr>
                  );
                }
                const rowSpan = summary.policies.length;
                return summary.policies.map((policy, index) => {
                  const conditions = buildPolicyConditionSummary(t, policy, manualTags, campaigns);
                  return (
                    <tr key={policy.id}>
                      {index === 0 && <td rowSpan={rowSpan}>{actionCell}</td>}
                      <td>
                        <TkHoverTip as="div" onlyWhenClipped className="tk-v1-table-record-name" label={conditions.title}>
                          {conditions.title}
                        </TkHoverTip>
                        <TkText as="div" tone="muted">
                          {policy.reason || t(`${policiesKey}.noReason`)}
                        </TkText>
                      </td>
                      {index === 0 && (
                        <td className="tk-v1-table-cell-shrink" rowSpan={rowSpan}>
                          {approvalBadge}
                        </td>
                      )}
                      <td className="tk-v1-table-cell-shrink">
                        <TkSwitchControl
                          label={t(`${policiesKey}.enabledLabel`)}
                          checked={policy.enabled}
                          disabled={busy}
                          onChange={() => void togglePolicy(policy.id)}
                        />
                      </td>
                      <td className="tk-v1-table-cell-end">
                        <TkCluster justify="end">
                          <TkButton size="sm" disabled={busy} onClick={() => openEdit(policy.id)}>
                            {t("common.edit")}
                          </TkButton>
                          <TkMenu
                            label={t(`${policiesKey}.moreActions`)}
                            triggerLabel="…"
                            triggerAriaLabel={t(`${policiesKey}.moreActions`)}
                            triggerVariant="ghost"
                            triggerSize="sm"
                            placement="bottom-end"
                            items={[
                              {
                                id: "copy-id",
                                label: t(`${policiesKey}.copyPolicySystemId`),
                                leadingIcon: <CopyIcon />,
                                onSelect: () => void copyPolicyId(policy.id),
                              },
                              { type: "separator", id: "before-delete" },
                              {
                                id: "delete",
                                label: t("common.delete"),
                                tone: "danger",
                                disabled: busy,
                                onSelect: () => setPolicyIdToDelete(policy.id),
                              },
                            ]}
                          />
                        </TkCluster>
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </TkTableFrame>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={form.id ? t(`${policiesKey}.editTitle`) : t(`${policiesKey}.createTitle`)}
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
        isOpen={policyIdToDelete !== null}
        onCancel={() => setPolicyIdToDelete(null)}
        onConfirm={() => void confirmDeletePolicy()}
        title={t(`${policiesKey}.deleteTitle`)}
        message={t(`${policiesKey}.deleteConfirm`)}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
      />
    </TkPanel>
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
      <TkModalBody scroll>
        <TkFormStack>
          <TkChoiceSelect
            label={t("ecommerce.affiliateWorkspace.policies.actionLabel")}
            hint={policyActionDescription(t, form.action)}
            width="md"
            value={form.action}
            onChange={(value) => {
              const action = value as AffiliatePolicyAction;
              // Drop conditions the selected action cannot express; the backend
              // rejects them and a silently retained value would look applied.
              onChange({
                ...form,
                action,
                sampleReviewDecisions:
                  action === GQL.ActionProposalType.ReviewSampleApplication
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
                productIdsText: AFFILIATE_POLICY_SUPPORTS_PRODUCT[action]
                  ? form.productIdsText
                  : "",
              });
            }}
            options={actionOptions}
          />

          {form.action === GQL.ActionProposalType.ReviewSampleApplication ? (
            <TkChoiceSelect
              label={t("ecommerce.affiliateWorkspace.policies.sampleReviewDecisionsLabel")}
              hint={t("ecommerce.affiliateWorkspace.policies.sampleReviewDecisionsHint")}
              width="md"
              value={sampleReviewDecisionSelection(form.sampleReviewDecisions)}
              onChange={(value) =>
                onChange({
                  ...form,
                  sampleReviewDecisions:
                    value === "ALL" ? [] : [value as GQL.AffiliateSampleReviewDecision],
                })
              }
              options={[
                {
                  value: "ALL",
                  label: t("ecommerce.affiliateWorkspace.policies.sampleReviewAllResults"),
                },
                {
                  value: GQL.AffiliateSampleReviewDecision.Approve,
                  label: t("ecommerce.affiliateWorkspace.policies.sampleReviewApproveOnly"),
                },
                {
                  value: GQL.AffiliateSampleReviewDecision.Reject,
                  label: t("ecommerce.affiliateWorkspace.policies.sampleReviewRejectOnly"),
                },
              ]}
              disabled={saving}
            />
          ) : null}

          <TkSwitch
            label={t("ecommerce.affiliateWorkspace.policies.enabledLabel")}
            description={t("ecommerce.affiliateWorkspace.policies.enabledHint")}
            checked={form.enabled}
            onChange={(enabled) => onChange({ ...form, enabled })}
          />

          <TkTextArea
            label={t("ecommerce.affiliateWorkspace.policies.reasonLabel")}
            value={form.reason}
            onChange={(event) => onChange({ ...form, reason: event.target.value })}
            placeholder={t("ecommerce.affiliateWorkspace.policies.reasonPlaceholder")}
            size="sm"
            rows={3}
          />

          {supportsManualTag ? (
            <>
              <TkChipSelect
                label={t("ecommerce.affiliateWorkspace.policies.manualTagsLabel")}
                options={manualTagOptions}
                selectedIds={form.manualTagIds}
                {...affiliateChipSelectText(t, {
                  options: manualTagOptions,
                  selectedIds: form.manualTagIds,
                  noneSelectedLabel: t("ecommerce.affiliateWorkspace.policies.allManualTags"),
                })}
                onChange={(manualTagIds) => onChange({ ...form, manualTagIds })}
              />
              <TkChipSelect
                label={t("ecommerce.affiliateWorkspace.policies.excludedManualTagsLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.exclusionHint")}
                options={manualTagOptions}
                selectedIds={form.excludedManualTagIds}
                {...affiliateChipSelectText(t, {
                  options: manualTagOptions,
                  selectedIds: form.excludedManualTagIds,
                  noneSelectedLabel: t(
                    "ecommerce.affiliateWorkspace.policies.noExcludedManualTags",
                  ),
                })}
                onChange={(excludedManualTagIds) => onChange({ ...form, excludedManualTagIds })}
              />
            </>
          ) : null}

          {supportsSampleTier ? (
            <>
              <TkChipSelect
                label={t("ecommerce.affiliateWorkspace.policies.sampleTiersLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.sampleTierHint")}
                options={sampleTierOptions}
                selectedIds={form.sampleTiers}
                {...affiliateChipSelectText(t, {
                  options: sampleTierOptions,
                  selectedIds: form.sampleTiers,
                  noneSelectedLabel: t("ecommerce.affiliateWorkspace.policies.allSampleTiers"),
                })}
                onChange={(sampleTiers) => onChange({ ...form, sampleTiers })}
              />
              <TkChipSelect
                label={t("ecommerce.affiliateWorkspace.policies.excludedSampleTiersLabel")}
                hint={t("ecommerce.affiliateWorkspace.policies.exclusionHint")}
                options={sampleTierOptions}
                selectedIds={form.excludedSampleTiers}
                {...affiliateChipSelectText(t, {
                  options: sampleTierOptions,
                  selectedIds: form.excludedSampleTiers,
                  noneSelectedLabel: t(
                    "ecommerce.affiliateWorkspace.policies.noExcludedSampleTiers",
                  ),
                })}
                onChange={(excludedSampleTiers) => onChange({ ...form, excludedSampleTiers })}
              />
            </>
          ) : null}

          {supportsCampaign ? (
            <TkChipSelect
              label={t("ecommerce.affiliateWorkspace.policies.campaignsLabel")}
              options={campaignOptions}
              selectedIds={form.campaignIds}
              {...affiliateChipSelectText(t, {
                options: campaignOptions,
                selectedIds: form.campaignIds,
                noneSelectedLabel: t("ecommerce.affiliateWorkspace.policies.allCampaigns"),
              })}
              onChange={(campaignIds) => onChange({ ...form, campaignIds })}
            />
          ) : null}

          {supportsProduct ? (
            <TkTextArea
              label={t("ecommerce.affiliateWorkspace.policies.productIdsLabel")}
              hint={
                parsePolicyIds(form.productIdsText).length === 0
                  ? t("ecommerce.affiliateWorkspace.policies.allProducts")
                  : t("ecommerce.affiliateWorkspace.policies.productIdsCount", {
                      count: parsePolicyIds(form.productIdsText).length,
                    })
              }
              value={form.productIdsText}
              onChange={(event) => onChange({ ...form, productIdsText: event.target.value })}
              placeholder={t("ecommerce.affiliateWorkspace.policies.productIdsPlaceholder")}
              rows={4}
            />
          ) : null}

          {supportsManualTag && !supportsCampaign && !supportsProduct ? (
            <TkAlert tone="info">
              {t("ecommerce.affiliateWorkspace.policies.creatorTagOnlyHint")}
            </TkAlert>
          ) : null}

          <TkAlert tone="info">
            {policyFormMatchesAll(form)
              ? t("ecommerce.affiliateWorkspace.policies.allMatchPreview", {
                  action: policyActionLabel(t, form.action),
                })
              : t("ecommerce.affiliateWorkspace.policies.filteredMatchPreview")}
          </TkAlert>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" type="button" onClick={onCancel} disabled={saving}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" type="button" onClick={() => void onSave()} disabled={saving}>
            {saving ? t("common.saving") : t("ecommerce.affiliateWorkspace.policies.savePolicy")}
          </TkButton>
        }
      />
    </>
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
    pieces.push(
      t(
        `ecommerce.affiliateWorkspace.policies.${
          policy.sampleReviewDecisions.includes(GQL.AffiliateSampleReviewDecision.Approve)
            ? "sampleReviewApproveOnly"
            : "sampleReviewRejectOnly"
        }`,
      ),
    );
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
