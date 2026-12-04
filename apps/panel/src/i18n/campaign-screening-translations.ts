// Qualification counters belong to the execution, not exclusively to its current mode.
export const campaignScreeningCopy = {
  en: {
    aiFiltered: "Filtered out by AI",
    otherFiltered: "Other conditions filtered out",
    unattributed: "Unattributed decisions",
    breakdownHint:
      "The breakdown counts each creator once, by their latest result today (shop time), not every check made. The AI figure includes only creators the AI clearly rejected; duplicates, protected creators, pending ones, system errors and failed sends are not included.",
    unavailable:
      "AI rejection breakdown unavailable. No count has been inferred from the current mode.",
    evaluated: "Entered evaluation",
    passed: "Passed screening",
    filtered: "Filtered by screening",
    beforeScreening: "Excluded before screening",
    passRate: "Pass rate",
    aiMode: "Current mode · Smart screening",
    rulesMode: "Current mode · Marketplace rules",
    modeUnknown: "Qualification screening",
    aiHint:
      "Smart mode screens creators with an AI pre-check before outreach is scheduled. It does not guarantee sales.",
    aiModeTooltip:
      "AI mode learns from your staff's past review decisions and prioritises creators your team is more likely to approve for samples. It reduces how many creators can be contacted but raises their average quality, so it suits cases where daily outreach is limited.",
    marketplaceModeZero:
      "This campaign filters by the creator marketplace rules and does not use AI screening, so this is 0.",
    rulesHint:
      "Creators are screened before scheduling outreach; qualification and delivery outcomes are shown separately.",
    evaluatedHint:
      "Creators entering qualification, including those still awaiting a decision or technical retry.",
    rateHint:
      "Passed ÷ (passed + filtered). Pending decisions and technical errors are not counted as rejections.",
    filteredHint: "Did not meet the qualification criteria. These are not failed invitations.",
    scopeHint:
      "Step counts and pass rate are today's totals across all screening modes. The AI figure counts what actually happened and is not worked out from the current mode.",
  },
  zh: {
    aiFiltered: "AI 筛除",
    otherFiltered: "其他条件筛除",
    unattributed: "原因未归类",
    breakdownHint:
      "筛除明细按店铺今日每位达人的最新结果去重统计，不是累计评估次数。AI 只统计被 AI 明确拒绝的，不含重复、保护名单、待定、系统异常或发送失败。",
    unavailable: "AI 筛除明细暂不可用，未按当前模式推算人数。",
    evaluated: "进入评估",
    passed: "筛选通过",
    filtered: "筛选未通过",
    beforeScreening: "筛选前排除",
    passRate: "筛选通过率",
    aiMode: "当前模式 · 智能筛选",
    rulesMode: "当前模式 · 达人广场规则",
    modeUnknown: "资格筛选",
    aiHint: "智能模式会在安排触达前，先用 AI 预审筛选达人；筛选结果不代表一定有销量。",
    aiModeTooltip:
      "AI 模式会从你们员工过去的审核决定中学习，优先选员工更可能批准寄样的达人。它会减少能联系到的达人数量，但提高他们的平均质量；当每天可联系的名额有限时更合适。",
    marketplaceModeZero: "当前定邀计划按达人广场的规则筛选，不使用 AI 筛选，所以这里是 0。",
    rulesHint: "达人通过资格筛选后才安排触达；筛选结果与投递结果分开统计。",
    evaluatedHint: "进入资格评估的达人，包括尚待决策或技术重试的达人。",
    rateHint: "通过人数 ÷（通过人数 + 筛除人数）。待定和技术异常不算筛除。",
    filteredHint: "未达到资格筛选条件，不是定邀发送失败。",
    scopeHint:
      "各步人数和通过率是今天所有筛选方式合计的结果；AI 筛除按实际发生的筛选记录单独统计，不按当前所选方式推算。",
  },
  de: {
    aiFiltered: "Von der KI aussortiert",
    otherFiltered: "Durch andere Kriterien ausgeschlossen",
    unattributed: "Nicht zugeordnete Entscheidungen",
    breakdownHint:
      "Die Aufschlüsselung zählt jeden Creator einmal nach seinem letzten Ergebnis von heute (Shop-Zeit), nicht jede durchgeführte Prüfung. Die KI-Zahl enthält nur Creator, die die KI eindeutig abgelehnt hat; Duplikate, geschützte, offene Fälle, Systemfehler und fehlgeschlagene Sendungen zählen nicht.",
    unavailable: "KI-Aufschlüsselung nicht verfügbar. Keine Schätzung anhand des aktuellen Modus.",
    evaluated: "Zur Prüfung eingegangen",
    passed: "Prüfung bestanden",
    filtered: "Bei Prüfung ausgeschlossen",
    beforeScreening: "Vor Prüfung ausgeschlossen",
    passRate: "Bestehensquote",
    aiMode: "Aktueller Modus · Intelligente Prüfung",
    rulesMode: "Aktueller Modus · Marketplace-Regeln",
    modeUnknown: "Eignungsprüfung",
    aiHint:
      "Der Smart-Modus filtert Creator mit einer KI-Vorprüfung, bevor die Ansprache geplant wird. Er garantiert keine Verkäufe.",
    aiModeTooltip:
      "Der KI-Modus lernt aus den bisherigen Prüfentscheidungen Ihres Teams und bevorzugt Creator, die Ihr Team eher für Muster freigibt. Er verringert die Zahl der kontaktierbaren Creator, erhöht aber deren durchschnittliche Qualität; er passt, wenn die tägliche Ansprache begrenzt ist.",
    marketplaceModeZero:
      "Diese Kampagne filtert nach den Regeln des Creator-Marktplatzes und nutzt keine KI-Prüfung, daher ist der Wert 0.",
    rulesHint:
      "Die Eignung wird vor der Kontaktplanung geprüft. Prüfungs- und Zustellergebnisse werden getrennt ausgewiesen.",
    evaluatedHint:
      "Creator in der Eignungsprüfung, einschließlich ausstehender Entscheidungen und technischer Wiederholungen.",
    rateHint:
      "Bestanden ÷ (bestanden + ausgeschlossen). Ausstehende Entscheidungen und technische Fehler zählen nicht als Ausschluss.",
    filteredHint: "Eignungskriterien nicht erfüllt. Dies sind keine fehlgeschlagenen Einladungen.",
    scopeHint:
      "Anzahl je Schritt und Durchlaufquote sind die heutigen Summen über alle Filtermodi. Die KI-Zahl zählt, was tatsächlich geschehen ist, und wird nicht aus dem aktuellen Modus abgeleitet.",
  },
  es: {
    aiFiltered: "Descartados por la IA",
    otherFiltered: "Excluidos por otros criterios",
    unattributed: "Decisiones sin clasificar",
    breakdownHint:
      "El desglose cuenta cada creador una vez, según su último resultado de hoy (hora de la tienda), no cada comprobación realizada. La cifra de la IA incluye solo a los creadores que la IA rechazó claramente; no incluye duplicados, protegidos, pendientes, errores del sistema ni envíos fallidos.",
    unavailable: "Desglose de IA no disponible. No se ha estimado según el modo actual.",
    evaluated: "Entraron en evaluación",
    passed: "Superaron el filtro",
    filtered: "Excluidos por el filtro",
    beforeScreening: "Excluidos antes del filtro",
    passRate: "Tasa de aprobación",
    aiMode: "Modo actual · Filtro inteligente",
    rulesMode: "Modo actual · Reglas de Marketplace",
    modeUnknown: "Evaluación de elegibilidad",
    aiHint:
      "El modo inteligente filtra a los creadores con una revisión previa de la IA antes de programar el contacto. No garantiza ventas.",
    aiModeTooltip:
      "El modo IA aprende de las decisiones de revisión pasadas de tu equipo y prioriza a los creadores que tu equipo aprobaría con más probabilidad para muestras. Reduce cuántos creadores se pueden contactar, pero sube su calidad media; encaja cuando el contacto diario es limitado.",
    marketplaceModeZero:
      "Esta campaña filtra según las reglas del marketplace de creadores y no usa la revisión de la IA, por eso es 0.",
    rulesHint:
      "La elegibilidad se evalúa antes de programar el contacto; los resultados de evaluación y entrega se muestran por separado.",
    evaluatedHint:
      "Creadores que entraron en evaluación, incluidos los pendientes de decisión o reintento técnico.",
    rateHint:
      "Aprobados ÷ (aprobados + excluidos). Las decisiones pendientes y los errores técnicos no cuentan como exclusiones.",
    filteredHint: "No cumplieron los criterios de elegibilidad. No son invitaciones fallidas.",
    scopeHint:
      "Los recuentos por paso y la tasa de aprobación son los totales de hoy de todos los modos de filtrado. La cifra de la IA cuenta lo que realmente ocurrió y no se calcula a partir del modo actual.",
  },
  fr: {
    aiFiltered: "Écartés par l’IA",
    otherFiltered: "Écartés par d’autres critères",
    unattributed: "Décisions non attribuées",
    breakdownHint:
      "Le détail compte chaque créateur une seule fois, selon son dernier résultat du jour (heure de la boutique), et non chaque vérification effectuée. Le chiffre de l’IA ne comprend que les créateurs clairement refusés par l’IA ; les doublons, créateurs protégés, cas en attente, erreurs système et envois échoués n’y figurent pas.",
    unavailable: "Détail IA indisponible. Aucun nombre déduit du mode actuel.",
    evaluated: "Entrés en évaluation",
    passed: "Sélection réussie",
    filtered: "Écartés par la sélection",
    beforeScreening: "Écartés avant sélection",
    passRate: "Taux de sélection",
    aiMode: "Mode actuel · Sélection intelligente",
    rulesMode: "Mode actuel · Règles Marketplace",
    modeUnknown: "Évaluation d’éligibilité",
    aiHint:
      "Le mode intelligent filtre les créateurs avec une pré-vérification par l’IA avant de planifier la prise de contact. Il ne garantit pas de ventes.",
    aiModeTooltip:
      "Le mode IA apprend des décisions passées de votre équipe et privilégie les créateurs que votre équipe approuverait plus probablement pour des échantillons. Il réduit le nombre de créateurs contactables mais augmente leur qualité moyenne ; il convient quand les contacts quotidiens sont limités.",
    marketplaceModeZero:
      "Cette campagne filtre selon les règles de la place de marché des créateurs et n’utilise pas la sélection par l’IA ; la valeur est donc 0.",
    rulesHint:
      "L’éligibilité est vérifiée avant la planification ; les résultats de sélection et d’envoi sont séparés.",
    evaluatedHint:
      "Créateurs entrés en évaluation, y compris les décisions en attente et les nouvelles tentatives techniques.",
    rateHint:
      "Retenus ÷ (retenus + écartés). Les décisions en attente et erreurs techniques ne sont pas des exclusions.",
    filteredHint: "Critères d’éligibilité non remplis. Il ne s’agit pas d’invitations échouées.",
    scopeHint:
      "Les nombres par étape et le taux de réussite sont les totaux du jour pour tous les modes de filtrage. Le chiffre de l’IA compte ce qui s’est réellement passé, sans être déduit du mode actuel.",
  },
  id: {
    aiFiltered: "Disaring oleh AI",
    otherFiltered: "Disaring keluar oleh kriteria lain",
    unattributed: "Keputusan belum diklasifikasi",
    breakdownHint:
      "Rincian ini menghitung tiap kreator satu kali menurut hasil terbarunya hari ini (waktu toko), bukan setiap pemeriksaan. Angka AI hanya mencakup kreator yang jelas ditolak AI; duplikat, kreator terlindungi, yang masih tertunda, error sistem, dan pengiriman gagal tidak dihitung.",
    unavailable: "Rincian AI belum tersedia. Jumlah tidak diperkirakan dari mode saat ini.",
    evaluated: "Masuk evaluasi",
    passed: "Lolos penyaringan",
    filtered: "Tidak lolos penyaringan",
    beforeScreening: "Dikecualikan sebelum penyaringan",
    passRate: "Tingkat kelulusan",
    aiMode: "Mode saat ini · Penyaringan cerdas",
    rulesMode: "Mode saat ini · Aturan Marketplace",
    modeUnknown: "Penyaringan kelayakan",
    aiHint:
      "Mode cerdas menyaring kreator dengan pra-pemeriksaan AI sebelum jangkauan dijadwalkan. Ini tidak menjamin penjualan.",
    aiModeTooltip:
      "Mode AI belajar dari keputusan tinjauan staf Anda sebelumnya dan memprioritaskan kreator yang lebih mungkin disetujui tim Anda untuk sampel. Jumlah kreator yang bisa dihubungi berkurang, tetapi kualitas rata-ratanya naik; cocok bila jangkauan harian terbatas.",
    marketplaceModeZero:
      "Kampanye ini menyaring dengan aturan marketplace kreator dan tidak memakai penyaringan AI, jadi nilainya 0.",
    rulesHint:
      "Kelayakan diperiksa sebelum penjadwalan kontak; hasil penyaringan dan pengiriman ditampilkan terpisah.",
    evaluatedHint:
      "Kreator yang masuk evaluasi, termasuk yang menunggu keputusan atau percobaan ulang teknis.",
    rateHint:
      "Lolos ÷ (lolos + tidak lolos). Keputusan tertunda dan kesalahan teknis tidak dihitung sebagai penolakan.",
    filteredHint: "Tidak memenuhi kriteria kelayakan. Ini bukan undangan yang gagal dikirim.",
    scopeHint:
      "Jumlah tiap langkah dan tingkat lolos adalah total hari ini dari semua mode penyaringan. Angka AI menghitung apa yang benar-benar terjadi, bukan dihitung dari mode saat ini.",
  },
  it: {
    aiFiltered: "Scartati dall’IA",
    otherFiltered: "Esclusi da altri criteri",
    unattributed: "Decisioni non attribuite",
    breakdownHint:
      "Il dettaglio conta ogni creator una sola volta, in base al suo ultimo risultato di oggi (ora del negozio), non ogni controllo effettuato. Il dato dell’IA include solo i creator chiaramente rifiutati dall’IA; duplicati, protetti, in sospeso, errori di sistema e invii falliti non sono inclusi.",
    unavailable: "Dettaglio IA non disponibile. Nessun conteggio dedotto dalla modalità attuale.",
    evaluated: "Entrati in valutazione",
    passed: "Selezione superata",
    filtered: "Esclusi dalla selezione",
    beforeScreening: "Esclusi prima della selezione",
    passRate: "Tasso di approvazione",
    aiMode: "Modalità attuale · Selezione intelligente",
    rulesMode: "Modalità attuale · Regole Marketplace",
    modeUnknown: "Valutazione di idoneità",
    aiHint:
      "La modalità intelligente filtra i creator con un pre-controllo dell’IA prima di pianificare il contatto. Non garantisce vendite.",
    aiModeTooltip:
      "La modalità IA impara dalle decisioni di revisione passate del tuo team e dà priorità ai creator che il tuo team approverebbe più probabilmente per i campioni. Riduce il numero di creator contattabili ma ne alza la qualità media; è adatta quando i contatti giornalieri sono limitati.",
    marketplaceModeZero:
      "Questa campagna filtra con le regole del marketplace dei creator e non usa lo screening dell’IA, quindi il valore è 0.",
    rulesHint:
      "L’idoneità viene verificata prima di pianificare il contatto; selezione e invio hanno risultati separati.",
    evaluatedHint:
      "Creator entrati in valutazione, inclusi quelli in attesa di decisione o di un nuovo tentativo tecnico.",
    rateHint:
      "Approvati ÷ (approvati + esclusi). Decisioni in attesa ed errori tecnici non contano come esclusioni.",
    filteredHint: "Criteri di idoneità non soddisfatti. Non sono inviti falliti.",
    scopeHint:
      "I conteggi per fase e il tasso di superamento sono i totali di oggi su tutte le modalità di filtro. Il dato dell’IA conta ciò che è realmente accaduto e non è dedotto dalla modalità attuale.",
  },
  th: {
    aiFiltered: "AI คัดออก",
    otherFiltered: "คัดออกด้วยเงื่อนไขอื่น",
    unattributed: "ยังไม่ระบุสาเหตุ",
    breakdownHint:
      "รายละเอียดนี้นับครีเอเตอร์แต่ละคนหนึ่งครั้งตามผลล่าสุดของวันนี้ (เวลาร้านค้า) ไม่ใช่นับทุกครั้งที่ตรวจ ตัวเลขของ AI รวมเฉพาะครีเอเตอร์ที่ AI ปฏิเสธชัดเจน ไม่รวมรายการซ้ำ ครีเอเตอร์ที่ได้รับการปกป้อง รายการที่รอ ข้อผิดพลาดของระบบ และการส่งที่ล้มเหลว",
    unavailable: "ยังไม่มีรายละเอียดการคัดออกโดย AI ไม่มีการประมาณจำนวนจากโหมดปัจจุบัน",
    evaluated: "เข้าสู่การประเมิน",
    passed: "ผ่านการคัดกรอง",
    filtered: "ไม่ผ่านการคัดกรอง",
    beforeScreening: "ถูกยกเว้นก่อนคัดกรอง",
    passRate: "อัตราผ่านการคัดกรอง",
    aiMode: "โหมดปัจจุบัน · คัดกรองอัจฉริยะ",
    rulesMode: "โหมดปัจจุบัน · กฎ Marketplace",
    modeUnknown: "การประเมินคุณสมบัติ",
    aiHint: "โหมดอัจฉริยะจะคัดครีเอเตอร์ด้วยการตรวจเบื้องต้นของ AI ก่อนกำหนดเวลาติดต่อ ไม่รับประกันยอดขาย",
    aiModeTooltip:
      "โหมด AI เรียนรู้จากการตัดสินใจตรวจสอบที่ผ่านมาของพนักงาน และให้ความสำคัญกับครีเอเตอร์ที่ทีมมีแนวโน้มอนุมัติตัวอย่างมากกว่า จำนวนครีเอเตอร์ที่ติดต่อได้จะลดลงแต่คุณภาพเฉลี่ยสูงขึ้น เหมาะเมื่อการติดต่อรายวันมีจำกัด",
    marketplaceModeZero: "แคมเปญนี้คัดกรองตามกฎของตลาดครีเอเตอร์และไม่ใช้การคัดกรองของ AI จึงเป็น 0",
    rulesHint: "ตรวจสอบคุณสมบัติก่อนกำหนดเวลาติดต่อ โดยแยกผลการคัดกรองออกจากผลการส่ง",
    evaluatedHint: "ครีเอเตอร์ที่เข้าสู่การประเมิน รวมถึงผู้ที่รอผลหรือรอลองใหม่จากปัญหาทางเทคนิค",
    rateHint: "ผ่าน ÷ (ผ่าน + ไม่ผ่าน) ไม่นับรายการรอผลหรือข้อผิดพลาดทางเทคนิคเป็นการคัดออก",
    filteredHint: "ไม่ผ่านเกณฑ์คุณสมบัติ ไม่ใช่การส่งคำเชิญล้มเหลว",
    scopeHint: "จำนวนในแต่ละขั้นและอัตราผ่านเป็นยอดรวมของวันนี้จากทุกโหมดการคัดกรอง ตัวเลขของ AI นับตามที่เกิดขึ้นจริง ไม่ได้คำนวณจากโหมดปัจจุบัน",
  },
};
