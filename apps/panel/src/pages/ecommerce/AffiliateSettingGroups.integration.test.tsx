// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
import i18n from "../../i18n/index.js";
import { SettingGroupBrowser } from "../../components/rules/SettingGroupBrowser.js";
import { AFFILIATE_SETTING_GROUPS } from "./affiliate-setting-groups.js";

const STAMP = { revision: 1, updatedAt: "2026-12-03T08:00:00.000Z" };

/** What the backend answers for a group the account never saved: the product default, revision 0. */
function productDefaults(): Record<string, unknown> {
  const unsaved = { revision: 0, updatedAt: "2026-12-03T08:00:00.000Z" };
  return {
    affiliateBusinessPrompt: { __typename: "x", ...unsaved, value: "" },
    affiliateDecisionThresholds: {
      __typename: "x",
      ...unsaved,
      value: { __typename: "AffiliateDecisionThresholds", minExpectedSalesUnits: null },
    },
    affiliateDailyOutreachLimit: { __typename: "x", ...unsaved, value: 50 },
    affiliateSamplePerformanceFollowUp: {
      __typename: "x",
      ...unsaved,
      value: { __typename: "ShopSettingSamplePerformanceFollowUp", enabled: false, lowOrderThreshold: null, stages: [] },
    },
  };
}

/** What the backend answers, reduced to the Affiliate fields the page can see. */
const backend = {
  defaults: {} as Record<string, unknown>,
  shops: [] as Array<Record<string, unknown>>,
};

function shopDocument(id: string, affiliateService: Record<string, unknown>, mode = "OWN") {
  return {
    __typename: "Shop",
    id,
    platform: "TIKTOK_SHOP",
    platformShopId: `P-${id}`,
    region: "US",
    shopName: `Shop ${id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources:
      mode === "OWN"
        ? []
        : [
            {
              __typename: "ShopSettingSourceView",
              group: "AFFILIATE_DECISION_THRESHOLDS",
              mode,
              addition: null,
              appliedRevision: 1,
              failedAt: null,
              failureCode: null,
              failureMessage: null,
            },
          ],
    services: { affiliateService: { __typename: "AffiliateServiceSettings", enabled: true, ...affiliateService } },
  };
}

function defaultsDocument() {
  return { __typename: "ShopSettingDefaults", ...backend.defaults };
}

function mutations() {
  return mocks.mutate.mock.calls
    .filter(([options]) => options.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)
    .map(([options]) => options.variables);
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  backend.defaults = productDefaults();
  backend.shops = [
    shopDocument("own", { decisionThresholds: { __typename: "AffiliateDecisionThresholds", minExpectedSalesUnits: 5 } }),
  ];
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaultsDocument() } };
    if (query === SHOPS_QUERY) return { data: { shops: backend.shops } };
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: { mutation: unknown; variables: any }) => {
    if (mutation !== SET_SHOP_SETTING_DEFAULT_MUTATION) throw new Error("unexpected mutation");
    const { input } = variables;
    if (input.group === "AFFILIATE_DECISION_THRESHOLDS") {
      backend.defaults.affiliateDecisionThresholds = {
        __typename: "ShopSettingDecisionThresholdsDefault",
        ...STAMP,
        value: { __typename: "AffiliateDecisionThresholds", ...input.decisionThresholds },
      };
    }
    if (input.group === "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP") {
      backend.defaults.affiliateSamplePerformanceFollowUp = {
        __typename: "ShopSettingSamplePerformanceFollowUpDefault",
        ...STAMP,
        value: { __typename: "ShopSettingSamplePerformanceFollowUp", lowOrderThreshold: null, stages: [], ...input.samplePerformanceFollowUp },
      };
    }
    return { data: { setShopSettingDefault: defaultsDocument() } };
  });
  entityStore.clearCloudEntities();
});
afterEach(cleanup);

async function renderGroups() {
  render(<SettingGroupBrowser groups={AFFILIATE_SETTING_GROUPS} />);
  await screen.findByRole("navigation", { name: "Settings" });
}

describe("Affiliate setting groups in the shared section", () => {
  it("lists the four groups in the order of the page", async () => {
    await renderGroups();
    const nav = screen.getByRole("navigation", { name: "Settings" });
    expect(within(nav).getAllByRole("button").map((button) => button.querySelector("strong")?.textContent)).toEqual([
      "Creator business prompt",
      "Sample review standard",
      "Daily outreach limit",
      "Post-fulfillment sales follow-up",
    ]);
  });

  it("saves the Sample review standard from a number and lists a shop's own value", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Sample review standard/ }));
    await screen.findByText("Sample review standard · Account setting");

    const create = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);

    const field = screen.getByLabelText("Minimum expected sales (units)");
    fireEvent.change(field, { target: { value: "-4" } });
    expect(screen.getByText("Enter a number of 0 or more.")).toBeTruthy();
    expect(create.disabled).toBe(true);

    fireEvent.change(field, { target: { value: "3.5" } });
    expect(create.disabled).toBe(false);
    fireEvent.click(create);

    await screen.findByText("Account setting saved. Shops that follow it will be updated shortly.");
    expect(mutations()).toEqual([
      { input: { group: "AFFILIATE_DECISION_THRESHOLDS", decisionThresholds: { minExpectedSalesUnits: 3.5 } } },
    ]);
    expect(entityStore.shopSettingDefaults?.affiliateDecisionThresholds?.value).toEqual({
      minExpectedSalesUnits: 3.5,
    });
    // The shop that is not following lists its own value, as the number it holds.
    const list = screen.getByText(/Shops with exceptions · 1/).closest("section")!;
    expect(within(list).getByText("≥ 5")).toBeTruthy();
  });

  it("saves the follow-up policy from its switch, threshold and checkpoints", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Post-fulfillment sales follow-up/ }));
    await screen.findByText("Post-fulfillment sales follow-up · Account setting");

    const create = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    fireEvent.click(screen.getByRole("checkbox", { name: /Enable low-sales Sample follow-up/ }));
    // Enabled but incomplete: nothing to save yet.
    expect(create.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Low attributed-order threshold"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Add checkpoint" }));
    fireEvent.change(screen.getByLabelText("Checkpoint 1 (days after latest content)"), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: "Add checkpoint" }));
    fireEvent.change(screen.getByLabelText("Checkpoint 2 (days after latest content)"), { target: { value: "8" } });
    expect(screen.getAllByText(/Checkpoint days must be whole numbers from 1 to 88/)).toHaveLength(1);
    expect(create.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Checkpoint 2 (days after latest content)"), { target: { value: "14" } });
    expect(create.disabled).toBe(false);
    fireEvent.click(create);

    await waitFor(() => expect(mutations()).toHaveLength(1));
    const { samplePerformanceFollowUp } = mutations()[0].input;
    expect(mutations()[0].input.group).toBe("AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP");
    expect(samplePerformanceFollowUp).toMatchObject({
      enabled: true,
      lowOrderThreshold: 3,
      stages: [
        { id: expect.any(String), delayDays: 7 },
        { id: expect.any(String), delayDays: 14 },
      ],
    });
  });

  it("stops at three checkpoints and removes one on request", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Post-fulfillment sales follow-up/ }));
    await screen.findByText("Post-fulfillment sales follow-up · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: /Enable low-sales Sample follow-up/ }));

    const add = screen.getByRole("button", { name: "Add checkpoint" }) as HTMLButtonElement;
    for (let count = 0; count < 3; count += 1) fireEvent.click(add);
    expect(add.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Remove checkpoint 2" }));
    expect(screen.queryByLabelText("Checkpoint 3 (days after latest content)")).toBeNull();
    expect(add.disabled).toBe(false);
  });
});
