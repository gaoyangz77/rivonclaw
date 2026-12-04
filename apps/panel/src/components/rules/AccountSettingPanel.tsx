import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../design-system/index.js";
import type { AccountSetting, SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import { isFailed, type SourceTally } from "./rules-utils.js";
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
  const [confirming, setConfirming] = useState(false);

  const editing = account !== null || composing;
  const draft = edited ?? account?.value ?? descriptor.emptyValue;
  const same = descriptor.equal ?? Object.is;
  const untouched = edited === null;
  // A first account setting may be saved as the editor opens: for a group of switches, "everything
  // off" is a setting like any other, and the seller should not have to flip one twice to say so.
  const unchanged = account !== null && (untouched || same(edited, account.value));
  const invalid = descriptor.validate?.(draft, t) ?? null;
  // Why the draft cannot be saved; said only once the seller has changed something.
  const problem = untouched || unchanged ? null : invalid;
  const canSave = !busy && !unchanged && !descriptor.isEmptyValue(draft) && invalid === null;

  async function save(value: TValue) {
    if (await onSave(value)) {
      setEdited(null);
      setComposing(false);
      setTemplateOpen(false);
    }
  }

  /** Save, after the group's question when this value needs one. */
  function requestSave() {
    if (descriptor.saveConfirmation?.isRequired(draft, account?.value ?? null)) setConfirming(true);
    else void save(draft);
  }

  return (
    <TkPanel as="section" padding="none" data-tutorial-id="rules-account">
      <TkPanelHeader
        title={t(`${stem}.cardTitle`)}
        description={t([`${stem}.summary`, `${stem}.cardHint`])}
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
              <TkButton size="sm" variant="primary" disabled={!canSave} onClick={requestSave}>
                {t(account ? "shopSettings.account.save" : "shopSettings.account.create")}
              </TkButton>
            </>
          )
        }
      />
      <TkPanelBody>
        {!editing ? (
          <TkFormStack gap="sm">
            <TkText as="p" tone="muted">
              {t(`${stem}.emptyDescription`)}
            </TkText>
            <TkCluster>
              <TkButton variant="primary" disabled={busy} onClick={() => setComposing(true)}>
                {t("shopSettings.account.write")}
              </TkButton>
              <TkButton disabled={busy} onClick={onAdopt}>
                {t([`${stem}.adoptAction`, "shopSettings.account.adopt"])}
              </TkButton>
            </TkCluster>
          </TkFormStack>
        ) : (
          <TkFormStack gap="sm">
            {TemplateBuilder && templateOpen && (
              <TemplateBuilder
                onApply={(value) => {
                  setEdited(value);
                  setTemplateOpen(false);
                }}
              />
            )}
            <Editor value={draft} onChange={setEdited} disabled={busy} />
            {problem && (
              <TkAlert tone="warning" role="alert">
                {problem}
              </TkAlert>
            )}
            {account && (
              <ShopSettingStatus tally={tally} failedRows={rows.filter((row) => isFailed(row))} />
            )}
          </TkFormStack>
        )}
      </TkPanelBody>
      {confirming && descriptor.saveConfirmation && (
        <descriptor.saveConfirmation.Dialog
          scope="account"
          value={draft}
          onCancel={() => setConfirming(false)}
          onConfirm={(value) => {
            setConfirming(false);
            void save(value);
          }}
        />
      )}
    </TkPanel>
  );
}
