import it from "../it.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("it", it);
}

export function buildTranslation() {
  return buildNonCoreTranslation("it", it);
}

export default buildTranslation;
