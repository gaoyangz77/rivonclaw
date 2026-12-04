import { describe, expect, it } from "vitest";
import {
  EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT,
  isPerformanceFollowUpValid,
  numberDraft,
  parseDailyOutreachLimit,
  parseMinExpectedSalesUnits,
  performanceFollowUpDraftOf,
  performanceFollowUpInputOf,
  performanceFollowUpIssues,
  type PerformanceFollowUpDraft,
} from "./affiliate-setting-values.js";

const enabled = (
  lowOrderThreshold: string,
  ...delays: string[]
): PerformanceFollowUpDraft => ({
  enabled: true,
  lowOrderThreshold,
  stages: delays.map((delayDays, index) => ({ id: `s${index}`, delayDays })),
});

describe("minimum expected sales", () => {
  it("accepts any finite number of 0 or more, decimals included", () => {
    expect(parseMinExpectedSalesUnits("0")).toBe(0);
    expect(parseMinExpectedSalesUnits(" 3.5 ")).toBe(3.5);
    expect(parseMinExpectedSalesUnits("120")).toBe(120);
  });

  it("rejects empty, negative and non-numeric text", () => {
    for (const text of ["", "  ", "-1", "abc", "Infinity", "NaN"]) {
      expect(parseMinExpectedSalesUnits(text), text).toBeNull();
    }
  });
});

describe("daily outreach limit", () => {
  it("accepts whole numbers from 1 to 20,000", () => {
    expect(parseDailyOutreachLimit("1")).toBe(1);
    expect(parseDailyOutreachLimit(" 20000 ")).toBe(20_000);
  });

  it("rejects out-of-range, fractional and non-numeric text", () => {
    for (const text of ["", "0", "20001", "1.5", "-3", "ten"]) {
      expect(parseDailyOutreachLimit(text), text).toBeNull();
    }
  });
});

describe("number drafts", () => {
  it("shows a number as the text of its field and an absent one as empty", () => {
    expect(numberDraft(3.5)).toBe("3.5");
    expect(numberDraft(0)).toBe("0");
    expect(numberDraft(null)).toBe("");
    expect(numberDraft(undefined)).toBe("");
  });
});

describe("Sample performance follow-up policy", () => {
  it("reads the backend value into a draft, and an absent one into an off policy", () => {
    expect(
      performanceFollowUpDraftOf({
        enabled: true,
        lowOrderThreshold: 2,
        stages: [
          { id: "a", delayDays: 7 },
          { id: "b", delayDays: 14 },
        ],
      }),
    ).toEqual({
      enabled: true,
      lowOrderThreshold: "2",
      stages: [
        { id: "a", delayDays: "7" },
        { id: "b", delayDays: "14" },
      ],
    });
    expect(performanceFollowUpDraftOf(null)).toEqual(EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT);
    expect(performanceFollowUpDraftOf({ enabled: false, lowOrderThreshold: null, stages: [] })).toEqual(
      EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT,
    );
  });

  it("has nothing to check while it is off, whatever the leftover fields hold", () => {
    const off: PerformanceFollowUpDraft = { ...enabled("zero", "999", "1"), enabled: false };
    expect(isPerformanceFollowUpValid(off)).toBe(true);
    expect(performanceFollowUpInputOf(off)).toEqual({ enabled: false });
  });

  it("needs a whole threshold of at least 1", () => {
    for (const threshold of ["", "0", "1.5", "-2", "x"]) {
      expect(performanceFollowUpIssues(enabled(threshold, "7")).threshold, threshold).toBe(true);
    }
    expect(performanceFollowUpIssues(enabled("1", "7")).threshold).toBe(false);
  });

  it("needs one to three checkpoints", () => {
    expect(performanceFollowUpIssues(enabled("2")).stageCount).toBe(true);
    expect(performanceFollowUpIssues(enabled("2", "5", "10", "20", "30")).stageCount).toBe(true);
    expect(performanceFollowUpIssues(enabled("2", "5", "10", "20")).stageCount).toBe(false);
  });

  it("needs whole-day checkpoints from 1 to 88, increasing by at least 3 days", () => {
    expect(performanceFollowUpIssues(enabled("2", "0")).stages).toEqual([true]);
    expect(performanceFollowUpIssues(enabled("2", "89")).stages).toEqual([true]);
    expect(performanceFollowUpIssues(enabled("2", "1.5")).stages).toEqual([true]);
    expect(performanceFollowUpIssues(enabled("2", "")).stages).toEqual([true]);
    expect(performanceFollowUpIssues(enabled("2", "88")).stages).toEqual([false]);
    expect(performanceFollowUpIssues(enabled("2", "7", "9")).stages).toEqual([false, true]);
    expect(performanceFollowUpIssues(enabled("2", "7", "10")).stages).toEqual([false, false]);
    expect(performanceFollowUpIssues(enabled("2", "7", "7")).stages).toEqual([false, true]);
    // A broken checkpoint is reported on its own row, not on the one after it.
    expect(performanceFollowUpIssues(enabled("2", "x", "9")).stages).toEqual([true, false]);
  });

  it("turns a valid enabled draft into the backend input with numbers", () => {
    expect(performanceFollowUpInputOf(enabled("3", "7", "14"))).toEqual({
      enabled: true,
      lowOrderThreshold: 3,
      stages: [
        { id: "s0", delayDays: 7 },
        { id: "s1", delayDays: 14 },
      ],
    });
  });

  it("refuses to build an input from an invalid draft", () => {
    expect(() => performanceFollowUpInputOf(enabled("", "7"))).toThrow(/invalid/);
    expect(() => performanceFollowUpInputOf(enabled("2"))).toThrow(/invalid/);
  });
});
