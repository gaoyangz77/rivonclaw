import { resolveWebMediaSrc } from "../../lib/tk-media-url.js";
import { useEffect, useState } from "react";
import { TkImageSlot } from "../design-system/ImageSlot.js";
import { tkVisuallyHiddenClass } from "../design-system/VisuallyHidden.js";

export interface ImageAssetPreviewProps {
  src?: string | null;
  alt: string;
  /** `fill` takes its parent's size (a product tile); `lg` is the framed 96px preview. */
  size?: "fill" | "lg";
  emptyLabel: string;
  failedLabel: string;
  labelMode?: "visible" | "hidden";
}

export function ImageAssetPreview({
  src,
  alt,
  size = "fill",
  emptyLabel,
  failedLabel,
  labelMode = "visible",
}: ImageAssetPreviewProps) {
  const [status, setStatus] = useState<"empty" | "loading" | "loaded" | "failed">(
    src ? "loading" : "empty",
  );

  useEffect(() => {
    setStatus(src ? "loading" : "empty");
  }, [src]);

  const label = status === "failed" ? failedLabel : status === "empty" ? emptyLabel : "";

  return (
    <TkImageSlot
      status={status}
      size={size}
      title={status === "failed" ? failedLabel : undefined}
    >
      {src && status !== "failed" && (
        <img
          src={resolveWebMediaSrc(src)}
          alt={alt}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
        />
      )}
      {label && status !== "loaded" && (
        <span className={labelMode === "hidden" ? tkVisuallyHiddenClass : undefined}>{label}</span>
      )}
    </TkImageSlot>
  );
}
