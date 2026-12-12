// @vitest-environment jsdom

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkAnchoredPopover,
  TkAnchoredPopoverAccordionItem,
  TkAnchoredPopoverState,
  TkBadge,
  TkBusyOverlay,
  TkChatMessage,
  TkChatThread,
  TkChatTranslation,
  TkCopyChip,
  TkDisclosureCard,
  TkDisclosureTrigger,
  TkEventItem,
  TkEventList,
  TkFactRow,
  TkInboxRow,
  TkInboxRowButton,
  TkLineItem,
  TkLineItemList,
  TkLineThumb,
  TkMediaFrame,
  TkMediaThumb,
  TkMetric,
  TkNoticeBody,
  TkSplitResizer,
  TkSplitWorkspace,
  TkSplitWorkspaceList,
  TkSwitchPill,
} from "./index.js";

afterEach(cleanup);

describe("TkSplitWorkspace", () => {
  it("lays out a list, a divider and a detail, and dims the list while it reloads", () => {
    const { container } = render(
      <TkSplitWorkspace>
        <TkSplitWorkspaceList footer={<span>pager</span>} loadingLabel="Loading" aria-busy>
          <span>rows</span>
        </TkSplitWorkspaceList>
        <TkSplitResizer aria-label="Resize" aria-valuenow={320} />
        <div>detail</div>
      </TkSplitWorkspace>,
    );
    expect(container.querySelector(".tk-v1-split-list-scroll")?.textContent).toBe("rows");
    expect(screen.getByText("pager")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Loading");
    const divider = screen.getByRole("separator", { name: "Resize" });
    expect(divider.getAttribute("aria-orientation")).toBe("vertical");
    expect(divider.getAttribute("tabindex")).toBe("0");
  });
});

describe("TkBusyOverlay", () => {
  it("announces the work as a status", () => {
    render(<TkBusyOverlay title="Writing the summary" description="You can keep working" />);
    expect(screen.getByRole("status").textContent).toContain("Writing the summary");
    expect(screen.getByText("You can keep working")).toBeTruthy();
  });
});

describe("TkInboxRow", () => {
  it("keeps badges outside the select button so none nests in it", () => {
    const onSelect = vi.fn();
    const onBadge = vi.fn();
    const { container } = render(
      <TkInboxRow
        active
        meta="Shop"
        time="10:00"
        title="Sonia W."
        preview="Hello"
        onSelect={onSelect}
        badges={
          <TkBadge tone="warning" onClick={onBadge}>
            Hand-off
          </TkBadge>
        }
      />,
    );
    const select = container.querySelector<HTMLButtonElement>(".tk-v1-inbox-row-select");
    expect(select?.getAttribute("aria-pressed")).toBe("true");
    expect(select?.querySelector("button")).toBeNull();
    fireEvent.click(screen.getByText("Hand-off"));
    expect(onBadge).toHaveBeenCalledOnce();
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Sonia W."));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("a whole-row button reports busy and shows an error", () => {
    render(
      <TkInboxRowButton
        meta="Shop"
        time="10:00"
        title="order-9"
        preview="No messages"
        busy
        error="Could not open"
        onSelect={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /order-9/ }).getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Could not open");
  });
});

describe("TkSwitchPill", () => {
  it("is a labelled switch", () => {
    const onClick = vi.fn();
    render(<TkSwitchPill checked label="AI on" onClick={onClick} />);
    const pill = screen.getByRole("switch", { name: "AI on" });
    expect(pill.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(pill);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("TkAnchoredPopover", () => {
  it("hides its layer while closed and sets the width", () => {
    const { container, rerender } = render(
      <TkAnchoredPopover anchor="order" open={false} width="lg" trigger={<button type="button">Order</button>}>
        <TkAnchoredPopoverState tone="error">Failed</TkAnchoredPopoverState>
      </TkAnchoredPopover>,
    );
    const layer = container.querySelector<HTMLElement>(".tk-v1-anchored-layer");
    expect(layer?.hidden).toBe(true);
    expect(layer?.getAttribute("data-width")).toBe("lg");
    expect(container.querySelector(".tk-v1-anchored")?.getAttribute("data-anchor")).toBe("order");
    rerender(
      <TkAnchoredPopover anchor="order" open width="lg" trigger={<button type="button">Order</button>}>
        <TkAnchoredPopoverState tone="error">Failed</TkAnchoredPopoverState>
      </TkAnchoredPopover>,
    );
    expect(layer?.hidden).toBe(false);
    expect(container.querySelector(".tk-v1-anchored")?.getAttribute("data-open")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Failed");
  });

  it("gives every popover on a page its own anchor kind, with a CSS pair per kind and no anchor-scope", () => {
    const kinds = ["order", "coupon", "details"] as const;
    const { container } = render(
      <div>
        {kinds.map((kind) => (
          <TkAnchoredPopover key={kind} anchor={kind} open trigger={<button type="button">{kind}</button>}>
            <span>{kind} card</span>
          </TkAnchoredPopover>
        ))}
      </div>,
    );
    const seen = Array.from(container.querySelectorAll(".tk-v1-anchored")).map((node) =>
      node.getAttribute("data-anchor"),
    );
    expect(seen).toEqual([...kinds]);
    const css = readFileSync(resolve(process.cwd(), "src/components/design-system/styles/anchored-popover.css"), "utf8");
    expect(css).not.toMatch(/^\s*anchor-scope:/m);
    for (const kind of kinds) {
      expect(css).toContain(`[data-anchor="${kind}"] > .tk-v1-anchored-trigger {\n  anchor-name: --tk-v1-anchor-${kind};`);
      expect(css).toContain(`[data-anchor="${kind}"] > .tk-v1-anchored-layer {\n  position-anchor: --tk-v1-anchor-${kind};`);
    }
  });

  it("an accordion row wires aria-expanded and the region it opens", () => {
    const onToggle = vi.fn();
    render(
      <TkAnchoredPopoverAccordionItem expanded={false} onToggle={onToggle} label="order-1" regionId="r1">
        details
      </TkAnchoredPopoverAccordionItem>,
    );
    const trigger = screen.getByRole("button", { name: "order-1" });
    expect(trigger.getAttribute("aria-controls")).toBe("r1");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(onToggle).toHaveBeenCalledOnce();
  });
});

describe("TkFactRow", () => {
  it("is a copy button with a check once copied", () => {
    const onCopy = vi.fn();
    const { rerender } = render(<TkFactRow label="Order ID" value="580140...10105" onCopy={onCopy} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onCopy).toHaveBeenCalledOnce();
    rerender(<TkFactRow label="Order ID" value="580140...10105" onCopy={onCopy} copied />);
    expect(screen.getByRole("button").getAttribute("data-copied")).toBe("true");
  });

  it("is a plain row without a copy handler", () => {
    render(<TkFactRow variant="plain" label="Paid at" value="Nov 14" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Nov 14")).toBeTruthy();
  });
});

describe("lines and events", () => {
  it("renders a line with its picture, quiet lines and price", () => {
    render(
      <TkLineItemList>
        <TkLineItem thumb={<TkLineThumb size="lg">img</TkLineThumb>} trailing="US$10">
          <strong>Lamp</strong>
          <small>SKU-1</small>
        </TkLineItem>
      </TkLineItemList>,
    );
    expect(screen.getByRole("listitem")).toBeTruthy();
    expect(screen.getByText("img").className).toContain("tk-v1-line-thumb-lg");
    expect(screen.getByText("US$10")).toBeTruthy();
  });

  it("renders events as a time and what happened", () => {
    render(
      <TkEventList>
        <TkEventItem time="Nov 20, 01:00" truncate>
          Delivered.
        </TkEventItem>
      </TkEventList>,
    );
    expect(screen.getByText("Nov 20, 01:00").tagName).toBe("TIME");
    expect(screen.getByText("Delivered.").closest("li")?.className).toContain("tk-v1-event-item-truncate");
  });
});

describe("media", () => {
  it("a video thumbnail shows the play mark and the duration", () => {
    render(<TkMediaThumb as="button" type="button" play duration="0:12" aria-label="Video" />);
    const thumb = screen.getByRole("button", { name: "Video" });
    expect(thumb.textContent).toContain("0:12");
    expect(thumb.querySelector(".tk-v1-media-thumb-play")).not.toBeNull();
  });

  it("a frame takes the media's own size from the caller", () => {
    const { container } = render(
      <TkMediaFrame style={{ width: 120, height: 90 }}>
        <img alt="" />
      </TkMediaFrame>,
    );
    expect(container.querySelector<HTMLElement>(".tk-v1-media-frame")?.style.width).toBe("120px");
  });
});

describe("TkNoticeBody", () => {
  it("says the consequence first, then the supporting sentence and the extra", () => {
    const { container } = render(
      <TkNoticeBody tone="danger" icon={<svg />} title="End it?" extra={<span>target</span>}>
        Only after the buyer is helped.
      </TkNoticeBody>,
    );
    expect(container.querySelector(".tk-v1-notice-icon-danger")).not.toBeNull();
    expect(container.querySelector(".tk-v1-notice-title")?.textContent).toBe("End it?");
    expect(container.querySelector(".tk-v1-notice-hint")?.textContent).toBe("Only after the buyer is helped.");
    expect(screen.getByText("target")).toBeTruthy();
  });
});

describe("extensions of existing parts", () => {
  it("TkBadge takes a large size, an aside and a count, and keeps the aria-label", () => {
    const { container } = render(
      <TkBadge tone="danger" size="lg" aside="View" count={2} aria-label="Open" onClick={() => {}}>
        Bad review
      </TkBadge>,
    );
    expect(container.querySelector(".tk-v1-badge-lg")).not.toBeNull();
    expect(container.querySelector(".tk-v1-badge-aside")?.textContent).toBe("View");
    expect(container.querySelector(".tk-v1-badge-count")?.textContent).toBe("2");
    expect(screen.getByRole("button", { name: "Open" })).toBeTruthy();
  });

  it("TkCopyChip plain puts the icon after the text and shows a check when copied", () => {
    const { container, rerender } = render(<TkCopyChip tone="plain">order-1</TkCopyChip>);
    expect(container.querySelector(".tk-v1-copy-chip-plain")?.lastElementChild?.tagName.toLowerCase()).toBe("svg");
    rerender(
      <TkCopyChip tone="plain" copied>
        order-1
      </TkCopyChip>,
    );
    expect(container.querySelector(".lucide-check")).not.toBeNull();
  });

  it("TkMetric danger tints the card", () => {
    const { container } = render(<TkMetric tone="danger" label="Bad reviews" value={1} />);
    expect(container.querySelector(".tk-v1-metric-danger")).not.toBeNull();
  });

  it("TkDisclosureTrigger and TkDisclosureCard open their details", () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <>
        <TkDisclosureTrigger expanded={false} label="View tracking" onToggle={onToggle} />
        <TkDisclosureCard expanded={false} onToggle={onToggle} title="Refund only" figure="US$10" meta="Dec 1">
          details
        </TkDisclosureCard>
      </>,
    );
    expect(screen.queryByText("details")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "View tracking" }));
    fireEvent.click(screen.getByRole("button", { name: /Refund only/ }));
    expect(onToggle).toHaveBeenCalledTimes(2);
    rerender(
      <TkDisclosureCard expanded onToggle={onToggle} title="Refund only">
        details
      </TkDisclosureCard>,
    );
    expect(screen.getByText("details")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Refund only/ }).getAttribute("aria-expanded")).toBe("true");
  });

  it("TkChatMessage takes a tone, a fit, a heading and a foot; TkChatThread bare drops its frame", () => {
    const { container } = render(
      <TkChatThread bare>
        <TkChatMessage
          side="start"
          tone="summary"
          fit="content"
          heading="Summary"
          headingMeta="22:30"
          foot="Based on 12 messages"
          text="Text"
        >
          <TkChatTranslation label="Translation">Übersetzung</TkChatTranslation>
        </TkChatMessage>
      </TkChatThread>,
    );
    expect(container.querySelector(".tk-v1-chat-thread-bare")).not.toBeNull();
    expect(container.querySelector(".tk-v1-chat-message-summary.tk-v1-chat-message-fit-content")).not.toBeNull();
    expect(container.querySelector(".tk-v1-chat-message-heading")?.textContent).toContain("22:30");
    expect(container.querySelector(".tk-v1-chat-message-foot")?.textContent).toBe("Based on 12 messages");
    expect(container.querySelector(".tk-v1-chat-translation-label")?.textContent).toBe("Translation");
  });
});
