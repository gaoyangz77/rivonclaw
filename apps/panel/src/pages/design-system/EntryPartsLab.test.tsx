// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { EntryPartsLab } from "./EntryPartsLab.js";

afterEach(cleanup);

describe("EntryPartsLab (Design System page, section 37)", () => {
  it("shows hidden text and the page entry wrapper", () => {
    const { container } = render(<EntryPartsLab />);
    expect(container.querySelector("th .tk-v1-visually-hidden")?.textContent).toBe("Actions");
    expect(container.querySelector(".tk-v1-page-enter")).not.toBeNull();
  });
});
