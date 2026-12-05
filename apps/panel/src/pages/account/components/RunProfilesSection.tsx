import { useTranslation } from "react-i18next";
import type { Surface, RunProfile } from "../account-types.js";
import { staffRunProfileChoices } from "../../../lib/run-profile-selection.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkEmptyState,
  TkFormStack,
  TkItemList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";

interface RunProfilesSectionProps {
  profiles: RunProfile[];
  surfaces: Surface[];
  profileError: string | null;
  defaultRunProfileId: string | null | undefined;
  resolveSystemName: (name: string, isSystem: boolean) => string;
  toolDisplayLabel: (toolId: string) => string;
  surfaceNameById: Record<string, string>;
  savingDefault: boolean;
  defaultProfileError: string | null;
  onDefaultProfileChange: (profileId: string) => void;
  onCreateProfile: () => void;
  onOpenPreset: () => void;
  onEditProfile: (p: RunProfile) => void;
  onDeleteProfile: (id: string) => void;
}

export function RunProfilesSection({
  profiles,
  surfaces,
  profileError,
  defaultRunProfileId,
  resolveSystemName,
  toolDisplayLabel,
  surfaceNameById,
  savingDefault,
  defaultProfileError,
  onDefaultProfileChange,
  onCreateProfile,
  onOpenPreset,
  onEditProfile,
  onDeleteProfile,
}: RunProfilesSectionProps) {
  const { t } = useTranslation();

  return (
    <>
      {profileError && <TkAlert tone="danger">{profileError}</TkAlert>}
      <TkPanel as="section" padding="none" clip data-tutorial-id="account-profiles">
        <TkPanelHeader
          title={t("surfaces.runProfilesTitle")}
          description={t("account.runProfilesDesc")}
          actions={
            <>
              <TkButton variant="secondary" onClick={onOpenPreset} disabled={profiles.length === 0}>
                {t("surfaces.createFromPreset")}
              </TkButton>
              <TkButton
                variant="primary"
                onClick={onCreateProfile}
                disabled={surfaces.length === 0}
              >
                {t("surfaces.createRunProfile")}
              </TkButton>
            </>
          }
        />
        <TkPanelBody>
          {profiles.length === 0 ? (
            <TkEmptyState title={t("surfaces.noRunProfiles")} />
          ) : (
            <TkFormStack>
              <TkFormStack data-tutorial-id="account-default-profile">
                {defaultProfileError && <TkAlert tone="danger">{defaultProfileError}</TkAlert>}
                <TkChoiceSelect
                  width="md"
                  label={t("account.defaultRunProfile")}
                  hint={t("account.defaultRunProfileHint")}
                  value={defaultRunProfileId ?? ""}
                  onChange={onDefaultProfileChange}
                  disabled={savingDefault}
                  options={[
                    { value: "", label: t("account.noDefault") },
                    ...staffRunProfileChoices(profiles, defaultRunProfileId).map(
                      ({ profile: p, selectable }) => ({
                        value: p.id,
                        label: resolveSystemName(p.name, !p.userId),
                        description: selectable
                          ? surfaceNameById[p.surfaceId] || p.surfaceId
                          : t("runProfileSelector.restrictedHint"),
                        ...(selectable
                          ? {}
                          : {
                              badge: t("runProfileSelector.restrictedBadge"),
                              badgeTone: "warning" as const,
                            }),
                      }),
                    ),
                  ]}
                />
              </TkFormStack>
              <TkItemList divided>
                {profiles.map((p) => {
                  const isSystem = !p.userId;
                  const parentSurface = surfaces.find((s) => s.id === p.surfaceId);
                  const restricted = parentSurface && parentSurface.allowedToolIds.length > 0;
                  const allowedSet = restricted ? new Set(parentSurface.allowedToolIds) : null;
                  return (
                    <AccountListRow
                      key={p.id}
                      name={resolveSystemName(p.name, isSystem)}
                      badges={
                        isSystem ? <TkBadge tone="accent">{t("surfaces.system")}</TkBadge> : null
                      }
                      meta={[
                        surfaceNameById[p.surfaceId] || p.surfaceId,
                        t("surfaces.toolCount", { count: p.selectedToolIds.length }),
                      ]}
                      chips={p.selectedToolIds.map((toolId) => {
                        const outOfScope = Boolean(allowedSet && !allowedSet.has(toolId));
                        return {
                          key: toolId,
                          label: outOfScope
                            ? `${toolDisplayLabel(toolId)} \u26A0`
                            : toolDisplayLabel(toolId),
                          warning: outOfScope,
                          title: outOfScope ? t("surfaces.toolOutOfScope") : undefined,
                        };
                      })}
                      actions={
                        isSystem ? null : (
                          <>
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() => onEditProfile(p)}
                            >
                              {t("surfaces.editRunProfile")}
                            </TkButton>
                            <TkButton
                              variant="danger"
                              size="sm"
                              onClick={() => onDeleteProfile(p.id)}
                            >
                              {t("surfaces.deleteRunProfile")}
                            </TkButton>
                          </>
                        )
                      }
                    />
                  );
                })}
              </TkItemList>
            </TkFormStack>
          )}
        </TkPanelBody>
      </TkPanel>
    </>
  );
}
