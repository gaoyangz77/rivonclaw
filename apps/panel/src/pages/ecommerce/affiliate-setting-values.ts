import { GQL } from "@rivonclaw/core";

/**
 * Value rules of the Affiliate setting groups a shop may except from the account (ADR-139). They
 * are the rules the shop drawer's editors enforced before its Affiliate tab was removed: the shell's
 * editors keep drafts as text, so each group converts between that text and the backend value
 * here, in plain functions with no React.
 */

/** The same ceiling the shop drawer's Affiliate prompt editor enforces. */
export const AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH = 10_000;

export const DAILY_OUTREACH_LIMIT_MIN = 1;
export const DAILY_OUTREACH_LIMIT_MAX = 20_000;

export const PERFORMANCE_FOLLOW_UP_MAX_STAGES = 3;
export const PERFORMANCE_FOLLOW_UP_MAX_DELAY_DAYS = 88;
/** A checkpoint must come at least this many days after the one before it. */
export const PERFORMANCE_FOLLOW_UP_MIN_STAGE_GAP_DAYS = 3;
export const PERFORMANCE_FOLLOW_UP_MIN_THRESHOLD = 1;

/** A whole number within the bounds, from the text of a field; null when the text is not one. */
function parseWholeNumber(text: string, min: number, max: number): number | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isInteger(value) && value >= min && value <= max ? value : null;
}

/** The minimum expected sales: any finite number of 0 or more. Null when the text is not one. */
export function parseMinExpectedSalesUnits(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

export function parseDailyOutreachLimit(text: string): number | null {
  return parseWholeNumber(text, DAILY_OUTREACH_LIMIT_MIN, DAILY_OUTREACH_LIMIT_MAX);
}

/** A draft of a number as the text of its field; an absent number is "". */
export function numberDraft(value: number | null | undefined): string {
  return typeof value === "number" ? String(value) : "";
}

// ── Sample performance follow-up ─────────────────────────────────────────

export interface PerformanceStageDraft {
  id: string;
  delayDays: string;
}

/** The policy as the editor holds it: numbers are the text of their fields. */
export interface PerformanceFollowUpDraft {
  enabled: boolean;
  lowOrderThreshold: string;
  stages: PerformanceStageDraft[];
}

export const EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT: PerformanceFollowUpDraft = {
  enabled: false,
  lowOrderThreshold: "",
  stages: [],
};

/** What the backend holds of a policy, as plain values (a default or a shop's own). */
export interface PerformanceFollowUpValue {
  enabled: boolean;
  lowOrderThreshold?: number | null;
  stages?: ReadonlyArray<{ id: string; delayDays: number }> | null;
}

export function performanceFollowUpDraftOf(
  value: PerformanceFollowUpValue | null | undefined,
): PerformanceFollowUpDraft {
  if (!value) return EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT;
  return {
    enabled: value.enabled,
    lowOrderThreshold: numberDraft(value.lowOrderThreshold),
    stages: (value.stages ?? []).map((stage) => ({
      id: stage.id,
      delayDays: String(stage.delayDays),
    })),
  };
}

/** What is wrong with a draft. A disabled policy has nothing to check. */
export interface PerformanceFollowUpIssues {
  threshold: boolean;
  /** An enabled policy needs 1 to 3 checkpoints. */
  stageCount: boolean;
  /** One entry per checkpoint: out of range, or not far enough after the one before. */
  stages: boolean[];
}

function stageDelays(draft: PerformanceFollowUpDraft): Array<number | null> {
  return draft.stages.map((stage) =>
    parseWholeNumber(stage.delayDays, 1, PERFORMANCE_FOLLOW_UP_MAX_DELAY_DAYS),
  );
}

export function performanceFollowUpIssues(draft: PerformanceFollowUpDraft): PerformanceFollowUpIssues {
  if (!draft.enabled) {
    return { threshold: false, stageCount: false, stages: draft.stages.map(() => false) };
  }
  const delays = stageDelays(draft);
  return {
    threshold:
      parseWholeNumber(draft.lowOrderThreshold, PERFORMANCE_FOLLOW_UP_MIN_THRESHOLD, Number.MAX_SAFE_INTEGER) === null,
    stageCount: draft.stages.length < 1 || draft.stages.length > PERFORMANCE_FOLLOW_UP_MAX_STAGES,
    stages: delays.map((delay, index) => {
      if (delay === null) return true;
      const previous = index > 0 ? delays[index - 1] : null;
      // A previous checkpoint that is itself invalid is reported on its own row.
      return previous !== null && previous !== undefined && delay - previous < PERFORMANCE_FOLLOW_UP_MIN_STAGE_GAP_DAYS;
    }),
  };
}

export function isPerformanceFollowUpValid(draft: PerformanceFollowUpDraft): boolean {
  const issues = performanceFollowUpIssues(draft);
  return !issues.threshold && !issues.stageCount && issues.stages.every((issue) => !issue);
}

/**
 * The backend input of a valid draft. A disabled policy carries no threshold and no checkpoints,
 * as the drawer's editor saves it: the backend defaults neither. Throws on an invalid draft,
 * which the editor never lets reach a save.
 */
export function performanceFollowUpInputOf(
  draft: PerformanceFollowUpDraft,
): GQL.AffiliateSamplePerformanceFollowUpSettingsInput {
  if (!isPerformanceFollowUpValid(draft)) {
    throw new Error("Sample performance follow-up policy is invalid and cannot be saved");
  }
  if (!draft.enabled) return { enabled: false };
  const delays = stageDelays(draft);
  return {
    enabled: true,
    lowOrderThreshold: Number(draft.lowOrderThreshold),
    stages: draft.stages.map((stage, index) => ({ id: stage.id, delayDays: delays[index]! })),
  };
}

/** A fresh, empty checkpoint row. The id only has to be unique among the policy's checkpoints. */
export function newPerformanceStageDraft(): PerformanceStageDraft {
  return {
    id: `performance-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    delayDays: "",
  };
}
