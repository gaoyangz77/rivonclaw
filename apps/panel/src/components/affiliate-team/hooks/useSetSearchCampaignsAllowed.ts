import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { SET_AFFILIATE_BUSINESS_DEVELOPERS_SEARCH_CAMPAIGNS_ALLOWED_MUTATION } from "../../../api/shops-queries.js";
import { graphQLErrorCode } from "../../../lib/graphql-error-code.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useToast } from "../../Toast.js";

const REFUSAL_KEYS: Record<string, string> = {
  AFFILIATE_BUSINESS_DEVELOPER_NOT_FOUND:
    "ecommerce.affiliateTeam.searchCampaigns.errors.notFound",
  AFFILIATE_BUSINESS_DEVELOPER_ARCHIVED: "ecommerce.affiliateTeam.searchCampaigns.errors.archived",
};

/**
 * Turns "may create search Campaigns" on or off for one or many business developers (ADR-118,
 * amended). Admin only: the Backend refuses everyone else, and the Panel offers the controls to
 * admins alone. The Backend applies all of the ids or none; every developer it returns is
 * upserted into the Affiliate workspace store, the same way the login mutations do.
 */
export function useSetSearchCampaignsAllowed() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const [mutate, { loading }] = useMutation<
    { setAffiliateBusinessDevelopersSearchCampaignsAllowed: GQL.AffiliateBusinessDeveloper[] },
    GQL.MutationSetAffiliateBusinessDevelopersSearchCampaignsAllowedArgs
  >(SET_AFFILIATE_BUSINESS_DEVELOPERS_SEARCH_CAMPAIGNS_ALLOWED_MUTATION);

  /** Resolves true when the Backend applied the change. */
  async function setAllowed(ids: readonly string[], allowed: boolean): Promise<boolean> {
    if (ids.length === 0) return false;
    try {
      const result = await mutate({ variables: { ids: [...ids], allowed } });
      const updated = result.data?.setAffiliateBusinessDevelopersSearchCampaignsAllowed;
      if (!updated) throw new Error("Business developers were not returned");
      for (const developer of updated) {
        entityStore.affiliateWorkspace.upsertAffiliateBusinessDeveloper(developer);
      }
      const prefix = "ecommerce.affiliateTeam.searchCampaigns";
      const toast =
        ids.length === 1
          ? t(`${prefix}.${allowed ? "enabledToast" : "disabledToast"}`)
          : t(`${prefix}.${allowed ? "bulkOnToast" : "bulkOffToast"}`, { count: updated.length });
      showToast(toast, "success");
      return true;
    } catch (error) {
      const code = graphQLErrorCode(error);
      const key = code ? REFUSAL_KEYS[code] : undefined;
      showToast(
        key
          ? t(key)
          : t("common.operationFailed", {
              message: error instanceof Error ? error.message : String(error),
            }),
        "error",
      );
      return false;
    }
  }

  return { setAllowed, loading };
}
