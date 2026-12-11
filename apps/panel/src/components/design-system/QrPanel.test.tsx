// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkLiveDot, TkQrCard, TkQrPanel, TkQrSuccess } from "./QrPanel.js";

afterEach(cleanup);

describe("TkQrPanel", () => {
  it("wears the channel brand", () => {
    const { container } = render(<TkQrPanel>content</TkQrPanel>);
    const panel = container.querySelector(".tk-v1-qr-panel") as HTMLElement;
    expect(panel.classList.contains("tk-v1-qr-brand-whatsapp")).toBe(true);
    expect(panel.textContent).toBe("content");
  });
});

describe("TkQrCard", () => {
  const base = {
    imageAlt: "Login QR code",
    unavailableLabel: "QR image unavailable",
    steps: ["Open the app", "Tap Linked devices"],
  };

  it("shows the QR image, the ordered steps, the hint, a pairing code and actions", () => {
    render(
      <TkQrCard
        {...base}
        imageSrc="data:image/png;base64,AAAA"
        hint="Updates by itself"
        code="ABCD-1234"
        actions={<button type="button">Refresh</button>}
      />,
    );
    expect(screen.getByRole("img", { name: "Login QR code" })).toBeTruthy();
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(base.steps);
    expect(screen.getByText("Updates by itself")).toBeTruthy();
    expect(screen.getByText("ABCD-1234").tagName).toBe("CODE");
    expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
  });

  it("says so when the image is missing", () => {
    render(<TkQrCard {...base} imageSrc={null} />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("QR image unavailable")).toBeTruthy();
  });
});

describe("TkQrSuccess and TkLiveDot", () => {
  it("shows what was connected and the way on", () => {
    render(<TkQrSuccess title="Connected" detail="+1 555 0100" action={<button type="button">Done</button>} />);
    expect(screen.getByText("Connected")).toBeTruthy();
    expect(screen.getByText("+1 555 0100")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Done" })).toBeTruthy();
  });

  it("keeps the live dot decorative", () => {
    const { container } = render(<TkLiveDot />);
    expect(container.querySelector(".tk-v1-live-dot")?.getAttribute("aria-hidden")).toBe("true");
  });
});
