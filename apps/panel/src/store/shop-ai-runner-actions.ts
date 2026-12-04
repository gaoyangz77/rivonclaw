import { flow, getEnv } from "mobx-state-tree";
import { GQL } from "@rivonclaw/core";
import {
  ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
  UPDATE_SHOP_MUTATION,
  VIEWER_SERVICE_EXECUTORS_QUERY,
} from "../api/shops-queries.js";
import { hostSupports } from "../host/index.js";
import { fetchMyDeviceId } from "../lib/my-device-id.js";
import { hasShopAiRunner, type ShopAiService, type ShopRunnerFacts } from "../lib/shop-ai-runner.js";
import { ingestAnswer } from "./ingest-answer.js";
import { affiliateEnableDefaults } from "./models/ShopModel.js";
import type { PanelStoreEnv } from "./types.js";

/** The web host cannot hand this service to the cloud runner for this account. */
export class ShopAiRunnerUnavailableError extends Error {
  constructor(readonly service: ShopAiService) {
    super(`The cloud runner cannot take ${service} for this account`);
    this.name = "ShopAiRunnerUnavailableError";
  }
}

/** What happened for one shop. */
export type ShopAiRunnerOutcome = "present" | "bound" | "assigned";

/** What the action needs from the store it is attached to. */
interface ShopAiRunnerSelf {
  shops: ReadonlyArray<
    ShopRunnerFacts & {
      services?: { affiliateService?: { runProfileId?: string | null; decisionThresholds?: { minExpectedSalesUnits?: number | null } | null } | null } | null;
      settingSource(group: GQL.ShopSettingGroup): { mode: GQL.ShopSettingSourceMode };
    }
  >;
  ingestGraphQLResponse(data: Record<string, unknown>): void;
}

/**
 * Give a shop's AI something to run it (ADR-141). Turning an AI on only writes a flag; the old
 * per-shop switches also made sure a computer (Desktop) or the cloud runner (web) served the shop,
 * and the rules pages are now the only place that switch lives, so the step is its own action:
 *
 * - the shop already has a bound computer or the cloud runner: nothing is called;
 * - Desktop host: bind this computer to the shop, and for Affiliate also fill in the defaults the
 *   old switch applied (operator profile, a minimum expected sales when the shop has none);
 * - web host: hand the service to the cloud runner when the account may (the same `assign` call the
 *   old switch made), otherwise fail with `ShopAiRunnerUnavailableError`.
 *
 * It never sends `enabled`, so it can not take a setting out of the account setting it follows.
 * The shop is looked up by id and only plain facts are read before the first await.
 */
export function shopAiRunnerActions(self: ShopAiRunnerSelf) {
  const client = () => getEnv<PanelStoreEnv>(self).apolloClient;

  async function updateServices(shopId: string, services: GQL.ShopServiceConfigInput) {
    const result = await client().mutate({
      mutation: UPDATE_SHOP_MUTATION,
      variables: { id: shopId, input: { services } },
    });
    ingestAnswer(self, "UpdateShop", result.data as Record<string, unknown> | null | undefined);
  }

  return {
    ensureShopAiRunner: flow(function* (shopId: string, service: ShopAiService) {
      const shop = self.shops.find((candidate) => candidate.id === shopId);
      if (!shop) throw new Error(`Shop ${shopId} not found`);
      if (hasShopAiRunner(shop, service)) return "present" as ShopAiRunnerOutcome;

      const affiliateDefaults =
        service === "AFFILIATE"
          ? affiliateEnableDefaults(shop.services?.affiliateService, {
              keepThresholds:
                shop.settingSource(GQL.ShopSettingGroup.AffiliateDecisionThresholds).mode ===
                GQL.ShopSettingSourceMode.Inherit,
            })
          : {};

      if (hostSupports("csBridge")) {
        const deviceId: string = yield fetchMyDeviceId();
        yield updateServices(
          shopId,
          service === "CUSTOMER_SERVICE"
            ? { customerService: { csDeviceId: deviceId } }
            : { affiliateService: { deviceId, ...affiliateDefaults } },
        );
        return "bound" as ShopAiRunnerOutcome;
      }

      const available: { data?: { viewerServiceExecutors: { customerService: boolean; affiliate: boolean } } } =
        yield client().query({ query: VIEWER_SERVICE_EXECUTORS_QUERY, fetchPolicy: "cache-first" });
      const allowed =
        service === "CUSTOMER_SERVICE"
          ? available.data?.viewerServiceExecutors.customerService
          : available.data?.viewerServiceExecutors.affiliate;
      if (!allowed) throw new ShopAiRunnerUnavailableError(service);

      const assigned = yield client().mutate({
        mutation: ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
        variables: { shopId, service },
      });
      ingestAnswer(self, "AssignShopServiceToBackend", assigned.data);
      if (Object.keys(affiliateDefaults).length > 0) {
        yield updateServices(shopId, { affiliateService: affiliateDefaults });
      }
      return "assigned" as ShopAiRunnerOutcome;
    }),
  };
}
