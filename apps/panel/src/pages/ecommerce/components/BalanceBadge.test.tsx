// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Shop } from "@rivonclaw/core/models";
import { BalanceBadge } from "./BalanceBadge.js";

const translations: Record<string, string> = {
  "billing.allowed": "Enabled",
  "ecommerce.customerServiceDeviceStatus.notRunning": "Not running",
  "ecommerce.customerServiceDeviceStatus.currentDevice": "Running on this device",
  "ecommerce.customerServiceDeviceStatus.otherDevice": "Running on another device",
  "ecommerce.customerServiceDeviceStatus.cloud": "Running in the cloud",
};

const host = vi.hoisted(() => ({ desktop: true }));
vi.mock("../../../host/index.js", () => ({ hostSupports: () => host.desktop }));

vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: ({ enabled }: { enabled: boolean }) => (
    <span>{enabled ? "AI on" : "AI off"}</span>
  ),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
}));

vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    billingOverview: {
      shops: [{ shopId: "shop-1", customerService: { allowed: true } }],
    },
  }),
}));

vi.mock("../../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ deviceId: "device-1" }),
}));

function shopWithAssignment(assignment: "unassigned" | "current_device" | "other_device"): Shop {
  return {
    id: "shop-1",
    services: { customerService: { enabled: true } },
    customerServiceDeviceAssignment: () => assignment,
  } as unknown as Shop;
}

afterEach(() => {
  cleanup();
  host.desktop = true;
});

describe("BalanceBadge", () => {
  it("shows the AI state, not a disabled service, for a shop whose AI Customer Service is off", () => {
    const shop = {
      id: "shop-1",
      services: { customerService: { enabled: false } },
    } as unknown as Shop;
    render(<BalanceBadge shop={shop} />);

    expect(screen.getByText("AI off")).toBeTruthy();
    expect(screen.queryByText("Enabled")).toBeNull();
  });

  it.each([
    ["unassigned", "Not running", "tk-v1-badge-warning"],
    ["current_device", "Running on this device", "tk-v1-badge-success"],
    ["other_device", "Running on another device", "tk-v1-badge-info"],
  ] as const)("renders the %s assignment state", (assignment, label, className) => {
    render(<BalanceBadge shop={shopWithAssignment(assignment)} />);

    expect(screen.getByText("AI on")).toBeTruthy();
    expect(screen.getByText("Enabled")).toBeTruthy();
    expect(screen.getByText(label).classList.contains(className)).toBe(true);
  });

  it("shows the cloud badge on the web for a shop served by the backend", () => {
    host.desktop = false;
    const shop = {
      id: "shop-1",
      services: { customerService: { enabled: true, executor: "BACKEND" } },
      customerServiceDeviceAssignment: () => "unassigned",
    } as unknown as Shop;
    render(<BalanceBadge shop={shop} />);

    expect(screen.getByText("Running in the cloud").classList.contains("tk-v1-badge-success")).toBe(
      true,
    );
    expect(screen.queryByText("Not running")).toBeNull();
  });

  it("keeps the device badge on Desktop even when the backend serves the shop", () => {
    const shop = {
      id: "shop-1",
      services: { customerService: { enabled: true, executor: "BACKEND" } },
      customerServiceDeviceAssignment: () => "other_device",
    } as unknown as Shop;
    render(<BalanceBadge shop={shop} />);

    expect(screen.getByText("Running on another device")).toBeTruthy();
    expect(screen.queryByText("Running in the cloud")).toBeNull();
  });
});
