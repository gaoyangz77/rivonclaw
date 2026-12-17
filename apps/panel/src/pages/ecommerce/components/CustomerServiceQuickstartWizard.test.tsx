// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter, type HostCapability } from "../../../host/index.js";
import panelI18n from "../../../i18n/index.js";
import {
  getOnboardingStateSnapshot,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
  setDemoModeActive,
  setFirstRunModalDismissed,
} from "../../../lib/onboarding-state.js";
import {
  CustomerServiceQuickstartWizard,
  type QuickstartShopHandle,
} from "./CustomerServiceQuickstartWizard.js";

const openPanelRouteMock = vi.hoisted(() => vi.fn());
vi.mock("../../../lib/open-route.js", () => ({
  openPanelRoute: openPanelRouteMock,
}));

const mockEntityStore: {
  shops: QuickstartShopHandle[];
  channelAccounts: Array<Record<string, unknown>>;
  billingOverview: null | { shops: Array<{ shopId: string; customerService: null }> };
  currentUser?: { isOwner: boolean; permissionScopes: string[] };
  shopSettingDefaults?: Record<string, unknown> | null;
  fetchShopSettingDefaults?: ReturnType<typeof vi.fn>;
  setShopSettingDefault?: ReturnType<typeof vi.fn>;
  followShopSettingDefault?: ReturnType<typeof vi.fn>;
  ensureShopAiRunner?: ReturnType<typeof vi.fn>;
} = {
  shops: [],
  channelAccounts: [],
  billingOverview: null,
};

const mockDeviceBinding = {
  myDeviceId: "device-mac-1" as string | null,
  bindConflictShopId: null as string | null,
  togglingBindShopId: null as string | null,
  setBindConflictShopId: vi.fn((val: string | null) => {
    mockDeviceBinding.bindConflictShopId = val;
  }),
  handleBindDevice: vi.fn(async (_shopId: string) => {}),
  handleForceBindConfirmed: vi.fn(async () => {}),
  handleUnbindDevice: vi.fn(async (_shopId: string) => {}),
};

const mockEscalation = {
  savingEscalation: false,
  draftEscalationChannel: "",
  draftEscalationRecipient: "",
  escalationChannelSelectOptions: [{ value: "", label: "无" }],
  escalationRecipientOptions: [] as Array<{ value: string; label: string }>,
  loadingChannels: false,
  channelsError: null as string | null,
  noRecipients: false,
  refreshChannels: vi.fn(),
  handleDraftEscalationChannelChange: vi.fn(async (_value: string) => {}),
  handleEscalationRecipientChange: vi.fn(async (_value: string) => {}),
};

// What the plan includes, per plan feature; a feature that is not listed is included.
const planAccess = vi.hoisted(() => ({
  missing: {} as Record<string, { state: "missing"; currentFeatureGroup: string; requiredFeatureGroup: string }>,
}));
vi.mock("../../../components/billing/usePlanAccess.js", () => ({
  usePlanFeature: (feature: string) => planAccess.missing[feature] ?? { state: "included" },
}));

vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockEntityStore,
}));

vi.mock("../../../components/affiliate-team/hooks/useDeviceBinding.js", () => ({
  useDeviceBinding: () => mockDeviceBinding,
}));

vi.mock("../hooks/useEscalation.js", () => ({
  useEscalation: () => mockEscalation,
}));

vi.mock("../../../components/billing/CustomerServiceBillingCta.js", () => ({
  CustomerServiceBillingCta: () => <div data-testid="mock-billing-cta" />,
}));

function installMockHost(capabilities: readonly HostCapability[] = ["channels", "csBridge"]) {
  const settingsStore: Record<string, string> = {};
  const update = vi.fn(async (entries: Record<string, string>) => {
    Object.assign(settingsStore, entries);
  });
  const host = {
    kind: capabilities.includes("csBridge") ? "desktop" : "web",
    capabilities: new Set(capabilities),
    graphql: {} as HostAdapter["graphql"],
    cloud: {} as HostAdapter["cloud"],
    events: { subscribe: () => () => {} },
    auth: {} as HostAdapter["auth"],
    settings: {
      getAll: async () => ({ ...settingsStore }),
      update,
      getWorkspace: async () => null,
      saveWorkspace: async () => {},
    },
    stateFeed: "local",
  } as unknown as HostAdapter;
  installHost(host);
  return { update, settingsStore };
}

function createMockShop(overrides?: {
  id?: string;
  shopName?: string;
  alias?: string;
  enabled?: boolean;
  csDeviceId?: string | null;
  businessPrompt?: string | null;
  afterSaleRules?: string | null;
  afterSaleDecisionModes?: AfterSaleModes | null;
  pickupReminderEnabled?: boolean | null;
  deliveryFailureReminderEnabled?: boolean | null;
  messageAutoTranslation?: GQL.CustomerServiceMessageAutoTranslation | null;
  escalationChannelId?: string | null;
  escalationRecipientId?: string | null;
  settingMode?: GQL.ShopSettingSourceMode;
}) {
  const state = {
    enabled: overrides?.enabled ?? false,
    csDeviceId: overrides?.csDeviceId ?? null,
    businessPrompt: overrides?.businessPrompt ?? null,
    afterSaleRules: overrides?.afterSaleRules ?? null,
    afterSaleDecisionModes: overrides?.afterSaleDecisionModes ?? null,
    pickupReminderEnabled: overrides?.pickupReminderEnabled ?? null,
    deliveryFailureReminderEnabled: overrides?.deliveryFailureReminderEnabled ?? null,
    messageAutoTranslation: overrides?.messageAutoTranslation ?? null,
    escalationChannelId: overrides?.escalationChannelId ?? null,
    escalationRecipientId: overrides?.escalationRecipientId ?? null,
    reviewOptimization: null as NonNullable<
      QuickstartShopHandle["services"]
    >["customerService"] extends infer C
      ? C extends { reviewOptimization?: infer R }
        ? R
        : never
      : never,
  };

  const setCustomerServiceEnabled = vi.fn(async (enabled: boolean, deviceId?: string | null) => {
    state.enabled = enabled;
    if (enabled && deviceId) state.csDeviceId = deviceId;
    return {};
  });
  const enableCustomerServiceOnBackend = vi.fn(async () => {
    state.enabled = true;
    return {};
  });
  const bindCustomerServiceToDevice = vi.fn(async (deviceId: string) => {
    state.csDeviceId = deviceId;
    return {};
  });
  const unbindCustomerServiceFromDevice = vi.fn(async () => {
    state.csDeviceId = null;
    return {};
  });
  const update = vi.fn(async (input: Parameters<QuickstartShopHandle["update"]>[0]) => {
    const cs = input.services?.customerService;
    if (cs) {
      if (cs.enabled !== undefined) state.enabled = cs.enabled;
      if (cs.businessPrompt !== undefined) state.businessPrompt = cs.businessPrompt;
      if (cs.afterSaleRules !== undefined) state.afterSaleRules = cs.afterSaleRules;
      if (cs.afterSaleDecisionModes !== undefined) {
        state.afterSaleDecisionModes = cs.afterSaleDecisionModes;
      }
      if (cs.pickupReminderEnabled !== undefined) {
        state.pickupReminderEnabled = cs.pickupReminderEnabled;
      }
      if (cs.deliveryFailureReminderEnabled !== undefined) {
        state.deliveryFailureReminderEnabled = cs.deliveryFailureReminderEnabled;
      }
      if (cs.messageAutoTranslation !== undefined) {
        state.messageAutoTranslation = cs.messageAutoTranslation;
      }
      if (cs.escalationChannelId !== undefined) state.escalationChannelId = cs.escalationChannelId;
      if (cs.escalationRecipientId !== undefined) {
        state.escalationRecipientId = cs.escalationRecipientId;
      }
      if (cs.reviewOptimization !== undefined) state.reviewOptimization = cs.reviewOptimization;
    }
    return {};
  });

  const shop: QuickstartShopHandle = {
    id: overrides?.id ?? "shop-real-1",
    shopName: overrides?.shopName ?? "Brightloom US",
    alias: overrides?.alias ?? "Brightloom 美区店",
    region: "US",
    settingSource: () => ({ mode: overrides?.settingMode ?? GQL.ShopSettingSourceMode.Own }),
    services: {
      customerService: state,
    },
    handlesCustomerServiceOnDevice: (deviceId) =>
      Boolean(state.csDeviceId && deviceId && state.csDeviceId === deviceId),
    bindCustomerServiceToDevice,
    unbindCustomerServiceFromDevice,
    setCustomerServiceEnabled,
    enableCustomerServiceOnBackend,
    update,
  };

  return {
    shop,
    state,
    setCustomerServiceEnabled,
    enableCustomerServiceOnBackend,
    bindCustomerServiceToDevice,
    unbindCustomerServiceFromDevice,
    update,
  };
}

type AfterSaleModes = {
  cancellation: GQL.CsAfterSaleDecisionMode;
  returnOrReplacement: GQL.CsAfterSaleDecisionMode;
  refundOnly: GQL.CsAfterSaleDecisionMode;
};
const { AiDecides, HumanApproval } = GQL.CsAfterSaleDecisionMode;
const ALL_HUMAN: AfterSaleModes = {
  cancellation: HumanApproval,
  returnOrReplacement: HumanApproval,
  refundOnly: HumanApproval,
};
const ALL_AI: AfterSaleModes = { cancellation: AiDecides, returnOrReplacement: AiDecides, refundOnly: AiDecides };
/** Set by a seller on the rules page: the AI decides cancellations and refund-only, a person the rest. */
const MIXED: AfterSaleModes = { cancellation: AiDecides, returnOrReplacement: HumanApproval, refundOnly: AiDecides };

describe("CustomerServiceQuickstartWizard (4-step account-first deployment)", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await panelI18n.changeLanguage("zh");
    installMockHost(["channels", "csBridge"]);
    openPanelRouteMock.mockReset();
    mockEntityStore.shops = [];
    mockEntityStore.currentUser = { isOwner: true, permissionScopes: [] };
    planAccess.missing = {};
    mockEntityStore.shopSettingDefaults = undefined;
    mockEntityStore.fetchShopSettingDefaults = undefined;
    mockEntityStore.setShopSettingDefault = undefined;
    mockEntityStore.followShopSettingDefault = undefined;
    mockEntityStore.ensureShopAiRunner = undefined;

    mockDeviceBinding.myDeviceId = "device-mac-1";
    mockDeviceBinding.bindConflictShopId = null;
    mockDeviceBinding.togglingBindShopId = null;
    mockDeviceBinding.handleBindDevice = vi.fn(async () => {});
    mockDeviceBinding.handleForceBindConfirmed = vi.fn(async () => {});
    mockDeviceBinding.handleUnbindDevice = vi.fn(async () => {});
    mockEscalation.savingEscalation = false;
    mockEscalation.draftEscalationChannel = "";
    mockEscalation.draftEscalationRecipient = "";
    mockEscalation.escalationChannelSelectOptions = [{ value: "", label: "无" }];
    mockEscalation.escalationRecipientOptions = [];
    mockEscalation.loadingChannels = false;
    mockEscalation.channelsError = null;
    mockEscalation.noRecipients = false;
    mockEscalation.refreshChannels = vi.fn();
    mockEscalation.handleDraftEscalationChannelChange = vi.fn(async () => {});
    mockEscalation.handleEscalationRecipientChange = vi.fn(async () => {});
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts on Step 1 (Rules & Redlines), supports fallback activeShop.update, and walks through all 4 steps", async () => {
    const { shop, setCustomerServiceEnabled, update } = createMockShop({
      enabled: false,
      csDeviceId: null,
    });
    mockEntityStore.shops = [shop];

    const onCompleted = vi.fn();
    const onClose = vi.fn();
    const onNotify = vi.fn();
    const onOpenSettings = vi.fn();

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        onCompleted={onCompleted}
        onNotify={onNotify}
        onOpenSettings={onOpenSettings}
        shop={shop}
        isDemo={false}
        myDeviceId="device-mac-1"
      />,
    );

    // Step 1 is Rules & Redlines (no obsolete device-binding Step 1!)
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();
    expect(screen.getByTestId("cs-wizard-step-1")).toBeTruthy();
    expect(screen.getByText(/请关闭 TikTok 商家后台自带的机械自动回复/)).toBeTruthy();

    // Collapsible platform default note
    const platformNoteToggle = screen.getByRole("button", { name: "平台已默认兜底，不用重复写" });
    expect(platformNoteToggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(platformNoteToggle);
    expect(platformNoteToggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/以店铺客服身份回复/)).toBeTruthy();

    // Configure category & cap
    fireEvent.click(screen.getByRole("radio", { name: "3C 数码" }));
    fireEvent.click(screen.getByRole("radio", { name: "≤ $15" }));
    const promptInput = screen.getByLabelText(
      "业务提示词（回复规则与语气）",
    ) as HTMLTextAreaElement;
    expect(promptInput.value).toContain("3C 数码");
    expect(promptInput.value).toContain("≤ $15");

    // ADR-146 check: turning AI after-sale decisions ON requires non-blank afterSaleRules
    const aiAfterSaleSwitch = screen.getByRole("checkbox", {
      name: /AI 是否可直接同意 \/ 拒绝退款退货/,
    }) as HTMLInputElement;
    expect(aiAfterSaleSwitch.checked).toBe(false);
    fireEvent.click(aiAfterSaleSwitch);
    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));
    expect(screen.getByText(/请先填写下方的退款和退货规则/)).toBeTruthy();
    expect(screen.getByTestId("cs-wizard-step-1")).toBeTruthy();

    // Pick a quick after-sale preset and advance
    fireEvent.click(screen.getByRole("button", { name: "7天未拆封退货 / ≤$15小额退款" }));
    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        services: {
          customerService: {
            businessPrompt: expect.stringContaining("3C 数码"),
            afterSaleRules: expect.stringContaining("签收 7 天内"),
            afterSaleDecisionModes: {
              cancellation: "AI_DECIDES",
              returnOrReplacement: "AI_DECIDES",
              refundOnly: "AI_DECIDES",
            },
          },
        },
      });
    });
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();

    // Step 2: Escalation triggers + always-on built-in inbox + optional external channel
    expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();
    expect(screen.getByText(/站内「客服 → 会话（转人工待处理）」&「售后审核」/)).toBeTruthy();
    expect(screen.getByText("默认生效")).toBeTruthy();

    // Uncheck one trigger and verify it updates prompt & proceeds
    fireEvent.click(screen.getByRole("checkbox", { name: "商品信息或物流异常无法核实时" }));
    fireEvent.click(screen.getByRole("button", { name: "仅用站内待处理，下一步" }));

    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    });

    // Step 3: Boosters & Product Knowledge
    fireEvent.click(screen.getByRole("checkbox", { name: /取件提醒/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /开启 AI 差评跟进/ }));
    fireEvent.click(screen.getByRole("button", { name: "保存并下一步：预览与开启" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        services: {
          customerService: expect.objectContaining({
            pickupReminderEnabled: true,
            deliveryFailureReminderEnabled: false,
            messageAutoTranslation: GQL.CustomerServiceMessageAutoTranslation.Escalated,
            reviewOptimization: {
              enabled: true,
              badReviewReachout: {
                enabled: true,
                mode: GQL.BadReviewFollowUpMode.Ai,
                stars: 3,
                recentDays: 14,
                maxAttempts: 3,
              },
            },
          }),
        },
      });
    });

    // Step 4: Preview, Summary & Turn On
    expect(screen.getByTestId("cs-wizard-step-4")).toBeTruthy();
    expect(screen.getByText("AI 模拟回复预览（只读）")).toBeTruthy();
    expect(screen.getByText("云端 24 小时自动回复（网页端与桌面端均可用）")).toBeTruthy();
    expect(screen.getByText(/随时可一键暂停 AI 客服/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "立即开启 AI 客服" }));

    await waitFor(() => {
      expect(setCustomerServiceEnabled).toHaveBeenCalledWith(true, "device-mac-1");
    });

    const snap = getOnboardingStateSnapshot();
    expect(snap.milestones.csQuickstartDone).toBe(true);
    expect(onCompleted).toHaveBeenCalledTimes(1);
    expect(onNotify).toHaveBeenCalledWith("AI 客服已成功开启！", "success");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("uses account-level setShopSettingDefault + followShopSettingDefault + ensureShopAiRunner when saving account-wide across multiple shops", async () => {
    installMockHost(["backendChannels"]);
    const shop1 = createMockShop({ id: "s1", shopName: "GlowLab US" });
    const shop2 = createMockShop({ id: "s2", shopName: "GlowLab UK" });
    mockEntityStore.shops = [shop1.shop, shop2.shop];
    const setDefault = vi.fn(async (_input: { group: GQL.ShopSettingGroup }) => {});
    const followDefault = vi.fn(async () => {});
    const ensureRunner = vi.fn(async () => "assigned");
    mockEntityStore.setShopSettingDefault = setDefault;
    mockEntityStore.followShopSettingDefault = followDefault;
    mockEntityStore.ensureShopAiRunner = ensureRunner;

    render(
      <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop1.shop} isDemo={false} />,
    );

    expect(screen.getByText(/多店时一次应用到全部 2 家跟随店铺/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();
    });

    expect(setDefault).toHaveBeenCalledWith({
      group: GQL.ShopSettingGroup.CsBusinessPrompt,
      csBusinessPrompt: expect.any(String),
    });
    // Refund and return is ONE write: the rules and the modes together.
    const afterSaleWrites = setDefault.mock.calls.filter(
      ([input]) => input.group === GQL.ShopSettingGroup.CsAfterSale,
    );
    expect(afterSaleWrites).toEqual([
      [{ group: GQL.ShopSettingGroup.CsAfterSale, csAfterSale: { rules: "", modes: ALL_HUMAN } }],
    ]);
    expect(setDefault).not.toHaveBeenCalledWith(
      expect.objectContaining({ group: "CS_AFTER_SALE_RULES" }),
    );
    expect(setDefault).not.toHaveBeenCalledWith(
      expect.objectContaining({ group: "CS_AI_AFTER_SALE_DECISIONS" }),
    );
    expect(followDefault).toHaveBeenCalledWith(GQL.ShopSettingGroup.CsBusinessPrompt, ["s1", "s2"]);
    expect(shop1.update).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "保存并下一步：增效与知识库" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "保存并下一步：预览与开启" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-4")).toBeTruthy();
    });

    expect(setDefault).toHaveBeenCalledWith({
      group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
      messageAutoTranslation: GQL.CustomerServiceMessageAutoTranslation.Escalated,
    });

    fireEvent.click(screen.getByRole("button", { name: "立即开启 AI 客服" }));
    await waitFor(() => {
      expect(setDefault).toHaveBeenCalledWith({
        group: GQL.ShopSettingGroup.CsAiEnabled,
        csAiEnabled: { enabled: true, releaseChatAssignment: false },
      });
    });
    expect(ensureRunner).toHaveBeenCalledWith("s1", "CUSTOMER_SERVICE");
    expect(ensureRunner).toHaveBeenCalledWith("s2", "CUSTOMER_SERVICE");
  });

  describe("refund and return (CS_AFTER_SALE) on step 1", () => {
    async function saveStep1(defaults: Record<string, unknown>, toggleSwitch: boolean) {
      installMockHost(["backendChannels"]);
      const shop1 = createMockShop({ id: "s1" });
      const shop2 = createMockShop({ id: "s2" });
      mockEntityStore.shops = [shop1.shop, shop2.shop];
      mockEntityStore.shopSettingDefaults = defaults;
      const setDefault = vi.fn(async (_input: { group: GQL.ShopSettingGroup; csAfterSale?: unknown }) => {});
      mockEntityStore.setShopSettingDefault = setDefault;
      mockEntityStore.followShopSettingDefault = vi.fn(async () => {});
      render(
        <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop1.shop} isDemo={false} />,
      );
      if (toggleSwitch) {
        fireEvent.click(screen.getByRole("checkbox", { name: /AI 是否可直接同意 \/ 拒绝退款退货/ }));
      }
      fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));
      await waitFor(() => {
        expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();
      });
      return setDefault.mock.calls
        .map(([input]) => input)
        .filter((input) => input.group === GQL.ShopSettingGroup.CsAfterSale);
    }

    const saved = (modes: AfterSaleModes) => ({
      revision: 2,
      value: { rules: "Approve unused returns within 7 days.", modes },
    });

    it("keeps a mixed setting untouched when the switch is not used, in the same single write as the rules", async () => {
      const writes = await saveStep1({ csAfterSale: saved(MIXED) }, false);
      expect(writes).toEqual([
        {
          group: GQL.ShopSettingGroup.CsAfterSale,
          csAfterSale: { rules: "Approve unused returns within 7 days.", modes: MIXED },
        },
      ]);
    });

    it("writes the AI deciding every kind when the switch is turned on", async () => {
      const writes = await saveStep1({ csAfterSale: saved(MIXED) }, true);
      expect(writes).toEqual([
        {
          group: GQL.ShopSettingGroup.CsAfterSale,
          csAfterSale: { rules: "Approve unused returns within 7 days.", modes: ALL_AI },
        },
      ]);
    });

    it("writes a person approving every kind when the switch is turned off", async () => {
      const writes = await saveStep1({ csAfterSale: saved(ALL_AI) }, true);
      expect(writes).toEqual([
        {
          group: GQL.ShopSettingGroup.CsAfterSale,
          csAfterSale: { rules: "Approve unused returns within 7 days.", modes: ALL_HUMAN },
        },
      ]);
    });
  });

  it("saves only to the selected shop when switched to '仅当前店铺'", async () => {
    const shop1 = createMockShop({ id: "s1", alias: "店铺 A" });
    const shop2 = createMockShop({ id: "s2", alias: "店铺 B" });
    mockEntityStore.shops = [shop1.shop, shop2.shop];
    const setDefault = vi.fn(async () => {});
    mockEntityStore.setShopSettingDefault = setDefault;

    render(
      <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop1.shop} isDemo={false} />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "仅当前店铺" }));
    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));

    await waitFor(() => {
      expect(shop1.update).toHaveBeenCalled();
    });
    expect(setDefault).not.toHaveBeenCalled();
  });

  it("restores initial Step 2 from consumeOnboardingWizardStep and saves pendingReturnWizard before opening channels", async () => {
    installMockHost(["backendChannels"]);
    const { shop } = createMockShop({ enabled: false });
    mockEntityStore.shops = [shop];
    const onOpenChannels = vi.fn();

    requestOnboardingWizard("cs", 2);

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        onOpenChannels={onOpenChannels}
      />,
    );

    expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "去连接微信 / 飞书" }));

    expect(onOpenChannels).toHaveBeenCalledTimes(1);
    expect(getOnboardingStateSnapshot().pendingReturnWizard).toEqual({
      target: "cs",
      step: 2,
      returnPath: "/commerce/customer-service/conversations",
    });
  });

  it("handles optional desktop local device binding inside Step 4 collapsible footnote", async () => {
    const { shop, bindCustomerServiceToDevice } = createMockShop({
      enabled: false,
      csDeviceId: "device-other-99",
    });
    mockEntityStore.shops = [];

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        initialStep={4}
        myDeviceId="device-mac-1"
      />,
    );

    expect(screen.getByTestId("cs-wizard-step-4")).toBeTruthy();
    const deviceToggle = screen.getByRole("button", { name: "桌面端本地设备绑定（可选）" });
    fireEvent.click(deviceToggle);

    expect(screen.getByText("已绑定其他电脑")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "切换到当前电脑" }));
    expect(screen.getByTestId("cs-device-conflict-box")).toBeTruthy();
    expect(bindCustomerServiceToDevice).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "确认切换" }));
    await waitFor(() => {
      expect(bindCustomerServiceToDevice).toHaveBeenCalledWith("device-mac-1");
    });
  });

  it("enables CS via backend runner on web host without calling device-gated setCustomerServiceEnabled", async () => {
    installMockHost([]);
    const { shop, setCustomerServiceEnabled, enableCustomerServiceOnBackend } = createMockShop({
      enabled: false,
      businessPrompt: "已有店规内容",
    });
    mockEntityStore.shops = [shop];

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        initialStep={4}
      />,
    );

    expect(screen.queryByRole("button", { name: "桌面端本地设备绑定（可选）" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "立即开启 AI 客服" }));

    await waitFor(() => {
      expect(enableCustomerServiceOnBackend).toHaveBeenCalledTimes(1);
    });
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();
  });

  it("renders escalation channel/recipient selectors in Step 2 and opens Product Knowledge in Step 3", async () => {
    const { shop } = createMockShop({
      enabled: false,
      escalationChannelId: "feishu:acc-1",
      escalationRecipientId: "ou_123",
    });
    mockEntityStore.shops = [shop];
    mockEscalation.draftEscalationChannel = "feishu:acc-1";
    mockEscalation.draftEscalationRecipient = "ou_123";
    mockEscalation.escalationChannelSelectOptions = [
      { value: "", label: "无" },
      { value: "feishu:acc-1", label: "飞书 - 运营群" },
    ];
    mockEscalation.escalationRecipientOptions = [{ value: "ou_123", label: "店长小王 (ou_123)" }];

    const onClose = vi.fn();

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        shop={shop}
        isDemo={false}
        initialStep={2}
      />,
    );

    expect(screen.getByText("已绑定推送渠道")).toBeTruthy();
    expect(screen.getByText("通知渠道账号")).toBeTruthy();
    expect(screen.getByText("接收人 / 通知对象")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "保存并下一步：增效与知识库" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "打开知识库" }));
    expect(getOnboardingStateSnapshot().pendingReturnWizard).toEqual({
      target: "cs",
      step: 3,
      returnPath: "/commerce/customer-service/conversations",
    });
    expect(openPanelRouteMock).toHaveBeenCalledWith("/commerce/product-knowledge");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows honest no-shop notice in Demo Mode and links to connect real store", () => {
    setDemoModeActive(true);
    setFirstRunModalDismissed(true);
    const onClose = vi.fn();

    render(<CustomerServiceQuickstartWizard isOpen onClose={onClose} shop={null} isDemo />);

    expect(screen.getByTestId("cs-wizard-no-shop")).toBeTruthy();
    expect(screen.getByText("尚未连接真实 TikTok 店铺")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "去连接真实店铺" }));

    const snap = getOnboardingStateSnapshot();
    expect(snap.demoModeActive).toBe(false);
    expect(snap.firstRunModalDismissed).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("highlights strictly one configuration at a time sequentially across all 4 steps and explains where to edit & tune advanced settings in Step 4", async () => {
    const { shop } = createMockShop({ enabled: false });
    mockEntityStore.shops = [shop];
    const onOpenSettings = vi.fn();
    const onClose = vi.fn();

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        onOpenSettings={onOpenSettings}
        shop={shop}
        isDemo={false}
      />,
    );

    const expectOnlyOneActiveFocus = (el: HTMLElement) => {
      const activeNodes = document.querySelectorAll('[data-guided-focus="active"]');
      expect(activeNodes).toHaveLength(1);
      expect(el.closest('[data-guided-focus="active"]')).toBe(activeNodes[0]);
    };

    // Step 1: walks 1/6 -> 2/6 -> 3/6 -> 4/6 -> 5/6 -> 6/6 -> Save & Next (strictly one highlight at a time)
    expectOnlyOneActiveFocus(screen.getByRole("radiogroup", { name: "应用范围" }));
    expect(screen.getByTestId("guided-coach-card").textContent).toContain("1 / 6");

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("radiogroup", { name: "店铺主营类目" }));
    expect(screen.getByTestId("guided-coach-card").textContent).toContain("2 / 6");

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(
      screen.getByRole("radiogroup", { name: "AI 可自行答应的退款 / 补偿额度" }),
    );

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("checkbox", { name: /买家反馈破损/ }));

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByLabelText("业务提示词（回复规则与语气）"));

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(
      screen.getByRole("checkbox", { name: /AI 是否可直接同意 \/ 拒绝退款退货/ }),
    );

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("button", { name: "保存规则并下一步" }));

    // Step 2: 1/2 triggers -> 2/2 destination -> footer button
    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();
    });
    expectOnlyOneActiveFocus(
      screen.getByRole("checkbox", { name: "超出补偿上限或售后规则金额时" }),
    );
    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByText("通知发到哪里"));
    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("button", { name: "仅用站内待处理，下一步" }));

    // Step 3: 1/4 logistics -> skip immediately highlights footer button
    fireEvent.click(screen.getByRole("button", { name: "仅用站内待处理，下一步" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    });
    expectOnlyOneActiveFocus(screen.getByRole("checkbox", { name: /取件提醒/ }));
    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("checkbox", { name: /开启 AI 差评跟进/ }));
    fireEvent.click(screen.getByTestId("guided-coach-skip"));
    expectOnlyOneActiveFocus(screen.getByRole("button", { name: "保存并下一步：预览与开启" }));

    // Step 4: 1/1 preview -> Activate CTA directly (post-setup link wall removed)
    fireEvent.click(screen.getByRole("button", { name: "保存并下一步：预览与开启" }));
    await waitFor(() => {
      expect(screen.getByTestId("cs-wizard-step-4")).toBeTruthy();
    });
    expectOnlyOneActiveFocus(screen.getByText("AI 模拟回复预览（只读）"));
    expect(screen.queryByTestId("cs-wizard-post-setup-guide")).toBeNull();

    fireEvent.click(screen.getByTestId("guided-coach-next"));
    expectOnlyOneActiveFocus(screen.getByRole("button", { name: "立即开启 AI 客服" }));

    fireEvent.click(screen.getByRole("button", { name: "前往「客服 → 客服规则」" }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  function renderEscalationStep() {
    const { shop } = createMockShop({ enabled: false });
    mockEntityStore.shops = [shop];
    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        initialStep={2}
      />,
    );
  }

  it("offers no channels to a web account that has none", () => {
    installMockHost([]);
    renderEscalationStep();

    expect(screen.getByText(/站内「客服 → 会话（转人工待处理）」&「售后审核」/)).toBeTruthy();
    expect(screen.queryByText("可选绑定：微信 / 飞书实时推送")).toBeNull();
    expect(screen.queryByRole("button", { name: "刷新渠道状态" })).toBeNull();
    expect(screen.queryByRole("button", { name: "去连接微信 / 飞书" })).toBeNull();
  });

  it("reads the channels again from the refresh button", () => {
    installMockHost(["backendChannels"]);
    renderEscalationStep();

    fireEvent.click(screen.getByRole("button", { name: "刷新渠道状态" }));
    expect(mockEscalation.refreshChannels).toHaveBeenCalledTimes(1);
  });

  it("waits for the channels instead of saying none are connected", () => {
    installMockHost(["backendChannels"]);
    mockEscalation.loadingChannels = true;
    renderEscalationStep();

    expect(screen.queryByText("暂未检测到已连接的微信 / 飞书渠道")).toBeNull();
  });

  it("says who to ask when the chosen account has nobody to send to", () => {
    installMockHost(["backendChannels"]);
    mockEscalation.draftEscalationChannel = "feishu:cli_1";
    mockEscalation.escalationChannelSelectOptions = [
      { value: "feishu:cli_1", label: "飞书 - 运营" },
    ];
    mockEscalation.noRecipients = true;
    renderEscalationStep();

    expect(screen.getByText(panelI18n.t("backendChannels.picker.noRecipients"))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "刷新渠道状态" }));
    expect(mockEscalation.refreshChannels).toHaveBeenCalledTimes(1);
  });
  describe("plan-gated boosters in Step 3", () => {
    const FREE_PLAN = {
      DELIVERY_REMINDER: { state: "missing", currentFeatureGroup: "STARTER", requiredFeatureGroup: "GROWTH" },
      BAD_REVIEW_FOLLOW_UP: { state: "missing", currentFeatureGroup: "STARTER", requiredFeatureGroup: "BUSINESS" },
    } as const;
    const switchOf = (name: RegExp) => screen.getByRole("checkbox", { name }) as HTMLInputElement;

    it("locks the switches the plan does not include and says which plan they need", () => {
      planAccess.missing = { ...FREE_PLAN };
      const { shop } = createMockShop();
      mockEntityStore.shops = [shop];
      render(
        <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop} isDemo={false} initialStep={3} />,
      );
      expect(switchOf(/^取件提醒/).disabled).toBe(true);
      expect(switchOf(/^派送失败提醒/).disabled).toBe(true);
      expect(screen.getByText("成长版及以上套餐可用。")).toBeTruthy();
      expect(screen.getByText("商业版及以上套餐可用。")).toBeTruthy();
      expect(screen.getAllByRole("button", { name: "查看套餐" })).toHaveLength(2);
      expect(screen.queryByText("已暂停")).toBeNull();
    });

    it("keeps a switch that is already on clickable and marks it paused", () => {
      planAccess.missing = { ...FREE_PLAN };
      const { shop } = createMockShop({ pickupReminderEnabled: true });
      mockEntityStore.shops = [shop];
      render(
        <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop} isDemo={false} initialStep={3} />,
      );
      expect(switchOf(/^取件提醒/).disabled).toBe(false);
      expect(switchOf(/^取件提醒/).checked).toBe(true);
      expect(switchOf(/^派送失败提醒/).disabled).toBe(true);
      expect(screen.getAllByText("已暂停")).toHaveLength(1);
    });

    it("offers every switch to a plan that includes the features", () => {
      const { shop } = createMockShop();
      mockEntityStore.shops = [shop];
      render(
        <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop} isDemo={false} initialStep={3} />,
      );
      expect(switchOf(/^取件提醒/).disabled).toBe(false);
      expect(screen.queryByText(/及以上套餐可用/)).toBeNull();
    });

    it("shows the plan notice when the save is refused for the plan, on a single shop too", async () => {
      const { shop, update } = createMockShop({ pickupReminderEnabled: true });
      update.mockRejectedValue({
        graphQLErrors: [
          {
            message: "Upgrade required",
            extensions: {
              upgradeRequired: true,
              resource: "DELIVERY_REMINDER",
              resourceType: "planFeature",
              currentFeatureGroup: "STARTER",
              requiredFeatureGroup: "GROWTH",
            },
          },
        ],
      });
      mockEntityStore.shops = [shop];
      render(
        <CustomerServiceQuickstartWizard isOpen onClose={vi.fn()} shop={shop} isDemo={false} initialStep={3} />,
      );
      fireEvent.click(screen.getByRole("button", { name: "保存并下一步：预览与开启" }));
      expect(await screen.findByText("当前套餐不包含此功能")).toBeTruthy();
      expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    });
  });

});
