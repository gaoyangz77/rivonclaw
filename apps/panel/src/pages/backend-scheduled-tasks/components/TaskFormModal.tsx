import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkPanel,
  TkPanelBody,
  TkSegmented,
  TkSelect,
  TkTextArea,
} from "../../../components/design-system/index.js";
import { formatLocalizedTimeZoneLabel } from "../../../lib/format-datetime.js";
import { useToolDisplayLabel } from "../../../lib/tool-display.js";
import { useScheduledTasksController, useScheduledTasksStore } from "../ScheduledTasksProvider.js";
import { failureOf, type ScheduledTaskFailure } from "../scheduled-task-errors.js";
import {
  draftFromTask,
  newDraft,
  timeZoneOptions,
  toCreateInput,
  toLocalInputValue,
  toUpdateInput,
  validateDraft,
  type DraftErrors,
  type TaskDraft,
} from "../scheduled-task-form.js";

const PREFIX = "backendScheduledTasks";

interface TaskFormModalProps {
  /** The task being edited; null creates a new one. */
  taskId: string | null;
  onClose: () => void;
}

/**
 * Create or edit a task. The draft is plain text and primitives (a draft, not the task), so a
 * background refresh of the list cannot disturb what the person is typing; saving sends the whole
 * draft and the controller puts the backend's answer in the store.
 */
export const TaskFormModal = observer(function TaskFormModal({
  taskId,
  onClose,
}: TaskFormModalProps) {
  const { t, i18n } = useTranslation();
  const store = useScheduledTasksStore();
  const controller = useScheduledTasksController();
  const toolLabel = useToolDisplayLabel();
  const limits = store.limits;
  const [draft, setDraft] = useState<TaskDraft | null>(() => {
    if (!limits) return null;
    const task = taskId ? store.task(taskId) : null;
    return task ? draftFromTask(task) : newDraft(limits);
  });
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<ScheduledTaskFailure | null>(null);

  // Naming every zone the browser knows is the costly part: it follows the zone and the language,
  // not each keystroke in the other fields.
  const draftZone = draft?.timeZone ?? "";
  const zones = useMemo(
    () =>
      timeZoneOptions(draftZone).map((zone) => ({
        zone,
        label: formatLocalizedTimeZoneLabel(zone, i18n.language),
      })),
    [draftZone, i18n.language],
  );

  if (!limits || !draft) return null;
  const editing = taskId !== null;
  const maxTasks = limits.maxTasksPerUser;
  const errors: DraftErrors = attempted ? validateDraft(draft, limits) : {};
  const tools = [...limits.availableToolIds];

  function update<K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function chooseKind(kind: GQL.ScheduleKind) {
    setDraft((current) => {
      if (!current) return current;
      // An at-schedule opens on a time in the future rather than on an empty field.
      const atLocal =
        kind === GQL.ScheduleKind.At && !current.atLocal
          ? toLocalInputValue(new Date(Date.now() + 3_600_000))
          : current.atLocal;
      return { ...current, kind, atLocal };
    });
  }

  function toggleTool(id: GQL.ToolId, on: boolean) {
    setDraft((current) => {
      if (!current) return current;
      const without = current.toolIds.filter((existing) => existing !== id);
      return { ...current, toolIds: on ? [...without, id] : without };
    });
  }

  function errorText(code: string | undefined): string | undefined {
    if (!code) return undefined;
    return t(`${PREFIX}.form.error.${code}`, {
      minutes: limits!.minIntervalMinutes,
      max: limits!.maxTimeoutSeconds,
    });
  }

  async function submit() {
    if (!draft) return;
    setAttempted(true);
    if (Object.keys(validateDraft(draft, limits!)).length > 0) return;
    setSaving(true);
    setFailure(null);
    try {
      if (taskId) await controller.update(taskId, toUpdateInput(draft));
      else await controller.create(toCreateInput(draft));
      onClose();
    } catch (error) {
      setFailure(failureOf(error));
      setSaving(false);
    }
  }

  const showDetail = failure && (failure.code === "BAD_USER_INPUT" || failure.code === "OTHER");

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={t(editing ? `${PREFIX}.form.editTitle` : `${PREFIX}.form.createTitle`)}
      size="lg"
      padding="none"
    >
      <TkModalBody>
        <TkFormStack>
          {failure && (
            <TkAlert
              tone="danger"
              title={t(`${PREFIX}.error.${failure.code}`, { count: maxTasks })}
            >
              {showDetail ? failure.detail : null}
            </TkAlert>
          )}

          <TkField
            width="lg"
            label={t(`${PREFIX}.form.name`)}
            value={draft.name}
            error={errorText(errors.name)}
            onChange={(event) => update("name", event.target.value)}
          />
          <TkField
            width="lg"
            label={t(`${PREFIX}.form.description`)}
            value={draft.description}
            error={errorText(errors.description)}
            onChange={(event) => update("description", event.target.value)}
          />

          <TkTextArea
            id="bst-message"
            rows={6}
            label={t(`${PREFIX}.form.message`)}
            value={draft.message}
            error={errorText(errors.message)}
            hint={t(`${PREFIX}.form.messageHint`)}
            onChange={(event) => update("message", event.target.value)}
          />

          <div className="tk-v1-field">
            <span className="tk-v1-label">{t(`${PREFIX}.form.kind`)}</span>
            <TkSegmented
              label={t(`${PREFIX}.form.kind`)}
              value={draft.kind}
              onChange={(value) => chooseKind(value as GQL.ScheduleKind)}
              items={[
                { id: GQL.ScheduleKind.Cron, label: t(`${PREFIX}.form.kindCron`) },
                { id: GQL.ScheduleKind.Every, label: t(`${PREFIX}.form.kindEvery`) },
                { id: GQL.ScheduleKind.At, label: t(`${PREFIX}.form.kindAt`) },
              ]}
            />
          </div>

          {draft.kind === GQL.ScheduleKind.At && (
            <TkField
              type="datetime-local"
              width="md"
              label={t(`${PREFIX}.form.at`)}
              value={draft.atLocal}
              error={errorText(errors.at)}
              hint={t(`${PREFIX}.form.atHint`)}
              onChange={(event) => update("atLocal", event.target.value)}
            />
          )}
          {draft.kind === GQL.ScheduleKind.Every && (
            <div className="bst-form-row">
              <TkField
                type="number"
                min={1}
                width="xs"
                label={t(`${PREFIX}.form.every`)}
                value={draft.everyValue}
                error={errorText(errors.every)}
                onChange={(event) => update("everyValue", event.target.value)}
              />
              <TkSelect
                width="sm"
                label={t(`${PREFIX}.form.everyUnit`)}
                value={draft.everyUnit}
                onChange={(event) => update("everyUnit", event.target.value as GQL.EveryUnit)}
              >
                {Object.values(GQL.EveryUnit).map((unit) => (
                  <option key={unit} value={unit}>
                    {t(`${PREFIX}.form.unit.${unit}`)}
                  </option>
                ))}
              </TkSelect>
            </div>
          )}
          {draft.kind === GQL.ScheduleKind.Cron && (
            <TkField
              width="md"
              label={t(`${PREFIX}.form.cron`)}
              value={draft.cronExpr}
              error={errorText(errors.cron)}
              hint={t(`${PREFIX}.form.cronHint`)}
              spellCheck={false}
              onChange={(event) => update("cronExpr", event.target.value)}
            />
          )}

          <TkSelect
            width="lg"
            label={t(`${PREFIX}.form.timeZone`)}
            value={draft.timeZone}
            hint={errorText(errors.timeZone) ?? t(`${PREFIX}.form.timeZoneHint`)}
            onChange={(event) => update("timeZone", event.target.value)}
          >
            {zones.map(({ zone, label }) => (
              <option key={zone} value={zone}>
                {label}
              </option>
            ))}
          </TkSelect>

          <TkField
            type="number"
            min={30}
            max={limits.maxTimeoutSeconds}
            width="sm"
            label={t(`${PREFIX}.form.timeout`)}
            value={draft.timeoutSeconds}
            error={errorText(errors.timeout)}
            hint={t(`${PREFIX}.form.timeoutHint`, { max: limits.maxTimeoutSeconds })}
            onChange={(event) => update("timeoutSeconds", event.target.value)}
          />

          <div className="tk-v1-field">
            <div className="bst-tools-header">
              <span className="tk-v1-label">{t(`${PREFIX}.form.tools`)}</span>
              <span className="bst-tools-actions">
                <TkButton
                  size="sm"
                  variant="ghost"
                  onClick={() => update("toolIds", [...tools] as GQL.ToolId[])}
                >
                  {t(`${PREFIX}.form.selectAll`)}
                </TkButton>
                <TkButton size="sm" variant="ghost" onClick={() => update("toolIds", [])}>
                  {t(`${PREFIX}.form.selectNone`)}
                </TkButton>
              </span>
            </div>
            <TkPanel variant="subtle" padding="none">
              <TkPanelBody scroll className="bst-tools-list">
                {tools.map((id) => (
                  <label key={id} className="form-checkbox-row">
                    <input
                      type="checkbox"
                      checked={draft.toolIds.includes(id as GQL.ToolId)}
                      onChange={(event) => toggleTool(id as GQL.ToolId, event.target.checked)}
                    />
                    <span className="form-checkbox-label">{toolLabel(id)}</span>
                  </label>
                ))}
              </TkPanelBody>
            </TkPanel>
            <div className="tk-v1-field-support">{t(`${PREFIX}.form.toolsHint`)}</div>
          </div>

          {draft.kind === GQL.ScheduleKind.At && (
            <label className="form-checkbox-row">
              <input
                type="checkbox"
                checked={draft.deleteAfterRun}
                onChange={(event) => update("deleteAfterRun", event.target.checked)}
              />
              <span className="form-checkbox-label">{t(`${PREFIX}.form.deleteAfterRun`)}</span>
            </label>
          )}
          {!editing && (
            <label className="form-checkbox-row">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(event) => update("enabled", event.target.checked)}
              />
              <span className="form-checkbox-label">{t(`${PREFIX}.form.enabled`)}</span>
            </label>
          )}
        </TkFormStack>
      </TkModalBody>

      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose} disabled={saving}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="primary" onClick={() => void submit()} loading={saving}>
            {t(editing ? `${PREFIX}.form.save` : `${PREFIX}.form.create`)}
          </TkButton>
        }
      />
    </TkModal>
  );
});
