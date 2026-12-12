// @vitest-environment jsdom

import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkIconLink,
  TkMetric,
  TkPanel,
} from "./Primitives.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

describe("TkButton variant=link", () => {
  it("is a button with the link class and an underlined label span", () => {
    const onClick = vi.fn();
    render(
      <TkButton variant="link" size="sm" onClick={onClick}>
        Skip for now
      </TkButton>,
    );
    const button = screen.getByRole("button", { name: "Skip for now" });
    expect(button.className).toContain("tk-v1-button-link");
    expect(button.className).toContain("tk-v1-button-sm");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.querySelector(":scope > span")?.textContent).toBe("Skip for now");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not click while disabled", () => {
    const onClick = vi.fn();
    render(
      <TkButton variant="link" disabled onClick={onClick}>
        Edit
      </TkButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("TkButton href", () => {
  it("renders an anchor with the button look", () => {
    render(
      <TkButton href="/billing" variant="primary" leadingIcon={<svg data-testid="icon" />}>
        Open billing
      </TkButton>,
    );
    const link = screen.getByRole("link", { name: "Open billing" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/billing");
    expect(link.className).toContain("tk-v1-button-primary");
    expect(link.getAttribute("rel")).toBeNull();
    expect(screen.getByTestId("icon")).toBeTruthy();
  });

  it("always adds noopener noreferrer when it opens a new tab, keeping the caller's tokens", () => {
    render(
      <>
        <TkButton href="https://example.com" target="_blank">
          Plain
        </TkButton>
        <TkButton href="https://example.com/x" target="_blank" rel="nofollow noopener">
          Custom
        </TkButton>
      </>,
    );
    expect(screen.getByRole("link", { name: "Plain" }).getAttribute("rel")).toBe(
      "noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: "Custom" }).getAttribute("rel")).toBe(
      "nofollow noopener noreferrer",
    );
  });

  it("forwards a ref to the anchor", () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <TkButton href="/a" ref={ref}>
        Go
      </TkButton>,
    );
    expect(ref.current?.tagName).toBe("A");
  });

  it("drops href and ignores clicks while disabled", () => {
    const onClick = vi.fn();
    render(
      <TkButton href="/a" disabled onClick={onClick}>
        Go
      </TkButton>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link.getAttribute("href")).toBeNull();
    expect(link.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps a button a button when there is no href", () => {
    render(<TkButton>Save</TkButton>);
    expect(screen.getByRole("button", { name: "Save" }).tagName).toBe("BUTTON");
  });
});

describe("TkAlert badge and onDismiss", () => {
  it("puts the badge before the title on one line", () => {
    const { container } = render(
      <TkAlert badge={<TkBadge tone="accent">Step 1</TkBadge>} title="Connect a shop">
        Pick a market first.
      </TkAlert>,
    );
    const heading = container.querySelector(".tk-v1-alert-heading");
    expect(heading?.firstElementChild?.textContent).toBe("Step 1");
    expect(heading?.querySelector("strong")?.textContent).toBe("Connect a shop");
    expect(screen.getByText("Pick a market first.")).toBeTruthy();
  });

  it("keeps the plain title markup when there is no badge", () => {
    const { container } = render(<TkAlert title="Heads up">Body</TkAlert>);
    expect(container.querySelector(".tk-v1-alert-heading")).toBeNull();
    expect(container.querySelector(".tk-v1-alert-copy > strong")?.textContent).toBe("Heads up");
  });

  it("adds a dismiss button after the actions, named by dismissLabel", () => {
    const onDismiss = vi.fn();
    const { container } = render(
      <TkAlert
        title="Guide"
        actions={<button type="button">Review first item</button>}
        onDismiss={onDismiss}
        dismissLabel="Got it, hide this"
      >
        Body
      </TkAlert>,
    );
    const actions = container.querySelector(".tk-v1-alert-actions");
    expect(actions?.children).toHaveLength(2);
    expect(actions?.firstElementChild?.textContent).toBe("Review first item");
    fireEvent.click(screen.getByRole("button", { name: "Got it, hide this" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("has no actions area without actions or dismiss", () => {
    const { container } = render(<TkAlert title="Plain">Body</TkAlert>);
    expect(container.querySelector(".tk-v1-alert-actions")).toBeNull();
  });

  it("still announces danger immediately", () => {
    render(
      <TkAlert tone="danger" title="Failed" onDismiss={() => {}} dismissLabel="Close">
        Body
      </TkAlert>,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
  });
});

describe("TkEmptyState busy", () => {
  it("is a polite busy status with the busy class", () => {
    render(<TkEmptyState busy title="Waiting for the browser" description="Come back here." />);
    const state = screen.getByRole("status");
    expect(state.className).toContain("tk-v1-empty-state-busy");
    expect(state.getAttribute("aria-busy")).toBe("true");
    expect(state.getAttribute("aria-live")).toBe("polite");
  });

  it("stays a plain block when not busy", () => {
    const { container } = render(<TkEmptyState title="Nothing here" />);
    const state = container.querySelector(".tk-v1-empty-state");
    expect(state?.getAttribute("role")).toBeNull();
    expect(state?.getAttribute("aria-busy")).toBeNull();
    expect(state?.className).not.toContain("busy");
  });
});

describe("TkButton badges", () => {
  it("keeps count badges inside the one button, hidden from the accessibility tree", () => {
    const onClick = vi.fn();
    render(
      <TkButton
        aria-expanded={false}
        title="3 matched, 1 queued"
        badges={<TkBadge>✓3</TkBadge>}
        onClick={onClick}
      >
        View the list
      </TkButton>,
    );
    const button = screen.getByRole("button", { name: /View the list/ });
    const badges = button.querySelector(".tk-v1-button-badges");
    expect(badges?.getAttribute("aria-hidden")).toBe("true");
    expect(badges?.textContent).toBe("✓3");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders no badge wrapper without badges, on a button or a link", () => {
    const { container } = render(
      <>
        <TkButton>Plain</TkButton>
        <TkButton href="/x">Link</TkButton>
      </>,
    );
    expect(container.querySelector(".tk-v1-button-badges")).toBeNull();
  });
});

describe("TkMetric extensions", () => {
  it("adds an info tip to the label, a success value, a highlight and several notes", () => {
    const { container } = render(
      <TkMetric
        label="Probability"
        labelInfo="How likely the AI beats the baseline"
        value="90%"
        valueTone="success"
        highlight
        size="sm"
        notes={["First note", "Second note"]}
      />,
    );
    expect(screen.getByRole("button", { name: "How likely the AI beats the baseline" })).toBeTruthy();
    expect(container.querySelector("strong.tk-v1-metric-value-success")?.textContent).toBe("90%");
    expect(container.querySelector(".tk-v1-metric-highlight.tk-v1-metric-sm")).not.toBeNull();
    expect(Array.from(container.querySelectorAll(".tk-v1-metric-note-line")).map((n) => n.textContent)).toEqual([
      "First note",
      "Second note",
    ]);
  });

  it("renders a node as the value, for a badge in place of a number", () => {
    render(<TkMetric label="Foundation" value={<TkBadge tone="info">Strong</TkBadge>} />);
    expect(screen.getByText("Strong")).toBeTruthy();
  });
});

describe("TkPanel tone", () => {
  it("adds the tone class", () => {
    const { container } = render(
      <TkPanel variant="subtle" tone="accent">
        body
      </TkPanel>,
    );
    expect(container.querySelector(".tk-v1-panel-tone-accent")).not.toBeNull();
  });
});

describe("TkEmptyState title node", () => {
  it("accepts a node as the title", () => {
    render(<TkEmptyState title={<em>Masked name</em>} />);
    expect(screen.getByText("Masked name").tagName).toBe("EM");
  });
});

describe("TkIconLink and TkButton floating", () => {
  it("is an anchor with the icon-button look, named by its label", () => {
    render(
      <TkIconLink variant="ghost" href="https://example.com" label="Open website" target="_blank">
        <svg />
      </TkIconLink>,
    );
    const link = screen.getByRole("link", { name: "Open website" });
    expect(link.getAttribute("href")).toBe("https://example.com");
    expect(tooltipTextOf(link)).toBe("Open website");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(link.classList.contains("tk-v1-icon-button")).toBe(true);
    expect(link.classList.contains("tk-v1-button-ghost")).toBe(true);
  });

  it("marks a floating button", () => {
    render(
      <TkButton floating variant="secondary">
        Back to top
      </TkButton>,
    );
    expect(screen.getByRole("button", { name: "Back to top" }).classList.contains("tk-v1-button-floating")).toBe(true);
  });
});
