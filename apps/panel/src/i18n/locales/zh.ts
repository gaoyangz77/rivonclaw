import zh from "../zh.js";
import { mergeTranslationResource } from "../merge-resource.js";
import { TUTORIAL_CATCHUP_ZH } from "../tutorial-catchup-translations.js";
import {
  applyAccountOverlays,
  applyMidAffiliateOverlays,
  applyPostBaseOptionOverlays,
  applyPreTimelineOverlays,
  applyResourceOverlays,
} from "./shared-overlays.js";

export function buildOptionResource() {
  let merged = applyPreTimelineOverlays("zh", zh);
  merged = applyMidAffiliateOverlays("zh", merged);
  merged = applyAccountOverlays("zh", merged);
  merged = mergeTranslationResource(merged, TUTORIAL_CATCHUP_ZH);
  return applyPostBaseOptionOverlays("zh", merged);
}

export function buildTranslation() {
  return applyResourceOverlays("zh", buildOptionResource());
}

export default buildTranslation;
