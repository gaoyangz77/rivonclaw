// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CloseoutStatusModel } from "@rivonclaw/core/models";
import i18n from "../../i18n/index.js";
import { CloseoutSubmitError } from "../../api/closeout.js";

const mocks = vi.hoisted(() => ({
  submitCloseout: vi.fn(),
  trackEvent: vi.fn(),
  runtime: null as unknown,
  entity: { currentUser: null as unknown },
}));

vi.mock("../../api/closeout.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../api/closeout.js")>()),
  submitCloseout: mocks.submitCloseout,
}));
vi.mock("../../api/settings.js", () => ({ trackEvent: mocks.trackEvent }));
vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => mocks.runtime,
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => mocks.entity }));
vi.mock("../modals/AuthModal.js", () => ({
  AuthModal: ({ isOpen }: { isOpen: boolean }) => (isOpen ? <div data-testid="auth-modal" /> : null),
}));

const { DesktopCloseoutGate } = await import("./DesktopCloseoutGate.js");
const { DeprecatedDesktopBanner } = await import("./DeprecatedDesktopBanner.js");

const StoreModel = CloseoutStatusModel.actions((self) => ({
  set(values: { enabled?: boolean; submittedAt?: string }) {
    Object.assign(self, values);
  },
}));
let closeout: ReturnType<typeof StoreModel.create>;

const RECEIPT = {
  receipt: { submittedAt: "2026-12-02T10:00:00Z", wechatAccounts: 2, feishuAccounts: 1, scheduledTasks: 3, files: 4 },
  skipped: { weixin: [], feishu: [] },
  filesOverTotalCap: 0,
};
const t = (key: string, options?: Record<string, unknown>) => i18n.t(`closeout.${key}`, { lng: "en", ...options });

beforeEach(async () => {
  vi.clearAllMocks();
  await i18n.changeLanguage("en");
  closeout = StoreModel.create({});
  mocks.runtime = { closeout };
  mocks.entity.currentUser = { userId: "u1" };
});
afterEach(cleanup);

describe("DesktopCloseoutGate", () => {
  it("renders nothing while the gate is off or the device already migrated", () => {
    const { container } = render(<DesktopCloseoutGate />);
    expect(container.innerHTML).toBe("");
    act(() => closeout.set({ enabled: true, submittedAt: "2026-12-01T00:00:00Z" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("blocks with a modal that Escape cannot close, and offers the migrate button when signed in", () => {
    closeout.set({ enabled: true });
    render(<DesktopCloseoutGate />);
    expect(screen.getByRole("dialog", { name: t("modalTitle") })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: t("migrate") })).toBeTruthy();
    expect(screen.queryByText(t("signInRequired"))).toBeNull();
  });

  it("asks for sign-in first when signed out, and opens the sign-in modal", () => {
    closeout.set({ enabled: true });
    mocks.entity.currentUser = null;
    render(<DesktopCloseoutGate />);
    expect(screen.getByText(t("signInRequired"))).toBeTruthy();
    expect(screen.queryByRole("button", { name: t("migrate") })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: t("signIn") }));
    expect(screen.getByTestId("auth-modal")).toBeTruthy();
  });

  it("shows a translated error with the server detail and lets the person retry", async () => {
    closeout.set({ enabled: true });
    mocks.submitCloseout
      .mockRejectedValueOnce(new CloseoutSubmitError("GATEWAY_NOT_READY", "gateway down"))
      .mockResolvedValueOnce(RECEIPT);
    render(<DesktopCloseoutGate />);
    fireEvent.click(screen.getByRole("button", { name: t("migrate") }));
    expect(await screen.findByText(t("errors.GATEWAY_NOT_READY"))).toBeTruthy();
    expect(screen.getByText(t("errorDetail", { detail: "gateway down" }))).toBeTruthy();
    expect(mocks.trackEvent).toHaveBeenCalledWith("closeout.failed", { code: "GATEWAY_NOT_READY" });

    fireEvent.click(screen.getByRole("button", { name: t("retry") }));
    expect(await screen.findByRole("dialog", { name: t("resultTitle") })).toBeTruthy();
    expect(mocks.submitCloseout).toHaveBeenCalledTimes(2);
  });

  it("explains that a failed removal keeps the accounts that were already removed", async () => {
    closeout.set({ enabled: true });
    mocks.submitCloseout.mockRejectedValueOnce(new CloseoutSubmitError("RELEASE_FAILED", "EBUSY"));
    render(<DesktopCloseoutGate />);
    fireEvent.click(screen.getByRole("button", { name: t("migrate") }));
    expect(await screen.findByText(t("errors.RELEASE_FAILED"))).toBeTruthy();
    expect(screen.getByRole("button", { name: t("retry") })).toBeTruthy();
  });

  it("tells the person the web version takes the channels over and this app runs none", () => {
    closeout.set({ enabled: true });
    render(<DesktopCloseoutGate />);
    expect(screen.getByText(t("modalHandover"))).toBeTruthy();
    expect(t("modalHandover")).toContain("web version takes them over");
  });

  it("falls back to a generic message for an unnamed failure", async () => {
    closeout.set({ enabled: true });
    mocks.submitCloseout.mockRejectedValueOnce(new Error("socket hang up"));
    render(<DesktopCloseoutGate />);
    fireEvent.click(screen.getByRole("button", { name: t("migrate") }));
    expect(await screen.findByText(t("errors.UNKNOWN"))).toBeTruthy();
  });

  it("keeps the receipt on screen after the device flips to submitted, until Continue", async () => {
    closeout.set({ enabled: true });
    mocks.submitCloseout.mockImplementation(async () => {
      closeout.set({ submittedAt: RECEIPT.receipt.submittedAt }); // the SSE patch lands first
      return { ...RECEIPT, skipped: { weixin: ["ghost-im-bot"], feishu: [] }, filesOverTotalCap: 2 };
    });
    render(<DesktopCloseoutGate />);
    fireEvent.click(screen.getByRole("button", { name: t("migrate") }));

    const dialog = await screen.findByRole("dialog", { name: t("resultTitle") });
    expect(dialog.textContent).toContain(t("resultCounts", { wechat: 2, feishu: 1, tasks: 3, files: 4 }));
    expect(dialog.textContent).toContain(t("skippedAccounts", { ids: "ghost-im-bot" }));
    expect(dialog.textContent).toContain(t("filesOverCap", { count: 2 }));
    expect(mocks.trackEvent).toHaveBeenCalledWith("closeout.submitted");

    fireEvent.click(screen.getByRole("button", { name: t("done") }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("DeprecatedDesktopBanner", () => {
  it("is absent until the device has migrated", () => {
    closeout.set({ enabled: true });
    const { container } = render(<DeprecatedDesktopBanner />);
    expect(container.innerHTML).toBe("");
  });

  it("is absent when the gate does not apply", () => {
    closeout.set({ submittedAt: "2026-12-02T10:00:00Z" });
    const { container } = render(<DeprecatedDesktopBanner />);
    expect(container.innerHTML).toBe("");
  });

  it("states that Desktop is retired and links the web address", () => {
    closeout.set({ enabled: true, submittedAt: "2026-12-02T10:00:00Z" });
    render(<DeprecatedDesktopBanner />);
    const banner = screen.getByRole("alert");
    expect(banner.textContent).toContain(t("bannerTitle"));
    const link = screen.getByRole("link") as HTMLAnchorElement;
    expect(link.href).toMatch(/^https:\/\/[^/]+\/$/);
    expect(link.target).toBe("_blank");
    expect(banner.textContent).toContain(link.href);
  });
});
