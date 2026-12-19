import { useEffect, useState, type ReactNode } from "react";
import type { TFunction } from "i18next";
import { Boxes, Headset, TrendingUp, UserCheck } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { backendChannelsApi } from "../../../api/backend-channels.js";
import {
  TkActionCard,
  TkBadge,
  TkButton,
  TkCluster,
  TkDisclosure,
  TkInset,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { ScheduledTaskPreset } from "../scheduled-task-form.js";

export interface ScheduledReportTemplateSpec {
  id: "dailyOps" | "weeklyCreators" | "dailyInventory" | "weeklySupport";
  cronExpr: string;
  badgeTone: "accent" | "info";
  emphasis?: "primary";
  icon: ReactNode;
  titleKey: string;
  scheduleBadgeKey: string;
  descriptionKey: string;
  previewKey: string;
  taskDescriptionKey: string;
  promptKey: string;
  preferredToolIds: readonly GQL.ToolId[];
}

export const SCHEDULED_REPORT_TEMPLATES: readonly ScheduledReportTemplateSpec[] = [
  {
    id: "dailyOps",
    cronExpr: "0 9 * * *",
    badgeTone: "accent",
    emphasis: "primary",
    icon: <TrendingUp size={18} aria-hidden="true" />,
    titleKey: "backendScheduledTasks.templates.dailyOps.title",
    scheduleBadgeKey: "backendScheduledTasks.templates.dailyOps.scheduleBadge",
    descriptionKey: "backendScheduledTasks.templates.dailyOps.description",
    previewKey: "backendScheduledTasks.templates.dailyOps.preview",
    taskDescriptionKey: "backendScheduledTasks.templates.dailyOps.taskDescription",
    promptKey: "backendScheduledTasks.templates.dailyOps.prompt",
    preferredToolIds: [
      GQL.ToolId.EcomListShops,
      GQL.ToolId.EcomGetOrderSalesStats,
      GQL.ToolId.EcomGetShopSkuPerformanceList,
      GQL.ToolId.EcomSearchReturns,
      GQL.ToolId.EcomGetReturnRecords,
      GQL.ToolId.EcomSearchCancellations,
    ],
  },
  {
    id: "weeklyCreators",
    cronExpr: "0 10 * * 1",
    badgeTone: "info",
    icon: <UserCheck size={18} aria-hidden="true" />,
    titleKey: "backendScheduledTasks.templates.weeklyCreators.title",
    scheduleBadgeKey: "backendScheduledTasks.templates.weeklyCreators.scheduleBadge",
    descriptionKey: "backendScheduledTasks.templates.weeklyCreators.description",
    previewKey: "backendScheduledTasks.templates.weeklyCreators.preview",
    taskDescriptionKey: "backendScheduledTasks.templates.weeklyCreators.taskDescription",
    promptKey: "backendScheduledTasks.templates.weeklyCreators.prompt",
    preferredToolIds: [
      GQL.ToolId.AffiliateListShops,
      GQL.ToolId.AffiliateListCampaigns,
      GQL.ToolId.AffiliateGetCampaignProgress,
      GQL.ToolId.AffiliateGetWorkbench,
      GQL.ToolId.AffiliateGetWorkItems,
      GQL.ToolId.AffiliateListCreatorSampleApplications,
    ],
  },
  {
    id: "dailyInventory",
    cronExpr: "30 9 * * *",
    badgeTone: "accent",
    icon: <Boxes size={18} aria-hidden="true" />,
    titleKey: "backendScheduledTasks.templates.dailyInventory.title",
    scheduleBadgeKey: "backendScheduledTasks.templates.dailyInventory.scheduleBadge",
    descriptionKey: "backendScheduledTasks.templates.dailyInventory.description",
    previewKey: "backendScheduledTasks.templates.dailyInventory.preview",
    taskDescriptionKey: "backendScheduledTasks.templates.dailyInventory.taskDescription",
    promptKey: "backendScheduledTasks.templates.dailyInventory.prompt",
    preferredToolIds: [
      GQL.ToolId.EcomListShops,
      GQL.ToolId.EcomGetInventoryAnalysis,
      GQL.ToolId.EcomGetShopSkuPerformanceList,
      GQL.ToolId.EcomSearchProducts,
      GQL.ToolId.EcomReadShopWarehouses,
      GQL.ToolId.EcomSearchFbtInventoryPage,
    ],
  },
  {
    id: "weeklySupport",
    cronExpr: "0 18 * * 5",
    badgeTone: "info",
    icon: <Headset size={18} aria-hidden="true" />,
    titleKey: "backendScheduledTasks.templates.weeklySupport.title",
    scheduleBadgeKey: "backendScheduledTasks.templates.weeklySupport.scheduleBadge",
    descriptionKey: "backendScheduledTasks.templates.weeklySupport.description",
    previewKey: "backendScheduledTasks.templates.weeklySupport.preview",
    taskDescriptionKey: "backendScheduledTasks.templates.weeklySupport.taskDescription",
    promptKey: "backendScheduledTasks.templates.weeklySupport.prompt",
    preferredToolIds: [
      GQL.ToolId.EcomListShops,
      GQL.ToolId.CsGetPendingEscalations,
      GQL.ToolId.CsGetEscalationHistory,
      GQL.ToolId.EcomGetCsPerformance,
      GQL.ToolId.EcomGetPendingConversations,
      GQL.ToolId.EcomGetProductKnowledge,
    ],
  },
];

export function buildScheduledTaskPreset(
  template: ScheduledReportTemplateSpec,
  t: TFunction,
): ScheduledTaskPreset {
  return {
    id: template.id,
    name: t(template.titleKey),
    description: t(template.taskDescriptionKey),
    message: t(template.promptKey),
    cronExpr: template.cronExpr,
    preferredToolIds: template.preferredToolIds,
  };
}

/**
 * Value & delivery channel banner at the top of `/automation/crons`: explains cloud unattended
 * store checks and links directly to `/connections/channels` (Feishu / WeChat notifications).
 */
export const CloudPatrolChannelBanner = observer(function CloudPatrolChannelBanner() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const storeChannelCount = entityStore.channelAccounts.length;
  const canOpenBackendChannels = hostSupports("backendChannels");
  const [webChannelCount, setWebChannelCount] = useState<number | null>(null);

  useEffect(() => {
    if (!canOpenBackendChannels || storeChannelCount > 0) return;
    let cancelled = false;
    backendChannelsApi
      .groups()
      .then((groups) => {
        if (cancelled) return;
        const activeCount = groups
          .flatMap((group) => group.accounts)
          .filter((account) => account.status !== GQL.ChannelConnectionStatus.Imported).length;
        setWebChannelCount(activeCount);
      })
      .catch(() => {
        // Optional enrichment: page tests without an Apollo client keep working uninterrupted.
      });
    return () => {
      cancelled = true;
    };
  }, [canOpenBackendChannels, storeChannelCount]);

  const connectedChannels = storeChannelCount > 0 ? storeChannelCount : (webChannelCount ?? 0);

  return (
    <TkPanel as="section" variant="subtle" data-testid="scheduled-patrol-banner">
      <TkPanelBody>
        <div className="bst-patrol-bar">
          <div className="bst-patrol-copy">
            <TkCluster>
              <TkBadge tone="accent" dot>
                {t("backendScheduledTasks.patrol.cloudBadge")}
              </TkBadge>
              <TkBadge tone="info">{t("backendScheduledTasks.patrol.dataBadge")}</TkBadge>
              {connectedChannels > 0 ? (
                <TkBadge tone="success" dot>
                  {t("backendScheduledTasks.patrol.channelsConnected", {
                    count: connectedChannels,
                  })}
                </TkBadge>
              ) : null}
            </TkCluster>
            <TkText tone="secondary" size="supporting">
              {t("backendScheduledTasks.patrol.summary")}
            </TkText>
          </div>
          {canOpenBackendChannels ? (
            <TkButton
              variant="secondary"
              size="sm"
              onClick={() => openPanelRoute("/connections/channels")}
            >
              {t("backendScheduledTasks.patrol.configureChannels")}
            </TkButton>
          ) : null}
        </div>
      </TkPanelBody>
    </TkPanel>
  );
});

export interface ScheduledReportTemplatesProps {
  mode: "empty" | "collapsible";
  onSelectPreset: (preset: ScheduledTaskPreset) => void;
  onCreateCustom?: () => void;
}

export function ScheduledReportTemplates({
  mode,
  onSelectPreset,
  onCreateCustom,
}: ScheduledReportTemplatesProps) {
  const { t } = useTranslation();

  const cards = (
    <div className="bst-templates-grid">
      {SCHEDULED_REPORT_TEMPLATES.map((template) => {
        const isPrimary = template.emphasis === "primary";
        return (
          <TkActionCard
            key={template.id}
            data-testid={`scheduled-template-${template.id}`}
            headingLevel={4}
            emphasis={template.emphasis}
            icon={template.icon}
            title={t(template.titleKey)}
            description={t(template.descriptionKey)}
            status={<TkBadge tone={template.badgeTone}>{t(template.scheduleBadgeKey)}</TkBadge>}
            body={
              <TkInset tone="subtle" padding="sm">
                <TkText tone="secondary" size="supporting">
                  {t(template.previewKey)}
                </TkText>
              </TkInset>
            }
          >
            <TkButton
              variant={isPrimary ? "primary" : "secondary"}
              size="sm"
              onClick={() => onSelectPreset(buildScheduledTaskPreset(template, t))}
            >
              {t("backendScheduledTasks.templates.useTemplate")}
            </TkButton>
          </TkActionCard>
        );
      })}
    </div>
  );

  if (mode === "collapsible") {
    return (
      <TkPanel as="section" data-testid="scheduled-report-templates">
        <TkPanelBody>
          <TkDisclosure
            label={t("backendScheduledTasks.templates.disclosureLabel")}
            count={SCHEDULED_REPORT_TEMPLATES.length}
            hint={t("backendScheduledTasks.templates.disclosureHint")}
          >
            {cards}
          </TkDisclosure>
        </TkPanelBody>
      </TkPanel>
    );
  }

  return (
    <TkPanel as="section" padding="none" data-testid="scheduled-report-templates">
      <TkPanelHeader
        title={t("backendScheduledTasks.empty.title")}
        description={t("backendScheduledTasks.templates.emptyDescription")}
        actions={
          onCreateCustom ? (
            <TkButton variant="secondary" size="sm" onClick={onCreateCustom}>
              {t("backendScheduledTasks.add")}
            </TkButton>
          ) : undefined
        }
      />
      <TkPanelBody>{cards}</TkPanelBody>
    </TkPanel>
  );
}
