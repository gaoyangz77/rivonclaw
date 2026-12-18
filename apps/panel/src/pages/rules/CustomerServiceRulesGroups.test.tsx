// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../../api/shop-setting-defaults-queries.js";
import { SHOPS_QUERY, UPDATE_SHOP_MUTATION } from "../../api/shops-queries.js";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
} from "../../api/backend-channels-queries.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";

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
import { CustomerServiceRulesPage } from "./CustomerServiceRulesPage.js";
import { csUnpaidOrderReachoutGroup } from "./setting-groups.js";
import i18n from "../../i18n/index.js";
import { featureRefusal, seedPlan, signOut } from "../../../test/plan-notice-fixtures.js";

const HUMAN_MODES = {
  __typename: "CsAfterSaleDecisionModes",
  cancellation: "HUMAN_APPROVAL",
  returnOrReplacement: "HUMAN_APPROVAL",
  refundOnly: "HUMAN_APPROVAL",
};
const AI_MODES = { ...HUMAN_MODES, cancellation: "AI_DECIDES", returnOrReplacement: "AI_DECIDES", refundOnly: "AI_DECIDES" };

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

/** What the backend answers for a group the account never saved: the product default, revision 0. */
function productDefaults(): Record<string, unknown> {
  const unsaved = { __typename: "x", revision: 0, updatedAt: "2026-12-03T08:00:00.000Z" };
  return {
    __typename: "ShopSettingDefaults",
    csAiEnabled: { ...unsaved, value: { enabled: true, releaseChatAssignment: false } },
    csBusinessPrompt: { ...unsaved, value: "" },
    csAfterSale: { ...unsaved, value: { __typename: "CsAfterSaleSetting", rules: "", modes: HUMAN_MODES } },
    csLogisticsReminders: { ...unsaved, value: { pickupReminderEnabled: false, deliveryFailureReminderEnabled: false } },
    csEscalationRoute: { ...unsaved, value: { escalationChannelId: "", escalationRecipientId: "" } },
    csBadReviewFollowUp: {
      ...unsaved,
      value: {
        enabled: false,
        badReviewReachout: { enabled: false, mode: "AI", stars: 3, recentDays: 7, maxAttempts: 3 },
      },
    },
    csUnpaidOrderReachout: { ...unsaved, value: { enabled: false, stages: [] } },
    csCloseOutReviewRequest: { ...unsaved, value: { enabled: true } },
    csMessageAutoTranslation: { ...unsaved, value: "OFF" },
  };
}

let defaults: Record<string, unknown>;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  defaults = productDefaults();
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
    // The runner step that follows a saved AI switch binds this computer to the shops that have none.
    if (mutation === UPDATE_SHOP_MUTATION) return { data: { updateShop: shopDoc(variables.id, {}) } };
    if (mutation !== SET_SHOP_SETTING_DEFAULT_MUTATION) throw new Error("unexpected mutation");
    const input = variables.input;
    defaults = {
      ...defaults,
      ...(input.logisticsReminders && {
        csLogisticsReminders: { __typename: "x", ...STAMP, value: input.logisticsReminders },
      }),
      ...(input.csAiEnabled && {
        csAiEnabled: { __typename: "x", ...STAMP, value: input.csAiEnabled },
      }),
      ...(input.csAfterSale && {
        csAfterSale: { __typename: "x", ...STAMP, value: { __typename: "CsAfterSaleSetting", ...input.csAfterSale } },
      }),
      ...(input.unpaidOrderReachout && {
        csUnpaidOrderReachout: { __typename: "x", ...STAMP, value: input.unpaidOrderReachout },
      }),
      ...(input.closeOutReviewRequest && {
        csCloseOutReviewRequest: { __typename: "x", ...STAMP, value: input.closeOutReviewRequest },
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
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

async function openGroup(name: string) {
  render(<CustomerServiceRulesPage />);
  const nav = await screen.findByRole("navigation", { name: "Settings" });
  fireEvent.click(within(nav).getByText(name));
}

describe("the structured Customer Service groups on the rules page", () => {
  it("saves the logistics reminders account setting from the two switches", async () => {
    await openGroup("Delivery reminders");
    await screen.findByText("Delivery reminders · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(i18n.t("ecommerce.pickupReminder.enabled")) }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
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

  it("saves the close-out review request account setting from its switch (ADR-179)", async () => {
    await openGroup("Ask for a rating at the end");
    await screen.findByText("Ask for a rating at the end · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: /Ask for a rating at the end/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input).toEqual({
      group: "CS_CLOSE_OUT_REVIEW_REQUEST",
      closeOutReviewRequest: { enabled: false },
    });
  });

  it("lists unpaid-order reminders with the groups, above the per-shop label, and no longer under it", async () => {
    render(<CustomerServiceRulesPage />);
    const nav = await screen.findByRole("navigation", { name: "Settings" });
    const text = nav.textContent ?? "";
    const reminders = text.indexOf("Unpaid order reminders");
    const perShopLabel = text.indexOf("Set per store");
    const experiments = text.indexOf("Unpaid order experiments");
    expect(reminders).toBeGreaterThanOrEqual(0);
    expect(reminders).toBeLessThan(perShopLabel);
    expect(perShopLabel).toBeLessThan(experiments);
  });

  it("saves the unpaid-order reminders account setting: on starts with one reminder in the system wording", async () => {
    await openGroup("Unpaid order reminders");
    await screen.findByText("Unpaid order reminders · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: /Remind buyers about unpaid orders/ }));
    expect(screen.getByText("Reminder 1")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input).toEqual({
      group: "CS_UNPAID_ORDER_REACHOUT",
      unpaidOrderReachout: { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: null }] },
    });
    // The store ingests a null as absent; the descriptor reads it back as the system wording (null).
    expect(csUnpaidOrderReachoutGroup.readAccountSetting(entityStore.shopSettingDefaults)?.value).toEqual({
      enabled: true,
      stages: [{ delayMinutes: 3, messageTemplate: null }],
    });
  });

  it("warns that custom wording on the account setting reaches every following shop, and refuses a blank one", async () => {
    await openGroup("Unpaid order reminders");
    await screen.findByText("Unpaid order reminders · Account setting");
    fireEvent.click(screen.getByRole("checkbox", { name: /Remind buyers about unpaid orders/ }));
    expect(screen.queryByText(/sent exactly as written to every store/)).toBeNull();

    fireEvent.click(screen.getByRole("radio", { name: "Custom wording" }));
    expect(screen.getByText(/sent exactly as written to every store/)).toBeTruthy();
    expect(screen.getByText("Write the custom wording, or switch back to the system wording.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("saves the refund and return rules and modes as ONE account setting, with one Save button", async () => {
    defaults = {
      ...defaults,
      csAfterSale: {
        __typename: "x",
        ...STAMP,
        value: { __typename: "CsAfterSaleSetting", rules: "Approve unused returns within 7 days.", modes: AI_MODES },
      },
    };
    await openGroup("Refunds and returns");
    await screen.findByText("Refunds and returns · Account setting");
    // The modes and the rules text sit in the same card.
    expect(screen.getAllByRole("button", { name: "Save" })).toHaveLength(1);
    const cancellation = screen.getByRole("radiogroup", { name: "Order cancellations" });
    expect(within(cancellation).getByRole("radio", { name: /^AI decides by your rules/ }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(within(cancellation).getByRole("radio", { name: /^Hand off first/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Account refund and return rules" }), {
      target: { value: "Approve unused returns within 14 days." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    const writes = mocks.mutate.mock.calls.filter(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION);
    expect(writes).toHaveLength(1);
    expect(writes[0]![0].variables.input).toEqual({
      group: "CS_AFTER_SALE",
      csAfterSale: {
        rules: "Approve unused returns within 14 days.",
        modes: { cancellation: "HUMAN_APPROVAL", returnOrReplacement: "AI_DECIDES", refundOnly: "AI_DECIDES" },
      },
    });
    expect(entityStore.shopSettingDefaults?.csAfterSale?.value.rules).toBe("Approve unused returns within 14 days.");
  });

  it("counts a shop as an exception for refunds and returns when its own source of the group is OWN", async () => {
    const source = (mode: string) => ({
      __typename: "ShopSettingSourceView",
      group: "CS_AFTER_SALE",
      mode,
      addition: "",
      appliedRevision: 1,
      failedAt: null,
      failureCode: null,
      failureMessage: null,
    });
    const shopsDocs = [
      { ...shopDoc("a", {}), settingSources: [source("INHERIT")] },
      { ...shopDoc("b", {}), settingSources: [source("OWN")] },
      { ...shopDoc("c", {}), settingSources: [source("OWN")] },
    ];
    const base = mocks.query.getMockImplementation()!;
    mocks.query.mockImplementation(async (options: { query: unknown }) =>
      options.query === SHOPS_QUERY ? { data: { shops: shopsDocs } } : base(options),
    );
    render(<CustomerServiceRulesPage />);
    const nav = await screen.findByRole("navigation", { name: "Settings" });
    const item = within(nav).getByText("Refunds and returns").closest("button")!;
    expect(within(nav).queryByText("Refund and return rules")).toBeNull();
    expect(within(nav).queryByText("How refunds and returns are decided")).toBeNull();
    await waitFor(() => expect(within(item).getByText("Account setting · Following: 1 · Exceptions: 2")).toBeTruthy());
  });

  it("will not let a kind be decided by the AI while the account rules are blank", async () => {
    await openGroup("Refunds and returns");
    await screen.findByText("Refunds and returns · Account setting");
    const refundOnly = screen.getByRole("radiogroup", { name: "Refund only" });
    fireEvent.click(within(refundOnly).getByRole("radio", { name: /^AI decides by your rules/ }));
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(i18n.t("shopSettings.groups.csAfterSale.needsRules"))).toBeTruthy();
  });

  it("shows the platform note above the account business prompt", async () => {
    await openGroup("Business prompt");
    await screen.findByText("Business prompt · Account setting");
    const toggle = screen.getByRole("button", { name: i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.title") });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(screen.getByText(i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.yours.policy"))).toBeTruthy();
  });

  it("will not save a bad-review follow-up with a number out of range, and says why", async () => {
    await openGroup("Low-rating review follow-up");
    await screen.findByText("Low-rating review follow-up · Account setting");
    const create = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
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
    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input.badReviewFollowUp.badReviewReachout.recentDays).toBe(30);
  });
});

describe("the AI Customer Service switch on the rules page", () => {
  const saved = (enabled: boolean) => ({
    ...STAMP,
    value: { enabled, releaseChatAssignment: false },
  });

  function savedInputs() {
    return mocks.mutate.mock.calls
      .filter(([options]) => options.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)
      .map(([options]) => options.variables.input);
  }

  async function startAccountSetting() {
    await openGroup("AI Customer Service");
    await screen.findByText("AI Customer Service · Account setting");
    return screen.getByRole("checkbox", { name: /AI Customer Service/ });
  }

  it("is the first group, and tells the seller that conversations sync either way", async () => {
    render(<CustomerServiceRulesPage />);
    const nav = await screen.findByRole("navigation", { name: "Settings" });
    expect(within(nav).getAllByRole("button")[0]!.textContent).toContain("AI Customer Service");
    await screen.findByText("AI Customer Service · Account setting");
    expect(screen.getByText(/conversations from every connected store keep syncing/)).toBeTruthy();
  });

  it("saves the switch on without asking anything, and never sends a release choice", async () => {
    await startAccountSetting();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedInputs()).toEqual([
      { group: "CS_AI_ENABLED", csAiEnabled: { enabled: true, releaseChatAssignment: false } },
    ]);
  });

  it("asks before saving it off, and saves nothing when the seller backs out", async () => {
    const aiSwitch = await startAccountSetting();
    fireEvent.click(aiSwitch);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Turn off AI Customer Service?")).toBeTruthy();
    expect(within(dialog).getByText(/Conversations keep syncing/)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedInputs()).toEqual([]);
  });

  it("releases TikTok's chat assignment only when the box in the question is ticked", async () => {
    const aiSwitch = await startAccountSetting();
    fireEvent.click(aiSwitch);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    let dialog = await screen.findByRole("dialog");
    const release = within(dialog).getByRole("checkbox", {
      name: "Also stop TikTok from assigning conversations to the owner account",
    }) as HTMLInputElement;
    expect(release.checked).toBe(false);
    fireEvent.click(within(dialog).getByRole("button", { name: "Turn off AI Customer Service" }));
    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    expect(savedInputs()).toEqual([
      { group: "CS_AI_ENABLED", csAiEnabled: { enabled: false, releaseChatAssignment: false } },
    ]);

    // Turn it on, then off again with the box ticked.
    fireEvent.click(screen.getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(2));
    expect(savedInputs()[1]).toEqual({
      group: "CS_AI_ENABLED",
      csAiEnabled: { enabled: true, releaseChatAssignment: false },
    });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("checkbox", { name: /AI Customer Service/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    dialog = await screen.findByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("checkbox", {
        name: "Also stop TikTok from assigning conversations to the owner account",
      }),
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Turn off AI Customer Service" }));
    await waitFor(() => expect(savedInputs()).toHaveLength(3));
    expect(savedInputs()[2]).toEqual({
      group: "CS_AI_ENABLED",
      csAiEnabled: { enabled: false, releaseChatAssignment: true },
    });
  });

  it("says in the group list where the account stands", async () => {
    defaults = { ...productDefaults(), csAiEnabled: { __typename: "x", ...saved(true) } };
    render(<CustomerServiceRulesPage />);
    const nav = await screen.findByRole("navigation", { name: "Settings" });
    // The one shop is on, like the account, so no exception differs.
    expect(within(nav).getByText("Account setting: On")).toBeTruthy();
  });

  describe("plan notices (ADR-136)", () => {
    const missing = "Starter doesn't include this feature. Upgrade to Growth or higher to unlock it.";
    const pickup = () => screen.getByRole("checkbox", { name: new RegExp(i18n.t("ecommerce.pickupReminder.enabled")) });

    it("changes nothing while credit plans are off", async () => {
      seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
      await openGroup("Delivery reminders");
      await screen.findByText("Delivery reminders · Account setting");
        expect(screen.queryByText(missing)).toBeNull();
      expect((pickup() as HTMLInputElement).disabled).toBe(false);
    });

    it("tells a plan without the feature in the group's section and will not turn a reminder on", async () => {
      seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
      await openGroup("Delivery reminders");
      await screen.findByText("Delivery reminders · Account setting");
        expect(await screen.findByText(missing)).toBeTruthy();
      expect((pickup() as HTMLInputElement).disabled).toBe(true);
    });

    it("shows a save the plan refused as the plan notice instead of the generic error", async () => {
      seedPlan(entityStore, { enabled: true, group: "GROWTH", catalog: true });
      mocks.mutate.mockImplementation(async ({ mutation }: any) => {
        if (mutation === SET_SHOP_SETTING_DEFAULT_MUTATION) {
          throw featureRefusal("DELIVERY_REMINDER", "STARTER", "GROWTH");
        }
        throw new Error("unexpected mutation");
      });
      await openGroup("Delivery reminders");
      await screen.findByText("Delivery reminders · Account setting");
        fireEvent.click(pickup());
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      expect(await screen.findAllByText(missing)).toHaveLength(1);
      expect(screen.queryByText(i18n.t("shopSettings.errors.generic"))).toBeNull();
    });
  });
});

describe("the escalation alerts setting on the web", () => {
  const desktopHost = getHost();
  const appId = "cli_a1b2c3d4e5f6a7b8";

  beforeEach(() => {
    installHost({ ...desktopHost, capabilities: new Set(["backendChannels"]) } as HostAdapter);
    const answer = mocks.query.getMockImplementation()!;
    mocks.query.mockImplementation(async (request: any) => {
      if (request.query === AGENT_CHANNEL_GROUPS_QUERY) {
        const account = { id: "acc-1", platform: "FEISHU", platformAccountId: appId, displayName: "Ops bot", status: "CONNECTED" };
        return { data: { agentChannelGroups: [{ platform: "FEISHU", accounts: [account] }] } };
      }
      if (request.query === AGENT_CHANNEL_PEERS_QUERY) {
        return { data: { agentChannelPeers: [{ id: "p1", peerId: "ou_ann", status: "APPROVED", displayName: "Ann" }] } };
      }
      return answer(request);
    });
  });
  afterEach(() => installHost(desktopHost));

  const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
  const channelField = () => button(i18n.t("tiktokShops.detail.escalationChannel"));
  const recipientField = () => button(i18n.t("tiktokShops.detail.escalationRecipient"));

  async function openRoute() {
    await openGroup("Escalation alerts");
    await screen.findByText("Escalation alerts · Account setting");
  }

  it("lists the account's channels and saves one the backend resolves, with its first recipient", async () => {
    await openRoute();
    fireEvent.click(channelField());
    fireEvent.click(await screen.findByRole("option", { name: "Lark - Ops bot" }));
    await waitFor(() => expect(recipientField().textContent).toContain("Ann (ou_ann)"));
    fireEvent.click(button("Save"));

    await screen.findByText("Account setting saved. Stores that follow it will update shortly.");
    const [options] = mocks.mutate.mock.calls.find(([o]) => o.mutation === SET_SHOP_SETTING_DEFAULT_MUTATION)!;
    expect(options.variables.input).toEqual({
      group: "CS_ESCALATION_ROUTE",
      escalationRoute: { escalationChannelId: `feishu:${appId}`, escalationRecipientId: "ou_ann" },
    });
  });

  it("shows a route the desktop app saved as connected, and does not count it as an edit", async () => {
    defaults = {
      ...defaults,
      csEscalationRoute: {
        __typename: "x",
        ...STAMP,
        value: { escalationChannelId: `feishu:feishu-${appId}-0f1e2d3c`, escalationRecipientId: "ou_ann" },
      },
    };
    await openRoute();
    await waitFor(() => expect(recipientField().textContent).toContain("Ann (ou_ann)"));
    expect(channelField().textContent).toContain("Lark - Ops bot");
    expect(channelField().textContent).not.toContain("disconnected");
    expect(button("Save").disabled).toBe(true);
  });
});
