import type { SupportedLanguageCode } from "./languages.js";

/**
 * Creator rules page, ADR-143: instructions are written per scenario. This module holds the new
 * group "Sample review" (the text the sample review rules are compiled from, and what the system
 * understood from it), the "Used for" line shared by both text groups, and the platform note and
 * approval pointer of "Reply to creators". The titles and card hints of "Reply to creators" (the
 * former creator business prompt) are changed in place in `affiliate-setting-group-translations.ts`.
 *
 * Wording follows `.claude/rules/panel-wording.md`: zh and en are written by the rules, the other
 * locales are translated from the English.
 */
const en = {
  shopSettings: {
    usedFor: {
      title: "Used for",
      yes: "Used for:",
      no: "Not used for:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Sample review",
        cardTitle: "Sample review · Account setting",
        cardHint:
          "The AI judges sample applications by this. Clear numeric conditions become automatic rules: a match rejects the application right away, with no AI or person looking at it.",
        editorLabel: "Your review requirements",
        shopEditorLabel: "This shop's review requirements",
        editorPlaceholder:
          "Example: reject right away when two of these three hold: 30-day GMV below 50, fewer than 2,000 followers, 90-day fulfillment rate below 40%. For applications with good numbers, check whether the creator appears on camera and sounds natural.",
        fieldsHint: "Creator data a condition can use: {{fields}}.",
        usedFor: {
          applications: "When a creator applies for a sample",
          replies: "Replying to creators (write it in \"Reply to creators\")",
          campaigns: "Screening creators in a campaign (set in each campaign)",
        },
        understood: {
          title: "How the system understood it",
          updatedAt: "Last updated {{time}}",
          currencyNote:
            "Amounts are judged in the currency of each shop's market, for example US dollars for a US shop and pounds for a UK shop.",
          noFollowingShops:
            "No shop follows the account setting right now, so there is nothing to show here. For a shop with an exception, see its result in that shop's own settings.",
          loading: "Loading…",
          loadFailed: "Could not load what the system understood. Try again.",
          refresh: "Refresh",
          neverCompiled:
            "The system has not read this shop's requirements yet. Once you save them, the result shows here within about a minute.",
          updating:
            "Updating. The new result shows in about a minute. What you see below is the result before your change.",
          failed:
            "The last update did not go through. The system will retry by itself. Until it succeeds, the earlier rules stay in force.",
          stillUpdating:
            "The update is taking longer than usual. Press Refresh to check again.",
          noRules:
            "No automatic condition was found. The AI still reads your requirements when it reviews an application.",
          rulesFromReplyText:
            "These rules come from the text written before the split, in \"Reply to creators\" (the former creator business prompt). Saving requirements here replaces them.",
          footnote: "Automatic rules only reject or ignore applications. They never approve one.",
          outcome: {
            rejectAuto: "Automatic rejection",
            reject: "Rejection",
            ignoreAuto: "Automatic ignore",
            ignore: "Ignore",
            approve: "Approval",
            agent: "Left to the AI",
          },
          status: {
            applied: "In force · no AI or person looks at it",
            adviceOnly: "Advice for the AI only (this account has not turned on automatic rejection)",
            approveAdvice: "Advice for the AI only; never approves automatically",
            agentAdvice: "Advice for the AI; never runs automatically",
          },
          unsupportedTitle: "Conditions that cannot be checked",
          unsupportedBadge: "Not used in any decision",
          unsupportedBody:
            "\"{{label}}\": the platform does not provide this data. Rewrite it with the data listed above.",
          softTitle: "Left to the AI",
          softBadge: "Never runs automatically",
          fields: {
            FOLLOWER_COUNT: "Follower count",
            GMV_30D: "30-day GMV",
            CONTENT_COUNT_30D: "Content published in 30 days",
            FULFILLMENT_RATE_90D: "90-day fulfillment rate",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "30-day shoppable video views (median)",
            UNITS_SOLD: "Units sold",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Average shoppable video views",
          },
          condition: {
            GTE: "{{field}} is at least {{value}}",
            GT: "{{field}} is above {{value}}",
            LTE: "{{field}} is at most {{value}}",
            LT: "{{field}} is below {{value}}",
            EQ: "{{field}} is {{value}}",
            emptyMatches: "{{condition}} (a missing value counts too)",
          },
          group: {
            atLeast: "At least {{count}} of these {{total}} hold: {{items}}",
            allOf: "All of these hold: {{items}}",
            anyOf: "Any one of these holds: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "\"{{label}}\" (the platform does not provide this data)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Example: casual and friendly. When a creator sends a video's ad code, thank them first, say a colleague who runs ads will take it from there, then ask about their next video. Never promise extra commission.",
        usedFor: {
          replies: "When the AI replies to creators' messages",
          sampleReview: "Sample review (write it in \"Sample review\")",
          campaignInvitations: "A campaign's invitation message (written in each campaign)",
        },
        platformNote: {
          title: "What the platform already covers, so you do not have to write it",
          coveredTitle: "The platform already requires the AI to:",
          yoursTitle: "You only need to write:",
          covered: {
            channel: "Reply on the channel the creator wrote on last: a TikTok message, WhatsApp or email.",
            approval: "Wait for a person on any action that needs approval, and never get around it.",
            handoff: "Hand the case to a person when it cannot decide safely.",
            optOut:
              "Mark a creator who clearly asks not to get campaign invitations, so campaigns stop contacting them.",
            bd: "Follow the creator's BD over the shop's instructions when the BD has their own.",
          },
          yours: {
            tone: "The tone of voice",
            answers: "How to answer common situations",
            limits: "What it must not promise",
          },
        },
        approvalHint:
          "To decide which actions a person confirms first, set it in \"Approvals\". Writing it here does not change the approval rules.",
      },
    },
  },
};

type SampleReviewInstructionsTranslations = typeof en;

const zh: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "用在哪",
      yes: "用于：",
      no: "不用于：",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "样品审核",
        cardTitle: "样品审核 · 账号设置",
        cardHint: "AI 审核样品申请时按这里判断。写清楚的数字条件会变成自动规则，命中就直接拒绝，不用 AI 和人再看。",
        editorLabel: "你的审核要求",
        shopEditorLabel: "这家店铺的审核要求",
        editorPlaceholder:
          "例：近 30 天 GMV 低于 50、粉丝少于 2000、履约率低于 40%，三项里满足两项就直接拒绝，拒绝后不用发消息。数据好的申请，再看达人主页是否出镜、口播是否自然。",
        fieldsHint: "可以用来写条件的达人数据：{{fields}}。",
        usedFor: {
          applications: "达人申请样品时",
          replies: "回复达人消息（在「回复达人」里写）",
          campaigns: "定邀计划筛选达人（在每个定邀计划里设）",
        },
        understood: {
          title: "系统是这样理解的",
          updatedAt: "上次更新 {{time}}",
          currencyNote:
            "金额按每家店铺所在市场的货币判断，例如美国店铺是美元，英国店铺是英镑。",
          noFollowingShops: "现在没有店铺跟随账号设置，这里没有可显示的内容。例外店铺的结果，在各自的设置里看。",
          loading: "正在读取…",
          loadFailed: "没能读取系统的理解结果，请重试。",
          refresh: "刷新",
          neverCompiled: "系统还没有读过这家店铺的审核要求。保存后，约一分钟内会显示在这里。",
          updating: "正在更新，约一分钟后显示新的结果。下面是修改前的结果。",
          failed: "上次更新没有成功，系统会自动重试。重试成功前，之前的规则继续有效。",
          stillUpdating: "这次更新比平时慢。点「刷新」再看一次。",
          noRules: "没有读到可以自动执行的条件。AI 审核申请时仍会参考你写的要求。",
          rulesFromReplyText:
            "这些规则来自拆分前写在「回复达人」里的文字（原「达人业务提示词」）。在这里保存审核要求后，会替换它们。",
          footnote: "自动规则只会拒绝或忽略申请，不会自动通过。",
          outcome: {
            rejectAuto: "自动拒绝",
            reject: "拒绝",
            ignoreAuto: "自动忽略",
            ignore: "忽略",
            approve: "通过",
            agent: "交给 AI 判断",
          },
          status: {
            applied: "已生效 · 不经过 AI 和人工",
            adviceOnly: "仅供 AI 参考（这个账号没有开启自动拒绝）",
            approveAdvice: "仅供 AI 参考，不会自动通过",
            agentAdvice: "仅供 AI 参考，不会自动执行",
          },
          unsupportedTitle: "做不到的条件",
          unsupportedBadge: "这一项不参与判断",
          unsupportedBody: "「{{label}}」：平台不提供这项数据。可以换成上面列出的数据再写。",
          softTitle: "交给 AI 参考",
          softBadge: "不会自动执行",
          fields: {
            FOLLOWER_COUNT: "粉丝数",
            GMV_30D: "近 30 天 GMV",
            CONTENT_COUNT_30D: "近 30 天发布内容数",
            FULFILLMENT_RATE_90D: "近 90 天履约率",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "近 30 天带货视频播放量（中位数）",
            UNITS_SOLD: "销量（件）",
            AVG_SHOPPABLE_VIDEO_VIEWS: "带货视频平均播放量",
          },
          condition: {
            GTE: "{{field}} 至少 {{value}}",
            GT: "{{field}} 超过 {{value}}",
            LTE: "{{field}} 不超过 {{value}}",
            LT: "{{field}} 低于 {{value}}",
            EQ: "{{field}} 等于 {{value}}",
            emptyMatches: "{{condition}}（没有数据也算）",
          },
          group: {
            atLeast: "以下 {{total}} 项满足 {{count}} 项及以上：{{items}}",
            allOf: "以下条件全部满足：{{items}}",
            anyOf: "以下条件满足任意一项：{{items}}",
            nested: "（{{text}}）",
          },
          unsupported: "「{{label}}」（平台不提供这项数据）",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "例：语气口语化、自然亲切。达人发来视频的广告代码时，先感谢，说明会交给投流同事，再顺便问下一条视频的计划。不承诺额外佣金。",
        usedFor: {
          replies: "AI 回复达人消息时",
          sampleReview: "样品审核（在「样品审核」里写）",
          campaignInvitations: "定邀计划的邀约话术（在每个定邀计划里写）",
        },
        platformNote: {
          title: "平台已经规定好的，不用再写",
          coveredTitle: "平台已经要求 AI：",
          yoursTitle: "你只需要写：",
          covered: {
            channel: "在达人上次发消息的渠道回复：TikTok 消息、WhatsApp 或邮件。",
            approval: "需要审批的操作，先等人确认，不会绕过。",
            handoff: "拿不准、无法安全判断时，交给人处理。",
            optOut: "达人明确不想再收到定邀邀请时，做上标记，之后定邀计划不再联系。",
            bd: "达人的 BD 有自己的要求时，以 BD 的为准。",
          },
          yours: {
            tone: "说话的口吻",
            answers: "常见情况怎么回",
            limits: "不能答应的事",
          },
        },
        approvalHint: "哪些操作要先由人确认，去「人工审批」里设。写在这里不会改变审批规则。",
      },
    },
  },
};

const de: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "Wird verwendet für",
      yes: "Verwendet für:",
      no: "Nicht verwendet für:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Sample-Prüfung",
        cardTitle: "Sample-Prüfung · Kontoeinstellung",
        cardHint:
          "Die KI beurteilt Musteranfragen danach. Klare Zahlenbedingungen werden zu automatischen Regeln: Trifft eine zu, wird die Anfrage sofort abgelehnt, ohne dass KI oder Mensch sie noch ansehen.",
        editorLabel: "Ihre Prüfanforderungen",
        shopEditorLabel: "Prüfanforderungen dieses Shops",
        editorPlaceholder:
          "Beispiel: Sofort ablehnen, wenn zwei dieser drei Bedingungen zutreffen: GMV der letzten 30 Tage unter 50, weniger als 2.000 Follower, Erfüllungsquote der letzten 90 Tage unter 40 %. Bei Anfragen mit guten Zahlen prüfen, ob der Creator vor der Kamera auftritt und natürlich klingt.",
        fieldsHint: "Creator-Daten, die eine Bedingung nutzen kann: {{fields}}.",
        usedFor: {
          applications: "Wenn ein Creator ein Sample anfragt",
          replies: "Antworten an Creator (dort unter „Antworten an Creator“ schreiben)",
          campaigns: "Auswahl von Creatorn in einer Kampagne (in jeder Kampagne einstellen)",
        },
        understood: {
          title: "So hat das System es verstanden",
          updatedAt: "Zuletzt aktualisiert {{time}}",
          currencyNote:
            "Beträge werden in der Währung des Marktes des jeweiligen Shops bewertet, zum Beispiel US-Dollar für einen US-Shop und Pfund für einen UK-Shop.",
          noFollowingShops:
            "Derzeit folgt kein Shop der Kontoeinstellung, daher gibt es hier nichts anzuzeigen. Bei einem Shop mit Ausnahme sehen Sie das Ergebnis in dessen eigener Einstellung.",
          loading: "Wird geladen …",
          loadFailed: "Das Verständnis des Systems konnte nicht geladen werden. Versuchen Sie es erneut.",
          refresh: "Aktualisieren",
          neverCompiled:
            "Das System hat die Anforderungen dieses Shops noch nicht gelesen. Nach dem Speichern erscheint das Ergebnis hier innerhalb von etwa einer Minute.",
          updating:
            "Wird aktualisiert. Das neue Ergebnis erscheint in etwa einer Minute. Unten sehen Sie das Ergebnis vor Ihrer Änderung.",
          failed:
            "Die letzte Aktualisierung ist fehlgeschlagen. Das System versucht es von selbst erneut. Bis dahin gelten die bisherigen Regeln weiter.",
          stillUpdating: "Die Aktualisierung dauert länger als sonst. Klicken Sie auf „Aktualisieren“, um erneut zu prüfen.",
          noRules:
            "Es wurde keine automatische Bedingung gefunden. Die KI liest Ihre Anforderungen bei der Prüfung trotzdem.",
          rulesFromReplyText:
            "Diese Regeln stammen aus dem Text, der vor der Trennung unter „Antworten an Creator“ stand (früher Creator-Geschäftsprompt). Wenn Sie hier Anforderungen speichern, ersetzen sie diese.",
          footnote: "Automatische Regeln lehnen Anfragen nur ab oder ignorieren sie. Sie genehmigen nie automatisch.",
          outcome: {
            rejectAuto: "Automatische Ablehnung",
            reject: "Ablehnung",
            ignoreAuto: "Automatisch ignorieren",
            ignore: "Ignorieren",
            approve: "Genehmigung",
            agent: "Der KI überlassen",
          },
          status: {
            applied: "In Kraft · weder KI noch Mensch sieht es sich an",
            adviceOnly: "Nur Hinweis für die KI (dieses Konto hat die automatische Ablehnung nicht aktiviert)",
            approveAdvice: "Nur Hinweis für die KI; genehmigt nie automatisch",
            agentAdvice: "Hinweis für die KI; wird nie automatisch ausgeführt",
          },
          unsupportedTitle: "Bedingungen, die nicht geprüft werden können",
          unsupportedBadge: "Fließt in keine Entscheidung ein",
          unsupportedBody:
            "„{{label}}“: Die Plattform liefert diese Daten nicht. Formulieren Sie es mit den oben aufgeführten Daten neu.",
          softTitle: "Der KI überlassen",
          softBadge: "Wird nie automatisch ausgeführt",
          fields: {
            FOLLOWER_COUNT: "Follower-Zahl",
            GMV_30D: "GMV der letzten 30 Tage",
            CONTENT_COUNT_30D: "Veröffentlichte Inhalte in 30 Tagen",
            FULFILLMENT_RATE_90D: "Erfüllungsquote der letzten 90 Tage",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "Aufrufe von Shopping-Videos in 30 Tagen (Median)",
            UNITS_SOLD: "Verkaufte Einheiten",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Durchschnittliche Aufrufe von Shopping-Videos",
          },
          condition: {
            GTE: "{{field}} ist mindestens {{value}}",
            GT: "{{field}} liegt über {{value}}",
            LTE: "{{field}} ist höchstens {{value}}",
            LT: "{{field}} liegt unter {{value}}",
            EQ: "{{field}} ist {{value}}",
            emptyMatches: "{{condition}} (auch ohne Wert)",
          },
          group: {
            atLeast: "Mindestens {{count}} von diesen {{total}} treffen zu: {{items}}",
            allOf: "Alle diese treffen zu: {{items}}",
            anyOf: "Mindestens eine davon trifft zu: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "„{{label}}“ (die Plattform liefert diese Daten nicht)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Beispiel: locker und freundlich. Schickt ein Creator den Werbecode eines Videos, zuerst bedanken, sagen, dass ein Kollege für Werbung übernimmt, und dann nach dem nächsten Video fragen. Keine zusätzliche Provision versprechen.",
        usedFor: {
          replies: "Wenn die KI Creator-Nachrichten beantwortet",
          sampleReview: "Sample-Prüfung (dort unter „Sample-Prüfung“ schreiben)",
          campaignInvitations: "Einladungstext einer Kampagne (in jeder Kampagne schreiben)",
        },
        platformNote: {
          title: "Was die Plattform schon vorgibt und Sie nicht mehr schreiben müssen",
          coveredTitle: "Die Plattform verlangt von der KI bereits:",
          yoursTitle: "Sie müssen nur schreiben:",
          covered: {
            channel: "Auf dem Kanal antworten, auf dem der Creator zuletzt geschrieben hat: TikTok-Nachricht, WhatsApp oder E-Mail.",
            approval: "Bei Aktionen, die eine Freigabe brauchen, auf eine Person warten und das nie umgehen.",
            handoff: "Den Fall an eine Person übergeben, wenn sie nicht sicher entscheiden kann.",
            optOut:
              "Einen Creator markieren, der klar keine Kampagneneinladungen mehr möchte, damit Kampagnen ihn nicht mehr kontaktieren.",
            bd: "Den Vorgaben des BD des Creators folgen statt denen des Shops, wenn der BD eigene hat.",
          },
          yours: {
            tone: "Den Tonfall",
            answers: "Wie auf häufige Situationen geantwortet wird",
            limits: "Was nicht versprochen werden darf",
          },
        },
        approvalHint:
          "Welche Aktionen zuerst eine Person bestätigt, legen Sie unter „Freigaben“ fest. Hier geschrieben ändert es die Freigaberegeln nicht.",
      },
    },
  },
};

const es: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "Se usa para",
      yes: "Se usa para:",
      no: "No se usa para:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Revisión de Samples",
        cardTitle: "Revisión de Samples · Configuración de la cuenta",
        cardHint:
          "La IA juzga las solicitudes de muestra según esto. Las condiciones numéricas claras se convierten en reglas automáticas: si se cumple una, la solicitud se rechaza al instante, sin que la IA ni una persona la vean.",
        editorLabel: "Tus requisitos de revisión",
        shopEditorLabel: "Requisitos de revisión de esta tienda",
        editorPlaceholder:
          "Ejemplo: rechazar al instante si se cumplen dos de estas tres: GMV de 30 días inferior a 50, menos de 2000 seguidores, tasa de cumplimiento de 90 días inferior al 40 %. En las solicitudes con buenos números, comprobar si el creator sale en cámara y suena natural.",
        fieldsHint: "Datos del creator que puede usar una condición: {{fields}}.",
        usedFor: {
          applications: "Cuando un creator solicita una muestra",
          replies: "Responder a los creators (escríbelo en \"Respuestas a creators\")",
          campaigns: "Filtrar creators en una campaña (se define en cada campaña)",
        },
        understood: {
          title: "Así lo ha entendido el sistema",
          updatedAt: "Última actualización {{time}}",
          currencyNote:
            "Los importes se evalúan en la moneda del mercado de cada tienda; por ejemplo, dólares para una tienda de EE. UU. y libras para una del Reino Unido.",
          noFollowingShops:
            "Ninguna tienda sigue ahora la configuración de la cuenta, así que no hay nada que mostrar aquí. Para una tienda con excepción, mira su resultado en su propia configuración.",
          loading: "Cargando…",
          loadFailed: "No se pudo cargar lo que entendió el sistema. Inténtalo de nuevo.",
          refresh: "Actualizar",
          neverCompiled:
            "El sistema aún no ha leído los requisitos de esta tienda. Cuando los guardes, el resultado aparecerá aquí en aproximadamente un minuto.",
          updating:
            "Actualizando. El nuevo resultado aparecerá en aproximadamente un minuto. Lo que ves abajo es el resultado anterior al cambio.",
          failed:
            "La última actualización no se completó. El sistema volverá a intentarlo solo. Hasta que lo logre, siguen vigentes las reglas anteriores.",
          stillUpdating: "La actualización tarda más de lo normal. Pulsa «Actualizar» para volver a comprobar.",
          noRules:
            "No se encontró ninguna condición automática. La IA sigue leyendo tus requisitos al revisar una solicitud.",
          rulesFromReplyText:
            "Estas reglas vienen del texto escrito antes de la separación, en \"Respuestas a creators\" (antes, el prompt de negocio para creators). Al guardar aquí los requisitos, se sustituyen.",
          footnote: "Las reglas automáticas solo rechazan o ignoran solicitudes. Nunca aprueban una.",
          outcome: {
            rejectAuto: "Rechazo automático",
            reject: "Rechazo",
            ignoreAuto: "Ignorar automáticamente",
            ignore: "Ignorar",
            approve: "Aprobación",
            agent: "Se deja a la IA",
          },
          status: {
            applied: "En vigor · ni la IA ni una persona la revisan",
            adviceOnly: "Solo orientación para la IA (esta cuenta no ha activado el rechazo automático)",
            approveAdvice: "Solo orientación para la IA; nunca aprueba automáticamente",
            agentAdvice: "Orientación para la IA; nunca se ejecuta automáticamente",
          },
          unsupportedTitle: "Condiciones que no se pueden comprobar",
          unsupportedBadge: "No interviene en ninguna decisión",
          unsupportedBody:
            "\"{{label}}\": la plataforma no ofrece este dato. Reescríbelo con los datos indicados arriba.",
          softTitle: "Se deja a la IA",
          softBadge: "Nunca se ejecuta automáticamente",
          fields: {
            FOLLOWER_COUNT: "Número de seguidores",
            GMV_30D: "GMV de 30 días",
            CONTENT_COUNT_30D: "Contenidos publicados en 30 días",
            FULFILLMENT_RATE_90D: "Tasa de cumplimiento de 90 días",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "Reproducciones de vídeos con venta en 30 días (mediana)",
            UNITS_SOLD: "Unidades vendidas",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Reproducciones medias de vídeos con venta",
          },
          condition: {
            GTE: "{{field}} es al menos {{value}}",
            GT: "{{field}} supera {{value}}",
            LTE: "{{field}} es como máximo {{value}}",
            LT: "{{field}} es inferior a {{value}}",
            EQ: "{{field}} es {{value}}",
            emptyMatches: "{{condition}} (también si no hay dato)",
          },
          group: {
            atLeast: "Se cumplen al menos {{count}} de estas {{total}}: {{items}}",
            allOf: "Se cumplen todas estas: {{items}}",
            anyOf: "Se cumple al menos una de estas: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "\"{{label}}\" (la plataforma no ofrece este dato)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Ejemplo: tono cercano y amable. Cuando un creator envía el código de anuncio de un vídeo, primero agradecer, decir que un compañero de publicidad se encargará y preguntar por su próximo vídeo. No prometer comisión extra.",
        usedFor: {
          replies: "Cuando la IA responde a los mensajes de los creators",
          sampleReview: "Revisión de Samples (escríbelo en \"Revisión de Samples\")",
          campaignInvitations: "El mensaje de invitación de una campaña (se escribe en cada campaña)",
        },
        platformNote: {
          title: "Lo que la plataforma ya cubre y no tienes que escribir",
          coveredTitle: "La plataforma ya exige a la IA:",
          yoursTitle: "Solo tienes que escribir:",
          covered: {
            channel: "Responder por el canal en el que el creator escribió por última vez: mensaje de TikTok, WhatsApp o correo.",
            approval: "Esperar a una persona en toda acción que necesite aprobación, y no saltársela nunca.",
            handoff: "Pasar el caso a una persona cuando no pueda decidir con seguridad.",
            optOut:
              "Marcar al creator que pide claramente no recibir invitaciones de campaña, para que las campañas dejen de contactarlo.",
            bd: "Seguir las indicaciones del BD del creator por encima de las de la tienda cuando el BD tiene las suyas.",
          },
          yours: {
            tone: "El tono de voz",
            answers: "Cómo responder a las situaciones habituales",
            limits: "Lo que no puede prometer",
          },
        },
        approvalHint:
          "Para decidir qué acciones confirma primero una persona, ajústalo en \"Aprobaciones\". Escribirlo aquí no cambia las reglas de aprobación.",
      },
    },
  },
};

const fr: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "Utilisé pour",
      yes: "Utilisé pour :",
      no: "Non utilisé pour :",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Validation des Samples",
        cardTitle: "Validation des Samples · Paramètre du compte",
        cardHint:
          "L'IA juge les demandes d'échantillon d'après ce texte. Les conditions chiffrées claires deviennent des règles automatiques : si une règle correspond, la demande est refusée aussitôt, sans que l'IA ni une personne la revoie.",
        editorLabel: "Vos exigences de validation",
        shopEditorLabel: "Exigences de validation de cette boutique",
        editorPlaceholder:
          "Exemple : refuser aussitôt si deux de ces trois conditions sont remplies : GMV sur 30 jours inférieur à 50, moins de 2 000 abonnés, taux d'exécution sur 90 jours inférieur à 40 %. Pour les demandes aux bons chiffres, vérifier si le créateur apparaît à l'écran et parle naturellement.",
        fieldsHint: "Données du créateur utilisables dans une condition : {{fields}}.",
        usedFor: {
          applications: "Quand un créateur demande un échantillon",
          replies: "Répondre aux créateurs (à écrire dans « Réponses aux créateurs »)",
          campaigns: "Filtrer les créateurs d'une campagne (à définir dans chaque campagne)",
        },
        understood: {
          title: "Ce que le système a compris",
          updatedAt: "Dernière mise à jour {{time}}",
          currencyNote:
            "Les montants sont évalués dans la devise du marché de chaque boutique, par exemple en dollars pour une boutique américaine et en livres pour une boutique britannique.",
          noFollowingShops:
            "Aucune boutique ne suit le paramètre du compte pour le moment, il n'y a donc rien à afficher ici. Pour une boutique avec exception, voyez son résultat dans son propre paramètre.",
          loading: "Chargement…",
          loadFailed: "Impossible de charger ce que le système a compris. Réessayez.",
          refresh: "Actualiser",
          neverCompiled:
            "Le système n'a pas encore lu les exigences de cette boutique. Une fois enregistrées, le résultat s'affiche ici en environ une minute.",
          updating:
            "Mise à jour en cours. Le nouveau résultat s'affiche dans environ une minute. Ci-dessous, le résultat d'avant votre modification.",
          failed:
            "La dernière mise à jour n'a pas abouti. Le système réessaie de lui-même. D'ici là, les règles précédentes restent en vigueur.",
          stillUpdating: "La mise à jour prend plus de temps que d'habitude. Cliquez sur « Actualiser » pour revérifier.",
          noRules:
            "Aucune condition automatique n'a été trouvée. L'IA lit quand même vos exigences quand elle examine une demande.",
          rulesFromReplyText:
            "Ces règles viennent du texte écrit avant la séparation, dans « Réponses aux créateurs » (l'ancien prompt métier créateurs). Enregistrer des exigences ici les remplace.",
          footnote: "Les règles automatiques ne font que refuser ou ignorer des demandes. Elles n'en acceptent jamais.",
          outcome: {
            rejectAuto: "Refus automatique",
            reject: "Refus",
            ignoreAuto: "Ignorer automatiquement",
            ignore: "Ignorer",
            approve: "Acceptation",
            agent: "Laissé à l'IA",
          },
          status: {
            applied: "En vigueur · ni l'IA ni une personne ne la revoit",
            adviceOnly: "Simple conseil pour l'IA (ce compte n'a pas activé le refus automatique)",
            approveAdvice: "Simple conseil pour l'IA ; n'accepte jamais automatiquement",
            agentAdvice: "Conseil pour l'IA ; ne s'exécute jamais automatiquement",
          },
          unsupportedTitle: "Conditions impossibles à vérifier",
          unsupportedBadge: "N'intervient dans aucune décision",
          unsupportedBody:
            "« {{label}} » : la plateforme ne fournit pas cette donnée. Reformulez-la avec les données indiquées plus haut.",
          softTitle: "Laissé à l'IA",
          softBadge: "Ne s'exécute jamais automatiquement",
          fields: {
            FOLLOWER_COUNT: "Nombre d'abonnés",
            GMV_30D: "GMV sur 30 jours",
            CONTENT_COUNT_30D: "Contenus publiés sur 30 jours",
            FULFILLMENT_RATE_90D: "Taux d'exécution sur 90 jours",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "Vues des vidéos shopping sur 30 jours (médiane)",
            UNITS_SOLD: "Unités vendues",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Vues moyennes des vidéos shopping",
          },
          condition: {
            GTE: "{{field}} est d'au moins {{value}}",
            GT: "{{field}} dépasse {{value}}",
            LTE: "{{field}} est d'au plus {{value}}",
            LT: "{{field}} est inférieur à {{value}}",
            EQ: "{{field}} est égal à {{value}}",
            emptyMatches: "{{condition}} (y compris sans donnée)",
          },
          group: {
            atLeast: "Au moins {{count}} de ces {{total}} conditions sont remplies : {{items}}",
            allOf: "Toutes ces conditions sont remplies : {{items}}",
            anyOf: "Au moins une de ces conditions est remplie : {{items}}",
            nested: "({{text}})",
          },
          unsupported: "« {{label}} » (la plateforme ne fournit pas cette donnée)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Exemple : ton décontracté et chaleureux. Quand un créateur envoie le code publicitaire d'une vidéo, remercier d'abord, dire qu'un collègue des publicités prend le relais, puis demander quelle sera sa prochaine vidéo. Ne jamais promettre de commission supplémentaire.",
        usedFor: {
          replies: "Quand l'IA répond aux messages des créateurs",
          sampleReview: "Validation des Samples (à écrire dans « Validation des Samples »)",
          campaignInvitations: "Le message d'invitation d'une campagne (à écrire dans chaque campagne)",
        },
        platformNote: {
          title: "Ce que la plateforme impose déjà, inutile de l'écrire",
          coveredTitle: "La plateforme exige déjà de l'IA :",
          yoursTitle: "Vous n'avez qu'à écrire :",
          covered: {
            channel: "Répondre sur le canal où le créateur a écrit en dernier : message TikTok, WhatsApp ou e-mail.",
            approval: "Attendre une personne pour toute action soumise à approbation, sans jamais la contourner.",
            handoff: "Passer le dossier à une personne quand elle ne peut pas trancher en toute sécurité.",
            optOut:
              "Marquer un créateur qui demande clairement à ne plus recevoir d'invitations de campagne, pour que les campagnes ne le contactent plus.",
            bd: "Suivre les consignes du BD du créateur plutôt que celles de la boutique quand le BD a les siennes.",
          },
          yours: {
            tone: "Le ton",
            answers: "Comment répondre aux situations courantes",
            limits: "Ce qu'elle ne doit pas promettre",
          },
        },
        approvalHint:
          "Pour choisir les actions qu'une personne confirme d'abord, passez par « Approbations ». L'écrire ici ne change pas les règles d'approbation.",
      },
    },
  },
};

const id: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "Dipakai untuk",
      yes: "Dipakai untuk:",
      no: "Tidak dipakai untuk:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Peninjauan Sample",
        cardTitle: "Peninjauan Sample · Pengaturan akun",
        cardHint:
          "AI menilai permintaan sampel berdasarkan ini. Syarat angka yang jelas menjadi aturan otomatis: begitu cocok, permintaan langsung ditolak tanpa dilihat lagi oleh AI atau orang.",
        editorLabel: "Syarat peninjauan Anda",
        shopEditorLabel: "Syarat peninjauan toko ini",
        editorPlaceholder:
          "Contoh: langsung tolak jika dua dari tiga syarat ini terpenuhi: GMV 30 hari di bawah 50, pengikut kurang dari 2.000, tingkat pemenuhan 90 hari di bawah 40%. Untuk permintaan dengan angka bagus, periksa apakah kreator tampil di kamera dan terdengar natural.",
        fieldsHint: "Data kreator yang bisa dipakai untuk syarat: {{fields}}.",
        usedFor: {
          applications: "Saat kreator mengajukan sampel",
          replies: "Membalas kreator (tulis di \"Balasan ke kreator\")",
          campaigns: "Menyaring kreator di kampanye (diatur di setiap kampanye)",
        },
        understood: {
          title: "Begini pemahaman sistem",
          updatedAt: "Terakhir diperbarui {{time}}",
          currencyNote:
            "Jumlah uang dinilai dalam mata uang pasar tiap toko, misalnya dolar AS untuk toko AS dan pound untuk toko Inggris.",
          noFollowingShops:
            "Saat ini tidak ada toko yang mengikuti pengaturan akun, jadi tidak ada yang bisa ditampilkan di sini. Untuk toko dengan pengecualian, lihat hasilnya di pengaturan toko itu sendiri.",
          loading: "Memuat…",
          loadFailed: "Pemahaman sistem tidak bisa dimuat. Coba lagi.",
          refresh: "Segarkan",
          neverCompiled:
            "Sistem belum membaca syarat toko ini. Setelah Anda menyimpannya, hasilnya muncul di sini dalam sekitar satu menit.",
          updating:
            "Sedang diperbarui. Hasil baru muncul dalam sekitar satu menit. Yang terlihat di bawah adalah hasil sebelum perubahan Anda.",
          failed:
            "Pembaruan terakhir gagal. Sistem akan mencoba lagi sendiri. Sampai berhasil, aturan sebelumnya tetap berlaku.",
          stillUpdating: "Pembaruan lebih lama dari biasanya. Tekan Segarkan untuk memeriksa lagi.",
          noRules:
            "Tidak ditemukan syarat otomatis. AI tetap membaca syarat Anda saat meninjau permintaan.",
          rulesFromReplyText:
            "Aturan ini berasal dari teks yang ditulis sebelum pemisahan, di \"Balasan ke kreator\" (dulu prompt bisnis kreator). Menyimpan syarat di sini akan menggantikannya.",
          footnote: "Aturan otomatis hanya menolak atau mengabaikan permintaan. Aturan ini tidak pernah menyetujui.",
          outcome: {
            rejectAuto: "Tolak otomatis",
            reject: "Tolak",
            ignoreAuto: "Abaikan otomatis",
            ignore: "Abaikan",
            approve: "Setujui",
            agent: "Diserahkan ke AI",
          },
          status: {
            applied: "Berlaku · tidak dilihat AI maupun orang",
            adviceOnly: "Hanya acuan untuk AI (akun ini belum mengaktifkan penolakan otomatis)",
            approveAdvice: "Hanya acuan untuk AI; tidak pernah menyetujui otomatis",
            agentAdvice: "Acuan untuk AI; tidak pernah dijalankan otomatis",
          },
          unsupportedTitle: "Syarat yang tidak bisa diperiksa",
          unsupportedBadge: "Tidak ikut menentukan keputusan",
          unsupportedBody:
            "\"{{label}}\": platform tidak menyediakan data ini. Tulis ulang dengan data yang tercantum di atas.",
          softTitle: "Diserahkan ke AI",
          softBadge: "Tidak pernah dijalankan otomatis",
          fields: {
            FOLLOWER_COUNT: "Jumlah pengikut",
            GMV_30D: "GMV 30 hari",
            CONTENT_COUNT_30D: "Konten yang dipublikasikan dalam 30 hari",
            FULFILLMENT_RATE_90D: "Tingkat pemenuhan 90 hari",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "Tayangan video belanja 30 hari (median)",
            UNITS_SOLD: "Unit terjual",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Rata-rata tayangan video belanja",
          },
          condition: {
            GTE: "{{field}} minimal {{value}}",
            GT: "{{field}} lebih dari {{value}}",
            LTE: "{{field}} paling banyak {{value}}",
            LT: "{{field}} kurang dari {{value}}",
            EQ: "{{field}} sama dengan {{value}}",
            emptyMatches: "{{condition}} (data kosong juga dihitung)",
          },
          group: {
            atLeast: "Minimal {{count}} dari {{total}} syarat ini terpenuhi: {{items}}",
            allOf: "Semua syarat ini terpenuhi: {{items}}",
            anyOf: "Salah satu syarat ini terpenuhi: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "\"{{label}}\" (platform tidak menyediakan data ini)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Contoh: santai dan ramah. Saat kreator mengirim kode iklan sebuah video, ucapkan terima kasih dulu, katakan bahwa rekan yang menangani iklan akan melanjutkan, lalu tanyakan rencana video berikutnya. Jangan menjanjikan komisi tambahan.",
        usedFor: {
          replies: "Saat AI membalas pesan kreator",
          sampleReview: "Peninjauan Sample (tulis di \"Peninjauan Sample\")",
          campaignInvitations: "Pesan undangan kampanye (ditulis di setiap kampanye)",
        },
        platformNote: {
          title: "Yang sudah diatur platform, tidak perlu Anda tulis lagi",
          coveredTitle: "Platform sudah mewajibkan AI untuk:",
          yoursTitle: "Anda cukup menulis:",
          covered: {
            channel: "Membalas lewat saluran yang terakhir dipakai kreator menulis: pesan TikTok, WhatsApp, atau email.",
            approval: "Menunggu orang untuk tindakan yang perlu persetujuan, dan tidak pernah melewatinya.",
            handoff: "Menyerahkan kasus ke orang bila tidak bisa memutuskan dengan aman.",
            optOut:
              "Menandai kreator yang jelas tidak mau lagi menerima undangan kampanye, agar kampanye berhenti menghubunginya.",
            bd: "Mengikuti arahan BD kreator dibanding arahan toko bila BD punya arahan sendiri.",
          },
          yours: {
            tone: "Gaya bicara",
            answers: "Cara menjawab situasi yang umum",
            limits: "Hal yang tidak boleh dijanjikan",
          },
        },
        approvalHint:
          "Untuk menentukan tindakan mana yang dikonfirmasi orang lebih dulu, atur di \"Persetujuan\". Menulisnya di sini tidak mengubah aturan persetujuan.",
      },
    },
  },
};

const it: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "Usato per",
      yes: "Usato per:",
      no: "Non usato per:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "Revisione dei Sample",
        cardTitle: "Revisione dei Sample · Impostazione dell'account",
        cardHint:
          "L'IA valuta le richieste di campione in base a questo. Le condizioni numeriche chiare diventano regole automatiche: se una corrisponde, la richiesta viene rifiutata subito, senza che IA o persone la riesaminino.",
        editorLabel: "I tuoi requisiti di revisione",
        shopEditorLabel: "Requisiti di revisione di questo negozio",
        editorPlaceholder:
          "Esempio: rifiuta subito se due di queste tre condizioni sono vere: GMV a 30 giorni sotto 50, meno di 2.000 follower, tasso di evasione a 90 giorni sotto il 40%. Per le richieste con buoni numeri, controlla se il creator compare in video e suona naturale.",
        fieldsHint: "Dati del creator che una condizione può usare: {{fields}}.",
        usedFor: {
          applications: "Quando un creator richiede un campione",
          replies: "Rispondere ai creator (scrivilo in \"Risposte ai creator\")",
          campaigns: "Selezionare i creator in una campagna (si imposta in ogni campagna)",
        },
        understood: {
          title: "Come l'ha capito il sistema",
          updatedAt: "Ultimo aggiornamento {{time}}",
          currencyNote:
            "Gli importi sono valutati nella valuta del mercato di ciascun negozio, ad esempio dollari per un negozio USA e sterline per un negozio UK.",
          noFollowingShops:
            "Al momento nessun negozio segue l'impostazione dell'account, quindi qui non c'è nulla da mostrare. Per un negozio con eccezione, vedi il risultato nella sua impostazione.",
          loading: "Caricamento…",
          loadFailed: "Impossibile caricare ciò che il sistema ha capito. Riprova.",
          refresh: "Aggiorna",
          neverCompiled:
            "Il sistema non ha ancora letto i requisiti di questo negozio. Dopo averli salvati, il risultato compare qui entro circa un minuto.",
          updating:
            "Aggiornamento in corso. Il nuovo risultato compare tra circa un minuto. Quello che vedi sotto è il risultato precedente alla modifica.",
          failed:
            "L'ultimo aggiornamento non è riuscito. Il sistema riprova da solo. Finché non riesce, restano in vigore le regole precedenti.",
          stillUpdating: "L'aggiornamento sta richiedendo più del solito. Premi Aggiorna per ricontrollare.",
          noRules:
            "Non è stata trovata nessuna condizione automatica. L'IA legge comunque i tuoi requisiti quando esamina una richiesta.",
          rulesFromReplyText:
            "Queste regole derivano dal testo scritto prima della separazione, in \"Risposte ai creator\" (l'ex prompt aziendale per i creator). Salvando qui i requisiti, vengono sostituite.",
          footnote: "Le regole automatiche possono solo rifiutare o ignorare le richieste. Non ne approvano mai una.",
          outcome: {
            rejectAuto: "Rifiuto automatico",
            reject: "Rifiuto",
            ignoreAuto: "Ignora automaticamente",
            ignore: "Ignora",
            approve: "Approvazione",
            agent: "Lasciato all'IA",
          },
          status: {
            applied: "In vigore · né l'IA né una persona la rivede",
            adviceOnly: "Solo indicazione per l'IA (questo account non ha attivato il rifiuto automatico)",
            approveAdvice: "Solo indicazione per l'IA; non approva mai automaticamente",
            agentAdvice: "Indicazione per l'IA; non viene mai eseguita automaticamente",
          },
          unsupportedTitle: "Condizioni che non si possono verificare",
          unsupportedBadge: "Non entra in nessuna decisione",
          unsupportedBody:
            "\"{{label}}\": la piattaforma non fornisce questo dato. Riscrivila con i dati elencati sopra.",
          softTitle: "Lasciato all'IA",
          softBadge: "Non viene mai eseguito automaticamente",
          fields: {
            FOLLOWER_COUNT: "Numero di follower",
            GMV_30D: "GMV a 30 giorni",
            CONTENT_COUNT_30D: "Contenuti pubblicati in 30 giorni",
            FULFILLMENT_RATE_90D: "Tasso di evasione a 90 giorni",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "Visualizzazioni dei video shopping in 30 giorni (mediana)",
            UNITS_SOLD: "Unità vendute",
            AVG_SHOPPABLE_VIDEO_VIEWS: "Visualizzazioni medie dei video shopping",
          },
          condition: {
            GTE: "{{field}} è almeno {{value}}",
            GT: "{{field}} supera {{value}}",
            LTE: "{{field}} è al massimo {{value}}",
            LT: "{{field}} è inferiore a {{value}}",
            EQ: "{{field}} è {{value}}",
            emptyMatches: "{{condition}} (vale anche se manca il dato)",
          },
          group: {
            atLeast: "Almeno {{count}} di queste {{total}} sono vere: {{items}}",
            allOf: "Tutte queste sono vere: {{items}}",
            anyOf: "Almeno una di queste è vera: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "\"{{label}}\" (la piattaforma non fornisce questo dato)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "Esempio: tono colloquiale e cordiale. Quando un creator invia il codice pubblicitario di un video, ringrazia prima, di' che se ne occuperà un collega delle inserzioni e chiedi del prossimo video. Non promettere commissioni extra.",
        usedFor: {
          replies: "Quando l'IA risponde ai messaggi dei creator",
          sampleReview: "Revisione dei Sample (scrivilo in \"Revisione dei Sample\")",
          campaignInvitations: "Il messaggio d'invito di una campagna (si scrive in ogni campagna)",
        },
        platformNote: {
          title: "Cosa la piattaforma prevede già, quindi non devi scriverlo",
          coveredTitle: "La piattaforma richiede già all'IA di:",
          yoursTitle: "Devi scrivere solo:",
          covered: {
            channel: "Rispondere sul canale in cui il creator ha scritto per ultimo: messaggio TikTok, WhatsApp o e-mail.",
            approval: "Aspettare una persona per ogni azione che richiede approvazione, senza mai aggirarla.",
            handoff: "Passare il caso a una persona quando non può decidere in sicurezza.",
            optOut:
              "Contrassegnare un creator che chiede chiaramente di non ricevere inviti di campagna, così le campagne smettono di contattarlo.",
            bd: "Seguire le indicazioni del BD del creator prima di quelle del negozio, quando il BD ne ha di proprie.",
          },
          yours: {
            tone: "Il tono di voce",
            answers: "Come rispondere alle situazioni più comuni",
            limits: "Cosa non deve promettere",
          },
        },
        approvalHint:
          "Per decidere quali azioni conferma prima una persona, imposta in \"Approvazioni\". Scriverlo qui non cambia le regole di approvazione.",
      },
    },
  },
};

const th: SampleReviewInstructionsTranslations = {
  shopSettings: {
    usedFor: {
      title: "ใช้กับ",
      yes: "ใช้กับ:",
      no: "ไม่ใช้กับ:",
    },
    groups: {
      affiliateSampleReviewInstructions: {
        title: "ตรวจสอบตัวอย่าง",
        cardTitle: "ตรวจสอบตัวอย่าง · การตั้งค่าบัญชี",
        cardHint:
          "AI ใช้ข้อความนี้ตัดสินคำขอตัวอย่าง เงื่อนไขที่เป็นตัวเลขชัดเจนจะกลายเป็นกฎอัตโนมัติ ถ้าตรงเงื่อนไขจะปฏิเสธทันที โดยไม่ต้องให้ AI หรือคนดูอีก",
        editorLabel: "ข้อกำหนดการตรวจสอบของคุณ",
        shopEditorLabel: "ข้อกำหนดการตรวจสอบของร้านนี้",
        editorPlaceholder:
          "ตัวอย่าง: ปฏิเสธทันทีเมื่อตรงสองในสามข้อนี้ GMV 30 วันต่ำกว่า 50, ผู้ติดตามน้อยกว่า 2,000, อัตราการส่งมอบ 90 วันต่ำกว่า 40% ส่วนคำขอที่ตัวเลขดี ให้ดูว่าครีเอเตอร์ขึ้นกล้องและพูดเป็นธรรมชาติหรือไม่",
        fieldsHint: "ข้อมูลครีเอเตอร์ที่ใช้เขียนเงื่อนไขได้: {{fields}}",
        usedFor: {
          applications: "เมื่อครีเอเตอร์ขอตัวอย่าง",
          replies: "ตอบกลับครีเอเตอร์ (เขียนใน \"ตอบกลับครีเอเตอร์\")",
          campaigns: "คัดกรองครีเอเตอร์ในแคมเปญ (ตั้งในแต่ละแคมเปญ)",
        },
        understood: {
          title: "ระบบเข้าใจแบบนี้",
          updatedAt: "อัปเดตล่าสุด {{time}}",
          currencyNote:
            "จำนวนเงินจะพิจารณาตามสกุลเงินของตลาดที่ร้านอยู่ เช่น ดอลลาร์สหรัฐสำหรับร้านในสหรัฐฯ และปอนด์สำหรับร้านในสหราชอาณาจักร",
          noFollowingShops:
            "ตอนนี้ไม่มีร้านที่ใช้ตามการตั้งค่าบัญชี จึงไม่มีอะไรให้แสดงที่นี่ ร้านที่มีข้อยกเว้นให้ดูผลในการตั้งค่าของร้านนั้นเอง",
          loading: "กำลังโหลด…",
          loadFailed: "โหลดสิ่งที่ระบบเข้าใจไม่ได้ ลองอีกครั้ง",
          refresh: "รีเฟรช",
          neverCompiled:
            "ระบบยังไม่ได้อ่านข้อกำหนดของร้านนี้ เมื่อบันทึกแล้ว ผลจะแสดงที่นี่ภายในประมาณหนึ่งนาที",
          updating:
            "กำลังอัปเดต ผลใหม่จะแสดงในประมาณหนึ่งนาที สิ่งที่เห็นด้านล่างคือผลก่อนที่คุณจะแก้ไข",
          failed:
            "การอัปเดตครั้งล่าสุดไม่สำเร็จ ระบบจะลองใหม่เอง จนกว่าจะสำเร็จ กฎเดิมยังคงมีผลอยู่",
          stillUpdating: "การอัปเดตใช้เวลานานกว่าปกติ กดรีเฟรชเพื่อตรวจอีกครั้ง",
          noRules: "ไม่พบเงื่อนไขอัตโนมัติ AI ยังคงอ่านข้อกำหนดของคุณเมื่อตรวจคำขอ",
          rulesFromReplyText:
            "กฎเหล่านี้มาจากข้อความที่เขียนไว้ก่อนแยกส่วน ใน \"ตอบกลับครีเอเตอร์\" (เดิมคือพรอมต์ธุรกิจสำหรับครีเอเตอร์) การบันทึกข้อกำหนดที่นี่จะแทนที่กฎเหล่านี้",
          footnote: "กฎอัตโนมัติทำได้แค่ปฏิเสธหรือไม่สนใจคำขอ และจะไม่อนุมัติเอง",
          outcome: {
            rejectAuto: "ปฏิเสธอัตโนมัติ",
            reject: "ปฏิเสธ",
            ignoreAuto: "ไม่สนใจอัตโนมัติ",
            ignore: "ไม่สนใจ",
            approve: "อนุมัติ",
            agent: "ให้ AI ตัดสิน",
          },
          status: {
            applied: "มีผลแล้ว · ไม่ผ่าน AI และไม่ต้องให้คนดู",
            adviceOnly: "ใช้เป็นข้อมูลให้ AI เท่านั้น (บัญชีนี้ยังไม่ได้เปิดการปฏิเสธอัตโนมัติ)",
            approveAdvice: "ใช้เป็นข้อมูลให้ AI เท่านั้น ไม่อนุมัติอัตโนมัติ",
            agentAdvice: "ใช้เป็นข้อมูลให้ AI ไม่ทำงานอัตโนมัติ",
          },
          unsupportedTitle: "เงื่อนไขที่ตรวจสอบไม่ได้",
          unsupportedBadge: "ไม่ใช้ในการตัดสิน",
          unsupportedBody:
            "\"{{label}}\": แพลตฟอร์มไม่มีข้อมูลนี้ ลองเขียนใหม่โดยใช้ข้อมูลที่แสดงไว้ด้านบน",
          softTitle: "ให้ AI ใช้อ้างอิง",
          softBadge: "ไม่ทำงานอัตโนมัติ",
          fields: {
            FOLLOWER_COUNT: "จำนวนผู้ติดตาม",
            GMV_30D: "GMV 30 วัน",
            CONTENT_COUNT_30D: "จำนวนคอนเทนต์ที่เผยแพร่ใน 30 วัน",
            FULFILLMENT_RATE_90D: "อัตราการส่งมอบ 90 วัน",
            MEDIAN_SHOPPABLE_VIDEO_VIEWS_30D: "ยอดชมวิดีโอขายสินค้า 30 วัน (ค่ามัธยฐาน)",
            UNITS_SOLD: "จำนวนที่ขายได้ (ชิ้น)",
            AVG_SHOPPABLE_VIDEO_VIEWS: "ยอดชมเฉลี่ยของวิดีโอขายสินค้า",
          },
          condition: {
            GTE: "{{field}} อย่างน้อย {{value}}",
            GT: "{{field}} มากกว่า {{value}}",
            LTE: "{{field}} ไม่เกิน {{value}}",
            LT: "{{field}} น้อยกว่า {{value}}",
            EQ: "{{field}} เท่ากับ {{value}}",
            emptyMatches: "{{condition}} (ไม่มีข้อมูลก็นับ)",
          },
          group: {
            atLeast: "ตรงอย่างน้อย {{count}} ข้อจาก {{total}} ข้อนี้: {{items}}",
            allOf: "ตรงทุกข้อนี้: {{items}}",
            anyOf: "ตรงข้อใดข้อหนึ่งนี้: {{items}}",
            nested: "({{text}})",
          },
          unsupported: "\"{{label}}\" (แพลตฟอร์มไม่มีข้อมูลนี้)",
        },
      },
      affiliateBusinessPrompt: {
        editorPlaceholder:
          "ตัวอย่าง: พูดเป็นกันเองและเป็นมิตร เมื่อครีเอเตอร์ส่งรหัสโฆษณาของวิดีโอมา ให้ขอบคุณก่อน บอกว่าจะส่งต่อให้เพื่อนร่วมงานที่ดูแลโฆษณา แล้วถามถึงแผนวิดีโอถัดไป ไม่สัญญาค่าคอมมิชชันเพิ่ม",
        usedFor: {
          replies: "เมื่อ AI ตอบข้อความครีเอเตอร์",
          sampleReview: "ตรวจสอบตัวอย่าง (เขียนใน \"ตรวจสอบตัวอย่าง\")",
          campaignInvitations: "ข้อความเชิญของแคมเปญ (เขียนในแต่ละแคมเปญ)",
        },
        platformNote: {
          title: "สิ่งที่แพลตฟอร์มกำหนดไว้แล้ว ไม่ต้องเขียนอีก",
          coveredTitle: "แพลตฟอร์มกำหนดให้ AI ทำสิ่งต่อไปนี้อยู่แล้ว:",
          yoursTitle: "คุณเขียนเฉพาะ:",
          covered: {
            channel: "ตอบในช่องทางที่ครีเอเตอร์ส่งข้อความมาล่าสุด: ข้อความ TikTok, WhatsApp หรืออีเมล",
            approval: "การกระทำที่ต้องอนุมัติ ต้องรอคนยืนยันก่อน และจะไม่ข้ามขั้นตอนนี้",
            handoff: "ส่งเรื่องให้คนจัดการเมื่อตัดสินใจอย่างปลอดภัยไม่ได้",
            optOut:
              "ทำเครื่องหมายครีเอเตอร์ที่บอกชัดเจนว่าไม่ต้องการรับคำเชิญแคมเปญ เพื่อให้แคมเปญไม่ติดต่ออีก",
            bd: "เมื่อ BD ของครีเอเตอร์มีคำแนะนำของตัวเอง ให้ทำตาม BD ก่อนคำแนะนำของร้าน",
          },
          yours: {
            tone: "น้ำเสียงในการพูด",
            answers: "วิธีตอบสถานการณ์ที่พบบ่อย",
            limits: "สิ่งที่ห้ามรับปาก",
          },
        },
        approvalHint:
          "ถ้าต้องการกำหนดว่าการกระทำใดต้องให้คนยืนยันก่อน ให้ตั้งใน \"การอนุมัติโดยคน\" การเขียนไว้ที่นี่ไม่ได้เปลี่ยนกฎการอนุมัติ",
      },
    },
  },
};

export const AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS = {
  en,
  zh,
  de,
  es,
  fr,
  id,
  it,
  th,
} as const satisfies Record<SupportedLanguageCode, SampleReviewInstructionsTranslations>;
