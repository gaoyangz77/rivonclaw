import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkChoiceSelect,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
} from "../../../components/design-system/index.js";
import { ToolMultiSelect } from "../../../components/inputs/ToolMultiSelect.js";
import type { Surface } from "../account-types.js";

interface RunProfileFormModalProps {
  isOpen: boolean;
  editingProfileId: string | null;
  profileName: string;
  profileToolIds: Set<string>;
  profileSurfaceId: string;
  savingProfile: boolean;
  surfaces: Surface[];
  resolveSystemName: (name: string, isSystem: boolean) => string;
  onNameChange: (name: string) => void;
  onToolIdsChange: (toolIds: Set<string>) => void;
  onSurfaceIdChange: (surfaceId: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function RunProfileFormModal({
  isOpen,
  editingProfileId,
  profileName,
  profileToolIds,
  profileSurfaceId,
  savingProfile,
  surfaces,
  resolveSystemName,
  onNameChange,
  onToolIdsChange,
  onSurfaceIdChange,
  onSave,
  onClose,
}: RunProfileFormModalProps) {
  const { t } = useTranslation();

  const title = editingProfileId ? t("surfaces.editRunProfile") : t("surfaces.createRunProfile");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} hideHeader padding="none" size="lg">
      <TkModalHeader title={title} />
      <TkModalBody scroll>
        <TkFormStack>
          {!editingProfileId && (
            <TkChoiceSelect
              width="md"
              label={t("surfaces.surfacesTitle")}
              value={profileSurfaceId}
              onChange={onSurfaceIdChange}
              options={surfaces.map((s) => ({
                value: s.id,
                label: resolveSystemName(s.name, !s.userId),
              }))}
            />
          )}
          <TkField
            width="md"
            label={t("surfaces.profileName")}
            value={profileName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("surfaces.profileNamePlaceholder")}
          />
          <TkFormGroup
            title={t("surfaces.selectedToolIds")}
            description={t("surfaces.selectedToolIdsHint")}
          >
            <ToolMultiSelect
              selected={profileToolIds}
              onChange={onToolIdsChange}
              allowedToolIds={surfaces.find((s) => s.id === profileSurfaceId)?.allowedToolIds}
            />
          </TkFormGroup>
        </TkFormStack>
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
            onClick={onSave}
            disabled={!profileName.trim() || !profileSurfaceId}
            loading={savingProfile}
          >
            {t("common.save")}
          </TkButton>
        }
      />
    </Modal>
  );
}
