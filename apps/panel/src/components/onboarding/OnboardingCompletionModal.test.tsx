// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import panelI18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  getOnboardingAssistantUiSnapshot,
  getOnboardingStateSnapshot,
  openOnboardingCompletionModal,
  resetOnboardingStateForTests,
} from "../../lib/onboarding-state.js";
import { OnboardingCompletionModal } from "./OnboardingCompletionModal.js";

describe("OnboardingCompletionModal", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await panelI18n.changeLanguage("zh");
    installHost({
      kind: "web",
      capabilities: new Set(["backendChat"]),
    } as unknown as HostAdapter);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders congratulatory copy, completed milestone badges, settings cards, and localized manual link", async () => {
    openOnboardingCompletionModal();
    const onNavigate = vi.fn();

    render(<OnboardingCompletionModal onNavigate={onNavigate} />);

    expect(screen.getByTestId("onboarding-completion-modal")).toBeTruthy();
    expect(screen.getByText(/恭喜你完成了所有新手引导/)).toBeTruthy();
    expect(screen.getByText("已连接店铺")).toBeTruthy();
    expect(screen.getByText("已体验 AI 对话")).toBeTruthy();

    const manualLink = screen.getByTestId("onboarding-completion-manual-link") as HTMLAnchorElement;
    expect(manualLink.getAttribute("href")).toMatch(/\/manual\/zh\/$/);
    expect(manualLink.getAttribute("target")).toBe("_blank");

    fireEvent.click(screen.getByTestId("onboarding-completion-go-cs-rules"));
    expect(onNavigate).toHaveBeenCalledWith("/commerce/customer-service/rules");
    expect(getOnboardingAssistantUiSnapshot().completionModalOpen).toBe(false);
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.onboardingCompletionModal).toBe(true);
  });

  it("switches manual link to /manual/en/ in English and dismisses assistant on primary CTA", async () => {
    await panelI18n.changeLanguage("en");
    openOnboardingCompletionModal();

    render(<OnboardingCompletionModal onNavigate={vi.fn()} />);

    const manualLink = screen.getByTestId("onboarding-completion-manual-link") as HTMLAnchorElement;
    expect(manualLink.getAttribute("href")).toMatch(/\/manual\/en\/$/);

    fireEvent.click(screen.getByTestId("onboarding-completion-start-using"));
    expect(getOnboardingAssistantUiSnapshot().completionModalOpen).toBe(false);
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.onboardingCompletionModal).toBe(true);
  });

  it("shows the four specialists on duty and leads to the 16-capability atlas", () => {
    openOnboardingCompletionModal();
    const onNavigate = vi.fn();
    render(<OnboardingCompletionModal onNavigate={onNavigate} />);

    const team = screen.getByTestId("onboarding-completion-team");
    for (const name of ["阿匠", "林溪", "陆远", "知微"]) {
      expect(team.textContent).toContain(name);
    }
    fireEvent.click(screen.getByTestId("onboarding-completion-open-atlas"));
    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
    expect(getOnboardingAssistantUiSnapshot().completionModalOpen).toBe(false);
  });
});
