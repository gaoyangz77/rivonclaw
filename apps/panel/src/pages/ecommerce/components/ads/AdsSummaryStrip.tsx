import { memo } from "react";
import { useTranslation } from "react-i18next";
import { TkBadge, TkMetric, TkPanel } from "../../../../components/design-system/index.js";

export interface AdsSummaryStripProps {
  totalAdvertisers: number;
  authorizedCount: number;
  attentionCount: number;
  coveredShopCount: number;
  totalShops: number;
}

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
        <TkPanel
          variant="framed"
          padding="md"
          className="module-ads-health-panel"
          data-testid="ads-7d-health-strip"
        >
          <div className="module-ads-health-top">
            <span className="module-ads-health-title">
              {t("onboardingModules.adsHealthStripTitle")}
            </span>
            <TkBadge tone="success" dot>
              {t("onboardingModules.adsReadOnlyBadge")}
            </TkBadge>
          </div>
          <div className="module-ads-health-grid">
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
          </div>
        </TkPanel>
      ) : null}

      <div className="ads-summary-strip ads-summary-strip-five" data-tutorial-id="ads-summary">
        <TkPanel padding="sm" className="ads-summary-item">
          <span>{t("adsManagement.totalAdvertisers")}</span>
          <strong>{totalAdvertisers}</strong>
        </TkPanel>
        <TkPanel padding="sm" className="ads-summary-item">
          <span>{t("adsManagement.authorizedAdvertisers")}</span>
          <strong>{authorizedCount}</strong>
        </TkPanel>
        <TkPanel padding="sm" className="ads-summary-item">
          <span>{t("adsManagement.needsAttention")}</span>
          <strong>{attentionCount}</strong>
        </TkPanel>
        <TkPanel padding="sm" className="ads-summary-item">
          <span>{t("adsManagement.adsReadyShops")}</span>
          <strong>
            {coveredShopCount}/{totalShops}
          </strong>
        </TkPanel>
      </div>
    </>
  );
});
