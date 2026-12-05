import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkChoiceSelect,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
} from "../../../components/design-system/index.js";
import type { Surface } from "../account-types.js";

interface SurfacePresetModalProps {
  isOpen: boolean;
  surfaces: Surface[];
  selectedPresetId: string;
  savingSurface: boolean;
  resolveSystemName: (name: string, isSystem: boolean) => string;
  onSelectedPresetIdChange: (id: string) => void;
  onCreateFromPreset: () => void;
  onClose: () => void;
}

export function SurfacePresetModal({
  isOpen,
  surfaces,
  selectedPresetId,
  savingSurface,
  resolveSystemName,
  onSelectedPresetIdChange,
  onCreateFromPreset,
  onClose,
}: SurfacePresetModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("surfaces.createFromPreset")}
      hideHeader
      padding="none"
      size="md"
    >
      <TkModalHeader title={t("surfaces.createFromPreset")} />
      <TkModalBody>
        <TkChoiceSelect
          width="md"
          label={t("surfaces.presetLabel")}
          value={selectedPresetId}
          onChange={onSelectedPresetIdChange}
          placeholder={t("surfaces.selectPreset")}
          options={surfaces.map((s) => ({
            value: s.id,
            label: resolveSystemName(s.name, !s.userId),
          }))}
        />
      </TkModalBody>

      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            onClick={onCreateFromPreset}
            disabled={!selectedPresetId}
            loading={savingSurface}
          >
            {t("common.add")}
          </TkButton>
        }
      />
    </Modal>
  );
}
