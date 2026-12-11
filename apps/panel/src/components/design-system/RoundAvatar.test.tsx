// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkRoundAvatar } from "./RoundAvatar.js";

afterEach(cleanup);

describe("TkRoundAvatar", () => {
  it("shows the first letter when there is no picture", () => {
    const { container } = render(<TkRoundAvatar name="maya" />);
    expect(container.textContent).toBe("M");
  });

  it("shows the picture it is given", () => {
    const { container } = render(
      <TkRoundAvatar name="Maya">
        <img src="a.png" alt="" />
      </TkRoundAvatar>,
    );
    expect(container.querySelector("img")).not.toBeNull();
  });

  it("opens the person when it has an open handler", () => {
    const onOpen = vi.fn();
    render(<TkRoundAvatar name="Maya" onOpen={onOpen} openLabel="Open creator" />);
    fireEvent.click(screen.getByRole("button", { name: "Open creator" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
