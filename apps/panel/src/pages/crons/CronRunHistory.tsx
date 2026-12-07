import { LoadedListBackToTop } from "../../components/navigation/LoadedListBackToTop.js";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { TkButton, TkModal as Modal } from "../../components/design-system/index.js";
import type { CronRunLogEntry, CronRunsResult } from "./cron-utils.js";
import { formatDuration } from "./cron-utils.js";
import { DEFAULTS } from "@rivonclaw/core";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import {
  TkAlert,
  TkBadge,
  TkEmptyState,
  TkLoadingState,
  TkTableFrame,
} from "../../components/design-system/index.js";

interface CronRunHistoryProps {
  jobId: string;
  jobName: string;
  fetchRuns: (params: {
    id: string;
    scope: "job";
    limit: number;
    offset: number;
    sortDir: "desc";
  }) => Promise<CronRunsResult>;
  onClose: () => void;
}

const PAGE_SIZE = DEFAULTS.pagination.cronHistory;

export function CronRunHistory({ jobId, jobName, fetchRuns, onClose }: CronRunHistoryProps) {
  const { t, i18n } = useTranslation();
  const [loadedMore, setLoadedMore] = useState(false);
  const [entries, setEntries] = useState<CronRunLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (offset: number) => {
      try {
        setLoading(true);
        const result = await fetchRuns({
          id: jobId,
          scope: "job",
          limit: PAGE_SIZE,
          offset,
          sortDir: "desc",
        });
        if (offset === 0) {
          setEntries(result.entries);
        } else {
          setEntries((prev) => [...prev, ...result.entries]);
        }
        setLoadedMore(offset > 0);
        setTotal(result.total);
        setHasMore(result.hasMore);
        setNextOffset(result.nextOffset);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [fetchRuns, jobId],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const loadMore = useCallback(() => {
    if (nextOffset != null) load(nextOffset);
  }, [load, nextOffset]);

  function statusBadge(status?: string) {
    if (!status) return null;
    const tone = status === "ok" ? "success" : status === "error" ? "danger" : "warning";
    return <TkBadge tone={tone}>{status}</TkBadge>;
  }

  function deliveryBadge(status?: string) {
    if (!status || status === "not-requested") return null;
    const tone =
      status === "delivered" ? "success" : status === "not-delivered" ? "danger" : "neutral";
    return <TkBadge tone={tone}>{status}</TkBadge>;
  }

  return (
    <Modal isOpen onClose={onClose} title={`${t("crons.historyTitle")} — ${jobName}`} size="lg">
      <LoadedListBackToTop enabled={loadedMore} />
      {error && <TkAlert tone="danger">{error}</TkAlert>}

      {loading && entries.length === 0 ? (
        <TkLoadingState label={t("common.loading")} />
      ) : entries.length === 0 ? (
        <TkEmptyState title={t("crons.emptyRuns")} />
      ) : (
        <>
          <TkTableFrame className="table-scroll-wrap" data-tutorial-id="crons-history">
            <table className="crons-runs-table">
              <thead>
                <tr>
                  <th className="tk-v1-table-cell-shrink">{t("crons.historyTimestamp")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("crons.historyStatus")}</th>
                  <th className="tk-v1-table-cell-numeric">{t("crons.historyDuration")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("crons.historyDelivery")}</th>
                  <th>{t("crons.historySummary")}</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, i) => (
                  <tr key={`${entry.ts}-${i}`} className="table-hover-row">
                    <td className="crons-time-cell tk-v1-table-cell-shrink">
                      {formatLocalizedDateTime(entry.ts, i18n.language)}
                    </td>
                    <td className="tk-v1-table-cell-shrink">{statusBadge(entry.status)}</td>
                    <td className="crons-time-cell tk-v1-table-cell-numeric">
                      {entry.durationMs != null ? formatDuration(entry.durationMs) : "—"}
                    </td>
                    <td className="tk-v1-table-cell-shrink">
                      {deliveryBadge(entry.deliveryStatus)}
                    </td>
                    <td>
                      {entry.error ? (
                        <span
                          className="text-muted tk-v1-table-truncate tk-v1-table-truncate-wide"
                          title={entry.error}
                        >
                          {entry.error.length > 80 ? entry.error.slice(0, 80) + "…" : entry.error}
                        </span>
                      ) : entry.summary ? (
                        <span
                          className="text-muted tk-v1-table-truncate tk-v1-table-truncate-wide"
                          title={entry.summary}
                        >
                          {entry.summary.length > 80
                            ? entry.summary.slice(0, 80) + "…"
                            : entry.summary}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TkTableFrame>

          {hasMore && (
            <div className="form-actions">
              <TkButton variant="secondary" onClick={loadMore} disabled={loading}>
                {loading
                  ? t("common.loading")
                  : `${t("crons.loadMore")} (${entries.length}/${total})`}
              </TkButton>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
