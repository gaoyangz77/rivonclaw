import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Archive, ArchiveRestore, MoreHorizontal, Search, SquarePen, X } from "lucide-react";
import {
  TkButton,
  TkConfirmDialog,
  TkEmptyState,
  TkField,
  TkIconButton,
  TkMenu,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkSegmented,
  TkSkeleton,
  type TkMenuItem,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { ChannelBadge, type ChatChannel } from "./ChannelBadge.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";
import {
  SESSION_TIME_GROUPS,
  sessionMatchesQuery,
  sessionTimeGroup,
  sessionTimeLabel,
  type SessionTimeGroup,
} from "../agent-chat-session-groups.js";

interface Target {
  id: string;
  title: string;
}

interface Row {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  channel: ChatChannel | null;
  lastMessageAt: string;
}

/** The title with the part the person searched for marked; the text (and so the row's name) is unchanged. */
function highlight(title: string, query: string): ReactNode {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return title;
  const index = title.toLocaleLowerCase().indexOf(needle);
  if (index < 0) return title;
  return (
    <>
      {title.slice(0, index)}
      <mark className="tk-v1-chat-session-mark">{title.slice(index, index + needle.length)}</mark>
      {title.slice(index + needle.length)}
    </>
  );
}

/** The person's chats: find, open, start, rename, pin, archive and restore, delete. */
export const SessionList = observer(function SessionList({
  onOpened,
  onClose,
}: {
  onOpened: () => void;
  /** Closes the list where it covers the chat (the narrow layout). */
  onClose?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  // Ids and primitive text only: the nodes behind them can be replaced by a refresh.
  const [renaming, setRenaming] = useState<Target | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [deleting, setDeleting] = useState<Target | null>(null);
  const [query, setQuery] = useState("");

  const archivedView = store.sessionsView === "ARCHIVED";
  const running = store.runningSessionIds;
  const activeId = store.activeSessionId;
  const now = new Date();
  const yesterday = t("agentChat.sessions.groups.yesterday");
  const rows: Row[] = store.orderedSessions.map((session) => ({
    id: session.id,
    title: session.title,
    pinned: session.pinned,
    archived: session.archivedAt !== null,
    channel: session.channel,
    lastMessageAt: session.lastMessageAt,
  }));
  const searching = query.trim().length > 0;
  const visible = searching
    ? rows.filter((row) => sessionMatchesQuery(row.title || t("agentChat.untitled"), query))
    : rows;

  // Pinned chats lead; the rest fall into calendar buckets by their last activity.
  const groups: Array<{ id: "pinned" | SessionTimeGroup; label: string; rows: Row[] }> = [];
  if (!archivedView) {
    const pinned = visible.filter((row) => row.pinned);
    if (pinned.length > 0) groups.push({ id: "pinned", label: t("agentChat.sessions.pinnedGroup"), rows: pinned });
  }
  for (const group of SESSION_TIME_GROUPS) {
    const inGroup = visible.filter(
      (row) => (archivedView || !row.pinned) && sessionTimeGroup(row.lastMessageAt, now) === group,
    );
    if (inGroup.length > 0) groups.push({ id: group, label: t(`agentChat.sessions.groups.${group}`), rows: inGroup });
  }

  const countLabel = `${rows.length}${store.sessionsNextCursor ? "+" : ""}`;
  const tabLabel = (label: string, selected: boolean) =>
    selected && store.sessionsLoaded && rows.length > 0 ? (
      <>
        {label}
        <span className="tk-v1-chat-rail-tab-count">{countLabel}</span>
      </>
    ) : (
      label
    );

  function menuItems(session: Row): TkMenuItem[] {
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

  function submitRename() {
    if (!renaming || !renameDraft.trim()) return;
    void controller.rename(renaming.id, renameDraft);
    setRenaming(null);
  }

  function renderRows(items: readonly Row[]) {
    return (
      <ul className="tk-v1-chat-session-list">
        {items.map((session) => {
          const active = session.id === activeId;
          const title = session.title || t("agentChat.untitled");
          const time = sessionTimeLabel(session.lastMessageAt, now, i18n.language, yesterday);
          return (
            <li
              key={session.id}
              className={`tk-v1-chat-session-item${active ? " is-active" : ""}${
                session.archived ? " is-archived" : ""
              }`}
            >
              <button
                type="button"
                className="tk-v1-chat-session-open"
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  void controller.openSession(session.id);
                  onOpened();
                }}
              >
                <TkHoverTip className="tk-v1-chat-session-title" label={title} onlyWhenClipped>
                  {highlight(title, query)}
                </TkHoverTip>
                {session.channel && <ChannelBadge channel={session.channel} />}
                {running.has(session.id) && (
                  <span
                    className="tk-v1-chat-session-beacon"
                    role="status"
                    aria-label={t("agentChat.working")}
                  />
                )}
              </button>
              <div className="tk-v1-chat-session-trail">
                {time ? (
                  <time className="tk-v1-chat-session-time" dateTime={session.lastMessageAt} aria-hidden="true">
                    {time}
                  </time>
                ) : null}
                <div className="tk-v1-chat-session-actions">
                  {session.archived ? (
                    <TkButton
                      size="sm"
                      variant="ghost"
                      className="tk-v1-chat-session-restore"
                      title={t("agentChat.menu.unarchive")}
                      leadingIcon={<ArchiveRestore size={13} aria-hidden="true" />}
                      onClick={() => void controller.setArchived(session.id, false)}
                    >
                      {t("agentChat.sessions.restore")}
                    </TkButton>
                  ) : null}
                  <TkMenu
                    label={t("agentChat.menu.label")}
                    triggerLabel={<MoreHorizontal size={15} aria-hidden="true" />}
                    triggerAriaLabel={t("agentChat.menu.label")}
                    triggerVariant="ghost"
                    triggerSize="sm"
                    placement="bottom-end"
                    items={menuItems(session)}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  const listEmpty = store.sessionsLoaded && rows.length === 0;

  return (
    <aside
      className={`tk-v1-chat-rail${archivedView ? " is-archived-view" : ""}`}
      aria-label={t("agentChat.sessions.title")}
    >
      <div className="tk-v1-chat-rail-head">
        <h2 className="tk-v1-chat-rail-title">{t("agentChat.sessions.title")}</h2>
        <div className="tk-v1-chat-rail-head-actions">
          <TkButton
            size="sm"
            variant="secondary"
            className="tk-v1-chat-rail-new"
            leadingIcon={<SquarePen size={13} aria-hidden="true" />}
            onClick={() => void controller.newChat().then(onOpened)}
          >
            {t("agentChat.newChat")}
          </TkButton>
          {onClose ? (
            <TkIconButton
              size="sm"
              variant="ghost"
              className="tk-v1-chat-rail-close"
              label={t("agentChat.sessions.closeList")}
              onClick={onClose}
            >
              <X size={16} aria-hidden="true" />
            </TkIconButton>
          ) : null}
        </div>
      </div>

      <div className="tk-v1-chat-rail-tools">
        <TkField
          type="search"
          className="tk-v1-chat-rail-search"
          label={t("agentChat.sessions.search")}
          hideLabel
          placeholder={t("agentChat.sessions.search")}
          value={query}
          autoComplete="off"
          spellCheck={false}
          prefix={<Search size={14} aria-hidden="true" />}
          suffix={
            searching ? (
              <TkIconButton
                size="sm"
                variant="ghost"
                label={t("agentChat.sessions.clearSearch")}
                onClick={() => setQuery("")}
              >
                <X size={13} aria-hidden="true" />
              </TkIconButton>
            ) : undefined
          }
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault();
              setQuery("");
            }
          }}
        />
        <TkSegmented
          label={t("agentChat.sessions.title")}
          size="sm"
          className="tk-v1-chat-rail-tabs"
          value={store.sessionsView}
          onChange={(value) => void controller.showSessions(value as "ACTIVE" | "ARCHIVED")}
          items={[
            { id: "ACTIVE", label: tabLabel(t("agentChat.sessions.active"), !archivedView) },
            { id: "ARCHIVED", label: tabLabel(t("agentChat.sessions.archived"), archivedView) },
          ]}
        />
      </div>

      <div className="tk-v1-chat-rail-body">
        {archivedView && !listEmpty ? (
          <p className="tk-v1-chat-rail-notice">
            <Archive size={13} aria-hidden="true" />
            <span>{t("agentChat.sessions.archivedNotice")}</span>
          </p>
        ) : null}

        {!store.sessionsLoaded && store.sessionsLoading && (
          <TkSkeleton variant="list" rows={6} label={t("agentChat.loading")} className="tk-v1-chat-rail-skeleton" />
        )}

        {listEmpty && (
          <TkEmptyState
            headingLevel={3}
            className="tk-v1-chat-rail-empty"
            icon={archivedView ? <Archive size={18} strokeWidth={1.75} aria-hidden="true" /> : undefined}
            title={archivedView ? t("agentChat.sessions.emptyArchived") : t("agentChat.sessions.empty")}
            description={
              archivedView ? t("agentChat.sessions.emptyArchivedHint") : t("agentChat.sessions.emptyHint")
            }
          />
        )}

        {searching && visible.length === 0 && rows.length > 0 ? (
          <div className="tk-v1-chat-rail-nomatch" role="status">
            <span>{t("agentChat.sessions.noMatches", { query: query.trim() })}</span>
            <TkButton size="sm" variant="ghost" onClick={() => setQuery("")}>
              {t("agentChat.sessions.clearSearch")}
            </TkButton>
          </div>
        ) : null}

        {groups.map((group) => (
          <section key={group.id} className="tk-v1-chat-rail-group" aria-label={group.label}>
            <h3 className="tk-v1-chat-rail-group-label">{group.label}</h3>
            {renderRows(group.rows)}
          </section>
        ))}

        {store.sessionsNextCursor && (
          <TkButton
            size="sm"
            variant="ghost"
            className="tk-v1-chat-rail-more"
            loading={store.sessionsLoading}
            onClick={() => void controller.loadMoreSessions()}
          >
            {t("agentChat.sessions.loadMore")}
          </TkButton>
        )}
      </div>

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
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submitRename();
              }
            }}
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
              onClick={submitRename}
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
    </aside>
  );
});
