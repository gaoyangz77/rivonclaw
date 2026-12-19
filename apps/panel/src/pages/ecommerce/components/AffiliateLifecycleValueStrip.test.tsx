// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n/index.js";
import { SUPPORTED_LANGUAGE_CODES, LANGUAGE_RESOURCES } from "../../../i18n/languages.js";
import { AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS } from "../../../i18n/affiliate-workbench-entity-translations.js";
import {
  AFFILIATE_RULES_LIFECYCLE_COLLAPSED_KEY,
  AFFILIATE_WORKBENCH_LIFECYCLE_COLLAPSED_KEY,
  AffiliateLifecycleValueStrip,
  type AffiliateLifecycleShopFacts,
} from "./AffiliateLifecycleValueStrip.js";

const SHOPS_TWO_ACTIVE: readonly AffiliateLifecycleShopFacts[] = [
  {
    id: "shop-1",
    platform: "TIKTOK_SHOP",
    authStatus: "AUTHORIZED",
    services: { affiliateService: { enabled: true, disabledScopes: [] } },
  },
  {
    id: "shop-2",
    platform: "TIKTOK_SHOP",
    authStatus: "AUTHORIZED",
    services: { affiliateService: { enabled: true, disabledScopes: ["SAMPLE_REVIEW"] } },
  },
  {
    id: "shop-3",
    platform: "TIKTOK_SHOP",
    authStatus: "AUTHORIZED",
    services: { affiliateService: { enabled: false, disabledScopes: [] } },
  },
];

const FULL_PERMISSIONS = {
  canManageProtections: true,
  canManageRules: true,
  canViewAnalytics: true,
  canViewCreators: true,
} as const;

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectStrings(child, out);
  }
  return out;
}

describe("AffiliateLifecycleValueStrip", () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await i18n.changeLanguage("zh");
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("renders shop AI status, 3 trust guardrail badges, 4 funnel stages, and escalation branch with live counts", () => {
    render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={() => {}}
        counts={{
          samples: 6,
          messages: 4,
          pendingAgent: 9,
          pendingAgentHasMore: true,
          escalations: 2,
        }}
        permissions={FULL_PERMISSIONS}
      />,
    );

    expect(screen.getByTestId("affiliate-lifecycle-ai-status-badge").textContent).toBe(
      "AI 达人托管：已开启 2 家店",
    );
    expect(screen.getByTestId("affiliate-lifecycle-escalation-badge").textContent).toBe(
      "2 项需人工拍板",
    );

    const guardrails = screen.getByTestId("affiliate-lifecycle-guardrails");
    expect(guardrails.textContent).toContain("站内信 + WhatsApp + 邮件三渠道归档防撞单");
    expect(guardrails.textContent).toContain("遇「改期 / 坑位费 / 涨佣金」自动停催转人工");
    expect(guardrails.textContent).toContain("核心大达人保护名单免打扰");

    expect(screen.getByTestId("affiliate-lifecycle-stage-01").textContent).toContain("6");
    expect(screen.getByTestId("affiliate-lifecycle-stage-01").textContent).toContain("1/3 店开启");
    expect(screen.getByTestId("affiliate-lifecycle-stage-02").textContent).toContain("4");
    expect(screen.getByTestId("affiliate-lifecycle-stage-02").textContent).toContain("2/3 店开启");
    expect(screen.getByTestId("affiliate-lifecycle-stage-03").textContent).toContain("9+");
    expect(screen.getByTestId("affiliate-lifecycle-branch-escalations").textContent).toContain("2");
    expect(screen.getByTestId("affiliate-lifecycle-stage-04").textContent).toContain("2/3");
  });

  it("shows honest off status and never fabricates zero queue counts when counts are unread", () => {
    render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={[]}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={() => {}}
        permissions={FULL_PERMISSIONS}
      />,
    );

    expect(screen.getByTestId("affiliate-lifecycle-ai-status-badge").textContent).toBe(
      "AI 达人托管：未开启",
    );
    expect(screen.queryByTestId("affiliate-lifecycle-escalation-badge")).toBeNull();
    expect(
      within(screen.getByTestId("affiliate-lifecycle-branch-escalations")).getByText("—"),
    ).toBeTruthy();
  });

  it("collapses to a single-line compact summary and persists preference in localStorage per surface", () => {
    const { unmount } = render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={() => {}}
        permissions={FULL_PERMISSIONS}
      />,
    );

    const strip = screen.getByTestId("affiliate-lifecycle-value-strip");
    const toggle = screen.getByTestId("affiliate-lifecycle-collapse-toggle");
    expect(strip.getAttribute("data-collapsed")).toBe("false");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(toggle);

    expect(strip.getAttribute("data-collapsed")).toBe("true");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(strip.textContent).toContain(
      "01 样品 AI 审核 → 02 发货与签收跟进 → 03 智能催拍与停催转人工 → 04 出片复盘与保护护栏",
    );
    expect(window.localStorage.getItem(AFFILIATE_WORKBENCH_LIFECYCLE_COLLAPSED_KEY)).toBe("1");
    expect(window.localStorage.getItem(AFFILIATE_RULES_LIFECYCLE_COLLAPSED_KEY)).toBeNull();

    unmount();

    // Remounting workbench remembers collapsed state, while rules stays expanded.
    render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        permissions={FULL_PERMISSIONS}
      />,
    );
    expect(screen.getByTestId("affiliate-lifecycle-value-strip").getAttribute("data-collapsed")).toBe(
      "true",
    );
    cleanup();

    render(
      <AffiliateLifecycleValueStrip
        surface="rules"
        shops={SHOPS_TWO_ACTIVE}
        permissions={FULL_PERMISSIONS}
      />,
    );
    expect(screen.getByTestId("affiliate-lifecycle-value-strip").getAttribute("data-collapsed")).toBe(
      "false",
    );
  });

  it("switches workbench tabs from stages 01-03, escalation branch, and header All-AI-actions button", () => {
    const onSelectTab = vi.fn();
    const { rerender } = render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={onSelectTab}
        counts={{ samples: 3, messages: 1, escalations: 2 }}
        permissions={FULL_PERMISSIONS}
      />,
    );

    fireEvent.click(
      within(screen.getByTestId("affiliate-lifecycle-stage-01")).getByRole("button"),
    );
    expect(onSelectTab).toHaveBeenLastCalledWith("SAMPLES");

    fireEvent.click(
      within(screen.getByTestId("affiliate-lifecycle-stage-02")).getByRole("button"),
    );
    expect(onSelectTab).toHaveBeenLastCalledWith("MESSAGES");

    fireEvent.click(
      within(screen.getByTestId("affiliate-lifecycle-stage-03")).getByRole("button"),
    );
    expect(onSelectTab).toHaveBeenLastCalledWith("PENDING_AGENT");

    fireEvent.click(
      within(screen.getByTestId("affiliate-lifecycle-branch-escalations")).getByRole("button"),
    );
    expect(onSelectTab).toHaveBeenLastCalledWith("ESCALATIONS");

    fireEvent.click(screen.getByTestId("affiliate-lifecycle-all-agent-btn"));
    expect(onSelectTab).toHaveBeenLastCalledWith("ALL_AGENT");

    // When already on PENDING_AGENT, stage 03 jumps directly to ALL_AGENT.
    rerender(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="PENDING_AGENT"
        onSelectWorkbenchTab={onSelectTab}
        permissions={FULL_PERMISSIONS}
      />,
    );
    fireEvent.click(
      within(screen.getByTestId("affiliate-lifecycle-stage-03")).getByRole("button"),
    );
    expect(onSelectTab).toHaveBeenLastCalledWith("ALL_AGENT");
  });

  it("dispatches openPanelRoute events for stage 04 quick links and rules-surface stage jumps", () => {
    const opened: Array<{ path: string; view?: Record<string, string> }> = [];
    const listener = (event: Event) => {
      opened.push((event as CustomEvent<{ path: string; view?: Record<string, string> }>).detail);
    };
    window.addEventListener("rivonclaw:open-route", listener);

    try {
      const { rerender } = render(
        <AffiliateLifecycleValueStrip
          surface="workbench"
          shops={SHOPS_TWO_ACTIVE}
          activeWorkbenchTab="SAMPLES"
          onSelectWorkbenchTab={() => {}}
          permissions={FULL_PERMISSIONS}
        />,
      );

      fireEvent.click(screen.getByTestId("affiliate-lifecycle-protections-btn"));
      fireEvent.click(screen.getByTestId("affiliate-lifecycle-analytics-btn"));
      fireEvent.click(screen.getByTestId("affiliate-lifecycle-rules-btn"));

      expect(opened).toEqual([
        { path: "/commerce/affiliate/creators", view: { view: "protections" } },
        { path: "/commerce/affiliate/analytics", view: undefined },
        { path: "/commerce/affiliate/rules", view: undefined },
      ]);

      opened.length = 0;
      rerender(
        <AffiliateLifecycleValueStrip
          surface="rules"
          shops={SHOPS_TWO_ACTIVE}
          permissions={FULL_PERMISSIONS}
        />,
      );

      // Rules surface omits redundant rules link and routes stage clicks to the workbench tab.
      expect(screen.queryByTestId("affiliate-lifecycle-rules-btn")).toBeNull();
      fireEvent.click(
        within(screen.getByTestId("affiliate-lifecycle-branch-escalations")).getByRole("button"),
      );
      expect(opened).toEqual([
        { path: "/commerce/affiliate/workbench", view: { view: "ESCALATIONS" } },
      ]);
    } finally {
      window.removeEventListener("rivonclaw:open-route", listener);
    }
  });

  it("crops stage 04 actions strictly by BD and staff permissions", () => {
    const { rerender } = render(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={() => {}}
        permissions={{
          // Pure BD: can view analytics Details tab, cannot manage protections or rules.
          canManageProtections: false,
          canManageRules: false,
          canViewAnalytics: true,
          canViewCreators: true,
        }}
      />,
    );

    expect(screen.queryByTestId("affiliate-lifecycle-protections-btn")).toBeNull();
    expect(screen.queryByTestId("affiliate-lifecycle-rules-btn")).toBeNull();
    expect(screen.getByTestId("affiliate-lifecycle-analytics-btn")).toBeTruthy();
    expect(screen.queryByTestId("affiliate-lifecycle-creators-btn")).toBeNull();

    // Team lead without ANALYTICS permission: hides analytics too, shows allowed creators list link.
    rerender(
      <AffiliateLifecycleValueStrip
        surface="workbench"
        shops={SHOPS_TWO_ACTIVE}
        activeWorkbenchTab="SAMPLES"
        onSelectWorkbenchTab={() => {}}
        permissions={{
          canManageProtections: false,
          canManageRules: false,
          canViewAnalytics: false,
          canViewCreators: true,
        }}
      />,
    );

    expect(screen.queryByTestId("affiliate-lifecycle-protections-btn")).toBeNull();
    expect(screen.queryByTestId("affiliate-lifecycle-rules-btn")).toBeNull();
    expect(screen.queryByTestId("affiliate-lifecycle-analytics-btn")).toBeNull();
    expect(screen.getByTestId("affiliate-lifecycle-creators-btn")).toBeTruthy();
  });

  it("covers all 8 locales and contains no retired or misleading claims", () => {
    const forbidden = [
      "全功能",
      "14天免费试用",
      "14 天",
      "免费试用",
      "实时拦截",
      "盯盘",
      "只出草稿",
      "不自动发送",
    ];
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const bundle =
        AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS[code].ecommerce.affiliateWorkspace.workbench
          .lifecycleFunnel;
      expect(Object.keys(bundle).length, `${code} keys`).toBeGreaterThan(30);
      const merged = (
        LANGUAGE_RESOURCES[code].translation as {
          ecommerce: { affiliateWorkspace: { workbench: { lifecycleFunnel: Record<string, string> } } };
        }
      ).ecommerce.affiliateWorkspace.workbench.lifecycleFunnel;
      expect(merged.workbenchTitle, `${code} merged`).toBe(bundle.workbenchTitle);
    }

    const zhText = collectStrings(
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.zh.ecommerce.affiliateWorkspace.workbench
        .lifecycleFunnel,
    ).join("\n");
    for (const phrase of forbidden) {
      expect(zhText, phrase).not.toContain(phrase);
    }
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const allText = collectStrings(
        AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS[code].ecommerce.affiliateWorkspace.workbench
          .lifecycleFunnel,
      ).join("\n");
      expect(allText, `${code} 14-day`).not.toMatch(/14[\s-]*(day|天|Tage|días|jours|hari|giorni|วัน)/i);
    }
  });
});
