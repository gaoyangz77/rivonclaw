import id from "../id.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("id", id);
}

export function buildTranslation() {
  return buildNonCoreTranslation("id", id);
}

export default buildTranslation;
