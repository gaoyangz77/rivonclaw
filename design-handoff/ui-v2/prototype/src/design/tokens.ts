/**
 * TK匠 (TK Copilot) UI v2 Design Tokens
 * Style 1: 字节系大厂工作台风格 (Byte-Pro / Arco / Feishu inspired)
 *
 * All typography steps stay >= 13px. Numeric displays use tabular-nums.
 */

export type StatusTone = "neutral" | "blue" | "teal" | "amber" | "rose" | "emerald";

export const TK_COLORS = {
  brand: {
    primary: "#0754AD",
    primaryHover: "#064794",
    primarySoft: "#EBF2FC",
    primarySelectedRow: "#F2F7FD",
    aiTeal: "#086B74",
    aiTealHover: "#065860",
    aiTealSoft: "#E6F4F5",
    accentCyan: "#20C4D4",
    accentCyanSoft: "#E6FAFC",
  },
  surface: {
    canvas: "#F4F6FA",
    sidebar: "#F7F9FC",
    tabBar: "#EFF3F8",
    card: "#FFFFFF",
    subtle: "#F7F9FC",
    hover: "#F1F5F9",
    topbarDark: "#0E1726",
  },
  border: {
    hairline: "rgba(226, 232, 240, 0.8)",
    default: "#E2E8F0",
    strong: "#CBD5E1",
    divider: "#F1F5F9",
  },
  text: {
    primary: "#1F2329",
    secondary: "#4E5969",
    muted: "#64748B",
    subtle: "#94A3B8",
    inverse: "#FFFFFF",
  },
  semantic: {
    blue: { bg: "#EBF2FC", text: "#0754AD", border: "#BFDBFE" },
    teal: { bg: "#E6F4F5", text: "#086B74", border: "#A7F3D0" },
    amber: { bg: "#FEF3C7", text: "#92400E", border: "#FDE68A" },
    rose: { bg: "#FFF1F2", text: "#BE123C", border: "#FECDD3" },
    emerald: { bg: "#ECFDF5", text: "#047857", border: "#A7F3D0" },
    neutral: { bg: "#F1F5F9", text: "#475569", border: "#E2E8F0" },
  },
} as const;

export const TK_CHART_PALETTE = [
  "#0754AD",
  "#086B74",
  "#20C4D4",
  "#D97706",
  "#DC2626",
  "#64748B",
] as const;

export const TK_TYPOGRAPHY = {
  fontFamily:
    'Inter, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif',
  monoFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  scale: {
    caption: { size: "13px", lineHeight: "18px", weight: 500 },
    body: { size: "14px", lineHeight: "20px", weight: 400 },
    cardTitle: { size: "15px", lineHeight: "22px", weight: 600 },
    pageTitle: { size: "18px", lineHeight: "26px", weight: 600 },
    kpiValue: { size: "22px", lineHeight: "28px", weight: 600 },
    heroStat: { size: "26px", lineHeight: "32px", weight: 700 },
  },
} as const;

export const TK_RADIUS = {
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
} as const;

export const TK_SPACING = {
  sidebarExpanded: 212,
  sidebarCollapsed: 68,
  workspaceTabBarHeight: 36,
  topPreviewBarHeight: 34,
  pagePadding: 16,
  sectionGap: 16,
  cardPadding: 16,
} as const;

export const TK_ELEVATION = {
  none: "none",
  card: "0 1px 2px rgba(15, 23, 42, 0.03)",
  popover: "0 10px 28px -6px rgba(15, 23, 42, 0.14), 0 4px 10px -4px rgba(15, 23, 42, 0.06)",
  modal: "0 24px 56px -12px rgba(15, 23, 42, 0.26)",
} as const;

export const TK_TONE_BADGE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-slate-100 text-slate-600",
  blue: "bg-[#EBF2FC] text-[#0754AD]",
  teal: "bg-[#E6F4F5] text-[#086B74]",
  amber: "bg-amber-50 text-amber-800",
  rose: "bg-rose-50 text-rose-700",
  emerald: "bg-emerald-50 text-emerald-700",
};

export const TK_TONE_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-slate-400",
  blue: "bg-[#0754AD]",
  teal: "bg-[#086B74]",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  emerald: "bg-emerald-500",
};
