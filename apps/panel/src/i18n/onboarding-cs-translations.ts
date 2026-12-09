import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingCs: {
    wizardTitle: "Set up AI Customer Service (4 steps)",
    wizardSubtitle:
      "4 quick steps: rules & guardrails → human alerts → boosters & knowledge → preview & turn on.",
    demoBadge: "No real store connected",
    realShopBadge: "Store · {{shopName}}",
    accountScopeBadge: "Account setting · {{count}} store(s)",
    stepBadge: "Step {{current}} / 4",
    stepTab1: "Rules & guardrails",
    stepTab2: "Human alerts",
    stepTab3: "Boosters & knowledge",
    stepTab4: "Preview & turn on",
    closeWizard: "Close",
    backStep: "Back",
    nextStep: "Next",

    // No real shop / demo state
    noRealShopTitle: "No real TikTok Shop connected yet",
    noRealShopDesc:
      "Connect a real store first to save store rules, configure alerts, and turn on live AI Customer Service.",
    connectRealShopBtn: "Connect real store",

    // Scope selector (Account-wide inheritance vs single shop)
    scopeSectionTitle: "Apply settings to",
    scopeAccountLabel: "Account settings (apply to all stores · Recommended)",
    scopeAccountSingleHint:
      "Applies to your current store now, and any future stores you connect will inherit these settings automatically.",
    scopeAccountMultiHint:
      "Applies in one step to all {{count}} stores below, and future stores will inherit them automatically.",
    scopeShopLabel: "Current store only",
    scopeShopHint: "Saves only to the selected store without changing account defaults or other stores.",
    selectShopLabel: "Target store",

    // Step 1: Rules & After-sale Redlines
    step1Title: "Step 1: Reply rules & refund guardrails",
    coachPrevBtn: "Previous",
    coachNextBtn: "Got it, next setting →",
    coachDoneStepBtn: "Done — continue below →",
    coachSkipBtn: "Skip step guide",
    focusScope: "Guide 1 / 6 · Scope",
    coachScopeTitle: "Decide whether these rules cover all your stores or just one",
    coachScopeDesc:
      "Pick \"Account settings (apply to all stores)\" to configure once for every current and future store. Switch to \"Current store only\" only when a store needs its own exception.",
    focusCategory: "Guide 2 / 6 · Store category",
    coachCategoryTitle: "Tell AI what you sell so it writes relevant reply rules",
    coachCategoryDesc:
      "Different categories get different buyer questions (like sizing for apparel or damaged packaging for beauty). Pick your primary category to update the store rules below immediately.",
    focusRefundCap: "Guide 3 / 6 · AI compensation limit",
    coachRefundCapTitle: "Choose whether AI can offer small payouts in chat",
    coachRefundCapDesc:
      "When starting out, keep \"$0 — Always confirm with me\" so AI reassures buyers and checks orders without ever promising a payout on its own. You can raise this limit anytime.",
    focusRedlineSwitches: "Guide 4 / 6 · High-risk safety guardrails",
    coachRedlineSwitchesTitle: "Require photo proof for damage & pause on 1-star review threats",
    coachRedlineSwitchesDesc:
      "Keep both switches on: AI asks for 1–2 photos before offering compensation on damaged or wrong items, and immediately stops promising refunds if a buyer threatens a 1-star review.",
    focusBusinessPrompt: "Guide 5 / 6 · Store reply rules",
    coachBusinessPromptTitle: "AI checks these instructions before every buyer reply",
    coachBusinessPromptDesc:
      "Everything you chose above is already written here. Add plain-language store notes (shipping times, warranty, tone) if needed, or keep the generated rules as-is.",
    focusAfterSale: "Guide 6 / 6 · Return & refund approval",
    coachAfterSaleTitle: "Controls whether AI can directly approve or reject return and refund requests",
    coachAfterSaleDesc:
      "Keep this OFF when starting out: AI still answers buyer questions politely, while every actual return or refund decision waits for your team in Returns & refunds.",
    focusEscalationTriggers: "Guide 1 / 2 · When to alert a human",
    coachEscalationTriggersTitle: "Choose when AI must pause and hand off to your team",
    coachEscalationTriggersDesc:
      "Whenever a conversation hits any checked condition below, AI pauses payout promises and flags it for human review. Keeping all 4 checked is recommended.",
    focusEscalationChannel: "Guide 2 / 2 · Where alerts go",
    coachEscalationChannelTitle: "In-app inbox is always on; WeChat and Lark alerts are optional",
    coachEscalationChannelDesc:
      "You won't miss an escalation even without connecting WeChat or Lark — everything lands in Conversations and Returns & refunds. Connect WeChat or Lark if you want to reply in your preferred language from your phone.",
    focusLogistics: "Guide 1 / 4 · Delivery reminders",
    coachLogisticsTitle: "Proactively remind buyers to pick up parcels or resolve failed deliveries",
    coachLogisticsDesc:
      "Helps prevent avoidable returns from uncollected parcels or wrong addresses. Optional — turn on only if it fits your store.",
    focusBadReview: "Guide 2 / 4 · Low-rating review follow-up",
    coachBadReviewTitle: "Reach out politely when buyers leave 3 stars or lower",
    coachBadReviewDesc:
      "When enabled, AI follows up on reviews of 3 stars or lower from the last 14 days (up to 3 attempts). You can adjust star thresholds, lookback days, and attempts later in Customer service rules.",
    focusTranslation: "Guide 3 / 4 · Message auto-translation",
    coachTranslationTitle: "Translate buyer conversations into your working language",
    coachTranslationDesc:
      "Keep \"Escalated only (Recommended)\" so routine AI-handled chats stay lean and only conversations needing your attention are auto-translated.",
    focusKnowledge: "Guide 4 / 4 · Product knowledge (optional)",
    coachKnowledgeTitle: "Add usage steps, sizing tips, and FAQs not shown on your product page",
    coachKnowledgeDesc:
      "Product titles, prices, variants, and inventory sync automatically. Use Product knowledge for bestsellers or high-return SKUs — one entry applies across all stores by SKU. You can skip this now and add it anytime.",
    focusStep3Next: "Ready — save & preview AI replies",
    focusPreview: "Guide 1 / 1 · Simulated AI reply",
    coachPreviewTitle: "Preview how AI replies under the rules you just set",
    coachPreviewDesc:
      "This read-only preview never messages real buyers. Check the summary list below as well — click Configure on any row to jump back and adjust it.",
    focusPostSetupGuide: "Guide 2 / 2 · Where to edit later",
    coachPostSetupGuideTitle: "All support settings & advanced options live in Customer support → Customer service rules",
    coachPostSetupGuideDesc:
      "Once turned on, AI Customer Service runs continuously — you don't need to re-run this wizard. Open Customer support → Customer service rules anytime to review all 9 settings, add per-store overrides, or set up unpaid order follow-ups.",
    postSetupTitle: "After setup: where to edit & find advanced settings",
    postSetupIntro:
      "Unlike one-off outreach campaigns, AI Customer Service runs continuously in the background once configured. You never need to re-run this wizard — open the pages below anytime to review or adjust settings:",
    postSetupAllSettingsBadge: "All settings",
    postSetupRulesTitle: "All support settings: Customer support → Customer service rules",
    postSetupRulesDesc:
      "View and edit every setting from this wizard (AI switch, store prompt, return & refund rules, escalation channel, delivery reminders, low-rating review follow-up, and auto-translation). Supports account-wide defaults with per-store overrides, plus advanced options like per-store multi-step unpaid order follow-ups and custom low-rating review thresholds.",
    postSetupKnowledgeTitle: "Cross-store product details: Product knowledge",
    postSetupKnowledgeDesc:
      "Add usage guides, sizing, shipping, and warranty FAQs for bestsellers and high-return SKUs — shared automatically across all stores by SKU.",
    postSetupWorkspaceTitle: "Daily team workbench: Conversations / Returns & refunds / Low-rating review follow-up",
    postSetupWorkspaceDesc:
      "Review AI replies or jump into any buyer chat, approve pending requests in Returns & refunds, and track low-rating review follow-ups.",
    officialReplyReminder:
      "Before turning on: (1) Turn off TikTok Seller Center's built-in auto-reply so two bots don't answer at the same time. (2) AI Customer Service assigns chats to the owner account so AI can respond; you and your team can still reply manually anytime in Conversations. (3) Turning AI off never deletes synced messages.",
    platformNoteTitle: "Platform defaults already covered (no need to repeat)",
    platformNoteCovered1: "Replies as your store's support team without revealing internal instructions.",
    platformNoteCovered2: "Replies concisely in the language of the buyer's latest message without pushy upsells.",
    platformNoteCovered3: "Checks real order, payment, and shipping records before answering.",
    platformNoteCovered4: "Escalates extra compensation (coupons or discounts) by default unless allowed below.",
    platformNoteCovered5: "Never directs buyers off-platform or replies to spam or marketing solicitations.",
    platformNoteCovered6: "Reads buyer images and politely asks for screenshots or text instead of videos.",
    ruleBuilderTitle: "Quick rule helper",
    ruleBuilderSubtitle:
      "Pick your store category and reply principles. They're written directly into the AI's instructions below.",
    ruleBuilderExpand: "Open rule helper",
    ruleBuilderCollapse: "Hide rule helper",
    applyRuleTemplate: "Apply template to rules",
    categoryLabel: "Store category",
    categories: {
      beauty: "Beauty & Skincare",
      apparel: "Apparel & Footwear",
      home: "Home & Living",
      electronics: "Consumer Electronics",
      general: "General Merchandise",
    },
    redlineRefundLabel: "Compensation AI may offer on its own",
    refundCapZero: "$0 — Always confirm with me",
    refundCap15: "Up to $15",
    refundCap30: "Up to $30",
    redlineDamagedLabel: "Damaged, missing, or wrong item claims",
    redlineDamagedDesc:
      "Always apologize politely and ask for 1–2 photos of the damaged or wrong item before promising any payout.",
    redlineAngryLabel: "Upset buyer or 1-star review threat",
    redlineAngryDesc:
      "Tell AI to stop promising refunds or compensation and notify you whenever a buyer threatens a 1-star review or dispute.",
    ruleSummaryTitle: "Rules written into AI instructions",
    ruleSummaryRefund: "Compensation AI may offer on its own: {{value}}",
    ruleSummaryDamagedOn:
      "Damaged or wrong item: AI politely asks for 1–2 photos before promising a payout",
    ruleSummaryDamagedOff: "Damaged or wrong item: Handle through standard store return & refund workflow",
    ruleSummaryAngryOn:
      "Low-rating review or dispute threat: AI stops promising refunds and hands off to a human",
    ruleSummaryAngryOff: "Low-rating review or dispute threat: De-escalate politely and hand off when needed",
    regeneratePrompt: "Regenerate from selected rules",
    generatedPromptLabel: "Store customer service rules",
    promptPlaceholder: "Enter or edit your store's customer service rules, guardrails, and tone...",
    afterSaleSectionTitle: "Return, refund & cancellation rules",
    aiAfterSaleSwitchLabel: "Let AI directly approve or reject return and refund requests",
    aiAfterSaleSwitchOffHint:
      "Off (Recommended for starting out): AI checks status and answers buyers politely, while every approval or rejection goes to your team in Returns & refunds.",
    aiAfterSaleSwitchOnHint:
      "On: AI can directly approve or reject requests that clearly match your rules below; everything else still goes to human review.",
    afterSalePresetsLabel: "Quick presets (click to fill)",
    afterSalePresetConservativeLabel: "Human review only (safest)",
    afterSalePresetConservativeText:
      "All refund, return, replacement, and cancellation requests must be reviewed by a human specialist. Politely reassure the buyer, verify order and shipping status, collect photos if damaged, and let the buyer know a specialist will handle it promptly without promising approval.",
    afterSalePresetStandard7dLabel: "7-day unused returns + small claims up to $15",
    afterSalePresetStandard7dText:
      "Approve return requests within 7 days of delivery when the item is unused and unopened. For orders up to $15 with verified carrier issues or clear photo proof of damage, small refunds may be approved. Escalate any request over $15, bulk returns, or suspected abuse to human review.",
    afterSalePresetDamagedLabel: "Damaged or wrong item with photo proof",
    afterSalePresetDamagedText:
      "For damaged, missing, or wrong-item claims, ask the buyer for clear photos of the shipping label and product first. Once verified and order total is $20 or less, approve a refund or reshipment; escalate higher-value orders or missing-proof claims to a human.",
    afterSaleRulesLabel: "Return & refund rules (AI always follows these)",
    afterSaleRulesPlaceholder:
      "Describe which return and refund cases AI can approve and which must go to human review...",
    afterSaleRulesRequiredWhenAuto:
      "Enter return & refund rules before allowing AI to approve or reject requests (or pick a preset / turn the switch off).",
    saveAndNext: "Save rules & continue",
    savingPrompt: "Saving rules...",
    savePromptError: "Couldn't save rules. Check your connection and try again.",
    promptEmptyWarning: "Generate or enter store rules before saving.",

    // Step 2: Human Escalation (When vs Where)
    step2Title: "Step 2: Human escalation triggers & alert destination",
    escalationTriggersTitle: "Part A · When to alert a human",
    escalationTriggersHint:
      "Selected conditions sync directly into your store rules so AI pauses payout promises and alerts you.",
    triggerOverCapLabel: "Refund or compensation exceeds your limit or return & refund rules",
    triggerDamagedLabel: "Damaged, missing, or wrong item needing photo verification",
    triggerAngryLabel: "Upset buyer, 1-star review threat, or platform dispute",
    triggerMissingInfoLabel: "Product details or shipping issue can't be verified",
    escalationDestinationTitle: "Part B · Where alerts go",
    builtinInboxBadge: "Always on",
    builtinInboxTitle: "In-app Customer support → Conversations (Escalated) & Returns & refunds",
    builtinInboxDesc:
      "Active by default — even without external chat channels connected, every escalated chat and return & refund request lands here so nothing slips through.",
    externalPushTitle: "Optional: Send alerts to WeChat or Lark",
    externalPushDesc:
      "Reply in your preferred language right from your phone and let AI translate responses for the buyer — WeChat QR is fastest to connect, while Lark works great for team groups.",
    escalationFlowStep1:
      "1. When AI hits a trigger, it pauses payout promises and sends an escalation alert.",
    escalationFlowStep2:
      "2. You review the order details and reply with your decision in your preferred language.",
    escalationFlowStep3:
      "3. AI sends a polite reply to the buyer in their language based on your instructions.",
    escalationChannelLabel: "Alert channel",
    escalationRecipientLabel: "Recipient",
    escalationHint:
      "Selecting a channel and recipient saves automatically so escalated cases reach your phone right away.",
    escalationSavedBadge: "Channel connected",
    escalationSavingBadge: "Saving...",
    noConnectedChannels: "No WeChat or Lark channel connected yet",
    noConnectedChannelsHint:
      "Connect WeChat or Lark in Channels, then click Refresh status — or continue now using the built-in in-app inbox.",
    openChannelsBtn: "Connect WeChat / Lark",
    refreshChannelsBtn: "Refresh channel status",
    channelsUnavailableHint:
      "The in-app Escalated inbox and Returns & refunds queue are active and ready for every escalation.",
    skipEscalationBtn: "Use in-app inbox only & continue",
    step2NextBtn: "Save & continue: Boosters & knowledge",

    // Step 3: Boosters & Product Knowledge
    step3Title: "Step 3: Efficiency boosters & product knowledge",
    boostersSectionTitle: "Automated efficiency boosters",
    logisticsCardTitle: "Delivery reminders",
    pickupReminderLabel: "Pickup reminder",
    pickupReminderDesc: "Remind buyers when parcels arrive at pickup points to help prevent returns.",
    deliveryFailureReminderLabel: "Delivery failure reminder",
    deliveryFailureReminderDesc:
      "Proactively notify buyers when carrier delivery fails so they can reschedule.",
    badReviewCardTitle: "Low-rating review follow-up",
    badReviewSwitchLabel: "Enable AI low-rating review follow-up",
    badReviewSwitchDesc:
      "Default AI mode: reaches out politely on reviews of 3 stars or lower from the last 14 days, up to 3 attempts.",
    translationCardTitle: "Message auto-translation",
    translationCardDesc: "Choose which conversations are translated automatically.",
    translationOff: "Off",
    translationEscalated: "Escalated only (Recommended)",
    translationAll: "All conversations",
    unpaidReminderNote:
      "Tip: Unpaid order follow-ups can be configured per store at the bottom of Customer support → Customer service rules.",
    knowledgeCardTitle: "Product knowledge base (cross-store)",
    knowledgeCardDesc:
      "Product basics (title, price, variants, stock) sync automatically. For bestsellers and high-return SKUs, add usage instructions and FAQs in Product knowledge — you can link them across all stores by SKU.",
    openKnowledgeBtn: "Open Product knowledge",
    step3NextBtn: "Save & continue: Preview & turn on",

    // Step 4: Preview, Summary & Activation
    step4Title: "Step 4: Preview replies, review scope & turn on",
    previewCardTitle: "Simulated AI reply preview (read-only)",
    previewBuyerLabel: "Sample buyer message",
    previewBuyerSample:
      "Hi! My package arrived today with a cracked jar cap. Can I get a refund?",
    previewAiLabel: "AI reply preview based on your rules",
    previewReplyAutoWithPhoto:
      "I'm so sorry your package arrived with a cracked cap! Could you share 1–2 photos of the shipping label and the damaged cap? Once verified against our store policy, I'll take care of this right away.",
    previewReplyHumanWithPhoto:
      "I'm so sorry to hear the jar cap arrived cracked! Please send 1–2 clear photos of the shipping label and item. I've flagged this for our returns & refunds specialist so we can resolve it quickly.",
    previewReplyHumanDirect:
      "I'm sorry for the trouble with your order! I'm checking your order details now and have notified our returns & refunds specialist to review your refund request right away.",
    previewReassurance:
      "You can pause AI Customer Service in one click anytime, or take over any conversation manually in Conversations — synced messages are never lost.",
    checklistScopeLabel: "Scope",
    checklistScopeAccount:
      "Account setting (all stores · covers {{count}} store(s) + future stores)",
    checklistScopeShop: "Current store only: {{shopName}}",
    checklistRunnerLabel: "Running mode",
    checklistRunnerCloud: "24/7 cloud auto-reply (works on both Web & Desktop)",
    checklistPromptLabel: "Store rules & returns",
    checklistPromptDone: "Prompt saved ({{count}} chars) · {{afterSaleMode}}",
    checklistPromptMissing: "No store rules saved yet",
    checklistAfterSaleSummaryAuto: "AI may approve or reject within rules",
    checklistAfterSaleSummaryHuman: "Human approval only (recommended)",
    checklistEscalationLabel: "Human alerts",
    checklistEscalationWithChannel:
      "{{count}} trigger(s) · In-app inbox + {{channel}} → {{recipient}}",
    checklistEscalationInboxOnly:
      "{{count}} trigger(s) · In-app Escalated inbox & Returns & refunds",
    checklistBoostersLabel: "Boosters",
    checklistBoostersSummary:
      "Delivery: {{logistics}} · Low-rating reviews: {{badReview}} · Translation: {{translation}}",
    checklistEnabled: "On",
    checklistDisabled: "Off",
    checklistFixBtn: "Configure",
    desktopDeviceToggle: "Desktop local device binding (optional)",
    deviceBoundThis: "Connected to this computer",
    deviceBoundOther: "Connected to another computer",
    deviceUnbound: "Cloud / not connected",
    deviceBindBtn: "Connect this computer",
    deviceUnbindBtn: "Disconnect",
    deviceSwitchBtn: "Switch to this computer",
    deviceConflictTitle: "Switch local connection to this computer?",
    deviceConflictDesc:
      "This store is currently connected to another computer. Switching will move local execution to this device.",
    deviceConflictConfirm: "Confirm switch",
    deviceConflictCancel: "Cancel",
    deviceIdLoading: "Detecting this computer's device ID...",
    activateCsBtn: "Turn on AI Customer Service",
    activatingCs: "Turning on AI Customer Service...",
    alreadyEnabledBadge: "AI Customer Service is on",
    finishAndViewBtn: "Done & view conversations",
    viewConversationsBtn: "View conversations",
    openAdvancedSettingsBtn: "Open all support rules",
    activatedSuccess: "AI Customer Service is now on!",
    activateError: "Couldn't turn on AI Customer Service. Check your settings and try again.",
    upgradeRequiredHint: "Your current plan doesn't include one of the selected booster features.",
    nextLinksTitle: "Daily workspace & advanced settings",
    linkRulesBtn: "Customer service rules",
    linkKnowledgeBtn: "Product knowledge",
    linkConversationsBtn: "Conversations",
    linkAfterSalesBtn: "Returns & refunds",
    linkBadReviewsBtn: "Low-rating review follow-up",

    // Page banner
    bannerTitle: "Set up AI Customer Service in 4 steps",
    bannerDescription:
      "Set store & refund guardrails, configure human alerts, pick boosters, preview replies, and turn on 24/7 cloud support.",
    bannerCta: "Start 4-step setup",
    bannerDismiss: "Dismiss",
    // Live-rules badge in the conversation toolbar
    liveStatusBar:
      "AI Customer Service is live for this store · Incoming buyer messages follow your saved rules and escalation settings.",
    editRulesBtn: "Edit support rules",
  },
};

type OnboardingCsBundle = typeof en;

const zh: OnboardingCsBundle = {
  onboardingCs: {
    wizardTitle: "开启 AI 客服（4 步）",
    wizardSubtitle:
      "4 步完成配置：回复与售后规则 → 转人工通知 → 增效与知识库 → 预览核对开启。",
    demoBadge: "未连接真实店铺",
    realShopBadge: "当前店铺 · {{shopName}}",
    accountScopeBadge: "账号设置 · 全店继承（{{count}} 家店）",
    stepBadge: "第 {{current}} / 4 步",
    stepTab1: "规则与售后红线",
    stepTab2: "转人工通知",
    stepTab3: "增效与知识库",
    stepTab4: "预览并开启",
    closeWizard: "关闭",
    backStep: "上一步",
    nextStep: "下一步",

    noRealShopTitle: "尚未连接真实 TikTok 店铺",
    noRealShopDesc:
      "当前未检测到已授权的真实店铺。连接真实店铺后，即可在此保存店规、设置人工通知并开启 AI 客服。",
    connectRealShopBtn: "去连接真实店铺",

    scopeSectionTitle: "应用范围",
    scopeAccountLabel: "账号设置（全店继承，推荐）",
    scopeAccountSingleHint: "1 家店时以后新增店铺自动继承这套配置，无需重复设置。",
    scopeAccountMultiHint:
      "多店时一次应用到全部 {{count}} 家跟随店铺，以后新增店铺也会自动继承。",
    scopeShopLabel: "仅当前店铺",
    scopeShopHint: "只修改下面选中的单家店铺，不影响账号默认设置或其他店铺。",
    selectShopLabel: "选择目标店铺",

    step1Title: "第 1 步：回复规则 & 售后红线",
    coachPrevBtn: "上一项",
    coachNextBtn: "知道了，看下一项 →",
    coachDoneStepBtn: "看完了，去下方保存 →",
    coachSkipBtn: "跳过本页引导",
    focusScope: "引导 1 / 6 · 应用范围",
    coachScopeTitle: "这一项决定这套规则管「全部店铺」还是「只管单家店」",
    coachScopeDesc:
      "选「账号设置（全店继承）」最省事：现在配一次，名下所有店和以后新连的店都会自动套用；只有想给某一家店单独定规矩时，再选「仅当前店铺」。",
    focusCategory: "引导 2 / 6 · 店铺主营类目",
    coachCategoryTitle: "告诉 AI 你卖什么货，自动写出一套对口的话术规则",
    coachCategoryDesc:
      "不同类目的常见售后不一样（比如美妆常问过敏/破损，服饰常问尺码/退换）。点选最贴近你店铺的类目，下方的回复规则会立刻按类目自动更新。",
    focusRefundCap: "引导 3 / 6 · AI 补偿权限",
    coachRefundCapTitle: "设定 AI 在聊天里能不能自己答应给买家赔钱或发券",
    coachRefundCapDesc:
      "新手强烈建议保持「$0 全部人工确认」——AI 只负责安抚和查单，绝不会自己承诺退款金额；用熟了以后随时可以放开到 ≤$15 或 ≤$30。",
    focusRedlineSwitches: "引导 4 / 6 · 高风险安全红线",
    coachRedlineSwitchesTitle: "遇到破损先要照片、遇到差评威胁立刻停手叫人",
    coachRedlineSwitchesDesc:
      "建议两项都保持开启：① 买家说破损/发错货时，AI 先礼貌要 1–2 张照片核实，不乱赔付；② 买家威胁给 1 星差评或投诉时，AI 立刻停止承诺并转给你处理。",
    focusBusinessPrompt: "引导 5 / 6 · 店铺回复规则",
    coachBusinessPromptTitle: "AI 每次回复买家前，都会严格照这个框里的规则执行",
    coachBusinessPromptDesc:
      "上面点选的类目和红线都已经自动写进去了。如果你们店有固定发货时间、保修政策或特别想强调的语气，直接补几句大白话进去就行；没特殊要求保持默认即可。",
    focusAfterSale: "引导 6 / 6 · 退款退货审批权限",
    coachAfterSaleTitle: "这个开关管的是：买家提退款单时，AI 能不能直接点「同意/拒绝」",
    coachAfterSaleDesc:
      "新手建议保持关闭：AI 照常安抚并回答物流/退款进度，但真正点「同意/拒绝」全留给你们在「售后审核」人工拍板。以后想让 AI 自动审小额退单，再打开开关并选一个模板。",
    focusEscalationTriggers: "引导 1 / 2 · 何时转人工",
    coachEscalationTriggersTitle: "勾选哪些情况 AI 必须停手交给你处理",
    coachEscalationTriggersDesc:
      "只要对话命中下面打勾的情况，AI 会立刻停下不乱承诺金额，并把会话标成「转人工待处理」等你决定。默认 4 项都是最常见的高风险场景，建议全勾。",
    focusEscalationChannel: "引导 2 / 2 · 提醒发到哪里",
    coachEscalationChannelTitle: "站内待处理一直开着，微信/飞书按需绑定",
    coachEscalationChannelDesc:
      "不绑外部软件也不会漏单，所有转人工会话和售后申请都会汇总在站内「会话」和「售后审核」。如果想在手机上用中文直接拍板、让 AI 翻成外语回买家，可顺手绑定微信或飞书。",
    focusLogistics: "引导 1 / 4 · 物流主动提醒",
    coachLogisticsTitle: "包裹到了自提点或派送失败时，让 AI 主动发消息提醒买家",
    coachLogisticsDesc:
      "用来减少买家忘取件或地址有误导致的无故退件，按店铺实际情况选开即可（默认关闭）。",
    focusBadReview: "引导 2 / 4 · 差评自动跟进",
    coachBadReviewTitle: "收到 3 星及以下低分评价时，让 AI 主动礼貌联系买家安抚",
    coachBadReviewDesc:
      "开启后默认跟进最近 14 天内 ≤3 星评价，最多礼貌联系 3 次；之后在「客服 → 客服规则」还能细调触发星级、回溯天数和次数。",
    focusTranslation: "引导 3 / 4 · 消息自动翻译",
    coachTranslationTitle: "把外语买家消息自动翻译成中文，方便你直接看懂",
    coachTranslationDesc:
      "推荐保持「仅转人工会话」——平时 AI 自己就能答完的不多花额度，只有需要你介入看的会话才自动翻成中文。",
    focusKnowledge: "引导 4 / 4 · 商品知识库（可选）",
    coachKnowledgeTitle: "用来补「详情页没写清的使用方法、尺码建议和常见问答」",
    coachKnowledgeDesc:
      "商品标题、价格、规格和库存会自动同步，不用手动录。热卖款或容易退货的商品可以在这里补 Q&A，按 SKU 跨店通用；现在可直接跳过，开启后再补也来得及。",
    focusStep3Next: "选好后点此保存，下一步预览回复并开启",
    focusPreview: "引导 1 / 1 · 模拟回复预览",
    coachPreviewTitle: "先看一眼：按你刚设的规则，AI 会怎么回买家",
    coachPreviewDesc:
      "这是只读示例，不会真发给任何买家。顺手核对下方清单里的每一项，哪条想调整都可以点右侧「去修改」直接跳回对应步骤。",
    focusPostSetupGuide: "引导 2 / 2 · 后续修改与高级设置",
    coachPostSetupGuideTitle: "以后想改规则或开高级功能，统一去「客服 → 客服规则」",
    coachPostSetupGuideDesc:
      "AI 客服一次配好长期运行，不用再重走本向导。去左侧「客服 → 客服规则」就能看到全部 9 项配置、给单店设例外，还能开「未付款订单多阶段催付」和细调「差评跟进参数」。",
    postSetupTitle: "配置完成后：去哪里修改？还有哪些高级设置？",
    postSetupIntro:
      "AI 客服配好后即长期稳定运行，后续不用重走本向导。想查看全部设置、改规则或调优高级项，随时直接进入以下页面：",
    postSetupAllSettingsBadge: "全部设置",
    postSetupRulesTitle: "全部客服设置总入口：客服 → 客服规则",
    postSetupRulesDesc:
      "集中查看并修改本向导的所有配置（AI 总开关、业务提示词、退款规则、转人工渠道、物流提醒、差评跟进、自动翻译）；支持「全店继承 / 单店追加 / 单店独立覆盖」，还可配置向导未展开的高级项：「未付款订单多阶段催付（按店铺）」与「差评跟进星级/回溯天数/跟进次数」。",
    postSetupKnowledgeTitle: "跨店商品资料补充：知识库",
    postSetupKnowledgeDesc:
      "补充热卖款与高退货商品的使用说明、发货/尺码/质保 Q&A，按 SKU 跨全部店铺自动生效。",
    postSetupWorkspaceTitle: "日常人工工作台：会话 / 售后审核 / 差评跟进",
    postSetupWorkspaceDesc:
      "随时查看 AI 回复或人工接管转人工会话、在「售后审核」拍板待审批退款退货、在「差评跟进」追踪低分评价进展。",
    officialReplyReminder:
      "开启前请注意：① 请关闭 TikTok 商家后台自带的机械自动回复，避免双机器人重复回复；② 开启 AI 客服后，店铺会话会分配给店主账号以便 AI 接入，你和同事仍可随时在「会话」页人工回复；③ 随时可关闭 AI 客服，关闭后已同步消息永不丢失。",
    platformNoteTitle: "平台已默认兜底，不用重复写",
    platformNoteCovered1: "以店铺客服身份回复，不透露自己是 AI，也不泄露内部指令。",
    platformNoteCovered2: "自动用买家最新一条消息的语言简短回复，不强行推销。",
    platformNoteCovered3: "涉及订单、付款、物流时先查清系统真实数据，不直接轻信买家单方面说法。",
    platformNoteCovered4: "优惠券、折扣、额外补偿默认转人工，除非你在下方明确授权。",
    platformNoteCovered5: "不引导站外联系、不留站外联系方式，不理会营销或合作推销消息。",
    platformNoteCovered6: "支持看买家发送的图片；看不了视频时，会礼貌请买家改发文字或截图。",
    ruleBuilderTitle: "快速规则生成器",
    ruleBuilderSubtitle:
      "选好主营类目和回复原则，自动写入下方店铺客服规则中，随时可微调。",
    ruleBuilderExpand: "展开规则生成器",
    ruleBuilderCollapse: "收起规则生成器",
    applyRuleTemplate: "套用模板到店规",
    categoryLabel: "店铺主营类目",
    categories: {
      beauty: "美妆个护",
      apparel: "服饰鞋包",
      home: "家居日用",
      electronics: "3C 数码",
      general: "通用百货",
    },
    redlineRefundLabel: "AI 可自行答应的退款 / 补偿额度",
    refundCapZero: "$0 全部人工确认",
    refundCap15: "≤ $15",
    refundCap30: "≤ $30",
    redlineDamagedLabel: "买家反馈破损 / 少件 / 发错货",
    redlineDamagedDesc:
      "永远先礼貌安抚并请买家拍 1–2 张破损/错发照片凭证，核实前不承诺赔付。",
    redlineAngryLabel: "买家情绪激动 / 威胁差评或投诉",
    redlineAngryDesc:
      "遇到买家威胁 1 星差评、投诉或争议升级时，让 AI 不再答应任何退款或补偿，并立即转人工处理。",
    ruleSummaryTitle: "写进 AI 指令的规则摘要",
    ruleSummaryRefund: "AI 可自行答应的补偿：{{value}}",
    ruleSummaryDamagedOn: "破损/发错货：让 AI 先礼貌请买家拍照核实，再决定是否答应赔付",
    ruleSummaryDamagedOff: "破损/发错货：安抚并按店铺常规售后流程处理",
    ruleSummaryAngryOn: "差评/投诉威胁：AI 不再答应退款，并第一时间转人工处理",
    ruleSummaryAngryOff: "差评/投诉威胁：保持温和回应，必要时转人工接管",
    regeneratePrompt: "按当前选项重新生成",
    generatedPromptLabel: "业务提示词（回复规则与语气）",
    promptPlaceholder: "在此填写或微调店铺客服规则、注意事项与语气要求...",
    afterSaleSectionTitle: "退款和退货规则（售后红线）",
    aiAfterSaleSwitchLabel: "AI 是否可直接同意 / 拒绝退款退货",
    aiAfterSaleSwitchOffHint:
      "关闭（推荐新手）：AI 照常回答物流与售后进度，需要同意或拒绝退款退货时统一转人工在「售后审核」拍板，最安全稳妥。",
    aiAfterSaleSwitchOnHint:
      "开启：AI 可严格按下方「退款和退货规则」直接同意或拒绝申请；规则未覆盖的情况仍转人工。",
    afterSalePresetsLabel: "常用售后模板（一键填入）",
    afterSalePresetConservativeLabel: "仅转人工审核（新手推荐）",
    afterSalePresetConservativeText:
      "所有退款、退货、换货和取消订单申请均由人工在售后审核决定。AI 先礼貌安抚买家、核实订单与物流状态，如有破损先请买家提供照片凭证，告知专员会尽快处理，不擅自同意或拒绝。",
    afterSalePresetStandard7dLabel: "7天未拆封退货 / ≤$15小额退款",
    afterSalePresetStandard7dText:
      "签收 7 天内且商品未拆封/未使用的退货申请可同意；订单金额 ≤ $15 且核实物流异常或收到清晰破损照片的仅退款申请可同意；金额超过 $15、批量退货或疑似恶意退款一律转人工审核。",
    afterSalePresetDamagedLabel: "破损错发凭照片补发或退款",
    afterSalePresetDamagedText:
      "收到破损、少件或发错货申请时，请买家先发清晰的外箱面单和商品照片。核实属实且金额 ≤ $20 可同意退款或协商补发；高金额订单或未提供凭证一律转人工。",
    afterSaleRulesLabel: "退款和退货规则内容",
    afterSaleRulesPlaceholder:
      "写明哪些情况可同意、哪些必须转人工，以及如何回复买家...",
    afterSaleRulesRequiredWhenAuto:
      "开启「AI 直接同意 / 拒绝退款退货」前，请先填写下方的退款和退货规则（可点选上方模板或先关闭该开关）。",
    saveAndNext: "保存规则并下一步",
    savingPrompt: "正在保存规则...",
    savePromptError: "保存规则失败，请检查网络连接后重试。",
    promptEmptyWarning: "请先生成或填写业务提示词后再保存。",

    step2Title: "第 2 步：转人工通知（何时通知 vs 通知到哪）",
    escalationTriggersTitle: "第一部分 · 何时触发人工通知",
    escalationTriggersHint:
      "勾选的触发条件会直接写入客服规则，AI 命中时立即暂停承诺并推送转人工。",
    triggerOverCapLabel: "超出补偿上限或售后规则金额时",
    triggerDamagedLabel: "破损 / 少件 / 发错货需核实照片凭证时",
    triggerAngryLabel: "买家情绪激动 / 威胁差评或平台投诉时",
    triggerMissingInfoLabel: "商品信息或物流异常无法核实时",
    escalationDestinationTitle: "第二部分 · 通知发到哪里",
    builtinInboxBadge: "默认生效",
    builtinInboxTitle: "站内「客服 → 会话（转人工待处理）」&「售后审核」",
    builtinInboxDesc:
      "系统内置且默认生效：不绑定外部渠道也不会漏单，所有转人工会话与售后审核都会实时汇总到这里。",
    externalPushTitle: "可选绑定：微信 / 飞书实时推送",
    externalPushDesc:
      "手机直接用中文拍板，AI 自动翻译回复买家；微信扫码最快上手，飞书适合团队群协作。",
    escalationFlowStep1:
      "1. AI 命中上方触发条件时，立即暂停承诺金额并发送转人工通知。",
    escalationFlowStep2: "2. 你直接在手机用中文回复处理意见，无需自己写外语。",
    escalationFlowStep3: "3. TK匠 根据你的指令整理成地道得体的买家母语回复。",
    escalationChannelLabel: "通知渠道账号",
    escalationRecipientLabel: "接收人 / 通知对象",
    escalationHint: "选择渠道与接收人后会自动保存，命中转人工条件时第一时间推送到手机。",
    escalationSavedBadge: "已绑定推送渠道",
    escalationSavingBadge: "正在保存...",
    noConnectedChannels: "暂未检测到已连接的微信 / 飞书渠道",
    noConnectedChannelsHint:
      "可以点击「去连接微信 / 飞书」扫码绑定后点「刷新渠道状态」；也可以先用站内待处理队列，之后随时补绑。",
    openChannelsBtn: "去连接微信 / 飞书",
    refreshChannelsBtn: "刷新渠道状态",
    channelsUnavailableHint:
      "站内「转人工待处理」与「售后审核」已默认生效，可直接在站内处理所有转人工请求。",
    skipEscalationBtn: "仅用站内待处理，下一步",
    step2NextBtn: "保存并下一步：增效与知识库",

    step3Title: "第 3 步：增效开关 & 商品知识库",
    boostersSectionTitle: "增效功能开关（按需开启）",
    logisticsCardTitle: "物流提醒",
    pickupReminderLabel: "取件提醒",
    pickupReminderDesc: "包裹到达自提点后自动提醒买家及时取件，降低退件风险。",
    deliveryFailureReminderLabel: "派送失败提醒",
    deliveryFailureReminderDesc: "物流派送失败时主动通知买家核对地址或改约派送。",
    badReviewCardTitle: "差评跟进",
    badReviewSwitchLabel: "开启 AI 差评跟进",
    badReviewSwitchDesc:
      "默认 AI 模式：自动跟进最近 14 天内 ≤ 3 星评价，最多礼貌联系 3 次。",
    translationCardTitle: "消息自动翻译",
    translationCardDesc: "设置会话中的消息何时自动翻译成你的工作语言。",
    translationOff: "关闭",
    translationEscalated: "仅转人工会话（推荐）",
    translationAll: "全部会话",
    unpaidReminderNote:
      "提示：「未付款订单催付」可在开启后前往「客服 → 客服规则」页面底部按店铺单独设置。",
    knowledgeCardTitle: "商品知识库（跨店通用）",
    knowledgeCardDesc:
      "商品基础信息（标题、价格、规格、库存）会自动同步给 AI；对于热卖款、高退货率 SKU，建议在「知识库」补充使用说明与常见 Q&A，支持按 SKU 跨全部店铺批量绑定。",
    openKnowledgeBtn: "打开知识库",
    step3NextBtn: "保存并下一步：预览与开启",

    step4Title: "第 4 步：模拟回复预览、范围核对 & 开启",
    previewCardTitle: "AI 模拟回复预览（只读）",
    previewBuyerLabel: "模拟买家消息",
    previewBuyerSample:
      "Hi! My parcel arrived today with a cracked jar cap. Can I get a refund?",
    previewAiLabel: "按当前规则的 AI 回复示例",
    previewReplyAutoWithPhoto:
      "非常抱歉包裹瓶盖破损！请麻烦拍 1–2 张外箱面单和破损瓶盖的照片发给我们；核实确认符合店铺售后规则后，我会马上为您办理处理。",
    previewReplyHumanWithPhoto:
      "非常抱歉收到破损商品！请先发 1–2 张外箱面单与破损照片，我已同步转交售后专员为您核实处理，会尽快给您答复。",
    previewReplyHumanDirect:
      "非常抱歉给您带来不便！我正在核实您的订单与物流信息，并已通知售后专员尽快为您审核处理退款申请。",
    previewReassurance:
      "随时可一键暂停 AI 客服，任意会话也可随时人工接管；已同步的消息与记录永不丢失。",
    checklistScopeLabel: "生效范围",
    checklistScopeAccount: "账号设置 · 全店继承（覆盖 {{count}} 家店铺，未来新店自动继承）",
    checklistScopeShop: "仅当前店铺：{{shopName}}",
    checklistRunnerLabel: "运行方式",
    checklistRunnerCloud: "云端 24 小时自动回复（网页端与桌面端均可用）",
    checklistPromptLabel: "客服规则与售后红线",
    checklistPromptDone: "已保存提示词（{{count}} 字）· {{afterSaleMode}}",
    checklistPromptMissing: "尚未保存店铺规则",
    checklistAfterSaleSummaryAuto: "AI 可按售后规则直接同意/拒绝",
    checklistAfterSaleSummaryHuman: "仅人工审批（推荐新手）",
    checklistEscalationLabel: "转人工通知",
    checklistEscalationWithChannel: "{{count}} 项触发条件 · 站内待处理 + {{channel}} → {{recipient}}",
    checklistEscalationInboxOnly: "{{count}} 项触发条件 · 站内「转人工待处理」&「售后审核」",
    checklistBoostersLabel: "增效开关",
    checklistBoostersSummary: "物流提醒：{{logistics}} · 差评跟进：{{badReview}} · 自动翻译：{{translation}}",
    checklistEnabled: "开",
    checklistDisabled: "关",
    checklistFixBtn: "去修改",
    desktopDeviceToggle: "桌面端本地设备绑定（可选）",
    deviceBoundThis: "已绑定当前电脑",
    deviceBoundOther: "已绑定其他电脑",
    deviceUnbound: "云端运行 / 未绑定本地设备",
    deviceBindBtn: "绑定当前电脑",
    deviceUnbindBtn: "解除绑定",
    deviceSwitchBtn: "切换到当前电脑",
    deviceConflictTitle: "确认切换到当前电脑？",
    deviceConflictDesc: "该店铺当前绑定在另一台电脑上，切换后将改由当前电脑执行本地操作。",
    deviceConflictConfirm: "确认切换",
    deviceConflictCancel: "取消",
    deviceIdLoading: "正在获取当前电脑设备 ID...",
    activateCsBtn: "立即开启 AI 客服",
    activatingCs: "正在开启 AI 客服...",
    alreadyEnabledBadge: "AI 客服已开启",
    finishAndViewBtn: "完成并查看会话",
    viewConversationsBtn: "查看客服会话",
    openAdvancedSettingsBtn: "前往「客服 → 客服规则」",
    activatedSuccess: "AI 客服已成功开启！",
    activateError: "开启 AI 客服失败，请确认配置后重试。",
    upgradeRequiredHint: "当前订阅套餐不包含所选增效功能，请关闭对应开关或升级套餐后重试。",
    nextLinksTitle: "开启后日常处理与进阶配置入口",
    linkRulesBtn: "客服 → 客服规则",
    linkKnowledgeBtn: "知识库",
    linkConversationsBtn: "会话",
    linkAfterSalesBtn: "售后审核",
    linkBadReviewsBtn: "差评跟进",

    bannerTitle: "4 步开启 AI 客服",
    bannerDescription:
      "设好店铺与售后规则、配置转人工通知与增效开关，预览核对即可开启 24 小时云端自动回复。",
    bannerCta: "开始 4 步开启",
    bannerDismiss: "暂不提示",
    liveStatusBar: "AI 客服已为本店正式开启 · 新买家消息将按已保存的店规与通知配置自动处理",
    editRulesBtn: "修改客服规则",
  },
};

function withEnglishFallback(
  overrides: Partial<OnboardingCsBundle["onboardingCs"]>,
): OnboardingCsBundle {
  return {
    onboardingCs: {
      ...en.onboardingCs,
      ...overrides,
    },
  };
}

export const ONBOARDING_CS_TRANSLATIONS: Record<SupportedLanguageCode, OnboardingCsBundle> = {
  en,
  zh,
  de: withEnglishFallback({
    editRulesBtn: "Einrichtung anpassen",
    wizardTitle: "KI-Kundenservice einrichten (4 Schritte)",
    stepBadge: "Schritt {{current}} / 4",
    stepTab1: "Regeln & Grenzen",
    stepTab2: "Eskalation",
    stepTab3: "Booster & Wissen",
    stepTab4: "Vorschau & Start",
    categories: {
      beauty: "Beauty & Pflege",
      apparel: "Mode & Schuhe",
      home: "Wohnen & Alltag",
      electronics: "3C & Elektronik",
      general: "Allround-Sortiment",
    },
    refundCapZero: "$0 Immer nachfragen",
    refundCap15: "Bis $15",
    refundCap30: "Bis $30",
    saveAndNext: "Regeln speichern & weiter",
    activateCsBtn: "KI-Kundenservice aktivieren",
    closeWizard: "Schließen",
    backStep: "Zurück",
    bannerCta: "4-Schritte-Einrichtung starten",
    bannerDismiss: "Ausblenden",
    ruleSummaryAngryOn:
      "Drohung mit Bewertung / Streitfall: Die KI sagt keine Erstattung mehr zu und gibt an eine Person ab",
    ruleSummaryDamagedOn:
      "Beschädigt / falscher Artikel: Die KI bittet höflich um 1–2 Fotos, bevor sie etwas zusagt",
    ruleSummaryRefund: "Entschädigung, die die KI selbst zusagen darf: {{value}}",
    ruleSummaryTitle: "In die KI-Anweisungen geschriebene Regeln",
    redlineAngryDesc:
      "Die KI soll keine Erstattung oder Entschädigung mehr zusagen und dich benachrichtigen, wenn ein Käufer mit einer 1-Sterne-Bewertung oder einem Streitfall droht.",
    redlineRefundLabel: "Erstattung / Entschädigung, die die KI selbst zusagen darf",
    ruleBuilderSubtitle:
      "Wähle deine Shop-Kategorie und Antwortprinzipien. Sie werden unten in die Anweisungen der KI geschrieben.",
  }),
  es: withEnglishFallback({
    editRulesBtn: "Ajustar despliegue",
    wizardTitle: "Configurar Atención al Cliente IA (4 pasos)",
    stepBadge: "Paso {{current}} / 4",
    stepTab1: "Reglas y límites",
    stepTab2: "Alertas humanas",
    stepTab3: "Mejoras y base",
    stepTab4: "Vista previa y activar",
    categories: {
      beauty: "Belleza y cuidado",
      apparel: "Ropa y calzado",
      home: "Hogar y vida",
      electronics: "Electrónica 3C",
      general: "Mercancía general",
    },
    refundCapZero: "$0 Confirmar siempre",
    refundCap15: "Hasta $15",
    refundCap30: "Hasta $30",
    saveAndNext: "Guardar reglas y continuar",
    activateCsBtn: "Activar Atención al Cliente IA",
    closeWizard: "Cerrar",
    backStep: "Atrás",
    bannerCta: "Iniciar configuración en 4 pasos",
    bannerDismiss: "Ocultar",
    ruleSummaryAngryOn:
      "Amenaza de reseña / disputa: la IA deja de prometer reembolsos y lo pasa a una persona",
    ruleSummaryDamagedOn:
      "Artículo dañado / equivocado: la IA pide amablemente 1–2 fotos antes de prometer un pago",
    ruleSummaryRefund: "Compensación que la IA puede ofrecer por sí sola: {{value}}",
    ruleSummaryTitle: "Reglas escritas en las instrucciones de la IA",
    redlineAngryDesc:
      "Indica a la IA que deje de prometer reembolsos o compensaciones y que te avise cuando un comprador amenace con una reseña de 1 estrella o una disputa.",
    redlineRefundLabel: "Reembolso / compensación que la IA puede ofrecer por sí sola",
    ruleBuilderSubtitle:
      "Elige la categoría de tu tienda y principios de respuesta. Se escriben abajo en las instrucciones de la IA.",
  }),
  fr: withEnglishFallback({
    editRulesBtn: "Modifier le déploiement",
    wizardTitle: "Configurer le Service Client IA (4 étapes)",
    stepBadge: "Étape {{current}} / 4",
    stepTab1: "Règles et garde-fous",
    stepTab2: "Alertes humaines",
    stepTab3: "Options et base",
    stepTab4: "Aperçu et activer",
    categories: {
      beauty: "Beauté & Soins",
      apparel: "Mode & Chaussures",
      home: "Maison & Quotidien",
      electronics: "Électronique 3C",
      general: "Boutique générale",
    },
    refundCapZero: "$0 Toujours confirmer",
    refundCap15: "Jusqu’à 15 $",
    refundCap30: "Jusqu’à 30 $",
    saveAndNext: "Enregistrer et continuer",
    activateCsBtn: "Activer le Service Client IA",
    closeWizard: "Fermer",
    backStep: "Retour",
    bannerCta: "Démarrer la configuration en 4 étapes",
    bannerDismiss: "Masquer",
    ruleSummaryAngryOn:
      "Menace d'avis / de litige : l'IA ne promet plus de remboursement et passe la main à une personne",
    ruleSummaryDamagedOn:
      "Article abîmé / erroné : l'IA demande poliment 1 à 2 photos avant de promettre un remboursement",
    ruleSummaryRefund: "Compensation que l'IA peut proposer seule : {{value}}",
    ruleSummaryTitle: "Règles écrites dans les instructions de l'IA",
    redlineAngryDesc:
      "Demande à l'IA de ne plus promettre aucun remboursement ni compensation et de te prévenir quand un acheteur menace d'un avis 1 étoile ou d'un litige.",
    redlineRefundLabel: "Remboursement / compensation que l'IA peut proposer seule",
    ruleBuilderSubtitle:
      "Choisis la catégorie de ta boutique et tes principes de réponse. Ils sont écrits ci-dessous dans les instructions de l'IA.",
  }),
  id: withEnglishFallback({
    editRulesBtn: "Ubah Penerapan",
    wizardTitle: "Atur Layanan Pelanggan AI (4 Langkah)",
    stepBadge: "Langkah {{current}} / 4",
    stepTab1: "Aturan & Batas",
    stepTab2: "Notifikasi Manusia",
    stepTab3: "Fitur & Pengetahuan",
    stepTab4: "Pratinjau & Aktifkan",
    categories: {
      beauty: "Kecantikan & Perawatan",
      apparel: "Busana & Sepatu",
      home: "Rumah Tangga",
      electronics: "Elektronik 3C",
      general: "Barang Umum",
    },
    refundCapZero: "$0 Selalu konfirmasi saya",
    refundCap15: "Maksimal $15",
    refundCap30: "Maksimal $30",
    saveAndNext: "Simpan Aturan & Lanjut",
    activateCsBtn: "Aktifkan Layanan Pelanggan AI",
    closeWizard: "Tutup",
    backStep: "Kembali",
    bannerCta: "Mulai Pengaturan 4 Langkah",
    bannerDismiss: "Tutup",
    ruleSummaryAngryOn:
      "Ancaman ulasan / sengketa: AI berhenti menjanjikan pengembalian dana dan menyerahkan ke manusia",
    ruleSummaryDamagedOn:
      "Barang rusak / salah kirim: AI dengan sopan meminta 1–2 foto sebelum menjanjikan ganti rugi",
    ruleSummaryRefund: "Kompensasi yang boleh ditawarkan AI sendiri: {{value}}",
    ruleSummaryTitle: "Aturan yang ditulis ke instruksi AI",
    redlineAngryDesc:
      "Minta AI berhenti menjanjikan pengembalian dana atau kompensasi dan memberitahumu saat pembeli mengancam ulasan 1 bintang atau sengketa.",
    redlineRefundLabel: "Pengembalian dana / kompensasi yang boleh ditawarkan AI sendiri",
    ruleBuilderSubtitle:
      "Pilih kategori tokomu dan prinsip balasan. Aturan ditulis ke dalam instruksi AI di bawah.",
  }),
  it: withEnglishFallback({
    editRulesBtn: "Modifica configurazione",
    wizardTitle: "Configura Assistenza Clienti IA (4 passi)",
    stepBadge: "Passo {{current}} / 4",
    stepTab1: "Regole e limiti",
    stepTab2: "Avvisi umani",
    stepTab3: "Funzioni e base",
    stepTab4: "Anteprima e attiva",
    categories: {
      beauty: "Bellezza e Cura",
      apparel: "Moda e Calzature",
      home: "Casa e Living",
      electronics: "Elettronica 3C",
      general: "Merci generali",
    },
    refundCapZero: "$0 Conferma sempre",
    refundCap15: "Fino a $15",
    refundCap30: "Fino a $30",
    saveAndNext: "Salva regole e continua",
    activateCsBtn: "Attiva Assistenza Clienti IA",
    closeWizard: "Chiudi",
    backStep: "Indietro",
    bannerCta: "Avvia configurazione in 4 passi",
    bannerDismiss: "Chiudi",
    ruleSummaryAngryOn:
      "Minaccia di recensione / contestazione: l'IA non promette più rimborsi e passa la mano a una persona",
    ruleSummaryDamagedOn:
      "Articolo danneggiato / sbagliato: l'IA chiede con gentilezza 1–2 foto prima di promettere un rimborso",
    ruleSummaryRefund: "Compenso che l'IA può offrire da sola: {{value}}",
    ruleSummaryTitle: "Regole scritte nelle istruzioni dell'IA",
    redlineAngryDesc:
      "Di' all'IA di non promettere più rimborsi o compensi e di avvisarti quando un acquirente minaccia una recensione a 1 stella o una contestazione.",
    redlineRefundLabel: "Rimborso / compenso che l'IA può offrire da sola",
    ruleBuilderSubtitle:
      "Scegli la categoria del negozio e i principi di risposta. Vengono scritti qui sotto nelle istruzioni dell'IA.",
  }),
  th: withEnglishFallback({
    editRulesBtn: "แก้ไขการตั้งค่า",
    wizardTitle: "ตั้งค่า AI ตอบลูกค้า (4 ขั้นตอน)",
    stepBadge: "ขั้นที่ {{current}} / 4",
    stepTab1: "กติกาและเส้นแดง",
    stepTab2: "แจ้งเตือนส่งต่อคน",
    stepTab3: "ตัวช่วยและคลังสินค้า",
    stepTab4: "ตัวอย่างและเปิดใช้งาน",
    categories: {
      beauty: "ความงามและสกินแคร์",
      apparel: "เสื้อผ้าและรองเท้า",
      home: "ของใช้ในบ้าน",
      electronics: "อิเล็กทรอนิกส์ 3C",
      general: "สินค้าทั่วไป",
    },
    refundCapZero: "$0 ถามฉันทุกเคส",
    refundCap15: "ไม่เกิน $15",
    refundCap30: "ไม่เกิน $30",
    saveAndNext: "บันทึกกติกาและไปต่อ",
    activateCsBtn: "เปิดใช้งาน AI ตอบลูกค้า",
    closeWizard: "ปิด",
    backStep: "ย้อนกลับ",
    bannerCta: "เริ่มตั้งค่า 4 ขั้นตอน",
    bannerDismiss: "ซ่อน",
    ruleSummaryAngryOn: "ขู่รีวิว / ข้อพิพาท: AI เลิกสัญญาว่าจะคืนเงินและส่งต่อให้คน",
    ruleSummaryDamagedOn: "สินค้าเสียหาย / ส่งผิด: AI ขอรูป 1–2 รูปอย่างสุภาพก่อนสัญญาว่าจะชดเชย",
    ruleSummaryRefund: "ชดเชยที่ AI เสนอได้เอง: {{value}}",
    ruleSummaryTitle: "กฎที่เขียนลงในคำสั่งของ AI",
    redlineAngryDesc:
      "สั่งให้ AI เลิกสัญญาว่าจะคืนเงินหรือชดเชย และแจ้งคุณเมื่อผู้ซื้อขู่ว่าจะให้ 1 ดาวหรือเปิดข้อพิพาท",
    redlineRefundLabel: "การคืนเงิน / ชดเชยที่ AI เสนอได้เอง",
    ruleBuilderSubtitle:
      "เลือกหมวดหมู่ร้านและหลักการตอบ ระบบจะเขียนลงในคำสั่งของ AI ด้านล่าง",
  }),
};
