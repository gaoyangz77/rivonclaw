import { useState } from "react";
import "./tk-v1.css";
import { TkImagePreview } from "./ProductSummary.js";
import { useTkTooltip } from "./HoverTip.js";

export interface TkGuideImageProps {
  /** The picture's URL (an imported asset). */
  src: string;
  /** What the picture shows, in the seller's language. Also the large view's dialog name. */
  alt: string;
  /** The enlarge button's accessible name and tooltip, worded by the caller. */
  enlargeLabel: string;
  /** The close button's accessible name in the large view. */
  closeLabel: string;
}

/**
 * A screenshot that shows the seller where to click on another site (README 6.78): a framed
 * picture as wide as its container up to 480px, which opens large in a dialog on click. The caller
 * supplies the redrawn picture and its words.
 */
export function TkGuideImage({ src, alt, enlargeLabel, closeLabel }: TkGuideImageProps) {
  const [open, setOpen] = useState(false);
  const { anchorProps, tooltip } = useTkTooltip({ label: enlargeLabel });

  return (
    <>
      <button
        type="button"
        className="tk-v1-guide-image"
        aria-label={enlargeLabel}
        onClick={() => setOpen(true)}
        {...anchorProps}
      >
        <img src={src} alt={alt} />
      </button>
      {tooltip}
      {open ? (
        <TkImagePreview onClose={() => setOpen(false)} label={alt} closeLabel={closeLabel}>
          <img src={src} alt={alt} />
        </TkImagePreview>
      ) : null}
    </>
  );
}
