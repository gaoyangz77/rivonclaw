import { useCallback, useEffect, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import {
  REAUTHORIZE_TIKTOK_SHOP_MUTATION,
  START_SHOP_AUTHORIZATION_MUTATION,
  START_SHOP_SUPPLEMENTARY_AUTHORIZATION_MUTATION,
} from "../api/shops-queries.js";
import { useToast } from "../components/Toast.js";
import { getHost } from "../host/index.js";
import type { ShopAuthorizationTarget } from "../lib/shop-authorization-target.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

const SHOP_OAUTH_TIMEOUT_MS = 5 * 60 * 1000;
const COPY_RESET_DELAY_MS = 2000;

interface StartShopAuthorizationResult {
  ecommerceStartShopAuthorization: { authorizationUrl: string };
}

interface ReauthorizeTikTokShopResult {
  reauthorizeTikTokShop: { authorizationUrl: string };
}

interface StartShopSupplementaryAuthorizationResult {
  ecommerceStartShopSupplementaryAuthorization: { authorizationUrl: string };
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

  const cleanupOAuthWait = useCallback(() => {
    if (oauthTimeoutRef.current) {
      clearTimeout(oauthTimeoutRef.current);
      oauthTimeoutRef.current = null;
    }
    if (unsubscribeOAuthRef.current) {
      unsubscribeOAuthRef.current();
      unsubscribeOAuthRef.current = null;
    }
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
      target: ShopAuthorizationTarget,
      onOAuthComplete?: (shops: unknown[]) => void | Promise<void>,
      onError?: (err: unknown) => void,
      options?: InitiateShopOAuthOptions,
    ): Promise<{ authUrl: string }> => {
      cleanupOAuthWait();
      setOauthLoading(true);
      try {
        let authUrl: string | undefined;
        switch (target.kind) {
          case "connect": {
            const result = await apolloClient.mutate<
              StartShopAuthorizationResult,
              { market: string; sellerType: string }
            >({
              mutation: START_SHOP_AUTHORIZATION_MUTATION,
              variables: { market: target.market, sellerType: target.sellerType },
            });
            authUrl = result.data?.ecommerceStartShopAuthorization.authorizationUrl;
            break;
          }
          case "reauthorize": {
            const result = await apolloClient.mutate<
              ReauthorizeTikTokShopResult,
              { shopId: string }
            >({
              mutation: REAUTHORIZE_TIKTOK_SHOP_MUTATION,
              variables: { shopId: target.shopId },
            });
            authUrl = result.data?.reauthorizeTikTokShop.authorizationUrl;
            break;
          }
          case "supplementary": {
            const result = await apolloClient.mutate<
              StartShopSupplementaryAuthorizationResult,
              { shopId: string }
            >({
              mutation: START_SHOP_SUPPLEMENTARY_AUTHORIZATION_MUTATION,
              variables: { shopId: target.shopId },
            });
            authUrl = result.data?.ecommerceStartShopSupplementaryAuthorization.authorizationUrl;
            break;
          }
        }
        if (!authUrl) {
          throw new Error(t("ecommerce.oauthFailed"));
        }
        setOauthAuthUrl(authUrl);
        startOAuthListener(onOAuthComplete);
        setOauthWaiting(true);
        if (options?.openInBrowser) {
          openAuthUrl(authUrl);
        }
        return { authUrl };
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
