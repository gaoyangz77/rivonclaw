import th from "../th.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("th", th);
}

export function buildTranslation() {
  return buildNonCoreTranslation("th", th);
}

export default buildTranslation;
