import { Suspense, lazy, type ComponentType, type ReactNode } from "react";
import { GQL } from "@rivonclaw/core";
import {
  ChatIcon,
  ChannelsIcon,
  ExtrasIcon,
  UsageIcon,
  SkillsIcon,
  CronsIcon,
  SettingsIcon,
  BillingIcon,
  AccountIcon,
  UserPlusIcon,
  HandshakeIcon,
  ShopIcon,
  EcommerceIcon,
  AdsIcon,
  ModuleIcon,
} from "./components/icons.js";
import { TkLoadingScreen } from "./components/design-system/index.js";
import type { HostCapability } from "./host/host-adapter.js";
import { hostSupports } from "./host/index.js";
import { SECTION_VIEW_PARAM } from "./lib/data-page.js";
import { BILLING_NAV_LABEL } from "./lib/nav-label.js";
import {
  AFFILIATE_SUPERVISOR_SCOPES,
  AFFILIATE_WORKSPACE_SCOPES,
  type AgentAccountKind,
} from "./lib/permission-scope.js";
import type { SidebarRouteCount } from "./lib/sidebar-counts.js";
import type { AffiliateWorkbenchTab } from "./pages/ecommerce/affiliate-workbench-tabs.js";

function lazyRoute(loader: () => Promise<ComponentType<any>>): ComponentType<any> {
  const LazyPage = lazy(() => loader().then((Component) => ({ default: Component })));
  return function LazyRoute(props: Record<string, unknown>) {
    return (
      <Suspense fallback={<TkLoadingScreen />}>
        <LazyPage {...props} />
      </Suspense>
    );
  };
}

const ChatPage = lazyRoute(() => import("./pages/chat/ChatPage.js").then((m) => m.ChatPage));
const AgentChatPage = lazyRoute(() =>
  import("./pages/agent-chat/AgentChatPage.js").then((m) => m.AgentChatPage),
);
const ChannelsPage = lazyRoute(() =>
  import("./pages/channels/ChannelsPage.js").then((m) => m.ChannelsPage),
);
const BackendChannelsPage = lazyRoute(() =>
  import("./pages/backend-channels/BackendChannelsPage.js").then((m) => m.BackendChannelsPage),
);
const ExtrasPage = lazyRoute(() =>
  import("./pages/extras/ExtrasPage.js").then((m) => m.ExtrasPage),
);
const KeyUsagePage = lazyRoute(() =>
  import("./pages/usage/KeyUsagePage.js").then((m) => m.KeyUsagePage),
);
const SkillsPage = lazyRoute(() =>
  import("./pages/skills/SkillsPage.js").then((m) => m.SkillsPage),
);
const CronsPage = lazyRoute(() => import("./pages/crons/CronsPage.js").then((m) => m.CronsPage));
const BackendScheduledTasksPage = lazyRoute(() =>
  import("./pages/backend-scheduled-tasks/BackendScheduledTasksPage.js").then(
    (m) => m.BackendScheduledTasksPage,
  ),
);
const SettingsPage = lazyRoute(() =>
  import("./pages/settings/SettingsPage.js").then((m) => m.SettingsPage),
);
const WelcomePage = lazyRoute(() =>
  import("./pages/welcome/WelcomePage.js").then((m) => m.WelcomePage),
);
const AccountPage = lazyRoute(() =>
  import("./pages/account/AccountPage.js").then((m) => m.AccountPage),
);
const AccountMembersPage = lazyRoute(() =>
  import("./pages/account/AccountMembersPage.js").then((m) => m.AccountMembersPage),
);
const BillingPage = lazyRoute(() =>
  import("./pages/billing/BillingPage.js").then((m) => m.BillingPage),
);
const TikTokShopsPage = lazyRoute(() =>
  import("./pages/tiktok-shops/TikTokShopsPage.js").then((m) => m.TikTokShopsPage),
);
const EcommercePage = lazyRoute(() =>
  import("./pages/ecommerce/EcommercePage.js").then((m) => m.EcommercePage),
);
const AffiliateDataPage = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateDataPage.js").then((m) => m.AffiliateDataPage),
);
const AffiliateManagementPage = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateManagementPage.js").then((m) => m.AffiliateManagementPage),
);
const AffiliateCampaignRoute = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateStaffRoutes.js").then((m) => m.AffiliateCampaignRoute),
);
const AffiliateCreatorsRoute = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateStaffRoutes.js").then((m) => m.AffiliateCreatorsRoute),
);
const AffiliatePlatformCollaborationsRoute = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateStaffRoutes.js").then(
    (m) => m.AffiliatePlatformCollaborationsRoute,
  ),
);
const AffiliateWorkbenchRoute = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateStaffRoutes.js").then((m) => m.AffiliateWorkbenchRoute),
);
const AffiliateTeamPage = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateTeamPage.js").then((m) => m.AffiliateTeamPage),
);
const AffiliateRulesPage = lazyRoute(() =>
  import("./pages/ecommerce/AffiliateRulesPage.js").then((m) => m.AffiliateRulesPage),
);
const CustomerServiceConversationsPage = lazyRoute(() =>
  import("./pages/ecommerce/CustomerServiceConversationsPage.js").then(
    (m) => m.CustomerServiceConversationsPage,
  ),
);
const AfterSaleReviewPage = lazyRoute(() =>
  import("./pages/ecommerce/AfterSaleReviewPage.js").then((m) => m.AfterSaleReviewPage),
);
const BadReviewManagementPage = lazyRoute(() =>
  import("./pages/ecommerce/BadReviewManagementPage.js").then((m) => m.BadReviewManagementPage),
);
const CustomerServiceDataPage = lazyRoute(() =>
  import("./pages/ecommerce/CustomerServiceDataPage.js").then((m) => m.CustomerServiceDataPage),
);
const AdsManagementPage = lazyRoute(() =>
  import("./pages/ecommerce/AdsManagementPage.js").then((m) => m.AdsManagementPage),
);
const InventoryManagementPage = lazyRoute(() =>
  import("./pages/ecommerce/InventoryManagementPage.js").then((m) => m.InventoryManagementPage),
);
const ShopAnalyticsPage = lazyRoute(() =>
  import("./pages/ecommerce/ShopAnalyticsPage.js").then((m) => m.ShopAnalyticsPage),
);
const ProductKnowledgePage = lazyRoute(() =>
  import("./pages/ecommerce/ProductKnowledgePage.js").then((m) => m.ProductKnowledgePage),
);
const CustomerServiceRulesPage = lazyRoute(() =>
  import("./pages/rules/CustomerServiceRulesPage.js").then((m) => m.CustomerServiceRulesPage),
);
const DesignSystemPage = lazyRoute(() =>
  import("./pages/design-system/DesignSystemPage.js").then((m) => m.DesignSystemPage),
);
const PartnerCustomersPage = lazyRoute(() =>
  import("./pages/partner/PartnerCustomersPage.js").then((m) => m.PartnerCustomersPage),
);
const OnboardingPage = lazyRoute(() =>
  import("./pages/onboarding/OnboardingPage.js").then((m) => m.OnboardingPage),
);

/** The tabs of a page that replaced several pages: which former page each tab stands for. */
export interface FormerPages {
  /** The view parameter that names the tab. Absent = the data pages' `section` parameter. */
  param?: string;
  /** The tab shown when the address names none. */
  defaultSection: string;
  /** Tab id → path of the former page it replaces (a registered route). */
  pages: Readonly<Record<string, string>>;
}

export interface RouteEntry {
  /** URL path */
  path: string;
  /** Analytics page name for trackEvent */
  pageKey: string;
  /** Page component */
  component: ComponentType<any>;
  /** Sidebar nav icon */
  icon?: ReactNode;
  /** i18n key for sidebar nav label; absent = not shown in sidebar */
  navLabelKey?: string;
  /** i18n key used instead of `navLabelKey` while credit plans are on (see `lib/nav-label.ts`). */
  navLabelKeyWithCreditPlans?: string;
  /** Optional sidebar group heading. Routes with no group render as primary items. */
  navGroupKey?: string;
  /** Optional icon promoted from this route to its generated first-level group. */
  navGroupIcon?: ReactNode;
  /**
   * Where the sidebar puts this entry: absent = the main list, "bottom" = pinned at the bottom-left,
   * out of the scrolling list (ADR-140: shops and account). Every route of one generated group
   * states the same placement.
   */
  navPlacement?: "bottom";
  /**
   * The to-do count the sidebar shows beside this entry (a pill; a group shows the sum of its
   * entries'). Several keys show their sum. Absent = no count. Only a route the viewer can see is
   * ever counted.
   */
  navCount?: SidebarRouteCount;
  /**
   * Host capabilities this page cannot work without (ADR-123 decision 3). A
   * host missing any of them hides the route and refuses to navigate to it.
   * Empty = served by every host. Every route states this explicitly.
   *
   * Coarse on purpose: it covers a page that is unusable without the capability.
   * A page that is mostly backend-driven with one Desktop-only control stays
   * `[]` and gates that control with `hostSupports()` instead.
   */
  requires: readonly HostCapability[];
  /**
   * The route is served when the host has at least one of these (in addition to `requires`). For a
   * route with one page per host kind: chat is the local OpenClaw chat on Desktop and the backend
   * chat in the browser. Absent = no such condition.
   */
  requiresOneOf?: readonly HostCapability[];
  /** Navigation requires authentication */
  authRequired?: boolean;
  /** Always mounted, shown/hidden via CSS toggle (preserves component state) */
  keepMounted?: boolean;
  /**
   * Query parameters owned by this page: its view (which tab is showing, which item is open). They
   * are kept in the address, so a link reaches the view, and restored with the open tabs.
   */
  viewParams?: readonly string[];
  /** Temporarily hidden from sidebar nav (route still resolves) */
  navHidden?: boolean;
  /** Only show in nav after the user is signed in */
  navAuthOnly?: boolean;
  /** Internal route — not user-navigable via URL, falls back to "/" */
  internal?: boolean;
  /** Optional first-level route whose flyout contains this route. */
  parentPath?: string;
  /**
   * The sidebar entry that stands for this route: a route kept only so an older address still
   * opens (`navHidden`) shows its page's entry as the current one.
   */
  navAliasOf?: string;
  /**
   * Set when the page shows what used to be several pages as its own tabs (a "data" page). The
   * address names the tab in the `section` view parameter; this says which former page each tab
   * replaces, so that page's telemetry name keeps applying to what is on screen.
   */
  formerPages?: FormerPages;
  /** Render as a first-level disclosure instead of a direct navigation leaf. */
  navGroupOnly?: boolean;
  /**
   * Permission scopes that each unlock this route in the sidebar: holding ANY
   * one of them is enough. Absent = a base page every account may see.
   *
   * This is job separation, not a security boundary: it only masks nav items.
   */
  scopes?: readonly GQL.PermissionScope[];
  /**
   * Only the account owner sees this route in the sidebar, whatever scopes a member's role grants.
   * For pages no role scope can express, such as sub-account management. Masks nav items only;
   * the page itself still shows an owner-only notice to anyone who opens its address.
   */
  ownerOnly?: boolean;
  /**
   * Only an account whose agent profile is active sees this route (ADR-153). It masks nav items
   * like `scopes` does; the page itself reads only what the backend lets an agent read.
   */
  agentOnly?: boolean;
  /**
   * An agent-only account (an active agent with no shops, `AgentAccountKind`) sees exactly the
   * routes that set this, and none of the seller's pages.
   */
  forAgentOnlyAccount?: boolean;
  /**
   * For an agent-only account the sidebar lists this route in the main list as a first-level
   * entry instead of in its usual group (`placeRoutesForAgentOnlyAccount`).
   */
  agentOnlyAccountNav?: "main";
}

/**
 * One nav item, one page per host kind: Desktop keeps the chat that runs on its local OpenClaw
 * gateway; the browser host gets the chat that runs on the backend agent runner.
 */
function ChatRoute() {
  return hostSupports("localGateway") ? <ChatPage /> : <AgentChatPage />;
}

/**
 * The channels page. Desktop manages the channels of its local gateway; the browser host manages
 * the Feishu apps and WeChat bots that run on the backend.
 */
function ChannelsRoute() {
  return hostSupports("channels") ? <ChannelsPage /> : <BackendChannelsPage />;
}

/**
 * One nav item, one page per host kind: Desktop keeps the local OpenClaw cron page; the browser host
 * gets the scheduled tasks that run on the backend.
 */
function CronsRoute() {
  return hostSupports("localCron") ? <CronsPage /> : <BackendScheduledTasksPage />;
}


/**
 * The route of a data page: one page whose tabs are former pages. The default tab is stated once
 * and reaches both the registry and the component, so the two cannot disagree.
 */
function dataPageRoute(
  Page: ComponentType<{ defaultSection: string }>,
  formerPages: FormerPages,
): Pick<RouteEntry, "component" | "formerPages"> {
  return {
    component: function DataPageRoute() {
      return <Page defaultSection={formerPages.defaultSection} />;
    },
    formerPages,
  };
}

/**
 * The workbench route: one page of five tabs. The default tab is stated once, here, for each
 * address: a former workbench address (saved links, open pages) opens the tab of its own old page.
 */
function workbenchRoute(defaultTab: AffiliateWorkbenchTab): Pick<RouteEntry, "component"> {
  return {
    component: function WorkbenchRoute() {
      return <AffiliateWorkbenchRoute defaultTab={defaultTab} />;
    },
  };
}

const AFFILIATE_CREATORS_PAGES = {
  creators: "/commerce/affiliate/creators",
  protections: "/commerce/affiliate/creators",
  platform: "/commerce/affiliate/history",
} as const;

/**
 * Platform collaborations used to be a page of their own and are now the third tab of the creators
 * page. The tab is named by the `view` parameter, and the former page's telemetry name
 * still describes what is on screen (see `FormerPages`).
 */
const CREATORS_FORMER_PAGES: FormerPages = {
  param: "view",
  defaultSection: "creators",
  pages: AFFILIATE_CREATORS_PAGES,
};
const PLATFORM_COLLABORATIONS_FORMER_PAGES: FormerPages = {
  ...CREATORS_FORMER_PAGES,
  defaultSection: "platform",
};

const CS_DATA_PAGES = {
  performance: "/commerce/customer-service/performance",
  experiments: "/commerce/customer-service/experiments",
} as const;
const AFFILIATE_DATA_PAGES = {
  analytics: "/commerce/affiliate/analytics",
  intelligence: "/commerce/affiliate/intelligence",
} as const;

/**
 * Affiliate pages a team lead or region admin opens (ADR-112, ADR-113). Which of
 * them show anything is decided by the profile's permissions, not by the scope:
 * the Creator list is the base read of every live profile, while the workbenches
 * and collaborations need `VIEW`, which `AffiliateStaffGate` checks once the
 * Backend has said what the login holds. Every query these pages issue is on a
 * staff read allowlist; a page that issues one that is not stays out of this set.
 */
const AFFILIATE_STAFF_WORKSPACE_SCOPES: readonly GQL.PermissionScope[] = [
  ...AFFILIATE_WORKSPACE_SCOPES,
  GQL.PermissionScope.AffiliateTeamLead,
  GQL.PermissionScope.AffiliateRegionAdmin,
];

/**
 * Campaigns (ADR-118): full Affiliate control, BDs (Creator-list Campaigns only)
 * and region admins. Whether a region admin holds `CAMPAIGN` is a profile fact the
 * scope cannot carry, so `AffiliateStaffGate` decides it once the Backend has
 * answered. A team lead has no Campaign access and is not listed.
 */
const AFFILIATE_CAMPAIGN_SCOPES: readonly GQL.PermissionScope[] = [
  ...AFFILIATE_WORKSPACE_SCOPES,
  GQL.PermissionScope.AffiliateRegionAdmin,
];

/**
 * Product Knowledge belongs to the shop's products, not to one business: the
 * Affiliate Agent and the Customer Service Agent read the same entries
 * (ADR-103), so either workspace unlocks its single first-level entry.
 */
const PRODUCT_KNOWLEDGE_SCOPES: readonly GQL.PermissionScope[] = [
  ...AFFILIATE_WORKSPACE_SCOPES,
  GQL.PermissionScope.CustomerService,
];

/**
 * Central route registry — single source of truth for paths, nav items,
 * auth requirements, and mount behavior. Array order = sidebar nav order.
 */
export const ROUTES: RouteEntry[] = [
  {
    path: "/",
    requires: [],
    requiresOneOf: ["localGateway", "backendChat"],
    pageKey: "chat",
    component: ChatRoute,
    // The browser's chat page: the chat that is open. Desktop's chat page has no view of its own.
    viewParams: ["session"],
    icon: <ChatIcon />,
    navLabelKey: "nav.chat",
    keepMounted: true,
    scopes: [GQL.PermissionScope.Chat],
  },
  {
    path: "/automation/crons",
    requires: [],
    requiresOneOf: ["localCron", "backendScheduledTasks"],
    pageKey: "crons",
    component: CronsRoute,
    icon: <CronsIcon />,
    navLabelKey: "nav.crons",
  },
  {
    path: "/commerce/tiktok-shops",
    requires: [],
    pageKey: "tiktok-shops",
    component: TikTokShopsPage,
    icon: <ShopIcon />,
    navLabelKey: "nav.tiktokShops",
    authRequired: true,
    navHidden: true,
    scopes: [GQL.PermissionScope.ShopManagement],
  },
  {
    path: "/commerce/customer-service",
    requires: [],
    pageKey: "ecommerce-customer-service",
    component: CustomerServiceConversationsPage,
    viewParams: ["view", "shop", "conversation"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerService",
    authRequired: true,
    navGroupOnly: true,
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/conversations",
    requires: [],
    pageKey: "ecommerce-customer-service-conversations",
    component: CustomerServiceConversationsPage,
    viewParams: ["view", "shop", "conversation"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceConversations",
    navCount: "csConversations",
    authRequired: true,
    parentPath: "/commerce/customer-service",
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/after-sales",
    requires: [],
    pageKey: "ecommerce-customer-service-after-sales",
    component: AfterSaleReviewPage,
    viewParams: ["view", "request"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceAfterSales",
    navCount: "afterSales",
    authRequired: true,
    parentPath: "/commerce/customer-service",
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/bad-reviews",
    requires: [],
    pageKey: "ecommerce-customer-service-bad-reviews",
    component: BadReviewManagementPage,
    viewParams: ["review"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceBadReviews",
    navCount: "badReviews",
    authRequired: true,
    parentPath: "/commerce/customer-service",
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/performance",
    requires: [],
    pageKey: "ecommerce-customer-service-performance",
    ...dataPageRoute(CustomerServiceDataPage, {
      defaultSection: "performance",
      pages: CS_DATA_PAGES,
    }),
    // Both former pages' parameters: the data page shows either, and one tab's are dropped when
    // the person switches to the other.
    viewParams: [SECTION_VIEW_PARAM, "view", "experimentId", "metric", "range"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceData",
    authRequired: true,
    parentPath: "/commerce/customer-service",
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/experiments",
    requires: [],
    pageKey: "ecommerce-customer-service-experiments",
    // The former Experiments address (saved links, open pages): the data page on its experiments tab.
    ...dataPageRoute(CustomerServiceDataPage, {
      defaultSection: "experiments",
      pages: CS_DATA_PAGES,
    }),
    viewParams: [SECTION_VIEW_PARAM, "view", "experimentId", "metric", "range"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceData",
    authRequired: true,
    navHidden: true,
    navAliasOf: "/commerce/customer-service/performance",
    parentPath: "/commerce/customer-service",
    scopes: [GQL.PermissionScope.CustomerService],
  },
  {
    path: "/commerce/customer-service/rules",
    requires: [],
    pageKey: "ecommerce-customer-service-rules",
    component: CustomerServiceRulesPage,
    icon: <ChannelsIcon />,
    navLabelKey: "nav.customerServiceRules",
    authRequired: true,
    parentPath: "/commerce/customer-service",
    // Account-wide settings, so shop management rather than the CUSTOMER_SERVICE job scope.
    scopes: [GQL.PermissionScope.ShopManagement],
  },
  {
    path: "/commerce/affiliate",
    requires: [],
    pageKey: "ecommerce-affiliate",
    component: AffiliateManagementPage,
    viewParams: ["creator"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.affiliateManagement",
    authRequired: true,
    navGroupOnly: true,
    scopes: AFFILIATE_SUPERVISOR_SCOPES,
  },
  {
    path: "/commerce/affiliate/workbench",
    requires: [],
    pageKey: "ecommerce-affiliate-workbench",
    ...workbenchRoute("SAMPLES"),
    // Both former workbenches' parameters: one tab's are dropped when the person switches tabs.
    viewParams: ["view", "creator", "escalation", "work"],
    icon: <ShopIcon />,
    navLabelKey: "nav.affiliateWorkbench",
    navCount: [
      "affiliateWorkbenchSamples",
      "affiliateWorkbenchMessages",
      "affiliateWorkbenchEscalations",
    ],
    authRequired: true,
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_STAFF_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/manual-workbench",
    requires: [],
    pageKey: "ecommerce-affiliate-manual-workbench",
    // The former Manual Workbench address (saved links, open pages): the workbench on its samples tab.
    ...workbenchRoute("SAMPLES"),
    viewParams: ["view", "creator", "escalation", "work"],
    icon: <ShopIcon />,
    navLabelKey: "nav.affiliateWorkbench",
    authRequired: true,
    navHidden: true,
    navAliasOf: "/commerce/affiliate/workbench",
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_STAFF_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/attention",
    requires: [],
    pageKey: "ecommerce-affiliate-attention",
    // The former Agent Workbench address (saved links, open pages): the workbench on the tab of the
    // Agent's actions waiting for review.
    ...workbenchRoute("PENDING_AGENT"),
    viewParams: ["view", "creator", "escalation", "work"],
    icon: <ShopIcon />,
    navLabelKey: "nav.affiliateWorkbench",
    authRequired: true,
    navHidden: true,
    navAliasOf: "/commerce/affiliate/workbench",
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_STAFF_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/campaigns",
    requires: [],
    pageKey: "ecommerce-affiliate-campaigns",
    component: AffiliateCampaignRoute,
    viewParams: ["campaign"],
    icon: <AdsIcon />,
    navLabelKey: "nav.affiliateCampaigns",
    navCount: "affiliateCampaignAttention",
    authRequired: true,
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_CAMPAIGN_SCOPES,
  },
  {
    path: "/commerce/affiliate/creators",
    requires: [],
    pageKey: "ecommerce-affiliate-creators",
    component: AffiliateCreatorsRoute,
    formerPages: CREATORS_FORMER_PAGES,
    viewParams: ["creator", "view", "collaboration"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.affiliateCreators",
    authRequired: true,
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_STAFF_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/history",
    requires: [],
    pageKey: "ecommerce-affiliate-history",
    // The former platform collaborations address (saved links, open pages): the creators page on
    // its platform collaborations tab, with the open collaboration still in the address.
    component: function PlatformCollaborationsRoute() {
      return <AffiliatePlatformCollaborationsRoute defaultTab="platform" />;
    },
    formerPages: PLATFORM_COLLABORATIONS_FORMER_PAGES,
    viewParams: ["creator", "view", "collaboration"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.affiliateCreators",
    authRequired: true,
    navHidden: true,
    navAliasOf: "/commerce/affiliate/creators",
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_STAFF_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/analytics",
    requires: [],
    pageKey: "ecommerce-affiliate-analytics",
    ...dataPageRoute(AffiliateDataPage, {
      defaultSection: "analytics",
      pages: AFFILIATE_DATA_PAGES,
    }),
    viewParams: [SECTION_VIEW_PARAM, "view", "scope"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.affiliateData",
    authRequired: true,
    parentPath: "/commerce/affiliate",
    // The Intelligence tab inside is for Affiliate supervisors only; the page decides per tab.
    scopes: AFFILIATE_WORKSPACE_SCOPES,
  },
  {
    path: "/commerce/affiliate/intelligence",
    requires: [],
    pageKey: "ecommerce-affiliate-intelligence",
    // The former Intelligence address (saved links, open pages): the data page on its intelligence tab.
    ...dataPageRoute(AffiliateDataPage, {
      defaultSection: "intelligence",
      pages: AFFILIATE_DATA_PAGES,
    }),
    viewParams: [SECTION_VIEW_PARAM, "view", "scope"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.affiliateData",
    authRequired: true,
    navHidden: true,
    navAliasOf: "/commerce/affiliate/analytics",
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_SUPERVISOR_SCOPES,
  },
  {
    path: "/commerce/affiliate/team",
    requires: [],
    pageKey: "ecommerce-affiliate-team",
    component: AffiliateTeamPage,
    viewParams: ["view"],
    icon: <ChannelsIcon />,
    navLabelKey: "nav.affiliateTeam",
    authRequired: true,
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_SUPERVISOR_SCOPES,
  },
  {
    path: "/commerce/affiliate/rules",
    requires: [],
    pageKey: "ecommerce-affiliate-rules",
    component: AffiliateRulesPage,
    icon: <SettingsIcon />,
    navLabelKey: "nav.affiliateRules",
    authRequired: true,
    parentPath: "/commerce/affiliate",
    scopes: AFFILIATE_SUPERVISOR_SCOPES,
  },
  {
    path: "/commerce/shop-analytics",
    requires: [],
    pageKey: "ecommerce-shop-analytics",
    component: ShopAnalyticsPage,
    viewParams: ["metric"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.shopAnalytics",
    authRequired: true,
    scopes: [GQL.PermissionScope.ShopAnalytics],
    navGroupKey: "nav.group.operations",
    navGroupIcon: <UsageIcon />,
  },
  {
    path: "/commerce/ads",
    requires: [],
    pageKey: "tiktok-ads",
    component: AdsManagementPage,
    icon: <AdsIcon />,
    navLabelKey: "nav.adsManagement",
    authRequired: true,
    scopes: [GQL.PermissionScope.Ads],
    navGroupKey: "nav.group.operations",
  },
  {
    path: "/commerce/inventory",
    requires: [],
    pageKey: "ecommerce-inventory",
    component: InventoryManagementPage,
    icon: <ModuleIcon />,
    navLabelKey: "nav.inventoryManagement",
    authRequired: true,
    scopes: [GQL.PermissionScope.Inventory],
    navGroupKey: "nav.group.operations",
  },
  {
    path: "/commerce/product-knowledge",
    requires: [],
    pageKey: "ecommerce-product-knowledge",
    component: ProductKnowledgePage,
    viewParams: ["knowledge", "tab"],
    icon: <EcommerceIcon />,
    navLabelKey: "nav.productKnowledge",
    authRequired: true,
    scopes: PRODUCT_KNOWLEDGE_SCOPES,
  },
  // Skills and plugins form their own group: both need a Desktop capability, so the browser host
  // never lists it (the group shows only while it has a visible child).
  {
    path: "/automation/skills",
    requires: ["localSkills"],
    pageKey: "skills",
    component: SkillsPage,
    icon: <SkillsIcon />,
    navLabelKey: "nav.skills",
    navGroupKey: "nav.extras",
    navGroupIcon: <ExtrasIcon />,
  },
  {
    path: "/connections/extensions",
    requires: ["stt"],
    pageKey: "extras",
    component: ExtrasPage,
    icon: <ExtrasIcon />,
    navLabelKey: "nav.plugins",
    navGroupKey: "nav.extras",
  },
  // Pinned at the bottom-left (ADR-140): shops, then the account group.
  {
    path: "/commerce/shops",
    requires: [],
    pageKey: "ecommerce-shops",
    component: EcommercePage,
    viewParams: ["shop", "tab"],
    icon: <ShopIcon />,
    navLabelKey: "nav.shopManagement",
    navCount: "shopAlerts",
    authRequired: true,
    scopes: [GQL.PermissionScope.ShopManagement],
    navPlacement: "bottom",
  },
  // The agent's customers (ADR-153): the first entry of the account group for an agent who also
  // runs shops, a first-level entry for an account that is an agent only.
  {
    path: "/partner/customers",
    requires: [],
    pageKey: "partner-customers",
    component: PartnerCustomersPage,
    viewParams: ["tab"],
    icon: <HandshakeIcon />,
    navLabelKey: "nav.partnerCustomers",
    authRequired: true,
    navAuthOnly: true,
    agentOnly: true,
    forAgentOnlyAccount: true,
    agentOnlyAccountNav: "main",
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/account/billing",
    requires: [],
    pageKey: "billing",
    component: BillingPage,
    viewParams: ["checkout"],
    icon: <BillingIcon />,
    navLabelKey: BILLING_NAV_LABEL.navLabelKey,
    navLabelKeyWithCreditPlans: BILLING_NAV_LABEL.navLabelKeyWithCreditPlans,
    authRequired: true,
    navAuthOnly: true,
    scopes: [GQL.PermissionScope.Billing],
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/account/members",
    requires: [],
    pageKey: "account-members",
    component: AccountMembersPage,
    icon: <UserPlusIcon />,
    navLabelKey: "nav.members",
    authRequired: true,
    navAuthOnly: true,
    ownerOnly: true,
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/account/usage",
    requires: ["localLlmUsage"],
    pageKey: "usage",
    component: KeyUsagePage,
    icon: <UsageIcon />,
    navLabelKey: "nav.usage",
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/connections/channels",
    requires: [],
    requiresOneOf: ["channels", "backendChannels"],
    pageKey: "channels",
    component: ChannelsRoute,
    icon: <ChannelsIcon />,
    navLabelKey: "nav.channels",
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/account/settings",
    requires: [],
    // Desktop serves every section. The browser host serves the page for its chat display
    // preferences, so only to a person who has the backend chat.
    requiresOneOf: ["desktopSettings", "backendChat"],
    pageKey: "settings",
    component: SettingsPage,
    icon: <SettingsIcon />,
    navLabelKey: "nav.settings",
    forAgentOnlyAccount: true,
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/account/profile",
    requires: [],
    pageKey: "account",
    component: AccountPage,
    icon: <AccountIcon />,
    navLabelKey: "nav.account",
    authRequired: true,
    forAgentOnlyAccount: true,
    navGroupKey: "nav.group.account",
    navPlacement: "bottom",
  },
  {
    path: "/design-system",
    requires: [],
    pageKey: "design-system",
    component: DesignSystemPage,
    navHidden: true,
  },
  {
    path: "/onboarding",
    requires: [],
    pageKey: "onboarding",
    component: OnboardingPage,
    icon: <ShopIcon />,
    navLabelKey: "onboardingEntry.tabTitle",
    navHidden: true,
    authRequired: false,
  },
  {
    path: "/welcome",
    requires: ["desktopSettings"],
    pageKey: "welcome",
    component: WelcomePage,
    internal: true,
  },
];

/** Valid user-navigable paths for URL resolution, before host gating (see `isRoutableOnHost`). */
export const VALID_PATHS = new Set(ROUTES.filter((r) => !r.internal).map((r) => r.path));

/** Whether the installed host provides everything this route requires. */
export function isRouteAvailableOnHost(route: Pick<RouteEntry, "requires" | "requiresOneOf">): boolean {
  if (!hostSupports(...route.requires)) return false;
  return !route.requiresOneOf || route.requiresOneOf.some((capability) => hostSupports(capability));
}

/** Whether a URL path may be opened on this host: a known, non-internal route the host can serve. */
export function isRoutableOnHost(path: string): boolean {
  const route = ROUTE_MAP.get(path);
  return VALID_PATHS.has(path) && route !== undefined && isRouteAvailableOnHost(route);
}

/** Lookup map: path → route entry */
export const ROUTE_MAP = new Map(ROUTES.map((r) => [r.path, r]));

/**
 * The path of the former page a route's view shows: the route's own path, except for a data page,
 * whose tab names the page it replaced. That page's telemetry name still describes what
 * is on screen, so usage numbers stay comparable across the merge.
 */
export function shownPagePath(path: string, view: Readonly<Record<string, string>>): string {
  const formerPages = ROUTE_MAP.get(path)?.formerPages;
  if (!formerPages) return path;
  return (
    formerPages.pages[view[formerPages.param ?? SECTION_VIEW_PARAM] ?? ""] ??
    formerPages.pages[formerPages.defaultSection]!
  );
}

/**
 * Landing page for a member account that holds a given scope but not CHAT.
 * The order of this record is the priority order used by resolveLandingPath.
 */
export const SCOPE_LANDING_PATH: Partial<Record<GQL.PermissionScope, string>> = {
  [GQL.PermissionScope.Chat]: "/",
  [GQL.PermissionScope.Affiliate]: "/commerce/affiliate/campaigns",
  [GQL.PermissionScope.AffiliateBusinessDeveloper]: "/commerce/affiliate/workbench",
  [GQL.PermissionScope.AffiliateTeamLead]: "/commerce/affiliate/workbench",
  [GQL.PermissionScope.AffiliateRegionAdmin]: "/commerce/affiliate/creators",
  [GQL.PermissionScope.CustomerService]: "/commerce/customer-service/conversations",
  [GQL.PermissionScope.ShopManagement]: "/commerce/shops",
  [GQL.PermissionScope.ShopAnalytics]: "/commerce/shop-analytics",
  [GQL.PermissionScope.Ads]: "/commerce/ads",
  [GQL.PermissionScope.Inventory]: "/commerce/inventory",
  [GQL.PermissionScope.Billing]: "/account/billing",
};

/** Where an account that is an agent only opens (ADR-153). */
export const AGENT_ONLY_LANDING_PATH = "/partner/customers";

/**
 * Base page shown when a member's role grants no scope we have a landing page
 * for. Automation carries no scope, so the sidebar is never empty here.
 */
export const FALLBACK_LANDING_PATH = "/automation/skills";

/** The same, for a host that cannot serve `FALLBACK_LANDING_PATH` (no local skills): the account page. */
export const HOST_FALLBACK_LANDING_PATH = "/account/profile";

/**
 * First landing path the given scopes unlock, in SCOPE_LANDING_PATH order.
 * CHAT comes first, so a user who may open the chat page keeps landing on "/".
 * Owners hold every scope implicitly even when `permissionScopes` is empty.
 */
export function resolveLandingPath(
  scopes: readonly string[],
  options?: { isOwner?: boolean; agentAccount?: AgentAccountKind },
): string {
  // An agent-only account has no seller pages to land on (ADR-153).
  if (options?.agentAccount === "agentOnly" && isRoutableOnHost(AGENT_ONLY_LANDING_PATH)) {
    return AGENT_ONLY_LANDING_PATH;
  }
  const isOwner = Boolean(options?.isOwner);
  const held = new Set(scopes);
  for (const [scope, path] of Object.entries(SCOPE_LANDING_PATH)) {
    if ((isOwner || held.has(scope)) && path && isRoutableOnHost(path)) return path;
  }
  return isRoutableOnHost(FALLBACK_LANDING_PATH) ? FALLBACK_LANDING_PATH : HOST_FALLBACK_LANDING_PATH;
}
