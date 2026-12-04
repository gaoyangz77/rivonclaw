import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchAffiliateSampleReviewRuleSet,
  type AffiliateSampleReviewRuleSet,
} from "../../../api/affiliate-sample-review-rule-set-queries.js";

/** How often the rule set is read again while it waits for the compiler. */
export const RULE_SET_POLL_INTERVAL_MS = 5_000;
/** How long it is read again by itself; after that the seller presses "Refresh". The compile takes about a minute. */
export const RULE_SET_POLL_LIMIT_MS = 3 * 60_000;

export type RuleSetState =
  | { phase: "idle" }
  | { phase: "loading"; shopId: string }
  | { phase: "ready"; shopId: string; ruleSet: AffiliateSampleReviewRuleSet }
  | { phase: "error"; shopId: string; ruleSet: AffiliateSampleReviewRuleSet | null };

export interface UseRuleSet {
  state: RuleSetState;
  /** The rule set still is not current and the automatic reads stopped: only "Refresh" asks again. */
  gaveUp: boolean;
  /** Read again now, and keep reading by itself while it is not current. */
  refresh: () => void;
}

/**
 * What the compiler understood from one shop's sample review text, read from the backend. It is
 * read again when `textKey` changes (the shop's saved texts, so a save shows its own update), and
 * every few seconds while the result is not current, for a bounded time. Holds ids and plain
 * values only; a response that arrives after the shop changed, or after unmount, is dropped.
 * A failed read is kept as the `error` phase for the panel to show and is logged here.
 */
export function useAffiliateSampleReviewRuleSet(shopId: string | null, textKey: string): UseRuleSet {
  const [state, setState] = useState<RuleSetState>({ phase: "idle" });
  const [gaveUp, setGaveUp] = useState(false);
  const generation = useRef(0);

  const load = useCallback(async () => {
    if (shopId === null) return;
    const mine = ++generation.current;
    try {
      const ruleSet = await fetchAffiliateSampleReviewRuleSet(shopId);
      if (mine === generation.current) setState({ phase: "ready", shopId, ruleSet });
    } catch (error) {
      console.error("[affiliate-rules] could not read the sample review rule set", error);
      if (mine !== generation.current) return;
      setState((previous) => ({
        phase: "error",
        shopId,
        ruleSet: previous.phase === "ready" && previous.shopId === shopId ? previous.ruleSet : null,
      }));
    }
  }, [shopId]);

  // A new shop starts from loading; a changed text keeps what is shown until the new answer is in.
  useEffect(() => {
    setGaveUp(false);
    setState((previous) =>
      shopId === null
        ? { phase: "idle" }
        : "shopId" in previous && previous.shopId === shopId
          ? previous
          : { phase: "loading", shopId },
    );
    void load();
  }, [shopId, textKey, load]);

  // Responses still in flight when the panel goes away are not applied.
  useEffect(
    () => () => {
      generation.current += 1;
    },
    [],
  );

  const waiting = state.phase === "ready" && !state.ruleSet.upToDate;
  useEffect(() => {
    if (!waiting || gaveUp) return;
    const deadline = Date.now() + RULE_SET_POLL_LIMIT_MS;
    const timer = setInterval(() => {
      if (Date.now() >= deadline) setGaveUp(true);
      else void load();
    }, RULE_SET_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [waiting, gaveUp, load]);

  const refresh = useCallback(() => {
    setGaveUp(false);
    void load();
  }, [load]);

  return { state, gaveUp, refresh };
}
