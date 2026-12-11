// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkCluster } from "./Cluster.js";
import { TkList, TkText } from "./Text.js";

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
