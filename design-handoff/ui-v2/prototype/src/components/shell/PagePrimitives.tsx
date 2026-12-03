import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { Inbox, Search, X } from "lucide-react";
import { TK_TONE_BADGE_CLASSES, type StatusTone } from "../../design/tokens";

export interface PageProps {
  onNotify: (msg: string) => void;
  onNavigate: (path: string) => void;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  filters?: ReactNode;
  extraRow?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  actions,
  filters,
  extraRow,
  className = "",
}: PageHeaderProps) {
  return (
    <header
      className={`shrink-0 rounded-xl border border-slate-200/80 bg-white px-5 py-3.5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-[18px] font-semibold tracking-tight text-[#1F2329]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>
          )}
        </div>

        {(filters || actions) && (
          <div className="flex flex-wrap items-center gap-2">
            {filters}
            {actions}
          </div>
        )}
      </div>

      {extraRow && (
        <div className="mt-3 border-t border-slate-100 pt-3">{extraRow}</div>
      )}
    </header>
  );
}

export interface SectionCardProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function SectionCard({
  title,
  subtitle,
  actions,
  children,
  className = "",
  noPadding = false,
}: SectionCardProps) {
  const hasHeader = Boolean(title || subtitle || actions);
  return (
    <section
      className={`rounded-xl border border-slate-200/80 bg-white ${className}`}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <div className="min-w-0">
            {title && (
              <h2 className="truncate text-[15px] font-semibold text-[#1F2329]">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={noPadding ? "" : "p-4"}>{children}</div>
    </section>
  );
}

export interface KpiStatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  tone?: StatusTone;
  sublabel?: string;
  className?: string;
}

const DELTA_TEXT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-slate-100 text-slate-600",
  blue: "bg-[#EBF2FC] text-[#0754AD]",
  teal: "bg-[#E6F4F5] text-[#086B74]",
  amber: "bg-amber-50 text-amber-800",
  rose: "bg-rose-50 text-rose-700",
  emerald: "bg-emerald-50 text-emerald-700",
};

export function KpiStatCard({
  label,
  value,
  delta,
  tone = "neutral",
  sublabel,
  className = "",
}: KpiStatCardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-slate-500">
          {label}
        </span>
        {delta && (
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[13px] font-medium tabular-nums ${DELTA_TEXT_CLASSES[tone]}`}
          >
            {delta}
          </span>
        )}
      </div>
      <div className="mt-1.5 text-[22px] font-semibold tracking-tight text-[#1F2329] tabular-nums">
        {value}
      </div>
      {sublabel && (
        <div className="mt-1 truncate text-[13px] text-slate-500">{sublabel}</div>
      )}
    </div>
  );
}

export interface UnderlineTabItem {
  value: string;
  label: string;
  count?: number;
  highlight?: boolean;
}

export interface UnderlineTabsProps {
  id: string;
  tabs: readonly UnderlineTabItem[];
  value: string;
  onChange: (value: string) => void;
  rightSlot?: ReactNode;
  className?: string;
}

export function UnderlineTabs({
  id,
  tabs,
  value,
  onChange,
  rightSlot,
  className = "",
}: UnderlineTabsProps) {
  return (
    <div
      className={`flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-3 ${className}`}
    >
      <div className="flex items-center gap-1 overflow-x-auto" role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.value === value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.value)}
              className={`relative flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                isActive ? "text-[#0754AD]" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`text-[13px] font-medium tabular-nums ${
                    tab.highlight && tab.count > 0
                      ? "rounded-full bg-rose-50 px-1.5 text-rose-700"
                      : isActive
                      ? "text-[#0754AD]"
                      : "text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <motion.span
                  layoutId={`underline-tabs-${id}`}
                  transition={{ type: "spring", stiffness: 520, damping: 38 }}
                  className="absolute right-2 bottom-0 left-2 h-[2px] rounded-t-full bg-[#0754AD]"
                />
              )}
            </button>
          );
        })}
      </div>
      {rightSlot && <div className="flex items-center gap-2 py-1">{rightSlot}</div>}
    </div>
  );
}

export interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  className?: string;
}

export function StatusBadge({
  label,
  tone = "neutral",
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${TK_TONE_BADGE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  );
}

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
    >
      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <p className="text-[14px] font-semibold text-[#1F2329]">{title}</p>
      {description && (
        <p className="mt-1 max-w-[360px] text-[13px] text-slate-500">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-3.5 inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = "搜索关键词",
  className = "",
}: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8.5 w-full min-w-[190px] rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="清空搜索"
          className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export type SimpleModalSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface SimpleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  size?: SimpleModalSize;
  headerSlot?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  noBodyPadding?: boolean;
}

const MODAL_SIZE_CLASSES: Record<SimpleModalSize, string> = {
  sm: "w-[440px]",
  md: "w-[560px]",
  lg: "w-[760px]",
  xl: "w-[960px]",
  "2xl": "w-[1160px]",
};

export function SimpleModal({
  open,
  onOpenChange,
  title,
  subtitle,
  size = "md",
  headerSlot,
  children,
  footer,
  noBodyPadding = false,
}: SimpleModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[2px]" />
        <Dialog.Content
          className={`fixed top-1/2 left-1/2 z-50 flex max-h-[88vh] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none ${MODAL_SIZE_CLASSES[size]}`}
        >
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="truncate text-[16px] font-semibold text-[#1F2329]">
                {title}
              </Dialog.Title>
              {subtitle ? (
                <Dialog.Description className="mt-0.5 text-[13px] text-slate-500">
                  {subtitle}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {headerSlot}
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="关闭弹窗"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <div
            className={`min-h-0 flex-1 overflow-y-auto ${noBodyPadding ? "" : "px-5 py-4"}`}
          >
            {children}
          </div>

          {footer && (
            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200/80 bg-[#F7F9FC] px-5 py-3">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
