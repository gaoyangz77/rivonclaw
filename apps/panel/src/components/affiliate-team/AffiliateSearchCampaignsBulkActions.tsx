import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkButton } from "../design-system/index.js";
import { hasFullAffiliateControl } from "../../lib/permission-scope.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useSetSearchCampaignsAllowed } from "./hooks/useSetSearchCampaignsAllowed.js";

/**
 * Turns "may create search Campaigns" on or off for every live (not archived) business developer
 * at once (ADR-118, amended). Admin only, like the per-developer switch. The Backend applies the
 * change to all of them or to none.
 */
export const AffiliateSearchCampaignsBulkActions = observer(
  function AffiliateSearchCampaignsBulkActions() {
    const { t } = useTranslation();
    const entityStore = useEntityStore();
    const { setAllowed, loading } = useSetSearchCampaignsAllowed();
    if (!hasFullAffiliateControl(entityStore.currentUser)) return null;
    const liveIds = entityStore.affiliateWorkspace.businessDevelopers
      .filter((developer) => !developer.archivedAt)
      .map((developer) => developer.id);
    return (
      <>
        <TkButton
          variant="secondary"
          type="button"
          onClick={() => void setAllowed(liveIds, true)}
          disabled={loading || liveIds.length === 0}
        >
          {t("ecommerce.affiliateTeam.searchCampaigns.bulkOn")}
        </TkButton>
        <TkButton
          variant="secondary"
          type="button"
          onClick={() => void setAllowed(liveIds, false)}
          disabled={loading || liveIds.length === 0}
        >
          {t("ecommerce.affiliateTeam.searchCampaigns.bulkOff")}
        </TkButton>
      </>
    );
  },
);
