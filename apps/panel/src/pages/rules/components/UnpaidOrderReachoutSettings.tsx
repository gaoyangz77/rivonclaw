import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { FlaskConical, Info } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import type { Shop } from "@rivonclaw/core/models";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkCluster,
  TkDisclosure,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkIconTile,
  TkInset,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalPanes,
  TkNoticeBody,
  TkPrivate,
  TkSegmentedMeter,
  TkSelectableList,
  TkSelectableListItem,
  TkSwitch,
  TkSwitchControl,
  TkText,
  TkTextArea,
  tkTextRole,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  APPLY_UNPAID_CONFIG_VARIANT,
  ARCHIVE_UNPAID_CONFIG_EXPERIMENT,
  CREATE_UNPAID_CONFIG_EXPERIMENT,
  GET_UNPAID_EVALUATION,
  START_UNPAID_CONFIG_EXPERIMENT,
  STOP_UNPAID_CONFIG_EXPERIMENT,
  UPDATE_UNPAID_CONFIG_EXPERIMENT,
  UPDATE_UNPAID_REACHOUT_SETTINGS,
} from "../../../api/unpaid-experiment-queries.js";
import type { UnpaidReachoutStageDraft } from "../hooks/useUnpaidReachoutDraft.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import { PlanFeatureNotice } from "../../../components/billing/PlanNotices.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";

const TOKENS = ["{{order_id}}", "{{product_count}}", "{{shop_name}}"] as const;
const MAX_VARIANTS = 20;

type DisplayStatus = "DRAFT" | "RUNNING" | "STOPPED_MATURING" | "FINAL" | "ARCHIVED";

interface ExperimentStage extends GQL.UnpaidOrderReachoutStage {}

interface ExperimentVariant extends Omit<GQL.CsUnpaidOrderConfigVariantView, "stages"> {
  stages: ExperimentStage[];
}

interface ConfigExperiment extends Omit<
  GQL.CsUnpaidOrderConfigExperimentView,
  "displayStatus" | "startedAt" | "stoppedAt" | "resultsFinalAt" | "variants"
> {
  displayStatus: DisplayStatus;
  startedAt?: string | null;
  stoppedAt?: string | null;
  resultsFinalAt?: string | null;
  variants: ExperimentVariant[];
}

interface EvaluationView extends Omit<
  GQL.CsUnpaidOrderEvaluationView,
  "stages" | "holdout" | "config" | "locks"
> {
  stages: ExperimentStage[];
  holdout: {
    enabled: boolean;
    holdoutPercent: number;
    experiment?: {
      id: string;
      displayStatus: DisplayStatus;
      version: number;
      startedAt?: string | null;
    } | null;
  };
  config: {
    runningExperiment?: ConfigExperiment | null;
    draftExperiment?: ConfigExperiment | null;
    recentExperiments: ConfigExperiment[];
  };
  locks: {
    canEditBaseStages: boolean;
    canStartConfigExperiment: boolean;
    reason?: string | null;
  };
}

interface EvaluationQueryData {
  ecommerceGetCSUnpaidOrderEvaluation: EvaluationView;
}
interface ExperimentMutationData {
  ecommerceCreateCSUnpaidOrderConfigExperimentDraft?: ConfigExperiment;
  ecommerceUpdateCSUnpaidOrderConfigExperimentDraft?: ConfigExperiment;
  ecommerceStartCSUnpaidOrderConfigExperiment?: ConfigExperiment;
}

export interface UnpaidExperimentVariantDraft {
  variantKey: string;
  label: string;
  percentage: string;
  stages: UnpaidReachoutStageDraft[];
}

type VariantDraft = UnpaidExperimentVariantDraft;

interface Props {
  shop: Shop;
  enabled: boolean;
  stages: UnpaidReachoutStageDraft[];
  evaluationEnabled: boolean;
  holdoutPercent: string;
  onEnabledChange: (value: boolean) => void;
  onStagesChange: (value: UnpaidReachoutStageDraft[]) => void;
  onEvaluationEnabledChange: (value: boolean) => void;
  onHoldoutPercentChange: (value: string) => void;
}

function humanDelay(minutes: number, language: string): string {
  if (!Number.isFinite(minutes)) return "";
  if (minutes < 60) return language.startsWith("zh") ? `${minutes} 分钟` : `${minutes} min`;
  if (minutes % 1440 === 0)
    return language.startsWith("zh") ? `${minutes / 1440} 天` : `${minutes / 1440}d`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return language.startsWith("zh") ? `${hours} 小时` : `${hours}h`;
}

interface ComparableStage {
  id?: string | null;
  enabled: boolean;
  delayMinutes: string | number;
  messageTemplate: string;
}

function toDraftStages(stages: ReadonlyArray<ComparableStage>): UnpaidReachoutStageDraft[] {
  return stages.map((stage) => ({
    id: stage.id ?? undefined,
    enabled: stage.enabled,
    delayMinutes: String(stage.delayMinutes),
    messageTemplate: stage.messageTemplate,
  }));
}

export function toUnpaidReachoutStageInput(
  stage: ComparableStage,
): GQL.UnpaidOrderReachoutStageInput {
  return {
    id: stage.id ?? undefined,
    enabled: stage.enabled,
    delayMinutes: Number(stage.delayMinutes),
    messageTemplate: stage.messageTemplate,
  };
}

export function serializeUnpaidReachoutStages(stages: ReadonlyArray<ComparableStage>): string {
  return JSON.stringify(
    stages.map((stage) => ({
      id: stage.id ?? null,
      enabled: stage.enabled,
      delayMinutes: Number(stage.delayMinutes),
      messageTemplate: stage.messageTemplate,
    })),
  );
}

export function isUnpaidSettingsVersionConflict(error: unknown): boolean {
  return (
    error instanceof Error &&
    /The (holdout|configuration) experiment changed; refresh before saving/.test(error.message)
  );
}

function toVariantDrafts(experiment: ConfigExperiment): VariantDraft[] {
  return experiment.variants.map((variant) => ({
    variantKey: variant.variantKey,
    label: variant.label,
    percentage: String(variant.percentage),
    stages: toDraftStages(variant.stages),
  }));
}

export function bindProductionVariant(
  variants: VariantDraft[],
  productionStages: ReadonlyArray<ComparableStage>,
): VariantDraft[] {
  return variants.map((variant) =>
    variant.variantKey === "A" ? { ...variant, stages: toDraftStages(productionStages) } : variant,
  );
}

export function rebalanceUnpaidExperimentVariants(variants: VariantDraft[]): VariantDraft[] {
  const basis = Math.floor(10000 / variants.length);
  let remaining = 10000;
  return variants.map((variant, index) => {
    const value = index === variants.length - 1 ? remaining : basis;
    remaining -= value;
    return { ...variant, percentage: (value / 100).toFixed(2).replace(/\.00$/, "") };
  });
}

function nextVariantKey(variants: VariantDraft[]): string {
  const used = new Set(variants.map((variant) => variant.variantKey));
  for (let code = 65; code <= 84; code += 1) {
    const key = String.fromCharCode(code);
    if (!used.has(key)) return key;
  }
  return `V${variants.length + 1}`;
}

export function validateUnpaidExperimentVariants(variants: VariantDraft[]): Map<string, string[]> {
  const errors = new Map<string, string[]>();
  const hashes = new Map<string, string>();
  for (const variant of variants) {
    const item: string[] = [];
    const percentage = Number(variant.percentage);
    if (!variant.label.trim()) item.push("name");
    if (!Number.isFinite(percentage) || percentage < 1) item.push("weight");
    if (variant.stages.length < 1 || variant.stages.length > 3) item.push("stages");
    const delays = variant.stages
      .filter((stage) => stage.enabled)
      .map((stage) => Number(stage.delayMinutes));
    if (!delays.length) item.push("enabledStage");
    if (
      delays.some((delay) => !Number.isInteger(delay) || delay < 1 || delay > 2879) ||
      new Set(delays).size !== delays.length
    )
      item.push("delay");
    if (variant.stages.some((stage) => !stage.messageTemplate.trim())) item.push("template");
    const normalized = variant.stages
      .map((stage) => ({
        enabled: stage.enabled,
        delayMinutes: Number(stage.delayMinutes),
        messageTemplate: stage.messageTemplate.trim(),
      }))
      .sort((a, b) => a.delayMinutes - b.delayMinutes);
    const hash = JSON.stringify(normalized);
    const duplicate = hashes.get(hash);
    if (duplicate) {
      item.push("duplicate");
      errors.set(duplicate, [...(errors.get(duplicate) ?? []), "duplicate"]);
    } else hashes.set(hash, variant.variantKey);
    errors.set(variant.variantKey, item);
  }
  if (variants.length < 2 || variants.length > MAX_VARIANTS)
    errors.set("$experiment", ["variantCount"]);
  if (
    variants[0]?.variantKey !== "A" ||
    variants.filter((variant) => variant.variantKey === "A").length !== 1
  )
    errors.set("$production", ["productionVariant"]);
  const total = variants.reduce((sum, variant) => sum + Number(variant.percentage || 0), 0);
  if (Math.abs(total - 100) > 0.001) errors.set("$weights", ["weightTotal"]);
  return errors;
}

export function UnpaidOrderReachoutSettings({
  shop,
  enabled,
  stages,
  evaluationEnabled,
  holdoutPercent,
  onEnabledChange,
  onStagesChange,
  onEvaluationEnabledChange,
  onHoldoutPercentChange,
}: Props) {
  const { t, i18n } = useTranslation();
  const planLocked = usePlanFeature(GQL.PlanFeature.AbandonedCartFollowUp).state === "missing";
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const shopLabel = shopDisplayLabel(shop);
  const query = useQuery<EvaluationQueryData>(GET_UNPAID_EVALUATION, {
    variables: { shopId: shop.id },
    fetchPolicy: "cache-and-network",
  });
  const [updateSettings, updateState] = useMutation(UPDATE_UNPAID_REACHOUT_SETTINGS);
  const [createDraft] = useMutation<ExperimentMutationData>(CREATE_UNPAID_CONFIG_EXPERIMENT);
  const [updateDraft] = useMutation<ExperimentMutationData>(UPDATE_UNPAID_CONFIG_EXPERIMENT);
  const [archiveDraft] = useMutation(ARCHIVE_UNPAID_CONFIG_EXPERIMENT);
  const [startDraft] = useMutation<ExperimentMutationData>(START_UNPAID_CONFIG_EXPERIMENT);
  const [stopExperiment] = useMutation(STOP_UNPAID_CONFIG_EXPERIMENT);
  const [applyVariant] = useMutation(APPLY_UNPAID_CONFIG_VARIANT);
  const evaluation = query.data?.ecommerceGetCSUnpaidOrderEvaluation;
  const running = evaluation?.config.runningExperiment ?? null;
  const serverDraft = evaluation?.config.draftExperiment ?? null;
  const latestStopped =
    evaluation?.config.recentExperiments.find(
      (experiment) => experiment.displayStatus !== "ARCHIVED",
    ) ?? null;
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [selectedVariantKey, setSelectedVariantKey] = useState("A");
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [workspaceExperimentId, setWorkspaceExperimentId] = useState<string | null>(null);
  const [workspaceMode, setWorkspaceMode] = useState<"DRAFT" | "RUNNING" | "HISTORY">("DRAFT");
  const [workspaceDirty, setWorkspaceDirty] = useState(false);
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const [closePrompt, setClosePrompt] = useState(false);
  // The evaluation section opens by itself once there is something in it (a control group, a
  // running experiment or a saved draft); the seller can still fold it.
  const evaluationHasContent = evaluationEnabled || !!running || !!serverDraft;
  const [evaluationOpen, setEvaluationOpen] = useState(evaluationHasContent);
  useEffect(() => {
    if (evaluationHasContent) setEvaluationOpen(true);
  }, [evaluationHasContent]);
  const hydratedShopRef = useRef<string | null>(null);
  const shopStages = shop.services?.customerService?.unpaidOrderReachoutStages ?? [];
  const shopEnabled = shop.services?.customerService?.unpaidOrderReachoutEnabled ?? false;
  const shopEvaluationEnabled =
    shop.services?.customerService?.unpaidOrderReachoutExperiment?.enabled ?? false;
  const shopHoldout =
    shop.services?.customerService?.unpaidOrderReachoutExperiment?.holdoutPercent ?? 5;
  const savedStages = evaluation?.stages ?? shopStages;
  const savedEnabled = evaluation?.reachoutEnabled ?? shopEnabled;
  const savedEvaluationEnabled = evaluation?.holdout.enabled ?? shopEvaluationEnabled;
  const savedHoldout = evaluation?.holdout.holdoutPercent ?? shopHoldout;
  const settingsDirty =
    enabled !== savedEnabled ||
    evaluationEnabled !== savedEvaluationEnabled ||
    holdoutPercent.trim() !== String(savedHoldout) ||
    serializeUnpaidReachoutStages(stages) !== serializeUnpaidReachoutStages(savedStages);
  const enabledStages = stages.filter((stage) => stage.enabled);
  const earliestDelay = enabledStages.length
    ? Math.min(...enabledStages.map((stage) => Number(stage.delayMinutes)))
    : null;
  const workspaceVariants = useMemo(
    () => (workspaceMode === "DRAFT" ? bindProductionVariant(variants, stages) : variants),
    [variants, stages, workspaceMode],
  );
  const errors = useMemo(
    () =>
      workspaceMode === "DRAFT"
        ? validateUnpaidExperimentVariants(workspaceVariants)
        : new Map<string, string[]>(),
    [workspaceVariants, workspaceMode],
  );
  const workspaceValid = [...errors.values()].every((items) => items.length === 0);
  const selectedVariant =
    workspaceVariants.find((variant) => variant.variantKey === selectedVariantKey) ??
    workspaceVariants[0];
  const selectedIsProduction = selectedVariant?.variantKey === "A";
  const experimentActionDisabled =
    settingsDirty ||
    (!evaluation && query.loading) ||
    (!running && !serverDraft && evaluation?.locks.canStartConfigExperiment === false);

  useEffect(() => {
    if (!evaluation || hydratedShopRef.current === shop.id) return;
    const draftStillMatchesShop =
      enabled === shopEnabled &&
      evaluationEnabled === shopEvaluationEnabled &&
      holdoutPercent.trim() === String(shopHoldout) &&
      serializeUnpaidReachoutStages(stages) === serializeUnpaidReachoutStages(shopStages);
    hydratedShopRef.current = shop.id;
    if (draftStillMatchesShop) applyAuthoritativeDraft(evaluation);
  }, [shop.id, evaluation]);

  useEffect(() => {
    if (!workspaceOpen || workspaceDirty) return;
    const source = workspaceMode === "RUNNING" ? running : serverDraft;
    if (source) {
      setVariants(
        workspaceMode === "DRAFT"
          ? bindProductionVariant(toVariantDrafts(source), stages)
          : toVariantDrafts(source),
      );
      setWorkspaceExperimentId(source.id);
      setSelectedVariantKey(source.variants[0]?.variantKey ?? "A");
    }
  }, [workspaceOpen, workspaceDirty, workspaceMode, running?.id, serverDraft?.id]);

  function applyAuthoritativeDraft(view: EvaluationView) {
    onEnabledChange(view.reachoutEnabled);
    onStagesChange(toDraftStages(view.stages));
    onEvaluationEnabledChange(view.holdout.enabled);
    onHoldoutPercentChange(String(view.holdout.holdoutPercent));
  }

  function acceptAuthoritative(view: EvaluationView) {
    query.updateQuery(() => ({
      ecommerceGetCSUnpaidOrderEvaluation: view,
    }));
    applyAuthoritativeDraft(view);
  }

  function updateStage(index: number, patch: Partial<UnpaidReachoutStageDraft>) {
    onStagesChange(
      stages.map((stage, itemIndex) => (itemIndex === index ? { ...stage, ...patch } : stage)),
    );
  }

  function openWorkspace(
    source?: ConfigExperiment | null,
    mode: "DRAFT" | "RUNNING" | "HISTORY" = "DRAFT",
  ) {
    if (source) {
      setVariants(
        mode === "DRAFT"
          ? bindProductionVariant(toVariantDrafts(source), stages)
          : toVariantDrafts(source),
      );
      setWorkspaceExperimentId(source.id);
      setSelectedVariantKey(source.variants[0]?.variantKey ?? "A");
    } else {
      const base = stages.map((stage) => ({ ...stage }));
      setVariants([
        { variantKey: "A", label: "A", percentage: "50", stages: base },
        { variantKey: "B", label: "B", percentage: "50", stages: [] },
      ]);
      setWorkspaceExperimentId(null);
      setSelectedVariantKey("A");
    }
    setWorkspaceMode(mode);
    setWorkspaceDirty(false);
    setClosePrompt(false);
    setWorkspaceOpen(true);
  }

  function openNewVersionWorkspace() {
    if (serverDraft) {
      openWorkspace(serverDraft, "DRAFT");
      return;
    }
    if (!running) return;
    setVariants(
      bindProductionVariant(toVariantDrafts(running), stages).map((variant) => ({
        ...variant,
        stages: variant.stages.map((stage) => ({ ...stage, id: undefined })),
      })),
    );
    setWorkspaceExperimentId(null);
    setSelectedVariantKey(running.variants[0]?.variantKey ?? "A");
    setWorkspaceMode("DRAFT");
    setWorkspaceDirty(true);
    setClosePrompt(false);
    setWorkspaceOpen(true);
  }

  async function saveSettings() {
    const allDelayValues = stages.map((stage) => Number(stage.delayMinutes));
    const enabledDelayValues = stages
      .filter((stage) => stage.enabled)
      .map((stage) => Number(stage.delayMinutes));
    if (
      stages.length > 3 ||
      allDelayValues.some((delay) => !Number.isInteger(delay) || delay < 1 || delay > 2879) ||
      new Set(enabledDelayValues).size !== enabledDelayValues.length
    ) {
      showToast(t("ecommerce.shopDrawer.aiCS.unpaidReachoutInvalidDelay"), "error");
      return;
    }
    const holdout = Number(holdoutPercent);
    if (!Number.isInteger(holdout) || holdout < 1 || holdout > 20) {
      showToast(
        t("ecommerce.shopDrawer.aiCS.unpaidReachoutInvalidHoldout", {
          defaultValue: "Holdout must be a whole number from 1% to 20%.",
        }),
        "error",
      );
      return;
    }
    try {
      const stagesChanged =
        serializeUnpaidReachoutStages(stages) !== serializeUnpaidReachoutStages(savedStages);
      const evaluationChanged =
        evaluationEnabled !== savedEvaluationEnabled || holdout !== savedHoldout;
      const result = await updateSettings({
        variables: {
          input: {
            shopId: shop.id,
            ...(enabled !== savedEnabled ? { reachoutEnabled: enabled } : {}),
            ...(stagesChanged && evaluation?.locks.canEditBaseStages !== false
              ? {
                  stages: stages.map(toUnpaidReachoutStageInput),
                }
              : {}),
            ...(evaluationChanged
              ? { evaluation: { enabled: enabled && evaluationEnabled, holdoutPercent: holdout } }
              : {}),
            expectedHoldoutExperimentId: evaluation?.holdout.experiment?.id,
            expectedConfigExperimentId: running?.id,
          },
        },
      });
      const view = (
        result.data as { ecommerceUpdateCSUnpaidOrderReachoutSettings: EvaluationView } | undefined
      )?.ecommerceUpdateCSUnpaidOrderReachoutSettings;
      if (view) {
        acceptAuthoritative(view);
      } else {
        const refreshed = await query.refetch();
        const refreshedView = refreshed.data?.ecommerceGetCSUnpaidOrderEvaluation;
        if (refreshedView) applyAuthoritativeDraft(refreshedView);
      }
    } catch (error) {
      if (isUnpaidSettingsVersionConflict(error)) {
        try {
          await query.refetch();
          showToast(
            t("ecommerce.shopDrawer.aiCS.unpaidSettingsConflictRefreshed", {
              defaultValue:
                "Settings changed elsewhere. The latest version is loaded; review your unsaved changes and save again.",
            }),
            "warning",
          );
          return;
        } catch {
          // Fall through to the original mutation error when refresh also fails.
        }
      }
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function persistDraft(): Promise<string | null> {
    if (!workspaceValid) return null;
    setWorkspaceBusy(true);
    try {
      const input = {
        shopId: shop.id,
        variants: workspaceVariants.map((variant) => ({
          variantKey: variant.variantKey,
          label: variant.label.trim(),
          percentage: Number(variant.percentage),
          stages: variant.stages.map(toUnpaidReachoutStageInput),
        })),
      };
      const result = workspaceExperimentId
        ? await updateDraft({ variables: { experimentId: workspaceExperimentId, input } })
        : await createDraft({ variables: { input } });
      const saved = workspaceExperimentId
        ? result.data?.ecommerceUpdateCSUnpaidOrderConfigExperimentDraft
        : result.data?.ecommerceCreateCSUnpaidOrderConfigExperimentDraft;
      if (!saved) throw new Error("Draft was not returned");
      setWorkspaceExperimentId(saved.id);
      setVariants(toVariantDrafts(saved));
      setWorkspaceDirty(false);
      await query.refetch();
      showToast(
        t("ecommerce.shopDrawer.aiCS.unpaidExperimentDraftSaved", {
          defaultValue: "Experiment draft saved.",
        }),
        "success",
      );
      return saved.id;
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      return null;
    } finally {
      setWorkspaceBusy(false);
    }
  }

  async function launchExperiment() {
    const id = await persistDraft();
    if (!id) return;
    setWorkspaceBusy(true);
    try {
      await startDraft({
        variables: { experimentId: id, expectedRunningExperimentId: running?.id },
      });
      setWorkspaceDirty(false);
      setWorkspaceOpen(false);
      await query.refetch();
      showToast(
        t("ecommerce.shopDrawer.aiCS.unpaidExperimentStarted", {
          defaultValue: "Configuration experiment started.",
        }),
        "success",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    } finally {
      setWorkspaceBusy(false);
    }
  }

  async function stopRunning() {
    if (!running) return;
    setWorkspaceBusy(true);
    try {
      await stopExperiment({ variables: { experimentId: running.id } });
      setWorkspaceOpen(false);
      await query.refetch();
      showToast(
        t("ecommerce.shopDrawer.aiCS.unpaidExperimentStopped", {
          defaultValue: "Experiment stopped; existing cohorts will continue to mature.",
        }),
        "success",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    } finally {
      setWorkspaceBusy(false);
    }
  }

  function updateVariant(patch: Partial<VariantDraft>) {
    if (!selectedVariant) return;
    setVariants(
      variants.map((variant) =>
        variant.variantKey === selectedVariant.variantKey ? { ...variant, ...patch } : variant,
      ),
    );
    setWorkspaceDirty(true);
  }

  // The experiment's traffic split: the control group first, then each plan's share of what is left.
  const holdoutShare = Number(holdoutPercent) || 5;
  const allocationSegments = [
    {
      id: "holdout",
      label: t("ecommerce.shopDrawer.aiCS.unpaidNoReachout", { defaultValue: "No reachout" }),
      value: holdoutShare,
      valueLabel: `${holdoutPercent || 5}%`,
      series: 3 as const,
    },
    ...workspaceVariants.map((variant, index) => {
      const share = ((100 - holdoutShare) * Number(variant.percentage || 0)) / 100;
      return {
        id: variant.variantKey,
        label: variant.variantKey,
        value: share,
        valueLabel: `${share.toFixed(1)}%`,
        series: (index % 2 === 0 ? 1 : 2) as 1 | 2,
      };
    }),
  ];

  const statusLabel = running
    ? t("ecommerce.shopDrawer.aiCS.unpaidStatusExperiment", {
        defaultValue: "Configuration experiment running",
      })
    : enabled
      ? t("ecommerce.shopDrawer.aiCS.unpaidStatusActive", { defaultValue: "Reachout active" })
      : t("ecommerce.shopDrawer.aiCS.unpaidStatusDisabled", { defaultValue: "Not enabled" });

  return (
    <>
      <TkModalBody>
        <TkFormStack>
          <TkCluster>
            <TkBadge tone={running ? "info" : enabled ? "success" : "neutral"}>
              {statusLabel}
            </TkBadge>
            <TkText tone="muted">
              {enabledStages.length}{" "}
              {t("ecommerce.shopDrawer.aiCS.unpaidStagesEnabled", {
                defaultValue: "active stages",
              })}
            </TkText>
            {earliestDelay !== null && (
              <TkText tone="muted">
                {t("ecommerce.shopDrawer.aiCS.unpaidFirstReachout", {
                  defaultValue: "First reachout",
                })}
                : {humanDelay(earliestDelay, i18n.language)}
              </TkText>
            )}
          </TkCluster>

          <PlanFeatureNotice feature={GQL.PlanFeature.AbandonedCartFollowUp} />

          <TkSwitch
            label={t("ecommerce.shopDrawer.aiCS.unpaidReachoutEnabled")}
            description={t("ecommerce.shopDrawer.aiCS.unpaidReachoutHint")}
            checked={enabled}
            // A plan without the feature cannot turn reminders on; one that is on can still be turned off.
            disabled={planLocked && !enabled}
            onChange={(checked) => {
              onEnabledChange(checked);
              if (!checked) onEvaluationEnabledChange(false);
            }}
          />

          <TkFormGroup
            title={t("ecommerce.shopDrawer.aiCS.unpaidSchedule", {
              defaultValue: "Follow-up schedule",
            })}
            description={t("ecommerce.shopDrawer.aiCS.unpaidScheduleHint", {
              defaultValue: "Messages run in chronological order while the order remains unpaid.",
            })}
          >
            {running && (
              <TkAlert tone="warning">
                {t("ecommerce.shopDrawer.aiCS.unpaidRunningLock", {
                  defaultValue: "Locked by running experiment",
                })}
              </TkAlert>
            )}
            {stages.map((stage, index) => {
              const stageLabel = t("ecommerce.shopDrawer.aiCS.unpaidReachoutStage", {
                index: index + 1,
              });
              return (
                // One stage: its wait, its message, its switch and its remove action in one row, and
                // the variables the message can use under it.
                <TkFormStack gap="sm" key={stage.id ?? `new-${index}`}>
                  <div className="tk-v1-form-action-row">
                    <TkField
                      type="number"
                      width="sm"
                      min={1}
                      max={2879}
                      label={stageLabel}
                      hint={t("ecommerce.shopDrawer.aiCS.unpaidReachoutStageMinutes")}
                      suffix={
                        stage.delayMinutes.trim() === ""
                          ? undefined
                          : humanDelay(Number(stage.delayMinutes), i18n.language)
                      }
                      value={stage.delayMinutes}
                      disabled={!!running}
                      onChange={(event) => updateStage(index, { delayMinutes: event.target.value })}
                    />
                    <TkTextArea
                      label={t("ecommerce.shopDrawer.aiCS.unpaidReachoutTemplate")}
                      size="sm"
                      rows={3}
                      value={stage.messageTemplate}
                      disabled={!!running}
                      onChange={(event) =>
                        updateStage(index, { messageTemplate: event.target.value })
                      }
                      placeholder={t("ecommerce.shopDrawer.aiCS.unpaidReachoutTemplatePlaceholder")}
                    />
                    <TkSwitchControl
                      label={stageLabel}
                      checked={stage.enabled}
                      disabled={!!running}
                      onChange={(checked) => updateStage(index, { enabled: checked })}
                    />
                    <TkButton
                      variant="ghost"
                      size="sm"
                      disabled={!!running}
                      onClick={() => onStagesChange(stages.filter((_, item) => item !== index))}
                    >
                      {t("common.delete")}
                    </TkButton>
                  </div>
                  <TkCluster>
                    {TOKENS.map((token) => (
                      <TkButton
                        key={token}
                        size="sm"
                        variant="ghost"
                        disabled={!!running}
                        onClick={() =>
                          updateStage(index, {
                            messageTemplate: `${stage.messageTemplate}${token}`,
                          })
                        }
                      >
                        {token}
                      </TkButton>
                    ))}
                  </TkCluster>
                </TkFormStack>
              );
            })}
            {stages.length < 3 && !running && (
              <TkButton
                variant="secondary"
                size="sm"
                onClick={() =>
                  onStagesChange([
                    ...stages,
                    { enabled: true, delayMinutes: "", messageTemplate: "" },
                  ])
                }
              >
                {t("ecommerce.shopDrawer.aiCS.unpaidReachoutAddStage")}
              </TkButton>
            )}
          </TkFormGroup>

          <TkDisclosure
            open={evaluationOpen}
            onOpenChange={setEvaluationOpen}
            label={t("ecommerce.shopDrawer.aiCS.unpaidEvaluation", {
              defaultValue: "Evaluation & optimization",
            })}
            hint={t("ecommerce.shopDrawer.aiCS.unpaidEvaluationHint", {
              defaultValue: "Measure incremental impact and compare complete reachout strategies.",
            })}
          >
            <TkFormStack>
              <TkSwitch
                label={t("ecommerce.shopDrawer.aiCS.unpaidReachoutControlGroup")}
                description={t("ecommerce.shopDrawer.aiCS.unpaidReachoutControlHint")}
                checked={evaluationEnabled}
                disabled={!enabled}
                onChange={onEvaluationEnabledChange}
              />
              {evaluationEnabled && (
                <>
                  <TkInset padding="lg">
                    <TkFormStack>
                      <div className="unpaid-holdout-head">
                        <div className="unpaid-holdout-copy">
                          <span className={tkTextRole.label}>
                            {t("ecommerce.shopDrawer.aiCS.unpaidTrafficAllocation", {
                              defaultValue: "Traffic allocation",
                            })}
                          </span>
                          <TkText strong>
                            {running
                              ? t("ecommerce.shopDrawer.aiCS.unpaidNestedTrafficSummary", {
                                  holdout: holdoutPercent || 5,
                                  treatment: 100 - (Number(holdoutPercent) || 5),
                                  defaultValue:
                                    "{{holdout}}% holdout · {{treatment}}% enters configuration optimization",
                                })
                              : t("ecommerce.shopDrawer.aiCS.unpaidTrafficSummary", {
                                  holdout: holdoutPercent || 5,
                                  treatment: 100 - (Number(holdoutPercent) || 5),
                                  defaultValue:
                                    "{{holdout}}% holdout · {{treatment}}% normal reachout",
                                })}
                          </TkText>
                          <span className={tkTextRole.copy}>
                            {running
                              ? t("ecommerce.shopDrawer.aiCS.unpaidIncrementalProductionHint", {
                                  defaultValue:
                                    "Incremental evaluation compares holdout with production Plan A. Exploratory B/C variants are analyzed only in the configuration experiment.",
                                })
                              : t("ecommerce.shopDrawer.aiCS.unpaidReachoutHoldoutHint")}
                          </span>
                        </div>
                        <TkField
                          type="number"
                          width="xs"
                          min={1}
                          max={20}
                          label={t("ecommerce.shopDrawer.aiCS.unpaidHoldoutLabel", {
                            defaultValue: "Holdout percentage",
                          })}
                          suffix="%"
                          value={holdoutPercent}
                          onChange={(event) => onHoldoutPercentChange(event.target.value)}
                        />
                      </div>
                      <TkSegmentedMeter
                        label={t("ecommerce.shopDrawer.aiCS.unpaidTrafficAllocation", {
                          defaultValue: "Traffic allocation",
                        })}
                        total={100}
                        valueText={`${t("ecommerce.shopDrawer.aiCS.unpaidNoReachout", {
                          defaultValue: "No reachout",
                        })} ${holdoutPercent || 5}%, ${100 - (Number(holdoutPercent) || 5)}%`}
                        segments={[
                          {
                            id: "holdout",
                            label: t("ecommerce.shopDrawer.aiCS.unpaidNoReachout", {
                              defaultValue: "No reachout",
                            }),
                            value: Math.max(1, Math.min(20, Number(holdoutPercent) || 5)),
                            valueLabel: `${holdoutPercent || 5}%`,
                            series: 3,
                          },
                          {
                            id: "treatment",
                            label: running
                              ? t("ecommerce.shopDrawer.aiCS.unpaidOptimizedTreatment", {
                                  defaultValue: "Configuration experiment traffic",
                                })
                              : t("ecommerce.shopDrawer.aiCS.unpaidTreatment", {
                                  defaultValue: "Treatment",
                                }),
                            value: 100 - Math.max(1, Math.min(20, Number(holdoutPercent) || 5)),
                            valueLabel: `${100 - (Number(holdoutPercent) || 5)}%`,
                            series: 1,
                          },
                        ]}
                      />
                    </TkFormStack>
                  </TkInset>
                  <div className="unpaid-experiment-summary">
                    <TkIconTile tone="accent">
                      <FlaskConical />
                    </TkIconTile>
                    <div className="unpaid-experiment-copy">
                      <span className={tkTextRole.label}>
                        {t("ecommerce.shopDrawer.aiCS.unpaidAdvancedOptimization", {
                          defaultValue: "Advanced optimization",
                        })}
                      </span>
                      <TkText strong>
                        {t("ecommerce.shopDrawer.aiCS.unpaidConfigOptimization", {
                          defaultValue: "Configuration optimization",
                        })}
                      </TkText>
                      <span className={tkTextRole.caption}>
                        {running
                          ? `${t("ecommerce.shopDrawer.aiCS.unpaidExperimentVersion", { defaultValue: "Version" })} ${running.version} · ${running.variants.length} variants`
                          : serverDraft
                            ? t("ecommerce.shopDrawer.aiCS.unpaidDraftReady", {
                                defaultValue: "A saved draft is ready to continue.",
                              })
                            : latestStopped
                              ? `${t("ecommerce.shopDrawer.aiCS.unpaidExperimentVersion", { defaultValue: "Version" })} ${latestStopped.version} · ${latestStopped.displayStatus === "FINAL" ? t("ecommerce.shopDrawer.aiCS.unpaidFinal", { defaultValue: "Final" }) : t("ecommerce.shopDrawer.aiCS.unpaidMaturing", { defaultValue: "Waiting for maturity" })}`
                              : t("ecommerce.shopDrawer.aiCS.unpaidNoConfigExperiment", {
                                  defaultValue: "No configuration experiment is running.",
                                })}
                      </span>
                    </div>
                    <TkButton
                      type="button"
                      variant="secondary"
                      disabled={experimentActionDisabled}
                      onClick={() =>
                        running
                          ? openWorkspace(running, "RUNNING")
                          : serverDraft
                            ? openWorkspace(serverDraft, "DRAFT")
                            : openWorkspace()
                      }
                    >
                      {running
                        ? t("ecommerce.shopDrawer.aiCS.unpaidManageExperiment", {
                            defaultValue: "Manage experiment",
                          })
                        : serverDraft
                          ? t("ecommerce.shopDrawer.aiCS.unpaidContinueDraft", {
                              defaultValue: "Continue draft",
                            })
                          : t("ecommerce.shopDrawer.aiCS.unpaidConfigureExperiment", {
                              defaultValue: "Configure A/B test",
                            })}
                    </TkButton>
                  </div>
                  {settingsDirty && (
                    <TkText as="p" tone="warning" size="supporting">
                      {t("ecommerce.shopDrawer.aiCS.unpaidSaveBeforeExperiment", {
                        defaultValue:
                          "Save reachout and evaluation settings before configuring an experiment.",
                      })}
                    </TkText>
                  )}
                </>
              )}
            </TkFormStack>
          </TkDisclosure>

          {evaluation?.config.recentExperiments.some(
            (experiment) => experiment.displayStatus === "FINAL",
          ) && (
            <TkInset padding="md">
              {evaluation.config.recentExperiments
                .filter((experiment) => experiment.displayStatus === "FINAL")
                .slice(0, 1)
                .map((experiment) => (
                  <TkCluster key={experiment.id}>
                    <TkText size="supporting">
                      {t("ecommerce.shopDrawer.aiCS.unpaidPreviousFinal", {
                        defaultValue: "Previous experiment finalized",
                      })}{" "}
                      · v{experiment.version}
                    </TkText>
                    {experiment.variants.map((variant) => (
                      <TkButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        key={variant.variantKey}
                        onClick={async () => {
                          await applyVariant({
                            variables: {
                              experimentId: experiment.id,
                              variantKey: variant.variantKey,
                            },
                          });
                          await Promise.all([query.refetch(), entityStore.fetchShops()]);
                        }}
                      >
                        {t("ecommerce.shopDrawer.aiCS.unpaidUsePlan", { defaultValue: "Use plan" })}{" "}
                        {variant.label}
                      </TkButton>
                    ))}
                  </TkCluster>
                ))}
            </TkInset>
          )}
        </TkFormStack>
      </TkModalBody>

      {(settingsDirty || updateState.loading) && (
        <TkModalFooter
          start={
            <TkText tone="muted" role="status">
              {updateState.loading
                ? t("common.saving")
                : t("ecommerce.shopDrawer.aiCS.unpaidReachoutUnsaved")}
            </TkText>
          }
          cancel={
            <TkButton
              disabled={updateState.loading}
              onClick={() => {
                onEnabledChange(savedEnabled);
                onStagesChange(toDraftStages(savedStages));
                onEvaluationEnabledChange(savedEvaluationEnabled);
                onHoldoutPercentChange(String(savedHoldout));
              }}
            >
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton variant="primary" disabled={updateState.loading} onClick={saveSettings}>
              {t("common.save")}
            </TkButton>
          }
        />
      )}

      <Modal
        isOpen={workspaceOpen}
        onClose={() => (workspaceDirty ? setClosePrompt(true) : setWorkspaceOpen(false))}
        title={t("ecommerce.shopDrawer.aiCS.unpaidExperimentModalTitle", {
          defaultValue: "Unpaid order reachout experiment",
        })}
        closeLabel={t("common.close")}
        size="2xl"
        padding="none"
        portal
      >
        <TkModalBody>
          <TkFormStack gap="sm">
            <TkCluster>
              <TkPrivate sensitive={shopLabel.sensitive}>
                <TkText size="supporting" tone="muted">
                  {shopLabel.text}
                </TkText>
              </TkPrivate>
              <TkBadge tone={workspaceMode === "RUNNING" ? "info" : "neutral"}>
                {workspaceMode === "RUNNING"
                  ? t("ecommerce.shopDrawer.aiCS.unpaidRunning", { defaultValue: "Running" })
                  : t("ecommerce.shopDrawer.aiCS.unpaidDraft", { defaultValue: "Draft" })}
              </TkBadge>
              {running && (
                <TkText size="supporting" tone="muted">
                  v{running.version}
                </TkText>
              )}
            </TkCluster>
            <TkSegmentedMeter
              label={t("ecommerce.shopDrawer.aiCS.unpaidNestedAllocationTitle", {
                defaultValue: "Nested traffic allocation",
              })}
              total={100}
              valueText={allocationSegments
                .map((segment) => `${segment.label} ${segment.valueLabel}`)
                .join(", ")}
              segments={allocationSegments}
            />
            <TkAlert
              tone="info"
              title={t("ecommerce.shopDrawer.aiCS.unpaidNestedAllocationTitle", {
                defaultValue: "Nested traffic allocation",
              })}
            >
              {t("ecommerce.shopDrawer.aiCS.unpaidNestedAllocationHint", {
                holdout: Number(holdoutPercent) || 5,
                treatment: 100 - (Number(holdoutPercent) || 5),
                defaultValue:
                  "First {{holdout}}% is kept as no-reachout control. The remaining {{treatment}}% is split among A/B variants; A is always the current production configuration.",
              })}
            </TkAlert>
          </TkFormStack>
        </TkModalBody>
        <TkModalPanes
          asideWidth="xs"
          fillHeight
          asideLabel={t("ecommerce.shopDrawer.aiCS.unpaidPlans", { defaultValue: "Plans" })}
          aside={
            <TkFormStack gap="sm">
              <TkCluster justify="between">
                <TkText strong size="supporting">
                  {t("ecommerce.shopDrawer.aiCS.unpaidPlans", { defaultValue: "Plans" })}
                </TkText>
                <TkText size="supporting" tone="muted">
                  {workspaceVariants.length}/{MAX_VARIANTS}
                </TkText>
              </TkCluster>
              <TkSelectableList>
                {workspaceVariants.map((variant) => (
                  <TkSelectableListItem
                    key={variant.variantKey}
                    selected={selectedVariant?.variantKey === variant.variantKey}
                    onSelect={() => setSelectedVariantKey(variant.variantKey)}
                    icon={
                      <TkIconTile tone="accent" size="sm">
                        <strong>{variant.variantKey}</strong>
                      </TkIconTile>
                    }
                    title={variant.label || variant.variantKey}
                    description={
                      <>
                        {variant.percentage}%
                        {variant.variantKey === "A" && (
                          <>
                            {" "}
                            <TkBadge tone="success">
                              {t("ecommerce.shopDrawer.aiCS.unpaidProductionVariant", {
                                defaultValue: "Current production",
                              })}
                            </TkBadge>
                          </>
                        )}
                      </>
                    }
                    trailing={
                      (errors.get(variant.variantKey)?.length ?? 0) > 0 ? (
                        <TkBadge tone="danger">!</TkBadge>
                      ) : undefined
                    }
                  />
                ))}
              </TkSelectableList>
              {workspaceMode === "DRAFT" && workspaceVariants.length < MAX_VARIANTS && (
                <TkCluster>
                  <TkButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const key = nextVariantKey(workspaceVariants);
                      setVariants(
                        rebalanceUnpaidExperimentVariants([
                          ...workspaceVariants,
                          { variantKey: key, label: key, percentage: "1", stages: [] },
                        ]),
                      );
                      setSelectedVariantKey(key);
                      setWorkspaceDirty(true);
                    }}
                  >
                    ＋ {t("ecommerce.shopDrawer.aiCS.unpaidAddPlan", { defaultValue: "Add plan" })}
                  </TkButton>
                </TkCluster>
              )}
            </TkFormStack>
          }
        >
          {selectedVariant && (
            <TkFormStack>
              <div className="unpaid-editor-head">
                <div className="unpaid-editor-name">
                  <TkIconTile tone="accent">
                    <strong>{selectedVariant.variantKey}</strong>
                  </TkIconTile>
                  <TkField
                    width="md"
                    label={t("ecommerce.shopDrawer.aiCS.unpaidPlans", { defaultValue: "Plans" })}
                    hideLabel
                    value={selectedVariant.label}
                    disabled={workspaceMode !== "DRAFT" || selectedIsProduction}
                    onChange={(event) => updateVariant({ label: event.target.value })}
                  />
                </div>
                <TkField
                  type="number"
                  width="xs"
                  min={1}
                  max={99}
                  step={0.01}
                  label={t("ecommerce.shopDrawer.aiCS.unpaidTreatmentShare", {
                    defaultValue: "Treatment share",
                  })}
                  suffix="%"
                  value={selectedVariant.percentage}
                  disabled={workspaceMode !== "DRAFT"}
                  onChange={(event) => updateVariant({ percentage: event.target.value })}
                />
              </div>
              {selectedIsProduction && (
                <TkAlert
                  tone="success"
                  title={t("ecommerce.shopDrawer.aiCS.unpaidProductionVariant", {
                    defaultValue: "Current production",
                  })}
                >
                  {t("ecommerce.shopDrawer.aiCS.unpaidProductionVariantHint", {
                    defaultValue:
                      "Plan A always follows the shop's production stages. Its traffic share can be changed, but its stages cannot be edited inside the experiment.",
                  })}
                </TkAlert>
              )}
              {workspaceMode === "DRAFT" && (
                <TkCluster justify="end">
                  <TkButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const key = nextVariantKey(workspaceVariants);
                      setVariants(
                        rebalanceUnpaidExperimentVariants([
                          ...workspaceVariants,
                          {
                            ...selectedVariant,
                            variantKey: key,
                            label: `${selectedVariant.label} (${t("common.copy", { defaultValue: "Copy" })})`,
                            stages: selectedVariant.stages.map((stage) => ({
                              ...stage,
                              id: undefined,
                            })),
                          },
                        ]),
                      );
                      setSelectedVariantKey(key);
                      setWorkspaceDirty(true);
                    }}
                  >
                    {t("common.copy", { defaultValue: "Copy" })}
                  </TkButton>
                  <TkButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={workspaceVariants.length <= 2 || selectedIsProduction}
                    onClick={() => {
                      const remaining = rebalanceUnpaidExperimentVariants(
                        workspaceVariants.filter(
                          (variant) => variant.variantKey !== selectedVariant.variantKey,
                        ),
                      );
                      setVariants(remaining);
                      setSelectedVariantKey(remaining[0]?.variantKey ?? "A");
                      setWorkspaceDirty(true);
                    }}
                  >
                    {t("common.delete")}
                  </TkButton>
                </TkCluster>
              )}
              {selectedVariant.stages.map((stage, index) => {
                const stageLocked = workspaceMode !== "DRAFT" || selectedIsProduction;
                const setStage = (patch: Partial<VariantDraft["stages"][number]>) =>
                  updateVariant({
                    stages: selectedVariant.stages.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, ...patch } : item,
                    ),
                  });
                return (
                  <TkInset key={stage.id ?? index}>
                    <TkFormStack gap="sm">
                      <div className="unpaid-stage-head">
                        <TkText strong>
                          {t("ecommerce.shopDrawer.aiCS.unpaidReachoutStage", { index: index + 1 })}
                        </TkText>
                        <TkCluster>
                          <TkCheckbox
                            label={t("common.enabled", { defaultValue: "Enabled" })}
                            checked={stage.enabled}
                            disabled={stageLocked}
                            onChange={(enabled) => setStage({ enabled })}
                          />
                          {!stageLocked && (
                            <TkButton
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateVariant({
                                  stages: selectedVariant.stages.filter(
                                    (_, itemIndex) => itemIndex !== index,
                                  ),
                                })
                              }
                            >
                              {t("common.delete")}
                            </TkButton>
                          )}
                        </TkCluster>
                      </div>
                      <TkField
                        type="number"
                        width="sm"
                        min={1}
                        max={2879}
                        label={t("ecommerce.shopDrawer.aiCS.unpaidReachoutStageMinutes")}
                        hideLabel
                        suffix={humanDelay(Number(stage.delayMinutes), i18n.language)}
                        value={stage.delayMinutes}
                        disabled={stageLocked}
                        onChange={(event) => setStage({ delayMinutes: event.target.value })}
                      />
                      <TkTextArea
                        label={t("ecommerce.shopDrawer.aiCS.unpaidReachoutTemplate")}
                        hideLabel
                        rows={4}
                        value={stage.messageTemplate}
                        disabled={stageLocked}
                        onChange={(event) => setStage({ messageTemplate: event.target.value })}
                      />
                      <TkCluster>
                        {TOKENS.map((token) => (
                          <TkButton
                            type="button"
                            key={token}
                            variant="ghost"
                            size="sm"
                            disabled={stageLocked}
                            onClick={() =>
                              setStage({ messageTemplate: `${stage.messageTemplate}${token}` })
                            }
                          >
                            {token}
                          </TkButton>
                        ))}
                      </TkCluster>
                    </TkFormStack>
                  </TkInset>
                );
              })}
              {workspaceMode === "DRAFT" &&
                !selectedIsProduction &&
                selectedVariant.stages.length < 3 && (
                  <TkCluster>
                    <TkButton
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateVariant({
                          stages: [
                            ...selectedVariant.stages,
                            { enabled: true, delayMinutes: "", messageTemplate: "" },
                          ],
                        })
                      }
                    >
                      ＋ {t("ecommerce.shopDrawer.aiCS.unpaidReachoutAddStage")}
                    </TkButton>
                  </TkCluster>
                )}
              {(errors.get(selectedVariant.variantKey)?.length ?? 0) > 0 && (
                <TkAlert tone="danger">
                  {t("ecommerce.shopDrawer.aiCS.unpaidVariantInvalid", {
                    defaultValue:
                      "This plan needs a name, at least one enabled stage, valid unique delays, and a unique configuration.",
                  })}
                </TkAlert>
              )}
            </TkFormStack>
          )}
        </TkModalPanes>
        <TkModalFooter
          start={
            <TkText tone="muted" role="status">
              {workspaceMode !== "DRAFT"
                ? t("ecommerce.shopDrawer.aiCS.unpaidRunningLock", {
                    defaultValue: "Running configuration is read-only.",
                  })
                : !workspaceValid
                  ? t("ecommerce.shopDrawer.aiCS.unpaidExperimentInvalid", {
                      defaultValue: "Resolve plan and allocation errors before starting.",
                    })
                  : workspaceDirty
                    ? t("ecommerce.shopDrawer.aiCS.unpaidReachoutUnsaved")
                    : t("common.saved")}
            </TkText>
          }
          actions={
            workspaceMode === "DRAFT" ? (
              <>
                <TkButton
                  variant="secondary"
                  disabled={workspaceBusy || !workspaceValid}
                  onClick={() => void persistDraft()}
                >
                  {t("ecommerce.shopDrawer.aiCS.unpaidSaveDraft", { defaultValue: "Save draft" })}
                </TkButton>
                {workspaceExperimentId && (
                  <TkButton
                    variant="ghost"
                    disabled={workspaceBusy}
                    onClick={async () => {
                      await archiveDraft({ variables: { experimentId: workspaceExperimentId } });
                      setWorkspaceOpen(false);
                      await query.refetch();
                    }}
                  >
                    {t("ecommerce.shopDrawer.aiCS.unpaidDiscardDraft", {
                      defaultValue: "Discard draft",
                    })}
                  </TkButton>
                )}
              </>
            ) : (
              <TkButton variant="secondary" onClick={openNewVersionWorkspace}>
                {serverDraft
                  ? t("ecommerce.shopDrawer.aiCS.unpaidContinueDraft", {
                      defaultValue: "Continue draft",
                    })
                  : t("ecommerce.shopDrawer.aiCS.unpaidCreateVersion", {
                      defaultValue: "Create new version",
                    })}
              </TkButton>
            )
          }
          primary={
            workspaceMode === "DRAFT" ? (
              <TkButton
                variant="primary"
                disabled={workspaceBusy || !workspaceValid}
                onClick={() => void launchExperiment()}
              >
                {running
                  ? t("ecommerce.shopDrawer.aiCS.unpaidStartNewVersion", {
                      defaultValue: "Start new version",
                    })
                  : t("ecommerce.shopDrawer.aiCS.unpaidStartExperiment", {
                      defaultValue: "Start experiment",
                    })}
              </TkButton>
            ) : (
              <TkButton
                variant="danger"
                disabled={workspaceBusy}
                onClick={() => void stopRunning()}
              >
                {t("ecommerce.shopDrawer.aiCS.unpaidStopExperiment", {
                  defaultValue: "Stop experiment",
                })}
              </TkButton>
            )
          }
        />
      </Modal>

      <Modal
        isOpen={workspaceOpen && closePrompt}
        onClose={() => setClosePrompt(false)}
        title={t("ecommerce.shopDrawer.aiCS.unpaidUnsavedDraftTitle", {
          defaultValue: "Save this experiment draft?",
        })}
        closeLabel={t("common.close")}
        size="sm"
        padding="none"
        hideHeader
      >
        <TkModalBody>
          <TkNoticeBody
            tone="warning"
            icon={<Info size={18} />}
            title={t("ecommerce.shopDrawer.aiCS.unpaidUnsavedDraftTitle", {
              defaultValue: "Save this experiment draft?",
            })}
          >
            {t("ecommerce.shopDrawer.aiCS.unpaidUnsavedDraftHint", {
              defaultValue: "The draft can be continued from another device after it is saved.",
            })}
          </TkNoticeBody>
        </TkModalBody>
        <TkModalFooter
          start={
            <TkButton
              variant="ghost"
              onClick={() => {
                setClosePrompt(false);
                setWorkspaceDirty(false);
                setWorkspaceOpen(false);
              }}
            >
              {t("ecommerce.shopDrawer.aiCS.unpaidDiscardChanges", {
                defaultValue: "Discard changes",
              })}
            </TkButton>
          }
          cancel={<TkButton onClick={() => setClosePrompt(false)}>{t("common.cancel")}</TkButton>}
          primary={
            <TkButton
              variant="primary"
              onClick={async () => {
                const id = await persistDraft();
                if (id) {
                  setClosePrompt(false);
                  setWorkspaceOpen(false);
                }
              }}
            >
              {t("ecommerce.shopDrawer.aiCS.unpaidSaveAndClose", {
                defaultValue: "Save & close",
              })}
            </TkButton>
          }
        />
      </Modal>
    </>
  );
}
