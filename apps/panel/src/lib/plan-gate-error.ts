import { graphQLErrorExtensions } from "./graphql-error-code.js";

/**
 * A refusal because the account's plan does not allow the action (ADR-136 §4):
 * - `feature`: the plan's feature group lacks a feature; `requiredFeatureGroup` is the smallest group with it.
 * - `limit`: a plan limit is reached (today the sub-account limit).
 *
 * The backend throws `UpgradeRequiredError`, which carries no `extensions.code`: Apollo Server 3
 * exposes its own fields under `extensions.exception`, so that is where this reads (the flat
 * `extensions` shape is accepted too, which the older entitlement helpers assume).
 */
export type PlanGateError =
  | {
      kind: "feature";
      feature: string;
      currentFeatureGroup: string | null;
      requiredFeatureGroup: string | null;
    }
  | { kind: "limit"; resource: string; limit: number | null; active: number | null };

const text = (value: unknown): string | null => (typeof value === "string" ? value : null);
const count = (value: unknown): number | null => (typeof value === "number" ? value : null);

/** The plan refusal an Apollo failure carries, or null when it is some other error. */
export function readPlanGateError(error: unknown): PlanGateError | null {
  const extensions = graphQLErrorExtensions(error);
  if (!extensions) return null;
  const detail =
    extensions.exception && typeof extensions.exception === "object"
      ? (extensions.exception as Record<string, unknown>)
      : extensions;
  if (detail.upgradeRequired !== true) return null;
  const resource = text(detail.resource);
  if (!resource) return null;
  if (detail.resourceType === "planFeature") {
    return {
      kind: "feature",
      feature: resource,
      currentFeatureGroup: text(detail.currentFeatureGroup),
      requiredFeatureGroup: text(detail.requiredFeatureGroup),
    };
  }
  if (detail.resourceType === "planLimit") {
    return { kind: "limit", resource, limit: count(detail.limit), active: count(detail.active) };
  }
  return null;
}
