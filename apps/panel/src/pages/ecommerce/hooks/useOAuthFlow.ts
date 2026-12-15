import { useState, useRef, useCallback, useEffect } from "react";
import { getHost } from "../../../host/index.js";
import { useToast } from "../../../components/Toast.js";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { ShopAuthorizationTarget } from "../../../lib/shop-authorization-target.js";
import { OAUTH_TIMEOUT_MS } from "../ecommerce-utils.js";

/** Called once an authorization completes, with the shops the backend reports as updated. */
type OAuthCompleteHandler = (shops: unknown[]) => void | Promise<void>;

export function useOAuthFlow() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { showToast } = useToast();

  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthWaiting, setOauthWaiting] = useState(false);
  const [oauthAuthUrl, setOauthAuthUrl] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const oauthTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (oauthTimeoutRef.current) clearTimeout(oauthTimeoutRef.current);
      if (unsubscribeOAuthRef.current) unsubscribeOAuthRef.current();
    };
  }, []);

  function startOAuthSSEListener(onOAuthComplete: OAuthCompleteHandler) {
    unsubscribeOAuthRef.current = getHost().events.subscribe("oauth-complete", (raw) => {
      const data = raw as { shops?: unknown[] };
      if (!Array.isArray(data.shops) || data.shops.length === 0) {
        cleanupOAuthWait();
        showToast(t("ecommerce.oauthFailed"), "error");
        return;
      }
      const connectedShops = data.shops;
      cleanupOAuthWait();
      void Promise.resolve(onOAuthComplete(connectedShops))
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
    }, OAUTH_TIMEOUT_MS);
  }

  function startAuthorization(target: ShopAuthorizationTarget): Promise<{ authUrl: string }> {
    switch (target.kind) {
      case "connect":
        return entityStore.startShopAuthorization(target.market, target.sellerType);
      case "reauthorize":
        return entityStore.reauthorizeShop(target.shopId);
      case "supplementary":
        return entityStore.startShopSupplementaryAuthorization(target.shopId);
    }
  }

  async function initiateOAuth(
    target: ShopAuthorizationTarget,
    onOAuthComplete: OAuthCompleteHandler,
    onError: (err: unknown) => void,
  ) {
    setOauthLoading(true);
    try {
      const { authUrl } = await startAuthorization(target);
      setOauthAuthUrl(authUrl);
      startOAuthSSEListener(onOAuthComplete);
      setOauthWaiting(true);
    } catch (err) {
      onError(err);
      throw err;
    } finally {
      setOauthLoading(false);
    }
  }

  async function handleCopyAuthUrl() {
    if (!oauthAuthUrl) return;
    try {
      await navigator.clipboard.writeText(oauthAuthUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Fallback: select the text for manual copy
    }
  }

  function resetOAuthUI() {
    setOauthAuthUrl(null);
    setOauthWaiting(false);
    setLinkCopied(false);
  }

  return {
    oauthLoading,
    oauthWaiting,
    oauthAuthUrl,
    linkCopied,
    cleanupOAuthWait,
    initiateOAuth,
    handleCopyAuthUrl,
    resetOAuthUI,
  };
}
