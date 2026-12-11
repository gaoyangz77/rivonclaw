import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkFormGroup,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkStatGrid,
  TkText,
} from "../../../components/design-system/index.js";
import { AFFILIATE_CAMPAIGN_CREATOR_LIST_ENTRIES_QUERY } from "../../../api/shops-queries.js";
import {
  CREATOR_LIST_MAX_USERNAMES,
  type CreatorListDraft,
} from "../affiliate-campaign-creator-list.js";

const KEY_PREFIX = "ecommerce.affiliateCampaign.creatorList.";
/** Invalid rows listed in the wizard before the rest are summarized. */
const INVALID_ROWS_SHOWN = 10;
const PROBLEM_PAGE_SIZE = 50;
const PROBLEM_STATUSES = [
  GQL.AffiliateCampaignCreatorListEntryStatus.NotFound,
  GQL.AffiliateCampaignCreatorListEntryStatus.Ambiguous,
  GQL.AffiliateCampaignCreatorListEntryStatus.LookupFailed,
];

/** Plain progress counts, copied from the GraphQL summary. */
export interface CreatorListProgress {
  total: number;
  resolved: number;
  pendingLookup: number;
  notFound: number;
  ambiguous: number;
  lookupFailed: number;
  fed: number;
}

function problemCount(progress: CreatorListProgress): number {
  return progress.notFound + progress.ambiguous + progress.lookupFailed;
}

/**
 * Target step, in place of the search direction: download the template, upload the list, and see
 * exactly what will be sent before moving on (ADR-106).
 */
export function AffiliateCampaignCreatorListSection({
  draft,
  existingTotal,
  onFile,
  onDownloadTemplate,
}: {
  draft: CreatorListDraft;
  /** The stored list's size when editing a Campaign; null for a new one. */
  existingTotal: number | null;
  onFile: (file: File) => void;
  onDownloadTemplate: () => void;
}) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const reading = draft.status === "reading";
  const prepared = draft.status === "ready" ? draft.prepared : null;
  const hasList = draft.status !== "empty";
  return (
    <TkPanel as="section" variant="subtle">
      <TkFormStack gap="sm">
        <div>
          <TkText as="p" strong>
            {t(`${KEY_PREFIX}sectionTitle`)}
          </TkText>
          <TkText as="p" tone="secondary" size="supporting">
            {t(`${KEY_PREFIX}sectionDescription`)}
          </TkText>
        </div>
        <TkCluster>
          <TkButton variant="secondary" onClick={onDownloadTemplate}>
            {t(`${KEY_PREFIX}downloadTemplate`)}
          </TkButton>
          <input
            ref={inputRef}
            hidden
            type="file"
            accept=".xlsx,.xls,.csv"
            aria-label={t(`${KEY_PREFIX}${hasList ? "replaceFile" : "uploadFile"}`)}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) onFile(file);
            }}
          />
          <TkButton
            variant="secondary"
            disabled={reading}
            onClick={() => inputRef.current?.click()}
          >
            {t(`${KEY_PREFIX}${hasList ? "replaceFile" : "uploadFile"}`)}
          </TkButton>
          {draft.status !== "empty" && (
            <TkText tone="secondary" size="supporting">
              {draft.fileName}
            </TkText>
          )}
        </TkCluster>
        {existingTotal !== null && (
          <TkText as="p" tone="secondary" size="supporting">
            {t(`${KEY_PREFIX}existingList`, { total: existingTotal })}
          </TkText>
        )}
        {reading && (
          <TkText as="p" tone="secondary" size="supporting" role="status">
            {t(`${KEY_PREFIX}reading`)}
          </TkText>
        )}
        {draft.status === "error" && (
          <TkAlert tone="danger">{t(`${KEY_PREFIX}${draft.errorKey}`)}</TkAlert>
        )}
        {prepared && (
          <TkFormStack gap="sm" role="status">
            <TkCluster>
              <TkBadge tone={prepared.usernames.length > 0 ? "success" : "neutral"}>
                {t(`${KEY_PREFIX}summaryValid`, { count: prepared.usernames.length })}
              </TkBadge>
              {prepared.duplicateCount > 0 && (
                <TkBadge tone="neutral">
                  {t(`${KEY_PREFIX}summaryDuplicates`, { count: prepared.duplicateCount })}
                </TkBadge>
              )}
              {prepared.invalid.length > 0 && (
                <TkBadge tone="danger">
                  {t(`${KEY_PREFIX}summaryInvalid`, { count: prepared.invalid.length })}
                </TkBadge>
              )}
            </TkCluster>
            {prepared.tooMany && (
              <TkAlert tone="danger">
                {t(`${KEY_PREFIX}tooMany`, {
                  max: CREATOR_LIST_MAX_USERNAMES,
                  count: prepared.usernames.length,
                })}
              </TkAlert>
            )}
            {prepared.invalid.length > 0 && (
              <TkItemList>
                {prepared.invalid.slice(0, INVALID_ROWS_SHOWN).map((row) => (
                  <TkItemListRow
                    key={row.rowNumber}
                    title={t(`${KEY_PREFIX}invalidRow`, { row: row.rowNumber, value: row.raw })}
                  />
                ))}
                {prepared.invalid.length > INVALID_ROWS_SHOWN && (
                  <TkItemListRow
                    title={t(`${KEY_PREFIX}invalidMore`, {
                      count: prepared.invalid.length - INVALID_ROWS_SHOWN,
                    })}
                  />
                )}
              </TkItemList>
            )}
          </TkFormStack>
        )}
        <TkText as="p" tone="secondary" size="supporting">
          {t(`${KEY_PREFIX}lookupNote`)}
        </TkText>
      </TkFormStack>
    </TkPanel>
  );
}

/**
 * Campaign detail header toggle. Collapsed it still shows matched, queued and
 * unmatched counts, so a seller sees at a glance whether any username needs attention.
 */
export function AffiliateCampaignCreatorListToggle({
  open,
  progress,
  onToggle,
}: {
  open: boolean;
  progress: CreatorListProgress | null;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  return (
    <TkButton
      type="button"
      variant="secondary"
      size="sm"
      aria-expanded={open}
      badges={
        progress ? (
          <>
            <TkBadge tone="success">✓{progress.resolved}</TkBadge>
            {progress.pendingLookup > 0 && (
              <TkBadge tone="warning">
                {t(`${KEY_PREFIX}detail.pendingShort`, { count: progress.pendingLookup })}
              </TkBadge>
            )}
            {problemCount(progress) > 0 && (
              <TkBadge tone="danger">✕{problemCount(progress)}</TkBadge>
            )}
          </>
        ) : undefined
      }
      onClick={onToggle}
    >
      {t(`${KEY_PREFIX}detail.${open ? "hideList" : "viewList"}`)}
    </TkButton>
  );
}

interface ProblemEntry {
  id: string;
  rowNumber: number;
  username: string;
  status: GQL.AffiliateCampaignCreatorListEntryStatus;
}

interface EntriesQueryData {
  affiliateCampaignCreatorListEntries: {
    items: Array<{
      id: string;
      rowNumber: number;
      username: string;
      status: GQL.AffiliateCampaignCreatorListEntryStatus;
    }>;
    nextCursor?: string | null;
  };
}

type ProblemLoad = "idle" | "loading" | "error";

/**
 * Campaign detail, expanded: how far the list has come, and the usernames that could not be
 * matched. The caller keys it by Campaign, so switching Campaign starts it afresh.
 */
export function AffiliateCampaignCreatorListPanel({
  campaignId,
  progress,
  stopReason,
}: {
  campaignId: string;
  progress: CreatorListProgress | null;
  stopReason?: string | null;
}) {
  const { t } = useTranslation();
  const client = useApolloClient();
  const titleId = useId();
  const [problems, setProblems] = useState<ProblemEntry[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [load, setLoad] = useState<ProblemLoad>("idle");
  const sequence = useRef(0);
  const unmatchedCount = progress ? problemCount(progress) : 0;

  const loadPage = useCallback(
    async (cursor: string | null) => {
      const current = ++sequence.current;
      setLoad("loading");
      try {
        const result = await client.query<EntriesQueryData>({
          query: AFFILIATE_CAMPAIGN_CREATOR_LIST_ENTRIES_QUERY,
          variables: {
            input: { campaignId, statuses: PROBLEM_STATUSES, limit: PROBLEM_PAGE_SIZE, cursor },
          },
          fetchPolicy: "network-only",
        });
        if (current !== sequence.current) return;
        const page = result.data?.affiliateCampaignCreatorListEntries;
        if (!page) throw new Error("Creator list entries are unavailable");
        const items = page.items.map(({ id, rowNumber, username, status }) => ({
          id,
          rowNumber,
          username,
          status,
        }));
        setProblems((existing) => (cursor ? [...existing, ...items] : items));
        setNextCursor(page.nextCursor ?? null);
        setLoad("idle");
      } catch {
        if (current === sequence.current) setLoad("error");
      }
    },
    [client, campaignId],
  );

  // The first page is read again whenever the number of unmatched usernames changes.
  useEffect(() => {
    if (unmatchedCount === 0) {
      sequence.current += 1;
      setProblems([]);
      setNextCursor(null);
      setLoad("idle");
      return;
    }
    void loadPage(null);
  }, [unmatchedCount, loadPage]);

  const counts: Array<[string, number]> = progress
    ? [
        ["resolved", progress.resolved],
        ["pendingLookup", progress.pendingLookup],
        ["notFound", progress.notFound],
        ["ambiguous", progress.ambiguous],
        ["lookupFailed", progress.lookupFailed],
        ["fed", progress.fed],
      ]
    : [];
  const exhaustedLabel =
    stopReason === "CREATOR_LIST_EXHAUSTED" ? t(`${KEY_PREFIX}stopReason.${stopReason}`) : null;
  // Usernames still waiting for a TikTok search. Today's run having nothing left to contact
  // means the campaign itself is waiting on that queue, which is worth a stronger tone.
  const queued = progress && progress.pendingLookup > 0 ? progress : null;
  const campaignWaiting = stopReason === "WAITING_FOR_CREATOR_LIST_LOOKUP";
  const queuedLead = campaignWaiting
    ? t(`${KEY_PREFIX}detail.waitingBody`)
    : queued && queued.resolved > 0
      ? t(`${KEY_PREFIX}detail.queuedFound`, { count: queued.resolved })
      : null;

  return (
    <TkPanel as="section" padding="none" aria-labelledby={titleId}>
      <TkPanelHeader
        headingLevel={4}
        title={<span id={titleId}>{t(`${KEY_PREFIX}detail.title`)}</span>}
        actions={
          progress ? (
            <TkBadge tone="neutral">
              {t(`${KEY_PREFIX}summaryValid`, { count: progress.total })}
            </TkBadge>
          ) : undefined
        }
      />
      <TkPanelBody>
        <TkFormStack>
          {progress && (
            <TkStatGrid minItemWidth="sm">
              {counts.map(([key, value]) => (
                <TkMetric key={key} label={t(`${KEY_PREFIX}detail.${key}`)} value={value} />
              ))}
            </TkStatGrid>
          )}
          {queued && (
            <TkAlert
              tone={campaignWaiting ? "warning" : "info"}
              title={t(`${KEY_PREFIX}detail.${campaignWaiting ? "waitingTitle" : "queuedTitle"}`, {
                count: queued.pendingLookup,
              })}
            >
              {queuedLead && (
                <>
                  {queuedLead}
                  <br />
                </>
              )}
              {t(`${KEY_PREFIX}detail.queueReason`)}
            </TkAlert>
          )}
          {exhaustedLabel && (
            <TkText as="p" tone="secondary" size="supporting">
              {exhaustedLabel}
            </TkText>
          )}
          <TkFormGroup title={t(`${KEY_PREFIX}detail.problemTitle`)} headingLevel={4}>
            {progress && unmatchedCount === 0 ? (
              <TkText as="p" tone="secondary" size="supporting">
                {t(`${KEY_PREFIX}detail.problemEmpty`)}
              </TkText>
            ) : (
              <TkItemList divided>
                {problems.map((entry) => (
                  <TkItemListRow
                    key={entry.id}
                    title={t(`${KEY_PREFIX}invalidRow`, {
                      row: entry.rowNumber,
                      value: entry.username,
                    })}
                    badges={
                      <TkBadge tone="warning">{t(`${KEY_PREFIX}status.${entry.status}`)}</TkBadge>
                    }
                  />
                ))}
              </TkItemList>
            )}
            {load === "error" && (
              <TkAlert tone="danger">{t(`${KEY_PREFIX}detail.loadFailed`)}</TkAlert>
            )}
          </TkFormGroup>
        </TkFormStack>
      </TkPanelBody>
      {nextCursor && (
        <TkPanelFooter align="end">
          <TkButton
            variant="secondary"
            size="sm"
            disabled={load === "loading"}
            onClick={() => void loadPage(nextCursor)}
          >
            {t(`${KEY_PREFIX}detail.loadMore`)}
          </TkButton>
        </TkPanelFooter>
      )}
    </TkPanel>
  );
}
