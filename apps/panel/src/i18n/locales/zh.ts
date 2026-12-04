import zh from "../zh.js";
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
  return applyPostBaseOptionOverlays("zh", merged);
}

export function buildTranslation() {
  return applyResourceOverlays("zh", buildOptionResource());
}

export default buildTranslation;
