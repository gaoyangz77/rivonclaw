import { useTranslation } from "react-i18next";
import {
  TkConfirmDialog,
  TkPageFrame,
  TkPageHeader,
} from "../../components/design-system/index.js";
import { observer } from "mobx-react-lite";
import { hostSupports } from "../../host/index.js";
import { useAppSettingsToggles } from "./hooks/useAppSettingsToggles.js";
import { AgentSettingsSection } from "./components/AgentSettingsSection.js";
import { ChatSettingsSection } from "./components/ChatSettingsSection.js";
import { DesktopSettingsSections } from "./components/DesktopSettingsSections.js";
import "./SettingsPage.css";

/**
 * Settings. The chat display preferences go through the host adapter, so both hosts show them;
 * every other section is held by Desktop and renders only there (`desktopSettings`).
 */
export const SettingsPage = observer(function SettingsPage() {
  const { t } = useTranslation();
  const toggles = useAppSettingsToggles();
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
