// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { IntelligencePartsLab } from "./IntelligencePartsLab.js";

afterEach(cleanup);

describe("IntelligencePartsLab (Design System page, section 17)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<IntelligencePartsLab />);
    for (const selector of [
      ".tk-v1-tag-editable",
      ".tk-v1-tag-dashed",
      ".tk-v1-badge-dashed",
      ".tk-v1-selectable-list-rail",
      ".tk-v1-figure-badge",
      ".tk-v1-bar-row",
      ".tk-v1-metric-highlight",
      ".tk-v1-chart-donut",
      ".tk-v1-chart-share-list",
      ".tk-v1-panel-tone-accent",
      ".tk-v1-decision-bundle",
      ".tk-v1-decision-row",
      ".tk-v1-qr-card",
      ".tk-v1-qr-success",
      ".tk-v1-live-dot",
    ]) {
      expect(container.querySelector(selector), selector).not.toBeNull();
    }
  });
});
