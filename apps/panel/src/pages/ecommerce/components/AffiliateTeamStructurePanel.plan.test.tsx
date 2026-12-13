// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { featureRefusal, seedPlan, signOut } from "../../../../test/plan-notice-fixtures.js";
import type { TeamStructure } from "../../../components/affiliate-team/affiliate-team-structure.js";
import { AffiliateTeamStructurePanel } from "./AffiliateTeamStructurePanel.js";

const mocks = vi.hoisted(() => ({
  team: null as unknown,
  showToast: vi.fn(),
}));
vi.mock("../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js", () => ({
  useAffiliateTeamStructure: () => mocks.team,
}));
vi.mock("../../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

const structure: TeamStructure = {
  teamLeads: [
    {
      id: "head",
      memberUserId: "u-head",
      displayName: "Head Lead",
      parentLeadId: null,
      permissions: [GQL.AffiliateStaffPermission.View],
      archivedAt: null,
    },
  ],
  regionAdmins: [
    {
      id: "ra1",
      memberUserId: "u-ra",
      displayName: "UK Admin",
      regions: [GQL.ShopRegion.Gb],
      shopIds: [],
      permissions: [GQL.AffiliateStaffPermission.Allocate],
      archivedAt: null,
    },
  ],
  businessDevelopers: [{ id: "bd1", displayName: "Ann BD", parentLeadId: "head" }],
  eligibleTeamLeadMembers: [
    { userId: "u-head", email: "head@x.com", name: null, profileId: "head" },
  ],
  eligibleRegionAdminMembers: [{ userId: "u-ra", email: "ra@x.com", name: null, profileId: "ra1" }],
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  mocks.showToast.mockReset();
  mocks.team = {
    structure,
    loading: false,
    error: null,
    reload: vi.fn(),
    setParent: vi.fn(),
    saveTeamLead: vi.fn(),
    archiveTeamLead: vi.fn(),
    saveRegionAdmin: vi.fn(),
    archiveRegionAdmin: vi.fn(),
  };
});
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

const buttons = (name: string) => screen.getAllByRole("button", { name }) as HTMLButtonElement[];

describe("AffiliateTeamStructurePanel plan notices (ADR-136)", () => {
  it("changes nothing while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
    render(<AffiliateTeamStructurePanel />);
    expect(screen.queryByText("Not included in your plan")).toBeNull();
    for (const name of ["Add team lead", "Add region admin", "Edit", "Archive"]) {
      for (const control of buttons(name)) expect(control.disabled, name).toBe(false);
    }
  });

  it("tells a plan without team permissions and disables every structure change", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<AffiliateTeamStructurePanel />);
    expect(
      screen.getByText(
        "Starter doesn't include this feature. Upgrade to Professional or higher to unlock it.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
    for (const name of ["Add team lead", "Add region admin", "Edit", "Archive"]) {
      for (const control of buttons(name)) expect(control.disabled, name).toBe(true);
    }
    // The tree is still shown.
    expect(screen.getAllByText("Head Lead").length).toBeGreaterThan(0);
  });

  it("shows a change the plan refused as the plan notice, not a toast", async () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
    (mocks.team as { archiveTeamLead: unknown }).archiveTeamLead = vi
      .fn()
      .mockRejectedValue(featureRefusal("TEAM_PERMISSIONS", "STARTER", "PROFESSIONAL"));
    render(<AffiliateTeamStructurePanel />);
    fireEvent.click(buttons("Archive")[0]!);
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Archive" }));
    await waitFor(() =>
      expect(
        screen.getByText(
          "Starter doesn't include this feature. Upgrade to Professional or higher to unlock it.",
        ),
      ).toBeTruthy(),
    );
    expect(mocks.showToast).not.toHaveBeenCalled();
  });

  it("still toasts a failure that is not the plan's", async () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
    (mocks.team as { archiveTeamLead: unknown }).archiveTeamLead = vi
      .fn()
      .mockRejectedValue(new Error("boom"));
    render(<AffiliateTeamStructurePanel />);
    fireEvent.click(buttons("Archive")[0]!);
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Archive" }));
    await waitFor(() => expect(mocks.showToast).toHaveBeenCalledWith("boom", "error"));
  });
});
