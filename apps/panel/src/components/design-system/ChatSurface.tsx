import { useId, useState, type HTMLAttributes, type ReactNode, type RefObject } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Loader2,
  Lock,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Store,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { TkButton, TkTableFrame } from "./Primitives.js";
import { TkCollapsible } from "./Collapsible.js";
import { TkSignalTrace } from "./SignalTrace.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkAgentMarkProps {
  /** Visual size in pixels. */
  size?: number;
  /** Kinetic state: poised idle, orbital thinking, or rhythmic streaming. */
  state?: "idle" | "thinking" | "streaming";
  className?: string;
}

/**
 * Bespoke TK Copilot Agent emblem derived from the TK brand-mark geometry:
 * cobalt precision blade + teal chevron enclosing a luminous cyan prism core.
 * Zero generic AI sparkles; adapts kinetically across idle, thinking, and streaming.
 */
export function TkAgentMark({ size = 18, state = "idle", className }: TkAgentMarkProps) {
  const uid = useId().replace(/:/g, "");
  const blueId = `tk-agent-blue-${uid}`;
  const tealId = `tk-agent-teal-${uid}`;
  const coreId = `tk-agent-core-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cx("tk-v1-agent-mark", `is-${state}`, className)}
    >
      <defs>
        <linearGradient id={blueId} x1="4" y1="3" x2="18" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={tealId} x1="15" y1="5" x2="29" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id={coreId} x1="12" y1="11" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {/* Orbital precision arc — visible during thinking/streaming */}
      <circle
        className="tk-v1-agent-mark-orbit"
        cx="16"
        cy="16"
        r="14.2"
        stroke={`url(#${tealId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="24 66"
      />
      {/* Left slanted precision T-blade (cobalt) */}
      <path
        className="tk-v1-agent-mark-blade-left"
        d="M5.5 6.5H19.2L17.8 11.1H12.9L11.4 25.5L6.8 27L8.4 11.1H4.5L5.5 6.5Z"
        fill={`url(#${blueId})`}
      />
      {/* Right precision K-chevron (teal) */}
      <path
        className="tk-v1-agent-mark-blade-right"
        d="M17.2 12.2L23.4 6.5H28L21.5 13.4L27.6 25.5H22.6L17.8 16.5L15.4 18.6L14.8 25.5H13.2L14.2 14.8L17.2 12.2Z"
        fill={`url(#${tealId})`}
      />
      {/* Luminous cyan prism core bridging T & K */}
      <path
        className="tk-v1-agent-mark-core"
        d="M14.2 15.2L17.8 13.1L17.1 17.8L13.5 19.9L14.2 15.2Z"
        fill={`url(#${coreId})`}
      />
    </svg>
  );
}

export interface TkChatCanvasProps extends HTMLAttributes<HTMLDivElement> {
  railCollapsed?: boolean;
  mobileListOpen?: boolean;
  /** Narrow layout: the list is a drawer over the chat, and a tap on the dimmed chat closes it. */
  onMobileListClose?: () => void;
  mobileListCloseLabel?: string;
  draggingFiles?: boolean;
  dropLabel?: string;
}

/** Edge-to-edge copilot chat shell: recessed session rail beside an open editorial stage. */
export function TkChatCanvas({
  railCollapsed = false,
  mobileListOpen = false,
  onMobileListClose,
  mobileListCloseLabel,
  draggingFiles = false,
  dropLabel,
  className,
  children,
  ...props
}: TkChatCanvasProps) {
  return (
    <div
      className={cx(
        "tk-v1-chat-canvas",
        railCollapsed && "is-rail-collapsed",
        mobileListOpen && "is-mobile-list-open",
        className,
      )}
      {...props}
    >
      {children}
      {onMobileListClose ? (
        <button
          type="button"
          className="tk-v1-chat-drawer-scrim"
          aria-label={mobileListCloseLabel}
          tabIndex={-1}
          onClick={onMobileListClose}
        />
      ) : null}
      {draggingFiles && dropLabel ? (
        <div className="tk-v1-chat-drop-overlay" role="status" aria-live="polite">
          <div className="tk-v1-chat-drop-card">
            <Upload size={16} aria-hidden="true" />
            <span>{dropLabel}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface TkChatToolCapsuleProps extends HTMLAttributes<HTMLDivElement> {
  state: "running" | "done" | "failed";
  label: string;
  files?: ReactNode;
}

/** Kinetic tool execution pill aligned with assistant turns: shimmers while running, settles cleanly. */
export function TkChatToolCapsule({
  state,
  label,
  files,
  className,
  ...props
}: TkChatToolCapsuleProps) {
  return (
    <div className={cx("tk-v1-chat-tool-wrap", className)} {...props}>
      <div className={cx("tk-v1-chat-tool-capsule", `is-${state}`)}>
        <span className="tk-v1-chat-tool-icon" aria-hidden="true">
          {state === "running" ? (
            <Loader2 size={14} />
          ) : state === "failed" ? (
            <AlertCircle size={14} />
          ) : (
            <CheckCircle2 size={14} />
          )}
        </span>
        <span className="tk-v1-chat-tool-label">{label}</span>
      </div>
      {files}
    </div>
  );
}

export interface TkChatWorkingIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
}

/** Live queued/working turn row: bare bespoke TK Agent mark beside native Design System v1.2 TkSignalTrace. */
export function TkChatWorkingIndicator({
  label,
  className,
  ...props
}: TkChatWorkingIndicatorProps) {
  return (
    <div className={cx("tk-v1-chat-working", className)} {...props}>
      <span className="tk-v1-chat-ai-avatar is-streaming" aria-hidden="true">
        <TkAgentMark size={20} state="thinking" />
      </span>
      <TkSignalTrace
        state="thinking"
        compact
        label={label}
        className="tk-v1-chat-working-trace"
      />
    </div>
  );
}

export type TkChatFileTone = "sheet" | "pdf" | "doc" | "media" | "neutral";

export function classifyChatFile(name: string): { ext: string; tone: TkChatFileTone } {
  const dot = name.lastIndexOf(".");
  const raw = dot > 0 && dot < name.length - 1 ? name.slice(dot + 1).toUpperCase() : "FILE";
  const ext = raw.length > 5 ? raw.slice(0, 5) : raw;
  if (["XLSX", "XLS", "CSV", "TSV"].includes(raw)) return { ext, tone: "sheet" };
  if (raw === "PDF") return { ext, tone: "pdf" };
  if (["MD", "TXT", "JSON", "DOC", "DOCX", "HTML"].includes(raw)) return { ext, tone: "doc" };
  if (["PNG", "JPG", "JPEG", "WEBP", "GIF", "SVG"].includes(raw)) return { ext, tone: "media" };
  return { ext, tone: "neutral" };
}

export interface TkChatStarterItem {
  id: "restock" | "reviews" | "creators" | "report";
  label: string;
  prompt: string;
}

function StarterIcon({ id }: { id: TkChatStarterItem["id"] }) {
  switch (id) {
    case "restock":
      return <TrendingUp size={15} aria-hidden="true" />;
    case "reviews":
      return <ShieldAlert size={15} aria-hidden="true" />;
    case "creators":
      return <Users size={15} aria-hidden="true" />;
    case "report":
      return <FileSpreadsheet size={15} aria-hidden="true" />;
  }
}

/** Operational one-click starter cards shown inside the empty Launchpad when no shop card strip is active. */
export function TkChatStarterGrid({
  items,
  onSelect,
}: {
  items: readonly TkChatStarterItem[];
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="tk-v1-chat-starter-grid" data-testid="agent-chat-starters">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="tk-v1-chat-starter-card"
          onClick={() => onSelect(item.prompt)}
        >
          <span className="tk-v1-chat-starter-inner">
            <span className="tk-v1-chat-starter-head">
              <span className="tk-v1-chat-starter-icon">
                <StarterIcon id={item.id} />
              </span>
              <span className="tk-v1-chat-starter-label">{item.label}</span>
              <span className="tk-v1-chat-starter-arrow" aria-hidden="true">
                <ArrowUpRight size={14} />
              </span>
            </span>
            <span className="tk-v1-chat-starter-prompt">{item.prompt}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

export interface TkChatLaunchpadProps {
  title: string;
  description: string;
  children?: ReactNode;
}

/** Calm empty-state greeting anchored in the center of the open chat stage. */
export function TkChatLaunchpad({ title, description, children }: TkChatLaunchpadProps) {
  return (
    <section className="tk-v1-chat-launchpad">
      <div className="tk-v1-chat-launchpad-emblem" aria-hidden="true">
        <TkAgentMark size={30} state="idle" />
      </div>
      <h3 className="tk-v1-chat-launchpad-title">{title}</h3>
      <p className="tk-v1-chat-launchpad-desc">{description}</p>
      {children ? <div className="tk-v1-chat-launchpad-prompts">{children}</div> : null}
    </section>
  );
}

/* ===== Antigravity-Style Glass-Box Collapsible Execution Trace ===== */

export interface TkChatTraceGroupProps extends HTMLAttributes<HTMLDivElement> {
  state: "running" | "done" | "failed";
  summary: string;
  count?: number;
  /** Starts expanded while live or when carrying deliverable files; settles collapsed when done. */
  defaultExpanded?: boolean;
  /** Keep expanded while active so users watch live tool execution without extra clicks. */
  keepOpen?: boolean;
  children: ReactNode;
}

export function TkChatTraceGroup({
  state,
  summary,
  count,
  defaultExpanded = false,
  keepOpen = false,
  className,
  children,
  ...props
}: TkChatTraceGroupProps) {
  const [userExpanded, setUserExpanded] = useState<boolean | null>(null);
  const expanded = userExpanded ?? (keepOpen || defaultExpanded);
  const panelId = useId();

  return (
    <div
      className={cx(
        "tk-v1-chat-trace",
        `is-${state}`,
        expanded && "is-expanded",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        className="tk-v1-chat-trace-toggle"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setUserExpanded(!expanded)}
      >
        <span className="tk-v1-chat-trace-status-icon" aria-hidden="true">
          {state === "running" ? (
            <Loader2 size={14} />
          ) : state === "failed" ? (
            <AlertCircle size={14} />
          ) : (
            <CheckCircle2 size={14} />
          )}
        </span>
        <span className="tk-v1-chat-trace-summary">{summary}</span>
        {typeof count === "number" && count > 1 ? (
          <span className="tk-v1-chat-trace-count">{count}</span>
        ) : null}
        <ChevronRight size={14} className="tk-v1-chat-trace-chevron" aria-hidden="true" />
      </button>
      <TkCollapsible id={panelId} open={expanded} className="tk-v1-chat-trace-collapse">
        <ol className="tk-v1-chat-trace-list">{children}</ol>
      </TkCollapsible>
    </div>
  );
}

export interface TkChatTraceStepProps extends HTMLAttributes<HTMLLIElement> {
  state: "running" | "done" | "failed";
  /** Operator-facing business description (e.g. "Querying 7-day shop orders"). */
  title: string;
  /** Underlying audit label (e.g. "Ran query_shop_orders") kept legible for traceability. */
  auditLabel?: string;
  files?: ReactNode;
}

export function TkChatTraceStep({
  state,
  title,
  auditLabel,
  files,
  className,
  ...props
}: TkChatTraceStepProps) {
  return (
    <li className={cx("tk-v1-chat-trace-step", `is-${state}`, className)} {...props}>
      <span className="tk-v1-chat-trace-node" aria-hidden="true">
        {state === "running" ? (
          <Loader2 size={12} />
        ) : state === "failed" ? (
          <AlertCircle size={12} />
        ) : (
          <Check size={11} />
        )}
      </span>
      <div className="tk-v1-chat-trace-step-content">
        <div className="tk-v1-chat-trace-step-row">
          <span className="tk-v1-chat-trace-step-title">{title}</span>
          {auditLabel && auditLabel !== title ? (
            <span className="tk-v1-chat-trace-step-meta">{auditLabel}</span>
          ) : null}
        </div>
        {files ? <div className="tk-v1-chat-trace-step-files">{files}</div> : null}
      </div>
    </li>
  );
}

/* ===== B2B Action Proposal Card & Immutable Execution Receipt ===== */

export interface TkChatActionRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface TkChatActionCardProps {
  title: string;
  riskLabel: string;
  riskTone?: "warning" | "info" | "danger";
  scope?: string;
  rows: readonly TkChatActionRow[];
  approveLabel: string;
  cancelLabel: string;
  approvedLabel: string;
  cancelledLabel: string;
  onApprove?: () => void;
  onCancel?: () => void;
}

/**
 * Human-in-the-loop gate for external B2B mutations (creator outreach, sample approval, CS rules).
 * Shows explicit impact scope & key-value diff before commit, then seals into an execution receipt.
 */
export function TkChatActionCard({
  title,
  riskLabel,
  riskTone = "warning",
  scope,
  rows,
  approveLabel,
  cancelLabel,
  approvedLabel,
  cancelledLabel,
  onApprove,
  onCancel,
}: TkChatActionCardProps) {
  const [decision, setDecision] = useState<"pending" | "approved" | "cancelled">("pending");
  const [decidedAt, setDecidedAt] = useState<string>("");

  function commit(next: "approved" | "cancelled") {
    setDecision(next);
    setDecidedAt(
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    );
    if (next === "approved") onApprove?.();
    else onCancel?.();
  }

  return (
    <section
      className={cx("tk-v1-chat-action-card", `is-${decision}`, `tone-${riskTone}`)}
      data-testid="agent-chat-action-card"
    >
      <header className="tk-v1-chat-action-head">
        <div className="tk-v1-chat-action-title-row">
          <span className="tk-v1-chat-action-badge">
            <ShieldCheck size={13} aria-hidden="true" />
            <span>{riskLabel}</span>
          </span>
          {scope ? (
            <>
              <span className="tk-v1-chat-action-sep" aria-hidden="true">·</span>
              <span className="tk-v1-chat-action-scope">{scope}</span>
            </>
          ) : null}
        </div>
        <h4 className="tk-v1-chat-action-title">{title}</h4>
      </header>

      {rows.length > 0 ? (
        <dl className="tk-v1-chat-action-grid">
          {rows.map((row) => (
            <div key={row.label} className={cx("tk-v1-chat-action-row", row.highlight && "is-highlight")}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <footer className="tk-v1-chat-action-foot">
        {decision === "pending" ? (
          <>
            <TkButton
              size="sm"
              variant="primary"
              className="tk-v1-chat-action-cta"
              leadingIcon={<Check size={14} aria-hidden="true" />}
              onClick={() => commit("approved")}
            >
              {approveLabel}
            </TkButton>
            <TkButton
              size="sm"
              variant="secondary"
              className="tk-v1-chat-action-cta"
              leadingIcon={<X size={14} aria-hidden="true" />}
              onClick={() => commit("cancelled")}
            >
              {cancelLabel}
            </TkButton>
          </>
        ) : (
          <div className={cx("tk-v1-chat-action-receipt", `is-${decision}`)} role="status">
            {decision === "approved" ? (
              <CheckCircle2 size={14} aria-hidden="true" />
            ) : (
              <X size={14} aria-hidden="true" />
            )}
            <span>{decision === "approved" ? approvedLabel : cancelledLabel}</span>
            {decidedAt ? <span className="tk-v1-chat-action-time">{decidedAt}</span> : null}
          </div>
        )}
      </footer>
    </section>
  );
}

/* ===== Reusable Operational SOP Slash Command Menu ===== */

export interface TkChatSlashItem {
  id: "restock" | "reviews" | "creators" | "cs" | "report";
  command: string;
  label: string;
  description: string;
  prompt: string;
}

function SlashIcon({ id }: { id: TkChatSlashItem["id"] }) {
  switch (id) {
    case "restock":
      return <TrendingUp size={15} aria-hidden="true" />;
    case "reviews":
      return <ShieldAlert size={15} aria-hidden="true" />;
    case "creators":
      return <Users size={15} aria-hidden="true" />;
    case "cs":
      return <MessageSquareText size={15} aria-hidden="true" />;
    case "report":
      return <FileSpreadsheet size={15} aria-hidden="true" />;
  }
}

export function TkChatSlashMenu({
  items,
  activeIndex,
  heading,
  footer,
  idPrefix = "tk-chat-slash-opt",
  onSelect,
  onHover,
}: {
  items: readonly TkChatSlashItem[];
  activeIndex: number;
  heading: string;
  /** Keyboard hints shown under the list. */
  footer?: string;
  /** Option id prefix for `aria-activedescendant` wiring on the composer textarea. */
  idPrefix?: string;
  onSelect: (item: TkChatSlashItem) => void;
  onHover: (index: number) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div
      className="tk-v1-chat-slash-menu"
      role="listbox"
      aria-label={heading}
      data-testid="agent-chat-slash-menu"
    >
      <div className="tk-v1-chat-slash-head">{heading}</div>
      <div className="tk-v1-chat-slash-list">
        {items.map((item, index) => (
          <button
            key={item.id}
            id={`${idPrefix}-${item.id}`}
            type="button"
            role="option"
            aria-selected={index === activeIndex}
            className={cx("tk-v1-chat-slash-item", index === activeIndex && "is-active")}
            onMouseEnter={() => onHover(index)}
            onMouseDown={(event) => {
              // Keep textarea focus clean while selecting via pointer.
              event.preventDefault();
              onSelect(item);
            }}
          >
            <span className="tk-v1-chat-slash-icon">
              <SlashIcon id={item.id} />
            </span>
            <span className="tk-v1-chat-slash-copy">
              <span className="tk-v1-chat-slash-title">
                <span className="tk-v1-chat-slash-label">{item.label}</span>
                <span className="tk-v1-chat-slash-cmd">{item.command}</span>
              </span>
              <span className="tk-v1-chat-slash-desc">{item.description}</span>
            </span>
          </button>
        ))}
      </div>
      {footer ? (
        <div className="tk-v1-chat-slash-foot" aria-hidden="true">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/* ===== Messaging-App Channel Tag & Read-Only Bar ===== */

export type TkChatChannel = "WECHAT" | "FEISHU";

/** Real brand marks in their own colours (Taste Skill icon discipline — never generic grey dots). */
function ChannelBrandMark({ channel }: { channel: TkChatChannel }) {
  if (channel === "WECHAT") {
    return (
      <svg className="tk-v1-chat-channel-mark" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M9.6 3.5C5.2 3.5 1.8 6.5 1.8 10.2c0 2.1 1.1 3.9 2.9 5.2l-.7 2.4 2.6-1.3c1 .3 2 .4 3 .4.4 0 .8 0 1.2-.1-.3-.8-.5-1.6-.5-2.5 0-3.5 3.2-6.2 7.2-6.2.3 0 .6 0 .9.1C17.6 5.5 13.9 3.5 9.6 3.5Z"
          fill="#07C160"
        />
        <path
          d="M17.2 9.2c-3.5 0-6.2 2.3-6.2 5.2 0 2.9 2.7 5.2 6.2 5.2.8 0 1.6-.1 2.3-.4l2.1 1.1-.6-1.9c1.4-1 2.4-2.4 2.4-4 0-2.9-2.7-5.2-6.2-5.2Z"
          fill="#07C160"
          fillOpacity="0.82"
        />
        <circle cx="7.1" cy="8.7" r="1.05" fill="#fff" />
        <circle cx="11.9" cy="8.7" r="1.05" fill="#fff" />
        <circle cx="15.2" cy="13.8" r="0.9" fill="#fff" />
        <circle cx="19.1" cy="13.8" r="0.9" fill="#fff" />
      </svg>
    );
  }
  return (
    <svg className="tk-v1-chat-channel-mark" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.2 5.2 12.6 10.6 9.8 14.2 3.2 10.4c-.6-.4-.8-1.1-.5-1.7l1.5-3.5Z" fill="#00D6B9" />
      <path d="M12.6 10.6 20.8 4.8c.6-.4 1.4.2 1.1.9l-5.6 12.4c-.3.7-1.1 1-1.8.7L9.8 14.2l2.8-3.6Z" fill="#3370FF" />
      <path d="M9.8 14.2 14.5 18.8c-.5.7-1.4.9-2.2.5L4.8 15.1c-.7-.4-.9-1.2-.6-1.9l1.2-2.6 4.4 3.6Z" fill="#1456F0" />
    </svg>
  );
}

/** Real brand-emblem tag marking a chat that lives in a messaging app (WeChat / Feishu). */
export function TkChatChannelTag({ channel, label }: { channel: TkChatChannel; label: string }) {
  return (
    <span className={cx("tk-v1-chat-channel-tag", `is-${channel.toLowerCase()}`)}>
      <ChannelBrandMark channel={channel} />
      <span>{label}</span>
    </span>
  );
}

/** Takes the composer's place in a messaging-app chat: calm, single-line, clearly read-only. */
export function TkChatReadOnlyBar({ tag, children }: { tag: string; children: ReactNode }) {
  return (
    <div className="tk-v1-chat-readonly" role="note">
      <span className="tk-v1-chat-readonly-tag">
        <Lock size={12} aria-hidden="true" />
        {tag}
      </span>
      <p className="tk-v1-chat-readonly-text">{children}</p>
    </div>
  );
}

/* ===== Explicit Business Shop Context Grounding Bar ===== */

export function TkChatContextPill({
  label,
  title,
  onClick,
}: {
  label: string;
  title?: string;
  onClick?: () => void;
}) {
  if (!onClick) {
    return (
      <span className="tk-v1-chat-context-pill" title={title ?? label}>
        <Store size={13} aria-hidden="true" />
        <span className="tk-v1-chat-context-pill-text">{label}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      className="tk-v1-chat-context-pill is-interactive"
      title={title ?? label}
      onClick={onClick}
    >
      <Store size={13} aria-hidden="true" />
      <span className="tk-v1-chat-context-pill-text">{label}</span>
    </button>
  );
}

/* ===== Actionable Data Table Card ===== */

export function TkChatTableCard({
  toolbar,
  meta,
  tableRef,
  children,
}: {
  toolbar: ReactNode;
  /** Quiet leading note in the toolbar, such as the row count. */
  meta?: string;
  tableRef?: RefObject<HTMLTableElement | null>;
  children?: ReactNode;
}) {
  return (
    <div className="tk-v1-chat-table-card" data-testid="agent-chat-table-card">
      <div className="tk-v1-chat-table-toolbar">
        <span className="tk-v1-chat-table-meta">{meta}</span>
        <span className="tk-v1-chat-table-actions">{toolbar}</span>
      </div>
      <TkTableFrame variant="embedded" className="tk-v1-chat-table-scroll">
        <table ref={tableRef}>{children}</table>
      </TkTableFrame>
    </div>
  );
}
