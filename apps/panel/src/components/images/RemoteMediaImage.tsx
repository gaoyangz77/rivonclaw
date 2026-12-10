import { hostSupports } from "../../host/index.js";
import { useEffect, useState, type CSSProperties } from "react";
import { observer } from "mobx-react-lite";
import { routeFirstPartyUrl } from "@rivonclaw/core";
import { API, clientPath } from "@rivonclaw/core/api-contract";
import { DEFAULTS } from "@rivonclaw/core/defaults";
import { fetchJson } from "../../api/client.js";
import { toMediaHostUrl } from "../../lib/media-host-url.js";
import { usePrivacyMode } from "../design-system/Privacy.js";

type MediaCacheResolveResponse = {
  sourceUrl: string;
  url: string;
  proxied: boolean;
  route: "global" | "cn-relay";
};

type RemoteMediaImageProps = {
  sourceUrl: string;
  alt: string;
  cachePolicy?: "auto" | "force";
  className?: string;
  height?: string | number;
  width?: string | number;
  loading?: "eager" | "lazy";
  onResolvedUrlChange?: (url: string) => void;
  onImageError?: () => void;
  /**
   * Opt in to privacy masking. When privacy mode is also on, the image is
   * neither resolved nor painted — see the masked branch below.
   */
  sensitive?: boolean;
  style?: CSSProperties;
};

const resolvedUrlCache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

/** 1x1 transparent GIF — an empty `src` would render a broken-image glyph. */
const BLANK_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function cacheKey(sourceUrl: string, cachePolicy: "auto" | "force"): string {
  return `${cachePolicy}:${sourceUrl}`;
}

function isFirstPartyObjectStorageUrl(sourceUrl: string): boolean {
  try {
    const parsed = new URL(sourceUrl);
    return (
      parsed.hostname === DEFAULTS.domains.objectStorage ||
      parsed.hostname === DEFAULTS.domains.objectStorageLegacy ||
      parsed.hostname === DEFAULTS.domains.objectStorageCn
    );
  } catch {
    return false;
  }
}

function resolveFirstPartyObjectStorageUrl(sourceUrl: string): string | null {
  if (!isFirstPartyObjectStorageUrl(sourceUrl)) return null;
  return String(routeFirstPartyUrl(sourceUrl));
}

function resolveImmediateMediaUrl(
  sourceUrl: string,
  cachePolicy: "auto" | "force",
): string | undefined {
  const firstPartyUrl = resolveFirstPartyObjectStorageUrl(sourceUrl);
  if (firstPartyUrl) return firstPartyUrl;
  // Without Desktop's media cache (web host) TikTok images load through the media host.
  if (!hostSupports("mediaCache")) return toMediaHostUrl(sourceUrl) ?? sourceUrl;
  return resolvedUrlCache.get(cacheKey(sourceUrl, cachePolicy));
}

function resolveRemoteMediaUrl(sourceUrl: string, cachePolicy: "auto" | "force"): Promise<string> {
  const firstPartyUrl = resolveFirstPartyObjectStorageUrl(sourceUrl);
  if (firstPartyUrl) return Promise.resolve(firstPartyUrl);
  // Without Desktop's media cache (web host) TikTok images load through the media host.
  if (!hostSupports("mediaCache")) return Promise.resolve(toMediaHostUrl(sourceUrl) ?? sourceUrl);

  const key = cacheKey(sourceUrl, cachePolicy);
  const cached = resolvedUrlCache.get(key);
  if (cached) return Promise.resolve(cached);

  const existing = inflight.get(key);
  if (existing) return existing;

  const promise = fetchJson<MediaCacheResolveResponse>(clientPath(API["mediaCache.resolve"]), {
    method: "POST",
    body: JSON.stringify({ sourceUrl, forceProxy: cachePolicy === "force" }),
  })
    .then((result) => {
      if (result.proxied) {
        resolvedUrlCache.set(key, result.url);
      }
      return result.url;
    })
    .finally(() => {
      inflight.delete(key);
    });
  inflight.set(key, promise);
  return promise;
}

export const RemoteMediaImage = observer(function RemoteMediaImage({
  sourceUrl,
  alt,
  cachePolicy = "auto",
  className,
  height,
  width,
  loading = "lazy",
  onResolvedUrlChange,
  onImageError,
  sensitive = false,
  style,
}: RemoteMediaImageProps) {
  const privacyMode = usePrivacyMode();
  // Primitive, not the MST node: safe to close over in the effect below.
  const masked = sensitive && privacyMode;
  const normalizedSourceUrl = sourceUrl.trim();
  const requestKey = cacheKey(normalizedSourceUrl, cachePolicy);
  const immediateSrc = normalizedSourceUrl
    ? resolveImmediateMediaUrl(normalizedSourceUrl, cachePolicy)
    : undefined;
  const [resolvedState, setResolvedState] = useState<{ key: string; url: string | undefined }>(
    () => ({ key: requestKey, url: immediateSrc }),
  );
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [retryingKey, setRetryingKey] = useState<string | null>(null);

  const src = resolvedState.key === requestKey ? resolvedState.url : immediateSrc;
  const failureId = `${requestKey}:${src ?? ""}`;
  const failed = failedKey === failureId;
  const retrying = retryingKey === requestKey;

  useEffect(() => {
    if (masked || !normalizedSourceUrl) return;

    let cancelled = false;
    const immediate = resolveImmediateMediaUrl(normalizedSourceUrl, cachePolicy);
    if (immediate) {
      setResolvedState({ key: requestKey, url: immediate });
      onResolvedUrlChange?.(immediate);
      return () => {
        cancelled = true;
      };
    }

    setResolvedState({ key: requestKey, url: undefined });

    resolveRemoteMediaUrl(normalizedSourceUrl, cachePolicy)
      .then((resolved) => {
        if (!cancelled) {
          setResolvedState({ key: requestKey, url: resolved });
          onResolvedUrlChange?.(resolved);
        }
      })
      .catch(() => {
        if (!cancelled) {
          if (cachePolicy === "force") {
            setFailedKey(`${requestKey}:`);
            onImageError?.();
          } else {
            setResolvedState({ key: requestKey, url: normalizedSourceUrl });
            onResolvedUrlChange?.(normalizedSourceUrl);
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cachePolicy, masked, normalizedSourceUrl, onImageError, onResolvedUrlChange, requestKey]);

  const markFailed = (targetSrc: string | undefined) => {
    setFailedKey(`${requestKey}:${targetSrc ?? ""}`);
    onImageError?.();
  };

  const handleError = () => {
    if (!normalizedSourceUrl || !hostSupports("mediaCache") || retrying) {
      markFailed(src);
      return;
    }
    setRetryingKey(requestKey);
    void resolveRemoteMediaUrl(normalizedSourceUrl, cachePolicy)
      .then((resolved) => {
        if (resolved !== src) {
          setResolvedState({ key: requestKey, url: resolved });
          onResolvedUrlChange?.(resolved);
          return;
        }
        markFailed(src);
      })
      .catch(() => {
        markFailed(src);
      });
  };

  // Masked: same element and className so the call site's sizing is untouched,
  // but no resolution request was made and nothing of the image is painted.
  // `alt` is dropped too — the alt text of a product image names the product.
  if (masked) {
    return (
      <img
        alt=""
        className={className}
        data-tk-private="media"
        height={height}
        loading={loading}
        src={BLANK_PIXEL}
        style={style}
        width={width}
      />
    );
  }

  if (!normalizedSourceUrl || failed) {
    return null;
  }

  return (
    <img
      alt={alt}
      className={className}
      height={height}
      loading={loading}
      onError={handleError}
      src={src}
      style={style}
      width={width}
    />
  );
});
