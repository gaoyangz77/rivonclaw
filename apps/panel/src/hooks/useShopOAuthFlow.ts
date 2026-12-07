import { useCallback, useEffect, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { INITIATE_TIKTOK_OAUTH_MUTATION } from "../api/shops-queries.js";
import { useToast } from "../components/Toast.js";
import { getHost } from "../host/index.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

const SHOP_OAUTH_TIMEOUT_MS = 5 * 60 * 1000;
const COPY_RESET_DELAY_MS = 1500;
const FOCUS_RECHECK_DEBOUNCE_MS = 2000;

interface InitiateTikTokOAuthResult {
  initiateTikTokOAuth: {
    authUrl: string;
    state: string;
  };
}

export interface InitiateShopOAuthOptions {
  openInBrowser?: boolean;
}

export function useShopOAuthFlow() {
  const { t } = useTranslation();
  const apolloClient = useApolloClient();
  const entityStore = useEntityStore();
  const { showToast } = useToast();

  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthWaiting, setOauthWaiting] = useState(false);
  const [oauthAuthUrl, setOauthAuthUrl] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const oauthTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unsubscribeOAuthRef = useRef<(() => void) | null>(null);
  const onOAuthCompleteRef = useRef<((shops: unknown[]) => void | Promise<void>) | undefined>(
    undefined,
  );
  const initialShopIdsRef = useRef<Set<string>>(new Set());
  const lastFocusCheckRef = useRef(0);
  const focusCheckInFlightRef = useRef(false);

  const cleanupOAuthWait = useCallback(() => {
    if (oauthTimeoutRef.current) {
      clearTimeout(oauthTimeoutRef.current);
      oauthTimeoutRef.current = null;
    }
    if (unsubscribeOAuthRef.current) {
      unsubscribeOAuthRef.current();
      unsubscribeOAuthRef.current = null;
    }
    onOAuthCompleteRef.current = undefined;
    setOauthWaiting(false);
    setOauthAuthUrl(null);
    setLinkCopied(false);
  }, []);

  useEffect(() => {
    return () => {
      if (oauthTimeoutRef.current) clearTimeout(oauthTimeoutRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (unsubscribeOAuthRef.current) unsubscribeOAuthRef.current();
    };
  }, []);

  // When a seller completes OAuth inside an isolated fingerprint browser (Ziniao / AdsPower) and
  // switches back to this window, silently re-check shops so authorization completes without reload.
  useEffect(() => {
    if (!oauthWaiting) return;

    const checkOnReturn = () => {
      if (document.visibilityState === "hidden") return;
      const now = Date.now();
      if (focusCheckInFlightRef.current || now - lastFocusCheckRef.current < FOCUS_RECHECK_DEBOUNCE_MS) {
        return;
      }
      lastFocusCheckRef.current = now;
      focusCheckInFlightRef.current = true;
      void Promise.resolve(entityStore.fetchShops())
        .then(() => {
          const currentShops = entityStore.shops ?? [];
          const newlyConnected = currentShops.filter((shop) => !initialShopIdsRef.current.has(shop.id));
          if (newlyConnected.length === 0) return;
          const callback = onOAuthCompleteRef.current;
          cleanupOAuthWait();
          void Promise.resolve(entityStore.refreshBilling())
            .catch(() => {})
            .then(() => Promise.resolve(callback?.(newlyConnected)))
            .then(() => {
              showToast(t("ecommerce.oauthSuccess"), "success");
            })
            .catch((err: unknown) => {
              showToast(err instanceof Error ? err.message : t("ecommerce.oauthFailed"), "error");
            });
        })
        .catch(() => {
          // Stay in waiting state if a transient background check fails.
        })
        .finally(() => {
          focusCheckInFlightRef.current = false;
        });
    };

    document.addEventListener("visibilitychange", checkOnReturn);
    window.addEventListener("focus", checkOnReturn);
    return () => {
      document.removeEventListener("visibilitychange", checkOnReturn);
      window.removeEventListener("focus", checkOnReturn);
    };
  }, [cleanupOAuthWait, entityStore, oauthWaiting, showToast, t]);

  const openAuthUrl = useCallback(
    (explicitUrl?: string) => {
      const target = explicitUrl ?? oauthAuthUrl;
      if (!target) return null;
      return window.open(target, "_blank", "noopener,noreferrer");
    },
    [oauthAuthUrl],
  );

  const startOAuthListener = useCallback(
    (onOAuthComplete?: (shops: unknown[]) => void | Promise<void>) => {
      unsubscribeOAuthRef.current = getHost().events.subscribe("oauth-complete", (raw) => {
        const data = raw as { shops?: unknown[] };
        if (!Array.isArray(data.shops) || data.shops.length === 0) {
          cleanupOAuthWait();
          showToast(t("ecommerce.oauthFailed"), "error");
          return;
        }
        const connectedShops = data.shops;
        cleanupOAuthWait();
        void Promise.allSettled([entityStore.fetchShops(), entityStore.refreshBilling()])
          .then(() => Promise.resolve(onOAuthComplete?.(connectedShops)))
          .then(() => {
            showToast(t("ecommerce.oauthSuccess"), "success");
          })
          .catch((err: unknown) => {
            showToast(err instanceof Error ? err.message : t("ecommerce.oauthFailed"), "error");
          });
      });

      oauthTimeoutRef.current = setTimeout(() => {
        cleanupOAuthWait();
        showToast(t("ecommerce.oauthTimeout"), "error");
      }, SHOP_OAUTH_TIMEOUT_MS);
    },
    [cleanupOAuthWait, entityStore, showToast, t],
  );

  const initiateOAuth = useCallback(
    async (
      platformAppId: string,
      onOAuthComplete?: (shops: unknown[]) => void | Promise<void>,
      onError?: (err: unknown) => void,
      options?: InitiateShopOAuthOptions,
    ): Promise<{ authUrl: string; state: string }> => {
      cleanupOAuthWait();
      setOauthLoading(true);
      try {
        const result = await apolloClient.mutate<
          InitiateTikTokOAuthResult,
          { platformAppId: string }
        >({
          mutation: INITIATE_TIKTOK_OAUTH_MUTATION,
          variables: { platformAppId },
        });
        const payload = result.data?.initiateTikTokOAuth;
        if (!payload?.authUrl) {
          throw new Error(t("ecommerce.oauthFailed"));
        }
        setOauthAuthUrl(payload.authUrl);
        initialShopIdsRef.current = new Set((entityStore.shops ?? []).map((shop) => shop.id));
        onOAuthCompleteRef.current = onOAuthComplete;
        lastFocusCheckRef.current = Date.now();
        startOAuthListener(onOAuthComplete);
        setOauthWaiting(true);
        if (options?.openInBrowser) {
          openAuthUrl(payload.authUrl);
        }
        return payload;
      } catch (err) {
        onError?.(err);
        throw err;
      } finally {
        setOauthLoading(false);
      }
    },
    [apolloClient, cleanupOAuthWait, openAuthUrl, startOAuthListener, t],
  );

  const handleCopyAuthUrl = useCallback(async () => {
    if (!oauthAuthUrl) return;
    try {
      await navigator.clipboard.writeText(oauthAuthUrl);
      setLinkCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setLinkCopied(false), COPY_RESET_DELAY_MS);
    } catch {
      // Fallback: leave URL visible for manual selection
    }
  }, [oauthAuthUrl]);

  const resetOAuthUI = useCallback(() => {
    cleanupOAuthWait();
  }, [cleanupOAuthWait]);

  return {
    oauthLoading,
    oauthWaiting,
    oauthAuthUrl,
    linkCopied,
    cleanupOAuthWait,
    initiateOAuth,
    openAuthUrl,
    handleCopyAuthUrl,
    resetOAuthUI,
  };
}
