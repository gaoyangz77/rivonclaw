import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkCheckbox,
  TkChipSelect,
  TkChoiceSelect,
} from "../../../components/design-system/index.js";
import { CREATOR_SAMPLE_TIER_ORDER, creatorSampleTierLabel } from "../affiliate-creator-tiers.js";
import { creatorSystemTagLabel } from "../affiliate-creator-system-tags.js";
import { affiliateChipSelectText } from "./affiliateChipSelectText.js";

/**
 * Relationship-level creator filters.
 *
 * Tier filtering is exact-match: selecting 已发样 returns creators *currently
 * stopped at* 已发样, never every creator that ever shipped a sample. That is
 * why the group is labelled 合作进度 rather than 标签. Progress is a cancellable
 * single choice so each selection has one unambiguous milestone sort.
 *
 * The groups are items of the filter bar's "more filters" row (TkFilterBar), which
 * owns their layout; each group keeps its explanation on its label tooltip.
 *
 * The switch lives here rather than beside the search box because it is a
 * condition, not a lookup: it narrows the same result set the chips narrow,
 * while the search box answers "which creator is this".
 *
 * Every group's explanation rides on its label tooltip. A visible hint line
 * exists in only some groups, and it silently shifts that group's chips down
 * one line, which is what broke the row's shared baseline before.
 */
export function AffiliateCreatorFilterGroups({
  manualTagCatalog,
  manualTagMatchMode,
  systemTagDefinitions,
  systemTagMatchMode,
  selectedManualTagIds,
  selectedSystemTags,
  needsAttentionOnly,
  includeCreatorsWithoutUsername,
  selectedSampleTiers,
  selectedShopSampleTiers,
  shopSelected,
  onManualTagMatchModeChange,
  onSystemTagMatchModeChange,
  onNeedsAttentionOnlyChange,
  onIncludeCreatorsWithoutUsernameChange,
  onSelectedManualTagIdsChange,
  onSelectedSystemTagsChange,
  onSelectedSampleTiersChange,
  onSelectedShopSampleTiersChange,
}: {
  manualTagCatalog: ReadonlyArray<Pick<GQL.CreatorManualTag, "id" | "name">>;
  manualTagMatchMode: GQL.TagMatchMode;
  systemTagDefinitions: ReadonlyArray<Pick<GQL.AffiliateCreatorSystemTagDefinition, "tag">>;
  systemTagMatchMode: GQL.TagMatchMode;
  needsAttentionOnly: boolean;
  includeCreatorsWithoutUsername: boolean;
  selectedManualTagIds: string[];
  selectedSystemTags: GQL.AffiliateCreatorSystemTag[];
  selectedSampleTiers: GQL.CreatorSampleTier[];
  selectedShopSampleTiers: GQL.CreatorSampleTier[];
  shopSelected: boolean;
  onManualTagMatchModeChange: (mode: GQL.TagMatchMode) => void;
  onSystemTagMatchModeChange: (mode: GQL.TagMatchMode) => void;
  onNeedsAttentionOnlyChange: (needsAttentionOnly: boolean) => void;
  onIncludeCreatorsWithoutUsernameChange: (include: boolean) => void;
  onSelectedManualTagIdsChange: (tagIds: string[]) => void;
  onSelectedSystemTagsChange: (tags: GQL.AffiliateCreatorSystemTag[]) => void;
  onSelectedSampleTiersChange: (tiers: GQL.CreatorSampleTier[]) => void;
  onSelectedShopSampleTiersChange: (tiers: GQL.CreatorSampleTier[]) => void;
}) {
  const { t } = useTranslation();
  const tierOptions = CREATOR_SAMPLE_TIER_ORDER.map((tier) => ({
    id: tier,
    label: creatorSampleTierLabel(t, tier),
  }));
  const manualTagOptions = manualTagCatalog.map((tag) => ({ id: tag.id, label: tag.name }));
  const systemTagOptions = systemTagDefinitions.map((definition) => ({
    id: definition.tag,
    label: creatorSystemTagLabel(t, definition.tag),
  }));

  const matchModeOptions = [
    {
      value: GQL.TagMatchMode.Any,
      label: t("ecommerce.affiliateWorkspace.manualTagMatchModes.ANY"),
    },
    {
      value: GQL.TagMatchMode.All,
      label: t("ecommerce.affiliateWorkspace.manualTagMatchModes.ALL"),
    },
  ];

  // Each group is one item of the filter bar's "more filters" row, which owns the layout.
  return (
    <>
      <TkChipSelect
        label={t("ecommerce.affiliateWorkspace.sampleTierFilterLabel")}
        labelInfo={t("ecommerce.affiliateWorkspace.sampleTierFilterHint")}
        options={tierOptions}
        selectedIds={selectedSampleTiers}
        {...affiliateChipSelectText(t, { options: tierOptions, selectedIds: selectedSampleTiers })}
        onChange={(tiers) =>
          onSelectedSampleTiersChange(tiers.length ? [tiers[tiers.length - 1]] : [])
        }
      />

      {shopSelected ? (
        <TkChipSelect
          label={t("ecommerce.affiliateWorkspace.shopSampleTierFilterLabel")}
          labelInfo={t("ecommerce.affiliateWorkspace.shopSampleTierFilterHint")}
          options={tierOptions}
          selectedIds={selectedShopSampleTiers}
          {...affiliateChipSelectText(t, {
            options: tierOptions,
            selectedIds: selectedShopSampleTiers,
          })}
          onChange={(tiers) =>
            onSelectedShopSampleTiersChange(tiers.length ? [tiers[tiers.length - 1]] : [])
          }
        />
      ) : null}

      <div className="affiliate-creator-filter-group">
        <TkChipSelect
          label={t("ecommerce.affiliateWorkspace.systemTagFilterLabel")}
          labelInfo={t("ecommerce.affiliateWorkspace.systemTags.hint")}
          options={systemTagOptions}
          selectedIds={selectedSystemTags}
          {...affiliateChipSelectText(t, {
            options: systemTagOptions,
            selectedIds: selectedSystemTags,
          })}
          onChange={(tags) => onSelectedSystemTagsChange(tags as GQL.AffiliateCreatorSystemTag[])}
        />
        {selectedSystemTags.length > 1 ? (
          <TkChoiceSelect
            width="sm"
            label={t("ecommerce.affiliateWorkspace.systemTagMatchModeLabel")}
            value={systemTagMatchMode}
            onChange={(value) => onSystemTagMatchModeChange(value as GQL.TagMatchMode)}
            options={matchModeOptions}
          />
        ) : null}
      </div>

      <div className="affiliate-creator-filter-group">
        <TkChipSelect
          label={t("ecommerce.affiliateWorkspace.manualTagFilterLabel")}
          options={manualTagOptions}
          selectedIds={selectedManualTagIds}
          {...affiliateChipSelectText(t, {
            options: manualTagOptions,
            selectedIds: selectedManualTagIds,
          })}
          onChange={onSelectedManualTagIdsChange}
        />
        {selectedManualTagIds.length > 1 ? (
          <TkChoiceSelect
            width="sm"
            label={t("ecommerce.affiliateWorkspace.manualTagMatchModeLabel")}
            value={manualTagMatchMode}
            onChange={(value) => onManualTagMatchModeChange(value as GQL.TagMatchMode)}
            options={matchModeOptions}
          />
        ) : null}
      </div>

      <TkCheckbox
        label={t("ecommerce.affiliateWorkspace.creatorAttentionOnly")}
        checked={needsAttentionOnly}
        onChange={onNeedsAttentionOnlyChange}
      />

      <TkCheckbox
        label={t("ecommerce.affiliateWorkspace.creatorIncludeWithoutUsername")}
        title={t("ecommerce.affiliateWorkspace.creatorIncludeWithoutUsernameHint")}
        checked={includeCreatorsWithoutUsername}
        onChange={onIncludeCreatorsWithoutUsernameChange}
      />
    </>
  );
}
