import { describe, expect, it } from "vitest";
import {
  resolveCloudLlmQuotaBannerState,
  resolveCopilotCreditsBannerState,
} from "./cloud-llm-quota-banner.js";

const cloudKey = [{ provider: "rivonclaw-pro", isDefault: true }];

function overview(usages: Array<{ window: string; remainingPercent: number }>, code = "ALLOWED") {
  return {
    accountLlm: {
      entitlement: {
        code,
        usage: usages,
      },
    },
  };
}

describe("resolveCloudLlmQuotaBannerState", () => {
  it("does not warn when the active key is not RivonClaw cloud LLM", () => {
    expect(
      resolveCloudLlmQuotaBannerState(
        [{ provider: "openai", isDefault: true }],
        overview([{ window: "FIVE_HOURS", remainingPercent: 0 }]),
      ),
    ).toBeNull();
  });

  it("on a cloud-only host (web) warns without any provider key", () => {
    expect(
      resolveCloudLlmQuotaBannerState(
        [],
        overview([{ window: "FIVE_HOURS", remainingPercent: 0 }]),
        true,
      ),
    ).toMatchObject({ severity: "error", exhaustedWindows: ["FIVE_HOURS"] });
  });

  it("returns an error when a five-hour quota window is exhausted", () => {
    expect(
      resolveCloudLlmQuotaBannerState(
        cloudKey,
        overview([{ window: "FIVE_HOURS", remainingPercent: 0 }]),
      ),
    ).toMatchObject({
      severity: "error",
      exhaustedWindows: ["FIVE_HOURS"],
    });
  });

  it("returns an error when the billing decision reports quota exceeded", () => {
    expect(resolveCloudLlmQuotaBannerState(cloudKey, overview([], "QUOTA_EXCEEDED"))).toMatchObject(
      { severity: "error" },
    );
  });

  it("returns a warning when a weekly quota window has 5 percent remaining", () => {
    expect(
      resolveCloudLlmQuotaBannerState(
        cloudKey,
        overview([{ window: "WEEK", remainingPercent: 5 }]),
      ),
    ).toMatchObject({
      severity: "warning",
      lowWindows: ["WEEK"],
    });
  });

  it("ignores unrelated quota windows", () => {
    expect(
      resolveCloudLlmQuotaBannerState(cloudKey, overview([{ window: "DAY", remainingPercent: 0 }])),
    ).toBeNull();
  });
});

describe("resolveCopilotCreditsBannerState", () => {
  const credits = (remainingCredits: number) => ({
    enabled: true,
    credits: { allowanceCredits: 1000, remainingCredits },
  });

  it("is silent while credits are comfortable", () => {
    expect(resolveCopilotCreditsBannerState(cloudKey, credits(500))).toBeNull();
  });

  it("warns at a tenth of the allowance and errors at zero or below", () => {
    expect(resolveCopilotCreditsBannerState(cloudKey, credits(100))).toEqual({ severity: "warning" });
    expect(resolveCopilotCreditsBannerState(cloudKey, credits(0))).toEqual({ severity: "error" });
    expect(resolveCopilotCreditsBannerState(cloudKey, credits(-3))).toEqual({ severity: "error" });
  });

  it("applies only with credit plans on, and only to the cloud model unless the host is cloud-only", () => {
    expect(resolveCopilotCreditsBannerState(cloudKey, { ...credits(0), enabled: false })).toBeNull();
    expect(resolveCopilotCreditsBannerState(cloudKey, null)).toBeNull();
    expect(resolveCopilotCreditsBannerState([], credits(0))).toBeNull();
    expect(resolveCopilotCreditsBannerState([], credits(0), true)).toEqual({ severity: "error" });
  });
});
