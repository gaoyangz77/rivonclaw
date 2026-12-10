import { beforeEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n/index.js";
import { limitRefusal } from "../../../../test/plan-notice-fixtures.js";
import { loginErrorMessage } from "./AffiliateBusinessDeveloperLoginPanel.js";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

describe("loginErrorMessage plan refusals (ADR-136)", () => {
  it("words a login the plan's sub-account limit refused in the plan's words", () => {
    expect(loginErrorMessage(limitRefusal(3, 3), i18n.t)).toBe(
      "Your plan includes 3 team members, and 3 are currently in use.",
    );
  });

  it("keeps the backend message for any other failure", () => {
    expect(loginErrorMessage(new Error("network down"), i18n.t)).toContain("network down");
  });
});
