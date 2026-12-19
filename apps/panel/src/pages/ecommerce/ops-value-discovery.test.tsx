// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import { LANGUAGE_OPTIONS, SUPPORTED_LANGUAGE_CODES } from "../../i18n/languages.js";
import { PRODUCT_KNOWLEDGE_TRANSLATIONS } from "../../i18n/product-knowledge-translations.js";
import {
  PENDING_AGENT_CHAT_PROMPT_KEY,
  PREFILL_AGENT_CHAT_EVENT,
  formatShopScopeForPrompt,
  handoffPromptToAgentChat,
} from "./ops-agent-handoff.js";
import { AdsDiagnosticWorkbench } from "./components/ads/AdsDiagnosticWorkbench.js";
import { SpsRiskGuidePanel } from "./components/SpsRiskGuidePanel.js";
import { ProductKnowledgeValueStrip } from "./components/ProductKnowledgeValueStrip.js";

const mocks = vi.hoisted(() => ({
  showToast: vi.fn(),
  shops: [] as Array<{
    id: string;
    shopName: string;
    alias: string | null;
    region: string;
    platform: string;
    authStatus: string;
  }>,
}));

vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    shops: mocks.shops,
  }),
}));

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectStrings(child, out);
  }
  return out;
}

describe("ops value discovery (Ads GMV Max, SPS health desk, Product Knowledge)", () => {
  let writeTextMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    mocks.shops = [
      {
        id: "shop-us-1",
        shopName: "GlowLab Official US",
        alias: "GlowLab 美区主店",
        region: "US",
        platform: "TIKTOK_SHOP",
        authStatus: "AUTHORIZED",
      },
      {
        id: "shop-gb-1",
        shopName: "GlowLab UK",
        alias: null,
        region: "GB",
        platform: "TIKTOK_SHOP",
        authStatus: "AUTHORIZED",
      },
    ];
    writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: writeTextMock },
    });
    await i18n.changeLanguage("zh");
  });

  afterEach(() => {
    cleanup();
  });

  it("formats shop scopes cleanly across 0, 1..3, and >3 stores", () => {
    expect(formatShopScopeForPrompt([], "全部已授权店铺")).toBe("全部已授权店铺");
    expect(formatShopScopeForPrompt(["美区一店", "英区二店"], "全部已授权店铺")).toBe(
      "「美区一店」、「英区二店」",
    );
    expect(
      formatShopScopeForPrompt(["店A", "店B", "店C", "店D", "店E"], "全部已授权店铺"),
    ).toBe("「店A」、「店B」、「店C」 (+2)");
  });

  it("performs zero-coupling agent chat handoff via sessionStorage, CustomEvent, clipboard, toast, and route event", () => {
    const prefillEvents: string[] = [];
    const routeEvents: Array<{ path: string; view?: Record<string, string> }> = [];
    const onPrefill = (event: Event) => {
      prefillEvents.push((event as CustomEvent<{ prompt: string }>).detail.prompt);
    };
    const onRoute = (event: Event) => {
      routeEvents.push(
        (event as CustomEvent<{ path: string; view?: Record<string, string> }>).detail,
      );
    };
    window.addEventListener(PREFILL_AGENT_CHAT_EVENT, onPrefill);
    window.addEventListener("rivonclaw:open-route", onRoute);

    try {
      handoffPromptToAgentChat({
        prompt: "排查近 7 天高消耗低净 ROI 素材",
        toastMessage: "诊断指令已就绪",
        showToast: mocks.showToast,
      });

      expect(window.sessionStorage.getItem(PENDING_AGENT_CHAT_PROMPT_KEY)).toBe(
        "排查近 7 天高消耗低净 ROI 素材",
      );
      expect(prefillEvents).toEqual(["排查近 7 天高消耗低净 ROI 素材"]);
      expect(writeTextMock).toHaveBeenCalledWith("排查近 7 天高消耗低净 ROI 素材");
      expect(mocks.showToast).toHaveBeenCalledWith("诊断指令已就绪", "success");
      expect(routeEvents).toEqual([{ path: "/", view: undefined }]);
    } finally {
      window.removeEventListener(PREFILL_AGENT_CHAT_EVENT, onPrefill);
      window.removeEventListener("rivonclaw:open-route", onRoute);
    }
  });

  it("renders AdsDiagnosticWorkbench with read-only promise badge and hands off diagnostic prompt on card click", () => {
    const routeEvents: string[] = [];
    const onRoute = (event: Event) => {
      routeEvents.push((event as CustomEvent<{ path: string }>).detail.path);
    };
    window.addEventListener("rivonclaw:open-route", onRoute);

    try {
      render(<AdsDiagnosticWorkbench />);

      expect(screen.getByTestId("ads-readonly-promise-badge").textContent).toBe(
        "官方只读权限 · 绝不改动预算与出价",
      );
      expect(screen.getByTestId("ads-diag-card-creative-fatigue").textContent).toContain(
        "高消耗低净 ROI 素材体检",
      );
      expect(screen.getByTestId("ads-diag-card-creative-fatigue").textContent).toContain(
        "→ 产出：拖累投产的疲软素材清单",
      );
      expect(screen.getByTestId("ads-diag-card-return-erosion").textContent).toContain(
        "广告消耗涨但退货吃利润 SKU 排查",
      );
      expect(screen.getByTestId("ads-diag-card-multi-shop-roi").textContent).toContain(
        "多店铺近 7 天广告净投产比对比",
      );

      fireEvent.click(screen.getByTestId("ads-diag-card-return-erosion"));

      const stored = window.sessionStorage.getItem(PENDING_AGENT_CHAT_PROMPT_KEY) ?? "";
      expect(stored).toContain("「GlowLab 美区主店」");
      expect(stored).toContain("「GlowLab UK」");
      expect(stored).toContain("退货退款");
      expect(mocks.showToast).toHaveBeenCalledTimes(1);
      expect(routeEvents).toEqual(["/"]);
    } finally {
      window.removeEventListener("rivonclaw:open-route", onRoute);
    }
  });

  it("renders SpsRiskGuidePanel for all 6 SPS metrics and launches shop-scoped AI investigation", () => {
    const allMetrics: Array<{ code: GQL.SpsAnalyticsMetricCode; shortLabel: string }> = [
      { code: "OTDR" as GQL.SpsAnalyticsMetricCode, shortLabel: "OTDR" },
      { code: "NRR" as GQL.SpsAnalyticsMetricCode, shortLabel: "NRR" },
      { code: "NBFR" as GQL.SpsAnalyticsMetricCode, shortLabel: "NBFR" },
      { code: "SFCR" as GQL.SpsAnalyticsMetricCode, shortLabel: "SFCR" },
      { code: "AHT" as GQL.SpsAnalyticsMetricCode, shortLabel: "AHT" },
      { code: "IM_DSAT" as GQL.SpsAnalyticsMetricCode, shortLabel: "IM DSAT" },
    ];

    const { rerender } = render(
      <SpsRiskGuidePanel
        metricCode={allMetrics[0].code}
        metricShortLabel={allMetrics[0].shortLabel}
        scopeShops={mocks.shops}
        selectedShopIds={["shop-us-1"]}
      />,
    );

    expect(screen.getByTestId("sps-risk-positioning-badge").textContent).toContain(
      "防平台绩效扣分与限流",
    );

    for (const metric of allMetrics) {
      rerender(
        <SpsRiskGuidePanel
          metricCode={metric.code}
          metricShortLabel={metric.shortLabel}
          scopeShops={mocks.shops}
          selectedShopIds={["shop-us-1"]}
        />,
      );
      expect(screen.getByTestId("sps-risk-guide-panel").textContent).toContain(metric.shortLabel);
      expect(screen.getByTestId("sps-risk-triggers-tile").textContent?.trim().length).toBeGreaterThan(
        10,
      );
      expect(screen.getByTestId("sps-risk-impact-tile").textContent).toContain("AI 排查产出");
    }

    rerender(
      <SpsRiskGuidePanel
        metricCode={"NRR" as GQL.SpsAnalyticsMetricCode}
        metricShortLabel="NRR"
        scopeShops={mocks.shops}
        selectedShopIds={["shop-us-1"]}
      />,
    );

    fireEvent.click(screen.getByTestId("sps-ai-investigate-btn"));

    const prompt = window.sessionStorage.getItem(PENDING_AGENT_CHAT_PROMPT_KEY) ?? "";
    expect(prompt).toContain("「GlowLab 美区主店」");
    expect(prompt).not.toContain("GlowLab UK");
    expect(prompt).toContain("NRR（差评率）");
  });

  it("renders ProductKnowledgeValueStrip with honest real counts for exact and paginated lists", () => {
    const { rerender } = render(
      <ProductKnowledgeValueStrip
        items={[]}
        totalCount={0}
        loading={false}
        connectedShopCount={2}
      />,
    );

    expect(screen.getByTestId("pk-value-pillar-cs").textContent).toContain("赋能 AI 客服");
    expect(screen.getByTestId("pk-value-pillar-bd").textContent).toContain("赋能 AI 达人 BD");
    expect(screen.getByTestId("pk-value-entry-count-badge").textContent).toBe("已建 0 份");

    const sampleItems = [
      {
        usageInstructionsMarkdown: "Use daily.",
        qaMarkdown: "",
        creativeCasesMarkdown: "Hook: 3-sec texture shot",
        bindingCount: 3,
      },
      {
        usageInstructionsMarkdown: "",
        qaMarkdown: "Q: Waterproof? A: Yes.",
        creativeCasesMarkdown: "",
        bindingCount: 2,
      },
    ];

    rerender(
      <ProductKnowledgeValueStrip
        items={sampleItems}
        totalCount={2}
        loading={false}
        connectedShopCount={4}
      />,
    );

    expect(screen.getByTestId("pk-value-pillar-cs").textContent).toContain(
      "当前列表 2 / 2 份条目已填客服资料",
    );
    expect(screen.getByTestId("pk-value-pillar-bd").textContent).toContain(
      "当前列表 1 / 2 份条目已填创作案例",
    );
    expect(screen.getByTestId("pk-value-pillar-cross-store").textContent).toContain(
      "当前已建 2 份知识卡 · 已关联 5 个店铺商品（已连接 4 家店铺）",
    );

    // Paginated state (totalCount > items.length) must qualify bindings as current-page rather than faking a global sum
    rerender(
      <ProductKnowledgeValueStrip
        items={sampleItems}
        totalCount={18}
        loading={false}
        connectedShopCount={4}
      />,
    );

    expect(screen.getByTestId("pk-value-entry-count-badge").textContent).toBe("已建 18 份");
    expect(screen.getByTestId("pk-value-pillar-cross-store").textContent).toContain(
      "当前已建 18 份知识卡 · 本页已关联 5 个店铺商品（已连接 4 家店铺）",
    );
  });

  it("covers all 8 locales with zero retired or exaggerated wording", () => {
    const forbidden = [
      "全功能",
      "14天免费试用",
      "14 天",
      "14天",
      "免费试用",
      "实时拦截",
      "盯盘",
      "只出草稿",
    ];

    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const bundle = PRODUCT_KNOWLEDGE_TRANSLATIONS[code].opsDiscovery;
      const allText = collectStrings(bundle).join("\n");
      for (const word of forbidden) {
        expect(allText, `${code} must not contain ${word}`).not.toContain(word);
      }
      expect(allText, `${code} must not promise a 14-day trial`).not.toMatch(
        /14[\s-]*(day|天|Tage|días|jours|hari|giorni|วัน)/i,
      );
    }

    for (const language of LANGUAGE_OPTIONS) {
      const t = i18n.getFixedT(language.code);
      for (const key of [
        "opsDiscovery.handoffToast",
        "opsDiscovery.ads.title",
        "opsDiscovery.ads.readOnlyBadge",
        "opsDiscovery.sps.investigateCta",
        "opsDiscovery.knowledge.title",
      ]) {
        expect(t(key), `${language.code} ${key}`).not.toBe(key);
        expect(t(key).trim()).not.toBe("");
      }
    }
  });
});
