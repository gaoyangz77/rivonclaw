// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import { SHOPS_QUERY } from "../../api/shops-queries.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

import { entityStore } from "../../store/entity-store.js";
import { CustomerServiceRulesPage } from "./CustomerServiceRulesPage.js";
import i18n from "../../i18n/index.js";

const STAMP = { revision: 1, updatedAt: "2026-12-03T08:00:00.000Z" };

function shopDoc(id: string, customerService: Record<string, unknown>) {
  return {
    __typename: "Shop",
    id,
    platform: "TIKTOK_SHOP",
    platformShopId: `P-${id}`,
    region: "US",
    shopName: `Shop ${id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: [],
    services: { customerService: { enabled: true, ...customerService } },
  };
}

let defaults: Record<string, unknown>;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  defaults = { __typename: "ShopSettingDefaults" };
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaults } };
    if (query === SHOPS_QUERY) {
      return {
        data: {
          shops: [
            shopDoc("a", {
              pickupReminderEnabled: true,
              deliveryFailureReminderEnabled: false,
              messageAutoTranslation: "ESCALATED",
              escalationChannelId: "",
              escalationRecipientId: "",
            }),
          ],
        },
      };
    }
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: any) => {
    if (mutation !== SET_SHOP_SETTING_DEFAULT_MUTATION) throw new Error("unexpected mutation");
    const input = variables.input;
    defaults = {
      ...defaults,
      ...(input.logisticsReminders && {
        csLogisticsReminders: { __typename: "x", ...STAMP, value: input.logisticsReminders },
      }),
      ...(input.messageAutoTranslation && {
        csMessageAutoTranslation: { __typename: "x", ...STAMP, value: input.messageAutoTranslation },
      }),
      ...(input.badReviewFollowUp && {
        csBadReviewFollowUp: {
          __typename: "x",
          ...STAMP,
          value: input.badReviewFollowUp,
        },
      }),
    };
    return { data: { setShopSettingDefault: defaults } };
  });
  entityStore.clearCloudEntities();
});
afterEach(cleanup);

async function openGroup(name: string) {
  render(<CustomerServiceRulesPage />);
  await screen.findByText("Business prompt · Account setting");
  const nav = screen.getByRole("navigation", { name: "Settings" });
  fireEvent.click(within(nav).getByText(name));
}

describe("the structured Customer Service groups on the rules page", () => {
  it("creates the logistics reminders account setting from the two switches", async () => {
    await openGroup("Logistics reminders");
    await screen.findByText("Logistics reminders · Account setting");
    fireEvent.click(screen.getByRole("button", { name: "Write an account setting" }));
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(i18n.t("ecommerce.pickupReminder.enabled")) }));
    fireEvent.click(screen.getByRole("button", { name: "Create account setting" }));

    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input).toEqual({
      group: "CS_LOGISTICS_REMINDERS",
      logisticsReminders: { pickupReminderEnabled: true, deliveryFailureReminderEnabled: false },
    });
    expect(entityStore.shopSettingDefaults?.csLogisticsReminders?.value).toEqual({
      pickupReminderEnabled: true,
      deliveryFailureReminderEnabled: false,
    });
  });

  it("offers a shop's current setting as the starting point, worded for a setting rather than a prompt", async () => {
    await openGroup("Message auto-translation");
    await screen.findByText("Message auto-translation · Account setting");
    fireEvent.click(screen.getByRole("button", { name: "Use a shop's current setting" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/Shops with an identical setting start following it/)).toBeTruthy();
    expect(within(dialog).getByText(/Escalated|Only escalated/i)).toBeTruthy();
    expect(within(dialog).queryByText(/prompt/i)).toBeNull();
  });

  it("will not save a bad-review follow-up with a number out of range, and says why", async () => {
    await openGroup("Bad-review follow-up");
    await screen.findByText("Bad-review follow-up · Account setting");
    fireEvent.click(screen.getByRole("button", { name: "Write an account setting" }));
    const create = screen.getByRole("button", { name: "Create account setting" }) as HTMLButtonElement;
    // "Everything off" is a setting like any other, so the first account setting can be saved as it opens.
    expect(create.disabled).toBe(false);
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(i18n.t("ecommerce.shopDrawer.aiCS.reviewOptimizationEnabled")) }));
    expect(create.disabled).toBe(false);

    fireEvent.change(screen.getByRole("spinbutton", { name: i18n.t("ecommerce.shopDrawer.aiCS.badReviewReachoutRecentDays") }), {
      target: { value: "120" },
    });
    expect(create.disabled).toBe(true);
    expect(screen.getByText(i18n.t("ecommerce.shopDrawer.aiCS.reviewOptimizationInvalidRecentDays"))).toBeTruthy();

    fireEvent.change(screen.getByRole("spinbutton", { name: i18n.t("ecommerce.shopDrawer.aiCS.badReviewReachoutRecentDays") }), {
      target: { value: "30" },
    });
    expect(create.disabled).toBe(false);
    fireEvent.click(create);
    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input.badReviewFollowUp.badReviewReachout.recentDays).toBe(30);
  });
});
