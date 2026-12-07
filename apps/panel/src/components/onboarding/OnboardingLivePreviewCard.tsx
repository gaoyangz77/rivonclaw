import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, RefreshCw, RotateCcw, SkipForward, X } from "lucide-react";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkKbd,
  TkNumberTicker,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmented,
  TkSignalTrace,
  TkStepTransition,
  TkStreamingText,
  TkTabs,
  TkText,
  TkTriageStack,
  type TkTriageExitDirection,
} from "../design-system/index.js";
import { useOptionalToast } from "../Toast.js";
import type { ShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";
import {
  buildInquiryPreview,
  buildSampleReviewQueue,
  type OnboardingInquiryTone,
} from "../../lib/onboarding-preview-generator.js";

type PreviewTabId = "inquiry" | "sample";

const DRAFT_PULSE_MS = 260;

export interface OnboardingLivePreviewCardProps {
  snapshot: ShopDiagnosticSnapshot;
  isDemo: boolean;
  /** Opens real-shop OAuth connection flow (used on sandbox completion CTA in demo mode). */
  onConnectShop?: () => void;
}

function isInstantPreviewMode(): boolean {
  if (typeof import.meta !== "undefined" && import.meta.env?.MODE === "test") return true;
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return true;
  }
  return false;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return target.isContentEditable || Boolean(target.closest('[contenteditable="true"]'));
}

function formatUsdTicker(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

/**
 * Interactive zero-risk AI sandbox shown right after store connection (Phase I · 30s AI Cockpit).
 * Grounded purely in the seller's synced snapshot (or demo fixture); sends nothing externally.
 */
export function OnboardingLivePreviewCard({
  snapshot,
  isDemo,
  onConnectShop,
}: OnboardingLivePreviewCardProps) {
  const { t } = useTranslation();
  const toast = useOptionalToast();
  const cardRef = useRef<HTMLElement | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sampleQueue = useMemo(
    () => buildSampleReviewQueue(snapshot, isDemo, 3),
    [snapshot, isDemo],
  );
  const preferSample = snapshot.pendingSampleCount > 0 && sampleQueue.length > 0;

  const [activeTab, setActiveTab] = useState<PreviewTabId>(preferSample ? "sample" : "inquiry");
  const [variantIndex, setVariantIndex] = useState(0);
  const [tone, setTone] = useState<OnboardingInquiryTone>("friendly");
  const [isGenerating, setIsGenerating] = useState(false);
  const [adoptedReply, setAdoptedReply] = useState(false);

  const [triageIndex, setTriageIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<TkTriageExitDirection>("skip");
  const [triageDecisions, setTriageDecisions] = useState<Record<string, TkTriageExitDirection>>({});

  useEffect(() => {
    setActiveTab(preferSample ? "sample" : "inquiry");
    setVariantIndex(0);
    setTone("friendly");
    setAdoptedReply(false);
    setIsGenerating(false);
    setTriageIndex(0);
    setExitDirection("skip");
    setTriageDecisions({});
  }, [snapshot.shopId, preferSample]);

  useEffect(() => {
    return () => {
      if (draftTimerRef.current !== null) {
        clearTimeout(draftTimerRef.current);
      }
    };
  }, []);

  const triggerDraftPulse = useCallback(() => {
    setAdoptedReply(false);
    if (draftTimerRef.current !== null) {
      clearTimeout(draftTimerRef.current);
      draftTimerRef.current = null;
    }
    if (isInstantPreviewMode()) {
      setIsGenerating(false);
      return;
    }
    setIsGenerating(true);
    draftTimerRef.current = setTimeout(() => {
      draftTimerRef.current = null;
      setIsGenerating(false);
    }, DRAFT_PULSE_MS);
  }, []);

  const handleNextQuestion = useCallback(() => {
    setVariantIndex((prev) => prev + 1);
    triggerDraftPulse();
  }, [triggerDraftPulse]);

  const handleSelectTone = useCallback(
    (nextTone: OnboardingInquiryTone) => {
      if (nextTone === tone) return;
      setTone(nextTone);
      triggerDraftPulse();
    },
    [tone, triggerDraftPulse],
  );

  const handleAdoptReply = useCallback(() => {
    setAdoptedReply(true);
    toast?.showToast(t("onboardingEntry.previewAdoptToastTitle"), {
      type: "ai",
      description: t("onboardingEntry.previewAdoptToastDesc"),
    });
  }, [t, toast]);

  const currentSample = sampleQueue[triageIndex] ?? null;

  const handleTriage = useCallback(
    (action: TkTriageExitDirection) => {
      if (!currentSample) return;
      setExitDirection(action);
      setTriageDecisions((prev) => ({ ...prev, [currentSample.sample.id]: action }));
      setTriageIndex((prev) => prev + 1);

      const toastTitleKey =
        action === "approve"
          ? "onboardingEntry.previewTriageToastApprove"
          : action === "reject"
            ? "onboardingEntry.previewTriageToastReject"
            : "onboardingEntry.previewTriageToastSkip";

      toast?.showToast(
        t(toastTitleKey, { creator: currentSample.sample.creatorName }),
        {
          type: "ai",
          description: t("onboardingEntry.previewTriageToastDesc"),
        },
      );
    },
    [currentSample, t, toast],
  );

  const handleResetTriage = useCallback(() => {
    setTriageDecisions({});
    setExitDirection("skip");
    setTriageIndex(0);
  }, []);

  useEffect(() => {
    if (activeTab !== "sample" || !currentSample) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) {
        return;
      }
      if (isEditableElement(event.target) || isEditableElement(document.activeElement)) {
        return;
      }
      // Do not intercept shortcuts when an external modal/palette sits above this card.
      const dialogs = document.querySelectorAll('[role="dialog"]');
      for (const dialog of dialogs) {
        if (!cardRef.current || !dialog.contains(cardRef.current)) {
          return;
        }
      }

      const key = event.key.toLowerCase();
      if (key === "a") {
        event.preventDefault();
        handleTriage("approve");
      } else if (key === "r") {
        event.preventDefault();
        handleTriage("reject");
      } else if (key === "s") {
        event.preventDefault();
        handleTriage("skip");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeTab, currentSample, handleTriage]);

  const inquiryPreview = useMemo(
    () => buildInquiryPreview(snapshot, isDemo, variantIndex, tone),
    [snapshot, isDemo, variantIndex, tone],
  );

  const triageStats = useMemo(() => {
    let triagedCount = 0;
    let approvedCount = 0;
    let rejectedCount = 0;
    let skippedCount = 0;
    let estimatedMinutesSaved = 0;
    let coveredGmvUsd = 0;

    for (const item of sampleQueue) {
      const decision = triageDecisions[item.sample.id];
      if (!decision) continue;
      triagedCount += 1;
      if (decision === "approve") approvedCount += 1;
      else if (decision === "reject") rejectedCount += 1;
      else skippedCount += 1;
      estimatedMinutesSaved += item.estimatedMinutesSaved;
      coveredGmvUsd += item.gmv30dUsd;
    }

    return {
      triagedCount,
      approvedCount,
      rejectedCount,
      skippedCount,
      estimatedMinutesSaved,
      coveredGmvUsd,
    };
  }, [sampleQueue, triageDecisions]);

  return (
    <TkPanel
      variant="framed"
      padding="none"
      data-testid="onboarding-live-preview"
      innerRef={cardRef}
    >
      <TkPanelHeader
        headingLevel={3}
        title={t("onboardingEntry.previewTitle")}
        actions={<TkBadge tone="info">{t("onboardingEntry.previewReadOnlyBadge")}</TkBadge>}
      />
      <TkPanelBody padding="sm">
        <TkFormStack gap="sm">
          <TkTabs
            label={t("onboardingEntry.previewTitle")}
            value={activeTab}
            onChange={(next) => setActiveTab(next as PreviewTabId)}
            items={[
              {
                id: "inquiry",
                label: t("onboardingEntry.previewTabInquiry"),
              },
              {
                id: "sample",
                label: t("onboardingEntry.previewTabSample"),
                count: sampleQueue.length > 0 ? sampleQueue.length : undefined,
              },
            ]}
          />

          <TkStepTransition
            stepKey={activeTab}
            direction={activeTab === "sample" ? 1 : -1}
          >
            {activeTab === "inquiry" ? (
              <TkFormStack gap="sm">
                <TkCluster justify="between" align="center">
                  <TkSegmented
                    size="sm"
                    label={t("onboardingEntry.previewToneLabel")}
                    value={tone}
                    onChange={(next) => handleSelectTone(next as OnboardingInquiryTone)}
                    items={[
                      { id: "friendly", label: t("onboardingEntry.previewToneFriendly") },
                      { id: "concise", label: t("onboardingEntry.previewToneConcise") },
                      { id: "conversion", label: t("onboardingEntry.previewToneConversion") },
                    ]}
                  />
                  <TkButton
                    size="sm"
                    variant="ghost"
                    leadingIcon={<RefreshCw size={14} strokeWidth={1.75} />}
                    onClick={handleNextQuestion}
                  >
                    {t("onboardingEntry.previewSimulateAnother")}
                  </TkButton>
                </TkCluster>

                <div className="tk-v1-chat-preview" data-testid="onboarding-chat-preview">
                  <div className="tk-v1-chat-bubble tk-v1-chat-bubble-buyer">
                    <div className="tk-v1-chat-meta">
                      <span>
                        {t("onboardingEntry.previewBuyerLabel", {
                          language: inquiryPreview.languageLabel,
                        })}
                      </span>
                      <TkBadge tone="neutral">
                        {inquiryPreview.priceText
                          ? `${inquiryPreview.productTitle} · ${inquiryPreview.priceText}`
                          : inquiryPreview.productTitle}
                      </TkBadge>
                    </div>
                    <div>{inquiryPreview.buyerMessage}</div>
                    <div className="tk-v1-chat-translation">
                      {t("onboardingEntry.previewMeaningLabel")}：{inquiryPreview.buyerChineseMeaning}
                    </div>
                  </div>

                  <TkSignalTrace
                    compact
                    state={isGenerating ? "acting" : "complete"}
                    autoCalmMs={0}
                    label={
                      isGenerating
                        ? t("onboardingEntry.previewDraftGenerating")
                        : adoptedReply
                          ? t("onboardingEntry.previewReplyAdoptedStatus")
                          : t("onboardingEntry.previewDraftReady")
                    }
                    detail={inquiryPreview.productTitle}
                  />

                  <div
                    className={`tk-v1-chat-bubble ${
                      adoptedReply ? "tk-v1-chat-bubble-sent" : "tk-v1-chat-bubble-ai"
                    }`}
                    data-testid="onboarding-ai-bubble"
                  >
                    <div className="tk-v1-chat-meta">
                      <span>
                        {t("onboardingEntry.previewReplyLabel", {
                          language: inquiryPreview.languageLabel,
                        })}
                      </span>
                      <TkBadge tone={adoptedReply ? "success" : "info"} dot={adoptedReply}>
                        {adoptedReply
                          ? t("onboardingEntry.previewReplyAdoptedBadge")
                          : inquiryPreview.productTitle}
                      </TkBadge>
                    </div>
                    <div>
                      {isGenerating ? (
                        <TkText tone="muted" size="supporting" as="span">
                          {t("onboardingEntry.previewDraftGenerating")}
                        </TkText>
                      ) : (
                        <TkStreamingText
                          key={`${snapshot.shopId}-${variantIndex}-${tone}`}
                          text={inquiryPreview.replyDraft}
                          active={!adoptedReply}
                        />
                      )}
                    </div>
                    {!isGenerating ? (
                      <div className="tk-v1-chat-translation">
                        {t("onboardingEntry.previewMeaningLabel")}：{inquiryPreview.replyChineseMeaning}
                      </div>
                    ) : null}
                  </div>
                </div>

                <TkCluster justify="between" align="center">
                  <TkText tone="muted" size="supporting" as="span">
                    {t("onboardingEntry.previewReadOnlyFootnote")}
                  </TkText>
                  <TkButton
                    size="sm"
                    variant={adoptedReply ? "secondary" : "primary"}
                    leadingIcon={<Check size={14} strokeWidth={2} />}
                    disabled={isGenerating || adoptedReply}
                    onClick={handleAdoptReply}
                  >
                    {adoptedReply
                      ? t("onboardingEntry.previewReplyAdoptedCta")
                      : t("onboardingEntry.previewAdoptReplyCta")}
                  </TkButton>
                </TkCluster>
              </TkFormStack>
            ) : sampleQueue.length > 0 ? (
              <TkFormStack gap="sm">
                <div className="tk-v1-triage-progress" data-testid="onboarding-triage-progress">
                  <span>
                    {t("onboardingEntry.previewTriageProgressTriaged")}{" "}
                    <strong>
                      <TkNumberTicker value={triageStats.triagedCount} /> / {sampleQueue.length}
                    </strong>{" "}
                    {t("onboardingEntry.previewTriageProgressCreatorsUnit")}
                  </span>
                  <TkCluster gap="md" align="center">
                    <span>
                      {t("onboardingEntry.previewTriageProgressTimeSaved")}{" "}
                      <strong>
                        <TkNumberTicker value={triageStats.estimatedMinutesSaved} />
                      </strong>{" "}
                      {t("onboardingEntry.previewTriageProgressMinutesUnit")}
                    </span>
                    <span>
                      {t("onboardingEntry.previewTriageProgressCoveredGmv")}{" "}
                      <strong>
                        <TkNumberTicker
                          value={triageStats.coveredGmvUsd}
                          format={formatUsdTicker}
                        />
                      </strong>
                    </span>
                  </TkCluster>
                </div>

                {currentSample ? (
                  <TkTriageStack itemKey={currentSample.sample.id} exitDirection={exitDirection}>
                    <div className="tk-v1-triage-card" data-testid="onboarding-triage-card">
                      <div className="tk-v1-triage-card-head">
                        <TkCluster gap="sm" align="center">
                          <TkText tone="default" as="span">
                            <strong>{currentSample.sample.creatorName}</strong>{" "}
                            {currentSample.sample.creatorUsername}
                          </TkText>
                          <TkBadge tone="neutral">
                            {`${triageIndex + 1} / ${sampleQueue.length}`}
                          </TkBadge>
                        </TkCluster>
                        <TkBadge
                          tone={currentSample.verdict === "approve" ? "success" : "warning"}
                          dot
                        >
                          {currentSample.verdict === "approve"
                            ? t("onboardingEntry.previewSampleVerdictApprove")
                            : t("onboardingEntry.previewSampleVerdictReview")}
                        </TkBadge>
                      </div>

                      <div className="tk-v1-triage-metrics">
                        <div className="tk-v1-triage-metric">
                          <span>{t("onboardingEntry.previewSampleGmv")}</span>
                          <strong>{currentSample.formattedGmv}</strong>
                        </div>
                        <div className="tk-v1-triage-metric">
                          <span>{t("onboardingEntry.previewSampleFulfillment")}</span>
                          <strong>{`${currentSample.fulfillmentRate}%`}</strong>
                        </div>
                        <div className="tk-v1-triage-metric">
                          <span>{t("onboardingEntry.previewSampleViews")}</span>
                          <strong>{currentSample.formattedViews}</strong>
                        </div>
                        <div className="tk-v1-triage-metric">
                          <span>{t("onboardingEntry.previewSampleProduct")}</span>
                          <strong>{currentSample.sample.productTitle || "—"}</strong>
                        </div>
                      </div>

                      <div className="tk-v1-triage-reason">
                        <TkText tone="default" size="supporting" as="p">
                          {t(
                            currentSample.verdict === "approve"
                              ? "onboardingEntry.previewSampleReasonApprove"
                              : "onboardingEntry.previewSampleReasonReview",
                            {
                              rate: currentSample.fulfillmentRate,
                              product: currentSample.sample.productTitle,
                            },
                          )}
                        </TkText>
                      </div>

                      <div className="tk-v1-triage-actions">
                        <TkButton
                          size="sm"
                          variant="primary"
                          leadingIcon={<Check size={14} strokeWidth={2} />}
                          onClick={() => handleTriage("approve")}
                        >
                          {t("onboardingEntry.previewTriageApprove")} <TkKbd>A</TkKbd>
                        </TkButton>
                        <TkButton
                          size="sm"
                          variant="secondary"
                          leadingIcon={<X size={14} strokeWidth={2} />}
                          onClick={() => handleTriage("reject")}
                        >
                          {t("onboardingEntry.previewTriageReject")} <TkKbd>R</TkKbd>
                        </TkButton>
                        <TkButton
                          size="sm"
                          variant="ghost"
                          leadingIcon={<SkipForward size={14} strokeWidth={1.75} />}
                          onClick={() => handleTriage("skip")}
                        >
                          {t("onboardingEntry.previewTriageSkip")} <TkKbd subtle>S</TkKbd>
                        </TkButton>
                      </div>

                      <div className="tk-v1-triage-shortcut-bar">
                        <span>
                          <TkKbd>A</TkKbd> {t("onboardingEntry.previewTriageShortcutApprove")}
                        </span>
                        <span>
                          <TkKbd>R</TkKbd> {t("onboardingEntry.previewTriageShortcutReject")}
                        </span>
                        <span>
                          <TkKbd>S</TkKbd> {t("onboardingEntry.previewTriageShortcutSkip")}
                        </span>
                      </div>
                    </div>
                  </TkTriageStack>
                ) : (
                  <div className="tk-v1-triage-complete" data-testid="onboarding-triage-complete">
                    <TkSignalTrace
                      compact
                      state="complete"
                      autoCalmMs={0}
                      label={t("onboardingEntry.previewTriageCompleteTitle", {
                        count: sampleQueue.length,
                      })}
                      detail={t("onboardingEntry.previewTriageCompleteDetail", {
                        approved: triageStats.approvedCount,
                        rejected: triageStats.rejectedCount,
                        skipped: triageStats.skippedCount,
                        minutes: triageStats.estimatedMinutesSaved,
                      })}
                    />
                    <div className="tk-v1-triage-actions">
                      <TkButton
                        size="sm"
                        variant="secondary"
                        leadingIcon={<RotateCcw size={14} strokeWidth={1.75} />}
                        onClick={handleResetTriage}
                      >
                        {t("onboardingEntry.previewTriageReplay")}
                      </TkButton>
                      {isDemo && onConnectShop ? (
                        <TkButton size="sm" variant="primary" onClick={onConnectShop}>
                          {t("onboardingEntry.connectRealShop")}
                        </TkButton>
                      ) : null}
                    </div>
                  </div>
                )}
              </TkFormStack>
            ) : (
              <TkText tone="muted" size="supporting" as="p">
                {t("onboardingEntry.previewSampleEmpty")}
              </TkText>
            )}
          </TkStepTransition>
        </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
}
