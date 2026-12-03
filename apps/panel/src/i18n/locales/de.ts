import de from "../de.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("de", de);
}

export function buildTranslation() {
  return buildNonCoreTranslation("de", de);
}

export default buildTranslation;
