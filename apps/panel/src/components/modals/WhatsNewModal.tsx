import { useTranslation } from "react-i18next";
import { TkModal as Modal, TkModalBody, TkModalFooter } from "../design-system/Overlays.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import type { ChangelogEntry } from "../../api/index.js";
import { TkButton } from "../design-system/Primitives.js";

export function WhatsNewModal({
  isOpen,
  onClose,
  entries,
  currentVersion,
}: {
  isOpen: boolean;
  onClose: () => void;
  entries: ChangelogEntry[];
  currentVersion: string;
}) {
  const { i18n } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  const isZh = i18n.language === "zh";

  // Find the entry matching the current version
  const entry = entries.find((e) => e.version === currentVersion);
  const changes = entry ? (isZh ? entry.zh : entry.en) : [];

  function handleClose() {
    runtimeStatus.appSettings.setWhatsNewLastSeenVersion(currentVersion).catch(() => {});
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isZh ? "更新内容" : "What's New"}
      size="md"
      hideCloseButton
      padding="none"
    >
      <TkModalBody>
        {entry && (
          <>
            <div className="whats-new-version">
              v{entry.version} — {entry.date}
            </div>
            <ul className="whats-new-list">
              {changes.map((item, i) => (
                <li key={i} className="whats-new-item">
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}
      </TkModalBody>
      <TkModalFooter
        primary={
          <TkButton variant="primary" onClick={handleClose}>
            {isZh ? "知道了" : "Got it"}
          </TkButton>
        }
      />
    </Modal>
  );
}
