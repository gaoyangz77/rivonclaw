import { useState } from "react";
import { PlanRefusalAlert } from "../billing/PlanNotices.js";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkChoiceCards,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkText,
  TkTextArea,
  TkTextPreview,
} from "../design-system/index.js";
import type { SettingGroupDescriptor, SettingValidationSource, ShopSettingRow } from "./rules-types.js";
import { OwnValueEditor } from "./OwnValueEditor.js";
import { previewSections, useSaveConfirmationTest } from "./rules-utils.js";

/** The shop's own value as the seller left it, for a group whose value the dialog edits. */
export interface ShopOwnValue<TValue> {
  value: TValue;
  /** The value differs from what the shop holds now, so it has to be written. */
  changed: boolean;
}

interface ShopSourceDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  /** The shop being changed, as it is now. */
  row: ShopSettingRow<TValue>;
  /** The mode the dialog opens on, when it is not the shop's current one (a following shop made an exception). */
  initialMode?: GQL.ShopSettingSourceMode;
  accountValue: TValue;
  validation: SettingValidationSource;
  busy: boolean;
  errorKey: string | null;
  /** The last operation the plan refused, shown as the plan notice. */
  planRefusal?: unknown;
  onSave: (
    mode: GQL.ShopSettingSourceMode,
    addition: string,
    own: ShopOwnValue<TValue> | null,
  ) => Promise<boolean>;
  onClose: () => void;
}

/**
 * Choose where one shop gets a setting group from, and see what the AI will receive. For a group
 * that can write a shop's own value, "use its own" also shows the group's editor with the shop's
 * value, and saving applies the same checks and the same confirmation as the account setting.
 */
export function ShopSourceDialog<TValue>({
  descriptor,
  row,
  initialMode,
  accountValue,
  validation,
  busy,
  errorKey,
  planRefusal,
  onSave,
  onClose,
}: ShopSourceDialogProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  const [mode, setMode] = useState(initialMode ?? row.mode);
  const [addition, setAddition] = useState(row.addition);
  const [ownValue, setOwnValue] = useState<TValue>(row.value);
  const [confirming, setConfirming] = useState(false);
  const { saveConfirmation } = descriptor;
  const isConfirmationRequired = useSaveConfirmationTest(saveConfirmation);

  const appending = mode === GQL.ShopSettingSourceMode.Append;
  const editsOwn = mode === GQL.ShopSettingSourceMode.Own && !!descriptor.toShopServicesInput;
  const same = descriptor.equal ?? Object.is;
  const valueChanged = editsOwn && !same(ownValue, row.value);
  const unchanged = mode === row.mode && (!appending || addition === row.addition) && !valueChanged;
  const missingAddition = appending && addition.trim() === "";
  // Only a value the seller changed has to be valid and non-empty; the shop's current one is already in use.
  const problem = valueChanged ? (descriptor.validate?.(ownValue, t, validation.forShops([row.id])) ?? null) : null;
  const emptyValue = valueChanged && descriptor.isEmptyValue(ownValue);
  const canSave = !busy && !unchanged && !missingAddition && !emptyValue && problem === null;
  const sections = previewSections(
    descriptor,
    mode,
    accountValue,
    { value: editsOwn ? ownValue : row.value, platformText: row.platformText },
    addition,
    t,
  );

  function submit(value: TValue) {
    void onSave(mode, addition, editsOwn ? { value, changed: valueChanged } : null);
  }

  function requestSave() {
    if (valueChanged && isConfirmationRequired(ownValue, row.value)) setConfirming(true);
    else submit(ownValue);
  }

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={`${row.label} · ${t(`${stem}.title`)}`}
      titleSensitive={row.labelSensitive}
      size="lg"
      padding="none"
    >
      <TkModalBody scroll>
        <TkFormStack>
          {row.market && (
            <TkText as="p" tone="muted">
              {t("shopSettings.dialog.market", { market: row.market })}
            </TkText>
          )}
          <PlanRefusalAlert error={planRefusal} />
          {errorKey && <TkAlert tone="danger">{t(errorKey)}</TkAlert>}
          <TkChoiceCards
            label={t("shopSettings.dialog.source")}
            value={mode}
            onChange={setMode}
            options={descriptor.modes.map((value) => ({
              value,
              title: t(`shopSettings.modes.${value}`),
              description: t(`shopSettings.modeHint.${value}`),
            }))}
          />
          {appending && (
            <TkTextArea
              label={t("shopSettings.dialog.addition")}
              value={addition}
              onChange={(event) => setAddition(event.target.value)}
              rows={5}
              disabled={busy}
            />
          )}
          {editsOwn && (
            <OwnValueEditor
              descriptor={descriptor}
              value={ownValue}
              onChange={setOwnValue}
              disabled={busy}
              scope="shop"
              problem={problem}
            />
          )}
          {descriptor.Outcome && (
            <descriptor.Outcome
              scope={{ kind: "shop", shop: { id: row.id, label: row.label, labelSensitive: row.labelSensitive } }}
            />
          )}
          <TkTextPreview
            label={t([`${stem}.previewLabel`, "shopSettings.dialog.preview"])}
            sections={sections.map((section) => ({
              id: section.kind,
              label: t(`shopSettings.dialog.sections.${section.kind}`),
              hint: section.kind === "platform" ? t("shopSettings.dialog.sections.platformHint") : undefined,
              text: section.text,
              textTestId: `rules-preview-${section.kind}`,
            }))}
          />
          <TkText as="p" tone="muted">
            {t([`${stem}.footerHint`, "shopSettings.dialog.footerHint"])}
          </TkText>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton disabled={busy} onClick={onClose}>
            {t("shopSettings.account.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            disabled={!canSave}
            onClick={requestSave}
          >
            {t("shopSettings.dialog.save")}
          </TkButton>
        }
      />
      {confirming && saveConfirmation && (
        <saveConfirmation.Dialog
          scope="shop"
          shopCount={1}
          value={ownValue}
          saved={row.value}
          onCancel={() => setConfirming(false)}
          onConfirm={(value) => {
            setConfirming(false);
            submit(value);
          }}
        />
      )}
    </TkModal>
  );
}
