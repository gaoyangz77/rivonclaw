import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkInteractiveTableRow,
  TkMenu,
  TkPanel,
  TkSwitchControl,
  TkTableFrame,
  TkText,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";
import {
  formatLocalizedDateTime,
  formatLocalizedRelativeTime,
} from "../../../lib/format-datetime.js";
import { requestChatSession } from "../../../lib/open-chat-session.js";
import { useScheduledTasksController, useScheduledTasksStore } from "../ScheduledTasksProvider.js";
import { describeSchedule, runStatusTone } from "../scheduled-task-display.js";

interface TaskTableProps {
  onEdit: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

/** One row. It is given an id and reads its task from the store, so a refresh cannot leave it a dead node. */
const TaskRow = observer(function TaskRow({
  taskId,
  onEdit,
  onDelete,
}: TaskTableProps & { taskId: string }) {
  const { t, i18n } = useTranslation();
  const store = useScheduledTasksStore();
  const controller = useScheduledTasksController();
  const task = store.task(taskId);
  if (!task) return null;

  const busy = store.isBusy(taskId);
  const schedule = describeSchedule(task, t, i18n.language);
  const sessionId = task.sessionId;
  const name = task.name;
  const canOpenChat = hostSupports("backendChat");
  const now = Date.now();

  const menu = [
    { id: "edit", label: t("common.edit"), onSelect: () => onEdit(taskId) },
    {
      id: "history",
      label: t("backendScheduledTasks.action.history"),
      onSelect: () => void controller.openHistory(taskId),
    },
    ...(canOpenChat
      ? [
          {
            id: "chat",
            label: t("backendScheduledTasks.action.openChat"),
            onSelect: () => requestChatSession(sessionId),
          },
        ]
      : []),
    { id: "separator", type: "separator" as const },
    {
      id: "delete",
      label: t("common.delete"),
      tone: "danger" as const,
      onSelect: () => onDelete(taskId),
    },
  ];

  return (
    <TkInteractiveTableRow
      aria-label={`${t("common.edit")}: ${name}`}
      onActivate={() => onEdit(taskId)}
    >
      <td>
        <TkHoverTip as="strong" onlyWhenClipped className="tk-v1-table-truncate" label={name}>{name}</TkHoverTip>
        {task.description && (
          <>
            <br />
            <TkText
              tone="muted"
              size="supporting"
              className="tk-v1-table-truncate"
              title={task.description}
            >
              {task.description}
            </TkText>
          </>
        )}
      </td>
      <td className="tk-v1-table-cell-shrink">
        {schedule.text}
        {schedule.zone && (
          <>
            <br />
            <TkText tone="muted" size="supporting">
              {schedule.zone}
            </TkText>
          </>
        )}
      </td>
      <td className="tk-v1-table-cell-shrink">
        <TkSwitchControl
          label={`${t("backendScheduledTasks.col.enabled")}: ${name}`}
          checked={task.enabled}
          disabled={busy}
          onChange={(enabled) => void controller.setEnabled(taskId, enabled)}
        />
      </td>
      <td className="tk-v1-table-cell-shrink">
        <TkCluster>
          {task.running ? (
            <TkBadge tone="info">{t("backendScheduledTasks.running")}</TkBadge>
          ) : task.lastRunStatus ? (
            <TkBadge tone={runStatusTone(task.lastRunStatus)}>
              {t(`backendScheduledTasks.status.${task.lastRunStatus}`)}
            </TkBadge>
          ) : (
            <TkBadge>{t("backendScheduledTasks.neverRun")}</TkBadge>
          )}
          {task.lastRunAt && (
            <TkText tone="muted" title={formatLocalizedDateTime(task.lastRunAt, i18n.language)}>
              {formatLocalizedRelativeTime(new Date(task.lastRunAt).getTime(), now, i18n.language)}
            </TkText>
          )}
        </TkCluster>
      </td>
      <td className="tk-v1-table-cell-shrink">
        {task.nextRunAt ? (
          <TkHoverTip label={formatLocalizedDateTime(task.nextRunAt, i18n.language)}>
            {formatLocalizedRelativeTime(new Date(task.nextRunAt).getTime(), now, i18n.language)}
          </TkHoverTip>
        ) : (
          <TkText tone="muted">—</TkText>
        )}
      </td>
      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
        <TkCluster justify="end">
          <TkButton
            variant="ghost"
            size="sm"
            loading={busy}
            disabled={busy}
            aria-label={`${t("backendScheduledTasks.action.runNow")}: ${name}`}
            onClick={() => void controller.runNow(taskId)}
          >
            {t("backendScheduledTasks.action.runNow")}
          </TkButton>
          <TkMenu
            label={`${t("backendScheduledTasks.col.actions")}: ${name}`}
            triggerLabel={t("backendScheduledTasks.action.more")}
            triggerVariant="ghost"
            triggerSize="sm"
            placement="bottom-end"
            items={menu}
          />
        </TkCluster>
      </td>
    </TkInteractiveTableRow>
  );
});

/** The person's tasks, newest first (the backend's order). */
export const TaskTable = observer(function TaskTable(props: TaskTableProps) {
  const { t } = useTranslation();
  const store = useScheduledTasksStore();
  const ids = store.tasks.map((task) => task.id);

  return (
    <TkPanel as="section" padding="none" clip>
      <TkTableFrame variant="embedded">
        <table>
          <thead>
            <tr>
              <th>{t("backendScheduledTasks.col.name")}</th>
              <th className="tk-v1-table-cell-shrink">{t("backendScheduledTasks.col.schedule")}</th>
              <th className="tk-v1-table-cell-shrink">{t("backendScheduledTasks.col.enabled")}</th>
              <th className="tk-v1-table-cell-shrink">{t("backendScheduledTasks.col.lastRun")}</th>
              <th className="tk-v1-table-cell-shrink">{t("backendScheduledTasks.col.nextRun")}</th>
              <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                {t("backendScheduledTasks.col.actions")}
              </th>
            </tr>
          </thead>
          <tbody>
            {ids.map((id) => (
              <TaskRow key={id} taskId={id} {...props} />
            ))}
          </tbody>
        </table>
      </TkTableFrame>
    </TkPanel>
  );
});
