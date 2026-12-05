import { useTranslation } from "react-i18next";
import { affiliateBusinessDeveloperSearchTerms } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { type BusinessDeveloperResolution } from "../affiliate-creator-import-types.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkField,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkMetric,
  TkModalBody,
  TkModalFooter,
  TkSection,
  TkStatGrid,
  TkText,
} from "../../../components/design-system/index.js";

/** Step 2 of the Creator import: settle every BD name the roster does not know. */
export function AffiliateCreatorImportResolveStep({
  importer,
}: {
  importer: ReturnType<typeof useAffiliateCreatorImport>;
}) {
  const { t } = useTranslation();
  const {
    setProtectionImportView,
    developerResolutionGroups,
    updateDeveloperResolutionGroup,
    confirmDeveloperResolutions,
    provisioningDevelopers,
    activeDevelopers,
    protectionAssignmentSummary,
  } = importer;
  const decisionOptions = (group: (typeof developerResolutionGroups)[number]) => [
    ...(!group.archivedDeveloperId
      ? [{ value: "CREATE", label: t("ecommerce.affiliateTeam.createDeveloper") }]
      : []),
    ...(group.archivedDeveloperId
      ? [{ value: "RESTORE", label: t("ecommerce.affiliateTeam.restoreDeveloper") }]
      : []),
    { value: "MAP", label: t("ecommerce.affiliateTeam.mapDeveloper") },
    { value: "UNASSIGNED", label: t("ecommerce.affiliateTeam.importProtectionOnly") },
    { value: "EXCLUDE", label: t("ecommerce.affiliateTeam.excludeAffectedRows") },
  ];
  const mappingOptions = activeDevelopers.map((developer) => ({
    value: developer.id,
    label: developer.displayName,
    searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
  }));
  return (
    <>
      <TkModalBody scroll>
        <TkFormStack>
          <TkAlert
            tone="info"
            title={
              developerResolutionGroups.length > 0
                ? t("ecommerce.affiliateTeam.resolveDeveloperSummary", {
                    count: developerResolutionGroups.length,
                  })
                : t("ecommerce.affiliateTeam.confirmMatchedDevelopersTitle")
            }
          >
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.resolveDeveloperHint")
              : t("ecommerce.affiliateTeam.confirmMatchedDevelopersHint")}
          </TkAlert>

          <TkStatGrid minItemWidth="sm">
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewAssigned")}
              value={String(protectionAssignmentSummary.assignedRowCount)}
            />
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewOnly")}
              value={String(protectionAssignmentSummary.protectionOnlyRowCount)}
            />
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewAttention")}
              value={String(protectionAssignmentSummary.attentionRowCount)}
            />
          </TkStatGrid>

          {protectionAssignmentSummary.assigned.length > 0 && (
            <TkSection
              title={t("ecommerce.affiliateTeam.matchedDevelopers")}
              description={t("ecommerce.affiliateTeam.matchedDevelopersHint")}
              action={
                <TkBadge>
                  {t("ecommerce.affiliateTeam.matchedDeveloperCount", {
                    count: protectionAssignmentSummary.assigned.length,
                  })}
                </TkBadge>
              }
            >
              <TkItemList divided>
                {protectionAssignmentSummary.assigned.map((assignment) => (
                  <TkItemListRow
                    key={assignment.businessDeveloperId}
                    title={assignment.businessDeveloperName}
                    action={
                      <TkText tone="muted" size="supporting">
                        {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                          count: assignment.rowCount,
                        })}
                      </TkText>
                    }
                  />
                ))}
              </TkItemList>
            </TkSection>
          )}

          {developerResolutionGroups.map((group) => (
            <TkSection
              variant="framed"
              key={group.clientKey}
              title={group.sourceName}
              description={
                group.archivedDeveloperId
                  ? t("ecommerce.affiliateTeam.archivedDeveloperFound")
                  : t("ecommerce.affiliateTeam.missingDeveloperFound")
              }
              action={
                <TkBadge>
                  {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                    count: group.rowNumbers.length,
                  })}
                </TkBadge>
              }
            >
              <TkFormStack>
                <TkChoiceSelect
                  width="md"
                  label={t("ecommerce.affiliateTeam.importDecision")}
                  value={group.resolution}
                  placeholder={t("ecommerce.affiliateTeam.chooseImportDecision")}
                  options={decisionOptions(group)}
                  onChange={(value) =>
                    updateDeveloperResolutionGroup(group.clientKey, {
                      resolution: value as BusinessDeveloperResolution,
                      mappedDeveloperId: "",
                    })
                  }
                  disabled={provisioningDevelopers}
                />

                {group.resolution === "CREATE" && (
                  <TkField
                    width="md"
                    label={t("ecommerce.affiliateTeam.newDeveloperName")}
                    hint={t("ecommerce.affiliateTeam.safeDeveloperDefaults")}
                    value={group.proposedName}
                    onChange={(event) =>
                      updateDeveloperResolutionGroup(group.clientKey, {
                        proposedName: event.target.value,
                      })
                    }
                    disabled={provisioningDevelopers}
                  />
                )}

                {group.resolution === "RESTORE" && (
                  <TkAlert tone="info">
                    {t("ecommerce.affiliateTeam.restoreDeveloperSafety")}
                  </TkAlert>
                )}

                {group.resolution === "MAP" && (
                  <TkChoiceSelect
                    width="md"
                    label={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                    value={group.mappedDeveloperId}
                    onChange={(value) =>
                      updateDeveloperResolutionGroup(group.clientKey, {
                        mappedDeveloperId: value,
                      })
                    }
                    options={mappingOptions}
                    placeholder={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                    searchable
                    searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                    disabled={provisioningDevelopers}
                  />
                )}

                {group.error && <TkAlert tone="danger">{group.error}</TkAlert>}
              </TkFormStack>
            </TkSection>
          ))}
        </TkFormStack>
      </TkModalBody>

      <TkModalFooter
        start={
          <TkText as="p" size="supporting" tone="muted">
            <strong>
              {developerResolutionGroups.length > 0
                ? t("ecommerce.affiliateTeam.importDecisionSummary", {
                    create: developerResolutionGroups.filter(
                      (group) => group.resolution === "CREATE",
                    ).length,
                    restore: developerResolutionGroups.filter(
                      (group) => group.resolution === "RESTORE",
                    ).length,
                    unassigned: developerResolutionGroups.filter(
                      (group) => group.resolution === "UNASSIGNED",
                    ).length,
                  })
                : t("ecommerce.affiliateTeam.confirmedAssignmentSummary", {
                    assigned: protectionAssignmentSummary.assignedRowCount,
                    unassigned: protectionAssignmentSummary.protectionOnlyRowCount,
                  })}
            </strong>
            <br />
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.noSilentSkip")
              : t("ecommerce.affiliateTeam.confirmationRequiredBeforeImport")}
          </TkText>
        }
        cancel={
          <TkButton
            variant="secondary"
            type="button"
            onClick={() => setProtectionImportView("ADD")}
            disabled={provisioningDevelopers}
          >
            {t("common.back", { defaultValue: "Back" })}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            type="button"
            onClick={() => void confirmDeveloperResolutions()}
            disabled={
              provisioningDevelopers ||
              developerResolutionGroups.some(
                (group) =>
                  !group.resolution ||
                  (group.resolution === "MAP" && !group.mappedDeveloperId) ||
                  (group.resolution === "CREATE" && !group.proposedName.trim()),
              )
            }
          >
            {provisioningDevelopers
              ? t("ecommerce.affiliateTeam.provisioningDevelopers")
              : developerResolutionGroups.length > 0
                ? t("ecommerce.affiliateTeam.resolveAndReview")
                : t("ecommerce.affiliateTeam.confirmAssignmentsAndReview")}
          </TkButton>
        }
      />
    </>
  );
}
