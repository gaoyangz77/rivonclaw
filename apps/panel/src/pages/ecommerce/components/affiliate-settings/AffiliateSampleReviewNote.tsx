import { useTranslation } from "react-i18next";
import { UsedForStrip } from "../../../../components/rules/UsedForStrip.js";

const STEM = "shopSettings.groups.affiliateSampleReviewInstructions";

/** Above "Sample review": the text is read when a creator applies for a sample, and nowhere else. */
export function AffiliateSampleReviewNote() {
  const { t } = useTranslation();
  return (
    <UsedForStrip
      items={[
        { used: true, text: t(`${STEM}.usedFor.applications`) },
        { used: false, text: t(`${STEM}.usedFor.replies`) },
        { used: false, text: t(`${STEM}.usedFor.campaigns`) },
      ]}
    />
  );
}
