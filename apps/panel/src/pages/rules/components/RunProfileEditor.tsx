import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkModalBody,
  TkModalFooter,
  TkPanel,
  TkPanelBody,
  TkText,
} from "../../../components/design-system/index.js";
import type { PerShopEditorProps } from "../../../components/rules/PerShopSection.js";
import { settingErrorKey } from "../../../components/rules/rules-utils.js";
import { backendExecutorErrorKey } from "../../../lib/backend-executor-errors.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import "./RunProfileEditor.css";

/**
 * Which tools one shop's Customer Service AI may use: the run profile chosen for the shop, with
 * the tools it allows. A shop with none uses the account's default profile. The shop is read from
 * the store by id when the dialog renders and again right before the save, never held across it.
 */
export const RunProfileEditor = observer(function RunProfileEditor({ shopId, onClose }: PerShopEditorProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const saved = entityStore.shops.find((shop) => shop.id === shopId)?.services?.customerService?.runProfileId ?? "";
  const [draft, setDraft] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const profiles = entityStore.allRunProfiles;
  const profile = profiles.find((item) => item.id === draft) ?? null;
  const options = profiles.map((item) => ({
    value: item.id,
    label: item.userId
      ? item.name
      : (t(`surfaces.systemNames.${item.name}`, { defaultValue: item.name }) as string),
  }));

  function toolDisplayName(toolId: string): string {
    const tool = entityStore.availableTools.find((item) => item.id === toolId);
    const category = tool?.category
      ? t(`tools.selector.category.${tool.category}`, { defaultValue: tool.category })
      : "";
    const name = t(`tools.selector.name.${toolId}`, { defaultValue: tool?.displayName ?? toolId });
    return category ? `${category} — ${name}` : name;
  }

  async function save() {
    const shop = entityStore.shops.find((item) => item.id === shopId);
    if (!shop) return;
    setBusy(true);
    setErrorKey(null);
    try {
      await shop.update({ services: { customerService: { runProfileId: draft } } });
      onClose();
    } catch (error) {
      console.error("[shop-settings] could not save the run profile", error);
      setErrorKey(backendExecutorErrorKey(error) ?? settingErrorKey(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <TkModalBody>
        <TkFormStack>
          {errorKey && <TkAlert tone="danger">{t(errorKey)}</TkAlert>}
          <TkChoiceSelect
            label={t("ecommerce.shopDrawer.aiCS.runProfileLabel")}
            width="md"
            value={draft}
            onChange={setDraft}
            options={options}
            placeholder={t("ecommerce.shopDrawer.aiCS.runProfileNone")}
            disabled={busy}
          />
          {profile ? (
            <TkFormStack gap="sm">
              <TkText as="div">{t("ecommerce.shopDrawer.aiCS.availableTools")}</TkText>
              <TkPanel variant="subtle" padding="none">
                <TkPanelBody scroll padding="sm" className="run-profile-tools">
                  <TkItemList>
                    {profile.selectedToolIds.map((toolId) => (
                      <TkItemListRow key={toolId} title={toolDisplayName(toolId)} />
                    ))}
                  </TkItemList>
                </TkPanelBody>
              </TkPanel>
              <TkText as="p" tone="muted">
                {t("ecommerce.shopDrawer.aiCS.toolCount", { count: profile.selectedToolIds.length })}
              </TkText>
            </TkFormStack>
          ) : (
            <TkText as="p" tone="muted">
              {t("ecommerce.shopDrawer.aiCS.runProfileHint")}
            </TkText>
          )}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton disabled={busy} onClick={onClose}>
            {t("shopSettings.account.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" disabled={busy || draft === "" || draft === saved} onClick={() => void save()}>
            {t("shopSettings.dialog.save")}
          </TkButton>
        }
      />
    </>
  );
});
