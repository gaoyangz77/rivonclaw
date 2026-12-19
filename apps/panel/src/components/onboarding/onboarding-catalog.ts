import jiangPortrait from "../../assets/onboarding/personas/jiang-concierge.webp";
import linPortrait from "../../assets/onboarding/personas/lin-cs-lead.webp";
import luPortrait from "../../assets/onboarding/personas/lu-creator-lead.webp";
import zhiweiPortrait from "../../assets/onboarding/personas/zhiwei-ops-analyst.webp";
import csRedlineGuide from "../../assets/guides/guide-cs-redline-approval.png";
import creatorSampleGuide from "../../assets/guides/guide-creator-sample-review.png";
import opsDailyGuide from "../../assets/guides/guide-ops-daily-patrol.png";
import knowledgeGuide from "../../assets/guides/guide-knowledge-and-rules.png";
import type {
  OnboardingGoal,
  OnboardingMilestoneKey,
  OnboardingSandboxKey,
  OnboardingWizardTarget,
} from "../../lib/onboarding-state.js";

/** The four AI specialists of the onboarding, in the order the goal picker shows them. */
export type OnboardingPersonaId = "jiang" | "lin" | "lu" | "zhiwei";

export interface OnboardingPersona {
  id: OnboardingPersonaId;
  portrait: string;
  nameKey: string;
  titleKey: string;
  summaryKey: string;
  /** The goal the persona stands for in the picker; Jiang stands for "show everything". */
  goal: OnboardingGoal;
  /** The tryout this persona runs, if any. */
  sandbox: OnboardingSandboxKey | null;
}

export const ONBOARDING_PERSONAS: readonly OnboardingPersona[] = [
  {
    id: "jiang",
    portrait: jiangPortrait,
    nameKey: "onboardingHub.persona.jiang.name",
    titleKey: "onboardingHub.persona.jiang.title",
    summaryKey: "onboardingHub.persona.jiang.summary",
    goal: "all",
    sandbox: null,
  },
  {
    id: "lin",
    portrait: linPortrait,
    nameKey: "onboardingHub.persona.lin.name",
    titleKey: "onboardingHub.persona.lin.title",
    summaryKey: "onboardingHub.persona.lin.summary",
    goal: "cs",
    sandbox: "cs",
  },
  {
    id: "lu",
    portrait: luPortrait,
    nameKey: "onboardingHub.persona.lu.name",
    titleKey: "onboardingHub.persona.lu.title",
    summaryKey: "onboardingHub.persona.lu.summary",
    goal: "affiliate",
    sandbox: "affiliate",
  },
  {
    id: "zhiwei",
    portrait: zhiweiPortrait,
    nameKey: "onboardingHub.persona.zhiwei.name",
    titleKey: "onboardingHub.persona.zhiwei.title",
    summaryKey: "onboardingHub.persona.zhiwei.summary",
    goal: "ops",
    sandbox: "ops",
  },
];

export function onboardingPersona(id: OnboardingPersonaId): OnboardingPersona {
  return ONBOARDING_PERSONAS.find((persona) => persona.id === id)!;
}

/** The persona who speaks for each first-run guide step (drawer hints, page step cards). */
export const MILESTONE_PERSONA: Record<OnboardingMilestoneKey, OnboardingPersonaId> = {
  shopConnectedAndDiagnosed: "jiang",
  affiliateQuickstartDone: "lu",
  csQuickstartDone: "lin",
  chatDiagnosisDone: "zhiwei",
};

/** The persona whose tryout and steps come first for a goal; `all` keeps the default order. */
export const GOAL_SANDBOX: Record<OnboardingGoal, OnboardingSandboxKey> = {
  all: "cs",
  cs: "cs",
  affiliate: "affiliate",
  ops: "ops",
};

export const SANDBOX_GUIDE: Record<OnboardingSandboxKey, string> = {
  cs: csRedlineGuide,
  affiliate: creatorSampleGuide,
  ops: opsDailyGuide,
};

export interface OnboardingCapabilityRoute {
  path: string;
  labelKey: string;
  /** The quick-start wizard to open on arrival. */
  wizard?: OnboardingWizardTarget;
}

export type OnboardingCapabilityId =
  | "shopOauth"
  | "productKnowledge"
  | "notifyChannels"
  | "teamRoles"
  | "campaignWizard"
  | "creatorWorkbench"
  | "creatorLibrary"
  | "creatorAnalytics"
  | "creatorTeamRules"
  | "csReception"
  | "afterSales"
  | "unpaidNudge"
  | "badReview"
  | "aiChat"
  | "dailyCrons"
  | "shopAnalytics";

export interface OnboardingCapability {
  id: OnboardingCapabilityId;
  persona: OnboardingPersonaId;
  titleKey: string;
  descKey: string;
  /** Where it lives, most useful first. Routes the host cannot serve are hidden. */
  routes: readonly OnboardingCapabilityRoute[];
  /** A redrawn screen of the capability, opened large on click. */
  guide?: string;
  guideAltKey?: string;
  /** The first-run milestone that means the capability is already in use. */
  milestone?: OnboardingMilestoneKey;
}

/** The 16 core capabilities of the atlas, grouped by the persona who owns them. */
export const ONBOARDING_CAPABILITIES: readonly OnboardingCapability[] = [
  {
    id: "shopOauth",
    persona: "jiang",
    titleKey: "onboardingHub.cap.shopOauth.title",
    descKey: "onboardingHub.cap.shopOauth.desc",
    routes: [{ path: "/commerce/shops", labelKey: "onboardingHub.route.shops" }],
    milestone: "shopConnectedAndDiagnosed",
  },
  {
    id: "productKnowledge",
    persona: "jiang",
    titleKey: "onboardingHub.cap.productKnowledge.title",
    descKey: "onboardingHub.cap.productKnowledge.desc",
    routes: [{ path: "/commerce/product-knowledge", labelKey: "onboardingHub.route.knowledge" }],
    guide: knowledgeGuide,
    guideAltKey: "onboardingHub.cap.productKnowledge.title",
  },
  {
    id: "notifyChannels",
    persona: "jiang",
    titleKey: "onboardingHub.cap.notifyChannels.title",
    descKey: "onboardingHub.cap.notifyChannels.desc",
    routes: [{ path: "/connections/channels", labelKey: "onboardingHub.route.channels" }],
  },
  {
    id: "teamRoles",
    persona: "jiang",
    titleKey: "onboardingHub.cap.teamRoles.title",
    descKey: "onboardingHub.cap.teamRoles.desc",
    routes: [{ path: "/account/members", labelKey: "onboardingHub.route.members" }],
  },
  {
    id: "campaignWizard",
    persona: "lu",
    titleKey: "onboardingHub.cap.campaignWizard.title",
    descKey: "onboardingHub.cap.campaignWizard.desc",
    routes: [
      {
        path: "/commerce/affiliate/campaigns",
        labelKey: "onboardingHub.route.campaigns",
        wizard: "affiliate",
      },
    ],
    milestone: "affiliateQuickstartDone",
  },
  {
    id: "creatorWorkbench",
    persona: "lu",
    titleKey: "onboardingHub.cap.creatorWorkbench.title",
    descKey: "onboardingHub.cap.creatorWorkbench.desc",
    routes: [{ path: "/commerce/affiliate/workbench", labelKey: "onboardingHub.route.workbench" }],
    guide: creatorSampleGuide,
    guideAltKey: "onboardingHub.sandboxAffiliate.guideAlt",
  },
  {
    id: "creatorLibrary",
    persona: "lu",
    titleKey: "onboardingHub.cap.creatorLibrary.title",
    descKey: "onboardingHub.cap.creatorLibrary.desc",
    routes: [{ path: "/commerce/affiliate/creators", labelKey: "onboardingHub.route.creators" }],
  },
  {
    id: "creatorAnalytics",
    persona: "lu",
    titleKey: "onboardingHub.cap.creatorAnalytics.title",
    descKey: "onboardingHub.cap.creatorAnalytics.desc",
    routes: [{ path: "/commerce/affiliate/analytics", labelKey: "onboardingHub.route.analytics" }],
  },
  {
    id: "creatorTeamRules",
    persona: "lu",
    titleKey: "onboardingHub.cap.creatorTeamRules.title",
    descKey: "onboardingHub.cap.creatorTeamRules.desc",
    routes: [
      { path: "/commerce/affiliate/rules", labelKey: "onboardingHub.route.rules" },
      { path: "/commerce/affiliate/team", labelKey: "onboardingHub.route.team" },
    ],
  },
  {
    id: "csReception",
    persona: "lin",
    titleKey: "onboardingHub.cap.csReception.title",
    descKey: "onboardingHub.cap.csReception.desc",
    routes: [
      {
        path: "/commerce/customer-service/conversations",
        labelKey: "onboardingHub.route.conversations",
        wizard: "cs",
      },
    ],
    guide: csRedlineGuide,
    guideAltKey: "onboardingHub.sandboxCs.guideAlt",
    milestone: "csQuickstartDone",
  },
  {
    id: "afterSales",
    persona: "lin",
    titleKey: "onboardingHub.cap.afterSales.title",
    descKey: "onboardingHub.cap.afterSales.desc",
    routes: [
      { path: "/commerce/customer-service/after-sales", labelKey: "onboardingHub.route.afterSales" },
    ],
  },
  {
    id: "unpaidNudge",
    persona: "lin",
    titleKey: "onboardingHub.cap.unpaidNudge.title",
    descKey: "onboardingHub.cap.unpaidNudge.desc",
    routes: [
      { path: "/commerce/customer-service/rules", labelKey: "onboardingHub.route.csRules" },
      {
        path: "/commerce/customer-service/performance",
        labelKey: "onboardingHub.route.performance",
      },
    ],
  },
  {
    id: "badReview",
    persona: "lin",
    titleKey: "onboardingHub.cap.badReview.title",
    descKey: "onboardingHub.cap.badReview.desc",
    routes: [
      { path: "/commerce/customer-service/bad-reviews", labelKey: "onboardingHub.route.badReviews" },
    ],
  },
  {
    id: "aiChat",
    persona: "zhiwei",
    titleKey: "onboardingHub.cap.aiChat.title",
    descKey: "onboardingHub.cap.aiChat.desc",
    routes: [{ path: "/", labelKey: "onboardingHub.route.chat" }],
    milestone: "chatDiagnosisDone",
  },
  {
    id: "dailyCrons",
    persona: "zhiwei",
    titleKey: "onboardingHub.cap.dailyCrons.title",
    descKey: "onboardingHub.cap.dailyCrons.desc",
    routes: [{ path: "/automation/crons", labelKey: "onboardingHub.route.crons" }],
    guide: opsDailyGuide,
    guideAltKey: "onboardingHub.sandboxOps.guideAlt",
  },
  {
    id: "shopAnalytics",
    persona: "zhiwei",
    titleKey: "onboardingHub.cap.shopAnalytics.title",
    descKey: "onboardingHub.cap.shopAnalytics.desc",
    routes: [
      { path: "/commerce/shop-analytics", labelKey: "onboardingHub.route.shopAnalytics" },
      { path: "/commerce/ads", labelKey: "onboardingHub.route.ads" },
      { path: "/commerce/inventory", labelKey: "onboardingHub.route.inventory" },
    ],
  },
];
