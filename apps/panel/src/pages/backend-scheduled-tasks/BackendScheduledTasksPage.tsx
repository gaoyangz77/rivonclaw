import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkButton,
  TkConfirmDialog,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkText,
} from "../../components/design-system/index.js";
import {
  ScheduledTasksProvider,
  useScheduledTasksController,
  useScheduledTasksStore,
} from "./ScheduledTasksProvider.js";
import {
  CloudPatrolChannelBanner,
  ScheduledReportTemplates,
} from "./components/ScheduledReportTemplates.js";
import { TaskFormModal } from "./components/TaskFormModal.js";
import { TaskRunsModal } from "./components/TaskRunsModal.js";
import { TaskTable } from "./components/TaskTable.js";
import type { ScheduledTaskPreset } from "./scheduled-task-form.js";
import "./BackendScheduledTasksPage.css";

const PREFIX = "backendScheduledTasks";

/** Which task the form is open for: a new one (optionally from a template), or an existing one by id. */
type FormTarget =
  | { kind: "create"; preset?: ScheduledTaskPreset }
  | { kind: "edit"; taskId: string };

/** The page without its services: a test supplies the store and controller through `ScheduledTasksServices`. */
export const BackendScheduledTasksPageView = observer(function BackendScheduledTasksPageView() {
  const { t } = useTranslation();
  const store = useScheduledTasksStore();
  const controller = useScheduledTasksController();
  // UI-only state, by id: the nodes behind them are replaced by every refresh.
  const [form, setForm] = useState<FormTarget | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(null);

  const status = store.status;
  const actionFailure = store.actionFailure;
  const maxTasks = store.limits?.maxTasksPerUser ?? 0;
  const count = store.tasks.length;

  function askDelete(taskId: string) {
    const task = store.task(taskId);
    if (task) setDeleting({ id: taskId, name: task.name });
  }

  let body;
  if (status === "loading") {
    body = <TkLoadingState label={t("common.loading")} />;
  } else if (status === "disabled") {
    body = (
      <TkPanel as="section" padding="none">
        <TkPanelBody>
          <TkEmptyState
            title={t(`${PREFIX}.disabled.title`)}
            description={t(`${PREFIX}.disabled.description`)}
          />
        </TkPanelBody>
      </TkPanel>
    );
  } else if (status === "failed") {
    body = (
      <TkAlert
        tone="danger"
        title={t(`${PREFIX}.loadFailed`)}
        actions={
          <TkButton size="sm" variant="secondary" onClick={() => void controller.load()}>
            {t(`${PREFIX}.retry`)}
          </TkButton>
        }
      >
        {store.loadFailure?.detail}
      </TkAlert>
    );
  } else if (count === 0) {
    body = (
      <ScheduledReportTemplates
        mode="empty"
        onSelectPreset={(preset) => setForm({ kind: "create", preset })}
        onCreateCustom={() => setForm({ kind: "create" })}
      />
    );
  } else {
    body = (
      <>
        <ScheduledReportTemplates
          mode="collapsible"
          onSelectPreset={(preset) => setForm({ kind: "create", preset })}
        />
        <TaskTable onEdit={(taskId) => setForm({ kind: "edit", taskId })} onDelete={askDelete} />
      </>
    );
  }

  return (
    <TkPageFrame>
      <TkPageHeader
        title={t(`${PREFIX}.title`)}
        description={t(`${PREFIX}.description`)}
        actions={
          status === "ready" ? (
            <>
              <TkText tone="muted" size="supporting">
                {t(`${PREFIX}.taskCount`, { count })}
              </TkText>
              <TkButton variant="primary" onClick={() => setForm({ kind: "create" })}>
                {t(`${PREFIX}.add`)}
              </TkButton>
            </>
          ) : undefined
        }
      />

      {status === "ready" && <CloudPatrolChannelBanner />}

      {actionFailure && (
        <TkAlert
          tone="danger"
          title={t(`${PREFIX}.error.${actionFailure.code}`, { count: maxTasks })}
          actions={
            <TkButton size="sm" variant="ghost" onClick={() => controller.dismissActionFailure()}>
              {t(`${PREFIX}.dismiss`)}
            </TkButton>
          }
        >
          {actionFailure.code === "OTHER" || actionFailure.code === "BAD_USER_INPUT"
            ? actionFailure.detail
            : null}
        </TkAlert>
      )}

      {body}

      {form && (
        <TaskFormModal
          key={
            form.kind === "edit" ? `edit:${form.taskId}` : `create:${form.preset?.id ?? "custom"}`
          }
          taskId={form.kind === "edit" ? form.taskId : null}
          initialPreset={form.kind === "create" ? form.preset : undefined}
          onClose={() => setForm(null)}
        />
      )}
      <TaskRunsModal />
      <TkConfirmDialog
        isOpen={deleting !== null}
        title={t(`${PREFIX}.delete.title`)}
        message={t(`${PREFIX}.delete.message`, { name: deleting?.name ?? "" })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void controller.remove(deleting.id);
          setDeleting(null);
        }}
      />
    </TkPageFrame>
  );
});

/**
 * Scheduled tasks on the browser host: tasks that run on the backend agent runner (ADR-123 decision
 * 11), each writing its result into its own chat. Desktop keeps the local OpenClaw cron page in
 * `pages/crons/`, which has model, thinking and channel delivery settings this page does not.
 */
export function BackendScheduledTasksPage() {
  return (
    <ScheduledTasksProvider>
      <BackendScheduledTasksPageView />
    </ScheduledTasksProvider>
  );
}
