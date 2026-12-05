import type { SupportedLanguageCode } from "./languages.js";

/**
 * The words of the shared page-pattern parts (Design System README 6.19): the pagination control
 * and the filter bar. One set for the whole Panel, so every list says "previous page" the same way;
 * pages read them through `lib/pattern-labels.ts` and never add their own.
 */
function labels(
  pagination: {
    label: string;
    previous: string;
    next: string;
    range: string;
    rangeNoTotal: string;
    pageSize: string;
    pageSizeOption: string;
    jump: string;
    go: string;
  },
  filters: { label: string; more: string; reset: string; refresh: string; search: string },
) {
  return { patternParts: { pagination, filters } };
}

export const PATTERN_PARTS_TRANSLATIONS = {
  en: labels(
    {
      label: "Pages",
      previous: "Previous page",
      next: "Next page",
      range: "{{from}}–{{to}} of {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Per page",
      pageSizeOption: "{{count}} per page",
      jump: "Go to page",
      go: "Go",
    },
    { label: "Filters", more: "More filters", reset: "Reset", refresh: "Refresh", search: "Search" },
  ),
  zh: labels(
    {
      label: "分页",
      previous: "上一页",
      next: "下一页",
      range: "第 {{from}}–{{to}} 个，共 {{total}} 个",
      rangeNoTotal: "第 {{from}}–{{to}} 个",
      pageSize: "每页条数",
      pageSizeOption: "每页 {{count}} 条",
      jump: "跳到第几页",
      go: "跳转",
    },
    { label: "筛选", more: "更多筛选", reset: "重置", refresh: "刷新", search: "查询" },
  ),
  de: labels(
    {
      label: "Seiten",
      previous: "Vorherige Seite",
      next: "Nächste Seite",
      range: "{{from}}–{{to}} von {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Pro Seite",
      pageSizeOption: "{{count}} pro Seite",
      jump: "Gehe zu Seite",
      go: "Los",
    },
    { label: "Filter", more: "Weitere Filter", reset: "Zurücksetzen", refresh: "Aktualisieren", search: "Suchen" },
  ),
  es: labels(
    {
      label: "Páginas",
      previous: "Página anterior",
      next: "Página siguiente",
      range: "{{from}}–{{to}} de {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Por página",
      pageSizeOption: "{{count}} por página",
      jump: "Ir a la página",
      go: "Ir",
    },
    { label: "Filtros", more: "Más filtros", reset: "Restablecer", refresh: "Actualizar", search: "Buscar" },
  ),
  fr: labels(
    {
      label: "Pages",
      previous: "Page précédente",
      next: "Page suivante",
      range: "{{from}}–{{to}} sur {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Par page",
      pageSizeOption: "{{count}} par page",
      jump: "Aller à la page",
      go: "Aller",
    },
    { label: "Filtres", more: "Plus de filtres", reset: "Réinitialiser", refresh: "Actualiser", search: "Rechercher" },
  ),
  id: labels(
    {
      label: "Halaman",
      previous: "Halaman sebelumnya",
      next: "Halaman berikutnya",
      range: "{{from}}–{{to}} dari {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Per halaman",
      pageSizeOption: "{{count}} per halaman",
      jump: "Ke halaman",
      go: "Buka",
    },
    { label: "Filter", more: "Filter lainnya", reset: "Atur ulang", refresh: "Muat ulang", search: "Cari" },
  ),
  it: labels(
    {
      label: "Pagine",
      previous: "Pagina precedente",
      next: "Pagina successiva",
      range: "{{from}}–{{to}} di {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "Per pagina",
      pageSizeOption: "{{count}} per pagina",
      jump: "Vai alla pagina",
      go: "Vai",
    },
    { label: "Filtri", more: "Altri filtri", reset: "Reimposta", refresh: "Aggiorna", search: "Cerca" },
  ),
  th: labels(
    {
      label: "หน้า",
      previous: "หน้าก่อนหน้า",
      next: "หน้าถัดไป",
      range: "{{from}}–{{to}} จาก {{total}}",
      rangeNoTotal: "{{from}}–{{to}}",
      pageSize: "ต่อหน้า",
      pageSizeOption: "{{count}} รายการต่อหน้า",
      jump: "ไปที่หน้า",
      go: "ไป",
    },
    { label: "ตัวกรอง", more: "ตัวกรองเพิ่มเติม", reset: "รีเซ็ต", refresh: "รีเฟรช", search: "ค้นหา" },
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof labels>>;
