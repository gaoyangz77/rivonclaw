import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../design-system/index.js";
import { GQL } from "@rivonclaw/core";
import type { AccountSetting, SettingGroupDescriptor, SettingValidationSource, ShopSettingRow } from "./rules-types.js";
import { isFailed, useSaveConfirmationTest, type SourceTally } from "./rules-utils.js";
import { ShopSettingStatus } from "./ShopSettingStatus.js";

interface AccountSettingPanelProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  account: AccountSetting<TValue>;
  rows: readonly ShopSettingRow<TValue>[];
  tally: SourceTally;
  busy: boolean;
  validation: SettingValidationSource;
  onSave: (value: TValue) => Promise<boolean>;
}

/**
 * The account setting of one group (ADR-139): its editor, the template builder and the save action
 * in the header, and under the editor how the shops stand. The account setting always exists. A
 * group the account never saved (`revision` 0) shows the product default, and saving works the same.
 */
export function AccountSettingPanel<TValue>({
  descriptor,
  account,
  rows,
  tally,
  busy,
  validation,
  onSave,
}: AccountSettingPanelProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  const { Editor, Note, Outcome, TemplateBuilder } = descriptor;
  // Unsaved input only: null means "show what is saved", so a change that arrives from the
  // backend shows up until the seller starts typing.
  const [edited, setEdited] = useState<TValue | null>(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isConfirmationRequired = useSaveConfirmationTest(descriptor.saveConfirmation);

  const draft = edited ?? account.value;
  const same = descriptor.equal ?? Object.is;
  const untouched = edited === null;
  const neverSaved = account.revision === 0;
  // The first save may be the product default as it stands: for a group of switches, "everything
  // off" is a setting like any other, and the seller should not have to flip one twice to say so.
  const unchanged = !neverSaved && (untouched || same(edited, account.value));
  const invalid = descriptor.validate?.(draft, t, validation.forAccount()) ?? null;
  // Why the draft cannot be saved; said only once the seller has changed something.
  const problem = untouched || unchanged ? null : invalid;
  const canSave = !busy && !unchanged && !descriptor.isEmptyValue(draft) && invalid === null;

  async function save(value: TValue) {
    if (await onSave(value)) {
      setEdited(null);
      setTemplateOpen(false);
    }
  }

  /** Save, after the group's question when this value needs one. */
  function requestSave() {
    if (isConfirmationRequired(draft, account.value)) setConfirming(true);
    else void save(draft);
  }

  return (
    <TkPanel as="section" padding="none" data-tutorial-id="rules-account">
      <TkPanelHeader
        title={t(`${stem}.cardTitle`)}
        description={t([`${stem}.summary`, `${stem}.cardHint`])}
        actions={
          <>
            {TemplateBuilder && (
              <TkButton size="sm" disabled={busy} onClick={() => setTemplateOpen((open) => !open)}>
                {t("shopSettings.account.template")}
              </TkButton>
            )}
            <TkButton size="sm" variant="primary" disabled={!canSave} onClick={requestSave}>
              {t("shopSettings.account.save")}
            </TkButton>
          </>
        }
      />
      <TkPanelBody>
        <TkFormStack gap="sm">
          {TemplateBuilder && templateOpen && (
            <TemplateBuilder
              onApply={(value) => {
                setEdited(value);
                setTemplateOpen(false);
              }}
            />
          )}
          {Note && <Note />}
          <Editor value={draft} onChange={setEdited} disabled={busy} />
          {problem && (
            <TkAlert tone="warning" role="alert">
              {problem}
            </TkAlert>
          )}
          {Outcome && (
            <Outcome
              scope={{
                kind: "account",
                shops: rows
                  .filter((row) => row.mode === GQL.ShopSettingSourceMode.Inherit)
                  .map(({ id, label, labelSensitive }) => ({ id, label, labelSensitive })),
              }}
            />
          )}
          {neverSaved && tally.exceptions > 0 && (
            <TkText as="p" tone="muted">
              {t("shopSettings.account.neverSavedHint")}
            </TkText>
          )}
          <ShopSettingStatus tally={tally} failedRows={rows.filter((row) => isFailed(row))} />
        </TkFormStack>
      </TkPanelBody>
      {confirming && descriptor.saveConfirmation && (
        <descriptor.saveConfirmation.Dialog
          scope="account"
          shopCount={tally.following}
          value={draft}
          saved={account.value}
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
