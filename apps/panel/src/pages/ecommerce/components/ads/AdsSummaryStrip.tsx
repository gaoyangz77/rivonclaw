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

  return (
    <>
      {totalAdvertisers > 0 ? (
        <TkSection
          title={t("onboardingModules.adsHealthStripTitle")}
          action={
            <TkBadge tone="success" dot>
              {t("onboardingModules.adsReadOnlyBadge")}
            </TkBadge>
          }
          data-testid="ads-health-strip"
        >
          <TkStatGrid>
            <TkMetric
              label={t("onboardingModules.adsHealthAuthorizedLabel")}
              value={`${authorizedCount} / ${totalAdvertisers}`}
            />
            <TkMetric
              label={t("onboardingModules.adsHealthGmvMaxShopsLabel")}
              value={`${coveredShopCount} / ${totalShops}`}
            />
            <TkMetric
              label={t("onboardingModules.adsHealthSyncLabel")}
              value={
                attentionCount === 0
                  ? t("onboardingModules.adsHealthHealthyValue")
                  : t("onboardingModules.adsHealthAttentionValue", {
                      count: attentionCount,
                    })
              }
            />
          </TkStatGrid>
        </TkSection>
      ) : null}

      <TkStatGrid minItemWidth="sm" data-tutorial-id="ads-summary">
        <TkMetric label={t("adsManagement.totalAdvertisers")} value={String(totalAdvertisers)} />
        <TkMetric
          label={t("adsManagement.authorizedAdvertisers")}
          value={String(authorizedCount)}
        />
        <TkMetric label={t("adsManagement.needsAttention")} value={String(attentionCount)} />
        <TkMetric
          label={t("adsManagement.adsReadyShops")}
          value={`${coveredShopCount}/${totalShops}`}
        />
      </TkStatGrid>
    </>
  );
});
