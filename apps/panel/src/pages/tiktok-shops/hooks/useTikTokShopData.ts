import { useEffect } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

export function useTikTokShopData() {
  const entityStore = useEntityStore();

  async function fetchPlatformApps() {
    try {
      await entityStore.fetchPlatformApps();
    } catch {
      /* ignore */
    }
  }

  async function fetchShops() {
    try {
      await entityStore.fetchShops();
    } catch {
      /* ignore */
    }
  }

  // On open: the shop list unless startup just read it, and the platform apps unless loaded.
  const user = entityStore.currentUser;
  useEffect(() => {
    if (user) {
      entityStore.ensureShopsLoaded().catch(() => {});
      if (entityStore.platformApps.length === 0) fetchPlatformApps();
    }
  }, [user]);

  return {
    fetchShops,
    fetchPlatformApps,
  };
}
