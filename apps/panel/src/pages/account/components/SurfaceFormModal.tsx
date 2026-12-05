import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
} from "../../../components/design-system/index.js";
import { ToolMultiSelect } from "../../../components/inputs/ToolMultiSelect.js";
import type { RunProfile } from "../account-types.js";

interface SurfaceFormModalProps {
  isOpen: boolean;
  editingSurfaceId: string | null;
  surfaceName: string;
  surfaceDescription: string;
  surfaceToolIds: Set<string>;
  savingSurface: boolean;
  profiles: RunProfile[];
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onToolIdsChange: (toolIds: Set<string>) => void;
  onSave: () => void;
  onClose: () => void;
}

export function SurfaceFormModal({
  isOpen,
  editingSurfaceId,
  surfaceName,
  surfaceDescription,
  surfaceToolIds,
  savingSurface,
  profiles,
  onNameChange,
  onDescriptionChange,
  onToolIdsChange,
  onSave,
  onClose,
}: SurfaceFormModalProps) {
  const { t } = useTranslation();

  const title = editingSurfaceId ? t("surfaces.editSurface") : t("surfaces.createSurface");
  const affectedProfiles = editingSurfaceId
    ? profiles
        .filter((p) => p.surfaceId === editingSurfaceId)
        .filter((p) =>
          p.selectedToolIds.some((tid) => surfaceToolIds.size > 0 && !surfaceToolIds.has(tid)),
        )
    : [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} hideHeader padding="none" size="lg">
      <TkModalHeader title={title} />
      <TkModalBody scroll>
        <TkFormStack>
          <TkField
            width="md"
            label={t("surfaces.name")}
            value={surfaceName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder={t("surfaces.namePlaceholder")}
          />
          <TkField
            width="lg"
            label={t("surfaces.descriptionLabel")}
            value={surfaceDescription}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={t("surfaces.descriptionPlaceholder")}
          />
          <TkFormGroup
            title={t("surfaces.allowedToolIds")}
            description={t("surfaces.allowedToolIdsHint")}
          >
            <ToolMultiSelect selected={surfaceToolIds} onChange={onToolIdsChange} />
          </TkFormGroup>
          {affectedProfiles.length > 0 && (
            <TkAlert tone="warning">
              {t("surfaces.surfaceNarrowWarning", { count: affectedProfiles.length })}
              <ul>
                {affectedProfiles.map((p) => (
                  <li key={p.id}>{p.name}</li>
                ))}
              </ul>
            </TkAlert>
          )}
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
            disabled={!surfaceName.trim()}
            loading={savingSurface}
          >
            {t("common.save")}
          </TkButton>
        }
      />
    </Modal>
  );
}
