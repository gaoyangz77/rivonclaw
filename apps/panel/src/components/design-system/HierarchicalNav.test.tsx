// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import {
  TkHierarchicalNav,
  type TkHierarchicalNavAction,
  type TkHierarchicalNavItem,
} from "./HierarchicalNav.js";

const ITEMS: readonly TkHierarchicalNavItem[] = [
  { id: "chat", label: "对话" },
  {
    id: "affiliate",
    label: "达人联盟",
    flyoutLabel: "达人联盟二级导航",
    description: "推广执行、关系资产与增长洞察。",
    children: [
      { id: "campaigns", label: "推广计划", group: "执行" },
      { id: "workbench", label: "工作台", group: "执行" },
      { id: "analytics", label: "数据分析", group: "洞察" },
    ],
  },
];

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("TkHierarchicalNav", () => {
  it("navigates leaf items directly and exposes the current page", () => {
    const onChange = vi.fn();
    render(<TkHierarchicalNav items={ITEMS} value="chat" onChange={onChange} label="主导航" />);

    const chat = screen.getByRole("button", { name: "对话" });
    expect(chat.getAttribute("aria-current")).toBe("page");
    fireEvent.click(chat);
    expect(onChange).toHaveBeenCalledWith("chat");
  });

  it("renders entries that have a destination as links the browser can open elsewhere", () => {
    const onChange = vi.fn();
    const items: readonly TkHierarchicalNavItem[] = [
      { id: "/chat", href: "/chat", label: "对话" },
      {
        id: "affiliate",
        label: "达人联盟",
        children: [{ id: "/affiliate/campaigns", href: "/affiliate/campaigns", label: "推广计划" }],
      },
    ];
    render(<TkHierarchicalNav items={items} value="/chat" onChange={onChange} label="主导航" />);

    const chat = screen.getByRole("link", { name: "对话" });
    expect(chat.getAttribute("href")).toBe("/chat");
    expect(chat.getAttribute("aria-current")).toBe("page");

    // New tab, new window: the browser's business. The page does not navigate itself.
    for (const modifier of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { button: 1 }]) {
      expect(fireEvent.click(chat, modifier), JSON.stringify(modifier)).toBe(true);
    }
    expect(onChange).not.toHaveBeenCalled();

    // A plain click navigates inside the page and does not load the address.
    expect(fireEvent.click(chat)).toBe(false);
    expect(onChange).toHaveBeenCalledWith("/chat");

    // A parent only discloses; its entries are links too.
    fireEvent.click(screen.getByRole("button", { name: "达人联盟" }));
    const campaigns = screen.getByRole("link", { name: "推广计划" });
    expect(campaigns.getAttribute("href")).toBe("/affiliate/campaigns");
    expect(fireEvent.click(campaigns, { metaKey: true })).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(fireEvent.click(campaigns)).toBe(false);
    expect(onChange).toHaveBeenLastCalledWith("/affiliate/campaigns");
  });

  it("pins parent flyouts on click until the parent is clicked again", () => {
    vi.useFakeTimers();
    render(
      <TkHierarchicalNav
        items={ITEMS}
        value="chat"
        onChange={() => {}}
        label="主导航"
        hoverCloseDelay={20}
      />,
    );

    const affiliate = screen.getByRole("button", { name: "达人联盟" });
    fireEvent.click(affiliate);
    expect(screen.getByRole("navigation", { name: "达人联盟二级导航" })).toBeTruthy();

    fireEvent.pointerLeave(affiliate.closest("li") as HTMLElement);
    vi.advanceTimersByTime(30);
    expect(screen.getByRole("navigation", { name: "达人联盟二级导航" })).toBeTruthy();

    fireEvent.click(affiliate);
    expect(screen.queryByRole("navigation", { name: "达人联盟二级导航" })).toBeNull();
  });

  it("opens, traverses and closes a flyout from the keyboard after focus disclosure settles", async () => {
    const onChange = vi.fn();
    render(<TkHierarchicalNav items={ITEMS} value="chat" onChange={onChange} label="主导航" />);

    const affiliate = screen.getByRole("button", { name: "达人联盟" });
    affiliate.focus();
    await Promise.resolve();
    expect(screen.getByRole("navigation", { name: "达人联盟二级导航" })).toBeTruthy();
    fireEvent.keyDown(affiliate, { key: "ArrowRight" });

    const campaigns = screen.getByRole("button", { name: "推广计划" });
    const workbench = screen.getByRole("button", { name: "工作台" });
    expect(document.activeElement).toBe(campaigns);

    fireEvent.keyDown(campaigns, { key: "ArrowDown" });
    expect(document.activeElement).toBe(workbench);

    fireEvent.keyDown(workbench, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "达人联盟二级导航" })).toBeNull();
    expect(document.activeElement).toBe(affiliate);
  });

  it("keeps collapsed navigation labels accessible", () => {
    render(
      <TkHierarchicalNav
        items={ITEMS}
        value="workbench"
        onChange={() => {}}
        label="主导航"
        collapsed
        defaultOpenItemId="affiliate"
      />,
    );

    // The row names the group and the page open inside it, though a collapsed rail shows icons only.
    const group = screen.getByRole("button", { name: "达人联盟 · 工作台" });
    expect(group.getAttribute("title")).toBe("达人联盟 · 工作台");
    expect(screen.getByRole("button", { name: "工作台" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("uses a compact grid without a redundant visual heading for large production menus", () => {
    render(
      <TkHierarchicalNav
        items={[
          {
            id: "affiliate",
            label: "达人联盟",
            flyoutLabel: "达人联盟二级导航",
            children: Array.from({ length: 8 }, (_, index) => ({
              id: `affiliate-${index}`,
              label: `入口 ${index + 1}`,
            })),
          },
        ]}
        value="affiliate-0"
        onChange={() => {}}
        label="主导航"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "达人联盟 · 入口 1" }));
    const flyout = screen.getByRole("navigation", { name: "达人联盟二级导航" });
    expect(flyout.classList.contains("tk-v1-nav-flyout-grid")).toBe(true);
    expect(flyout.querySelector("header")).toBeNull();
  });

  it("reads \"group · page\" on the row of a group that holds the open page, and only then", () => {
    const { rerender } = render(
      <TkHierarchicalNav items={ITEMS} value="workbench" onChange={() => {}} label="主导航" />,
    );
    const row = screen.getByRole("button", { name: "达人联盟 · 工作台" });
    expect(row.textContent).toBe("达人联盟 · 工作台");
    expect(row.getAttribute("title")).toBe("达人联盟 · 工作台");
    // The group is the path to the page, not the page: `aria-current` stays with the destination.
    expect(row.getAttribute("aria-current")).toBeNull();

    rerender(<TkHierarchicalNav items={ITEMS} value="chat" onChange={() => {}} label="主导航" />);
    const plain = screen.getByRole("button", { name: "达人联盟" });
    expect(plain.textContent).toBe("达人联盟");
    expect(plain.getAttribute("title")).toBeNull();
  });
});

describe("TkHierarchicalNav entries that are not destinations (ADR-140)", () => {
  const onLanguage = vi.fn();
  const onHelp = vi.fn();
  const onGuide = vi.fn();

  function accountItems(overrides?: { help?: Partial<TkHierarchicalNavAction> }): readonly TkHierarchicalNavItem[] {
    return [
      {
        id: "account",
        label: "账号",
        flyoutLabel: "账号二级导航",
        children: [
          { id: "/account/billing", href: "/account/billing", label: "账单" },
          { id: "/account/profile", href: "/account/profile", label: "个人资料" },
          { type: "separator", id: "separator" },
          {
            type: "choice",
            id: "language",
            label: "语言",
            value: "中文",
            options: [
              { id: "en", label: "English" },
              { id: "zh", label: "中文" },
            ],
            selectedOptionId: "zh",
            onSelect: onLanguage,
          },
          { type: "action", id: "guide", label: "新手引导", onSelect: onGuide },
          {
            type: "action",
            id: "help",
            label: "帮助",
            href: "https://example.test/help",
            external: true,
            ...overrides?.help,
          },
        ],
      },
    ];
  }

  function openAccount(onChange = vi.fn(), value = "/account/billing", items = accountItems()) {
    render(<TkHierarchicalNav items={items} value={value} onChange={onChange} label="主导航" />);
    fireEvent.click(screen.getByRole("button", { name: /^账号/ }));
    return { onChange, flyout: screen.getByRole("navigation", { name: "账号二级导航" }) };
  }

  afterEach(() => {
    onLanguage.mockReset();
    onHelp.mockReset();
    onGuide.mockReset();
  });

  it("draws a separator that is neither focusable nor a destination", () => {
    const { flyout } = openAccount();
    const separator = within(flyout).getByRole("separator");
    expect(separator.hasAttribute("data-tk-nav-child")).toBe(false);
    expect(separator.getAttribute("tabindex")).toBeNull();
    // Pages, then the rule, then the entries that are not pages, in the order given.
    const order = Array.from(flyout.querySelectorAll("[role='separator'], [data-tk-nav-child]")).map(
      (node) => node.getAttribute("role") ?? node.textContent,
    );
    expect(order).toEqual(["账单", "个人资料", "separator", "语言中文", "新手引导", "帮助"]);
  });

  it("runs an action and closes the flyout, without moving the current page", () => {
    const { onChange } = openAccount();
    const guide = screen.getByRole("button", { name: "新手引导" });
    expect(guide.getAttribute("aria-current")).toBeNull();
    fireEvent.click(guide);
    expect(onGuide).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("navigation", { name: "账号二级导航" })).toBeNull();
  });

  it("keeps an action with an address a link: the browser opens it, or onSelect does on a plain click", () => {
    openAccount();
    const help = screen.getByRole("link", { name: "帮助" });
    expect(help.getAttribute("href")).toBe("https://example.test/help");
    expect(help.getAttribute("target")).toBe("_blank");
    expect(help.getAttribute("rel")).toBe("noreferrer");
    // Nothing handles it in the page, so the browser follows the link.
    expect(fireEvent.click(help)).toBe(true);
    cleanup();

    openAccount(vi.fn(), "/account/billing", accountItems({ help: { external: false, onSelect: onHelp } }));
    const handled = screen.getByRole("link", { name: "帮助" });
    expect(handled.getAttribute("target")).toBeNull();
    // A plain click is the page's (Desktop hands the visit to the system browser) ...
    expect(fireEvent.click(handled)).toBe(false);
    expect(onHelp).toHaveBeenCalledTimes(1);
    cleanup();

    // ... and a modified click is the browser's.
    openAccount(vi.fn(), "/account/billing", accountItems({ help: { external: false, onSelect: onHelp } }));
    expect(fireEvent.click(screen.getByRole("link", { name: "帮助" }), { metaKey: true })).toBe(true);
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it("shows a choice's current value, opens its options in place, and sets one", () => {
    const { flyout } = openAccount();
    const language = within(flyout).getByRole("button", { name: /^语言/ });
    expect(language.textContent).toContain("中文");
    expect(language.getAttribute("aria-expanded")).toBe("false");
    expect(within(flyout).queryByRole("group", { name: "语言" })).toBeNull();

    fireEvent.click(language);
    expect(language.getAttribute("aria-expanded")).toBe("true");
    const options = within(flyout).getByRole("group", { name: "语言" });
    expect(language.getAttribute("aria-controls")).toBe(options.id);
    expect(within(options).getByRole("button", { name: "中文" }).getAttribute("aria-pressed")).toBe("true");
    expect(within(options).getByRole("button", { name: "English" }).getAttribute("aria-pressed")).toBe("false");

    // Activating it again folds the options without choosing.
    fireEvent.click(language);
    expect(within(flyout).queryByRole("group", { name: "语言" })).toBeNull();
    expect(onLanguage).not.toHaveBeenCalled();

    fireEvent.click(language);
    fireEvent.click(within(flyout).getByRole("button", { name: "English" }));
    expect(onLanguage).toHaveBeenCalledWith("en");
    expect(screen.queryByRole("navigation", { name: "账号二级导航" })).toBeNull();
  });

  it("folds a choice's options when the flyout closes, so it reopens as it was first drawn", () => {
    openAccount();
    fireEvent.click(screen.getByRole("button", { name: /^语言/ }));
    expect(screen.getByRole("group", { name: "语言" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^账号/ }));
    expect(screen.queryByRole("navigation", { name: "账号二级导航" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^账号/ }));
    expect(screen.queryByRole("group", { name: "语言" })).toBeNull();
  });

  it("walks pages, choice, options and actions with the arrow keys, skipping the separator", () => {
    const { flyout } = openAccount();
    fireEvent.click(within(flyout).getByRole("button", { name: /^语言/ }));
    const stops = Array.from(flyout.querySelectorAll<HTMLElement>("[data-tk-nav-child]"));
    expect(stops.map((node) => node.getAttribute("href") ?? node.textContent)).toEqual([
      "/account/billing",
      "/account/profile",
      "语言中文",
      "English",
      "中文",
      "新手引导",
      "https://example.test/help",
    ]);

    stops[0]!.focus();
    for (let index = 1; index < stops.length; index += 1) {
      fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
      expect(document.activeElement, `step ${index}`).toBe(stops[index]);
    }
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(stops[0]);
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(document.activeElement).toBe(stops[stops.length - 1]);

    // Escape closes the flyout from any entry and returns focus to the group's row.
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "账号二级导航" })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^账号/ }));
  });

  it("returns focus to the row after a keyboard-chosen option, not after a pointer-chosen one", () => {
    const { flyout } = openAccount();
    fireEvent.click(within(flyout).getByRole("button", { name: /^语言/ }));
    // A key press activates a button with a click whose detail is 0.
    fireEvent.click(within(flyout).getByRole("button", { name: "English" }), { detail: 0 });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^账号/ }));
  });

  it("keeps the two-column grid for pages only: a flyout that holds a choice stays one list", () => {
    const pages = Array.from({ length: 6 }, (_, index) => ({
      id: `/p${index}`,
      href: `/p${index}`,
      label: `页面 ${index}`,
    }));
    const { unmount } = render(
      <TkHierarchicalNav
        items={[{ id: "g", label: "组", flyoutLabel: "组二级导航", children: pages }]}
        value="/p0"
        onChange={() => {}}
        label="主导航"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^组/ }));
    expect(screen.getByRole("navigation", { name: "组二级导航" }).classList).toContain(
      "tk-v1-nav-flyout-grid",
    );
    unmount();

    render(
      <TkHierarchicalNav
        items={[
          {
            id: "g",
            label: "组",
            flyoutLabel: "组二级导航",
            children: [...pages, { type: "action", id: "a", label: "动作", onSelect: () => {} }],
          },
        ]}
        value="/p0"
        onChange={() => {}}
        label="主导航"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /^组/ }));
    expect(screen.getByRole("navigation", { name: "组二级导航" }).classList).not.toContain(
      "tk-v1-nav-flyout-grid",
    );
  });
});

describe("TkHierarchicalNav flyout placement and fit (ADR-140)", () => {
  const ANCHOR = { top: 760, bottom: 796, left: 0, right: 200, width: 200, height: 36, x: 0, y: 760 };
  let panelHeight = 300;
  let resizeCallback: (() => void) | undefined;

  beforeEach(() => {
    vi.stubGlobal("innerHeight", 860);
    vi.stubGlobal("innerWidth", 1360);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains("tk-v1-popover")) {
        return { ...ANCHOR, top: 0, bottom: panelHeight, left: 0, right: 284, width: 284, height: panelHeight } as DOMRect;
      }
      return ANCHOR as DOMRect;
    });
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resizeCallback = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resizeCallback = undefined;
    panelHeight = 300;
  });

  const ITEMS_FOR_PLACEMENT: readonly TkHierarchicalNavItem[] = [
    {
      id: "account",
      label: "账号",
      flyoutLabel: "账号二级导航",
      children: [
        { id: "/a", href: "/a", label: "页面" },
        {
          type: "choice",
          id: "language",
          label: "语言",
          options: [{ id: "en", label: "English" }],
          onSelect: () => {},
        },
      ],
    },
  ];

  function flyoutTop(align?: "start" | "end") {
    render(
      <TkHierarchicalNav items={ITEMS_FOR_PLACEMENT} value="/x" onChange={() => {}} label="底部导航" flyoutAlign={align} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "账号" }));
    return screen.getByRole("navigation", { name: "账号二级导航" });
  }

  it("lines a flyout up with the row's top by default and with its bottom edge when aligned to the end", () => {
    expect(flyoutTop().style.top).toBe("552px"); // top of the row would overflow; clamped into the window
    cleanup();
    expect(flyoutTop("end").style.top).toBe("496px"); // row bottom 796 minus the flyout's 300
  });

  it("keeps a flyout taller than the window inside it, to be scrolled within itself", () => {
    panelHeight = 2000;
    const flyout = flyoutTop("end");
    expect(flyout.style.top).toBe("8px");
    // The stylesheet caps its height at the window and scrolls it (`.tk-v1-nav-flyout`).
    expect(flyout.classList.contains("tk-v1-nav-flyout")).toBe(true);
  });

  it("places the flyout again when its content grows, as when a choice opens its options", () => {
    const flyout = flyoutTop("end");
    expect(flyout.style.top).toBe("496px");
    panelHeight = 480;
    act(() => resizeCallback?.());
    expect(flyout.style.top).toBe("316px");
  });
});

describe("TkHierarchicalNav current-location row", () => {
  it("keeps the group's name and the page part in separate parts, so the page part gives way first", () => {
    render(<TkHierarchicalNav items={ITEMS} value="workbench" onChange={() => {}} label="主导航" />);
    const row = screen.getByRole("button", { name: "达人联盟 · 工作台" });
    expect(row.querySelector(".tk-v1-hierarchical-nav-name")?.textContent).toBe("达人联盟");
    expect(row.querySelector(".tk-v1-hierarchical-nav-location")?.textContent).toBe(" · 工作台");
    // The full text is in the accessible name and the title whatever the CSS truncates.
    expect(row.getAttribute("title")).toBe("达人联盟 · 工作台");
  });
  describe("count badges", () => {
    const COUNTED: readonly TkHierarchicalNavItem[] = [
      {
        id: "service",
        label: "客服",
        badge: { count: 14, label: "待处理：14" },
        children: [
          { id: "conversations", label: "会话", badge: { count: 12, label: "待处理：12" } },
          { id: "after-sales", label: "售后审核", badge: { count: 2, label: "待处理：2" } },
          { id: "reviews", label: "差评跟进", badge: { count: 0, label: "待处理：0" } },
          { id: "performance", label: "绩效" },
        ],
      },
      {
        id: "shops",
        label: "店铺",
        badge: { count: 120, tone: "warning", label: "需要关注的店铺：120" },
      },
      { id: "chat", label: "对话", badge: { count: 0, label: "待处理：0" } },
    ];

    it("shows the count on a group row and a leaf, and says it in the accessible name", () => {
      render(<TkHierarchicalNav items={COUNTED} value="chat" onChange={() => {}} label="主导航" />);

      const group = screen.getByRole("button", { name: "客服, 待处理：14" });
      expect(group.querySelector(".tk-v1-count-pill")?.textContent).toBe("14");
      expect(group.querySelector(".tk-v1-count-pill-warning")).toBeNull();

      const shops = screen.getByRole("button", { name: "店铺, 需要关注的店铺：120" });
      expect(shops.querySelector(".tk-v1-count-pill")?.textContent).toBe("99+");
      expect(shops.querySelector(".tk-v1-count-pill-warning")).not.toBeNull();
      // The pill is for the eye: it is hidden from assistive technology.
      expect(shops.querySelector(".tk-v1-count-pill")?.getAttribute("aria-hidden")).toBe("true");
    });

    it("shows nothing for a count of zero", () => {
      render(<TkHierarchicalNav items={COUNTED} value="chat" onChange={() => {}} label="主导航" />);
      const chat = screen.getByRole("button", { name: "对话" });
      expect(chat.querySelector(".tk-v1-count-pill")).toBeNull();
    });

    it("shows each destination's own count in the flyout and names only counted ones with it", () => {
      render(<TkHierarchicalNav items={COUNTED} value="chat" onChange={() => {}} label="主导航" />);
      fireEvent.click(screen.getByRole("button", { name: "客服, 待处理：14" }));

      const conversations = screen.getByRole("button", { name: "会话, 待处理：12" });
      expect(conversations.querySelector(".tk-v1-count-pill")?.textContent).toBe("12");
      expect(screen.getByRole("button", { name: "售后审核, 待处理：2" })).toBeTruthy();
      // Zero and absent counts leave the destination's name and row alone.
      const reviews = screen.getByRole("button", { name: "差评跟进" });
      expect(reviews.querySelector(".tk-v1-count-pill")).toBeNull();
      expect(screen.getByRole("button", { name: "绩效" }).querySelector(".tk-v1-count-pill")).toBeNull();
    });

    it("keeps the count in the title of a collapsed rail entry", () => {
      render(
        <TkHierarchicalNav items={COUNTED} value="chat" onChange={() => {}} label="主导航" collapsed />,
      );
      expect(screen.getByRole("button", { name: "店铺, 需要关注的店铺：120" }).getAttribute("title")).toBe(
        "店铺, 需要关注的店铺：120",
      );
    });
  });
});


describe("TkHierarchicalNav inline disclosure", () => {
  const INLINE: readonly TkHierarchicalNavItem[] = [
    {
      id: "service",
      label: "客服",
      badge: { count: 14, label: "待处理：14" },
      children: [
        { id: "/conversations", href: "/conversations", label: "会话", badge: { count: 12, label: "待处理：12" } },
        { id: "/after-sales", href: "/after-sales", label: "售后审核", badge: { count: 2, label: "待处理：2" } },
      ],
    },
    {
      id: "affiliate",
      label: "达人",
      children: [
        { id: "/campaigns", href: "/campaigns", label: "推广计划" },
        { id: "/creators", href: "/creators", label: "合作达人" },
      ],
    },
    {
      id: "account",
      label: "账号",
      children: [
        { id: "/settings", href: "/settings", label: "设置" },
        { type: "action", id: "help", label: "帮助", href: "#help" },
      ],
    },
  ];

  function renderInline(value: string, extra: { collapsed?: boolean } = {}) {
    const props = { items: INLINE, label: "主导航", disclosure: "inline" as const, ...extra };
    const view = render(<TkHierarchicalNav value={value} onChange={() => {}} {...props} />);
    return {
      ...view,
      rerenderWith: (nextValue: string) =>
        view.rerender(<TkHierarchicalNav value={nextValue} onChange={() => {}} {...props} />),
    };
  }

  it("expands the groups given as the default, plus the one holding the current page", () => {
    const view = render(
      <TkHierarchicalNav
        items={INLINE}
        value="/campaigns"
        onChange={() => {}}
        label="主导航"
        disclosure="inline"
        defaultExpandedItemIds={["service"]}
      />,
    );
    expect(screen.getByRole("button", { name: "客服" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");
    view.unmount();
  });

  it("expands a group that joins the defaults later, and leaves one the person collapsed alone", () => {
    const props = { items: INLINE, value: "/x", onChange: () => {}, label: "主导航", disclosure: "inline" as const };
    const view = render(<TkHierarchicalNav {...props} defaultExpandedItemIds={["service"]} />);
    fireEvent.click(screen.getByRole("button", { name: "客服" }));
    view.rerender(<TkHierarchicalNav {...props} defaultExpandedItemIds={["service", "affiliate"]} />);
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: /^客服/ }).getAttribute("aria-expanded")).toBe("false");
  });

  it("reports the expanded groups on a click and when the page moves into a group", () => {
    const onExpanded = vi.fn();
    const props = {
      items: INLINE,
      onChange: () => {},
      label: "主导航",
      disclosure: "inline" as const,
      defaultExpandedItemIds: ["service"],
      onExpandedItemIdsChange: onExpanded,
    };
    const view = render(<TkHierarchicalNav value="/x" {...props} />);
    expect(onExpanded).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "客服" }));
    expect(onExpanded).toHaveBeenLastCalledWith([]);

    view.rerender(<TkHierarchicalNav value="/creators" {...props} />);
    expect(onExpanded).toHaveBeenLastCalledWith(["affiliate"]);
  });

  it("expands the group that holds the current page at first", () => {
    renderInline("/campaigns");
    const affiliate = screen.getByRole("button", { name: "达人" });
    expect(affiliate.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "推广计划" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "客服, 待处理：14" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    expect(screen.queryByRole("link", { name: /会话/ })).toBeNull();
  });

  it("points the row at its list with aria-controls", () => {
    renderInline("/campaigns");
    const affiliate = screen.getByRole("button", { name: "达人" });
    const list = document.getElementById(affiliate.getAttribute("aria-controls") ?? "");
    expect(list?.querySelectorAll("[data-tk-nav-child]").length).toBe(2);
    // A collapsed group's list still exists for aria-controls, but is hidden.
    const service = screen.getByRole("button", { name: "客服, 待处理：14" });
    expect(document.getElementById(service.getAttribute("aria-controls") ?? "")?.hidden).toBe(true);
  });

  it("expands a group without closing the one already open, and toggles each on its own", () => {
    renderInline("/campaigns");
    fireEvent.click(screen.getByRole("button", { name: "客服, 待处理：14" }));
    expect(screen.getByRole("button", { name: "客服" }).getAttribute("aria-expanded")).toBe("true");
    // The group that was open stays open: both lists are on screen.
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "推广计划" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "客服" }));
    expect(screen.getByRole("button", { name: /^客服/ }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");

    // The group holding the current page can be shut as well; it then says where the person is.
    fireEvent.click(screen.getByRole("button", { name: "达人" }));
    expect(screen.getByRole("button", { name: "达人 · 推广计划" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("navigates on a child click and keeps the group open", () => {
    const onChange = vi.fn();
    render(
      <TkHierarchicalNav
        items={INLINE}
        value="/campaigns"
        onChange={onChange}
        label="主导航"
        disclosure="inline"
      />,
    );
    expect(fireEvent.click(screen.getByRole("link", { name: "合作达人" }))).toBe(false);
    expect(onChange).toHaveBeenCalledWith("/creators");
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("hides the group's count and location while expanded, and shows them again collapsed", () => {
    renderInline("/conversations");
    const expanded = screen.getByRole("button", { name: "客服" });
    expect(expanded.querySelector(".tk-v1-count-pill")).toBeNull();
    expect(expanded.querySelector(".tk-v1-hierarchical-nav-location")).toBeNull();
    expect(expanded.className).not.toContain("is-active-path");
    expect(expanded.className).toContain("is-contains-current");
    const child = screen.getByRole("link", { name: "会话, 待处理：12" });
    expect(child.querySelector(".tk-v1-count-pill")?.textContent).toBe("12");

    fireEvent.click(expanded);
    const collapsed = screen.getByRole("button", { name: "客服 · 会话, 待处理：14" });
    expect(collapsed.querySelector(".tk-v1-count-pill")?.textContent).toBe("14");
    expect(collapsed.className).toContain("is-active-path");
  });

  it("opens the group the page moves into and leaves the other one open", () => {
    const { rerenderWith } = renderInline("/campaigns");
    rerenderWith("/after-sales");
    expect(screen.getByRole("button", { name: "客服" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "达人" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "推广计划" })).toBeTruthy();
  });

  it("keeps the flyout on the collapsed rail", () => {
    renderInline("/campaigns", { collapsed: true });
    const affiliate = screen.getByRole("button", { name: "达人 · 推广计划" });
    expect(document.querySelector(".tk-v1-hierarchical-nav-children")).toBeNull();
    fireEvent.click(affiliate);
    expect(screen.getByRole("navigation", { name: "达人" })).toBeTruthy();
  });

  it("keeps the flyout for a group that holds an action", () => {
    renderInline("/campaigns");
    const account = screen.getByRole("button", { name: "账号" });
    expect(account.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelectorAll(".tk-v1-hierarchical-nav-children").length).toBe(2);
    fireEvent.click(account);
    expect(screen.getByRole("navigation", { name: "账号" })).toBeTruthy();
  });

  it("opens with Arrow Right, closes with Arrow Left, and Escape on a child returns to the row", () => {
    renderInline("/campaigns");
    const service = screen.getByRole("button", { name: "客服, 待处理：14" });
    fireEvent.keyDown(service, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "客服" }).getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(screen.getByRole("button", { name: "客服" }), { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: /^客服/ }).getAttribute("aria-expanded")).toBe("false");

    // The group holding the current page was never closed by opening the other one.
    const child = screen.getByRole("link", { name: "合作达人" });
    child.focus();
    fireEvent.keyDown(child, { key: "Escape" });
    const affiliate = screen.getByRole("button", { name: /^达人/ });
    expect(affiliate.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(affiliate);
  });

  it("renders a lightweight NUX highlight and pill on non-current inline subitems", () => {
    const itemsWithNux: readonly TkHierarchicalNavItem[] = [
      {
        id: "service",
        label: "客服",
        children: [
          { id: "/conversations", href: "/conversations", label: "会话" },
          {
            id: "/rules",
            href: "/rules",
            label: "客服规则",
            nuxHint: { label: "更多配置", tooltip: "点进去看详细说明" },
          },
        ],
      },
    ];
    const view = render(
      <TkHierarchicalNav
        items={itemsWithNux}
        value="/conversations"
        onChange={() => {}}
        label="主导航"
        disclosure="inline"
      />,
    );
    const rulesLink = screen.getByRole("link", { name: "客服规则" });
    expect(rulesLink.getAttribute("data-nux-highlight")).toBe("true");
    expect(rulesLink.getAttribute("title")).toBe("点进去看详细说明");
    expect(rulesLink.querySelector(".tk-v1-hierarchical-nav-nux-pill")?.textContent).toBe("更多配置");

    // Highlight clears when the item is the current page
    view.rerender(
      <TkHierarchicalNav
        items={itemsWithNux}
        value="/rules"
        onChange={() => {}}
        label="主导航"
        disclosure="inline"
      />,
    );
    expect(screen.getByRole("link", { name: "客服规则" }).getAttribute("data-nux-highlight")).toBeNull();
  });
});
