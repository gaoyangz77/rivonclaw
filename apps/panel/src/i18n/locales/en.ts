import en from "../en.js";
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
  return applyPostBaseOptionOverlays("en", merged);
}

export function buildTranslation() {
  return applyResourceOverlays("en", buildOptionResource());
}

export default buildTranslation;
