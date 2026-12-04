import { TkFormStack } from "../../components/design-system/index.js";
import { SettingGroupSection } from "../../components/rules/SettingGroupSection.js";
import {
  registerSettingGroup,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import {
  affiliateDecisionThresholdsGroup,
  affiliateSampleReviewInstructionsGroup,
} from "./affiliate-setting-groups.js";

/**
 * The pane of 样品审核 (ADR-143): what the shop requires of a sample application, with what the
 * system understood from it, and below it the minimum expected sales. The two are separate
 * setting groups with their own account setting and exception shops, so each keeps its own
 * storage and API; only the first has a row in the list.
 */
function SampleReviewSection() {
  return (
    <TkFormStack>
      <SettingGroupSection descriptor={affiliateSampleReviewInstructionsGroup} />
      <SettingGroupSection descriptor={affiliateDecisionThresholdsGroup} />
    </TkFormStack>
  );
}

export const AFFILIATE_SAMPLE_REVIEW_REGISTRATION: SettingGroupRegistration = {
  ...registerSettingGroup(affiliateSampleReviewInstructionsGroup),
  Section: SampleReviewSection,
};
