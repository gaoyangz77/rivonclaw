import { PlatformNote } from "../../../components/rules/PlatformNote.js";

const COVERED = ["identity", "language", "facts", "handoff", "offPlatform", "media"] as const;
const YOURS = ["policy", "handoffNotice", "tone", "shopFacts"] as const;

/**
 * What the platform already told the Customer Service AI, above the business prompt. The wording
 * follows the platform prompt, so it changes together with it.
 */
export function CsPlatformNote() {
  return <PlatformNote prefix="shopSettings.groups.csBusinessPrompt.platformNote" covered={COVERED} yours={YOURS} />;
}
