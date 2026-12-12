// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { TkButton, TkTabs } from "./Primitives.js";
import {
  TkConfirmDialog,
  TkInfoTip,
  TkMenu,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalPanes,
  TkModalSteps,
  TkPopover,
  TkTooltip,
} from "./Overlays.js";

beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("design-system overlays", () => {
  it("renders layered tooltips for keyboard users", () => {
    render(
      <TkTooltip
        label="Product Knowledge"
        placement="right"
        trigger={(props) => <button {...props}>Knowledge</button>}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Knowledge" });
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip").textContent).toBe("Product Knowledge");
    expect(trigger.getAttribute("aria-describedby")).toBeTruthy();

    fireEvent.blur(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();

    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("provides the shared accessible info-tip trigger", () => {
    render(<TkInfoTip label="Daily quota resets at midnight." />);

    const trigger = screen.getByRole("button", { name: "Daily quota resets at midnight." });
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip").textContent).toBe("Daily quota resets at midnight.");
  });

  it("lets a closing popover play its exit, inert, before it unmounts", () => {
    vi.useFakeTimers();
    MotionGlobalConfig.skipAnimations = false;
    try {
      render(
        <TkPopover
          label="Run context"
          trigger={(props) => <TkButton {...props}>Open context</TkButton>}
        >
          <p>Agent run 0841</p>
        </TkPopover>,
      );
      const trigger = screen.getByRole("button", { name: "Open context" });
      fireEvent.click(trigger);
      expect(document.querySelector(".tk-v1-popover")?.getAttribute("data-state")).toBe("open");

      fireEvent.click(trigger);
      const leaving = document.querySelector(".tk-v1-popover");
      expect(leaving?.getAttribute("data-state")).toBe("closed");
      expect(leaving?.hasAttribute("inert")).toBe(true);
      expect(trigger.getAttribute("aria-expanded")).toBe("false");

      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(document.querySelector(".tk-v1-popover")).toBeNull();
    } finally {
      MotionGlobalConfig.skipAnimations = true;
      vi.useRealTimers();
    }
  });

  it("connects a popover to its trigger and restores focus on Escape", () => {
    render(
      <TkPopover
        label="Run context"
        trigger={(props) => <TkButton {...props}>Open context</TkButton>}
      >
        <p>Agent run 0841</p>
      </TkPopover>,
    );

    const trigger = screen.getByRole("button", { name: "Open context" });
    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("dialog", { name: "Run context" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Run context" })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("closes only a nested popover on Escape without dismissing its parent modal", () => {
    const onCloseModal = vi.fn();
    render(
      <TkModal isOpen onClose={onCloseModal} title="Shop settings">
        <TkPopover
          label="Quick tips"
          trigger={(props) => <TkButton {...props}>Open tips</TkButton>}
        >
          <p>Tip details</p>
        </TkPopover>
      </TkModal>,
    );

    const trigger = screen.getByRole("button", { name: "Open tips" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Quick tips" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Quick tips" })).toBeNull();
    expect(onCloseModal).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Shop settings" })).toBeTruthy();
    expect(document.activeElement).toBe(trigger);
  });

  it("supports side-anchored disclosure navigation without menu semantics", () => {
    render(
      <TkPopover
        label="Affiliate navigation"
        placement="right-start"
        role="navigation"
        defaultOpen
        trigger={(props) => <button {...props}>Affiliate</button>}
      >
        <button type="button">Campaigns</button>
      </TkPopover>,
    );

    const trigger = screen.getByRole("button", { name: "Affiliate" });
    expect(trigger.getAttribute("aria-haspopup")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Affiliate navigation" })).toBeTruthy();
  });

  it("supports arrow navigation and selection in menus", () => {
    const onAssign = vi.fn();
    render(
      <TkMenu
        label="Queue actions"
        triggerLabel="Actions"
        items={[
          { id: "open", label: "Open work item", onSelect: () => {} },
          { id: "assign", label: "Assign specialist", onSelect: onAssign },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const items = screen.getAllByRole("menuitem");
    items[0]?.focus();
    fireEvent.keyDown(items[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);

    fireEvent.click(items[1]);
    expect(onAssign).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu", { name: "Queue actions" })).toBeNull();
  });

  it("opens from an icon trigger and marks the chosen item as a checked radio item", () => {
    const onPick = vi.fn();
    render(
      <TkMenu
        label="Language"
        triggerLabel="Language"
        triggerIcon={<svg data-testid="globe" />}
        triggerVariant="ghost"
        items={[
          { id: "en", label: "English", selected: true, onSelect: () => {} },
          { id: "zh", label: "Chinese", selected: false, onSelect: onPick },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Language" });
    expect(trigger.classList.contains("tk-v1-icon-button")).toBe(true);
    fireEvent.click(trigger);
    const [english, chinese] = screen.getAllByRole("menuitemradio");
    expect(english?.getAttribute("aria-checked")).toBe("true");
    expect(english?.classList.contains("is-selected")).toBe(true);
    expect(chinese?.getAttribute("aria-checked")).toBe("false");
    english?.focus();
    fireEvent.keyDown(english!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(chinese);
    fireEvent.click(chinese!);
    expect(onPick).toHaveBeenCalledOnce();
  });

  it("uses the v1 action contract inside confirmation dialogs", () => {
    const onConfirm = vi.fn();
    render(
      <TkConfirmDialog
        isOpen
        title="Approve proposal?"
        message="The agent will send the collaboration brief."
        confirmLabel="Approve"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={() => {}}
        confirmVariant="primary"
      />,
    );

    expect(screen.getByRole("dialog", { name: "Approve proposal?" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("owns modal header geometry through the shared header contract", () => {
    render(
      <TkModalHeader
        eyebrow="Step 2"
        title="Connect a shop"
        description="Authorize the storefront before importing products."
        actions={<TkButton variant="ghost">Close</TkButton>}
      />,
    );

    const header = document.querySelector(".tk-v1-modal-header");
    expect(header).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Connect a shop" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-modal-eyebrow")?.textContent).toBe("Step 2");
    expect(document.querySelector(".tk-v1-modal-header-copy p")?.textContent).toContain(
      "Authorize the storefront",
    );
    // Header actions must not reuse .tk-v1-modal-actions, which is the footer row.
    expect(document.querySelector(".tk-v1-modal-header-actions")).toBeTruthy();
    expect(header?.querySelector(".tk-v1-modal-actions")).toBeNull();
  });

  it("renders a minimal modal header without optional copy or actions", () => {
    render(<TkModalHeader title="Delete draft?" headingLevel={3} />);

    expect(screen.getByRole("heading", { level: 3, name: "Delete draft?" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-modal-eyebrow")).toBeNull();
    expect(document.querySelector(".tk-v1-modal-header-copy p")).toBeNull();
    expect(document.querySelector(".tk-v1-modal-header-actions")).toBeNull();
  });

  it("orders a modal footer's actions: further actions, then cancel, then the primary", () => {
    render(
      <TkModalFooter
        start="Changes apply to 3 shops"
        actions={<TkButton>Save draft</TkButton>}
        cancel={<TkButton>Cancel</TkButton>}
        primary={<TkButton variant="primary">Save</TkButton>}
      />,
    );
    const footer = document.querySelector("footer.tk-v1-modal-footer");
    expect(footer?.querySelector(".tk-v1-modal-footer-start")?.textContent).toBe(
      "Changes apply to 3 shops",
    );
    const labels = Array.from(
      footer?.querySelectorAll(".tk-v1-modal-footer-actions button") ?? [],
    ).map((button) => button.textContent);
    expect(labels).toEqual(["Save draft", "Cancel", "Save"]);
  });

  it("composes a sized dialog from header, scrolling body and footer", () => {
    render(
      <TkModal isOpen onClose={() => {}} title="Edit BD" hideHeader padding="none" size="md">
        <TkModalHeader title="Edit BD" />
        <TkModalBody scroll>Form</TkModalBody>
        <TkModalFooter primary={<TkButton variant="primary">Save</TkButton>} />
      </TkModal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Edit BD" });
    expect(dialog.classList.contains("tk-v1-modal-size-md")).toBe(true);
    expect(dialog.getAttribute("style")).toBeNull();
    expect(screen.getByText("Form").className).toContain("tk-v1-modal-body-scroll");
  });

  it("renders the confirmation dialog at the small width", () => {
    render(
      <TkConfirmDialog
        isOpen
        onConfirm={() => {}}
        onCancel={() => {}}
        title="Remove shop?"
        message="The shop stops syncing."
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Remove shop?" }).classList.contains("tk-v1-modal-size-sm"),
    ).toBe(true);
  });

  it("keeps the steps of a dialog in a band between the header and the body", () => {
    render(
      <TkModal isOpen onClose={() => {}} title="Quick start" padding="none">
        <TkModalHeader title="Quick start" />
        <TkModalSteps
          label="Setup steps"
          steps={[
            { id: "a", label: "Connect" },
            { id: "b", label: "Rules" },
          ]}
          current="b"
        />
        <TkModalBody scroll>Form</TkModalBody>
      </TkModal>,
    );
    const band = screen.getByRole("list", { name: "Setup steps" }).parentElement;
    expect(band?.className).toBe("tk-v1-modal-steps");
    expect(band?.nextElementSibling?.className).toContain("tk-v1-modal-body-scroll");
  });

  it("splits a record detail into a context column and a work column, each with its own scroll", () => {
    render(
      <TkModal isOpen onClose={() => {}} title="Creator" padding="none" size="2xl">
        <TkModalPanes
          aside={<p>Facts</p>}
          asideLabel="Creator facts"
          asideTabs={
            <TkTabs label="Facts tabs" value="a" onChange={() => {}} items={[{ id: "a", label: "Facts" }]} />
          }
          tabs={
            <TkTabs label="Work tabs" value="w" onChange={() => {}} items={[{ id: "w", label: "Messages" }]} />
          }
        >
          <p>Thread</p>
        </TkModalPanes>
      </TkModal>,
    );
    const aside = screen.getByRole("complementary", { name: "Creator facts" });
    expect(aside.tagName).toBe("ASIDE");
    expect(aside.querySelector(".tk-v1-modal-tabs [role='tablist'][aria-label='Facts tabs']")).not.toBeNull();
    expect(aside.querySelector(".tk-v1-modal-pane-scroll")?.textContent).toBe("Facts");
    const work = screen.getByText("Thread").closest(".tk-v1-modal-pane-work");
    expect(work?.querySelector(".tk-v1-modal-tabs [role='tablist'][aria-label='Work tabs']")).not.toBeNull();
    const panes = aside.parentElement;
    expect(panes?.className).toContain("tk-v1-modal-panes-md");
    expect(panes?.getAttribute("data-aside")).toBe("open");
  });

  it("takes the small aside width, and hides the aside entirely when it is closed", () => {
    const { rerender } = render(
      <TkModal isOpen onClose={() => {}} title="Creator" padding="none">
        <TkModalPanes aside={<p>Facts</p>} asideLabel="Creator facts" asideWidth="sm" asideOpen={false}>
          <p>Thread</p>
        </TkModalPanes>
      </TkModal>,
    );
    const hidden = document.querySelector("aside") as HTMLElement;
    expect(hidden.hidden).toBe(true);
    expect(screen.queryByRole("complementary", { name: "Creator facts" })).toBeNull();
    expect(hidden.parentElement?.className).toContain("tk-v1-modal-panes-sm");
    expect(hidden.parentElement?.getAttribute("data-aside")).toBe("closed");
    expect(screen.getByText("Thread")).toBeTruthy();

    rerender(
      <TkModal isOpen onClose={() => {}} title="Creator" padding="none">
        <TkModalPanes aside={<p>Facts</p>} asideLabel="Creator facts" asideWidth="sm" asideOpen>
          <p>Thread</p>
        </TkModalPanes>
      </TkModal>,
    );
    expect(screen.getByRole("complementary", { name: "Creator facts" })).toBeTruthy();
  });

  it("takes the extra-small aside width for a step rail and can keep the dialog's height", () => {
    render(
      <TkModal isOpen onClose={() => {}} title="Wizard" padding="none">
        <TkModalPanes aside={<p>Steps</p>} asideLabel="Wizard steps" asideWidth="xs" fillHeight>
          <p>Step body</p>
        </TkModalPanes>
      </TkModal>,
    );
    const panes = screen.getByRole("complementary", { name: "Wizard steps" }).parentElement;
    expect(panes?.className).toContain("tk-v1-modal-panes-xs");
    expect(panes?.hasAttribute("data-fill-height")).toBe(true);
  });

  it("does not fix the dialog's height unless asked", () => {
    render(
      <TkModal isOpen onClose={() => {}} title="Creator" padding="none">
        <TkModalPanes aside={<p>Facts</p>} asideLabel="Creator facts">
          <p>Thread</p>
        </TkModalPanes>
      </TkModal>,
    );
    const panes = screen.getByRole("complementary", { name: "Creator facts" }).parentElement;
    expect(panes?.hasAttribute("data-fill-height")).toBe(false);
  });
});
