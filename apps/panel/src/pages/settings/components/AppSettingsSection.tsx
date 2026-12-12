import { useTranslation } from "react-i18next";
import {
  TkSection,
  TkStack,
  TkSwatchPicker,
  TkSwitch,
  type TkSwatchOption,
} from "../../../components/design-system/index.js";

interface AppSettingsSectionProps {
  accentColor: string;
  privacyMode: boolean;
  saving: boolean;
  settingsReady: boolean;
  handleAccentColorChange: (color: string) => void;
  handleTogglePrivacyMode: (enabled: boolean) => void;
}

const ACCENT_COLORS = [
  ["blue", "accentBlue"],
  ["orange", "accentOrange"],
  ["emerald", "accentEmerald"],
  ["rose", "accentRose"],
  ["violet", "accentViolet"],
  ["gold", "accentGold"],
  ["crimson", "accentCrimson"],
  ["tiffany", "accentTiffany"],
  ["gray", "accentGray"],
] as const;

export function AppSettingsSection({
  accentColor,
  privacyMode,
  saving,
  settingsReady,
  handleAccentColorChange,
  handleTogglePrivacyMode,
}: AppSettingsSectionProps) {
  const { t } = useTranslation();
  const accentOptions: TkSwatchOption[] = ACCENT_COLORS.map(([tone, labelKey]) => ({
    value: tone,
    tone,
    label: t(`settings.app.${labelKey}`),
  }));

  return (
    <TkSection
      className="settings-section-app"
      data-tutorial-id="settings-app"
      headingLevel={2}
      title={t("settings.app.title")}
      variant="framed"
    >
      <TkStack divided>
        <div className="settings-field">
          <span className="tk-v1-label">{t("settings.app.accentColor")}</span>
          <TkSwatchPicker
            label={t("settings.app.accentColor")}
            options={accentOptions}
            value={accentColor}
            onChange={handleAccentColorChange}
          />
        </div>

        <TkSwitch
          label={t("settings.app.privacyMode")}
          description={t("settings.app.privacyModeHint")}
          checked={privacyMode}
          onChange={handleTogglePrivacyMode}
          disabled={saving || !settingsReady}
        />
      </TkStack>
    </TkSection>
  );
}
