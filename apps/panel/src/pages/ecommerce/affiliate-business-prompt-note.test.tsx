// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";
import { OwnValueEditor } from "../../components/rules/OwnValueEditor.js";
import i18n from "../../i18n/index.js";
import { affiliateBusinessPromptGroup } from "./affiliate-setting-groups.js";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

it("does not show the Customer Service platform note for the Affiliate business prompt", () => {
  render(
    <OwnValueEditor
      descriptor={affiliateBusinessPromptGroup}
      value=""
      onChange={() => {}}
      disabled={false}
      scope="shop"
      problem={null}
    />,
  );
  expect(affiliateBusinessPromptGroup.Note).toBeUndefined();
  expect(
    screen.queryByRole("button", { name: i18n.t("shopSettings.groups.csBusinessPrompt.platformNote.title") }),
  ).toBeNull();
});
