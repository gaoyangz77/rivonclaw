import { useTranslation } from "react-i18next";
import { TkSection, TkSwitch } from "../../../components/design-system/index.js";

interface SetupGuideSectionProps {
  /** Whether the setup guide's button and drawer are shown (they are hidden once dismissed). */
  guideShown: boolean;
  handleToggleSetupGuide: (shown: boolean) => void;
}

export function SetupGuideSection({ guideShown, handleToggleSetupGuide }: SetupGuideSectionProps) {
  const { t } = useTranslation();

  return (
    <TkSection
      className="tk-settings-section settings-section-setup-guide"
      data-tutorial-id="settings-setup-guide"
      headingLevel={2}
      title={t("settings.setupGuide.title")}
      variant="framed"
    >
      <TkSwitch
        label={t("settings.setupGuide.toggle")}
        description={t("settings.setupGuide.hint")}
        checked={guideShown}
        onChange={handleToggleSetupGuide}
      />
    </TkSection>
  );
}
