import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TkButton, TkCluster, TkField } from "../../../components/design-system/index.js";

/** The longest name the Backend accepts. */
export const MAX_NAME_LENGTH = 80;

/**
 * A name with a rename button. Editing swaps the name for a field; saving hands the text to
 * `onSave` (a blank text clears the name) and closes only when the Backend accepted it.
 */
export function NameEditor({
  name,
  initial,
  label,
  canRename,
  onSave,
}: {
  /** The shown name (already falling back to the default). */
  name: string;
  /** The name as stored, empty when none was given; the editor starts from it. */
  initial: string;
  label: string;
  canRename: boolean;
  onSave: (name: string) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (draft === null) return;
    setSaving(true);
    try {
      if (await onSave(draft)) setDraft(null);
    } finally {
      setSaving(false);
    }
  }

  if (draft === null) {
    return (
      <TkCluster gap="sm">
        <strong>{name}</strong>
        {canRename && (
          <TkButton
            size="sm"
            variant="ghost"
            aria-label={`${t("backendChannels.edit.rename")}: ${name}`}
            onClick={() => setDraft(initial)}
          >
            {t("backendChannels.edit.rename")}
          </TkButton>
        )}
      </TkCluster>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <TkCluster gap="sm" align="start">
        <TkField
          width="md"
          label={label}
          hideLabel
          value={draft}
          maxLength={MAX_NAME_LENGTH}
          hint={t("backendChannels.edit.hint", { max: MAX_NAME_LENGTH })}
          autoFocus
          onChange={(event) => setDraft(event.target.value)}
        />
        <TkButton size="sm" variant="primary" type="submit" loading={saving}>
          {t("backendChannels.edit.save")}
        </TkButton>
        <TkButton size="sm" variant="secondary" disabled={saving} onClick={() => setDraft(null)}>
          {t("backendChannels.edit.cancel")}
        </TkButton>
      </TkCluster>
    </form>
  );
}
