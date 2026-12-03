import React from "react";
import type { CountryCode, ProductThumbKind } from "../data/mockWorkspace";

export function CountryFlag({ code }: { code: CountryCode }) {
  if (code === "US") {
    return (
      <span
        className="inline-flex h-4 w-5 shrink-0 overflow-hidden rounded-[3px] border border-slate-200/80 shadow-2xs"
        title="美国站 (US)"
      >
        <svg viewBox="0 0 20 14" className="h-full w-full">
          <rect width="20" height="14" fill="#fff" />
          <rect y="0" width="20" height="2" fill="#DC2626" />
          <rect y="4" width="20" height="2" fill="#DC2626" />
          <rect y="8" width="20" height="2" fill="#DC2626" />
          <rect y="12" width="20" height="2" fill="#DC2626" />
          <rect width="9" height="8" fill="#1D4ED8" />
          <circle cx="3" cy="2.5" r="0.7" fill="#fff" />
          <circle cx="6" cy="2.5" r="0.7" fill="#fff" />
          <circle cx="4.5" cy="4.2" r="0.7" fill="#fff" />
          <circle cx="3" cy="5.8" r="0.7" fill="#fff" />
          <circle cx="6" cy="5.8" r="0.7" fill="#fff" />
        </svg>
      </span>
    );
  }
  if (code === "DE") {
    return (
      <span
        className="inline-flex h-4 w-5 shrink-0 overflow-hidden rounded-[3px] border border-slate-200/80 shadow-2xs"
        title="德国站 (DE)"
      >
        <svg viewBox="0 0 20 14" className="h-full w-full">
          <rect y="0" width="20" height="4.7" fill="#111827" />
          <rect y="4.7" width="20" height="4.6" fill="#DC2626" />
          <rect y="9.3" width="20" height="4.7" fill="#FBBF24" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className="inline-flex h-4 w-5 shrink-0 overflow-hidden rounded-[3px] border border-slate-200/80 shadow-2xs"
      title="英国站 (UK)"
    >
      <svg viewBox="0 0 20 14" className="h-full w-full">
        <rect width="20" height="14" fill="#1E3A8A" />
        <path d="M0 0 L20 14 M20 0 L0 14" stroke="#fff" strokeWidth="2.4" />
        <path d="M0 0 L20 14 M20 0 L0 14" stroke="#DC2626" strokeWidth="1.1" />
        <path d="M10 0 V14 M0 7 H20" stroke="#fff" strokeWidth="4" />
        <path d="M10 0 V14 M0 7 H20" stroke="#DC2626" strokeWidth="2.2" />
      </svg>
    </span>
  );
}

export function PersonAvatar({
  initials,
  gradient,
  size = "md",
}: {
  initials: string;
  gradient: string;
  size?: "sm" | "md";
}) {
  const cls = size === "sm" ? "h-8 w-8 text-[13px]" : "h-9 w-9 text-[13px]";
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${gradient} ${cls} font-semibold text-white shadow-xs ring-2 ring-white`}
    >
      {initials}
    </div>
  );
}

export function ProductThumb({ kind }: { kind: ProductThumbKind }) {
  const configs: Record<ProductThumbKind, { bg: string; fg: string; svg: React.ReactNode }> = {
    organizer: {
      bg: "bg-sky-50 border-sky-200/80",
      fg: "text-[#0754AD]",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <ellipse cx="16" cy="24" rx="10" ry="3" fill="currentColor" opacity="0.2" />
          <rect x="8" y="13" width="16" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 13V9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <line x1="16" y1="7" x2="16" y2="22" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
        </svg>
      ),
    },
    containers: {
      bg: "bg-teal-50 border-teal-200/80",
      fg: "text-[#086B74]",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <rect x="7" y="10" width="18" height="14" rx="2.5" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.8" />
          <rect x="6" y="8" width="20" height="3.5" rx="1.5" fill="currentColor" />
          <line x1="12" y1="15" x2="20" y2="15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
    },
    tumbler: {
      bg: "bg-indigo-50 border-indigo-200/80",
      fg: "text-indigo-700",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <path d="M11 8h10l-1.5 17h-7L11 8z" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="10" y="6" width="12" height="3" rx="1.2" fill="currentColor" />
          <line x1="16" y1="4" x2="16" y2="6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    },
    lamp: {
      bg: "bg-amber-50 border-amber-200/80",
      fg: "text-amber-700",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <path d="M10 15a6 6 0 0 1 12 0z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.8" />
          <line x1="16" y1="15" x2="16" y2="24" stroke="currentColor" strokeWidth="1.8" />
          <rect x="11" y="24" width="10" height="2.5" rx="1.2" fill="currentColor" />
        </svg>
      ),
    },
    bundle: {
      bg: "bg-emerald-50 border-emerald-200/80",
      fg: "text-emerald-700",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <rect x="7" y="9" width="18" height="16" rx="2" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7 14h18" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      ),
    },
    ads: {
      bg: "bg-slate-100 border-slate-200/90",
      fg: "text-slate-700",
      svg: (
        <svg viewBox="0 0 32 32" className="h-6 w-6">
          <rect x="6" y="18" width="4" height="7" rx="1" fill="currentColor" opacity="0.4" />
          <rect x="14" y="13" width="4" height="12" rx="1" fill="currentColor" opacity="0.7" />
          <rect x="22" y="7" width="4" height="18" rx="1" fill="currentColor" />
        </svg>
      ),
    },
  };
  const c = configs[kind];
  return (
    <div className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${c.bg} ${c.fg}`}>
      {c.svg}
    </div>
  );
}

export function DeadlineBadge({ text, urgency }: { text: string; urgency: "over" | "urgent" | "normal" }) {
  if (urgency === "over") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FDECEE] px-2 py-0.5 text-[13px] font-semibold text-[#B42335] tabular-nums">
        <span className="h-1.5 w-1.5 rounded-full bg-[#B42335]" />
        {text}
      </span>
    );
  }
  if (urgency === "urgent") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF3DC] px-2 py-0.5 text-[13px] font-semibold text-[#9A4A00] tabular-nums">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
        {text}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[13px] font-medium text-slate-600 tabular-nums">
      {text}
    </span>
  );
}
