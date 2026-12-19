export const BACKEND_EXECUTOR_TRANSLATIONS = {
  en: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "Running in the cloud",
      },
      backendExecutor: {
        servedByCloud: "This service runs in the cloud — no computer needs to stay on.",
        unavailable: "Cloud execution isn't available for your account yet.",
        escalationChannelNotOnWeb:
          "This store's escalation alerts go to a channel that isn't connected on the web yet. Connect that channel on the web first, then try again.",
        rolledBack:
          "Cloud execution was turned off for this service by our team. Contact support before turning it back on.",
        shadowActive:
          "A cloud trial run is still active for this store. Ask support to finish it first, then try again.",
        servedByBackendLocked:
          "This service runs in the cloud and can't be moved to a local computer.",
      },
      affiliateTeam: {
        outreachCloud: "Runs in the cloud",
        outreachCloudPending: "Starts in the cloud once AI Creators is turned on for a store",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Runs in the cloud (works while your computer is off)",
        dataBadge: "Live access to shop sales, creator, stock, and support data",
        channelsConnected: "Connected notification channels: {{count}}",
        summary:
          "Schedule unattended AI store checks across your shops and receive ready-to-read digests in chat, Feishu, or WeChat.",
        configureChannels: "Configure Feishu / WeChat notifications →",
      },
      templates: {
        emptyDescription:
          "Pick a ready-made store patrol digest below in one click, or create a custom scheduled task from scratch.",
        disclosureLabel: "Add from store patrol templates",
        disclosureHint: "One-click prefill for daily sales, overdue creators, stock alerts, or support reviews",
        useTemplate: "Use template",
        dailyOps: {
          title: "Daily 09:00 sales & returns anomaly digest",
          scheduleBadge: "Daily 09:00",
          description:
            "Every morning, review net orders across shops, top SKUs with rising return rates, and after-sale requests awaiting approval.",
          preview:
            "→ Digest preview: Yesterday's net orders by shop, Top 3 SKUs with spiking returns & causes, pending manual after-sale approvals",
          taskDescription:
            "Daily 09:00 store check on net orders, top return-spike SKUs, and pending after-sale approvals",
          prompt:
            "Run the daily sales and returns store check across all connected shops on this account, and write a concise morning briefing with three sections:\n1. [Yesterday's Sales Snapshot] Total orders, net GMV, cancellations, and any shop with notable day-over-day swings.\n2. [Top 3 Return-Spike SKUs] Identify up to 3 SKUs with the sharpest 7-day rise in return or refund requests and group the main buyer reasons (sizing, damage, wrong item, mismatch).\n3. [Pending Manual After-Sale Approvals] Count open return/refund cases waiting for human review, name the affected shops, and list what to prioritize first.\nKeep bullets concise and mark any section without issues as \"No anomalies\".",
        },
        weeklyCreators: {
          title: "Monday 10:00 overdue sample creators follow-up",
          scheduleBadge: "Mon 10:00",
          description:
            "Every Monday, list creators whose samples arrived over 7 days ago with no video posted, linked campaigns, and pending escalations.",
          preview:
            "→ Digest preview: Creators 7+ days post-delivery without content, linked target campaigns, pending creator escalations",
          taskDescription:
            "Monday 10:00 check on creators overdue 7+ days after sample delivery and pending creator escalations",
          prompt:
            "Run the weekly creator fulfillment check across all connected shops and summarize:\n1. [Overdue Sample Creators (7+ Days)] List creators whose sample was delivered more than 7 days ago without a posted video or livestream, including shop, product, days since delivery, and estimated sales potential.\n2. [Campaign Fulfillment Health] Summarize weekly samples shipped, content posted, and target/open campaigns with high overdue rates.\n3. [Pending Decisions & Follow-Up Order] Highlight open workbench escalations or commission/sample requests waiting for approval, and suggest the top follow-up priority order for this week.",
        },
        dailyInventory: {
          title: "Daily 09:30 10-day low-stock risk alert",
          scheduleBadge: "Daily 09:30",
          description:
            "Estimate days of cover from 7-day average daily sales and flag active SKUs with under 10 days of sellable stock.",
          preview:
            "→ Digest preview: Active SKUs with <10 days of stock based on 7-day sales velocity and priority restock recommendations",
          taskDescription:
            "Daily 09:30 stockout alert for active SKUs with under 10 days of cover at 7-day sales velocity",
          prompt:
            "Run the daily stockout risk check across all active shop listings and linked warehouses (including platform/FBT and self-fulfilled stock), and report:\n1. [SKUs Under 10 Days of Cover] Using 7-day average daily sales and current sellable stock, list active SKUs with fewer than 10 estimated days of stock remaining (shop, SKU, current stock, 7-day daily velocity, estimated days left).\n2. [Active Creator Campaign Exposure] Flag any low-stock SKU currently included in active creator sample or target outreach campaigns so we avoid stockouts when videos go live.\n3. [Top 5 Restock Priorities] Rank the top 5 SKUs to restock or reallocate today by revenue impact.",
        },
        weeklySupport: {
          title: "Friday 18:00 AI support escalation bottleneck review",
          scheduleBadge: "Fri 18:00",
          description:
            "Every Friday, group the top reasons buyer chats escalated to humans and suggest product knowledge or after-sale rule additions.",
          preview:
            "→ Digest preview: Top 3 human-escalation reasons this week, suggested product FAQ entries, and after-sale rule refinements",
          taskDescription:
            "Friday 18:00 weekly review of top AI support escalation causes and knowledge/rule gap suggestions",
          prompt:
            "Run the weekly AI customer service escalation review across all shops for the past 7 days and deliver a structured summary:\n1. [Support & Escalation Overview] Total buyer conversations, AI resolution progress, human escalation count, and any escalated threads still awaiting action.\n2. [Top 3 Escalation Bottlenecks] Group the top 3 recurring reasons chats were handed off to humans (e.g., missing ingredient/sizing specs, refund requests above policy limits, shipping delays) with representative buyer questions.\n3. [Knowledge Base & Rule Recommendations] Draft concrete Q&A entries to add to Product Knowledge and specific clauses to refine in Shop After-Sale Rules to reduce repeat manual handoffs next week.",
        },
      },
    },
  },
  zh: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "在云端运行",
      },
      backendExecutor: {
        servedByCloud: "这项服务在云端运行，不需要电脑一直开着。",
        unavailable: "你的账号暂时还不能把这项服务放在云端运行。",
        escalationChannelNotOnWeb: "这家店铺的转人工通知发往的渠道还没在网页版上连接。请先在网页版上连接这个渠道，再重试。",
        rolledBack: "这项服务的云端运行已被我们关闭。请联系客服后再重新开启。",
        shadowActive: "这家店铺的云端试运行还没结束。请联系客服先结束试运行，再重试。",
        servedByBackendLocked: "这项服务在云端运行，不能再移到电脑上。",
      },
      affiliateTeam: {
        outreachCloud: "在云端运行",
        outreachCloudPending: "给任一店铺开启达人服务后，会自动在云端开始运行",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "云端自动执行（电脑关机照常运行）",
        dataBadge: "直连店铺实时经营/达人/库存/客服数据",
        channelsConnected: "已连接飞书/微信通知通道：{{count}} 个",
        summary:
          "定时拉起 AI 跨店巡检并生成经营异动、达人催办、断货预警与客服周复盘；连接飞书或微信通知通道后可同步接收提醒。",
        configureChannels: "配置飞书 / 微信接收通知 →",
      },
      templates: {
        emptyDescription:
          "一键选用下方高频巡店早报/周报模板（自动填好时间与巡店指令），或点击右上角自定义新建任务。",
        disclosureLabel: "从常用巡店模板快速添加",
        disclosureHint: "一键预填经营早报、达人催办、断货预警或客服周复盘",
        useTemplate: "使用此模板",
        dailyOps: {
          title: "每日 09:00 经营与退货异动早报",
          scheduleBadge: "每天 09:00",
          description:
            "每天早上自动盘点各店昨日成交走势、退货冲高商品与待人工拍板的售后单。",
          preview:
            "→ 推送摘要：昨日各店净成交订单、退货率冲高 Top 3 SKU 原因、当前待人工审批售后单",
          taskDescription: "每日 09:00 自动盘点各店昨日净成交、退货异动 SKU 与待审批售后单",
          prompt:
            "请执行每日经营与退货异动早报巡店，覆盖当前账号下所有已授权店铺，并按以下结构输出简明早报：\n1. 【昨日经营概览】各店昨日总订单量、净成交额、取消单数及环比变化显著的店铺。\n2. 【退货异动 Top 3 SKU】列出近 7 天退货或仅退款申请增幅最明显的 Top 3 SKU，归纳买家高频退货原因（尺码、破损、发错、与描述不符等）。\n3. 【待人工审批售后】汇总当前待人工拍板的退货退款或高金额售后单数量、涉及店铺与优先处理建议。\n请直接输出结论清晰的分点摘要，无异常的板块简写为“无异常”。",
        },
        weeklyCreators: {
          title: "每周一 10:00 逾期未出片达人催办周报",
          scheduleBadge: "每周一 10:00",
          description:
            "每周一盘点签收样品超 7 天仍未发片的达人名单、关联计划与待处理升级事项。",
          preview:
            "→ 推送摘要：样品已签收超 7 天未发片达人清单、关联定邀计划与待拍板达人升级事项",
          taskDescription: "每周一 10:00 盘点样品签收逾期未出片达人清单与待拍板升级事项",
          prompt:
            "请执行每周达人履约与催办巡店，盘点当前所有店铺的达人寄样与合作进度，并按以下结构输出周报：\n1. 【逾期未出片达人清单】列出样品已签收超过 7 天仍未发布带货视频或直播的达人昵称、所属店铺、寄样商品、签收天数及预估带货潜力。\n2. 【关联计划履约率】按定邀/公开计划汇总本周寄样数、已出片数与逾期率较高的计划。\n3. 【待人工拍板事项】汇总当前达人工作台中待人工决策的特殊佣金申请、寄样审批或升级会话，并给出本周优先催办顺序。",
        },
        dailyInventory: {
          title: "每日 09:30 库存 10 天断货风险预警",
          scheduleBadge: "每天 09:30",
          description:
            "结合近 7 天日均动销与仓库可用库存，提前预警可售不足 10 天的热销 SKU。",
          preview:
            "→ 推送摘要：按近 7 天日均销量测算可售天数不足 10 天的在售 SKU 与优先补货建议",
          taskDescription: "每日 09:30 按近 7 天动销测算可售不足 10 天的断货风险 SKU",
          prompt:
            "请执行每日库存断货风险巡店，检查各店铺在售商品与绑定仓库（含平台仓/FBT 与自发货仓）的可用库存，并按以下结构输出预警报告：\n1. 【10 天内断货风险 SKU】结合近 7 天日均销量与当前可用库存，列出预计可售天数不足 10 天的在售 SKU（标注店铺、SKU 名称、当前库存、近 7 天日均销量、预计剩余可售天数）。\n2. 【达人带货关联风险】指出上述低库存 SKU 中哪些正在参与活跃达人寄样或定邀计划，避免达人出片后缺货。\n3. 【补货与调拨优先级】按销量权重给出今日最需优先补货或调整库存的 Top 5 SKU 建议。",
        },
        weeklySupport: {
          title: "每周五 18:00 AI 客服转人工高频卡点周复盘",
          scheduleBadge: "每周五 18:00",
          description:
            "每周五归纳买家咨询转人工的高频原因，给出可补充的商品知识库与售后规则建议。",
          preview:
            "→ 推送摘要：本周买家咨询转人工 Top 3 原因归类、建议补充的商品知识库与售后规则条目",
          taskDescription: "每周五 18:00 复盘本周 AI 客服转人工高频原因与知识库补充建议",
          prompt:
            "请执行每周 AI 客服运行与转人工卡点复盘，检索本周各店铺客服会话与转人工记录，并按以下结构输出周复盘报告：\n1. 【接待与转人工概览】汇总本周各店客服咨询总量、AI 独立解答进展、转人工次数及当前仍待处理的升级会话。\n2. 【转人工 Top 3 原因归类】归纳本周触发转人工最多的前 3 类问题（如特定商品成分/尺码追问、超限额退款诉求、物流异常催促等），并附典型买家问法。\n3. 【知识库与规则优化建议】针对上述高频卡点，直接列出建议补充到“商品知识库”的问答条目，以及建议微调的“客服售后规则”条款，帮助下周减少重复人工介入。",
        },
      },
    },
  },
  de: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "Läuft in der Cloud",
      },
      backendExecutor: {
        servedByCloud: "Dieser Dienst läuft in der Cloud. Es muss kein Computer eingeschaltet bleiben.",
        unavailable: "Dieser Dienst kann für dein Konto noch nicht in der Cloud laufen.",
        escalationChannelNotOnWeb: "Die Eskalationsbenachrichtigungen dieses Shops gehen an einen Kanal, der im Web noch nicht verbunden ist. Verbinde diesen Kanal zuerst im Web und versuche es dann erneut.",
        rolledBack: "Der Cloud-Betrieb wurde für diesen Dienst von unserem Team abgeschaltet. Wende dich an den Support, bevor du ihn wieder einschaltest.",
        shadowActive: "Für diesen Shop läuft noch ein Cloud-Testlauf. Bitte den Support, ihn zu beenden, und versuche es dann erneut.",
        servedByBackendLocked: "Dieser Dienst läuft in der Cloud und kann nicht auf einen Computer verschoben werden.",
      },
      affiliateTeam: {
        outreachCloud: "Läuft in der Cloud",
        outreachCloudPending: "Startet in der Cloud, sobald Affiliate für einen Shop eingeschaltet wird",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Cloud-Ausführung (läuft auch bei ausgeschaltetem Computer)",
        dataBadge: "Direkter Zugriff auf Live-Umsatz-, Creator-, Bestands- und Supportdaten",
        channelsConnected: "Verbundene Benachrichtigungskanäle: {{count}}",
        summary:
          "Planen Sie automatische KI-Shop-Prüfungen über alle Shops hinweg und erhalten Sie kompakte Berichte im Chat, in Feishu oder WeChat.",
        configureChannels: "Feishu- / WeChat-Benachrichtigungen einrichten →",
      },
      templates: {
        emptyDescription:
          "Wählen Sie unten mit einem Klick eine fertige Shop-Berichtsvorlage oder erstellen Sie oben rechts eine eigene Aufgabe.",
        disclosureLabel: "Aus Shop-Prüfungsvorlagen schnell hinzufügen",
        disclosureHint: "Vorlage für Tagesumsatz, überfällige Creator, Bestandswarnung oder Support-Rückblick",
        useTemplate: "Vorlage verwenden",
        dailyOps: {
          title: "Täglich 09:00 Morgenbericht zu Umsatz & Retouren",
          scheduleBadge: "Täglich 09:00",
          description:
            "Prüft jeden Morgen Nettobestellungen, SKUs mit steigender Retourenquote und offene After-Sales-Freigaben.",
          preview:
            "→ Berichtsvorschau: Nettobestellungen gestern je Shop, Top-3-SKUs mit Retourenanstieg, offene After-Sales-Fälle",
          taskDescription:
            "Täglich 09:00 Prüfung der Nettobestellungen, Retouren-SKUs und offenen After-Sales-Freigaben",
          prompt:
            "Führe die tägliche Morgenprüfung für Umsatz und Retouren über alle verbundenen Shops aus und fasse zusammen:\n1. [Umsatzübersicht gestern] Bestellungen, Netto-GMV, Stornierungen und auffällige Veränderungen je Shop.\n2. [Top-3-SKUs mit Retourenanstieg] Die 3 SKUs mit dem stärksten Anstieg an Rückgaben/Erstattungen in den letzten 7 Tagen inklusive Hauptgründen der Käufer.\n3. [Offene After-Sales-Freigaben] Anzahl und Priorität der Fälle, die auf manuelle Freigabe warten.\nAbschnitte ohne Auffälligkeiten kurz als „Keine Auffälligkeiten“ markieren.",
        },
        weeklyCreators: {
          title: "Montag 10:00 Wochenbericht zu überfälligen Muster-Creatorn",
          scheduleBadge: "Mo 10:00",
          description:
            "Listet jeden Montag Creator auf, deren Muster seit über 7 Tagen zugestellt ist, ohne dass ein Video veröffentlicht wurde.",
          preview:
            "→ Berichtsvorschau: Creator >7 Tage nach Musterzustellung ohne Video, zugehörige Kampagnen & Eskalationen",
          taskDescription:
            "Montag 10:00 Wochenbericht über Creator mit überfälligen Muster-Videos und offene Eskalationen",
          prompt:
            "Führe die wöchentliche Creator-Fulfillment-Prüfung über alle Shops durch:\n1. [Überfällige Creator (>7 Tage)] Creator, deren Muster vor mehr als 7 Tagen zugestellt wurde und die noch kein Video oder Live veröffentlicht haben (Shop, Produkt, Tage seit Zustellung, Potenzial).\n2. [Kampagnen-Umsetzungsquote] Versendete Muster, veröffentlichte Inhalte und Kampagnen mit hoher Überfälligkeitsquote.\n3. [Offene Entscheidungen] Offene Eskalationen oder Provisions-/Musteranfragen mit empfohlener Nachfass-Reihenfolge.",
        },
        dailyInventory: {
          title: "Täglich 09:30 10-Tage-Bestandsrisiko-Warnung",
          scheduleBadge: "Täglich 09:30",
          description:
            "Berechnet anhand des 7-Tage-Abverkaufs die Reichweite und warnt bei aktiven SKUs mit weniger als 10 Tagen Bestand.",
          preview:
            "→ Berichtsvorschau: Aktive SKUs mit <10 Tagen Reichweite (7-Tage-Schnitt) & Nachschub-Prioritäten",
          taskDescription:
            "Täglich 09:30 Warnung für aktive SKUs mit weniger als 10 Tagen Bestandsreichweite",
          prompt:
            "Führe die tägliche Bestandsrisiko-Prüfung für alle aktiven Produkte und angebundenen Lager durch:\n1. [SKUs unter 10 Tagen Reichweite] Aktive SKUs mit weniger als 10 geschätzten Verkaufstagen auf Basis des 7-Tage-Durchschnitts (Shop, SKU, Bestand, Tagesabsatz, Resttage).\n2. [Laufende Creator-Kampagnen] Markiere gefährdete SKUs, die aktuell in aktiven Creator-Kampagnen beworben werden.\n3. [Top-5-Nachschubempfehlungen] Die 5 wichtigsten SKUs für Nachschub oder Umlagerung heute.",
        },
        weeklySupport: {
          title: "Freitag 18:00 Wochenrückblick zu KI-Support-Übergaben",
          scheduleBadge: "Fr 18:00",
          description:
            "Analysiert jeden Freitag die häufigsten Gründe für Übergaben an Mitarbeitende und schlägt Wissens- und Regelergänzungen vor.",
          preview:
            "→ Berichtsvorschau: Top-3-Eskalationsgründe der Woche, empfohlene Produkt-FAQs & After-Sales-Regeln",
          taskDescription:
            "Freitag 18:00 Wochenrückblick zu häufigen KI-Support-Eskalationen und Wissenslücken",
          prompt:
            "Erstelle den wöchentlichen KI-Kundenservice-Rückblick der letzten 7 Tage über alle Shops:\n1. [Gesprächs- & Eskalationsübersicht] Gesamtgespräche, KI-Lösungsfortschritt, Anzahl der Übergaben an Mitarbeitende und noch offene Eskalationen.\n2. [Top-3-Übergabegründe] Die 3 häufigsten Ursachen für manuelle Übergaben mit typischen Käuferfragen.\n3. [Empfehlungen für Wissensdatenbank & Regeln] Konkrete FAQ-Einträge für das Produktwissen und Anpassungsvorschläge für After-Sales-Regeln.",
        },
      },
    },
  },
  es: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "Funcionando en la nube",
      },
      backendExecutor: {
        servedByCloud: "Este servicio funciona en la nube. No hace falta dejar ningún ordenador encendido.",
        unavailable: "Todavía no se puede ejecutar este servicio en la nube para tu cuenta.",
        escalationChannelNotOnWeb: "Los avisos de escalado de esta tienda van a un canal que aún no está conectado en la web. Conecta primero ese canal en la web y vuelve a intentarlo.",
        rolledBack: "Nuestro equipo desactivó la ejecución en la nube de este servicio. Contacta con soporte antes de activarla de nuevo.",
        shadowActive: "Todavía hay una prueba en la nube activa para esta tienda. Pide a soporte que la termine y vuelve a intentarlo.",
        servedByBackendLocked: "Este servicio funciona en la nube, así que no se puede mover a un ordenador.",
      },
      affiliateTeam: {
        outreachCloud: "Funciona en la nube",
        outreachCloudPending: "Empezará a funcionar en la nube cuando actives el servicio de afiliados en una tienda",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Ejecución automática en la nube (funciona con tu ordenador apagado)",
        dataBadge: "Conectado en directo a datos de ventas, creadores, stock y soporte",
        channelsConnected: "Canales de notificación conectados: {{count}}",
        summary:
          "Programa revisiones automáticas con IA en tus tiendas y recibe resúmenes listos para leer en el chat, Feishu o WeChat.",
        configureChannels: "Configurar notificaciones de Feishu / WeChat →",
      },
      templates: {
        emptyDescription:
          "Elige en un clic una plantilla de informe de tienda abajo o crea una tarea personalizada.",
        disclosureLabel: "Añadir rápido desde plantillas de revisión",
        disclosureHint: "Preajuste en un clic para resumen diario, creadores pendientes, alerta de stock o soporte",
        useTemplate: "Usar plantilla",
        dailyOps: {
          title: "Informe diario 09:00 de ventas y anomalías de devoluciones",
          scheduleBadge: "Diario 09:00",
          description:
            "Revisa cada mañana pedidos netos por tienda, SKUs con aumento de devoluciones y solicitudes posventa pendientes.",
          preview:
            "→ Vista previa: Pedidos netos de ayer por tienda, Top 3 SKUs con pico de devoluciones y aprobaciones posventa pendientes",
          taskDescription:
            "Revisión diaria 09:00 de pedidos netos, SKUs con devoluciones al alza y posventa pendiente",
          prompt:
            "Ejecuta la revisión matutina de ventas y devoluciones en todas las tiendas conectadas y entrega un resumen con:\n1. [Resumen de ventas de ayer] Pedidos totales, ventas netas, cancelaciones y tiendas con variaciones notables.\n2. [Top 3 SKUs con aumento de devoluciones] Los 3 SKUs con mayor subida de devoluciones/reembolsos en 7 días y motivos principales de los compradores.\n3. [Posventa pendiente de aprobación] Casos que requieren decisión humana y orden de prioridad.\nIndica «Sin anomalías» en las secciones sin incidencias.",
        },
        weeklyCreators: {
          title: "Informe lunes 10:00 de creadores con muestras vencidas",
          scheduleBadge: "Lun 10:00",
          description:
            "Cada lunes enumera creadores que recibieron muestras hace más de 7 días sin publicar vídeo y escalados pendientes.",
          preview:
            "→ Vista previa: Creadores >7 días tras entrega sin vídeo, campañas vinculadas y decisiones pendientes",
          taskDescription:
            "Informe semanal lunes 10:00 de creadores con muestras entregadas hace >7 días sin contenido",
          prompt:
            "Ejecuta la revisión semanal de cumplimiento de creadores en todas las tiendas:\n1. [Creadores con muestra vencida (>7 días)] Creadores con muestra entregada hace más de 7 días sin vídeo ni directo publicado (tienda, producto, días transcurridos, potencial).\n2. [Cumplimiento por campaña] Muestras enviadas, vídeos publicados y campañas con mayor tasa de retraso.\n3. [Decisiones pendientes] Solicitudes o escalados en bandeja que requieren aprobación y prioridad de seguimiento.",
        },
        dailyInventory: {
          title: "Alerta diaria 09:30 de riesgo de rotura de stock a 10 días",
          scheduleBadge: "Diario 09:30",
          description:
            "Calcula la cobertura según la venta media de 7 días y avisa de SKUs activos con menos de 10 días de inventario.",
          preview:
            "→ Vista previa: SKUs activos con <10 días de stock según ritmo de 7 días y prioridad de reposición",
          taskDescription:
            "Alerta diaria 09:30 de SKUs activos con menos de 10 días de stock disponible",
          prompt:
            "Ejecuta la revisión diaria de riesgo de falta de stock en todas las tiendas y almacenes vinculados:\n1. [SKUs con menos de 10 días de cobertura] Según ventas medias de 7 días y stock disponible, enumera los SKUs activos con <10 días estimados (tienda, SKU, stock actual, venta diaria, días restantes).\n2. [Riesgo en campañas de creadores] Señala qué SKUs con poco stock están en campañas activas de muestras o invitaciones.\n3. [Top 5 prioridades de reposición] Los 5 SKUs prioritarios para reponer o reasignar hoy.",
        },
        weeklySupport: {
          title: "Revisión viernes 18:00 de cuellos de botella de soporte IA",
          scheduleBadge: "Vie 18:00",
          description:
            "Resume cada viernes los motivos principales de traspaso a agentes humanos y sugiere mejoras de conocimiento y reglas.",
          preview:
            "→ Vista previa: Top 3 motivos de escalado a humano de la semana, FAQs sugeridas y ajustes de reglas posventa",
          taskDescription:
            "Revisión semanal viernes 18:00 de motivos frecuentes de escalado de soporte IA y mejoras de base de conocimiento",
          prompt:
            "Realiza la revisión semanal de atención al cliente con IA y escalados de los últimos 7 días:\n1. [Resumen de atención y escalados] Volumen total de consultas, progreso de resolución por IA, traspasos a humanos y conversaciones aún pendientes.\n2. [Top 3 motivos de escalado] Las 3 causas recurrentes de intervención humana con ejemplos de preguntas reales.\n3. [Sugerencias de conocimiento y reglas] Entradas concretas para añadir a Conocimiento de Producto y ajustes en Reglas Posventa para reducir escalados repetidos.",
        },
      },
    },
  },
  fr: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "Fonctionne dans le cloud",
      },
      backendExecutor: {
        servedByCloud: "Ce service fonctionne dans le cloud. Aucun ordinateur n'a besoin de rester allumé.",
        unavailable: "Ce service ne peut pas encore fonctionner dans le cloud pour votre compte.",
        escalationChannelNotOnWeb: "Les notifications d'escalade de cette boutique vont vers un canal qui n'est pas encore connecté sur le web. Connectez d'abord ce canal sur le web, puis réessayez.",
        rolledBack: "Notre équipe a désactivé le fonctionnement dans le cloud pour ce service. Contactez le support avant de le réactiver.",
        shadowActive: "Un essai dans le cloud est encore actif pour cette boutique. Demandez au support de le terminer, puis réessayez.",
        servedByBackendLocked: "Ce service fonctionne dans le cloud et ne peut pas être déplacé vers un ordinateur.",
      },
      affiliateTeam: {
        outreachCloud: "Fonctionne dans le cloud",
        outreachCloudPending: "Démarrera dans le cloud dès que l'affiliation sera activée pour une boutique",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Exécution cloud automatique (fonctionne même ordinateur éteint)",
        dataBadge: "Accès direct aux données ventes, créateurs, stocks et support",
        channelsConnected: "Canaux de notification connectés : {{count}}",
        summary:
          "Planifiez des rondes IA automatiques sur vos boutiques et recevez des synthèses prêtes à lire dans le chat, Feishu ou WeChat.",
        configureChannels: "Configurer les notifications Feishu / WeChat →",
      },
      templates: {
        emptyDescription:
          "Choisissez ci-dessous un modèle de rapport de boutique en un clic, ou créez une tâche personnalisée.",
        disclosureLabel: "Ajouter rapidement depuis les modèles de ronde",
        disclosureHint: "Pré-remplissage en un clic : bilan ventes, relance créateurs, alerte stock ou bilan SAV",
        useTemplate: "Utiliser ce modèle",
        dailyOps: {
          title: "Briefing quotidien 09:00 ventes & anomalies de retours",
          scheduleBadge: "Tous les jours 09:00",
          description:
            "Point matinal sur les commandes nettes par boutique, les SKU à hausse de retours et les dossiers SAV en attente.",
          preview:
            "→ Aperçu : Commandes nettes de la veille par boutique, Top 3 SKU en hausse de retours, approbations SAV en attente",
          taskDescription:
            "Ronde quotidienne 09:00 sur les commandes nettes, les retours en hausse et les validations SAV",
          prompt:
            "Exécute le point matinal ventes et retours sur toutes les boutiques connectées et présente :\n1. [Bilan des ventes d'hier] Commandes totales, CA net, annulations et variations marquantes par boutique.\n2. [Top 3 SKU en hausse de retours] Les 3 SKU ayant la plus forte hausse de retours/remboursements sur 7 jours et les motifs principaux des acheteurs.\n3. [Validations SAV en attente] Dossiers en attente de décision humaine et ordre de priorité.\nIndique « Aucune anomalie » pour les sections sans alerte.",
        },
        weeklyCreators: {
          title: "Rapport lundi 10:00 relance des créateurs hors délai",
          scheduleBadge: "Lun 10:00",
          description:
            "Chaque lundi, liste les créateurs ayant reçu un échantillon depuis plus de 7 jours sans vidéo publiée.",
          preview:
            "→ Aperçu : Créateurs livrés depuis >7 j sans contenu, campagnes liées et décisions en attente",
          taskDescription:
            "Point hebdomadaire lundi 10:00 sur les échantillons livrés depuis >7 jours sans vidéo et escalades créateurs",
          prompt:
            "Exécute le point hebdomadaire de suivi des créateurs sur toutes les boutiques :\n1. [Créateurs hors délai (>7 jours)] Créateurs dont l'échantillon a été livré il y a plus de 7 jours sans vidéo ni live publié (boutique, produit, jours écoulés, potentiel).\n2. [Taux de publication par campagne] Échantillons envoyés, contenus publiés et campagnes présentant le plus de retards.\n3. [Décisions en attente] Demandes ou escalades à arbitrer et ordre de relance prioritaire pour la semaine.",
        },
        dailyInventory: {
          title: "Alerte quotidienne 09:30 risque de rupture à 10 jours",
          scheduleBadge: "Tous les jours 09:30",
          description:
            "Calcule l'autonomie à partir des ventes moyennes sur 7 jours et signale les SKU actifs sous 10 jours de stock.",
          preview:
            "→ Aperçu : SKU actifs avec <10 jours de couverture (rythme 7 j) et priorités de réapprovisionnement",
          taskDescription:
            "Alerte quotidienne 09:30 sur les SKU actifs ayant moins de 10 jours de stock estimé",
          prompt:
            "Exécute le contrôle quotidien de risque de rupture sur toutes les boutiques et entrepôts liés :\n1. [SKU sous 10 jours de stock] À partir des ventes moyennes sur 7 jours et du stock disponible, liste les SKU actifs ayant moins de 10 jours d'autonomie (boutique, SKU, stock, ventes/jour, jours restants).\n2. [Exposition aux campagnes créateurs] Signale les SKU à faible stock engagés dans des campagnes d'échantillons ou d'invitations actives.\n3. [Top 5 réapprovisionnements] Les 5 SKU à réapprovisionner ou réallouer en priorité aujourd'hui.",
        },
        weeklySupport: {
          title: "Bilan vendredi 18:00 blocages d'escalade du support IA",
          scheduleBadge: "Ven 18:00",
          description:
            "Chaque vendredi, regroupe les motifs fréquents de transfert humain et propose des ajouts base produit et règles SAV.",
          preview:
            "→ Aperçu : Top 3 motifs d'escalade de la semaine, FAQ produits suggérées et ajustements de règles SAV",
          taskDescription:
            "Bilan hebdomadaire vendredi 18:00 des motifs d'escalade du support IA et enrichissements recommandés",
          prompt:
            "Réalise le bilan hebdomadaire du service client IA et des transferts humains sur les 7 derniers jours :\n1. [Vue d'ensemble SAV] Volume de conversations, progression des réponses IA, nombre d'escalades humaines et dossiers encore ouverts.\n2. [Top 3 motifs d'escalade] Les 3 causes récurrentes de passage à un agent humain avec questions types des acheteurs.\n3. [Recommandations base produit & règles] Questions-réponses concrètes à ajouter aux Connaissances Produit et ajustements de règles après-vente pour réduire les transferts répétitifs.",
        },
      },
    },
  },
  id: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "Berjalan di cloud",
      },
      backendExecutor: {
        servedByCloud: "Layanan ini berjalan di cloud. Tidak perlu membiarkan komputer tetap menyala.",
        unavailable: "Layanan ini belum bisa dijalankan di cloud untuk akun Anda.",
        escalationChannelNotOnWeb: "Notifikasi eskalasi toko ini dikirim ke saluran yang belum terhubung di web. Hubungkan saluran itu di web terlebih dahulu, lalu coba lagi.",
        rolledBack: "Tim kami telah mematikan operasi cloud untuk layanan ini. Hubungi dukungan sebelum menyalakannya lagi.",
        shadowActive: "Uji coba cloud untuk toko ini masih aktif. Minta dukungan untuk menyelesaikannya, lalu coba lagi.",
        servedByBackendLocked: "Layanan ini berjalan di cloud, sehingga tidak bisa dipindahkan ke komputer.",
      },
      affiliateTeam: {
        outreachCloud: "Berjalan di cloud",
        outreachCloudPending: "Akan mulai berjalan di cloud setelah layanan afiliasi diaktifkan untuk sebuah toko",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Otomatis di cloud (tetap jalan meski komputer mati)",
        dataBadge: "Terhubung langsung ke data penjualan, kreator, stok, dan CS toko",
        channelsConnected: "Saluran notifikasi terhubung: {{count}}",
        summary:
          "Jadwalkan pemeriksaan toko AI lintas toko secara otomatis dan terima ringkasan siap baca di chat, Feishu, atau WeChat.",
        configureChannels: "Atur notifikasi Feishu / WeChat →",
      },
      templates: {
        emptyDescription:
          "Pilih salah satu templat laporan patroli toko di bawah dengan sekali klik, atau buat tugas terjadwal kustom.",
        disclosureLabel: "Tambah cepat dari templat patroli toko",
        disclosureHint: "Isi otomatis laporan harian penjualan, kreator terlambat, peringatan stok, atau evaluasi CS",
        useTemplate: "Gunakan templat",
        dailyOps: {
          title: "Laporan pagi harian 09:00 penjualan & anomali retur",
          scheduleBadge: "Setiap hari 09:00",
          description:
            "Setiap pagi merangkum pesanan bersih tiap toko, SKU dengan lonjakan retur, dan pengajuan purnajual yang menunggu persetujuan.",
          preview:
            "→ Pratinjau ringkasan: Pesanan bersih kemarin per toko, Top 3 SKU lonjakan retur & alasan, purnajual menunggu persetujuan",
          taskDescription:
            "Pemeriksaan harian 09:00 pesanan bersih, SKU lonjakan retur, dan persetujuan purnajual",
          prompt:
            "Jalankan pemeriksaan pagi penjualan dan retur di seluruh toko yang terhubung, lalu susun laporan singkat:\n1. [Ringkasan Penjualan Kemarin] Total pesanan, GMV bersih, pembatalan, dan toko dengan perubahan mencolok.\n2. [Top 3 SKU Lonjakan Retur] Maksimal 3 SKU dengan kenaikan retur/refund tertinggi dalam 7 hari terakhir beserta alasan utama pembeli.\n3. [Purnajual Menunggu Persetujuan] Jumlah pengajuan retur/refund yang menunggu keputusan manual dan prioritas penanganannya.\nTulis \"Tidak ada anomali\" untuk bagian yang aman.",
        },
        weeklyCreators: {
          title: "Laporan Senin 10:00 tindak lanjut kreator belum unggah konten",
          scheduleBadge: "Senin 10:00",
          description:
            "Setiap Senin mendata kreator yang sudah menerima sampel >7 hari tetapi belum mengunggah video beserta eskalasi tertunda.",
          preview:
            "→ Pratinjau ringkasan: Daftar kreator >7 hari pasca sampel diterima tanpa video, kampanye terkait & eskalasi kreator",
          taskDescription:
            "Pemeriksaan mingguan Senin 10:00 untuk kreator yang terlambat mengunggah video >7 hari setelah sampel tiba",
          prompt:
            "Jalankan pemeriksaan mingguan pemenuhan konten kreator di semua toko:\n1. [Kreator Terlambat (>7 Hari)] Daftar kreator yang sampelnya sudah diterima lebih dari 7 hari tanpa video atau live (toko, produk, hari sejak diterima, potensi penjualan).\n2. [Kesehatan Kampanye] Ringkasan sampel terkirim, konten tayang, dan kampanye dengan tingkat keterlambatan tinggi.\n3. [Keputusan Tertunda & Urutan Tindak Lanjut] Eskalasi atau permintaan komisi/sampel yang menunggu keputusan beserta urutan prioritas minggu ini.",
        },
        dailyInventory: {
          title: "Peringatan harian 09:30 risiko stok habis 10 hari",
          scheduleBadge: "Setiap hari 09:30",
          description:
            "Menghitung ketahanan stok dari rata-rata penjualan 7 hari dan memberi peringatan SKU aktif dengan sisa stok <10 hari.",
          preview:
            "→ Pratinjau ringkasan: SKU aktif dengan ketahanan stok <10 hari (laju 7 hari) dan rekomendasi restock prioritas",
          taskDescription:
            "Peringatan harian 09:30 untuk SKU aktif dengan estimasi stok kurang dari 10 hari",
          prompt:
            "Jalankan pemeriksaan harian risiko kehabisan stok di seluruh produk aktif dan gudang terhubung:\n1. [SKU Ketahanan Stok <10 Hari] Berdasarkan rata-rata penjualan harian 7 hari dan stok tersedia, tampilkan SKU aktif dengan estimasi stok kurang dari 10 hari (toko, SKU, stok saat ini, penjualan harian, sisa hari).\n2. [Risiko Kampanye Kreator Aktif] Tandai SKU stok tipis yang sedang ikut kampanye sampel atau undangan kreator aktif.\n3. [Top 5 Prioritas Restock] Urutan 5 SKU paling mendesak untuk diisi ulang hari ini.",
        },
        weeklySupport: {
          title: "Evaluasi Jumat 18:00 kendala eskalasi CS AI ke manusia",
          scheduleBadge: "Jumat 18:00",
          description:
            "Setiap Jumat mengelompokkan alasan utama chat pembeli dialihkan ke agen manusia serta saran pengetahuan produk & aturan purnajual.",
          preview:
            "→ Pratinjau ringkasan: Top 3 alasan eskalasi CS minggu ini, saran entri pengetahuan produk & aturan purnajual",
          taskDescription:
            "Evaluasi mingguan Jumat 18:00 penyebab utama eskalasi CS AI dan saran pembaruan pengetahuan produk",
          prompt:
            "Jalankan evaluasi mingguan layanan pelanggan AI dan eskalasi selama 7 hari terakhir di semua toko:\n1. [Ikhtisar Chat & Eskalasi] Total percakapan pembeli, perkembangan penyelesaian AI, jumlah eskalasi ke manusia, dan sesi eskalasi yang masih terbuka.\n2. [Top 3 Penyebab Eskalasi] Kelompokkan 3 alasan paling sering chat dialihkan ke manusia beserta contoh pertanyaan pembeli.\n3. [Saran Pengetahuan Produk & Aturan] Daftar tanya-jawab spesifik untuk ditambahkan ke Pengetahuan Produk serta penyesuaian Aturan Purnajual agar eskalasi berulang berkurang minggu depan.",
        },
      },
    },
  },
  it: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "In esecuzione nel cloud",
      },
      backendExecutor: {
        servedByCloud: "Questo servizio funziona nel cloud. Non serve tenere acceso nessun computer.",
        unavailable: "Questo servizio non può ancora funzionare nel cloud per il tuo account.",
        escalationChannelNotOnWeb: "Le notifiche di escalation di questo negozio vanno a un canale non ancora collegato sul web. Collega prima quel canale sul web, poi riprova.",
        rolledBack: "Il nostro team ha disattivato l'esecuzione nel cloud per questo servizio. Contatta l'assistenza prima di riattivarla.",
        shadowActive: "Per questo negozio è ancora attiva una prova nel cloud. Chiedi all'assistenza di concluderla e riprova.",
        servedByBackendLocked: "Questo servizio funziona nel cloud, quindi non può essere spostato su un computer.",
      },
      affiliateTeam: {
        outreachCloud: "Funziona nel cloud",
        outreachCloudPending: "Si avvierà nel cloud non appena l'affiliazione sarà attivata per un negozio",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "Esecuzione automatica nel cloud (attiva anche a computer spento)",
        dataBadge: "Accesso diretto ai dati live di vendite, creator, scorte e assistenza",
        channelsConnected: "Canali di notifica collegati: {{count}}",
        summary:
          "Pianifica controlli IA automatici sui tuoi negozi e ricevi report sintetici pronti da leggere in chat, Feishu o WeChat.",
        configureChannels: "Configura notifiche Feishu / WeChat →",
      },
      templates: {
        emptyDescription:
          "Scegli con un clic un modello di report qui sotto oppure crea un'attività personalizzata in alto a destra.",
        disclosureLabel: "Aggiungi rapido dai modelli di controllo negozio",
        disclosureHint: "Precompilazione in un clic per report vendite, sollecito creator, allerta scorte o revisione supporto",
        useTemplate: "Usa modello",
        dailyOps: {
          title: "Report mattutino 09:00 vendite e anomalie resi",
          scheduleBadge: "Ogni giorno 09:00",
          description:
            "Ogni mattina riepiloga ordini netti per negozio, SKU con picchi di reso e richieste post-vendita da approvare.",
          preview:
            "→ Anteprima invio: Ordini netti di ieri per negozio, Top 3 SKU con aumento resi e cause, approvazioni post-vendita in attesa",
          taskDescription:
            "Controllo giornaliero 09:00 su ordini netti, SKU con picchi di reso e pratiche post-vendita in attesa",
          prompt:
            "Esegui il controllo mattutino di vendite e resi su tutti i negozi collegati e produci un riepilogo in tre punti:\n1. [Panoramica vendite di ieri] Ordini totali, GMV netto, annullamenti e negozi con variazioni rilevanti.\n2. [Top 3 SKU per aumento resi] I 3 SKU con la crescita più marcata di resi/rimborsi negli ultimi 7 giorni e le cause principali segnalate dagli acquirenti.\n3. [Post-vendita in attesa di approvazione] Pratiche che richiedono decisione manuale e priorità consigliata.\nSegna «Nessuna anomalia» nelle sezioni senza criticità.",
        },
        weeklyCreators: {
          title: "Report lunedì 10:00 sollecito creator con campioni scaduti",
          scheduleBadge: "Lun 10:00",
          description:
            "Ogni lunedì elenca i creator che hanno ricevuto il campione da oltre 7 giorni senza pubblicare video e le escalation aperte.",
          preview:
            "→ Anteprima invio: Creator >7 giorni dalla consegna senza video, campagne collegate ed escalation da decidere",
          taskDescription:
            "Controllo settimanale lunedì 10:00 sui creator con campioni consegnati da >7 giorni senza contenuti",
          prompt:
            "Esegui il controllo settimanale sulle consegne campioni e pubblicazioni dei creator in tutti i negozi:\n1. [Creator in ritardo (>7 giorni)] Creator con campione consegnato da oltre 7 giorni senza video o live pubblicati (negozio, prodotto, giorni trascorsi, potenziale).\n2. [Andamento campagne] Campioni spediti, contenuti pubblicati e campagne con tasso di ritardo elevato.\n3. [Decisioni in attesa] Escalation o richieste di commissione/campione da approvare e ordine di sollecito consigliato.",
        },
        dailyInventory: {
          title: "Allerta giornaliera 09:30 rischio esaurimento scorte a 10 giorni",
          scheduleBadge: "Ogni giorno 09:30",
          description:
            "Stima i giorni di copertura dalle vendite medie a 7 giorni e segnala gli SKU attivi con meno di 10 giorni di scorta.",
          preview:
            "→ Anteprima invio: SKU attivi con <10 giorni di copertura (media 7 gg) e priorità di rifornimento",
          taskDescription:
            "Allerta giornaliera 09:30 per gli SKU attivi con autonomia di scorta inferiore a 10 giorni",
          prompt:
            "Esegui il controllo giornaliero sul rischio di rottura di stock per tutti i prodotti attivi e i magazzini collegati:\n1. [SKU sotto i 10 giorni di copertura] In base alle vendite medie degli ultimi 7 giorni e allo stock disponibile, elenca gli SKU attivi con meno di 10 giorni stimati (negozio, SKU, scorta attuale, vendite giornaliere, giorni residui).\n2. [Esposizione campagne creator] Evidenzia gli SKU a scorta bassa coinvolti in campagne campioni o inviti creator attive.\n3. [Top 5 priorità di rifornimento] I 5 SKU più urgenti da rifornire o riallocare oggi.",
        },
        weeklySupport: {
          title: "Revisione venerdì 18:00 punti critici escalation supporto IA",
          scheduleBadge: "Ven 18:00",
          description:
            "Ogni venerdì raggruppa i motivi ricorrenti di passaggio a operatore e suggerisce integrazioni a conoscenza prodotto e regole.",
          preview:
            "→ Anteprima invio: Top 3 motivi di passaggio a operatore della settimana, FAQ prodotto e regole post-vendita suggerite",
          taskDescription:
            "Revisione settimanale venerdì 18:00 delle cause frequenti di escalation del supporto IA e suggerimenti FAQ/regole",
          prompt:
            "Esegui la revisione settimanale dell'assistenza clienti IA e dei passaggi a operatore degli ultimi 7 giorni:\n1. [Riepilogo conversazioni ed escalation] Totale chat acquirenti, avanzamento risposte IA, numero di escalation umane e conversazioni ancora in attesa.\n2. [Top 3 cause di escalation] Le 3 ragioni più frequenti di intervento umano con esempi di domande ricorrenti.\n3. [Suggerimenti conoscenza prodotto e regole] Voci Q&A concrete da aggiungere alla Conoscenza Prodotto e clausole da affinare nelle Regole Post-vendita per ridurre i passaggi ripetitivi.",
        },
      },
    },
  },
  th: {
    ecommerce: {
      customerServiceDeviceStatus: {
        cloud: "ทำงานบนคลาวด์",
      },
      backendExecutor: {
        servedByCloud: "บริการนี้ทำงานบนคลาวด์ ไม่ต้องเปิดคอมพิวเตอร์ทิ้งไว้",
        unavailable: "บัญชีของคุณยังใช้บริการนี้บนคลาวด์ไม่ได้",
        escalationChannelNotOnWeb: "การแจ้งเตือนส่งต่อเจ้าหน้าที่ของร้านนี้ส่งไปยังช่องทางที่ยังไม่ได้เชื่อมต่อบนเว็บ โปรดเชื่อมต่อช่องทางนั้นบนเว็บก่อน แล้วลองอีกครั้ง",
        rolledBack: "ทีมงานปิดการทำงานบนคลาวด์ของบริการนี้แล้ว โปรดติดต่อฝ่ายสนับสนุนก่อนเปิดใหม่",
        shadowActive: "ร้านค้านี้ยังมีการทดลองบนคลาวด์ที่เปิดอยู่ โปรดให้ฝ่ายสนับสนุนปิดก่อน แล้วลองอีกครั้ง",
        servedByBackendLocked: "บริการนี้ทำงานบนคลาวด์ จึงย้ายไปไว้บนคอมพิวเตอร์ไม่ได้",
      },
      affiliateTeam: {
        outreachCloud: "ทำงานบนคลาวด์",
        outreachCloudPending: "จะเริ่มทำงานบนคลาวด์เมื่อเปิดบริการแอฟฟิลิเอตให้ร้านค้าใดร้านหนึ่ง",
      },
    },
    backendScheduledTasks: {
      patrol: {
        cloudBadge: "รันอัตโนมัติบนคลาวด์ (ทำงานต่อได้แม้ปิดคอมพิวเตอร์)",
        dataBadge: "เชื่อมต่อข้อมูลยอดขาย ครีเอเตอร์ สต็อก และแชทลูกค้าของร้านโดยตรง",
        channelsConnected: "ช่องทางแจ้งเตือนที่เชื่อมต่อแล้ว: {{count}}",
        summary:
          "ตั้งเวลาให้ AI ตรวจร้านค้าอัตโนมัติและสรุปรายงานพร้อมอ่านส่งเข้าแชท Feishu หรือ WeChat ได้ทันที",
        configureChannels: "ตั้งค่าการรับแจ้งเตือนผ่าน Feishu / WeChat →",
      },
      templates: {
        emptyDescription:
          "เลือกแม่แบบรายงานตรวจร้านยอดนิยมด้านล่างได้ในคลิกเดียว หรือกดสร้างงานกำหนดเองที่มุมขวาบน",
        disclosureLabel: "เพิ่มด่วนจากแม่แบบรายงานตรวจร้าน",
        disclosureHint: "กรอกเวลาและคำสั่งอัตโนมัติสำหรับสรุปยอดขายเช้า ติดตามครีเอเตอร์ เตือนสต็อก หรือทบทวนแชทลูกค้า",
        useTemplate: "ใช้แม่แบบนี้",
        dailyOps: {
          title: "สรุปยอดขายและการคืนสินค้าผิดปกติทุกวัน 09:00",
          scheduleBadge: "ทุกวัน 09:00",
          description:
            "ทุกเช้าสรุปคำสั่งซื้อสุทธิแยกตามร้าน สินค้าที่อัตราคืนพุ่งสูง และเคสหลังการขายที่รออนุมัติ",
          preview:
            "→ ตัวอย่างสรุป: คำสั่งซื้อสุทธิเมื่อวานแยกร้าน, Top 3 SKU ที่ยอดคืนสินค้าพุ่งสูงพร้อมสาเหตุ, เคสหลังการขายรออนุมัติ",
          taskDescription:
            "ตรวจร้านทุกวัน 09:00 สรุปยอดคำสั่งซื้อสุทธิ สินค้าที่ยอดคืนพุ่ง และเคสหลังการขายรออนุมัติ",
          prompt:
            "โปรดตรวจร้านประจำเช้าด้านยอดขายและการคืนสินค้าของทุกร้านที่เชื่อมต่อ และสรุปตามหัวข้อต่อไปนี้:\n1. [ภาพรวมยอดขายเมื่อวาน] จำนวนคำสั่งซื้อทั้งหมด ยอดขายสุทธิ รายการยกเลิก และร้านที่มีการเปลี่ยนแปลงโดดเด่น\n2. [Top 3 SKU ที่อัตราคืนสินค้าพุ่งสูง] สินค้า 3 อันดับแรกที่มีคำขอคืนสินค้า/คืนเงินเพิ่มขึ้นสูงสุดในรอบ 7 วัน พร้อมสรุปสาเหตุหลักจากผู้ซื้อ\n3. [เคสหลังการขายที่รอเจ้าหน้าที่อนุมัติ] จำนวนเคสที่รอการตัดสินใจ ร้านที่เกี่ยวข้อง และลำดับความสำคัญที่ควรจัดการก่อน\nหากหัวข้อใดปกติให้ระบุสั้น ๆ ว่า \"ไม่พบความผิดปกติ\"",
        },
        weeklyCreators: {
          title: "รายงานติดตามครีเอเตอร์รับตัวอย่างเกินกำหนดทุกวันจันทร์ 10:00",
          scheduleBadge: "ทุกวันจันทร์ 10:00",
          description:
            "ทุกวันจันทร์รวบรวมรายชื่อครีเอเตอร์ที่รับตัวอย่างเกิน 7 วันแล้วยังไม่ลงคลิป แคมเปญที่เกี่ยวข้อง และรายการรออนุมัติ",
          preview:
            "→ ตัวอย่างสรุป: รายชื่อครีเอเตอร์รับตัวอย่างเกิน 7 วันยังไม่ลงคลิป, แคมเปญเชิญเฉพาะที่เกี่ยวข้อง และเคสส่งต่อรออนุมัติ",
          taskDescription:
            "ตรวจร้านทุกวันจันทร์ 10:00 ติดตามครีเอเตอร์ที่รับตัวอย่างเกิน 7 วันแล้วยังไม่ส่งผลงาน",
          prompt:
            "โปรดตรวจความคืบหน้าการส่งงานของครีเอเตอร์ประจำสัปดาห์ของทุกร้าน และสรุปตามโครงสร้างนี้:\n1. [รายชื่อครีเอเตอร์เกินกำหนด (>7 วัน)] ครีเอเตอร์ที่พัสดุตัวอย่างจัดส่งสำเร็จเกิน 7 วันแล้วยังไม่ลงวิดีโอหรือไลฟ์ (ระบุร้าน สินค้า จำนวนวันที่รับแล้ว และศักยภาพยอดขาย)\n2. [อัตราการส่งงานตามแคมเปญ] สรุปจำนวนตัวอย่างที่ส่งออก จำนวนคลิปที่ลงแล้ว และแคมเปญที่มีอัตราค้างส่งสูง\n3. [รายการรอตัดสินใจ] เคสขอคอมมิชชันพิเศษ การอนุมัติตัวอย่าง หรือแชทส่งต่อที่รอผู้ดูแลตัดสินใจ พร้อมลำดับการติดตามเร่งด่วนในสัปดาห์นี้",
        },
        dailyInventory: {
          title: "แจ้งเตือนความเสี่ยงสต็อกหมดใน 10 วัน ทุกวัน 09:30",
          scheduleBadge: "ทุกวัน 09:30",
          description:
            "คำนวณจำนวนวันที่ขายได้จากยอดขายเฉลี่ย 7 วัน และแจ้งเตือน SKU ที่เปิดขายอยู่แต่มีสต็อกเหลือไม่ถึง 10 วัน",
          preview:
            "→ ตัวอย่างสรุป: รายการ SKU ที่ขายอยู่ซึ่งมีสต็อกพอขายไม่ถึง 10 วันตามยอดขายเฉลี่ย 7 วัน พร้อมคำแนะนำเติมสต็อกด่วน",
          taskDescription:
            "แจ้งเตือนทุกวัน 09:30 สำหรับ SKU ที่เปิดขายและคาดว่าสต็อกจะขายได้ไม่ถึง 10 วัน",
          prompt:
            "โปรดตรวจความเสี่ยงสินค้าขาดสต็อกประจำวันของสินค้าที่เปิดขายและคลังที่เชื่อมต่อทั้งหมด แล้วสรุปดังนี้:\n1. [SKU ที่สต็อกพอขายไม่ถึง 10 วัน] คำนวณจากยอดขายเฉลี่ยต่อวันในรอบ 7 วันเทียบกับสต็อกพร้อมขาย แสดงรายการที่มีสต็อกเหลือต่ำกว่า 10 วัน (ร้าน, SKU, สต็อกปัจจุบัน, ยอดขายเฉลี่ยต่อวัน, จำนวนวันที่คาดว่าเหลือ)\n2. [ความเสี่ยงกระทบแคมเปญครีเอเตอร์] ระบุว่า SKU สต็อกต่ำรายการใดกำลังอยู่ในแคมเปญส่งตัวอย่างหรือเชิญครีเอเตอร์ เพื่อป้องกันของหมดเมื่อคลิปเผยแพร่\n3. [Top 5 ลำดับการเติมสต็อกด่วน] แนะนำ 5 SKU ที่ควรเติมสต็อกหรือโอนย้ายคลังเป็นอันดับแรกในวันนี้",
        },
        weeklySupport: {
          title: "สรุปจุดติดขัดแชท AI ส่งต่อเจ้าหน้าที่ทุกวันศุกร์ 18:00",
          scheduleBadge: "ทุกวันศุกร์ 18:00",
          description:
            "ทุกวันศุกร์สรุปสาเหตุยอดฮิตที่แชทลูกค้าถูกส่งต่อให้คนตอบ พร้อมแนะนำข้อมูลสินค้าและกติกาหลังการขายที่ควรเพิ่มเติม",
          preview:
            "→ ตัวอย่างสรุป: Top 3 สาเหตุแชทส่งต่อเจ้าหน้าที่ในสัปดาห์นี้ พร้อมข้อเสนอแนะเพิ่มคลังความรู้สินค้าและกติกาหลังการขาย",
          taskDescription:
            "ทบทวนประจำสัปดาห์ทุกวันศุกร์ 18:00 สรุปสาเหตุหลักที่แชท AI ส่งต่อเจ้าหน้าที่และข้อเสนอแนะปรับปรุงคลังความรู้",
          prompt:
            "โปรดทบทวนผลการตอบแชทของ AI และรายการส่งต่อเจ้าหน้าที่ในรอบ 7 วันที่ผ่านมาของทุกร้าน และสรุปตามหัวข้อนี้:\n1. [ภาพรวมแชทและการส่งต่อ] จำนวนแชทลูกค้าทั้งหมด ความคืบหน้าการตอบโดย AI จำนวนครั้งที่ส่งต่อเจ้าหน้าที่ และเคสที่ยังค้างรอตอบ\n2. [Top 3 สาเหตุหลักที่ต้องส่งต่อคน] จัดกลุ่ม 3 สาเหตุที่พบบ่อยที่สุด (เช่น ถามรายละเอียดส่วนผสม/ไซซ์เชิงลึก ขอคืนเงินเกินเพดานกติกา หรือติดตามพัสดุล่าช้า) พร้อมตัวอย่างคำถามจริง\n3. [ข้อเสนอแนะเพิ่มคลังความรู้และกติกา] เสนอหัวข้อถาม-ตอบที่ควรเพิ่มในคลังความรู้สินค้า และข้อกำหนดที่ควรปรับในกติกาหลังการขายเพื่อลดงานซ้ำในสัปดาห์ถัดไป",
        },
      },
    },
  },
} as const;
