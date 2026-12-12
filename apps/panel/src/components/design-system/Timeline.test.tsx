// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import {
  TkLaneLegend,
  TkLaneRow,
  TkLaneTimeline,
  TkTimeline,
  TkTimelineDot,
  TkTimelineGap,
  TkTimelineItem,
} from "./Timeline.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

describe("TkTimeline", () => {
  it("lists events with a dot, a meta line and a gap divider", () => {
    const { container } = render(
      <TkTimeline>
        <TkTimelineItem meta="Creator">Asked for a sample</TkTimelineItem>
        <TkTimelineGap>3 days later</TkTimelineGap>
        <TkTimelineItem current meta="AI">
          Approved
        </TkTimelineItem>
      </TkTimeline>,
    );
    expect(container.querySelector("ol.tk-v1-timeline")).not.toBeNull();
    expect(container.querySelectorAll("li.tk-v1-timeline-item")).toHaveLength(2);
    expect(container.querySelectorAll(".tk-v1-timeline-dot")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-timeline-item-current")?.textContent).toContain("Approved");
    expect(container.querySelector(".tk-v1-timeline-meta")?.textContent).toBe("Creator");
    expect(container.querySelector("li.tk-v1-timeline-gap")?.textContent).toBe("3 days later");
  });

  it("draws a gap as a div and a lone dot for a view that lays out its own rows", () => {
    const { container } = render(
      <div>
        <TkTimelineGap as="div" title="detail">
          later
        </TkTimelineGap>
        <TkTimelineDot className="mine" />
      </div>,
    );
    expect(tooltipTextOf(container.querySelector<HTMLElement>("div.tk-v1-timeline-gap")!)).toBe("detail");
    expect(container.querySelector(".tk-v1-timeline-dot.mine")?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("TkLaneTimeline (README 6.74)", () => {
  it("hangs creator, operator and system events on one spine with a hidden legend", () => {
    const { container } = render(
      <TkLaneTimeline>
        <TkLaneLegend creator="Creator" system="System" operator="Staff" />
        <TkLaneRow lane="creator" meta="Creator · 9:00">
          Asked for a sample
        </TkLaneRow>
        <TkTimelineGap as="div">3 days later</TkTimelineGap>
        <TkLaneRow lane="operator" meta="Staff · 9:05">
          Approved
        </TkLaneRow>
        <TkLaneRow lane="system" meta="System · 9:06">
          Shipped
        </TkLaneRow>
      </TkLaneTimeline>,
    );
    expect(container.querySelector(".tk-v1-lane-legend")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll(".tk-v1-lane-row")).toHaveLength(3);
    expect(container.querySelectorAll(".tk-v1-timeline-dot")).toHaveLength(3);
    expect(container.querySelector(".tk-v1-lane-row-creator .tk-v1-inset-success")).not.toBeNull();
    expect(container.querySelector(".tk-v1-lane-row-operator .tk-v1-inset-accent")).not.toBeNull();
    expect(container.querySelector(".tk-v1-lane-row-system .tk-v1-inset-dashed")).not.toBeNull();
    expect(container.querySelector(".tk-v1-lane-row-creator .tk-v1-lane-meta")?.textContent).toBe("Creator · 9:00");
  });
});
