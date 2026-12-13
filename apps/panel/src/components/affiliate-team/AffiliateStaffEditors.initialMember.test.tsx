// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import i18n from "../../i18n/index.js";
import type { TeamStructure } from "./affiliate-team-structure.js";
import { AffiliateRegionAdminEditor } from "./AffiliateRegionAdminEditor.js";
import { AffiliateTeamLeadEditor } from "./AffiliateTeamLeadEditor.js";

const storeState = vi.hoisted(() => ({ shops: [] as Array<Record<string, unknown>> }));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => storeState }));
vi.mock("../../lib/open-route.js", () => ({ openPanelRoute: vi.fn() }));

beforeEach(async () => {
  await i18n.changeLanguage("en");
  storeState.shops = [];
});
afterEach(cleanup);

const eligible = [
  { userId: "u-free", email: "free@example.com", name: "Free Person", profileId: null },
  { userId: "u-taken", email: "taken@example.com", name: "Taken Person", profileId: "p-1" },
];
const structure: TeamStructure = {
  teamLeads: [],
  regionAdmins: [],
  businessDevelopers: [],
  eligibleTeamLeadMembers: eligible,
  eligibleRegionAdminMembers: eligible,
};
const saveButton = () =>
  within(screen.getByRole("dialog")).getByRole("button", { name: "Save" }) as HTMLButtonElement;

describe("creating a profile with a member already chosen (Members & permissions)", () => {
  it("starts a team lead on the given member, with the member's name as the display name", () => {
    const onSave = vi.fn();
    render(
      <AffiliateTeamLeadEditor
        structure={structure}
        leadId={null}
        initialMemberUserId="u-free"
        saving={false}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );
    expect(screen.getByRole("dialog").textContent).toContain("Free Person (free@example.com)");
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ memberUserId: "u-free", displayName: "Free Person" }),
    );
  });

  it("starts a region admin on the given member", () => {
    render(
      <AffiliateRegionAdminEditor
        structure={structure}
        adminId={null}
        initialMemberUserId="u-free"
        saving={false}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByRole("dialog").textContent).toContain("Free Person (free@example.com)");
  });

  it("keeps the empty picker when the member already holds a profile or is unknown", () => {
    for (const initialMemberUserId of ["u-taken", "u-nobody", undefined]) {
      render(
        <AffiliateTeamLeadEditor
          structure={structure}
          leadId={null}
          initialMemberUserId={initialMemberUserId}
          saving={false}
          onClose={vi.fn()}
          onSave={vi.fn()}
        />,
      );
      expect(screen.getByRole("dialog").textContent).not.toContain("Taken Person");
      expect(saveButton().disabled).toBe(true);
      cleanup();
    }
  });
});
