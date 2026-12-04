import { describe, expect, it } from "vitest";
import { readPlanGateError } from "./plan-gate-error.js";

/** Apollo Server 3 puts the thrown error's own fields under `extensions.exception`. */
const featureError = {
  errors: [
    {
      message: "Upgrade required",
      extensions: {
        code: "INTERNAL_SERVER_ERROR",
        exception: {
          upgradeRequired: true,
          resource: "FEISHU_CONNECTION",
          resourceType: "planFeature",
          currentFeatureGroup: "STARTER",
          requiredFeatureGroup: "PROFESSIONAL",
        },
      },
    },
  ],
};

describe("readPlanGateError", () => {
  it("reads a missing plan feature", () => {
    expect(readPlanGateError(featureError)).toEqual({
      kind: "feature",
      feature: "FEISHU_CONNECTION",
      currentFeatureGroup: "STARTER",
      requiredFeatureGroup: "PROFESSIONAL",
    });
  });

  it("reads a reached plan limit, from Apollo Client 3 or 4 error shapes", () => {
    const limit = {
      upgradeRequired: true,
      resource: "SUB_ACCOUNT_LIMIT",
      resourceType: "planLimit",
      limit: 3,
      active: 3,
    };
    const expected = { kind: "limit", resource: "SUB_ACCOUNT_LIMIT", limit: 3, active: 3 };
    expect(readPlanGateError({ errors: [{ extensions: { exception: limit } }] })).toEqual(expected);
    expect(readPlanGateError({ graphQLErrors: [{ extensions: { exception: limit } }] })).toEqual(expected);
  });

  it("also reads fields placed directly on the extensions", () => {
    expect(
      readPlanGateError({
        errors: [
          { extensions: { upgradeRequired: true, resource: "X", resourceType: "planLimit", limit: 1, active: 1 } },
        ],
      }),
    ).toEqual({ kind: "limit", resource: "X", limit: 1, active: 1 });
  });

  it("ignores module and shop entitlement refusals, other errors and non-errors", () => {
    const module = { upgradeRequired: true, resource: "affiliate", resourceType: "module" };
    expect(readPlanGateError({ errors: [{ extensions: { exception: module } }] })).toBeNull();
    expect(readPlanGateError(new Error("boom"))).toBeNull();
    expect(readPlanGateError({ errors: [{ extensions: { code: "QUOTA_EXCEEDED" } }] })).toBeNull();
    expect(readPlanGateError(null)).toBeNull();
  });
});
