// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  useKeyboardShortcuts,
  type KeyboardShortcutBinding,
} from "./useKeyboardShortcuts.js";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("useKeyboardShortcuts", () => {
  it("fires single-key shortcuts when focus is not in an editable target", () => {
    const onJ = vi.fn();
    const onApprove = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts([
        { key: "j", handler: onJ },
        { key: "a", handler: onApprove },
      ]),
    );

    fireEvent.keyDown(document.body, { key: "j" });
    fireEvent.keyDown(document.body, { key: "A" });

    expect(onJ).toHaveBeenCalledTimes(1);
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it("ignores single-key shortcuts when meta, ctrl, alt, or shift modifiers are held", () => {
    const onJ = vi.fn();
    const onTab = vi.fn();
    renderHook(() =>
      useKeyboardShortcuts([
        { key: "j", handler: onJ },
        { key: "Tab", handler: onTab },
      ]),
    );

    fireEvent.keyDown(document.body, { key: "j", metaKey: true });
    fireEvent.keyDown(document.body, { key: "j", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "j", altKey: true });
    fireEvent.keyDown(document.body, { key: "j", shiftKey: true });
    fireEvent.keyDown(document.body, { key: "Tab", shiftKey: true });

    expect(onJ).not.toHaveBeenCalled();
    expect(onTab).not.toHaveBeenCalled();
  });

  it("ignores shortcuts inside input, textarea, select, and contenteditable", () => {
    const onJ = vi.fn();
    renderHook(() => useKeyboardShortcuts([{ key: "j", handler: onJ }]));

    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    const select = document.createElement("select");
    const editableDiv = document.createElement("div");
    editableDiv.setAttribute("contenteditable", "true");
    document.body.append(input, textarea, select, editableDiv);

    fireEvent.keyDown(input, { key: "j" });
    fireEvent.keyDown(textarea, { key: "j" });
    fireEvent.keyDown(select, { key: "j" });
    fireEvent.keyDown(editableDiv, { key: "j" });

    expect(onJ).not.toHaveBeenCalled();
  });

  it("blocks shortcuts when an aria-modal dialog is open unless allowInModal is set", () => {
    const onJ = vi.fn();
    const onSubmit = vi.fn();
    const modal = document.createElement("div");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    const textarea = document.createElement("textarea");
    modal.appendChild(textarea);
    document.body.appendChild(modal);

    renderHook(() =>
      useKeyboardShortcuts([
        { key: "j", handler: onJ },
        {
          key: "mod+Enter",
          handler: onSubmit,
          allowInEditable: true,
          allowInModal: true,
        },
      ]),
    );

    fireEvent.keyDown(document.body, { key: "j" });
    expect(onJ).not.toHaveBeenCalled();

    fireEvent.keyDown(textarea, { key: "Enter", metaKey: true });
    fireEvent.keyDown(textarea, { key: "Enter", ctrlKey: true });
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("respects enabled=false and ignoreInteractive", () => {
    const onEnter = vi.fn();
    const button = document.createElement("button");
    button.type = "button";
    document.body.appendChild(button);

    const bindings: KeyboardShortcutBinding[] = [
      { key: "Enter", handler: onEnter, ignoreInteractive: true },
    ];
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useKeyboardShortcuts(bindings, { enabled }),
      { initialProps: { enabled: true } },
    );

    fireEvent.keyDown(button, { key: "Enter" });
    expect(onEnter).not.toHaveBeenCalled();

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onEnter).toHaveBeenCalledTimes(1);

    rerender({ enabled: false });
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });
});
