import { GQL } from "@rivonclaw/core";

/**
 * How trustworthy a Sample Application's `appliedAt` is, as the workbench
 * presents it. TikTok does not report the application time for every
 * application, so the backend states the basis; the workbench only labels it.
 */
export type SampleAppliedAtMarker = {
  /** Short visible label shown after the time. */
  labelKey: string;
  /** Longer explanation used as the marker's tooltip. */
  hintKey: string;
};

const PREFIX = "ecommerce.affiliateWorkspace.workbench";

const ESTIMATED_MARKER: SampleAppliedAtMarker = {
  labelKey: `${PREFIX}.appliedAtEstimatedMark`,
  hintKey: `${PREFIX}.appliedAtEstimatedHint`,
};

const FIRST_SEEN_MARKER: SampleAppliedAtMarker = {
  labelKey: `${PREFIX}.appliedAtFirstSeenMark`,
  hintKey: `${PREFIX}.appliedAtFirstSeenHint`,
};

/** Exact submission events need no marker; every other basis is disclosed. */
export function sampleAppliedAtMarker(
  basis: GQL.AffiliateSampleAppliedAtBasis,
): SampleAppliedAtMarker | null {
  switch (basis) {
    case GQL.AffiliateSampleAppliedAtBasis.ExactSubmissionEvent:
      return null;
    case GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_48H:
    case GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_120H:
    case GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_168H:
      return ESTIMATED_MARKER;
    case GQL.AffiliateSampleAppliedAtBasis.FirstObserved:
      return FIRST_SEEN_MARKER;
  }
}
