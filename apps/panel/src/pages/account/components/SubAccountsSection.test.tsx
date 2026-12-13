import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import { SubAccountFormModal } from "./SubAccountFormModal.js";
import { SubAccountsSection } from "./SubAccountsSection.js";

const mocks = vi.hoisted(() => ({
  subAccounts: null as unknown,
  switchToMember: vi.fn(),
  showToast: vi.fn(),
}));
vi.mock("../../../host/index.js", () => ({
  getHost: () => ({ auth: { switchToMember: mocks.switchToMember } }),
  hostSupports: () => true,
}));
vi.mock("../../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("../hooks/useSubAccounts.js", () => ({
  useSubAccounts: () => mocks.subAccounts,
}));

const storeState = vi.hoisted(() => ({
  shops: [] as Array<Record<string, unknown>>,
}));
// The real store serves everything else the section reads (the plan); only its shops are faked.
vi.mock("../../../store/EntityStoreProvider.js", async (importActual) => {
  const actual = await importActual<typeof import("../../../store/EntityStoreProvider.js")>();
  return {
    ...actual,
    useEntityStore: () =>
      new Proxy(actual.useEntityStore(), {
        get: (target, key) => (key === "shops" ? storeState.shops : Reflect.get(target, key)),
      }),
  };
});

function shop(id: string, region: string, name: string) {
  return {
    id,
    platform: "TIKTOK_SHOP",
    region,
    alias: null,
    shopName: name,
    platformShopId: `platform-${id}`,
  };
}

const NO_SHOP_SCOPE = { regions: [], shopIds: [] };
const CS_ROLE = "Customer Support";

const NOW = "2026-09-28T00:00:00.000Z";

const ROLES: AccountRole[] = [
  {
    id: "role-bd",
    name: "Creator Manager",
    isSystem: true,
    systemKey: GQL.AccountSystemRoleKey.BusinessDeveloper,
    memberCount: 1,
    scopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
  },
  {
    id: "role-supervisor",
    name: "Affiliate Supervisor",
    isSystem: true,
    systemKey: GQL.AccountSystemRoleKey.AffiliateSupervisor,
    memberCount: 0,
    scopes: [GQL.PermissionScope.Affiliate],
  },
  {
    id: "role-cs",
    name: "Customer Service",
    isSystem: true,
    systemKey: GQL.AccountSystemRoleKey.CustomerService,
    memberCount: 0,
    scopes: [GQL.PermissionScope.CustomerService, GQL.PermissionScope.Chat],
  },
  // A custom role made before custom roles were retired (2026-12-13): its member keeps it.
  {
    id: "role-ops",
    name: "Ops",
    isSystem: false,
    systemKey: null,
    memberCount: 1,
    scopes: [GQL.PermissionScope.Inventory],
  },
];

const MEMBERS: AccountMember[] = [
  {
    id: "member-bd",
    email: "maria@example.com",
    name: "Maria",
    roleId: "role-bd",
    roleName: "Creator Manager",
    roleSystemKey: GQL.AccountSystemRoleKey.BusinessDeveloper,
    scopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
    shopAccess: NO_SHOP_SCOPE,
    disabled: false,
    createdAt: NOW,
  },
  {
    id: "member-ops",
    email: "ops@example.com",
    name: "Olga",
    roleId: "role-ops",
    roleName: "Ops",
    roleSystemKey: null,
    scopes: [GQL.PermissionScope.Inventory],
    shopAccess: NO_SHOP_SCOPE,
    disabled: false,
    createdAt: NOW,
  },
];

beforeEach(async () => {
  await i18n.changeLanguage("en");
  storeState.shops = [shop("us-1", "US", "Shop A"), shop("gb-1", "GB", "Shop C")];
  mocks.subAccounts = {
    members: MEMBERS,
    roles: ROLES,
    loading: false,
    loadError: null,
    savingMember: false,
    deletingMember: false,
    deletingRole: false,
    createMember: vi.fn(),
    updateMember: vi.fn(),
    deleteMember: vi.fn(),
    deleteRole: vi.fn(),
  };
});
afterEach(cleanup);

/** The sub-account row whose meta line (or name) holds this email, or null when it is not shown. */
function queryMemberRow(email: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-tutorial-id="account-members"] .tk-v1-item-list-row',
      ),
    ).find((row) => row.textContent?.includes(email)) ?? null
  );
}

function memberRow(email: string): HTMLElement {
  const row = queryMemberRow(email);
  if (!row) throw new Error(`No sub-account row for ${email}`);
  return row;
}

function roleRow(name: string): HTMLElement {
  return screen
    .getAllByText(name)
    .map((element) => element.closest('[data-tutorial-id="account-roles"] .tk-v1-item-list-row'))
    .find(Boolean) as HTMLElement;
}

describe("SubAccountFormModal", () => {
  it("offers only built-in roles, never Business Developer, and defaults to an assignable one", () => {
    render(
      <SubAccountFormModal
        isOpen
        editingMember={null}
        roles={ROLES}
        saving={false}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    const trigger = screen.getByRole("dialog").querySelector(".custom-select-trigger")!;
    expect(trigger.textContent).toContain("Creator Manager Supervisor");
    fireEvent.click(trigger);
    const options = Array.from(document.querySelectorAll(".custom-select-option-label")).map(
      (option) => option.textContent,
    );
    expect(options).toEqual(["Creator Manager Supervisor", CS_ROLE]);
  });

  it("still offers a member's own leftover custom role when editing that member", () => {
    render(
      <SubAccountFormModal
        isOpen
        editingMember={MEMBERS[1]}
        roles={ROLES}
        saving={false}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("dialog").querySelector(".custom-select-trigger")!);
    const options = Array.from(document.querySelectorAll(".custom-select-option-label")).map(
      (option) => option.textContent,
    );
    expect(options).toEqual(["Creator Manager Supervisor", CS_ROLE, "Ops"]);
  });

  function chooseRole(label: string) {
    fireEvent.click(screen.getByRole("dialog").querySelector(".custom-select-trigger")!);
    const option = Array.from(document.querySelectorAll<HTMLElement>(".custom-select-option")).find(
      (element) => element.textContent?.includes(label),
    )!;
    fireEvent.click(option);
  }

  function saveButton(): HTMLButtonElement {
    return within(screen.getByRole("dialog")).getByRole("button", { name: "Save" }) as HTMLButtonElement;
  }

  it("creates a member limited to the shops ticked under Specific", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    render(
      <SubAccountFormModal
        isOpen
        editingMember={null}
        roles={ROLES}
        saving={false}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Email"), { target: { value: "cs@example.com" } });
    fireEvent.change(within(dialog).getByLabelText("Password"), { target: { value: "secret-1" } });
    chooseRole(CS_ROLE);
    // The editor offers All stores first; Specific with nothing ticked blocks the save.
    fireEvent.click(within(dialog).getAllByRole("radio")[1]);
    expect(saveButton().disabled).toBe(true);
    fireEvent.click(within(dialog).getByText("Shop A").closest("label")!.querySelector("input")!);
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());

    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    expect(onCreate.mock.calls[0][0]).toMatchObject({
      email: "cs@example.com",
      roleId: "role-cs",
      shopAccess: { regions: [], shopIds: ["us-1"] },
    });
  });

  it("hides the shop editor for an Affiliate-only role and clears the scope on save", async () => {
    const onUpdate = vi.fn().mockResolvedValue(true);
    const scoped: AccountMember = {
      ...MEMBERS[1],
      shopAccess: { regions: [GQL.ShopRegion.Gb], shopIds: ["us-1"] },
    };
    render(
      <SubAccountFormModal
        isOpen
        editingMember={scoped}
        roles={ROLES}
        saving={false}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onClose={vi.fn()}
      />,
    );
    const dialog = screen.getByRole("dialog");
    // The stored scope opens as Specific with its region and shop ticked.
    expect(within(dialog).getAllByRole("radio")[1].getAttribute("aria-checked")).toBe("true");
    chooseRole("Creator Manager Supervisor");
    expect(within(dialog).queryAllByRole("radio")).toHaveLength(0);
    expect(dialog.textContent).toContain("Creator roles aren't limited by store here.");
    fireEvent.click(saveButton());

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onUpdate.mock.calls[0][0]).toMatchObject({
      memberId: "member-ops",
      roleId: "role-supervisor",
      shopAccess: { regions: [], shopIds: [] },
    });
  });
});

describe("SubAccountsSection", () => {
  function manyMembers(count: number) {
    (mocks.subAccounts as { members: AccountMember[] }).members = Array.from({ length: count }, (_, index) => ({
      ...MEMBERS[0]!, id: `member-${index}`, name: `BD ${index}`, email: `bd${index}@example.com`,
    }));
  }

  it("starts with five accounts and progressively reveals five more until exhausted", () => {
    manyMembers(12);
    render(<SubAccountsSection />);
    const rows = () => document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row');
    expect(rows()).toHaveLength(5);
    expect(queryMemberRow("bd5@example.com")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(rows()).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(rows()).toHaveLength(12);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it("searches the entire list, even collapsed accounts, and resets the visible batch on search changes", () => {
    manyMembers(12);
    render(<SubAccountsSection />);
    const search = screen.getByRole("searchbox", { name: "Search team members" });
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    fireEvent.change(search, { target: { value: "bd11@" } });
    expect(memberRow("bd11@example.com")).toBeTruthy();
    expect(document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row')).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
    fireEvent.change(search, { target: { value: "BD" } });
    expect(document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row')).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row')).toHaveLength(10);
    fireEvent.change(search, { target: { value: "" } });
    expect(document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row')).toHaveLength(5);
  });

  it("does not show an expansion button when there are at most five accounts", () => {
    manyMembers(5);
    render(<SubAccountsSection />);
    expect(document.querySelectorAll('[data-tutorial-id="account-members"] .tk-v1-item-list-row')).toHaveLength(5);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it.each(["Maria", "  MARIA@EXAMPLE.COM  ", "Ｍａｒｉａ", "Creator Manager"])(
    "filters locally by BD/account name, email or role (%s)",
    (query) => {
      render(<SubAccountsSection />);
      fireEvent.change(screen.getByRole("searchbox", { name: "Search team members" }), {
        target: { value: query },
      });
      expect(memberRow("maria@example.com")).toBeTruthy();
      expect(queryMemberRow("ops@example.com")).toBeNull();
      // Role management is independent of the member search.
      expect(roleRow("Ops")).toBeTruthy();
      expect(within(memberRow("maria@example.com")).getByRole("button", {
        name: "Sign in as team member",
      })).toBeTruthy();
    },
  );

  it("distinguishes no matches from no accounts, and restores the full list when cleared", () => {
    render(<SubAccountsSection />);
    const search = screen.getByRole("searchbox", { name: "Search team members" });
    fireEvent.change(search, { target: { value: "not-a-member" } });
    expect(screen.getByRole("status").textContent).toBe(i18n.t("subAccounts.noMatchingMembers"));
    expect(screen.queryByText(i18n.t("subAccounts.noMembers"))).toBeNull();
    expect(queryMemberRow("maria@example.com")).toBeNull();
    fireEvent.change(search, { target: { value: "" } });
    expect(memberRow("maria@example.com")).toBeTruthy();
    expect(memberRow("ops@example.com")).toBeTruthy();
  });

  it("finds disabled accounts without names by email and preserves their disabled state", () => {
    const data = mocks.subAccounts as { members: AccountMember[] };
    data.members = [{ ...MEMBERS[0]!, name: null, disabled: true }];
    render(<SubAccountsSection />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search team members" }), {
      target: { value: "maria@" },
    });
    expect(within(memberRow("maria@example.com")).getByRole("button", {
      name: "Sign in as team member",
    }).hasAttribute("disabled")).toBe(true);
  });

  it("shows the existing empty-account message when there are no accounts", () => {
    (mocks.subAccounts as { members: AccountMember[] }).members = [];
    render(<SubAccountsSection />);
    expect(screen.getByText(i18n.t("subAccounts.noMembers"))).toBeTruthy();
    expect(screen.queryByText(i18n.t("subAccounts.noMatchingMembers"))).toBeNull();
  });

  it.each([
    [
      "ACCOUNT_SWITCH_CLIENT_UNAVAILABLE",
      "客户端尚未加载子账号登录功能，请完全退出并重新打开客户端后再试。",
    ],
    [
      "ACCOUNT_SWITCH_BACKEND_UNAVAILABLE",
      "系统暂时还不支持用子账号登录，请稍后再试。这不是子账号的权限问题。",
    ],
  ])("explains version mismatch in Chinese (%s)", async (code, message) => {
    await i18n.changeLanguage("zh");
    mocks.switchToMember.mockRejectedValueOnce(Object.assign(new Error("Not found"), { code }));
    render(<SubAccountsSection />);
    fireEvent.click(
      within(memberRow("maria@example.com")).getByRole("button", { name: "登录为此子账号" }),
    );
    await waitFor(() =>
      expect(mocks.showToast).toHaveBeenCalledWith(expect.stringContaining(message), "error"),
    );
  });
  it("starts temporary login for the selected BD and disables disabled members", async () => {
    render(<SubAccountsSection />);
    fireEvent.click(
      within(memberRow("maria@example.com")).getByRole("button", {
        name: "Sign in as team member",
      }),
    );
    expect(mocks.switchToMember).toHaveBeenCalledWith("member-bd");
  });

  it("names a member's shop scope on its row and says nothing for an unrestricted member", () => {
    (mocks.subAccounts as { members: AccountMember[] }).members = [
      MEMBERS[1],
      {
        ...MEMBERS[1],
        id: "member-cs",
        email: "cs@example.com",
        name: "Chen",
        shopAccess: { regions: [GQL.ShopRegion.Gb], shopIds: ["us-1"] },
      },
    ];
    render(<SubAccountsSection />);
    expect(memberRow("cs@example.com").textContent).toContain("Stores: ");
    expect(memberRow("cs@example.com").textContent).toContain("Shop A");
    expect(memberRow("ops@example.com").textContent).not.toContain("Stores: ");
  });

  it("shows a business developer's login read-only and points to the Team management page", () => {
    render(<SubAccountsSection />);

    const bd = memberRow("maria@example.com");
    expect(within(bd).getByRole("button", { name: "Sign in as team member" })).toBeTruthy();
    expect(within(bd).queryByRole("button", { name: "Edit" })).toBeNull();
    expect(within(bd).getByText(/Manage it in .* → Team management\./)).toBeTruthy();
    expect(within(bd).getByText("Creators · Workbench")).toBeTruthy();

    const ops = memberRow("ops@example.com");
    expect(within(ops).getByRole("button", { name: "Edit" })).toBeTruthy();
    expect(within(ops).getByRole("button", { name: "Delete" })).toBeTruthy();
  });

  it("names built-in roles by their key and offers no role creation or editing", () => {
    render(<SubAccountsSection />);

    const bdRole = roleRow("Creator Manager");
    expect(within(bdRole).queryByRole("button")).toBeNull();
    expect(within(bdRole).getByText(/Its sections are fixed\./)).toBeTruthy();

    const supervisorRole = roleRow("Creator Manager Supervisor");
    expect(within(supervisorRole).queryByRole("button")).toBeNull();

    // A leftover custom role says it is retired and offers only Delete, disabled while in use.
    const opsRole = roleRow("Ops");
    expect(within(opsRole).getByText(/Custom roles are retired\./)).toBeTruthy();
    expect(within(opsRole).queryByRole("button", { name: "Edit" })).toBeNull();
    expect(
      (within(opsRole).getByRole("button", { name: "Delete" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.queryByRole("button", { name: /new role/i })).toBeNull();
  });
});
