// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { applySnapshot } from "mobx-state-tree";
import i18n from "../../i18n/index.js";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { MediaGallery, MediaPreview } from "./MediaGallery.js";

function setPrivacyMode(enabled: boolean) {
  applySnapshot(runtimeStatusStore.appSettings, { privacyMode: enabled });
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
  setPrivacyMode(false);
});

function image(name: string, src = `https://files.example/${name}.jpg`) {
  return (
    <MediaPreview item={{ kind: "image", src, alt: name }}>
      <img src={src} alt={name} />
    </MediaPreview>
  );
}

describe("MediaPreview", () => {
  it("opens the viewer on its own, with the open-original link for a web address", () => {
    render(image("receipt"));
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "View larger" }));

    const dialog = screen.getByRole("dialog", { name: "Picture and video viewer" });
    expect(within(dialog).getByRole("img", { name: "receipt" })).toBeTruthy();
    expect(within(dialog).getByText("1 / 1")).toBeTruthy();
    const original = within(dialog).getByRole("link", { name: "Open original in a new tab" });
    expect(original.getAttribute("href")).toBe("https://files.example/receipt.jpg");
    expect(original.getAttribute("target")).toBe("_blank");
    // A cross-origin address cannot be saved from the page, so there is no download.
    expect(within(dialog).queryByRole("link", { name: "Download" })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "Previous" })).toBeNull();
  });

  it("zooms with the buttons and resets to fit", () => {
    render(image("receipt"));
    fireEvent.click(screen.getByRole("button", { name: "View larger" }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "Zoom out" }).hasAttribute("disabled")).toBe(
      true,
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Zoom in" }));
    expect(within(dialog).getByRole("button", { name: "Fit to screen" }).textContent).toBe("150%");
    fireEvent.click(within(dialog).getByRole("button", { name: "Fit to screen" }));
    expect(within(dialog).getByRole("button", { name: "Fit to screen" }).textContent).toBe("100%");
  });

  it("saves a local object directly and uses the caller's download when given", () => {
    const onDownload = vi.fn();
    render(
      <>
        <MediaPreview
          item={{ kind: "image", src: "blob:local-1", alt: "pasted", downloadName: "pasted.png" }}
        >
          <img src="blob:local-1" alt="pasted" />
        </MediaPreview>
        <MediaPreview
          item={{
            kind: "image",
            src: "https://files.example/report.png",
            alt: "report",
            onDownload,
          }}
        >
          <img src="https://files.example/report.png" alt="report" />
        </MediaPreview>
      </>,
    );
    const [pasted, report] = screen.getAllByRole("button", { name: "View larger" });

    fireEvent.click(pasted);
    const local = within(screen.getByRole("dialog")).getByRole("link", { name: "Download" });
    expect(local.getAttribute("href")).toBe("blob:local-1");
    expect(local.getAttribute("download")).toBe("pasted.png");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }));

    fireEvent.click(report);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Download" }));
    expect(onDownload).toHaveBeenCalledTimes(1);
  });

  it("draws only the thumbnail while privacy mode masks a sensitive item", () => {
    setPrivacyMode(true);
    render(
      <MediaPreview
        item={{ kind: "image", src: "blob:creator", alt: "creator photo", sensitive: true }}
      >
        <img src="blob:creator" alt="creator photo" />
      </MediaPreview>,
    );
    expect(screen.queryByRole("button", { name: "View larger" })).toBeNull();
    expect(screen.getByRole("img", { name: "creator photo" })).toBeTruthy();
  });
});

describe("MediaGallery", () => {
  it("opens at the clicked item and switches through the conversation in page order", () => {
    render(
      <MediaGallery>
        {image("first")}
        <p>text between</p>
        {image("second")}
        <MediaPreview item={{ kind: "video", src: "https://files.example/clip.mp4", alt: "clip" }}>
          <video src="https://files.example/clip.mp4" muted />
        </MediaPreview>
      </MediaGallery>,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "View larger" })[1]);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("2 / 3")).toBeTruthy();
    expect(within(dialog).getByRole("img", { name: "second" })).toBeTruthy();

    fireEvent.keyDown(within(dialog).getByRole("button", { name: "Next" }), { key: "ArrowRight" });
    expect(within(dialog).getByText("3 / 3")).toBeTruthy();
    // A video plays in the viewer and has no zoom.
    expect(dialog.querySelector("video[controls]")).not.toBeNull();
    expect(within(dialog).queryByRole("button", { name: "Zoom in" })).toBeNull();

    fireEvent.click(within(dialog).getByRole("button", { name: /^first/ }));
    expect(within(dialog).getByText("1 / 3")).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "Previous" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("closes with Escape and on a click beside the picture", () => {
    render(<MediaGallery>{image("only")}</MediaGallery>);
    const open = () => fireEvent.click(screen.getByRole("button", { name: "View larger" }));

    open();
    fireEvent.keyDown(document, { key: "Escape" });
    // Leaving, the dialog is hidden from assistive technology at once.
    expect(screen.queryByRole("dialog")).toBeNull();

    cleanup();
    render(<MediaGallery>{image("only")}</MediaGallery>);
    open();
    const stage = screen.getByRole("dialog").querySelector(".tk-v1-media-viewer-stage");
    expect(stage).not.toBeNull();
    fireEvent.click(stage!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("leaves sensitive items out of the strip while privacy mode is on", () => {
    render(
      <MediaGallery>
        {image("public")}
        <MediaPreview
          item={{ kind: "image", src: "blob:private", alt: "private", sensitive: true }}
        >
          <img src="blob:private" alt="private" />
        </MediaPreview>
      </MediaGallery>,
    );
    act(() => setPrivacyMode(true));
    fireEvent.click(screen.getByRole("button", { name: "View larger" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("1 / 1")).toBeTruthy();
  });
});
