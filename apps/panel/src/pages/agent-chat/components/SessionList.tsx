import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkButton,
  TkConfirmDialog,
  TkEmptyState,
  TkField,
  TkLoadingState,
  TkMenu,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmented,
  type TkMenuItem,
} from "../../../components/design-system/index.js";
import { ChannelBadge } from "./ChannelBadge.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";

interface Target {
  id: string;
  title: string;
}

/** The person's chats: open, start, rename, pin, archive, delete. */
export const SessionList = observer(function SessionList({ onOpened }: { onOpened: () => void }) {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  // Ids and primitive text only: the nodes behind them can be replaced by a refresh.
  const [renaming, setRenaming] = useState<Target | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleting, setDeleting] = useState<Target | null>(null);

  const archivedView = store.sessionsView === "ARCHIVED";
  const running = store.runningSessionIds;
  const sessions = store.orderedSessions.map((session) => ({
    id: session.id,
    title: session.title,
    pinned: session.pinned,
    archived: session.archivedAt !== null,
    channel: session.channel,
  }));
  const activeId = store.activeSessionId;

  function menuItems(session: (typeof sessions)[number]): TkMenuItem[] {
    const target = { id: session.id, title: session.title };
    return [
      {
        id: "rename",
        label: t("agentChat.menu.rename"),
        onSelect: () => {
          setRenameDraft(target.title);
          setRenaming(target);
        },
      },
      {
        id: "pin",
        label: session.pinned ? t("agentChat.menu.unpin") : t("agentChat.menu.pin"),
        onSelect: () => void controller.setPinned(target.id, !session.pinned),
      },
      {
        id: "archive",
        label: session.archived ? t("agentChat.menu.unarchive") : t("agentChat.menu.archive"),
        onSelect: () => void controller.setArchived(target.id, !session.archived),
      },
      { type: "separator", id: "separator" },
      {
        id: "delete",
        label: t("agentChat.menu.delete"),
        tone: "danger",
        onSelect: () => setDeleting(target),
      },
    ];
  }

  return (
    <TkPanel padding="none" className="agent-chat-sessions">
      <TkPanelHeader
        headingLevel={2}
        title={t("agentChat.sessions.title")}
        actions={
          <TkButton
            size="sm"
            variant="primary"
            onClick={() => void controller.newChat().then(onOpened)}
          >
            {t("agentChat.newChat")}
          </TkButton>
        }
      />
      <TkPanelBody scroll>
        <TkSegmented
          label={t("agentChat.sessions.title")}
          size="sm"
          value={store.sessionsView}
          onChange={(value) => void controller.showSessions(value as "ACTIVE" | "ARCHIVED")}
          items={[
            { id: "ACTIVE", label: t("agentChat.sessions.active") },
            { id: "ARCHIVED", label: t("agentChat.sessions.archived") },
          ]}
        />
        {!store.sessionsLoaded && store.sessionsLoading && (
          <TkLoadingState size="inline" label={t("agentChat.loading")} />
        )}
        {store.sessionsLoaded && sessions.length === 0 && (
          <TkEmptyState
            title={
              archivedView ? t("agentChat.sessions.emptyArchived") : t("agentChat.sessions.empty")
            }
          />
        )}
        <ul className="agent-chat-session-list">
          {sessions.map((session) => (
            <li
              key={session.id}
              className={`agent-chat-session${session.id === activeId ? " agent-chat-session-active" : ""}`}
            >
              <button
                type="button"
                className="agent-chat-session-open"
                aria-current={session.id === activeId ? "true" : undefined}
                onClick={() => {
                  void controller.openSession(session.id);
                  onOpened();
                }}
              >
                {session.pinned && (
                  <span className="agent-chat-session-pin" aria-label={t("agentChat.pinned")} />
                )}
                <span className="agent-chat-session-title">
                  {session.title || t("agentChat.untitled")}
                </span>
                {session.channel && <ChannelBadge channel={session.channel} />}
                {running.has(session.id) && (
                  <span
                    className="agent-chat-session-running"
                    role="status"
                    aria-label={t("agentChat.working")}
                  />
                )}
              </button>
              <TkMenu
                label={t("agentChat.menu.label")}
                triggerLabel="…"
                triggerAriaLabel={t("agentChat.menu.label")}
                triggerVariant="ghost"
                triggerSize="sm"
                placement="bottom-end"
                items={menuItems(session)}
              />
            </li>
          ))}
        </ul>
        {store.sessionsNextCursor && (
          <TkButton
            size="sm"
            variant="ghost"
            loading={store.sessionsLoading}
            onClick={() => void controller.loadMoreSessions()}
          >
            {t("agentChat.sessions.loadMore")}
          </TkButton>
        )}
      </TkPanelBody>

      <TkModal
        isOpen={renaming !== null}
        onClose={() => setRenaming(null)}
        title={t("agentChat.rename.title")}
        hideHeader
        size="sm"
        padding="none"
      >
        <TkModalHeader title={t("agentChat.rename.title")} />
        <TkModalBody scroll>
          <TkField
            width="full"
            label={t("agentChat.rename.label")}
            value={renameDraft}
            maxLength={200}
            autoFocus
            onChange={(event) => setRenameDraft(event.target.value)}
          />
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" onClick={() => setRenaming(null)}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="primary"
              disabled={!renameDraft.trim()}
              onClick={() => {
                if (renaming) void controller.rename(renaming.id, renameDraft);
                setRenaming(null);
              }}
            >
              {t("common.save")}
            </TkButton>
          }
        />
      </TkModal>
      <TkConfirmDialog
        isOpen={deleting !== null}
        title={t("agentChat.delete.title")}
        message={t("agentChat.delete.message", {
          title: deleting?.title || t("agentChat.untitled"),
        })}
        confirmLabel={t("agentChat.menu.delete")}
        cancelLabel={t("common.cancel")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void controller.remove(deleting.id);
          setDeleting(null);
        }}
      />
    </TkPanel>
  );
});
