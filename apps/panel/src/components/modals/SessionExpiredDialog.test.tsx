// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { observable, runInAction } from "mobx";
import "../../i18n/index.js";
import i18n from "../../i18n/index.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import { SessionExpiredDialog } from "./SessionExpiredDialog.js";

const text = (key: string) => i18n.t(`workspace.${key}`, { lng: "en" });
let previous: HostAdapter;
const needed = observable.box(false);
const signInAgain = {
  needed: () => needed.get(),
  open: vi.fn(),
  resume: vi.fn(async () => false),
};

beforeEach(async () => {
  await i18n.changeLanguage("en");
  previous = getHost();
  runInAction(() => needed.set(false));
  signInAgain.open.mockClear();
  signInAgain.resume.mockReset().mockResolvedValue(false);
});

afterEach(() => {
  cleanup();
  installHost(previous);
});

const withHost = (auth: Partial<HostAdapter["auth"]>) =>
  installHost({ ...previous, auth: { ...previous.auth, ...auth } } as HostAdapter);

describe("SessionExpiredDialog", () => {
  it("is nothing on a host that reports a lost session another way", () => {
    withHost({ signInAgain: undefined });
    const { container } = render(<SessionExpiredDialog />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("appears when the session ends, cannot be dismissed, and opens sign-in in another tab", () => {
    withHost({ signInAgain });
    render(<SessionExpiredDialog />);
    expect(screen.queryByRole("dialog")).toBeNull();

    act(() => runInAction(() => needed.set(true)));
    const dialog = screen.getByRole("dialog", { name: text("sessionExpiredTitle") });
    expect(dialog.textContent).toContain(text("sessionExpiredBody"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: text("sessionExpiredSignIn") }));
    expect(signInAgain.open).toHaveBeenCalledOnce();
  });

  it("looks for the new session when the person comes back to the tab, and goes away once there is one", async () => {
    withHost({ signInAgain });
    render(<SessionExpiredDialog />);
    act(() => runInAction(() => needed.set(true)));

    signInAgain.resume.mockImplementation(async () => {
      runInAction(() => needed.set(false));
      return true;
    });
    act(() => void window.dispatchEvent(new Event("focus")));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(signInAgain.resume).toHaveBeenCalledOnce();

    // Nothing is checked once the session is back.
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(signInAgain.resume).toHaveBeenCalledOnce();
  });

  it("says so when the person claims to be signed in and is not", async () => {
    withHost({ signInAgain });
    render(<SessionExpiredDialog />);
    act(() => runInAction(() => needed.set(true)));
    expect(screen.queryByText(text("sessionExpiredStillOut"))).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: text("sessionExpiredResume") }));
    await waitFor(() => expect(screen.getByText(text("sessionExpiredStillOut"))).toBeTruthy());
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
