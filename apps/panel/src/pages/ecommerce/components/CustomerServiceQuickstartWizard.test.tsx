// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter, type HostCapability } from "../../../host/index.js";
import panelI18n from "../../../i18n/index.js";
import {
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
  setDemoModeActive,
  setFirstRunModalDismissed,
} from "../../../lib/onboarding-state.js";
import {
  CsRuleTemplateBuilder,
  synthesizeBusinessPrompt,
} from "../../../components/ecommerce/CsRuleTemplateBuilder.js";
import { AiCustomerServiceTab } from "./AiCustomerServiceTab.js";
import {
  CustomerServiceQuickstartWizard,
  type QuickstartShopHandle,
} from "./CustomerServiceQuickstartWizard.js";

const mockEntityStore = {
  shops: [] as QuickstartShopHandle[],
  allRunProfiles: [
    {
      id: "CS_STANDARD",
      name: "CS_STANDARD",
      userId: "",
      selectedToolIds: ["ecom_get_order", "ecom_get_logistics"],
    },
    {
      id: "CS_CUSTOM",
      name: "高阶售后方案",
      userId: "user-1",
      selectedToolIds: ["ecom_get_order", "ecom_get_logistics", "ecom_issue_coupon"],
    },
  ],
  availableTools: [
    { id: "ecom_get_order", category: "orders", displayName: "Query Order" },
    { id: "ecom_get_logistics", category: "logistics", displayName: "Track Logistics" },
    { id: "ecom_issue_coupon", category: "marketing", displayName: "Issue Coupon" },
  ],
  channelAccounts: [] as Array<Record<string, unknown>>,
  billingOverview: null as null | { shops: Array<{ shopId: string; customerService: null }> },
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
  handleDraftEscalationChannelChange: vi.fn(async (_value: string) => {}),
  handleEscalationRecipientChange: vi.fn(async (_value: string) => {}),
};

vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockEntityStore,
}));

vi.mock("../hooks/useDeviceBinding.js", () => ({
  useDeviceBinding: () => mockDeviceBinding,
}));

vi.mock("../hooks/useEscalation.js", () => ({
  useEscalation: () => mockEscalation,
}));

vi.mock("../../../components/billing/CustomerServiceBillingCta.js", () => ({
  CustomerServiceBillingCta: () => <div data-testid="mock-billing-cta" />,
}));
vi.mock("./PickupReminderSettings.js", () => ({
  PickupReminderSettings: () => null,
}));
vi.mock("./DeliveryFailureReminderSettings.js", () => ({
  DeliveryFailureReminderSettings: () => null,
}));
vi.mock("./MessageAutoTranslationSettings.js", () => ({
  MessageAutoTranslationSettings: () => null,
}));
vi.mock("./UnpaidOrderReachoutSettings.js", () => ({
  UnpaidOrderReachoutSettings: () => null,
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
  runProfileId?: string | null;
  businessPrompt?: string | null;
  escalationChannelId?: string | null;
  escalationRecipientId?: string | null;
}) {
  const state = {
    enabled: overrides?.enabled ?? false,
    csDeviceId: overrides?.csDeviceId ?? null,
    runProfileId: overrides?.runProfileId ?? null,
    businessPrompt: overrides?.businessPrompt ?? null,
    escalationChannelId: overrides?.escalationChannelId ?? null,
    escalationRecipientId: overrides?.escalationRecipientId ?? null,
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
      if (cs.runProfileId !== undefined) state.runProfileId = cs.runProfileId;
      if (cs.businessPrompt !== undefined) state.businessPrompt = cs.businessPrompt;
      if (cs.escalationChannelId !== undefined) state.escalationChannelId = cs.escalationChannelId;
      if (cs.escalationRecipientId !== undefined) {
        state.escalationRecipientId = cs.escalationRecipientId;
      }
    }
    return {};
  });

  const shop: QuickstartShopHandle = {
    id: overrides?.id ?? "shop-real-1",
    shopName: overrides?.shopName ?? "Brightloom US",
    alias: overrides?.alias ?? "Brightloom 美区店",
    region: "US",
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

describe("CsRuleTemplateBuilder & AiCustomerServiceTab integration", () => {
  beforeEach(async () => {
    await panelI18n.changeLanguage("zh");
    installMockHost(["channels", "csBridge"]);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("synthesizes structured Chinese rules reflecting category and 3 redlines", () => {
    const prompt = synthesizeBusinessPrompt({
      categoryLabel: "美妆个护",
      refundCap: "upTo15",
      askPhotosFirst: true,
      freezeOnThreat: true,
    });
    expect(prompt).toContain("美妆个护");
    expect(prompt).toContain("≤ $15");
    expect(prompt).toContain("照片");
    expect(prompt).toContain("1 星差评威胁");
  });

  it("embeds CsRuleTemplateBuilder collapsed in AiCustomerServiceTab and applies template on demand", () => {
    const { shop } = createMockShop({ businessPrompt: "已有自定义店规" });
    const onEditBusinessPrompt = vi.fn();

    render(
      <AiCustomerServiceTab
        shop={shop as any}
        editBusinessPrompt="已有自定义店规"
        onEditBusinessPrompt={onEditBusinessPrompt}
        savingSettings={false}
        onSaveBusinessPrompt={vi.fn()}
        selectedRunProfileId=""
        runProfileOptions={[]}
        selectedRunProfile={null}
        savingRunProfile={false}
        onRunProfileChange={vi.fn()}
        draftUnpaidReachoutEnabled={false}
        draftUnpaidReachoutStages={[]}
        draftUnpaidExperimentEnabled={false}
        draftUnpaidHoldoutPercent="5"
        onToggleUnpaidReachoutEnabled={vi.fn()}
        onDraftUnpaidReachoutStagesChange={vi.fn()}
        onDraftUnpaidExperimentEnabledChange={vi.fn()}
        onDraftUnpaidHoldoutPercentChange={vi.fn()}
        draftReviewOptimizationEnabled={false}
        draftBadReviewReachoutEnabled={false}
        draftBadReviewReachoutMode={GQL.BadReviewFollowUpMode.Ai}
        draftBadReviewReachoutStars="3"
        draftBadReviewReachoutRecentDays="7"
        draftBadReviewReachoutMaxAttempts="3"
        savingReviewOptimizationSettings={false}
        onToggleReviewOptimizationEnabled={vi.fn()}
        onToggleBadReviewReachoutEnabled={vi.fn()}
        onDraftBadReviewReachoutModeChange={vi.fn()}
        onDraftBadReviewReachoutStarsChange={vi.fn()}
        onDraftBadReviewReachoutRecentDaysChange={vi.fn()}
        onDraftBadReviewReachoutMaxAttemptsChange={vi.fn()}
        onSaveReviewOptimizationSettings={vi.fn()}
        savingEscalation={false}
        draftEscalationChannel=""
        draftEscalationRecipient=""
        escalationChannelSelectOptions={[{ value: "", label: "无" }]}
        escalationRecipientOptions={[]}
        onDraftEscalationChannelChange={vi.fn()}
        onEscalationRecipientChange={vi.fn()}
        myDeviceId="device-mac-1"
        togglingBindShopId={null}
        onBindDevice={vi.fn()}
        onUnbindDevice={vi.fn()}
      />,
    );

    // Collapsed by default in Settings drawer so it does not clutter the form
    expect(screen.getByText("快速规则生成器")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "3C 数码" })).toBeNull();

    // Expand, pick options, and explicitly click Apply Template
    fireEvent.click(screen.getByRole("button", { name: "展开规则生成器" }));
    fireEvent.click(screen.getByRole("button", { name: "3C 数码" }));
    fireEvent.click(screen.getByRole("radio", { name: "≤ $30" }));
    // Manual mode does not overwrite existing prompt until Apply is clicked
    expect(onEditBusinessPrompt).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "套用模板到店规" }));
    expect(onEditBusinessPrompt).toHaveBeenCalledWith(expect.stringContaining("3C 数码"));
    expect(onEditBusinessPrompt).toHaveBeenCalledWith(expect.stringContaining("≤ $30"));
  });

  it("supports immediate mode in CsRuleTemplateBuilder", () => {
    const onApplyPrompt = vi.fn();
    render(<CsRuleTemplateBuilder applyMode="immediate" onApplyPrompt={onApplyPrompt} />);
    fireEvent.click(screen.getByRole("button", { name: "美妆个护" }));
    expect(onApplyPrompt).toHaveBeenCalledWith(
      expect.stringContaining("美妆个护"),
      expect.objectContaining({ category: "beauty" }),
    );
  });
});

describe("CustomerServiceQuickstartWizard (4-step real deployment)", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await panelI18n.changeLanguage("zh");
    installMockHost(["channels", "csBridge"]);
    mockEntityStore.shops = [];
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
    mockEscalation.handleDraftEscalationChannelChange = vi.fn(async () => {});
    mockEscalation.handleEscalationRecipientChange = vi.fn(async () => {});
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("does NOT auto-enable CS in Step 1, supports device binding + conflict + run profile, and activates only in Step 4", async () => {
    const { shop, setCustomerServiceEnabled, update } = createMockShop({
      enabled: false,
      csDeviceId: null,
      runProfileId: "CS_STANDARD",
    });
    mockEntityStore.shops = [shop];
    mockDeviceBinding.handleBindDevice = vi.fn(async (shopId: string) => {
      if (shopId === shop.id) {
        await shop.bindCustomerServiceToDevice?.("device-mac-1");
      }
    });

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

    // Step 1: CS must NOT be enabled on open
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();
    expect(screen.getByTestId("cs-wizard-step-1")).toBeTruthy();
    expect(screen.getByText("可用工具（2 项）")).toBeTruthy();

    // Bind current desktop device
    fireEvent.click(screen.getByRole("button", { name: "绑定当前电脑" }));
    await waitFor(() => {
      expect(mockDeviceBinding.handleBindDevice).toHaveBeenCalledWith("shop-real-1");
    });

    // Advance to Step 2
    fireEvent.click(screen.getByRole("button", { name: "下一步：设置客服规则" }));
    expect(screen.getByTestId("cs-wizard-step-2")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "3C 数码" }));
    fireEvent.click(screen.getByRole("radio", { name: "≤ $15" }));
    const promptInput = screen.getByLabelText(
      "本店客服规则内容（直接保存至店铺）",
    ) as HTMLTextAreaElement;
    expect(promptInput.value).toContain("3C 数码");
    expect(promptInput.value).toContain("≤ $15");

    fireEvent.change(promptInput, { target: { value: `${promptInput.value}\n补充：保修一年。` } });
    fireEvent.click(screen.getByRole("button", { name: "保存规则并下一步" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        services: {
          customerService: {
            businessPrompt: expect.stringContaining("补充：保修一年。"),
          },
        },
      });
    });
    // Still NOT enabled yet!
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();

    // Step 3: no channels connected -> skip for now
    expect(screen.getByTestId("cs-wizard-step-3")).toBeTruthy();
    expect(screen.getByText("暂未检测到已连接的飞书 / 微信渠道")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "暂不绑定，直接下一步" }));

    // Step 4: Pre-flight checklist + Activate CTA
    expect(screen.getByTestId("cs-wizard-step-4")).toBeTruthy();
    expect(screen.getByText("已连接：Brightloom 美区店")).toBeTruthy();
    expect(screen.getByText("已绑定当前电脑")).toBeTruthy();
    expect(screen.getByText(/已保存店规/)).toBeTruthy();
    expect(screen.getByText("已跳过（可在「已升级」列表处理，随时补配）")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "立即开启 AI 客服" }));

    await waitFor(() => {
      expect(setCustomerServiceEnabled).toHaveBeenCalledWith(true, "device-mac-1");
    });

    const snap = getOnboardingStateSnapshot();
    expect(snap.milestones.csQuickstartDone).toBe(true);
    expect(snap.csConfiguredSummary).toMatchObject({
      enabled: true,
      category: "electronics",
      refundCap: "upTo15",
    });
    expect(snap.csConfiguredSummary?.launchMode).toBeUndefined();
    expect(onCompleted).toHaveBeenCalledTimes(1);
    expect(onNotify).toHaveBeenCalledWith("已为本店开启 AI 客服！", "success");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("handles device conflict confirmation when shop is bound to another device", async () => {
    const { shop, bindCustomerServiceToDevice } = createMockShop({
      enabled: false,
      csDeviceId: "device-other-99",
    });
    mockEntityStore.shops = []; // Exercise fallback conflict handling with propMyDeviceId

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
        myDeviceId="device-mac-1"
      />,
    );

    expect(screen.getByText("已绑定其他电脑")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "切换到当前电脑" }));
    expect(screen.getByTestId("cs-device-conflict-box")).toBeTruthy();
    expect(bindCustomerServiceToDevice).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "确认切换" }));
    await waitFor(() => {
      expect(bindCustomerServiceToDevice).toHaveBeenCalledWith("device-mac-1");
    });
  });

  it("degrades gracefully when desktop bridge (csBridge) is unavailable", () => {
    installMockHost([]);
    const { shop } = createMockShop({ enabled: false });
    mockEntityStore.shops = [shop];

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
      />,
    );

    expect(
      screen.getByText(
        "网页端可直接完成配置；如需电脑后台自动回消息，后续打开桌面端即可。",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "绑定当前电脑" })).toBeNull();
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
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "4. 检查并开启" }));
    fireEvent.click(screen.getByRole("button", { name: "立即开启 AI 客服" }));

    await waitFor(() => {
      expect(enableCustomerServiceOnBackend).toHaveBeenCalledTimes(1);
    });
    expect(setCustomerServiceEnabled).not.toHaveBeenCalled();
  });

  it("renders real escalation channel/recipient selectors in Step 3 when channels are connected", () => {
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
    mockEscalation.escalationRecipientOptions = [
      { value: "ou_123", label: "店长小王 (ou_123)" },
    ];

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={vi.fn()}
        shop={shop}
        isDemo={false}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "3. 人工通知" }));
    expect(screen.getByText("已配置人工通知")).toBeTruthy();
    expect(screen.getByText("通知渠道账号")).toBeTruthy();
    expect(screen.getByText("接收人 / 通知对象")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "下一步：检查并开启" }));
    expect(screen.getByText("已配置：feishu:acc-1 → ou_123")).toBeTruthy();
  });

  it("shows honest no-shop notice in Demo Mode and links to connect real store", () => {
    setDemoModeActive(true);
    setFirstRunModalDismissed(true);
    const onClose = vi.fn();

    render(
      <CustomerServiceQuickstartWizard
        isOpen
        onClose={onClose}
        shop={null}
        isDemo
      />,
    );

    expect(screen.getByTestId("cs-wizard-no-shop")).toBeTruthy();
    expect(screen.getByText("尚未连接真实 TikTok 店铺")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "去连接真实店铺" }));

    const snap = getOnboardingStateSnapshot();
    expect(snap.demoModeActive).toBe(false);
    expect(snap.firstRunModalDismissed).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
