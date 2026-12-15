/**
 * The notice a search Campaign shows after 10 search rounds in a row qualified nobody (ADR-142):
 * its conditions are probably too strict. The seller loosens them or keeps them as they are.
 */
export const campaignLowYieldCopy = {
  en: {
    title: "Search conditions may be too strict",
    summary:
      "The last {{count}} search rounds found no new qualified creators across {{scanned}} scanned creators.",
    slowed: "Search speed has been reduced to save quota.",
    suggestion:
      "Try loosening strict filters like follower range or “Fast-growing creators only.” The AI won't change your filters on its own.",
    edit: "Edit conditions",
    keep: "Keep as is",
    keptToast: "Kept as is. This notice will reappear only if another 10 search rounds find no matches.",
    listFilter: "Only \"Filters too strict\"",
    listFilterWithCount: "Only \"Filters too strict\" ({{count}})",
    listBadge: "Filters too strict",
    listBadgeTitle: "10 search rounds in a row found no new qualified creators. Open the campaign to review.",
  },
  zh: {
    title: "搜索条件可能过严",
    summary:
      "最近 {{count}} 轮搜索没有找到新的合格达人，这几轮一共扫描了 {{scanned}} 位达人。",
    slowed: "为节省额度，搜索已自动放慢。",
    suggestion:
      "建议放宽硬性条件，例如粉丝数范围或「仅快速增长达人」。AI 不会自行改动你的条件。",
    edit: "修改条件",
    keep: "保持现状",
    keptToast: "已保持现状。再连续 10 轮搜索都没找到合格达人时，才会再次提醒。",
    listFilter: "只看条件过严",
    listFilterWithCount: "只看条件过严（{{count}}）",
    listBadge: "条件过严",
    listBadgeTitle: "连续 10 轮搜索没有找到新的合格达人，点开计划查看。",
  },
  de: {
    title: "Suchkriterien möglicherweise zu streng",
    summary:
      "In den letzten {{count}} Suchrunden wurde kein neuer qualifizierter Creator gefunden; insgesamt wurden {{scanned}} Creator geprüft.",
    slowed: "Die Suche wurde verlangsamt, um Kontingent zu sparen.",
    suggestion:
      "Lockere harte Kriterien wie die Follower-Spanne oder „Nur schnell wachsende Creator“. Die KI ändert deine Kriterien nie selbst.",
    edit: "Kriterien bearbeiten",
    keep: "Unverändert lassen",
    keptToast:
      "Unverändert gelassen. Dieser Hinweis erscheint erst wieder, wenn 10 weitere Suchrunden niemanden finden.",
    listFilter: "Nur „Kriterien zu streng“",
    listFilterWithCount: "Nur „Kriterien zu streng“ ({{count}})",
    listBadge: "Kriterien zu streng",
    listBadgeTitle:
      "10 Suchrunden in Folge haben keinen neuen qualifizierten Creator gefunden. Öffne die Kampagne zur Prüfung.",
  },
  es: {
    title: "Las condiciones de búsqueda pueden ser demasiado estrictas",
    summary:
      "Las últimas {{count}} rondas de búsqueda no encontraron ningún creator cualificado nuevo; en total revisaron {{scanned}} creators.",
    slowed: "La búsqueda se ha ralentizado para ahorrar cuota.",
    suggestion:
      "Considera relajar condiciones estrictas como el rango de seguidores o «Solo creators en rápido crecimiento». La IA nunca cambia tus condiciones por su cuenta.",
    edit: "Editar condiciones",
    keep: "Mantener como está",
    keptToast:
      "Se mantiene como está. Este aviso solo volverá después de otras 10 rondas sin resultados.",
    listFilter: "Solo «Condiciones demasiado estrictas»",
    listFilterWithCount: "Solo «Condiciones demasiado estrictas» ({{count}})",
    listBadge: "Condiciones demasiado estrictas",
    listBadgeTitle:
      "10 rondas seguidas no encontraron ningún creator cualificado nuevo. Abre la campaña para revisarla.",
  },
  fr: {
    title: "Les critères de recherche sont peut-être trop stricts",
    summary:
      "Les {{count}} dernières séries de recherche n'ont trouvé aucun nouveau créateur qualifié ; elles ont examiné {{scanned}} créateurs au total.",
    slowed: "La recherche a été ralentie pour économiser le quota.",
    suggestion:
      "Pensez à assouplir les critères stricts comme la fourchette d'abonnés ou « Créateurs en forte croissance uniquement ». L'IA ne modifie jamais vos critères d'elle-même.",
    edit: "Modifier les critères",
    keep: "Laisser tel quel",
    keptToast:
      "Laissé tel quel. Cet avis ne reviendra qu'après 10 nouvelles séries sans résultat.",
    listFilter: "Uniquement « Critères trop stricts »",
    listFilterWithCount: "Uniquement « Critères trop stricts » ({{count}})",
    listBadge: "Critères trop stricts",
    listBadgeTitle:
      "10 séries de recherche d'affilée n'ont trouvé aucun nouveau créateur qualifié. Ouvrez la campagne pour la vérifier.",
  },
  id: {
    title: "Kriteria pencarian mungkin terlalu ketat",
    summary:
      "{{count}} putaran pencarian terakhir tidak menemukan Creator berkualifikasi baru; totalnya memindai {{scanned}} Creator.",
    slowed: "Pencarian diperlambat untuk menghemat kuota.",
    suggestion:
      "Pertimbangkan melonggarkan kriteria ketat seperti rentang pengikut atau \"Hanya Creator yang cepat berkembang\". AI tidak pernah mengubah kriteria Anda sendiri.",
    edit: "Ubah kriteria",
    keep: "Biarkan apa adanya",
    keptToast:
      "Dibiarkan apa adanya. Pemberitahuan ini baru muncul lagi setelah 10 putaran pencarian berikutnya tanpa hasil.",
    listFilter: "Hanya \"Kriteria terlalu ketat\"",
    listFilterWithCount: "Hanya \"Kriteria terlalu ketat\" ({{count}})",
    listBadge: "Kriteria terlalu ketat",
    listBadgeTitle:
      "10 putaran pencarian berturut-turut tidak menemukan Creator berkualifikasi baru. Buka kampanye untuk meninjau.",
  },
  it: {
    title: "I criteri di ricerca potrebbero essere troppo rigidi",
    summary:
      "Negli ultimi {{count}} cicli di ricerca non è stato trovato nessun nuovo creator qualificato; in totale sono stati esaminati {{scanned}} creator.",
    slowed: "La ricerca è stata rallentata per risparmiare quota.",
    suggestion:
      "Valuta di allentare i criteri rigidi come l'intervallo di follower o «Solo creator in rapida crescita». L'IA non modifica mai i tuoi criteri da sola.",
    edit: "Modifica criteri",
    keep: "Lascia così",
    keptToast:
      "Lasciato così. L'avviso tornerà solo dopo altri 10 cicli di ricerca senza risultati.",
    listFilter: "Solo «Criteri troppo rigidi»",
    listFilterWithCount: "Solo «Criteri troppo rigidi» ({{count}})",
    listBadge: "Criteri troppo rigidi",
    listBadgeTitle:
      "10 cicli di ricerca consecutivi non hanno trovato nuovi creator qualificati. Apri la campagna per controllare.",
  },
  th: {
    title: "เงื่อนไขการค้นหาอาจเข้มงวดเกินไป",
    summary:
      "การค้นหา {{count}} รอบล่าสุดไม่พบครีเอเตอร์ที่ผ่านเกณฑ์รายใหม่ โดยสแกนครีเอเตอร์ไปทั้งหมด {{scanned}} ราย",
    slowed: "ระบบชะลอการค้นหาลงเพื่อประหยัดโควตา",
    suggestion:
      "ลองผ่อนเงื่อนไขที่เข้มงวด เช่น ช่วงจำนวนผู้ติดตาม หรือ \"เฉพาะครีเอเตอร์ที่เติบโตเร็ว\" AI จะไม่เปลี่ยนเงื่อนไขของคุณเอง",
    edit: "แก้ไขเงื่อนไข",
    keep: "คงไว้ตามเดิม",
    keptToast: "คงไว้ตามเดิมแล้ว การแจ้งเตือนนี้จะกลับมาอีกครั้งเมื่อค้นหาไม่พบผู้ใดอีก 10 รอบ",
    listFilter: "เฉพาะ \"เงื่อนไขเข้มเกินไป\"",
    listFilterWithCount: "เฉพาะ \"เงื่อนไขเข้มเกินไป\" ({{count}})",
    listBadge: "เงื่อนไขเข้มเกินไป",
    listBadgeTitle: "การค้นหา 10 รอบติดต่อกันไม่พบครีเอเตอร์ที่ผ่านเกณฑ์รายใหม่ เปิดแคมเปญเพื่อตรวจสอบ",
  },
};
