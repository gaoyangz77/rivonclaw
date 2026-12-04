import { useId, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TkAlert, TkButton } from "../design-system/index.js";

interface PlatformNoteProps {
  /** Translation stem: `<prefix>.title`, `.coveredTitle`, `.yoursTitle`, `.covered.<key>` and `.yours.<key>`. */
  prefix: string;
  /** What the platform already instructs the AI, as keys under `<prefix>.covered`. */
  covered: readonly string[];
  /** What is left for the seller to write, as keys under `<prefix>.yours`. */
  yours: readonly string[];
}

/**
 * Tells the seller what the platform already told the AI, so the text they write holds only the
 * shop-specific part. Collapsed until the seller asks for it; the wording follows the platform's
 * own instructions, so it changes together with them. Shared by every rules page that has one.
 */
export function PlatformNote({ prefix, covered, yours }: PlatformNoteProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const Chevron = open ? ChevronDown : ChevronRight;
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
              {covered.map((key) => (
                <li key={key}>{t(`${prefix}.covered.${key}`)}</li>
              ))}
            </ul>
            <p>
              <strong>{t(`${prefix}.yoursTitle`)}</strong>
            </p>
            <ul>
              {yours.map((key) => (
                <li key={key}>{t(`${prefix}.yours.${key}`)}</li>
              ))}
            </ul>
          </TkAlert>
        )}
      </div>
    </div>
  );
}
