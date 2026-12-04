import type { TutorialStep } from "../types.js";
import type { HostCapability } from "../../host/host-adapter.js";
import { chatSteps } from "./chat.js";
import { channelsSteps } from "./channels.js";
import { skillsSteps } from "./skills.js";
import { cronsSteps } from "./crons.js";
import { extrasSteps } from "./extras.js";
import { usageSteps } from "./usage.js";
import { settingsSteps } from "./settings.js";
import { accountSteps, accountMembersSteps } from "./account.js";
import { billingSteps } from "./billing.js";
import { ecommerceSteps } from "./ecommerce.js";
import { adsManagementSteps } from "./adsManagement.js";
import {
  customerServiceWorkspaceSteps,
  customerServiceConversationsSteps,
  customerServicePerformanceSteps,
  customerServiceExperimentsSteps,
} from "./ecommerceCustomerService.js";
import {
  ecommerceAffiliateAttentionSteps,
  ecommerceAffiliateManualWorkbenchSteps,
  ecommerceAffiliateWorkbenchSteps,
} from "./ecommerceAffiliateAttention.js";
import { ecommerceAffiliateCampaignSteps } from "./ecommerceAffiliateCampaign.js";
import {
  ecommerceAffiliateAnalyticsSteps,
  ecommerceAffiliateAnalyticsBdSteps,
} from "./ecommerceAffiliateAnalytics.js";
import { ecommerceAffiliateCreatorsSteps } from "./ecommerceAffiliateCreators.js";
import { ecommerceAffiliateHistorySteps } from "./ecommerceAffiliateHistory.js";
import { ecommerceAffiliateIntelligenceSteps } from "./ecommerceAffiliateIntelligence.js";
import { ecommerceAffiliateRulesSteps } from "./ecommerceAffiliateRules.js";
import { ecommerceAffiliateTeamSteps } from "./ecommerceAffiliateTeam.js";
import { ecommerceAfterSaleSteps } from "./ecommerceAfterSale.js";
import { ecommerceBadReviewSteps } from "./ecommerceBadReview.js";
import { inventoryManagementSteps } from "./inventoryManagement.js";
import { shopAnalyticsSteps } from "./shopAnalytics.js";
import { productKnowledgeSteps } from "./productKnowledge.js";
import { customerServiceRulesSteps } from "./customerServiceRules.js";
import { tutorialTarget } from "../targets.js";

const stepRegistry: Record<string, TutorialStep[]> = {
  "/": chatSteps,
  "/commerce/shops": ecommerceSteps,
  "/commerce/shop-analytics": shopAnalyticsSteps,
  "/commerce/customer-service/rules": customerServiceRulesSteps,
  "/commerce/product-knowledge": productKnowledgeSteps,
  "/commerce/customer-service": customerServiceWorkspaceSteps,
  "/commerce/customer-service/conversations": customerServiceConversationsSteps,
  "/commerce/customer-service/after-sales": ecommerceAfterSaleSteps,
  "/commerce/customer-service/bad-reviews": ecommerceBadReviewSteps,
  "/commerce/customer-service/performance": customerServicePerformanceSteps,
  "/commerce/customer-service/experiments": customerServiceExperimentsSteps,
  "/commerce/affiliate": ecommerceAffiliateCreatorsSteps,
  "/commerce/affiliate/workbench": ecommerceAffiliateWorkbenchSteps,
  "/commerce/affiliate/attention": ecommerceAffiliateAttentionSteps,
  "/commerce/affiliate/manual-workbench": ecommerceAffiliateManualWorkbenchSteps,
  "/commerce/affiliate/history": ecommerceAffiliateHistorySteps,
  "/commerce/affiliate/creators": ecommerceAffiliateCreatorsSteps,
  "/commerce/affiliate/intelligence": ecommerceAffiliateIntelligenceSteps,
  "/commerce/affiliate/team": ecommerceAffiliateTeamSteps,
  "/commerce/affiliate/rules": ecommerceAffiliateRulesSteps,
  "/commerce/affiliate/campaigns": ecommerceAffiliateCampaignSteps,
  "/commerce/affiliate/analytics": ecommerceAffiliateAnalyticsSteps,
  "/commerce/ads": adsManagementSteps,
  "/commerce/inventory": inventoryManagementSteps,
  "/automation/skills": skillsSteps,
  "/automation/crons": cronsSteps,
  "/connections/channels": channelsSteps,
  "/connections/extensions": extrasSteps,
  "/account/usage": usageSteps,
  "/account/billing": billingSteps,
  "/account/profile": accountSteps,
  "/account/members": accountMembersSteps,
  "/account/settings": settingsSteps,
};

/**
 * Routes that show a different page per host (`routes.tsx`: chat, channels, scheduled tasks) or
 * only a part of it (settings). Their steps walk through the Desktop page, so a host without the
 * capability that page needs gets no tutorial there instead of one for a page it does not show.
 */
const DESKTOP_PAGE_STEPS: Readonly<Record<string, HostCapability>> = {
  "/": "localGateway",
  "/connections/channels": "channels",
  "/automation/crons": "localCron",
  "/account/settings": "desktopSettings",
};

export function getStepsForRoute(
  route: string,
  {
    businessDeveloperOnly = false,
    workspaceTabsEnabled = false,
    isOwner = true,
    hostSupports = () => true,
  }: {
    businessDeveloperOnly?: boolean;
    workspaceTabsEnabled?: boolean;
    isOwner?: boolean;
    /** Whether the host has a capability; left out, every page is taken to be the Desktop one. */
    hostSupports?: (capability: HostCapability) => boolean;
  } = {},
): TutorialStep[] {
  const desktopPage = DESKTOP_PAGE_STEPS[route];
  if (desktopPage && !hostSupports(desktopPage)) return [];
  let steps = stepRegistry[route] ?? [];
  // Only an owner sees the page's content; anyone else gets its owner-only notice.
  if (!isOwner && route === "/account/members") return [];
  if (businessDeveloperOnly && route === "/commerce/affiliate/analytics") {
    steps = ecommerceAffiliateAnalyticsBdSteps;
  }
  if (
    businessDeveloperOnly &&
    (route === "/commerce/affiliate/attention" || route === "/commerce/affiliate/workbench")
  ) {
    steps = steps.map((step) =>
      step.id === "affiliate-attention-filters"
        ? { ...step, bodyKey: "tutorial.ecommerceAffiliateAttention.bdFiltersBody" }
        : step,
    );
  }
  if (businessDeveloperOnly && route === "/commerce/product-knowledge") {
    steps = productKnowledgeSteps
      .filter((step) => step.id !== "product-knowledge-create")
      .map((step) =>
        step.id === "product-knowledge-welcome"
          ? { ...step, bodyKey: "tutorial.productKnowledge.readOnlyBody" }
          : step.id === "product-knowledge-library"
            ? { ...step, bodyKey: "tutorial.productKnowledge.readOnlyLibraryBody" }
            : step.id === "product-knowledge-content"
              ? { ...step, bodyKey: "tutorial.productKnowledge.readOnlyContentBody" }
              : step.id === "product-knowledge-bindings"
                ? { ...step, bodyKey: "tutorial.productKnowledge.readOnlyBindingsBody" }
                : step,
      );
  }
  if (!workspaceTabsEnabled || steps.length === 0) return steps;
  return [
    {
      id: "workspace-page-tabs",
      target: tutorialTarget("workspace-tabs"),
      titleKey: "tutorial.workspace.tabsTitle",
      bodyKey: "tutorial.workspace.tabsBody",
      placement: "bottom",
    },
    ...steps,
  ];
}
