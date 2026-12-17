import { applyPatch, applySnapshot } from "mobx-state-tree";
import type { entityStore as EntityStore } from "../src/store/entity-store.js";

/**
 * Plan facts for the tests of plan notices (ADR-136 §4). The groups are nested the way the
 * backend catalog nests them; the feature lists are test data, not a table the Panel relies on.
 */
const STARTER = ["AI_CUSTOMER_SERVICE", "KNOWLEDGE_BASE", "WECHAT_CONNECTION"];
const PROFESSIONAL = [...STARTER, "AI_AFFILIATE", "REPORTS_ANALYSIS", "TEAM_PERMISSIONS", "FEISHU_CONNECTION"];
const GROWTH = [
  ...PROFESSIONAL,
  "ABANDONED_CART_FOLLOW_UP",
  "DELIVERY_REMINDER",
  "WMS_INVENTORY",
  "BAD_REVIEW_FOLLOW_UP",
];
const BUSINESS = [...GROWTH, "GMV_MAX_ADS"];

export const FEATURES_OF_GROUP = { STARTER, PROFESSIONAL, GROWTH, BUSINESS } as const;
export type TestFeatureGroup = keyof typeof FEATURES_OF_GROUP;

/** The catalog the backend answers, one entry per feature group. */
export const TEST_PLAN_CATALOG = (Object.keys(FEATURES_OF_GROUP) as TestFeatureGroup[]).map((group) => ({
  planId: `PLAN_${group}`,
  featureGroup: group,
  features: [...FEATURES_OF_GROUP[group]],
  monthlyCredits: 1000,
  subAccountLimit: 3,
  prices: [
    { currency: "CNY", monthlyPriceMinor: 1000, annualPriceMinor: 10000 },
    { currency: "USD", monthlyPriceMinor: 200, annualPriceMinor: 2000 },
  ],
}));

export interface SeedPlanOptions {
  /** `null` leaves the switch unknown (no status loaded). */
  enabled: boolean | null;
  group?: TestFeatureGroup;
  subAccounts?: { active: number; limit: number };
  /** Whether the catalog is already loaded. */
  catalog?: boolean;
  isOwner?: boolean;
  permissionScopes?: string[];
  /** Plan features switched on that the plan does not include (the banner lists them). */
  pausedFeatures?: string[];
  /** The plan that lapsed when the account's plan has expired. */
  lapsedPlanId?: string;
}

export const TEST_USER_ID = "user-plan";

/** Seeds the signed-in user and the plan status of the Panel entity store. */
export function seedPlan(store: typeof EntityStore, options: SeedPlanOptions): void {
  applyPatch(store, {
    op: "replace",
    path: "/currentUser",
    value: {
      userId: TEST_USER_ID,
      email: "a@test.com",
      name: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      defaultRunProfileId: null,
      roleName: null,
      isOwner: options.isOwner ?? true,
      permissionScopes: options.permissionScopes ?? [],
    },
  });
  store.copilotPlan.clear();
  if (options.enabled === null) return;
  const group = options.group ?? "STARTER";
  applySnapshot(store.copilotPlan, {
    accountId: TEST_USER_ID,
    status: {
      enabled: options.enabled,
      plan: {
        planId: `PLAN_${group}`,
        featureGroup: group,
        features: [...FEATURES_OF_GROUP[group]],
        monthlyCredits: 1000,
        subAccountLimit: options.subAccounts?.limit ?? 0,
        billingInterval: null,
        validUntil: null,
        provider: null,
      },
      credits: {
        periodStart: "2026-12-01T00:00:00.000Z",
        periodEnd: "2027-01-01T00:00:00.000Z",
        allowanceCredits: 1000,
        usedCredits: 0,
        remainingCredits: 1000,
        usageByCategory: [],
      },
      subAccounts: options.subAccounts ?? { active: 0, limit: 0 },
      coupon: null,
      pausedFeatures: options.pausedFeatures ?? [],
      lapsedPlanId: options.lapsedPlanId ?? null,
    },
    catalog: options.catalog ? TEST_PLAN_CATALOG : [],
    quotes: [],
  });
}

export function signOut(store: typeof EntityStore): void {
  store.copilotPlan.clear();
  applyPatch(store, { op: "replace", path: "/currentUser", value: null });
}

/** The failure an Apollo request raises when the backend refuses for the plan. */
export function planRefusalError(exception: Record<string, unknown>) {
  return {
    errors: [{ message: "Upgrade required", extensions: { exception: { upgradeRequired: true, ...exception } } }],
  };
}

export const featureRefusal = (feature: string, current = "STARTER", required = "GROWTH") =>
  planRefusalError({
    resource: feature,
    resourceType: "planFeature",
    currentFeatureGroup: current,
    requiredFeatureGroup: required,
  });

export const limitRefusal = (limit: number, active: number) =>
  planRefusalError({ resource: "SUB_ACCOUNT_LIMIT", resourceType: "planLimit", limit, active });

/**
 * The plan store as a plain object, for tests that mock `useEntityStore` with a hand-made store:
 * the same reads the Panel's `CopilotPlanModel` offers, with nothing to refresh.
 */
export function plainPlanStore(options: Pick<SeedPlanOptions, "enabled" | "group" | "subAccounts" | "catalog">) {
  const group = options.group ?? "STARTER";
  const loaded = options.enabled !== null;
  return {
    enabled: options.enabled,
    accountStatus: loaded
      ? {
          plan: { featureGroup: group, features: [...FEATURES_OF_GROUP[group]] },
          subAccounts: options.subAccounts ?? { active: 0, limit: 0 },
        }
      : null,
    catalog: options.catalog === false ? [] : TEST_PLAN_CATALOG,
    refreshStatus: async () => {},
    refreshCatalog: async () => {},
  };
}

/** A signed-in user as `useEntityStore().currentUser` reads it, for hand-made stores. */
export const plainUser = (isOwner = true, permissionScopes: string[] = []) => ({
  userId: TEST_USER_ID,
  isOwner,
  permissionScopes,
});
