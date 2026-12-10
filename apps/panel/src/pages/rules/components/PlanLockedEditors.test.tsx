// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { seedPlan, signOut } from "../../../../test/plan-notice-fixtures.js";
import { EMPTY_BAD_REVIEW_FOLLOW_UP, EMPTY_LOGISTICS_REMINDERS } from "../cs-setting-values.js";
import { BadReviewFollowUpEditor } from "./BadReviewFollowUpEditor.js";
import { LogisticsRemindersEditor } from "./LogisticsRemindersEditor.js";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

const MISSING = "Starter doesn't include this feature. Upgrade to Growth or higher to unlock it.";
const label = (key: string) => i18n.t(key);
// A switch's name starts with its own label; another switch's hint may quote that label further in.
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const switchOf = (key: string) =>
  screen.getByRole("checkbox", { name: new RegExp(`^${escapeRegExp(label(key))}`) }) as HTMLInputElement;

describe("LogisticsRemindersEditor plan notice (ADR-136)", () => {
  const onChange = vi.fn();

  it("changes nothing while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
    render(<LogisticsRemindersEditor value={EMPTY_LOGISTICS_REMINDERS} onChange={onChange} disabled={false} />);
    expect(screen.queryByText(MISSING)).toBeNull();
    expect(switchOf("ecommerce.pickupReminder.enabled").disabled).toBe(false);
    expect(switchOf("ecommerce.deliveryFailureReminder.enabled").disabled).toBe(false);
  });

  it("tells a plan without the feature and will not turn a reminder on", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<LogisticsRemindersEditor value={EMPTY_LOGISTICS_REMINDERS} onChange={onChange} disabled={false} />);
    expect(screen.getByText(MISSING)).toBeTruthy();
    expect(switchOf("ecommerce.pickupReminder.enabled").disabled).toBe(true);
    expect(switchOf("ecommerce.deliveryFailureReminder.enabled").disabled).toBe(true);
  });

  it("still lets a reminder that is already on be turned off", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(
      <LogisticsRemindersEditor
        value={{ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(switchOf("ecommerce.pickupReminder.enabled").disabled).toBe(false);
    expect(switchOf("ecommerce.deliveryFailureReminder.enabled").disabled).toBe(true);
  });

  it("offers everything to a plan that has the feature", () => {
    seedPlan(entityStore, { enabled: true, group: "GROWTH", catalog: true });
    render(<LogisticsRemindersEditor value={EMPTY_LOGISTICS_REMINDERS} onChange={onChange} disabled={false} />);
    expect(screen.queryByText(MISSING)).toBeNull();
    expect(switchOf("ecommerce.pickupReminder.enabled").disabled).toBe(false);
  });
});

describe("BadReviewFollowUpEditor plan notice (ADR-136)", () => {
  const AI = "ecommerce.shopDrawer.aiCS";
  const onChange = vi.fn();
  const withManagementOn = {
    ...EMPTY_BAD_REVIEW_FOLLOW_UP,
    enabled: true,
  };

  it("changes nothing while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, group: "STARTER", catalog: true });
    render(<BadReviewFollowUpEditor value={withManagementOn} onChange={onChange} disabled={false} />);
    expect(screen.queryByText(MISSING)).toBeNull();
    expect(switchOf(`${AI}.badReviewReachoutTitle`).disabled).toBe(false);
  });

  it("will not turn the follow-up on, but leaves the rest of the editor usable", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<BadReviewFollowUpEditor value={withManagementOn} onChange={onChange} disabled={false} />);
    expect(screen.getByText(MISSING)).toBeTruthy();
    expect(switchOf(`${AI}.badReviewReachoutTitle`).disabled).toBe(true);
    expect(switchOf(`${AI}.reviewOptimizationEnabled`).disabled).toBe(false);
  });

  it("still lets a follow-up that is already on be turned off", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(
      <BadReviewFollowUpEditor
        value={{ ...withManagementOn, badReviewReachout: { ...withManagementOn.badReviewReachout, enabled: true } }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(switchOf(`${AI}.badReviewReachoutTitle`).disabled).toBe(false);
  });
});
