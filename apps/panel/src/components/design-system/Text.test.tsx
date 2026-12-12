// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkCluster } from "./Cluster.js";
import { TkList, TkText } from "./Text.js";
import { TkPanelBody } from "./Primitives.js";

afterEach(cleanup);

describe("TkText", () => {
  it("renders a span by default and a paragraph on request, with the tone as a class", () => {
    render(
      <>
        <TkText tone="muted">hint</TkText>
        <TkText as="p" tone="secondary" size="supporting" role="status">
          note
        </TkText>
      </>,
    );
    const hint = screen.getByText("hint");
    expect(hint.tagName).toBe("SPAN");
    expect(hint.className).toContain("tk-v1-text-muted");
    const note = screen.getByRole("status");
    expect(note.tagName).toBe("P");
    expect(note.className).toContain("tk-v1-text-secondary");
    expect(note.className).toContain("tk-v1-text-supporting");
    expect(note.className).not.toContain("tk-v1-text-measure");
  });

  it("caps a note at the reading measure only on request", () => {
    render(
      <TkText as="p" tone="muted" measure>
        long note
      </TkText>,
    );
    expect(screen.getByText("long note").className).toContain("tk-v1-text-measure");
  });
});

describe("TkText strong and truncate", () => {
  it("adds the semibold and one-line classes only on request", () => {
    render(
      <>
        <TkText strong truncate title="full">
          cut
        </TkText>
        <TkText>plain</TkText>
      </>,
    );
    expect(screen.getByText("cut").className).toContain("tk-v1-text-strong");
    expect(screen.getByText("cut").className).toContain("tk-v1-text-truncate");
    expect(screen.getByText("plain").className).not.toContain("tk-v1-text-strong");
    expect(screen.getByText("plain").className).not.toContain("tk-v1-text-truncate");
  });
});

describe("TkText elements, sizes and clamping", () => {
  it("keeps the semantic tag and adds the size, clamp, break and figure classes on request", () => {
    render(
      <>
        <TkText as="time" size="micro" numeric dateTime="2026-12-01">
          12:00
        </TkText>
        <TkText as="strong" size="title">
          name
        </TkText>
        <TkText as="p" lines={3} preserveBreaks>
          body
        </TkText>
      </>,
    );
    const time = screen.getByText("12:00");
    expect(time.tagName).toBe("TIME");
    expect(time.className).toContain("tk-v1-text-micro");
    expect(time.className).toContain("tk-v1-text-numeric");
    expect(screen.getByText("name").tagName).toBe("STRONG");
    expect(screen.getByText("name").className).toContain("tk-v1-text-title");
    const body = screen.getByText("body");
    expect(body.className).toContain("tk-v1-text-lines-3");
    expect(body.className).toContain("tk-v1-text-preserve");
  });
});

describe("TkCluster", () => {
  it("wraps its items in a flex group with the requested rhythm", () => {
    render(
      <TkCluster gap="md" align="start" justify="between" data-testid="cluster">
        <span>a</span>
        <span>b</span>
      </TkCluster>,
    );
    const cluster = screen.getByTestId("cluster");
    expect(cluster.className).toContain("tk-v1-cluster-gap-md");
    expect(cluster.className).toContain("tk-v1-cluster-align-start");
    expect(cluster.className).toContain("tk-v1-cluster-justify-between");
    expect(cluster.children).toHaveLength(2);
  });
});

describe("TkList", () => {
  it("renders a bulleted list by default and a numbered one on request", () => {
    render(
      <>
        <TkList aria-label="rules">
          <li>one</li>
        </TkList>
        <TkList ordered aria-label="steps">
          <li>first</li>
          <li>second</li>
        </TkList>
      </>,
    );
    expect(screen.getByRole("list", { name: "rules" }).tagName).toBe("UL");
    const steps = screen.getByRole("list", { name: "steps" });
    expect(steps.tagName).toBe("OL");
    expect(steps.className).toContain("tk-v1-text-secondary");
    expect(steps.className).toContain("tk-v1-text-supporting");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("TkText value styles", () => {
  it("marks a copyable value: monospace, wrapping anywhere, selected whole on click", () => {
    render(
      <TkText mono breakAnywhere selectAll>
        pass-1234
      </TkText>,
    );
    const value = screen.getByText("pass-1234");
    expect(value.className).toContain("tk-v1-text-mono");
    expect(value.className).toContain("tk-v1-text-break");
    expect(value.className).toContain("tk-v1-text-select-all");
  });

  it("carries none of them by default and tones danger on request", () => {
    render(<TkText tone="danger">bad</TkText>);
    const text = screen.getByText("bad");
    expect(text.className).toContain("tk-v1-text-danger");
    expect(text.className).not.toContain("tk-v1-text-mono");
    expect(text.className).not.toContain("tk-v1-text-break");
  });
});

describe("TkPanelBody divided and tone", () => {
  it("draws a divider above a later body and tints a danger zone", () => {
    const { container } = render(
      <>
        <TkPanelBody divided>scope</TkPanelBody>
        <TkPanelBody tone="danger">remove</TkPanelBody>
        <TkPanelBody>plain</TkPanelBody>
      </>,
    );
    const [divided, danger, plain] = Array.from(container.children);
    expect(divided?.className).toContain("tk-v1-panel-body-divided");
    expect(danger?.className).toContain("tk-v1-panel-body-danger");
    expect(plain?.className).not.toContain("tk-v1-panel-body-divided");
    expect(plain?.className).not.toContain("tk-v1-panel-body-danger");
  });
});

describe("TkCluster as list", () => {
  it("renders a list when its items are list items", () => {
    render(
      <TkCluster as="ul" aria-label="scope">
        <li>Orders</li>
      </TkCluster>,
    );
    expect(screen.getByRole("list", { name: "scope" }).tagName).toBe("UL");
  });

  it("keeps its items on one line only on request", () => {
    render(
      <>
        <TkCluster nowrap data-testid="row">
          <span>a</span>
        </TkCluster>
        <TkCluster data-testid="free">
          <span>b</span>
        </TkCluster>
      </>,
    );
    expect(screen.getByTestId("row").className).toContain("tk-v1-cluster-nowrap");
    expect(screen.getByTestId("free").className).not.toContain("tk-v1-cluster-nowrap");
  });
});

describe("TkText warning and accent tones, dt and dd", () => {
  it("takes the warning and accent tones", () => {
    render(
      <>
        <TkText tone="warning">late</TkText>
        <TkText tone="accent">link</TkText>
      </>,
    );
    expect(screen.getByText("late").className).toContain("tk-v1-text-warning");
    expect(screen.getByText("link").className).toContain("tk-v1-text-accent");
  });

  it("renders as a term and its description", () => {
    render(
      <dl>
        <TkText as="dt">Status</TkText>
        <TkText as="dd">Open</TkText>
      </dl>,
    );
    expect(screen.getByText("Status").tagName).toBe("DT");
    expect(screen.getByText("Open").tagName).toBe("DD");
  });
});
