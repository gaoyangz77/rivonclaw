// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AffiliateDetailModal,
  AffiliateMetric,
  AffiliateMetricGrid,
  AffiliatePageFrame,
  AffiliatePageHeader,
  affiliateEntityCardClassName,
} from "./AffiliateUi.js";

afterEach(cleanup);

describe("Affiliate UI primitives", () => {
  it("renders the shared full-width page and compact header contract", () => {
    const { container } = render(
      <AffiliatePageFrame className="test-page">
        <AffiliatePageHeader title="Creators" subtitle="Relationship workspace" />
      </AffiliatePageFrame>,
    );

    expect(container.firstElementChild?.classList.contains("affiliate-page-shell")).toBe(true);
    expect(container.firstElementChild?.classList.contains("affiliate-page-frame")).toBe(true);
    expect(container.firstElementChild?.classList.contains("tk-v1-business-page")).toBe(true);
    expect(container.firstElementChild?.classList.contains("test-page")).toBe(true);
    expect(screen.getByRole("heading", { name: "Creators" })).not.toBeNull();
  });

  it("keeps metrics and entity-card variants stable across listing contexts", () => {
    render(
      <AffiliateMetricGrid compact>
        <AffiliateMetric label="Followers" value="12.6K" />
      </AffiliateMetricGrid>,
    );

    expect(screen.getByText("12.6K").closest(".affiliate-metric")).not.toBeNull();
    expect(affiliateEntityCardClassName("embedded", true, "sample-card")).toContain(
      "affiliate-entity-card-embedded",
    );
    expect(affiliateEntityCardClassName("embedded", true, "sample-card")).toContain(
      "is-interactive",
    );
  });

  it("isolates shared detail-modal content clicks from the backdrop", () => {
    const onClose = vi.fn();
    render(
      <AffiliateDetailModal size="xl" ariaLabel="Creator detail" onClose={onClose}>
        <button type="button">Inspect</button>
      </AffiliateDetailModal>,
    );

    fireEvent.click(screen.getByRole("dialog", { name: "Creator detail" }));
    expect(onClose).not.toHaveBeenCalled();
    const backdrop = document.querySelector("[role='presentation']") as HTMLElement;
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
