// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkTimeline, TkTimelineDot, TkTimelineGap, TkTimelineItem } from "./Timeline.js";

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
    expect(container.querySelector("div.tk-v1-timeline-gap")?.getAttribute("title")).toBe("detail");
    expect(container.querySelector(".tk-v1-timeline-dot.mine")?.getAttribute("aria-hidden")).toBe("true");
  });
});
