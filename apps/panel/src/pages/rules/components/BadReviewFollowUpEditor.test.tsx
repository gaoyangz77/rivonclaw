// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { seedPlan, signOut } from "../../../../test/plan-notice-fixtures.js";
import { EMPTY_BAD_REVIEW_FOLLOW_UP, type BadReviewFollowUpValue } from "../cs-setting-values.js";
import { BadReviewFollowUpEditor } from "./BadReviewFollowUpEditor.js";

const AI = "ecommerce.shopDrawer.aiCS";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
});
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

function renderIn(mode: GQL.BadReviewFollowUpMode) {
  const value: BadReviewFollowUpValue = {
    enabled: true,
    badReviewReachout: { ...EMPTY_BAD_REVIEW_FOLLOW_UP.badReviewReachout, enabled: true, mode },
  };
  render(<BadReviewFollowUpEditor value={value} onChange={vi.fn()} disabled={false} />);
}

// The lookback window means different things per mode (ADR-102): the AI contacts only reviews
// inside it; with manual follow-up it only decides which reviews are marked "to follow up".
describe("BadReviewFollowUpEditor lookback hint", () => {
  it("says the AI contacts only reviews inside the window", () => {
    renderIn(GQL.BadReviewFollowUpMode.Ai);
    expect(screen.getByText(i18n.t(`${AI}.badReviewReachoutRecentDaysHint`))).toBeTruthy();
    expect(screen.queryByText(i18n.t(`${AI}.badReviewReachoutRecentDaysManualHint`))).toBeNull();
  });

  it("says manual follow-up only marks reviews inside the window and still allows older ones", () => {
    renderIn(GQL.BadReviewFollowUpMode.Manual);
    expect(screen.getByText(i18n.t(`${AI}.badReviewReachoutRecentDaysManualHint`))).toBeTruthy();
    expect(screen.queryByText(i18n.t(`${AI}.badReviewReachoutRecentDaysHint`))).toBeNull();
  });
});
