import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import { SubAccountFormModal } from "./SubAccountFormModal.js";
import { SubAccountsSection } from "./SubAccountsSection.js";

const mocks = vi.hoisted(() => ({
  subAccounts: null as unknown,
  developers: null as unknown,
  structure: null as unknown,
  structureReload: vi.fn(async () => undefined),
  saveTeamLead: vi.fn(async () => undefined),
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
// The Affiliate records behind the shop-range column and the role-specific Edit.
vi.mock("../../../components/affiliate-team/hooks/useAffiliateBusinessDevelopers.js", () => ({
  useAffiliateBusinessDevelopers: () => ({
    data: mocks.developers ? { affiliateBusinessDevelopers: mocks.developers } : undefined,
  }),
}));
vi.mock("../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js", () => ({
  useAffiliateTeamStructure: () => ({
    structure: mocks.structure,
    reload: mocks.structureReload,
    saveTeamLead: mocks.saveTeamLead,
    saveRegionAdmin: vi.fn(),
  }),
}));
// The BD dialogs are the Creators › Team ones; here only what the page hands them matters.
vi.mock("../../../components/affiliate-team/AffiliateDeveloperDetailHost.js", () => ({
  AffiliateDeveloperDetailHost: ({
    developer,
    initialTab,
    onClose,
  }: {
    developer: { id: string };
    initialTab?: string;
    onClose: () => void;
  }) => (
    <div data-testid="bd-detail" data-developer-id={developer.id} data-tab={initialTab}>
      <button onClick={onClose}>close-bd-detail</button>
    </div>
  ),
}));
vi.mock("../../../components/affiliate-team/AffiliateDeveloperCreateHost.js", () => ({
  AffiliateDeveloperCreateHost: ({
    onCreated,
    onClose,
  }: {
    onCreated: (id: string) => void;
    onClose: () => void;
  }) => (
    <div data-testid="bd-create">
      <button onClick={() => onCreated("bd-new")}>save-new-bd</button>
      <button onClick={onClose}>cancel-new-bd</button>
    </div>
  ),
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

const K = GQL.AccountSystemRoleKey;
const NO_SHOP_SCOPE = { regions: [], shopIds: [] };
const NOW = "2026-09-28T00:00:00.000Z";

function role(
  id: string,
  name: string,
  systemKey: GQL.AccountSystemRoleKey | null,
  scopes: GQL.PermissionScope[],
  memberCount = 0,
): AccountRole {
  return { id, name, isSystem: systemKey !== null, systemKey, memberCount, scopes };
}

const ROLES: AccountRole[] = [
  role(
    "role-bd",
    "Creator Manager",
    K.BusinessDeveloper,
    [GQL.PermissionScope.AffiliateBusinessDeveloper],
    1,
  ),
  role(
    "role-supervisor",
    "Affiliate Supervisor",
    K.AffiliateSupervisor,
    [GQL.PermissionScope.Affiliate],
    1,
  ),
  role("role-lead", "Team Lead", K.AffiliateTeamLead, [GQL.PermissionScope.AffiliateTeamLead], 2),
  role(
    "role-admin",
    "Region Admin",
    K.AffiliateRegionAdmin,
    [GQL.PermissionScope.AffiliateRegionAdmin],
    1,
  ),
  role(
    "role-cs",
    "Customer Service",
    K.CustomerService,
    [GQL.PermissionScope.CustomerService, GQL.PermissionScope.Chat],
    1,
  ),
  role("role-shop", "Shop Operator", K.ShopOperator, [GQL.PermissionScope.ShopManagement], 0),
  // A custom role made before custom roles were retired (2026-12-13): its member keeps it.
  role("role-ops", "Ops", null, [GQL.PermissionScope.Inventory], 1),
];

function member(
  id: string,
  email: string,
  name: string | null,
  roleId: string,
  over: Partial<AccountMember> = {},
): AccountMember {
  const roleRecord = ROLES.find((candidate) => candidate.id === roleId)!;
  return {
    id,
    email,
    name,
    roleId,
    roleName: roleRecord.name,
    roleSystemKey: roleRecord.systemKey,
    scopes: roleRecord.scopes,
    shopAccess: NO_SHOP_SCOPE,
    disabled: false,
    createdAt: NOW,
    ...over,
  } as AccountMember;
}

const MEMBERS: AccountMember[] = [
  member("member-bd", "maria@example.com", "Maria", "role-bd"),
  member("member-sup", "sup@example.com", "Sam", "role-supervisor"),
  member("member-lead-bound", "lead@example.com", "Liu", "role-lead"),
  member("member-lead-unbound", "lead2@example.com", "Lin", "role-lead"),
  member("member-admin", "admin@example.com", "Zhao", "role-admin"),
  member("member-cs", "cs@example.com", "Chen", "role-cs", {
    shopAccess: { regions: [GQL.ShopRegion.Gb], shopIds: ["us-1"] },
  }),
  member("member-ops", "ops@example.com", "Olga", "role-ops", { disabled: true }),
];

const DEVELOPERS = [
  { id: "bd-1", login: { userId: "member-bd" }, regions: [GQL.ShopRegion.Us], shopIds: [] },
];

const STRUCTURE = {
  teamLeads: [
    {
      id: "lead-1",
      memberUserId: "member-lead-bound",
      displayName: "Liu",
      parentLeadId: null,
      permissions: [GQL.AffiliateStaffPermission.View],
      archivedAt: null,
    },
  ],
  regionAdmins: [
    {
      id: "admin-1",
      memberUserId: "member-admin",
      displayName: "Zhao",
      regions: [GQL.ShopRegion.Gb],
      shopIds: [],
      permissions: [GQL.AffiliateStaffPermission.Allocate],
      archivedAt: null,
    },
  ],
  businessDevelopers: [
    { id: "bd-1", displayName: "Maria", parentLeadId: "lead-1" },
    { id: "bd-2", displayName: "Max", parentLeadId: "lead-1" },
  ],
  eligibleTeamLeadMembers: [
    { userId: "member-lead-bound", email: "lead@example.com", name: "Liu", profileId: "lead-1" },
    { userId: "member-lead-unbound", email: "lead2@example.com", name: "Lin", profileId: null },
  ],
  eligibleRegionAdminMembers: [
    { userId: "member-admin", email: "admin@example.com", name: "Zhao", profileId: "admin-1" },
  ],
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  storeState.shops = [shop("us-1", "US", "Shop A"), shop("gb-1", "GB", "Shop C")];
  mocks.developers = DEVELOPERS;
  mocks.structure = STRUCTURE;
  mocks.structureReload.mockClear();
  mocks.saveTeamLead.mockClear();
  mocks.showToast.mockClear();
  mocks.subAccounts = {
    members: MEMBERS,
    roles: ROLES,
    loading: false,
    loadError: null,
    savingMember: false,
    deletingMember: false,
    deletingRole: false,
    planRefusal: null,
    clearPlanRefusal: vi.fn(),
    refresh: vi.fn(async () => undefined),
    createMember: vi.fn(async () => "member-new"),
    updateMember: vi.fn(async () => true),
    deleteMember: vi.fn(async () => true),
    deleteRole: vi.fn(async () => true),
  };
});
afterEach(cleanup);

function sub() {
  return mocks.subAccounts as {
    members: AccountMember[];
    createMember: ReturnType<typeof vi.fn>;
    updateMember: ReturnType<typeof vi.fn>;
    deleteMember: ReturnType<typeof vi.fn>;
    deleteRole: ReturnType<typeof vi.fn>;
    refresh: ReturnType<typeof vi.fn>;
  };
}

function memberRows(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>("[data-tutorial-id='account-members'] tbody tr"),
  );
}

function queryMemberRow(email: string): HTMLElement | null {
  return memberRows().find((row) => row.textContent?.includes(email)) ?? null;
}

function memberRow(email: string): HTMLElement {
  const row = queryMemberRow(email);
  if (!row) throw new Error(`No member row for ${email}`);
  return row;
}

function chooseFilter(label: string, option: string) {
  fireEvent.click(screen.getByRole("button", { name: label }));
  const element = Array.from(document.querySelectorAll<HTMLElement>(".custom-select-option")).find(
    (candidate) => candidate.textContent?.includes(option),
  );
  if (!element) throw new Error(`No option ${option} under ${label}`);
  fireEvent.click(element);
}

function openRowMenu(email: string, name: string) {
  fireEvent.click(
    within(memberRow(email)).getByRole("button", { name: `More actions for ${name}` }),
  );
}

function searchBox() {
  return screen.getByRole("searchbox", { name: "Search team members" });
}

describe("SubAccountFormModal", () => {
  function renderForm(props: Partial<Parameters<typeof SubAccountFormModal>[0]> = {}) {
    return render(
      <SubAccountFormModal
        isOpen
        editingMember={null}
        roles={ROLES}
        saving={false}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onClose={vi.fn()}
        {...props}
      />,
    );
  }

  function pickRole(title: string) {
    const card = within(screen.getByRole("dialog"))
      .getAllByRole("radio")
      .find((radio) => radio.textContent?.startsWith(title));
    if (!card) throw new Error(`No role card ${title}`);
    fireEvent.click(card);
  }

  function saveButton(): HTMLButtonElement {
    return within(screen.getByRole("dialog")).getByRole("button", {
      name: "Save",
    }) as HTMLButtonElement;
  }

  it("starts a new member with the role as cards in two groups, each with a line of what it does", () => {
    renderForm({ onChooseBusinessDeveloper: vi.fn() });
    const dialog = screen.getByRole("dialog");
    const groups = within(dialog).getAllByRole("radiogroup");
    expect(groups.map((group) => group.getAttribute("aria-label"))).toEqual([
      "Stores and support",
      "Creators",
    ]);
    const titles = (group: HTMLElement) =>
      within(group)
        .getAllByRole("radio")
        .map((radio) => radio.querySelector("strong")?.textContent);
    expect(titles(groups[0])).toEqual(["Shop Operator", "Customer Support"]);
    expect(titles(groups[1])).toEqual([
      "Creator Manager",
      "Creator Team Lead",
      "Creator Region Admin",
      "Creator Manager Supervisor",
    ]);
    expect(groups[0].textContent).toContain("Stores, data, ads, inventory");
    // No role is chosen yet, so nothing can be saved.
    expect(saveButton().disabled).toBe(true);
  });

  it("offers no BD card unless the page can start the new-BD form, and offers only roles that exist", () => {
    renderForm({ roles: ROLES.filter((candidate) => candidate.id !== "role-lead") });
    const titles = within(screen.getByRole("dialog"))
      .getAllByRole("radio")
      .map((radio) => radio.querySelector("strong")?.textContent);
    expect(titles).not.toContain("Creator Manager");
    expect(titles).not.toContain("Creator Team Lead");
    expect(titles).toContain("Creator Region Admin");
    // The leftover custom role is not offered to a new member.
    expect(titles).not.toContain("Ops");
  });

  it("selecting the BD card only selects it; Next hands over to the new-BD form", () => {
    const onChooseBusinessDeveloper = vi.fn();
    renderForm({ onChooseBusinessDeveloper });
    pickRole("Creator Manager");
    const dialog = screen.getByRole("dialog");
    // Choosing (or arrowing onto) the card never leaves the dialog by itself.
    expect(onChooseBusinessDeveloper).not.toHaveBeenCalled();
    expect(within(dialog).queryByLabelText("Email")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Next" }));
    expect(onChooseBusinessDeveloper).toHaveBeenCalledTimes(1);
  });

  it("still offers a member's own leftover custom role when editing that member", () => {
    renderForm({ editingMember: MEMBERS[6] });
    fireEvent.click(screen.getByRole("dialog").querySelector(".custom-select-trigger")!);
    const options = Array.from(document.querySelectorAll(".custom-select-option-label")).map(
      (option) => option.textContent,
    );
    expect(options).toContain("Ops");
    expect(options).not.toContain("Creator Manager");
    // Editing keeps the select; the cards are for a new member only.
    expect(
      within(screen.getByRole("dialog")).queryByRole("radiogroup", { name: "Creators" }),
    ).toBeNull();
  });

  it("creates a member limited to the shops ticked under Specific", async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    renderForm({ onCreate });
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Email"), {
      target: { value: "cs@new.example.com" },
    });
    fireEvent.change(within(dialog).getByLabelText("Password"), { target: { value: "secret-1" } });
    pickRole("Customer Support");
    // The chosen role's full description follows the cards.
    expect(
      within(dialog).getByText(/^Handles support chats, after-sales and bad reviews/),
    ).toBeTruthy();
    // The editor offers All stores first; Specific with nothing ticked blocks the save.
    const scope = within(dialog).getByRole("radiogroup", {
      name: i18n.t("ecommerce.affiliateTeam.shopScopeLabel"),
    });
    fireEvent.click(within(scope).getAllByRole("radio")[1]);
    expect(saveButton().disabled).toBe(true);
    fireEvent.click(within(dialog).getByText("Shop A").closest("label")!.querySelector("input")!);
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());

    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    expect(onCreate.mock.calls[0][0]).toMatchObject({
      email: "cs@new.example.com",
      roleId: "role-cs",
      shopAccess: { regions: [], shopIds: ["us-1"] },
    });
  });

  it("hides the shop editor for an Affiliate-only role and clears the scope on save", async () => {
    const onUpdate = vi.fn().mockResolvedValue(true);
    const scoped: AccountMember = {
      ...MEMBERS[6],
      shopAccess: { regions: [GQL.ShopRegion.Gb], shopIds: ["us-1"] },
    };
    renderForm({ editingMember: scoped, onUpdate });
    const dialog = screen.getByRole("dialog");
    // The stored scope opens as Specific with its region and shop ticked.
    expect(within(dialog).getAllByRole("radio")[1].getAttribute("aria-checked")).toBe("true");
    fireEvent.click(dialog.querySelector(".custom-select-trigger")!);
    fireEvent.click(
      Array.from(document.querySelectorAll<HTMLElement>(".custom-select-option")).find((option) =>
        option.textContent?.includes("Creator Manager Supervisor"),
      )!,
    );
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

describe("SubAccountsSection members table", () => {
  it("shows every sub-account in one table with its role, shop range, status and date", () => {
    render(<SubAccountsSection />);
    expect(memberRows()).toHaveLength(MEMBERS.length);
    const headers = Array.from(document.querySelectorAll("thead th")).map((th) => th.textContent);
    expect(headers.slice(0, 5)).toEqual(["Member", "Role", "Stores", "Status", "Added"]);

    const bd = memberRow("maria@example.com");
    expect(bd.textContent).toContain("Maria");
    expect(bd.textContent).toContain("Creator Manager");
    expect(bd.textContent).toMatch(/Sep 2[78], 2026/);
    expect(within(memberRow("ops@example.com")).getByText("Disabled")).toBeTruthy();
    expect(within(memberRow("cs@example.com")).getByText("Active")).toBeTruthy();
  });

  it("shows the Creator roles in the accent tone and the others neutral", () => {
    render(<SubAccountsSection />);
    const badge = (email: string, text: string) =>
      within(memberRow(email)).getByText(text).closest(".tk-v1-badge");
    expect(badge("maria@example.com", "Creator Manager")?.className).toContain("accent");
    expect(badge("cs@example.com", "Customer Support")?.className).not.toContain("accent");
  });

  it("says what a member's role lets them do when the role is focused", async () => {
    render(<SubAccountsSection />);
    const badge = within(memberRow("cs@example.com")).getByText("Customer Support");
    fireEvent.focus(badge.closest(".tk-v1-badge")!.parentElement!);
    expect((await screen.findByRole("tooltip")).textContent).toContain(
      "Handles support chats, after-sales and bad reviews",
    );
  });

  it("names the shop range per role", () => {
    render(<SubAccountsSection />);
    // BD: from its BD record (US, the whole region).
    expect(memberRow("maria@example.com").textContent).toContain("United States (entire region)");
    // Customer service: from the member's own scope.
    expect(memberRow("cs@example.com").textContent).toContain("Shop A");
    // Region admin: from the bound profile.
    expect(memberRow("admin@example.com").textContent).toContain("United Kingdom (entire region)");
    // Team lead: follows the BDs they lead; one without a profile is not set up yet.
    expect(memberRow("lead@example.com").textContent).toContain(
      "Follows the Creator Managers they lead (2)",
    );
    expect(memberRow("lead2@example.com").textContent).toContain("Not set up yet");
    // Supervisor and an unrestricted member: every shop.
    expect(memberRow("sup@example.com").textContent).toContain("All stores");
    expect(memberRow("ops@example.com").textContent).toContain("All stores");
  });

  it("filters by search, role, shop and status, and resets", () => {
    render(<SubAccountsSection />);
    fireEvent.change(searchBox(), { target: { value: "  MARIA@EXAMPLE.COM " } });
    expect(memberRows()).toHaveLength(1);
    fireEvent.change(searchBox(), { target: { value: "Olga" } });
    expect(memberRows()).toHaveLength(1);
    expect(queryMemberRow("ops@example.com")).toBeTruthy();
    fireEvent.change(searchBox(), { target: { value: "" } });

    chooseFilter("Role", "Customer Support");
    expect(memberRows().map((row) => row.getAttribute("data-member-id"))).toEqual(["member-cs"]);

    chooseFilter("Role", "All");
    chooseFilter("Status", "Disabled");
    expect(memberRows().map((row) => row.getAttribute("data-member-id"))).toEqual(["member-ops"]);

    chooseFilter("Status", "All");
    // Shop C (GB): the GB region admin, the CS member limited to GB, and every unrestricted member;
    // the US-only BD, the lead (follows others) and the unbound lead are left out.
    chooseFilter("Store", "Shop C");
    expect(memberRows().map((row) => row.getAttribute("data-member-id"))).toEqual([
      "member-sup",
      "member-admin",
      "member-cs",
      "member-ops",
    ]);

    fireEvent.click(screen.getByRole("button", { name: i18n.t("patternParts.filters.reset") }));
    expect(memberRows()).toHaveLength(MEMBERS.length);
  });

  it("distinguishes no matches from no accounts", () => {
    render(<SubAccountsSection />);
    fireEvent.change(searchBox(), { target: { value: "not-a-member" } });
    expect(screen.getByRole("status").textContent).toBe(i18n.t("subAccounts.noMatchingMembers"));
    expect(screen.queryByText(i18n.t("subAccounts.noMembers"))).toBeNull();
    cleanup();
    sub().members = [];
    (mocks.subAccounts as { members: AccountMember[] }).members = [];
    render(<SubAccountsSection />);
    expect(screen.getByText(i18n.t("subAccounts.noMembers"))).toBeTruthy();
  });

  it("pages 25 members as 20 and 5", () => {
    (mocks.subAccounts as { members: AccountMember[] }).members = Array.from(
      { length: 25 },
      (_, index) => member(`member-${index}`, `cs${index}@example.com`, `CS ${index}`, "role-cs"),
    );
    render(<SubAccountsSection />);
    expect(memberRows()).toHaveLength(20);
    expect(screen.getByText("1–20 of 25")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: i18n.t("patternParts.pagination.next") }));
    expect(memberRows()).toHaveLength(5);
    expect(queryMemberRow("cs24@example.com")).toBeTruthy();
    expect(screen.getByText("21–25 of 25")).toBeTruthy();
    // A filter returns to the first page.
    fireEvent.change(searchBox(), { target: { value: "cs2" } });
    expect(memberRows().length).toBeLessThanOrEqual(20);
    expect(screen.queryByText(/21–/)).toBeNull();
  });
});

describe("SubAccountsSection row actions", () => {
  it("opens a BD's own detail dialog on Edit, and gives the BD no menu", () => {
    render(<SubAccountsSection />);
    const row = memberRow("maria@example.com");
    expect(within(row).queryByRole("button", { name: /More actions/ })).toBeNull();
    fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
    const detail = screen.getByTestId("bd-detail");
    expect(detail.getAttribute("data-developer-id")).toBe("bd-1");
    expect(detail.getAttribute("data-tab")).toBe("CHANNELS");
    // Closing it reloads the members: a BD's login is made in that dialog.
    fireEvent.click(screen.getByText("close-bd-detail"));
    expect(screen.queryByTestId("bd-detail")).toBeNull();
    expect(sub().refresh).toHaveBeenCalledTimes(1);
  });

  it("disables Edit for a BD login without a BD record and says why", () => {
    mocks.developers = [];
    render(<SubAccountsSection />);
    const row = memberRow("maria@example.com");
    expect((within(row).getByRole("button", { name: "Edit" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(row.textContent).toContain("No Creator Manager record is linked to this login.");
  });

  it("opens a team lead's editor for the bound profile", () => {
    render(<SubAccountsSection />);
    fireEvent.click(within(memberRow("lead@example.com")).getByRole("button", { name: "Edit" }));
    const dialog = screen.getByRole("dialog");
    // Editing an existing profile shows the bound member and no member picker.
    expect(dialog.textContent).toContain("Liu (lead@example.com)");
  });

  it("opens the editor in create mode with the member preselected when a lead has no profile yet", () => {
    render(<SubAccountsSection />);
    fireEvent.click(within(memberRow("lead2@example.com")).getByRole("button", { name: "Edit" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("Lin (lead2@example.com)");
    // The member's own name fills the display name, so the new profile can be saved at once.
    expect((within(dialog).getByLabelText(/Display name/i) as HTMLInputElement).value).toBe("Lin");
    expect(
      (within(dialog).getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled,
    ).toBe(false);
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    expect(mocks.saveTeamLead).toHaveBeenCalledWith(
      expect.objectContaining({
        id: undefined,
        memberUserId: "member-lead-unbound",
        displayName: "Lin",
      }),
    );
  });

  it("offers a lead or region admin the sign-in and role form from the menu", () => {
    render(<SubAccountsSection />);
    openRowMenu("lead@example.com", "Liu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Sign-in and role" }));
    expect(screen.getByRole("dialog").textContent).toContain("Edit team member");
  });

  it("opens the member form for everyone else, and disables, enables and deletes from the menu", () => {
    render(<SubAccountsSection />);
    fireEvent.click(within(memberRow("cs@example.com")).getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("dialog").textContent).toContain("Edit team member");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    openRowMenu("cs@example.com", "Chen");
    fireEvent.click(screen.getByRole("menuitem", { name: "Disable" }));
    expect(sub().updateMember).toHaveBeenCalledWith({ memberId: "member-cs", disabled: true });

    openRowMenu("ops@example.com", "Olga");
    fireEvent.click(screen.getByRole("menuitem", { name: "Enable" }));
    expect(sub().updateMember).toHaveBeenCalledWith({ memberId: "member-ops", disabled: false });

    openRowMenu("cs@example.com", "Chen");
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Delete" }));
    expect(sub().deleteMember).toHaveBeenCalledWith("member-cs");
  });

  it("keeps the Desktop-only sign-in as a menu item", () => {
    render(<SubAccountsSection />);
    openRowMenu("cs@example.com", "Chen");
    fireEvent.click(screen.getByRole("menuitem", { name: "Sign in as team member" }));
    expect(mocks.switchToMember).toHaveBeenCalledWith("member-cs");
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
  ])("explains a sign-in version mismatch in Chinese (%s)", async (code, message) => {
    await i18n.changeLanguage("zh");
    mocks.switchToMember.mockRejectedValueOnce(Object.assign(new Error("Not found"), { code }));
    render(<SubAccountsSection />);
    fireEvent.click(
      within(memberRow("cs@example.com")).getByRole("button", { name: "Chen 的更多操作" }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "登录为此子账号" }));
    await waitFor(() =>
      expect(mocks.showToast).toHaveBeenCalledWith(expect.stringContaining(message), "error"),
    );
  });
});

describe("SubAccountsSection new member", () => {
  function startNewMember() {
    fireEvent.click(screen.getByRole("button", { name: "New team member" }));
    return screen.getByRole("dialog");
  }

  it("starts the new-BD form when the BD role is chosen, then opens that BD's login tab", () => {
    render(<SubAccountsSection />);
    const dialog = startNewMember();
    fireEvent.click(
      within(dialog)
        .getAllByRole("radio")
        .find(
          (radio) =>
            radio.textContent?.startsWith("Creator Manager") &&
            !radio.textContent.startsWith("Creator Manager Supervisor"),
        )!,
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Next" }));
    // The member form closes and the Creators › Team new-BD form takes over.
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("bd-create")).toBeTruthy();
    fireEvent.click(screen.getByText("save-new-bd"));
    expect(screen.queryByTestId("bd-create")).toBeNull();
  });

  it("opens the new BD's detail on the login tab once it is saved", () => {
    mocks.developers = [...DEVELOPERS, { id: "bd-new", login: null, regions: [], shopIds: [] }];
    render(<SubAccountsSection />);
    const dialog = startNewMember();
    fireEvent.click(
      within(dialog)
        .getAllByRole("radio")
        .find((radio) => radio.querySelector("strong")?.textContent === "Creator Manager")!,
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByText("save-new-bd"));
    const detail = screen.getByTestId("bd-detail");
    expect(detail.getAttribute("data-developer-id")).toBe("bd-new");
    expect(detail.getAttribute("data-tab")).toBe("LOGIN");
  });

  it("carries on in the team lead editor with the new member preselected", async () => {
    mocks.structure = {
      ...STRUCTURE,
      eligibleTeamLeadMembers: [
        ...STRUCTURE.eligibleTeamLeadMembers,
        { userId: "member-new", email: "new.lead@example.com", name: "Nina", profileId: null },
      ],
    };
    render(<SubAccountsSection />);
    const dialog = startNewMember();
    fireEvent.change(within(dialog).getByLabelText("Email"), {
      target: { value: "new.lead@example.com" },
    });
    fireEvent.change(within(dialog).getByLabelText("Password"), { target: { value: "secret-1" } });
    fireEvent.click(
      within(dialog)
        .getAllByRole("radio")
        .find((radio) => radio.querySelector("strong")?.textContent === "Creator Team Lead")!,
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(sub().createMember).toHaveBeenCalledTimes(1));
    expect(sub().createMember.mock.calls[0][0]).toMatchObject({
      email: "new.lead@example.com",
      roleId: "role-lead",
    });
    // The structure is reloaded so the new member is listed, then the lead editor opens on them.
    await waitFor(() => expect(mocks.structureReload).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.getByRole("dialog").textContent).toContain("Nina (new.lead@example.com)"),
    );
  });
});

describe("SubAccountsSection roles tab", () => {
  function openRolesTab() {
    fireEvent.click(screen.getByRole("tab", { name: /Roles/ }));
  }

  it("counts members and roles on the tabs", () => {
    render(<SubAccountsSection />);
    expect(screen.getByRole("tab", { name: /Members/ }).textContent).toContain(
      String(MEMBERS.length),
    );
    expect(screen.getByRole("tab", { name: /Roles/ }).textContent).toContain(String(ROLES.length));
  });

  it("groups the roles, describes each, and offers no role creation or editing", () => {
    render(<SubAccountsSection />);
    openRolesTab();
    const panel = document.querySelector<HTMLElement>('[data-tutorial-id="account-roles"]')!;
    const headings = Array.from(panel.querySelectorAll("p")).map((p) => p.textContent);
    expect(
      headings.filter((text) =>
        ["Stores and support", "Creators", "Retired custom roles"].includes(text ?? ""),
      ),
    ).toEqual(["Stores and support", "Creators", "Retired custom roles"]);
    expect(panel.textContent).toContain("The main account can use everything.");
    expect(panel.textContent).toContain(
      "The AI works for a team member within their role: when they ask in AI Copilot",
    );
    expect(panel.textContent).toContain("Runs stores, products, ads and inventory");
    expect(panel.textContent).toContain("Runs Creator business across every store");
    expect(panel.textContent).toContain("No access to AI Copilot.");
    expect(within(panel).queryByRole("button", { name: "Edit" })).toBeNull();
    expect(screen.queryByRole("button", { name: /new role/i })).toBeNull();
    // A leftover custom role says it is retired and offers only Delete, disabled while in use.
    expect(panel.textContent).toContain("Custom roles are retired.");
    expect(
      (within(panel).getByRole("button", { name: "Delete" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("shows the Members tab filtered by a role when its member count is clicked", () => {
    render(<SubAccountsSection />);
    openRolesTab();
    const panel = document.querySelector<HTMLElement>('[data-tutorial-id="account-roles"]')!;
    const leadRow = within(panel)
      .getByText("Creator Team Lead")
      .closest(".tk-v1-item-list-row") as HTMLElement;
    fireEvent.click(within(leadRow).getByRole("button", { name: "2 team members" }));
    expect(document.querySelector('[data-tutorial-id="account-roles"]')).toBeNull();
    expect(memberRows().map((row) => row.getAttribute("data-member-id"))).toEqual([
      "member-lead-bound",
      "member-lead-unbound",
    ]);
  });
});
