import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkSelect,
} from "../../../components/design-system/index.js";
import { LANGUAGE_META } from "../../../i18n/meta.js";
import { accountTimeZoneOptions } from "../../../lib/account-time-zones.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/** What the backend uses for an account that never set the value. */
const DEFAULT_LOCALE = GQL.AppLocale.En;
const DEFAULT_TIME_ZONE = GQL.SupportedTimezone.Utc;

/** Each AI language by its own native name; `AppLocale` is the upper-cased Panel language code. */
const LOCALE_CHOICES = Object.values(GQL.AppLocale).map((value) => ({
  value,
  label: LANGUAGE_META.find((option) => option.code === value.toLowerCase())?.label ?? value,
}));
const TIME_ZONE_CHOICES = accountTimeZoneOptions();

function isAppLocale(value: string): value is GQL.AppLocale {
  return (Object.values(GQL.AppLocale) as string[]).includes(value);
}

function isTimeZone(value: string): value is GQL.SupportedTimezone {
  return (Object.values(GQL.SupportedTimezone) as string[]).includes(value);
}

/**
 * The language the AI writes in and the working time zone of the account. Both are account values
 * (members read the owner's) and are independent of the Panel's own display language.
 *
 * The inputs are drafts: `null` means "not edited", so the field shows the stored value, which keeps
 * following the store until the owner touches it. A draft equal to the stored value is not a change. The stored values and the owner flag are read from
 * the store on every render; save re-reads the current user instead of keeping a node.
 */
export const AccountPreferencesSection = observer(function AccountPreferencesSection() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const [localeDraft, setLocaleDraft] = useState<string | null>(null);
  const [timeZoneDraft, setTimeZoneDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  if (!user) return null;

  const isOwner = user.isOwner;
  const storedLocale = user.locale;
  const storedTimeZone = user.timeZone;
  const shownLocale = localeDraft ?? storedLocale ?? DEFAULT_LOCALE;
  const shownTimeZone = timeZoneDraft ?? storedTimeZone ?? DEFAULT_TIME_ZONE;
  const localeChanged = localeDraft !== null && localeDraft !== storedLocale;
  const timeZoneChanged = timeZoneDraft !== null && timeZoneDraft !== storedTimeZone;
  const notSet = storedLocale === null || storedTimeZone === null;

  function edit(update: () => void) {
    setSaved(false);
    setSaveError(null);
    update();
  }

  async function save() {
    const preferences: { locale?: GQL.AppLocale; timeZone?: GQL.SupportedTimezone } = {};
    if (localeChanged && localeDraft !== null && isAppLocale(localeDraft)) {
      preferences.locale = localeDraft;
    }
    if (timeZoneChanged && timeZoneDraft !== null && isTimeZone(timeZoneDraft)) {
      preferences.timeZone = timeZoneDraft;
    }
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await entityStore.currentUser!.setAccountPreferences(preferences);
      // Drafts stay: until the host's feed delivers the saved user, the fields keep showing what was saved.
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error));
    } finally {
      setSaving(false);
    }
  }

  const localeLabel = (value: string) =>
    LOCALE_CHOICES.find((choice) => choice.value === value)?.label ?? value;
  const timeZoneLabel = (value: string) =>
    TIME_ZONE_CHOICES.find((choice) => choice.value === value)?.label ?? value;

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      className="section-card"
      data-tutorial-id="account-preferences"
    >
      <TkPanelHeader
        title={t("accountPreferences.title")}
        description={t("accountPreferences.description")}
      />
      <TkPanelBody>
        <TkFormStack>
          <TkSelect
            width="md"
            label={t("accountPreferences.localeLabel")}
            hint={t("accountPreferences.localeHint")}
            value={shownLocale}
            disabled={!isOwner || saving}
            onChange={(event) => edit(() => setLocaleDraft(event.target.value))}
          >
            {LOCALE_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </TkSelect>
          <TkChoiceSelect
            width="lg"
            label={t("accountPreferences.timeZoneLabel")}
            hint={t("accountPreferences.timeZoneHint")}
            value={shownTimeZone}
            options={TIME_ZONE_CHOICES}
            searchable
            searchPlaceholder={t("accountPreferences.timeZoneSearch")}
            disabled={!isOwner || saving}
            onChange={(value) => edit(() => setTimeZoneDraft(value))}
          />
          {notSet && (
            <p className="form-hint">
              {t("accountPreferences.notSetNotice", {
                locale: localeLabel(DEFAULT_LOCALE),
                timeZone: timeZoneLabel(DEFAULT_TIME_ZONE),
              })}
            </p>
          )}
          {!isOwner && <p className="form-hint">{t("accountPreferences.ownerOnly")}</p>}
          {saveError && (
            <TkAlert tone="danger">
              {t("accountPreferences.saveFailed", { message: saveError })}
            </TkAlert>
          )}
          {saved && <TkAlert tone="success">{t("accountPreferences.saved")}</TkAlert>}
        </TkFormStack>
      </TkPanelBody>
      {isOwner && (
        <TkPanelFooter align="end">
          <TkButton
            variant="primary"
            loading={saving}
            disabled={!localeChanged && !timeZoneChanged}
            onClick={() => void save()}
          >
            {t("accountPreferences.save")}
          </TkButton>
        </TkPanelFooter>
      )}
    </TkPanel>
  );
});
