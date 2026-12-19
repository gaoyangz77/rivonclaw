import type { ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkActionCard,
  TkBadge,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../../components/design-system/index.js";
import { EcommerceIcon, UsageIcon, VideoIcon } from "../../../../components/icons.js";
import { useToast } from "../../../../components/Toast.js";
import { shopDisplayLabel } from "../../../../lib/shop-display.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  formatShopScopeForPrompt,
  handoffPromptToAgentChat,
} from "../../ops-agent-handoff.js";

interface AdsDiagnosticCardItem {
  id: "creative-fatigue" | "return-erosion" | "multi-shop-roi";
  icon: ReactNode;
  title: string;
  description: string;
  deliverable: string;
  prompt: string;
}

export const AdsDiagnosticWorkbench = observer(function AdsDiagnosticWorkbench() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { showToast } = useToast();

  const connectedShopNames = (entityStore.shops ?? [])
    .filter((shop) => shop.platform === "TIKTOK_SHOP" && shop.authStatus !== "DISCONNECTED")
    .map((shop) => shopDisplayLabel({ alias: shop.alias, shopName: shop.shopName }).text);
  const scope = formatShopScopeForPrompt(connectedShopNames, t("opsDiscovery.ads.defaultScope"));

  const cards: AdsDiagnosticCardItem[] = [
    {
      id: "creative-fatigue",
      icon: <VideoIcon size={18} />,
      title: t("opsDiscovery.ads.cards.creativeFatigue.title"),
      description: t("opsDiscovery.ads.cards.creativeFatigue.description"),
      deliverable: t("opsDiscovery.ads.cards.creativeFatigue.deliverable"),
      prompt: t("opsDiscovery.ads.cards.creativeFatigue.prompt", { scope }),
    },
    {
      id: "return-erosion",
      icon: <EcommerceIcon size={18} />,
      title: t("opsDiscovery.ads.cards.returnErosion.title"),
      description: t("opsDiscovery.ads.cards.returnErosion.description"),
      deliverable: t("opsDiscovery.ads.cards.returnErosion.deliverable"),
      prompt: t("opsDiscovery.ads.cards.returnErosion.prompt", { scope }),
    },
    {
      id: "multi-shop-roi",
      icon: <UsageIcon size={18} />,
      title: t("opsDiscovery.ads.cards.multiShopRoi.title"),
      description: t("opsDiscovery.ads.cards.multiShopRoi.description"),
      deliverable: t("opsDiscovery.ads.cards.multiShopRoi.deliverable"),
      prompt: t("opsDiscovery.ads.cards.multiShopRoi.prompt", { scope }),
    },
  ];

  return (
    <TkPanel as="section" padding="none" data-testid="ads-diagnostic-workbench">
      <TkPanelHeader
        headingLevel={2}
        eyebrow={t("opsDiscovery.ads.eyebrow")}
        title={t("opsDiscovery.ads.title")}
        description={t("opsDiscovery.ads.subtitle")}
        actions={
          <span data-testid="ads-readonly-promise-badge">
            <TkBadge tone="success" dot>
              {t("opsDiscovery.ads.readOnlyBadge")}
            </TkBadge>
          </span>
        }
      />
      <TkPanelBody>
        <div className="ads-diagnostic-grid">
          {cards.map((card) => (
            <TkActionCard
              key={card.id}
              interactive
              icon={card.icon}
              title={card.title}
              description={card.description}
              body={
                <TkText as="span" tone="accent" size="supporting" strong>
                  {card.deliverable}
                </TkText>
              }
              onClick={() =>
                handoffPromptToAgentChat({
                  prompt: card.prompt,
                  toastMessage: t("opsDiscovery.handoffToast"),
                  showToast,
                })
              }
              data-testid={`ads-diag-card-${card.id}`}
            />
          ))}
        </div>
      </TkPanelBody>
    </TkPanel>
  );
});
