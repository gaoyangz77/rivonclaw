import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkMetric,
  TkSection,
  TkStatGrid,
} from "../../../../components/design-system/index.js";

export interface AdsSummaryStripProps {
  totalAdvertisers: number;
  authorizedCount: number;
  attentionCount: number;
  coveredShopCount: number;
  totalShops: number;
}

/**
 * The numbers of the ads page (README 6.19 numbers part): the read-only health overview, once an
 * account is connected, and the four account counts, each a `TkStatGrid` of `TkMetric`.
 */
export const AdsSummaryStrip = memo(function AdsSummaryStrip({
  totalAdvertisers,
  authorizedCount,
  attentionCount,
  coveredShopCount,
  totalShops,
}: AdsSummaryStripProps) {
  const { t } = useTranslation();

  const metricGrid = (
    <TkStatGrid minItemWidth="sm" data-tutorial-id="ads-summary">
      <TkMetric label={t("adsManagement.totalAdvertisers")} value={String(totalAdvertisers)} />
      <TkMetric
        label={t("adsManagement.authorizedAdvertisers")}
        value={`${authorizedCount} / ${totalAdvertisers}`}
      />
      <TkMetric
        label={t("adsManagement.needsAttention")}
        value={String(attentionCount)}
        note={
          totalAdvertisers > 0
            ? attentionCount === 0
              ? t("onboardingModules.adsHealthHealthyValue")
              : t("onboardingModules.adsHealthAttentionValue", {
                  count: attentionCount,
                })
            : undefined
        }
      />
      <TkMetric
        label={t("adsManagement.adsReadyShops")}
        value={`${coveredShopCount} / ${totalShops}`}
      />
    </TkStatGrid>
  );

  if (totalAdvertisers > 0) {
    return (
      <TkSection
        headingLevel={2}
        title={t("onboardingModules.adsHealthStripTitle")}
        action={
          <TkBadge tone="success" dot>
            {t("onboardingModules.adsReadOnlyBadge")}
          </TkBadge>
        }
        data-testid="ads-health-strip"
      >
        {metricGrid}
      </TkSection>
    );
  }

  return metricGrid;
});
