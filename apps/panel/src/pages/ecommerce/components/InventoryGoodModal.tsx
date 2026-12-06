import { useRef } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { ImageAssetPreview } from "../../../components/images/ImageAssetPreview.js";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCluster,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { inventoryGoodImageUrl } from "../../../store/models/InventoryGoodModel.js";

const currencyOptions = Object.values(GQL.Currency).map((currency) => ({
  value: currency,
  label: `ecommerce.inventory.currencies.${currency}`,
}));

const countryOptions = Object.values(GQL.InventoryCountryCode).map((country) => ({
  value: country,
  label: `ecommerce.inventory.countries.${country}`,
}));

export const InventoryGoodModal = observer(function InventoryGoodModal() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const inventory = entityStore.ecommerceInventory;
  const draft = inventory.inventoryGoodDraft;
  const isEdit = inventory.isEditingInventoryGood;
  const busy = inventory.inventoryGoodSaving || inventory.inventoryGoodUploadingImage;
  const previewUrl = draft.imagePreviewUrl || inventoryGoodImageUrl(draft.imageUri);
  const canSubmit = Boolean(draft.sku.trim() && draft.name.trim()) && !busy;
  const imageInputRef = useRef<HTMLInputElement>(null);

  return (
    <Modal
      isOpen={inventory.inventoryGoodModalOpen}
      onClose={() => inventory.closeInventoryGoodModal()}
      title={
        isEdit
          ? t("ecommerce.inventory.editInventoryGood")
          : t("ecommerce.inventory.addInventoryGood")
      }
      size="md"
      preventBackdropClose={busy}
      padding="none"
    >
      <form
        className="tk-v1-modal-form-shell"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canSubmit) return;
          inventory.saveInventoryGood().catch(() => {});
        }}
      >
        <TkModalBody scroll>
          <TkFormStack>
            <TkField
              label={t("ecommerce.inventory.sku")}
              width="md"
              value={draft.sku}
              onChange={(e) => inventory.updateInventoryGoodDraft({ sku: e.target.value })}
              disabled={busy}
              required
            />
            <TkField
              label={t("ecommerce.inventory.name")}
              width="lg"
              value={draft.name}
              onChange={(e) => inventory.updateInventoryGoodDraft({ name: e.target.value })}
              disabled={busy}
              required
            />
            <TkField
              label={t("ecommerce.inventory.gtin")}
              width="md"
              value={draft.gtin}
              onChange={(e) => inventory.updateInventoryGoodDraft({ gtin: e.target.value })}
              disabled={busy}
            />
            <TkField
              label={t("ecommerce.inventory.barcode")}
              width="md"
              value={draft.barcode}
              onChange={(e) => inventory.updateInventoryGoodDraft({ barcode: e.target.value })}
              disabled={busy}
            />
            <TkField
              label={t("ecommerce.inventory.hsCode")}
              width="md"
              value={draft.hsCode}
              onChange={(e) => inventory.updateInventoryGoodDraft({ hsCode: e.target.value })}
              disabled={busy}
            />
            <TkChoiceSelect
              label={t("ecommerce.inventory.countryOfOrigin")}
              width="md"
              value={draft.countryOfOrigin}
              onChange={(countryOfOrigin) =>
                inventory.updateInventoryGoodDraft({ countryOfOrigin })
              }
              placeholder={t("common.none")}
              disabled={busy}
              options={countryOptions.map((option) => ({
                value: option.value,
                label: t(option.label, { defaultValue: option.value }),
              }))}
            />
            <TkFormGroup title={t("ecommerce.inventory.weight")}>
              <div className="tk-v1-form-action-row">
                <TkField
                  label={t("ecommerce.inventory.weight")}
                  hideLabel
                  width="sm"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.weightValue}
                  onChange={(e) =>
                    inventory.updateInventoryGoodDraft({ weightValue: e.target.value })
                  }
                  disabled={busy}
                />
                <TkChoiceSelect
                  label={`${t("ecommerce.inventory.weight")} (kg / g / lb / oz)`}
                  hideLabel
                  width="xs"
                  value={draft.weightUnit}
                  onChange={(weightUnit) => inventory.updateInventoryGoodDraft({ weightUnit })}
                  placeholder={t("common.none")}
                  options={[
                    { value: "KG", label: "kg" },
                    { value: "G", label: "g" },
                    { value: "LB", label: "lb" },
                    { value: "OZ", label: "oz" },
                  ]}
                />
              </div>
            </TkFormGroup>
            <TkFormGroup title={t("ecommerce.inventory.dimensions")}>
              <div className="tk-v1-form-action-row inventory-dimensions-row">
                {(
                  [
                    ["lengthValue", "L"],
                    ["widthValue", "W"],
                    ["heightValue", "H"],
                  ] as const
                ).map(([field, axis]) => (
                  <TkField
                    key={field}
                    label={`${t("ecommerce.inventory.dimensions")} ${axis}`}
                    hideLabel
                    width="xs"
                    type="number"
                    min="0"
                    step="any"
                    value={draft[field]}
                    onChange={(e) =>
                      inventory.updateInventoryGoodDraft({ [field]: e.target.value })
                    }
                    placeholder={axis}
                    disabled={busy}
                  />
                ))}
                <TkChoiceSelect
                  label={`${t("ecommerce.inventory.dimensions")} (cm / in)`}
                  hideLabel
                  width="xs"
                  value={draft.dimensionUnit}
                  onChange={(dimensionUnit) =>
                    inventory.updateInventoryGoodDraft({ dimensionUnit })
                  }
                  placeholder={t("common.none")}
                  options={[
                    { value: "CM", label: "cm" },
                    { value: "IN", label: "in" },
                  ]}
                />
              </div>
            </TkFormGroup>
            <TkField
              label={t("ecommerce.inventory.declaredValue")}
              width="sm"
              type="number"
              min="0"
              step="any"
              value={draft.declaredValue}
              onChange={(e) =>
                inventory.updateInventoryGoodDraft({ declaredValue: e.target.value })
              }
              disabled={busy}
            />
            <TkChoiceSelect
              label={t("ecommerce.inventory.currency")}
              width="md"
              value={draft.declaredValueCurrency}
              onChange={(declaredValueCurrency) =>
                inventory.updateInventoryGoodDraft({ declaredValueCurrency })
              }
              placeholder={t("common.none")}
              disabled={busy}
              options={currencyOptions.map((option) => ({
                value: option.value,
                label: t(option.label, { defaultValue: option.value }),
              }))}
            />

            <TkCluster gap="md">
              <ImageAssetPreview
                src={previewUrl}
                alt={draft.name || draft.sku}
                className="inventory-good-image-preview"
                emptyLabel={t("ecommerce.inventory.noImage")}
                failedLabel={t("ecommerce.inventory.imageLoadFailed")}
              />
              <TkButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => imageInputRef.current?.click()}
                disabled={busy}
              >
                {inventory.inventoryGoodUploadingImage
                  ? t("common.loading")
                  : t("ecommerce.inventory.uploadImage")}
              </TkButton>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                hidden
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.currentTarget.value = "";
                  if (file) {
                    inventory.uploadInventoryGoodImage(file).catch(() => {});
                  }
                }}
              />
              {previewUrl && (
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => inventory.clearInventoryGoodImage()}
                  disabled={busy}
                >
                  {t("ecommerce.inventory.clearImage")}
                </TkButton>
              )}
            </TkCluster>

            <TkCluster gap="md">
              <TkCheckbox
                label={t("ecommerce.inventory.isBattery")}
                checked={draft.isBattery}
                onChange={(isBattery) => inventory.updateInventoryGoodDraft({ isBattery })}
                disabled={busy}
              />
              <TkCheckbox
                label={t("ecommerce.inventory.isHazmat")}
                checked={draft.isHazmat}
                onChange={(isHazmat) => inventory.updateInventoryGoodDraft({ isHazmat })}
                disabled={busy}
              />
            </TkCluster>

            {inventory.inventoryGoodFormError && (
              <TkAlert tone="danger">{inventory.inventoryGoodFormError}</TkAlert>
            )}
          </TkFormStack>
        </TkModalBody>

        <TkModalFooter
          cancel={
            <TkButton
              type="button"
              variant="secondary"
              onClick={() => inventory.closeInventoryGoodModal()}
              disabled={busy}
            >
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton type="submit" variant="primary" disabled={!canSubmit}>
              {busy
                ? t("common.loading")
                : isEdit
                  ? t("common.save")
                  : t("ecommerce.inventory.addInventoryGood")}
            </TkButton>
          }
        />
      </form>
    </Modal>
  );
});
