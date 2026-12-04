import { trackEvent } from "../../../api/index.js";
import { useRuntimeStatus } from "../../../store/RuntimeStatusProvider.js";

/**
 * Appearance settings — accent color.
 *
 * Values are read reactively from runtimeStatus.appSettings (MST), so the
 * consuming component MUST be wrapped with observer() from mobx-react-lite
 * to re-render on SSE-driven changes. Mutations go through MST setter
 * actions which write through the host's settings (Desktop's settings
 * endpoint, or browser storage on the web host), and the change reaches the
 * store again so observers update.
 */
export function useAppearanceSettings() {
  const runtimeStatus = useRuntimeStatus();
  const accentColor = runtimeStatus.appSettings.panelAccent;

  function handleAccentColorChange(color: string) {
    runtimeStatus.appSettings.setPanelAccent(color).catch(() => {});
    trackEvent("settings.accent_color_changed", { color });
  }

  return {
    accentColor,
    handleAccentColorChange,
  };
}
