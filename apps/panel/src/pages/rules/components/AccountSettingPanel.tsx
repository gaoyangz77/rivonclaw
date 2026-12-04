import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import type { AccountSetting, SettingGroupDescriptor, ShopSettingRow } from "../rules-types.js";
import { isFailed, type SourceTally } from "../rules-utils.js";
import { ShopSettingStatus } from "./ShopSettingStatus.js";

interface AccountSettingPanelProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  account: AccountSetting<TValue> | null;
  rows: readonly ShopSettingRow<TValue>[];
  tally: SourceTally;
  busy: boolean;
  onSave: (value: TValue) => Promise<boolean>;
  onAdopt: () => void;
}

/**
 * The account setting of one group: its editor, the template builder and the save action in the
 * header, and under the editor how the shops stand. Without an account setting it explains the
 * idea and offers the two ways to start.
 */
export function AccountSettingPanel<TValue>({
  descriptor,
  account,
  rows,
  tally,
  busy,
  onSave,
  onAdopt,
}: AccountSettingPanelProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  const { Editor, TemplateBuilder } = descriptor;
  // Unsaved input only: null means "show what is saved", so a change that arrives from the
  // backend shows up until the seller starts typing.
  const [edited, setEdited] = useState<TValue | null>(null);
  const [composing, setComposing] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);

  const editing = account !== null || composing;
  const draft = edited ?? account?.value ?? descriptor.emptyValue;
  const unchanged = edited === null || (account !== null && Object.is(edited, account.value));
  const canSave = !busy && !unchanged && !descriptor.isEmptyValue(draft);

  async function save() {
    if (await onSave(draft)) {
      setEdited(null);
      setComposing(false);
      setTemplateOpen(false);
    }
  }

  return (
    <TkPanel as="section" padding="none" data-tutorial-id="rules-account">
      <TkPanelHeader
        title={t(`${stem}.cardTitle`)}
        description={t(account ? `${stem}.cardHint` : `${stem}.emptyDescription`)}
        actions={
          editing && (
            <>
              {TemplateBuilder && (
                <TkButton size="sm" disabled={busy} onClick={() => setTemplateOpen((open) => !open)}>
                  {t("shopSettings.account.template")}
                </TkButton>
              )}
              {!account && (
                <TkButton size="sm" disabled={busy} onClick={() => setComposing(false)}>
                  {t("shopSettings.account.cancel")}
                </TkButton>
              )}
              <TkButton size="sm" variant="primary" disabled={!canSave} onClick={() => void save()}>
                {t(account ? "shopSettings.account.save" : "shopSettings.account.create")}
              </TkButton>
            </>
          )
        }
      />
      <TkPanelBody>
        {!editing ? (
          <div className="rules-start">
            <TkButton variant="primary" disabled={busy} onClick={() => setComposing(true)}>
              {t("shopSettings.account.write")}
            </TkButton>
            <TkButton disabled={busy} onClick={onAdopt}>
              {t("shopSettings.account.adopt")}
            </TkButton>
          </div>
        ) : (
          <div className="rules-account-body">
            {TemplateBuilder && templateOpen && (
              <TemplateBuilder
                onApply={(value) => {
                  setEdited(value);
                  setTemplateOpen(false);
                }}
              />
            )}
            <Editor value={draft} onChange={setEdited} disabled={busy} />
            {account && (
              <ShopSettingStatus tally={tally} failedRows={rows.filter((row) => isFailed(row))} />
            )}
          </div>
        )}
      </TkPanelBody>
    </TkPanel>
  );
}
