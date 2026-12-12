// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkVisuallyHidden, tkVisuallyHiddenClass } from "./VisuallyHidden.js";

afterEach(cleanup);

describe("TkVisuallyHidden", () => {
  it("renders its text in the accessibility tree under the hidden class", () => {
    render(<TkVisuallyHidden>Actions</TkVisuallyHidden>);
    const node = screen.getByText("Actions");
    expect(node.tagName).toBe("SPAN");
    expect(node.classList.contains(tkVisuallyHiddenClass)).toBe(true);
  });

  it("keeps the meaning of the element it renders as", () => {
    render(<TkVisuallyHidden as="h1">Conversations</TkVisuallyHidden>);
    expect(screen.getByRole("heading", { level: 1, name: "Conversations" })).not.toBeNull();
  });

  it("keeps a caller class beside the hidden class", () => {
    render(<TkVisuallyHidden className="mine">Name</TkVisuallyHidden>);
    const node = screen.getByText("Name");
    expect(node.className).toBe(`${tkVisuallyHiddenClass} mine`);
  });
});
