import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalBannerStack } from "./GlobalBannerStack.js";

const mocks = vi.hoisted(() => ({
  capabilities: new Set<string>(),
  showToast: vi.fn(),
  shopsGetter: vi.fn(),
  channelAccountsGetter: vi.fn(),
  entityStore: {
    currentUser: { userId: "u-1" } as { userId: string } | null,
    authBootstrap: { status: "ready" },
    providerKeys: [] as Array<{ isDefault?: boolean }>,
    billingOverview: null,
    refreshAccountLlmBilling: vi.fn(async () => {}),
  },
  runtimeStatus: {
    deviceId: "device-1",
    appSettings: { privacyMode: false },
    cloudTools: { state: "ready" },
    openClawConnector: { startupFailure: "" },
    csBridge: { state: "connected", reconnectAttempt: 0 },
  },
}));

Object.defineProperty(mocks.entityStore, "shops", {
  configurable: true,
  enumerable: true,
  get: () => mocks.shopsGetter(),
});

Object.defineProperty(mocks.entityStore, "channelAccounts", {
  configurable: true,
  enumerable: true,
  get: () => mocks.channelAccountsGetter(),
});

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) =>
      opts ? `${key}:${JSON.stringify(opts)}` : key,
  }),
}));

vi.mock("../../host/index.js", () => ({
  hostSupports: (...required: string[]) => required.every((cap) => mocks.capabilities.has(cap)),
  getHost: () => ({
    events: { subscribe: () => () => {} },
    auth: { getSession: async () => ({ accountSwitch: null }) },
  }),
}));

vi.mock("../Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.entityStore,
}));

vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => mocks.runtimeStatus,
}));

vi.mock("./AccountSwitchBanner.js", () => ({
  AccountSwitchBanner: () => null,
}));

vi.mock("./CloudLlmQuotaBanner.js", () => ({
  CloudLlmQuotaBanner: () => null,
}));

vi.mock("./PlanPausedFeaturesBanner.js", () => ({
  PlanPausedFeaturesBanner: () => null,
}));

vi.mock("./UpdateBanner.js", () => ({
  UpdateBanner: () => null,
}));

vi.mock("./AffiliateBdDeviceBanner.js", () => ({
  AffiliateBdDeviceBanner: () => null,
}));

vi.mock("../closeout/DeprecatedDesktopBanner.js", () => ({
  DeprecatedDesktopBanner: () => null,
}));

describe("GlobalBannerStack", () => {
  beforeEach(() => {
    mocks.capabilities = new Set();
    mocks.showToast.mockReset();
    mocks.shopsGetter.mockReset().mockReturnValue([]);
    mocks.channelAccountsGetter.mockReset().mockReturnValue([]);
    mocks.entityStore.currentUser = { userId: "u-1" };
    mocks.entityStore.authBootstrap = { status: "ready" };
    mocks.entityStore.providerKeys = [];
    mocks.runtimeStatus.deviceId = "device-1";
    mocks.runtimeStatus.cloudTools = { state: "ready" };
    mocks.runtimeStatus.openClawConnector = { startupFailure: "" };
    mocks.runtimeStatus.csBridge = { state: "connected", reconnectAttempt: 0 };
  });

  afterEach(cleanup);

  it("never scans shops or channelAccounts when localGateway and csBridge are unsupported", () => {
    mocks.capabilities = new Set(["backendChat"]);

    render(<GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />);

    expect(mocks.shopsGetter).not.toHaveBeenCalled();
    expect(mocks.channelAccountsGetter).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("does not scan channelAccounts when csBridge is unsupported even if localGateway is supported", () => {
    mocks.capabilities = new Set(["localGateway"]);
    mocks.shopsGetter.mockReturnValue([{ id: "shop-1" }]);
    mocks.runtimeStatus.openClawConnector = { startupFailure: "port 18789 in use" };

    render(<GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />);

    expect(mocks.channelAccountsGetter).not.toHaveBeenCalled();
    expect(screen.getByText("ecommerce.llmUnavailableTitle")).toBeTruthy();
    expect(screen.getByText("common.gatewayStartupFailedTitle")).toBeTruthy();
    expect(screen.getByText("port 18789 in use")).toBeTruthy();
  });

  it("renders CS bridge and routing banners when csBridge is supported", () => {
    mocks.capabilities = new Set(["localGateway", "csBridge"]);
    mocks.entityStore.providerKeys = [{ isDefault: true }];
    mocks.runtimeStatus.csBridge = { state: "reconnecting", reconnectAttempt: 2 };
    const channelAccounts = [{ id: "acc-1" }];
    mocks.channelAccountsGetter.mockReturnValue(channelAccounts);
    const getCustomerServiceRoutingIssue = vi.fn(() => "invalid_channel" as const);
    mocks.shopsGetter.mockReturnValue([
      {
        id: "shop-1",
        shopName: "Brightloom",
        alias: "",
        platformShopId: "p-1",
        services: { customerService: { assembledPrompt: "prompt" } },
        handlesCustomerServiceOnDevice: (deviceId: string) => deviceId === "device-1",
        getCustomerServiceRoutingIssue,
      },
    ]);

    render(<GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />);

    expect(mocks.shopsGetter).toHaveBeenCalled();
    expect(mocks.channelAccountsGetter).toHaveBeenCalled();
    expect(getCustomerServiceRoutingIssue).toHaveBeenCalledWith({
      currentDeviceId: "device-1",
      channelAccounts,
    });
    expect(
      screen.getByText('ecommerce.shopDrawer.aiCS.bridgeReconnecting:{"attempt":2}'),
    ).toBeTruthy();
    expect(screen.getByText("ecommerce.customerServiceRoutingUnavailableTitle")).toBeTruthy();
    expect(screen.getByText("Brightloom")).toBeTruthy();
    expect(screen.getByText("ecommerce.customerServiceRoutingIssue_invalid_channel")).toBeTruthy();
  });

  it("suppresses CS bridge banner when localGateway has a startup failure", () => {
    mocks.capabilities = new Set(["localGateway", "csBridge"]);
    mocks.entityStore.providerKeys = [{ isDefault: true }];
    mocks.runtimeStatus.openClawConnector = { startupFailure: "SQLite locked" };
    mocks.runtimeStatus.csBridge = { state: "disconnected", reconnectAttempt: 0 };
    mocks.shopsGetter.mockReturnValue([
      {
        id: "shop-1",
        shopName: "Brightloom",
        alias: "",
        platformShopId: "p-1",
        services: { customerService: { assembledPrompt: "prompt" } },
        handlesCustomerServiceOnDevice: () => true,
        getCustomerServiceRoutingIssue: () => null,
      },
    ]);

    render(<GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />);

    expect(screen.getByText("SQLite locked")).toBeTruthy();
    expect(screen.queryByText("ecommerce.shopDrawer.aiCS.bridgeDisconnected")).toBeNull();
  });
});
