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

function shopDocument(id: string, enabled: boolean) {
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
    services: { affiliateService: { __typename: "AffiliateServiceSettings", enabled } },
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
  defaults = { __typename: "ShopSettingDefaults", affiliateAiEnabled: { __typename: "x", ...STAMP, revision: 0, value: true } };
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
      affiliateAiEnabled: { __typename: "x", ...STAMP, value: variables.input.affiliateAiEnabled },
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
    expect(savedInputs()).toEqual([{ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: true }]);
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
    expect(savedInputs()[1]).toEqual({ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: false });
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

    await waitFor(() => expect(savedInputs()).toEqual([{ group: "AFFILIATE_AI_ENABLED", affiliateAiEnabled: true }]));
    expect(confirmations()).toHaveLength(1);
    // The confirmation is recorded before the switch is saved.
    const order = mocks.mutate.mock.calls.map(([options]) => options.mutation);
    expect(order.indexOf(COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION)).toBeLessThan(
      order.indexOf(SET_SHOP_SETTING_DEFAULT_MUTATION),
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
