// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkTableFrame } from "./Primitives.js";
import { TkText } from "./Text.js";
import {
  TkTableChildRow,
  TkTableDetailRow,
  TkTableGroupRow,
  TkTableMoreRow,
  TkTableToggle,
  TkTurnChevron,
} from "./TableRows.js";
import { TkChartKey, TkChartTooltip } from "./Chart.js";
import { TkImageSlot } from "./ImageSlot.js";
import { TkLinkBox, TkNumberedStep } from "./NumberedStep.js";
import { TkProductLine, tkProductLineText } from "./ProductLine.js";
import { TkStack } from "./Primitives.js";
import { TkAccessCard, TkQrImage } from "./AccessCard.js";
import { TkWorkspaceFilterBand } from "./SplitWorkspace.js";

afterEach(cleanup);

describe("table row parts", () => {
  it("the toggle reports its state and calls back", () => {
    const onToggle = vi.fn();
    render(<TkTableToggle expanded aria-label="Collapse" onClick={onToggle}>Row</TkTableToggle>);
    const button = screen.getByRole("button", { name: "Collapse" });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("the group row spans the table and toggles", () => {
    const onToggle = vi.fn();
    const { container } = render(
      <TkTableFrame>
      <table>
        <tbody>
          <TkTableGroupRow colSpan={3} expanded={false} onToggle={onToggle}>
            Group
          </TkTableGroupRow>
          <TkTableChildRow>
            <td>child</td>
          </TkTableChildRow>
          <TkTableDetailRow colSpan={3}>detail</TkTableDetailRow>
          <TkTableMoreRow colSpan={3}>more</TkTableMoreRow>
        </tbody>
      </table>
      </TkTableFrame>,
    );
    expect(container.querySelector("td[colspan='3']")).not.toBeNull();
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".tk-v1-table-child-row")).not.toBeNull();
    expect(container.querySelector(".tk-v1-table-detail-row")).not.toBeNull();
    expect(container.querySelector(".tk-v1-table-more-row")).not.toBeNull();
  });
});

describe("table frame, stack and text extensions", () => {
  it("stickyHeader sets the class", () => {
    const { container } = render(
      <TkTableFrame stickyHeader>
        <table />
      </TkTableFrame>,
    );
    expect(container.querySelector(".tk-v1-table-sticky-header")).not.toBeNull();
  });

  it("a divided stack sets the class", () => {
    const { container } = render(<TkStack divided>x</TkStack>);
    expect(container.querySelector(".tk-v1-stack-divided")).not.toBeNull();
  });

  it("TkText wrap sets the class", () => {
    const { container } = render(<TkText wrap>x</TkText>);
    expect(container.querySelector(".tk-v1-text-wrap")).not.toBeNull();
  });
});

describe("product line, image slot, chart and step parts", () => {
  it("renders the product line with its tile and lines", () => {
    const { container } = render(
      <TkProductLine size="sm" media={<TkImageSlot status="loaded" />}>
        <span className={tkProductLineText.sku}>SKU-1</span>
      </TkProductLine>,
    );
    expect(container.querySelector(".tk-v1-product-line-sm")).not.toBeNull();
    expect(container.querySelector(".tk-v1-image-slot")?.getAttribute("data-status")).toBe("loaded");
    expect(container.querySelector(".tk-v1-product-line-sku")?.textContent).toBe("SKU-1");
  });

  it("renders the chart key and tooltip rows", () => {
    const { container } = render(
      <>
        <TkChartKey color="var(--tk-v1-chart-1)">Shop</TkChartKey>
        <TkChartTooltip title="Dec 1" rows={[{ key: "a", label: "Orders", value: "3" }]} />
      </>,
    );
    expect(container.querySelector(".tk-v1-chart-key")?.textContent).toContain("Shop");
    expect(container.querySelector(".tk-v1-chart-tooltip-title")?.textContent).toBe("Dec 1");
    expect(container.querySelectorAll(".tk-v1-chart-tooltip-row")).toHaveLength(1);
  });

  it("renders the numbered step and link box", () => {
    const { container } = render(
      <>
        <TkNumberedStep number={2}>Wait</TkNumberedStep>
        <TkLinkBox actions={<button type="button">Copy</button>}>https://x.test</TkLinkBox>
      </>,
    );
    expect(container.querySelector(".tk-v1-numbered-step-number")?.textContent).toBe("2");
    expect(container.querySelector(".tk-v1-link-box-url")?.textContent).toBe("https://x.test");
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  });
});

describe("access card, chevron and filter band", () => {
  it("the chevron marks the open state and the filter band wraps its controls", () => {
    const { container } = render(
      <>
        <TkTurnChevron expanded />
        <TkWorkspaceFilterBand>filters</TkWorkspaceFilterBand>
      </>,
    );
    expect(container.querySelector(".tk-v1-turn-chevron")?.hasAttribute("data-expanded")).toBe(true);
    expect(container.querySelector(".tk-v1-workspace-filter-band")?.textContent).toBe("filters");
  });

  it("the access card shows title, status, facts, note and actions; the QR image falls back to its placeholder", () => {
    render(
      <>
        <TkAccessCard
          title="Service"
          status={<span>Active</span>}
          facts={[{ label: "Valid until", value: "2027-01-01" }]}
          note="Note"
          actions={<button type="button">Renew</button>}
        />
        <TkQrImage src={null} alt="QR" placeholder="Loading" />
      </>,
    );
    expect(screen.getByText("Service")).toBeTruthy();
    expect(screen.getByText("Valid until")).toBeTruthy();
    expect(screen.getByText("2027-01-01")).toBeTruthy();
    expect(screen.getByText("Note")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Renew" })).toBeTruthy();
    expect(screen.getByText("Loading")).toBeTruthy();
  });
});
