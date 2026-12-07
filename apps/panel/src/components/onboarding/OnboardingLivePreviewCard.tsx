import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw } from "lucide-react";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkKeyValueList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSignalTrace,
  TkStepTransition,
  TkTabs,
  TkText,
} from "../design-system/index.js";
import type { ShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";
import {
  buildInquiryPreview,
  buildSampleReviewPreview,
} from "../../lib/onboarding-preview-generator.js";

type PreviewTabId = "inquiry" | "sample";

export interface OnboardingLivePreviewCardProps {
  snapshot: ShopDiagnosticSnapshot;
  isDemo: boolean;
}

/**
 * Zero-risk read-only AI preview shown right after store connection (Phase I · Task 1.4).
 * Grounded purely in the seller's synced snapshot (or demo fixture); sends nothing externally.
 */
export function OnboardingLivePreviewCard({
  snapshot,
  isDemo,
}: OnboardingLivePreviewCardProps) {
  const { t } = useTranslation();
  const samplePreview = useMemo(() => buildSampleReviewPreview(snapshot), [snapshot]);
  const preferSample = snapshot.pendingSampleCount > 0 && samplePreview !== null;

  const [activeTab, setActiveTab] = useState<PreviewTabId>(preferSample ? "sample" : "inquiry");
  const [variantIndex, setVariantIndex] = useState(0);

  useEffect(() => {
    setActiveTab(preferSample ? "sample" : "inquiry");
  }, [snapshot.shopId, preferSample]);

  const inquiryPreview = useMemo(
    () => buildInquiryPreview(snapshot, isDemo, variantIndex),
    [snapshot, isDemo, variantIndex],
  );

  return (
    <TkPanel variant="framed" padding="none" data-testid="onboarding-live-preview">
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
              },
            ]}
          />

          <TkStepTransition
            stepKey={activeTab === "inquiry" ? `inquiry-${variantIndex}` : "sample"}
            direction={activeTab === "sample" ? 1 : -1}
          >
            {activeTab === "inquiry" ? (
              <TkFormStack gap="sm">
                <TkKeyValueList
                  columns="single"
                  labelWidth="md"
                  items={[
                    {
                      label: t("onboardingEntry.previewBuyerLabel", {
                        language: inquiryPreview.languageLabel,
                      }),
                      value: inquiryPreview.buyerMessage,
                    },
                    {
                      label: t("onboardingEntry.previewMeaningLabel"),
                      value: inquiryPreview.buyerChineseMeaning,
                    },
                  ]}
                />

                <TkSignalTrace
                  compact
                  state="complete"
                  autoCalmMs={0}
                  label={t("onboardingEntry.previewDraftReady")}
                  detail={inquiryPreview.productTitle}
                />

                <TkKeyValueList
                  columns="single"
                  labelWidth="md"
                  items={[
                    {
                      label: t("onboardingEntry.previewReplyLabel", {
                        language: inquiryPreview.languageLabel,
                      }),
                      value: inquiryPreview.replyDraft,
                    },
                    {
                      label: t("onboardingEntry.previewMeaningLabel"),
                      value: inquiryPreview.replyChineseMeaning,
                    },
                  ]}
                />

                <TkCluster justify="end">
                  <TkButton
                    size="sm"
                    variant="ghost"
                    leadingIcon={<RefreshCw size={14} strokeWidth={1.75} />}
                    onClick={() => setVariantIndex((prev) => prev + 1)}
                  >
                    {t("onboardingEntry.previewSimulateAnother")}
                  </TkButton>
                </TkCluster>
              </TkFormStack>
            ) : samplePreview ? (
              <TkFormStack gap="sm">
                <TkCluster justify="between" align="center">
                  <TkText tone="default" as="span">
                    <strong>{samplePreview.sample.creatorName}</strong>{" "}
                    {samplePreview.sample.creatorUsername}
                  </TkText>
                  <TkBadge
                    tone={samplePreview.verdict === "approve" ? "success" : "warning"}
                    dot
                  >
                    {samplePreview.verdict === "approve"
                      ? t("onboardingEntry.previewSampleVerdictApprove")
                      : t("onboardingEntry.previewSampleVerdictReview")}
                  </TkBadge>
                </TkCluster>

                <TkKeyValueList
                  labelWidth="sm"
                  items={[
                    {
                      label: t("onboardingEntry.previewSampleCreator"),
                      value: samplePreview.sample.creatorUsername || samplePreview.sample.creatorName,
                    },
                    {
                      label: t("onboardingEntry.previewSampleProduct"),
                      value: samplePreview.sample.productTitle || "—",
                    },
                    {
                      label: t("onboardingEntry.previewSampleGmv"),
                      value: samplePreview.formattedGmv,
                    },
                    {
                      label: t("onboardingEntry.previewSampleFulfillment"),
                      value: `${samplePreview.fulfillmentRate}%`,
                    },
                    {
                      label: t("onboardingEntry.previewSampleViews"),
                      value: samplePreview.formattedViews,
                    },
                  ]}
                />

                <TkText tone="secondary" size="supporting" as="p">
                  {t(`onboardingEntry.${samplePreview.reasonKey}`, {
                    rate: samplePreview.fulfillmentRate,
                    product: samplePreview.sample.productTitle,
                  })}
                </TkText>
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
