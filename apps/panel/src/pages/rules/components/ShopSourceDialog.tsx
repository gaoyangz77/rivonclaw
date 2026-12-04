import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkFormStack,
  TkModal,
  TkPanel,
  TkPanelBody,
} from "../../../components/design-system/index.js";
import type { SettingGroupDescriptor, ShopSettingRow } from "../rules-types.js";
import { previewSections } from "../rules-utils.js";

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
  const sections = previewSections(descriptor, mode, accountValue, row, addition);

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={`${row.label} · ${t(`${stem}.title`)}`}
      titleSensitive={row.labelSensitive}
      maxWidth={720}
    >
      <TkFormStack>
        {row.market && <p className="rules-muted">{t("shopSettings.dialog.market", { market: row.market })}</p>}
        {errorKey && <TkAlert tone="danger">{t(errorKey)}</TkAlert>}
        <div className="rules-choice-grid" role="radiogroup" aria-label={t("shopSettings.dialog.source")}>
          {descriptor.modes.map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              className={`rules-choice${mode === value ? " is-selected" : ""}`}
              onClick={() => setMode(value)}
            >
              <strong>{t(`shopSettings.modes.${value}`)}</strong>
              <span className="rules-muted">{t(`shopSettings.modeHint.${value}`)}</span>
            </button>
          ))}
        </div>
        {appending && (
          <div className="rules-field">
            <label className="tk-v1-label" htmlFor="rules-addition">
              {t("shopSettings.dialog.addition")}
            </label>
            <textarea
              id="rules-addition"
              className="input-full rules-textarea"
              value={addition}
              onChange={(event) => setAddition(event.target.value)}
              rows={5}
              disabled={busy}
            />
          </div>
        )}
        <div className="rules-field">
          <span className="tk-v1-label">{t("shopSettings.dialog.preview")}</span>
          <TkPanel variant="subtle" padding="none" className="rules-preview">
            <TkPanelBody scroll>
              {sections.map((section) => (
                <div key={section.kind} className="rules-preview-section">
                  <div className="rules-preview-label">
                    <strong>{t(`shopSettings.dialog.sections.${section.kind}`)}</strong>
                    {section.kind === "platform" && (
                      <span className="rules-muted">{t("shopSettings.dialog.sections.platformHint")}</span>
                    )}
                  </div>
                  <pre className="rules-preview-text" data-testid={`rules-preview-${section.kind}`}>
                    {section.text || "—"}
                  </pre>
                </div>
              ))}
            </TkPanelBody>
          </TkPanel>
        </div>
        <p className="rules-muted">{t("shopSettings.dialog.footerHint")}</p>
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
