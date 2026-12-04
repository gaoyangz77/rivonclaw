import { flow, getEnv } from "mobx-state-tree";
import { GQL } from "@rivonclaw/core";
import {
  ADOPT_SHOP_SETTING_DEFAULT_MUTATION,
  ALIGN_SHOP_SETTING_SOURCES_MUTATION,
  CLEAR_SHOP_SETTING_DEFAULT_MUTATION,
  FOLLOW_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_SOURCE_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../api/shop-setting-defaults-queries.js";
import { UPDATE_SHOP_MUTATION } from "../api/shops-queries.js";
import { ingestAnswer } from "./ingest-answer.js";
import type { PanelStoreEnv } from "./types.js";

/** What these actions need from the store they are attached to. */
interface ShopSettingActionsSelf {
  ingestGraphQLResponse(data: Record<string, unknown>): void;
}

/**
 * Account setting defaults and per-shop setting sources (ADR-139): the query and the six
 * mutations, as store actions. The answer of each reaches the entity store in the action
 * itself, whichever host runs the Panel:
 *
 * - Web host (`stateFeed: "local"`): its GraphQL link has already ingested the response
 *   into this store while the request was in flight; the action does not write it again.
 * - Desktop host (`stateFeed: "stream"`): Desktop ingests the response into its own store and
 *   streams patches, but those arrive after the request returns, so the action ingests the
 *   response here too. Both writes put the same value into the same field. The defaults are
 *   one frozen value per group and a shop's sources one frozen list, so a late patch is
 *   a plain replace of a path that always exists, not a second copy of a row.
 *
 * Shops that follow a default change on the backend, in a way no mutation answer carries
 * (adopt, align, follow, clear, and the write into following shops). Callers re-read the shops with
 * `fetchShops` after those.
 */
export function shopSettingActions(self: ShopSettingActionsSelf) {
  const client = () => getEnv<PanelStoreEnv>(self).apolloClient;

  const ingest = (operation: string, data: Record<string, unknown> | null | undefined) =>
    ingestAnswer(self, operation, data);

  return {
    /** Read the account's setting defaults. */
    fetchShopSettingDefaults: flow(function* () {
      const result = yield client().query({
        query: SHOP_SETTING_DEFAULTS_QUERY,
        fetchPolicy: "network-only",
      });
      ingest("ShopSettingDefaults", result.data);
    }),

    /** Set the account default of one group; the backend writes it into the shops that follow it. */
    setShopSettingDefault: flow(function* (input: GQL.SetShopSettingDefaultInput) {
      const result = yield client().mutate({
        mutation: SET_SHOP_SETTING_DEFAULT_MUTATION,
        variables: { input },
      });
      ingest("SetShopSettingDefault", result.data);
    }),

    /** Remove the account default of one group; the shops that followed it keep their values as OWN. */
    clearShopSettingDefault: flow(function* (group: GQL.ShopSettingGroup) {
      const result = yield client().mutate({
        mutation: CLEAR_SHOP_SETTING_DEFAULT_MUTATION,
        variables: { group },
      });
      ingest("ClearShopSettingDefault", result.data);
    }),

    /** Create the default of a group from one shop's current value; identical shops switch to INHERIT. */
    adoptShopSettingDefault: flow(function* (group: GQL.ShopSettingGroup, shopId: string) {
      const result = yield client().mutate({
        mutation: ADOPT_SHOP_SETTING_DEFAULT_MUTATION,
        variables: { group, shopId },
      });
      ingest("AdoptShopSettingDefault", result.data);
    }),

    /** Switch to INHERIT every OWN shop whose value already equals the default. */
    alignShopSettingSources: flow(function* (group: GQL.ShopSettingGroup) {
      const result = yield client().mutate({
        mutation: ALIGN_SHOP_SETTING_SOURCES_MUTATION,
        variables: { group },
      });
      ingest("AlignShopSettingSources", result.data);
    }),

    /**
     * Make the listed shops follow the account default of a group (INHERIT). Unlike align, this
     * changes the shops' values: each one receives the default's, and an APPEND shop loses its
     * addition. The backend writes the first shops before it answers and the rest in the
     * background, so callers re-read the shops afterwards.
     */
    followShopSettingDefault: flow(function* (group: GQL.ShopSettingGroup, shopIds: readonly string[]) {
      const result = yield client().mutate({
        mutation: FOLLOW_SHOP_SETTING_DEFAULT_MUTATION,
        variables: { group, shopIds },
      });
      ingest("FollowShopSettingDefault", result.data);
    }),

    /**
     * Choose where one shop gets a setting group from. A root action rather than a shop action:
     * the shop node can be replaced by a refresh while the request is in flight, so nothing
     * here reads a node after the await.
     */
    setShopSettingSource: flow(function* (input: {
      shopId: string;
      group: GQL.ShopSettingGroup;
      mode: GQL.ShopSettingSourceMode;
      addition?: string | null;
    }) {
      const result = yield client().mutate({
        mutation: SET_SHOP_SETTING_SOURCE_MUTATION,
        variables: input,
      });
      ingest("SetShopSettingSource", result.data);
    }),

    /**
     * Save a shop's own value of a group (ADR-141): put the shop in OWN when it is not already
     * (`makeOwn`), then write the value through the shop update (`services`, the group's part of the
     * update input; null when the value did not change and only the source does). The source goes
     * first, so a refused value write leaves the shop exactly as it was, only in OWN. Both answers
     * are ingested here; nothing reads a shop node after an await.
     */
    saveShopSettingOwn: flow(function* (input: {
      shopId: string;
      group: GQL.ShopSettingGroup;
      makeOwn: boolean;
      services: GQL.ShopServiceConfigInput | null;
    }) {
      if (input.makeOwn) {
        const sourced = yield client().mutate({
          mutation: SET_SHOP_SETTING_SOURCE_MUTATION,
          variables: { shopId: input.shopId, group: input.group, mode: GQL.ShopSettingSourceMode.Own },
        });
        ingest("SetShopSettingSource", sourced.data);
      }
      if (input.services) {
        const updated = yield client().mutate({
          mutation: UPDATE_SHOP_MUTATION,
          variables: { id: input.shopId, input: { services: input.services } },
        });
        ingest("UpdateShop", updated.data);
      }
    }),
  };
}
