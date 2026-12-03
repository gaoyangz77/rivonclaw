import en from "../en.js";
import { mergeTranslationResource } from "../merge-resource.js";
import { TUTORIAL_CATCHUP_EN } from "../tutorial-catchup-translations.js";
import {
  applyAccountOverlays,
  applyMidAffiliateOverlays,
  applyPostBaseOptionOverlays,
  applyPreTimelineOverlays,
  applyResourceOverlays,
} from "./shared-overlays.js";

export function buildOptionResource() {
  let merged = applyPreTimelineOverlays("en", en);
  merged = applyMidAffiliateOverlays("en", merged);
  merged = applyAccountOverlays("en", merged);
  merged = mergeTranslationResource(merged, TUTORIAL_CATCHUP_EN);
  return applyPostBaseOptionOverlays("en", merged);
}

export function buildTranslation() {
  return applyResourceOverlays("en", buildOptionResource());
}

export default buildTranslation;
