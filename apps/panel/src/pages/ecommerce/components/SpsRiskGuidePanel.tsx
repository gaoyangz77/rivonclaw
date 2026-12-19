import type { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkInset,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { ChatIcon } from "../../../components/icons.js";
import { useToast } from "../../../components/Toast.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import {
  formatShopScopeForPrompt,
  handoffPromptToAgentChat,
} from "../ops-agent-handoff.js";
import type { SpsScopeShop } from "../sps-analytics.js";

function resolveSpsMetricGuide(
  t: TFunction,
  metricCode: GQL.SpsAnalyticsMetricCode,
): { metricName: string; triggers: string; impactAndOutput: string } {
  switch (metricCode) {
    case "OTDR":
      return {
        metricName: t("shopAnalytics.metrics.OTDR"),
        triggers: t("opsDiscovery.sps.guide.OTDR.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.OTDR.impactAndOutput"),
      };
    case "NRR":
      return {
        metricName: t("shopAnalytics.metrics.NRR"),
        triggers: t("opsDiscovery.sps.guide.NRR.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.NRR.impactAndOutput"),
      };
    case "NBFR":
      return {
        metricName: t("shopAnalytics.metrics.NBFR"),
        triggers: t("opsDiscovery.sps.guide.NBFR.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.NBFR.impactAndOutput"),
      };
    case "SFCR":
      return {
        metricName: t("shopAnalytics.metrics.SFCR"),
        triggers: t("opsDiscovery.sps.guide.SFCR.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.SFCR.impactAndOutput"),
      };
    case "AHT":
      return {
        metricName: t("shopAnalytics.metrics.AHT"),
        triggers: t("opsDiscovery.sps.guide.AHT.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.AHT.impactAndOutput"),
      };
    case "IM_DSAT":
      return {
        metricName: t("shopAnalytics.metrics.IM_DSAT"),
        triggers: t("opsDiscovery.sps.guide.IM_DSAT.triggers"),
        impactAndOutput: t("opsDiscovery.sps.guide.IM_DSAT.impactAndOutput"),
      };
  }
}

export interface SpsRiskGuidePanelProps {
  metricCode: GQL.SpsAnalyticsMetricCode;
  metricShortLabel: string;
  scopeShops: readonly SpsScopeShop[];
  selectedShopIds: readonly string[];
}

export function SpsRiskGuidePanel({
  metricCode,
  metricShortLabel,
  scopeShops,
  selectedShopIds,
}: SpsRiskGuidePanelProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const guide = resolveSpsMetricGuide(t, metricCode);
  const selectedSet = new Set(selectedShopIds);
  const targetShops =
    selectedSet.size > 0
      ? scopeShops.filter((shop) => selectedSet.has(shop.id))
      : scopeShops;
  const shopNames = targetShops.map(
    (shop) => shopDisplayLabel({ alias: shop.alias, shopName: shop.shopName }).text,
  );
  const scope = formatShopScopeForPrompt(shopNames, t("opsDiscovery.sps.defaultScope"));

  function handleInvestigate() {
    const prompt = t("opsDiscovery.sps.investigatePrompt", {
      scope,
      metricCode: metricShortLabel,
      metricName: guide.metricName,
    });
    handoffPromptToAgentChat({
      prompt,
      toastMessage: t("opsDiscovery.handoffToast"),
      showToast,
    });
  }

  return (
    <TkPanel as="section" padding="none" data-testid="sps-risk-guide-panel">
      <TkPanelHeader
        headingLevel={2}
        eyebrow={t("opsDiscovery.sps.eyebrow")}
        title={`${metricShortLabel} · ${guide.metricName}`}
        description={t("opsDiscovery.sps.subtitle")}
        actions={
          <TkCluster>
            <span data-testid="sps-risk-positioning-badge">
              <TkBadge tone="warning" dot>
                {t("opsDiscovery.sps.positioningBadge")}
              </TkBadge>
            </span>
            <TkButton
              variant="primary"
              size="sm"
              leadingIcon={<ChatIcon size={16} />}
              onClick={handleInvestigate}
              data-testid="sps-ai-investigate-btn"
            >
              {t("opsDiscovery.sps.investigateCta")}
            </TkButton>
          </TkCluster>
        }
      />
      <TkPanelBody>
        <div className="sps-risk-guide-grid">
          <TkInset
            tone="subtle"
            padding="md"
            className="sps-risk-guide-tile"
            data-testid="sps-risk-triggers-tile"
          >
            <TkText as="h3" tone="muted" size="supporting" strong>
              {t("opsDiscovery.sps.triggerHeading")}
            </TkText>
            <TkText as="p" size="body">
              {guide.triggers}
            </TkText>
          </TkInset>
          <TkInset
            tone="accent"
            padding="md"
            className="sps-risk-guide-tile"
            data-testid="sps-risk-impact-tile"
          >
            <TkText as="h3" tone="accent" size="supporting" strong>
              {t("opsDiscovery.sps.actionHeading")}
            </TkText>
            <TkText as="p" size="body">
              {guide.impactAndOutput}
            </TkText>
          </TkInset>
        </div>
      </TkPanelBody>
    </TkPanel>
  );
}
