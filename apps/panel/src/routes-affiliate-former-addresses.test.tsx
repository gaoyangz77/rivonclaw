// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { ROUTE_MAP, ROUTES, resolveLandingPath, shownPagePath } from "./routes.js";
import { canSeeRoute } from "./lib/permission-scope.js";

/**
 * The Affiliate group went from eight pages to six: the two workbenches became one, and platform
 * collaborations became a tab of the creators page. Every former address must still open the right
 * place: the same page, on the tab its old page stands for.
 */

vi.mock("./pages/ecommerce/AffiliateStaffRoutes.js", () => ({
  AffiliateWorkbenchRoute: ({ defaultTab }: { defaultTab: string }) => (
    <div data-testid="workbench">{defaultTab}</div>
  ),
  AffiliateCreatorsRoute: () => <div data-testid="creators" />,
  AffiliatePlatformCollaborationsRoute: ({ defaultTab }: { defaultTab: string }) => (
    <div data-testid="platform-collaborations">{defaultTab}</div>
  ),
  AffiliateCampaignRoute: () => null,
}));

afterEach(cleanup);

const route = (path: string) => ROUTE_MAP.get(path)!;

async function opened(path: string) {
  const Page = route(path).component;
  render(<Page />);
  return screen.findByTestId(/workbench|platform-collaborations|creators/);
}

describe("the merged workbench's addresses", () => {
  it("opens the workbench on its first tab, and each former workbench address on its old tab", async () => {
    const opens = async (path: string) => (await opened(path)).textContent;

    expect(await opens("/commerce/affiliate/workbench")).toBe("SAMPLES");
    cleanup();
    expect(await opens("/commerce/affiliate/manual-workbench")).toBe("SAMPLES");
    cleanup();
    expect(await opens("/commerce/affiliate/attention")).toBe("PENDING_AGENT");
  });

  it("keeps the former addresses out of the sidebar but highlights the workbench for them", () => {
    const workbench = route("/commerce/affiliate/workbench");
    expect(workbench.navHidden).toBeUndefined();
    expect(workbench.navCount).toEqual([
      "affiliateWorkbenchSamples",
      "affiliateWorkbenchMessages",
      "affiliateWorkbenchEscalations",
    ]);
    for (const former of ["/commerce/affiliate/manual-workbench", "/commerce/affiliate/attention"]) {
      expect(route(former)).toMatchObject({
        navHidden: true,
        navAliasOf: "/commerce/affiliate/workbench",
        navLabelKey: workbench.navLabelKey,
        parentPath: workbench.parentPath,
        scopes: workbench.scopes,
      });
      // A former address carries no count of its own: the sidebar would count it twice.
      expect(route(former).navCount).toBeUndefined();
    }
  });

  it("carries the parameters of both former workbenches on all three addresses", () => {
    for (const address of [
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/attention",
    ]) {
      expect(route(address).viewParams).toEqual(
        expect.arrayContaining(["view", "creator", "escalation", "work"]),
      );
    }
  });

  it("keeps a business developer's and a team lead's first page on the workbench", () => {
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateBusinessDeveloper])).toBe(
      "/commerce/affiliate/workbench",
    );
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateTeamLead])).toBe(
      "/commerce/affiliate/workbench",
    );
  });
});

describe("platform collaborations as a tab of the creators page", () => {
  it("keeps the former address opening the platform tab, under the collaborations gate", async () => {
    expect((await opened("/commerce/affiliate/history")).textContent).toBe("platform");
    cleanup();
    expect((await opened("/commerce/affiliate/creators")).getAttribute("data-testid")).toBe(
      "creators",
    );
    expect(route("/commerce/affiliate/history")).toMatchObject({
      navHidden: true,
      navAliasOf: "/commerce/affiliate/creators",
      parentPath: "/commerce/affiliate",
      scopes: route("/commerce/affiliate/creators").scopes,
    });
  });

  it("keeps the collaboration that is open in the address, on both addresses", () => {
    for (const address of ["/commerce/affiliate/creators", "/commerce/affiliate/history"]) {
      expect(route(address).viewParams).toEqual(
        expect.arrayContaining(["creator", "view", "collaboration"]),
      );
    }
  });

  it("reports the former page on screen to telemetry and the tutorial", () => {
    const creators = "/commerce/affiliate/creators";
    const history = "/commerce/affiliate/history";
    expect(shownPagePath(creators, {})).toBe(creators);
    expect(shownPagePath(creators, { view: "protections" })).toBe(creators);
    expect(shownPagePath(creators, { view: "platform" })).toBe(history);
    expect(shownPagePath(history, {})).toBe(history);
    expect(shownPagePath(history, { view: "creators" })).toBe(creators);
    expect(route(history).pageKey).toBe("ecommerce-affiliate-history");
  });
});

describe("who sees the former addresses", () => {
  it("lets a team lead open the workbench, the creators and their former addresses, and no supervisor page", () => {
    const lead = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateTeamLead] };
    const visible = ROUTES.filter(
      (entry) => entry.parentPath === "/commerce/affiliate" && canSeeRoute(entry, lead),
    ).map((entry) => entry.path);
    expect(visible).toEqual([
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
    ]);
  });
});
