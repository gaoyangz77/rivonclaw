// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { TkField } from "./Primitives.js";
import { TkFilterBar } from "./FilterBar.js";

afterEach(cleanup);

function Filter({ label }: { label: string }) {
  return <TkField label={label} width="md" />;
}

describe("TkFilterBar", () => {
  it("lays out search, filters and the trailing actions in that order, as a named search region", () => {
    const onReset = vi.fn();
    const onRefresh = vi.fn();
    render(
      <TkFilterBar
        label="Filter reviews"
        search={<TkField type="search" label="Search" width="lg" />}
        filters={
          <>
            <Filter label="Shop" />
            <Filter label="Rating" />
          </>
        }
        reset={{ label: "Reset", onClick: onReset }}
        refresh={{ label: "Refresh", onClick: onRefresh, loading: false }}
      />,
    );
    const bar = screen.getByRole("search", { name: "Filter reviews" });
    expect(bar.tagName).toBe("DIV");
    expect(bar.className).toContain("tk-v1-filter-bar-embedded");
    const row = bar.querySelector(".tk-v1-filter-bar-row");
    expect(Array.from(row?.querySelectorAll("label") ?? []).map((l) => l.textContent)).toEqual([
      "Search",
      "Shop",
      "Rating",
    ]);
    const actions = within(bar.querySelector(".tk-v1-filter-bar-actions") as HTMLElement);
    fireEvent.click(actions.getByRole("button", { name: "Reset" }));
    fireEvent.click(actions.getByRole("button", { name: "Refresh" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("reveals further filters behind a disclosure that shows how many of them are set", () => {
    render(
      <TkFilterBar
        label="Filter requests"
        filters={<Filter label="Kind" />}
        moreFilters={{ label: "More filters", activeCount: 2, content: <Filter label="Status" /> }}
      />,
    );
    const toggle = screen.getByRole("button", { name: /More filters/ });
    expect(toggle.textContent).toContain("2");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    expect(panel?.hidden).toBe(true);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(panel?.hidden).toBe(false);
    expect(within(panel as HTMLElement).getByLabelText("Status")).toBeTruthy();
  });

  it("lets the caller own the disclosure state", () => {
    const onOpenChange = vi.fn();
    render(
      <TkFilterBar
        label="Filter"
        moreFilters={{ label: "More filters", open: true, onOpenChange, content: <Filter label="Status" /> }}
      />,
    );
    const toggle = screen.getByRole("button", { name: /More filters/ });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("becomes a form with one primary search button for a slow query, so Enter searches", () => {
    const onSearch = vi.fn();
    render(
      <TkFilterBar
        label="Search orders"
        search={<TkField type="search" label="Order number" width="lg" />}
        submit={{ label: "Search", onClick: onSearch }}
      />,
    );
    const bar = screen.getByRole("search", { name: "Search orders" });
    expect(bar.tagName).toBe("FORM");
    const button = within(bar).getByRole("button", { name: "Search" });
    expect(button.getAttribute("type")).toBe("submit");
    expect(button.className).toContain("tk-v1-button-primary");
    fireEvent.submit(bar);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("does not search again while a search is running", () => {
    const onSearch = vi.fn();
    render(<TkFilterBar label="Search" submit={{ label: "Search", onClick: onSearch, loading: true }} />);
    fireEvent.submit(screen.getByRole("search"));
    expect(onSearch).not.toHaveBeenCalled();
  });

  it("refuses a fourth filter in the row", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <TkFilterBar
          label="Filter"
          filters={[1, 2, 3, 4].map((n) => (
            <Filter key={n} label={`F${n}`} />
          ))}
        />,
      ),
    ).toThrow(/at most 3 filters/);
    spy.mockRestore();
  });

  it("carries its own surface when it stands on the page", () => {
    render(<TkFilterBar label="Filter" variant="standalone" />);
    expect(screen.getByRole("search").className).toContain("tk-v1-filter-bar-standalone");
  });
});
