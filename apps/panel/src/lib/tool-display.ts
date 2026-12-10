import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../store/EntityStoreProvider.js";

/**
 * Hook that returns a function to resolve a display label for a tool ID.
 * Format: "Category — Name", with i18n translation via ToolModel views
 * (categoryKey / nameKey).
 *
 * The tools are not part of the web host's startup: every surface that labels tools reads them
 * here on first use (`ensureToolCatalog`), and again after a reload of the account's data cleared
 * them. Until they arrive a label is the tool ID.
 */
export function useToolDisplayLabel(): (toolId: string) => string {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const userId = entityStore.currentUser?.userId ?? null;
  const catalogLoaded = entityStore.toolCatalogLoadedAt !== null;

  useEffect(() => {
    if (!userId || catalogLoaded) return;
    entityStore.ensureToolCatalog().catch((error) => {
      console.error("[tools] could not read the tool catalog", error);
    });
  }, [entityStore, userId, catalogLoaded]);

  return (toolId: string) => {
    const tool = entityStore.allTools.find((tt) => tt.id === toolId);
    if (!tool) return toolId;

    const catLabel = t(tool.categoryKey, { defaultValue: tool.category });
    const nameLabel = t(tool.nameKey, { defaultValue: tool.displayName });
    return catLabel ? `${catLabel} — ${nameLabel}` : nameLabel;
  };
}
