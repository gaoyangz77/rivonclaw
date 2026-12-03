import es from "../es.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("es", es);
}

export function buildTranslation() {
  return buildNonCoreTranslation("es", es);
}

export default buildTranslation;
