// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkFunnel, TkFunnelFacts, TkFunnelStage } from "./Funnel.js";

afterEach(cleanup);

describe("TkFunnel", () => {
  it("joins the main steps with arrows and hangs each branch under its step", () => {
    const { container } = render(
      <TkFunnel
        steps={[
          <TkFunnelStage key="a" marker="01" label="Found" value="10" />,
          <TkFunnelStage key="b" marker="02" label="Passed" value="4" tone="primary" />,
        ]}
        branches={[
          {
            id: "x",
            under: 1,
            emphasized: true,
            stage: <TkFunnelStage marker="02A" label="Dropped" value="6" size="branch" />,
          },
        ]}
      />,
    );
    expect(container.querySelectorAll(".tk-v1-funnel-mainline > article")).toHaveLength(2);
    expect(container.querySelectorAll(".tk-v1-funnel-connector")).toHaveLength(1);
    const branch = container.querySelector(".tk-v1-funnel-branch")!;
    expect(branch.getAttribute("data-under")).toBe("1");
    expect(branch.getAttribute("data-emphasized")).toBe("true");
    expect(branch.querySelector("article")?.getAttribute("data-size")).toBe("branch");
  });
});

describe("TkFunnelStage", () => {
  it("shows its mark, label and value, and the facts under them", () => {
    render(
      <TkFunnelStage marker="01" label="Found" value="1,200">
        <TkFunnelFacts items={[{ id: "dup", label: "Duplicates", value: "30" }]} />
      </TkFunnelStage>,
    );
    expect(screen.getByText("01")).toBeTruthy();
    expect(screen.getByText("1,200")).toBeTruthy();
    expect(screen.getByText("Duplicates").tagName).toBe("DT");
    expect(screen.getByText("30").tagName).toBe("DD");
  });

  it("becomes one click target only when given an action", () => {
    const onActivate = vi.fn();
    const { rerender } = render(<TkFunnelStage marker="04" label="Sent" value="9" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <TkFunnelStage
        marker="04"
        label="Sent"
        value="9"
        actionLabel="Open sent"
        onActivate={onActivate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open sent" }));
    expect(onActivate).toHaveBeenCalledOnce();
  });
});
