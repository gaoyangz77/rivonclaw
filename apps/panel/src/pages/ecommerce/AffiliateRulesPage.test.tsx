// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";

const store = vi.hoisted(() => ({
  // The list rows of the groups read the shops and the account defaults.
  shops: [] as unknown[],
  shopSettingDefaults: null as unknown,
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

function renderRules() {
  render(
    <ToastProvider>
      <AffiliateRulesPage />
    </ToastProvider>,
  );
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

const nav = () => screen.getByRole("navigation", { name: i18n.t("shopSettings.groupList.title") });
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
    expect(screen.queryAllByRole("heading", { level: 2 }).every((heading) => !nav().contains(heading))).toBe(true);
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

  it("shows the AI switch in its own pane, with no separate set-up panel above it", () => {
    renderRules();
    const aiSwitch = screen.getByTestId("group-affiliateAiEnabled");
    expect(aiSwitch.closest('[data-tutorial-id="affiliate-rules-ai-switch"]')).toBeTruthy();
    expect(document.querySelector('[data-tutorial-id="affiliate-rules-gate"]')).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});
