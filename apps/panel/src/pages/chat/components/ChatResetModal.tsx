import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../../components/design-system/index.js";

export interface ChatResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ChatResetModal({ isOpen, onClose, onConfirm }: ChatResetModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("chat.resetCommand")}
      size="sm"
      padding="none"
    >
      <TkModalBody>
        <p>{t("chat.resetConfirm")}</p>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="danger" onClick={onConfirm}>
            {t("chat.resetCommand")}
          </TkButton>
        }
      />
    </Modal>
  );
}
