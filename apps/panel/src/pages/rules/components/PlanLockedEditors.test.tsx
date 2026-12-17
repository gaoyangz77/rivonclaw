// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { seedPlan, signOut } from "../../../../test/plan-notice-fixtures.js";
import { EMPTY_BAD_REVIEW_FOLLOW_UP, EMPTY_LOGISTICS_REMINDERS } from "../cs-setting-values.js";
import { UnpaidOrderReachoutEditor } from "./UnpaidOrderReachoutEditor.js";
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

describe("paused plan-gated features (plan feature gate v1)", () => {
  const AI = "ecommerce.shopDrawer.aiCS";
  const onChange = vi.fn();

  it("pauses a reminder that is on but not in the plan: alert, badge, switch still clickable", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(
      <LogisticsRemindersEditor
        value={{ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(screen.getByText("Logistics reminders paused, nothing will be sent")).toBeTruthy();
    expect(screen.getByText(/after you upgrade to Growth or higher/)).toBeTruthy();
    expect(screen.queryByText(MISSING)).toBeNull();
    expect(screen.getAllByText("Paused")).toHaveLength(1);
    expect(switchOf("ecommerce.pickupReminder.enabled").disabled).toBe(false);
    // The reminder that is off still cannot be turned on.
    expect(switchOf("ecommerce.deliveryFailureReminder.enabled").disabled).toBe(true);
  });

  it("shows the lock notice, not the paused alert, while nothing is on", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<LogisticsRemindersEditor value={EMPTY_LOGISTICS_REMINDERS} onChange={onChange} disabled={false} />);
    expect(screen.getByText(MISSING)).toBeTruthy();
    expect(screen.queryByText("Paused")).toBeNull();
  });

  it("shows nothing paused on a plan that has the feature", () => {
    seedPlan(entityStore, { enabled: true, group: "GROWTH", catalog: true });
    render(
      <LogisticsRemindersEditor
        value={{ pickupReminderEnabled: true, deliveryFailureReminderEnabled: true }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(screen.queryByText("Paused")).toBeNull();
    expect(screen.queryByText(/paused, nothing will be sent/)).toBeNull();
  });

  it("pauses the bad-review follow-up and tells a member to ask the owner", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true, isOwner: false });
    const on = { ...EMPTY_BAD_REVIEW_FOLLOW_UP, enabled: true };
    render(
      <BadReviewFollowUpEditor
        value={{ ...on, badReviewReachout: { ...on.badReviewReachout, enabled: true } }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(screen.getByText("Bad-review follow-up paused, nothing will be sent")).toBeTruthy();
    expect(screen.getByText(/Ask the account owner to upgrade/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "View plans" })).toBeNull();
    expect(screen.getAllByText("Paused")).toHaveLength(1);
    expect(switchOf(`${AI}.badReviewReachoutTitle`).disabled).toBe(false);
  });

  it("pauses the unpaid-order reminders that are on but not in the plan", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", catalog: true });
    render(
      <UnpaidOrderReachoutEditor
        value={{ enabled: true, stages: [{ delayMinutes: 30, messageTemplate: null }] }}
        onChange={onChange}
        disabled={false}
      />,
    );
    expect(screen.getByText("Unpaid-order reminders paused, nothing will be sent")).toBeTruthy();
    expect(screen.getAllByText("Paused")).toHaveLength(1);
  });
});
