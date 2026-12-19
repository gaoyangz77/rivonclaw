import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";
import { canSeeRoute } from "../../lib/permission-scope.js";
import { ROUTE_MAP, isRouteAvailableOnHost } from "../../routes.js";

export const CS_RULES_PATH = "/commerce/customer-service/rules";
export const CS_PERFORMANCE_PATH = "/commerce/customer-service/performance";

export const CS_RULE_GROUPS = {
  aiEnabled: "CS_AI_ENABLED",
  unpaidReachout: "CS_UNPAID_ORDER_REACHOUT",
  logisticsReminders: "CS_LOGISTICS_REMINDERS",
  afterSale: "CS_AFTER_SALE",
} as const;

export const AFTER_SALE_DECISION_KINDS = [
  "cancellation",
  "returnOrReplacement",
  "refundOnly",
] as const;

export type AfterSaleDecisionKind = (typeof AFTER_SALE_DECISION_KINDS)[number];

export interface CsAutomationShopInput {
  id: string;
  shopName?: string | null;
  alias?: string | null;
  services?: {
    customerService?: {
      enabled?: boolean | null;
      pickupReminderEnabled?: boolean | null;
      deliveryFailureReminderEnabled?: boolean | null;
      aiAfterSaleDecisionsEnabled?: boolean | null;
      afterSaleDecisionModes?: Partial<Record<AfterSaleDecisionKind, string | null>> | null;
      unpaidOrderReachoutEnabled?: boolean | null;
      unpaidOrderReachoutExperiment?: {
        enabled?: boolean | null;
        holdoutPercent?: number | null;
      } | null;
      escalationChannelId?: string | null;
      escalationRecipientId?: string | null;
    } | null;
  } | null;
}

export interface CsAutomationSummary<TShop extends CsAutomationShopInput = CsAutomationShopInput> {
  totalShops: number;
  activePillarCount: number;
  reception: {
    enabledShops: number;
    escalationLinkedShops: number;
  };
  unpaid: {
    enabledShops: number;
    experimentShops: number;
  };
  logistics: {
    enabledShops: number;
    pickupShops: number;
    deliveryFailureShops: number;
  };
  afterSale: {
    enabledShops: number;
    autoApprovingShops: TShop[];
    activeKinds: AfterSaleDecisionKind[];
  };
}

export function shopActiveAfterSaleKinds(shop: CsAutomationShopInput): AfterSaleDecisionKind[] {
  const cs = shop.services?.customerService;
  const modes = cs?.afterSaleDecisionModes;
  if (modes) {
    return AFTER_SALE_DECISION_KINDS.filter(
      (kind) => modes[kind] === GQL.CsAfterSaleDecisionMode.AiDecides,
    );
  }
  return cs?.aiAfterSaleDecisionsEnabled ? [...AFTER_SALE_DECISION_KINDS] : [];
}

export function summarizeCsAutomation<TShop extends CsAutomationShopInput>(
  shops: readonly TShop[],
): CsAutomationSummary<TShop> {
  let receptionEnabled = 0;
  let escalationLinked = 0;
  let unpaidEnabled = 0;
  let unpaidExperiment = 0;
  let logisticsEnabled = 0;
  let pickupShops = 0;
  let deliveryFailureShops = 0;
  const autoApprovingShops: TShop[] = [];
  const activeKindsSet = new Set<AfterSaleDecisionKind>();

  for (const shop of shops) {
    const cs = shop.services?.customerService;
    if (cs?.enabled) receptionEnabled += 1;
    if (cs?.escalationChannelId?.trim() && cs?.escalationRecipientId?.trim()) {
      escalationLinked += 1;
    }
    if (cs?.unpaidOrderReachoutEnabled) unpaidEnabled += 1;
    if (cs?.unpaidOrderReachoutExperiment?.enabled) unpaidExperiment += 1;
    const hasPickup = Boolean(cs?.pickupReminderEnabled);
    const hasFailure = Boolean(cs?.deliveryFailureReminderEnabled);
    if (hasPickup) pickupShops += 1;
    if (hasFailure) deliveryFailureShops += 1;
    if (hasPickup || hasFailure) logisticsEnabled += 1;

    const kinds = shopActiveAfterSaleKinds(shop);
    if (kinds.length > 0) {
      autoApprovingShops.push(shop);
      for (const kind of kinds) activeKindsSet.add(kind);
    }
  }

  const activeKinds = AFTER_SALE_DECISION_KINDS.filter((kind) => activeKindsSet.has(kind));
  const activePillarCount = [
    receptionEnabled > 0,
    unpaidEnabled > 0,
    logisticsEnabled > 0,
    autoApprovingShops.length > 0,
  ].filter(Boolean).length;

  return {
    totalShops: shops.length,
    activePillarCount,
    reception: {
      enabledShops: receptionEnabled,
      escalationLinkedShops: escalationLinked,
    },
    unpaid: {
      enabledShops: unpaidEnabled,
      experimentShops: unpaidExperiment,
    },
    logistics: {
      enabledShops: logisticsEnabled,
      pickupShops,
      deliveryFailureShops,
    },
    afterSale: {
      enabledShops: autoApprovingShops.length,
      autoApprovingShops,
      activeKinds,
    },
  };
}

export function canOpenCustomerServiceRules(
  user:
    | {
        isOwner?: boolean;
        permissionScopes?: Iterable<string> | null;
      }
    | null
    | undefined,
): boolean {
  const route = ROUTE_MAP.get(CS_RULES_PATH);
  if (!route || !isRouteAvailableOnHost(route)) return false;
  if (!user) return true;
  if (user.isOwner === undefined && user.permissionScopes == null) return true;
  return canSeeRoute(route, {
    isOwner: Boolean(user.isOwner),
    permissionScopes: user.permissionScopes ? [...user.permissionScopes] : [],
  });
}

export function last7DaysRange(now = new Date()): { startTime: string; endTime: string } {
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 7);
  return {
    startTime: start.toISOString().slice(0, 10),
    endTime: end.toISOString().slice(0, 10),
  };
}

export function formatCsDuration(value: number | null | undefined, t: TFunction): string | null {
  if (value == null || !Number.isFinite(value) || value < 0) return null;
  if (value < 60) {
    return t("ecommerce.customerServicePerformance.units.seconds", {
      value: Math.round(value),
    });
  }
  return t("ecommerce.customerServicePerformance.units.minutes", {
    value: (value / 60).toFixed(value >= 600 ? 0 : 1),
  });
}

export function formatMoneyList(
  entries: ReadonlyArray<{ currency: string; amount: string | number }> | null | undefined,
  locale?: string,
): string | null {
  if (!entries || entries.length === 0) return null;
  const formatted: string[] = [];
  for (const item of entries) {
    const numeric = Number(item.amount);
    if (!Number.isFinite(numeric) || numeric <= 0 || !item.currency) continue;
    try {
      formatted.push(
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency: item.currency,
          maximumFractionDigits: numeric >= 100 ? 0 : 2,
        }).format(numeric),
      );
    } catch {
      formatted.push(`${item.currency} ${numeric.toLocaleString(locale)}`);
    }
  }
  return formatted.length > 0 ? formatted.join(" · ") : null;
}

export function formatSignedLiftRate(diff: number | null | undefined): string | null {
  if (diff == null || !Number.isFinite(diff)) return null;
  const pct = (diff * 100).toFixed(1);
  return diff > 0 ? `+${pct}%` : `${pct}%`;
}
