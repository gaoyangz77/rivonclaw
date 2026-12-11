// ADR-162 §2: copy for the running Campaign's weekly outreach quota card and the "why it didn't
// send enough today" diagnosis. Nested under `ecommerce.affiliateCampaign.quota`; every locale
// carries every key. The target-collaboration and delivery-retry rows reuse the older
// `targetCollaborationQuota*` and `deliveryRetry*` keys of `affiliate-campaign-translations.ts`.

const en = {
  // {{weekday}} Sun, {{time}} 11:00, {{zone}} Los Angeles Time
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "This week's TikTok invitation quota",
    subtitle:
      "Shared by the whole store, including invitations sent from TikTok Seller Center and other tools. Resets {{time}}.",
    subtitleNoReset:
      "Shared by the whole store, including invitations sent from TikTok Seller Center and other tools.",
    tier: "GMV tier {{tier}}",
    used: "Used {{used}} / {{limit}}",
    usedUnlimited: "Used {{used}} · No limit",
    remaining: "{{remaining}} left",
    unlimitedGroup: "No limit for this group",
    exhausted: "Used up. Restores {{weekday}}",
    exhaustedNoDay: "Used up. Restores at the next reset",
    targeted: "This campaign is looking here",
    nextTier: "Reach {{gmv}} in GMV to move up to tier {{tier}}: {{groups}}.",
    nextTierNoFloor: "Tier {{tier}} quota: {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} a week",
    nextTierGroupUnlimited: "{{levels}} no limit",
  },
  oneOff: {
    title: "Invitation quota TikTok gave this store",
    subtitle:
      "Shared by the whole store, including invitations sent from TikTok Seller Center and other tools. Doesn't reset weekly.",
  },
  diagnosis: {
    title: "Why it didn't send enough today",
    titleClear: "Today's sending",
    subtitleAgo: "Most impactful first. Checked {{ago}}.",
    subtitleJustNow: "Most impactful first. Checked just now.",
    subtitleUnknown: "Most impactful first.",
    loading: "Checking what held it back…",
    unavailable: "Couldn't check what held it back right now. The rest of this page is unaffected.",
    todayShort: "Not full today. See the reasons below.",
    editRequirements: "Edit search direction",
    editCampaign: "Edit campaign",
    status: { OK: "OK", INFO: "Note", PROBLEM: "Problem", LIKELY: "Likely" },
  },
  check: {
    resumes: "Restores {{time}}.",
    nextCheck: "Checked again {{time}}.",
    retriesAt: "Retries {{time}}.",
    notRunning: {
      title: "This campaign isn't running",
      paused: "It's paused, so no creators are contacted until you resume it.",
      ended: "It has ended and won't contact more creators.",
      draft: "It hasn't started running yet.",
      needsSetup: "It needs to be set up again, or has no products yet.",
    },
    shopDailyLimit: {
      title: "The store's daily automatic-contact limit is used up",
      numbers: "Contacted {{used}} creators today. The limit is {{limit}}.",
      ok:
        "Daily automatic creator outreach limit: {{remaining}} more creators can be contacted today",
      okNoLimit: "Daily automatic creator outreach limit: not set",
    },
    weeklyFull: {
      title: "TikTok's weekly invitation quota for creators {{levels}} is used up",
      detail:
        "This campaign only looks for creators {{levels}}. This week's quota for those groups is used up, so TikTok refuses to invite them.",
      resumes: "Once the quota restores {{time}}, the campaign continues automatically.",
      resumesNoTime: "Once the quota restores, the campaign continues automatically.",
      likelyTitle: "TikTok's weekly invitation quota for creators {{levels}} may be used up",
      likelyDetail:
        "{{count}} creators couldn't be invited today. The system picks other creators instead.",
      likelyDetailNoCount:
        "Some creators couldn't be invited today. The system picks other creators instead.",
    },
    targetCreate: {
      ok: "Creating target collaborations: TikTok hasn't refused today",
    },
    searchYield: {
      title: "The last few search rounds found very few qualifying creators",
      numbers: "The last few rounds scanned {{scanned}} creators, {{matched}} qualified.",
      ok: "Finding creators: no problem",
      okNumbers: "Finding creators: {{scanned}} found today, {{matched}} qualified",
    },
    searchPlan: {
      title: "The AI couldn't come up with search directions yet. It tries again {{time}}.",
      titleNoTime: "The AI couldn't come up with search directions yet. It tries again soon.",
      ok: "Search directions: no problem",
    },
    shared: {
      title:

        "{{count}} more campaign(s) in this store share the same daily automatic creator outreach limit",
      titleWeekly:
        "{{count}} more campaign(s) in this store share the same daily automatic creator outreach limit and weekly quota",
    },
  },
  fix: {
    useLevelGroup:

      "To keep sending now, widen the creator levels in “Search direction” to {{levels}}. {{levels}} has {{remaining}} left this week.",
    useLevelGroupUnlimited:
      "To keep sending now, widen the creator levels in “Search direction” to {{levels}}. That group has no limit this week.",
    turnOffVerticalOnly:
      "Turn off “Niche creators only”. The AI will widen the search when there aren't enough similar creators.",
    loosenCreatorRequirements:
      "Loosen the requirements in “Search direction” to find more creators.",
  },
  draftCheck: {
    titleCreate: "Check before launch",
    titleEdit: "Check before saving",
    loading: "Checking this plan against your quota and past campaigns…",
    failedCreate: "Couldn't check right now. You can launch anyway.",
    failedEdit: "Couldn't check right now. You can save anyway.",
    retry: "Check again",
    verdictOk: "Nothing to change",
    verdictReference: "For reference",
    verdictAttention: "{{count}} thing(s) to look at",
    kind: {
      small: "Limited quota: precision first",
      midSize: "Plenty of quota: volume first",
      brand: "Works from a creator list",
    },
    suggestionsTitle: "Suggested changes",
    adviceTitle: "Suggestions",
    adopt: "Adopt",
    undo: "Undo",
    adoptedCreate: "Adopted. Takes effect when you launch",
    adoptedEdit: "Adopted. Takes effect when you save",
    goToRequirements: "Edit search direction",
    goToStrategy: "Change how creators are chosen",
    noteCreate: "These are only suggestions. You can launch anyway.",
    noteEdit: "These are only suggestions. You can save anyway.",
    value: {
      perDay: "{{count}} a day",
      on: "On",
      off: "Off",
    },
    quota: {
      title: "This week's quota (whole store)",
      subtitle: "GMV tier {{tier}} · resets {{time}}",
      subtitleTier: "GMV tier {{tier}}",
      subtitleReset: "Resets {{time}}",
    },
    limits: {
      dailyLimit: "Daily automatic creator outreach limit: {{limit}}",
      otherCampaigns: "{{count}} other running campaign(s), {{sum}} a day in total.",
      noOtherCampaigns: "No other campaign is running in this store.",
    },
  },
  funnelRejectedHint: "May be related to this week's quota running out",
};

export type CampaignQuotaCopy = typeof en;

const zh: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}}（{{zone}}）",
  listSeparator: "，",
  card: {
    title: "本周 TikTok 邀约额度",
    subtitle: "整家店共用，包括在 TikTok 后台和其他工具发出的邀约。{{time}}重置",
    subtitleNoReset: "整家店共用，包括在 TikTok 后台和其他工具发出的邀约。",
    tier: "GMV 档位 {{tier}}",
    used: "已用 {{used}} / {{limit}}",
    usedUnlimited: "已用 {{used}} · 不限",
    remaining: "还剩 {{remaining}}",
    unlimitedGroup: "这一组不限量",
    exhausted: "已用完，{{weekday}}恢复",
    exhaustedNoDay: "已用完，下次重置后恢复",
    targeted: "本计划在找",
    nextTier: "GMV 达到 {{gmv}} 可升到档位 {{tier}}：{{groups}}。",
    nextTierNoFloor: "档位 {{tier}} 的额度：{{groups}}。",
    nextTierGroup: "{{levels}} 每周 {{limit}}",
    nextTierGroupUnlimited: "{{levels}} 不限量",
  },
  oneOff: {
    title: "TikTok 给这家店的邀约额度",
    subtitle: "整家店共用，包括在 TikTok 后台和其他工具发出的邀约。不按周重置。",
  },
  diagnosis: {
    title: "为什么今天没发够",
    titleClear: "今天的发送情况",
    subtitleAgo: "按影响从大到小排列，{{ago}}检查",
    subtitleJustNow: "按影响从大到小排列，刚刚检查",
    subtitleUnknown: "按影响从大到小排列",
    loading: "正在检查原因…",
    unavailable: "暂时查不到原因，页面其他内容不受影响。",
    todayShort: "今天发不满，原因见下方",
    editRequirements: "修改搜索方向说明",
    editCampaign: "修改计划",
    status: { OK: "正常", INFO: "提示", PROBLEM: "有问题", LIKELY: "可能" },
  },
  check: {
    resumes: "{{time}}恢复。",
    nextCheck: "{{time}}会再检查。",
    retriesAt: "{{time}}会再试。",
    notRunning: {
      title: "这个计划没有在运行",
      paused: "它已暂停，恢复后才会继续联系达人。",
      ended: "它已结束，不会再联系达人。",
      draft: "它还没有开始运行。",
      needsSetup: "它需要重新设置，或者还没有商品。",
    },
    shopDailyLimit: {
      title: "店铺今天的自动联系上限已用完",
      numbers: "今天已联系 {{used}} 位，上限 {{limit}} 位。",
      ok: "每日自动联系达人上限：今天还可自动联系 {{remaining}} 位",
      okNoLimit: "每日自动联系达人上限：还没有设置",
    },
    weeklyFull: {
      title: "TikTok 本周给 {{levels}} 达人的邀约额度已用完",
      detail: "这个计划只找 {{levels}} 的达人，这些组本周额度都已用完，TikTok 会拒绝邀请他们。",
      resumes: "{{time}}额度恢复后，计划会自动继续发。",
      resumesNoTime: "额度恢复后，计划会自动继续发。",
      likelyTitle: "可能是 TikTok 本周 {{levels}} 的邀约额度已用完",
      likelyDetail: "今天有 {{count}} 位达人邀请不了，系统会换其他达人补上。",
      likelyDetailNoCount: "今天有达人邀请不了，系统会换其他达人补上。",
    },
    targetCreate: {
      ok: "创建定向合作：TikTok 今天没有拒绝",
    },
    searchYield: {
      title: "最近几轮找到的符合条件达人很少",
      numbers: "最近几轮扫描了 {{scanned}} 位达人，符合条件 {{matched}} 位。",
      ok: "找达人：正常",
      okNumbers: "找达人：今天找到 {{scanned}} 位，符合条件 {{matched}} 位",
    },
    searchPlan: {
      title: "AI 暂时没能想出找达人的方向，{{time}}会再试",
      titleNoTime: "AI 暂时没能想出找达人的方向，稍后会再试",
      ok: "找达人的方向：正常",
    },
    shared: {
      title: "这家店另外 {{count}} 个计划也在用同一份每日自动联系达人上限",
      titleWeekly: "这家店另外 {{count}} 个计划也在用同一份每日自动联系达人上限和每周额度",
    },
  },
  fix: {
    useLevelGroup: "想现在继续发：在搜索方向说明里把达人等级放宽到 {{levels}}，本周 {{levels}} 还剩 {{remaining}} 位。",
    useLevelGroupUnlimited: "想现在继续发：在搜索方向说明里把达人等级放宽到 {{levels}}，这一组本周不限量。",
    turnOffVerticalOnly: "关掉「只找垂类达人」，AI 会在同类达人不够时放宽搜索。",
    loosenCreatorRequirements: "在搜索方向说明里放宽要求，能找到更多达人。",
  },
  draftCheck: {
    titleCreate: "开启前检查",
    titleEdit: "保存前检查",
    loading: "正在对照额度和历史计划检查…",
    failedCreate: "暂时没能检查，可以直接开启。",
    failedEdit: "暂时没能检查，可以直接保存。",
    retry: "重新检查",
    verdictOk: "没有要改的",
    verdictReference: "供参考",
    verdictAttention: "有 {{count}} 处要注意",
    kind: {
      small: "额度较少，重在精准",
      midSize: "额度充足，重在数量",
      brand: "按名单触达",
    },
    suggestionsTitle: "建议修改",
    adviceTitle: "建议",
    adopt: "采用",
    undo: "撤销",
    adoptedCreate: "已采用，开启后生效",
    adoptedEdit: "已采用，保存后生效",
    goToRequirements: "修改搜索方向说明",
    goToStrategy: "修改达人筛选方式",
    noteCreate: "只是建议，不影响开启。",
    noteEdit: "只是建议，不影响保存。",
    value: {
      perDay: "每天 {{count}} 位",
      on: "开",
      off: "关",
    },
    quota: {
      title: "本周额度（整家店）",
      subtitle: "GMV 档位 {{tier}} · {{time}}重置",
      subtitleTier: "GMV 档位 {{tier}}",
      subtitleReset: "{{time}}重置",
    },
    limits: {
      dailyLimit: "每日自动联系达人上限：{{limit}} 位",
      otherCampaigns: "其他运行中的计划 {{count}} 个，每天共 {{sum}} 位。",
      noOtherCampaigns: "这家店没有其他运行中的计划。",
    },
  },
  funnelRejectedHint: "可能与本周额度用完有关",
};

const de: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "TikTok-Einladungskontingent dieser Woche",
    subtitle:
      "Gilt für den ganzen Shop, auch für Einladungen aus dem TikTok Seller Center und anderen Tools. Zurücksetzung: {{time}}.",
    subtitleNoReset:
      "Gilt für den ganzen Shop, auch für Einladungen aus dem TikTok Seller Center und anderen Tools.",
    tier: "GMV-Stufe {{tier}}",
    used: "Verbraucht {{used}} / {{limit}}",
    usedUnlimited: "Verbraucht {{used}} · unbegrenzt",
    remaining: "Noch {{remaining}}",
    unlimitedGroup: "Diese Gruppe ist unbegrenzt",
    exhausted: "Aufgebraucht. Wieder verfügbar: {{weekday}}",
    exhaustedNoDay: "Aufgebraucht. Wieder verfügbar nach der nächsten Zurücksetzung",
    targeted: "Diese Kampagne sucht hier",
    nextTier: "Ab {{gmv}} GMV steigt der Shop auf Stufe {{tier}}: {{groups}}.",
    nextTierNoFloor: "Kontingent von Stufe {{tier}}: {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} pro Woche",
    nextTierGroupUnlimited: "{{levels}} unbegrenzt",
  },
  oneOff: {
    title: "Einladungskontingent, das TikTok diesem Shop gibt",
    subtitle:
      "Gilt für den ganzen Shop, auch für Einladungen aus dem TikTok Seller Center und anderen Tools. Wird nicht wöchentlich zurückgesetzt.",
  },
  diagnosis: {
    title: "Warum heute nicht genug gesendet wurde",
    titleClear: "Versand heute",
    subtitleAgo: "Nach Wirkung sortiert. Geprüft {{ago}}.",
    subtitleJustNow: "Nach Wirkung sortiert. Gerade geprüft.",
    subtitleUnknown: "Nach Wirkung sortiert.",
    loading: "Ursachen werden geprüft …",
    unavailable:
      "Die Ursachen können gerade nicht geprüft werden. Der Rest der Seite ist nicht betroffen.",
    todayShort: "Heute nicht ausgeschöpft. Gründe siehe unten.",
    editRequirements: "Search direction ändern",
    editCampaign: "Kampagne bearbeiten",
    status: { OK: "In Ordnung", INFO: "Hinweis", PROBLEM: "Problem", LIKELY: "Wahrscheinlich" },
  },
  check: {
    resumes: "Wieder verfügbar: {{time}}.",
    nextCheck: "Nächste Prüfung: {{time}}.",
    retriesAt: "Nächster Versuch: {{time}}.",
    notRunning: {
      title: "Diese Kampagne läuft nicht",
      paused: "Sie ist pausiert und kontaktiert erst nach dem Fortsetzen wieder Creator.",
      ended: "Sie ist beendet und kontaktiert keine Creator mehr.",
      draft: "Sie wurde noch nicht gestartet.",
      needsSetup: "Sie muss neu eingerichtet werden oder hat noch keine Produkte.",
    },
    shopDailyLimit: {
      title: "Das tägliche Limit für automatische Kontakte des Shops ist erreicht",
      numbers: "Heute wurden {{used}} Creator kontaktiert. Das Limit liegt bei {{limit}}.",
      ok:
        "Tägliches automatisches Creator-Kontaktlimit: Heute können noch {{remaining}} Creator kontaktiert werden",
      okNoLimit: "Tägliches automatisches Creator-Kontaktlimit: nicht festgelegt",
    },
    weeklyFull: {
      title: "Das TikTok-Wochenkontingent für Einladungen an Creator {{levels}} ist aufgebraucht",
      detail:
        "Diese Kampagne sucht nur Creator {{levels}}. Das Wochenkontingent dieser Gruppen ist aufgebraucht, daher lehnt TikTok Einladungen an sie ab.",
      resumes:
        "Sobald das Kontingent {{time}} zurückgesetzt wird, läuft die Kampagne automatisch weiter.",
      resumesNoTime:
        "Sobald das Kontingent zurückgesetzt wird, läuft die Kampagne automatisch weiter.",
      likelyTitle:
        "Das TikTok-Wochenkontingent für Creator {{levels}} ist möglicherweise aufgebraucht",
      likelyDetail:
        "{{count}} Creator konnten heute nicht eingeladen werden. Das System wählt andere Creator aus.",
      likelyDetailNoCount:
        "Einige Creator konnten heute nicht eingeladen werden. Das System wählt andere Creator aus.",
    },
    targetCreate: {
      ok: "Zielkooperationen erstellen: TikTok hat heute nichts abgelehnt",
    },
    searchYield: {
      title: "In den letzten Suchrunden wurden kaum passende Creator gefunden",
      numbers: "Die letzten Runden haben {{scanned}} Creator geprüft, {{matched}} passen.",
      ok: "Creator finden: in Ordnung",
      okNumbers: "Creator finden: heute {{scanned}} gefunden, {{matched}} passen",
    },
    searchPlan: {
      title: "Die KI konnte noch keine Suchrichtung finden. Nächster Versuch: {{time}}.",
      titleNoTime: "Die KI konnte noch keine Suchrichtung finden. Sie versucht es bald erneut.",
      ok: "Suchrichtung: in Ordnung",
    },
    shared: {
      title:

        "{{count}} weitere Kampagne(n) dieses Shops nutzen dasselbe Limit („Tägliches automatisches Creator-Kontaktlimit“)",
      titleWeekly:
        "{{count}} weitere Kampagne(n) dieses Shops nutzen dasselbe Limit („Tägliches automatisches Creator-Kontaktlimit“) und Wochenkontingent",
    },
  },
  fix: {
    useLevelGroup:

      "Um jetzt weiterzusenden, erweitere die Creator-Stufen in „Search direction“ auf {{levels}}. {{levels}} hat diese Woche noch {{remaining}} frei.",
    useLevelGroupUnlimited:
      "Um jetzt weiterzusenden, erweitere die Creator-Stufen in „Search direction“ auf {{levels}}. Diese Gruppe ist diese Woche unbegrenzt.",
    turnOffVerticalOnly:
      "Schalte „Nur Nischen-Creator“ aus. Die KI erweitert die Suche, wenn nicht genug passende Creator da sind.",
    loosenCreatorRequirements:
      "Lockere die Anforderungen in „Search direction“, um mehr Creator zu finden.",
  },
  draftCheck: {
    titleCreate: "Prüfung vor dem Start",
    titleEdit: "Prüfung vor dem Speichern",
    loading: "Der Plan wird mit Kontingent und früheren Kampagnen abgeglichen …",
    failedCreate: "Die Prüfung ist gerade nicht möglich. Du kannst trotzdem starten.",
    failedEdit: "Die Prüfung ist gerade nicht möglich. Du kannst trotzdem speichern.",
    retry: "Erneut prüfen",
    verdictOk: "Nichts zu ändern",
    verdictReference: "Zur Information",
    verdictAttention: "{{count}} Punkt(e) zu beachten",
    kind: {
      small: "Wenig Kontingent: Präzision zuerst",
      midSize: "Viel Kontingent: Menge zuerst",
      brand: "Arbeitet mit einer Creator-Liste",
    },
    suggestionsTitle: "Vorgeschlagene Änderungen",
    adviceTitle: "Empfehlungen",
    adopt: "Übernehmen",
    undo: "Rückgängig",
    adoptedCreate: "Übernommen. Gilt ab dem Start",
    adoptedEdit: "Übernommen. Gilt nach dem Speichern",
    goToRequirements: "Search direction ändern",
    goToStrategy: "Auswahl der Creator ändern",
    noteCreate: "Das sind nur Vorschläge. Du kannst trotzdem starten.",
    noteEdit: "Das sind nur Vorschläge. Du kannst trotzdem speichern.",
    value: {
      perDay: "{{count}} pro Tag",
      on: "An",
      off: "Aus",
    },
    quota: {
      title: "Kontingent dieser Woche (ganzer Shop)",
      subtitle: "GMV-Stufe {{tier}} · Zurücksetzung {{time}}",
      subtitleTier: "GMV-Stufe {{tier}}",
      subtitleReset: "Zurücksetzung {{time}}",
    },
    limits: {
      dailyLimit: "Tägliches automatisches Creator-Kontaktlimit: {{limit}}",
      otherCampaigns: "{{count}} weitere laufende Kampagne(n), zusammen {{sum}} pro Tag.",
      noOtherCampaigns: "In diesem Shop läuft keine weitere Kampagne.",
    },
  },
  funnelRejectedHint: "Kann mit dem aufgebrauchten Wochenkontingent zusammenhängen",
};

const es: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "Cuota de invitaciones de TikTok de esta semana",
    subtitle:
      "Compartida por toda la tienda, incluidas las invitaciones enviadas desde TikTok Seller Center y otras herramientas. Se restablece {{time}}.",
    subtitleNoReset:
      "Compartida por toda la tienda, incluidas las invitaciones enviadas desde TikTok Seller Center y otras herramientas.",
    tier: "Nivel de GMV {{tier}}",
    used: "Usadas {{used}} / {{limit}}",
    usedUnlimited: "Usadas {{used}} · sin límite",
    remaining: "Quedan {{remaining}}",
    unlimitedGroup: "Este grupo no tiene límite",
    exhausted: "Agotada. Se restablece: {{weekday}}",
    exhaustedNoDay: "Agotada. Se restablece en el próximo reinicio",
    targeted: "Esta campaña busca aquí",
    nextTier: "Con {{gmv}} de GMV subes al nivel {{tier}}: {{groups}}.",
    nextTierNoFloor: "Cuota del nivel {{tier}}: {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} por semana",
    nextTierGroupUnlimited: "{{levels}} sin límite",
  },
  oneOff: {
    title: "Cuota de invitaciones que TikTok da a esta tienda",
    subtitle:
      "Compartida por toda la tienda, incluidas las invitaciones enviadas desde TikTok Seller Center y otras herramientas. No se restablece cada semana.",
  },
  diagnosis: {
    title: "Por qué hoy no se envió lo suficiente",
    titleClear: "Envíos de hoy",
    subtitleAgo: "Ordenado por impacto. Comprobado {{ago}}.",
    subtitleJustNow: "Ordenado por impacto. Comprobado ahora mismo.",
    subtitleUnknown: "Ordenado por impacto.",
    loading: "Comprobando qué lo frena…",
    unavailable:
      "Ahora mismo no se puede comprobar qué lo frena. El resto de la página no se ve afectado.",
    todayShort: "Hoy no se ha completado. Motivos abajo.",
    editRequirements: "Cambiar Search direction",
    editCampaign: "Editar campaña",
    status: { OK: "Correcto", INFO: "Aviso", PROBLEM: "Problema", LIKELY: "Probable" },
  },
  check: {
    resumes: "Se restablece {{time}}.",
    nextCheck: "Se comprobará de nuevo {{time}}.",
    retriesAt: "Reintento: {{time}}.",
    notRunning: {
      title: "Esta campaña no está en marcha",
      paused: "Está en pausa y no contactará creadores hasta que la reanudes.",
      ended: "Ha terminado y no contactará más creadores.",
      draft: "Todavía no se ha puesto en marcha.",
      needsSetup: "Hay que configurarla de nuevo o aún no tiene productos.",
    },
    shopDailyLimit: {
      title: "Se agotó el límite diario de contactos automáticos de la tienda",
      numbers: "Hoy se ha contactado a {{used}} creadores. El límite es {{limit}}.",
      ok:
        "Límite diario de contacto automático de creators: hoy se puede contactar a {{remaining}} creadores más",
      okNoLimit: "Límite diario de contacto automático de creators: sin configurar",
    },
    weeklyFull: {
      title: "Se agotó la cuota semanal de TikTok para invitar a creadores {{levels}}",
      detail:
        "Esta campaña solo busca creadores {{levels}}. La cuota semanal de esos grupos está agotada, así que TikTok rechaza invitarlos.",
      resumes: "Cuando la cuota se restablezca {{time}}, la campaña continuará automáticamente.",
      resumesNoTime: "Cuando la cuota se restablezca, la campaña continuará automáticamente.",
      likelyTitle: "Puede que se haya agotado la cuota semanal de TikTok para creadores {{levels}}",
      likelyDetail:
        "Hoy no se pudo invitar a {{count}} creadores. El sistema elige otros en su lugar.",
      likelyDetailNoCount:
        "Hoy no se pudo invitar a algunos creadores. El sistema elige otros en su lugar.",
    },
    targetCreate: {
      ok: "Crear colaboraciones dirigidas: hoy TikTok no ha rechazado nada",
    },
    searchYield: {
      title: "Las últimas rondas de búsqueda encontraron muy pocos creadores que cumplan",
      numbers: "Las últimas rondas revisaron {{scanned}} creadores y {{matched}} cumplen.",
      ok: "Búsqueda de creadores: sin problemas",
      okNumbers: "Búsqueda de creadores: hoy se encontraron {{scanned}}, cumplen {{matched}}",
    },
    searchPlan: {
      title:
        "La IA aún no ha encontrado una dirección de búsqueda. Lo intentará de nuevo {{time}}.",
      titleNoTime:
        "La IA aún no ha encontrado una dirección de búsqueda. Lo intentará de nuevo pronto.",
      ok: "Dirección de búsqueda: sin problemas",
    },
    shared: {
      title:

        "{{count}} campaña(s) más de esta tienda usan el mismo límite («Límite diario de contacto automático de creators»)",
      titleWeekly:
        "{{count}} campaña(s) más de esta tienda usan el mismo límite («Límite diario de contacto automático de creators») y la misma cuota semanal",
    },
  },
  fix: {
    useLevelGroup:

      "Para seguir enviando ahora, amplía los niveles de creador a {{levels}} en «Search direction». {{levels}} tiene {{remaining}} disponibles esta semana.",
    useLevelGroupUnlimited:
      "Para seguir enviando ahora, amplía los niveles de creador a {{levels}} en «Search direction». Ese grupo no tiene límite esta semana.",
    turnOffVerticalOnly:
      "Desactiva «Solo creadores del nicho». La IA ampliará la búsqueda cuando no haya suficientes creadores similares.",
    loosenCreatorRequirements:
      "Flexibiliza los requisitos en «Search direction» para encontrar más creadores.",
  },
  draftCheck: {
    titleCreate: "Revisión antes de iniciar",
    titleEdit: "Revisión antes de guardar",
    loading: "Revisando el plan con tu cuota y tus campañas anteriores…",
    failedCreate: "Ahora no se pudo revisar. Puedes iniciar de todos modos.",
    failedEdit: "Ahora no se pudo revisar. Puedes guardar de todos modos.",
    retry: "Revisar de nuevo",
    verdictOk: "Nada que cambiar",
    verdictReference: "Como referencia",
    verdictAttention: "{{count}} punto(s) a revisar",
    kind: {
      small: "Poca cuota: primero la precisión",
      midSize: "Cuota amplia: primero el volumen",
      brand: "Trabaja con una lista de creadores",
    },
    suggestionsTitle: "Cambios sugeridos",
    adviceTitle: "Recomendaciones",
    adopt: "Aplicar",
    undo: "Deshacer",
    adoptedCreate: "Aplicado. Surte efecto al iniciar",
    adoptedEdit: "Aplicado. Surte efecto al guardar",
    goToRequirements: "Cambiar Search direction",
    goToStrategy: "Cambiar cómo se eligen los creadores",
    noteCreate: "Son solo sugerencias. Puedes iniciar de todos modos.",
    noteEdit: "Son solo sugerencias. Puedes guardar de todos modos.",
    value: {
      perDay: "{{count}} al día",
      on: "Activado",
      off: "Desactivado",
    },
    quota: {
      title: "Cuota de esta semana (toda la tienda)",
      subtitle: "Nivel de GMV {{tier}} · se restablece {{time}}",
      subtitleTier: "Nivel de GMV {{tier}}",
      subtitleReset: "Se restablece {{time}}",
    },
    limits: {
      dailyLimit: "Límite diario de contacto automático de creators: {{limit}}",
      otherCampaigns: "{{count}} campaña(s) más en curso, {{sum}} al día en total.",
      noOtherCampaigns: "No hay otra campaña en curso en esta tienda.",
    },
  },
  funnelRejectedHint: "Puede estar relacionado con que se agotó la cuota semanal",
};

const fr: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "Quota d’invitations TikTok de cette semaine",
    subtitle:
      "Partagé par toute la boutique, y compris les invitations envoyées depuis TikTok Seller Center et d’autres outils. Réinitialisation : {{time}}.",
    subtitleNoReset:
      "Partagé par toute la boutique, y compris les invitations envoyées depuis TikTok Seller Center et d’autres outils.",
    tier: "Palier GMV {{tier}}",
    used: "Utilisé {{used}} / {{limit}}",
    usedUnlimited: "Utilisé {{used}} · illimité",
    remaining: "Il en reste {{remaining}}",
    unlimitedGroup: "Ce groupe est illimité",
    exhausted: "Épuisé. Réinitialisation : {{weekday}}",
    exhaustedNoDay: "Épuisé. Réinitialisation à la prochaine échéance",
    targeted: "Cette campagne cherche ici",
    nextTier: "À {{gmv}} de GMV, vous passez au palier {{tier}} : {{groups}}.",
    nextTierNoFloor: "Quota du palier {{tier}} : {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} par semaine",
    nextTierGroupUnlimited: "{{levels}} illimité",
  },
  oneOff: {
    title: "Quota d’invitations accordé par TikTok à cette boutique",
    subtitle:
      "Partagé par toute la boutique, y compris les invitations envoyées depuis TikTok Seller Center et d’autres outils. Ne se réinitialise pas chaque semaine.",
  },
  diagnosis: {
    title: "Pourquoi l’envoi du jour est insuffisant",
    titleClear: "Envois du jour",
    subtitleAgo: "Classé par impact. Vérifié {{ago}}.",
    subtitleJustNow: "Classé par impact. Vérifié à l’instant.",
    subtitleUnknown: "Classé par impact.",
    loading: "Recherche des causes…",
    unavailable:
      "Impossible de vérifier les causes pour le moment. Le reste de la page n’est pas affecté.",
    todayShort: "Objectif du jour non atteint. Causes ci-dessous.",
    editRequirements: "Modifier Search direction",
    editCampaign: "Modifier la campagne",
    status: { OK: "OK", INFO: "Info", PROBLEM: "Problème", LIKELY: "Probable" },
  },
  check: {
    resumes: "Retour {{time}}.",
    nextCheck: "Nouvelle vérification {{time}}.",
    retriesAt: "Nouvelle tentative {{time}}.",
    notRunning: {
      title: "Cette campagne n’est pas en cours",
      paused: "Elle est en pause et ne contactera aucun créateur tant que vous ne la reprenez pas.",
      ended: "Elle est terminée et ne contactera plus de créateurs.",
      draft: "Elle n’a pas encore démarré.",
      needsSetup: "Elle doit être reconfigurée ou n’a pas encore de produit.",
    },
    shopDailyLimit: {
      title: "La limite quotidienne de contacts automatiques de la boutique est atteinte",
      numbers: "{{used}} créateurs contactés aujourd’hui. La limite est de {{limit}}.",
      ok:
        "Limite quotidienne de contacts automatiques de créateurs : {{remaining}} créateurs peuvent encore être contactés aujourd’hui",
      okNoLimit: "Limite quotidienne de contacts automatiques de créateurs : non définie",
    },
    weeklyFull: {
      title: "Le quota hebdomadaire TikTok d’invitations pour les créateurs {{levels}} est épuisé",
      detail:
        "Cette campagne ne cible que les créateurs {{levels}}. Le quota hebdomadaire de ces groupes est épuisé, donc TikTok refuse de les inviter.",
      resumes:
        "Quand le quota sera réinitialisé ({{time}}), la campagne reprendra automatiquement.",
      resumesNoTime: "Quand le quota sera réinitialisé, la campagne reprendra automatiquement.",
      likelyTitle:
        "Le quota hebdomadaire TikTok pour les créateurs {{levels}} est peut-être épuisé",
      likelyDetail:
        "{{count}} créateurs n’ont pas pu être invités aujourd’hui. Le système en choisit d’autres.",
      likelyDetailNoCount:
        "Certains créateurs n’ont pas pu être invités aujourd’hui. Le système en choisit d’autres.",
    },
    targetCreate: {
      ok: "Création de collaborations ciblées : TikTok n’a rien refusé aujourd’hui",
    },
    searchYield: {
      title: "Les dernières recherches ont trouvé très peu de créateurs qualifiés",
      numbers:
        "Les dernières recherches ont analysé {{scanned}} créateurs, {{matched}} sont qualifiés.",
      ok: "Recherche de créateurs : aucun problème",
      okNumbers: "Recherche de créateurs : {{scanned}} trouvés aujourd’hui, {{matched}} qualifiés",
    },
    searchPlan: {
      title: "L’IA n’a pas encore trouvé de piste de recherche. Nouvelle tentative {{time}}.",
      titleNoTime: "L’IA n’a pas encore trouvé de piste de recherche. Nouvelle tentative bientôt.",
      ok: "Pistes de recherche : aucun problème",
    },
    shared: {
      title:

        "{{count}} autre(s) campagne(s) de cette boutique utilisent la même limite (« Limite quotidienne de contacts automatiques de créateurs »)",
      titleWeekly:
        "{{count}} autre(s) campagne(s) de cette boutique utilisent la même limite (« Limite quotidienne de contacts automatiques de créateurs ») et le même quota hebdomadaire",
    },
  },
  fix: {
    useLevelGroup:

      "Pour continuer à envoyer maintenant, élargissez les niveaux de créateurs à {{levels}} dans « Search direction ». {{levels}} a encore {{remaining}} places cette semaine.",
    useLevelGroupUnlimited:
      "Pour continuer à envoyer maintenant, élargissez les niveaux de créateurs à {{levels}} dans « Search direction ». Ce groupe est illimité cette semaine.",
    turnOffVerticalOnly:
      "Désactivez « Uniquement les créateurs de la niche ». L’IA élargira la recherche s’il n’y a pas assez de créateurs similaires.",
    loosenCreatorRequirements:
      "Assouplissez les critères dans « Search direction » pour trouver davantage de créateurs.",
  },
  draftCheck: {
    titleCreate: "Vérification avant le lancement",
    titleEdit: "Vérification avant l’enregistrement",
    loading: "Vérification du plan d’après votre quota et vos campagnes passées…",
    failedCreate: "Vérification impossible pour le moment. Vous pouvez lancer quand même.",
    failedEdit: "Vérification impossible pour le moment. Vous pouvez enregistrer quand même.",
    retry: "Vérifier à nouveau",
    verdictOk: "Rien à modifier",
    verdictReference: "À titre indicatif",
    verdictAttention: "{{count}} point(s) à examiner",
    kind: {
      small: "Quota limité : la précision d’abord",
      midSize: "Quota large : le volume d’abord",
      brand: "Travaille avec une liste de créateurs",
    },
    suggestionsTitle: "Modifications suggérées",
    adviceTitle: "Conseils",
    adopt: "Appliquer",
    undo: "Annuler",
    adoptedCreate: "Appliqué. Pris en compte au lancement",
    adoptedEdit: "Appliqué. Pris en compte à l’enregistrement",
    goToRequirements: "Modifier Search direction",
    goToStrategy: "Modifier la façon de choisir les créateurs",
    noteCreate: "Ce ne sont que des suggestions. Vous pouvez lancer quand même.",
    noteEdit: "Ce ne sont que des suggestions. Vous pouvez enregistrer quand même.",
    value: {
      perDay: "{{count}} par jour",
      on: "Activé",
      off: "Désactivé",
    },
    quota: {
      title: "Quota de cette semaine (toute la boutique)",
      subtitle: "Niveau GMV {{tier}} · réinitialisation {{time}}",
      subtitleTier: "Niveau GMV {{tier}}",
      subtitleReset: "Réinitialisation {{time}}",
    },
    limits: {
      dailyLimit: "Limite quotidienne de contacts automatiques de créateurs : {{limit}}",
      otherCampaigns: "{{count}} autre(s) campagne(s) en cours, {{sum}} par jour au total.",
      noOtherCampaigns: "Aucune autre campagne n’est en cours dans cette boutique.",
    },
  },
  funnelRejectedHint: "Peut être lié à l’épuisement du quota de la semaine",
};

const id: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "Kuota undangan TikTok minggu ini",
    subtitle:
      "Dipakai bersama oleh seluruh toko, termasuk undangan yang dikirim dari TikTok Seller Center dan alat lain. Direset {{time}}.",
    subtitleNoReset:
      "Dipakai bersama oleh seluruh toko, termasuk undangan yang dikirim dari TikTok Seller Center dan alat lain.",
    tier: "Tingkat GMV {{tier}}",
    used: "Terpakai {{used}} / {{limit}}",
    usedUnlimited: "Terpakai {{used}} · tanpa batas",
    remaining: "Sisa {{remaining}}",
    unlimitedGroup: "Grup ini tanpa batas",
    exhausted: "Habis. Pulih {{weekday}}",
    exhaustedNoDay: "Habis. Pulih saat reset berikutnya",
    targeted: "Kampanye ini mencari di sini",
    nextTier: "Capai GMV {{gmv}} untuk naik ke tingkat {{tier}}: {{groups}}.",
    nextTierNoFloor: "Kuota tingkat {{tier}}: {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} per minggu",
    nextTierGroupUnlimited: "{{levels}} tanpa batas",
  },
  oneOff: {
    title: "Kuota undangan dari TikTok untuk toko ini",
    subtitle:
      "Dipakai bersama oleh seluruh toko, termasuk undangan yang dikirim dari TikTok Seller Center dan alat lain. Tidak direset tiap minggu.",
  },
  diagnosis: {
    title: "Kenapa hari ini kurang terkirim",
    titleClear: "Pengiriman hari ini",
    subtitleAgo: "Diurutkan dari dampak terbesar. Dicek {{ago}}.",
    subtitleJustNow: "Diurutkan dari dampak terbesar. Baru saja dicek.",
    subtitleUnknown: "Diurutkan dari dampak terbesar.",
    loading: "Memeriksa penyebabnya…",
    unavailable:
      "Penyebabnya belum bisa diperiksa sekarang. Bagian lain halaman ini tidak terpengaruh.",
    todayShort: "Hari ini belum penuh. Alasannya ada di bawah.",
    editRequirements: "Ubah Search direction",
    editCampaign: "Ubah kampanye",
    status: { OK: "Normal", INFO: "Info", PROBLEM: "Masalah", LIKELY: "Mungkin" },
  },
  check: {
    resumes: "Pulih {{time}}.",
    nextCheck: "Dicek lagi {{time}}.",
    retriesAt: "Dicoba lagi {{time}}.",
    notRunning: {
      title: "Kampanye ini tidak berjalan",
      paused: "Kampanye dijeda, jadi tidak ada kreator yang dihubungi sampai dilanjutkan.",
      ended: "Kampanye sudah berakhir dan tidak akan menghubungi kreator lagi.",
      draft: "Kampanye belum mulai berjalan.",
      needsSetup: "Kampanye perlu diatur ulang, atau belum punya produk.",
    },
    shopDailyLimit: {
      title: "Batas harian kontak otomatis toko sudah habis",
      numbers: "Hari ini sudah menghubungi {{used}} kreator. Batasnya {{limit}}.",
      ok:
        "Batas harian kontak kreator otomatis: hari ini masih bisa menghubungi {{remaining}} kreator",
      okNoLimit: "Batas harian kontak kreator otomatis: belum diatur",
    },
    weeklyFull: {
      title: "Kuota undangan mingguan TikTok untuk kreator {{levels}} sudah habis",
      detail:
        "Kampanye ini hanya mencari kreator {{levels}}. Kuota mingguan grup itu sudah habis, jadi TikTok menolak undangan ke mereka.",
      resumes: "Setelah kuota pulih {{time}}, kampanye akan lanjut otomatis.",
      resumesNoTime: "Setelah kuota pulih, kampanye akan lanjut otomatis.",
      likelyTitle: "Kuota undangan mingguan TikTok untuk kreator {{levels}} mungkin sudah habis",
      likelyDetail:
        "Hari ini {{count}} kreator tidak bisa diundang. Sistem memilih kreator lain sebagai gantinya.",
      likelyDetailNoCount:
        "Hari ini ada kreator yang tidak bisa diundang. Sistem memilih kreator lain sebagai gantinya.",
    },
    targetCreate: {
      ok: "Membuat kolaborasi terarah: hari ini TikTok tidak menolak",
    },
    searchYield: {
      title:
        "Beberapa putaran pencarian terakhir hanya menemukan sedikit kreator yang memenuhi syarat",
      numbers: "Putaran terakhir memindai {{scanned}} kreator, {{matched}} memenuhi syarat.",
      ok: "Mencari kreator: normal",
      okNumbers: "Mencari kreator: hari ini ditemukan {{scanned}}, memenuhi syarat {{matched}}",
    },
    searchPlan: {
      title: "AI belum bisa menemukan arah pencarian. Dicoba lagi {{time}}.",
      titleNoTime: "AI belum bisa menemukan arah pencarian. Akan dicoba lagi sebentar lagi.",
      ok: "Arah pencarian: normal",
    },
    shared: {
      title:

        "{{count}} kampanye lain di toko ini memakai batas yang sama (“Batas harian kontak kreator otomatis”)",
      titleWeekly:
        "{{count}} kampanye lain di toko ini memakai batas yang sama (“Batas harian kontak kreator otomatis”) dan kuota mingguan yang sama",
    },
  },
  fix: {
    useLevelGroup:

      "Agar bisa lanjut kirim sekarang, perluas level kreator ke {{levels}} di “Search direction”. {{levels}} masih tersisa {{remaining}} minggu ini.",
    useLevelGroupUnlimited:
      "Agar bisa lanjut kirim sekarang, perluas level kreator ke {{levels}} di “Search direction”. Grup itu tanpa batas minggu ini.",
    turnOffVerticalOnly:
      "Matikan “Hanya kreator sesuai niche”. AI akan memperluas pencarian jika kreator sejenis kurang.",
    loosenCreatorRequirements:
      "Longgarkan syarat di “Search direction” agar lebih banyak kreator ditemukan.",
  },
  draftCheck: {
    titleCreate: "Pemeriksaan sebelum dimulai",
    titleEdit: "Pemeriksaan sebelum disimpan",
    loading: "Memeriksa rencana dengan kuota dan kampanye sebelumnya…",
    failedCreate: "Belum bisa memeriksa sekarang. Anda tetap bisa memulai.",
    failedEdit: "Belum bisa memeriksa sekarang. Anda tetap bisa menyimpan.",
    retry: "Periksa lagi",
    verdictOk: "Tidak ada yang perlu diubah",
    verdictReference: "Sebagai referensi",
    verdictAttention: "{{count}} hal perlu diperhatikan",
    kind: {
      small: "Kuota terbatas: utamakan ketepatan",
      midSize: "Kuota besar: utamakan jumlah",
      brand: "Bekerja dengan daftar kreator",
    },
    suggestionsTitle: "Perubahan yang disarankan",
    adviceTitle: "Saran",
    adopt: "Terapkan",
    undo: "Batalkan",
    adoptedCreate: "Diterapkan. Berlaku saat dimulai",
    adoptedEdit: "Diterapkan. Berlaku saat disimpan",
    goToRequirements: "Ubah Search direction",
    goToStrategy: "Ubah cara memilih kreator",
    noteCreate: "Ini hanya saran. Anda tetap bisa memulai.",
    noteEdit: "Ini hanya saran. Anda tetap bisa menyimpan.",
    value: {
      perDay: "{{count}} per hari",
      on: "Aktif",
      off: "Nonaktif",
    },
    quota: {
      title: "Kuota minggu ini (seluruh toko)",
      subtitle: "Tingkat GMV {{tier}} · direset {{time}}",
      subtitleTier: "Tingkat GMV {{tier}}",
      subtitleReset: "Direset {{time}}",
    },
    limits: {
      dailyLimit: "Batas harian kontak kreator otomatis: {{limit}}",
      otherCampaigns: "{{count}} kampanye lain yang berjalan, total {{sum}} per hari.",
      noOtherCampaigns: "Tidak ada kampanye lain yang berjalan di toko ini.",
    },
  },
  funnelRejectedHint: "Mungkin terkait kuota minggu ini yang habis",
};

const it: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "Quota inviti TikTok di questa settimana",
    subtitle:
      "Condivisa da tutto il negozio, compresi gli inviti inviati da TikTok Seller Center e da altri strumenti. Si azzera {{time}}.",
    subtitleNoReset:
      "Condivisa da tutto il negozio, compresi gli inviti inviati da TikTok Seller Center e da altri strumenti.",
    tier: "Livello GMV {{tier}}",
    used: "Usati {{used}} / {{limit}}",
    usedUnlimited: "Usati {{used}} · illimitato",
    remaining: "Ne restano {{remaining}}",
    unlimitedGroup: "Questo gruppo è illimitato",
    exhausted: "Esaurita. Si ripristina {{weekday}}",
    exhaustedNoDay: "Esaurita. Si ripristina al prossimo azzeramento",
    targeted: "Questa campagna cerca qui",
    nextTier: "Con {{gmv}} di GMV passi al livello {{tier}}: {{groups}}.",
    nextTierNoFloor: "Quota del livello {{tier}}: {{groups}}.",
    nextTierGroup: "{{levels}} {{limit}} a settimana",
    nextTierGroupUnlimited: "{{levels}} illimitato",
  },
  oneOff: {
    title: "Quota di inviti che TikTok dà a questo negozio",
    subtitle:
      "Condivisa da tutto il negozio, compresi gli inviti inviati da TikTok Seller Center e da altri strumenti. Non si azzera ogni settimana.",
  },
  diagnosis: {
    title: "Perché oggi non ne sono partiti abbastanza",
    titleClear: "Invii di oggi",
    subtitleAgo: "In ordine di impatto. Controllato {{ago}}.",
    subtitleJustNow: "In ordine di impatto. Controllato adesso.",
    subtitleUnknown: "In ordine di impatto.",
    loading: "Controllo delle cause…",
    unavailable:
      "Al momento non è possibile controllare le cause. Il resto della pagina non è interessato.",
    todayShort: "Oggi non è stato raggiunto l’obiettivo. Motivi qui sotto.",
    editRequirements: "Modifica Search direction",
    editCampaign: "Modifica la campagna",
    status: { OK: "OK", INFO: "Nota", PROBLEM: "Problema", LIKELY: "Probabile" },
  },
  check: {
    resumes: "Si ripristina {{time}}.",
    nextCheck: "Nuovo controllo {{time}}.",
    retriesAt: "Nuovo tentativo {{time}}.",
    notRunning: {
      title: "Questa campagna non è in esecuzione",
      paused: "È in pausa e non contatterà creator finché non la riprendi.",
      ended: "È terminata e non contatterà altri creator.",
      draft: "Non è ancora partita.",
      needsSetup: "Va configurata di nuovo oppure non ha ancora prodotti.",
    },
    shopDailyLimit: {
      title: "Il limite giornaliero di contatti automatici del negozio è esaurito",
      numbers: "Oggi sono stati contattati {{used}} creator. Il limite è {{limit}}.",
      ok:
        "Limite giornaliero di contatti automatici dei creator: oggi si possono contattare ancora {{remaining}} creator",
      okNoLimit: "Limite giornaliero di contatti automatici dei creator: non impostato",
    },
    weeklyFull: {
      title: "La quota settimanale TikTok per invitare creator {{levels}} è esaurita",
      detail:
        "Questa campagna cerca solo creator {{levels}}. La quota settimanale di quei gruppi è esaurita, quindi TikTok rifiuta di invitarli.",
      resumes: "Quando la quota si ripristina {{time}}, la campagna riprende automaticamente.",
      resumesNoTime: "Quando la quota si ripristina, la campagna riprende automaticamente.",
      likelyTitle: "La quota settimanale TikTok per creator {{levels}} potrebbe essere esaurita",
      likelyDetail:
        "Oggi {{count}} creator non si sono potuti invitare. Il sistema ne sceglie altri.",
      likelyDetailNoCount:
        "Oggi alcuni creator non si sono potuti invitare. Il sistema ne sceglie altri.",
    },
    targetCreate: {
      ok: "Creazione di collaborazioni mirate: oggi TikTok non ha rifiutato nulla",
    },
    searchYield: {
      title: "Gli ultimi giri di ricerca hanno trovato pochissimi creator idonei",
      numbers: "Gli ultimi giri hanno esaminato {{scanned}} creator, {{matched}} idonei.",
      ok: "Ricerca di creator: nessun problema",
      okNumbers: "Ricerca di creator: oggi trovati {{scanned}}, idonei {{matched}}",
    },
    searchPlan: {
      title: "L’IA non è ancora riuscita a trovare una direzione di ricerca. Riprova {{time}}.",
      titleNoTime:
        "L’IA non è ancora riuscita a trovare una direzione di ricerca. Riproverà a breve.",
      ok: "Direzione di ricerca: nessun problema",
    },
    shared: {
      title:

        "{{count}} altra/e campagna/e di questo negozio usano lo stesso limite («Limite giornaliero di contatti automatici dei creator»)",
      titleWeekly:
        "{{count}} altra/e campagna/e di questo negozio usano lo stesso limite («Limite giornaliero di contatti automatici dei creator») e la stessa quota settimanale",
    },
  },
  fix: {
    useLevelGroup:

      "Per continuare a inviare adesso, allarga i livelli dei creator a {{levels}} in «Search direction». {{levels}} ha ancora {{remaining}} posti questa settimana.",
    useLevelGroupUnlimited:
      "Per continuare a inviare adesso, allarga i livelli dei creator a {{levels}} in «Search direction». Quel gruppo è illimitato questa settimana.",
    turnOffVerticalOnly:
      "Disattiva «Solo creator di nicchia». L’IA allargherà la ricerca se non ci sono abbastanza creator simili.",
    loosenCreatorRequirements: "Allenta i requisiti in «Search direction» per trovare più creator.",
  },
  draftCheck: {
    titleCreate: "Controllo prima dell’avvio",
    titleEdit: "Controllo prima del salvataggio",
    loading: "Controllo del piano in base alla quota e alle campagne passate…",
    failedCreate: "Al momento non è stato possibile controllare. Puoi avviare comunque.",
    failedEdit: "Al momento non è stato possibile controllare. Puoi salvare comunque.",
    retry: "Controlla di nuovo",
    verdictOk: "Niente da cambiare",
    verdictReference: "Per riferimento",
    verdictAttention: "{{count}} punto/i da vedere",
    kind: {
      small: "Quota ridotta: prima la precisione",
      midSize: "Quota ampia: prima il volume",
      brand: "Lavora con una lista di creator",
    },
    suggestionsTitle: "Modifiche suggerite",
    adviceTitle: "Consigli",
    adopt: "Applica",
    undo: "Annulla",
    adoptedCreate: "Applicato. Vale dall’avvio",
    adoptedEdit: "Applicato. Vale dal salvataggio",
    goToRequirements: "Modifica Search direction",
    goToStrategy: "Cambia come vengono scelti i creator",
    noteCreate: "Sono solo suggerimenti. Puoi avviare comunque.",
    noteEdit: "Sono solo suggerimenti. Puoi salvare comunque.",
    value: {
      perDay: "{{count}} al giorno",
      on: "Attivo",
      off: "Disattivo",
    },
    quota: {
      title: "Quota di questa settimana (tutto il negozio)",
      subtitle: "Livello GMV {{tier}} · si azzera {{time}}",
      subtitleTier: "Livello GMV {{tier}}",
      subtitleReset: "Si azzera {{time}}",
    },
    limits: {
      dailyLimit: "Limite giornaliero di contatti automatici dei creator: {{limit}}",
      otherCampaigns: "{{count}} altra/e campagna/e in corso, {{sum}} al giorno in totale.",
      noOtherCampaigns: "In questo negozio non c’è nessun’altra campagna in corso.",
    },
  },
  funnelRejectedHint: "Potrebbe essere legato alla quota settimanale esaurita",
};

const th: CampaignQuotaCopy = {
  moment: "{{weekday}} {{time}} ({{zone}})",
  listSeparator: ", ",
  card: {
    title: "โควตาคำเชิญ TikTok ของสัปดาห์นี้",
    subtitle: "ใช้ร่วมกันทั้งร้าน รวมถึงคำเชิญที่ส่งจาก TikTok Seller Center และเครื่องมืออื่น รีเซ็ต {{time}}",
    subtitleNoReset: "ใช้ร่วมกันทั้งร้าน รวมถึงคำเชิญที่ส่งจาก TikTok Seller Center และเครื่องมืออื่น",
    tier: "ระดับ GMV {{tier}}",
    used: "ใช้แล้ว {{used}} / {{limit}}",
    usedUnlimited: "ใช้แล้ว {{used}} · ไม่จำกัด",
    remaining: "เหลือ {{remaining}}",
    unlimitedGroup: "กลุ่มนี้ไม่จำกัด",
    exhausted: "ใช้หมดแล้ว กลับมา {{weekday}}",
    exhaustedNoDay: "ใช้หมดแล้ว กลับมาเมื่อรีเซ็ตครั้งถัดไป",
    targeted: "แคมเปญนี้กำลังหาในกลุ่มนี้",
    nextTier: "เมื่อ GMV ถึง {{gmv}} จะเลื่อนเป็นระดับ {{tier}}: {{groups}}",
    nextTierNoFloor: "โควตาของระดับ {{tier}}: {{groups}}",
    nextTierGroup: "{{levels}} สัปดาห์ละ {{limit}}",
    nextTierGroupUnlimited: "{{levels}} ไม่จำกัด",
  },
  oneOff: {
    title: "โควตาคำเชิญที่ TikTok ให้ร้านนี้",
    subtitle: "ใช้ร่วมกันทั้งร้าน รวมถึงคำเชิญที่ส่งจาก TikTok Seller Center และเครื่องมืออื่น ไม่รีเซ็ตทุกสัปดาห์",
  },
  diagnosis: {
    title: "ทำไมวันนี้ส่งไม่ครบ",
    titleClear: "การส่งวันนี้",
    subtitleAgo: "เรียงตามผลกระทบ ตรวจเมื่อ {{ago}}",
    subtitleJustNow: "เรียงตามผลกระทบ เพิ่งตรวจเมื่อสักครู่",
    subtitleUnknown: "เรียงตามผลกระทบ",
    loading: "กำลังตรวจสอบสาเหตุ…",
    unavailable: "ตอนนี้ตรวจสาเหตุไม่ได้ ส่วนอื่นของหน้านี้ไม่ได้รับผลกระทบ",
    todayShort: "วันนี้ส่งไม่ครบ ดูเหตุผลด้านล่าง",
    editRequirements: "แก้ Search direction",
    editCampaign: "แก้ไขแคมเปญ",
    status: { OK: "ปกติ", INFO: "หมายเหตุ", PROBLEM: "มีปัญหา", LIKELY: "อาจเป็นสาเหตุ" },
  },
  check: {
    resumes: "กลับมา {{time}}",
    nextCheck: "ตรวจอีกครั้ง {{time}}",
    retriesAt: "ลองใหม่ {{time}}",
    notRunning: {
      title: "แคมเปญนี้ไม่ได้ทำงานอยู่",
      paused: "แคมเปญหยุดชั่วคราว จะไม่ติดต่อครีเอเตอร์จนกว่าจะเปิดต่อ",
      ended: "แคมเปญสิ้นสุดแล้ว จะไม่ติดต่อครีเอเตอร์เพิ่ม",
      draft: "แคมเปญยังไม่เริ่มทำงาน",
      needsSetup: "แคมเปญต้องตั้งค่าใหม่ หรือยังไม่มีสินค้า",
    },
    shopDailyLimit: {
      title: "ถึงขีดจำกัดการติดต่ออัตโนมัติรายวันของร้านแล้ว",
      numbers: "วันนี้ติดต่อไปแล้ว {{used}} คน ขีดจำกัดคือ {{limit}} คน",
      ok: "จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน: วันนี้ติดต่อได้อีก {{remaining}} คน",
      okNoLimit: "จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน: ยังไม่ได้ตั้งค่า",
    },
    weeklyFull: {
      title: "โควตาคำเชิญรายสัปดาห์ของ TikTok สำหรับครีเอเตอร์ {{levels}} ใช้หมดแล้ว",
      detail:
        "แคมเปญนี้หาเฉพาะครีเอเตอร์ {{levels}} โควตาสัปดาห์นี้ของกลุ่มเหล่านี้ใช้หมดแล้ว TikTok จึงปฏิเสธการเชิญ",
      resumes: "เมื่อโควตากลับมา {{time}} แคมเปญจะส่งต่อโดยอัตโนมัติ",
      resumesNoTime: "เมื่อโควตากลับมา แคมเปญจะส่งต่อโดยอัตโนมัติ",
      likelyTitle: "โควตาคำเชิญรายสัปดาห์ของ TikTok สำหรับครีเอเตอร์ {{levels}} อาจใช้หมดแล้ว",
      likelyDetail: "วันนี้เชิญครีเอเตอร์ไม่ได้ {{count}} คน ระบบจะเลือกคนอื่นมาแทน",
      likelyDetailNoCount: "วันนี้มีครีเอเตอร์ที่เชิญไม่ได้ ระบบจะเลือกคนอื่นมาแทน",
    },
    targetCreate: {
      ok: "การสร้างความร่วมมือแบบเจาะจง: วันนี้ TikTok ไม่ได้ปฏิเสธ",
    },
    searchYield: {
      title: "การค้นหาไม่กี่รอบล่าสุดเจอครีเอเตอร์ที่เข้าเกณฑ์น้อยมาก",
      numbers: "ไม่กี่รอบล่าสุดสแกน {{scanned}} คน เข้าเกณฑ์ {{matched}} คน",
      ok: "การหาครีเอเตอร์: ปกติ",
      okNumbers: "การหาครีเอเตอร์: วันนี้พบ {{scanned}} คน เข้าเกณฑ์ {{matched}} คน",
    },
    searchPlan: {
      title: "AI ยังคิดแนวทางค้นหาไม่ได้ จะลองใหม่ {{time}}",
      titleNoTime: "AI ยังคิดแนวทางค้นหาไม่ได้ จะลองใหม่เร็วๆ นี้",
      ok: "แนวทางค้นหา: ปกติ",
    },
    shared: {
      title:

        "แคมเปญอื่นอีก {{count}} รายการในร้านนี้ใช้ขีดจำกัดเดียวกัน (“จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน”)",
      titleWeekly:
        "แคมเปญอื่นอีก {{count}} รายการในร้านนี้ใช้ขีดจำกัดเดียวกัน (“จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน”) และโควตารายสัปดาห์เดียวกัน",
    },
  },
  fix: {
    useLevelGroup:

      "หากต้องการส่งต่อตอนนี้ ให้ขยายระดับครีเอเตอร์เป็น {{levels}} ใน “Search direction” สัปดาห์นี้ {{levels}} เหลืออีก {{remaining}}",
    useLevelGroupUnlimited:
      "หากต้องการส่งต่อตอนนี้ ให้ขยายระดับครีเอเตอร์เป็น {{levels}} ใน “Search direction” กลุ่มนั้นไม่จำกัดในสัปดาห์นี้",
    turnOffVerticalOnly: "ปิด “เฉพาะครีเอเตอร์สายเดียวกับสินค้า” AI จะขยายการค้นหาเมื่อครีเอเตอร์ที่คล้ายกันไม่พอ",
    loosenCreatorRequirements: "ผ่อนเงื่อนไขใน “Search direction” เพื่อหาครีเอเตอร์ให้มากขึ้น",
  },
  draftCheck: {
    titleCreate: "ตรวจสอบก่อนเริ่ม",
    titleEdit: "ตรวจสอบก่อนบันทึก",
    loading: "กำลังตรวจแผนเทียบกับโควตาและแคมเปญที่ผ่านมา…",
    failedCreate: "ตรวจสอบไม่ได้ในตอนนี้ คุณยังเริ่มได้เลย",
    failedEdit: "ตรวจสอบไม่ได้ในตอนนี้ คุณยังบันทึกได้เลย",
    retry: "ตรวจสอบอีกครั้ง",
    verdictOk: "ไม่มีอะไรต้องแก้",
    verdictReference: "ไว้อ้างอิง",
    verdictAttention: "มี {{count}} เรื่องที่ควรดู",
    kind: {
      small: "โควตาน้อย: เน้นความแม่นยำ",
      midSize: "โควตาเพียงพอ: เน้นจำนวน",
      brand: "ทำงานจากรายชื่อครีเอเตอร์",
    },
    suggestionsTitle: "การเปลี่ยนแปลงที่แนะนำ",
    adviceTitle: "คำแนะนำ",
    adopt: "ใช้",
    undo: "ย้อนกลับ",
    adoptedCreate: "ใช้แล้ว มีผลเมื่อเริ่ม",
    adoptedEdit: "ใช้แล้ว มีผลเมื่อบันทึก",
    goToRequirements: "แก้ Search direction",
    goToStrategy: "แก้วิธีเลือกครีเอเตอร์",
    noteCreate: "เป็นเพียงคำแนะนำ คุณยังเริ่มได้เลย",
    noteEdit: "เป็นเพียงคำแนะนำ คุณยังบันทึกได้เลย",
    value: {
      perDay: "{{count}} ต่อวัน",
      on: "เปิด",
      off: "ปิด",
    },
    quota: {
      title: "โควตาสัปดาห์นี้ (ทั้งร้าน)",
      subtitle: "ระดับ GMV {{tier}} · รีเซ็ต {{time}}",
      subtitleTier: "ระดับ GMV {{tier}}",
      subtitleReset: "รีเซ็ต {{time}}",
    },
    limits: {
      dailyLimit: "จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน: {{limit}}",
      otherCampaigns: "แคมเปญอื่นที่กำลังทำงาน {{count}} รายการ รวม {{sum}} ต่อวัน",
      noOtherCampaigns: "ไม่มีแคมเปญอื่นที่กำลังทำงานในร้านนี้",
    },
  },
  funnelRejectedHint: "อาจเกี่ยวกับโควตาสัปดาห์นี้ที่ใช้หมด",
};

export const campaignQuotaCopy = { en, zh, de, es, fr, id, it, th } as const;
