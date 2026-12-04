import { useTranslation } from "react-i18next";
import {
  TkConfirmDialog,
  TkPageFrame,
  TkPageHeader,
} from "../../components/design-system/index.js";
import { observer } from "mobx-react-lite";
import { hostSupports } from "../../host/index.js";
import { useAppSettingsToggles } from "./hooks/useAppSettingsToggles.js";
import { useAppearanceSettings } from "./hooks/useAppearanceSettings.js";
import { useSetupGuideSetting } from "./hooks/useSetupGuideSetting.js";
import { AgentSettingsSection } from "./components/AgentSettingsSection.js";
import { AppSettingsSection } from "./components/AppSettingsSection.js";
import { ChatSettingsSection } from "./components/ChatSettingsSection.js";
import { DesktopSettingsSections } from "./components/DesktopSettingsSections.js";
import { SetupGuideSection } from "./components/SetupGuideSection.js";
import "./SettingsPage.css";

/**
 * Settings. What the Panel itself reads and the host can store shows on both hosts: the chat
 * display preferences, the appearance (accent colour, privacy mode) and the setup guide switch. The
 * sections held by Desktop (agent and browser mode, auto-launch, data directory, telemetry,
 * dependencies, diagnostics) render only there (`desktopSettings`).
 */
export const SettingsPage = observer(function SettingsPage() {
  const { t } = useTranslation();
  const toggles = useAppSettingsToggles();
  const appearance = useAppearanceSettings();
  const setupGuide = useSetupGuideSetting();
  const desktop = hostSupports("desktopSettings");

  return (
    <TkPageFrame className="tk-v1-settings-page" data-tutorial-id="settings-page">
      <TkPageHeader
        className="tk-settings-page-header"
        title={t("settings.title")}
        description={t("settings.description")}
      />

      <div className="tk-settings-stack">
        {desktop && (
          <AgentSettingsSection
            saving={toggles.saving}
            settingsReady={toggles.settingsReady}
            browserMode={toggles.browserMode}
            handleBrowserModeChange={toggles.handleBrowserModeChange}
          />
        )}

        <ChatSettingsSection
          showAgentEvents={toggles.showAgentEvents}
          preserveToolEvents={toggles.preserveToolEvents}
          collapseMessages={toggles.collapseMessages}
          collapseMessagesSupported={hostSupports("localGateway")}
          saving={toggles.saving}
          settingsReady={toggles.settingsReady}
          handleToggleShowAgentEvents={toggles.handleToggleShowAgentEvents}
          handleTogglePreserveToolEvents={toggles.handleTogglePreserveToolEvents}
          handleToggleCollapseMessages={toggles.handleToggleCollapseMessages}
        />

        <AppSettingsSection
          accentColor={appearance.accentColor}
          privacyMode={toggles.privacyMode}
          saving={toggles.saving}
          settingsReady={toggles.settingsReady}
          handleAccentColorChange={appearance.handleAccentColorChange}
          handleTogglePrivacyMode={toggles.handleTogglePrivacyMode}
        />

        {setupGuide.available && (
          <SetupGuideSection
            guideShown={setupGuide.guideShown}
            handleToggleSetupGuide={setupGuide.handleToggleSetupGuide}
          />
        )}

        {desktop && <DesktopSettingsSections toggles={toggles} />}
      </div>

      <TkConfirmDialog
        isOpen={toggles.cdpConfirmOpen}
        onConfirm={() => {
          toggles.setCdpConfirmOpen(false);
          toggles.applyBrowserMode("cdp");
        }}
        onCancel={() => toggles.setCdpConfirmOpen(false)}
        title={t("settings.browser.cdpConfirmTitle")}
        message={t("settings.browser.cdpConfirm")}
        confirmLabel={t("settings.browser.cdpConfirmOk")}
        cancelLabel={t("common.cancel")}
        confirmVariant="primary"
      />
    </TkPageFrame>
  );
});
