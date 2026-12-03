import fr from "../fr.js";
import { buildNonCoreOptionResource, buildNonCoreTranslation } from "./non-core-overlays.js";

export function buildOptionResource() {
  return buildNonCoreOptionResource("fr", fr);
}

export function buildTranslation() {
  return buildNonCoreTranslation("fr", fr);
}

export default buildTranslation;
