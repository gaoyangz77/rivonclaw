import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { useAppSettingsToggles } from "../hooks/useAppSettingsToggles.js";
import { useAppearanceSettings } from "../hooks/useAppearanceSettings.js";
import { useDoctorRunner } from "../hooks/useDoctorRunner.js";
import { useLogUpload } from "../hooks/useLogUpload.js";
import { useOpenClawStateDir } from "../hooks/useOpenClawStateDir.js";
import { AppSettingsSection } from "./AppSettingsSection.js";
import { AutoLaunchSection } from "./AutoLaunchSection.js";
import { DependenciesSection } from "./DependenciesSection.js";
import { DiagnosticsSection } from "./DiagnosticsSection.js";
import { StateDirectorySection } from "./StateDirectorySection.js";
import { TelemetrySection } from "./TelemetrySection.js";
import { TutorialSection } from "./TutorialSection.js";

interface DesktopSettingsSectionsProps {
  toggles: ReturnType<typeof useAppSettingsToggles>;
}

/**
 * The sections whose state Desktop holds (appearance, auto-launch, data directory, telemetry,
 * dependencies, diagnostics). Their hooks call Desktop when they mount, so the page mounts this
 * component only on a host with `desktopSettings`.
 */
export const DesktopSettingsSections = observer(function DesktopSettingsSections({
  toggles,
}: DesktopSettingsSectionsProps) {
  const appearance = useAppearanceSettings();
  const stateDir = useOpenClawStateDir();
  const doctor = useDoctorRunner();
  const logUpload = useLogUpload();
  const entityStore = useEntityStore();

  return (
    <>
      <AppSettingsSection
        accentColor={appearance.accentColor}
        privacyMode={toggles.privacyMode}
        saving={toggles.saving}
        settingsReady={toggles.settingsReady}
        handleAccentColorChange={appearance.handleAccentColorChange}
        handleTogglePrivacyMode={toggles.handleTogglePrivacyMode}
      />

      <TutorialSection
        tutorialEnabled={appearance.tutorialEnabled}
        handleToggleTutorial={appearance.handleToggleTutorial}
      />

      <AutoLaunchSection
        autoLaunchEnabled={toggles.autoLaunchEnabled}
        saving={toggles.saving}
        settingsReady={toggles.settingsReady}
        handleToggleAutoLaunch={toggles.handleToggleAutoLaunch}
      />

      {stateDir.dataDirInfo && (
        <StateDirectorySection
          dataDirInfo={stateDir.dataDirInfo}
          dataDirRestartNeeded={stateDir.dataDirRestartNeeded}
          saving={stateDir.saving}
          isLoggedIn={entityStore.currentUser !== null}
          uploading={logUpload.uploading}
          handleChangeDataDir={stateDir.handleChangeDataDir}
          handleResetDataDir={stateDir.handleResetDataDir}
          handleUpload={logUpload.handleUpload}
        />
      )}

      <TelemetrySection
        telemetryEnabled={toggles.telemetryEnabled}
        saving={toggles.saving}
        settingsReady={toggles.settingsReady}
        handleToggleTelemetry={toggles.handleToggleTelemetry}
      />

      <DependenciesSection
        depsInstalling={doctor.depsInstalling}
        handleInstallDeps={doctor.handleInstallDeps}
      />

      <DiagnosticsSection
        doctorStatus={doctor.doctorStatus}
        doctorOutput={doctor.doctorOutput}
        doctorExitCode={doctor.doctorExitCode}
        doctorOutputRef={doctor.doctorOutputRef}
        runDoctor={doctor.runDoctor}
      />
    </>
  );
});
