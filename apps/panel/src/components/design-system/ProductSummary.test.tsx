// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkImagePreview,
  TkProductGallery,
  TkProductSummary,
  TkProductSummaryCover,
  TkProductSummaryTitle,
} from "./ProductSummary.js";

afterEach(cleanup);

describe("TkProductSummary", () => {
  it("shows a label, the cover and the title", () => {
    const { container } = render(
      <TkProductSummary
        label="Related product"
        cover={
          <TkProductSummaryCover>
            <img src="a.png" alt="" />
          </TkProductSummaryCover>
        }
      >
        <TkProductSummaryTitle>Daily cleanser</TkProductSummaryTitle>
      </TkProductSummary>,
    );
    expect(container.querySelector(".tk-v1-product-summary-label")?.textContent).toBe("Related product");
    expect(container.querySelector(".tk-v1-product-summary-labelled")).not.toBeNull();
    expect(container.querySelector("img")).not.toBeNull();
    expect(screen.getByText("Daily cleanser")).not.toBeNull();
  });

  it("marks a product that is not known yet", () => {
    const { container } = render(
      <TkProductSummary missing cover={<TkProductSummaryCover />}>
        none
      </TkProductSummary>,
    );
    expect(container.querySelector(".tk-v1-product-summary-missing")).not.toBeNull();
  });

  it("enlarges the cover and picks a gallery thumbnail", () => {
    const onEnlarge = vi.fn();
    const onSelect = vi.fn();
    render(
      <>
        <TkProductSummaryCover onEnlarge={onEnlarge} enlargeLabel="Enlarge">
          <img src="a.png" alt="" />
        </TkProductSummaryCover>
        <TkProductGallery
          primary={<img src="a.png" alt="" />}
          thumbs={[
            { key: "a", label: "front", selected: true, onSelect: () => {}, image: <img src="a.png" alt="" /> },
            { key: "b", label: "back", selected: false, onSelect, image: <img src="b.png" alt="" /> },
          ]}
        />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Enlarge" }));
    expect(onEnlarge).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "back" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("TkImagePreview", () => {
  it("shows the picture in a dialog that closes", () => {
    const onClose = vi.fn();
    render(
      <TkImagePreview onClose={onClose} label="Product picture" closeLabel="Close">
        <img src="a.png" alt="" />
      </TkImagePreview>,
    );
    expect(screen.getByRole("dialog")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("TkProductSummary bare", () => {
  it("drops its own box when it sits inside another card", () => {
    const { container } = render(
      <>
        <TkProductSummary bare cover={<TkProductSummaryCover />}>
          a
        </TkProductSummary>
        <TkProductSummary cover={<TkProductSummaryCover />}>b</TkProductSummary>
      </>,
    );
    expect(container.querySelectorAll(".tk-v1-product-summary-bare")).toHaveLength(1);
  });
});
