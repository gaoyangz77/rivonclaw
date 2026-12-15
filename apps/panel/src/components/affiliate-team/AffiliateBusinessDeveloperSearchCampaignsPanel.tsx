import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkFormStack, TkPanel, TkPanelBody, TkSwitch, TkText } from "../design-system/index.js";
import { hasFullAffiliateControl } from "../../lib/permission-scope.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useSetSearchCampaignsAllowed } from "./hooks/useSetSearchCampaignsAllowed.js";

/**
 * Whether one business developer may create search Campaigns (ADR-118, amended): the admin's
 * switch on the BD's work settings. It saves at once, like the login switch, and shows only to
 * a login with full Affiliate control: the same people the Backend lets set it. The panel holds
 * the developer id and re-reads the developer from the Affiliate workspace store on every render.
 */
export const AffiliateBusinessDeveloperSearchCampaignsPanel = observer(
  function AffiliateBusinessDeveloperSearchCampaignsPanel({
    developerId,
  }: {
    developerId: string;
  }) {
    const { t } = useTranslation();
    const entityStore = useEntityStore();
    const { setAllowed, loading } = useSetSearchCampaignsAllowed();
    const developer = entityStore.affiliateWorkspace.getBusinessDeveloper(developerId);
    if (!developer || !hasFullAffiliateControl(entityStore.currentUser)) return null;
    return (
      <TkPanel variant="subtle" padding="none" data-testid="developer-search-campaigns">
        <TkPanelBody>
          <TkFormStack gap="sm">
            <TkSwitch
              label={t("ecommerce.affiliateTeam.searchCampaigns.label")}
              checked={developer.searchCampaignsAllowed}
              disabled={loading || Boolean(developer.archivedAt)}
              onChange={(allowed) => void setAllowed([developerId], allowed)}
            />
            <TkText tone="muted" size="supporting" as="p" measure>
              {t("ecommerce.affiliateTeam.searchCampaigns.hint")}
            </TkText>
          </TkFormStack>
        </TkPanelBody>
      </TkPanel>
    );
  },
);
