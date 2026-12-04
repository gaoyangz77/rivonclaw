import { useRef, useEffect, useMemo, useState, type ChangeEvent, type DragEvent } from "react";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { useToast } from "../../../components/Toast.js";
import {
  CREATOR_MANUAL_TAGS_QUERY,
  ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
  IMPORT_AFFILIATE_CREATOR_UPDATES_MUTATION,
} from "../../../api/shops-queries.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { downloadAffiliateCreatorWorkbook } from "../affiliate-creator-export.js";
import {
  PROTECTION_IMPORT_BATCH_TIMEOUT_MS,
  PROTECTION_PREVIEW_PAGE_SIZE,
  creatorUpdateIssueMessage,
  type BusinessDeveloperResolutionGroup,
  type ProtectionImportPhase,
  type ProtectionImportProgress,
  type ProtectionImportView,
  type ProtectionPreviewRow,
} from "../affiliate-creator-import-types.js";
import {
  buildAffiliateDeveloperProvisionBatches,
  buildAffiliateProtectionDeveloperResolutionSeeds,
  buildAffiliateCreatorUpdateImportBatches,
  classifyAffiliateProtectionPreviewRow,
  normalizeAffiliateBusinessDeveloperName,
  parseAffiliateCreatorUpdateRow,
  summarizeAffiliateProtectionAssignments,
  validateAffiliateCreatorUpdateTemplate,
} from "../affiliate-protection-import.js";
import {
  affiliateCreatorUpdateFailureFilename,
  buildAffiliateCreatorUpdateFailureWorkbook,
  buildAffiliateCreatorUpdateTemplateWorkbook,
} from "../affiliate-creator-update-template.js";

/**
 * The spreadsheet import of Creator updates: pick a file, decide what to do with BD names the
 * roster does not know, review the planned changes, then send them in batches. The state of the
 * three steps lives here; `AffiliateCreatorImportModal` only draws it.
 */
/**
 * An upload starts in the mode that cannot lose data: "FULL" takes every template column from the
 * sheet, so an empty cell clears the creator's protection, tags or notes.
 */
const DEFAULT_CREATOR_UPDATE_MODE: "FULL" | "BD_ONLY" = "BD_ONLY";

export function useAffiliateCreatorImport({
  refetchDevelopers,
  refetchManualTagCatalogNames,
  onImported,
}: {
  /** Re-reads the whole BD roster, archived BDs included, and returns what the backend holds now. */
  refetchDevelopers: () => Promise<{
    data?: { affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[] };
  }>;
  /** The seller's current manual tag names, read fresh: the template and the preview enforce them. */
  refetchManualTagCatalogNames: () => Promise<string[]>;
  /** Called once the backend has accepted rows, so the page can refetch what it shows. */
  onImported: () => Promise<unknown> | void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const apolloClient = useApolloClient();
  const workspace = useEntityStore().affiliateWorkspace;
  const [protectionRows, setProtectionRows] = useState<ProtectionPreviewRow[]>([]);
  const [protectionImportProgress, setProtectionImportProgress] =
    useState<ProtectionImportProgress | null>(null);
  const [protectionImportPhase, setProtectionImportPhase] = useState<ProtectionImportPhase>("IDLE");
  const [protectionImportOperationId, setProtectionImportOperationId] = useState<string | null>(
    null,
  );
  const [developerProvisionRevision, setDeveloperProvisionRevision] = useState(0);
  const [developerResolutionGroups, setDeveloperResolutionGroups] = useState<
    BusinessDeveloperResolutionGroup[]
  >([]);
  const [protectionImportOpen, setProtectionImportOpen] = useState(false);
  const [protectionImportView, setProtectionImportView] = useState<ProtectionImportView>("ADD");
  const [creatorUpdateMode, setCreatorUpdateMode] = useState<"FULL" | "BD_ONLY">(
    DEFAULT_CREATOR_UPDATE_MODE,
  );
  const [protectionImportFileName, setProtectionImportFileName] = useState("");
  /** The uploaded header row, as read; always replaced together with `protectionRows`. */
  const [protectionImportSourceHeaders, setProtectionImportSourceHeaders] = useState<unknown[]>([]);
  const [protectionDragActive, setProtectionDragActive] = useState(false);
  const [protectionPreviewPage, setProtectionPreviewPage] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ensureDevelopers, ensureDevelopersState] = useMutation<
    { ensureAffiliateBusinessDevelopers: GQL.EnsureAffiliateBusinessDevelopersPayload },
    { input: GQL.EnsureAffiliateBusinessDevelopersInput }
  >(ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION);
  const [importCreatorUpdates, importState] = useMutation<
    { importAffiliateCreatorUpdates: GQL.ImportAffiliateCreatorUpdatesPayload },
    { input: GQL.ImportAffiliateCreatorUpdatesInput }
  >(IMPORT_AFFILIATE_CREATOR_UPDATES_MUTATION);
  const protectionImportBusy =
    importState.loading || ensureDevelopersState.loading || protectionImportProgress !== null;
  const activeDevelopers = workspace.businessDevelopers.filter(
    (developer) => !developer.archivedAt,
  );
  const protectionPreviewTotalPages = Math.max(
    1,
    Math.ceil(protectionRows.length / PROTECTION_PREVIEW_PAGE_SIZE),
  );
  const visibleProtectionRows = protectionRows.slice(
    protectionPreviewPage * PROTECTION_PREVIEW_PAGE_SIZE,
    (protectionPreviewPage + 1) * PROTECTION_PREVIEW_PAGE_SIZE,
  );
  const protectionPreviewCounts = protectionRows.reduce(
    (counts, row) => {
      const disposition = classifyAffiliateProtectionPreviewRow(row);
      counts[disposition] += 1;
      return counts;
    },
    {
      ERROR: 0,
      EXCLUDED: 0,
      NEEDS_DEVELOPER_DECISION: 0,
      ASSIGNED: 0,
      PROTECTION_ONLY: 0,
    },
  );
  const protectionAssignmentSummary = useMemo(
    () => summarizeAffiliateProtectionAssignments(protectionRows),
    [protectionRows],
  );

  useEffect(() => {
    if (protectionPreviewPage > 0 && protectionPreviewPage >= protectionPreviewTotalPages) {
      setProtectionPreviewPage(protectionPreviewTotalPages - 1);
    }
  }, [protectionPreviewPage, protectionPreviewTotalPages]);

  function resetProtectionImportDraft() {
    setProtectionRows([]);
    setCreatorUpdateMode(DEFAULT_CREATOR_UPDATE_MODE);
    setProtectionImportProgress(null);
    setProtectionImportPhase("IDLE");
    setProtectionImportOperationId(null);
    setDeveloperProvisionRevision(0);
    setDeveloperResolutionGroups([]);
    setProtectionImportFileName("");
    setProtectionImportSourceHeaders([]);
    setProtectionPreviewPage(0);
  }

  function openProtectionImport() {
    resetProtectionImportDraft();
    setProtectionImportView("ADD");
    setProtectionImportOpen(true);
  }

  function closeProtectionImport() {
    if (protectionImportBusy) return;
    setProtectionImportOpen(false);
    setProtectionDragActive(false);
    resetProtectionImportDraft();
  }

  async function processProtectionFile(file: File) {
    setProtectionImportPhase("PARSING");
    setProtectionImportFileName(file.name);
    try {
      const [developerResult, manualTagCatalogNames] = await Promise.all([
        refetchDevelopers(),
        refetchManualTagCatalogNames(),
      ]);
      const authoritativeDevelopers = developerResult.data?.affiliateBusinessDevelopers ?? [];
      workspace.replaceAffiliateBusinessDevelopers(authoritativeDevelopers);
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0] ?? ""];
      if (!sheet) throw new Error(t("ecommerce.affiliateTeam.emptySpreadsheet"));
      const sheetRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: "",
        blankrows: false,
      });
      const templateValidation = validateAffiliateCreatorUpdateTemplate(sheetRows[0] ?? []);
      if (!templateValidation.valid) {
        throw new Error(
          t("ecommerce.affiliateTeam.creatorUpdateTemplateUnsupported", {
            missing: templateValidation.missingHeaders.join(", ") || "—",
            unsupported: templateValidation.unsupportedHeaders.join(", ") || "—",
          }),
        );
      }
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      // `rawRows[i]` and `sheetRows[i + 1]` are the same spreadsheet row; the failed-rows
      // export relies on that, so a divergence must stop the import instead of exporting
      // another row's cells.
      if (rawRows.length !== sheetRows.length - 1) {
        throw new Error(
          "Spreadsheet rows could not be read consistently; re-save the file and retry",
        );
      }
      const activeDevelopersByName = new Map(
        authoritativeDevelopers
          .filter((developer) => !developer.archivedAt)
          .map((developer) => [developer.normalizedDisplayName, developer]),
      );
      const seen = new Set<string>();
      const parsed = rawRows.map((raw, index): ProtectionPreviewRow => {
        const row = parseAffiliateCreatorUpdateRow(
          raw,
          manualTagCatalogNames,
          creatorUpdateMode === "BD_ONLY",
        );
        const creatorOpenId = null;
        const username = row.username;
        const developerName = row.businessDeveloperName;
        const normalizedDeveloperName = developerName
          ? normalizeAffiliateBusinessDeveloperName(developerName)
          : "";
        const developer = normalizedDeveloperName
          ? activeDevelopersByName.get(normalizedDeveloperName)
          : null;
        const key = username ? `username:${username.toLowerCase()}` : "";
        let error = creatorUpdateIssueMessage(row, t);
        if (!error && seen.has(key)) error = t("ecommerce.affiliateTeam.duplicateCreator");
        if (key) seen.add(key);
        return {
          rowNumber: index + 2,
          overwrite: true,
          businessDeveloperOnly: creatorUpdateMode === "BD_ONLY",
          platform: GQL.ShopPlatform.TiktokShop,
          creatorOpenId,
          username,
          sellerProvidedUid: row.sellerProvidedUid,
          sellerNote: row.sellerNote,
          businessDeveloperId: developer?.id ?? null,
          businessDeveloperName: developerName,
          protect: row.protect,
          protectionNote: row.protectionNote,
          manualTagNames: row.manualTagNames,
          error,
          sourceValues: sheetRows[index + 1] ?? [],
        };
      });
      const groups: BusinessDeveloperResolutionGroup[] =
        buildAffiliateProtectionDeveloperResolutionSeeds(parsed, authoritativeDevelopers).map(
          (seed) => ({
            ...seed,
            resolution: seed.defaultResolution,
            mappedDeveloperId: "",
            error: null,
          }),
        );
      const operationId = globalThis.crypto?.randomUUID?.() ?? `import-${Date.now()}`;
      setProtectionRows(parsed);
      setProtectionImportSourceHeaders(sheetRows[0] ?? []);
      setProtectionImportOperationId(operationId);
      setDeveloperProvisionRevision(0);
      setDeveloperResolutionGroups(groups);
      setProtectionPreviewPage(0);
      setProtectionImportView("RESOLVE");
      setProtectionImportPhase("AWAITING_CONFIRMATION");
    } catch (error) {
      setProtectionImportPhase("IDLE");
      setProtectionImportFileName("");
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function handleProtectionFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void processProtectionFile(file);
  }

  function handleProtectionDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setProtectionDragActive(false);
    if (protectionImportBusy) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void processProtectionFile(file);
  }

  function updateDeveloperResolutionGroup(
    clientKey: string,
    patch: Partial<BusinessDeveloperResolutionGroup>,
  ) {
    setDeveloperResolutionGroups((groups) =>
      groups.map((group) =>
        group.clientKey === clientKey ? { ...group, ...patch, error: patch.error ?? null } : group,
      ),
    );
  }

  async function confirmDeveloperResolutions() {
    const unresolved = developerResolutionGroups.some(
      (group) => !group.resolution || (group.resolution === "MAP" && !group.mappedDeveloperId),
    );
    if (unresolved || !protectionImportOperationId) return;
    if (developerResolutionGroups.length === 0) {
      setProtectionImportView("PREVIEW");
      setProtectionPreviewPage(0);
      setProtectionImportPhase("IDLE");
      return;
    }

    const provisionTargets = new Map<
      string,
      {
        clientKey: string;
        displayName: string;
        action: GQL.AffiliateBusinessDeveloperProvisionAction;
        groupKeys: string[];
      }
    >();
    const targetKeyByGroup = new Map<string, string>();
    for (const group of developerResolutionGroups) {
      if (group.resolution !== "CREATE" && group.resolution !== "RESTORE") continue;
      const normalizedTargetName = normalizeAffiliateBusinessDeveloperName(group.proposedName);
      const existing = provisionTargets.get(normalizedTargetName);
      const action =
        group.resolution === "RESTORE"
          ? GQL.AffiliateBusinessDeveloperProvisionAction.RestoreArchived
          : GQL.AffiliateBusinessDeveloperProvisionAction.CreateIfMissing;
      if (existing && existing.action !== action) {
        updateDeveloperResolutionGroup(group.clientKey, {
          error: t("ecommerce.affiliateTeam.conflictingDeveloperResolution"),
        });
        return;
      }
      const target = existing ?? {
        clientKey: group.clientKey,
        displayName: group.proposedName,
        action,
        groupKeys: [],
      };
      target.groupKeys.push(group.clientKey);
      provisionTargets.set(normalizedTargetName, target);
      targetKeyByGroup.set(group.clientKey, target.clientKey);
    }

    setProtectionImportPhase("PROVISIONING_BDS");
    try {
      const targets = [...provisionTargets.values()];
      const provisionResults: GQL.AffiliateBusinessDeveloperProvisionResult[] = [];
      const operationBaseKey =
        developerProvisionRevision === 0
          ? `${protectionImportOperationId}:business-developers`
          : `${protectionImportOperationId}:business-developers:revision-${developerProvisionRevision}`;
      const targetBatches = buildAffiliateDeveloperProvisionBatches(targets);
      for (const [batchIndex, batch] of targetBatches.entries()) {
        const result = await ensureDevelopers({
          variables: {
            input: {
              idempotencyKey:
                targetBatches.length === 1
                  ? operationBaseKey
                  : `${operationBaseKey}:batch-${batchIndex + 1}`,
              entries: batch.map((target) => ({
                clientKey: target.clientKey,
                displayName: target.displayName,
                action: target.action,
              })),
            },
          },
        });
        const payload = result.data?.ensureAffiliateBusinessDevelopers;
        if (!payload?.completed) throw new Error(t("ecommerce.updateFailed"));
        provisionResults.push(...payload.results);
      }
      const provisionResultByKey = new Map(provisionResults.map((item) => [item.clientKey, item]));
      const rejectedGroups = new Map<string, { message: string; errorCode: string | null }>();
      for (const target of targets) {
        const provisioned = provisionResultByKey.get(target.clientKey);
        if (
          !provisioned?.developer ||
          provisioned.disposition === GQL.AffiliateBusinessDeveloperProvisionDisposition.Rejected
        ) {
          const reason = provisioned?.errorMessage ?? t("ecommerce.updateFailed");
          target.groupKeys.forEach((groupKey) =>
            rejectedGroups.set(groupKey, {
              message: reason,
              errorCode: provisioned?.errorCode ?? null,
            }),
          );
        } else {
          workspace.upsertAffiliateBusinessDeveloper(provisioned.developer);
        }
      }
      if (rejectedGroups.size > 0) {
        setDeveloperResolutionGroups((groups) =>
          groups.map((group) => {
            const rejection = rejectedGroups.get(group.clientKey);
            if (!rejection) return group;
            return {
              ...group,
              archivedDeveloperId:
                rejection.errorCode === "ARCHIVED_CONFLICT"
                  ? (group.archivedDeveloperId ?? "archived-conflict")
                  : group.archivedDeveloperId,
              resolution: rejection.errorCode === "ARCHIVED_CONFLICT" ? "" : group.resolution,
              error: rejection.message,
            };
          }),
        );
        setDeveloperProvisionRevision((revision) => revision + 1);
        setProtectionImportPhase("AWAITING_CONFIRMATION");
        return;
      }

      const groupBySourceName = new Map(
        developerResolutionGroups.map((group) => [group.normalizedSourceName, group]),
      );
      const resolvedRows = protectionRows.map((row): ProtectionPreviewRow => {
        if (!row.businessDeveloperName || row.businessDeveloperId || row.error) return row;
        const group = groupBySourceName.get(
          normalizeAffiliateBusinessDeveloperName(row.businessDeveloperName),
        );
        if (!group) return row;
        if (group.resolution === "EXCLUDE") {
          return { ...row, excluded: true, businessDeveloperId: null };
        }
        if (group.resolution === "UNASSIGNED") {
          return {
            ...row,
            businessDeveloperId: null,
            businessDeveloperName: null,
            error:
              row.overwrite || row.protect || row.manualTagNames.length > 0
                ? null
                : t("ecommerce.affiliateTeam.creatorUpdateNoOperations"),
          };
        }
        if (group.resolution === "MAP") {
          const mapped = activeDevelopers.find(
            (developer) => developer.id === group.mappedDeveloperId,
          );
          return {
            ...row,
            businessDeveloperId: group.mappedDeveloperId,
            businessDeveloperName: mapped?.displayName ?? row.businessDeveloperName,
          };
        }
        const targetKey = targetKeyByGroup.get(group.clientKey);
        const provisioned = targetKey ? provisionResultByKey.get(targetKey) : null;
        return {
          ...row,
          businessDeveloperId: provisioned?.developer?.id ?? null,
          businessDeveloperName: provisioned?.developer?.displayName ?? row.businessDeveloperName,
        };
      });
      setProtectionRows(resolvedRows);
      setProtectionImportView("PREVIEW");
      setProtectionPreviewPage(0);
      setProtectionImportPhase("IDLE");
      await refetchDevelopers();
    } catch (error) {
      setProtectionImportPhase("AWAITING_CONFIRMATION");
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function submitProtectionRows() {
    const operationId =
      protectionImportOperationId ?? globalThis.crypto?.randomUUID?.() ?? `import-${Date.now()}`;
    if (!protectionImportOperationId) setProtectionImportOperationId(operationId);
    await submitResolvedProtectionRows(protectionRows, operationId);
  }

  async function submitResolvedProtectionRows(rows: ProtectionPreviewRow[], importBatchId: string) {
    const validRows = rows.filter((row) => !row.error && !row.excluded);
    if (!validRows.length) return;
    const entries: GQL.ImportAffiliateCreatorUpdateEntryInput[] = validRows.map((row) => ({
      platform: row.platform,
      creatorOpenId: row.creatorOpenId,
      username: row.username,
      sellerProvidedUid: row.sellerProvidedUid,
      sellerNote: row.sellerNote,
      businessDeveloperId: row.businessDeveloperId,
      overwrite: row.overwrite === true,
      businessDeveloperOnly: row.businessDeveloperOnly === true,
      protect: row.protect,
      protectionNote: row.protectionNote,
      manualTagNames: row.manualTagNames,
    }));
    let batches: ReturnType<typeof buildAffiliateCreatorUpdateImportBatches>;
    try {
      batches = buildAffiliateCreatorUpdateImportBatches(entries, importBatchId);
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      return;
    }
    const attemptedRowNumbers = new Set(validRows.map((row) => row.rowNumber));
    const completedRowNumbers = new Set<number>();
    const rejectedRows = new Map<number, string>();
    const invalidRowCount = rows.length - validRows.length;
    let appliedCount = 0;
    let noOpCount = 0;
    let manualTagAssignmentsAdded = 0;
    let completedCount = 0;
    setProtectionImportPhase("IMPORTING_PROTECTIONS");
    setProtectionImportProgress({
      completed: 0,
      total: validRows.length,
      batch: 1,
      totalBatches: batches.length,
    });
    try {
      for (const [batchIndex, batch] of batches.entries()) {
        const controller = new AbortController();
        const timeout = window.setTimeout(
          () => controller.abort(),
          PROTECTION_IMPORT_BATCH_TIMEOUT_MS,
        );
        let result: Awaited<ReturnType<typeof importCreatorUpdates>>;
        try {
          result = await importCreatorUpdates({
            variables: {
              input: {
                importBatchId,
                entries: batch.entries,
              },
            },
            context: {
              fetchOptions: {
                signal: controller.signal,
              },
            },
          });
        } catch (error) {
          if (controller.signal.aborted) {
            throw new Error(
              t("ecommerce.affiliateTeam.protectionImportBatchTimeout", {
                batch: batchIndex + 1,
                total: batches.length,
              }),
            );
          }
          throw error;
        } finally {
          window.clearTimeout(timeout);
        }
        const payload = result.data?.importAffiliateCreatorUpdates;
        if (!payload) throw new Error(t("ecommerce.updateFailed"));
        const resultByIndex = new Map(payload.results.map((item) => [item.index, item]));
        if (
          payload.results.length !== batch.entries.length ||
          resultByIndex.size !== batch.entries.length ||
          batch.entries.some((_, index) => !resultByIndex.has(index))
        ) {
          throw new Error(
            "Affiliate Creator update response did not contain exactly one result per row",
          );
        }
        appliedCount += payload.appliedCount;
        noOpCount += payload.noOpCount;
        manualTagAssignmentsAdded += payload.manualTagAssignmentsAdded;
        for (let index = 0; index < batch.entries.length; index += 1) {
          const item = resultByIndex.get(index)!;
          const sourceRow = validRows[batch.startIndex + index];
          if (!sourceRow) throw new Error(`Affiliate Creator update row ${index} is missing`);
          if (
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Applied ||
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.NoOp
          ) {
            completedRowNumbers.add(sourceRow.rowNumber);
          } else if (
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Rejected ||
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Failed
          ) {
            rejectedRows.set(sourceRow.rowNumber, item.reason || item.status);
          } else {
            throw new Error(`Unknown Affiliate Creator update status: ${String(item.status)}`);
          }
        }
        completedCount += batch.entries.length;
        setProtectionImportProgress({
          completed: completedCount,
          total: validRows.length,
          batch: Math.min(batchIndex + 2, batches.length),
          totalBatches: batches.length,
        });
      }
      setProtectionRows((currentRows) =>
        currentRows.flatMap((row) => {
          if (!attemptedRowNumbers.has(row.rowNumber)) return [row];
          const rejection = rejectedRows.get(row.rowNumber);
          return rejection ? [{ ...row, error: rejection }] : [];
        }),
      );
      await Promise.all([
        refetchDevelopers(),
        apolloClient.refetchQueries({ include: [CREATOR_MANUAL_TAGS_QUERY] }),
        onImported(),
      ]);
      showToast(
        t("ecommerce.affiliateTeam.creatorUpdatesImported", {
          applied: appliedCount,
          noOp: noOpCount,
          tagAssignments: manualTagAssignmentsAdded,
        }),
        rejectedRows.size > 0 || invalidRowCount > 0 ? "warning" : "success",
      );
      setProtectionImportPhase("COMPLETED");
      if (rejectedRows.size === 0 && invalidRowCount === 0) {
        setProtectionImportOpen(false);
        resetProtectionImportDraft();
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : t("ecommerce.updateFailed");
      setProtectionRows((currentRows) =>
        currentRows.flatMap((row) => {
          if (completedRowNumbers.has(row.rowNumber)) return [];
          const rejection = rejectedRows.get(row.rowNumber);
          return rejection ? [{ ...row, error: rejection }] : [row];
        }),
      );
      showToast(
        completedCount > 0
          ? t("ecommerce.affiliateTeam.protectionImportPartialFailure", {
              completed: completedCount,
              total: validRows.length,
              reason,
            })
          : reason,
        "error",
      );
      setProtectionImportPhase("PARTIAL_FAILED");
    } finally {
      setProtectionImportProgress(null);
    }
  }

  async function downloadTemplate() {
    try {
      const [manualTagNames, { default: ExcelJS }] = await Promise.all([
        refetchManualTagCatalogNames(),
        import("exceljs"),
      ]);
      const workbook = buildAffiliateCreatorUpdateTemplateWorkbook(ExcelJS, t, manualTagNames);
      await downloadAffiliateCreatorWorkbook(workbook, "affiliate-creator-bulk-update.xlsx");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function exportFailedProtectionRows() {
    // Snapshot plain values before awaiting; the draft may change while exceljs loads.
    const failedRows = protectionRows.flatMap((row) =>
      classifyAffiliateProtectionPreviewRow(row) === "ERROR" && row.error
        ? [{ rowNumber: row.rowNumber, reason: row.error, sourceValues: row.sourceValues }]
        : [],
    );
    const sourceHeaders = protectionImportSourceHeaders;
    const filename = affiliateCreatorUpdateFailureFilename(protectionImportFileName);
    try {
      const { default: ExcelJS } = await import("exceljs");
      const workbook = buildAffiliateCreatorUpdateFailureWorkbook(
        ExcelJS,
        t,
        sourceHeaders,
        failedRows,
      );
      await downloadAffiliateCreatorWorkbook(workbook, filename);
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function removeProtectionRow(rowNumber: number) {
    setProtectionRows((rows) => rows.filter((row) => row.rowNumber !== rowNumber));
    const remainingGroups = developerResolutionGroups
      .map((group) => ({
        ...group,
        rowNumbers: group.rowNumbers.filter((candidate) => candidate !== rowNumber),
      }))
      .filter((group) => group.rowNumbers.length > 0);
    setDeveloperResolutionGroups(remainingGroups);
    if (protectionImportPhase === "AWAITING_CONFIRMATION" && remainingGroups.length === 0) {
      setProtectionImportPhase("IDLE");
      setProtectionImportView("PREVIEW");
    }
  }

  return {
    protectionImportOpen,
    openProtectionImport,
    closeProtectionImport,
    protectionImportBusy,
    protectionImportView,
    setProtectionImportView,
    protectionImportPhase,
    protectionImportProgress,
    protectionImportFileName,
    creatorUpdateMode,
    setCreatorUpdateMode,
    fileInputRef,
    handleProtectionFile,
    handleProtectionDrop,
    protectionDragActive,
    setProtectionDragActive,
    downloadTemplate,
    developerResolutionGroups,
    updateDeveloperResolutionGroup,
    confirmDeveloperResolutions,
    provisioningDevelopers: ensureDevelopersState.loading,
    activeDevelopers,
    protectionRows,
    visibleProtectionRows,
    protectionPreviewPage,
    setProtectionPreviewPage,
    protectionPreviewTotalPages,
    protectionPreviewCounts,
    protectionAssignmentSummary,
    removeProtectionRow,
    exportFailedProtectionRows,
    submitProtectionRows,
  };
}
