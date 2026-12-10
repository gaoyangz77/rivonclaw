// @vitest-environment jsdom
import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import {
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
} from "../../api/shops-queries.js";

const store = vi.hoisted(() => ({
  // The list rows of the groups read the shops and the account defaults.
  shops: [] as unknown[],
  shopSettingDefaults: null as unknown,
  affiliateWorkspace: {
    operationalSettings: null as { onboardingCompletedAt: string | null } | null,
    setAffiliateOperationalSettings: vi.fn(),
  },
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
// The three account-wide panels have their own tests; this one is about where they sit.
vi.mock("./components/AffiliateMessageLookbackPanel.js", () => ({
  AffiliateMessageLookbackPanel: () => <div data-testid="lookback" />,
}));
vi.mock("./components/AffiliateApprovalPolicyPanel.js", () => ({
  AffiliateApprovalPolicyPanel: () => <div data-testid="approval-policies" />,
}));
vi.mock("./components/AffiliateCreatorBusinessSettingsPanel.js", () => ({
  AffiliateCreatorBusinessSettingsPanel: () => <div data-testid="creator-business" />,
}));
// The shared shell loads the shops and defaults, and its section edits a group; stubs mark which one is shown.
vi.mock("../../components/rules/RulesLoadGate.js", () => ({
  RulesLoadGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("../../components/rules/SettingGroupSection.js", () => ({
  SettingGroupSection: ({ descriptor }: { descriptor: { id: string } }) => (
    <div data-testid={`group-${descriptor.id}`} />
  ),
}));

import { AffiliateRulesPage } from "./AffiliateRulesPage.js";
import { AFFILIATE_RULES_ENTRIES } from "./affiliate-rules-entries.js";

const settings = (onboardingCompletedAt: string | null) => ({
  __typename: "AffiliateOperationalSettings" as const,
  id: "settings",
  userId: "seller",
  unrepliedMessageLookbackDays: 7,
  autoClaimOnSampleApproval: false,
  autoReleaseOnSampleRejection: false,
  releaseBeforeSampleExpiryHours: null,
  onboardingCompletedAt,
});

function renderRules(
  completedAt: string | null = null,
  extraMocks: Array<Record<string, unknown>> = [],
) {
  store.affiliateWorkspace.operationalSettings = completedAt
    ? { onboardingCompletedAt: completedAt }
    : null;
  render(
    <MockedProvider
      mocks={
        [
          {
            request: { query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY },
            result: { data: { affiliateOperationalSettings: settings(completedAt) } },
            maxUsageCount: 5,
          },
          ...extraMocks,
        ] as never
      }
    >
      <ToastProvider>
        <AffiliateRulesPage />
      </ToastProvider>
    </MockedProvider>,
  );
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  store.affiliateWorkspace.setAffiliateOperationalSettings.mockClear();
});
afterEach(cleanup);

const nav = () => screen.getByRole("navigation", { name: i18n.t("shopSettings.groupList.title") });
const gate = () => document.querySelector<HTMLElement>('[data-tutorial-id="affiliate-rules-gate"]')!;
const rowTitles = () =>
  within(nav())
    .getAllByRole("button")
    .map((row) => row.querySelector("strong, span")?.textContent);

describe("Creator rules page", () => {
  it("is a header over one list: the switch, the four settings (the minimum expected sales sits under Sample review), then the account-only rules under their label", () => {
    renderRules();

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      i18n.t("ecommerce.affiliateRules.title"),
    );
    expect(rowTitles()).toEqual([
      "AI Affiliate",
      "Sample review",
      "Reply to creators",
      "Daily outreach limit",
      "Post-fulfillment sales follow-up",
      "Approvals",
      "Creator Manager rules",
      "Message lookback",
    ]);
    expect(AFFILIATE_RULES_ENTRIES.map((entry) => entry.accountOnly ?? false)).toEqual([
      false, false, false, false, false, true, true, true,
    ]);
    const labels = [...nav().querySelectorAll(".tk-v1-selectable-list-label")].map((label) => label.textContent);
    expect(labels).toEqual([i18n.t("shopSettings.accountOnly.listLabel")]);
    // The label sits between the fifth and the sixth row.
    const label = nav().querySelector(".tk-v1-selectable-list-label")!;
    const rows = within(nav()).getAllByRole("button");
    expect(rows[4]!.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(label.compareDocumentPosition(rows[5]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Nothing is stacked outside the browser, below the header.
    expect(document.querySelector('[data-tutorial-id="affiliate-rules-header"]')).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).every((heading) => !nav().contains(heading))).toBe(true);
  });

  it("shows the selected entry's section in the detail pane", () => {
    renderRules();
    expect(screen.getByTestId("group-affiliateAiEnabled")).toBeTruthy();

    // Sample review stacks two sections: its own text, and the minimum expected sales below it.
    fireEvent.click(screen.getByRole("button", { name: /Sample review/ }));
    const sections = ["group-affiliateSampleReviewInstructions", "group-affiliateDecisionThresholds"].map((id) =>
      screen.getByTestId(id),
    );
    expect(sections[0]!.compareDocumentPosition(sections[1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByTestId("group-affiliateAiEnabled")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Reply to creators/ }));
    expect(screen.getByTestId("group-affiliateBusinessPrompt")).toBeTruthy();
    expect(screen.queryByTestId("group-affiliateDecisionThresholds")).toBeNull();

    for (const [title, id] of [
      ["Approvals", "approval-policies"],
      ["Creator Manager rules", "creator-business"],
      ["Message lookback", "lookback"],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(title) }));
      expect(screen.getByTestId(id), title).toBeTruthy();
      expect(screen.queryByTestId("group-affiliateDecisionThresholds")).toBeNull();
    }
  });

  it("keeps the set-up gate above the AI switch in the switch's own pane", () => {
    renderRules();
    const aiSwitch = screen.getByTestId("group-affiliateAiEnabled");
    expect(gate()).toBeTruthy();
    expect(gate().compareDocumentPosition(aiSwitch) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(aiSwitch.closest('[data-tutorial-id="affiliate-rules-ai-switch"]')).toBeTruthy();

    // The gate belongs to that entry: another entry shows none.
    fireEvent.click(screen.getByRole("button", { name: /Daily outreach limit/ }));
    expect(gate()).toBeNull();
  });

  it("keeps the setup gate as it was: confirm the protected list, then enable the AI", async () => {
    const completed = "2026-12-03T00:00:00Z";
    renderRules(null, [
      {
        request: { query: COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION },
        result: { data: { completeAffiliateOperationalOnboarding: settings(completed) } },
      },
    ]);

    const enable = screen.getByRole("button", {
      name: i18n.t("ecommerce.affiliateTeam.completeSetup"),
    });
    expect(enable).toHaveProperty("disabled", true);
    fireEvent.click(
      screen.getByRole("checkbox", { name: i18n.t("ecommerce.affiliateTeam.confirmBoundary") }),
    );
    expect(enable).toHaveProperty("disabled", false);
    fireEvent.click(enable);
    await waitFor(() =>
      expect(store.affiliateWorkspace.setAffiliateOperationalSettings).toHaveBeenCalledWith(
        expect.objectContaining({ onboardingCompletedAt: completed }),
      ),
    );
  });

  it("shows only the status once the AI is enabled, and still links to the protected list", () => {
    renderRules("2026-12-03T00:00:00Z");

    expect(screen.queryByRole("button", { name: i18n.t("ecommerce.affiliateTeam.completeSetup") })).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(gate().textContent).toContain(i18n.t("ecommerce.affiliateTeam.protectionBoundaryReady"));
    expect(
      within(gate()).getByRole("button", {
        name: i18n.t("ecommerce.affiliateRules.protectionListLink"),
      }),
    ).toBeTruthy();
  });

  it("sends the protected list link to the Creator list's protected tab", () => {
    const opened: unknown[] = [];
    const record = (event: Event) => opened.push((event as CustomEvent).detail);
    window.addEventListener("rivonclaw:open-route", record);
    renderRules();
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateRules.protectionListLink") }),
    );
    window.removeEventListener("rivonclaw:open-route", record);
    expect(opened).toEqual([{ path: "/commerce/affiliate/creators", view: { view: "protections" } }]);
  });
});
