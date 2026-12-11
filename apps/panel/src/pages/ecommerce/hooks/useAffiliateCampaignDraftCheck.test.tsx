// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  parseDraftSuggestions,
  type DraftCheckContext,
  type DraftCheckFields,
  type DraftFieldPatch,
} from "../affiliate-campaign-draft-check.js";
import { useAffiliateCampaignDraftCheck } from "./useAffiliateCampaignDraftCheck.js";

const mutation = vi.hoisted(() => ({ analyze: vi.fn() }));
vi.mock("@apollo/client/react", () => ({
  useMutation: () => [mutation.analyze, { loading: false }],
}));

const Field = GQL.AffiliateCampaignDraftSuggestionField;

const baseFields: DraftCheckFields = {
  dailyTarget: "400",
  endDays: "365",
  strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
  verticalCreatorsOnly: false,
  outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
};
const baseContext: DraftCheckContext = {
  shopId: "shop-1",
  campaignId: null,
  guidanceInterpretationId: null,
  creatorListSize: null,
  uiLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale.Zh,
};

function analysis(label: string): GQL.AffiliateCampaignDraftAnalysis {
  return {
    verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Attention,
    sellerKind: GQL.AffiliateCampaignSellerKind.MidSize,
    sellerKindSummary: label,
    findings: [],
    suggestions: [{ field: Field.DailyOutreachTarget, value: "150", reason: "r" }],
    advice: [],
    quota: { kind: GQL.AffiliateOutreachQuotaKind.None, groups: [] },
    shopDailyLimit: 500,
    otherActiveCampaignCount: 0,
    otherActiveDailyTargetSum: 0,
    modelVersion: "m",
    analyzedAt: "2026-12-11T00:00:00.000Z",
  } as unknown as GQL.AffiliateCampaignDraftAnalysis;
}

/** A call the test settles by hand, so out-of-order answers can be staged. */
function deferred() {
  let resolve!: (value: unknown) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
const answer = (label: string) => ({ data: { analyzeAffiliateCampaignDraft: analysis(label) } });

type Props = {
  active: boolean;
  enabled: boolean;
  fields: DraftCheckFields;
  context?: DraftCheckContext;
};

function setup(initial: Partial<Props> = {}) {
  const applied: DraftFieldPatch[] = [];
  const hook = renderHook(
    (props: Props) =>
      useAffiliateCampaignDraftCheck({
        active: props.active,
        enabled: props.enabled,
        fields: props.fields,
        context: props.context ?? baseContext,
        applyPatch: (patch) => applied.push(patch),
      }),
    { initialProps: { active: true, enabled: true, fields: baseFields, ...initial } },
  );
  return { ...hook, applied };
}

beforeEach(() => mutation.analyze.mockReset());
afterEach(cleanup);

describe("useAffiliateCampaignDraftCheck", () => {
  it("asks once on reaching the last step and shows the answer", async () => {
    mutation.analyze.mockResolvedValue(answer("first"));
    const { result } = setup();
    expect(result.current.phase).toBe("loading");
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    expect(result.current.analysis?.sellerKindSummary).toBe("first");
    expect(mutation.analyze).toHaveBeenCalledOnce();
    expect(mutation.analyze.mock.calls[0]![0].variables.input).toMatchObject({
      shopId: "shop-1",
      dailyOutreachTarget: 400,
      uiLocale: "ZH",
    });
  });

  it("does not ask before the last step, and waits when the draft is not askable yet", () => {
    const { result, rerender } = setup({ enabled: false });
    expect(result.current.phase).toBe("idle");
    rerender({ active: true, enabled: true, fields: { ...baseFields, dailyTarget: "" } });
    expect(result.current.phase).toBe("idle");
    expect(mutation.analyze).not.toHaveBeenCalled();
  });

  it("reuses the answer when the seller leaves the step and comes back to the same draft", async () => {
    mutation.analyze.mockResolvedValue(answer("first"));
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    rerender({ active: true, enabled: false, fields: baseFields });
    rerender({ active: true, enabled: true, fields: baseFields });
    expect(result.current.phase).toBe("ready");
    expect(mutation.analyze).toHaveBeenCalledOnce();
  });

  it("asks again, and shows no stale answer meanwhile, when the draft changed", async () => {
    mutation.analyze.mockResolvedValueOnce(answer("first"));
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    rerender({ active: true, enabled: false, fields: baseFields });
    const second = deferred();
    mutation.analyze.mockReturnValueOnce(second.promise);
    rerender({
      active: true,
      enabled: true,
      fields: { ...baseFields, outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Fast },
    });
    expect(result.current.phase).toBe("loading");
    expect(result.current.analysis).toBeNull();
    await act(async () => second.resolve(answer("second")));
    expect(result.current.analysis?.sellerKindSummary).toBe("second");
    expect(mutation.analyze).toHaveBeenCalledTimes(2);
  });

  it("ignores an answer for an earlier draft that arrives after a later one", async () => {
    const slow = deferred();
    const fast = deferred();
    mutation.analyze.mockReturnValueOnce(slow.promise).mockReturnValueOnce(fast.promise);
    const { result, rerender } = setup();
    rerender({ active: true, enabled: true, fields: { ...baseFields, dailyTarget: "300" } });
    await act(async () => fast.resolve(answer("fast")));
    expect(result.current.analysis?.sellerKindSummary).toBe("fast");
    await act(async () => slow.resolve(answer("slow")));
    expect(result.current.analysis?.sellerKindSummary).toBe("fast");
  });

  it("says it failed, keeps nothing, and asks again only on retry", async () => {
    mutation.analyze.mockRejectedValueOnce(new Error("provider down"));
    const { result } = setup();
    await waitFor(() => expect(result.current.phase).toBe("failed"));
    expect(result.current.analysis).toBeNull();
    expect(mutation.analyze).toHaveBeenCalledOnce();
    mutation.analyze.mockResolvedValueOnce(answer("again"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    expect(result.current.analysis?.sellerKindSummary).toBe("again");
  });

  it("treats an empty answer as a failure", async () => {
    mutation.analyze.mockResolvedValue({ data: undefined });
    const { result } = setup();
    await waitFor(() => expect(result.current.phase).toBe("failed"));
  });

  it("adopts into the form without asking again, and undo restores the previous value", async () => {
    mutation.analyze.mockResolvedValue(answer("first"));
    const { result, rerender, applied } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    const [suggestion] = parseDraftSuggestions(result.current.analysis!.suggestions, {
      editing: false,
      creatorList: false,
    });

    act(() => result.current.adopt(suggestion!));
    expect(applied).toEqual([{ dailyTarget: "150" }]);
    // The form now holds the adopted value; the shown answer is still the one for the draft it saw.
    rerender({ active: true, enabled: true, fields: { ...baseFields, dailyTarget: "150" } });
    expect(result.current.phase).toBe("ready");
    expect(result.current.adoptions.map((adoption) => adoption.field)).toEqual([
      Field.DailyOutreachTarget,
    ]);
    expect(mutation.analyze).toHaveBeenCalledOnce();

    // The page writes the form and drops the adoption in one event, so one render sees both.
    act(() => {
      result.current.undo(Field.DailyOutreachTarget);
      rerender({ active: true, enabled: true, fields: baseFields });
    });
    expect(applied.at(-1)).toEqual({ dailyTarget: "400" });
    expect(result.current.adoptions).toEqual([]);
    expect(result.current.phase).toBe("ready");
    expect(mutation.analyze).toHaveBeenCalledOnce();
  });

  it("asks again when something else changes after an adoption, and the new answer starts clean", async () => {
    mutation.analyze.mockResolvedValueOnce(answer("first"));
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    const [suggestion] = parseDraftSuggestions(result.current.analysis!.suggestions, {
      editing: false,
      creatorList: false,
    });
    act(() => result.current.adopt(suggestion!));
    const adopted = { ...baseFields, dailyTarget: "150" };
    rerender({ active: true, enabled: true, fields: adopted });

    mutation.analyze.mockResolvedValueOnce(answer("second"));
    rerender({
      active: true,
      enabled: true,
      fields: { ...adopted, outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Fast },
    });
    await waitFor(() => expect(result.current.analysis?.sellerKindSummary).toBe("second"));
    expect(mutation.analyze).toHaveBeenCalledTimes(2);
    expect(mutation.analyze.mock.calls[1]![0].variables.input.dailyOutreachTarget).toBe(150);
    expect(result.current.adoptions).toEqual([]);
  });

  it("asks again when the seller edits an adopted field by hand", async () => {
    mutation.analyze.mockResolvedValueOnce(answer("first"));
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    const [suggestion] = parseDraftSuggestions(result.current.analysis!.suggestions, {
      editing: false,
      creatorList: false,
    });
    act(() => result.current.adopt(suggestion!));
    mutation.analyze.mockResolvedValueOnce(answer("second"));
    rerender({ active: true, enabled: true, fields: { ...baseFields, dailyTarget: "220" } });
    await waitFor(() => expect(result.current.analysis?.sellerKindSummary).toBe("second"));
    expect(mutation.analyze).toHaveBeenCalledTimes(2);
  });

  it("drops the answer when the wizard closes, so a new wizard starts without it", async () => {
    mutation.analyze.mockResolvedValue(answer("first"));
    const { result, rerender } = setup();
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    rerender({ active: false, enabled: false, fields: baseFields });
    expect(result.current.analysis).toBeNull();
    rerender({ active: true, enabled: true, fields: baseFields });
    await waitFor(() => expect(result.current.phase).toBe("ready"));
    expect(mutation.analyze).toHaveBeenCalledTimes(2);
  });
});
