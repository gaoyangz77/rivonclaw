import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  Calendar,
  Clock,
  Gift,
  Layers,
  MessageSquareText,
  Package,
  PieChart,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Truck,
} from "lucide-react";
import {
  TkActionCard,
  TkBadge,
  TkButton,
  TkCluster,
  TkTabs,
  TkText,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import { openPanelRoute } from "../../../lib/open-route.js";

export type CopilotCapabilityCategoryId =
  | "opsInventory"
  | "gmvMax"
  | "affiliateSample"
  | "csKnowledge"
  | "scheduledBriefings";

type CapabilityBadgeKind = "liveQuery" | "readOnly" | "actionable" | "scheduledPush";

type CardDeliveryMode = "send" | "prefill";

interface CopilotCommandCardSpec {
  id: string;
  badge: CapabilityBadgeKind;
  mode: CardDeliveryMode;
  icon: ReactNode;
}

const BADGE_TONE: Readonly<Record<CapabilityBadgeKind, TkBadgeTone>> = {
  liveQuery: "info",
  readOnly: "success",
  actionable: "warning",
  scheduledPush: "accent",
};

const CATEGORY_ORDER: readonly CopilotCapabilityCategoryId[] = [
  "opsInventory",
  "gmvMax",
  "affiliateSample",
  "csKnowledge",
  "scheduledBriefings",
];

const CATEGORY_CARDS: Readonly<Record<CopilotCapabilityCategoryId, readonly CopilotCommandCardSpec[]>> = {
  opsInventory: [
    {
      id: "returnsAttribution",
      badge: "liveQuery",
      mode: "send",
      icon: <AlertTriangle size={18} aria-hidden="true" />,
    },
    {
      id: "stockoutForecast",
      badge: "liveQuery",
      mode: "send",
      icon: <Package size={18} aria-hidden="true" />,
    },
    {
      id: "abnormalPackages",
      badge: "liveQuery",
      mode: "send",
      icon: <Truck size={18} aria-hidden="true" />,
    },
    {
      id: "spsDeductions",
      badge: "liveQuery",
      mode: "send",
      icon: <Activity size={18} aria-hidden="true" />,
    },
  ],
  gmvMax: [
    {
      id: "creativeRetention",
      badge: "readOnly",
      mode: "send",
      icon: <BarChart3 size={18} aria-hidden="true" />,
    },
    {
      id: "returnErodingProfit",
      badge: "readOnly",
      mode: "send",
      icon: <TrendingDown size={18} aria-hidden="true" />,
    },
    {
      id: "heroScalingGap",
      badge: "readOnly",
      mode: "send",
      icon: <Layers size={18} aria-hidden="true" />,
    },
    {
      id: "paidVsOrganic",
      badge: "readOnly",
      mode: "send",
      icon: <PieChart size={18} aria-hidden="true" />,
    },
  ],
  affiliateSample: [
    {
      id: "quotaAndCampaign",
      badge: "actionable",
      mode: "send",
      icon: <Send size={18} aria-hidden="true" />,
    },
    {
      id: "sampleApprovalList",
      badge: "actionable",
      mode: "send",
      icon: <Gift size={18} aria-hidden="true" />,
    },
    {
      id: "protectCreator",
      badge: "actionable",
      mode: "prefill",
      icon: <ShieldCheck size={18} aria-hidden="true" />,
    },
    {
      id: "overdueSampleCreators",
      badge: "liveQuery",
      mode: "send",
      icon: <Clock size={18} aria-hidden="true" />,
    },
  ],
  csKnowledge: [
    {
      id: "escalationReview",
      badge: "liveQuery",
      mode: "send",
      icon: <MessageSquareText size={18} aria-hidden="true" />,
    },
    {
      id: "unpaidRecoveryLift",
      badge: "readOnly",
      mode: "send",
      icon: <TrendingUp size={18} aria-hidden="true" />,
    },
    {
      id: "writeProductKnowledge",
      badge: "actionable",
      mode: "prefill",
      icon: <BookOpen size={18} aria-hidden="true" />,
    },
    {
      id: "pendingAfterSales",
      badge: "liveQuery",
      mode: "send",
      icon: <RotateCcw size={18} aria-hidden="true" />,
    },
  ],
  scheduledBriefings: [
    {
      id: "dailyMorningBriefing",
      badge: "scheduledPush",
      mode: "prefill",
      icon: <Bell size={18} aria-hidden="true" />,
    },
    {
      id: "weeklyOverdueCreators",
      badge: "scheduledPush",
      mode: "prefill",
      icon: <Calendar size={18} aria-hidden="true" />,
    },
    {
      id: "dailyStockoutAlert",
      badge: "scheduledPush",
      mode: "prefill",
      icon: <Boxes size={18} aria-hidden="true" />,
    },
    {
      id: "dailySpsWatch",
      badge: "scheduledPush",
      mode: "prefill",
      icon: <ShieldAlert size={18} aria-hidden="true" />,
    },
  ],
};

export function CopilotTrustStrip({ shopCount }: { shopCount: number }) {
  const { t } = useTranslation();

  return (
    <TkCluster
      gap="sm"
      align="center"
      className="agent-chat-trust-cluster"
      aria-label={t("agentChat.deck.trustAria")}
      data-testid="copilot-trust-strip"
    >
      {shopCount > 0 ? (
        <TkBadge tone="success" dot>
          {t("agentChat.deck.shopsConnected", { count: shopCount })}
        </TkBadge>
      ) : (
        <>
          <TkBadge tone="warning" dot>
            {t("agentChat.deck.noShopsConnected")}
          </TkBadge>
          <TkButton
            size="sm"
            variant="ghost"
            data-testid="copilot-connect-shop-cta"
            onClick={() => openPanelRoute("/commerce/tiktok-shops")}
          >
            {t("agentChat.deck.connectShopCta")}
          </TkButton>
        </>
      )}
      <TkBadge tone="info">{t("agentChat.deck.guardrailAdsReadOnly")}</TkBadge>
      <TkBadge tone="neutral">{t("agentChat.deck.guardrailConfirmWrite")}</TkBadge>
    </TkCluster>
  );
}

export function CopilotCommandDeck({
  hasConnectedShops,
  onSendPrompt,
  onPrefillDraft,
}: {
  hasConnectedShops: boolean;
  onSendPrompt: (prompt: string, topicId?: string) => void;
  onPrefillDraft: (prompt: string) => void;
}) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<CopilotCapabilityCategoryId>("opsInventory");

  const tabItems = CATEGORY_ORDER.map((categoryId) => ({
    id: categoryId,
    label: t(`agentChat.deck.tabs.${categoryId}`),
  }));

  const cards = CATEGORY_CARDS[activeCategory];

  return (
    <div className="agent-chat-deck" data-testid="copilot-command-deck">
      <TkTabs
        items={tabItems}
        value={activeCategory}
        onChange={(next) => setActiveCategory(next as CopilotCapabilityCategoryId)}
        label={t("agentChat.deck.tabsAria")}
        scrollable
        idPrefix="copilot-deck-tab"
      />
      <div
        role="tabpanel"
        aria-labelledby={`copilot-deck-tab-${activeCategory.toLowerCase()}`}
        className="agent-chat-deck-grid"
        data-testid={`copilot-deck-panel-${activeCategory}`}
      >
        {cards.map((card) => {
          const title = t(`agentChat.deck.cards.${card.id}.title`);
          const prompt = t(`agentChat.deck.cards.${card.id}.prompt`);
          const outcome = t(`agentChat.deck.cards.${card.id}.outcome`);
          const badgeLabel = t(`agentChat.deck.badges.${card.badge}`);
          const willSendDirectly = card.mode === "send" && hasConnectedShops;

          return (
            <TkActionCard
              key={card.id}
              interactive
              icon={card.icon}
              title={title}
              description={prompt}
              status={<TkBadge tone={BADGE_TONE[card.badge]}>{badgeLabel}</TkBadge>}
              body={
                <TkText as="span" size="micro" tone="accent" strong>
                  {outcome}
                </TkText>
              }
              data-testid={`copilot-deck-card-${card.id}`}
              data-delivery-mode={willSendDirectly ? "send" : "prefill"}
              onClick={() => {
                if (willSendDirectly) {
                  onSendPrompt(prompt, activeCategory);
                } else {
                  onPrefillDraft(prompt);
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
