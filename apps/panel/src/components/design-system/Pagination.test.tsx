// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkPagination } from "./Pagination.js";

afterEach(cleanup);

const labels = { label: "Review pages", previousLabel: "Previous page", nextLabel: "Next page" };

describe("TkPagination", () => {
  it("shows the range at the start and moves one page either way", () => {
    const onPageChange = vi.fn();
    render(
      <TkPagination
        {...labels}
        summary="21–40 of 143"
        page={2}
        pageCount={8}
        onPageChange={onPageChange}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Review pages" });
    expect(nav.querySelector(".tk-v1-pagination-summary")?.textContent).toBe("21–40 of 143");
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });

  it("disables previous on the first page and next on the last", () => {
    const { rerender } = render(
      <TkPagination {...labels} summary="" page={1} pageCount={3} onPageChange={() => {}} />,
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous page" }).disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next page" }).disabled).toBe(false);
    rerender(<TkPagination {...labels} summary="" page={3} pageCount={3} onPageChange={() => {}} />);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next page" }).disabled).toBe(true);
  });

  it("serves cursor paging, where only whether a next page exists is known", () => {
    const { rerender } = render(
      <TkPagination {...labels} summary="Showing 25" page={1} hasNext onPageChange={() => {}} />,
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next page" }).disabled).toBe(false);
    rerender(
      <TkPagination {...labels} summary="Showing 25" page={2} hasNext={false} onPageChange={() => {}} />,
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next page" }).disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous page" }).disabled).toBe(false);
  });

  it("holds navigation while a page loads and says so", () => {
    render(
      <TkPagination {...labels} summary="" page={2} pageCount={5} loading onPageChange={() => {}} />,
    );
    expect(screen.getByRole("navigation").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Previous page" }).disabled).toBe(true);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Next page" }).disabled).toBe(true);
  });

  it("jumps to a typed page, kept within the pages that exist", () => {
    const onPageChange = vi.fn();
    render(
      <TkPagination
        {...labels}
        summary=""
        page={2}
        pageCount={8}
        jump={{ label: "Go to page", submitLabel: "Go" }}
        onPageChange={onPageChange}
      />,
    );
    const input = screen.getByLabelText("Go to page");
    fireEvent.change(input, { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    fireEvent.change(input, { target: { value: "99" } });
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onPageChange.mock.calls).toEqual([[5], [8]]);
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("offers a page size select named by its label", () => {
    render(
      <TkPagination
        {...labels}
        summary=""
        page={1}
        pageCount={2}
        pageSize={{
          label: "Rows per page",
          value: 20,
          options: [20, 50, 100],
          formatOption: (size) => `${size} per page`,
          onChange: () => {},
        }}
        onPageChange={() => {}}
      />,
    );
    expect(screen.getByLabelText("Rows per page").textContent).toContain("20 per page");
  });

  it("refuses a jump without a known page count", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <TkPagination
          {...labels}
          summary=""
          page={1}
          hasNext
          jump={{ label: "Go to page", submitLabel: "Go" }}
          onPageChange={() => {}}
        />,
      ),
    ).toThrow(/pageCount/);
    spy.mockRestore();
  });
});
