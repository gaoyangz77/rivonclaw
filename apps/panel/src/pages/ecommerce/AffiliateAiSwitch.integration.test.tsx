// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import {
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
  SHOPS_QUERY,
  UPDATE_SHOP_MUTATION,
} from "../../api/shops-queries.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

vi.mock("../../lib/my-device-id.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/my-device-id.js")>()),
  fetchMyDeviceId: async () => "this-computer",
}));

import { entityStore } from "../../store/entity-store.js";
import i18n from "../../i18n/index.js";
import { RulesLoadGate } from "../../components/rules/RulesLoadGate.js";
import { AFFILIATE_AI_ENABLED_REGISTRATION } from "./affiliate-setting-groups.js";

/** The switch's own entry, as the Creator rules page lists it, without the set-up gate above it. */
function AffiliateAiSwitchSection() {
  const { Section } = AFFILIATE_AI_ENABLED_REGISTRATION;
  return (
    <RulesLoadGate>
      <Section />
    </RulesLoadGate>
  );
}

const STAMP = { revision: 1, updatedAt: "2026-12-03T08:00:00.000Z" };

let defaults: Record<string, unknown>;
/** When the account confirmed its protected list; null until it does. */
let confirmedAt: string | null;
const CONFIRMED = "2026-12-03T00:00:00.000Z";

function operationalSettings() {
  return { __typename: "AffiliateOperationalSettings", id: "settings", userId: "seller", onboardingCompletedAt: confirmedAt };
}

function confirmations() {
  return mocks.mutate.mock.calls.filter(([options]) => options.mutation === COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION);
}
/** Ids of the shops that follow the account setting. */
let followers: string[] = [];

function shopDocument(id: string, enabled: boolean, disabledScopes: string[] = []) {
  return {
    __typename: "Shop",
    id,
    platform: "TIKTOK_SHOP",
    platformShopId: `P-${id}`,
    region: "US",
    shopName: `Shop ${id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: followers.includes(id)
      ? [{ __typename: "ShopSettingSourceView", group: "AFFILIATE_AI_ENABLED", mode: "INHERIT", addition: null, appliedRevision: 1, failedAt: null, failureCode: null, failureMessage: null }]
      : [],
    services: { affiliateService: { __typename: "AffiliateServiceSettings", enabled, disabledScopes } },
  };
}

function savedInputs() {
  return mocks.mutate.mock.calls
    .filter(([options]) => options.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)
    .map(([options]) => options.variables.input);
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  // A group the account never saved: the backend answers the product default, revision 0.
  defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, revision: 0, value: true, disabledScopes: [] } };
  followers = [];
  confirmedAt = CONFIRMED;
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === AFFILIATE_OPERATIONAL_SETTINGS_QUERY) return { data: { affiliateOperationalSettings: operationalSettings() } };
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaults } };
    if (query === SHOPS_QUERY) return { data: { shops: [shopDocument("a", true), shopDocument("b", false)] } };
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: any) => {
    // The runner step that follows a saved switch binds this computer to the shops that have none.
    if (mutation === UPDATE_SHOP_MUTATION) return { data: { updateShop: shopDocument(variables.id, true) } };
    if (mutation === COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION) {
      confirmedAt = CONFIRMED;
      return { data: { completeAffiliateOperationalOnboarding: operationalSettings() } };
    }
    if (mutation !== SET_SHOP_SETTING_DEFAULT_MUTATION) throw new Error("unexpected mutation");
    defaults = {
      ...defaults,
      affiliateAiEnabled: {
        __typename: "x",
        ...STAMP,
        value: variables.input.affiliateAiEnabled,
        disabledScopes: variables.input.affiliateAiDisabledScopes ?? [],
        contentFollowUpDirectSend: variables.input.affiliateContentFollowUpDirectSend ?? false,
      },
    };
    return { data: { setShopSettingDefault: defaults } };
  });
  entityStore.clearCloudEntities();
});
afterEach(cleanup);

describe("the AI Affiliate switch section", () => {
  it("loads the shops itself and explains what the switch does and does not touch", async () => {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    expect(screen.getByText(/creator data keeps syncing, the workbench stays available/)).toBeTruthy();
  });

  it("saves it on at once and asks first before saving it off", async () => {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    expect(savedInputs()).toEqual([{ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: true, affiliateAiDisabledScopes: [], affiliateContentFollowUpDirectSend: false }]);
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("checkbox", { name: "AI Affiliate" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Turn off AI Affiliate?")).toBeTruthy();
    // Plain question: no extra choice to tick.
    expect(within(dialog).queryByRole("checkbox")).toBeNull();

    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(savedInputs()).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Turn off AI Affiliate" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(2));
    expect(savedInputs()[1]).toEqual({ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: false, affiliateAiDisabledScopes: [], affiliateContentFollowUpDirectSend: false });
  });

  it("lists the shops whose switch differs from the account setting as exceptions", async () => {
    defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, value: true } };
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    // Neither shop follows yet (no source recorded): both are exceptions, one of them off.
    const list = (await screen.findByText(/Stores with exceptions · 2/)).closest("section")!;
    expect(within(list).getByText("Shop b")).toBeTruthy();
    expect(within(list).getAllByText("Off")).toHaveLength(1);
  });

  it("offers the shops that follow the account setting as candidates for an exception", async () => {
    defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, value: true } };
    followers = ["a"];
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    fireEvent.click(await screen.findByRole("button", { name: "Add exception" }));
    const picker = await screen.findByRole("dialog");
    expect(within(picker).getByText("Shop a")).toBeTruthy();
    expect(within(picker).queryByText("Shop b")).toBeNull();
  });
});

describe("the three scopes of the AI Affiliate switch", () => {
  const SCOPE_LABELS = ["Review sample applications", "Reply to creator messages", "Follow up proactively"];

  async function renderSection() {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    // The confirmation of the protected list is read before the first save.
    await waitFor(() => expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY })));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const scopeBox = (name: string) => screen.getByRole("checkbox", { name: new RegExp(`^${name}`) }) as HTMLInputElement;
  const saveButton = () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;

  it("shows the three scopes ticked under the switch while it is on, and hides them while it is off", async () => {
    await renderSection();
    for (const label of SCOPE_LABELS) expect(scopeBox(label).checked).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "AI Affiliate" }));
    for (const label of SCOPE_LABELS) expect(screen.queryByRole("checkbox", { name: new RegExp(`^${label}`) })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "AI Affiliate" }));
    for (const label of SCOPE_LABELS) expect(scopeBox(label).checked).toBe(true);
  });

  it("reads an account default saved before the scopes existed as all three on", async () => {
    defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, value: true } };
    await renderSection();
    for (const label of SCOPE_LABELS) expect(scopeBox(label).checked).toBe(true);
    expect(saveButton().disabled).toBe(true);
  });

  it("asks before a scope is switched off, lists only what that scope changes, and saves the list", async () => {
    await renderSection();
    fireEvent.click(scopeBox("Review sample applications"));
    fireEvent.click(saveButton());
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("Stop the AI reviewing sample applications?")).toBeTruthy();
    expect(dialog.getByText(/New applications wait in the workbench under "Sample requests"/)).toBeTruthy();
    expect(dialog.getByText("Still working as before: replies, follow-ups.")).toBeTruthy();
    expect(savedInputs()).toHaveLength(0);

    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(savedInputs()).toHaveLength(0);

    fireEvent.click(saveButton());
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(savedInputs()[0]).toEqual({
      group: "AFFILIATE_AI_ENABLED",
      affiliateAiEnabled: true,
      affiliateAiDisabledScopes: ["SAMPLE_REVIEW"],
      affiliateContentFollowUpDirectSend: false,
    });
  });

  it("does not ask for a scope that was already off, and does not ask to tick one again", async () => {
    defaults = {
      __typename: "ShopSettingDefaults",
      affiliateAiEnabled: { __typename: "x", ...STAMP, value: true, disabledScopes: ["SAMPLE_REVIEW"] },
    };
    await renderSection();
    expect(scopeBox("Review sample applications").checked).toBe(false);
    fireEvent.click(scopeBox("Review sample applications"));
    fireEvent.click(saveButton());
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedInputs()[0].affiliateAiDisabledScopes).toEqual([]);
  });

  it("lists every scope a save switches off", async () => {
    await renderSection();
    fireEvent.click(scopeBox("Reply to creator messages"));
    fireEvent.click(scopeBox("Follow up proactively"));
    fireEvent.click(saveButton());
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("Stop the AI handling these?")).toBeTruthy();
    expect(dialog.getByText(/stops replying to creators for these stores/)).toBeTruthy();
    expect(dialog.getByText(/no longer messages creators of these stores first/)).toBeTruthy();
    expect(dialog.getByText("Still working as before: sample review.")).toBeTruthy();
  });

  it("cannot be saved with all three unticked, and says why", async () => {
    await renderSection();
    for (const label of SCOPE_LABELS) fireEvent.click(scopeBox(label));
    expect(
      await screen.findByText("Tick at least one. To stop the AI handling creator business, turn off AI Affiliate above."),
    ).toBeTruthy();
    expect(saveButton().disabled).toBe(true);
    expect(savedInputs()).toHaveLength(0);
  });

  it("keeps the unticked scopes while the switch is off, and sends them with it", async () => {
    await renderSection();
    fireEvent.click(scopeBox("Follow up proactively"));
    fireEvent.click(screen.getByRole("checkbox", { name: "AI Affiliate" }));
    fireEvent.click(saveButton());
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Turn off AI Affiliate" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(savedInputs()[0]).toEqual({
      group: "AFFILIATE_AI_ENABLED",
      affiliateAiEnabled: false,
      affiliateAiDisabledScopes: ["PROACTIVE_FOLLOW_UP"],
      affiliateContentFollowUpDirectSend: false,
    });
  });

  it("lists a shop with some scopes off as an exception, with the scopes that are on", async () => {
    defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, value: true, disabledScopes: [] } };
    mocks.query.mockImplementation(async ({ query }: { query: unknown }) => {
      if (query === AFFILIATE_OPERATIONAL_SETTINGS_QUERY) return { data: { affiliateOperationalSettings: operationalSettings() } };
      if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaults } };
      if (query === SHOPS_QUERY) return { data: { shops: [shopDocument("a", true, ["PROACTIVE_FOLLOW_UP"])] } };
      throw new Error("unexpected query");
    });
    await renderSection();
    const list = (await screen.findByText(/Stores with exceptions · 1/)).closest("section")!;
    expect(within(list).getByText("On · sample review, replies")).toBeTruthy();
  });
});

describe("sending video reminders without review (ADR-181)", () => {
  const OPTION = "Send video reminders without review";
  const option = () => screen.queryByRole("checkbox", { name: new RegExp(`^${OPTION}`) }) as HTMLInputElement | null;
  const followUp = () => screen.getByRole("checkbox", { name: /^Follow up proactively/ }) as HTMLInputElement;
  const saveButton = () => screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;

  async function renderSection() {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    await waitFor(() => expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY })));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  it("is unticked by default and shown only while the switch and following up are on", async () => {
    await renderSection();
    expect(option()!.checked).toBe(false);
    fireEvent.click(followUp());
    expect(option()).toBeNull();
    fireEvent.click(followUp());
    expect(option()).not.toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "AI Affiliate" }));
    expect(option()).toBeNull();
  });

  it("names how many stores follow the account setting in its question", async () => {
    followers = ["a", "b"];
    await renderSection();
    fireEvent.click(option()!);
    fireEvent.click(saveButton());
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText(/for creators in these 2 stores who received a sample but haven't posted a video/)).toBeTruthy();
  });

  it("asks once before saving it on, says what happens, and saves it with the switch", async () => {
    await renderSection();
    fireEvent.click(option()!);
    fireEvent.click(saveButton());
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("Let the AI send video reminders directly?")).toBeTruthy();
    expect(dialog.getByText(/for creators in these stores who received a sample but haven't posted a video/)).toBeTruthy();
    expect(dialog.getByText("Reminders already due will go out over the next few hours.")).toBeTruthy();
    expect(dialog.getByText(/Replies to creators and sample reviews still follow your approval rules/)).toBeTruthy();
    expect(savedInputs()).toHaveLength(0);

    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(savedInputs()).toHaveLength(0);

    fireEvent.click(saveButton());
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(savedInputs()[0]).toEqual({
      group: "AFFILIATE_AI_ENABLED",
      affiliateAiEnabled: true,
      affiliateAiDisabledScopes: [],
      affiliateContentFollowUpDirectSend: true,
    });
  });

  it("saves it off without asking", async () => {
    defaults = {
      __typename: "ShopSettingDefaults",
      affiliateAiEnabled: { __typename: "x", ...STAMP, value: true, disabledScopes: [], contentFollowUpDirectSend: true },
    };
    await renderSection();
    expect(option()!.checked).toBe(true);
    fireEvent.click(option()!);
    fireEvent.click(saveButton());
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedInputs()[0].affiliateContentFollowUpDirectSend).toBe(false);
  });

  it("keeps the ticked option while following up is unticked, and asks nothing about it", async () => {
    defaults = {
      __typename: "ShopSettingDefaults",
      affiliateAiEnabled: { __typename: "x", ...STAMP, value: true, disabledScopes: [], contentFollowUpDirectSend: true },
    };
    await renderSection();
    fireEvent.click(followUp());
    fireEvent.click(saveButton());
    // Switching the scope off has its own question; the option is not in effect, so it adds none.
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.getByText("Stop the AI following up on its own?")).toBeTruthy();
    expect(dialog.queryByText("Reminders already due will go out over the next few hours.")).toBeNull();
    fireEvent.click(dialog.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(savedInputs()[0]).toEqual({
      group: "AFFILIATE_AI_ENABLED",
      affiliateAiEnabled: true,
      affiliateAiDisabledScopes: ["PROACTIVE_FOLLOW_UP"],
      affiliateContentFollowUpDirectSend: true,
    });
  });

  it("adds its paragraphs to the scope question when one save does both", async () => {
    await renderSection();
    fireEvent.click(option()!);
    fireEvent.click(screen.getByRole("checkbox", { name: /^Review sample applications/ }));
    fireEvent.click(saveButton());
    const dialogs = await screen.findAllByRole("dialog");
    expect(dialogs).toHaveLength(1);
    const dialog = within(dialogs[0]!);
    expect(dialog.getByText("Stop the AI reviewing sample applications?")).toBeTruthy();
    expect(dialog.getByText("Reminders already due will go out over the next few hours.")).toBeTruthy();
  });
});

describe("turning the AI Affiliate switch on before the protected list is confirmed", () => {
  beforeEach(() => {
    confirmedAt = null;
  });

  async function openTurnOnDialog() {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    return within(await screen.findByRole("dialog"));
  }

  it("asks first, and saves only after the seller ticks the confirmation and confirms", async () => {
    const dialog = await openTurnOnDialog();
    expect(dialog.getByText("Turn on AI Affiliate?")).toBeTruthy();
    expect(savedInputs()).toHaveLength(0);

    const confirm = dialog.getByRole("button", { name: "Confirm and turn on" }) as HTMLButtonElement;
    expect(confirm.disabled).toBe(true);
    fireEvent.click(dialog.getByRole("checkbox"));
    fireEvent.click(confirm);

    await waitFor(() => expect(savedInputs()).toEqual([{ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: true, affiliateAiDisabledScopes: [], affiliateContentFollowUpDirectSend: false }]));
    expect(confirmations()).toHaveLength(1);
    // The confirmation is recorded before the switch is saved.
    const order = mocks.mutate.mock.calls.map(([options]) => options.mutation);
    expect(order.indexOf(COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION)).toBeLessThan(
      order.indexOf(SET_SHOP_SETTING_DEFAULT_MUTATION),
    );
  });

  it("names only the ticked work, and explains in the same dialog a kind this save unticks", async () => {
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: /^Review sample applications/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const dialogs = await screen.findAllByRole("dialog");
    expect(dialogs).toHaveLength(1);
    const dialog = within(dialogs[0]!);
    expect(dialog.getByText("Turn on AI Affiliate?")).toBeTruthy();
    expect(
      dialog.getByText(
        "Once it's on, the AI does only the ticked work for these stores: Reply to creator messages, Follow up proactively. It never contacts creators on the protected list.",
      ),
    ).toBeTruthy();
    expect(dialog.getByText(/the AI stops reviewing sample applications for these stores/)).toBeTruthy();

    fireEvent.click(dialog.getByRole("checkbox"));
    fireEvent.click(dialog.getByRole("button", { name: "Confirm and turn on" }));
    await waitFor(() =>
      expect(savedInputs()).toEqual([
        { group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: true, affiliateAiDisabledScopes: ["SAMPLE_REVIEW"], affiliateContentFollowUpDirectSend: false },
      ]),
    );
  });

  it("links to the protected list from the dialog", async () => {
    const opened: unknown[] = [];
    const record = (event: Event) => opened.push((event as CustomEvent).detail);
    window.addEventListener("rivonclaw:open-route", record);
    const dialog = await openTurnOnDialog();
    fireEvent.click(dialog.getByRole("button", { name: "View protected list" }));
    window.removeEventListener("rivonclaw:open-route", record);
    expect(opened).toEqual([{ path: "/commerce/affiliate/creators", view: { view: "protections" } }]);
  });

  it("saves nothing and confirms nothing when the seller cancels", async () => {
    const dialog = await openTurnOnDialog();
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedInputs()).toHaveLength(0);
    expect(confirmations()).toHaveLength(0);
  });

  it("saves nothing when the confirmation itself fails, and says so", async () => {
    const failing = mocks.mutate.getMockImplementation()!;
    mocks.mutate.mockImplementation(async (options: any) => {
      if (options.mutation === COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION) throw new Error("network");
      return failing(options);
    });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const dialog = await openTurnOnDialog();
    fireEvent.click(dialog.getByRole("checkbox"));
    fireEvent.click(dialog.getByRole("button", { name: "Confirm and turn on" }));
    await dialog.findByText("Something went wrong. Try again.");
    expect(savedInputs()).toHaveLength(0);
    consoleError.mockRestore();
  });

  it("does not ask once the protected list is confirmed", async () => {
    confirmedAt = CONFIRMED;
    render(<AffiliateAiSwitchSection />);
    await screen.findByText("AI Affiliate · Account setting");
    // Wait for the confirmation to be read before saving.
    await waitFor(() => expect(mocks.query).toHaveBeenCalledWith(expect.objectContaining({ query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY })));
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(1));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(confirmations()).toHaveLength(0);
  });
});
