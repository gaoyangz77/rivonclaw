import { describe, expect, it } from "vitest";
import {
  AFFILIATE_WORKBENCH_TABS,
  affiliateWorkbenchKind,
  affiliateWorkbenchTabs,
  affiliateWorkbenchTabTutorialId,
} from "./affiliate-workbench-tabs.js";
import {
  AFFILIATE_CREATORS_PAGE_TABS,
  resolveAffiliateCreatorsTab,
  visibleAffiliateCreatorsTabs,
} from "./affiliate-creators-tabs.js";

describe("the workbench's tabs", () => {
  it("are the two staff queues, then what the Agent hands over, in that order", () => {
    expect(affiliateWorkbenchTabs().map(({ id }) => id)).toEqual([
      "SAMPLES",
      "MESSAGES",
      "PENDING_AGENT",
      "ESCALATIONS",
      "ALL_AGENT",
    ]);
    expect(AFFILIATE_WORKBENCH_TABS).toEqual(affiliateWorkbenchTabs().map(({ id }) => id));
  });

  it("keep the staff queues and the Agent's work apart: the kind follows the tab", () => {
    expect(AFFILIATE_WORKBENCH_TABS.map(affiliateWorkbenchKind)).toEqual([
      "MANUAL",
      "MANUAL",
      "AGENT",
      "AGENT",
      "AGENT",
    ]);
  });

  it("show a number on three tabs only, each from its own sidebar count", () => {
    expect(
      affiliateWorkbenchTabs()
        .filter((tab) => tab.countKey)
        .map(({ id, countKey }) => [id, countKey]),
    ).toEqual([
      ["SAMPLES", "affiliateWorkbenchSamples"],
      ["MESSAGES", "affiliateWorkbenchMessages"],
      ["ESCALATIONS", "affiliateWorkbenchEscalations"],
    ]);
  });

  it("keep the tutorial targets the tutorials were written against", () => {
    expect(AFFILIATE_WORKBENCH_TABS.map(affiliateWorkbenchTabTutorialId)).toEqual([
      "affiliate-workbench-tab-samples",
      "affiliate-workbench-tab-messages",
      "affiliate-workbench-tab-pending-agent",
      "affiliate-workbench-tab-escalations",
      "affiliate-workbench-tab-all-agent",
    ]);
  });
});

describe("the creators page's tabs", () => {
  const visible = (canManageCreators: boolean, canSeePlatformCollaborations: boolean) =>
    visibleAffiliateCreatorsTabs({ canManageCreators, canSeePlatformCollaborations });

  it("show creators always, the protected list to creator managers, collaborations to who may open them", () => {
    expect(visible(true, true)).toEqual(["creators", "protections", "platform"]);
    expect(visible(true, false)).toEqual(["creators", "protections"]);
    expect(visible(false, true)).toEqual(["creators", "platform"]);
    // A staff profile without VIEW: the creators alone, so no tab bar is drawn.
    expect(visible(false, false)).toEqual(["creators"]);
    expect(AFFILIATE_CREATORS_PAGE_TABS).toEqual(["creators", "protections", "platform"]);
  });

  it("open the creators tab for a link to a tab the viewer may not see", () => {
    expect(resolveAffiliateCreatorsTab("platform", visible(false, false))).toBe("creators");
    expect(resolveAffiliateCreatorsTab("protections", visible(false, true))).toBe("creators");
    expect(resolveAffiliateCreatorsTab("platform", visible(false, true))).toBe("platform");
    expect(resolveAffiliateCreatorsTab("protections", visible(true, true))).toBe("protections");
  });
});
