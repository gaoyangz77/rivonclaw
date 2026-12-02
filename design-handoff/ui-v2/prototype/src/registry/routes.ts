import type { ComponentType } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  CreditCard,
  FlaskConical,
  Inbox,
  Layers,
  Megaphone,
  MessageSquare,
  MessagesSquare,
  Package,
  Palette,
  Plug,
  Puzzle,
  Radio,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  UserCircle,
  Users,
  Wand2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { PageProps } from "../components/shell/PagePrimitives";
import {
  ChatPageV2,
  ProductKnowledgePageV2,
  ShopAnalyticsPageV2,
  ShopsPageV2,
} from "../pages/core";
import {
  AfterSaleReviewV2,
  BadReviewsV2,
  CsConversationsV2,
  CsExperimentsV2,
  CsPerformanceV2,
} from "../pages/cs";
import {
  AffiliateAnalyticsV2,
  AffiliateAttentionV2,
  AffiliateCampaignsV2,
  AffiliateCreatorsV2,
  AffiliateHistoryV2,
  AffiliateIntelligenceV2,
  AffiliateManualWorkbenchV2,
  AffiliateTeamV2,
} from "../pages/affiliate";
import {
  AdsManagementV2,
  ChannelsPageV2,
  CronsPageV2,
  InventoryManagementV2,
} from "../pages/ops";
import {
  AccountPageV2,
  BillingPageV2,
  DesignSystemShowcaseV2,
  ExtrasPageV2,
  OnboardingPageV2,
  SettingsPageV2,
  SkillsPageV2,
  UsagePageV2,
} from "../pages/system";

export interface AppRouteDefinition {
  path: string;
  label: string;
  groupLabel: string;
  icon: LucideIcon;
  component: ComponentType<PageProps>;
  badgeCount?: number;
  keywords?: readonly string[];
}

export interface SidebarGroupDefinition {
  id: string;
  label: string;
  icon: LucideIcon;
  childPaths: readonly string[];
}

export type SidebarStructureEntry =
  | { kind: "leaf"; path: string }
  | { kind: "group"; group: SidebarGroupDefinition };

export const DEFAULT_ROUTE_PATH = "/commerce/customer-service/conversations";

export const ROUTE_ALIASES: Record<string, string> = {
  "/commerce/customer-service": "/commerce/customer-service/conversations",
  "/commerce/affiliate": "/commerce/affiliate/campaigns",
  "/commerce/tiktok-shops": "/commerce/shops",
  "/welcome": "/onboarding",
};

export const APP_ROUTES: readonly AppRouteDefinition[] = [
  // Core & Shops
  {
    path: "/",
    label: "对话",
    groupLabel: "核心工作台",
    icon: MessagesSquare,
    component: ChatPageV2,
    keywords: ["chat", "agent", "ai", "工作台", "对话"],
  },
  {
    path: "/commerce/shops",
    label: "店铺",
    groupLabel: "店铺运营",
    icon: Store,
    component: ShopsPageV2,
    keywords: ["shop", "tiktok", "授权", "店铺"],
  },
  {
    path: "/commerce/shop-analytics",
    label: "店铺分析",
    groupLabel: "店铺运营",
    icon: BarChart3,
    component: ShopAnalyticsPageV2,
    keywords: ["analytics", "gmv", "sps", "分析", "数据"],
  },

  // Customer Service Suite (5)
  {
    path: "/commerce/customer-service/conversations",
    label: "客服对话",
    groupLabel: "客服",
    icon: MessageSquare,
    component: CsConversationsV2,
    badgeCount: 4,
    keywords: ["cs", "conversations", "买家", "客服", "会话"],
  },
  {
    path: "/commerce/customer-service/after-sales",
    label: "售后审核",
    groupLabel: "客服",
    icon: RotateCcw,
    component: AfterSaleReviewV2,
    keywords: ["after-sale", "refund", "return", "退款", "退货", "售后"],
  },
  {
    path: "/commerce/customer-service/bad-reviews",
    label: "差评管理",
    groupLabel: "客服",
    icon: Star,
    component: BadReviewsV2,
    keywords: ["review", "rating", "差评", "评价"],
  },
  {
    path: "/commerce/customer-service/performance",
    label: "客服绩效",
    groupLabel: "客服",
    icon: TrendingUp,
    component: CsPerformanceV2,
    keywords: ["performance", "sla", "绩效", "指标"],
  },
  {
    path: "/commerce/customer-service/experiments",
    label: "实验分析",
    groupLabel: "客服",
    icon: FlaskConical,
    component: CsExperimentsV2,
    keywords: ["ab", "experiment", "实验", "策略"],
  },

  // Affiliate Suite (8)
  {
    path: "/commerce/affiliate/campaigns",
    label: "达人活动",
    groupLabel: "达人联盟",
    icon: Megaphone,
    component: AffiliateCampaignsV2,
    keywords: ["campaign", "计划", "达人活动"],
  },
  {
    path: "/commerce/affiliate/attention",
    label: "待处理建联",
    groupLabel: "达人联盟",
    icon: Inbox,
    component: AffiliateAttentionV2,
    badgeCount: 6,
    keywords: ["attention", "inbox", "待处理", "建联", "寄样"],
  },
  {
    path: "/commerce/affiliate/manual-workbench",
    label: "人工建联",
    groupLabel: "达人联盟",
    icon: Wrench,
    component: AffiliateManualWorkbenchV2,
    keywords: ["manual", "workbench", "人工", "建联", "邀约"],
  },
  {
    path: "/commerce/affiliate/creators",
    label: "达人库",
    groupLabel: "达人联盟",
    icon: Users,
    component: AffiliateCreatorsV2,
    keywords: ["creators", "kol", "达人库", "博主"],
  },
  {
    path: "/commerce/affiliate/history",
    label: "合作记录",
    groupLabel: "达人联盟",
    icon: Layers,
    component: AffiliateHistoryV2,
    keywords: ["history", "sample", "履约", "合作记录"],
  },
  {
    path: "/commerce/affiliate/analytics",
    label: "达人分析",
    groupLabel: "达人联盟",
    icon: Activity,
    component: AffiliateAnalyticsV2,
    keywords: ["affiliate analytics", "roi", "漏斗", "达人分析"],
  },
  {
    path: "/commerce/affiliate/team",
    label: "团队管理",
    groupLabel: "达人联盟",
    icon: ShieldCheck,
    component: AffiliateTeamV2,
    keywords: ["team", "bd", "权限", "团队"],
  },
  {
    path: "/commerce/affiliate/intelligence",
    label: "达人情报",
    groupLabel: "达人联盟",
    icon: Sparkles,
    component: AffiliateIntelligenceV2,
    keywords: ["intelligence", "viral", "爆款", "情报"],
  },

  // Commerce Ops & Automation
  {
    path: "/commerce/ads",
    label: "广告管理",
    groupLabel: "经营与自动化",
    icon: Radio,
    component: AdsManagementV2,
    keywords: ["ads", "roas", "cpa", "广告", "投流"],
  },
  {
    path: "/commerce/inventory",
    label: "库存管理",
    groupLabel: "经营与自动化",
    icon: Package,
    component: InventoryManagementV2,
    keywords: ["inventory", "sku", "补货", "库存"],
  },
  {
    path: "/commerce/product-knowledge",
    label: "商品知识库",
    groupLabel: "经营与自动化",
    icon: BookOpen,
    component: ProductKnowledgePageV2,
    keywords: ["knowledge", "faq", "卖点", "知识库"],
  },
  {
    path: "/automation/crons",
    label: "定时任务",
    groupLabel: "经营与自动化",
    icon: Clock,
    component: CronsPageV2,
    keywords: ["cron", "schedule", "定时", "任务"],
  },
  {
    path: "/connections/channels",
    label: "消息渠道",
    groupLabel: "经营与自动化",
    icon: Plug,
    component: ChannelsPageV2,
    keywords: ["channel", "feishu", "wechat", "飞书", "企微", "渠道"],
  },

  // Extensions Group (2)
  {
    path: "/automation/skills",
    label: "技能",
    groupLabel: "扩展",
    icon: Wand2,
    component: SkillsPageV2,
    keywords: ["skills", "技能", "ai能力"],
  },
  {
    path: "/connections/extensions",
    label: "插件",
    groupLabel: "扩展",
    icon: Puzzle,
    component: ExtrasPageV2,
    keywords: ["plugins", "extensions", "stt", "插件", "语音"],
  },

  // Account & System
  {
    path: "/account/usage",
    label: "模型用量",
    groupLabel: "账户与系统",
    icon: Activity,
    component: UsagePageV2,
    keywords: ["usage", "token", "llm", "模型", "用量"],
  },
  {
    path: "/account/billing",
    label: "账单",
    groupLabel: "账户与系统",
    icon: CreditCard,
    component: BillingPageV2,
    keywords: ["billing", "plan", "invoice", "账单", "订阅"],
  },
  {
    path: "/account/settings",
    label: "设置",
    groupLabel: "账户与系统",
    icon: Settings,
    component: SettingsPageV2,
    keywords: ["settings", "preferences", "设置", "配置"],
  },
  {
    path: "/account/profile",
    label: "账号",
    groupLabel: "账户与系统",
    icon: UserCircle,
    component: AccountPageV2,
    keywords: ["account", "profile", "members", "账号", "成员"],
  },

  // Utility Footer Routes
  {
    path: "/onboarding",
    label: "新手引导",
    groupLabel: "引导与规范",
    icon: Compass,
    component: OnboardingPageV2,
    keywords: ["onboarding", "welcome", "引导", "初始化"],
  },
  {
    path: "/design-system",
    label: "设计系统",
    groupLabel: "引导与规范",
    icon: Palette,
    component: DesignSystemShowcaseV2,
    keywords: ["design system", "tokens", "components", "设计系统", "规范"],
  },
];

export const ROUTE_BY_PATH = new Map<string, AppRouteDefinition>(
  APP_ROUTES.map((route) => [route.path, route])
);

export function resolveRoutePath(rawPath: string): string {
  const cleaned = rawPath.split("?")[0]?.replace(/\/+$/, "") || "/";
  const normalized = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  const aliased = ROUTE_ALIASES[normalized] ?? normalized;
  return ROUTE_BY_PATH.has(aliased) ? aliased : DEFAULT_ROUTE_PATH;
}

export const SIDEBAR_PRIMARY_STRUCTURE: readonly SidebarStructureEntry[] = [
  { kind: "leaf", path: "/" },
  { kind: "leaf", path: "/commerce/shops" },
  { kind: "leaf", path: "/commerce/shop-analytics" },
  {
    kind: "group",
    group: {
      id: "group-cs",
      label: "客服",
      icon: MessageSquare,
      childPaths: [
        "/commerce/customer-service/conversations",
        "/commerce/customer-service/after-sales",
        "/commerce/customer-service/bad-reviews",
        "/commerce/customer-service/performance",
        "/commerce/customer-service/experiments",
      ],
    },
  },
  {
    kind: "group",
    group: {
      id: "group-affiliate",
      label: "达人联盟",
      icon: Users,
      childPaths: [
        "/commerce/affiliate/campaigns",
        "/commerce/affiliate/attention",
        "/commerce/affiliate/manual-workbench",
        "/commerce/affiliate/creators",
        "/commerce/affiliate/history",
        "/commerce/affiliate/analytics",
        "/commerce/affiliate/team",
        "/commerce/affiliate/intelligence",
      ],
    },
  },
  { kind: "leaf", path: "/commerce/ads" },
  { kind: "leaf", path: "/commerce/inventory" },
  { kind: "leaf", path: "/commerce/product-knowledge" },
  { kind: "leaf", path: "/automation/crons" },
  { kind: "leaf", path: "/connections/channels" },
  {
    kind: "group",
    group: {
      id: "group-extras",
      label: "扩展",
      icon: Puzzle,
      childPaths: ["/automation/skills", "/connections/extensions"],
    },
  },
  { kind: "leaf", path: "/account/usage" },
  { kind: "leaf", path: "/account/billing" },
  { kind: "leaf", path: "/account/settings" },
  { kind: "leaf", path: "/account/profile" },
];

export const SIDEBAR_FOOTER_PATHS: readonly string[] = [
  "/onboarding",
  "/design-system",
];
