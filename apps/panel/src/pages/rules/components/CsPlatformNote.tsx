import { useId, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TkAlert, TkButton } from "../../../components/design-system/index.js";

const COVERED = ["identity", "language", "facts", "handoff", "offPlatform", "media"] as const;
const YOURS = ["policy", "handoffNotice", "tone", "shopFacts"] as const;

/**
 * Tells the seller what the platform already told the Customer Service AI, so the business prompt
 * holds only the shop-specific part. Collapsed until the seller asks for it; the wording follows
 * the platform prompt, so it changes together with it.
 */
export function CsPlatformNote() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Chevron = open ? ChevronDown : ChevronRight;
  const prefix = "shopSettings.groups.csBusinessPrompt.platformNote";
  return (
    <div>
      <TkButton
        variant="ghost"
        size="sm"
        aria-expanded={open}
        aria-controls={panelId}
        leadingIcon={<Chevron size={14} aria-hidden="true" />}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        {t(`${prefix}.title`)}
      </TkButton>
      <div id={panelId} hidden={!open}>
        {open && (
          <TkAlert tone="info">
            <p>
              <strong>{t(`${prefix}.coveredTitle`)}</strong>
            </p>
            <ul>
              {COVERED.map((key) => (
                <li key={key}>{t(`${prefix}.covered.${key}`)}</li>
              ))}
            </ul>
            <p>
              <strong>{t(`${prefix}.yoursTitle`)}</strong>
            </p>
            <ul>
              {YOURS.map((key) => (
                <li key={key}>{t(`${prefix}.yours.${key}`)}</li>
              ))}
            </ul>
          </TkAlert>
        )}
      </div>
    </div>
  );
}
