// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ECOMMERCE_GET_CS_PERFORMANCE_QUERY,
  ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY,
} from "../../../api/cs-performance-queries.js";
import { CUSTOMER_SERVICE_UNPAID_REACHOUT_TRANSLATIONS } from "../../../i18n/customer-service-unpaid-reachout-translations.js";
import i18n from "../../../i18n/index.js";
import { SUPPORTED_LANGUAGE_CODES } from "../../../i18n/languages.js";

const mocks = vi.hoisted(() => ({
  store: {
    currentUser: { isOwner: true, permissionScopes: [] as string[] } as Record<string, unknown> | null,
    shops: [] as Array<Record<string, unknown>>,
  },
  query: vi.fn(),
  clientReady: true,
}));

vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));

vi.mock("../../../api/apollo-client.js", () => ({
  getClient: () => {
    if (!mocks.clientReady) throw new Error("Apollo client not initialised");
    return { query: mocks.query };
  },
}));

import {
  CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY,
  CustomerServiceValueStrip,
} from "./CustomerServiceValueStrip.js";
import { AfterSaleAutomationBar } from "./after-sale/AfterSaleAutomationBar.js";

function collectKeys(obj: unknown, prefix = ""): string[] {
  if (!obj || typeof obj !== "object") return [prefix];
  return Object.entries(obj as Record<string, unknown>)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([k, v]) => collectKeys(v, prefix ? `${prefix}.${k}` : k));
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectStrings(child, out);
  }
  return out;
}

function captureOpenedRoutes() {
  const opened: Array<{ path: string; view?: Record<string, string> }> = [];
  const listener = (event: Event) => {
    opened.push(
      (event as CustomEvent<{ path: string; view?: Record<string, string> }>).detail,
    );
  };
  window.addEventListener("rivonclaw:open-route", listener);
  return {
    opened,
    stop: () => window.removeEventListener("rivonclaw:open-route", listener),
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
  window.localStorage.removeItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY);
  mocks.clientReady = true;
  mocks.store.currentUser = { isOwner: true, permissionScopes: [] };
  mocks.store.shops = [];
  mocks.query.mockReset();
  mocks.query.mockResolvedValue({ data: {} });
});

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY);
});

describe("CustomerServiceValueStrip", () => {
  it("renders all 4 automation cards with unconfigured shop states and deep-links to exact rule groups", () => {
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "GlowLab US",
        services: {
          customerService: {
            enabled: false,
            unpaidOrderReachoutEnabled: false,
            pickupReminderEnabled: false,
            deliveryFailureReminderEnabled: false,
            afterSaleDecisionModes: {
              cancellation: "HUMAN_APPROVAL",
              returnOrReplacement: "HUMAN_APPROVAL",
              refundOnly: "HUMAN_APPROVAL",
            },
          },
        },
      },
    ];

    const routes = captureOpenedRoutes();
    try {
      render(<CustomerServiceValueStrip />);

      expect(screen.getByTestId("cs-value-card-reception")).toBeTruthy();
      expect(screen.getByTestId("cs-value-card-unpaid")).toBeTruthy();
      expect(screen.getByTestId("cs-value-card-logistics")).toBeTruthy();
      expect(screen.getByTestId("cs-value-card-after-sale")).toBeTruthy();
      expect(screen.getByText("云端自动运行（关机不停）")).toBeTruthy();

      fireEvent.click(screen.getByTestId("cs-value-card-unpaid-rules-action"));
      fireEvent.click(screen.getByTestId("cs-value-card-logistics-action"));
      fireEvent.click(screen.getByTestId("cs-value-card-after-sale-action"));

      expect(routes.opened).toEqual([
        {
          path: "/commerce/customer-service/rules",
          view: { group: "CS_UNPAID_ORDER_REACHOUT" },
        },
        {
          path: "/commerce/customer-service/rules",
          view: { group: "CS_LOGISTICS_REMINDERS" },
        },
        {
          path: "/commerce/customer-service/rules",
          view: { group: "CS_AFTER_SALE" },
        },
      ]);
    } finally {
      routes.stop();
    }
  });

  it("displays 7-day reception and unpaid holdout ROI metrics and opens the unpaid performance view", async () => {
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "GlowLab US",
        services: {
          customerService: {
            enabled: true,
            escalationChannelId: "feishu:acc_1",
            escalationRecipientId: "oc_ops",
            unpaidOrderReachoutEnabled: true,
            unpaidOrderReachoutExperiment: { enabled: true, holdoutPercent: 10 },
            pickupReminderEnabled: true,
            deliveryFailureReminderEnabled: false,
            afterSaleDecisionModes: {
              cancellation: "AI_DECIDES",
              returnOrReplacement: "HUMAN_APPROVAL",
              refundOnly: "AI_DECIDES",
            },
          },
        },
      },
      {
        id: "shop-2",
        shopName: "GlowLab UK",
        services: {
          customerService: {
            enabled: false,
            unpaidOrderReachoutEnabled: false,
            pickupReminderEnabled: false,
            deliveryFailureReminderEnabled: false,
            afterSaleDecisionModes: {
              cancellation: "HUMAN_APPROVAL",
              returnOrReplacement: "HUMAN_APPROVAL",
              refundOnly: "HUMAN_APPROVAL",
            },
          },
        },
      },
    ];

    mocks.query.mockImplementation(async ({ query: doc }: { query: unknown }) => {
      if (doc === ECOMMERCE_GET_CS_PERFORMANCE_QUERY) {
        return {
          data: {
            ecommerceGetCSPerformance: {
              summary: {
                supportSessionCount: 148,
                firstResponseCount: 120,
                firstResponseP50Secs: 9,
                ratedSessions: 50,
                satisfactionRate: 0.96,
              },
            },
          },
        };
      }
      if (doc === ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY) {
        return {
          data: {
            ecommerceGetCSUnpaidOrderReachoutPerformance: {
              summary: {
                eligible: 82,
                reached: 74,
                sentMessages: 96,
                associatedPaidOrders: 19,
                associatedGmv: [{ currency: "USD", amount: "1280" }],
              },
              experiment: {
                experimentId: "exp-1",
                insufficientSample: false,
                absolutePaymentRateDifference: 0.084,
              },
            },
          },
        };
      }
      return { data: {} };
    });

    const routes = captureOpenedRoutes();
    try {
      render(<CustomerServiceValueStrip />);

      await waitFor(() => {
        expect(screen.getByText("148")).toBeTruthy();
      });
      expect(screen.getByText("9 秒")).toBeTruthy();
      expect(screen.getByText("+8.4%")).toBeTruthy();
      expect(within(screen.getByTestId("cs-value-card-unpaid")).getByText(/19 单/)).toBeTruthy();
      expect(
        within(screen.getByTestId("cs-value-card-after-sale")).getByText(
          "按店规自动审批：取消订单 · 仅退款",
        ),
      ).toBeTruthy();

      fireEvent.click(screen.getByTestId("cs-value-card-unpaid-experiment-action"));
      expect(routes.opened).toEqual([
        {
          path: "/commerce/customer-service/performance",
          view: { section: "performance", view: "unpaid" },
        },
      ]);
    } finally {
      routes.stop();
    }
  });

  it("collapses into a single-line compact status bar and persists preference to localStorage", () => {
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "GlowLab US",
        services: { customerService: { enabled: true } },
      },
    ];

    const { unmount } = render(<CustomerServiceValueStrip />);
    const toggle = screen.getByTestId("cs-value-strip-toggle");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(window.localStorage.getItem(CS_VALUE_STRIP_COLLAPSED_STORAGE_KEY)).toBe("1");
    expect(document.getElementById("cs-value-strip-cards")?.hasAttribute("hidden")).toBe(true);

    unmount();

    // Remounting reads localStorage and keeps the compact single-line bar collapsed.
    render(<CustomerServiceValueStrip />);
    expect(screen.getByTestId("cs-value-strip-toggle").getAttribute("aria-expanded")).toBe(
      "false",
    );
  });
});

describe("AfterSaleAutomationBar", () => {
  it("shows manual-review triage guidance when no shop has AI after-sale auto-approval enabled", () => {
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "GlowLab US",
        services: {
          customerService: {
            afterSaleDecisionModes: {
              cancellation: "HUMAN_APPROVAL",
              returnOrReplacement: "HUMAN_APPROVAL",
              refundOnly: "HUMAN_APPROVAL",
            },
          },
        },
      },
    ];

    const routes = captureOpenedRoutes();
    try {
      render(<AfterSaleAutomationBar />);
      expect(
        screen.getByText("当前处于全部转人工审核（开启自动审批可省去常规退货重复点同意）"),
      ).toBeTruthy();

      fireEvent.click(screen.getByTestId("after-sale-automation-configure-btn"));
      expect(routes.opened).toEqual([
        {
          path: "/commerce/customer-service/rules",
          view: { group: "CS_AFTER_SALE" },
        },
      ]);
    } finally {
      routes.stop();
    }
  });

  it("lists auto-approving shops with privacy masking when AI auto-approval is active", () => {
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "Secret Platform Shop",
        alias: null,
        services: {
          customerService: {
            afterSaleDecisionModes: {
              cancellation: "AI_DECIDES",
              returnOrReplacement: "HUMAN_APPROVAL",
              refundOnly: "AI_DECIDES",
            },
          },
        },
      },
    ];

    render(<AfterSaleAutomationBar />);
    expect(
      screen.getByText("AI 已按店规自动审批合规退货退款，本列表仅需人工处理超权限疑难单"),
    ).toBeTruthy();
    const shopNode = screen.getByText("Secret Platform Shop");
    expect(shopNode.getAttribute("data-tk-private")).toBe("text");
  });
});

describe("customerServiceAutomation 8-locale parity & honest wording", () => {
  it("carries identical keys across all 8 supported locales and zero retired claims", () => {
    const baseline = collectKeys(
      CUSTOMER_SERVICE_UNPAID_REACHOUT_TRANSLATIONS.en.ecommerce.customerServiceAutomation,
    );
    const forbidden = ["全功能", "14天", "14 天", "免费试用", "实时拦截", "盯盘", "只出草稿"];

    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const bundle =
        CUSTOMER_SERVICE_UNPAID_REACHOUT_TRANSLATIONS[code].ecommerce.customerServiceAutomation;
      expect(collectKeys(bundle), code).toEqual(baseline);
      const allText = collectStrings(bundle).join("\n");
      for (const word of forbidden) {
        expect(allText, `${code}:${word}`).not.toContain(word);
      }
    }
  });
});
