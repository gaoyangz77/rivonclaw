import { useEffect, useState } from "react";
import { ModuleIcon } from "../../../../components/icons.js";
import { RemoteMediaImage } from "../../../../components/images/RemoteMediaImage.js";

/** Product thumbnail that skips blank URLs and falls back cleanly when image loading fails. */
export function AfterSaleThumb({
  sourceUrl,
  iconSize,
  className,
}: {
  sourceUrl?: string | null;
  iconSize: number;
  className?: string;
}) {
  const trimmedUrl = sourceUrl?.trim() || null;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    setFailedUrl(null);
  }, [trimmedUrl]);

  const showImage = Boolean(trimmedUrl && failedUrl !== trimmedUrl);
  return (
    <span className={className} aria-hidden="true">
      {showImage && trimmedUrl ? (
        <RemoteMediaImage
          alt=""
          loading="lazy"
          sensitive
          sourceUrl={trimmedUrl}
          onImageError={() => setFailedUrl(trimmedUrl)}
        />
      ) : (
        <ModuleIcon size={iconSize} />
      )}
    </span>
  );
}
