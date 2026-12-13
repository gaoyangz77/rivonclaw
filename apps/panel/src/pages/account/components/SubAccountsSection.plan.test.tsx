// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { limitRefusal, featureRefusal, seedPlan, signOut } from "../../../../test/plan-notice-fixtures.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import { SubAccountFormModal } from "./SubAccountFormModal.js";
import { SubAccountsSection } from "./SubAccountsSection.js";

const mocks = vi.hoisted(() => ({ subAccounts: null as unknown }));
vi.mock("../../../host/index.js", () => ({
  getHost: () => ({ auth: { switchToMember: vi.fn() } }),
  hostSupports: () => true,
  isRouteAvailableOnHost: () => true,
}));
vi.mock("../../../components/Toast.js", () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock("../hooks/useSubAccounts.js", () => ({ useSubAccounts: () => mocks.subAccounts }));
vi.mock("../../../components/affiliate-team/hooks/useAffiliateBusinessDevelopers.js", () => ({
  useAffiliateBusinessDevelopers: () => ({ data: undefined }),
}));
vi.mock("../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js", () => ({
  useAffiliateTeamStructure: () => ({ structure: null, reload: vi.fn() }),
}));

const NOW = "2026-09-28T00:00:00.000Z";
const ROLES: AccountRole[] = [
  {
    id: "role-cs",
    name: "Customer Service",
    isSystem: true,
    systemKey: GQL.AccountSystemRoleKey.CustomerService,
    memberCount: 0,
    scopes: [GQL.PermissionScope.CustomerService, GQL.PermissionScope.Chat],
  },
  // A custom role made before custom roles were retired (2026-12-13).
  {
    id: "role-ops",
    name: "Ops",
    isSystem: false,
    systemKey: null,
    memberCount: 0,
    scopes: [GQL.PermissionScope.Inventory],
  },
];
const member = (id: string, disabled: boolean): AccountMember => ({
  id,
  email: `${id}@example.com`,
  name: id,
  roleId: "role-ops",
  roleName: "Ops",
  roleSystemKey: null,
  scopes: [GQL.PermissionScope.Inventory],
  shopAccess: { regions: [], shopIds: [] },
  disabled,
  createdAt: NOW,
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
  mocks.subAccounts = {
    members: [member("active", false), member("paused", true)],
    roles: ROLES,
    loading: false,
    loadError: null,
    savingMember: false,
    deletingMember: false,
    deletingRole: false,
    planRefusal: null,
    clearPlanRefusal: vi.fn(),
    createMember: vi.fn(),
    updateMember: vi.fn(),
    deleteMember: vi.fn(),
    deleteRole: vi.fn(),
  };
});
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

const button = (name: string, scope: HTMLElement | Document = document.body) =>
  within(scope as HTMLElement).getByRole("button", { name }) as HTMLButtonElement;

/** A row action of the ⋯ menu of the member with this email: opens the menu, returns the item. */
function menuItem(email: string, name: string): HTMLButtonElement {
  const row = Array.from(document.querySelectorAll<HTMLElement>("tbody tr")).find((candidate) =>
    candidate.textContent?.includes(email),
  )!;
  fireEvent.click(within(row).getByRole("button", { name: /More actions for/ }));
  return screen.getByRole("menuitem", { name }) as HTMLButtonElement;
}

describe("SubAccountsSection plan notices (ADR-136)", () => {
  it("changes nothing while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, group: "STARTER", subAccounts: { active: 9, limit: 0 } });
    render(<SubAccountsSection />);
    expect(screen.queryByText(/^Sub-accounts \d/)).toBeNull();
    expect(screen.queryByText("Plan limit reached")).toBeNull();
    expect(screen.queryByText("Not included in your plan")).toBeNull();
    expect(button("New team member").disabled).toBe(false);
    expect(menuItem("paused@example.com", "Enable").disabled).toBe(false);
  });

  it("counts the sub-accounts while a slot is free", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true, subAccounts: { active: 2, limit: 3 } });
    render(<SubAccountsSection />);
    expect(screen.getByText("Team members 2 / 3")).toBeTruthy();
    expect(screen.queryByText("Plan limit reached")).toBeNull();
    expect(button("New team member").disabled).toBe(false);
    expect(menuItem("paused@example.com", "Enable").disabled).toBe(false);
  });

  it("stops adding and re-enabling once the limit is reached, and says so", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true, subAccounts: { active: 3, limit: 3 } });
    render(<SubAccountsSection />);
    expect(screen.getByText("Team members 3 / 3")).toBeTruthy();
    expect(screen.getByText("Plan limit reached")).toBeTruthy();
    expect(screen.getByText("Your plan includes 3 team members, and 3 are currently in use.")).toBeTruthy();
    expect(button("New team member").disabled).toBe(true);
    expect(menuItem("paused@example.com", "Enable").disabled).toBe(true);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    // Disabling is not a slot.
    expect(menuItem("active@example.com", "Disable").disabled).toBe(false);
  });

  it("shows the limit notice from the start on a plan with no sub-accounts, and locks deleting a leftover role", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true, subAccounts: { active: 0, limit: 0 } });
    render(<SubAccountsSection />);
    expect(screen.getByText("Team members 0 / 0")).toBeTruthy();
    expect(screen.getByText("Your plan includes 0 team members, and 0 are currently in use.")).toBeTruthy();
    expect(button("New team member").disabled).toBe(true);
    fireEvent.click(screen.getByRole("tab", { name: /Roles/ }));
    const roles = document.querySelector('[data-tutorial-id="account-roles"]') as HTMLElement;
    // Roles are the built-in ones (custom roles retired 2026-12-13): nothing to create or edit.
    expect(within(roles).queryByRole("button", { name: "New role" })).toBeNull();
    expect(within(roles).queryByRole("button", { name: "Edit" })).toBeNull();
    expect(button("Delete", roles).disabled).toBe(true);
  });

  it("shows a refusal that still happens as the plan notice", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true, subAccounts: { active: 1, limit: 3 } });
    (mocks.subAccounts as { planRefusal: unknown }).planRefusal = limitRefusal(3, 3);
    render(<SubAccountsSection />);
    expect(screen.getByText("Your plan includes 3 team members, and 3 are currently in use.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
  });

  it("shows a refused save inside the form, which stays open", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
    render(
      <SubAccountFormModal
        isOpen
        editingMember={null}
        roles={ROLES}
        saving={false}
        planRefusal={featureRefusal("TEAM_PERMISSIONS", "STARTER", "PROFESSIONAL")}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Starter doesn't include this feature. Upgrade to Professional or higher to unlock it.")).toBeTruthy();
  });

  it("will not turn a paused sub-account back on from the form when the limit is reached", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
    render(
      <SubAccountFormModal
        isOpen
        editingMember={member("paused", true)}
        roles={ROLES}
        saving={false}
        reEnableBlocked
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const checkbox = within(screen.getByRole("dialog")).getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.disabled).toBe(true);
    expect(checkbox.checked).toBe(true);
  });
});
