// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import { SHOPS_QUERY } from "../../api/shops-queries.js";
import { AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY } from "../../api/affiliate-sample-review-rule-set-queries.js";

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
import { AFFILIATE_SAMPLE_REVIEW_REGISTRATION } from "./affiliate-sample-review-entry.js";

const STAMP = { revision: 1, updatedAt: "2026-12-03T08:00:00.000Z" };

/** What the backend answers for a group the account never saved: the product default, revision 0. */
function productDefaults(): Record<string, unknown> {
  const unsaved = { revision: 0, updatedAt: "2026-12-03T08:00:00.000Z" };
  return {
    affiliateBusinessPrompt: { __typename: "x", ...unsaved, value: "" },
    affiliateSampleReviewInstructions: { __typename: "x", ...unsaved, value: "" },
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
  ruleSet: {} as Record<string, unknown>,
};

/** What the rule compiler understood for a shop: one automatic rejection, one condition it cannot check, one piece of advice. */
function understoodRuleSet(overrides: Record<string, unknown> = {}) {
  return {
    __typename: "AffiliateSampleReviewRuleSetView",
    shopId: "follow",
    status: "COMPILED",
    version: 3,
    upToDate: true,
    compiledAt: "2026-12-04T08:00:00.000Z",
    failedAt: null,
    failureCode: null,
    rules: [
      {
        __typename: "AffiliateSampleReviewRuleView",
        id: "r1",
        outcome: "REJECT",
        providerRejectReason: null,
        when: {
          __typename: "AffiliateSampleReviewRuleNodeView",
          kind: "AT_LEAST",
          field: null,
          operator: null,
          value: null,
          currency: null,
          emptyMatches: null,
          label: null,
          count: 2,
          children: [
            { kind: "NUMERIC", field: "GMV_30D", operator: "LTE", value: 50, currency: null, emptyMatches: true, label: null, count: null, children: null },
            { kind: "NUMERIC", field: "FOLLOWER_COUNT", operator: "LTE", value: 2000, currency: null, emptyMatches: false, label: null, count: null, children: null },
            { kind: "NUMERIC", field: "FULFILLMENT_RATE_90D", operator: "LTE", value: 0.4, currency: null, emptyMatches: false, label: null, count: null, children: null },
          ],
        },
      },
    ],
    unsupportedConstraints: ["no returns in 30 days"],
    softDirections: ["Check that the creator appears on camera."],
    automaticExecution: true,
    ...overrides,
  };
}

function shopDocument(
  id: string,
  affiliateService: Record<string, unknown>,
  mode = "OWN",
  groups = ["AFFILIATE_DECISION_THRESHOLDS"],
) {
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
        : groups.map((group) => ({
            __typename: "ShopSettingSourceView",
            group,
            mode,
            addition: null,
            appliedRevision: 1,
            failedAt: null,
            failureCode: null,
            failureMessage: null,
          })),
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
    shopDocument(
      "follow",
      { sampleReviewInstructions: "Reject under 50 GMV." },
      "INHERIT",
      ["AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS", "AFFILIATE_DECISION_THRESHOLDS"],
    ),
  ];
  backend.ruleSet = understoodRuleSet();
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === SHOP_SETTING_DEFAULTS_QUERY) return { data: { shopSettingDefaults: defaultsDocument() } };
    if (query === SHOPS_QUERY) return { data: { shops: backend.shops } };
    if (query === AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY) {
      return { data: { affiliateSampleReviewRuleSet: backend.ruleSet } };
    }
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: { mutation: unknown; variables: any }) => {
    if (mutation !== SET_SHOP_SETTING_DEFAULT_MUTATION) throw new Error("unexpected mutation");
    const { input } = variables;
    if (input.group === "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS") {
      backend.defaults.affiliateSampleReviewInstructions = {
        __typename: "ShopSettingTextDefault",
        ...STAMP,
        value: input.affiliateSampleReviewInstructions,
      };
    }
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
  render(<SettingGroupBrowser groups={[AFFILIATE_SAMPLE_REVIEW_REGISTRATION, ...AFFILIATE_SETTING_GROUPS]} />);
  await screen.findByRole("navigation", { name: "Settings" });
}

describe("Affiliate setting groups in the shared section", () => {
  it("lists the four groups in the order of the page", async () => {
    await renderGroups();
    const nav = screen.getByRole("navigation", { name: "Settings" });
    expect(within(nav).getAllByRole("button").map((button) => button.querySelector("strong")?.textContent)).toEqual([
      "Sample review",
      "Reply to creators",
      "Daily outreach limit",
      "Post-fulfillment sales follow-up",
    ]);
  });

  it("saves the Sample review standard from a number and lists a shop's own value", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Sample review/ }));
    const card = (await screen.findByText("Sample review standard · Account setting")).closest("section")!;

    const create = within(card).getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);

    const field = screen.getByLabelText("Minimum expected sales (units)");
    fireEvent.change(field, { target: { value: "-4" } });
    expect(screen.getByText("Enter a number of 0 or more.")).toBeTruthy();
    expect(create.disabled).toBe(true);

    fireEvent.change(field, { target: { value: "3.5" } });
    expect(create.disabled).toBe(false);
    fireEvent.click(create);

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    expect(mutations()).toEqual([
      { input: { group: "AFFILIATE_DECISION_THRESHOLDS", decisionThresholds: { minExpectedSalesUnits: 3.5 } } },
    ]);
    expect(entityStore.shopSettingDefaults?.affiliateDecisionThresholds?.value).toEqual({
      minExpectedSalesUnits: 3.5,
    });
    // The shop that is not following lists its own value, as the number it holds.
    const list = within(card.parentElement!).getByText(/Stores with exceptions · 1/).closest("section")!;
    expect(within(list).getByText("≥ 5")).toBeTruthy();
  });

  it("saves the Sample review text through its own field, leaving the reply text alone", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Sample review/ }));
    const card = (await screen.findByText("Sample review · Account setting")).closest("section")!;

    const save = within(card).getByRole("button", { name: "Save" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    fireEvent.change(within(card).getByLabelText("Your review requirements"), {
      target: { value: "Reject when 30-day GMV is below 50." },
    });
    expect(save.disabled).toBe(false);
    fireEvent.click(save);

    await waitFor(() => expect(mutations()).toHaveLength(1));
    expect(mutations()).toEqual([
      {
        input: {
          group: "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS",
          affiliateSampleReviewInstructions: "Reject when 30-day GMV is below 50.",
        },
      },
    ]);
    expect(entityStore.shopSettingDefaults?.affiliateSampleReviewInstructions?.value).toBe(
      "Reject when 30-day GMV is below 50.",
    );
    expect(entityStore.shopSettingDefaults?.affiliateBusinessPrompt?.value).toBe("");
  });

  it("says where the Sample review text is used, and shows what the system understood for a following shop", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Sample review/ }));
    const card = (await screen.findByText("Sample review · Account setting")).closest("section")!;

    const strip = within(card).getByRole("group", { name: "Used for" });
    expect(within(strip).getByText("When a creator applies for a sample")).toBeTruthy();

    const panel = await within(card).findByTestId("affiliate-sample-review-understood");
    expect(await within(panel).findByText("Auto-reject")).toBeTruthy();
    expect(within(panel).getByText("Active · runs without AI or team review")).toBeTruthy();
    expect(
      within(panel).getByText(
        "At least 2 of these 3 apply: 30-day GMV is at most 50 (includes missing values) · Follower count is at most 2000 · 90-day fulfillment rate is at most 40%",
      ),
    ).toBeTruthy();
    expect(within(panel).getByText("Conditions that can't be checked automatically")).toBeTruthy();
    expect(within(panel).getByText(/no returns in 30 days/)).toBeTruthy();
    expect(within(panel).getByText("Check that the creator appears on camera.")).toBeTruthy();
    expect(within(panel).getByText("Automatic rules can only reject or ignore applications—they never approve automatically.")).toBeTruthy();
    // The shop whose result it shows is the one that follows; the shop with its own value is not listed.
    expect(mocks.query.mock.calls.filter(([options]) => options.query === AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY).map(([options]) => options.variables)).toEqual([
      { shopId: "follow" },
    ]);
  });

  it("shows the reason in the panel when the result cannot be read", async () => {
    const failure = new Error("backend down");
    const original = mocks.query.getMockImplementation()!;
    mocks.query.mockImplementation(async (options: { query: unknown }) => {
      if (options.query === AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY) throw failure;
      return original(options);
    });
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Sample review/ }));
    const card = (await screen.findByText("Sample review · Account setting")).closest("section")!;

    const panel = await within(card).findByTestId("affiliate-sample-review-understood");
    expect(await within(panel).findByText("Couldn't load interpreted rules. Try again.")).toBeTruthy();
    expect(logged).toHaveBeenCalledWith(expect.stringContaining("sample review rule set"), failure);
    logged.mockRestore();
  });

  it("saves the follow-up policy from its switch, threshold and checkpoints", async () => {
    await renderGroups();
    fireEvent.click(screen.getByRole("button", { name: /Post-fulfillment sales follow-up/ }));
    await screen.findByText("Post-fulfillment sales follow-up · Account setting");

    const create = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
    fireEvent.click(screen.getByRole("checkbox", { name: /Follow up with creators who have low orders/ }));
    // Enabled but incomplete: nothing to save yet.
    expect(create.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Low-order threshold (fewer than)"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Add checkpoint" }));
    fireEvent.change(screen.getByLabelText("Checkpoint 1 (days after latest video)"), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: "Add checkpoint" }));
    fireEvent.change(screen.getByLabelText("Checkpoint 2 (days after latest video)"), { target: { value: "8" } });
    expect(screen.getAllByText(/Enter a whole number from 1 to 88/)).toHaveLength(1);
    expect(create.disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Checkpoint 2 (days after latest video)"), { target: { value: "14" } });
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
    fireEvent.click(screen.getByRole("checkbox", { name: /Follow up with creators who have low orders/ }));

    const add = screen.getByRole("button", { name: "Add checkpoint" }) as HTMLButtonElement;
    for (let count = 0; count < 3; count += 1) fireEvent.click(add);
    expect(add.disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Remove checkpoint 2" }));
    expect(screen.queryByLabelText("Checkpoint 3 (days after latest video)")).toBeNull();
    expect(add.disabled).toBe(false);
  });
});
