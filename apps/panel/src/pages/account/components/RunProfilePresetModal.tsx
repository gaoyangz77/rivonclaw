import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkChoiceSelect,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
} from "../../../components/design-system/index.js";
import type { RunProfile } from "../account-types.js";

interface RunProfilePresetModalProps {
  isOpen: boolean;
  profiles: RunProfile[];
  selectedPresetId: string;
  savingProfile: boolean;
  resolveSystemName: (name: string, isSystem: boolean) => string;
  surfaceNameById: Record<string, string>;
  onSelectedPresetIdChange: (id: string) => void;
  onCreateFromPreset: () => void;
  onClose: () => void;
}

export function RunProfilePresetModal({
  isOpen,
  profiles,
  selectedPresetId,
  savingProfile,
  resolveSystemName,
  surfaceNameById,
  onSelectedPresetIdChange,
  onCreateFromPreset,
  onClose,
}: RunProfilePresetModalProps) {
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
          options={profiles.map((p) => ({
            value: p.id,
            label: resolveSystemName(p.name, !p.userId),
            description: surfaceNameById[p.surfaceId] || p.surfaceId,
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
            loading={savingProfile}
          >
            {t("common.add")}
          </TkButton>
        }
      />
    </Modal>
  );
}
