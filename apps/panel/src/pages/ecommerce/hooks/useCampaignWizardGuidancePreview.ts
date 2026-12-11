import { useRef, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { PREVIEW_AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_MUTATION } from "../../../api/shops-queries.js";
import {
  guidancePreviewErrorKey,
  guidancePreviewInput,
  guidancePreviewKey,
} from "../affiliate-campaign-guidance.js";
import {
  guidanceChecklistView,
  normalizeCampaignExplanationLocale,
  type GuidancePreviewState,
} from "../affiliate-campaign-form.js";

/**
 * The execution checklist the wizard shows for the search direction the seller wrote (the AI reads
 * the text and says back what it will filter on). The state is a plain DTO copied out of the
 * response: never an MST node, safe to keep here. `forKey` names the shop, locale and guidance an
 * answer belongs to, so editing the text marks the checklist stale instead of letting it describe
 * text that changed.
 */
export function useCampaignWizardGuidancePreview({
  shopId,
  searchPlanGuidance,
  formIsCreatorList,
}: {
  shopId: string;
  searchPlanGuidance: string;
  formIsCreatorList: boolean;
}) {
  const { i18n } = useTranslation();
  const [previewGuidance] = useMutation<
    { previewAffiliateCampaignGuidanceInterpretation: GQL.AffiliateCampaignGuidanceInterpretation },
    { input: GQL.PreviewAffiliateCampaignGuidanceInterpretationInput }
  >(PREVIEW_AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_MUTATION);
  const [guidancePreview, setGuidancePreview] = useState<GuidancePreviewState | null>(null);
  // Counts requests so a slow answer for an earlier shop/guidance/locale cannot overwrite the
  // answer for the current one.
  const guidancePreviewSequence = useRef(0);
  const explanationLocale = normalizeCampaignExplanationLocale(
    i18n.resolvedLanguage ?? i18n.language,
  );
  // A Creator-list Campaign has no search direction, so there is nothing to interpret.
  const currentInput = formIsCreatorList
    ? null
    : guidancePreviewInput({
        shopId,
        searchPlanGuidance,
        searchPlanExplanationLocale: explanationLocale,
      });
  const currentKey = currentInput ? guidancePreviewKey(currentInput) : null;
  const isCurrent = guidancePreview !== null && guidancePreview.forKey === currentKey;

  const reset = () => {
    guidancePreviewSequence.current += 1;
    setGuidancePreview(null);
  };

  // Interprets the guidance as written right now. A cache hit for text that was already
  // interpreted (an unchanged Campaign being edited) costs no model call.
  const request = () => {
    const input = currentInput;
    if (!input) return;
    const forKey = guidancePreviewKey(input);
    const sequence = ++guidancePreviewSequence.current;
    setGuidancePreview({ status: "loading", forKey });
    previewGuidance({ variables: { input } })
      .then((result) => {
        if (sequence !== guidancePreviewSequence.current) return;
        const interpretation = result.data?.previewAffiliateCampaignGuidanceInterpretation;
        setGuidancePreview(
          interpretation
            ? {
                status: "ready",
                forKey,
                interpretationId: interpretation.id,
                checklist: guidanceChecklistView(interpretation.checklist),
                restatement: interpretation.restatement ?? null,
              }
            : { status: "error", forKey, errorKey: "generic" },
        );
      })
      .catch((error: unknown) => {
        if (sequence !== guidancePreviewSequence.current) return;
        setGuidancePreview({ status: "error", forKey, errorKey: guidancePreviewErrorKey(error) });
      });
  };

  /** Shows the checklist on arriving at the target step when guidance is already written. */
  const ensure = () => {
    if (currentInput && !isCurrent) request();
  };

  return {
    state: guidancePreview,
    /** Whether the stored answer is for the text as it reads now. */
    isCurrent,
    /** The input an interpretation would be asked for; null when there is nothing to interpret. */
    currentInput,
    explanationLocale,
    /**
     * ADR-162 §3: the AI check on the last step waits for the creator-requirements interpretation
     * of the current text instead of asking once without it and again when it arrives.
     */
    settled: currentInput === null || (isCurrent && guidancePreview?.status !== "loading"),
    reset,
    request,
    ensure,
  };
}
