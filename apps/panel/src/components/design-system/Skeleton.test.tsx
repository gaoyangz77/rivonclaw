// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkTableFrame } from "./Primitives.js";
import { TkSkeleton } from "./Skeleton.js";

afterEach(cleanup);

describe("TkSkeleton", () => {
  it("renders a decorative skeleton by default and exposes status semantics when labelled", () => {
    const { container, rerender } = render(<TkSkeleton variant="card" />);
    expect(container.querySelector(".tk-v1-skeleton-card")?.getAttribute("aria-hidden")).toBe(
      "true",
    );

    rerender(<TkSkeleton variant="card" label="Loading shop profile" />);
    const status = screen.getByRole("status", { name: "Loading shop profile" });
    expect(status.getAttribute("aria-busy")).toBe("true");
  });

  it("renders table-row placeholders matching the requested row and column counts", () => {
    const { container } = render(
      <TkTableFrame>
        <table>
          <tbody>
            <TkSkeleton variant="table-row" rows={4} columns={5} />
          </tbody>
        </table>
      </TkTableFrame>,
    );
    const rows = container.querySelectorAll("tbody tr.tk-v1-skeleton-row");
    expect(rows).toHaveLength(4);
    expect(rows[0]!.querySelectorAll("td")).toHaveLength(5);
  });

  it("renders metric, kv and thread presets with matching design-system classes", () => {
    const { container } = render(
      <>
        <TkSkeleton variant="metric" />
        <TkSkeleton variant="kv" rows={2} />
        <TkSkeleton variant="thread" rows={3} />
      </>,
    );
    expect(container.querySelector(".tk-v1-metric.tk-v1-skeleton")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-kv-pair")).toHaveLength(2);
    expect(container.querySelectorAll(".tk-v1-skeleton-bubble")).toHaveLength(3);
  });

  it("renders list entries of an avatar and two lines", () => {
    render(<TkSkeleton variant="list" rows={4} label="Loading conversations" />);
    const status = screen.getByRole("status", { name: "Loading conversations" });
    expect(status.querySelectorAll(".tk-v1-skeleton-list-item")).toHaveLength(4);
    expect(status.querySelectorAll(".tk-v1-skeleton-avatar")).toHaveLength(4);
    expect(status.querySelectorAll(".tk-v1-skeleton-bar")).toHaveLength(8);
  });
});
