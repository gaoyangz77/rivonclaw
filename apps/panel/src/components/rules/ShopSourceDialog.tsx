import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkChoiceCards,
  TkFormStack,
  TkModal,
  TkText,
  TkTextArea,
  TkTextPreview,
} from "../design-system/index.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "./rules-types.js";
import { previewSections } from "./rules-utils.js";

interface ShopSourceDialogProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  /** The shop being changed, as it is now. */
  row: ShopSettingRow<TValue>;
  accountValue: TValue;
  busy: boolean;
  errorKey: string | null;
  onSave: (mode: GQL.ShopSettingSourceMode, addition: string) => Promise<boolean>;
  onClose: () => void;
}

/** Choose where one shop gets a setting group from, and see what the AI will receive. */
export function ShopSourceDialog<TValue>({
  descriptor,
  row,
  accountValue,
  busy,
  errorKey,
  onSave,
  onClose,
}: ShopSourceDialogProps<TValue>) {
  const { t } = useTranslation();
  const stem = `shopSettings.groups.${descriptor.id}`;
  const [mode, setMode] = useState(row.mode);
  const [addition, setAddition] = useState(row.addition);

  const appending = mode === GQL.ShopSettingSourceMode.Append;
  const unchanged = mode === row.mode && (!appending || addition === row.addition);
  const missingAddition = appending && addition.trim() === "";
  const sections = previewSections(descriptor, mode, accountValue, row, addition, t);

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={`${row.label} · ${t(`${stem}.title`)}`}
      titleSensitive={row.labelSensitive}
      maxWidth={720}
    >
      <TkFormStack>
        {row.market && (
          <TkText as="p" tone="muted">
            {t("shopSettings.dialog.market", { market: row.market })}
          </TkText>
        )}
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
      <div className="tk-v1-modal-actions">
        <TkButton disabled={busy} onClick={onClose}>
          {t("shopSettings.account.cancel")}
        </TkButton>
        <TkButton
          variant="primary"
          disabled={busy || unchanged || missingAddition}
          onClick={() => void onSave(mode, addition)}
        >
          {t("shopSettings.dialog.save")}
        </TkButton>
      </div>
    </TkModal>
  );
}
