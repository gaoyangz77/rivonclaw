import { useEffect, useRef, useState } from "react";
import { useMutation } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { ANALYZE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION } from "../../../api/shops-queries.js";
import {
  adoptSuggestion,
  draftCheckInput,
  draftCheckKey,
  fieldsBeforeAdoptions,
  standingAdoptions,
  type DraftAdoption,
  type DraftCheckContext,
  type DraftCheckFields,
  type DraftFieldPatch,
  type DraftSuggestion,
} from "../affiliate-campaign-draft-check.js";

type CheckState =
  | { status: "loading"; forKey: string }
  | { status: "failed"; forKey: string }
  | { status: "ready"; forKey: string; analysis: GQL.AffiliateCampaignDraftAnalysis };

export type DraftCheckPhase = "idle" | "loading" | "failed" | "ready";

export interface DraftCheck {
  phase: DraftCheckPhase;
  /** The answer for the current draft; null unless the phase is "ready". */
  analysis: GQL.AffiliateCampaignDraftAnalysis | null;
  /** Suggestions the seller adopted and the form still holds. */
  adoptions: readonly DraftAdoption[];
  adopt: (suggestion: DraftSuggestion) => void;
  undo: (field: GQL.AffiliateCampaignDraftSuggestionField) => void;
  /** Asks again for the current draft, whatever the shown answer is. */
  retry: () => void;
}

/**
 * The wizard's AI check (ADR-162 §3). It asks once per unchanged draft when `enabled` (the seller
 * is on the last step), keeps the answer while the draft stays the same, and asks again when the
 * draft changed in any way other than adopting one of the answer's own suggestions. State is plain
 * data (the Apollo answer, ids and primitives), never an MST node.
 *
 * - `active`: the wizard is open. Closing it drops the answer, so a new wizard never shows an old one.
 * - A response for an older request is ignored (sequence counter, as the guidance preview does).
 * - Adopting writes only the wizard form (`applyPatch`); it never saves anything.
 */
export function useAffiliateCampaignDraftCheck({
  active,
  enabled,
  fields,
  context,
  applyPatch,
}: {
  active: boolean;
  enabled: boolean;
  fields: DraftCheckFields;
  context: DraftCheckContext;
  applyPatch: (patch: DraftFieldPatch) => void;
}): DraftCheck {
  const [analyze] = useMutation<
    { analyzeAffiliateCampaignDraft: GQL.AffiliateCampaignDraftAnalysis },
    { input: GQL.AnalyzeAffiliateCampaignDraftInput }
  >(ANALYZE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION);
  const [state, setState] = useState<CheckState | null>(null);
  const [adopted, setAdopted] = useState<DraftAdoption[]>([]);
  const sequence = useRef(0);
  // The key of the draft the latest request was made for, so the effect asks once per draft even
  // when it runs twice (React strict mode) or the same draft is reached again.
  const askedKey = useRef<string | null>(null);

  const adoptions = standingAdoptions(adopted, fields);
  const input = draftCheckInput(fields, context);
  // The draft as the shown answer saw it: adopting its own suggestions does not make it stale.
  const answeredInput = draftCheckInput(fieldsBeforeAdoptions(fields, adoptions), context);
  const answeredKey = answeredInput ? draftCheckKey(answeredInput) : null;

  const ask = (request: GQL.AnalyzeAffiliateCampaignDraftInput) => {
    const forKey = draftCheckKey(request);
    const current = ++sequence.current;
    askedKey.current = forKey;
    // The answer being replaced took its adoptions with it; this one starts from the form as it is.
    setAdopted([]);
    setState({ status: "loading", forKey });
    analyze({ variables: { input: request } })
      .then((result) => {
        if (current !== sequence.current) return;
        const analysis = result.data?.analyzeAffiliateCampaignDraft;
        setState(analysis ? { status: "ready", forKey, analysis } : { status: "failed", forKey });
      })
      .catch(() => {
        if (current !== sequence.current) return;
        // The seller sees a one-line "couldn't check" with a retry; launching is never blocked.
        setState({ status: "failed", forKey });
      });
  };

  useEffect(() => {
    if (!active) {
      sequence.current += 1;
      askedKey.current = null;
      setState(null);
      setAdopted([]);
      return;
    }
    if (!enabled || !input || !answeredKey) return;
    if (askedKey.current === answeredKey) return;
    ask(input);
  }, [active, enabled, answeredKey]);

  const answered = state !== null && state.forKey === answeredKey;
  const phase: DraftCheckPhase = !answered ? (enabled && input ? "loading" : "idle") : state.status;

  return {
    phase,
    analysis: answered && state.status === "ready" ? state.analysis : null,
    adoptions,
    adopt: (suggestion) => {
      const adoption = adoptSuggestion(suggestion, fields);
      applyPatch(adoption.applied);
      setAdopted((current) => [
        ...current.filter((existing) => existing.field !== adoption.field),
        adoption,
      ]);
    },
    undo: (field) => {
      const adoption = adoptions.find((existing) => existing.field === field);
      if (!adoption) return;
      applyPatch(adoption.previous);
      setAdopted((current) => current.filter((existing) => existing.field !== field));
    },
    retry: () => {
      if (input) ask(input);
    },
  };
}
