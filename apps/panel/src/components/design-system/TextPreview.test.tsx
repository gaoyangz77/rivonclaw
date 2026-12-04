// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { TkTextPreview } from "./TextPreview.js";

afterEach(cleanup);

describe("TkTextPreview", () => {
  it("shows the labelled blocks in order, keeps text verbatim and fills empty ones", () => {
    render(
      <TkTextPreview
        label="What the AI receives"
        sections={[
          { id: "platform", label: "Platform", hint: "Fixed", text: "Platform rules", textTestId: "p" },
          { id: "account", label: "Account", text: "Line 1\nLine 2", textTestId: "a" },
          { id: "addition", label: "Addition", text: "", textTestId: "x" },
        ]}
      />,
    );
    const group = screen.getByRole("group", { name: "What the AI receives" });
    const labels = within(group)
      .getAllByText(/^(Platform|Account|Addition)$/)
      .map((node) => node.textContent);
    expect(labels).toEqual(["Platform", "Account", "Addition"]);
    expect(within(group).getByText("Fixed")).toBeTruthy();
    expect(screen.getByTestId("p").textContent).toBe("Platform rules");
    expect(screen.getByTestId("a").textContent).toBe("Line 1\nLine 2");
    expect(screen.getByTestId("x").textContent).toBe("—");
    expect(screen.getByTestId("a").tagName).toBe("PRE");
  });

  it("scrolls inside its own surface", () => {
    const { container } = render(<TkTextPreview label="Preview" sections={[]} />);
    expect(container.querySelector(".tk-v1-text-preview .tk-v1-panel-body-scroll")).toBeTruthy();
  });
});
