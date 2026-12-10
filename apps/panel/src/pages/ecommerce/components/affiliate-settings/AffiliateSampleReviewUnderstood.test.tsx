// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SettingOutcomeScope } from "../../../../components/rules/rules-types.js";

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("../../../../api/affiliate-sample-review-rule-set-queries.js", () => ({
  fetchAffiliateSampleReviewRuleSet: mocks.fetch,
}));
const store = vi.hoisted(() => ({ shops: [] as unknown[] }));
vi.mock("../../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("../../../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

import i18n from "../../../../i18n/index.js";
import {
  RULE_SET_POLL_INTERVAL_MS,
  RULE_SET_POLL_LIMIT_MS,
} from "../../hooks/useAffiliateSampleReviewRuleSet.js";
import { AffiliateSampleReviewUnderstood } from "./AffiliateSampleReviewUnderstood.js";

const rejection = (id = "r1") => ({
  id,
  outcome: "REJECT",
  providerRejectReason: null,
  when: { kind: "NUMERIC", field: "FOLLOWER_COUNT", operator: "LT", value: 1000 },
});

function ruleSet(overrides: Record<string, unknown> = {}) {
  return {
    shopId: "a",
    status: "COMPILED",
    version: 2,
    upToDate: true,
    compiledAt: "2026-12-04T08:00:00.000Z",
    failedAt: null,
    failureCode: null,
    rules: [rejection()],
    unsupportedConstraints: [],
    softDirections: [],
    automaticExecution: true,
    ...overrides,
  };
}

function setShops(texts: Record<string, { sampleReviewInstructions?: string; businessPrompt?: string }>) {
  store.shops = Object.entries(texts).map(([id, affiliateService]) => ({
    id,
    shopName: `Shop ${id}`,
    services: { affiliateService },
  }));
}

const shop = (id: string) => ({ id, label: `Shop ${id}`, labelSensitive: false });
const accountScope = (...ids: string[]): SettingOutcomeScope => ({ kind: "account", shops: ids.map(shop) });
const panel = () => screen.getByTestId("affiliate-sample-review-understood");
const text = (key: string, options?: Record<string, unknown>) =>
  i18n.t(`shopSettings.groups.affiliateSampleReviewInstructions.understood.${key}`, options);

async function settle() {
  await act(async () => {});
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  mocks.fetch.mockReset().mockImplementation(async (shopId: string) => ruleSet({ shopId }));
  setShops({ a: { sampleReviewInstructions: "Reject under 1000 followers." }, b: { sampleReviewInstructions: "x" } });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("what the system understood", () => {
  it("reads the first following shop and shows its rule as in force, with the footnote", async () => {
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a", "b")} />);
    expect(within(panel()).getByText(text("loading"))).toBeTruthy();
    await settle();

    expect(mocks.fetch).toHaveBeenCalledWith("a");
    expect(within(panel()).getByText(text("outcome.rejectAuto"))).toBeTruthy();
    expect(within(panel()).getByText(text("status.applied"))).toBeTruthy();
    expect(within(panel()).getByText("Follower count is below 1000")).toBeTruthy();
    expect(within(panel()).getByText(text("footnote"))).toBeTruthy();
    expect(within(panel()).getByText(/Last updated/)).toBeTruthy();
  });

  it("asks for no shop: the account setting shows one result, amounts without a currency and one line about it", async () => {
    const gmvRule = {
      id: "r2",
      outcome: "REJECT",
      providerRejectReason: null,
      when: { kind: "NUMERIC", field: "GMV_30D", operator: "LTE", value: 50, currency: "USD", emptyMatches: false },
    };
    mocks.fetch.mockResolvedValue(ruleSet({ rules: [gmvRule] }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a", "b")} />);
    await settle();

    expect(mocks.fetch.mock.calls.map(([id]) => id)).toEqual(["a"]);
    expect(within(panel()).queryByRole("combobox")).toBeNull();
    expect(within(panel()).getByText("30-day GMV is at most 50")).toBeTruthy();
    // The currency note itself names USD as an example, so look only at the rule's amount.
    expect(within(panel()).queryByText(/at most 50 USD/)).toBeNull();
    expect(within(panel()).getByText(text("currencyNote"))).toBeTruthy();
  });

  it("names the currency in a shop's own dialog and adds no line about it", async () => {
    const gmvRule = {
      id: "r2",
      outcome: "REJECT",
      providerRejectReason: null,
      when: { kind: "NUMERIC", field: "GMV_30D", operator: "LTE", value: 50, currency: "GBP", emptyMatches: false },
    };
    mocks.fetch.mockResolvedValue(ruleSet({ shopId: "b", rules: [gmvRule] }));
    render(<AffiliateSampleReviewUnderstood scope={{ kind: "shop", shop: shop("b") }} />);
    await settle();

    expect(within(panel()).getByText("30-day GMV is at most 50 GBP")).toBeTruthy();
    expect(within(panel()).queryByText(text("currencyNote"))).toBeNull();
  });

  it("adds no line about currency when no condition is an amount of money", async () => {
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).queryByText(text("currencyNote"))).toBeNull();
  });

  it("shows a hint and reads nothing when no shop follows the account setting", async () => {
    render(<AffiliateSampleReviewUnderstood scope={accountScope()} />);
    await settle();
    expect(within(panel()).getByText(text("noFollowingShops"))).toBeTruthy();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("reads exactly the shop of its dialog", async () => {
    render(<AffiliateSampleReviewUnderstood scope={{ kind: "shop", shop: shop("b") }} />);
    await settle();
    expect(mocks.fetch.mock.calls.map(([id]) => id)).toEqual(["b"]);
  });

  it("says nothing has been read yet when no rule set exists", async () => {
    mocks.fetch.mockResolvedValue(ruleSet({ status: null, version: 0, upToDate: true, compiledAt: null, rules: [] }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("neverCompiled"))).toBeTruthy();
    expect(within(panel()).queryByText(text("footnote"))).toBeNull();
  });

  it("says when nothing automatic was found, and shows only the blocks that have content", async () => {
    mocks.fetch.mockResolvedValue(ruleSet({ status: "EMPTY", rules: [], softDirections: ["Be friendly."] }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("noRules"))).toBeTruthy();
    expect(within(panel()).getByText("Be friendly.")).toBeTruthy();
    expect(within(panel()).queryByText(text("unsupportedTitle"))).toBeNull();
    expect(within(panel()).queryByText(text("outcome.rejectAuto"))).toBeNull();
  });

  it("calls the same rule advice for the AI when the account does not run rules automatically", async () => {
    mocks.fetch.mockResolvedValue(ruleSet({ automaticExecution: false }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("outcome.reject"))).toBeTruthy();
    expect(within(panel()).getByText(text("status.adviceOnly"))).toBeTruthy();
    expect(within(panel()).queryByText(text("status.applied"))).toBeNull();
  });

  it("says the rules still come from the reply text while the shop has no sample review text of its own", async () => {
    setShops({ a: { sampleReviewInstructions: "  ", businessPrompt: "Reject under 1000 followers." } });
    const { rerender } = render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("rulesFromReplyText"))).toBeTruthy();

    setShops({ a: { sampleReviewInstructions: "Reject under 1000 followers.", businessPrompt: "Reject under 1000 followers." } });
    rerender(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).queryByText(text("rulesFromReplyText"))).toBeNull();
  });

  it("reads again when the shop's saved text changes", async () => {
    const { rerender } = render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(mocks.fetch).toHaveBeenCalledTimes(1);

    setShops({ a: { sampleReviewInstructions: "Reject under 500 followers." } });
    rerender(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
    // The shop did not change, so what was shown stays until the new answer is in.
    expect(within(panel()).queryByText(text("loading"))).toBeNull();
  });
});

describe("a result that is not current", () => {
  it("reads again every few seconds, shows the earlier result meanwhile, and stops once it is current", async () => {
    vi.useFakeTimers();
    mocks.fetch
      .mockResolvedValueOnce(ruleSet({ upToDate: false }))
      .mockResolvedValueOnce(ruleSet({ upToDate: false }))
      .mockResolvedValue(ruleSet({ upToDate: true, rules: [rejection("r2")] }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("updating"))).toBeTruthy();
    expect(within(panel()).getByText(text("outcome.rejectAuto"))).toBeTruthy();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(RULE_SET_POLL_INTERVAL_MS);
    });
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
    expect(within(panel()).getByText(text("updating"))).toBeTruthy();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(RULE_SET_POLL_INTERVAL_MS);
    });
    expect(mocks.fetch).toHaveBeenCalledTimes(3);
    expect(within(panel()).queryByText(text("updating"))).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(RULE_SET_POLL_LIMIT_MS);
    });
    expect(mocks.fetch).toHaveBeenCalledTimes(3);
  });

  it("gives up reading by itself after a bounded time, says so, and reads again on Refresh", async () => {
    vi.useFakeTimers();
    mocks.fetch.mockResolvedValue(ruleSet({ upToDate: false }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(RULE_SET_POLL_LIMIT_MS + RULE_SET_POLL_INTERVAL_MS);
    });
    expect(within(panel()).getByText(text("stillUpdating"))).toBeTruthy();
    const reads = mocks.fetch.mock.calls.length;
    expect(reads).toBeLessThanOrEqual(RULE_SET_POLL_LIMIT_MS / RULE_SET_POLL_INTERVAL_MS + 1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(RULE_SET_POLL_LIMIT_MS);
    });
    expect(mocks.fetch).toHaveBeenCalledTimes(reads);

    fireEvent.click(within(panel()).getByRole("button", { name: text("refresh") }));
    await settle();
    expect(mocks.fetch).toHaveBeenCalledTimes(reads + 1);
    expect(within(panel()).queryByText(text("stillUpdating"))).toBeNull();
  });

  it("says the system retries by itself after a failed compile, and keeps the earlier rules", async () => {
    mocks.fetch.mockResolvedValue(
      ruleSet({ upToDate: false, status: "FAILED", failureCode: "CLOUD_TIMEOUT", failedAt: "2026-12-04T09:00:00.000Z" }),
    );
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("failed"))).toBeTruthy();
    expect(within(panel()).queryByText(text("updating"))).toBeNull();
    expect(within(panel()).getByText(text("outcome.rejectAuto"))).toBeTruthy();
  });
});

describe("a result that cannot be read", () => {
  it("shows it in the panel, logs it, and reads again on Retry", async () => {
    const failure = new Error("backend down");
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.fetch.mockRejectedValueOnce(failure);
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("loadFailed"))).toBeTruthy();
    expect(logged).toHaveBeenCalledWith(expect.stringContaining("sample review rule set"), failure);

    fireEvent.click(within(panel()).getByRole("button", { name: i18n.t("shopSettings.retry") }));
    await settle();
    expect(within(panel()).getByText(text("outcome.rejectAuto"))).toBeTruthy();
    logged.mockRestore();
  });

  it("shows a rule it cannot describe as an error instead of dropping its condition", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.fetch.mockResolvedValue(ruleSet({ rules: [{ ...rejection(), when: { kind: "NUMERIC", field: "GMV_30D" } }] }));
    render(<AffiliateSampleReviewUnderstood scope={accountScope("a")} />);
    await settle();
    expect(within(panel()).getByText(text("loadFailed"))).toBeTruthy();
    expect(within(panel()).queryByText(text("outcome.rejectAuto"))).toBeNull();
    logged.mockRestore();
  });
});
