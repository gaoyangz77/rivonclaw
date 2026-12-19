import { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkCommandPalette,
  type TkCommandItem,
} from "../design-system/index.js";
import {
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  GuideIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  SurfacesIcon,
} from "../icons.js";
import { useOptionalToast } from "../Toast.js";
import { trackEvent } from "../../api/index.js";
import { normalizeLanguageCode, type SupportedLanguageCode } from "../../i18n/meta.js";
import { resolveNavLabelKey } from "../../lib/nav-label.js";
import { isRouteAvailableOnHost, ROUTE_MAP, type RouteEntry } from "../../routes.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";

const ROUTE_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  "/": ["chat", "copilot", "对话", "聊天", "ai", "assistant", "助手", "运营助手", "home"],
  "/automation/crons": ["cron", "crons", "schedule", "patrol", "patrols", "定时", "巡店", "早报", "任务", "自动化"],
  "/commerce/customer-service/conversations": [
    "cs",
    "客服",
    "会话",
    "对话",
    "inbox",
    "customer service",
    "buyer",
    "买家",
    "消息",
  ],
  "/commerce/customer-service/after-sales": [
    "cs",
    "after sale",
    "refund",
    "return",
    "售后",
    "退款",
    "退货",
  ],
  "/commerce/customer-service/bad-reviews": [
    "cs",
    "review",
    "bad review",
    "差评",
    "评价",
    "挽回",
  ],
  "/commerce/customer-service/performance": [
    "cs",
    "data",
    "performance",
    "客服数据",
    "实验",
    "指标",
  ],
  "/commerce/customer-service/rules": ["cs", "rules", "客服规则", "话术", "策略"],
  "/commerce/affiliate/workbench": [
    "sample",
    "samples",
    "审样",
    "寄样",
    "达人",
    "工作台",
    "affiliate",
    "workbench",
    "triage",
    "极速审样",
  ],
  "/commerce/affiliate/campaigns": [
    "campaign",
    "outreach",
    "达人",
    "定邀",
    "计划",
    "建联",
    "affiliate",
  ],
  "/commerce/affiliate/creators": [
    "creator",
    "creators",
    "influencer",
    "kol",
    "达人库",
    "达人列表",
    "affiliate",
  ],
  "/commerce/affiliate/analytics": ["affiliate", "analytics", "达人数据", "分析", "情报"],
  "/commerce/affiliate/team": ["affiliate", "team", "bd", "团队", "商务"],
  "/commerce/affiliate/rules": ["affiliate", "rules", "达人规则", "审样规则"],
  "/commerce/shop-analytics": ["analytics", "shop", "sps", "health", "店铺健康", "体验分", "经营", "数据分析", "gmv"],
  "/commerce/ads": ["ads", "广告", "投放", "tiktok ads", "roas"],
  "/commerce/inventory": ["inventory", "stock", "sku", "库存", "仓储"],
  "/commerce/product-knowledge": ["product", "knowledge", "商品", "知识库", "卖点"],
  "/commerce/shops": ["shop", "shops", "store", "店铺", "授权", "tiktok shop"],
  "/account/billing": ["billing", "plan", "credits", "账单", "套餐", "额度", "订阅"],
  "/account/members": ["members", "team", "sub account", "成员", "子账号", "权限"],
  "/connections/channels": ["channels", "feishu", "wechat", "渠道", "飞书", "微信"],
  "/account/settings": ["settings", "preferences", "设置", "偏好"],
  "/account/profile": ["account", "profile", "账号", "个人"],
};

export function commandPaletteShortcutLabel(): string {
  if (typeof navigator === "undefined") return "⌘K";
  const platform = `${navigator.platform ?? ""} ${navigator.userAgent ?? ""}`;
  if (/(Win|Linux|X11)/i.test(platform) && !/Mac/i.test(platform)) {
    return "Ctrl+K";
  }
  return "⌘K";
}

export interface GlobalCommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  navRoutes: readonly RouteEntry[];
  currentPath: string;
  creditPlans?: boolean;
  onNavigate: (path: string) => void;
}

export const GlobalCommandPalette = observer(function GlobalCommandPalette({
  open: controlledOpen,
  onOpenChange,
  navRoutes,
  currentPath,
  creditPlans = false,
  onNavigate,
}: GlobalCommandPaletteProps) {
  const { t, i18n } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  const toast = useOptionalToast();

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      if (isControlled) {
        const resolved = typeof next === "function" ? next(controlledOpen) : next;
        onOpenChange?.(resolved);
      } else {
        setInternalOpen(next);
      }
    },
    [isControlled, controlledOpen, onOpenChange],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setOpen]);

  const currentTheme = runtimeStatus.appSettings.panelTheme || "system";
  const privacyMode = runtimeStatus.appSettings.privacyMode;
  const sidebarCollapsed = runtimeStatus.appSettings.sidebarCollapsed;
  const activeLanguage = normalizeLanguageCode(i18n.resolvedLanguage ?? i18n.language);

  const navigationGroup = t("commandPalette.groups.navigation");
  const actionsGroup = t("commandPalette.groups.actions");
  const currentBadge = t("commandPalette.currentBadge");
  const activeBadge = t("commandPalette.activeBadge");

  const parentLabelByPath = new Map<string, string>();
  for (const route of navRoutes) {
    if (route.navGroupOnly) {
      const key = resolveNavLabelKey(route, { creditPlans });
      if (key) parentLabelByPath.set(route.path, t(key));
    }
  }

  const seenPaths = new Set<string>();
  const items: TkCommandItem[] = [];

  for (const route of navRoutes) {
    if (route.navGroupOnly || seenPaths.has(route.path)) continue;
    seenPaths.add(route.path);
    const labelKey = resolveNavLabelKey(route, { creditPlans });
    const label = labelKey ? t(labelKey) : route.path;
    const parentLabel = route.parentPath
      ? parentLabelByPath.get(route.parentPath)
      : route.navGroupKey
        ? t(route.navGroupKey)
        : undefined;
    const keywords = [
      ...(ROUTE_KEYWORDS[route.path] ?? []),
      route.path,
      route.pageKey,
      ...(parentLabel ? [parentLabel] : []),
    ];
    items.push({
      id: `nav:${route.path}`,
      group: navigationGroup,
      label,
      description: parentLabel ?? route.path,
      keywords,
      badge: route.path === currentPath ? currentBadge : undefined,
      icon: route.icon,
      onSelect: () => onNavigate(route.path),
    });
  }

  const onboardingRoute = ROUTE_MAP.get("/onboarding");
  if (!seenPaths.has("/onboarding") && (!onboardingRoute || isRouteAvailableOnHost(onboardingRoute))) {
    seenPaths.add("/onboarding");
    items.push({
      id: "nav:/onboarding",
      group: navigationGroup,
      label: t("commandPalette.routes.onboardingLabel"),
      description: t("commandPalette.routes.onboardingDescription"),
      keywords: [
        "onboard",
        "onboarding",
        "引导",
        "新手",
        "诊断",
        "激活",
        "cockpit",
        "setup",
        "/onboarding",
      ],
      badge: currentPath === "/onboarding" ? currentBadge : undefined,
      icon: <GuideIcon size={16} />,
      onSelect: () => onNavigate("/onboarding"),
    });
  }

  const designSystemRoute = ROUTE_MAP.get("/design-system");
  if (
    !seenPaths.has("/design-system") &&
    (!designSystemRoute || isRouteAvailableOnHost(designSystemRoute))
  ) {
    seenPaths.add("/design-system");
    items.push({
      id: "nav:/design-system",
      group: navigationGroup,
      label: t("commandPalette.routes.designSystemLabel"),
      description: t("commandPalette.routes.designSystemDescription"),
      keywords: [
        "ds",
        "design",
        "design system",
        "设计系统",
        "组件",
        "lab",
        "tokens",
        "parts",
        "/design-system",
      ],
      badge: currentPath === "/design-system" ? currentBadge : undefined,
      icon: <SurfacesIcon size={16} />,
      onSelect: () => onNavigate("/design-system"),
    });
  }

  function handleSwitchTheme(mode: "light" | "dark" | "system", themeLabel: string) {
    trackEvent("ui.theme_changed", { theme: mode });
    runtimeStatus.appSettings.setPanelTheme(mode).catch(() => {});
    toast?.showToast(t("commandPalette.toast.themeSwitched", { theme: themeLabel }), {
      type: "ai",
    });
  }

  function handleSwitchLanguage(code: SupportedLanguageCode, languageLabel: string) {
    void i18n.changeLanguage(code);
    runtimeStatus.appSettings.updateBulk({ locale: code }).catch(() => {});
    trackEvent("ui.language_changed", { language: code });
    toast?.showToast(t("commandPalette.toast.languageSwitched", { language: languageLabel }), {
      type: "ai",
    });
  }

  items.push(
    {
      id: "action:theme-light",
      group: actionsGroup,
      label: t("commandPalette.actions.themeLight"),
      keywords: ["theme", "light", "浅色", "浅色主题", "亮色", "白天", "mode"],
      badge: currentTheme === "light" ? activeBadge : undefined,
      icon: <SunIcon size={16} />,
      onSelect: () => handleSwitchTheme("light", t("theme.light")),
    },
    {
      id: "action:theme-dark",
      group: actionsGroup,
      label: t("commandPalette.actions.themeDark"),
      keywords: ["theme", "dark", "深色", "深色主题", "暗黑", "夜间", "mode"],
      badge: currentTheme === "dark" ? activeBadge : undefined,
      icon: <MoonIcon size={16} />,
      onSelect: () => handleSwitchTheme("dark", t("theme.dark")),
    },
    {
      id: "action:theme-system",
      group: actionsGroup,
      label: t("commandPalette.actions.themeSystem"),
      keywords: ["theme", "system", "auto", "跟随系统", "系统主题", "自动"],
      badge: currentTheme === "system" ? activeBadge : undefined,
      icon: <MonitorIcon size={16} />,
      onSelect: () => handleSwitchTheme("system", t("theme.system")),
    },
    {
      id: "action:lang-zh",
      group: actionsGroup,
      label: t("commandPalette.actions.languageZh"),
      keywords: ["language", "lang", "zh", "chinese", "中文", "汉语", "语言"],
      badge: activeLanguage === "zh" ? activeBadge : undefined,
      icon: <GlobeIcon size={16} />,
      onSelect: () => handleSwitchLanguage("zh", "中文"),
    },
    {
      id: "action:lang-en",
      group: actionsGroup,
      label: t("commandPalette.actions.languageEn"),
      keywords: ["language", "lang", "en", "english", "英文", "英语", "语言"],
      badge: activeLanguage === "en" ? activeBadge : undefined,
      icon: <GlobeIcon size={16} />,
      onSelect: () => handleSwitchLanguage("en", "English"),
    },
    {
      id: "action:toggle-privacy",
      group: actionsGroup,
      label: t("commandPalette.actions.togglePrivacy"),
      description: t("commandPalette.actions.togglePrivacyDescription"),
      keywords: ["privacy", "mask", "hide", "隐私", "隐私模式", "遮罩", "打码", "脱敏"],
      badge: privacyMode
        ? t("commandPalette.enabledBadge")
        : t("commandPalette.disabledBadge"),
      icon: privacyMode ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />,
      onSelect: () => {
        const next = !privacyMode;
        runtimeStatus.appSettings.setPrivacyMode(next).catch(() => {});
        toast?.showToast(
          t(
            next
              ? "commandPalette.toast.privacyEnabled"
              : "commandPalette.toast.privacyDisabled",
          ),
          { type: "ai" },
        );
      },
    },
    {
      id: "action:toggle-sidebar",
      group: actionsGroup,
      label: t("commandPalette.actions.toggleSidebar"),
      description: t("commandPalette.actions.toggleSidebarDescription"),
      keywords: ["sidebar", "nav", "collapse", "expand", "侧边栏", "导航栏", "展开", "收起"],
      icon: <MenuIcon size={16} />,
      onSelect: () => {
        const next = !sidebarCollapsed;
        runtimeStatus.appSettings.setSidebarCollapsed(next).catch(() => {});
        toast?.showToast(
          t(
            next
              ? "commandPalette.toast.sidebarCollapsed"
              : "commandPalette.toast.sidebarExpanded",
          ),
          { type: "ai" },
        );
      },
    },
  );

  const footerHints = [
    { keyLabel: "↑↓", label: t("commandPalette.hints.navigate") },
    { keyLabel: "↵", label: t("commandPalette.hints.select") },
    { keyLabel: "Esc", label: t("commandPalette.hints.close") },
  ];

  return (
    <TkCommandPalette
      open={open}
      onClose={() => setOpen(false)}
      items={items}
      placeholder={t("commandPalette.placeholder")}
      emptyText={t("commandPalette.emptyText")}
      searchLabel={t("commandPalette.searchLabel")}
      footerHints={footerHints}
    />
  );
});
