import type { SupportedLanguageCode } from "./languages.js";

/**
 * Creator rules page (ADR-139, ADR-140): the Affiliate setting groups a shop may except from the
 * account setting. They join the shared `shopSettings` shell by adding `shopSettings.groups.<id>`
 * (the shell's own wording lives in `shop-setting-translations.ts`). Terms follow the product
 * owner's wording: "account setting" (账号设置), the groups 回复达人 (ADR-143: what was 达人业务提示词),
 * 寄样审核标准, 每日建联上限 and 履约后销量跟进. Each group's `cardHint` is its one-line description.
 * The group 样品审核 (ADR-143) and the notes of 回复达人 are in `affiliate-sample-review-instructions-translations.ts`.
 */
const en = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "AI Affiliate",
        cardTitle: "AI Affiliate · Account setting",
        cardHint: "When on, the AI handles creator business within the scopes ticked below. It never contacts protected creators or creators assigned to a Creator Manager.",
        editorLabel: "AI Affiliate",
        editorNote: "Turning this on or off changes nothing else: creator data keeps syncing, the workbench stays available, and your team can handle anything manually. Campaign outreach doesn't depend on this switch.",
        scopeSeparator: ", ",
        describeSome: "On · {{scopes}}",
        describeDirectSend: "{{base}} · video reminders sent directly",
        allOff: "Tick at least one. To stop the AI handling creator business, turn off AI Affiliate above.",
        channelsNote: "WhatsApp and email aren't tied to a store: as long as one store still has \"Reply to creator messages\" ticked, the AI replies to creators on those two channels.",
        scopes: {
          sampleReview: {
            label: "Review sample applications",
            description: "The AI approves or rejects sample applications by your sample review standard. When unticked, applications wait in the workbench for a person.",
            short: "sample review",
          },
          creatorReply: {
            label: "Reply to creator messages",
            description: "The AI replies to creators who message you on TikTok, WhatsApp or email. When unticked, messages wait in the workbench for a person to reply.",
            short: "replies",
          },
          proactiveFollowUp: {
            label: "Follow up proactively",
            description: "When a creator hasn't written, the AI nudges for videos and follows up on samples by your rules. When unticked, the AI never messages first.",
            short: "follow-ups",
          },
        },
        directSend: {
          label: "Send video reminders without review",
          description: "When on, if a creator still hasn't posted a video 3, 7 and 12 days after receiving a sample, the AI writes the reminder and sends it directly. These reminders don't go to review, and the approval rule for sending messages doesn't apply to them. Other messages still follow your approval rules.",
          confirm: {
            title: "Let the AI send video reminders directly?",
            message: "Once confirmed, for creators in these stores who received a sample but haven't posted a video, the AI writes a reminder on day 3, 7 and 12 and sends it directly, with no review.",
            messageCount_one: "Once confirmed, for creators in {{count}} store who received a sample but haven't posted a video, the AI writes a reminder on day 3, 7 and 12 and sends it directly, with no review.",
            messageCount_other: "Once confirmed, for creators in these {{count}} stores who received a sample but haven't posted a video, the AI writes a reminder on day 3, 7 and 12 and sends it directly, with no review.",
            messageShop: "Once confirmed, for creators in this store who received a sample but haven't posted a video, the AI writes a reminder on day 3, 7 and 12 and sends it directly, with no review.",
            pace: "Reminders already due will go out over the next few hours.",
            note: "Replies to creators and sample reviews still follow your approval rules. The AI never contacts protected creators or creators assigned to a Creator Manager. If a creator still has an AI action waiting for review, the reminder waits until it's handled.",
            confirm: "Confirm",
          },
        },
        scopeOff: {
          titleMany: "Stop the AI handling these?",
          confirm: "Confirm",
          unchanged: "Still working as before: {{scopes}}.",
          sampleReview: {
            title: "Stop the AI reviewing sample applications?",
            message: "Once confirmed, the AI stops reviewing sample applications for these stores, and automatic checks against your sample review standard stop too. New applications wait in the workbench under \"Sample requests\" for you to handle. Your sample review standard is kept and applies again once you tick this.",
            messageShop: "Once confirmed, the AI stops reviewing sample applications for this store, and automatic checks against your sample review standard stop too. New applications wait in the workbench under \"Sample requests\" for you to handle. Your sample review standard is kept and applies again once you tick this.",
          },
          creatorReply: {
            title: "Stop the AI replying to creator messages?",
            message: "Once confirmed, the AI stops replying to creators for these stores. New messages wait in the workbench under \"Creator messages\" for you to answer. Once no store has it ticked, the AI also stops asking unknown senders on WhatsApp and email who they are.",
            messageShop: "Once confirmed, the AI stops replying to creators for this store. New messages wait in the workbench under \"Creator messages\" for you to answer. Once no store has it ticked, the AI also stops asking unknown senders on WhatsApp and email who they are.",
          },
          proactiveFollowUp: {
            title: "Stop the AI following up on its own?",
            message: "Once confirmed, the AI no longer messages creators of these stores first when they haven't written.",
            messageShop: "Once confirmed, the AI no longer messages creators of this store first when they haven't written.",
          },
        },
        turnOff: {
          title: "Turn off AI Affiliate?",
          message: "Once it's off, the AI stops replying to creators and reviewing sample applications for these stores. Creator data keeps syncing, the workbench stays available, and campaigns keep running.",
          messageShop: "Once it's off, the AI stops replying to creators and reviewing sample applications for this store. Creator data keeps syncing, the workbench stays available, and campaigns keep running.",
          confirm: "Turn off AI Affiliate",
        },
        turnOn: {
          title: "Turn on AI Affiliate?",
          message: "Once it's on, the AI replies to creator messages, reviews sample applications and follows up on collaborations for these stores, according to your rules. It never contacts creators on the protected list.",
          messageShop: "Once it's on, the AI replies to creator messages, reviews sample applications and follows up on collaborations for this store, according to your rules. It never contacts creators on the protected list.",
          messagePartial: "Once it's on, the AI does only the ticked work for these stores: {{scopes}}. It never contacts creators on the protected list.",
          messagePartialShop: "Once it's on, the AI does only the ticked work for this store: {{scopes}}. It never contacts creators on the protected list.",
          listHint: "Before it starts, check that the protected list includes every creator your Creator Managers are working with.",
          confirm: "Confirm and turn on",
        },
      },
      affiliateBusinessPrompt: {
        title: "Reply to creators",
        cardTitle: "Reply to creators · Account setting",
        cardHint:
          "The tone and standard answers the AI uses when replying to creators. Changes here apply to every store that follows the account setting.",
        editorLabel: "Tone and standard answers",
        shopEditorLabel: "This store's tone and standard answers",
      },
      affiliateDecisionThresholds: {
        title: "Sample review standard",
        cardTitle: "Sample review standard · Account setting",
        cardHint:
          "Sets the minimum expected sales below which a sample isn't recommended. Changes here apply to every store that follows the account setting.",
        editorLabel: "Minimum expected sales (units)",
        editorHint: "When the AI reviews a sample application, any application with expected sales below this number is flagged as not recommended. This is a guideline only and never approves or rejects automatically; if no forecast is available, it has no effect. Campaign screening uses each campaign's own threshold.",
        editorInvalid: "Enter a number of 0 or more.",
      },
      affiliateDailyOutreachLimit: {
        title: "Daily outreach limit",
        cardTitle: "Daily outreach limit · Account setting",
        cardHint:
          "The maximum number of creators each store can contact automatically per day. Changes here apply to every store that follows the account setting.",
        editorLabel: "Daily automatic creator outreach limit",
        editorHint:
          "Maximum creators a store can contact automatically per store-local day. Stores without a custom limit use TikTok Shop's standard daily allowance of 10,000; lower it to pace outreach more gradually.",
        editorInvalid: "Enter a whole number from 1 to 20,000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Post-fulfillment sales follow-up",
        cardTitle: "Post-fulfillment sales follow-up · Account setting",
        cardHint: "Choose when the AI follows up with creators whose videos bring in low orders, and what counts as low. Changes here apply to every store that follows the account setting.",
        editor: {
          enabledLabel: "Follow up with creators who have low orders",
          enabledHint: "On each scheduled day below, if a sample still has fewer orders than your threshold, the AI reviews the conversation and decides whether to follow up. It won't send duplicate reminders while the same sample is actively being discussed.",
          thresholdLabel: "Low-order threshold (fewer than)",
          thresholdHint: "The AI follows up only when attributed orders for this sample are strictly below this number. Orders reflect TikTok Shop attribution and don't prove direct causation.",
          thresholdInvalid: "Enter a whole number of 1 or more.",
          stagesTitle: "Follow-up checkpoints",
          stagesHint: "Set 1 to 3 checkpoints (days after the creator's latest video). Checkpoints must be at least 3 days apart; each stays active for 48 hours, and the sequence ends within 90 days.",
          stageLabel: "Checkpoint {{index}} (days after latest video)",
          addStage: "Add checkpoint",
          removeStage: "Remove checkpoint {{index}}",
          delayInvalid: "Enter a whole number from 1 to 88, with at least 3 days between checkpoints.",
        },
        describe: {
          off: "Off",
          on: "Under {{threshold}} orders · day {{days}}",
        },
      },
    },
  },
};

type AffiliateSettingGroupTranslations = typeof en;

const zh: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "AI 达人",
        cardTitle: "AI 达人 · 账号设置",
        cardHint: "开着时，AI 按下面勾选的范围处理达人业务。受保护的达人和分配给人工 BD 的达人，AI 不会联系。",
        editorLabel: "AI 达人",
        editorNote: "不管开不开：达人数据照常同步，工作台一直可用，人可以随时自己处理；定邀计划的建联不受这个开关影响。",
        scopeSeparator: "、",
        describeSome: "开 · {{scopes}}",
        describeDirectSend: "{{base}} · 催发视频直接发出",
        allOff: "至少勾选一项。不想让 AI 处理达人业务的话，直接关闭上面的 AI 达人。",
        channelsNote: "WhatsApp 和邮件不分店铺：只要还有一家店勾着「回复达人消息」，AI 就会回复这两个渠道里的达人。",
        scopes: {
          sampleReview: {
            label: "审核样品申请",
            description: "AI 按你的审样标准同意或拒绝申样。不勾时，申样留在工作台由人处理。",
            short: "审样",
          },
          creatorReply: {
            label: "回复达人消息",
            description: "AI 回复达人在 TikTok、WhatsApp、邮件里发来的消息。不勾时，消息留在工作台由人回复。",
            short: "回复消息",
          },
          proactiveFollowUp: {
            label: "主动跟进",
            description: "达人没来消息时，AI 按规则催发视频、跟进样品。不勾时，AI 不主动发消息。",
            short: "主动跟进",
          },
        },
        directSend: {
          label: "催发视频不用审核，直接发出",
          description: "开着时，达人收到样品后第 3、7、12 天还没发视频，AI 写好催发消息直接发出。这类消息不进待审核，发消息的审批规则对它不生效。其它消息照常按审批规则。",
          confirm: {
            title: "让 AI 直接发出催发视频的消息？",
            message: "确认后，这些店铺里收到样品、还没发视频的达人，AI 会在第 3、7、12 天写好消息直接发出，不经过审核。",
            messageCount_one: "确认后，这 {{count}} 个店铺里收到样品、还没发视频的达人，AI 会在第 3、7、12 天写好消息直接发出，不经过审核。",
            messageCount_other: "确认后，这 {{count}} 个店铺里收到样品、还没发视频的达人，AI 会在第 3、7、12 天写好消息直接发出，不经过审核。",
            messageShop: "确认后，这家店里收到样品、还没发视频的达人，AI 会在第 3、7、12 天写好消息直接发出，不经过审核。",
            pace: "已经到时间的催发，会在接下来几个小时里陆续发出。",
            note: "回复达人消息和审样照常按审批规则。受保护的达人和分配给人工 BD 的达人，AI 不会联系。达人还有待审核的 AI 操作时，催发等它处理完再发。",
            confirm: "确认",
          },
        },
        scopeOff: {
          titleMany: "不再让 AI 处理这几项？",
          confirm: "确认",
          unchanged: "{{scopes}}照常。",
          sampleReview: {
            title: "不再让 AI 审核样品申请？",
            message: "确认后，AI 不再审核这些店铺的样品申请，按审样标准自动判断也会停下。新的申样留在工作台「待处理申样」，由你处理。你写的审样标准会保留，重新勾选后继续生效。",
            messageShop: "确认后，AI 不再审核这家店铺的样品申请，按审样标准自动判断也会停下。新的申样留在工作台「待处理申样」，由你处理。你写的审样标准会保留，重新勾选后继续生效。",
          },
          creatorReply: {
            title: "不再让 AI 回复达人消息？",
            message: "确认后，AI 不再回复这些店铺的达人消息，新消息留在工作台「待处理消息」，由你回复。所有店铺都不勾时，WhatsApp 和邮件里的陌生人来信，AI 也不再询问对方身份。",
            messageShop: "确认后，AI 不再回复这家店铺的达人消息，新消息留在工作台「待处理消息」，由你回复。所有店铺都不勾时，WhatsApp 和邮件里的陌生人来信，AI 也不再询问对方身份。",
          },
          proactiveFollowUp: {
            title: "不再让 AI 主动跟进？",
            message: "确认后，达人没来消息时，AI 不再主动给这些店铺的达人发消息。",
            messageShop: "确认后，达人没来消息时，AI 不再主动给这家店铺的达人发消息。",
          },
        },
        turnOff: {
          title: "关闭 AI 达人？",
          message: "关闭后，AI 不再回复这些店铺的达人消息，也不再审核样品申请。达人数据照常同步，工作台照常可用，定邀计划照常建联。",
          messageShop: "关闭后，AI 不再回复这家店铺的达人消息，也不再审核样品申请。达人数据照常同步，工作台照常可用，定邀计划照常建联。",
          confirm: "关闭 AI 达人",
        },
        turnOn: {
          title: "打开 AI 达人？",
          message: "打开后，AI 开始回复这些店铺的达人消息、审核样品申请，并按规则跟进合作。保护名单上的达人，AI 不会联系。",
          messageShop: "打开后，AI 开始回复这家店铺的达人消息、审核样品申请，并按规则跟进合作。保护名单上的达人，AI 不会联系。",
          messagePartial: "打开后，AI 只为这些店铺做勾选的事：{{scopes}}。保护名单上的达人，AI 不会联系。",
          messagePartialShop: "打开后，AI 只为这家店铺做勾选的事：{{scopes}}。保护名单上的达人，AI 不会联系。",
          listHint: "开始之前，请看一下保护名单有没有漏掉人工 BD 正在跟进的达人。",
          confirm: "确认并打开",
        },
      },
      affiliateBusinessPrompt: {
        title: "回复达人",
        cardTitle: "回复达人 · 账号设置",
        cardHint:
          "AI 回复达人消息时用的口吻和固定话术。改这里，所有跟随的店铺一起变。",
        editorLabel: "口吻和话术",
        shopEditorLabel: "这家店铺的口吻和话术",
      },
      affiliateDecisionThresholds: {
        title: "寄样审核标准",
        cardTitle: "寄样审核标准 · 账号设置",
        cardHint: "预期销量低于多少不建议寄样。改这里，所有跟随的店铺一起变。",
        editorLabel: "最低预期销量（件）",
        editorHint: "AI 审核样品申请时，预期销量低于这个数的申请会被视为不建议寄样。它只是参考，不会单独决定通过或拒绝；没有销量预测时不起作用。定邀计划的自动筛选用定邀计划自己的阈值，不看这里。",
        editorInvalid: "请输入 0 或更大的数字。",
      },
      affiliateDailyOutreachLimit: {
        title: "每日建联上限",
        cardTitle: "每日建联上限 · 账号设置",
        cardHint: "每个店铺每天最多主动联系多少达人。改这里，所有跟随的店铺一起变。",
        editorLabel: "每日自动联系达人上限",
        editorHint:
          "店铺每个当地日最多自动联系多少位达人。没有设置过的店铺使用 TikTok 标准的每日可触达数量 10,000，可调低以放慢触达节奏。",
        editorInvalid: "每日上限必须是 1–20,000 的整数。",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "履约后销量跟进",
        cardTitle: "履约后销量跟进 · 账号设置",
        cardHint: "达人发布作品后出单少时，AI 在第几天跟进、少于多少单算少。改这里，所有跟随的店铺一起变。",
        editor: {
          enabledLabel: "跟进出单少的达人",
          enabledHint: "到了下面设定的天数，如果这件样品带来的订单还低于门槛，AI 会结合聊天记录决定要不要发消息跟进。正在聊这件样品时不会重复打扰。",
          thresholdLabel: "少于多少单算少",
          thresholdHint: "这件样品带来的订单数少于这个数才跟进。订单数按平台归到这位达人名下的订单统计，不代表一定是寄样带来的。",
          thresholdInvalid: "请输入 1 或更大的整数。",
          stagesTitle: "什么时候检查",
          stagesHint: "达人最近一次发布作品后第几天检查，可以设 1–3 次。相邻两次至少隔 3 天；每次检查 48 小时内有效，全部检查在 90 天内完成。",
          stageLabel: "第 {{index}} 次（作品发布后第几天）",
          addStage: "添加一次检查",
          removeStage: "移除第 {{index}} 次检查",
          delayInvalid: "天数必须是 1–88 的整数，并且后一次要比前一次晚至少 3 天。",
        },
        describe: {
          off: "未启用",
          on: "出单少于 {{threshold}} 单 · 第 {{days}} 天",
        },
      },
    },
  },
};

const de: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "KI für Creator",
        cardTitle: "KI für Creator · Kontoeinstellung",
        cardHint: "Wenn an, bearbeitet die KI das Creator-Geschäft im Umfang der unten angehakten Punkte. Geschützte Creator und Creator, die einem menschlichen BD zugewiesen sind, kontaktiert sie nie.",
        editorLabel: "KI für Creator",
        editorNote: "In jedem Fall: Die Creator-Daten werden weiter synchronisiert, der Arbeitsbereich bleibt verfügbar und Mitarbeitende können alles selbst bearbeiten. Die Kontaktaufnahme der Kampagnen hängt nicht von diesem Schalter ab.",
        scopeSeparator: ", ",
        describeSome: "An · {{scopes}}",
        describeDirectSend: "{{base}} · Video-Erinnerungen direkt gesendet",
        allOff: "Haken Sie mindestens einen Punkt an. Soll die KI das Creator-Geschäft nicht bearbeiten, schalten Sie oben „KI für Creator“ aus.",
        channelsNote: "WhatsApp und E-Mail gehören nicht zu einem Shop: Solange bei einem Shop „Creator-Nachrichten beantworten“ angehakt ist, antwortet die KI Creatorn auf diesen beiden Kanälen.",
        scopes: {
          sampleReview: {
            label: "Musteranfragen prüfen",
            description: "Die KI genehmigt oder lehnt Musteranfragen nach Ihrem Prüfkriterium ab. Ohne Haken bleiben Anfragen im Arbeitsbereich zur Bearbeitung durch Mitarbeitende.",
            short: "Musterprüfung",
          },
          creatorReply: {
            label: "Creator-Nachrichten beantworten",
            description: "Die KI antwortet auf Nachrichten, die Creator über TikTok, WhatsApp oder E-Mail schicken. Ohne Haken bleiben Nachrichten im Arbeitsbereich zur Beantwortung durch Mitarbeitende.",
            short: "Antworten",
          },
          proactiveFollowUp: {
            label: "Von sich aus nachfassen",
            description: "Meldet sich ein Creator nicht, erinnert die KI nach Ihren Regeln an Videos und fasst bei Mustern nach. Ohne Haken schreibt die KI nie von sich aus.",
            short: "Nachfassen",
          },
        },
        directSend: {
          label: "Video-Erinnerungen ohne Prüfung senden",
          description: "Wenn aktiv und ein Creator 3, 7 und 12 Tage nach Erhalt des Samples noch kein Video gepostet hat, schreibt die KI die Erinnerung und sendet sie direkt. Diese Nachrichten kommen nicht zur Prüfung, und die Freigaberegel für das Senden von Nachrichten gilt für sie nicht. Andere Nachrichten folgen weiterhin Ihren Freigaberegeln.",
          confirm: {
            title: "Soll die KI Video-Erinnerungen direkt senden?",
            message: "Nach der Bestätigung schreibt die KI für Creator in diesen Shops, die ein Sample erhalten, aber noch kein Video gepostet haben, an Tag 3, 7 und 12 eine Erinnerung und sendet sie direkt, ohne Prüfung.",
            messageCount_one: "Nach der Bestätigung schreibt die KI für Creator in {{count}} Shop, die ein Sample erhalten, aber noch kein Video gepostet haben, an Tag 3, 7 und 12 eine Erinnerung und sendet sie direkt, ohne Prüfung.",
            messageCount_other: "Nach der Bestätigung schreibt die KI für Creator in diesen {{count}} Shops, die ein Sample erhalten, aber noch kein Video gepostet haben, an Tag 3, 7 und 12 eine Erinnerung und sendet sie direkt, ohne Prüfung.",
            messageShop: "Nach der Bestätigung schreibt die KI für Creator in diesem Shop, die ein Sample erhalten, aber noch kein Video gepostet haben, an Tag 3, 7 und 12 eine Erinnerung und sendet sie direkt, ohne Prüfung.",
            pace: "Bereits fällige Erinnerungen werden in den nächsten Stunden nach und nach gesendet.",
            note: "Antworten an Creator und Sample-Prüfungen folgen weiterhin Ihren Freigaberegeln. Die KI kontaktiert keine geschützten Creator und keine Creator, die einem Creator-Manager zugewiesen sind. Hat ein Creator noch eine KI-Aktion in der Prüfung, wartet die Erinnerung, bis diese erledigt ist.",
            confirm: "Bestätigen",
          },
        },
        scopeOff: {
          titleMany: "Soll die KI diese Aufgaben nicht mehr übernehmen?",
          confirm: "Bestätigen",
          unchanged: "Läuft unverändert weiter: {{scopes}}.",
          sampleReview: {
            title: "Soll die KI keine Musteranfragen mehr prüfen?",
            message: "Danach prüft die KI für diese Shops keine Musteranfragen mehr, auch die automatische Prüfung nach Ihrem Kriterium stoppt. Neue Anfragen bleiben im Arbeitsbereich unter „Musteranträge“ zur Bearbeitung durch Sie. Ihr Prüfkriterium bleibt gespeichert und gilt wieder, sobald Sie den Haken setzen.",
            messageShop: "Danach prüft die KI für diesen Shop keine Musteranfragen mehr, auch die automatische Prüfung nach Ihrem Kriterium stoppt. Neue Anfragen bleiben im Arbeitsbereich unter „Musteranträge“ zur Bearbeitung durch Sie. Ihr Prüfkriterium bleibt gespeichert und gilt wieder, sobald Sie den Haken setzen.",
          },
          creatorReply: {
            title: "Soll die KI keine Creator-Nachrichten mehr beantworten?",
            message: "Danach beantwortet die KI für diese Shops keine Creator-Nachrichten mehr. Neue Nachrichten bleiben im Arbeitsbereich unter „Creator-Nachrichten“ zur Beantwortung durch Sie. Ist es in keinem Shop mehr angehakt, fragt die KI auch unbekannte Absender auf WhatsApp und E-Mail nicht mehr nach ihrer Identität.",
            messageShop: "Danach beantwortet die KI für diesen Shop keine Creator-Nachrichten mehr. Neue Nachrichten bleiben im Arbeitsbereich unter „Creator-Nachrichten“ zur Beantwortung durch Sie. Ist es in keinem Shop mehr angehakt, fragt die KI auch unbekannte Absender auf WhatsApp und E-Mail nicht mehr nach ihrer Identität.",
          },
          proactiveFollowUp: {
            title: "Soll die KI nicht mehr von sich aus nachfassen?",
            message: "Danach schreibt die KI Creatorn von diese Shops nicht mehr von sich aus an, wenn sie sich nicht gemeldet haben.",
            messageShop: "Danach schreibt die KI Creatorn von diesen Shop nicht mehr von sich aus an, wenn sie sich nicht gemeldet haben.",
          },
        },
        turnOff: {
          title: "KI für Creator ausschalten?",
          message: "Danach beantwortet die KI für diese Shops keine Creator-Nachrichten mehr und prüft keine Musteranfragen. Die Creator-Daten werden weiter synchronisiert, der Arbeitsbereich bleibt verfügbar und Kampagnen nehmen weiter Kontakt auf.",
          messageShop: "Danach beantwortet die KI für diesen Shop keine Creator-Nachrichten mehr und prüft keine Musteranfragen. Die Creator-Daten werden weiter synchronisiert, der Arbeitsbereich bleibt verfügbar und Kampagnen nehmen weiter Kontakt auf.",
          confirm: "KI für Creator ausschalten",
        },
        turnOn: {
          title: "KI für Creator einschalten?",
          message: "Danach beantwortet die KI für diese Shops Creator-Nachrichten, prüft Musteranfragen und betreut Kooperationen nach Ihren Regeln. Creator auf der Schutzliste kontaktiert die KI nie.",
          messageShop: "Danach beantwortet die KI für diesen Shop Creator-Nachrichten, prüft Musteranfragen und betreut Kooperationen nach Ihren Regeln. Creator auf der Schutzliste kontaktiert die KI nie.",
          messagePartial: "Danach übernimmt die KI für diese Shops nur die angehakten Aufgaben: {{scopes}}. Creator auf der Schutzliste kontaktiert die KI nie.",
          messagePartialShop: "Danach übernimmt die KI für diesen Shop nur die angehakten Aufgaben: {{scopes}}. Creator auf der Schutzliste kontaktiert die KI nie.",
          listHint: "Prüfen Sie vor dem Start, ob die Schutzliste alle Creator enthält, die Ihre menschlichen BDs betreuen.",
          confirm: "Bestätigen und einschalten",
        },
      },
      affiliateBusinessPrompt: {
        title: "Antworten an Creator",
        cardTitle: "Antworten an Creator · Kontoeinstellung",
        cardHint:
          "Tonfall und feste Antworten, die die KI beim Antworten an Creator verwendet. Ändern Sie sie hier, ändern sich alle folgenden Shops mit.",
        editorLabel: "Tonfall und feste Antworten",
        shopEditorLabel: "Tonfall und feste Antworten dieses Shops",
      },
      affiliateDecisionThresholds: {
        title: "Kriterium für Sample-Prüfung",
        cardTitle: "Kriterium für Sample-Prüfung · Kontoeinstellung",
        cardHint:
          "Unter welchen erwarteten Verkäufen ein Sample nicht empfohlen wird. Ändern Sie es hier, ändern sich alle folgenden Shops mit.",
        editorLabel: "Mindestens erwartete Verkäufe (Einheiten)",
        editorHint: "Prüft die KI eine Musteranfrage, gilt eine Anfrage mit erwartetem Absatz unter dieser Zahl als nicht empfohlen. Das ist nur ein Anhaltspunkt und genehmigt oder lehnt nie allein ab; ohne Absatzprognose hat er keine Wirkung. Die automatische Vorauswahl einer Kampagne nutzt deren eigenen Schwellenwert, nicht diesen.",
        editorInvalid: "Geben Sie eine Zahl von 0 oder mehr ein.",
      },
      affiliateDailyOutreachLimit: {
        title: "Tägliches Kontaktlimit",
        cardTitle: "Tägliches Kontaktlimit · Kontoeinstellung",
        cardHint:
          "Wie viele Creator jeder Shop pro Tag selbst anschreiben darf. Ändern Sie es hier, ändern sich alle folgenden Shops mit.",
        editorLabel: "Tägliches automatisches Creator-Kontaktlimit",
        editorHint:
          "Wie viele Creator ein Shop pro lokalem Tag automatisch kontaktieren darf. Ein Shop ohne eigenen Wert nutzt TikToks übliches Tageskontingent von 10.000; senken Sie den Wert, um langsamer zu kontaktieren.",
        editorInvalid: "Das tägliche Limit muss eine ganze Zahl von 1 bis 20.000 sein.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Verkaufsnachverfolgung nach Erfüllung",
        cardTitle: "Verkaufsnachverfolgung nach Erfüllung · Kontoeinstellung",
        cardHint: "Wenn das Video eines Creators nur wenige Bestellungen bringt: an welchen Tagen die KI nachfasst und unter wie vielen Bestellungen es als wenig gilt. Eine Änderung hier gilt für alle Shops, die ihr folgen.",
        editor: {
          enabledLabel: "Bei Creatorn mit wenigen Bestellungen nachfassen",
          enabledHint: "An jedem unten festgelegten Tag liest die KI den Chatverlauf und entscheidet, ob sie nachfasst, falls das Muster noch weniger Bestellungen gebracht hat als der Schwellenwert. Sie wiederholt sich nicht, solange genau dieses Muster gerade besprochen wird.",
          thresholdLabel: "Unter wie vielen Bestellungen gilt es als wenig",
          thresholdHint: "Die KI fasst nur nach, wenn das Muster weniger Bestellungen gebracht hat als dieser Wert. Gezählt werden die Bestellungen, die die Plattform diesem Creator zuordnet; das beweist nicht, dass das Muster sie ausgelöst hat.",
          thresholdInvalid: "Geben Sie eine ganze Zahl ab 1 ein.",
          stagesTitle: "Wann geprüft wird",
          stagesHint: "An welchem Tag nach dem neuesten Video des Creators geprüft wird, 1 bis 3 Mal. Zwei Prüfungen liegen mindestens 3 Tage auseinander; jede gilt 48 Stunden und alle enden innerhalb von 90 Tagen.",
          stageLabel: "Prüfung {{index}} (Tag nach dem neuesten Video)",
          addStage: "Prüfung hinzufügen",
          removeStage: "Prüfung {{index}} entfernen",
          delayInvalid: "Ein Tag muss eine ganze Zahl von 1 bis 88 sein, und jede Prüfung mindestens 3 Tage nach der vorherigen.",
        },
        describe: {
          off: "Aus",
          on: "Unter {{threshold}} Bestellungen · Tag {{days}}",
        },
      },
    },
  },
};

const es: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "IA de creators",
        cardTitle: "IA de creators · Configuración de la cuenta",
        cardHint: "Cuando está activada, la IA atiende el negocio con creators dentro de lo que marques abajo. Nunca contacta con creators protegidos ni con los asignados a un BD humano.",
        editorLabel: "IA de creators",
        editorNote: "En cualquier caso: los datos de creators se siguen sincronizando, el espacio de trabajo sigue disponible y las personas pueden gestionar todo por sí mismas. El contacto de las campañas no depende de este interruptor.",
        scopeSeparator: ", ",
        describeSome: "Activada · {{scopes}}",
        describeDirectSend: "{{base}} · recordatorios de vídeo enviados directamente",
        allOff: "Marca al menos una opción. Si no quieres que la IA atienda a los creators, desactiva arriba la IA de creators.",
        channelsNote: "WhatsApp y el correo no pertenecen a una tienda: mientras una tienda tenga marcado «Responder a mensajes de creators», la IA responde a los creators en esos dos canales.",
        scopes: {
          sampleReview: {
            label: "Revisar solicitudes de muestras",
            description: "La IA aprueba o rechaza las solicitudes de muestras según tu criterio de revisión. Sin marcar, las solicitudes quedan en el espacio de trabajo para que las gestione una persona.",
            short: "revisión de muestras",
          },
          creatorReply: {
            label: "Responder a mensajes de creators",
            description: "La IA responde a los mensajes que los creators te envían por TikTok, WhatsApp o correo. Sin marcar, los mensajes quedan en el espacio de trabajo para que los responda una persona.",
            short: "respuestas",
          },
          proactiveFollowUp: {
            label: "Hacer seguimiento por iniciativa propia",
            description: "Cuando un creator no escribe, la IA le recuerda los vídeos y hace seguimiento de las muestras según tus reglas. Sin marcar, la IA nunca escribe primero.",
            short: "seguimientos",
          },
        },
        directSend: {
          label: "Enviar recordatorios de vídeo sin revisión",
          description: "Si está activado y un creador aún no ha publicado un vídeo 3, 7 y 12 días después de recibir la muestra, la IA escribe el recordatorio y lo envía directamente. Estos recordatorios no pasan a revisión y la regla de aprobación para enviar mensajes no se les aplica. El resto de mensajes siguen tus reglas de aprobación.",
          confirm: {
            title: "¿Dejar que la IA envíe los recordatorios de vídeo directamente?",
            message: "Tras confirmar, para los creadores de estas tiendas que recibieron una muestra y aún no han publicado un vídeo, la IA escribe un recordatorio los días 3, 7 y 12 y lo envía directamente, sin revisión.",
            messageCount_one: "Tras confirmar, para los creadores de {{count}} tienda que recibieron una muestra y aún no han publicado un vídeo, la IA escribe un recordatorio los días 3, 7 y 12 y lo envía directamente, sin revisión.",
            messageCount_other: "Tras confirmar, para los creadores de estas {{count}} tiendas que recibieron una muestra y aún no han publicado un vídeo, la IA escribe un recordatorio los días 3, 7 y 12 y lo envía directamente, sin revisión.",
            messageShop: "Tras confirmar, para los creadores de esta tienda que recibieron una muestra y aún no han publicado un vídeo, la IA escribe un recordatorio los días 3, 7 y 12 y lo envía directamente, sin revisión.",
            pace: "Los recordatorios que ya les toca salir se enviarán poco a poco en las próximas horas.",
            note: "Las respuestas a creadores y la revisión de muestras siguen tus reglas de aprobación. La IA no contacta con creadores protegidos ni con creadores asignados a un Creator Manager. Si un creador aún tiene una acción de la IA pendiente de revisión, el recordatorio espera a que se resuelva.",
            confirm: "Confirmar",
          },
        },
        scopeOff: {
          titleMany: "¿Dejar de encargar esto a la IA?",
          confirm: "Confirmar",
          unchanged: "Siguen como hasta ahora: {{scopes}}.",
          sampleReview: {
            title: "¿Dejar de revisar solicitudes de muestras con la IA?",
            message: "Una vez confirmado, la IA deja de revisar las solicitudes de muestras de estas tiendas, y también se detiene la comprobación automática según tu criterio. Las nuevas solicitudes quedan en el espacio de trabajo, en «Solicitudes de muestras», para que las gestiones tú. Tu criterio de revisión se conserva y vuelve a aplicarse al marcar esta opción.",
            messageShop: "Una vez confirmado, la IA deja de revisar las solicitudes de muestras de esta tienda, y también se detiene la comprobación automática según tu criterio. Las nuevas solicitudes quedan en el espacio de trabajo, en «Solicitudes de muestras», para que las gestiones tú. Tu criterio de revisión se conserva y vuelve a aplicarse al marcar esta opción.",
          },
          creatorReply: {
            title: "¿Dejar de responder a mensajes de creators con la IA?",
            message: "Una vez confirmado, la IA deja de responder a los creators de estas tiendas. Los mensajes nuevos quedan en el espacio de trabajo, en «Mensajes de creadores», para que los respondas tú. Cuando ninguna tienda lo tenga marcado, la IA tampoco preguntará quién es a los remitentes desconocidos de WhatsApp y correo.",
            messageShop: "Una vez confirmado, la IA deja de responder a los creators de esta tienda. Los mensajes nuevos quedan en el espacio de trabajo, en «Mensajes de creadores», para que los respondas tú. Cuando ninguna tienda lo tenga marcado, la IA tampoco preguntará quién es a los remitentes desconocidos de WhatsApp y correo.",
          },
          proactiveFollowUp: {
            title: "¿Dejar que la IA haga seguimiento por su cuenta?",
            message: "Una vez confirmado, la IA ya no escribe primero a los creators de estas tiendas cuando no han escrito.",
            messageShop: "Una vez confirmado, la IA ya no escribe primero a los creators de esta tienda cuando no han escrito.",
          },
        },
        turnOff: {
          title: "¿Desactivar la IA de creators?",
          message: "Una vez desactivada, la IA deja de responder a los creators y de revisar solicitudes de muestras en estas tiendas. Los datos de creators se siguen sincronizando, el espacio de trabajo sigue disponible y las campañas siguen contactando.",
          messageShop: "Una vez desactivada, la IA deja de responder a los creators y de revisar solicitudes de muestras en esta tienda. Los datos de creators se siguen sincronizando, el espacio de trabajo sigue disponible y las campañas siguen contactando.",
          confirm: "Desactivar la IA de creators",
        },
        turnOn: {
          title: "¿Activar la IA de creators?",
          message: "Una vez activada, la IA responde a los creators, revisa solicitudes de muestras y hace el seguimiento de las colaboraciones en estas tiendas, según tus reglas. Nunca contacta a los creators de la lista de protegidos.",
          messageShop: "Una vez activada, la IA responde a los creators, revisa solicitudes de muestras y hace el seguimiento de las colaboraciones en esta tienda, según tus reglas. Nunca contacta a los creators de la lista de protegidos.",
          messagePartial: "Una vez activada, la IA solo hace lo marcado en estas tiendas: {{scopes}}. Nunca contacta a los creators de la lista de protegidos.",
          messagePartialShop: "Una vez activada, la IA solo hace lo marcado en esta tienda: {{scopes}}. Nunca contacta a los creators de la lista de protegidos.",
          listHint: "Antes de empezar, comprueba que la lista de protegidos incluya a todos los creators que atienden tus BD humanos.",
          confirm: "Confirmar y activar",
        },
      },
      affiliateBusinessPrompt: {
        title: "Respuestas a creators",
        cardTitle: "Respuestas a creators · Configuración de la cuenta",
        cardHint:
          "El tono y las respuestas fijas que usa la IA al responder a los creators. Cámbialos aquí y cambian todas las tiendas que los siguen.",
        editorLabel: "Tono y respuestas fijas",
        shopEditorLabel: "Tono y respuestas fijas de esta tienda",
      },
      affiliateDecisionThresholds: {
        title: "Criterio de revisión de Samples",
        cardTitle: "Criterio de revisión de Samples · Configuración de la cuenta",
        cardHint:
          "Por debajo de qué ventas esperadas no se recomienda enviar un Sample. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        editorLabel: "Ventas esperadas mínimas (unidades)",
        editorHint: "Cuando la IA revisa una solicitud de muestra, una con ventas esperadas por debajo de este número se considera no recomendada. Es solo una referencia y nunca aprueba ni rechaza por sí sola; sin previsión de ventas no tiene efecto. El filtrado automático de una campaña usa el umbral de la propia campaña, no este.",
        editorInvalid: "Introduce un número igual o mayor que 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Límite diario de contactos",
        cardTitle: "Límite diario de contactos · Configuración de la cuenta",
        cardHint:
          "Cuántos creators puede contactar cada tienda por su cuenta al día. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        editorLabel: "Límite diario de contacto automático de creators",
        editorHint:
          "Cuántos creators puede contactar automáticamente una tienda por día local. Una tienda sin valor propio usa el límite diario estándar de TikTok de 10.000; redúcelo para contactar más despacio.",
        editorInvalid: "El límite diario debe ser un entero entre 1 y 20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Seguimiento de ventas tras el cumplimiento",
        cardTitle: "Seguimiento de ventas tras el cumplimiento · Configuración de la cuenta",
        cardHint: "Cuando el vídeo de un creator genera pocos pedidos: en qué días hace seguimiento la IA y por debajo de cuántos pedidos se considera poco. Un cambio aquí cambia todas las tiendas que lo siguen.",
        editor: {
          enabledLabel: "Hacer seguimiento a creators con pocos pedidos",
          enabledHint: "En cada día fijado abajo, si la muestra ha generado aún menos pedidos que el umbral, la IA lee la conversación y decide si envía un seguimiento. No se repite mientras se esté hablando de esa misma muestra.",
          thresholdLabel: "Por debajo de cuántos pedidos se considera poco",
          thresholdHint: "La IA hace seguimiento solo cuando la muestra ha generado menos pedidos que este número. Son los pedidos que la plataforma atribuye a este creator, lo que no prueba que la muestra los causara.",
          thresholdInvalid: "Introduce un número entero de 1 o más.",
          stagesTitle: "Cuándo comprobar",
          stagesHint: "En qué día tras el último vídeo del creator comprobar, de 1 a 3 veces. Dos comprobaciones distan al menos 3 días; cada una es válida 48 horas y todas terminan en 90 días.",
          stageLabel: "Comprobación {{index}} (día tras el último vídeo)",
          addStage: "Añadir comprobación",
          removeStage: "Quitar la comprobación {{index}}",
          delayInvalid: "Un día debe ser un número entero de 1 a 88, y cada comprobación al menos 3 días después de la anterior.",
        },
        describe: {
          off: "Desactivado",
          on: "Menos de {{threshold}} pedidos · día {{days}}",
        },
      },
    },
  },
};

const fr: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "IA créateurs",
        cardTitle: "IA créateurs · Paramètre du compte",
        cardHint: "Lorsqu'elle est activée, l'IA gère l'activité créateurs dans le périmètre coché ci-dessous. Elle ne contacte jamais les créateurs protégés ni ceux attribués à un BD humain.",
        editorLabel: "IA créateurs",
        editorNote: "Dans tous les cas : les données des créateurs continuent d'être synchronisées, l'espace de travail reste disponible et les équipes peuvent tout traiter elles-mêmes. Les prises de contact des campagnes ne dépendent pas de cet interrupteur.",
        scopeSeparator: ", ",
        describeSome: "Activée · {{scopes}}",
        describeDirectSend: "{{base}} · rappels vidéo envoyés directement",
        allOff: "Cochez au moins une option. Si vous ne voulez pas que l'IA gère les créateurs, désactivez l'IA créateurs ci-dessus.",
        channelsNote: "WhatsApp et l'e-mail ne dépendent pas d'une boutique : tant qu'une boutique garde « Répondre aux messages des créateurs » coché, l'IA répond aux créateurs sur ces deux canaux.",
        scopes: {
          sampleReview: {
            label: "Examiner les demandes d'échantillons",
            description: "L'IA accepte ou refuse les demandes d'échantillons selon votre critère d'examen. Décoché, les demandes restent dans l'espace de travail pour qu'une personne les traite.",
            short: "examen des échantillons",
          },
          creatorReply: {
            label: "Répondre aux messages des créateurs",
            description: "L'IA répond aux messages que les créateurs vous envoient sur TikTok, WhatsApp ou par e-mail. Décoché, les messages restent dans l'espace de travail pour qu'une personne réponde.",
            short: "réponses",
          },
          proactiveFollowUp: {
            label: "Relancer de sa propre initiative",
            description: "Quand un créateur n'écrit pas, l'IA relance pour les vidéos et suit les échantillons selon vos règles. Décoché, l'IA n'écrit jamais en premier.",
            short: "relances",
          },
        },
        directSend: {
          label: "Envoyer les rappels vidéo sans validation",
          description: "Si l'option est activée et qu'un créateur n'a toujours pas publié de vidéo 3, 7 et 12 jours après avoir reçu l'échantillon, l'IA rédige le rappel et l'envoie directement. Ces rappels ne passent pas en validation et la règle d'approbation pour l'envoi de messages ne s'y applique pas. Les autres messages suivent toujours vos règles d'approbation.",
          confirm: {
            title: "Laisser l'IA envoyer directement les rappels vidéo ?",
            message: "Après confirmation, pour les créateurs de ces boutiques qui ont reçu un échantillon sans avoir publié de vidéo, l'IA rédige un rappel aux jours 3, 7 et 12 et l'envoie directement, sans validation.",
            messageCount_one: "Après confirmation, pour les créateurs d'{{count}} boutique qui ont reçu un échantillon sans avoir publié de vidéo, l'IA rédige un rappel aux jours 3, 7 et 12 et l'envoie directement, sans validation.",
            messageCount_other: "Après confirmation, pour les créateurs de ces {{count}} boutiques qui ont reçu un échantillon sans avoir publié de vidéo, l'IA rédige un rappel aux jours 3, 7 et 12 et l'envoie directement, sans validation.",
            messageShop: "Après confirmation, pour les créateurs de cette boutique qui ont reçu un échantillon sans avoir publié de vidéo, l'IA rédige un rappel aux jours 3, 7 et 12 et l'envoie directement, sans validation.",
            pace: "Les rappels déjà dus partiront progressivement dans les prochaines heures.",
            note: "Les réponses aux créateurs et la validation des échantillons suivent toujours vos règles d'approbation. L'IA ne contacte pas les créateurs protégés ni ceux confiés à un Creator Manager. Si un créateur a encore une action de l'IA en attente de validation, le rappel attend qu'elle soit traitée.",
            confirm: "Confirmer",
          },
        },
        scopeOff: {
          titleMany: "Ne plus confier ces tâches à l'IA ?",
          confirm: "Confirmer",
          unchanged: "Continuent comme avant : {{scopes}}.",
          sampleReview: {
            title: "Ne plus faire examiner les demandes d'échantillons par l'IA ?",
            message: "Une fois confirmé, l'IA cesse d'examiner les demandes d'échantillons de ces boutiques, et la vérification automatique selon votre critère s'arrête aussi. Les nouvelles demandes restent dans l'espace de travail, sous « Demandes d’échantillons », pour que vous les traitiez. Votre critère d'examen est conservé et s'applique de nouveau dès que vous recochez l'option.",
            messageShop: "Une fois confirmé, l'IA cesse d'examiner les demandes d'échantillons de cette boutique, et la vérification automatique selon votre critère s'arrête aussi. Les nouvelles demandes restent dans l'espace de travail, sous « Demandes d’échantillons », pour que vous les traitiez. Votre critère d'examen est conservé et s'applique de nouveau dès que vous recochez l'option.",
          },
          creatorReply: {
            title: "Ne plus faire répondre l'IA aux messages des créateurs ?",
            message: "Une fois confirmé, l'IA cesse de répondre aux créateurs de ces boutiques. Les nouveaux messages restent dans l'espace de travail, sous « Messages Créateur », pour que vous répondiez. Quand plus aucune boutique ne l'a coché, l'IA ne demande plus non plus leur identité aux expéditeurs inconnus sur WhatsApp et par e-mail.",
            messageShop: "Une fois confirmé, l'IA cesse de répondre aux créateurs de cette boutique. Les nouveaux messages restent dans l'espace de travail, sous « Messages Créateur », pour que vous répondiez. Quand plus aucune boutique ne l'a coché, l'IA ne demande plus non plus leur identité aux expéditeurs inconnus sur WhatsApp et par e-mail.",
          },
          proactiveFollowUp: {
            title: "Ne plus laisser l'IA relancer d'elle-même ?",
            message: "Une fois confirmé, l'IA n'écrit plus en premier aux créateurs de ces boutiques quand ils n'ont pas écrit.",
            messageShop: "Une fois confirmé, l'IA n'écrit plus en premier aux créateurs de cette boutique quand ils n'ont pas écrit.",
          },
        },
        turnOff: {
          title: "Désactiver l'IA créateurs ?",
          message: "Une fois désactivée, l'IA cesse de répondre aux créateurs et d'examiner les demandes d'échantillons pour ces boutiques. Les données des créateurs continuent d'être synchronisées, l'espace de travail reste disponible et les campagnes continuent de prendre contact.",
          messageShop: "Une fois désactivée, l'IA cesse de répondre aux créateurs et d'examiner les demandes d'échantillons pour cette boutique. Les données des créateurs continuent d'être synchronisées, l'espace de travail reste disponible et les campagnes continuent de prendre contact.",
          confirm: "Désactiver l'IA créateurs",
        },
        turnOn: {
          title: "Activer l'IA créateurs ?",
          message: "Une fois activée, l'IA répond aux créateurs, examine les demandes d'échantillons et assure le suivi des collaborations pour ces boutiques, selon vos règles. Elle ne contacte jamais les créateurs de la liste protégée.",
          messageShop: "Une fois activée, l'IA répond aux créateurs, examine les demandes d'échantillons et assure le suivi des collaborations pour cette boutique, selon vos règles. Elle ne contacte jamais les créateurs de la liste protégée.",
          messagePartial: "Une fois activée, l'IA ne fait que les tâches cochées pour ces boutiques : {{scopes}}. Elle ne contacte jamais les créateurs de la liste protégée.",
          messagePartialShop: "Une fois activée, l'IA ne fait que les tâches cochées pour cette boutique : {{scopes}}. Elle ne contacte jamais les créateurs de la liste protégée.",
          listHint: "Avant de commencer, vérifiez que la liste protégée contient tous les créateurs dont s'occupent vos BD humains.",
          confirm: "Confirmer et activer",
        },
      },
      affiliateBusinessPrompt: {
        title: "Réponses aux créateurs",
        cardTitle: "Réponses aux créateurs · Paramètre du compte",
        cardHint:
          "Le ton et les réponses types que l'IA utilise pour répondre aux créateurs. Modifiez-les ici et toutes les boutiques qui les suivent changent avec eux.",
        editorLabel: "Ton et réponses types",
        shopEditorLabel: "Ton et réponses types de cette boutique",
      },
      affiliateDecisionThresholds: {
        title: "Critère de validation des Samples",
        cardTitle: "Critère de validation des Samples · Paramètre du compte",
        cardHint:
          "En dessous de quelles ventes attendues un Sample n'est pas recommandé. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        editorLabel: "Ventes attendues minimales (unités)",
        editorHint: "Quand l'IA examine une demande d'échantillon, celle dont les ventes attendues sont inférieures à ce nombre est jugée non recommandée. C'est une simple référence : elle n'accepte ni ne refuse jamais seule, et sans prévision de ventes elle n'a aucun effet. Le tri automatique d'une campagne utilise le seuil propre à la campagne, pas celui-ci.",
        editorInvalid: "Saisissez un nombre supérieur ou égal à 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Limite quotidienne de contacts",
        cardTitle: "Limite quotidienne de contacts · Paramètre du compte",
        cardHint:
          "Le nombre maximal de créateurs que chaque boutique peut contacter d'elle-même par jour. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        editorLabel: "Limite quotidienne de contacts automatiques de créateurs",
        editorHint:
          "Nombre de créateurs qu'une boutique peut contacter automatiquement par jour local. Une boutique sans valeur propre utilise le quota quotidien standard de TikTok, soit 10 000 ; abaissez-le pour ralentir la prise de contact.",
        editorInvalid: "La limite quotidienne doit être un entier compris entre 1 et 20 000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Suivi des ventes après réalisation",
        cardTitle: "Suivi des ventes après réalisation · Paramètre du compte",
        cardHint: "Quand la vidéo d'un créateur rapporte peu de commandes : à quels jours l'IA relance et en dessous de combien de commandes c'est peu. Une modification ici change toutes les boutiques qui la suivent.",
        editor: {
          enabledLabel: "Relancer les créateurs qui rapportent peu de commandes",
          enabledHint: "À chaque jour défini ci-dessous, si l'échantillon a rapporté moins de commandes que le seuil, l'IA lit la conversation et décide d'envoyer ou non une relance. Elle ne se répète pas tant que cet échantillon est déjà en discussion.",
          thresholdLabel: "En dessous de combien de commandes c'est peu",
          thresholdHint: "L'IA ne relance que si l'échantillon a rapporté moins de commandes que ce nombre. Ce sont les commandes que la plateforme attribue à ce créateur, ce qui ne prouve pas que l'échantillon les a provoquées.",
          thresholdInvalid: "Saisissez un nombre entier supérieur ou égal à 1.",
          stagesTitle: "Quand vérifier",
          stagesHint: "Le jour, après la dernière vidéo du créateur, où vérifier, 1 à 3 fois. Deux vérifications sont espacées d'au moins 3 jours ; chacune reste valable 48 heures et toutes se terminent sous 90 jours.",
          stageLabel: "Vérification {{index}} (jour après la dernière vidéo)",
          addStage: "Ajouter une vérification",
          removeStage: "Supprimer la vérification {{index}}",
          delayInvalid: "Un jour doit être un nombre entier de 1 à 88, et chaque vérification au moins 3 jours après la précédente.",
        },
        describe: {
          off: "Désactivé",
          on: "Moins de {{threshold}} commandes · jour {{days}}",
        },
      },
    },
  },
};

const id: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "AI kreator",
        cardTitle: "AI kreator · Pengaturan akun",
        cardHint: "Saat aktif, AI menangani urusan kreator sesuai cakupan yang dicentang di bawah. AI tidak pernah menghubungi kreator yang dilindungi atau kreator yang ditugaskan ke BD manusia.",
        editorLabel: "AI kreator",
        editorNote: "Aktif atau tidak: data kreator tetap disinkronkan, ruang kerja tetap tersedia, dan tim bisa menangani apa pun sendiri. Penjangkauan kampanye tidak bergantung pada sakelar ini.",
        scopeSeparator: ", ",
        describeSome: "Aktif · {{scopes}}",
        describeDirectSend: "{{base}} · pengingat video dikirim langsung",
        allOff: "Centang minimal satu. Jika AI tidak perlu menangani urusan kreator, nonaktifkan AI kreator di atas.",
        channelsNote: "WhatsApp dan email tidak terikat pada satu toko: selama masih ada toko yang mencentang \"Balas pesan kreator\", AI membalas kreator di kedua saluran itu.",
        scopes: {
          sampleReview: {
            label: "Tinjau permintaan sampel",
            description: "AI menyetujui atau menolak permintaan sampel sesuai standar peninjauan Anda. Jika tidak dicentang, permintaan tetap di ruang kerja untuk ditangani orang.",
            short: "peninjauan sampel",
          },
          creatorReply: {
            label: "Balas pesan kreator",
            description: "AI membalas pesan yang dikirim kreator lewat TikTok, WhatsApp, atau email. Jika tidak dicentang, pesan tetap di ruang kerja untuk dibalas orang.",
            short: "balasan",
          },
          proactiveFollowUp: {
            label: "Tindak lanjut proaktif",
            description: "Saat kreator belum menulis, AI mengingatkan soal video dan menindaklanjuti sampel sesuai aturan Anda. Jika tidak dicentang, AI tidak pernah menulis lebih dulu.",
            short: "tindak lanjut",
          },
        },
        directSend: {
          label: "Kirim pengingat video tanpa peninjauan",
          description: "Saat aktif, jika kreator belum memposting video 3, 7, dan 12 hari setelah menerima sampel, AI menulis pengingat dan langsung mengirimnya. Pengingat ini tidak masuk peninjauan, dan aturan persetujuan untuk pengiriman pesan tidak berlaku untuknya. Pesan lain tetap mengikuti aturan persetujuan Anda.",
          confirm: {
            title: "Biarkan AI mengirim pengingat video langsung?",
            message: "Setelah dikonfirmasi, untuk kreator di toko-toko ini yang sudah menerima sampel tetapi belum memposting video, AI menulis pengingat pada hari ke-3, 7, dan 12 lalu langsung mengirimnya, tanpa peninjauan.",
            messageCount_one: "Setelah dikonfirmasi, untuk kreator di {{count}} toko ini yang sudah menerima sampel tetapi belum memposting video, AI menulis pengingat pada hari ke-3, 7, dan 12 lalu langsung mengirimnya, tanpa peninjauan.",
            messageCount_other: "Setelah dikonfirmasi, untuk kreator di {{count}} toko ini yang sudah menerima sampel tetapi belum memposting video, AI menulis pengingat pada hari ke-3, 7, dan 12 lalu langsung mengirimnya, tanpa peninjauan.",
            messageShop: "Setelah dikonfirmasi, untuk kreator di toko ini yang sudah menerima sampel tetapi belum memposting video, AI menulis pengingat pada hari ke-3, 7, dan 12 lalu langsung mengirimnya, tanpa peninjauan.",
            pace: "Pengingat yang sudah jatuh tempo akan dikirim bertahap dalam beberapa jam ke depan.",
            note: "Balasan ke kreator dan peninjauan sampel tetap mengikuti aturan persetujuan Anda. AI tidak menghubungi kreator yang dilindungi atau kreator yang ditugaskan ke Creator Manager. Jika kreator masih punya tindakan AI yang menunggu peninjauan, pengingat menunggu sampai itu selesai.",
            confirm: "Konfirmasi",
          },
        },
        scopeOff: {
          titleMany: "Hentikan AI menangani hal ini?",
          confirm: "Konfirmasi",
          unchanged: "Tetap berjalan seperti biasa: {{scopes}}.",
          sampleReview: {
            title: "Hentikan AI meninjau permintaan sampel?",
            message: "Setelah dikonfirmasi, AI berhenti meninjau permintaan sampel untuk toko-toko ini, dan pengecekan otomatis berdasarkan standar Anda ikut berhenti. Permintaan baru tetap di ruang kerja, di \"Permohonan sampel\", untuk Anda tangani. Standar peninjauan Anda tetap tersimpan dan berlaku lagi setelah opsi ini dicentang.",
            messageShop: "Setelah dikonfirmasi, AI berhenti meninjau permintaan sampel untuk toko ini, dan pengecekan otomatis berdasarkan standar Anda ikut berhenti. Permintaan baru tetap di ruang kerja, di \"Permohonan sampel\", untuk Anda tangani. Standar peninjauan Anda tetap tersimpan dan berlaku lagi setelah opsi ini dicentang.",
          },
          creatorReply: {
            title: "Hentikan AI membalas pesan kreator?",
            message: "Setelah dikonfirmasi, AI berhenti membalas kreator untuk toko-toko ini. Pesan baru tetap di ruang kerja, di \"Pesan kreator\", untuk Anda balas. Jika tidak ada lagi toko yang mencentangnya, AI juga tidak lagi menanyakan identitas pengirim tak dikenal di WhatsApp dan email.",
            messageShop: "Setelah dikonfirmasi, AI berhenti membalas kreator untuk toko ini. Pesan baru tetap di ruang kerja, di \"Pesan kreator\", untuk Anda balas. Jika tidak ada lagi toko yang mencentangnya, AI juga tidak lagi menanyakan identitas pengirim tak dikenal di WhatsApp dan email.",
          },
          proactiveFollowUp: {
            title: "Hentikan AI menindaklanjuti sendiri?",
            message: "Setelah dikonfirmasi, AI tidak lagi menulis lebih dulu kepada kreator toko-toko ini saat mereka belum menulis.",
            messageShop: "Setelah dikonfirmasi, AI tidak lagi menulis lebih dulu kepada kreator toko ini saat mereka belum menulis.",
          },
        },
        turnOff: {
          title: "Nonaktifkan AI kreator?",
          message: "Setelah dinonaktifkan, AI berhenti membalas kreator dan meninjau permintaan sampel untuk toko-toko ini. Data kreator tetap disinkronkan, ruang kerja tetap tersedia, dan kampanye tetap menjangkau kreator.",
          messageShop: "Setelah dinonaktifkan, AI berhenti membalas kreator dan meninjau permintaan sampel untuk toko ini. Data kreator tetap disinkronkan, ruang kerja tetap tersedia, dan kampanye tetap menjangkau kreator.",
          confirm: "Nonaktifkan AI kreator",
        },
        turnOn: {
          title: "Aktifkan AI kreator?",
          message: "Setelah diaktifkan, AI membalas kreator, meninjau permintaan sampel, dan menindaklanjuti kerja sama untuk toko-toko ini sesuai aturan Anda. AI tidak pernah menghubungi kreator di daftar terlindungi.",
          messageShop: "Setelah diaktifkan, AI membalas kreator, meninjau permintaan sampel, dan menindaklanjuti kerja sama untuk toko ini sesuai aturan Anda. AI tidak pernah menghubungi kreator di daftar terlindungi.",
          messagePartial: "Setelah diaktifkan, AI hanya mengerjakan yang dicentang untuk toko-toko ini: {{scopes}}. AI tidak pernah menghubungi kreator di daftar terlindungi.",
          messagePartialShop: "Setelah diaktifkan, AI hanya mengerjakan yang dicentang untuk toko ini: {{scopes}}. AI tidak pernah menghubungi kreator di daftar terlindungi.",
          listHint: "Sebelum mulai, pastikan daftar terlindungi memuat semua kreator yang ditangani BD manusia Anda.",
          confirm: "Konfirmasi dan aktifkan",
        },
      },
      affiliateBusinessPrompt: {
        title: "Balasan ke kreator",
        cardTitle: "Balasan ke kreator · Pengaturan akun",
        cardHint:
          "Gaya bicara dan jawaban baku yang dipakai AI saat membalas kreator. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        editorLabel: "Gaya bicara dan jawaban baku",
        shopEditorLabel: "Gaya bicara dan jawaban baku toko ini",
      },
      affiliateDecisionThresholds: {
        title: "Standar peninjauan Sample",
        cardTitle: "Standar peninjauan Sample · Pengaturan akun",
        cardHint:
          "Di bawah berapa penjualan yang diharapkan, Sample tidak disarankan dikirim. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        editorLabel: "Penjualan minimum yang diharapkan (unit)",
        editorHint: "Saat AI meninjau permintaan sampel, permintaan dengan perkiraan penjualan di bawah angka ini dianggap tidak disarankan. Ini hanya acuan dan tidak pernah menyetujui atau menolak sendiri; tanpa prakiraan penjualan, angka ini tidak berpengaruh. Penyaringan otomatis kampanye memakai ambang batas kampanye itu sendiri, bukan yang ini.",
        editorInvalid: "Masukkan angka 0 atau lebih.",
      },
      affiliateDailyOutreachLimit: {
        title: "Batas kontak harian",
        cardTitle: "Batas kontak harian · Pengaturan akun",
        cardHint:
          "Jumlah maksimum kreator yang boleh dihubungi sendiri oleh setiap toko per hari. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        editorLabel: "Batas harian kontak kreator otomatis",
        editorHint:
          "Berapa banyak kreator yang boleh dihubungi otomatis oleh sebuah toko per hari lokal. Toko yang belum pernah menetapkannya memakai jatah harian standar TikTok sebesar 10.000; turunkan untuk memperlambat penjangkauan.",
        editorInvalid: "Batas harian harus berupa bilangan bulat 1–20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Tindak lanjut penjualan setelah pemenuhan",
        cardTitle: "Tindak lanjut penjualan setelah pemenuhan · Pengaturan akun",
        cardHint: "Saat video kreator menghasilkan sedikit pesanan: pada hari ke berapa AI menindaklanjuti, dan di bawah berapa pesanan dianggap sedikit. Perubahan di sini berlaku untuk semua toko yang mengikutinya.",
        editor: {
          enabledLabel: "Tindak lanjuti kreator dengan sedikit pesanan",
          enabledHint: "Pada setiap hari yang diatur di bawah, jika sampel itu masih menghasilkan pesanan lebih sedikit dari ambang batas, AI membaca percakapan dan memutuskan perlu tidaknya mengirim pesan tindak lanjut. AI tidak mengulang selama sampel yang sama sedang dibahas.",
          thresholdLabel: "Di bawah berapa pesanan dianggap sedikit",
          thresholdHint: "AI menindaklanjuti hanya jika sampel menghasilkan pesanan lebih sedikit dari angka ini. Pesanan dihitung dari yang diatribusikan platform ke kreator ini, yang tidak membuktikan bahwa sampel penyebabnya.",
          thresholdInvalid: "Masukkan bilangan bulat 1 atau lebih.",
          stagesTitle: "Kapan memeriksa",
          stagesHint: "Hari ke berapa setelah video terbaru kreator untuk memeriksa, 1 sampai 3 kali. Dua pemeriksaan berjarak minimal 3 hari; masing-masing berlaku 48 jam dan semuanya selesai dalam 90 hari.",
          stageLabel: "Pemeriksaan {{index}} (hari setelah video terbaru)",
          addStage: "Tambah pemeriksaan",
          removeStage: "Hapus pemeriksaan {{index}}",
          delayInvalid: "Hari harus bilangan bulat 1–88, dan tiap pemeriksaan minimal 3 hari setelah yang sebelumnya.",
        },
        describe: {
          off: "Nonaktif",
          on: "Kurang dari {{threshold}} pesanan · hari ke-{{days}}",
        },
      },
    },
  },
};

const it: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "IA per i creator",
        cardTitle: "IA per i creator · Impostazione dell'account",
        cardHint: "Quando è attiva, l'IA gestisce l'attività con i creator entro l'ambito spuntato qui sotto. Non contatta mai i creator protetti né quelli assegnati a un BD umano.",
        editorLabel: "IA per i creator",
        editorNote: "In ogni caso: i dati dei creator continuano a sincronizzarsi, lo spazio di lavoro resta disponibile e le persone possono gestire tutto da sole. I contatti delle campagne non dipendono da questo interruttore.",
        scopeSeparator: ", ",
        describeSome: "Attiva · {{scopes}}",
        describeDirectSend: "{{base}} · promemoria video inviati direttamente",
        allOff: "Spunta almeno una voce. Se non vuoi che l'IA gestisca i creator, disattiva sopra l'IA per i creator.",
        channelsNote: "WhatsApp e e-mail non appartengono a un negozio: finché un negozio ha spuntato «Rispondere ai messaggi dei creator», l'IA risponde ai creator su questi due canali.",
        scopes: {
          sampleReview: {
            label: "Esaminare le richieste di campioni",
            description: "L'IA approva o rifiuta le richieste di campioni secondo il tuo criterio di revisione. Senza spunta, le richieste restano nello spazio di lavoro per essere gestite da una persona.",
            short: "revisione campioni",
          },
          creatorReply: {
            label: "Rispondere ai messaggi dei creator",
            description: "L'IA risponde ai messaggi che i creator ti inviano su TikTok, WhatsApp o e-mail. Senza spunta, i messaggi restano nello spazio di lavoro per la risposta di una persona.",
            short: "risposte",
          },
          proactiveFollowUp: {
            label: "Fare follow-up di propria iniziativa",
            description: "Quando un creator non scrive, l'IA sollecita i video e segue i campioni secondo le tue regole. Senza spunta, l'IA non scrive mai per prima.",
            short: "follow-up",
          },
        },
        directSend: {
          label: "Invia i promemoria video senza revisione",
          description: "Se attivo e un creator non ha ancora pubblicato un video 3, 7 e 12 giorni dopo aver ricevuto il campione, l'IA scrive il promemoria e lo invia direttamente. Questi promemoria non vanno in revisione e la regola di approvazione per l'invio dei messaggi non si applica. Gli altri messaggi seguono sempre le tue regole di approvazione.",
          confirm: {
            title: "Lasciare che l'IA invii direttamente i promemoria video?",
            message: "Dopo la conferma, per i creator di questi negozi che hanno ricevuto un campione ma non hanno ancora pubblicato un video, l'IA scrive un promemoria ai giorni 3, 7 e 12 e lo invia direttamente, senza revisione.",
            messageCount_one: "Dopo la conferma, per i creator di {{count}} negozio che hanno ricevuto un campione ma non hanno ancora pubblicato un video, l'IA scrive un promemoria ai giorni 3, 7 e 12 e lo invia direttamente, senza revisione.",
            messageCount_other: "Dopo la conferma, per i creator di questi {{count}} negozi che hanno ricevuto un campione ma non hanno ancora pubblicato un video, l'IA scrive un promemoria ai giorni 3, 7 e 12 e lo invia direttamente, senza revisione.",
            messageShop: "Dopo la conferma, per i creator di questo negozio che hanno ricevuto un campione ma non hanno ancora pubblicato un video, l'IA scrive un promemoria ai giorni 3, 7 e 12 e lo invia direttamente, senza revisione.",
            pace: "I promemoria già in scadenza partiranno gradualmente nelle prossime ore.",
            note: "Le risposte ai creator e la revisione dei campioni seguono sempre le tue regole di approvazione. L'IA non contatta i creator protetti né quelli assegnati a un Creator Manager. Se un creator ha ancora un'azione dell'IA in attesa di revisione, il promemoria aspetta che sia gestita.",
            confirm: "Conferma",
          },
        },
        scopeOff: {
          titleMany: "Non affidare più queste attività all'IA?",
          confirm: "Conferma",
          unchanged: "Continuano come prima: {{scopes}}.",
          sampleReview: {
            title: "Non far più esaminare le richieste di campioni all'IA?",
            message: "Una volta confermato, l'IA smette di esaminare le richieste di campioni di questi negozi, e si ferma anche il controllo automatico secondo il tuo criterio. Le nuove richieste restano nello spazio di lavoro, in «Richieste campione», da gestire tu. Il tuo criterio di revisione viene conservato e vale di nuovo quando rimetti la spunta.",
            messageShop: "Una volta confermato, l'IA smette di esaminare le richieste di campioni di questo negozio, e si ferma anche il controllo automatico secondo il tuo criterio. Le nuove richieste restano nello spazio di lavoro, in «Richieste campione», da gestire tu. Il tuo criterio di revisione viene conservato e vale di nuovo quando rimetti la spunta.",
          },
          creatorReply: {
            title: "Non far più rispondere l'IA ai messaggi dei creator?",
            message: "Una volta confermato, l'IA smette di rispondere ai creator di questi negozi. I nuovi messaggi restano nello spazio di lavoro, in «Messaggi Creator», per la tua risposta. Quando nessun negozio lo ha più spuntato, l'IA non chiede più nemmeno l'identità ai mittenti sconosciuti su WhatsApp ed e-mail.",
            messageShop: "Una volta confermato, l'IA smette di rispondere ai creator di questo negozio. I nuovi messaggi restano nello spazio di lavoro, in «Messaggi Creator», per la tua risposta. Quando nessun negozio lo ha più spuntato, l'IA non chiede più nemmeno l'identità ai mittenti sconosciuti su WhatsApp ed e-mail.",
          },
          proactiveFollowUp: {
            title: "Non far più fare follow-up all'IA di propria iniziativa?",
            message: "Una volta confermato, l'IA non scrive più per prima ai creator di questi negozi quando non hanno scritto.",
            messageShop: "Una volta confermato, l'IA non scrive più per prima ai creator di questo negozio quando non hanno scritto.",
          },
        },
        turnOff: {
          title: "Disattivare l'IA per i creator?",
          message: "Una volta disattivata, l'IA smette di rispondere ai creator e di esaminare le richieste di campioni per questi negozi. I dati dei creator continuano a sincronizzarsi, lo spazio di lavoro resta disponibile e le campagne continuano a contattare.",
          messageShop: "Una volta disattivata, l'IA smette di rispondere ai creator e di esaminare le richieste di campioni per questo negozio. I dati dei creator continuano a sincronizzarsi, lo spazio di lavoro resta disponibile e le campagne continuano a contattare.",
          confirm: "Disattiva l'IA per i creator",
        },
        turnOn: {
          title: "Attivare l'IA per i creator?",
          message: "Una volta attivata, l'IA risponde ai creator, esamina le richieste di campioni e segue le collaborazioni per questi negozi, secondo le tue regole. Non contatta mai i creator della lista protetta.",
          messageShop: "Una volta attivata, l'IA risponde ai creator, esamina le richieste di campioni e segue le collaborazioni per questo negozio, secondo le tue regole. Non contatta mai i creator della lista protetta.",
          messagePartial: "Una volta attivata, l'IA fa solo le attività spuntate per questi negozi: {{scopes}}. Non contatta mai i creator della lista protetta.",
          messagePartialShop: "Una volta attivata, l'IA fa solo le attività spuntate per questo negozio: {{scopes}}. Non contatta mai i creator della lista protetta.",
          listHint: "Prima di iniziare, controlla che la lista protetta comprenda tutti i creator seguiti dai tuoi BD umani.",
          confirm: "Conferma e attiva",
        },
      },
      affiliateBusinessPrompt: {
        title: "Risposte ai creator",
        cardTitle: "Risposte ai creator · Impostazione dell'account",
        cardHint:
          "Il tono e le risposte fisse che l'IA usa quando risponde ai creator. Modificali qui e cambiano tutti i negozi che li seguono.",
        editorLabel: "Tono e risposte fisse",
        shopEditorLabel: "Tono e risposte fisse di questo negozio",
      },
      affiliateDecisionThresholds: {
        title: "Criterio di revisione dei Sample",
        cardTitle: "Criterio di revisione dei Sample · Impostazione dell'account",
        cardHint:
          "Sotto quali vendite attese un Sample non è consigliato. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        editorLabel: "Vendite attese minime (unità)",
        editorHint: "Quando l'IA esamina una richiesta di campione, quella con vendite attese inferiori a questo numero è considerata sconsigliata. È solo un riferimento: non approva né rifiuta mai da sola e, senza una previsione di vendite, non ha effetto. La selezione automatica di una campagna usa la soglia della campagna stessa, non questa.",
        editorInvalid: "Inserisci un numero maggiore o uguale a 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Limite giornaliero di contatti",
        cardTitle: "Limite giornaliero di contatti · Impostazione dell'account",
        cardHint:
          "Quanti creator ogni negozio può contattare da solo al giorno. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        editorLabel: "Limite giornaliero di contatti automatici dei creator",
        editorHint:
          "Quanti creator un negozio può contattare automaticamente per giorno locale. Un negozio senza un valore proprio usa il limite giornaliero standard di TikTok di 10.000; abbassalo per rallentare i contatti.",
        editorInvalid: "Il limite giornaliero deve essere un intero tra 1 e 20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Follow-up vendite dopo l'adempimento",
        cardTitle: "Follow-up vendite dopo l'adempimento · Impostazione dell'account",
        cardHint: "Quando il video di un creator porta pochi ordini: in quali giorni l'IA fa follow-up e sotto quanti ordini sono pochi. Una modifica qui cambia tutti i negozi che la seguono.",
        editor: {
          enabledLabel: "Fai follow-up con i creator che portano pochi ordini",
          enabledHint: "In ciascun giorno impostato sotto, se il campione ha portato ancora meno ordini della soglia, l'IA legge la conversazione e decide se inviare un follow-up. Non si ripete mentre lo stesso campione è già in discussione.",
          thresholdLabel: "Sotto quanti ordini sono pochi",
          thresholdHint: "L'IA fa follow-up solo se il campione ha portato meno ordini di questo numero. Sono gli ordini che la piattaforma attribuisce a questo creator, il che non prova che li abbia generati il campione.",
          thresholdInvalid: "Inserisci un numero intero pari o superiore a 1.",
          stagesTitle: "Quando controllare",
          stagesHint: "In quale giorno dopo l'ultimo video del creator controllare, da 1 a 3 volte. Due controlli distano almeno 3 giorni; ciascuno resta valido 48 ore e tutti si concludono entro 90 giorni.",
          stageLabel: "Controllo {{index}} (giorno dopo l'ultimo video)",
          addStage: "Aggiungi un controllo",
          removeStage: "Rimuovi il controllo {{index}}",
          delayInvalid: "Un giorno deve essere un numero intero da 1 a 88 e ogni controllo ad almeno 3 giorni dal precedente.",
        },
        describe: {
          off: "Disattivato",
          on: "Meno di {{threshold}} ordini · giorno {{days}}",
        },
      },
    },
  },
};

const th: AffiliateSettingGroupTranslations = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "AI ครีเอเตอร์",
        cardTitle: "AI ครีเอเตอร์ · การตั้งค่าบัญชี",
        cardHint: "เมื่อเปิด AI จะจัดการงานครีเอเตอร์ตามขอบเขตที่ติ๊กไว้ด้านล่าง AI จะไม่ติดต่อครีเอเตอร์ที่ได้รับการป้องกันหรือครีเอเตอร์ที่มอบหมายให้ BD ที่เป็นคน",
        editorLabel: "AI ครีเอเตอร์",
        editorNote: "ไม่ว่าเปิดหรือปิด: ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติ พื้นที่ทำงานยังใช้งานได้ และทีมงานจัดการเองได้ทุกเมื่อ การติดต่อของแคมเปญไม่ขึ้นกับสวิตช์นี้",
        scopeSeparator: ", ",
        describeSome: "เปิด · {{scopes}}",
        describeDirectSend: "{{base}} · ส่งข้อความเตือนวิดีโอทันที",
        allOff: "ติ๊กอย่างน้อยหนึ่งข้อ ถ้าไม่ต้องการให้ AI จัดการงานครีเอเตอร์ ให้ปิด AI ครีเอเตอร์ด้านบน",
        channelsNote: "WhatsApp และอีเมลไม่ขึ้นกับร้าน: ตราบใดที่ยังมีร้านหนึ่งติ๊ก \"ตอบข้อความครีเอเตอร์\" อยู่ AI ก็จะตอบครีเอเตอร์ในสองช่องทางนี้",
        scopes: {
          sampleReview: {
            label: "ตรวจคำขอตัวอย่างสินค้า",
            description: "AI อนุมัติหรือปฏิเสธคำขอตัวอย่างสินค้าตามเกณฑ์ตรวจของคุณ ถ้าไม่ติ๊ก คำขอจะค้างอยู่ในพื้นที่ทำงานให้คนจัดการ",
            short: "ตรวจตัวอย่าง",
          },
          creatorReply: {
            label: "ตอบข้อความครีเอเตอร์",
            description: "AI ตอบข้อความที่ครีเอเตอร์ส่งมาทาง TikTok, WhatsApp หรืออีเมล ถ้าไม่ติ๊ก ข้อความจะค้างอยู่ในพื้นที่ทำงานให้คนตอบ",
            short: "ตอบข้อความ",
          },
          proactiveFollowUp: {
            label: "ติดตามเชิงรุก",
            description: "เมื่อครีเอเตอร์ไม่ได้ส่งข้อความมา AI จะทวงวิดีโอและติดตามตัวอย่างสินค้าตามกฎของคุณ ถ้าไม่ติ๊ก AI จะไม่ส่งข้อความหาก่อน",
            short: "ติดตามเชิงรุก",
          },
        },
        directSend: {
          label: "ส่งข้อความเตือนวิดีโอโดยไม่ต้องตรวจสอบ",
          description: "เมื่อเปิด หากครีเอเตอร์ยังไม่โพสต์วิดีโอหลังได้รับตัวอย่างครบ 3, 7 และ 12 วัน AI จะเขียนข้อความเตือนและส่งทันที ข้อความเหล่านี้ไม่ต้องรอตรวจสอบ และกฎการอนุมัติการส่งข้อความไม่มีผลกับข้อความเหล่านี้ ข้อความอื่นยังเป็นไปตามกฎการอนุมัติของคุณ",
          confirm: {
            title: "ให้ AI ส่งข้อความเตือนวิดีโอทันทีใช่ไหม?",
            message: "เมื่อยืนยันแล้ว สำหรับครีเอเตอร์ในร้านค้าเหล่านี้ที่ได้รับตัวอย่างแต่ยังไม่โพสต์วิดีโอ AI จะเขียนข้อความเตือนในวันที่ 3, 7 และ 12 แล้วส่งทันทีโดยไม่ต้องตรวจสอบ",
            messageCount_one: "เมื่อยืนยันแล้ว สำหรับครีเอเตอร์ในร้านค้า {{count}} ร้านนี้ที่ได้รับตัวอย่างแต่ยังไม่โพสต์วิดีโอ AI จะเขียนข้อความเตือนในวันที่ 3, 7 และ 12 แล้วส่งทันทีโดยไม่ต้องตรวจสอบ",
            messageCount_other: "เมื่อยืนยันแล้ว สำหรับครีเอเตอร์ในร้านค้า {{count}} ร้านนี้ที่ได้รับตัวอย่างแต่ยังไม่โพสต์วิดีโอ AI จะเขียนข้อความเตือนในวันที่ 3, 7 และ 12 แล้วส่งทันทีโดยไม่ต้องตรวจสอบ",
            messageShop: "เมื่อยืนยันแล้ว สำหรับครีเอเตอร์ในร้านค้านี้ที่ได้รับตัวอย่างแต่ยังไม่โพสต์วิดีโอ AI จะเขียนข้อความเตือนในวันที่ 3, 7 และ 12 แล้วส่งทันทีโดยไม่ต้องตรวจสอบ",
            pace: "ข้อความเตือนที่ถึงกำหนดแล้วจะทยอยส่งออกในอีกไม่กี่ชั่วโมงข้างหน้า",
            note: "การตอบครีเอเตอร์และการตรวจสอบตัวอย่างยังเป็นไปตามกฎการอนุมัติ AI จะไม่ติดต่อครีเอเตอร์ที่ได้รับการคุ้มครองหรือครีเอเตอร์ที่มอบหมายให้ Creator Manager หากครีเอเตอร์ยังมีการดำเนินการของ AI ที่รอตรวจสอบ ข้อความเตือนจะรอจนกว่าจะจัดการเสร็จ",
            confirm: "ยืนยัน",
          },
        },
        scopeOff: {
          titleMany: "ไม่ให้ AI จัดการเรื่องเหล่านี้อีกใช่ไหม?",
          confirm: "ยืนยัน",
          unchanged: "ที่ยังทำงานเหมือนเดิม: {{scopes}}",
          sampleReview: {
            title: "ไม่ให้ AI ตรวจคำขอตัวอย่างสินค้าอีกใช่ไหม?",
            message: "เมื่อยืนยันแล้ว AI จะหยุดตรวจคำขอตัวอย่างสินค้าของร้านเหล่านี้ และการตรวจอัตโนมัติตามเกณฑ์ของคุณก็หยุดด้วย คำขอใหม่จะค้างอยู่ในพื้นที่ทำงานที่ \"คำขอตัวอย่าง\" ให้คุณจัดการ เกณฑ์ตรวจที่คุณเขียนไว้จะยังอยู่ และใช้ต่อเมื่อติ๊กกลับมา",
            messageShop: "เมื่อยืนยันแล้ว AI จะหยุดตรวจคำขอตัวอย่างสินค้าของร้านนี้ และการตรวจอัตโนมัติตามเกณฑ์ของคุณก็หยุดด้วย คำขอใหม่จะค้างอยู่ในพื้นที่ทำงานที่ \"คำขอตัวอย่าง\" ให้คุณจัดการ เกณฑ์ตรวจที่คุณเขียนไว้จะยังอยู่ และใช้ต่อเมื่อติ๊กกลับมา",
          },
          creatorReply: {
            title: "ไม่ให้ AI ตอบข้อความครีเอเตอร์อีกใช่ไหม?",
            message: "เมื่อยืนยันแล้ว AI จะหยุดตอบครีเอเตอร์ของร้านเหล่านี้ ข้อความใหม่จะค้างอยู่ในพื้นที่ทำงานที่ \"ข้อความครีเอเตอร์\" ให้คุณตอบ เมื่อไม่มีร้านใดติ๊กไว้แล้ว AI จะไม่ถามตัวตนของผู้ส่งที่ไม่รู้จักบน WhatsApp และอีเมลด้วย",
            messageShop: "เมื่อยืนยันแล้ว AI จะหยุดตอบครีเอเตอร์ของร้านนี้ ข้อความใหม่จะค้างอยู่ในพื้นที่ทำงานที่ \"ข้อความครีเอเตอร์\" ให้คุณตอบ เมื่อไม่มีร้านใดติ๊กไว้แล้ว AI จะไม่ถามตัวตนของผู้ส่งที่ไม่รู้จักบน WhatsApp และอีเมลด้วย",
          },
          proactiveFollowUp: {
            title: "ไม่ให้ AI ติดตามเองอีกใช่ไหม?",
            message: "เมื่อยืนยันแล้ว AI จะไม่ส่งข้อความหาครีเอเตอร์ของร้านเหล่านี้ก่อนอีก เมื่อครีเอเตอร์ไม่ได้ส่งข้อความมา",
            messageShop: "เมื่อยืนยันแล้ว AI จะไม่ส่งข้อความหาครีเอเตอร์ของร้านนี้ก่อนอีก เมื่อครีเอเตอร์ไม่ได้ส่งข้อความมา",
          },
        },
        turnOff: {
          title: "ปิด AI ครีเอเตอร์?",
          message: "เมื่อปิดแล้ว AI จะหยุดตอบครีเอเตอร์และหยุดตรวจคำขอตัวอย่างสินค้าของร้านเหล่านี้ ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติ พื้นที่ทำงานยังใช้งานได้ และแคมเปญยังติดต่อต่อไป",
          messageShop: "เมื่อปิดแล้ว AI จะหยุดตอบครีเอเตอร์และหยุดตรวจคำขอตัวอย่างสินค้าของร้านนี้ ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติ พื้นที่ทำงานยังใช้งานได้ และแคมเปญยังติดต่อต่อไป",
          confirm: "ปิด AI ครีเอเตอร์",
        },
        turnOn: {
          title: "เปิด AI ครีเอเตอร์?",
          message: "เมื่อเปิดแล้ว AI จะตอบครีเอเตอร์ ตรวจคำขอตัวอย่างสินค้า และติดตามการร่วมงานของร้านเหล่านี้ตามกฎของคุณ AI จะไม่ติดต่อครีเอเตอร์ที่อยู่ในรายชื่อที่ได้รับการป้องกัน",
          messageShop: "เมื่อเปิดแล้ว AI จะตอบครีเอเตอร์ ตรวจคำขอตัวอย่างสินค้า และติดตามการร่วมงานของร้านนี้ตามกฎของคุณ AI จะไม่ติดต่อครีเอเตอร์ที่อยู่ในรายชื่อที่ได้รับการป้องกัน",
          messagePartial: "เมื่อเปิดแล้ว AI จะทำเฉพาะงานที่ติ๊กไว้ให้ร้านเหล่านี้: {{scopes}} AI จะไม่ติดต่อครีเอเตอร์ที่อยู่ในรายชื่อที่ได้รับการป้องกัน",
          messagePartialShop: "เมื่อเปิดแล้ว AI จะทำเฉพาะงานที่ติ๊กไว้ให้ร้านนี้: {{scopes}} AI จะไม่ติดต่อครีเอเตอร์ที่อยู่ในรายชื่อที่ได้รับการป้องกัน",
          listHint: "ก่อนเริ่ม ตรวจดูว่ารายชื่อที่ได้รับการป้องกันมีครีเอเตอร์ทุกคนที่ BD ที่เป็นคนดูแลอยู่",
          confirm: "ยืนยันและเปิด",
        },
      },
      affiliateBusinessPrompt: {
        title: "ตอบกลับครีเอเตอร์",
        cardTitle: "ตอบกลับครีเอเตอร์ · การตั้งค่าบัญชี",
        cardHint:
          "น้ำเสียงและคำตอบสำเร็จรูปที่ AI ใช้เมื่อตอบกลับครีเอเตอร์ แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        editorLabel: "น้ำเสียงและคำตอบสำเร็จรูป",
        shopEditorLabel: "น้ำเสียงและคำตอบสำเร็จรูปของร้านนี้",
      },
      affiliateDecisionThresholds: {
        title: "เกณฑ์ตรวจสอบการส่งตัวอย่าง",
        cardTitle: "เกณฑ์ตรวจสอบการส่งตัวอย่าง · การตั้งค่าบัญชี",
        cardHint: "ยอดขายที่คาดการณ์ต่ำกว่าเท่าไรจึงไม่แนะนำให้ส่งตัวอย่าง แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        editorLabel: "ยอดขายที่คาดการณ์ขั้นต่ำ (หน่วย)",
        editorHint: "เมื่อ AI ตรวจคำขอตัวอย่างสินค้า คำขอที่ยอดขายที่คาดการณ์ต่ำกว่าตัวเลขนี้จะถือว่าไม่แนะนำ ใช้เป็นข้อมูลอ้างอิงเท่านั้น ไม่ได้อนุมัติหรือปฏิเสธเอง และถ้าไม่มีการคาดการณ์ยอดขายก็ไม่มีผล การคัดกรองอัตโนมัติของแคมเปญใช้เกณฑ์ของแคมเปญนั้นเอง ไม่ใช้เกณฑ์นี้",
        editorInvalid: "โปรดกรอกตัวเลขที่ตั้งแต่ 0 ขึ้นไป",
      },
      affiliateDailyOutreachLimit: {
        title: "ขีดจำกัดการติดต่อรายวัน",
        cardTitle: "ขีดจำกัดการติดต่อรายวัน · การตั้งค่าบัญชี",
        cardHint: "แต่ละร้านค้าติดต่อครีเอเตอร์เองได้สูงสุดกี่คนต่อวัน แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        editorLabel: "จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน",
        editorHint:
          "จำนวนครีเอเตอร์ที่ร้านค้าติดต่ออัตโนมัติได้ต่อวันตามเวลาท้องถิ่น ร้านที่ไม่เคยตั้งค่าจะใช้โควตารายวันมาตรฐานของ TikTok ที่ 10,000 ลดค่าลงเพื่อให้ติดต่อช้าลงได้",
        editorInvalid: "ขีดจำกัดรายวันต้องเป็นจำนวนเต็มระหว่าง 1–20,000",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "ติดตามยอดขายหลังส่งมอบงาน",
        cardTitle: "ติดตามยอดขายหลังส่งมอบงาน · การตั้งค่าบัญชี",
        cardHint: "เมื่อคลิปของครีเอเตอร์ทำให้เกิดคำสั่งซื้อน้อย: AI ติดตามในวันที่เท่าไรและต่ำกว่ากี่คำสั่งซื้อถือว่าน้อย แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        editor: {
          enabledLabel: "ติดตามครีเอเตอร์ที่ทำให้เกิดคำสั่งซื้อน้อย",
          enabledHint: "ในแต่ละวันที่ตั้งไว้ด้านล่าง ถ้าตัวอย่างสินค้าชิ้นนั้นยังทำให้เกิดคำสั่งซื้อต่ำกว่าเกณฑ์ AI จะอ่านบทสนทนาแล้วตัดสินใจว่าจะส่งข้อความติดตามหรือไม่ และจะไม่ส่งซ้ำขณะที่กำลังคุยเรื่องตัวอย่างชิ้นเดียวกันอยู่",
          thresholdLabel: "ต่ำกว่ากี่คำสั่งซื้อถือว่าน้อย",
          thresholdHint: "AI จะติดตามเมื่อตัวอย่างสินค้าทำให้เกิดคำสั่งซื้อน้อยกว่าตัวเลขนี้เท่านั้น จำนวนคำสั่งซื้อนับตามที่แพลตฟอร์มระบุว่าเป็นของครีเอเตอร์คนนี้ ซึ่งไม่ได้พิสูจน์ว่าเกิดจากตัวอย่างสินค้า",
          thresholdInvalid: "กรอกจำนวนเต็ม 1 ขึ้นไป",
          stagesTitle: "ตรวจเมื่อไร",
          stagesHint: "ตรวจในวันที่เท่าไรหลังคลิปล่าสุดของครีเอเตอร์ ตั้งได้ 1–3 ครั้ง สองครั้งห่างกันอย่างน้อย 3 วัน แต่ละครั้งมีผล 48 ชั่วโมง และทุกครั้งต้องเสร็จภายใน 90 วัน",
          stageLabel: "การตรวจครั้งที่ {{index}} (วันหลังคลิปล่าสุด)",
          addStage: "เพิ่มการตรวจ",
          removeStage: "ลบการตรวจครั้งที่ {{index}}",
          delayInvalid: "จำนวนวันต้องเป็นจำนวนเต็ม 1–88 และแต่ละครั้งต้องห่างจากครั้งก่อนอย่างน้อย 3 วัน",
        },
        describe: {
          off: "ปิด",
          on: "ต่ำกว่า {{threshold}} คำสั่งซื้อ · วันที่ {{days}}",
        },
      },
    },
  },
};

export const AFFILIATE_SETTING_GROUP_TRANSLATIONS = {
  en,
  zh,
  de,
  es,
  fr,
  id,
  it,
  th,
} as const satisfies Record<SupportedLanguageCode, AffiliateSettingGroupTranslations>;
