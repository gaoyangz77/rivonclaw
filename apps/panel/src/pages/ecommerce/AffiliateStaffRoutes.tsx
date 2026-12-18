import { AffiliateStaffGate } from "../../components/ecommerce/AffiliateStaffGate.js";
import { AffiliateCreatorsPage, AffiliateWorkbenchPage } from "./AffiliateManagementPage.js";
import { AffiliateCampaignPage } from "./AffiliateCampaignPage.js";
import { AffiliateDataPage } from "./AffiliateDataPage.js";
import type { AffiliateCreatorsPageTab } from "./affiliate-creators-tabs.js";
import type { AffiliateWorkbenchTab } from "./affiliate-workbench-tabs.js";

/**
 * The Affiliate pages a team lead or region admin may open (ADR-112), each
 * behind the gate that learns which profile the login holds. Supervisors and
 * BDs pass through the gate untouched.
 */

/** The workbench; `defaultTab` is the tab an address that names none opens (see `routes.tsx`). */
export function AffiliateWorkbenchRoute({ defaultTab }: { defaultTab: AffiliateWorkbenchTab }) {
  return (
    <AffiliateStaffGate surface="WORKBENCH">
      <AffiliateWorkbenchPage defaultTab={defaultTab} />
    </AffiliateStaffGate>
  );
}

export function AffiliateCreatorsRoute() {
  return (
    <AffiliateStaffGate surface="CREATORS">
      <AffiliateCreatorsPage />
    </AffiliateStaffGate>
  );
}

/**
 * The former platform collaborations address: the creators page on its platform collaborations tab.
 * It keeps the collaborations gate, so a login that could not open that page still cannot.
 */
export function AffiliatePlatformCollaborationsRoute({
  defaultTab,
}: {
  defaultTab: AffiliateCreatorsPageTab;
}) {
  return (
    <AffiliateStaffGate surface="HISTORY">
      <AffiliateCreatorsPage defaultTab={defaultTab} />
    </AffiliateStaffGate>
  );
}

/**
 * Campaigns (ADR-118): supervisors, BDs and region admins holding `CAMPAIGN`.
 * The gate answers for staff; the page itself narrows to what the access allows.
 */
export function AffiliateCampaignRoute() {
  return (
    <AffiliateStaffGate surface="CAMPAIGNS">
      <AffiliateCampaignPage />
    </AffiliateStaffGate>
  );
}

/**
 * Affiliate › Data on its Overview, Explore and Details tabs (ADR-113, amendment 1):
 * supervisors, BDs and region admins holding `ANALYTICS`. `defaultSection` is stated once
 * by the route registry and reaches the page unchanged.
 */
export function AffiliateAnalyticsRoute({ defaultSection }: { defaultSection: string }) {
  return (
    <AffiliateStaffGate surface="ANALYTICS">
      <AffiliateDataPage defaultSection={defaultSection} />
    </AffiliateStaffGate>
  );
}
