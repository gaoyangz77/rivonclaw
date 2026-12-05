import { useTranslation } from "react-i18next";
import type { Surface, RunProfile } from "../account-types.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkItemList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";

interface SurfacesSectionProps {
  surfaces: Surface[];
  profiles: RunProfile[];
  surfaceError: string | null;
  resolveSystemName: (name: string, isSystem: boolean) => string;
  toolDisplayLabel: (toolId: string) => string;
  refreshingTools: boolean;
  onRefreshTools: () => void;
  onCreateSurface: () => void;
  onEditSurface: (s: Surface) => void;
  onDeleteSurface: (id: string) => void;
  onOpenPreset: () => void;
}

export function SurfacesSection({
  surfaces,
  profiles,
  surfaceError,
  resolveSystemName,
  toolDisplayLabel,
  refreshingTools,
  onRefreshTools,
  onCreateSurface,
  onEditSurface,
  onDeleteSurface,
  onOpenPreset,
}: SurfacesSectionProps) {
  const { t } = useTranslation();

  return (
    <>
      {surfaceError && <TkAlert tone="danger">{surfaceError}</TkAlert>}
      <TkPanel as="section" padding="none" clip data-tutorial-id="account-surfaces">
        <TkPanelHeader
          title={t("surfaces.surfacesTitle")}
          description={t("surfaces.description")}
          actions={
            <TkCluster data-tutorial-id="account-surface-actions">
              <TkButton variant="secondary" onClick={onRefreshTools} disabled={refreshingTools}>
                {refreshingTools ? t("common.loading") : t("surfaces.refreshTools")}
              </TkButton>
              {surfaces.length > 0 && (
                <TkButton variant="secondary" onClick={onOpenPreset}>
                  {t("surfaces.createFromPreset")}
                </TkButton>
              )}
              <TkButton variant="primary" onClick={onCreateSurface}>
                {t("surfaces.createSurface")}
              </TkButton>
            </TkCluster>
          }
        />
        <TkPanelBody>
          {surfaces.length === 0 ? (
            <TkEmptyState title={t("surfaces.noSurfaces")} />
          ) : (
            <TkItemList divided data-tutorial-id="account-surface-list">
              {surfaces.map((s) => {
                const isSystem = !s.userId;
                const isDefault = isSystem && s.id === "Default";
                const profileCount = profiles.filter((p) => p.surfaceId === s.id).length;
                const showsTools = !isDefault && s.allowedToolIds.length > 0;
                return (
                  <AccountListRow
                    key={s.id}
                    name={resolveSystemName(s.name, isSystem)}
                    badges={
                      <>
                        {isSystem && <TkBadge tone="accent">{t("surfaces.system")}</TkBadge>}
                        {isDefault && <TkBadge>{t("surfaces.unrestricted")}</TkBadge>}
                      </>
                    }
                    meta={[
                      profileCount > 0
                        ? `${profileCount} ${t("surfaces.runProfilesTitle").toLowerCase()}`
                        : "",
                      showsTools ? t("surfaces.toolCount", { count: s.allowedToolIds.length }) : "",
                    ]}
                    chips={
                      showsTools
                        ? s.allowedToolIds.map((toolId) => ({
                            key: toolId,
                            label: toolDisplayLabel(toolId),
                          }))
                        : undefined
                    }
                    actions={
                      isSystem ? null : (
                        <>
                          <TkButton variant="secondary" size="sm" onClick={() => onEditSurface(s)}>
                            {t("surfaces.editSurface")}
                          </TkButton>
                          <TkButton
                            variant="danger"
                            size="sm"
                            onClick={() => onDeleteSurface(s.id)}
                          >
                            {t("surfaces.deleteSurface")}
                          </TkButton>
                        </>
                      )
                    }
                  />
                );
              })}
            </TkItemList>
          )}
        </TkPanelBody>
      </TkPanel>
    </>
  );
}
