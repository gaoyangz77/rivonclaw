// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { TkToastViewport, type TkToastRecord } from "./ToastViewport.js";

const TOAST: TkToastRecord = {
  key: 1,
  message: "Enter a product ID, or remove this row.",
  tone: "error",
  durationMs: 5000,
  closeLabel: "Close",
};

afterEach(() => {
  MotionGlobalConfig.skipAnimations = true;
  cleanup();
});

describe("TkToastViewport", () => {
  // The Panel mounts the viewport from ToastProvider in main.tsx, above the shell's LazyMotion in
  // App.tsx. With no motion features in reach, an `m` element keeps its `initial` style, so every
  // toast stayed at opacity 0 (2026-12-07 to 2026-12-11).
  it("fades a toast in when it is rendered outside the shell's motion root", async () => {
    MotionGlobalConfig.skipAnimations = false;
    // The viewport is mounted empty and a toast arrives later, as in the app. A toast present on
    // the first render skips its entry (`AnimatePresence initial={false}`) and would pass anyway.
    const { rerender } = render(<TkToastViewport toasts={[]} onDismiss={() => {}} />);
    rerender(<TkToastViewport toasts={[TOAST]} onDismiss={() => {}} />);

    const toast = screen.getByRole("alert");
    await waitFor(() => expect(toast.style.opacity).toBe("1"), { timeout: 2000 });
  });
});
