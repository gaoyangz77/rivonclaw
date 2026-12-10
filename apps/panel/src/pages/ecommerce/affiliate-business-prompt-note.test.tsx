// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { OwnValueEditor } from "../../components/rules/OwnValueEditor.js";
import i18n from "../../i18n/index.js";
import { affiliateBusinessPromptGroup } from "./affiliate-setting-groups.js";

const NOTE = "shopSettings.groups.affiliateBusinessPrompt.platformNote";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

function renderOwnEditor(scope: "shop" | "shops") {
  render(
    <OwnValueEditor
      descriptor={affiliateBusinessPromptGroup}
      value=""
      onChange={() => {}}
      disabled={false}
      scope={scope}
      problem={null}
    />,
  );
}

it.each(["shop", "shops"] as const)("says where the reply text is used, in the %s editor", (scope) => {
  renderOwnEditor(scope);
  const strip = screen.getByRole("group", { name: i18n.t("shopSettings.usedFor.title") });
  expect(within(strip).getByText(i18n.t("shopSettings.groups.affiliateBusinessPrompt.usedFor.replies"))).toBeTruthy();
  expect(within(strip).getByText(i18n.t("shopSettings.groups.affiliateBusinessPrompt.usedFor.sampleReview"))).toBeTruthy();
  expect(within(strip).getByText(i18n.t("shopSettings.groups.affiliateBusinessPrompt.usedFor.campaignInvitations"))).toBeTruthy();
});

it("shows what the platform already told the Affiliate AI, collapsed until asked", () => {
  renderOwnEditor("shop");
  const toggle = screen.getByRole("button", { name: i18n.t(`${NOTE}.title`) });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText(i18n.t(`${NOTE}.covered.channel`))).toBeNull();

  fireEvent.click(toggle);
  for (const key of ["channel", "approval", "handoff", "optOut", "bd"]) {
    expect(screen.getByText(i18n.t(`${NOTE}.covered.${key}`)), key).toBeTruthy();
  }
  for (const key of ["tone", "answers", "limits"]) {
    expect(screen.getByText(i18n.t(`${NOTE}.yours.${key}`)), key).toBeTruthy();
  }
});

it("does not show the Customer Service platform note, and points to the approval rules under the field", () => {
  renderOwnEditor("shop");
  // Both notes now share one English title, so tell them apart by what they list.
  const toggles = screen.getAllByRole("button", { name: i18n.t(`${NOTE}.title`) });
  expect(toggles).toHaveLength(1);
  fireEvent.click(toggles[0]!);
  expect(screen.queryByText(i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.covered.identity"))).toBeNull();
  expect(screen.getByText(i18n.t("shopSettings.groups.affiliateBusinessPrompt.approvalHint"))).toBeTruthy();
});
