import { useEffect, useMemo, useState } from "react";
import { Bot, ShieldCheck, TrendingUp, Truck } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { getClient } from "../../../api/apollo-client.js";
import {
  ECOMMERCE_GET_CS_PERFORMANCE_QUERY,
  ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY,
} from "../../../api/cs-performance-queries.js";
import {
  TkActionCard,
  TkBadge,
  TkButton,
  TkCluster,
  TkCollapsible,
  TkFactRow,
  TkInset,
  TkPanel,
  TkText,
  TkTurnChevron,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import { SECTION_VIEW_PARAM } from "../../../lib/data-page.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  CS_PERFORMANCE_PATH,
  CS_RULES_PATH,
  CS_RULE_GROUPS,
  canOpenCustomerServiceRules,
  formatCsDuration,
  formatMoneyList,
  formatSignedLiftRate,
  last7DaysRange,
  summarizeCsAutomation,
  type AfterSaleDecisionKind,
} from "../cs-automation-summary.js";
import "./CustomerServiceValueStrip.css";

export const CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY = "tk_cs_automation_value_strip_collapsed_v1";

const I18N_ROOT = "ecommerce.customerServiceAutomation";

interface UnpaidPerformanceReportSnippet {
  summary?: {
    eligible?: number | null;
    reached?: number | null;
    sentMessages?: number | null;
    associatedPaidOrders?: number | null;
    associatedGmv?: ReadonlyArray<{ currency: string; amount: string | number }> | null;
  } | null;
  experiment?: {
    experimentId?: string | null;
    insufficientSample?: boolean | null;
    absolutePaymentRateDifference?: number | null;
  } | null;
}

function readPersistedCollapsed(): boolean {
  try {
    return window.localStorage.getItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function persistCollapsed(next: boolean): void {
  try {
    if (next) {
      window.localStorage.setItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY, "1");
    } else {
      window.localStorage.removeItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY);
    }
  } catch {
    // Storage access can be blocked in strict privacy contexts; keep in-memory toggle working.
  }
}

function badgeToneForCount(active: number, total: number): TkBadgeTone {
  if (total === 0 || active === 0) return "neutral";
  return active >= total ? "success" : "info";
}

export const CustomerServiceValueStrip = observer(function CustomerServiceValueStrip() {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const shops = entityStore.shops;
  const signedIn = Boolean(user);
  const canOpenRules = canOpenCustomerServiceRules(user);

  const [collapsed, setCollapsed] = useState<boolean>(() => readPersistedCollapsed());
  const [perfSummary, setPerfSummary] =
    useState<GQL.CustomerServicePerformanceReport["summary"] | null>(null);
  const [unpaidReport, setUnpaidReport] = useState<UnpaidPerformanceReportSnippet | null>(null);

  const automation = useMemo(() => summarizeCsAutomation(shops), [shops]);
  const totalShops = automation.totalShops;

  useEffect(() => {
    if (!signedIn || totalShops === 0) {
      setPerfSummary(null);
      setUnpaidReport(null);
      return;
    }
    let client;
    try {
      client = getClient();
    } catch {
      return;
    }
    let cancelled = false;
    const { startTime, endTime } = last7DaysRange();
    void Promise.allSettled([
      client.query<{ ecommerceGetCSPerformance?: GQL.CustomerServicePerformanceReport | null }>({
        query: ECOMMERCE_GET_CS_PERFORMANCE_QUERY,
        variables: { shopId: null, startTime, endTime },
        fetchPolicy: "cache-first",
      }),
      client.query<{
        ecommerceGetCSUnpaidOrderReachoutPerformance?: UnpaidPerformanceReportSnippet | null;
      }>({
        query: ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY,
        variables: { shopId: null, startTime, endTime },
        fetchPolicy: "cache-first",
      }),
    ]).then(([csResult, unpaidResult]) => {
      if (cancelled) return;
      if (csResult.status === "fulfilled") {
        setPerfSummary(csResult.value.data?.ecommerceGetCSPerformance?.summary ?? null);
      }
      if (unpaidResult.status === "fulfilled") {
        setUnpaidReport(
          unpaidResult.value.data?.ecommerceGetCSUnpaidOrderReachoutPerformance ?? null,
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [signedIn, totalShops]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      persistCollapsed(next);
      return next;
    });
  };

  const formatShopCountState = (active: number) => {
    if (totalShops === 0) return t(`${I18N_ROOT}.strip.noShopsYet`);
    if (active === 0) return t(`${I18N_ROOT}.strip.off`);
    return t(`${I18N_ROOT}.strip.shopsOn`, { active, total: totalShops });
  };

  const openRuleGroup = (group: string) => {
    openPanelRoute(CS_RULES_PATH, { group });
  };

  const openPerformanceView = (view: "history" | "unpaid") => {
    openPanelRoute(CS_PERFORMANCE_PATH, {
      [SECTION_VIEW_PARAM]: "performance",
      view,
      ...(view === "history" ? { range: "7d" } : {}),
    });
  };

  // 1. 24/7 Auto-Reception metrics
  const sessionCount = Number(
    perfSummary?.supportSessionCount ?? perfSummary?.activeConversations ?? 0,
  );
  const outboundCount = Number(perfSummary?.outboundMessages ?? 0);
  const firstReplyText =
    (perfSummary?.firstResponseCount ?? 0) > 0
      ? formatCsDuration(perfSummary?.firstResponseP50Secs, t)
      : null;
  const satisfactionText =
    (perfSummary?.ratedSessions ?? 0) > 0 && perfSummary?.satisfactionRate != null
      ? `${(perfSummary.satisfactionRate * 100).toFixed(1)}%`
      : null;
  const hasReceptionPerf = sessionCount > 0 || outboundCount > 0 || firstReplyText !== null;

  // 2. Unpaid order reachout metrics
  const unpaidSummary = unpaidReport?.summary;
  const unpaidReached = Number(unpaidSummary?.reached ?? 0);
  const unpaidPaidOrders = Number(unpaidSummary?.associatedPaidOrders ?? 0);
  const unpaidGmvText = formatMoneyList(unpaidSummary?.associatedGmv, i18n.resolvedLanguage);
  const unpaidLiftText =
    unpaidReport?.experiment && !unpaidReport.experiment.insufficientSample
      ? formatSignedLiftRate(unpaidReport.experiment.absolutePaymentRateDifference)
      : null;
  const hasUnpaidPerf = unpaidReached > 0 || unpaidPaidOrders > 0;

  // 3. Logistics reminder sub-switch states
  const formatSubSwitchState = (activeCount: number) => {
    if (totalShops === 0 || activeCount === 0) return t(`${I18N_ROOT}.logistics.stateOff`);
    if (activeCount >= totalShops) return t(`${I18N_ROOT}.logistics.stateOn`);
    return t(`${I18N_ROOT}.logistics.statePartial`, { active: activeCount, total: totalShops });
  };

  // 4. After-sale auto-approval kinds summary
  const kindLabel = (kind: AfterSaleDecisionKind) => {
    if (kind === "cancellation") return t(`${I18N_ROOT}.afterSale.kindCancellation`);
    if (kind === "returnOrReplacement") return t(`${I18N_ROOT}.afterSale.kindReturn`);
    return t(`${I18N_ROOT}.afterSale.kindRefundOnly`);
  };
  const activeKindNames = automation.afterSale.activeKinds.map(kindLabel).join(" · ");

  const receptionStateLabel = formatShopCountState(automation.reception.enabledShops);
  const unpaidStateLabel = formatShopCountState(automation.unpaid.enabledShops);
  const logisticsStateLabel = formatShopCountState(automation.logistics.enabledShops);
  const afterSaleStateLabel =
    automation.afterSale.enabledShops > 0
      ? t(`${I18N_ROOT}.afterSale.autoBadge`, {
          active: automation.afterSale.enabledShops,
          total: totalShops,
        })
      : t(`${I18N_ROOT}.afterSale.manualBadge`);

  return (
    <TkPanel
      as="section"
      variant="subtle"
      padding="sm"
      className="cs-value-strip"
      data-testid="cs-automation-value-strip"
      aria-label={t(`${I18N_ROOT}.strip.title`)}
    >
      <div className="cs-value-strip-bar">
        <div className="cs-value-strip-lead">
          <TkCluster gap="xs">
            <TkText strong>{t(`${I18N_ROOT}.strip.title`)}</TkText>
            {collapsed ? (
              <>
                <TkBadge tone={badgeToneForCount(automation.reception.enabledShops, totalShops)}>
                  {sessionCount > 0
                    ? t(`${I18N_ROOT}.strip.compactReceptionWithSessions`, {
                        state: receptionStateLabel,
                        sessions: sessionCount.toLocaleString(),
                      })
                    : t(`${I18N_ROOT}.strip.compactReception`, { state: receptionStateLabel })}
                </TkBadge>
                <TkBadge tone={badgeToneForCount(automation.unpaid.enabledShops, totalShops)}>
                  {unpaidPaidOrders > 0
                    ? t(`${I18N_ROOT}.strip.compactUnpaidWithPaid`, {
                        state: unpaidStateLabel,
                        paid: unpaidPaidOrders.toLocaleString(),
                      })
                    : t(`${I18N_ROOT}.strip.compactUnpaid`, { state: unpaidStateLabel })}
                </TkBadge>
                <TkBadge tone={badgeToneForCount(automation.logistics.enabledShops, totalShops)}>
                  {t(`${I18N_ROOT}.strip.compactLogistics`, { state: logisticsStateLabel })}
                </TkBadge>
                <TkBadge tone={badgeToneForCount(automation.afterSale.enabledShops, totalShops)}>
                  {t(`${I18N_ROOT}.strip.compactAfterSale`, { state: afterSaleStateLabel })}
                </TkBadge>
              </>
            ) : (
              <TkBadge tone={automation.activePillarCount > 0 ? "accent" : "neutral"}>
                {t(`${I18N_ROOT}.strip.activeSummary`, {
                  active: automation.activePillarCount,
                })}
              </TkBadge>
            )}
          </TkCluster>
          {!collapsed ? (
            <TkText as="p" tone="secondary" size="supporting">
              {t(`${I18N_ROOT}.strip.subtitle`)}
            </TkText>
          ) : null}
        </div>

        <TkCluster gap="xs">
          {canOpenRules ? (
            <TkButton
              variant="ghost"
              size="sm"
              onClick={() => openPanelRoute(CS_RULES_PATH)}
              data-testid="cs-value-strip-all-rules"
            >
              {t(`${I18N_ROOT}.strip.allRulesAction`)}
            </TkButton>
          ) : null}
          <TkButton
            variant="ghost"
            size="sm"
            aria-expanded={!collapsed}
            aria-controls="cs-value-strip-cards"
            leadingIcon={<TkTurnChevron expanded={!collapsed} size={14} />}
            onClick={toggleCollapsed}
            data-testid="cs-value-strip-toggle"
          >
            {collapsed
              ? t(`${I18N_ROOT}.strip.expandAction`)
              : t(`${I18N_ROOT}.strip.collapseAction`)}
          </TkButton>
        </TkCluster>
      </div>

      <TkCollapsible id="cs-value-strip-cards" open={!collapsed}>
        <div className="cs-value-strip-grid">
          {/* Card 1: 24/7 Multilingual Auto-Reception */}
          <TkActionCard
            headingLevel={4}
            icon={<Bot size={18} aria-hidden="true" />}
            title={t(`${I18N_ROOT}.reception.title`)}
            description={t(`${I18N_ROOT}.reception.description`)}
            data-testid="cs-value-card-reception"
            body={
              <>
                <TkCluster gap="xs">
                  <TkBadge tone={badgeToneForCount(automation.reception.enabledShops, totalShops)}>
                    {receptionStateLabel}
                  </TkBadge>
                  <TkBadge
                    tone={automation.reception.escalationLinkedShops > 0 ? "info" : "neutral"}
                  >
                    {automation.reception.escalationLinkedShops > 0
                      ? t(`${I18N_ROOT}.reception.escalationReadyBadge`)
                      : t(`${I18N_ROOT}.reception.escalationFallbackBadge`)}
                  </TkBadge>
                </TkCluster>
                <TkInset tone="subtle" padding="sm">
                  {hasReceptionPerf ? (
                    <div className="cs-value-strip-facts">
                      <TkFactRow
                        variant="plain"
                        label={t(`${I18N_ROOT}.reception.metricSessions`)}
                        value={sessionCount.toLocaleString()}
                      />
                      {firstReplyText ? (
                        <TkFactRow
                          variant="plain"
                          label={t(`${I18N_ROOT}.reception.metricFirstResponse`)}
                          value={firstReplyText}
                        />
                      ) : satisfactionText ? (
                        <TkFactRow
                          variant="plain"
                          label={t(`${I18N_ROOT}.reception.metricSatisfaction`)}
                          value={satisfactionText}
                        />
                      ) : (
                        <TkFactRow
                          variant="plain"
                          label={t(`${I18N_ROOT}.reception.metricOutbound`)}
                          value={outboundCount.toLocaleString()}
                        />
                      )}
                    </div>
                  ) : (
                    <TkText as="p" tone="secondary" size="supporting">
                      {automation.reception.enabledShops > 0
                        ? t(`${I18N_ROOT}.reception.readyHint`)
                        : t(`${I18N_ROOT}.reception.offHint`)}
                    </TkText>
                  )}
                </TkInset>
              </>
            }
          >
            {hasReceptionPerf ? (
              <TkButton
                variant="secondary"
                size="sm"
                onClick={() => openPerformanceView("history")}
                data-testid="cs-value-card-reception-action"
              >
                {t(`${I18N_ROOT}.reception.viewDataAction`)}
              </TkButton>
            ) : canOpenRules ? (
              <TkButton
                variant={automation.reception.enabledShops > 0 ? "secondary" : "primary"}
                size="sm"
                onClick={() => openRuleGroup(CS_RULE_GROUPS.aiEnabled)}
                data-testid="cs-value-card-reception-action"
              >
                {automation.reception.enabledShops > 0
                  ? t(`${I18N_ROOT}.reception.configureAction`)
                  : t(`${I18N_ROOT}.reception.enableAction`)}
              </TkButton>
            ) : null}
          </TkActionCard>

          {/* Card 2: Unpaid Order Smart Follow-Up (Incremental Revenue + Holdout Proof) */}
          <TkActionCard
            headingLevel={4}
            emphasis={automation.unpaid.enabledShops === 0 || hasUnpaidPerf ? "primary" : undefined}
            icon={<TrendingUp size={18} aria-hidden="true" />}
            title={t(`${I18N_ROOT}.unpaid.title`)}
            description={t(`${I18N_ROOT}.unpaid.description`)}
            data-testid="cs-value-card-unpaid"
            body={
              <>
                <TkCluster gap="xs">
                  <TkBadge tone={badgeToneForCount(automation.unpaid.enabledShops, totalShops)}>
                    {unpaidStateLabel}
                  </TkBadge>
                  <TkBadge tone="accent">
                    {automation.unpaid.experimentShops > 0 || Boolean(unpaidReport?.experiment)
                      ? t(`${I18N_ROOT}.unpaid.experimentRunningBadge`)
                      : t(`${I18N_ROOT}.unpaid.experimentBuiltInBadge`)}
                  </TkBadge>
                </TkCluster>
                <TkInset tone={hasUnpaidPerf ? "success" : "subtle"} padding="sm">
                  {hasUnpaidPerf ? (
                    <div className="cs-value-strip-facts">
                      <TkFactRow
                        variant="plain"
                        label={t(`${I18N_ROOT}.unpaid.metricPaidOrders`)}
                        value={
                          unpaidGmvText
                            ? `${t(`${I18N_ROOT}.unpaid.metricPaidOrdersValue`, {
                                orders: unpaidPaidOrders.toLocaleString(),
                              })} · ${unpaidGmvText}`
                            : t(`${I18N_ROOT}.unpaid.metricPaidOrdersValue`, {
                                orders: unpaidPaidOrders.toLocaleString(),
                              })
                        }
                      />
                      {unpaidLiftText ? (
                        <TkFactRow
                          variant="plain"
                          label={t(`${I18N_ROOT}.unpaid.metricLift`)}
                          value={unpaidLiftText}
                        />
                      ) : (
                        <TkFactRow
                          variant="plain"
                          label={t(`${I18N_ROOT}.unpaid.metricReminded`)}
                          value={unpaidReached.toLocaleString()}
                        />
                      )}
                    </div>
                  ) : (
                    <TkText as="p" tone="secondary" size="supporting">
                      {automation.unpaid.enabledShops > 0
                        ? t(`${I18N_ROOT}.unpaid.readyNoOrdersHint`)
                        : t(`${I18N_ROOT}.unpaid.offHint`)}
                    </TkText>
                  )}
                </TkInset>
              </>
            }
          >
            {hasUnpaidPerf ? (
              <>
                <TkButton
                  variant="primary"
                  size="sm"
                  onClick={() => openPerformanceView("unpaid")}
                  data-testid="cs-value-card-unpaid-experiment-action"
                >
                  {t(`${I18N_ROOT}.unpaid.viewExperimentAction`)}
                </TkButton>
                {canOpenRules ? (
                  <TkButton
                    variant="ghost"
                    size="sm"
                    onClick={() => openRuleGroup(CS_RULE_GROUPS.unpaidReachout)}
                    data-testid="cs-value-card-unpaid-rules-action"
                  >
                    {t(`${I18N_ROOT}.unpaid.configureAction`)}
                  </TkButton>
                ) : null}
              </>
            ) : automation.unpaid.enabledShops > 0 ? (
              <>
                <TkButton
                  variant="secondary"
                  size="sm"
                  onClick={() => openPerformanceView("unpaid")}
                  data-testid="cs-value-card-unpaid-experiment-action"
                >
                  {t(`${I18N_ROOT}.unpaid.viewExperimentAction`)}
                </TkButton>
                {canOpenRules ? (
                  <TkButton
                    variant="ghost"
                    size="sm"
                    onClick={() => openRuleGroup(CS_RULE_GROUPS.unpaidReachout)}
                    data-testid="cs-value-card-unpaid-rules-action"
                  >
                    {t(`${I18N_ROOT}.unpaid.configureAction`)}
                  </TkButton>
                ) : null}
              </>
            ) : canOpenRules ? (
              <TkButton
                variant="primary"
                size="sm"
                onClick={() => openRuleGroup(CS_RULE_GROUPS.unpaidReachout)}
                data-testid="cs-value-card-unpaid-rules-action"
              >
                {t(`${I18N_ROOT}.unpaid.enableAction`)}
              </TkButton>
            ) : null}
          </TkActionCard>

          {/* Card 3: Proactive Logistics Alerts (Cloud 24/7, zero fabricated counts) */}
          <TkActionCard
            headingLevel={4}
            icon={<Truck size={18} aria-hidden="true" />}
            title={t(`${I18N_ROOT}.logistics.title`)}
            description={t(`${I18N_ROOT}.logistics.description`)}
            data-testid="cs-value-card-logistics"
            body={
              <>
                <TkCluster gap="xs">
                  <TkBadge tone={badgeToneForCount(automation.logistics.enabledShops, totalShops)}>
                    {logisticsStateLabel}
                  </TkBadge>
                  <TkBadge tone="info">{t(`${I18N_ROOT}.logistics.cloudBadge`)}</TkBadge>
                </TkCluster>
                <TkInset tone="subtle" padding="sm">
                  <div className="cs-value-strip-facts">
                    <TkFactRow
                      variant="plain"
                      label={t(`${I18N_ROOT}.logistics.pickupLabel`)}
                      value={formatSubSwitchState(automation.logistics.pickupShops)}
                    />
                    <TkFactRow
                      variant="plain"
                      label={t(`${I18N_ROOT}.logistics.deliveryFailureLabel`)}
                      value={formatSubSwitchState(automation.logistics.deliveryFailureShops)}
                    />
                  </div>
                </TkInset>
              </>
            }
          >
            {canOpenRules ? (
              <TkButton
                variant="secondary"
                size="sm"
                onClick={() => openRuleGroup(CS_RULE_GROUPS.logisticsReminders)}
                data-testid="cs-value-card-logistics-action"
              >
                {automation.logistics.enabledShops > 0
                  ? t(`${I18N_ROOT}.logistics.configureAction`)
                  : t(`${I18N_ROOT}.logistics.enableAction`)}
              </TkButton>
            ) : null}
          </TkActionCard>

          {/* Card 4: Refund & Return AI Auto-Approval */}
          <TkActionCard
            headingLevel={4}
            icon={<ShieldCheck size={18} aria-hidden="true" />}
            title={t(`${I18N_ROOT}.afterSale.title`)}
            description={t(`${I18N_ROOT}.afterSale.description`)}
            data-testid="cs-value-card-after-sale"
            body={
              <>
                <TkCluster gap="xs">
                  <TkBadge tone={badgeToneForCount(automation.afterSale.enabledShops, totalShops)}>
                    {afterSaleStateLabel}
                  </TkBadge>
                </TkCluster>
                <TkInset tone="subtle" padding="sm">
                  <TkText as="p" tone="secondary" size="supporting">
                    {automation.afterSale.enabledShops > 0 && activeKindNames
                      ? t(`${I18N_ROOT}.afterSale.activeKindsSummary`, {
                          kinds: activeKindNames,
                        })
                      : t(`${I18N_ROOT}.afterSale.allManualSummary`)}
                  </TkText>
                </TkInset>
              </>
            }
          >
            {canOpenRules ? (
              <TkButton
                variant="secondary"
                size="sm"
                onClick={() => openRuleGroup(CS_RULE_GROUPS.afterSale)}
                data-testid="cs-value-card-after-sale-action"
              >
                {t(`${I18N_ROOT}.afterSale.configureAction`)}
              </TkButton>
            ) : null}
          </TkActionCard>
        </div>
      </TkCollapsible>
    </TkPanel>
  );
});
