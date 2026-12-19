// Backend chat page (ADR-123 phase 4). Every locale carries every key.
export const agentChatTranslations = {
  "en": {
    "sessions": {
      "title": "Chats",
      "active": "Chats",
      "archived": "Archived",
      "empty": "No chats yet",
      "emptyArchived": "No archived chats",
      "loadMore": "Show more",
      "pinnedGroup": "Pinned",
      "recentGroup": "Recent",
      "listButton": "History",
      "search": "Search chats",
      "clearSearch": "Clear search",
      "noMatches": "No chats match “{{query}}”",
      "closeList": "Close chat list",
      "emptyHint": "Start a new chat to hand over a task.",
      "emptyArchivedHint": "Archive a chat from its ··· menu to tidy the list without deleting anything.",
      "archivedNotice": "Archived chats are out of your list but never deleted. Restore one to keep working in it.",
      "restore": "Restore",
      "groups": {
        "today": "Today",
        "yesterday": "Yesterday",
        "week": "Previous 7 days",
        "month": "Previous 30 days",
        "older": "Earlier"
      }
    },
    "newChat": "New chat",
    "untitled": "New chat",
    "pinned": "Pinned",
    "working": "Working…",
    "queued": "Waiting for a free slot…",
    "loading": "Loading…",
    "loadOlder": "Show earlier messages",
    "menu": {
      "label": "Chat actions",
      "rename": "Rename",
      "pin": "Pin",
      "unpin": "Unpin",
      "archive": "Archive",
      "unarchive": "Move back to chats",
      "delete": "Delete"
    },
    "rename": {
      "title": "Rename chat",
      "label": "Chat name"
    },
    "delete": {
      "title": "Delete this chat?",
      "message": "\"{{title}}\" and its messages will be deleted. A reply in progress is stopped. This can't be undone."
    },
    "empty": {
      "title": "AI Operations Copilot",
      "description": "Connected to your shop orders, inventory, creators, buyer inbox, and GMV Max data — cross-check root causes without uploading spreadsheets, or review samples, draft targeted campaigns, update product knowledge, and schedule morning briefings."
    },
    "starters": {
      "restockLabel": "10-day stockout forecast",
      "restockPrompt": "Calculate SKUs at risk of stocking out within 10 days from 7-day daily sales velocity and available stock, with suggested reorder quantities.",
      "reviewsLabel": "Return & review attribution",
      "reviewsPrompt": "Audit SKUs with rising 14-day return rates and negative reviews, grouped by sizing, quality, fulfillment, and shipping causes with buyer quotes.",
      "creatorsLabel": "Outreach quota & campaign plan",
      "creatorsPrompt": "Check remaining weekly targeted outreach quota across shops and draft a targeted creator campaign plan for our top-converting products (ask before creating).",
      "reportLabel": "Daily Feishu / WeChat briefing",
      "reportPrompt": "Schedule a daily 09:00 morning briefing summarizing yesterday's GMV, return anomalies, and pending after-sale requests to Feishu or WeChat."
    },
    "channel": {
      "readOnly": "This conversation is from {{channel}} and is shown here read-only. Reply in {{channel}}.",
      "empty": "No messages from {{channel}} yet.",
      "readOnlyTag": "Read only"
    },
    "placeholder": "Ask about shop orders, GMV Max, creator samples, or buyer inbox (type / for playbooks, Enter to send)",
    "send": "Send",
    "stop": "Stop",
    "stopping": "Stopping…",
    "dismiss": "Dismiss",
    "copy": "Copy",
    "copied": "Copied",
    "jumpToLatest": "Jump to latest",
    "toggleRail": "Toggle chat list",
    "dropFiles": "Drop files to attach",
    "runStopped": "Stopped before the reply finished.",
    "attach": {
      "label": "Attach files",
      "hint": "Attach files. You can also drop or paste them here.",
      "uploading": "Uploading…",
      "failed": "Upload failed: {{reason}}",
      "tooLarge": "Larger than 25 MB",
      "remove": "Remove"
    },
    "tool": {
      "running": "Running {{tool}}",
      "done": "Ran {{tool}}",
      "failed": "{{tool}} failed"
    },
    "trace": {
      "done": "Completed {{count}} check(s)",
      "failed": "Stopped after {{count}} step(s) with an issue"
    },
    "toolLabels": {
      "queryShopOrders": "Checking recent shop orders and SKU velocity",
      "queryShopDiagnostics": "Auditing store metrics and health signals",
      "queryAffiliatePipeline": "Reviewing creator outreach and sample pipeline",
      "analyzeBadReviews": "Grouping recent low-star reviews by root cause",
      "checkInventory": "Calculating days of stock and restock needs",
      "writeFile": "Preparing export deliverable",
      "readFile": "Reading workspace file"
    },
    "table": {
      "copy": "Copy table",
      "exportCsv": "Export CSV",
      "rows": "{{count}} rows"
    },
    "slash": {
      "heading": "Playbooks",
      "trigger": "Playbooks",
      "shopPrefix": "For {{shop}}: ",
      "restockDesc": "Top SKUs, days of stock left, and warehouse restock plan",
      "reviewsDesc": "Cluster recent 1–3★ complaints and draft recovery replies",
      "creatorsDesc": "Check remaining weekly outreach quota and draft a targeted campaign",
      "csLabel": "Customer service escalation audit",
      "csDesc": "Review frequent handoffs and tighten AI reply rules",
      "csPrompt": "Audit recent customer-service escalations, group the top handoff triggers, and propose tighter reply rules.",
      "reportDesc": "Schedule a daily 09:00 GMV, return anomaly, and after-sale briefing",
      "footer": "↑↓ choose · Enter fill in · Esc close"
    },
    "shopScope": {
      "all": "All shops"
    },
    "file": {
      "preview": "Preview",
      "download": "Download"
    },
    "preview": {
      "loading": "Opening file…",
      "failed": "Couldn't open the file",
      "close": "Close",
      "unsupported": "This file type can't be previewed here. Download it to open it.",
      "tooLarge": "This file is too large to preview. Download it to open it.",
      "truncated": "Showing the first {{count}} rows. Download the file for the rest.",
      "sheets": "Sheets",
      "unavailableTitle": "This file is no longer available",
      "unavailable": "Chat files are kept for 24 hours. This one has expired or was removed."
    },
    "runError": {
      "LEASE_EXPIRED": "The reply was interrupted. Send your message again.",
      "NO_ACTIVE_SUBSCRIPTION": "Your current plan doesn't include chat.",
      "QUOTA_EXCEEDED": "You've used up your allowance for this billing period.",
      "TOOL_UNAVAILABLE": "A tool this task needs isn't available.",
      "MODEL_RESOURCE_EXHAUSTED": "The AI service is busy. Try again in a moment.",
      "MODEL_ERROR": "The AI service returned an error. Try again.",
      "RUN_TIMEOUT": "The reply took too long and was stopped.",
      "CONTEXT_OVERFLOW": "This conversation is too long to continue. Start a new chat.",
      "TOOL_ERROR": "A tool failed while working on this task.",
      "NO_TEXT": "The AI finished without a reply. Try again.",
      "SKILL_BUNDLE_MISMATCH": "The assistant was updated mid-reply. Send your message again.",
      "PROTECTED_SKILL_CONTENT": "I can't share that part of the built-in expert material word for word. Ask in other words.",
      "INTERNAL": "Something went wrong on our end. Try again.",
      "UNKNOWN": "Couldn't complete the reply."
    },
    "error": {
      "loadChats": "Couldn't load your chats",
      "loadMoreChats": "Couldn't load more chats",
      "startChat": "Couldn't start a chat",
      "loadChat": "Couldn't open this chat",
      "loadOlder": "Couldn't load earlier messages",
      "rename": "Couldn't rename the chat",
      "pin": "Couldn't pin the chat",
      "archive": "Couldn't archive the chat",
      "delete": "Couldn't delete the chat",
      "send": "Your message wasn't sent",
      "channelReadOnly": "This chat comes from a messaging app and can't be answered here",
      "abort": "Couldn't stop the reply",
      "download": "Couldn't download the file",
      "fileUnavailable": "This file is no longer available. Files are kept for 24 hours.",
      "applyEvent": "Couldn't update the reply",
      "resume": "Couldn't catch up on the reply"
    },
    "deck": {
      "trustAria": "Live shop connection and safety guardrails",
      "shopsConnected": "Live data connected · {{count}} shop(s) (no spreadsheets needed)",
      "noShopsConnected": "No shop connected yet · Connect a shop for live operational data",
      "connectShopCta": "Connect shop",
      "guardrailAdsReadOnly": "GMV Max ads: read-only analysis, never alters budgets or bids",
      "guardrailConfirmWrite": "High-impact write actions ask for confirmation first",
      "tabsAria": "AI Operations Copilot capability categories",
      "badges": {
        "liveQuery": "Live cross-query",
        "readOnly": "Read-only analysis",
        "actionable": "Actionable",
        "scheduledPush": "Scheduled push"
      },
      "tabs": {
        "opsInventory": "Operations & Inventory",
        "gmvMax": "GMV Max Diagnostics",
        "affiliateSample": "Creator Outreach & Samples",
        "csKnowledge": "Buyer Support & Knowledge",
        "scheduledBriefings": "Scheduled Briefings"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Return rate & negative review attribution",
          "prompt": "Audit SKUs with elevated 14-day return rates and new negative reviews, grouped by sizing, material, wrong item, and shipping causes with buyer quotes.",
          "outcome": "→ Output: SKU return-reason ranking table & buyer review quotes"
        },
        "stockoutForecast": {
          "title": "10-day stockout risk SKU forecast",
          "prompt": "Calculate SKUs at risk of stocking out within 10 days using 7-day daily sales velocity and current available inventory, with reorder quantities.",
          "outcome": "→ Output: Days-of-cover alert list & suggested restock quantities"
        },
        "abnormalPackages": {
          "title": "Overdue pickup & stalled parcel check",
          "prompt": "Find orders with overdue carrier pickup, stalled tracking, or approaching SLA deadlines, ranked by fulfillment urgency.",
          "outcome": "→ Output: At-risk fulfillment parcel list & priority follow-up actions"
        },
        "spsDeductions": {
          "title": "Shop Health (SPS) score deduction breakdown",
          "prompt": "Pull current Shop Performance Score (SPS) sub-metrics, pinpoint the top score-dragging deductions, and summarize 7-day movement.",
          "outcome": "→ Output: SPS weak-metric breakdown & prioritized remediation steps"
        },
        "creativeRetention": {
          "title": "High-spend, low-net-ROI creative retention checkup",
          "prompt": "Inspect 7-day high-spend creatives with low net ROI using 2s and 6s view-through rates to diagnose hook drop-offs and replacement priority.",
          "outcome": "→ Output: 2s/6s creative retention scorecard (read-only analysis)"
        },
        "returnErodingProfit": {
          "title": "Rising ad spend with return-eroded profit links",
          "prompt": "Cross-check 14-day GMV Max spend growth against actual return and refund rates to expose product links where returns eat net margin.",
          "outcome": "→ Output: Post-return net ROI comparison & margin-leak SKU list"
        },
        "heroScalingGap": {
          "title": "Hero-SKU scaling bottleneck & creative gap audit",
          "prompt": "Compare 7-day GMV Max spend pacing, conversion rate, and active creative counts to spot hero products needing fresh creatives.",
          "outcome": "→ Output: Active creative saturation check & replenishment priority"
        },
        "paidVsOrganic": {
          "title": "Ad spend shifts vs. organic GMV cross-check",
          "prompt": "Compare 7-day paid vs. organic GMV share shifts across products to identify listings where organic sales drop when ad spend slows.",
          "outcome": "→ Output: Paid vs. organic GMV mix table (never edits budgets)"
        },
        "quotaAndCampaign": {
          "title": "Check weekly outreach quota & draft targeted campaign",
          "prompt": "Check remaining weekly targeted creator outreach quota across shops and draft a targeted campaign plan for top-converting products (confirm before creating).",
          "outcome": "→ Action: Verify live quota & draft campaign plan, created on confirmation"
        },
        "sampleApprovalList": {
          "title": "Rank pending sample requests by recent creator GMV",
          "prompt": "Review pending sample applications by recent creator GMV, video fulfillment rate, and category fit to build a recommended approval list.",
          "outcome": "→ Action: Generate suggested sample approval list, executed after confirmation"
        },
        "protectCreator": {
          "title": "Add VIP creators to protection list against auto-outreach",
          "prompt": "Add creator @enter_creator_handle to our creator protection list so automated outreach or follow-up messages never disturb them.",
          "outcome": "→ Action: Prefill composer to add @handle, saved after confirmation"
        },
        "overdueSampleCreators": {
          "title": "Prioritize overdue sample creators yet to post",
          "prompt": "List creators whose delivered samples are over 7 days past receipt without a posted video, ranked by historical GMV, with polite follow-up messages.",
          "outcome": "→ Output: Tiered overdue-creator list & tailored follow-up drafts"
        },
        "escalationReview": {
          "title": "Review weekly human-handoff bottlenecks & rule suggestions",
          "prompt": "Audit top 7-day buyer conversation handoff triggers, uncover support rule or product FAQ gaps, and suggest concrete store rule updates.",
          "outcome": "→ Output: Handoff trigger breakdown & support rule improvements"
        },
        "unpaidRecoveryLift": {
          "title": "Measure unpaid-order reminder lift vs. control group",
          "prompt": "Query unpaid-order reminder experiment metrics, compare treatment vs. control payment conversion, and calculate net incremental recovered GMV.",
          "outcome": "→ Output: Treatment vs. control conversion lift & net recovered GMV"
        },
        "writeProductKnowledge": {
          "title": "Save sizing & after-sale notes to cross-shop knowledge base",
          "prompt": "Save the following sizing and after-sale guidance to the cross-shop product knowledge base for [Product Name or SKU]: [Paste sizing or return notes]",
          "outcome": "→ Action: Prefill composer to specify product & notes, saved on confirmation"
        },
        "pendingAfterSales": {
          "title": "Triage pending return requests & dispute risks",
          "prompt": "Pull pending return and refund requests sorted by order value, return reason, and platform SLA deadline to flag high-risk cases.",
          "outcome": "→ Output: Prioritized pending after-sale queue & SLA risk flags"
        },
        "dailyMorningBriefing": {
          "title": "Schedule daily 9:00 AM GMV, return & after-sale briefing",
          "prompt": "Create a daily 09:00 scheduled briefing summarizing yesterday's GMV, return-rate spikes, and pending after-sale requests, pushed to [Feishu/WeChat recipient].",
          "outcome": "→ Action: Prefill schedule & channel to create cloud briefing task"
        },
        "weeklyOverdueCreators": {
          "title": "Schedule Monday overdue-creator follow-up list",
          "prompt": "Create a weekly Monday 10:00 scheduled task listing creators over 7 days past sample delivery without a video, pushed to [Feishu/WeChat recipient].",
          "outcome": "→ Action: Prefill schedule & recipient to push weekly follow-up list"
        },
        "dailyStockoutAlert": {
          "title": "Schedule daily hero-SKU low-stock threshold patrol",
          "prompt": "Create a daily 14:00 inventory patrol checking active hero SKUs with under [10] days of stock left and pushing restock alerts to [Feishu/WeChat recipient].",
          "outcome": "→ Action: Prefill cover threshold & channel to create daily stock alert"
        },
        "dailySpsWatch": {
          "title": "Schedule daily Shop Health (SPS) & low-star review digest",
          "prompt": "Create a daily 09:30 Shop Health patrol checking SPS score changes and new 1–2 star review summaries, pushed to [Feishu/WeChat recipient].",
          "outcome": "→ Action: Prefill patrol time & channel to create cloud scheduled task"
        }
      }
    }
  },
  "zh": {
    "sessions": {
      "title": "对话",
      "active": "对话",
      "archived": "已归档",
      "empty": "还没有对话",
      "emptyArchived": "没有已归档的对话",
      "loadMore": "显示更多",
      "pinnedGroup": "已置顶",
      "recentGroup": "最近",
      "listButton": "历史列表",
      "search": "搜索对话",
      "clearSearch": "清除搜索",
      "noMatches": "没有与“{{query}}”匹配的对话",
      "closeList": "关闭对话列表",
      "emptyHint": "新建一个对话，把任务交给 AI。",
      "emptyArchivedHint": "在对话的 ··· 菜单中选择归档，即可整理列表而不删除内容。",
      "archivedNotice": "归档的对话不会出现在对话列表中，也不会被删除，可随时恢复继续使用。",
      "restore": "恢复",
      "groups": {
        "today": "今天",
        "yesterday": "昨天",
        "week": "过去 7 天",
        "month": "过去 30 天",
        "older": "更早"
      }
    },
    "newChat": "新对话",
    "untitled": "新对话",
    "pinned": "已置顶",
    "working": "处理中…",
    "queued": "排队等待中…",
    "loading": "加载中…",
    "loadOlder": "显示更早的消息",
    "menu": {
      "label": "对话操作",
      "rename": "重命名",
      "pin": "置顶",
      "unpin": "取消置顶",
      "archive": "归档",
      "unarchive": "移回对话",
      "delete": "删除"
    },
    "rename": {
      "title": "重命名对话",
      "label": "对话名称"
    },
    "delete": {
      "title": "删除此对话？",
      "message": "“{{title}}”及其消息将被删除，正在进行的回复会被停止，且无法恢复。"
    },
    "empty": {
      "title": "AI 运营助手",
      "description": "已接通店铺订单、库存、达人、客服与 GMV Max 数据——无需导出上传表格，既能跨表查原因，也能直接审样、建定邀、维护知识库和设定时早报。"
    },
    "starters": {
      "restockLabel": "动销与断货测算",
      "restockPrompt": "按近 7 天真实日均销量与当前可用库存，测算未来 10 天有断货风险的 SKU，并给出建议补货数量。",
      "reviewsLabel": "退货与差评归因",
      "reviewsPrompt": "排查近 14 天退货率偏高与新增差评的重点 SKU，按尺码、材质、错发与物流原因归类，并附买家评价原声。",
      "creatorsLabel": "定邀配额与建联方案",
      "creatorsPrompt": "查询各店铺本周剩余达人定邀配额，并基于近期高转化主力商品起草一份定邀计划建议方案（执行前先确认）。",
      "reportLabel": "每日飞书/微信早报",
      "reportPrompt": "创建一个每日 09:00 执行的定时早报：汇总昨日成交 GMV、退货异动 SKU 与待批售后单数，推送到飞书或微信。"
    },
    "channel": {
      "readOnly": "这是来自{{channel}}的对话，只能在{{channel}}里回复，这里仅供查看。",
      "empty": "还没有来自{{channel}}的消息。",
      "readOnlyTag": "只读"
    },
    "placeholder": "输入店铺经营、GMV Max、达人审样或客服问题（输入 / 选择快捷指令，回车发送）",
    "send": "发送",
    "stop": "停止",
    "stopping": "正在停止…",
    "dismiss": "关闭",
    "copy": "复制",
    "copied": "已复制",
    "jumpToLatest": "回到底部",
    "toggleRail": "切换对话列表",
    "dropFiles": "松开鼠标以添加附件",
    "runStopped": "回复未完成就被停止了。",
    "attach": {
      "label": "添加附件",
      "hint": "添加附件，也可以直接拖入或粘贴文件",
      "uploading": "上传中…",
      "failed": "上传失败：{{reason}}",
      "tooLarge": "超过 25 MB",
      "remove": "移除"
    },
    "tool": {
      "running": "正在运行 {{tool}}",
      "done": "已运行 {{tool}}",
      "failed": "{{tool}} 运行失败"
    },
    "trace": {
      "done": "已完成 {{count}} 项店铺核查",
      "failed": "已执行 {{count}} 步，其中有步骤异常"
    },
    "toolLabels": {
      "queryShopOrders": "拉取店铺近 7 天订单与动销明细",
      "queryShopDiagnostics": "核查店铺核心经营与健康指标",
      "queryAffiliatePipeline": "核对达人建联进度与寄样履约状态",
      "analyzeBadReviews": "归因分析近 14 天低星评价与投诉",
      "checkInventory": "测算现货可售天数与补货缺口",
      "writeFile": "整理并导出业务交付文件",
      "readFile": "读取工作区资料文件"
    },
    "table": {
      "copy": "复制表格",
      "exportCsv": "导出 CSV",
      "rows": "{{count}} 行"
    },
    "slash": {
      "heading": "快捷运营指令",
      "trigger": "指令",
      "shopPrefix": "针对「{{shop}}」：",
      "restockDesc": "拉取动销 Top SKU、可售天数与补货建议表",
      "reviewsDesc": "汇总近 14 天低星评价根因并生成安抚话术",
      "creatorsDesc": "核对本周剩余定邀配额并起草主力品定邀方案",
      "csLabel": "AI 客服转人工复盘",
      "csDesc": "定位高频转人工触发点并给出规则优化建议",
      "csPrompt": "复盘近 7 天客服转人工会话，归类高频触发原因，并给出可落地的 AI 客服回复规则优化建议。",
      "reportDesc": "创建每日 09:00 昨日成交、退货异动与待批售后推送早报",
      "footer": "↑↓ 选择 · 回车 填入 · Esc 关闭"
    },
    "shopScope": {
      "all": "全部店铺"
    },
    "file": {
      "preview": "预览",
      "download": "下载"
    },
    "preview": {
      "loading": "正在打开文件…",
      "failed": "无法打开该文件",
      "close": "关闭",
      "unsupported": "此类型的文件无法在这里预览，请下载后打开。",
      "tooLarge": "文件太大，无法预览，请下载后打开。",
      "truncated": "仅显示前 {{count}} 行，其余内容请下载文件查看。",
      "sheets": "工作表",
      "unavailableTitle": "这个文件已经不在了",
      "unavailable": "对话里的文件只保留 24 小时，这个文件已过期或已被删除。"
    },
    "runError": {
      "LEASE_EXPIRED": "回复被中断了，请重新发送消息。",
      "NO_ACTIVE_SUBSCRIPTION": "你当前的套餐不包含对话功能。",
      "QUOTA_EXCEEDED": "本周期的用量额度已用完。",
      "TOOL_UNAVAILABLE": "完成此任务所需的工具暂时不可用。",
      "MODEL_RESOURCE_EXHAUSTED": "AI 服务繁忙，请稍后再试。",
      "MODEL_ERROR": "AI 服务返回了错误，请重试。",
      "RUN_TIMEOUT": "回复耗时过长，已被停止。",
      "CONTEXT_OVERFLOW": "这段对话太长，无法继续，请新建一个对话。",
      "TOOL_ERROR": "处理此任务时有工具运行失败。",
      "NO_TEXT": "AI 没有写出回复，请重试。",
      "SKILL_BUNDLE_MISMATCH": "助手在处理期间已更新，请重新发送消息。",
      "PROTECTED_SKILL_CONTENT": "这部分内置专家资料不能原文提供，换个问法再试一次。",
      "INTERNAL": "我们这边出了问题，请重试。",
      "UNKNOWN": "回复未能完成。"
    },
    "error": {
      "loadChats": "无法加载对话列表",
      "loadMoreChats": "无法加载更多对话",
      "startChat": "无法开始新对话",
      "loadChat": "无法打开此对话",
      "loadOlder": "无法加载更早的消息",
      "rename": "无法重命名对话",
      "pin": "无法置顶对话",
      "archive": "无法归档对话",
      "delete": "无法删除对话",
      "send": "消息未能发送",
      "channelReadOnly": "这是消息应用里的对话，无法在这里回复",
      "abort": "无法停止回复",
      "download": "无法下载文件",
      "fileUnavailable": "这个文件已经不在了，文件只保留 24 小时。",
      "applyEvent": "回复内容未能更新",
      "resume": "未能同步最新的回复"
    },
    "deck": {
      "trustAria": "实时店铺连接与安全护栏",
      "shopsConnected": "已直连 {{count}} 家店铺实时数据（免传表格）",
      "noShopsConnected": "暂未连接店铺 · 绑店后直连实时经营数据",
      "connectShopCta": "去绑店",
      "guardrailAdsReadOnly": "GMV Max 广告仅只读分析，不改预算出价",
      "guardrailConfirmWrite": "高风险写操作执行前先确认",
      "tabsAria": "AI 运营助手核心能力分类",
      "badges": {
        "liveQuery": "实时联查",
        "readOnly": "只读分析",
        "actionable": "可执行动作",
        "scheduledPush": "定时推送"
      },
      "tabs": {
        "opsInventory": "经营与库存",
        "gmvMax": "GMV Max 诊断",
        "affiliateSample": "达人建联与审样",
        "csKnowledge": "客服与知识库",
        "scheduledBriefings": "定时飞书早报"
      },
      "cards": {
        "returnsAttribution": {
          "title": "退货率与差评归因排查",
          "prompt": "排查近 14 天退货率偏高与新增差评的重点 SKU，按尺码、材质、错发与物流原因归类，并附买家评价原声。",
          "outcome": "→ 产出：SKU 退货原因排行表与差评原声归因"
        },
        "stockoutForecast": {
          "title": "10 天断货风险 SKU 测算",
          "prompt": "按近 7 天真实日均销量与当前可用库存，测算未来 10 天有断货风险的 SKU，并给出建议补货数量。",
          "outcome": "→ 产出：可售天数预警清单与建议补货数量表"
        },
        "abnormalPackages": {
          "title": "超时未揽收与异常包裹排查",
          "prompt": "排查当前超时未揽收、物流轨迹停滞或临近履约时效红线的异常订单包裹，按紧急程度汇总。",
          "outcome": "→ 产出：履约超时风险包裹清单与优先跟进建议"
        },
        "spsDeductions": {
          "title": "店铺健康 (SPS) 扣分根因拆解",
          "prompt": "拉取当前店铺健康分 (SPS) 各项子指标表现，定位拖累评分的核心扣分项与近 7 天变化趋势。",
          "outcome": "→ 产出：SPS 弱项指标拆解与优先整改动作清单"
        },
        "creativeRetention": {
          "title": "高消耗低净 ROI 素材完播率体检",
          "prompt": "拉取近 7 天高消耗但低净 ROI 的广告素材，结合 2s/6s 完播率诊断前 3 秒留存短板与替换优先级。",
          "outcome": "→ 产出：问题素材 2s/6s 完播体检表（仅只读分析）"
        },
        "returnErodingProfit": {
          "title": "广告消耗涨但退货吃利润链接排查",
          "prompt": "交叉核对近 14 天 GMV Max 消耗增长商品与实际退货退款率，找出表面 ROI 达标但退货吃掉净利的商品链接。",
          "outcome": "→ 产出：扣除退货后真实净 ROI 对比与亏损链接清单"
        },
        "heroScalingGap": {
          "title": "主力商品放量瓶颈与素材缺口诊断",
          "prompt": "对比近 7 天各 GMV Max 计划消耗节奏、成交转化率与在投素材数量，找出急需补新素材接力的主力商品。",
          "outcome": "→ 产出：主力链接在投素材饱和度与补片优先级"
        },
        "paidVsOrganic": {
          "title": "广告消耗异动与自然成交联动核对",
          "prompt": "对比近 7 天店铺广告成交与自然流量成交占比变化，识别广告缩量后自然单同步下滑的依赖型商品。",
          "outcome": "→ 产出：各商品广告与自然成交结构对比（不改出价）"
        },
        "quotaAndCampaign": {
          "title": "查询本周剩余定邀配额并起草定邀计划",
          "prompt": "查询各店铺本周剩余达人定邀配额，并基于近期高转化主力商品起草一份定邀计划建议方案（执行前先确认）。",
          "outcome": "→ 动作：核对实时剩余配额并起草定邀方案，确认后创建"
        },
        "sampleApprovalList": {
          "title": "按近期带货表现筛出待审样品建议批准名单",
          "prompt": "拉取当前待审样品申请池，结合达人近期带货表现、历史出片履约率与类目匹配度，筛出建议批准寄样名单。",
          "outcome": "→ 动作：生成建议批样名单，确认后执行"
        },
        "protectCreator": {
          "title": "把核心大达人加入保护名单免 AI 自动打扰",
          "prompt": "请把达人 @填写达人账号 加入店铺达人保护名单，避免 AI 自动建联邀约或催片消息打扰。",
          "outcome": "→ 动作：填入输入框补充 @达人账号，确认后写入保护名单"
        },
        "overdueSampleCreators": {
          "title": "盘点已签收逾期未出片达人跟进优先级",
          "prompt": "排查样品签收已超 7 天仍未发布带货视频的达人，按历史场均 GMV 与逾期天数排序，并拟定温和催片话术。",
          "outcome": "→ 产出：逾期未出片达人分级清单与一对一催片话术"
        },
        "escalationReview": {
          "title": "复盘本周客服转人工高频卡点并给店规建议",
          "prompt": "复盘近 7 天买家会话转人工的高频问题类型，定位当前客服规则与商品资料缺口，并给出店规补充建议。",
          "outcome": "→ 产出：转人工高频原因分布表与客服店规优化条目"
        },
        "unpaidRecoveryLift": {
          "title": "查未付款催单较对照组真实挽回增量",
          "prompt": "查询未付款订单自动催付实验数据，对比实验组与对照组最终付款转化率，核算真实挽回订单数与净增量 GMV。",
          "outcome": "→ 产出：催付实验组 vs 对照组转化率与净挽回 GMV"
        },
        "writeProductKnowledge": {
          "title": "一句话把尺码/售后说明写入跨店商品知识库",
          "prompt": "请把以下尺码建议与售后说明写入【填写商品名或 SKU】的跨店商品知识库：【在此填写尺码偏码或退换货说明】",
          "outcome": "→ 动作：填入输入框补充商品与说明，确认后写入知识库"
        },
        "pendingAfterSales": {
          "title": "汇总待审售后退货单与争议风险提醒",
          "prompt": "拉取当前待处理的售后退货退款申请，按订单金额、退货原因与平台介入时效排序，标出需优先核验的高风险单。",
          "outcome": "→ 产出：待审售后优先级清单与高风险争议单提醒"
        },
        "dailyMorningBriefing": {
          "title": "创建每日 9:00 昨日成交+退货异动+待批售后飞书早报",
          "prompt": "创建一个每日 09:00 执行的定时早报：汇总昨日成交 GMV、退货异动 SKU 与待批售后单数，推送到【飞书/微信接收群或联系人】。",
          "outcome": "→ 动作：填入输入框确认时间与渠道，创建云端定时任务推送飞书/微信"
        },
        "weeklyOverdueCreators": {
          "title": "创建每周一逾期未出片达人催办清单",
          "prompt": "创建一个每周一 10:00 执行的定时任务：汇总签收样品超 7 天仍未出片的达人催办清单，推送到【飞书/微信接收群或联系人】。",
          "outcome": "→ 动作：填入输入框确认时间与接收人，定时推送催办清单"
        },
        "dailyStockoutAlert": {
          "title": "创建每日热销 SKU 断货红线巡检推送",
          "prompt": "创建一个每日 14:00 执行的库存巡检任务：检查可售天数低于【10】天的在售热销 SKU，并推送补货提醒到【飞书/微信接收群或联系人】。",
          "outcome": "→ 动作：填入输入框确认安全天数与渠道，创建定时库存提醒"
        },
        "dailySpsWatch": {
          "title": "创建每日店铺健康 (SPS) 与差评异动简报",
          "prompt": "创建一个每日 09:30 执行的店铺健康巡检：检查各店铺 SPS 评分波动与昨日新增低星差评摘要，推送到【飞书/微信接收群或联系人】。",
          "outcome": "→ 动作：填入输入框确认巡检时间与渠道，创建云端定时任务"
        }
      }
    }
  },
  "de": {
    "sessions": {
      "title": "Chats",
      "active": "Chats",
      "archived": "Archiviert",
      "empty": "Noch keine Chats",
      "emptyArchived": "Keine archivierten Chats",
      "loadMore": "Mehr anzeigen",
      "pinnedGroup": "Angeheftet",
      "recentGroup": "Zuletzt",
      "listButton": "Verlauf",
      "search": "Chats durchsuchen",
      "clearSearch": "Suche löschen",
      "noMatches": "Keine Chats zu „{{query}}“",
      "closeList": "Chatliste schließen",
      "emptyHint": "Starte einen neuen Chat, um eine Aufgabe zu übergeben.",
      "emptyArchivedHint": "Archiviere einen Chat über sein ···-Menü, um die Liste aufzuräumen, ohne etwas zu löschen.",
      "archivedNotice": "Archivierte Chats sind aus der Liste entfernt, aber nicht gelöscht. Stelle einen wieder her, um weiterzuarbeiten.",
      "restore": "Wiederherstellen",
      "groups": {
        "today": "Heute",
        "yesterday": "Gestern",
        "week": "Letzte 7 Tage",
        "month": "Letzte 30 Tage",
        "older": "Älter"
      }
    },
    "newChat": "Neuer Chat",
    "untitled": "Neuer Chat",
    "pinned": "Angeheftet",
    "working": "Wird bearbeitet…",
    "queued": "Wartet auf einen freien Platz…",
    "loading": "Wird geladen…",
    "loadOlder": "Frühere Nachrichten anzeigen",
    "menu": {
      "label": "Chat-Aktionen",
      "rename": "Umbenennen",
      "pin": "Anheften",
      "unpin": "Lösen",
      "archive": "Archivieren",
      "unarchive": "Zurück zu den Chats",
      "delete": "Löschen"
    },
    "rename": {
      "title": "Chat umbenennen",
      "label": "Chat-Name"
    },
    "delete": {
      "title": "Diesen Chat löschen?",
      "message": "„{{title}}“ und seine Nachrichten werden gelöscht. Eine laufende Antwort wird gestoppt. Das lässt sich nicht rückgängig machen."
    },
    "empty": {
      "title": "KI-Shop-Assistent",
      "description": "Direkt verbunden mit Bestellungen, Lagerbestand, Creatorn, Käufer-Postfach und GMV Max — Ursachen ohne Tabellen-Upload prüfen oder Muster freigeben, Kampagnen entwerfen, Wissensdatenbank pflegen und Morgenberichte planen."
    },
    "starters": {
      "restockLabel": "10-Tage-Engpassprognose",
      "restockPrompt": "Berechne anhand der 7-Tage-Abverkaufsrate und des verfügbaren Bestands alle SKUs mit Engpassrisiko in den nächsten 10 Tagen inklusive Nachbestellmenge.",
      "reviewsLabel": "Retouren- & Bewertungsursachen",
      "reviewsPrompt": "Analysiere SKUs mit erhöhter 14-Tage-Retourenquote und neuen Negativbewertungen nach Größe, Qualität, Falschlieferung und Versand mit Käuferzitaten.",
      "creatorsLabel": "Einladungskontingent & Kampagne",
      "creatorsPrompt": "Prüfe das verbleibende wöchentliche Creator-Einladungskontingent und entwirf eine Kampagne für unsere Top-Produkte (vor Erstellung bestätigen).",
      "reportLabel": "Tägliches Feishu-/WeChat-Briefing",
      "reportPrompt": "Erstelle einen täglichen Bericht um 09:00 Uhr mit gestrigem GMV, Retourenauffälligkeiten und offenen Reklamationen für Feishu oder WeChat."
    },
    "channel": {
      "readOnly": "Dies ist ein Gespräch aus {{channel}}. Antworten können Sie nur in {{channel}}; hier wird es nur zum Lesen angezeigt.",
      "empty": "Noch keine Nachrichten aus {{channel}}.",
      "readOnlyTag": "Nur lesen"
    },
    "placeholder": "Frage zu Bestellungen, GMV Max, Creator-Mustern oder Käufer-Postfach stellen (/ für Vorlagen, Enter zum Senden)",
    "send": "Senden",
    "stop": "Stopp",
    "stopping": "Wird gestoppt…",
    "dismiss": "Schließen",
    "copy": "Kopieren",
    "copied": "Kopiert",
    "jumpToLatest": "Nach unten",
    "toggleRail": "Chatliste ein- oder ausblenden",
    "dropFiles": "Dateien zum Anhängen ablegen",
    "runStopped": "Gestoppt, bevor die Antwort fertig war.",
    "attach": {
      "label": "Dateien anhängen",
      "hint": "Dateien anhängen. Sie können sie auch hier ablegen oder einfügen.",
      "uploading": "Wird hochgeladen…",
      "failed": "Upload fehlgeschlagen: {{reason}}",
      "tooLarge": "Größer als 25 MB",
      "remove": "Entfernen"
    },
    "tool": {
      "running": "{{tool}} läuft",
      "done": "{{tool}} ausgeführt",
      "failed": "{{tool}} ist fehlgeschlagen"
    },
    "trace": {
      "done": "{{count}} Prüfung(en) abgeschlossen",
      "failed": "{{count}} Schritt(e) mit Fehler beendet"
    },
    "toolLabels": {
      "queryShopOrders": "Shop-Bestellungen und SKU-Abverkauf prüfen",
      "queryShopDiagnostics": "Shop-Kennzahlen und Zustand prüfen",
      "queryAffiliatePipeline": "Creator-Outreach und Musterstatus prüfen",
      "analyzeBadReviews": "Niedrige Bewertungen nach Ursachen clustern",
      "checkInventory": "Reichweite und Nachschub berechnen",
      "writeFile": "Exportdatei erstellen",
      "readFile": "Arbeitsbereichsdatei lesen"
    },
    "table": {
      "copy": "Tabelle kopieren",
      "exportCsv": "CSV exportieren",
      "rows": "{{count}} Zeilen"
    },
    "slash": {
      "heading": "Vorlagen",
      "trigger": "Vorlagen",
      "shopPrefix": "Für {{shop}}: ",
      "restockDesc": "Top-SKUs, Bestandsreichweite und Nachschubplan",
      "reviewsDesc": "1–3★ Bewertungen gruppieren und Antworten entwerfen",
      "creatorsDesc": "Wöchentliches Einladungskontingent prüfen und Zielkampagne entwerfen",
      "csLabel": "Kundenservice-Eskalationen prüfen",
      "csDesc": "Häufige Übergaben analysieren und Regeln schärfen",
      "csPrompt": "Analysiere die letzten Kundenservice-Eskalationen, gruppiere die Ursachen und schlage bessere Antwortregeln vor.",
      "reportDesc": "Tägliches 09:00-Briefing zu GMV, Retouren und Reklamationen planen",
      "footer": "↑↓ wählen · Enter einfügen · Esc schließen"
    },
    "shopScope": {
      "all": "Alle Shops"
    },
    "file": {
      "preview": "Vorschau",
      "download": "Herunterladen"
    },
    "preview": {
      "loading": "Datei wird geöffnet…",
      "failed": "Die Datei konnte nicht geöffnet werden",
      "close": "Schließen",
      "unsupported": "Dieser Dateityp kann hier nicht angezeigt werden. Laden Sie die Datei herunter, um sie zu öffnen.",
      "tooLarge": "Die Datei ist für eine Vorschau zu groß. Laden Sie sie herunter, um sie zu öffnen.",
      "truncated": "Die ersten {{count}} Zeilen werden angezeigt. Den Rest finden Sie in der heruntergeladenen Datei.",
      "sheets": "Tabellenblätter",
      "unavailableTitle": "Diese Datei ist nicht mehr verfügbar",
      "unavailable": "Dateien im Chat werden 24 Stunden aufbewahrt. Diese Datei ist abgelaufen oder wurde entfernt."
    },
    "runError": {
      "LEASE_EXPIRED": "Die Antwort wurde unterbrochen. Bitte senden Sie Ihre Nachricht erneut.",
      "NO_ACTIVE_SUBSCRIPTION": "Ihr Tarif enthält derzeit keinen Chat.",
      "QUOTA_EXCEEDED": "Ihr Nutzungskontingent für diesen Zeitraum ist aufgebraucht.",
      "TOOL_UNAVAILABLE": "Ein für diese Aufgabe benötigtes Werkzeug ist nicht verfügbar.",
      "MODEL_RESOURCE_EXHAUSTED": "Der KI-Dienst ist ausgelastet. Bitte versuchen Sie es gleich noch einmal.",
      "MODEL_ERROR": "Der KI-Dienst hat einen Fehler gemeldet. Bitte versuchen Sie es erneut.",
      "RUN_TIMEOUT": "Die Antwort hat zu lange gedauert und wurde gestoppt.",
      "CONTEXT_OVERFLOW": "Diese Unterhaltung ist zu lang, um fortzufahren. Starten Sie einen neuen Chat.",
      "TOOL_ERROR": "Bei dieser Aufgabe ist ein Werkzeug fehlgeschlagen.",
      "NO_TEXT": "Die KI hat keine Antwort geschrieben. Bitte versuchen Sie es erneut.",
      "SKILL_BUNDLE_MISMATCH": "Der Assistent wurde während der Arbeit aktualisiert. Bitte senden Sie Ihre Nachricht erneut.",
      "PROTECTED_SKILL_CONTENT": "Dieser Teil des integrierten Expertenwissens kann nicht wörtlich weitergegeben werden. Formulieren Sie Ihre Frage anders.",
      "INTERNAL": "Auf unserer Seite ist etwas schiefgelaufen. Bitte versuchen Sie es erneut.",
      "UNKNOWN": "Die Antwort konnte nicht abgeschlossen werden."
    },
    "error": {
      "loadChats": "Ihre Chats konnten nicht geladen werden",
      "loadMoreChats": "Weitere Chats konnten nicht geladen werden",
      "startChat": "Der Chat konnte nicht gestartet werden",
      "loadChat": "Dieser Chat konnte nicht geöffnet werden",
      "loadOlder": "Frühere Nachrichten konnten nicht geladen werden",
      "rename": "Der Chat konnte nicht umbenannt werden",
      "pin": "Der Chat konnte nicht angeheftet werden",
      "archive": "Der Chat konnte nicht archiviert werden",
      "delete": "Der Chat konnte nicht gelöscht werden",
      "send": "Ihre Nachricht wurde nicht gesendet",
      "channelReadOnly": "Dieser Chat gehört zu einer Messaging-App und kann hier nicht beantwortet werden",
      "abort": "Die Antwort konnte nicht gestoppt werden",
      "download": "Die Datei konnte nicht heruntergeladen werden",
      "fileUnavailable": "Diese Datei ist nicht mehr verfügbar. Dateien werden 24 Stunden aufbewahrt.",
      "applyEvent": "Die Antwort konnte nicht aktualisiert werden",
      "resume": "Die Antwort konnte nicht nachgeladen werden"
    },
    "deck": {
      "trustAria": "Live-Shop-Verbindung und Sicherheitsgrenzen",
      "shopsConnected": "Live-Daten verbunden · {{count}} Shop(s) (kein Tabellen-Upload nötig)",
      "noShopsConnected": "Noch kein Shop verbunden · Shop verbinden für Echtzeit-Betriebsdaten",
      "connectShopCta": "Shop verbinden",
      "guardrailAdsReadOnly": "GMV Max: reiner Lesezugriff, ändert nie Budgets oder Gebote",
      "guardrailConfirmWrite": "Wichtige Schreibaktionen fragen vor Ausführung nach Bestätigung",
      "tabsAria": "Kernfähigkeiten des KI-Shop-Assistenten",
      "badges": {
        "liveQuery": "Live-Abfrage",
        "readOnly": "Nur Leseanalyse",
        "actionable": "Ausführbare Aktion",
        "scheduledPush": "Geplanter Push"
      },
      "tabs": {
        "opsInventory": "Betrieb & Bestand",
        "gmvMax": "GMV Max-Diagnose",
        "affiliateSample": "Creator & Muster",
        "csKnowledge": "Support & Wissensbasis",
        "scheduledBriefings": "Geplante Briefings"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Retourenquote & Negativbewertungen nach Ursache",
          "prompt": "Prüfe SKUs mit hoher 14-Tage-Retourenquote und neuen Negativbewertungen nach Größe, Material, Falschlieferung und Versand inklusive Käuferzitaten.",
          "outcome": "→ Ergebnis: SKU-Retourengründe-Ranking & Originalzitate aus Bewertungen"
        },
        "stockoutForecast": {
          "title": "10-Tage-Out-of-Stock-Risiko nach 7-Tage-Abverkauf",
          "prompt": "Berechne aus dem 7-Tage-Tagesabsatz und dem freien Bestand alle SKUs mit Ausverkaufsrisiko in 10 Tagen samt empfohlener Nachschubmenge.",
          "outcome": "→ Ergebnis: Reichweiten-Warnliste & empfohlene Nachbestellmengen"
        },
        "abnormalPackages": {
          "title": "Überfällige Abholung & stockende Pakete prüfen",
          "prompt": "Finde Bestellungen mit überfälliger Übergabe, stehendem Tracking oder knapper SLA-Frist, sortiert nach Dringlichkeit.",
          "outcome": "→ Ergebnis: Liste gefährdeter Sendungen & Prioritäten zur Nachverfolgung"
        },
        "spsDeductions": {
          "title": "Shop-Gesundheit (SPS) Punktabzüge aufschlüsseln",
          "prompt": "Lade aktuelle SPS-Teilmetriken, identifiziere die größten Abzugsfaktoren und zeige den 7-Tage-Trend.",
          "outcome": "→ Ergebnis: SPS-Schwachstellenanalyse & priorisierte Maßnahmen"
        },
        "creativeRetention": {
          "title": "2s/6s-Retention bei Creatives mit hohem Spend & niedrigem Netto-ROI",
          "prompt": "Untersuche 7-Tage-Creatives mit hohen Ausgaben und schwachem Netto-ROI anhand der 2s-/6s-Haltequote auf Hook-Schwächen.",
          "outcome": "→ Ergebnis: 2s/6s-Creative-Scorecard (reine Leseanalyse)"
        },
        "returnErodingProfit": {
          "title": "Steigende Werbeausgaben bei gewinnfressenden Retouren",
          "prompt": "Gleiche 14-Tage-GMV-Max-Ausgabenwachstum mit realen Retourenquoten ab, um Produkte zu finden, bei denen Retouren die Marge aufzehren.",
          "outcome": "→ Ergebnis: Netto-ROI nach Retouren & Liste unrentabler Produktlinks"
        },
        "heroScalingGap": {
          "title": "Skalierungsengpässe & Creative-Lücken bei Top-SKUs",
          "prompt": "Vergleiche 7-Tage-Spend-Tempo, Conversion-Rate und aktive Creative-Anzahl, um Hauptprodukte mit fehlendem Creative-Nachschub zu finden.",
          "outcome": "→ Ergebnis: Creative-Sättigungscheck & Nachproduktions-Priorität"
        },
        "paidVsOrganic": {
          "title": "Werbeausgaben-Änderung vs. organischer GMV-Anteil",
          "prompt": "Vergleiche 7-Tage-Verschiebungen zwischen Anzeigen- und organischem Umsatz, um stark werbeabhängige Produkte zu erkennen.",
          "outcome": "→ Ergebnis: Paid-vs.-Organic-Umsatzstruktur (ohne Budgetänderung)"
        },
        "quotaAndCampaign": {
          "title": "Wochenkontingent prüfen & Zielkampagne entwerfen",
          "prompt": "Prüfe das verbleibende wöchentliche Creator-Einladungskontingent je Shop und entwirf einen Kampagnenplan für Top-Seller (vor Erstellung bestätigen).",
          "outcome": "→ Aktion: Echtzeit-Kontingent prüfen & Kampagnenentwurf nach Bestätigung anlegen"
        },
        "sampleApprovalList": {
          "title": "Offene Musteranfragen nach Creator-Verkaufsleistung filtern",
          "prompt": "Bewerte offene Musteranfragen anhand von aktuellem Creator-GMV, Video-Erfüllungsquote und Kategorie-Fit für eine Freigabeempfehlung.",
          "outcome": "→ Aktion: Empfohlene Muster-Freigabeliste erstellen, Ausführung nach Bestätigung"
        },
        "protectCreator": {
          "title": "Top-Creator auf Schutzliste gegen Auto-Nachrichten setzen",
          "prompt": "Setze Creator @creator_handle auf die Shop-Schutzliste, damit automatische Einladungen oder Erinnerungen nicht gesendet werden.",
          "outcome": "→ Aktion: Eingabefeld mit @Handle vorbefüllen, Speichern nach Bestätigung"
        },
        "overdueSampleCreators": {
          "title": "Überfällige Muster-Creator ohne Video priorisieren",
          "prompt": "Liste Creator auf, deren Muster seit über 7 Tagen zugestellt ist, ohne dass ein Video erschien, sortiert nach GMV samt Follow-up-Entwurf.",
          "outcome": "→ Ergebnis: Priorisierte Creator-Erinnerungsliste & höfliche DM-Vorlagen"
        },
        "escalationReview": {
          "title": "Häufige Übergaben an Mitarbeiter & Regellücken prüfen",
          "prompt": "Analysiere die häufigsten Gründe für menschliche Eskalationen der letzten 7 Tage und schlage konkrete Ergänzungen der Support-Regeln vor.",
          "outcome": "→ Ergebnis: Eskalationsgründe-Tabelle & konkrete Regelvorschläge"
        },
        "unpaidRecoveryLift": {
          "title": "Inkrementellen Effekt von Zahlungserinnerungen messen",
          "prompt": "Vergleiche Zahlungsrate und gewonnenen Umsatz der Erinnerungsgruppe mit der Kontrollgruppe aus den Zahlungserinnerungs-Experimenten.",
          "outcome": "→ Ergebnis: Conversion-Vergleich vs. Kontrollgruppe & Netto-Zusatz-GMV"
        },
        "writeProductKnowledge": {
          "title": "Größen- & Servicehinweise in Produkt-Wissensbasis speichern",
          "prompt": "Speichere folgende Größen- und Rückgabehinweise für [Produktname oder SKU] in der shopübergreifenden Wissensdatenbank: [Hinweise einfügen]",
          "outcome": "→ Aktion: Eingabefeld vorbefüllen, Speichern in Wissensbasis nach Bestätigung"
        },
        "pendingAfterSales": {
          "title": "Offene Retourenanträge & Streitfallrisiken bündeln",
          "prompt": "Lade offene Rückgabe- und Erstattungsanträge sortiert nach Bestellwert, Grund und SLA-Frist zur schnellen Risikoprüfung.",
          "outcome": "→ Ergebnis: Priorisierte Retouren-Warteschlange & SLA-Risikohinweise"
        },
        "dailyMorningBriefing": {
          "title": "Tägliches 09:00-Briefing zu Umsatz, Retouren & Reklamationen",
          "prompt": "Erstelle einen täglichen Task um 09:00 Uhr: gestrigen GMV, Retourenausreißer und offene Reklamationen an [Feishu/WeChat-Empfänger] senden.",
          "outcome": "→ Aktion: Zeit & Kanal im Eingabefeld bestätigen, Cloud-Zeitplan erstellen"
        },
        "weeklyOverdueCreators": {
          "title": "Montagsliste überfälliger Muster-Creator planen",
          "prompt": "Erstelle einen wöchentlichen Task (Montag 10:00 Uhr) mit allen Creatorn über 7 Tage nach Mustererhalt ohne Video an [Feishu/WeChat-Empfänger].",
          "outcome": "→ Aktion: Zeitplan & Empfänger bestätigen, wöchentlichen Push anlegen"
        },
        "dailyStockoutAlert": {
          "title": "Tägliche Bestandsprüfung für Top-SKUs planen",
          "prompt": "Erstelle eine tägliche Bestandsprüfung um 14:00 Uhr für aktive Top-SKUs unter [10] Tagen Reichweite mit Push an [Feishu/WeChat-Empfänger].",
          "outcome": "→ Aktion: Warnschwelle & Kanal bestätigen, täglichen Bestandsalarm planen"
        },
        "dailySpsWatch": {
          "title": "Täglichen Shop-Gesundheits- (SPS) & Bewertungsbericht planen",
          "prompt": "Erstelle einen täglichen Check um 09:30 Uhr zu SPS-Änderungen und neuen 1–2-Sterne-Bewertungen mit Versand an [Feishu/WeChat-Empfänger].",
          "outcome": "→ Aktion: Prüfzeit & Kanal bestätigen, geplanten Cloud-Task anlegen"
        }
      }
    }
  },
  "es": {
    "sessions": {
      "title": "Chats",
      "active": "Chats",
      "archived": "Archivados",
      "empty": "Aún no hay chats",
      "emptyArchived": "No hay chats archivados",
      "loadMore": "Mostrar más",
      "pinnedGroup": "Fijados",
      "recentGroup": "Recientes",
      "listButton": "Historial",
      "search": "Buscar chats",
      "clearSearch": "Borrar búsqueda",
      "noMatches": "Ningún chat coincide con “{{query}}”",
      "closeList": "Cerrar lista de chats",
      "emptyHint": "Inicia un chat nuevo para delegar una tarea.",
      "emptyArchivedHint": "Archiva un chat desde su menú ··· para ordenar la lista sin borrar nada.",
      "archivedNotice": "Los chats archivados salen de la lista pero no se eliminan. Restaura uno para seguir trabajando en él.",
      "restore": "Restaurar",
      "groups": {
        "today": "Hoy",
        "yesterday": "Ayer",
        "week": "Últimos 7 días",
        "month": "Últimos 30 días",
        "older": "Anteriores"
      }
    },
    "newChat": "Nuevo chat",
    "untitled": "Nuevo chat",
    "pinned": "Fijado",
    "working": "Trabajando…",
    "queued": "Esperando un hueco libre…",
    "loading": "Cargando…",
    "loadOlder": "Mostrar mensajes anteriores",
    "menu": {
      "label": "Acciones del chat",
      "rename": "Cambiar nombre",
      "pin": "Fijar",
      "unpin": "Dejar de fijar",
      "archive": "Archivar",
      "unarchive": "Volver a los chats",
      "delete": "Eliminar"
    },
    "rename": {
      "title": "Cambiar el nombre del chat",
      "label": "Nombre del chat"
    },
    "delete": {
      "title": "¿Eliminar este chat?",
      "message": "«{{title}}» y sus mensajes se eliminarán. Si hay una respuesta en curso, se detendrá. Esta acción no se puede deshacer."
    },
    "empty": {
      "title": "Asistente IA de Operaciones",
      "description": "Conectado a pedidos, inventario, creadores, bandeja de compradores y GMV Max: investiga causas sin subir hojas de cálculo o aprueba muestras, redacta campañas, actualiza conocimiento y programa reportes matutinos."
    },
    "starters": {
      "restockLabel": "Riesgo de quiebre a 10 días",
      "restockPrompt": "Calcula los SKU con riesgo de agotarse en 10 días según la venta diaria de los últimos 7 días y el stock disponible, con cantidad sugerida de reposición.",
      "reviewsLabel": "Atribución de devoluciones y reseñas",
      "reviewsPrompt": "Analiza los SKU con alta tasa de devolución y malas reseñas en los últimos 14 días por talla, calidad, envío o error de preparación con citas reales.",
      "creatorsLabel": "Cuota semanal y plan de campaña",
      "creatorsPrompt": "Consulta la cuota semanal restante de invitaciones dirigidas y redacta un plan de campaña para los productos de mayor conversión (confirmar antes de crear).",
      "reportLabel": "Reporte diario a Feishu / WeChat",
      "reportPrompt": "Programa un reporte diario a las 09:00 con el GMV de ayer, anomalías de devoluciones y posventas pendientes hacia Feishu o WeChat."
    },
    "channel": {
      "readOnly": "Esta es una conversación de {{channel}}. Solo puedes responder en {{channel}}; aquí se muestra únicamente para leerla.",
      "empty": "Aún no hay mensajes de {{channel}}.",
      "readOnlyTag": "Solo lectura"
    },
    "placeholder": "Pregunta sobre pedidos, GMV Max, muestras de creadores o soporte (/ para plantillas, Enter para enviar)",
    "send": "Enviar",
    "stop": "Detener",
    "stopping": "Deteniendo…",
    "dismiss": "Cerrar",
    "copy": "Copiar",
    "copied": "Copiado",
    "jumpToLatest": "Ir al final",
    "toggleRail": "Mostrar u ocultar chats",
    "dropFiles": "Suelta archivos para adjuntar",
    "runStopped": "Se detuvo antes de terminar la respuesta.",
    "attach": {
      "label": "Adjuntar archivos",
      "hint": "Adjunta archivos. También puedes soltarlos o pegarlos aquí.",
      "uploading": "Subiendo…",
      "failed": "Error al subir: {{reason}}",
      "tooLarge": "Supera los 25 MB",
      "remove": "Quitar"
    },
    "tool": {
      "running": "Ejecutando {{tool}}",
      "done": "{{tool}} ejecutada",
      "failed": "{{tool}} falló"
    },
    "trace": {
      "done": "{{count}} comprobación(es) completada(s)",
      "failed": "Detenido tras {{count}} paso(s) con incidencias"
    },
    "toolLabels": {
      "queryShopOrders": "Consultando pedidos recientes y rotación de SKUs",
      "queryShopDiagnostics": "Revisando métricas y estado de la tienda",
      "queryAffiliatePipeline": "Revisando creadores y envíos de muestras",
      "analyzeBadReviews": "Agrupando reseñas negativas recientes",
      "checkInventory": "Calculando días de inventario y reposición",
      "writeFile": "Preparando archivo descargable",
      "readFile": "Leyendo archivo del espacio de trabajo"
    },
    "table": {
      "copy": "Copiar tabla",
      "exportCsv": "Exportar CSV",
      "rows": "{{count}} filas"
    },
    "slash": {
      "heading": "Flujos rápidos",
      "trigger": "Flujos",
      "shopPrefix": "Para {{shop}}: ",
      "restockDesc": "Top SKUs, días de stock y plan de reposición",
      "reviewsDesc": "Agrupa quejas de 1–3★ y redacta respuestas",
      "creatorsDesc": "Consultar cuota semanal de invitaciones y redactar campaña dirigida",
      "csLabel": "Auditoría de escalaciones de soporte",
      "csDesc": "Detecta motivos frecuentes de pase a agente humano",
      "csPrompt": "Audita las escalaciones recientes de atención al cliente, agrupa sus causas y propone reglas más precisas.",
      "reportDesc": "Programar reporte diario 09:00 de GMV, devoluciones y posventa",
      "footer": "↑↓ elegir · Intro insertar · Esc cerrar"
    },
    "shopScope": {
      "all": "Todas las tiendas"
    },
    "file": {
      "preview": "Vista previa",
      "download": "Descargar"
    },
    "preview": {
      "loading": "Abriendo el archivo…",
      "failed": "No se pudo abrir el archivo",
      "close": "Cerrar",
      "unsupported": "Este tipo de archivo no se puede previsualizar aquí. Descárgalo para abrirlo.",
      "tooLarge": "El archivo es demasiado grande para la vista previa. Descárgalo para abrirlo.",
      "truncated": "Se muestran las primeras {{count}} filas. Descarga el archivo para ver el resto.",
      "sheets": "Hojas",
      "unavailableTitle": "Este archivo ya no está disponible",
      "unavailable": "Los archivos del chat se conservan 24 horas, así que este ha caducado o se ha eliminado."
    },
    "runError": {
      "LEASE_EXPIRED": "La respuesta se interrumpió. Vuelve a enviar tu mensaje.",
      "NO_ACTIVE_SUBSCRIPTION": "Tu plan actual no incluye el chat.",
      "QUOTA_EXCEEDED": "Has agotado tu cuota de uso de este periodo.",
      "TOOL_UNAVAILABLE": "Una herramienta necesaria para esta tarea no está disponible.",
      "MODEL_RESOURCE_EXHAUSTED": "El servicio de IA está ocupado. Inténtalo de nuevo en un momento.",
      "MODEL_ERROR": "El servicio de IA devolvió un error. Inténtalo de nuevo.",
      "RUN_TIMEOUT": "La respuesta tardó demasiado y se detuvo.",
      "CONTEXT_OVERFLOW": "Esta conversación es demasiado larga para continuar. Inicia un chat nuevo.",
      "TOOL_ERROR": "Una herramienta falló al trabajar en esta tarea.",
      "NO_TEXT": "La IA terminó sin escribir una respuesta. Inténtalo de nuevo.",
      "SKILL_BUNDLE_MISMATCH": "El asistente se actualizó mientras trabajaba. Vuelve a enviar tu mensaje.",
      "PROTECTED_SKILL_CONTENT": "Esta parte del material experto integrado no se puede compartir textualmente. Pregunta de otra forma.",
      "INTERNAL": "Algo falló por nuestra parte. Inténtalo de nuevo.",
      "UNKNOWN": "No se pudo completar la respuesta."
    },
    "error": {
      "loadChats": "No se pudieron cargar tus chats",
      "loadMoreChats": "No se pudieron cargar más chats",
      "startChat": "No se pudo iniciar el chat",
      "loadChat": "No se pudo abrir este chat",
      "loadOlder": "No se pudieron cargar los mensajes anteriores",
      "rename": "No se pudo cambiar el nombre del chat",
      "pin": "No se pudo fijar el chat",
      "archive": "No se pudo archivar el chat",
      "delete": "No se pudo eliminar el chat",
      "send": "Tu mensaje no se envió",
      "channelReadOnly": "Este chat pertenece a una app de mensajería y no se puede responder aquí",
      "abort": "No se pudo detener la respuesta",
      "download": "No se pudo descargar el archivo",
      "fileUnavailable": "Este archivo ya no está disponible. Los archivos se conservan 24 horas.",
      "applyEvent": "No se pudo actualizar la respuesta",
      "resume": "No se pudo recuperar la respuesta"
    },
    "deck": {
      "trustAria": "Conexión en vivo de tiendas y límites de seguridad",
      "shopsConnected": "Datos en vivo conectados · {{count}} tienda(s) (sin subir tablas)",
      "noShopsConnected": "Sin tienda conectada · Vincula una tienda para consultar datos en vivo",
      "connectShopCta": "Conectar tienda",
      "guardrailAdsReadOnly": "Anuncios GMV Max: solo lectura, nunca modifica presupuestos ni pujas",
      "guardrailConfirmWrite": "Las acciones de escritura importantes piden confirmación previa",
      "tabsAria": "Categorías de capacidades del Asistente IA",
      "badges": {
        "liveQuery": "Consulta en vivo",
        "readOnly": "Solo lectura",
        "actionable": "Acción ejecutable",
        "scheduledPush": "Envío programado"
      },
      "tabs": {
        "opsInventory": "Operación e inventario",
        "gmvMax": "Diagnóstico GMV Max",
        "affiliateSample": "Creadores y muestras",
        "csKnowledge": "Soporte y conocimiento",
        "scheduledBriefings": "Reportes programados"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Atribución de devoluciones y reseñas negativas",
          "prompt": "Revisa los SKU con mayores devoluciones y reseñas negativas en 14 días, agrupados por talla, material, envío o artículo incorrecto con citas de compradores.",
          "outcome": "→ Resultado: Ranking de causas de devolución por SKU y voz del comprador"
        },
        "stockoutForecast": {
          "title": "Pronóstico de quiebre de stock a 10 días",
          "prompt": "Con la venta media diaria de 7 días y el stock disponible, calcula los SKU en riesgo de agotarse en 10 días y sugiere cantidades de reposición.",
          "outcome": "→ Resultado: Lista de alerta de cobertura y cantidades sugeridas de compra"
        },
        "abnormalPackages": {
          "title": "Paquetes sin recolección o detenidos en tránsito",
          "prompt": "Detecta pedidos con recolección vencida, seguimiento detenido o próximos al límite SLA de cumplimiento, ordenados por urgencia.",
          "outcome": "→ Resultado: Lista de paquetes en riesgo SLA y prioridad de seguimiento"
        },
        "spsDeductions": {
          "title": "Desglose de penalizaciones en Salud de la tienda (SPS)",
          "prompt": "Extrae los subindicadores actuales de SPS, identifica qué métricas restan puntos y muestra la variación de los últimos 7 días.",
          "outcome": "→ Resultado: Diagnóstico de métricas SPS débiles y plan de mejora"
        },
        "creativeRetention": {
          "title": "Chequeo de retención 2s/6s en creativos de alto gasto y bajo ROI neto",
          "prompt": "Analiza creativos con alto gasto en 7 días pero bajo ROI neto usando tasas de visualización de 2s y 6s para detectar caída inicial.",
          "outcome": "→ Resultado: Tabla de retención 2s/6s de creativos (análisis de solo lectura)"
        },
        "returnErodingProfit": {
          "title": "Productos con más gasto publicitario pero margen comido por devoluciones",
          "prompt": "Cruza el aumento de gasto GMV Max de 14 días con la tasa real de reembolsos para detectar enlaces cuyo margen neto se pierde en devoluciones.",
          "outcome": "→ Resultado: Comparativa de ROI neto real tras devoluciones"
        },
        "heroScalingGap": {
          "title": "Cuellos de botella y falta de creativos en SKU principales",
          "prompt": "Compara ritmo de gasto de 7 días, conversión y número de creativos activos en GMV Max para detectar productos estrella sin relevo creativo.",
          "outcome": "→ Resultado: Saturación de creativos activos y prioridad de reposición"
        },
        "paidVsOrganic": {
          "title": "Cruce de variación publicitaria frente a ventas orgánicas",
          "prompt": "Compara cambios de 7 días entre GMV pagado y orgánico para identificar productos cuyas ventas orgánicas caen al frenar anuncios.",
          "outcome": "→ Resultado: Mezcla de GMV pagado vs. orgánico (sin tocar presupuestos)"
        },
        "quotaAndCampaign": {
          "title": "Consultar cuota semanal y redactar campaña dirigida",
          "prompt": "Consulta la cuota semanal restante de invitaciones dirigidas por tienda y redacta una propuesta de campaña para productos líderes (confirmar antes de crear).",
          "outcome": "→ Acción: Verificar cuota en vivo y crear borrador tras confirmación"
        },
        "sampleApprovalList": {
          "title": "Filtrar solicitudes de muestras pendientes según ventas del creador",
          "prompt": "Evalúa solicitudes de muestras pendientes según GMV reciente del creador, tasa de publicación y afinidad para sugerir una lista de aprobación.",
          "outcome": "→ Acción: Generar lista sugerida de aprobación, ejecutada tras confirmar"
        },
        "protectCreator": {
          "title": "Añadir creadores VIP a lista protegida sin mensajes automáticos",
          "prompt": "Añade al creador @cuenta_creador a la lista de protección para evitar invitaciones o recordatorios automáticos de la IA.",
          "outcome": "→ Acción: Rellenar cuadro con @creador y guardar previa confirmación"
        },
        "overdueSampleCreators": {
          "title": "Priorizar seguimiento a creadores con muestras vencidas sin video",
          "prompt": "Lista creadores con muestras entregadas hace más de 7 días sin video publicado, ordenados por GMV histórico y con mensaje cordial de seguimiento.",
          "outcome": "→ Resultado: Lista priorizada de seguimiento y mensajes listos"
        },
        "escalationReview": {
          "title": "Auditar motivos frecuentes de paso a agente humano",
          "prompt": "Revisa las conversaciones transferidas a humanos en los últimos 7 días, detecta vacíos en reglas o fichas y sugiere mejoras concretas.",
          "outcome": "→ Resultado: Distribución de causas de escalado y mejoras de reglas"
        },
        "unpaidRecoveryLift": {
          "title": "Medir incremento real de recordatorios de pago vs. grupo control",
          "prompt": "Consulta los experimentos de recordatorio de pedidos impagos y compara la conversión frente al grupo control para medir el GMV neto recuperado.",
          "outcome": "→ Resultado: Conversión experimental vs. control y GMV incremental"
        },
        "writeProductKnowledge": {
          "title": "Guardar guía de tallas y posventa en la base de conocimiento",
          "prompt": "Guarda estas notas de tallas y posventa en la base de conocimiento multi-tienda para [Producto o SKU]: [Pegar guía de tallas o devolución]",
          "outcome": "→ Acción: Rellenar cuadro para completar producto y guardar al confirmar"
        },
        "pendingAfterSales": {
          "title": "Resumir devoluciones pendientes y riesgos de disputa SLA",
          "prompt": "Extrae solicitudes de devolución y reembolso pendientes ordenadas por importe, motivo y plazo SLA para priorizar revisiones.",
          "outcome": "→ Resultado: Cola priorizada de posventa y alertas de plazo SLA"
        },
        "dailyMorningBriefing": {
          "title": "Crear reporte diario 9:00 de ventas, devoluciones y posventa",
          "prompt": "Crea un reporte programado diario a las 09:00 con el GMV de ayer, picos de devolución y posventas pendientes enviado a [destinatario Feishu/WeChat].",
          "outcome": "→ Acción: Rellenar hora y canal para crear tarea programada en la nube"
        },
        "weeklyOverdueCreators": {
          "title": "Programar lista cada lunes de creadores con muestra sin video",
          "prompt": "Crea una tarea semanal cada lunes a las 10:00 con los creadores que recibieron muestra hace más de 7 días sin publicar, enviada a [Feishu/WeChat].",
          "outcome": "→ Acción: Confirmar horario y destinatario para envío semanal"
        },
        "dailyStockoutAlert": {
          "title": "Programar patrulla diaria de stock crítico en SKU estrella",
          "prompt": "Crea una revisión diaria a las 14:00 para SKU activos con menos de [10] días de cobertura y envía alertas a [destinatario Feishu/WeChat].",
          "outcome": "→ Acción: Confirmar umbral de días y canal para alerta diaria"
        },
        "dailySpsWatch": {
          "title": "Programar resumen diario de Salud de tienda (SPS) y reseñas bajas",
          "prompt": "Crea una patrulla diaria a las 09:30 sobre cambios en puntuación SPS y nuevas reseñas de 1–2 estrellas enviada a [destinatario Feishu/WeChat].",
          "outcome": "→ Acción: Confirmar hora y canal para crear tarea en la nube"
        }
      }
    }
  },
  "fr": {
    "sessions": {
      "title": "Conversations",
      "active": "Conversations",
      "archived": "Archivées",
      "empty": "Aucune conversation pour l’instant",
      "emptyArchived": "Aucune conversation archivée",
      "loadMore": "Afficher plus",
      "pinnedGroup": "Épinglées",
      "recentGroup": "Récentes",
      "listButton": "Historique",
      "search": "Rechercher des discussions",
      "clearSearch": "Effacer la recherche",
      "noMatches": "Aucune discussion ne correspond à « {{query}} »",
      "closeList": "Fermer la liste",
      "emptyHint": "Lancez une nouvelle discussion pour confier une tâche.",
      "emptyArchivedHint": "Archivez une discussion depuis son menu ··· pour alléger la liste sans rien supprimer.",
      "archivedNotice": "Les discussions archivées quittent la liste sans être supprimées. Restaurez-en une pour continuer.",
      "restore": "Restaurer",
      "groups": {
        "today": "Aujourd’hui",
        "yesterday": "Hier",
        "week": "7 derniers jours",
        "month": "30 derniers jours",
        "older": "Plus anciennes"
      }
    },
    "newChat": "Nouvelle conversation",
    "untitled": "Nouvelle conversation",
    "pinned": "Épinglée",
    "working": "En cours…",
    "queued": "En attente d’une place libre…",
    "loading": "Chargement…",
    "loadOlder": "Afficher les messages précédents",
    "menu": {
      "label": "Actions de la conversation",
      "rename": "Renommer",
      "pin": "Épingler",
      "unpin": "Désépingler",
      "archive": "Archiver",
      "unarchive": "Remettre dans les conversations",
      "delete": "Supprimer"
    },
    "rename": {
      "title": "Renommer la conversation",
      "label": "Nom de la conversation"
    },
    "delete": {
      "title": "Supprimer cette conversation ?",
      "message": "« {{title}} » et ses messages seront supprimés. Une réponse en cours sera arrêtée. Cette action est irréversible."
    },
    "empty": {
      "title": "Assistant IA Opérations",
      "description": "Connecté aux commandes, stocks, créateurs, messages acheteurs et données GMV Max — croisez les causes sans importer de tableurs, validez les échantillons, préparez vos campagnes, enrichissez la base produit et planifiez vos briefings."
    },
    "starters": {
      "restockLabel": "Risque de rupture à 10 jours",
      "restockPrompt": "Calcule les SKU risquant la rupture sous 10 jours selon les ventes quotidiennes des 7 derniers jours et le stock disponible, avec quantités de réassort.",
      "reviewsLabel": "Causes retours & avis négatifs",
      "reviewsPrompt": "Analyse les SKU ayant une hausse de retours et d’avis négatifs sur 14 jours par taille, qualité, erreur colis et livraison avec verbatims clients.",
      "creatorsLabel": "Quota d’invitations & campagne",
      "creatorsPrompt": "Vérifie le quota hebdomadaire restant d’invitations ciblées et prépare un plan de campagne sur nos produits phares (confirmer avant création).",
      "reportLabel": "Briefing quotidien Feishu / WeChat",
      "reportPrompt": "Planifie un briefing quotidien à 09h00 résumant le GMV d’hier, les hausses de retours et les demandes SAV en attente sur Feishu ou WeChat."
    },
    "channel": {
      "readOnly": "Ceci est une conversation de {{channel}}. Vous ne pouvez répondre que dans {{channel}} ; elle est affichée ici en lecture seule.",
      "empty": "Aucun message de {{channel}} pour le moment.",
      "readOnlyTag": "Lecture seule"
    },
    "placeholder": "Posez une question sur les commandes, GMV Max, échantillons ou messages acheteurs (/ pour les modèles, Entrée pour envoyer)",
    "send": "Envoyer",
    "stop": "Arrêter",
    "stopping": "Arrêt en cours…",
    "dismiss": "Fermer",
    "copy": "Copier",
    "copied": "Copié",
    "jumpToLatest": "Aller en bas",
    "toggleRail": "Afficher ou masquer la liste",
    "dropFiles": "Déposez les fichiers pour les joindre",
    "runStopped": "Arrêtée avant la fin de la réponse.",
    "attach": {
      "label": "Joindre des fichiers",
      "hint": "Joindre des fichiers. Vous pouvez aussi les déposer ou les coller ici.",
      "uploading": "Envoi en cours…",
      "failed": "Échec de l’envoi : {{reason}}",
      "tooLarge": "Plus de 25 Mo",
      "remove": "Retirer"
    },
    "tool": {
      "running": "{{tool}} en cours",
      "done": "{{tool}} exécuté",
      "failed": "{{tool}} a échoué"
    },
    "trace": {
      "done": "{{count}} vérification(s) terminée(s)",
      "failed": "{{count}} étape(s) avec erreur"
    },
    "toolLabels": {
      "queryShopOrders": "Analyse des commandes et rotations SKU",
      "queryShopDiagnostics": "Audit des indicateurs de la boutique",
      "queryAffiliatePipeline": "Suivi des créateurs et échantillons",
      "analyzeBadReviews": "Analyse des avis négatifs récents",
      "checkInventory": "Calcul de couverture de stock et réassort",
      "writeFile": "Préparation du fichier d'export",
      "readFile": "Lecture d'un fichier de travail"
    },
    "table": {
      "copy": "Copier le tableau",
      "exportCsv": "Exporter CSV",
      "rows": "{{count}} lignes"
    },
    "slash": {
      "heading": "Actions rapides",
      "trigger": "Actions",
      "shopPrefix": "Pour {{shop}} : ",
      "restockDesc": "Top SKUs, couverture de stock et plan de réassort",
      "reviewsDesc": "Synthèse des avis 1–3★ et réponses proposées",
      "creatorsDesc": "Vérifier le quota d’invitations ciblées et préparer une campagne",
      "csLabel": "Audit des escalades SAV",
      "csDesc": "Identifier les transferts fréquents et affiner les règles",
      "csPrompt": "Audite les escalades SAV récentes, regroupe les causes fréquentes et propose des règles de réponse plus précises.",
      "reportDesc": "Planifier un briefing quotidien 09h00 GMV, retours et SAV",
      "footer": "↑↓ choisir · Entrée insérer · Échap fermer"
    },
    "shopScope": {
      "all": "Toutes les boutiques"
    },
    "file": {
      "preview": "Aperçu",
      "download": "Télécharger"
    },
    "preview": {
      "loading": "Ouverture du fichier…",
      "failed": "Impossible d’ouvrir le fichier",
      "close": "Fermer",
      "unsupported": "Ce type de fichier ne peut pas être prévisualisé ici. Téléchargez-le pour l’ouvrir.",
      "tooLarge": "Ce fichier est trop volumineux pour l’aperçu. Téléchargez-le pour l’ouvrir.",
      "truncated": "Les {{count}} premières lignes sont affichées. Téléchargez le fichier pour voir le reste.",
      "sheets": "Feuilles",
      "unavailableTitle": "Ce fichier n’est plus disponible",
      "unavailable": "Les fichiers du chat sont conservés 24 heures : celui-ci a expiré ou a été supprimé."
    },
    "runError": {
      "LEASE_EXPIRED": "La réponse a été interrompue. Veuillez renvoyer votre message.",
      "NO_ACTIVE_SUBSCRIPTION": "Votre formule n’inclut pas la conversation pour le moment.",
      "QUOTA_EXCEEDED": "Votre quota d’utilisation pour cette période est épuisé.",
      "TOOL_UNAVAILABLE": "Un outil nécessaire à cette tâche n’est pas disponible.",
      "MODEL_RESOURCE_EXHAUSTED": "Le service d’IA est surchargé. Réessayez dans un instant.",
      "MODEL_ERROR": "Le service d’IA a renvoyé une erreur. Veuillez réessayer.",
      "RUN_TIMEOUT": "La réponse a pris trop de temps et a été arrêtée.",
      "CONTEXT_OVERFLOW": "Cette conversation est trop longue pour continuer. Démarrez une nouvelle conversation.",
      "TOOL_ERROR": "Un outil a échoué pendant cette tâche.",
      "NO_TEXT": "L’IA a terminé sans rédiger de réponse. Veuillez réessayer.",
      "SKILL_BUNDLE_MISMATCH": "L’assistant a été mis à jour pendant son travail. Veuillez renvoyer votre message.",
      "PROTECTED_SKILL_CONTENT": "Cette partie des ressources expertes intégrées ne peut pas être partagée mot pour mot. Posez votre question autrement.",
      "INTERNAL": "Un problème est survenu de notre côté. Veuillez réessayer.",
      "UNKNOWN": "La réponse n’a pas pu être terminée."
    },
    "error": {
      "loadChats": "Impossible de charger vos conversations",
      "loadMoreChats": "Impossible de charger d’autres conversations",
      "startChat": "Impossible de démarrer la conversation",
      "loadChat": "Impossible d’ouvrir cette conversation",
      "loadOlder": "Impossible de charger les messages précédents",
      "rename": "Impossible de renommer la conversation",
      "pin": "Impossible d’épingler la conversation",
      "archive": "Impossible d’archiver la conversation",
      "delete": "Impossible de supprimer la conversation",
      "send": "Votre message n’a pas été envoyé",
      "channelReadOnly": "Cette conversation vient d'une application de messagerie et ne peut pas recevoir de réponse ici",
      "abort": "Impossible d’arrêter la réponse",
      "download": "Impossible de télécharger le fichier",
      "fileUnavailable": "Ce fichier n’est plus disponible. Les fichiers sont conservés 24 heures.",
      "applyEvent": "La réponse n’a pas pu être mise à jour",
      "resume": "Impossible de rattraper la réponse"
    },
    "deck": {
      "trustAria": "Connexion boutique en direct et garde-fous de sécurité",
      "shopsConnected": "Données en direct connectées · {{count}} boutique(s) (sans import Excel)",
      "noShopsConnected": "Aucune boutique connectée · Connectez une boutique pour les données live",
      "connectShopCta": "Connecter une boutique",
      "guardrailAdsReadOnly": "Publicités GMV Max : lecture seule, ne modifie ni budget ni enchères",
      "guardrailConfirmWrite": "Les actions d’écriture sensibles demandent confirmation avant exécution",
      "tabsAria": "Catégories de capacités de l’Assistant IA",
      "badges": {
        "liveQuery": "Requête live",
        "readOnly": "Analyse lecture seule",
        "actionable": "Action exécutable",
        "scheduledPush": "Envoi planifié"
      },
      "tabs": {
        "opsInventory": "Exploitation & stocks",
        "gmvMax": "Diagnostic GMV Max",
        "affiliateSample": "Créateurs & échantillons",
        "csKnowledge": "SAV & base produit",
        "scheduledBriefings": "Briefings planifiés"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Attribution des retours et avis négatifs",
          "prompt": "Analyse les SKU à fort taux de retour et nouveaux avis négatifs sur 14 jours par taille, matière, erreur d’envoi et transport avec verbatims.",
          "outcome": "→ Livrable : Classement des motifs de retour par SKU & verbatims acheteurs"
        },
        "stockoutForecast": {
          "title": "Prévision des ruptures de stock à 10 jours",
          "prompt": "Selon les ventes moyennes des 7 derniers jours et le stock disponible, liste les SKU à risque de rupture sous 10 jours avec quantités conseillées.",
          "outcome": "→ Livrable : Alerte jours de couverture & tableau de réassort conseillé"
        },
        "abnormalPackages": {
          "title": "Colis non pris en charge et expéditions bloquées",
          "prompt": "Repère les commandes dont la collecte transporteur dépasse le délai ou dont le suivi stagne près de la limite SLA, par urgence.",
          "outcome": "→ Livrable : Liste des colis à risque SLA & priorités de relance"
        },
        "spsDeductions": {
          "title": "Détail des pénalités Santé boutique (SPS)",
          "prompt": "Récupère les sous-indicateurs SPS actuels, identifie les critères qui pèsent sur la note et résume l’évolution sur 7 jours.",
          "outcome": "→ Livrable : Diagnostic des points faibles SPS & actions prioritaires"
        },
        "creativeRetention": {
          "title": "Bilan rétention 2s/6s des créas à forte dépense et faible ROI net",
          "prompt": "Examine les créas à forte dépense sur 7 jours mais faible ROI net via les taux de vue 2s et 6s pour cibler les accroches à remplacer.",
          "outcome": "→ Livrable : Tableau rétention 2s/6s des créas (lecture seule)"
        },
        "returnErodingProfit": {
          "title": "Produits où la hausse pub est annulée par les retours",
          "prompt": "Croise la hausse des dépenses GMV Max sur 14 jours avec le taux réel de retour/remboursement pour isoler les fiches dont la marge fond.",
          "outcome": "→ Livrable : Comparatif ROI net après retours & fiches à surveiller"
        },
        "heroScalingGap": {
          "title": "Goulots de diffusion et manque de créas sur les SKU phares",
          "prompt": "Compare rythme de dépense sur 7 jours, taux de conversion et volume de créas actives afin d’identifier les produits phares manquant de vidéos.",
          "outcome": "→ Livrable : État de saturation créative & priorité de renouvellement"
        },
        "paidVsOrganic": {
          "title": "Croisement variations pub et ventes organiques",
          "prompt": "Compare l’évolution sur 7 jours de la part GMV payante vs organique pour repérer les produits dépendants de la dépense publicitaire.",
          "outcome": "→ Livrable : Structure GMV payant vs organique (sans toucher aux budgets)"
        },
        "quotaAndCampaign": {
          "title": "Vérifier le quota hebdo d’invitations et préparer une campagne",
          "prompt": "Consulte le quota restant d’invitations ciblées cette semaine et rédige une proposition de campagne sur nos meilleurs produits (confirmer avant création).",
          "outcome": "→ Action : Vérifier le quota live & créer le brouillon après confirmation"
        },
        "sampleApprovalList": {
          "title": "Trier les demandes d’échantillons selon les ventes créateur",
          "prompt": "Analyse les demandes d’échantillons en attente selon le GMV récent, le taux de publication vidéo et l’affinité produit pour proposer les validations.",
          "outcome": "→ Action : Générer la liste d’approbation conseillée, exécutée après accord"
        },
        "protectCreator": {
          "title": "Protéger les grands créateurs contre les relances automatiques",
          "prompt": "Ajoute le créateur @pseudo_createur à la liste de protection afin d’éviter tout message automatique d’invitation ou de relance.",
          "outcome": "→ Action : Préremplir @pseudo dans la zone de saisie, enregistré après accord"
        },
        "overdueSampleCreators": {
          "title": "Prioriser les créateurs livrés depuis +7 j sans vidéo",
          "prompt": "Liste les créateurs ayant reçu leur échantillon il y a plus de 7 jours sans publication, classés par GMV moyen avec message de relance courtois.",
          "outcome": "→ Livrable : Liste priorisée des retards de sortie & messages prêts"
        },
        "escalationReview": {
          "title": "Analyser les motifs fréquents de transfert vers un agent humain",
          "prompt": "Passe en revue les transferts SAV vers l’humain sur 7 jours, repère les manques dans les règles ou infos produit et propose des ajouts.",
          "outcome": "→ Livrable : Répartition des causes d’escalade & règles SAV suggérées"
        },
        "unpaidRecoveryLift": {
          "title": "Mesurer le gain réel des relances d’impayés vs groupe témoin",
          "prompt": "Consulte les résultats d’expérimentation des relances commandes impayées et compare la conversion au groupe témoin pour chiffrer le GMV net récupéré.",
          "outcome": "→ Livrable : Écart de conversion vs témoin & GMV incrémental récupéré"
        },
        "writeProductKnowledge": {
          "title": "Ajouter tailles et consignes SAV dans la base produit",
          "prompt": "Enregistre ces indications de taille et de SAV dans la base de connaissances multi-boutiques pour [Produit ou SKU] : [Coller les consignes]",
          "outcome": "→ Action : Préremplir la saisie pour préciser le produit avant validation"
        },
        "pendingAfterSales": {
          "title": "Synthétiser les retours SAV en attente et risques SLA",
          "prompt": "Liste les demandes de retour/remboursement en attente triées par montant, motif et échéance SLA plateforme pour traiter les cas sensibles.",
          "outcome": "→ Livrable : File SAV priorisée & alertes d’échéance litige"
        },
        "dailyMorningBriefing": {
          "title": "Créer le briefing quotidien 9h00 ventes, retours et SAV",
          "prompt": "Crée un briefing planifié tous les jours à 09:00 résumant le GMV d’hier, les alertes retours et les SAV en attente vers [destinataire Feishu/WeChat].",
          "outcome": "→ Action : Confirmer l’heure et le canal pour créer la tâche cloud"
        },
        "weeklyOverdueCreators": {
          "title": "Planifier chaque lundi la liste de relance créateurs en retard",
          "prompt": "Crée une tâche chaque lundi à 10:00 listant les créateurs livrés depuis plus de 7 jours sans vidéo, envoyée à [destinataire Feishu/WeChat].",
          "outcome": "→ Action : Confirmer l’horaire et le destinataire pour l’envoi hebdo"
        },
        "dailyStockoutAlert": {
          "title": "Planifier une ronde quotidienne d’alerte stock bas",
          "prompt": "Crée une vérification quotidienne à 14:00 des SKU actifs ayant moins de [10] jours de stock et pousse l’alerte vers [destinataire Feishu/WeChat].",
          "outcome": "→ Action : Confirmer le seuil de couverture et le canal de notification"
        },
        "dailySpsWatch": {
          "title": "Planifier un point quotidien Santé boutique (SPS) et avis 1–2★",
          "prompt": "Crée une ronde quotidienne à 09:30 sur les variations du score SPS et le résumé des nouveaux avis 1–2 étoiles vers [destinataire Feishu/WeChat].",
          "outcome": "→ Action : Confirmer l’heure et le canal pour activer la ronde planifiée"
        }
      }
    }
  },
  "id": {
    "sessions": {
      "title": "Obrolan",
      "active": "Obrolan",
      "archived": "Diarsipkan",
      "empty": "Belum ada obrolan",
      "emptyArchived": "Tidak ada obrolan yang diarsipkan",
      "loadMore": "Tampilkan lebih banyak",
      "pinnedGroup": "Disematkan",
      "recentGroup": "Terbaru",
      "listButton": "Riwayat",
      "search": "Cari obrolan",
      "clearSearch": "Hapus pencarian",
      "noMatches": "Tidak ada obrolan yang cocok dengan “{{query}}”",
      "closeList": "Tutup daftar obrolan",
      "emptyHint": "Mulai obrolan baru untuk menyerahkan tugas.",
      "emptyArchivedHint": "Arsipkan obrolan dari menu ··· untuk merapikan daftar tanpa menghapus apa pun.",
      "archivedNotice": "Obrolan yang diarsipkan keluar dari daftar tetapi tidak dihapus. Pulihkan untuk melanjutkan.",
      "restore": "Pulihkan",
      "groups": {
        "today": "Hari ini",
        "yesterday": "Kemarin",
        "week": "7 hari terakhir",
        "month": "30 hari terakhir",
        "older": "Lebih lama"
      }
    },
    "newChat": "Obrolan baru",
    "untitled": "Obrolan baru",
    "pinned": "Disematkan",
    "working": "Sedang bekerja…",
    "queued": "Menunggu giliran…",
    "loading": "Memuat…",
    "loadOlder": "Tampilkan pesan sebelumnya",
    "menu": {
      "label": "Tindakan obrolan",
      "rename": "Ubah nama",
      "pin": "Sematkan",
      "unpin": "Lepas sematan",
      "archive": "Arsipkan",
      "unarchive": "Kembalikan ke obrolan",
      "delete": "Hapus"
    },
    "rename": {
      "title": "Ubah nama obrolan",
      "label": "Nama obrolan"
    },
    "delete": {
      "title": "Hapus obrolan ini?",
      "message": "\"{{title}}\" beserta pesannya akan dihapus. Balasan yang sedang berjalan akan dihentikan. Tindakan ini tidak dapat dibatalkan."
    },
    "empty": {
      "title": "Asisten AI Operasional",
      "description": "Terhubung langsung ke pesanan, stok, kreator, kotak masuk pembeli, dan data GMV Max — lacak akar masalah tanpa unggah spreadsheet, atau tinjau sampel, susun kampanye undangan, perbarui basis pengetahuan, dan jadwalkan laporan pagi."
    },
    "starters": {
      "restockLabel": "Risiko stok habis 10 hari",
      "restockPrompt": "Hitung SKU yang berisiko habis dalam 10 hari berdasarkan rata-rata penjualan harian 7 hari terakhir dan stok tersedia, lengkap dengan saran restok.",
      "reviewsLabel": "Akar masalah retur & ulasan buruk",
      "reviewsPrompt": "Telusuri SKU dengan tingkat retur tinggi dan ulasan rendah dalam 14 hari terakhir menurut ukuran, kualitas, salah kirim, dan kurir beserta kutipan pembeli.",
      "creatorsLabel": "Kuota undangan & draf kampanye",
      "creatorsPrompt": "Cek sisa kuota undangan kreator mingguan di tiap toko dan susun rencana kampanye terarah untuk produk terlaris (konfirmasi sebelum dibuat).",
      "reportLabel": "Laporan pagi Feishu / WeChat",
      "reportPrompt": "Jadwalkan laporan harian pukul 09:00 berisi ringkasan GMV kemarin, lonjakan retur, dan pengajuan purna jual tertunda ke Feishu atau WeChat."
    },
    "channel": {
      "readOnly": "Ini percakapan dari {{channel}}. Balasan hanya bisa dikirim di {{channel}}; di sini hanya untuk dibaca.",
      "empty": "Belum ada pesan dari {{channel}}.",
      "readOnlyTag": "Hanya baca"
    },
    "placeholder": "Tanyakan pesanan toko, GMV Max, sampel kreator, atau pesan pembeli (ketik / untuk perintah cepat, Enter untuk kirim)",
    "send": "Kirim",
    "stop": "Hentikan",
    "stopping": "Menghentikan…",
    "dismiss": "Tutup",
    "copy": "Salin",
    "copied": "Disalin",
    "jumpToLatest": "Ke pesan terbaru",
    "toggleRail": "Tampilkan atau sembunyikan daftar obrolan",
    "dropFiles": "Lepaskan file untuk melampirkan",
    "runStopped": "Dihentikan sebelum balasan selesai.",
    "attach": {
      "label": "Lampirkan file",
      "hint": "Lampirkan file. Anda juga bisa menyeret atau menempelkannya di sini.",
      "uploading": "Mengunggah…",
      "failed": "Gagal mengunggah: {{reason}}",
      "tooLarge": "Lebih dari 25 MB",
      "remove": "Hapus"
    },
    "tool": {
      "running": "Menjalankan {{tool}}",
      "done": "{{tool}} dijalankan",
      "failed": "{{tool}} gagal"
    },
    "trace": {
      "done": "{{count}} pemeriksaan selesai",
      "failed": "{{count}} langkah selesai dengan kendala"
    },
    "toolLabels": {
      "queryShopOrders": "Memeriksa pesanan terbaru & kecepatan SKU",
      "queryShopDiagnostics": "Memeriksa metrik & kesehatan toko",
      "queryAffiliatePipeline": "Meninjau progres kreator & sampel",
      "analyzeBadReviews": "Mengelompokkan ulasan bintang rendah",
      "checkInventory": "Menghitung hari stok & rencana restock",
      "writeFile": "Menyiapkan file ekspor",
      "readFile": "Membaca file ruang kerja"
    },
    "table": {
      "copy": "Salin tabel",
      "exportCsv": "Ekspor CSV",
      "rows": "{{count}} baris"
    },
    "slash": {
      "heading": "Alur cepat",
      "trigger": "Alur",
      "shopPrefix": "Untuk {{shop}}: ",
      "restockDesc": "SKU terlaris, sisa hari stok, dan rencana restock",
      "reviewsDesc": "Kelompokkan ulasan 1–3★ dan buat balasan empatik",
      "creatorsDesc": "Cek sisa kuota undangan mingguan dan susun draf kampanye kreator",
      "csLabel": "Audit eskalasi layanan pelanggan",
      "csDesc": "Tinjau pemicu eskalasi dan perbaiki aturan balasan",
      "csPrompt": "Audit eskalasi layanan pelanggan terbaru, kelompokkan penyebab utama, dan usulkan perbaikan aturan balasan AI.",
      "reportDesc": "Jadwalkan laporan pagi 09:00 untuk GMV, retur, dan antrean purna jual",
      "footer": "↑↓ pilih · Enter isi · Esc tutup"
    },
    "shopScope": {
      "all": "Semua toko"
    },
    "file": {
      "preview": "Pratinjau",
      "download": "Unduh"
    },
    "preview": {
      "loading": "Membuka file…",
      "failed": "File tidak dapat dibuka",
      "close": "Tutup",
      "unsupported": "Jenis file ini tidak dapat dipratinjau di sini. Unduh untuk membukanya.",
      "tooLarge": "File ini terlalu besar untuk dipratinjau. Unduh untuk membukanya.",
      "truncated": "Menampilkan {{count}} baris pertama. Unduh file untuk melihat sisanya.",
      "sheets": "Lembar",
      "unavailableTitle": "File ini sudah tidak tersedia",
      "unavailable": "File di chat disimpan selama 24 jam, jadi file ini sudah kedaluwarsa atau dihapus."
    },
    "runError": {
      "LEASE_EXPIRED": "Balasan terputus. Silakan kirim pesan Anda lagi.",
      "NO_ACTIVE_SUBSCRIPTION": "Paket Anda saat ini tidak mencakup obrolan.",
      "QUOTA_EXCEEDED": "Kuota penggunaan Anda untuk periode ini sudah habis.",
      "TOOL_UNAVAILABLE": "Alat yang dibutuhkan untuk tugas ini tidak tersedia.",
      "MODEL_RESOURCE_EXHAUSTED": "Layanan AI sedang sibuk. Coba lagi sebentar lagi.",
      "MODEL_ERROR": "Layanan AI mengembalikan kesalahan. Silakan coba lagi.",
      "RUN_TIMEOUT": "Balasan terlalu lama dan dihentikan.",
      "CONTEXT_OVERFLOW": "Percakapan ini terlalu panjang untuk dilanjutkan. Mulai obrolan baru.",
      "TOOL_ERROR": "Sebuah alat gagal saat mengerjakan tugas ini.",
      "NO_TEXT": "AI selesai tanpa menulis balasan. Silakan coba lagi.",
      "SKILL_BUNDLE_MISMATCH": "Asisten diperbarui saat bekerja. Silakan kirim pesan Anda lagi.",
      "PROTECTED_SKILL_CONTENT": "Bagian materi ahli bawaan ini tidak dapat dibagikan kata per kata. Ajukan pertanyaan dengan cara lain.",
      "INTERNAL": "Terjadi masalah di sisi kami. Silakan coba lagi.",
      "UNKNOWN": "Balasan tidak dapat diselesaikan."
    },
    "error": {
      "loadChats": "Obrolan Anda tidak dapat dimuat",
      "loadMoreChats": "Obrolan lainnya tidak dapat dimuat",
      "startChat": "Obrolan tidak dapat dimulai",
      "loadChat": "Obrolan ini tidak dapat dibuka",
      "loadOlder": "Pesan sebelumnya tidak dapat dimuat",
      "rename": "Nama obrolan tidak dapat diubah",
      "pin": "Obrolan tidak dapat disematkan",
      "archive": "Obrolan tidak dapat diarsipkan",
      "delete": "Obrolan tidak dapat dihapus",
      "send": "Pesan Anda tidak terkirim",
      "channelReadOnly": "Obrolan ini berasal dari aplikasi pesan dan tidak dapat dibalas di sini",
      "abort": "Balasan tidak dapat dihentikan",
      "download": "File tidak dapat diunduh",
      "fileUnavailable": "File ini sudah tidak tersedia. File disimpan selama 24 jam.",
      "applyEvent": "Balasan tidak dapat diperbarui",
      "resume": "Tidak dapat menyusul balasan"
    },
    "deck": {
      "trustAria": "Status koneksi toko langsung dan batas keamanan",
      "shopsConnected": "Data live terhubung · {{count}} toko (tanpa unggah tabel)",
      "noShopsConnected": "Belum ada toko terhubung · Hubungkan toko untuk akses data live",
      "connectShopCta": "Hubungkan toko",
      "guardrailAdsReadOnly": "Iklan GMV Max: hanya analisis baca, tidak mengubah anggaran/bid",
      "guardrailConfirmWrite": "Tindakan tulis berdampak tinggi meminta konfirmasi lebih dulu",
      "tabsAria": "Kategori kemampuan utama Asisten AI",
      "badges": {
        "liveQuery": "Kueri live",
        "readOnly": "Analisis baca-saja",
        "actionable": "Tindakan eksekusi",
        "scheduledPush": "Push terjadwal"
      },
      "tabs": {
        "opsInventory": "Operasional & Stok",
        "gmvMax": "Diagnostik GMV Max",
        "affiliateSample": "Kreator & Sampel",
        "csKnowledge": "CS & Pengetahuan",
        "scheduledBriefings": "Laporan Terjadwal"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Investigasi penyebab retur & ulasan negatif",
          "prompt": "Periksa SKU dengan lonjakan retur dan ulasan buruk 14 hari terakhir berdasarkan ukuran, bahan, salah barang, dan pengiriman beserta kutipan pembeli.",
          "outcome": "→ Hasil: Tabel peringkat alasan retur SKU & kutipan asli ulasan pembeli"
        },
        "stockoutForecast": {
          "title": "Estimasi SKU rawan habis dalam 10 hari",
          "prompt": "Berdasarkan penjualan harian 7 hari terakhir dan stok tersedia, hitung SKU yang berisiko habis dalam 10 hari beserta saran jumlah restok.",
          "outcome": "→ Hasil: Daftar peringatan hari ketersediaan & saran jumlah restok"
        },
        "abnormalPackages": {
          "title": "Cek paket terlambat pickup & pengiriman tertahan",
          "prompt": "Temukan pesanan yang melewati batas pickup kurir, pelacakan berhenti, atau mendekati tenggat SLA pemenuhan berdasarkan tingkat urgensi.",
          "outcome": "→ Hasil: Daftar paket rawan pelanggaran SLA & prioritas tindak lanjut"
        },
        "spsDeductions": {
          "title": "Bedah faktor pengurang Kesehatan Toko (SPS)",
          "prompt": "Ambil sub-metrik skor SPS saat ini, temukan indikator utama penurun skor, dan tampilkan tren perubahan 7 hari terakhir.",
          "outcome": "→ Hasil: Rincian metrik SPS lemah & prioritas langkah perbaikan"
        },
        "creativeRetention": {
          "title": "Cek retensi 2d/6d materi iklan biaya tinggi namun ROI bersih rendah",
          "prompt": "Analisis materi iklan 7 hari terakhir dengan biaya tinggi tetapi ROI bersih rendah lewat rasio tonton 2 detik & 6 detik untuk cek kekuatan hook.",
          "outcome": "→ Hasil: Tabel evaluasi retensi materi 2d/6d (analisis baca-saja)"
        },
        "returnErodingProfit": {
          "title": "Lacak produk dengan biaya iklan naik tapi laba tergerus retur",
          "prompt": "Silangkan kenaikan biaya GMV Max 14 hari dengan tingkat retur/refund aktual untuk menemukan produk yang margin bersihnya habis karena retur.",
          "outcome": "→ Hasil: Perbandingan ROI bersih setelah retur & daftar produk bocor margin"
        },
        "heroScalingGap": {
          "title": "Audit hambatan scaling & kekurangan materi pada SKU utama",
          "prompt": "Bandingkan laju belanja 7 hari, konversi, dan jumlah materi aktif di GMV Max untuk menemukan produk andalan yang butuh tambahan video baru.",
          "outcome": "→ Hasil: Evaluasi kejenuhan materi aktif & prioritas tambah konten"
        },
        "paidVsOrganic": {
          "title": "Bandingkan pergeseran biaya iklan vs. GMV organik",
          "prompt": "Bandingkan perubahan porsi GMV iklan dan organik selama 7 hari untuk mengenali produk yang penjualan organiknya ikut turun saat iklan melambat.",
          "outcome": "→ Hasil: Tabel struktur GMV iklan vs. organik (tanpa ubah budget)"
        },
        "quotaAndCampaign": {
          "title": "Cek sisa kuota undangan mingguan & susun kampanye terarah",
          "prompt": "Cek sisa kuota undangan kreator mingguan dan susun draf kampanye undangan untuk produk konversi tertinggi (minta konfirmasi sebelum dibuat).",
          "outcome": "→ Aksi: Cek kuota live & buat draf kampanye setelah dikonfirmasi"
        },
        "sampleApprovalList": {
          "title": "Saring pengajuan sampel tertunda menurut performa GMV kreator",
          "prompt": "Tinjau antrean sampel tertunda berdasarkan GMV kreator terbaru, rasio tayang video, dan kecocokan kategori untuk membuat daftar saran persetujuan.",
          "outcome": "→ Aksi: Buat daftar rekomendasi persetujuan sampel, dieksekusi usai konfirmasi"
        },
        "protectCreator": {
          "title": "Masukkan kreator utama ke daftar proteksi bebas pesan otomatis",
          "prompt": "Tambahkan kreator @username_kreator ke daftar proteksi toko agar tidak terganggu undangan atau pengingat otomatis dari AI.",
          "outcome": "→ Aksi: Isi kolom pesan dengan @username, disimpan setelah konfirmasi"
        },
        "overdueSampleCreators": {
          "title": "Prioritaskan tindak lanjut kreator lewat batas waktu belum unggah video",
          "prompt": "Daftar kreator yang sampelnya sudah diterima lebih dari 7 hari tanpa video tayang, urutkan menurut GMV historis dan siapkan pesan pengingat sopan.",
          "outcome": "→ Hasil: Daftar prioritas kreator terlambat & draf pesan tindak lanjut"
        },
        "escalationReview": {
          "title": "Evaluasi kendala oper ke agen manusia & saran aturan CS",
          "prompt": "Tinjau percakapan pembeli yang dioper ke CS manusia selama 7 hari terakhir, temukan celah aturan atau info produk, dan beri saran perbaikan.",
          "outcome": "→ Hasil: Tabel penyebab eskalasi tertinggi & rekomendasi aturan toko"
        },
        "unpaidRecoveryLift": {
          "title": "Ukur kenaikan riil pengingat pesanan belum bayar vs. grup kontrol",
          "prompt": "Ambil data eksperimen pengingat pesanan belum dibayar, bandingkan konversi bayar terhadap grup kontrol, dan hitung tambahan GMV bersih.",
          "outcome": "→ Hasil: Perbandingan konversi eksperimen vs. kontrol & GMV tambahan"
        },
        "writeProductKnowledge": {
          "title": "Simpan panduan ukuran & purna jual ke basis pengetahuan produk",
          "prompt": "Simpan panduan ukuran dan catatan purna jual berikut ke basis pengetahuan lintas toko untuk [Nama Produk atau SKU]: [Tempel catatan di sini]",
          "outcome": "→ Aksi: Isi kolom input untuk melengkapi produk & simpan usai konfirmasi"
        },
        "pendingAfterSales": {
          "title": "Ringkas pengajuan retur tertunda & peringatan risiko SLA",
          "prompt": "Tarik pengajuan retur dan refund yang menunggu tinjauan berdasarkan nilai pesanan, alasan, dan batas waktu SLA platform.",
          "outcome": "→ Hasil: Antrean prioritas purna jual & penanda pesanan berisiko"
        },
        "dailyMorningBriefing": {
          "title": "Buat laporan pagi harian 09:00 GMV, retur & antrean purna jual",
          "prompt": "Buat jadwal laporan harian pukul 09:00 berisi GMV kemarin, lonjakan retur SKU, dan purna jual tertunda ke [penerima Feishu/WeChat].",
          "outcome": "→ Aksi: Isi kolom input untuk konfirmasi jam & kanal lalu buat jadwal cloud"
        },
        "weeklyOverdueCreators": {
          "title": "Jadwalkan daftar tindak lanjut kreator belum tayang setiap Senin",
          "prompt": "Buat tugas mingguan setiap Senin pukul 10:00 berisi daftar kreator yang terima sampel >7 hari belum unggah video ke [penerima Feishu/WeChat].",
          "outcome": "→ Aksi: Konfirmasi jadwal & penerima untuk kirim daftar mingguan"
        },
        "dailyStockoutAlert": {
          "title": "Jadwalkan patroli harian batas stok aman SKU terlaris",
          "prompt": "Buat patroli stok harian pukul 14:00 untuk memeriksa SKU aktif dengan sisa stok di bawah [10] hari dan kirim pengingat ke [Feishu/WeChat].",
          "outcome": "→ Aksi: Konfirmasi batas hari stok & kanal untuk pengingat harian"
        },
        "dailySpsWatch": {
          "title": "Jadwalkan ringkasan harian Kesehatan Toko (SPS) & ulasan bintang rendah",
          "prompt": "Buat patroli harian pukul 09:30 untuk memantau perubahan skor SPS dan ringkasan ulasan bintang 1–2 baru ke [penerima Feishu/WeChat].",
          "outcome": "→ Aksi: Konfirmasi jam patroli & kanal untuk membuat tugas terjadwal"
        }
      }
    }
  },
  "it": {
    "sessions": {
      "title": "Chat",
      "active": "Chat",
      "archived": "Archiviate",
      "empty": "Ancora nessuna chat",
      "emptyArchived": "Nessuna chat archiviata",
      "loadMore": "Mostra altre",
      "pinnedGroup": "Fissate",
      "recentGroup": "Recenti",
      "listButton": "Cronologia",
      "search": "Cerca chat",
      "clearSearch": "Cancella ricerca",
      "noMatches": "Nessuna chat corrisponde a “{{query}}”",
      "closeList": "Chiudi elenco chat",
      "emptyHint": "Avvia una nuova chat per delegare un’attività.",
      "emptyArchivedHint": "Archivia una chat dal suo menu ··· per riordinare l’elenco senza eliminare nulla.",
      "archivedNotice": "Le chat archiviate escono dall’elenco ma non vengono eliminate. Ripristinane una per continuare.",
      "restore": "Ripristina",
      "groups": {
        "today": "Oggi",
        "yesterday": "Ieri",
        "week": "Ultimi 7 giorni",
        "month": "Ultimi 30 giorni",
        "older": "Meno recenti"
      }
    },
    "newChat": "Nuova chat",
    "untitled": "Nuova chat",
    "pinned": "Fissata",
    "working": "Elaborazione…",
    "queued": "In attesa di un posto libero…",
    "loading": "Caricamento…",
    "loadOlder": "Mostra i messaggi precedenti",
    "menu": {
      "label": "Azioni della chat",
      "rename": "Rinomina",
      "pin": "Fissa",
      "unpin": "Non fissare più",
      "archive": "Archivia",
      "unarchive": "Riporta nelle chat",
      "delete": "Elimina"
    },
    "rename": {
      "title": "Rinomina la chat",
      "label": "Nome della chat"
    },
    "delete": {
      "title": "Eliminare questa chat?",
      "message": "«{{title}}» e i suoi messaggi verranno eliminati. Una risposta in corso verrà interrotta. L’operazione non può essere annullata."
    },
    "empty": {
      "title": "Assistente IA Operativo",
      "description": "Collegato a ordini, scorte, creator, posta acquirenti e dati GMV Max — individua le cause senza caricare fogli Excel, approva campioni, imposta campagne mirate, aggiorna la knowledge base e pianifica report mattutini."
    },
    "starters": {
      "restockLabel": "Rischio esaurimento a 10 giorni",
      "restockPrompt": "Calcola gli SKU a rischio esaurimento entro 10 giorni in base alle vendite medie giornaliere degli ultimi 7 giorni e alle scorte disponibili.",
      "reviewsLabel": "Cause resi e recensioni negative",
      "reviewsPrompt": "Analizza gli SKU con aumento di resi e recensioni basse negli ultimi 14 giorni per taglia, qualità, errore spedizione e corriere con citazioni reali.",
      "creatorsLabel": "Quota inviti e bozza campagna",
      "creatorsPrompt": "Controlla la quota settimanale residua di inviti mirati ai creator e prepara una campagna sui prodotti a più alta conversione (conferma prima di creare).",
      "reportLabel": "Briefing mattutino Feishu / WeChat",
      "reportPrompt": "Pianifica un briefing giornaliero alle 09:00 con GMV di ieri, anomalie sui resi e richieste post-vendita in attesa su Feishu o WeChat."
    },
    "channel": {
      "readOnly": "Questa è una conversazione di {{channel}}. Puoi rispondere solo in {{channel}}; qui è mostrata solo in lettura.",
      "empty": "Ancora nessun messaggio da {{channel}}.",
      "readOnlyTag": "Sola lettura"
    },
    "placeholder": "Chiedi su ordini, GMV Max, campioni creator o messaggi acquirenti (digita / per comandi rapidi, Invio per inviare)",
    "send": "Invia",
    "stop": "Interrompi",
    "stopping": "Interruzione…",
    "dismiss": "Chiudi",
    "copy": "Copia",
    "copied": "Copiato",
    "jumpToLatest": "Vai in fondo",
    "toggleRail": "Mostra o nascondi elenco chat",
    "dropFiles": "Trascina i file per allegarli",
    "runStopped": "Interrotta prima di completare la risposta.",
    "attach": {
      "label": "Allega file",
      "hint": "Allega file. Puoi anche trascinarli o incollarli qui.",
      "uploading": "Caricamento…",
      "failed": "Caricamento non riuscito: {{reason}}",
      "tooLarge": "Oltre 25 MB",
      "remove": "Rimuovi"
    },
    "tool": {
      "running": "Esecuzione di {{tool}}",
      "done": "{{tool}} eseguito",
      "failed": "{{tool}} non è riuscito"
    },
    "trace": {
      "done": "{{count}} controllo/i completato/i",
      "failed": "{{count}} passaggio/i con errore"
    },
    "toolLabels": {
      "queryShopOrders": "Verifica ordini recenti e rotazione SKU",
      "queryShopDiagnostics": "Audit metriche e stato del negozio",
      "queryAffiliatePipeline": "Controllo creator e invii campioni",
      "analyzeBadReviews": "Analisi recensioni negative recenti",
      "checkInventory": "Calcolo copertura scorte e riordino",
      "writeFile": "Preparazione file di esportazione",
      "readFile": "Lettura file dell'area di lavoro"
    },
    "table": {
      "copy": "Copia tabella",
      "exportCsv": "Esporta CSV",
      "rows": "{{count}} righe"
    },
    "slash": {
      "heading": "Flussi rapidi",
      "trigger": "Flussi",
      "shopPrefix": "Per {{shop}}: ",
      "restockDesc": "Top SKU, giorni di copertura e piano riordino",
      "reviewsDesc": "Raggruppa recensioni 1–3★ e bozze risposta",
      "creatorsDesc": "Controlla la quota settimanale inviti e prepara una campagna creator",
      "csLabel": "Audit escalation assistenza",
      "csDesc": "Analizza i passaggi frequenti e migliora le regole",
      "csPrompt": "Analizza le recenti escalation del servizio clienti, raggruppa le cause principali e proponi regole migliori.",
      "reportDesc": "Pianifica il briefing giornaliero 09:00 su GMV, resi e post-vendita",
      "footer": "↑↓ scegli · Invio inserisci · Esc chiudi"
    },
    "shopScope": {
      "all": "Tutti i negozi"
    },
    "file": {
      "preview": "Anteprima",
      "download": "Scarica"
    },
    "preview": {
      "loading": "Apertura del file…",
      "failed": "Impossibile aprire il file",
      "close": "Chiudi",
      "unsupported": "Questo tipo di file non può essere visualizzato qui. Scaricalo per aprirlo.",
      "tooLarge": "Il file è troppo grande per l’anteprima. Scaricalo per aprirlo.",
      "truncated": "Vengono mostrate le prime {{count}} righe. Scarica il file per vedere il resto.",
      "sheets": "Fogli",
      "unavailableTitle": "Questo file non è più disponibile",
      "unavailable": "I file della chat vengono conservati 24 ore, quindi questo è scaduto o è stato rimosso."
    },
    "runError": {
      "LEASE_EXPIRED": "La risposta è stata interrotta. Invia di nuovo il messaggio.",
      "NO_ACTIVE_SUBSCRIPTION": "Il tuo piano attuale non include la chat.",
      "QUOTA_EXCEEDED": "Hai esaurito la quota di utilizzo di questo periodo.",
      "TOOL_UNAVAILABLE": "Uno strumento necessario per questo compito non è disponibile.",
      "MODEL_RESOURCE_EXHAUSTED": "Il servizio di IA è occupato. Riprova tra un momento.",
      "MODEL_ERROR": "Il servizio di IA ha restituito un errore. Riprova.",
      "RUN_TIMEOUT": "La risposta ha richiesto troppo tempo ed è stata interrotta.",
      "CONTEXT_OVERFLOW": "Questa conversazione è troppo lunga per continuare. Avvia una nuova chat.",
      "TOOL_ERROR": "Uno strumento non è riuscito durante questo compito.",
      "NO_TEXT": "L’IA ha terminato senza scrivere una risposta. Riprova.",
      "SKILL_BUNDLE_MISMATCH": "L’assistente è stato aggiornato mentre lavorava. Invia di nuovo il messaggio.",
      "PROTECTED_SKILL_CONTENT": "Questa parte del materiale esperto integrato non può essere condivisa alla lettera. Fai la domanda in un altro modo.",
      "INTERNAL": "Si è verificato un problema da parte nostra. Riprova.",
      "UNKNOWN": "Non è stato possibile completare la risposta."
    },
    "error": {
      "loadChats": "Impossibile caricare le tue chat",
      "loadMoreChats": "Impossibile caricare altre chat",
      "startChat": "Impossibile avviare la chat",
      "loadChat": "Impossibile aprire questa chat",
      "loadOlder": "Impossibile caricare i messaggi precedenti",
      "rename": "Impossibile rinominare la chat",
      "pin": "Impossibile fissare la chat",
      "archive": "Impossibile archiviare la chat",
      "delete": "Impossibile eliminare la chat",
      "send": "Il messaggio non è stato inviato",
      "channelReadOnly": "Questa chat appartiene a un'app di messaggistica e non può ricevere risposte qui",
      "abort": "Impossibile interrompere la risposta",
      "download": "Impossibile scaricare il file",
      "fileUnavailable": "Questo file non è più disponibile. I file vengono conservati 24 ore.",
      "applyEvent": "Impossibile aggiornare la risposta",
      "resume": "Impossibile recuperare la risposta"
    },
    "deck": {
      "trustAria": "Connessione live ai negozi e limiti di sicurezza",
      "shopsConnected": "Dati live collegati · {{count}} negozio/i (nessun file Excel necessario)",
      "noShopsConnected": "Nessun negozio collegato · Collega un negozio per i dati operativi live",
      "connectShopCta": "Collega negozio",
      "guardrailAdsReadOnly": "Annunci GMV Max: sola lettura, non modifica mai budget o offerte",
      "guardrailConfirmWrite": "Le operazioni di scrittura rilevanti chiedono conferma prima dell’invio",
      "tabsAria": "Categorie di capacità dell’Assistente IA",
      "badges": {
        "liveQuery": "Query live",
        "readOnly": "Analisi sola lettura",
        "actionable": "Azione eseguibile",
        "scheduledPush": "Invio pianificato"
      },
      "tabs": {
        "opsInventory": "Operatività e scorte",
        "gmvMax": "Diagnosi GMV Max",
        "affiliateSample": "Creator e campioni",
        "csKnowledge": "Supporto e knowledge",
        "scheduledBriefings": "Report pianificati"
      },
      "cards": {
        "returnsAttribution": {
          "title": "Analisi cause resi e recensioni negative",
          "prompt": "Verifica gli SKU con tasso di reso elevato e nuove recensioni negative negli ultimi 14 giorni per taglia, materiale, articolo errato e consegna.",
          "outcome": "→ Output: Classifica motivi di reso per SKU e citazioni degli acquirenti"
        },
        "stockoutForecast": {
          "title": "Previsione SKU a rischio rottura stock in 10 giorni",
          "prompt": "In base alle vendite giornaliere degli ultimi 7 giorni e alla giacenza disponibile, stima gli SKU a rischio esaurimento in 10 giorni con quantità di riordino.",
          "outcome": "→ Output: Elenco allerta copertura scorte e quantità consigliate"
        },
        "abnormalPackages": {
          "title": "Controllo ritiri in ritardo e pacchi bloccati",
          "prompt": "Individua gli ordini con ritiro corriere scaduto, tracking fermo o prossimi alla soglia SLA di evasione, ordinati per urgenza.",
          "outcome": "→ Output: Elenco spedizioni a rischio SLA e priorità di sollecito"
        },
        "spsDeductions": {
          "title": "Analisi penalità Salute del negozio (SPS)",
          "prompt": "Estrai i sotto-indicatori SPS attuali, individua le metriche che abbassano il punteggio e riassumi il trend degli ultimi 7 giorni.",
          "outcome": "→ Output: Diagnosi metriche SPS critiche e azioni correttive prioritarie"
        },
        "creativeRetention": {
          "title": "Check retention 2s/6s sulle creatività ad alta spesa e basso ROI netto",
          "prompt": "Analizza le creatività degli ultimi 7 giorni con spesa alta ma basso ROI netto tramite i tassi di visione a 2s e 6s per valutare l’efficacia dell’hook.",
          "outcome": "→ Output: Scheda retention 2s/6s delle creatività (sola lettura)"
        },
        "returnErodingProfit": {
          "title": "Prodotti con spesa adv in crescita ma margine eroso dai resi",
          "prompt": "Incrocia l’aumento di spesa GMV Max a 14 giorni con il tasso reale di reso/rimborso per scovare i prodotti il cui utile netto viene assorbito dai resi.",
          "outcome": "→ Output: Confronto ROI netto post-resi ed elenco link critici"
        },
        "heroScalingGap": {
          "title": "Colli di bottiglia e carenza creatività sugli SKU principali",
          "prompt": "Confronta ritmo di spesa a 7 giorni, conversione e numero di video attivi in GMV Max per trovare i prodotti di punta che richiedono nuove creatività.",
          "outcome": "→ Output: Saturazione creatività attive e priorità di nuovi video"
        },
        "paidVsOrganic": {
          "title": "Confronto variazioni spesa adv vs. vendite organiche",
          "prompt": "Confronta l’andamento a 7 giorni tra GMV sponsorizzato e organico per individuare i prodotti le cui vendite organiche calano riducendo gli annunci.",
          "outcome": "→ Output: Tabella mix GMV adv vs. organico (senza toccare i budget)"
        },
        "quotaAndCampaign": {
          "title": "Verifica quota inviti settimanale e bozza campagna mirata",
          "prompt": "Controlla la quota residua di inviti mirati della settimana per negozio e imposta una proposta di campagna sui prodotti migliori (conferma prima di creare).",
          "outcome": "→ Azione: Verifica quota live e prepara la campagna, creata previa conferma"
        },
        "sampleApprovalList": {
          "title": "Filtra richieste campioni in attesa in base alle vendite creator",
          "prompt": "Valuta le richieste campioni in sospeso combinando GMV recente del creator, tasso di pubblicazione video e affinità categoria per suggerire le approvazioni.",
          "outcome": "→ Azione: Genera lista approvazioni consigliate, eseguita dopo conferma"
        },
        "protectCreator": {
          "title": "Aggiungi top creator alla lista protetta da messaggi automatici",
          "prompt": "Aggiungi il creator @handle_creator alla lista di protezione del negozio per evitare inviti o solleciti automatici da parte dell’IA.",
          "outcome": "→ Azione: Precompila @handle nella casella, salvataggio dopo conferma"
        },
        "overdueSampleCreators": {
          "title": "Priorità sollecito creator con campione consegnato da +7 giorni",
          "prompt": "Elenca i creator con campione consegnato da oltre 7 giorni senza video pubblicato, ordinati per GMV storico con bozza di messaggio cortese.",
          "outcome": "→ Output: Lista priorità creator in ritardo e messaggi di follow-up"
        },
        "escalationReview": {
          "title": "Analisi passaggi frequenti a operatore umano e regole supporto",
          "prompt": "Esamina i motivi più frequenti di passaggio a operatore negli ultimi 7 giorni, individua le lacune nelle regole o FAQ e proponi aggiornamenti.",
          "outcome": "→ Output: Tabella cause di escalation e suggerimenti regole negozio"
        },
        "unpaidRecoveryLift": {
          "title": "Misura il recupero reale dei solleciti ordini non pagati vs. controllo",
          "prompt": "Interroga i dati degli esperimenti sui solleciti di pagamento, confronta la conversione col gruppo di controllo e calcola il GMV netto recuperato.",
          "outcome": "→ Output: Confronto conversione vs. controllo e GMV incrementale"
        },
        "writeProductKnowledge": {
          "title": "Salva guida taglie e note post-vendita nella knowledge base",
          "prompt": "Salva queste indicazioni su taglie e post-vendita nella knowledge base multi-negozio per [Prodotto o SKU]: [Incolla indicazioni]",
          "outcome": "→ Azione: Precompila il messaggio per completare il prodotto e confermare"
        },
        "pendingAfterSales": {
          "title": "Riepiloga resi in attesa di revisione e rischi scadenza SLA",
          "prompt": "Estrai le richieste di reso e rimborso in attesa ordinate per importo, motivo e scadenza SLA piattaforma per dare priorità ai casi critici.",
          "outcome": "→ Output: Coda post-vendita prioritarizzata e avvisi rischio SLA"
        },
        "dailyMorningBriefing": {
          "title": "Crea briefing giornaliero 9:00 su vendite, resi e post-vendita",
          "prompt": "Crea un briefing programmato ogni giorno alle 09:00 con GMV di ieri, anomalie resi e pratiche post-vendita in attesa verso [destinatario Feishu/WeChat].",
          "outcome": "→ Azione: Precompila orario e canale per creare l’attività cloud"
        },
        "weeklyOverdueCreators": {
          "title": "Pianifica ogni lunedì la lista creator in ritardo sui video",
          "prompt": "Crea un’attività ogni lunedì alle 10:00 con l’elenco dei creator oltre 7 giorni dalla consegna campione senza video, inviata a [Feishu/WeChat].",
          "outcome": "→ Azione: Conferma orario e destinatario per l’invio settimanale"
        },
        "dailyStockoutAlert": {
          "title": "Pianifica controllo giornaliero soglia scorte SKU principali",
          "prompt": "Crea un controllo scorte giornaliero alle 14:00 per gli SKU attivi con meno di [10] giorni di autonomia e invia avvisi a [destinatario Feishu/WeChat].",
          "outcome": "→ Azione: Conferma soglia giorni e canale per l’allerta scorte"
        },
        "dailySpsWatch": {
          "title": "Pianifica report giornaliero Salute negozio (SPS) e recensioni 1–2★",
          "prompt": "Crea un controllo giornaliero alle 09:30 sulle variazioni del punteggio SPS e sulle nuove recensioni a 1–2 stelle verso [destinatario Feishu/WeChat].",
          "outcome": "→ Azione: Conferma orario e canale per attivare il controllo cloud"
        }
      }
    }
  },
  "th": {
    "sessions": {
      "title": "แชต",
      "active": "แชต",
      "archived": "เก็บถาวร",
      "empty": "ยังไม่มีแชต",
      "emptyArchived": "ไม่มีแชตที่เก็บถาวร",
      "loadMore": "แสดงเพิ่มเติม",
      "pinnedGroup": "ปักหมุดแล้ว",
      "recentGroup": "ล่าสุด",
      "listButton": "รายการแชต",
      "search": "ค้นหาแชต",
      "clearSearch": "ล้างการค้นหา",
      "noMatches": "ไม่มีแชตที่ตรงกับ “{{query}}”",
      "closeList": "ปิดรายการแชต",
      "emptyHint": "เริ่มแชตใหม่เพื่อมอบหมายงาน",
      "emptyArchivedHint": "เก็บแชตถาวรจากเมนู ··· เพื่อจัดรายการโดยไม่ลบอะไร",
      "archivedNotice": "แชตที่เก็บถาวรจะไม่อยู่ในรายการแต่ไม่ถูกลบ กู้คืนเพื่อทำงานต่อได้ทุกเมื่อ",
      "restore": "กู้คืน",
      "groups": {
        "today": "วันนี้",
        "yesterday": "เมื่อวาน",
        "week": "7 วันที่ผ่านมา",
        "month": "30 วันที่ผ่านมา",
        "older": "ก่อนหน้านี้"
      }
    },
    "newChat": "แชตใหม่",
    "untitled": "แชตใหม่",
    "pinned": "ปักหมุดแล้ว",
    "working": "กำลังทำงาน…",
    "queued": "รอคิวว่าง…",
    "loading": "กำลังโหลด…",
    "loadOlder": "แสดงข้อความก่อนหน้า",
    "menu": {
      "label": "การทำงานของแชต",
      "rename": "เปลี่ยนชื่อ",
      "pin": "ปักหมุด",
      "unpin": "เลิกปักหมุด",
      "archive": "เก็บถาวร",
      "unarchive": "ย้ายกลับไปที่แชต",
      "delete": "ลบ"
    },
    "rename": {
      "title": "เปลี่ยนชื่อแชต",
      "label": "ชื่อแชต"
    },
    "delete": {
      "title": "ลบแชตนี้หรือไม่",
      "message": "\"{{title}}\" และข้อความทั้งหมดจะถูกลบ คำตอบที่กำลังทำอยู่จะถูกหยุด และไม่สามารถย้อนกลับได้"
    },
    "empty": {
      "title": "ผู้ช่วย AI บริหารร้านค้า",
      "description": "เชื่อมต่อข้อมูลคำสั่งซื้อ สต็อก ครีเอเตอร์ แชทผู้ซื้อ และ GMV Max โดยตรง — ตรวจหาสาเหตุข้ามตารางได้โดยไม่ต้องอัปโหลดไฟล์ พร้อมช่วยคัดกรองตัวอย่าง ร่างแคมเปญ อัปเดตคลังความรู้ และตั้งเวลาสรุปรายงานเช้า"
    },
    "starters": {
      "restockLabel": "เช็กความเสี่ยงของขาดใน 10 วัน",
      "restockPrompt": "คำนวณ SKU ที่เสี่ยงสต็อกหมดภายใน 10 วันจากยอดขายเฉลี่ย 7 วันล่าสุดเทียบกับสต็อกคงเหลือ พร้อมแนะนำจำนวนที่ควรเติม",
      "reviewsLabel": "วิเคราะห์สาเหตุตีกลับและรีวิวแย่",
      "reviewsPrompt": "ตรวจสอบ SKU ที่อัตราคืนสินค้าสูงและมีรีวิวดาวต่ำใน 14 วันล่าสุด แยกตามไซส์ คุณภาพ ส่งผิด และขนส่ง พร้อมข้อความจริงจากผู้ซื้อ",
      "creatorsLabel": "เช็กโควตาเชิญและร่างแคมเปญ",
      "creatorsPrompt": "เช็กโควตาคำเชิญครีเอเตอร์แบบระบุตัวตนที่เหลือในสัปดาห์นี้ และร่างแผนแคมเปญสำหรับสินค้าขายดี (ขอยืนยันก่อนสร้างจริง)",
      "reportLabel": "ตั้งเวลารายงานเช้า Feishu / WeChat",
      "reportPrompt": "สร้างงานตั้งเวลา 09:00 น. ทุกวัน เพื่อสรุปยอด GMV เมื่อวาน สินค้าคืนผิดปกติ และเคสหลังการขายที่รออนุมัติส่งเข้า Feishu หรือ WeChat"
    },
    "channel": {
      "readOnly": "นี่คือการสนทนาจาก {{channel}} ตอบกลับได้ใน {{channel}} เท่านั้น ที่นี่แสดงไว้สำหรับอ่านเท่านั้น",
      "empty": "ยังไม่มีข้อความจาก {{channel}}",
      "readOnlyTag": "อ่านอย่างเดียว"
    },
    "placeholder": "ถามเรื่องออเดอร์ สต็อก GMV Max ตัวอย่างครีเอเตอร์ หรือแชทผู้ซื้อ (พิมพ์ / เพื่อเลือกคำสั่งด่วน กด Enter เพื่อส่ง)",
    "send": "ส่ง",
    "stop": "หยุด",
    "stopping": "กำลังหยุด…",
    "dismiss": "ปิด",
    "copy": "คัดลอก",
    "copied": "คัดลอกแล้ว",
    "jumpToLatest": "ไปยังล่าสุด",
    "toggleRail": "สลับรายการแชต",
    "dropFiles": "วางไฟล์เพื่อแนบ",
    "runStopped": "หยุดก่อนที่คำตอบจะเสร็จ",
    "attach": {
      "label": "แนบไฟล์",
      "hint": "แนบไฟล์ หรือจะลากมาวางหรือวางจากคลิปบอร์ดที่นี่ก็ได้",
      "uploading": "กำลังอัปโหลด…",
      "failed": "อัปโหลดไม่สำเร็จ: {{reason}}",
      "tooLarge": "ใหญ่กว่า 25 MB",
      "remove": "ลบ"
    },
    "tool": {
      "running": "กำลังเรียกใช้ {{tool}}",
      "done": "เรียกใช้ {{tool}} แล้ว",
      "failed": "{{tool}} ล้มเหลว"
    },
    "trace": {
      "done": "ตรวจสอบครบ {{count}} รายการแล้ว",
      "failed": "ดำเนินการ {{count}} ขั้นตอนและพบปัญหา"
    },
    "toolLabels": {
      "queryShopOrders": "กำลังตรวจสอบคำสั่งซื้อและยอดขาย SKU ล่าสุด",
      "queryShopDiagnostics": "กำลังตรวจสอบตัวชี้วัดหลักของร้านค้า",
      "queryAffiliatePipeline": "กำลังตรวจสอบความคืบหน้าครีเอเตอร์และสินค้าตัวอย่าง",
      "analyzeBadReviews": "กำลังจัดกลุ่มรีวิวคะแนนต่ำตามสาเหตุหลัก",
      "checkInventory": "กำลังคำนวณจำนวนวันสต็อกและแผนเติมสินค้า",
      "writeFile": "กำลังเตรียมไฟล์ส่งออก",
      "readFile": "กำลังอ่านไฟล์ในพื้นที่ทำงาน"
    },
    "table": {
      "copy": "คัดลอกตาราง",
      "exportCsv": "ส่งออก CSV",
      "rows": "{{count}} แถว"
    },
    "slash": {
      "heading": "คำสั่งลัดปฏิบัติการ",
      "trigger": "คำสั่งลัด",
      "shopPrefix": "สำหรับร้าน {{shop}}: ",
      "restockDesc": "SKU ขายดี สต็อกคงเหลือ และแผนเติมสินค้า",
      "reviewsDesc": "สรุปรีวิว 1–3 ดาว และร่างข้อความตอบกลับ",
      "creatorsDesc": "เช็กโควตาเชิญครีเอเตอร์รายสัปดาห์และร่างแผนแคมเปญสินค้าหลัก",
      "csLabel": "สรุปเคสส่งต่อเจ้าหน้าที่ CS",
      "csDesc": "วิเคราะห์สาเหตุการส่งต่อและปรับปรุงกฎการตอบกลับ",
      "csPrompt": "ตรวจสอบเคสส่งต่อเจ้าหน้าที่ล่าสุด จัดกลุ่มสาเหตุหลัก และเสนอแนวทางปรับปรุงกฎการตอบกลับของ AI",
      "reportDesc": "ตั้งเวลาส่งสรุปยอดขาย สินค้าตีกลับ และงานหลังการขายทุกเช้า 09:00 น.",
      "footer": "↑↓ เลือก · Enter ใส่ · Esc ปิด"
    },
    "shopScope": {
      "all": "ทุกร้านค้า"
    },
    "file": {
      "preview": "ดูตัวอย่าง",
      "download": "ดาวน์โหลด"
    },
    "preview": {
      "loading": "กำลังเปิดไฟล์…",
      "failed": "ไม่สามารถเปิดไฟล์ได้",
      "close": "ปิด",
      "unsupported": "ไฟล์ประเภทนี้ดูตัวอย่างที่นี่ไม่ได้ โปรดดาวน์โหลดเพื่อเปิด",
      "tooLarge": "ไฟล์ใหญ่เกินกว่าจะดูตัวอย่างได้ โปรดดาวน์โหลดเพื่อเปิด",
      "truncated": "แสดง {{count}} แถวแรก ดาวน์โหลดไฟล์เพื่อดูส่วนที่เหลือ",
      "sheets": "ชีต",
      "unavailableTitle": "ไฟล์นี้ไม่มีอยู่แล้ว",
      "unavailable": "ไฟล์ในแชตจะถูกเก็บไว้ 24 ชั่วโมง ไฟล์นี้จึงหมดอายุหรือถูกลบไปแล้ว"
    },
    "runError": {
      "LEASE_EXPIRED": "คำตอบถูกขัดจังหวะ โปรดส่งข้อความอีกครั้ง",
      "NO_ACTIVE_SUBSCRIPTION": "แพ็กเกจปัจจุบันของคุณไม่รวมการแชต",
      "QUOTA_EXCEEDED": "โควตาการใช้งานของรอบนี้หมดแล้ว",
      "TOOL_UNAVAILABLE": "เครื่องมือที่ต้องใช้กับงานนี้ไม่พร้อมใช้งาน",
      "MODEL_RESOURCE_EXHAUSTED": "บริการ AI กำลังมีผู้ใช้งานหนาแน่น โปรดลองอีกครั้งในอีกสักครู่",
      "MODEL_ERROR": "บริการ AI ส่งข้อผิดพลาดกลับมา โปรดลองอีกครั้ง",
      "RUN_TIMEOUT": "คำตอบใช้เวลานานเกินไปและถูกหยุด",
      "CONTEXT_OVERFLOW": "บทสนทนานี้ยาวเกินกว่าจะดำเนินต่อได้ โปรดเริ่มแชตใหม่",
      "TOOL_ERROR": "เครื่องมือล้มเหลวระหว่างทำงานนี้",
      "NO_TEXT": "AI ทำงานเสร็จโดยไม่ได้เขียนคำตอบ โปรดลองอีกครั้ง",
      "SKILL_BUNDLE_MISMATCH": "ผู้ช่วยถูกอัปเดตระหว่างทำงาน โปรดส่งข้อความอีกครั้ง",
      "PROTECTED_SKILL_CONTENT": "ไม่สามารถให้ข้อมูลผู้เชี่ยวชาญในตัวส่วนนี้แบบคำต่อคำได้ โปรดถามด้วยวิธีอื่น",
      "INTERNAL": "เกิดปัญหาที่ฝั่งของเรา โปรดลองอีกครั้ง",
      "UNKNOWN": "ไม่สามารถตอบให้เสร็จได้"
    },
    "error": {
      "loadChats": "ไม่สามารถโหลดแชตของคุณได้",
      "loadMoreChats": "ไม่สามารถโหลดแชตเพิ่มเติมได้",
      "startChat": "ไม่สามารถเริ่มแชตได้",
      "loadChat": "ไม่สามารถเปิดแชตนี้ได้",
      "loadOlder": "ไม่สามารถโหลดข้อความก่อนหน้าได้",
      "rename": "ไม่สามารถเปลี่ยนชื่อแชตได้",
      "pin": "ไม่สามารถปักหมุดแชตได้",
      "archive": "ไม่สามารถเก็บถาวรแชตได้",
      "delete": "ไม่สามารถลบแชตได้",
      "send": "ส่งข้อความของคุณไม่สำเร็จ",
      "channelReadOnly": "แชทนี้มาจากแอปแชท จึงตอบกลับที่นี่ไม่ได้",
      "abort": "ไม่สามารถหยุดคำตอบได้",
      "download": "ไม่สามารถดาวน์โหลดไฟล์ได้",
      "fileUnavailable": "ไฟล์นี้ไม่มีอยู่แล้ว ไฟล์จะถูกเก็บไว้ 24 ชั่วโมง",
      "applyEvent": "ไม่สามารถอัปเดตคำตอบได้",
      "resume": "ไม่สามารถตามคำตอบให้ทันได้"
    },
    "deck": {
      "trustAria": "สถานะการเชื่อมต่อข้อมูลร้านค้าและขอบเขตความปลอดภัย",
      "shopsConnected": "เชื่อมต่อข้อมูลสดแล้ว {{count}} ร้าน (ไม่ต้องอัปโหลดตาราง)",
      "noShopsConnected": "ยังไม่ได้เชื่อมต่อร้านค้า · เชื่อมต่อร้านเพื่อดึงข้อมูลจริงแบบสด",
      "connectShopCta": "ไปเชื่อมต่อร้านค้า",
      "guardrailAdsReadOnly": "โฆษณา GMV Max: วิเคราะห์แบบอ่านอย่างเดียว ไม่แก้ไของบหรือราคาประมูล",
      "guardrailConfirmWrite": "การสั่งงานที่มีผลแก้ไขข้อมูลสำคัญจะขอยืนยันก่อนทำจริงเสมอ",
      "tabsAria": "หมวดหมู่ความสามารถหลักของผู้ช่วย AI",
      "badges": {
        "liveQuery": "ดึงข้อมูลสดข้ามตาราง",
        "readOnly": "วิเคราะห์อ่านอย่างเดียว",
        "actionable": "สั่งดำเนินการได้",
        "scheduledPush": "ตั้งเวลาส่งอัตโนมัติ"
      },
      "tabs": {
        "opsInventory": "ยอดขายและสต็อก",
        "gmvMax": "วิเคราะห์ GMV Max",
        "affiliateSample": "ครีเอเตอร์และตัวอย่าง",
        "csKnowledge": "แชทผู้ซื้อและคลังความรู้",
        "scheduledBriefings": "ตั้งเวลารายงานเช้า"
      },
      "cards": {
        "returnsAttribution": {
          "title": "เจาะลึกสาเหตุอัตราคืนสินค้าและรีวิวดาวต่ำ",
          "prompt": "ตรวจสอบ SKU ที่อัตราคืนสินค้าสูงและมีรีวิวเชิงลบใหม่ใน 14 วันล่าสุด จัดกลุ่มตามไซส์ เนื้อผ้า ส่งผิด และขนส่ง พร้อมคำรีวิวจริงจากผู้ซื้อ",
          "outcome": "→ ผลลัพธ์: ตารางจัดอันดับสาเหตุการคืนราย SKU และเสียงจริงจากรีวิวผู้ซื้อ"
        },
        "stockoutForecast": {
          "title": "คำนวณ SKU เสี่ยงของขาดสต็อกใน 10 วัน",
          "prompt": "เทียบยอดขายเฉลี่ยต่อวันใน 7 วันล่าสุดกับสต็อกพร้อมขาย เพื่อหา SKU ที่เสี่ยงของหมดภายใน 10 วัน พร้อมแนะนำจำนวนเติมสต็อก",
          "outcome": "→ ผลลัพธ์: รายการเตือนจำนวนวันพอขายและตารางแนะนำจำนวนเติมของ"
        },
        "abnormalPackages": {
          "title": "ตรวจพัสดุเลยกำหนดรับของและขนส่งค้างสถานะ",
          "prompt": "ค้นหาออเดอร์ที่ขนส่งยังไม่เข้ารับเกินกำหนด สถานะพัสดุหยุดนิ่ง หรือใกล้เส้นตาย SLA จัดเรียงตามความเร่งด่วน",
          "outcome": "→ ผลลัพธ์: รายการพัสดุเสี่ยงผิด SLA และลำดับความสำคัญในการตามงาน"
        },
        "spsDeductions": {
          "title": "แยกสาเหตุคะแนนสุขภาพร้านค้า (SPS) ถูกหัก",
          "prompt": "ดึงตัวชี้วัดย่อยของคะแนนสุขภาพร้าน (SPS) ปัจจุบัน ชี้จุดที่ฉุดคะแนนหลักและแนวโน้มการเปลี่ยนแปลงในรอบ 7 วัน",
          "outcome": "→ ผลลัพธ์: ตารางแยกตัวชี้วัด SPS ที่อ่อนแอและแนวทางแก้ไขเร่งด่วน"
        },
        "creativeRetention": {
          "title": "ตรวจอัตราดูจบ 2s/6s ของคลิปที่กินงบแต่ ROI สุทธิต่ำ",
          "prompt": "ดึงคลิปโฆษณา 7 วันล่าสุดที่ใช้งบสูงแต่ ROI สุทธิต่ำ วิเคราะห์ร่วมกับอัตราดู 2 วินาทีและ 6 วินาทีเพื่อหาจุดหลุดช่วงต้นคลิป",
          "outcome": "→ ผลลัพธ์: ตารางตรวจสุขภาพคลิป 2s/6s (อ่านอย่างเดียว ไม่แตะงบ)"
        },
        "returnErodingProfit": {
          "title": "หาสินค้าที่งบโฆษณาพุ่งแต่ยอดคืนสินค้ากินกำไร",
          "prompt": "เทียบการเติบโตของค่าโฆษณา GMV Max รอบ 14 วันกับอัตราคืนเงินจริง เพื่อหาลิงก์สินค้าที่ดูเหมือน ROI ดีแต่กำไรสุทธิหายไปกับการคืนของ",
          "outcome": "→ ผลลัพธ์: ตารางเทียบ ROI สุทธิหลังหักคืนสินค้าและลิงก์ที่รั่วไหล"
        },
        "heroScalingGap": {
          "title": "วิเคราะห์คอขวดการขยายงบและคลิปไม่พอในสินค้าหลัก",
          "prompt": "เทียบจังหวะการใช้งบ อัตราแปลงยอดซื้อ และจำนวนคลิปที่รันอยู่ของ GMV Max รอบ 7 วัน เพื่อหาสินค้าหลักที่ต้องเติมคลิปใหม่",
          "outcome": "→ ผลลัพธ์: รายงานความอิ่มตัวของคลิปโฆษณาและลำดับการเติมคลิป"
        },
        "paidVsOrganic": {
          "title": "เทียบสัดส่วนยอดขายจากโฆษณากับยอดขายธรรมชาติ",
          "prompt": "เปรียบเทียบสัดส่วนยอด GMV จากโฆษณาและยอดธรรมชาติใน 7 วันล่าสุด เพื่อระบุสินค้าที่ยอดธรรมชาติลดตามทันทีเมื่อชะลอโฆษณา",
          "outcome": "→ ผลลัพธ์: ตารางสัดส่วนยอดโฆษณาเทียบยอดธรรมชาติ (ไม่แก้ราคาประมูล)"
        },
        "quotaAndCampaign": {
          "title": "เช็กโควตาเชิญรายสัปดาห์และร่างแผนแคมเปญระบุตัวตน",
          "prompt": "เช็กโควตาคำเชิญครีเอเตอร์ที่เหลือในสัปดาห์นี้ของแต่ละร้าน และร่างแผนแคมเปญสำหรับสินค้าหลักที่แปลงยอดซื้อดี (ขอยืนยันก่อนสร้าง)",
          "outcome": "→ การทำงาน: ตรวจโควตาสดและสร้างร่างแคมเปญ รอยืนยันก่อนสร้างจริง"
        },
        "sampleApprovalList": {
          "title": "คัดกรองคำขอตัวอย่างที่รออนุมัติตามผลงานขายจริง",
          "prompt": "ดึงรายการขอตัวอย่างที่รออนุมัติ ประเมินร่วมกับยอดขายล่าสุด อัตราส่งงานคลิป และความตรงหมวดหมู่ เพื่อสรุปรายชื่อที่แนะนำให้อนุมัติ",
          "outcome": "→ การทำงาน: สร้างรายชื่อแนะนำให้อนุมัติตัวอย่าง ยืนยันก่อนดำเนินการ"
        },
        "protectCreator": {
          "title": "เพิ่มครีเอเตอร์คนสำคัญเข้าบัญชีคุ้มครองกันข้อความรบกวน",
          "prompt": "ช่วยเพิ่มครีเอเตอร์ @ระบุชื่อบัญชีครีเอเตอร์ เข้าในรายชื่อคุ้มครองของร้าน เพื่อไม่ให้ AI ส่งคำเชิญหรือทวงงานอัตโนมัติไปรบกวน",
          "outcome": "→ การทำงาน: เติมข้อความลงช่องแชทเพื่อใส่ @บัญชี และบันทึกหลังยืนยัน"
        },
        "overdueSampleCreators": {
          "title": "จัดลำดับตามงานครีเอเตอร์ที่รับตัวอย่างแล้วยังไม่ลงคลิป",
          "prompt": "ค้นหาครีเอเตอร์ที่เซ็นรับตัวอย่างเกิน 7 วันแล้วยังไม่โพสต์คลิป จัดลำดับตามยอด GMV เฉลี่ยพร้อมร่างข้อความติดตามอย่างสุภาพ",
          "outcome": "→ ผลลัพธ์: รายชื่อครีเอเตอร์เลยกำหนดตามลำดับสำคัญและข้อความทัก"
        },
        "escalationReview": {
          "title": "สรุปจุดติดขัดที่แชทส่งต่อพนักงานและแนะนำกฎร้านค้า",
          "prompt": "ทบทวนบทสนทนาผู้ซื้อที่ถูกส่งต่อให้แอดมินในรอบ 7 วัน หาช่องโหว่ของกฎตอบแชทหรือข้อมูลสินค้า พร้อมเสนอกฎที่ควรเพิ่ม",
          "outcome": "→ ผลลัพธ์: ตารางสาเหตุการส่งต่อแอดมินและข้อเสนอปรับปรุงกฎตอบแชท"
        },
        "unpaidRecoveryLift": {
          "title": "วัดผลยอดกู้คืนออเดอร์ค้างชำระเทียบกับกลุ่มควบคุม",
          "prompt": "ดึงผลทดลองระบบทวงถามออเดอร์ยังไม่ชำระเงิน เทียบอัตราจ่ายเงินระหว่างกลุ่มทดลองกับกลุ่มควบคุมเพื่อคำนวณยอด GMV ส่วนเพิ่มจริง",
          "outcome": "→ ผลลัพธ์: เทียบอัตราจ่ายเงินกับกลุ่มควบคุมและยอด GMV ที่กู้คืนสุทธิ"
        },
        "writeProductKnowledge": {
          "title": "สั่งบันทึกตารางไซส์และเงื่อนไขหลังการขายเข้าคลังความรู้",
          "prompt": "ช่วยบันทึกคำแนะนำเรื่องไซส์และเงื่อนไขหลังการขายต่อไปนี้เข้าคลังความรู้สินค้าข้ามร้านสำหรับ [ระบุชื่อสินค้าหรือ SKU]: [วางรายละเอียด]",
          "outcome": "→ การทำงาน: เติมข้อความลงช่องแชทเพื่อระบุสินค้าและบันทึกหลังยืนยัน"
        },
        "pendingAfterSales": {
          "title": "สรุปรายการขอคืนสินค้ารอตรวจและเตือนเคสเสี่ยงข้อพิพาท",
          "prompt": "ดึงคำขอคืนสินค้าและคืนเงินที่รอดำเนินการ จัดเรียงตามยอดเงิน เหตุผล และเวลาเส้นตาย SLA เพื่อชี้เคสเสี่ยงที่ต้องรีบตรวจ",
          "outcome": "→ ผลลัพธ์: คิวงานหลังการขายตามความเร่งด่วนและสัญญาณเตือน SLA"
        },
        "dailyMorningBriefing": {
          "title": "ตั้งเวลารายงานเช้า 9:00 สรุปยอดเมื่อวาน+ของตีกลับเข้า Feishu",
          "prompt": "สร้างงานตั้งเวลาทุกวัน 09:00 น. สรุปยอดขาย GMV เมื่อวาน SKU ที่อัตราคืนพุ่ง และเคสหลังการขายรออนุมัติ ส่งไปยัง [ผู้รับใน Feishu/WeChat]",
          "outcome": "→ การทำงาน: เติมช่องแชทเพื่อยืนยันเวลาและช่องทางส่งรายงานอัตโนมัติ"
        },
        "weeklyOverdueCreators": {
          "title": "ตั้งเวลาทุกวันจันทร์ส่งรายชื่อครีเอเตอร์ค้างส่งคลิป",
          "prompt": "สร้างงานตั้งเวลาทุกวันจันทร์ 10:00 น. รวบรวมรายชื่อครีเอเตอร์ที่รับตัวอย่างเกิน 7 วันแล้วยังไม่ลงคลิป ส่งไปยัง [ผู้รับใน Feishu/WeChat]",
          "outcome": "→ การทำงาน: ยืนยันเวลาและผู้รับในช่องแชทเพื่อสร้างงานแจ้งเตือนรายสัปดาห์"
        },
        "dailyStockoutAlert": {
          "title": "ตั้งเวลาตรวจสต็อกสินค้าขายดีใกล้หมดทุกวัน",
          "prompt": "สร้างงานตรวจสต็อกทุกวันเวลา 14:00 น. เช็ก SKU ขายดีที่มีจำนวนวันพอขายต่ำกว่า [10] วัน พร้อมแจ้งเตือนไปยัง [ผู้รับใน Feishu/WeChat]",
          "outcome": "→ การทำงาน: ยืนยันเกณฑ์วันสต็อกและช่องทางส่งแจ้งเตือนรายวัน"
        },
        "dailySpsWatch": {
          "title": "ตั้งเวลาสรุปคะแนนสุขภาพร้าน (SPS) และรีวิวดาวต่ำรายวัน",
          "prompt": "สร้างงานตรวจสุขภาพร้านทุกวันเวลา 09:30 น. เช็กการเปลี่ยนแปลงคะแนน SPS และสรุปรีวิว 1–2 ดาวใหม่ ส่งไปยัง [ผู้รับใน Feishu/WeChat]",
          "outcome": "→ การทำงาน: ยืนยันเวลาตรวจและช่องทางเพื่อสร้างงานตั้งเวลาบนคลาวด์"
        }
      }
    }
  }
} as const;
