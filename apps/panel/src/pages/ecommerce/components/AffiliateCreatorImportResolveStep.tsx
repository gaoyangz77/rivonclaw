import { useTranslation } from "react-i18next";
import { InfoIcon, UserPlusIcon } from "../../../components/icons.js";
import { Select } from "../../../components/inputs/Select.js";
import { affiliateBusinessDeveloperSearchTerms } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { type BusinessDeveloperResolution } from "../affiliate-creator-import-types.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";
import { TkButton } from "../../../components/design-system/index.js";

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
  return (
    <div className="affiliate-protection-import-body is-resolve">
      <div className="affiliate-protection-developer-intro">
        <span className="affiliate-protection-developer-intro-icon">
          <UserPlusIcon />
        </span>
        <div>
          <strong>
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.resolveDeveloperSummary", {
                  count: developerResolutionGroups.length,
                })
              : t("ecommerce.affiliateTeam.confirmMatchedDevelopersTitle")}
          </strong>
          <p>
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.resolveDeveloperHint")
              : t("ecommerce.affiliateTeam.confirmMatchedDevelopersHint")}
          </p>
        </div>
      </div>

      <div className="affiliate-protection-confirmation-summary">
        <div>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewAssigned")}</span>
          <strong>{protectionAssignmentSummary.assignedRowCount}</strong>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewOnly")}</span>
          <strong>{protectionAssignmentSummary.protectionOnlyRowCount}</strong>
        </div>
        <div className={protectionAssignmentSummary.attentionRowCount > 0 ? "has-attention" : ""}>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewAttention")}</span>
          <strong>{protectionAssignmentSummary.attentionRowCount}</strong>
        </div>
      </div>

      {protectionAssignmentSummary.assigned.length > 0 && (
        <section className="affiliate-protection-matched-developers">
          <div className="affiliate-protection-matched-developers-head">
            <div>
              <strong>{t("ecommerce.affiliateTeam.matchedDevelopers")}</strong>
              <span>{t("ecommerce.affiliateTeam.matchedDevelopersHint")}</span>
            </div>
            <span>
              {t("ecommerce.affiliateTeam.matchedDeveloperCount", {
                count: protectionAssignmentSummary.assigned.length,
              })}
            </span>
          </div>
          <div className="affiliate-protection-matched-developer-list">
            {protectionAssignmentSummary.assigned.map((assignment) => (
              <div key={assignment.businessDeveloperId}>
                <span className="affiliate-protection-matched-avatar">
                  {assignment.businessDeveloperName.slice(0, 1).toLocaleUpperCase()}
                </span>
                <strong>{assignment.businessDeveloperName}</strong>
                <span>
                  {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                    count: assignment.rowCount,
                  })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {developerResolutionGroups.length > 0 && (
        <div className="affiliate-protection-developer-list">
          {developerResolutionGroups.map((group) => {
            const mappingOptions = activeDevelopers.map((developer) => ({
              value: developer.id,
              label: developer.displayName,
              searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
            }));
            return (
              <section
                className={`affiliate-protection-developer-card ${group.error ? "has-error" : ""}`}
                key={group.clientKey}
              >
                <div className="affiliate-protection-developer-card-head">
                  <div>
                    <span>
                      {group.archivedDeveloperId
                        ? t("ecommerce.affiliateTeam.archivedDeveloperFound")
                        : t("ecommerce.affiliateTeam.missingDeveloperFound")}
                    </span>
                    <strong>{group.sourceName}</strong>
                  </div>
                  <span>
                    {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                      count: group.rowNumbers.length,
                    })}
                  </span>
                </div>

                <label className="affiliate-protection-developer-action">
                  <span>{t("ecommerce.affiliateTeam.importDecision")}</span>
                  <select
                    value={group.resolution}
                    onChange={(event) =>
                      updateDeveloperResolutionGroup(group.clientKey, {
                        resolution: event.target.value as BusinessDeveloperResolution,
                        mappedDeveloperId: "",
                      })
                    }
                    disabled={provisioningDevelopers}
                  >
                    <option value="">{t("ecommerce.affiliateTeam.chooseImportDecision")}</option>
                    {!group.archivedDeveloperId && (
                      <option value="CREATE">{t("ecommerce.affiliateTeam.createDeveloper")}</option>
                    )}
                    {group.archivedDeveloperId && (
                      <option value="RESTORE">
                        {t("ecommerce.affiliateTeam.restoreDeveloper")}
                      </option>
                    )}
                    <option value="MAP">{t("ecommerce.affiliateTeam.mapDeveloper")}</option>
                    <option value="UNASSIGNED">
                      {t("ecommerce.affiliateTeam.importProtectionOnly")}
                    </option>
                    <option value="EXCLUDE">
                      {t("ecommerce.affiliateTeam.excludeAffectedRows")}
                    </option>
                  </select>
                </label>

                {group.resolution === "CREATE" && (
                  <label className="affiliate-protection-developer-name">
                    <span>{t("ecommerce.affiliateTeam.newDeveloperName")}</span>
                    <input
                      value={group.proposedName}
                      onChange={(event) =>
                        updateDeveloperResolutionGroup(group.clientKey, {
                          proposedName: event.target.value,
                        })
                      }
                      disabled={provisioningDevelopers}
                    />
                    <small>{t("ecommerce.affiliateTeam.safeDeveloperDefaults")}</small>
                  </label>
                )}

                {group.resolution === "RESTORE" && (
                  <div className="affiliate-protection-developer-safety-note">
                    <InfoIcon />
                    <span>{t("ecommerce.affiliateTeam.restoreDeveloperSafety")}</span>
                  </div>
                )}

                {group.resolution === "MAP" && (
                  <div className="affiliate-protection-developer-map">
                    <label>
                      <span>{t("ecommerce.affiliateTeam.selectExistingDeveloper")}</span>
                      <Select
                        value={group.mappedDeveloperId}
                        onChange={(value) =>
                          updateDeveloperResolutionGroup(group.clientKey, {
                            mappedDeveloperId: value,
                          })
                        }
                        options={mappingOptions}
                        placeholder={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                        ariaLabel={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                        searchable
                        searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                        disabled={provisioningDevelopers}
                      />
                    </label>
                  </div>
                )}

                {group.error && (
                  <p className="affiliate-protection-developer-error">{group.error}</p>
                )}
              </section>
            );
          })}
        </div>
      )}

      <div className="affiliate-protection-developer-footer">
        <div>
          <strong>
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.importDecisionSummary", {
                  create: developerResolutionGroups.filter((group) => group.resolution === "CREATE")
                    .length,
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
          <span>
            {developerResolutionGroups.length > 0
              ? t("ecommerce.affiliateTeam.noSilentSkip")
              : t("ecommerce.affiliateTeam.confirmationRequiredBeforeImport")}
          </span>
        </div>
        <div>
          <TkButton
            variant="secondary"
            type="button"
            onClick={() => setProtectionImportView("ADD")}
            disabled={provisioningDevelopers}
          >
            {t("common.back", { defaultValue: "Back" })}
          </TkButton>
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
        </div>
      </div>
    </div>
  );
}
