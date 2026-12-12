import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkMenu } from "./design-system/index.js";
import { usePanelTheme, THEME_PREFERENCES, type ThemePreference } from "../hooks/usePanelTheme.js";
import { MonitorIcon, SunIcon, MoonIcon } from "./icons.js";
import type { IconProps } from "./icons.js";

export const THEME_ICON: Record<ThemePreference, (props: IconProps) => React.JSX.Element> = {
  system: MonitorIcon,
  light: SunIcon,
  dark: MoonIcon,
};

export const ThemeToggle = observer(function ThemeToggle() {
  const { t } = useTranslation();
  const { preference: themePreference, choose } = usePanelTheme();
  const TriggerIcon = THEME_ICON[themePreference];

  return (
    <TkMenu
      label={t("common.themeControl")}
      triggerLabel={t("common.themeControl")}
      triggerIcon={<TriggerIcon />}
      triggerVariant="ghost"
      placement="top-start"
      items={THEME_PREFERENCES.map((mode) => {
        const Icon = THEME_ICON[mode];
        return {
          id: mode,
          label: t(`theme.${mode}`),
          leadingIcon: <Icon />,
          selected: themePreference === mode,
          onSelect: () => choose(mode),
        };
      })}
    />
  );
});
