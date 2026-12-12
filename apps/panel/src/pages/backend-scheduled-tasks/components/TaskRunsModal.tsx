import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkTableFrame,
  TkText,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { requestChatSession } from "../../../lib/open-chat-session.js";
import { useScheduledTasksController, useScheduledTasksStore } from "../ScheduledTasksProvider.js";
import { formatRunDuration, runStatusTone } from "../scheduled-task-display.js";

const PREFIX = "backendScheduledTasks";

/** The runs of the task whose history the store has open, newest first, paged backwards. */
export const TaskRunsModal = observer(function TaskRunsModal() {
  const { t, i18n } = useTranslation();
  const store = useScheduledTasksStore();
  const controller = useScheduledTasksController();
  const task = store.historyTask;
  if (!store.historyTaskId) return null;

  const name = task?.name ?? "";
  const sessionId = task?.sessionId ?? null;
  const failure = store.runsFailure;
  const canOpenChat = Boolean(sessionId) && hostSupports("backendChat");
  const hasMore = Boolean(store.runsNextBefore);
  const runs = store.runs.map((run) => ({
    id: run.id,
    startedAt: run.startedAt,
    trigger: run.trigger,
    status: run.status,
    durationMs: run.durationMs,
    detail: run.errorMessage ?? run.errorClass,
  }));

  return (
    <TkModal
      isOpen
      onClose={() => controller.closeHistory()}
      title={t(`${PREFIX}.history.title`, { name })}
      hideHeader
      size="lg"
      padding="none"
    >
      <TkModalHeader title={t(`${PREFIX}.history.title`, { name })} />
      <TkModalBody scroll>
        {failure && (
          <TkAlert tone="danger" title={t(`${PREFIX}.error.${failure.code}`)}>
            {failure.detail}
          </TkAlert>
        )}

        {store.runsLoading && runs.length === 0 ? (
          <TkLoadingState label={t("common.loading")} />
        ) : runs.length === 0 ? (
          <TkEmptyState title={t(`${PREFIX}.history.empty`)} />
        ) : (
          <TkTableFrame>
            <table>
              <thead>
                <tr>
                  <th className="tk-v1-table-cell-shrink">{t(`${PREFIX}.history.col.started`)}</th>
                  <th className="tk-v1-table-cell-shrink">{t(`${PREFIX}.history.col.trigger`)}</th>
                  <th className="tk-v1-table-cell-shrink">{t(`${PREFIX}.history.col.status`)}</th>
                  <th className="tk-v1-table-cell-numeric">
                    {t(`${PREFIX}.history.col.duration`)}
                  </th>
                  <th>{t(`${PREFIX}.history.col.detail`)}</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id}>
                    <td className="tk-v1-table-cell-shrink">
                      {formatLocalizedDateTime(run.startedAt, i18n.language)}
                    </td>
                    <td className="tk-v1-table-cell-shrink">
                      {t(`${PREFIX}.history.trigger.${run.trigger}`)}
                    </td>
                    <td className="tk-v1-table-cell-shrink">
                      <TkBadge tone={runStatusTone(run.status)}>
                        {t(`${PREFIX}.status.${run.status}`)}
                      </TkBadge>
                    </td>
                    <td className="tk-v1-table-cell-numeric">
                      {formatRunDuration(run.durationMs)}
                    </td>
                    <td>
                      {run.detail ? (
                        <TkHoverTip onlyWhenClipped className="tk-v1-table-truncate" label={run.detail}>
                          {run.detail}
                        </TkHoverTip>
                      ) : (
                        <TkText tone="muted">{t(`${PREFIX}.history.noDetail`)}</TkText>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TkTableFrame>
        )}
      </TkModalBody>

      {(hasMore || (sessionId && canOpenChat)) && (
        <TkModalFooter
          actions={
            <>
              {hasMore && (
                <TkButton
                  variant="secondary"
                  loading={store.runsLoading}
                  onClick={() => void controller.loadMoreRuns()}
                >
                  {t(`${PREFIX}.history.loadMore`)}
                </TkButton>
              )}
              {sessionId && canOpenChat && (
                <TkButton variant="secondary" onClick={() => requestChatSession(sessionId)}>
                  {t(`${PREFIX}.action.openChat`)}
                </TkButton>
              )}
            </>
          }
        />
      )}
    </TkModal>
  );
});
