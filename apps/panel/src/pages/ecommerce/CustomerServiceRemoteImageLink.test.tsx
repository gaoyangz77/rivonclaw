// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import i18n from "../../i18n/index.js";

// The web host: no Desktop media cache, so TikTok pictures load through tk-media at once.
vi.mock("../../host/index.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../host/index.js")>();
  return {
    ...actual,
    hostSupports: (...capabilities: string[]) => !capabilities.includes("mediaCache"),
  };
});

const { CustomerServiceRemoteImageLink } = await import("./CustomerServiceConversationsPage.js");

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(cleanup);

describe("a customer's picture in a customer-service conversation", () => {
  it("opens the viewer at the tk-media address on the web host", () => {
    const url = "https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/photo.jpeg";
    render(<CustomerServiceRemoteImageLink alt="Picture" rich={{ kind: "image", url, width: 600, height: 800 }} />);

    fireEvent.click(screen.getByRole("button", { name: "View larger" }));

    const dialog = screen.getByRole("dialog");
    const picture = within(dialog).getByRole("img", { name: "Picture" });
    expect(picture.getAttribute("src")).toBe(
      "https://tk-media.tkcopilot.com/p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/photo.jpeg",
    );
  });
});
