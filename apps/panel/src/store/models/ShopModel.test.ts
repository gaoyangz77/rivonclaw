import { types } from "mobx-state-tree";
import { describe, expect, it, vi } from "vitest";
import { ShopModel } from "./ShopModel.js";
import { print } from "graphql";

function createShop(input?: {
  customerServiceEnabled?: boolean;
  customerServiceDeviceId?: string | null;
  affiliateServiceEnabled?: boolean;
  affiliateServiceDeviceId?: string | null;
  affiliateMinExpectedSalesUnits?: number;
  customerServiceExecutor?: string;
  affiliateExecutor?: string;
}) {
  const mutate = vi.fn().mockResolvedValue({
    data: { updateShop: { id: "shop-1" } },
  });
  const shop = ShopModel.create(
    {
      id: "shop-1",
      platform: "TIKTOK_SHOP",
      platformShopId: "platform-shop-1",
      shopName: "Test Shop",
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      services: {
        customerService: {
          enabled: input?.customerServiceEnabled ?? false,
          csDeviceId: input?.customerServiceDeviceId ?? null,
          executor: input?.customerServiceExecutor ?? null,
        },
        affiliateService: {
          enabled: input?.affiliateServiceEnabled ?? false,
          deviceId: input?.affiliateServiceDeviceId ?? null,
          executor: input?.affiliateExecutor ?? null,
          decisionThresholds:
            typeof input?.affiliateMinExpectedSalesUnits === "number"
              ? { minExpectedSalesUnits: input.affiliateMinExpectedSalesUnits }
              : null,
        },
      },
    },
    { apolloClient: { mutate } },
  );
  return { mutate, shop };
}

function updateInput(mutate: ReturnType<typeof vi.fn>): unknown {
  return mutate.mock.calls[0]?.[0]?.variables?.input;
}

describe("ShopModel service lifecycle actions", () => {
  it("explicitly masks alias edits so an empty alias clears only that field", async () => {
    const { mutate, shop } = createShop();
    mutate.mockResolvedValueOnce({ data: { ecommerceUpdateShop: { shopId: "shop-1", message: "success" } } });
    await shop.updateAlias("");
    const request = mutate.mock.calls[0][0];
    expect(request.variables).toEqual({ shopId: "shop-1", alias: "" });
    expect(print(request.mutation)).toContain('updateMask: ["alias"]');
  });

  it("binds customer service to the current device when enabling an unbound shop", async () => {
    const { mutate, shop } = createShop();

    await shop.setCustomerServiceEnabled(true, " device-1 ");

    expect(updateInput(mutate)).toEqual({
      services: {
        customerService: {
          enabled: true,
          csDeviceId: "device-1",
        },
      },
    });
  });

  it("preserves an existing customer-service device when enabling", async () => {
    const { mutate, shop } = createShop({ customerServiceDeviceId: "device-2" });

    await shop.setCustomerServiceEnabled(true, "device-1");

    expect(updateInput(mutate)).toEqual({
      services: { customerService: { enabled: true } },
    });
  });

  it("preserves the customer-service device when disabling", async () => {
    const { mutate, shop } = createShop({
      customerServiceEnabled: true,
      customerServiceDeviceId: "device-1",
    });

    await shop.setCustomerServiceEnabled(false, null);

    expect(updateInput(mutate)).toEqual({
      services: { customerService: { enabled: false } },
    });
  });

  it("binds affiliate service and supplies its defaults when enabling", async () => {
    const { mutate, shop } = createShop();

    await shop.setAffiliateServiceEnabled(true, "device-1");

    expect(updateInput(mutate)).toEqual({
      services: {
        affiliateService: {
          enabled: true,
          deviceId: "device-1",
          decisionThresholds: { minExpectedSalesUnits: 1 },
        },
      },
    });
  });

  it("preserves existing affiliate device and threshold when enabling", async () => {
    const { mutate, shop } = createShop({
      affiliateServiceDeviceId: "device-2",
      affiliateMinExpectedSalesUnits: 25,
    });

    await shop.setAffiliateServiceEnabled(true, "device-1");

    expect(updateInput(mutate)).toEqual({
      services: { affiliateService: { enabled: true } },
    });
  });

  it("keeps a deliberate zero threshold instead of reseeding the default", async () => {
    const { mutate, shop } = createShop({
      affiliateServiceDeviceId: "device-2",
      affiliateMinExpectedSalesUnits: 0,
    });

    await shop.setAffiliateServiceEnabled(true, "device-1");

    expect(updateInput(mutate)).toEqual({
      services: { affiliateService: { enabled: true } },
    });
  });

  it("does not seed a threshold when disabling affiliate service", async () => {
    const { mutate, shop } = createShop({
      affiliateServiceEnabled: true,
      affiliateServiceDeviceId: "device-1",
    });

    await shop.setAffiliateServiceEnabled(false, "device-1");

    expect(updateInput(mutate)).toEqual({
      services: { affiliateService: { enabled: false } },
    });
  });

  it("does not enable an unbound service before the current device is available", async () => {
    const customerService = createShop();
    const affiliateService = createShop();

    await expect(customerService.shop.setCustomerServiceEnabled(true, null)).rejects.toThrow(
      "Current device ID is unavailable",
    );
    await expect(affiliateService.shop.setAffiliateServiceEnabled(true, "")).rejects.toThrow(
      "Current device ID is unavailable",
    );
    expect(customerService.mutate).not.toHaveBeenCalled();
    expect(affiliateService.mutate).not.toHaveBeenCalled();
  });

  it("uses explicit MST actions for customer-service and affiliate device binding", async () => {
    const customerService = createShop();
    await customerService.shop.bindCustomerServiceToDevice("device-1");
    expect(updateInput(customerService.mutate)).toEqual({
      services: { customerService: { csDeviceId: "device-1" } },
    });

    const affiliateService = createShop();
    await affiliateService.shop.bindAffiliateServiceToDevice("device-1");
    expect(updateInput(affiliateService.mutate)).toEqual({
      services: { affiliateService: { deviceId: "device-1" } },
    });
  });

  it("web: assigns customer service to the backend, then switches it on, with no device", async () => {
    const { mutate, shop } = createShop();

    await shop.enableCustomerServiceOnBackend();

    expect(mutate).toHaveBeenCalledTimes(2);
    expect(mutate.mock.calls[0][0].variables).toEqual({
      shopId: "shop-1",
      service: "CUSTOMER_SERVICE",
    });
    expect(print(mutate.mock.calls[0][0].mutation)).toContain("assignShopServiceToBackend");
    expect(mutate.mock.calls[1][0].variables.input).toEqual({
      services: { customerService: { enabled: true } },
    });
  });

  it("web: assigns affiliate service, then enables it with the usual defaults and no device", async () => {
    const { mutate, shop } = createShop();

    await shop.enableAffiliateServiceOnBackend();

    expect(mutate.mock.calls[0][0].variables).toEqual({ shopId: "shop-1", service: "AFFILIATE" });
    expect(mutate.mock.calls[1][0].variables.input).toEqual({
      services: {
        affiliateService: {
          enabled: true,
          decisionThresholds: { minExpectedSalesUnits: 1 },
        },
      },
    });
  });

  it("web: skips the assignment when the backend already serves the service", async () => {
    const cs = createShop({ customerServiceExecutor: "BACKEND" });
    await cs.shop.enableCustomerServiceOnBackend();
    expect(cs.mutate).toHaveBeenCalledTimes(1);
    expect(updateInput(cs.mutate)).toEqual({ services: { customerService: { enabled: true } } });

    const affiliate = createShop({ affiliateExecutor: "BACKEND", affiliateMinExpectedSalesUnits: 3 });
    await affiliate.shop.enableAffiliateServiceOnBackend();
    expect(affiliate.mutate).toHaveBeenCalledTimes(1);
    expect(updateInput(affiliate.mutate)).toEqual({ services: { affiliateService: { enabled: true } } });
  });

  it("web: a refused assignment stops before the service is switched on", async () => {
    const { mutate, shop } = createShop();
    const refusal = { errors: [{ extensions: { code: "BACKEND_EXECUTOR_DISABLED" } }] };
    mutate.mockRejectedValueOnce(refusal);

    await expect(shop.enableCustomerServiceOnBackend()).rejects.toBe(refusal);
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it("Desktop: enabling still requires a device", async () => {
    const { mutate, shop } = createShop();

    await expect(shop.setCustomerServiceEnabled(true, null)).rejects.toThrow(
      "Current device ID is unavailable",
    );
    await expect(shop.setAffiliateServiceEnabled(true, null)).rejects.toThrow(
      "Current device ID is unavailable",
    );
    expect(mutate).not.toHaveBeenCalled();
  });
});

describe("ShopModel.update and the plan status", () => {
  function createRootedShop() {
    const refreshStatus = vi.fn(async () => {});
    const mutate = vi.fn().mockResolvedValue({ data: { updateShop: { id: "shop-1" } } });
    const Root = types
      .model({ shop: ShopModel })
      .volatile(() => ({ copilotPlan: { refreshStatus } }));
    const root = Root.create(
      {
        shop: {
          id: "shop-1",
          platform: "TIKTOK_SHOP",
          platformShopId: "platform-shop-1",
          shopName: "Test Shop",
          accessTokenExpiresAt: null,
          refreshTokenExpiresAt: null,
        },
      },
      { apolloClient: { mutate } },
    );
    return { root, refreshStatus };
  }

  it("re-reads the plan status after a write to a plan-gated setting", async () => {
    const { root, refreshStatus } = createRootedShop();
    await root.shop.update({ services: { customerService: { pickupReminderEnabled: false } } } as never);
    expect(refreshStatus).toHaveBeenCalledTimes(1);
  });

  it("leaves the plan status alone for other writes", async () => {
    const { root, refreshStatus } = createRootedShop();
    await root.shop.update({ services: { customerService: { businessPrompt: "Be kind." } } });
    expect(refreshStatus).not.toHaveBeenCalled();
  });
});
