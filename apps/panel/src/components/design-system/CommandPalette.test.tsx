// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LazyMotion, MotionGlobalConfig, domMax } from "motion/react";
import {
  TkCommandPalette,
  TkCommandTrigger,
  type TkCommandItem,
} from "./CommandPalette.js";

afterEach(() => {
  MotionGlobalConfig.skipAnimations = true;
  cleanup();
});

function createItems(handlers?: Partial<Record<"affiliates" | "cs" | "theme", () => void>>): TkCommandItem[] {
  return [
    {
      id: "affiliates",
      group: "Navigation",
      label: "Affiliate Workbench",
      description: "Review pending creator sample requests",
      keywords: ["sample", "审样", "creator"],
      shortcut: "G A",
      badge: "37",
      onSelect: handlers?.affiliates ?? vi.fn(),
    },
    {
      id: "cs",
      group: "Navigation",
      label: "Customer Service",
      description: "Buyer inbox and AI reply drafts",
      keywords: ["客服", "inbox"],
      onSelect: handlers?.cs ?? vi.fn(),
    },
    {
      id: "theme-dark",
      group: "Quick Actions",
      label: "Switch to Dark Theme",
      description: "Enable dark workspace surface",
      keywords: ["深色主题", "appearance"],
      shortcut: "⌘D",
      onSelect: handlers?.theme ?? vi.fn(),
    },
  ];
}

describe("CommandPalette", () => {
  it("renders TkCommandTrigger in expanded and collapsed rail states", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <TkCommandTrigger label="Quick commands" shortcut="⌘K" onClick={onClick} />,
    );
    const expandedButton = screen.getByRole("button", { name: /Quick commands/ });
    expect(expandedButton.textContent).toContain("⌘K");
    fireEvent.click(expandedButton);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<TkCommandTrigger label="Quick commands" shortcut="⌘K" collapsed onClick={onClick} />);
    const collapsedButton = screen.getByRole("button", { name: "Quick commands (⌘K)" });
    expect(collapsedButton.className).toContain("tk-v1-cmd-trigger-collapsed");
    expect(collapsedButton.textContent).toBe("");
  });

  it("filters case-insensitively across label, description, group, and keywords", () => {
    const onClose = vi.fn();
    render(
      <TkCommandPalette
        open
        onClose={onClose}
        items={createItems()}
        placeholder="Search commands..."
        emptyText="No matching commands"
        searchLabel="Command palette"
        footerHints={[
          { keyLabel: "↑↓", label: "Navigate" },
          { keyLabel: "↵", label: "Select" },
        ]}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Command palette" });
    expect(document.activeElement).toBe(input);
    expect(screen.getAllByRole("option")).toHaveLength(3);

    fireEvent.change(input, { target: { value: "审样" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: /Affiliate Workbench/ })).toBeTruthy();

    fireEvent.change(input, { target: { value: "quick dark" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: /Switch to Dark Theme/ })).toBeTruthy();

    fireEvent.change(input, { target: { value: "nonexistent-command" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No matching commands")).toBeTruthy();
  });

  it("supports wrapping ArrowDown / ArrowUp navigation, Enter selection, and Escape dismissal", () => {
    const onAffiliates = vi.fn();
    const onCs = vi.fn();
    const onTheme = vi.fn();
    const onClose = vi.fn();

    render(
      <TkCommandPalette
        open
        onClose={onClose}
        items={createItems({ affiliates: onAffiliates, cs: onCs, theme: onTheme })}
        placeholder="Search commands..."
        emptyText="No results"
        searchLabel="Command palette"
      />,
    );

    const input = screen.getByRole("combobox", { name: "Command palette" });
    const options = () => screen.getAllByRole("option");

    expect(options()[0].getAttribute("aria-selected")).toBe("true");

    // ArrowUp wraps from first to last
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(options()[2].getAttribute("aria-selected")).toBe("true");

    // ArrowDown wraps from last back to first, then advances to second
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options()[0].getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(options()[1].getAttribute("aria-selected")).toBe("true");

    // Enter selects active option and closes
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCs).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    // Escape closes palette
    fireEvent.keyDown(input, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("closes on backdrop click and renders cleanly under strict LazyMotion animations", () => {
    MotionGlobalConfig.skipAnimations = false;
    const onClose = vi.fn();

    render(
      <LazyMotion features={domMax} strict>
        <TkCommandPalette
          open
          onClose={onClose}
          items={createItems()}
          placeholder="Search commands..."
          emptyText="No results"
          searchLabel="Command palette"
        />
      </LazyMotion>,
    );

    const dialog = screen.getByRole("dialog", { name: "Command palette" });
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = document.body.querySelector(".tk-v1-cmd-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
