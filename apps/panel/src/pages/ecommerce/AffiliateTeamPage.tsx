import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ModuleIcon, RefreshIcon, UserIcon, UserPlusIcon } from "../../components/icons.js";
import { TkTabs } from "../../components/design-system/index.js";
import { useWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import { AffiliateDeveloperDialogs } from "./components/AffiliateDeveloperDialogs.js";
import { AffiliateDeveloperDetailModal } from "./components/AffiliateDeveloperDetailModal.js";
import { AffiliateDeveloperRoster } from "./components/AffiliateDeveloperRoster.js";
import { AffiliateTeamStructurePanel } from "./components/AffiliateTeamStructurePanel.js";
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import "./components/AffiliateUi.css";
import { useAffiliateDeveloperRoster } from "./hooks/useAffiliateDeveloperRoster.js";
import { useAffiliateProtectionCounts } from "./hooks/useAffiliateProtectionDirectory.js";

const TEAM_PAGE_TABS = ["bd", "structure"] as const;
type TeamPageTab = (typeof TEAM_PAGE_TABS)[number];

/**
 * Team (ADR-140): the people of the Affiliate team. Business developers with their outreach
 * channels and work settings, and the structure of team leads and region admins above them.
 * Creator ownership work lives on the Creator list, and the AI's rules on the Creator rules page.
 */
export const AffiliateTeamPage = observer(function AffiliateTeamPage() {
  const { t } = useTranslation();
  const roster = useAffiliateDeveloperRoster();
  const { protectedCreatorCount, appliedProtectionCount } = useAffiliateProtectionCounts();
  const [pageTab, setPageTab] = useWorkspaceViewParam<TeamPageTab>("view", TEAM_PAGE_TABS, "bd");
  const { overview } = roster;

  return (
    <AffiliatePageFrame className="affiliate-team-page">
      <AffiliatePageHeader
        className="affiliate-team-header"
        data-tutorial-id="affiliate-team-header"
        eyebrow={t("ecommerce.affiliateTeam.eyebrow")}
        title={t("ecommerce.affiliateTeam.title")}
        subtitle={t("ecommerce.affiliateTeam.subtitle")}
        actions={
          <div className="affiliate-team-header-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={roster.refresh}
              disabled={roster.loading}
            >
              <RefreshIcon /> {t("common.refresh")}
            </button>
            {pageTab === "bd" && (
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => roster.proxyPool.setShowProxyPool(true)}
              >
                {t("ecommerce.affiliateWorkspace.whatsapp.proxyPoolButton", {
                  defaultValue: "Proxy pool",
                })}
              </button>
            )}
            {pageTab === "bd" && (
              <button
                className="btn btn-primary"
                type="button"
                onClick={roster.beginCreateDeveloper}
              >
                <UserPlusIcon /> {t("ecommerce.affiliateTeam.addDeveloper")}
              </button>
            )}
          </div>
        }
      />

      <TkTabs
        variant="rail"
        className="affiliate-team-page-tabs"
        label={t("ecommerce.affiliateTeam.teamTabsLabel")}
        items={[
          {
            id: "bd",
            label: t("ecommerce.affiliateTeam.bdTab"),
            description: `${t("ecommerce.affiliateTeam.ownerCount", { count: overview.activeDeveloperCount })} · ${t("ecommerce.affiliateTeam.ownerChannelCount", { count: overview.totalChannelCount })}`,
            icon: <UserIcon />,
            buttonProps: {
              "aria-controls": "affiliate-team-panel-bd",
              "data-tutorial-id": "affiliate-team-tab-bd",
            },
          },
          {
            id: "structure",
            label: t("ecommerce.affiliateTeam.structureTab"),
            description: t("ecommerce.affiliateTeam.structureTabSummary"),
            icon: <ModuleIcon />,
            buttonProps: {
              "aria-controls": "affiliate-team-panel-structure",
              "data-tutorial-id": "affiliate-team-tab-structure",
            },
          },
        ]}
        value={pageTab}
        onChange={(value) => setPageTab(value as TeamPageTab)}
        idPrefix="affiliate-team-tab"
        data-tutorial-id="affiliate-team-tabs"
      />

      <div
        id="affiliate-team-panel-bd"
        className="affiliate-team-page-tab-panel"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-bd"
        hidden={pageTab !== "bd"}
      >
        <AffiliateDeveloperRoster
          overview={overview}
          list={roster.list}
          protectedCreatorCount={protectedCreatorCount}
          appliedProtectionCount={appliedProtectionCount}
        />
      </div>

      <div
        id="affiliate-team-panel-structure"
        className="affiliate-team-page-tab-panel is-structure"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-structure"
        data-tutorial-id="affiliate-team-structure"
        hidden={pageTab !== "structure"}
      >
        {/* Mounted only while open: the structure is an admin-only read nobody else needs. */}
        {pageTab === "structure" && <AffiliateTeamStructurePanel />}
      </div>

      <AffiliateDeveloperDetailModal detail={roster.detail} />
      <AffiliateDeveloperDialogs
        transfer={roster.transfer}
        connect={roster.connect}
        proxyPool={roster.proxyPool}
        unassigned={roster.unassigned}
        editor={roster.editor}
        confirmation={roster.confirmation}
      />
    </AffiliatePageFrame>
  );
});
