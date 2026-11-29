import { flow, getEnv } from "mobx-state-tree";
import { UserModel as UserModelBase } from "@rivonclaw/core/models";
import {
  ENROLL_MODULE_MUTATION,
  UNENROLL_MODULE_MUTATION,
  SET_DEFAULT_RUN_PROFILE_MUTATION,
  SET_ACCOUNT_PREFERENCES_MUTATION,
} from "../../api/auth-queries.js";
import type { GQL } from "@rivonclaw/core";
import { SHOPS_QUERY, PLATFORM_APPS_QUERY } from "../../api/shops-queries.js";
import type { PanelStoreEnv } from "../types.js";

export const UserModel = UserModelBase.actions((self) => {
  const client = () => getEnv<PanelStoreEnv>(self).apolloClient;

  return {
    enrollModule: flow(function* (moduleId: string) {
      yield client().mutate({
        mutation: ENROLL_MODULE_MUTATION,
        variables: { moduleId },
      });
      // Result ingested by Desktop via proxy -> MST -> SSE -> Panel auto-updates
      // Trigger shops sync if ecommerce module
      if (moduleId === "GLOBAL_ECOMMERCE_SELLER") {
        yield Promise.all([
          client().query({ query: SHOPS_QUERY, fetchPolicy: "network-only" }),
          client().query({ query: PLATFORM_APPS_QUERY, fetchPolicy: "network-only" }),
        ]).catch(() => {});
      }
    }),

    unenrollModule: flow(function* (moduleId: string) {
      yield client().mutate({
        mutation: UNENROLL_MODULE_MUTATION,
        variables: { moduleId },
      });
      // Result ingested by Desktop via proxy -> MST -> SSE -> Panel auto-updates
    }),

    setDefaultRunProfile: flow(function* (runProfileId: string | null) {
      // Persist to backend → returns full MeResponse → Desktop proxy ingests
      // → currentUser.defaultRunProfileId updated → toolCapability reads it via view
      yield client().mutate({
        mutation: SET_DEFAULT_RUN_PROFILE_MUTATION,
        variables: { runProfileId },
      });
    }),

    /**
     * Owner-only. An omitted field is left unchanged by the backend. The returned user reaches this
     * store through the host's own feed (Desktop proxy -> SSE patch; web Apollo link ingestion), the
     * same path as `setDefaultRunProfile`; a rejected mutation throws and leaves the store untouched.
     */
    setAccountPreferences: flow(function* (preferences: {
      locale?: GQL.AppLocale;
      timeZone?: GQL.SupportedTimezone;
    }) {
      yield client().mutate({
        mutation: SET_ACCOUNT_PREFERENCES_MUTATION,
        variables: preferences,
      });
    }),
  };
});
