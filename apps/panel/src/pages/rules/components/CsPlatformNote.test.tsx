// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { OwnValueEditor } from "../../../components/rules/OwnValueEditor.js";
import i18n from "../../../i18n/index.js";
import { SUPPORTED_LANGUAGE_CODES } from "../../../i18n/languages.js";
import { csBusinessPromptGroup } from "../setting-groups.js";

const NOTE_KEYS = [
  "title",
  "coveredTitle",
  "yoursTitle",
  ...["identity", "language", "facts", "handoff", "offPlatform", "media"].map((k) => `covered.${k}`),
  ...["policy", "handoffNotice", "tone", "shopFacts"].map((k) => `yours.${k}`),
];

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

function renderOwnEditor(descriptor: typeof csBusinessPromptGroup, scope: "shop" | "shops") {
  render(
    <OwnValueEditor descriptor={descriptor} value="" onChange={() => {}} disabled={false} scope={scope} problem={null} />,
  );
}

describe("the platform note above the Customer Service business prompt", () => {
  it.each(["shop", "shops"] as const)("is collapsed at first and opens, in the %s editor", (scope) => {
    renderOwnEditor(csBusinessPromptGroup, scope);
    const toggle = screen.getByRole("button", { name: i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.title") });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText(i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.covered.identity"))).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.covered.media"))).toBeTruthy();
    expect(screen.getByText(i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.yours.tone"))).toBeTruthy();

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it.each([...SUPPORTED_LANGUAGE_CODES])("is translated in %s", (code) => {
    const t = i18n.getFixedT(code);
    for (const key of NOTE_KEYS) {
      const full = `shopSettings.groups.csBusinessPrompt.platformNote.${key}`;
      expect(t(full), `${code} ${key}`).not.toBe(full);
      expect(t(full).trim(), `${code} ${key}`).not.toBe("");
    }
  });
});
