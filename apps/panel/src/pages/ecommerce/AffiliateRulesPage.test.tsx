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
// The AI switch section loads shops and defaults itself; a stub marks where it sits.
vi.mock("./components/AffiliateAiSwitchSection.js", () => ({
  AffiliateAiSwitchSection: () => <div data-testid="ai-switch" />,
}));
// The shop-exception browser loads shops and defaults; a stub marks that it was mounted.
vi.mock("../../components/rules/SettingGroupBrowser.js", () => ({
  SettingGroupBrowser: ({ groups }: { groups: readonly unknown[] }) => (
    <div data-testid="group-browser">{groups.length}</div>
  ),
}));

import { AffiliateRulesPage } from "./AffiliateRulesPage.js";
import { AffiliateShopExceptionSettings } from "./components/AffiliateShopExceptionSettings.js";
import { AFFILIATE_SETTING_GROUPS } from "./affiliate-setting-groups.js";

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

const gate = () => document.querySelector<HTMLElement>('[data-tutorial-id="affiliate-rules-gate"]')!;
const account = () => document.querySelector('[data-tutorial-id="affiliate-rules-account"]')!;

describe("Creator rules page", () => {
  it("puts the AI switch at the very top, above the setup gate and the account-wide rules", () => {
    renderRules();
    const aiSwitch = screen.getByTestId("ai-switch");
    expect(aiSwitch.compareDocumentPosition(gate()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(aiSwitch.compareDocumentPosition(account()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The switch is not one of the detail settings in the exception list.
    expect(screen.getByTestId("group-browser").textContent).toBe("4");
  });

  it("holds the AI gate first, then the account-wide rules, then the shop exception settings", () => {
    renderRules();

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      i18n.t("ecommerce.affiliateRules.title"),
    );
    expect(gate()).toBeTruthy();
    expect(account()).toBeTruthy();
    expect(gate().compareDocumentPosition(account()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: i18n.t("ecommerce.affiliateRules.accountRulesTitle") }),
    ).toBeTruthy();
    for (const id of ["lookback", "approval-policies", "creator-business"]) {
      expect(account().contains(screen.getByTestId(id)), id).toBe(true);
    }
    // The last section is the shared shell with the four registered Affiliate groups.
    expect(AFFILIATE_SETTING_GROUPS).toHaveLength(4);
    expect(screen.getByTestId("group-browser").textContent).toBe("4");
    const exceptions = document.querySelector('[data-tutorial-id="affiliate-rules-exceptions"]')!;
    expect(exceptions).toBeTruthy();
    expect(account().compareDocumentPosition(exceptions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: i18n.t("ecommerce.affiliateRules.shopExceptionsTitle") }),
    ).toBeTruthy();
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

describe("shop exception settings section", () => {
  const registration = {
    group: "AFFILIATE_BUSINESS_PROMPT" as never,
    ListItem: () => null,
    Section: () => null,
  };

  it("renders nothing without registered groups", () => {
    const { container } = render(<AffiliateShopExceptionSettings groups={[]} />);
    expect(container.innerHTML).toBe("");
  });

  it("shows the shared shell under its own heading as soon as a group is registered", () => {
    render(<AffiliateShopExceptionSettings groups={[registration]} />);
    expect(
      screen.getByRole("heading", { name: i18n.t("ecommerce.affiliateRules.shopExceptionsTitle") }),
    ).toBeTruthy();
    expect(screen.getByTestId("group-browser").textContent).toBe("1");
  });
});
