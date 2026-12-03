import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { sampleAppliedAtMarker } from "./affiliate-workbench-sample-applied-at.js";

describe("sampleAppliedAtMarker", () => {
  it("shows no marker for an exact submission event", () => {
    expect(sampleAppliedAtMarker(GQL.AffiliateSampleAppliedAtBasis.ExactSubmissionEvent)).toBeNull();
  });

  it.each([
    GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_48H,
    GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_120H,
    GQL.AffiliateSampleAppliedAtBasis.ApprovalExpirationMinus_168H,
  ])("marks %s as estimated", (basis) => {
    expect(sampleAppliedAtMarker(basis)?.labelKey).toMatch(/appliedAtEstimatedMark$/);
  });

  it("marks FIRST_OBSERVED as first seen", () => {
    const marker = sampleAppliedAtMarker(GQL.AffiliateSampleAppliedAtBasis.FirstObserved);
    expect(marker?.labelKey).toMatch(/appliedAtFirstSeenMark$/);
    expect(marker?.hintKey).toMatch(/appliedAtFirstSeenHint$/);
  });
});
