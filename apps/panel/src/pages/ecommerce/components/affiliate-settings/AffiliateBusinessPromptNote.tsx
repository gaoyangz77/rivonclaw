import { useTranslation } from "react-i18next";
import { PlatformNote } from "../../../../components/rules/PlatformNote.js";
import { UsedForStrip } from "../../../../components/rules/UsedForStrip.js";
import { TkFormStack } from "../../../../components/design-system/index.js";

const STEM = "shopSettings.groups.affiliateBusinessPrompt";
const COVERED = ["channel", "approval", "handoff", "optOut", "bd"] as const;
const YOURS = ["tone", "answers", "limits"] as const;

/**
 * Above "Reply to creators": where its text is read, and what the platform already told the AI
 * (the five points follow the Affiliate prompt the backend builds, so they change together with it).
 */
export function AffiliateBusinessPromptNote() {
  const { t } = useTranslation();
  return (
    <TkFormStack gap="sm">
      <UsedForStrip
        items={[
          { used: true, text: t(`${STEM}.usedFor.replies`) },
          { used: false, text: t(`${STEM}.usedFor.sampleReview`) },
          { used: false, text: t(`${STEM}.usedFor.campaignInvitations`) },
        ]}
      />
      <PlatformNote prefix={`${STEM}.platformNote`} covered={COVERED} yours={YOURS} />
    </TkFormStack>
  );
}
