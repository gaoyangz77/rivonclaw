// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import i18n from "../../i18n/index.js";
import { UsedForStrip } from "./UsedForStrip.js";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

it("names where the text is used and where it is not, for a reader without the colours", () => {
  render(
    <UsedForStrip
      items={[
        { used: true, text: "When a creator applies for a sample" },
        { used: false, text: "Replying to creators" },
      ]}
    />,
  );
  const strip = screen.getByRole("group", { name: "Used for" });
  expect(within(strip).getByText("When a creator applies for a sample").textContent).toBe(
    "Used for:When a creator applies for a sample",
  );
  expect(within(strip).getByText("Replying to creators").textContent).toBe("Not used for:Replying to creators");
  expect(strip.querySelectorAll(".tk-v1-badge-success")).toHaveLength(1);
  expect(strip.querySelectorAll(".tk-v1-badge-neutral")).toHaveLength(1);
});
