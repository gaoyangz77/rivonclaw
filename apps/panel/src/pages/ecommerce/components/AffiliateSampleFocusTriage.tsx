import { useMemo, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import { REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION } from "../../../api/shops-queries.js";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkKbd,
  TkNumberTicker,
  TkPanelBody,
  TkPrivate,
  TkSignalTrace,
  TkStack,
  TkText,
  TkTriageStack,
  type TkTriageExitDirection,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { useKeyboardShortcuts } from "../../../hooks/useKeyboardShortcuts.js";
import { formatLocalizedRelativeTime } from "../../../lib/format-datetime.js";
import panelI18n from "../../../i18n/index.js";
import { creatorSampleTierLabel } from "../affiliate-creator-tiers.js";
import { creatorSystemTagLabel } from "../affiliate-creator-system-tags.js";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export interface AffiliateSampleFocusTriageProps {
  items: readonly GQL.AffiliateWorkbenchSampleRow[];
  productSummaries: ReadonlyMap<string, GQL.EcomProductSummary>;
  canOperate: boolean;
  nowMs: number;
  onOpenDetail: (row: GQL.AffiliateWorkbenchSampleRow) => void;
  onExitFocus: () => void;
  onReviewed?: () => Promise<void> | void;
}

function formatCompactMetric(value: number | null | undefined, language: string): string {
  if (value == null) return "—";
  return new Intl.NumberFormat(language, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatCreatorGmv(
  gmv: GQL.AffiliateCreatorPerformanceMoneyMetric | null | undefined,
  language: string,
): string {
  if (!gmv) return "—";
  const formatMoney = (value: number) =>
    new Intl.NumberFormat(
      language,
      gmv.currency
        ? { style: "currency", currency: gmv.currency, maximumFractionDigits: 0 }
        : { notation: "compact", maximumFractionDigits: 1 },
    ).format(value);
  if (gmv.amount != null) return formatMoney(gmv.amount);
  if (gmv.minimumAmount != null && gmv.maximumAmount != null) {
    return `${formatMoney(gmv.minimumAmount)}–${formatMoney(gmv.maximumAmount)}`;
  }
  return "—";
}

function formatPostRate(value: number | null | undefined, language: string): string {
  if (value == null) return "—";
  return new Intl.NumberFormat(language, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value);
}

function expiryBadgeInfo(
  row: GQL.AffiliateWorkbenchSampleRow,
  nowMs: number,
  t: (key: string) => string,
): { label: string; tone: "danger" | "warning" | "neutral" } {
  const { approveExpirationAt, sampleWorkStatus } = row.sampleApplication;
  const awaitingPlatform =
    (sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingReview ||
      sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingPartnerReview) &&
    approveExpirationAt != null &&
    new Date(approveExpirationAt).getTime() <= nowMs;

  if (awaitingPlatform) {
    return {
      label: t("ecommerce.affiliateWorkspace.workbench.awaitingPlatformExpiry"),
      tone: "danger",
    };
  }
  if (!approveExpirationAt) {
    return { label: "—", tone: "neutral" };
  }
  const expiryMs = new Date(approveExpirationAt).getTime();
  const remaining = expiryMs - nowMs;
  const tone =
    remaining < 12 * HOUR_MS ? "danger" : remaining < DAY_MS ? "warning" : "neutral";
  return {
    label: formatLocalizedRelativeTime(expiryMs, nowMs, panelI18n.language),
    tone,
  };
}

export function AffiliateSampleFocusTriage({
  items,
  productSummaries,
  canOperate,
  nowMs,
  onOpenDetail,
  onExitFocus,
  onReviewed,
}: AffiliateSampleFocusTriageProps) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [triagedIds, setTriagedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [cursorIndex, setCursorIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<TkTriageExitDirection>("skip");
  const [reviewedCount, setReviewedCount] = useState(0);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [submittingAction, setSubmittingAction] = useState<"approve" | "reject" | null>(null);

  const [reviewSampleApplication] = useMutation<
    { reviewAffiliateSampleApplication: GQL.AffiliateWorkbenchSampleRow },
    { input: GQL.ReviewAffiliateSampleApplicationInput }
  >(REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION);

  const remainingItems = useMemo(
    () => items.filter((row) => !triagedIds.has(row.id)),
    [items, triagedIds],
  );
  const safeIndex =
    remainingItems.length > 0 ? Math.min(cursorIndex, remainingItems.length - 1) : 0;
  const current = remainingItems[safeIndex] ?? null;

  const rowCanOperate = Boolean(
    current &&
      canOperate &&
      current.viewerCanPerformDailyOperations === true &&
      current.sampleApplication.sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingReview,
  );

  function goNext(): void {
    if (remainingItems.length <= 1 || submittingAction !== null) return;
    setExitDirection("skip");
    setCursorIndex((safeIndex + 1) % remainingItems.length);
  }

  function goPrev(): void {
    if (remainingItems.length <= 1 || submittingAction !== null) return;
    setExitDirection("skip");
    setCursorIndex((safeIndex - 1 + remainingItems.length) % remainingItems.length);
  }

  async function submitDecision(kind: "approve" | "reject"): Promise<void> {
    if (!current || !rowCanOperate || submittingAction !== null) return;
    const targetRow = current;
    const displayName =
      targetRow.creatorName ||
      targetRow.creatorUsername ||
      t("ecommerce.affiliateWorkspace.unknownCreator");

    const input: GQL.ReviewAffiliateSampleApplicationInput =
      kind === "approve"
        ? {
            sampleApplicationRecordId: targetRow.sampleApplication.id,
            creatorRelationshipId: targetRow.creatorRelationshipId,
            projectionRevision: targetRow.sampleApplication.projectionRevision,
            reviewDispositionRevision: targetRow.sampleApplication.reviewDispositionRevision,
            decision: GQL.AffiliateSampleReviewDecision.Approve,
            executionMode: GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
            rejectReason: null,
            rejectReasonExplanation: null,
            reviewNote: null,
          }
        : {
            sampleApplicationRecordId: targetRow.sampleApplication.id,
            creatorRelationshipId: targetRow.creatorRelationshipId,
            projectionRevision: targetRow.sampleApplication.projectionRevision,
            reviewDispositionRevision: targetRow.sampleApplication.reviewDispositionRevision,
            decision: GQL.AffiliateSampleReviewDecision.Reject,
            executionMode: GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
            rejectReason: GQL.AffiliateSampleRejectReason.NotMatch,
            rejectReasonExplanation: null,
            reviewNote: null,
          };

    setSubmittingAction(kind);
    try {
      await reviewSampleApplication({ variables: { input } });
      const nextReviewedCount = reviewedCount + 1;
      setExitDirection(kind);
      setTriagedIds((prev) => {
        const next = new Set(prev);
        next.add(targetRow.id);
        return next;
      });
      setReviewedCount(nextReviewedCount);
      if (kind === "approve") {
        setApprovedCount((prev) => prev + 1);
        showToast(t("uxWorkspace.triageApprovedToast", { name: displayName }), {
          type: "ai",
          description: t("uxWorkspace.triageToastProgress", { count: nextReviewedCount }),
        });
      } else {
        setRejectedCount((prev) => prev + 1);
        showToast(t("uxWorkspace.triageSoftRejectedToast", { name: displayName }), {
          type: "ai",
          description: t("uxWorkspace.triageToastProgress", { count: nextReviewedCount }),
        });
      }
      if (onReviewed) {
        void Promise.resolve(onReviewed()).catch(() => {});
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    } finally {
      setSubmittingAction(null);
    }
  }

  useKeyboardShortcuts([
    {
      key: "a",
      enabled: Boolean(current) && rowCanOperate && submittingAction === null,
      handler: () => {
        void submitDecision("approve");
      },
    },
    {
      key: "r",
      enabled: Boolean(current) && rowCanOperate && submittingAction === null,
      handler: () => {
        void submitDecision("reject");
      },
    },
    {
      key: "j",
      enabled: remainingItems.length > 1 && submittingAction === null,
      handler: goNext,
    },
    {
      key: "ArrowRight",
      enabled: remainingItems.length > 1 && submittingAction === null,
      handler: goNext,
    },
    {
      key: "k",
      enabled: remainingItems.length > 1 && submittingAction === null,
      handler: goPrev,
    },
    {
      key: "ArrowLeft",
      enabled: remainingItems.length > 1 && submittingAction === null,
      handler: goPrev,
    },
    {
      key: "Enter",
      enabled: Boolean(current),
      ignoreInteractive: true,
      handler: () => {
        if (current) onOpenDetail(current);
      },
    },
    {
      key: "Escape",
      handler: onExitFocus,
    },
  ]);

  const productSummary = current?.sampleApplication.productId
    ? productSummaries.get(
        `${current.sampleApplication.shopId}:${current.sampleApplication.productId}`,
      )
    : undefined;
  const creatorDisplayName = current
    ? current.creatorName ||
      current.creatorUsername ||
      t("ecommerce.affiliateWorkspace.unknownCreator")
    : "";
  const expiry = current ? expiryBadgeInfo(current, nowMs, t) : null;

  return (
    <TkPanelBody>
      <TkStack gap="sm" data-testid="affiliate-sample-focus-triage">
        <div className="tk-v1-triage-progress">
          <TkCluster gap="sm" align="center">
            {remainingItems.length > 0 ? (
              <TkBadge tone="accent">
                {t("uxWorkspace.triageQueuePosition", {
                  current: safeIndex + 1,
                  total: remainingItems.length,
                })}
              </TkBadge>
            ) : null}
            <TkText as="span" tone="muted" size="supporting">
              {t("uxWorkspace.triageReviewedPrefix")}{" "}
              <strong>
                <TkNumberTicker value={reviewedCount} />
              </strong>{" "}
              {t("uxWorkspace.triageReviewedUnit")}
            </TkText>
          </TkCluster>
          <TkCluster gap="sm" align="center">
            {remainingItems.length > 1 ? (
              <>
                <TkButton
                  size="sm"
                  variant="ghost"
                  disabled={submittingAction !== null}
                  onClick={goPrev}
                >
                  {t("uxWorkspace.triagePrevAction")} <TkKbd subtle>K</TkKbd>
                </TkButton>
                <TkButton
                  size="sm"
                  variant="ghost"
                  disabled={submittingAction !== null}
                  onClick={goNext}
                >
                  {t("uxWorkspace.triageNextAction")} <TkKbd subtle>J</TkKbd>
                </TkButton>
              </>
            ) : null}
            <TkButton size="sm" variant="secondary" onClick={onExitFocus}>
              {t("uxWorkspace.triageBackToTable")} <TkKbd subtle>Esc</TkKbd>
            </TkButton>
          </TkCluster>
        </div>

        {current ? (
          <TkTriageStack itemKey={current.id} exitDirection={exitDirection}>
            <article className="tk-v1-triage-card" data-triage-row-id={current.id}>
              <div className="tk-v1-triage-card-head">
                <TkStack gap="sm">
                  <TkCluster gap="sm" align="center">
                    <strong>{creatorDisplayName}</strong>
                    {current.creatorUsername ? (
                      <TkText as="span" tone="muted" size="supporting">
                        @{current.creatorUsername.replace(/^@/u, "")}
                      </TkText>
                    ) : null}
                  </TkCluster>
                  <TkCluster gap="sm" align="center">
                    <TkText as="span" tone="muted" size="supporting">
                      {t("uxWorkspace.triageFieldShop")}:{" "}
                      <TkPrivate as="span" sensitive={Boolean(current.shopName)}>
                        {current.shopName || t("common.unknown")}
                      </TkPrivate>
                    </TkText>
                    <TkText as="span" tone="muted" size="supporting">
                      · {t("uxWorkspace.triageFieldProduct")}:{" "}
                      {current.productTitle || productSummary?.title || t("common.unknown")}
                    </TkText>
                    {current.sourceCampaignName ? (
                      <TkText as="span" tone="muted" size="supporting">
                        · {t("uxWorkspace.triageFieldSource")}: {current.sourceCampaignName}
                      </TkText>
                    ) : null}
                  </TkCluster>
                </TkStack>

                <TkCluster gap="sm" align="center">
                  {expiry ? (
                    <TkBadge tone={expiry.tone}>
                      {t("uxWorkspace.triageFieldExpiry")}: {expiry.label}
                    </TkBadge>
                  ) : null}
                  {current.sampleTier ? (
                    <TkBadge tone="info">{creatorSampleTierLabel(t, current.sampleTier)}</TkBadge>
                  ) : null}
                  {current.systemTags.slice(0, 2).map((tag) => (
                    <TkBadge key={tag} tone="neutral">
                      {creatorSystemTagLabel(t, tag)}
                    </TkBadge>
                  ))}
                  {current.manualTags.slice(0, 2).map((tag) => (
                    <TkBadge key={tag.id} tone="neutral">
                      {tag.name}
                    </TkBadge>
                  ))}
                </TkCluster>
              </div>

              <div className="tk-v1-triage-metrics">
                <div className="tk-v1-triage-metric">
                  <span>{t("uxWorkspace.triageMetricGmv")}</span>
                  <strong>{formatCreatorGmv(current.creatorGmv, i18n.language)}</strong>
                </div>
                <div className="tk-v1-triage-metric">
                  <span>{t("uxWorkspace.triageMetricPostRate")}</span>
                  <strong>{formatPostRate(current.creatorPostRate, i18n.language)}</strong>
                </div>
                <div className="tk-v1-triage-metric">
                  <span>{t("uxWorkspace.triageMetricAvgViews")}</span>
                  <strong>
                    {formatCompactMetric(current.creatorAverageVideoViews, i18n.language)}
                  </strong>
                </div>
                <div className="tk-v1-triage-metric">
                  <span>{t("uxWorkspace.triageMetricUnitsSold")}</span>
                  <strong>{formatCompactMetric(current.creatorUnitsSold, i18n.language)}</strong>
                </div>
              </div>

              <div className="tk-v1-triage-reason">
                <TkText as="p" size="supporting">
                  {current.proposal?.operatorSummary || t("uxWorkspace.triageRationaleFallback")}
                </TkText>
                {!rowCanOperate ? (
                  <TkText as="p" tone="muted" size="supporting">
                    {t("uxWorkspace.triageReadOnlyNotice")}
                  </TkText>
                ) : null}
              </div>

              <div className="tk-v1-triage-actions">
                <TkButton
                  variant="primary"
                  disabled={!rowCanOperate || submittingAction !== null}
                  loading={submittingAction === "approve"}
                  onClick={() => void submitDecision("approve")}
                >
                  {t("uxWorkspace.triageApproveAction")} <TkKbd subtle>A</TkKbd>
                </TkButton>
                <TkButton
                  variant="secondary"
                  disabled={!rowCanOperate || submittingAction !== null}
                  loading={submittingAction === "reject"}
                  onClick={() => void submitDecision("reject")}
                >
                  {t("uxWorkspace.triageSoftRejectAction")} <TkKbd subtle>R</TkKbd>
                </TkButton>
                <TkButton
                  variant="ghost"
                  disabled={remainingItems.length <= 1 || submittingAction !== null}
                  onClick={goNext}
                >
                  {t("uxWorkspace.triageNextAction")} <TkKbd subtle>J</TkKbd>
                </TkButton>
                <TkButton variant="ghost" onClick={() => onOpenDetail(current)}>
                  {t("uxWorkspace.triageOpenDetailAction")} <TkKbd subtle>↵</TkKbd>
                </TkButton>
              </div>
            </article>
          </TkTriageStack>
        ) : (
          <div className="tk-v1-triage-complete">
            <TkSignalTrace
              state="complete"
              autoCalmMs={0}
              label={t("uxWorkspace.triageCompleteTitle")}
              detail={t("uxWorkspace.triageCompleteDetail", {
                approved: approvedCount,
                rejected: rejectedCount,
              })}
            />
            <TkCluster justify="start" gap="sm">
              <TkButton variant="primary" onClick={onExitFocus}>
                {t("uxWorkspace.triageBackToTable")} <TkKbd subtle>Esc</TkKbd>
              </TkButton>
            </TkCluster>
          </div>
        )}

        <div className="tk-v1-triage-shortcut-bar">
          <span>
            <TkKbd>A</TkKbd> {t("uxWorkspace.triageShortcutApprove")}
          </span>
          <span>
            <TkKbd>R</TkKbd> {t("uxWorkspace.triageShortcutReject")}
          </span>
          <span>
            <TkKbd>J</TkKbd>/<TkKbd>K</TkKbd> {t("uxWorkspace.triageShortcutNavigate")}
          </span>
          <span>
            <TkKbd>↵</TkKbd> {t("uxWorkspace.triageShortcutDetail")}
          </span>
          <span>
            <TkKbd>Esc</TkKbd> {t("uxWorkspace.triageShortcutExit")}
          </span>
        </div>
      </TkStack>
    </TkPanelBody>
  );
}
