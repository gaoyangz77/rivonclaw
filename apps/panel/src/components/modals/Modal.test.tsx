// @vitest-environment jsdom

import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { MotionGlobalConfig } from "motion/react";
import { Modal } from "./Modal.js";

afterEach(cleanup);

function NestedPortalModal() {
  const [open, setOpen] = useState(false);

  return (
    <div data-testid="shop-modal">
      <button type="button" onClick={() => setOpen(true)}>
        Experiment settings
      </button>
      <div data-testid="clipped-parent">
        <Modal isOpen={open} onClose={() => setOpen(false)} title="Unpaid order experiment" portal>
          <p>Experiment workspace</p>
        </Modal>
      </div>
    </div>
  );
}

function StackedPortalModals() {
  const [parentOpen, setParentOpen] = useState(true);
  const [childOpen, setChildOpen] = useState(false);

  return (
    <>
      <Modal isOpen={parentOpen} onClose={() => setParentOpen(false)} title="BD details" portal>
        <button type="button" onClick={() => setChildOpen(true)}>
          Connect WhatsApp
        </button>
      </Modal>
      <Modal
        isOpen={childOpen}
        onClose={() => setChildOpen(false)}
        title="WhatsApp connection"
        portal
      >
        <p>Scan the QR code</p>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  it("keeps only the title in the fixed header when body lead content is provided", () => {
    render(
      <Modal
        isOpen
        onClose={() => undefined}
        title="Campaign detail"
        bodyLeadContent={<section>Campaign summary</section>}
      >
        <section>Campaign funnel</section>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog", { name: "Campaign detail" });
    expect(dialog.className).toContain("tk-v1-modal");
    expect(dialog.parentElement?.parentElement).toBe(document.body);
    const scrollRegion = dialog.querySelector(".modal-scroll-region");
    expect(scrollRegion?.textContent).toContain("Campaign summary");
    expect(scrollRegion?.textContent).toContain("Campaign funnel");
    expect(scrollRegion?.contains(screen.getByRole("heading", { name: "Campaign detail" }))).toBe(
      false,
    );
  });

  it("can omit the visible header while retaining an accessible dialog name", () => {
    render(
      <Modal
        isOpen
        onClose={() => undefined}
        title="Campaign detail"
        hideHeader
        bodyLeadContent={<section>Campaign controls and summary</section>}
      >
        <section>Campaign funnel</section>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog", { name: "Campaign detail" });
    expect(dialog.querySelector(".modal-header")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Campaign detail" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(dialog.querySelector(".modal-scroll-region")?.textContent).toContain(
      "Campaign controls and summary",
    );
  });

  it("renders a portal modal outside a clipped parent and leaves the parent open when closed", () => {
    render(<NestedPortalModal />);
    const trigger = screen.getByRole("button", { name: "Experiment settings" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Unpaid order experiment" });
    const backdrop = dialog.parentElement;
    expect(backdrop?.parentElement).toBe(document.body);
    expect(screen.getByTestId("clipped-parent").contains(dialog)).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByRole("dialog", { name: "Unpaid order experiment" })).toBeNull();
    expect(screen.getByTestId("shop-modal")).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Experiment settings" }),
    );
  });

  it("closes only the topmost portal modal when dialogs are stacked", () => {
    render(<StackedPortalModals />);
    fireEvent.click(screen.getByRole("button", { name: "Connect WhatsApp" }));

    expect(screen.getByRole("dialog", { name: "BD details" })).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "WhatsApp connection" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog", { name: "WhatsApp connection" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "BD details" })).toBeTruthy();
  });

  it("locks page scrolling until the last stacked modal closes", async () => {
    document.documentElement.style.overflow = "scroll";
    document.body.style.overflow = "auto";

    render(<StackedPortalModals />);

    await waitFor(() => {
      expect(document.documentElement.style.overflow).toBe("hidden");
      expect(document.body.style.overflow).toBe("hidden");
    });

    fireEvent.click(screen.getByRole("button", { name: "Connect WhatsApp" }));
    fireEvent.keyDown(document, { key: "Escape" });

    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    await waitFor(() => {
      expect(document.documentElement.style.overflow).toBe("scroll");
      expect(document.body.style.overflow).toBe("auto");
    });
  });

  it("keeps a deprecated pixel maxWidth for callers that still pass one", () => {
    render(
      <Modal isOpen onClose={() => {}} title="Legacy width" maxWidth={720}>
        <p>Body</p>
      </Modal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Legacy width" });
    expect(dialog.style.maxWidth).toBe("720px");
    expect(dialog.className).not.toContain("tk-v1-modal-size-");
  });

  it("takes its width from the size scale, which wins over a pixel maxWidth", () => {
    render(
      <Modal isOpen onClose={() => {}} title="Scaled width" size="lg" maxWidth={720}>
        <p>Body</p>
      </Modal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Scaled width" });
    expect(dialog.classList.contains("tk-v1-modal-size-lg")).toBe(true);
    expect(dialog.style.maxWidth).toBe("");
  });

  it("plays its exit with its last content when animations run, then unmounts", () => {
    vi.useFakeTimers();
    MotionGlobalConfig.skipAnimations = false;
    try {
      function Record() {
        const [record, setRecord] = useState<string | null>("Order 42");
        return (
          <Modal isOpen={record !== null} onClose={() => setRecord(null)} title="Record">
            <p>{record ?? "empty"}</p>
          </Modal>
        );
      }
      render(<Record />);
      fireEvent.click(screen.getByRole("button", { name: "Close" }));

      const backdrop = document.body.querySelector(".modal-backdrop");
      expect(backdrop?.getAttribute("data-state")).toBe("closed");
      expect(backdrop?.textContent).toContain("Order 42");
      expect(screen.queryByRole("dialog")).toBeNull();

      act(() => {
        vi.advanceTimersByTime(140);
      });
      expect(document.body.querySelector(".modal-backdrop")).toBeNull();
    } finally {
      MotionGlobalConfig.skipAnimations = true;
      vi.useRealTimers();
    }
  });

  it("unmounts in the same render when animations are skipped", () => {
    function Toggle() {
      const [open, setOpen] = useState(true);
      return (
        <Modal isOpen={open} onClose={() => setOpen(false)} title="Instant">
          <p>Body</p>
        </Modal>
      );
    }
    render(<Toggle />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(document.body.querySelector(".modal-backdrop")).toBeNull();
  });
});
