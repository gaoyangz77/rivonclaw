import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { TagIcon, UserPlusIcon } from "../../../components/icons.js";
import { TkButton, TkModal as Modal } from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { CREATOR_MANUAL_TAGS_QUERY } from "../../../api/shops-queries.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useAffiliateBusinessDevelopers } from "../hooks/useAffiliateBusinessDevelopers.js";
import { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";
import { AffiliateCreatorAddModal } from "./AffiliateCreatorAddModal.js";
import { AffiliateCreatorImportModal } from "./AffiliateCreatorImportModal.js";
import { AffiliateCreatorTagCatalogPanel } from "./AffiliateCreatorTagCatalogPanel.js";

/**
 * The Creator ownership work of the Creator list: add one Creator, import or bulk-update from a
 * spreadsheet, and manage the tag library. The buttons sit in the page header beside the export;
 * their dialogs are mounted here. Only people who run the whole Affiliate team may see them.
 */
export const AffiliateCreatorManagementActions = observer(
  function AffiliateCreatorManagementActions({
    onChanged,
  }: {
    /** Called after the backend accepted a change to Creators, so the page can refetch what it shows. */
    onChanged: () => Promise<unknown> | void;
  }) {
    const { t } = useTranslation();
    const { showToast } = useToast();
    const workspace = useEntityStore().affiliateWorkspace;
    const developersQuery = useAffiliateBusinessDevelopers();
    const creatorTagsQuery = useQuery<
      { creatorManualTags: GQL.CreatorManualTag[] },
      { input: GQL.ReadCreatorManualTagsInput }
    >(CREATOR_MANUAL_TAGS_QUERY, {
      variables: { input: {} },
      fetchPolicy: "cache-and-network",
    });
    const [creatorAddOpen, setCreatorAddOpen] = useState(false);
    const [tagCatalogOpen, setTagCatalogOpen] = useState(false);
    const importer = useAffiliateCreatorImport({
      refetchDevelopers: () => developersQuery.refetch({ includeArchived: true }),
      // The template dropdown and the import preview both enforce this vocabulary, so a stale
      // cache would reject a tag created moments ago or offer a deleted one.
      refetchManualTagCatalogNames: async () => {
        const result = await creatorTagsQuery.refetch();
        if (!result.data) throw new Error("Creator manual tag catalogue is unavailable");
        return result.data.creatorManualTags.map((tag) => tag.name);
      },
      onImported: onChanged,
    });
    const activeDevelopers = workspace.businessDevelopers.filter(
      (developer) => !developer.archivedAt,
    );

    async function refreshAfterCreatorAdded() {
      try {
        await onChanged();
      } catch (error) {
        showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      }
    }

    return (
      <>
        <TkButton
          variant="secondary"
          leadingIcon={<UserPlusIcon />}
          onClick={() => setCreatorAddOpen(true)}
          disabled={importer.protectionImportBusy}
        >
          {t("ecommerce.affiliateTeam.creatorAddButton")}
        </TkButton>
        <TkButton
          variant="secondary"
          leadingIcon={<UserPlusIcon />}
          onClick={importer.openProtectionImport}
          disabled={importer.protectionImportBusy}
        >
          {t("ecommerce.affiliateTeam.importCreatorUpdates")}
        </TkButton>
        <TkButton
          variant="secondary"
          leadingIcon={<TagIcon />}
          onClick={() => setTagCatalogOpen(true)}
        >
          {t("ecommerce.affiliateTeam.manageTags")}
        </TkButton>

        <AffiliateCreatorAddModal
          isOpen={creatorAddOpen}
          onClose={() => setCreatorAddOpen(false)}
          developers={activeDevelopers.map((developer) => ({
            id: developer.id,
            displayName: developer.displayName,
            creatorDisplayName: developer.creatorDisplayName ?? null,
          }))}
          tags={(creatorTagsQuery.data?.creatorManualTags ?? []).map((tag) => ({
            id: tag.id,
            name: tag.name,
          }))}
          tagsLoading={creatorTagsQuery.loading}
          onAdded={() => void refreshAfterCreatorAdded()}
        />
        <AffiliateCreatorImportModal importer={importer} />
        <Modal
          isOpen={tagCatalogOpen}
          onClose={() => setTagCatalogOpen(false)}
          title={t("ecommerce.affiliateTeam.manageTags")}
          maxWidth={880}
          closeLabel={t("common.close")}
          portal
        >
          <div className="affiliate-team-tokens">
            <AffiliateCreatorTagCatalogPanel />
          </div>
        </Modal>
      </>
    );
  },
);
