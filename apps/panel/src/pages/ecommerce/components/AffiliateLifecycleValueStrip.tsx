import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkCollapsible,
  TkFunnel,
  TkFunnelFacts,
  TkFunnelStage,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkStack,
  TkText,
} from "../../../components/design-system/index.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import type { AffiliateWorkbenchTab } from "../affiliate-workbench-tabs.js";

export const AFFILIATE_WORKBENCH_LIFECYCLE_COLLAPSED_KEY =
  "tk_affiliate_workbench_lifecycle_funnel_collapsed_v1";
export const AFFILIATE_RULES_LIFECYCLE_COLLAPSED_KEY =
  "tk_affiliate_rules_lifecycle_funnel_collapsed_v1";

export interface AffiliateLifecycleShopFacts {
  id: string;
  platform?: string | null;
  authStatus?: string | null;
  services?: {
    affiliateService?: {
      enabled?: boolean | null;
      disabledScopes?: readonly string[] | null;
    } | null;
  } | null;
}

export interface AffiliateLifecycleCounts {
  samples?: number;
  messages?: number;
  pendingAgent?: number;
  pendingAgentHasMore?: boolean;
  escalations?: number;
}

export interface AffiliateLifecyclePermissions {
  canManageProtections: boolean;
  canManageRules: boolean;
  canViewAnalytics: boolean;
  canViewCreators?: boolean;
}

export interface AffiliateLifecycleValueStripProps {
  surface: "workbench" | "rules";
  shops: readonly AffiliateLifecycleShopFacts[];
  activeWorkbenchTab?: AffiliateWorkbenchTab;
  onSelectWorkbenchTab?: (tab: AffiliateWorkbenchTab) => void;
  counts?: AffiliateLifecycleCounts;
  permissions: AffiliateLifecyclePermissions;
}

function storageKeyForSurface(surface: "workbench" | "rules"): string {
  return surface === "rules"
    ? AFFILIATE_RULES_LIFECYCLE_COLLAPSED_KEY
    : AFFILIATE_WORKBENCH_LIFECYCLE_COLLAPSED_KEY;
}

function readCollapsedPreference(storageKey: string): boolean {
  try {
    return window.localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

function writeCollapsedPreference(storageKey: string, collapsed: boolean): void {
  try {
    if (collapsed) {
      window.localStorage.setItem(storageKey, "1");
    } else {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // Ignore storage quota or sandbox errors.
  }
}

function formatQueueCount(count: number | undefined, hasMore = false): string {
  if (count === undefined) return "—";
  const formatted = new Intl.NumberFormat().format(count);
  return hasMore ? `${formatted}+` : formatted;
}

function formatShopRatio(active: number, total: number): string {
  if (total === 0) return "—";
  return `${active}/${total}`;
}

/**
 * Full-lifecycle Affiliate AI value & guardrail funnel shown above the Affiliate Workbench
 * and Creator Rules. Reads only already-loaded shop facts and queue counts from its parent
 * surface — never issuing extra GraphQL queries that staff roles may not call.
 */
export function AffiliateLifecycleValueStrip({
  surface,
  shops,
  activeWorkbenchTab,
  onSelectWorkbenchTab,
  counts,
  permissions,
}: AffiliateLifecycleValueStripProps) {
  const { t } = useTranslation();
  const collapsibleId = useId();
  const storageKey = storageKeyForSurface(surface);
  const [collapsed, setCollapsed] = useState<boolean>(() => readCollapsedPreference(storageKey));

  const relevantShops = shops.filter(
    (shop) =>
      (!shop.platform || shop.platform === "TIKTOK_SHOP") &&
      (!shop.authStatus || shop.authStatus === "AUTHORIZED"),
  );
  const totalShopCount = relevantShops.length;
  const enabledShops = relevantShops.filter(
    (shop) => shop.services?.affiliateService?.enabled === true,
  );
  const enabledShopCount = enabledShops.length;
  const sampleReviewActiveCount = enabledShops.filter(
    (shop) => !(shop.services?.affiliateService?.disabledScopes ?? []).includes("SAMPLE_REVIEW"),
  ).length;
  const proactiveActiveCount = enabledShops.filter(
    (shop) =>
      !(shop.services?.affiliateService?.disabledScopes ?? []).includes("PROACTIVE_FOLLOW_UP"),
  ).length;

  function toggleCollapsed(): void {
    setCollapsed((current) => {
      const next = !current;
      writeCollapsedPreference(storageKey, next);
      return next;
    });
  }

  function activateWorkbenchTab(tab: AffiliateWorkbenchTab): void {
    if (onSelectWorkbenchTab) {
      onSelectWorkbenchTab(tab);
      return;
    }
    openPanelRoute("/commerce/affiliate/workbench", { view: tab });
  }

  function formatShopsOnText(active: number, total: number): string {
    if (total === 0) {
      return t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.factNoShops");
    }
    return t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.factShopsOn", {
      active,
      total,
    });
  }

  const stage3OpensAll = surface === "workbench" && activeWorkbenchTab === "PENDING_AGENT";

  const stage4Actions: ReactNode[] = [];
  if (permissions.canManageProtections) {
    stage4Actions.push(
      <TkButton
        key="protections"
        variant="secondary"
        size="sm"
        data-testid="affiliate-lifecycle-protections-btn"
        onClick={() => openPanelRoute("/commerce/affiliate/creators", { view: "protections" })}
      >
        {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionProtections")}
      </TkButton>,
    );
  }
  if (permissions.canViewAnalytics) {
    stage4Actions.push(
      <TkButton
        key="analytics"
        variant="ghost"
        size="sm"
        data-testid="affiliate-lifecycle-analytics-btn"
        onClick={() => openPanelRoute("/commerce/affiliate/analytics")}
      >
        {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionAnalytics")}
      </TkButton>,
    );
  }
  if (permissions.canManageRules && surface !== "rules") {
    stage4Actions.push(
      <TkButton
        key="rules"
        variant="ghost"
        size="sm"
        data-testid="affiliate-lifecycle-rules-btn"
        onClick={() => openPanelRoute("/commerce/affiliate/rules")}
      >
        {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionRules")}
      </TkButton>,
    );
  }
  if (
    !permissions.canManageProtections &&
    !permissions.canViewAnalytics &&
    permissions.canViewCreators !== false
  ) {
    stage4Actions.push(
      <TkButton
        key="creators"
        variant="secondary"
        size="sm"
        data-testid="affiliate-lifecycle-creators-btn"
        onClick={() => openPanelRoute("/commerce/affiliate/creators")}
      >
        {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionCreators")}
      </TkButton>,
    );
  }

  return (
    <TkPanel
      as="section"
      padding="none"
      data-testid="affiliate-lifecycle-value-strip"
      data-surface={surface}
      data-collapsed={collapsed ? "true" : "false"}
    >
      <TkPanelHeader
        density="compact"
        headingLevel={3}
        eyebrow={t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.eyebrow")}
        title={
          surface === "rules"
            ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.rulesTitle")
            : t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.workbenchTitle")
        }
        description={
          collapsed
            ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.collapsedSummary")
            : t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.expandedSubtitle")
        }
        actions={
          <TkCluster gap="sm" align="center">
            <span data-testid="affiliate-lifecycle-ai-status-badge">
              <TkBadge tone={enabledShopCount > 0 ? "success" : "neutral"}>
                {enabledShopCount === 0
                  ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.statusOff")
                  : enabledShopCount === 1
                    ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.statusActiveOne", {
                        count: enabledShopCount,
                      })
                    : t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.statusActiveMany", {
                        count: enabledShopCount,
                      })}
              </TkBadge>
            </span>
            {(counts?.escalations ?? 0) > 0 ? (
              <span data-testid="affiliate-lifecycle-escalation-badge">
                <TkBadge tone="warning">
                  {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.escalationAlertBadge", {
                    count: counts?.escalations,
                  })}
                </TkBadge>
              </span>
            ) : null}
            <TkButton
              variant="secondary"
              size="sm"
              data-testid="affiliate-lifecycle-all-agent-btn"
              onClick={() => activateWorkbenchTab("ALL_AGENT")}
            >
              {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionAllAgentWork")}
            </TkButton>
            <TkButton
              variant="ghost"
              size="sm"
              leadingIcon={
                collapsed ? (
                  <ChevronDown size={15} aria-hidden="true" />
                ) : (
                  <ChevronUp size={15} aria-hidden="true" />
                )
              }
              aria-expanded={!collapsed}
              aria-controls={collapsibleId}
              data-testid="affiliate-lifecycle-collapse-toggle"
              onClick={toggleCollapsed}
            >
              {collapsed
                ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionExpand")
                : t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.actionCollapse")}
            </TkButton>
          </TkCluster>
        }
      />
      <TkCollapsible id={collapsibleId} open={!collapsed}>
        <TkPanelBody divided>
          <TkStack gap="md">
            <TkCluster
              gap="sm"
              role="group"
              aria-label={t(
                "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.guardrailsLabel",
              )}
              data-testid="affiliate-lifecycle-guardrails"
            >
              <TkBadge tone="info">
                {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.guardrailOmnichannel")}
              </TkBadge>
              <TkBadge tone="warning">
                {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.guardrailIntentStop")}
              </TkBadge>
              <TkBadge tone="success">
                {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.guardrailProtectedList")}
              </TkBadge>
            </TkCluster>
            <TkFunnel
              steps={[
                <TkFunnelStage
                  key="stage-01"
                  marker="01"
                  label={t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage1Title")}
                  value={
                    counts?.samples !== undefined
                      ? formatQueueCount(counts.samples)
                      : formatShopRatio(sampleReviewActiveCount, totalShopCount)
                  }
                  tone={activeWorkbenchTab === "SAMPLES" ? "primary" : "neutral"}
                  actionLabel={t(
                    "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage1Action",
                  )}
                  onActivate={() => activateWorkbenchTab("SAMPLES")}
                  data-testid="affiliate-lifecycle-stage-01"
                >
                  <TkStack gap="sm">
                    <TkFunnelFacts
                      items={[
                        {
                          id: "stage-01-fact",
                          label:
                            counts?.samples !== undefined
                              ? t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage1FactQueue",
                                )
                              : t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage1FactShops",
                                ),
                          value: formatShopsOnText(sampleReviewActiveCount, totalShopCount),
                        },
                      ]}
                    />
                    <TkText as="p" tone="secondary" size="supporting">
                      {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage1Desc")}
                    </TkText>
                  </TkStack>
                </TkFunnelStage>,
                <TkFunnelStage
                  key="stage-02"
                  marker="02"
                  label={t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage2Title")}
                  value={
                    counts?.messages !== undefined
                      ? formatQueueCount(counts.messages)
                      : formatShopRatio(proactiveActiveCount, totalShopCount)
                  }
                  tone={activeWorkbenchTab === "MESSAGES" ? "primary" : "neutral"}
                  actionLabel={t(
                    "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage2Action",
                  )}
                  onActivate={() => activateWorkbenchTab("MESSAGES")}
                  data-testid="affiliate-lifecycle-stage-02"
                >
                  <TkStack gap="sm">
                    <TkFunnelFacts
                      items={[
                        {
                          id: "stage-02-fact",
                          label:
                            counts?.messages !== undefined
                              ? t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage2FactQueue",
                                )
                              : t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage2FactShops",
                                ),
                          value: formatShopsOnText(proactiveActiveCount, totalShopCount),
                        },
                      ]}
                    />
                    <TkText as="p" tone="secondary" size="supporting">
                      {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage2Desc")}
                    </TkText>
                  </TkStack>
                </TkFunnelStage>,
                <TkFunnelStage
                  key="stage-03"
                  marker="03"
                  label={t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3Title")}
                  value={
                    counts?.pendingAgent !== undefined
                      ? formatQueueCount(counts.pendingAgent, counts.pendingAgentHasMore)
                      : formatShopRatio(proactiveActiveCount, totalShopCount)
                  }
                  tone={
                    activeWorkbenchTab === "PENDING_AGENT" || activeWorkbenchTab === "ALL_AGENT"
                      ? "primary"
                      : "neutral"
                  }
                  actionLabel={
                    stage3OpensAll
                      ? t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3ActionAll")
                      : t(
                          "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3ActionPending",
                        )
                  }
                  onActivate={() =>
                    activateWorkbenchTab(stage3OpensAll ? "ALL_AGENT" : "PENDING_AGENT")
                  }
                  data-testid="affiliate-lifecycle-stage-03"
                >
                  <TkStack gap="sm">
                    <TkFunnelFacts
                      items={[
                        {
                          id: "stage-03-fact",
                          label:
                            counts?.pendingAgent !== undefined
                              ? t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3FactQueue",
                                )
                              : t(
                                  "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3FactShops",
                                ),
                          value: t(
                            "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3FactGuardrail",
                          ),
                        },
                      ]}
                    />
                    <TkText as="p" tone="secondary" size="supporting">
                      {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage3Desc")}
                    </TkText>
                  </TkStack>
                </TkFunnelStage>,
                <TkFunnelStage
                  key="stage-04"
                  marker="04"
                  label={t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage4Title")}
                  value={formatShopRatio(enabledShopCount, totalShopCount)}
                  tone={enabledShopCount > 0 ? "success" : "neutral"}
                  data-testid="affiliate-lifecycle-stage-04"
                >
                  <TkStack gap="sm">
                    <TkFunnelFacts
                      items={[
                        {
                          id: "stage-04-fact",
                          label: t(
                            "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage4FactLabel",
                          ),
                          value: t(
                            "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage4FactValue",
                          ),
                        },
                      ]}
                    />
                    <TkText as="p" tone="secondary" size="supporting">
                      {t("ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.stage4Desc")}
                    </TkText>
                    {stage4Actions.length > 0 ? (
                      <TkCluster gap="sm" data-testid="affiliate-lifecycle-stage-04-actions">
                        {stage4Actions}
                      </TkCluster>
                    ) : null}
                  </TkStack>
                </TkFunnelStage>,
              ]}
              branches={[
                {
                  id: "escalations",
                  under: 2,
                  emphasized:
                    (counts?.escalations ?? 0) > 0 || activeWorkbenchTab === "ESCALATIONS",
                  stage: (
                    <TkFunnelStage
                      size="branch"
                      marker="03A"
                      label={t(
                        "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.branchEscalationTitle",
                      )}
                      value={
                        counts?.escalations !== undefined
                          ? formatQueueCount(counts.escalations)
                          : "—"
                      }
                      tone={
                        (counts?.escalations ?? 0) > 0 || activeWorkbenchTab === "ESCALATIONS"
                          ? "warning"
                          : "neutral"
                      }
                      actionLabel={t(
                        "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.branchEscalationAction",
                      )}
                      onActivate={() => activateWorkbenchTab("ESCALATIONS")}
                      data-testid="affiliate-lifecycle-branch-escalations"
                    >
                      <TkText as="p" tone="secondary" size="supporting">
                        {t(
                          "ecommerce.affiliateWorkspace.workbench.lifecycleFunnel.branchEscalationDesc",
                        )}
                      </TkText>
                    </TkFunnelStage>
                  ),
                },
              ]}
            />
          </TkStack>
        </TkPanelBody>
      </TkCollapsible>
    </TkPanel>
  );
}
