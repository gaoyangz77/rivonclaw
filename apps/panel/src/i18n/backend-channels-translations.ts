// Backend channels page (ADR-123 decisions 12 and 13). Every locale carries every key.
export const backendChannelsTranslations = {
  en: {
    "title": "Channels",
    "description": "Connect your Lark app or WeChat bot so your team can talk to the assistant from the chat app they already use.",
    "connectFeishu": "Connect Lark",
    "connectWechat": "Connect WeChat",
    "loading": "Loading channels…",
    "retry": "Try again",
    "loadFailed": "Couldn't load your channels",
    "disabled": {
      "title": "Channels aren't available for your account yet",
      "description": "Lark and WeChat connections are rolling out gradually. They'll appear here as soon as they're enabled for your account."
    },
    "chatsHint": "Conversations with approved contacts appear in your chat list.",
    "openChats": "Open chats",
    "platform": {
      "FEISHU": {
        "name": "Lark",
        "description": "Create one by scanning a code, or connect an existing Lark app."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "WeChat bots, each connected by scanning a QR code."
      }
    },
    "empty": {
      "FEISHU": "No Lark app connected yet.",
      "WECHAT": "No WeChat bot connected yet."
    },
    "picker": {
      "noRecipients": "No recipients yet. Whoever should get the notices sends this bot a message first. For WeChat, also approve them in Channels."
    },
    "account": {
      "fallbackName": "Account {{id}}",
      "manageInConsole": "Manage in the developer console",
      "facts": {
        "feishuApp": "Lark app",
        "lastInbound": "Last message",
        "pausedUntil": "Paused until",
        "manager": "Manager",
        "status": "Status details"
      },
      "noInbound": "No messages received yet",
      "scannedBy": "Owner: {{id}}",
      "disconnect": "Disconnect",
      "disconnecting": "Disconnecting…",
      "confirm": {
        "title": "Disconnect this account?",
        "message": "This stops the connection and deletes its credentials and contacts. Past chats stay in your history, and you can reconnect anytime.",
        "confirm": "Disconnect",
        "cancel": "Cancel"
      }
    },
    "status": {
      "CONNECTING": "Connecting",
      "CONNECTED": "Connected",
      "RECONNECTING": "Reconnecting",
      "PAUSED": "Paused",
      "FAILED": "Failed",
      "OFFLINE": "Offline"
    },
    "contacts": {
      "pending": "Waiting for approval",
      "pendingHint": "Unknown senders don't receive replies until you approve them.",
      "openPolicy": "Anyone who messages this bot receives a reply. Reject a contact to block them.",
      "approvedTitle": "Contacts",
      "empty": "No contacts yet. Anyone who messages this bot will appear here for approval.",
      "message": "Message: {{text}}",
      "noPreview": "No message preview",
      "requestedAt": "Requested {{time}}",
      "source": {
        "OWNER_SCAN": "Scanned QR code",
        "FIRST_MESSAGE": "Messaged first",
        "DESKTOP_IMPORT": "Imported from Desktop",
        "DESKTOP_ALLOWLIST": "Allowed on Desktop"
      },
      "status": {
        "PENDING": "Pending",
        "APPROVED": "Approved",
        "REJECTED": "Rejected"
      },
      "approve": "Approve",
      "reject": "Reject",
      "block": "Revoke access"
    },
    "assign": {
      "label": "Assigned to",
      "unassigned": "Unassigned",
      "mainAccount": "Main account (you)",
      "searchPlaceholder": "Search members",
      "assignedTo": "Assigned to {{name}}",
      "unassignedHint": "The AI still replies, but can only read stores, products, stock and store data: no orders or support chats, and it can't change anything. Assign the contact to someone to have the AI work with that person's permissions.",
      "assignedHint": "The AI answers this contact with {{name}}'s permissions.",
      "assignedToMeHint": "The AI answers this contact with your permissions.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Each WeChat bot has one contact. Assigning it also makes that person the bot's manager.",
      "mine": "Assigned to you",
      "mineEmpty": "No contacts are assigned to you yet.",
      "confirm": {
        "title": "Assign this contact?",
        "messageAssign": "{{contact}} will be assigned to {{name}}. From the next message, the AI replies with {{name}}'s permissions. A new chat will start for this contact; previous messages remain in history.",
        "messageAssignWechat": "{{contact}} will be assigned to {{name}}, and {{name}} will also manage this WeChat bot. From the next message, the AI replies with {{name}}'s permissions. A new chat will start for this contact; previous messages remain in history.",
        "messageClear": "{{contact}} will be unassigned. The AI still replies, but can only read stores, products, stock and store data. A new chat will start for this contact; previous messages remain in history.",
        "confirm": "Assign",
        "cancel": "Cancel"
      }
    },
    "edit": {
      "rename": "Rename",
      "save": "Save",
      "cancel": "Cancel",
      "hint": "Up to {{max}} characters. Leave blank to use the default name.",
      "accountName": "Account name",
      "contactName": "Contact name"
    },
    "setup": {
      "title": "Lark setup",
      "recheck": "Check again",
      "check": "Check",
      "justNow": "Checked just now",
      "checkedAt": "Checked {{time}}",
      "needsChanges": "{{n}} to change",
      "oneToReview": "1 to review",
      "allReady": "Lark setup is all ready",
      "showRows": "Show details",
      "hideRows": "Hide details",
      "neverChecked": "This app's Lark setup hasn't been checked yet",
      "failed": "Couldn't check the Lark setup",
      "afterChange": "After you change it and publish a new version in Lark, press “Check again”.",
      "notChecked": "Not checked",
      "item": {
        "PERMISSIONS": "Permissions to send and receive messages",
        "MESSAGE_EVENT": "Receiving messages",
        "CARD_CALLBACK": "Buttons on hand-off cards",
        "PUBLISHED": "Version",
        "VISIBILITY": "Who can use it",
        "SELF_MANAGE_PERMISSION": "Letting the system check"
      },
      "permissions": {
        "ok": "Granted",
        "missing": "Missing “{{scopes}}”"
      },
      "messageEvent": {
        "ok": "Subscribed",
        "missing": "“Receive message” isn't subscribed"
      },
      "cardCallback": {
        "ok": "Works: over the long connection",
        "url": "Buttons won't work: callbacks use a URL",
        "notSubscribed": "Buttons won't work: “Card interaction” isn't subscribed",
        "detail": "In “Events & Callbacks → Callback Configuration”, choose “Receive callbacks through persistent connection”, add “Card interaction”, then publish a new version."
      },
      "published": {
        "ok": "Published {{version}}",
        "no": "Not published yet",
        "detail": "In “Version Management & Release”, create and publish a version."
      },
      "visibility": {
        "onlyCreator": "Only the creator",
        "detail": "For colleagues to message the bot and get hand-off notices, add them to the app's availability in the Lark console first, then publish a new version.",
        "people": "{{n}} people",
        "departments": "{{n}} departments",
        "groups": "{{n}} groups",
        "separator": ", ",
        "set": "Set"
      },
      "selfManage": {
        "missing": "Missing the “Manage app resources” permission",
        "detail": "The system needs this permission to read the items below. Turn on application:application:self_manage in “Permissions & Scopes”, publish a new version, then press “Check again”."
      },
      "actions": {
        "auth": "Open permissions",
        "event": "Subscribe",
        "callback": "Change callback",
        "version": "Publish",
        "colleagues": "Add colleagues"
      }
    },
    "feishu": {
      "title": "Add a Lark bot",
      "scanTitle": "Scan with Lark to create a bot automatically",
      "scanStep1": "Open Lark on your phone and scan the code on the left",
      "scanStep2": "In Lark, tap “Confirm creation”",
      "scanStep3": "Come back here. The bot connects by itself",
      "openOnComputer": "Open on this computer",
      "qrAlt": "QR code for creating a Lark bot",
      "starting": "Generating the QR code…",
      "waiting": "Waiting for the scan… The code is replaced automatically when it expires",
      "createdNote": "The bot is created in the Lark organization of the person who scans. Its default name is “TK Copilot Assistant”; you can change it in Lark.",
      "useExisting": "Already have a Lark app? Enter its App ID",
      "backToScan": "Back to scanning (recommended)",
      "manualIntro": "Use an app you built in the Lark developer console. The system checks it with Lark when you connect.",
      "openConsole": "Open the Lark developer console",
      "manualCheckNote": "After connecting, the system checks this app's setup in Lark. What's missing and where to fix it shows under the bot on the Channels page.",
      "connected": "Connected. Send it a message in Lark to try it.",
      "expired": "The QR code expired.",
      "failed": "Couldn't create the bot.",
      "failedHint": "It may have been cancelled in Feishu. Get a new QR code and scan again.",
      "startFailed": "Couldn't get a QR code",
      "again": "Get a new QR code",
      "appId": "App ID",
      "appIdHint": "Starts with cli_. Copy it from the app's Credentials & Basic Info page.",
      "appSecret": "App Secret",
      "displayName": "Name (optional)",
      "domain": "Platform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Connect",
      "submitting": "Checking with Lark…",
      "cancel": "Cancel",
      "error": {
        "appIdRequired": "Enter the App ID",
        "appIdFormat": "App ID must start with cli_",
        "secretRequired": "Enter the App Secret",
        "failed": "Couldn't connect"
      }
    },
    "wechat": {
      "title": "Connect a WeChat bot",
      "starting": "Generating QR code…",
      "scan": "Scan this QR code with WeChat on your phone. Whoever scans becomes the bot's first approved contact.",
      "qrAlt": "WeChat login QR code",
      "scanned": "Scanned. Confirm sign-in on your phone.",
      "verifyTitle": "Enter the code shown on your phone",
      "verifyLabel": "Code on your phone",
      "verifySubmit": "Continue",
      "verifying": "Verifying…",
      "confirmed": "Connected. The bot is ready.",
      "expired": "The QR code expired. Request a new one.",
      "failed": "Sign-in failed.",
      "again": "Get a new code",
      "close": "Close",
      "cancel": "Cancel",
      "startFailed": "Couldn't start sign-in",
      "qrFailed": "Couldn't render the QR code",
      "severalHint": "To support multiple WeChat users, add one WeChat account per person."
    }
  },
  zh: {
    "title": "渠道",
    "description": "连接你的飞书应用或微信机器人,让大家直接在已经在用的聊天软件里和你的助手对话。",
    "connectFeishu": "连接飞书",
    "connectWechat": "连接微信",
    "loading": "正在加载渠道…",
    "retry": "重试",
    "loadFailed": "无法加载你的渠道",
    "disabled": {
      "title": "你的账号暂未开通渠道",
      "description": "飞书和微信的连接正在分批开放,对你的账号开启后会立即显示在这里。"
    },
    "chatsHint": "已批准联系人的对话会出现在你的对话列表里。",
    "openChats": "打开对话",
    "platform": {
      "FEISHU": {
        "name": "飞书",
        "description": "扫码创建，或用已有的飞书应用连接。"
      },
      "WECHAT": {
        "name": "微信",
        "description": "微信机器人,每个都通过扫码连接。"
      }
    },
    "empty": {
      "FEISHU": "还没有连接飞书应用。",
      "WECHAT": "还没有连接微信机器人。"
    },
    "picker": {
      "noRecipients": "还没有可选的接收人。要收通知的人先给这个机器人发一条消息；微信还要在「渠道」里批准。"
    },
    "account": {
      "fallbackName": "账号 {{id}}",
      "manageInConsole": "在飞书开发者后台管理",
      "facts": {
        "feishuApp": "飞书应用",
        "lastInbound": "最近一条消息",
        "pausedUntil": "已暂停至",
        "manager": "管理者",
        "status": "状态说明"
      },
      "noInbound": "还没有收到消息",
      "scannedBy": "所有者:{{id}}",
      "disconnect": "断开",
      "disconnecting": "正在断开…",
      "confirm": {
        "title": "断开这个账号?",
        "message": "连接会停止,凭据和联系人会被删除,过去的对话仍作为历史保留。之后可以再次连接。",
        "confirm": "断开",
        "cancel": "取消"
      }
    },
    "status": {
      "CONNECTING": "连接中",
      "CONNECTED": "已连接",
      "RECONNECTING": "重连中",
      "PAUSED": "已暂停",
      "FAILED": "失败",
      "OFFLINE": "离线"
    },
    "contacts": {
      "pending": "等待你批准",
      "pendingHint": "陌生发信人在你批准之前不会收到任何回复。",
      "openPolicy": "所有能给这个机器人发消息的人都会得到回复。如果不想让某人继续使用，点「拒绝」就会把他拦住。",
      "approvedTitle": "联系人",
      "empty": "还没有联系人。有人给这个机器人发消息后,会出现在这里等你批准。",
      "message": "消息:{{text}}",
      "noPreview": "没有消息预览",
      "requestedAt": "申请于 {{time}}",
      "source": {
        "OWNER_SCAN": "扫码的人",
        "FIRST_MESSAGE": "主动来信",
        "DESKTOP_IMPORT": "从桌面端导入",
        "DESKTOP_ALLOWLIST": "桌面端已允许"
      },
      "status": {
        "PENDING": "待批准",
        "APPROVED": "已批准",
        "REJECTED": "已拒绝"
      },
      "approve": "批准",
      "reject": "拒绝",
      "block": "停止其访问"
    },
    "assign": {
      "label": "归属",
      "unassigned": "未指派",
      "mainAccount": "主账号(我)",
      "searchPlaceholder": "搜索成员",
      "assignedTo": "已指派给 {{name}}",
      "unassignedHint": "AI 仍会回复，但只能查店铺、商品、库存和店铺数据，看不了订单和客服会话，也不能改任何东西。归属给某人后，AI 按这个人的权限处理。",
      "assignedHint": "AI 按 {{name}} 的权限回复这位联系人。",
      "assignedToMeHint": "AI 按你的权限回复这位联系人。",
      "hintWithWechat": "{{permissions}}{{wechat}}",
      "wechatHint": "一个微信机器人只有一个联系人。指派后,这个人也会成为机器人的管理者。",
      "mine": "指派给我的联系人",
      "mineEmpty": "还没有联系人指派给你。",
      "confirm": {
        "title": "指派这位联系人?",
        "messageAssign": "{{contact}} 将归属于 {{name}}。从下一条消息起，AI 按 {{name}} 的权限回复。这位联系人会开始一段全新的空白对话，之前的对话作为历史保留。",
        "messageAssignWechat": "{{contact}} 将归属于 {{name}}，{{name}} 也会成为这个微信机器人的管理者。从下一条消息起，AI 按 {{name}} 的权限回复。这位联系人会开始一段全新的空白对话，之前的对话作为历史保留。",
        "messageClear": "{{contact}} 将不再归属于任何人。AI 仍会回复，但只能查店铺、商品、库存和店铺数据。这位联系人会开始一段全新的空白对话，之前的对话作为历史保留。",
        "confirm": "指派",
        "cancel": "取消"
      }
    },
    "edit": {
      "rename": "改名",
      "save": "保存",
      "cancel": "取消",
      "hint": "最多 {{max}} 个字。留空则使用默认名称。",
      "accountName": "账号名称",
      "contactName": "联系人名称"
    },
    "setup": {
      "title": "飞书设置",
      "recheck": "重新检查",
      "check": "检查",
      "justNow": "刚刚检查",
      "checkedAt": "检查于 {{time}}",
      "needsChanges": "{{n}} 项要改",
      "oneToReview": "1 项要看",
      "allReady": "飞书设置都已就绪",
      "showRows": "查看明细",
      "hideRows": "收起明细",
      "neverChecked": "还没检查这个应用的飞书设置",
      "failed": "没能检查飞书设置",
      "afterChange": "改完并在飞书发布新版本后，点「重新检查」。",
      "notChecked": "没检查",
      "item": {
        "PERMISSIONS": "收发消息的权限",
        "MESSAGE_EVENT": "接收消息",
        "CARD_CALLBACK": "转人工卡片的按钮",
        "PUBLISHED": "版本",
        "VISIBILITY": "谁能用",
        "SELF_MANAGE_PERMISSION": "让系统能检查"
      },
      "permissions": {
        "ok": "已开通",
        "missing": "缺「{{scopes}}」"
      },
      "messageEvent": {
        "ok": "已订阅",
        "missing": "没订阅「接收消息」"
      },
      "cardCallback": {
        "ok": "能用：走长连接",
        "url": "按不动：回调用的是网址",
        "notSubscribed": "按不动：没订阅「卡片回传交互」",
        "detail": "在「事件与回调 → 回调配置」选「使用长连接接收回调」，添加「卡片回传交互」，再发布新版本。"
      },
      "published": {
        "ok": "已发布 {{version}}",
        "no": "还没发布",
        "detail": "在「版本管理与发布」创建并发布一个版本。"
      },
      "visibility": {
        "onlyCreator": "只有创建者",
        "detail": "同事要给机器人发消息、收转人工通知，先在飞书后台把他们加进可用范围，再发布一个新版本。",
        "people": "{{n}} 人",
        "departments": "{{n}} 个部门",
        "groups": "{{n}} 个群",
        "separator": "、",
        "set": "已设置"
      },
      "selfManage": {
        "missing": "缺「管理应用自身资源」权限",
        "detail": "系统要这个权限才能读到下面几项。在「权限管理」开通 application:application:self_manage，发布新版本后点「重新检查」。"
      },
      "actions": {
        "auth": "去开权限",
        "event": "去订阅",
        "callback": "去改回调",
        "version": "去发布",
        "colleagues": "去加同事"
      }
    },
    "feishu": {
      "title": "添加飞书机器人",
      "scanTitle": "用飞书扫一扫，自动创建机器人",
      "scanStep1": "打开手机飞书，扫描左边的二维码",
      "scanStep2": "在飞书里点“确认创建”",
      "scanStep3": "回到这里，机器人会自动连上",
      "openOnComputer": "在电脑上打开",
      "qrAlt": "创建飞书机器人的二维码",
      "starting": "正在生成二维码…",
      "waiting": "等待扫码… 二维码过期会自动换新的",
      "createdNote": "机器人会建在扫码人所在的飞书企业里，名字默认是“TK Copilot 助手”，可以在飞书里改。",
      "useExisting": "已有飞书应用？手动填写 App ID",
      "backToScan": "返回扫码创建（推荐）",
      "manualIntro": "用你在飞书开发者后台建好的应用。填好后系统会向飞书核对。",
      "openConsole": "打开飞书开发者后台",
      "manualCheckNote": "连上后，系统会检查这个应用在飞书里的设置。缺什么、去哪里改，会显示在渠道页这个机器人下面。",
      "connected": "已连接。在飞书里给它发一条消息试试。",
      "expired": "二维码已过期。",
      "failed": "没能创建机器人。",
      "failedHint": "可能是在飞书里取消了创建。重新获取二维码，再扫一次。",
      "startFailed": "没能获取二维码",
      "again": "重新获取二维码",
      "appId": "App ID",
      "appIdHint": "以 cli_ 开头，在应用的“凭证与基础信息”页面复制",
      "appSecret": "App Secret",
      "displayName": "名称(可选)",
      "domain": "平台",
      "domainFeishu": "飞书",
      "domainLark": "Lark",
      "submit": "连接",
      "submitting": "正在向飞书验证…",
      "cancel": "取消",
      "error": {
        "appIdRequired": "请输入 App ID",
        "appIdFormat": "App ID 以 cli_ 开头",
        "secretRequired": "请输入 App Secret",
        "failed": "无法连接"
      }
    },
    "wechat": {
      "title": "连接微信机器人",
      "starting": "正在获取二维码…",
      "scan": "用手机微信扫描这个二维码。扫码的人会成为机器人的第一个已批准联系人。",
      "qrAlt": "微信登录二维码",
      "scanned": "已扫码,请在手机上确认登录。",
      "verifyTitle": "请输入手机上显示的数字",
      "verifyLabel": "手机上的数字",
      "verifySubmit": "继续",
      "verifying": "正在验证…",
      "confirmed": "已连接,机器人已就绪。",
      "expired": "二维码已过期,请重新获取。",
      "failed": "登录失败。",
      "again": "重新获取二维码",
      "close": "关闭",
      "cancel": "取消",
      "startFailed": "无法开始登录",
      "qrFailed": "无法生成二维码",
      "severalHint": "要让多个微信用户使用,请为每个人各添加一个微信账号。"
    }
  },
  de: {
    "title": "Kanäle",
    "description": "Verbinden Sie Ihre Feishu-App oder Ihren WeChat-Bot, damit Menschen Ihren Assistenten in der Chat-App erreichen, die sie ohnehin nutzen.",
    "connectFeishu": "Feishu verbinden",
    "connectWechat": "WeChat verbinden",
    "loading": "Kanäle werden geladen…",
    "retry": "Erneut versuchen",
    "loadFailed": "Ihre Kanäle konnten nicht geladen werden",
    "disabled": {
      "title": "Kanäle sind für Ihr Konto noch nicht verfügbar",
      "description": "Die Anbindung von Feishu und WeChat wird schrittweise freigeschaltet. Sobald sie für Sie aktiv ist, erscheint sie hier."
    },
    "chatsHint": "Unterhaltungen mit genehmigten Kontakten erscheinen in Ihrer Chatliste.",
    "openChats": "Chats öffnen",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "Per Scan erstellen oder eine vorhandene Feishu-App verbinden."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "WeChat-Bots, jeweils per QR-Code verbunden."
      }
    },
    "empty": {
      "FEISHU": "Noch keine Feishu-App verbunden.",
      "WECHAT": "Noch kein WeChat-Bot verbunden."
    },
    "picker": {
      "noRecipients": "Noch keine Empfänger. Wer benachrichtigt werden soll, schreibt zuerst diesem Bot. Bei WeChat geben Sie die Person außerdem unter „Nachrichten“ frei."
    },
    "account": {
      "fallbackName": "Konto {{id}}",
      "manageInConsole": "In der Entwicklerkonsole verwalten",
      "facts": {
        "feishuApp": "Feishu-App",
        "lastInbound": "Letzte Nachricht",
        "pausedUntil": "Pausiert bis",
        "manager": "Verwalter",
        "status": "Statusdetails"
      },
      "noInbound": "Noch keine Nachricht empfangen",
      "scannedBy": "Inhaber: {{id}}",
      "disconnect": "Trennen",
      "disconnecting": "Wird getrennt…",
      "confirm": {
        "title": "Dieses Konto trennen?",
        "message": "Die Verbindung wird beendet, Zugangsdaten und Kontakte werden gelöscht. Frühere Chats bleiben als Verlauf erhalten. Sie können das Konto später erneut verbinden.",
        "confirm": "Trennen",
        "cancel": "Abbrechen"
      }
    },
    "status": {
      "CONNECTING": "Verbindet",
      "CONNECTED": "Verbunden",
      "RECONNECTING": "Verbindet erneut",
      "PAUSED": "Pausiert",
      "FAILED": "Fehlgeschlagen",
      "OFFLINE": "Offline"
    },
    "contacts": {
      "pending": "Wartet auf Ihre Genehmigung",
      "pendingHint": "Unbekannte Absender erhalten keine Antwort, bis Sie sie genehmigen.",
      "openPolicy": "Jeder, der diesem Bot schreiben kann, bekommt eine Antwort. Lehnen Sie einen Kontakt ab, um ihn zu blockieren.",
      "approvedTitle": "Kontakte",
      "empty": "Noch keine Kontakte. Wer diesem Bot schreibt, erscheint hier zur Genehmigung.",
      "message": "Nachricht: {{text}}",
      "noPreview": "Keine Nachrichtenvorschau",
      "requestedAt": "Angefragt {{time}}",
      "source": {
        "OWNER_SCAN": "Hat den Code gescannt",
        "FIRST_MESSAGE": "Hat zuerst geschrieben",
        "DESKTOP_IMPORT": "Aus Desktop importiert",
        "DESKTOP_ALLOWLIST": "Auf Desktop erlaubt"
      },
      "status": {
        "PENDING": "Ausstehend",
        "APPROVED": "Genehmigt",
        "REJECTED": "Abgelehnt"
      },
      "approve": "Genehmigen",
      "reject": "Ablehnen",
      "block": "Zugriff beenden"
    },
    "assign": {
      "label": "Gehört zu",
      "unassigned": "Nicht zugewiesen",
      "mainAccount": "Hauptkonto (Sie)",
      "searchPlaceholder": "Mitglieder suchen",
      "assignedTo": "Zugewiesen an {{name}}",
      "unassignedHint": "Die KI antwortet trotzdem, sieht aber nur Shops, Produkte, Bestand und Shop-Daten: keine Bestellungen oder Kundenchats, und sie kann nichts ändern. Weisen Sie den Kontakt jemandem zu, damit die KI mit dessen Rechten arbeitet.",
      "assignedHint": "Die KI antwortet diesem Kontakt mit den Rechten von {{name}}.",
      "assignedToMeHint": "Die KI antwortet diesem Kontakt mit Ihren Rechten.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Ein WeChat-Bot hat einen Kontakt. Mit der Zuweisung wird diese Person auch Verwalter des Bots.",
      "mine": "Ihnen zugewiesen",
      "mineEmpty": "Ihnen ist noch kein Kontakt zugewiesen.",
      "confirm": {
        "title": "Diesen Kontakt zuweisen?",
        "messageAssign": "{{contact}} gehört dann zu {{name}}. Ab der nächsten Nachricht antwortet die KI mit den Rechten von {{name}}. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
        "messageAssignWechat": "{{contact}} gehört dann zu {{name}}, und {{name}} verwaltet auch diesen WeChat-Bot. Ab der nächsten Nachricht antwortet die KI mit den Rechten von {{name}}. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
        "messageClear": "{{contact}} gehört dann zu niemandem. Die KI antwortet weiter, sieht aber nur Shops, Produkte, Bestand und Shop-Daten. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
        "confirm": "Zuweisen",
        "cancel": "Abbrechen"
      }
    },
    "edit": {
      "rename": "Umbenennen",
      "save": "Speichern",
      "cancel": "Abbrechen",
      "hint": "Höchstens {{max}} Zeichen. Leer lassen, um den Standardnamen zu verwenden.",
      "accountName": "Kontoname",
      "contactName": "Kontaktname"
    },
    "setup": {
      "title": "Feishu-Einstellungen",
      "recheck": "Erneut prüfen",
      "check": "Prüfen",
      "justNow": "Gerade geprüft",
      "checkedAt": "Geprüft {{time}}",
      "needsChanges": "{{n}} zu ändern",
      "oneToReview": "1 zu prüfen",
      "allReady": "Die Feishu-Einstellungen sind alle in Ordnung",
      "showRows": "Details anzeigen",
      "hideRows": "Details ausblenden",
      "neverChecked": "Die Feishu-Einstellungen dieser App wurden noch nicht geprüft",
      "failed": "Die Feishu-Einstellungen konnten nicht geprüft werden",
      "afterChange": "Wenn du es geändert und in Feishu eine neue Version veröffentlicht hast, klicke auf „Erneut prüfen“.",
      "notChecked": "Nicht geprüft",
      "item": {
        "PERMISSIONS": "Berechtigungen zum Senden und Empfangen",
        "MESSAGE_EVENT": "Nachrichten empfangen",
        "CARD_CALLBACK": "Schaltflächen auf Übergabekarten",
        "PUBLISHED": "Version",
        "VISIBILITY": "Wer die App nutzen kann",
        "SELF_MANAGE_PERMISSION": "Prüfung durch das System"
      },
      "permissions": {
        "ok": "Erteilt",
        "missing": "Fehlt: „{{scopes}}“"
      },
      "messageEvent": {
        "ok": "Abonniert",
        "missing": "„Nachricht empfangen“ ist nicht abonniert"
      },
      "cardCallback": {
        "ok": "Funktioniert: über die dauerhafte Verbindung",
        "url": "Schaltflächen funktionieren nicht: Callbacks laufen über eine URL",
        "notSubscribed": "Schaltflächen funktionieren nicht: „Karteninteraktion“ ist nicht abonniert",
        "detail": "Wähle unter „Ereignisse & Callbacks → Callback-Konfiguration“ „Callbacks über dauerhafte Verbindung empfangen“, füge „Karteninteraktion“ hinzu und veröffentliche dann eine neue Version."
      },
      "published": {
        "ok": "Veröffentlicht: {{version}}",
        "no": "Noch nicht veröffentlicht",
        "detail": "Erstelle unter „Versionsverwaltung & Veröffentlichung“ eine Version und veröffentliche sie."
      },
      "visibility": {
        "onlyCreator": "Nur der Ersteller",
        "detail": "Damit Kolleginnen und Kollegen dem Bot schreiben und Übergabe-Benachrichtigungen erhalten, füge sie zuerst in der Feishu-Konsole zum Verfügbarkeitsbereich der App hinzu und veröffentliche dann eine neue Version.",
        "people": "{{n}} Personen",
        "departments": "{{n}} Abteilungen",
        "groups": "{{n}} Gruppen",
        "separator": ", ",
        "set": "Festgelegt"
      },
      "selfManage": {
        "missing": "Berechtigung „App-eigene Ressourcen verwalten“ fehlt",
        "detail": "Das System braucht diese Berechtigung, um die Punkte darunter zu lesen. Aktiviere application:application:self_manage unter „Berechtigungsverwaltung“, veröffentliche eine neue Version und klicke dann auf „Erneut prüfen“."
      },
      "actions": {
        "auth": "Berechtigungen öffnen",
        "event": "Abonnieren",
        "callback": "Callback ändern",
        "version": "Veröffentlichen",
        "colleagues": "Kollegen hinzufügen"
      }
    },
    "feishu": {
      "title": "Feishu-Bot hinzufügen",
      "scanTitle": "Mit Feishu scannen, um automatisch einen Bot zu erstellen",
      "scanStep1": "Öffne Feishu auf dem Handy und scanne den Code links",
      "scanStep2": "Tippe in Feishu auf „Erstellung bestätigen“",
      "scanStep3": "Komm hierher zurück. Der Bot verbindet sich von selbst",
      "openOnComputer": "Auf dem Computer öffnen",
      "qrAlt": "QR-Code zum Erstellen eines Feishu-Bots",
      "starting": "QR-Code wird erstellt…",
      "waiting": "Warten auf den Scan… Ein abgelaufener Code wird automatisch ersetzt",
      "createdNote": "Der Bot wird in der Feishu-Organisation der scannenden Person erstellt. Standardname ist „TK Copilot Assistent“; du kannst ihn in Feishu ändern.",
      "useExisting": "Du hast schon eine Feishu-App? App-ID eingeben",
      "backToScan": "Zurück zum Scannen (empfohlen)",
      "manualIntro": "Nutze eine App, die du in der Feishu-Entwicklerkonsole erstellt hast. Das System prüft sie beim Verbinden bei Feishu.",
      "openConsole": "Feishu-Entwicklerkonsole öffnen",
      "manualCheckNote": "Nach dem Verbinden prüft das System die Einstellungen dieser App in Feishu. Was fehlt und wo du es änderst, steht auf der Kanäle-Seite unter dem Bot.",
      "connected": "Verbunden. Schick dem Bot in Feishu eine Nachricht zum Testen.",
      "expired": "Der QR-Code ist abgelaufen.",
      "failed": "Der Bot konnte nicht erstellt werden.",
      "failedHint": "Vielleicht wurde es in Feishu abgebrochen. Holen Sie einen neuen QR-Code und scannen Sie erneut.",
      "startFailed": "QR-Code konnte nicht abgerufen werden",
      "again": "Neuen QR-Code holen",
      "appId": "App-ID",
      "appIdHint": "Beginnt mit cli_. Kopieren Sie sie auf der Seite „Anmeldedaten und Basisinfos“ der App.",
      "appSecret": "App-Secret",
      "displayName": "Name (optional)",
      "domain": "Plattform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Verbinden",
      "submitting": "Wird bei Feishu geprüft…",
      "cancel": "Abbrechen",
      "error": {
        "appIdRequired": "App-ID eingeben",
        "appIdFormat": "Die App-ID beginnt mit cli_",
        "secretRequired": "App-Secret eingeben",
        "failed": "Verbindung nicht möglich"
      }
    },
    "wechat": {
      "title": "WeChat-Bot verbinden",
      "starting": "QR-Code wird geholt…",
      "scan": "Scannen Sie diesen Code mit WeChat auf Ihrem Telefon. Wer scannt, wird der erste genehmigte Kontakt des Bots.",
      "qrAlt": "WeChat-Anmelde-QR-Code",
      "scanned": "Gescannt. Bestätigen Sie die Anmeldung auf Ihrem Telefon.",
      "verifyTitle": "Geben Sie die auf Ihrem Telefon angezeigte Zahl ein",
      "verifyLabel": "Zahl auf Ihrem Telefon",
      "verifySubmit": "Weiter",
      "verifying": "Wird geprüft…",
      "confirmed": "Verbunden. Der Bot ist bereit.",
      "expired": "Der Code ist abgelaufen. Holen Sie einen neuen.",
      "failed": "Die Anmeldung ist fehlgeschlagen.",
      "again": "Neuen Code holen",
      "close": "Schließen",
      "cancel": "Abbrechen",
      "startFailed": "Die Anmeldung konnte nicht gestartet werden",
      "qrFailed": "Der QR-Code konnte nicht erzeugt werden",
      "severalHint": "Um mehrere WeChat-Personen zu bedienen, fügen Sie für jede ein eigenes WeChat-Konto hinzu."
    }
  },
  es: {
    "title": "Canales",
    "description": "Conecta tu app de Feishu o tu bot de WeChat para que las personas hablen con tu asistente desde la aplicación de chat que ya usan.",
    "connectFeishu": "Conectar Feishu",
    "connectWechat": "Conectar WeChat",
    "loading": "Cargando canales…",
    "retry": "Reintentar",
    "loadFailed": "No se pudieron cargar tus canales",
    "disabled": {
      "title": "Los canales aún no están disponibles para tu cuenta",
      "description": "La conexión de Feishu y WeChat se está habilitando por fases. Aparecerá aquí en cuanto se active para ti."
    },
    "chatsHint": "Las conversaciones con contactos aprobados aparecen en tu lista de chats.",
    "openChats": "Abrir chats",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "Créalo escaneando un código o conecta una app de Feishu que ya tengas."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "Bots de WeChat, cada uno conectado escaneando un código QR."
      }
    },
    "empty": {
      "FEISHU": "Aún no hay ninguna app de Feishu conectada.",
      "WECHAT": "Aún no hay ningún bot de WeChat conectado."
    },
    "picker": {
      "noRecipients": "Aún no hay destinatarios. Quien deba recibir los avisos escribe primero a este bot. En WeChat, apruébalo además en «Mensajería»."
    },
    "account": {
      "fallbackName": "Cuenta {{id}}",
      "manageInConsole": "Gestionar en la consola de desarrolladores",
      "facts": {
        "feishuApp": "App de Feishu",
        "lastInbound": "Último mensaje",
        "pausedUntil": "En pausa hasta",
        "manager": "Responsable",
        "status": "Detalle del estado"
      },
      "noInbound": "Aún no se ha recibido ningún mensaje",
      "scannedBy": "Propietario: {{id}}",
      "disconnect": "Desconectar",
      "disconnecting": "Desconectando…",
      "confirm": {
        "title": "¿Desconectar esta cuenta?",
        "message": "Su conexión se detiene y se eliminan sus credenciales y contactos. Los chats anteriores se conservan como historial. Puedes volver a conectarla más tarde.",
        "confirm": "Desconectar",
        "cancel": "Cancelar"
      }
    },
    "status": {
      "CONNECTING": "Conectando",
      "CONNECTED": "Conectado",
      "RECONNECTING": "Reconectando",
      "PAUSED": "En pausa",
      "FAILED": "Con error",
      "OFFLINE": "Sin conexión"
    },
    "contacts": {
      "pending": "Esperando tu aprobación",
      "pendingHint": "Los remitentes desconocidos no reciben respuesta hasta que los apruebes.",
      "openPolicy": "Todas las personas que pueden escribir a este bot reciben respuesta. Rechaza un contacto para bloquearlo.",
      "approvedTitle": "Contactos",
      "empty": "Aún no hay contactos. Quien escriba a este bot aparecerá aquí para que lo apruebes.",
      "message": "Mensaje: {{text}}",
      "noPreview": "Sin vista previa del mensaje",
      "requestedAt": "Solicitado {{time}}",
      "source": {
        "OWNER_SCAN": "Escaneó el código",
        "FIRST_MESSAGE": "Escribió primero",
        "DESKTOP_IMPORT": "Importado desde Desktop",
        "DESKTOP_ALLOWLIST": "Permitido en Desktop"
      },
      "status": {
        "PENDING": "Pendiente",
        "APPROVED": "Aprobado",
        "REJECTED": "Rechazado"
      },
      "approve": "Aprobar",
      "reject": "Rechazar",
      "block": "Quitar acceso"
    },
    "assign": {
      "label": "Pertenece a",
      "unassigned": "Sin asignar",
      "mainAccount": "Cuenta principal (usted)",
      "searchPlaceholder": "Buscar miembros",
      "assignedTo": "Asignado a {{name}}",
      "unassignedHint": "La IA sigue respondiendo, pero solo ve tiendas, productos, stock y datos de la tienda: ni pedidos ni chats de clientes, y no puede cambiar nada. Asigne el contacto a alguien para que la IA trabaje con los permisos de esa persona.",
      "assignedHint": "La IA responde a este contacto con los permisos de {{name}}.",
      "assignedToMeHint": "La IA responde a este contacto con sus permisos.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Un bot de WeChat tiene un solo contacto. Al asignarlo, esa persona también pasa a ser la responsable del bot.",
      "mine": "Asignados a usted",
      "mineEmpty": "Todavía no tiene contactos asignados.",
      "confirm": {
        "title": "¿Asignar este contacto?",
        "messageAssign": "{{contact}} pasará a pertenecer a {{name}}. Desde el próximo mensaje, la IA responderá con los permisos de {{name}}. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
        "messageAssignWechat": "{{contact}} pasará a pertenecer a {{name}}, y {{name}} también será responsable de este bot de WeChat. Desde el próximo mensaje, la IA responderá con los permisos de {{name}}. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
        "messageClear": "{{contact}} dejará de pertenecer a nadie. La IA seguirá respondiendo, pero solo verá tiendas, productos, stock y datos de la tienda. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
        "confirm": "Asignar",
        "cancel": "Cancelar"
      }
    },
    "edit": {
      "rename": "Renombrar",
      "save": "Guardar",
      "cancel": "Cancelar",
      "hint": "Hasta {{max}} caracteres. Déjelo vacío para usar el nombre predeterminado.",
      "accountName": "Nombre de la cuenta",
      "contactName": "Nombre del contacto"
    },
    "setup": {
      "title": "Configuración de Feishu",
      "recheck": "Volver a comprobar",
      "check": "Comprobar",
      "justNow": "Comprobado ahora mismo",
      "checkedAt": "Comprobado {{time}}",
      "needsChanges": "{{n}} por cambiar",
      "oneToReview": "1 por revisar",
      "allReady": "La configuración de Feishu está lista",
      "showRows": "Ver detalles",
      "hideRows": "Ocultar detalles",
      "neverChecked": "Aún no se ha comprobado la configuración de Feishu de esta app",
      "failed": "No se pudo comprobar la configuración de Feishu",
      "afterChange": "Cuando lo cambies y publiques una versión nueva en Feishu, pulsa «Volver a comprobar».",
      "notChecked": "Sin comprobar",
      "item": {
        "PERMISSIONS": "Permisos para enviar y recibir mensajes",
        "MESSAGE_EVENT": "Recibir mensajes",
        "CARD_CALLBACK": "Botones de las tarjetas de traspaso",
        "PUBLISHED": "Versión",
        "VISIBILITY": "Quién puede usarla",
        "SELF_MANAGE_PERMISSION": "Permitir que el sistema compruebe"
      },
      "permissions": {
        "ok": "Concedidos",
        "missing": "Falta «{{scopes}}»"
      },
      "messageEvent": {
        "ok": "Suscrito",
        "missing": "No está suscrito «Recibir mensaje»"
      },
      "cardCallback": {
        "ok": "Funciona: por conexión persistente",
        "url": "Los botones no funcionan: los callbacks usan una URL",
        "notSubscribed": "Los botones no funcionan: no está suscrita «Interacción de tarjeta»",
        "detail": "En «Eventos y callbacks → Configuración de callbacks», elige «Recibir callbacks mediante conexión persistente», añade «Interacción de tarjeta» y publica una versión nueva."
      },
      "published": {
        "ok": "Publicada {{version}}",
        "no": "Aún no publicada",
        "detail": "En «Gestión de versiones y publicación», crea y publica una versión."
      },
      "visibility": {
        "onlyCreator": "Solo quien la creó",
        "detail": "Para que tus compañeros escriban al bot y reciban avisos de traspaso, añádelos primero al ámbito de disponibilidad de la app en la consola de Feishu y publica una versión nueva.",
        "people": "{{n}} personas",
        "departments": "{{n}} departamentos",
        "groups": "{{n}} grupos",
        "separator": ", ",
        "set": "Definido"
      },
      "selfManage": {
        "missing": "Falta el permiso «Gestionar los recursos de la propia app»",
        "detail": "El sistema necesita este permiso para leer los puntos siguientes. Activa application:application:self_manage en «Gestión de permisos», publica una versión nueva y pulsa «Volver a comprobar»."
      },
      "actions": {
        "auth": "Abrir permisos",
        "event": "Suscribir",
        "callback": "Cambiar callback",
        "version": "Publicar",
        "colleagues": "Añadir compañeros"
      }
    },
    "feishu": {
      "title": "Añadir un bot de Feishu",
      "scanTitle": "Escanea con Feishu para crear un bot automáticamente",
      "scanStep1": "Abre Feishu en el móvil y escanea el código de la izquierda",
      "scanStep2": "En Feishu, toca «Confirmar creación»",
      "scanStep3": "Vuelve aquí. El bot se conecta solo",
      "openOnComputer": "Abrir en el ordenador",
      "qrAlt": "Código QR para crear un bot de Feishu",
      "starting": "Generando el código QR…",
      "waiting": "Esperando el escaneo… El código se renueva solo al caducar",
      "createdNote": "El bot se crea en la organización de Feishu de quien escanea. Su nombre por defecto es «TK Copilot Assistant»; puedes cambiarlo en Feishu.",
      "useExisting": "¿Ya tienes una app de Feishu? Introduce su App ID",
      "backToScan": "Volver a escanear (recomendado)",
      "manualIntro": "Usa una app que hayas creado en la consola de desarrolladores de Feishu. El sistema la comprueba con Feishu al conectar.",
      "openConsole": "Abrir la consola de desarrolladores de Feishu",
      "manualCheckNote": "Tras conectar, el sistema revisa la configuración de esta app en Feishu. Lo que falta y dónde corregirlo aparece bajo el bot en la página de Canales.",
      "connected": "Conectado. Envíale un mensaje en Feishu para probarlo.",
      "expired": "El código QR ha caducado.",
      "failed": "No se pudo crear el bot.",
      "failedHint": "Puede que se cancelara en Feishu. Obtén un nuevo código QR y escanéalo otra vez.",
      "startFailed": "No se pudo obtener un código QR",
      "again": "Obtener un código QR nuevo",
      "appId": "App ID",
      "appIdHint": "Empieza por cli_. Cópialo en la página «Credenciales e información básica» de la app.",
      "appSecret": "App Secret",
      "displayName": "Nombre (opcional)",
      "domain": "Plataforma",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Conectar",
      "submitting": "Comprobando con Feishu…",
      "cancel": "Cancelar",
      "error": {
        "appIdRequired": "Introduce el App ID",
        "appIdFormat": "El App ID empieza por cli_",
        "secretRequired": "Introduce el App Secret",
        "failed": "No se pudo conectar"
      }
    },
    "wechat": {
      "title": "Conectar un bot de WeChat",
      "starting": "Obteniendo un código QR…",
      "scan": "Escanea este código con WeChat en tu teléfono. La persona que escanea pasa a ser el primer contacto aprobado del bot.",
      "qrAlt": "Código QR de inicio de sesión de WeChat",
      "scanned": "Escaneado. Confirma el inicio de sesión en tu teléfono.",
      "verifyTitle": "Introduce el número que aparece en tu teléfono",
      "verifyLabel": "Número en tu teléfono",
      "verifySubmit": "Continuar",
      "verifying": "Comprobando…",
      "confirmed": "Conectado. El bot está listo.",
      "expired": "El código ha caducado. Obtén uno nuevo.",
      "failed": "No se pudo iniciar sesión.",
      "again": "Obtener un código nuevo",
      "close": "Cerrar",
      "cancel": "Cancelar",
      "startFailed": "No se pudo iniciar el acceso",
      "qrFailed": "No se pudo dibujar el código QR",
      "severalHint": "Para atender a varias personas por WeChat, añade una cuenta de WeChat para cada una."
    }
  },
  fr: {
    "title": "Canaux",
    "description": "Connectez votre application Feishu ou votre bot WeChat pour que vos interlocuteurs parlent à votre assistant depuis l’application de messagerie qu’ils utilisent déjà.",
    "connectFeishu": "Connecter Feishu",
    "connectWechat": "Connecter WeChat",
    "loading": "Chargement des canaux…",
    "retry": "Réessayer",
    "loadFailed": "Impossible de charger vos canaux",
    "disabled": {
      "title": "Les canaux ne sont pas encore disponibles pour votre compte",
      "description": "La connexion de Feishu et de WeChat est ouverte progressivement. Elle apparaîtra ici dès qu’elle sera activée pour vous."
    },
    "chatsHint": "Les conversations avec les contacts approuvés apparaissent dans votre liste de discussions.",
    "openChats": "Ouvrir les discussions",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "Créez-la en scannant un code, ou connectez une application Feishu existante."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "Bots WeChat, chacun connecté en scannant un code QR."
      }
    },
    "empty": {
      "FEISHU": "Aucune application Feishu connectée.",
      "WECHAT": "Aucun bot WeChat connecté."
    },
    "picker": {
      "noRecipients": "Aucun destinataire pour l’instant. La personne à prévenir écrit d’abord à ce bot. Pour WeChat, approuvez-la aussi dans « Messagerie »."
    },
    "account": {
      "fallbackName": "Compte {{id}}",
      "manageInConsole": "Gérer dans la console développeur",
      "facts": {
        "feishuApp": "Application Feishu",
        "lastInbound": "Dernier message",
        "pausedUntil": "En pause jusqu’à",
        "manager": "Responsable",
        "status": "Détail de l’état"
      },
      "noInbound": "Aucun message reçu pour l’instant",
      "scannedBy": "Propriétaire : {{id}}",
      "disconnect": "Déconnecter",
      "disconnecting": "Déconnexion…",
      "confirm": {
        "title": "Déconnecter ce compte ?",
        "message": "Sa connexion s’arrête et ses identifiants et contacts sont supprimés. Les discussions passées restent dans l’historique. Vous pourrez le reconnecter plus tard.",
        "confirm": "Déconnecter",
        "cancel": "Annuler"
      }
    },
    "status": {
      "CONNECTING": "Connexion",
      "CONNECTED": "Connecté",
      "RECONNECTING": "Reconnexion",
      "PAUSED": "En pause",
      "FAILED": "Échec",
      "OFFLINE": "Hors ligne"
    },
    "contacts": {
      "pending": "En attente de votre approbation",
      "pendingHint": "Les expéditeurs inconnus ne reçoivent aucune réponse tant que vous ne les avez pas approuvés.",
      "openPolicy": "Toute personne pouvant écrire à ce bot reçoit une réponse. Refusez un contact pour le bloquer.",
      "approvedTitle": "Contacts",
      "empty": "Aucun contact pour l’instant. Toute personne qui écrit à ce bot apparaîtra ici pour approbation.",
      "message": "Message : {{text}}",
      "noPreview": "Pas d’aperçu du message",
      "requestedAt": "Demandé {{time}}",
      "source": {
        "OWNER_SCAN": "A scanné le code",
        "FIRST_MESSAGE": "A écrit en premier",
        "DESKTOP_IMPORT": "Importé depuis Desktop",
        "DESKTOP_ALLOWLIST": "Autorisé sur Desktop"
      },
      "status": {
        "PENDING": "En attente",
        "APPROVED": "Approuvé",
        "REJECTED": "Refusé"
      },
      "approve": "Approuver",
      "reject": "Refuser",
      "block": "Retirer l’accès"
    },
    "assign": {
      "label": "Appartient à",
      "unassigned": "Non attribué",
      "mainAccount": "Compte principal (vous)",
      "searchPlaceholder": "Rechercher un membre",
      "assignedTo": "Attribué à {{name}}",
      "unassignedHint": "L’IA répond quand même, mais ne voit que les boutiques, produits, stock et données de boutique : ni commandes ni conversations clients, et elle ne peut rien modifier. Attribuez le contact à quelqu’un pour que l’IA travaille avec les droits de cette personne.",
      "assignedHint": "L’IA répond à ce contact avec les droits de {{name}}.",
      "assignedToMeHint": "L’IA répond à ce contact avec vos droits.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Un bot WeChat n’a qu’un contact. L’attribuer rend aussi cette personne responsable du bot.",
      "mine": "Attribués à vous",
      "mineEmpty": "Aucun contact ne vous est encore attribué.",
      "confirm": {
        "title": "Attribuer ce contact ?",
        "messageAssign": "{{contact}} appartiendra à {{name}}. Dès le prochain message, l’IA répondra avec les droits de {{name}}. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
        "messageAssignWechat": "{{contact}} appartiendra à {{name}}, et {{name}} sera aussi responsable de ce bot WeChat. Dès le prochain message, l’IA répondra avec les droits de {{name}}. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
        "messageClear": "{{contact}} n’appartiendra plus à personne. L’IA continuera de répondre, mais ne verra que les boutiques, produits, stock et données de boutique. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
        "confirm": "Attribuer",
        "cancel": "Annuler"
      }
    },
    "edit": {
      "rename": "Renommer",
      "save": "Enregistrer",
      "cancel": "Annuler",
      "hint": "{{max}} caractères au maximum. Laissez vide pour utiliser le nom par défaut.",
      "accountName": "Nom du compte",
      "contactName": "Nom du contact"
    },
    "setup": {
      "title": "Configuration Feishu",
      "recheck": "Vérifier à nouveau",
      "check": "Vérifier",
      "justNow": "Vérifié à l’instant",
      "checkedAt": "Vérifié {{time}}",
      "needsChanges": "{{n}} à modifier",
      "oneToReview": "1 à examiner",
      "allReady": "La configuration Feishu est complète",
      "showRows": "Afficher le détail",
      "hideRows": "Masquer le détail",
      "neverChecked": "La configuration Feishu de cette application n’a pas encore été vérifiée",
      "failed": "Impossible de vérifier la configuration Feishu",
      "afterChange": "Une fois la modification faite et une nouvelle version publiée dans Feishu, cliquez sur « Vérifier à nouveau ».",
      "notChecked": "Non vérifié",
      "item": {
        "PERMISSIONS": "Autorisations d’envoi et de réception",
        "MESSAGE_EVENT": "Réception des messages",
        "CARD_CALLBACK": "Boutons des cartes de transfert",
        "PUBLISHED": "Version",
        "VISIBILITY": "Qui peut l’utiliser",
        "SELF_MANAGE_PERMISSION": "Vérification par le système"
      },
      "permissions": {
        "ok": "Accordées",
        "missing": "Manque « {{scopes}} »"
      },
      "messageEvent": {
        "ok": "Abonné",
        "missing": "« Réception de message » n’est pas abonné"
      },
      "cardCallback": {
        "ok": "Fonctionne : via la connexion persistante",
        "url": "Les boutons ne fonctionnent pas : les rappels passent par une URL",
        "notSubscribed": "Les boutons ne fonctionnent pas : « Interaction de carte » n’est pas abonné",
        "detail": "Dans « Événements et rappels → Configuration des rappels », choisissez « Recevoir les rappels via une connexion persistante », ajoutez « Interaction de carte », puis publiez une nouvelle version."
      },
      "published": {
        "ok": "Publiée {{version}}",
        "no": "Pas encore publiée",
        "detail": "Dans « Gestion et publication des versions », créez et publiez une version."
      },
      "visibility": {
        "onlyCreator": "Seulement le créateur",
        "detail": "Pour que vos collègues écrivent au bot et reçoivent les notifications de transfert, ajoutez-les d’abord à la portée de disponibilité de l’application dans la console Feishu, puis publiez une nouvelle version.",
        "people": "{{n}} personnes",
        "departments": "{{n}} départements",
        "groups": "{{n}} groupes",
        "separator": ", ",
        "set": "Défini"
      },
      "selfManage": {
        "missing": "Autorisation « Gérer les ressources de l’application » manquante",
        "detail": "Le système a besoin de cette autorisation pour lire les points ci-dessous. Activez application:application:self_manage dans « Gestion des autorisations », publiez une nouvelle version, puis cliquez sur « Vérifier à nouveau »."
      },
      "actions": {
        "auth": "Ouvrir les autorisations",
        "event": "S’abonner",
        "callback": "Modifier le rappel",
        "version": "Publier",
        "colleagues": "Ajouter des collègues"
      }
    },
    "feishu": {
      "title": "Ajouter un bot Feishu",
      "scanTitle": "Scannez avec Feishu pour créer un bot automatiquement",
      "scanStep1": "Ouvrez Feishu sur votre téléphone et scannez le code à gauche",
      "scanStep2": "Dans Feishu, touchez « Confirmer la création »",
      "scanStep3": "Revenez ici. Le bot se connecte tout seul",
      "openOnComputer": "Ouvrir sur l’ordinateur",
      "qrAlt": "QR code pour créer un bot Feishu",
      "starting": "Génération du QR code…",
      "waiting": "En attente du scan… Le code est remplacé automatiquement à son expiration",
      "createdNote": "Le bot est créé dans l’organisation Feishu de la personne qui scanne. Son nom par défaut est « TK Copilot Assistant » ; vous pouvez le changer dans Feishu.",
      "useExisting": "Vous avez déjà une application Feishu ? Saisissez son App ID",
      "backToScan": "Retour au scan (recommandé)",
      "manualIntro": "Utilisez une application créée dans la console développeur Feishu. Le système la vérifie auprès de Feishu à la connexion.",
      "openConsole": "Ouvrir la console développeur Feishu",
      "manualCheckNote": "Après la connexion, le système vérifie la configuration de cette application dans Feishu. Ce qui manque et où le corriger s’affichent sous le bot, sur la page Canaux.",
      "connected": "Connecté. Envoyez-lui un message dans Feishu pour l’essayer.",
      "expired": "Le QR code a expiré.",
      "failed": "Impossible de créer le bot.",
      "failedHint": "La création a peut-être été annulée dans Feishu. Obtenez un nouveau QR code et scannez-le à nouveau.",
      "startFailed": "Impossible d’obtenir un QR code",
      "again": "Obtenir un nouveau QR code",
      "appId": "App ID",
      "appIdHint": "Commence par cli_. Copiez-le depuis la page « Identifiants et informations de base » de l’application.",
      "appSecret": "App Secret",
      "displayName": "Nom (facultatif)",
      "domain": "Plateforme",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Connecter",
      "submitting": "Vérification auprès de Feishu…",
      "cancel": "Annuler",
      "error": {
        "appIdRequired": "Saisissez l’App ID",
        "appIdFormat": "L’App ID commence par cli_",
        "secretRequired": "Saisissez l’App Secret",
        "failed": "Connexion impossible"
      }
    },
    "wechat": {
      "title": "Connecter un bot WeChat",
      "starting": "Obtention du code QR…",
      "scan": "Scannez ce code avec WeChat sur votre téléphone. La personne qui scanne devient le premier contact approuvé du bot.",
      "qrAlt": "Code QR de connexion WeChat",
      "scanned": "Scanné. Confirmez la connexion sur votre téléphone.",
      "verifyTitle": "Saisissez le nombre affiché sur votre téléphone",
      "verifyLabel": "Nombre sur votre téléphone",
      "verifySubmit": "Continuer",
      "verifying": "Vérification…",
      "confirmed": "Connecté. Le bot est prêt.",
      "expired": "Le code a expiré. Obtenez-en un nouveau.",
      "failed": "La connexion a échoué.",
      "again": "Obtenir un nouveau code",
      "close": "Fermer",
      "cancel": "Annuler",
      "startFailed": "Impossible de démarrer la connexion",
      "qrFailed": "Impossible de dessiner le code QR",
      "severalHint": "Pour servir plusieurs personnes sur WeChat, ajoutez un compte WeChat pour chacune."
    }
  },
  id: {
    "title": "Kanal",
    "description": "Hubungkan aplikasi Feishu atau bot WeChat Anda agar orang dapat berbicara dengan asisten Anda lewat aplikasi chat yang sudah mereka pakai.",
    "connectFeishu": "Hubungkan Feishu",
    "connectWechat": "Hubungkan WeChat",
    "loading": "Memuat kanal…",
    "retry": "Coba lagi",
    "loadFailed": "Kanal Anda tidak dapat dimuat",
    "disabled": {
      "title": "Kanal belum tersedia untuk akun Anda",
      "description": "Koneksi Feishu dan WeChat dibuka bertahap. Fitur ini akan muncul di sini begitu diaktifkan untuk Anda."
    },
    "chatsHint": "Percakapan dengan kontak yang disetujui muncul di daftar chat Anda.",
    "openChats": "Buka chat",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "Buat dengan memindai kode, atau hubungkan aplikasi Feishu yang sudah ada."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "Bot WeChat, masing-masing dihubungkan dengan memindai kode QR."
      }
    },
    "empty": {
      "FEISHU": "Belum ada aplikasi Feishu yang terhubung.",
      "WECHAT": "Belum ada bot WeChat yang terhubung."
    },
    "picker": {
      "noRecipients": "Belum ada penerima. Orang yang akan menerima notifikasi mengirim pesan ke bot ini dulu. Untuk WeChat, setujui juga di “Pesan”."
    },
    "account": {
      "fallbackName": "Akun {{id}}",
      "manageInConsole": "Kelola di konsol pengembang",
      "facts": {
        "feishuApp": "Aplikasi Feishu",
        "lastInbound": "Pesan terakhir",
        "pausedUntil": "Dijeda sampai",
        "manager": "Pengelola",
        "status": "Detail status"
      },
      "noInbound": "Belum ada pesan masuk",
      "scannedBy": "Pemilik: {{id}}",
      "disconnect": "Putuskan",
      "disconnecting": "Memutuskan…",
      "confirm": {
        "title": "Putuskan akun ini?",
        "message": "Koneksinya berhenti dan kredensial serta kontaknya dihapus. Chat sebelumnya tetap ada sebagai riwayat. Anda dapat menghubungkannya lagi nanti.",
        "confirm": "Putuskan",
        "cancel": "Batal"
      }
    },
    "status": {
      "CONNECTING": "Menghubungkan",
      "CONNECTED": "Terhubung",
      "RECONNECTING": "Menghubungkan ulang",
      "PAUSED": "Dijeda",
      "FAILED": "Gagal",
      "OFFLINE": "Offline"
    },
    "contacts": {
      "pending": "Menunggu persetujuan Anda",
      "pendingHint": "Pengirim yang tidak dikenal tidak mendapat balasan sampai Anda menyetujuinya.",
      "openPolicy": "Semua orang yang bisa mengirim pesan ke bot ini akan dibalas. Tolak sebuah kontak untuk memblokirnya.",
      "approvedTitle": "Kontak",
      "empty": "Belum ada kontak. Siapa pun yang menulis ke bot ini akan muncul di sini untuk Anda setujui.",
      "message": "Pesan: {{text}}",
      "noPreview": "Tidak ada pratinjau pesan",
      "requestedAt": "Diminta {{time}}",
      "source": {
        "OWNER_SCAN": "Memindai kode",
        "FIRST_MESSAGE": "Menulis lebih dulu",
        "DESKTOP_IMPORT": "Diimpor dari Desktop",
        "DESKTOP_ALLOWLIST": "Diizinkan di Desktop"
      },
      "status": {
        "PENDING": "Menunggu",
        "APPROVED": "Disetujui",
        "REJECTED": "Ditolak"
      },
      "approve": "Setujui",
      "reject": "Tolak",
      "block": "Cabut akses"
    },
    "assign": {
      "label": "Milik",
      "unassigned": "Belum ditugaskan",
      "mainAccount": "Akun utama (Anda)",
      "searchPlaceholder": "Cari anggota",
      "assignedTo": "Ditugaskan ke {{name}}",
      "unassignedHint": "AI tetap membalas, tetapi hanya bisa melihat toko, produk, stok, dan data toko: tidak bisa melihat pesanan atau obrolan pelanggan, dan tidak bisa mengubah apa pun. Tugaskan kontak ke seseorang agar AI bekerja dengan izin orang itu.",
      "assignedHint": "AI membalas kontak ini dengan izin {{name}}.",
      "assignedToMeHint": "AI membalas kontak ini dengan izin Anda.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Satu bot WeChat hanya punya satu kontak. Menugaskannya juga menjadikan orang itu pengelola bot.",
      "mine": "Ditugaskan ke Anda",
      "mineEmpty": "Belum ada kontak yang ditugaskan ke Anda.",
      "confirm": {
        "title": "Tugaskan kontak ini?",
        "messageAssign": "{{contact}} akan menjadi milik {{name}}. Mulai pesan berikutnya, AI membalas dengan izin {{name}}. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
        "messageAssignWechat": "{{contact}} akan menjadi milik {{name}}, dan {{name}} juga akan mengelola bot WeChat ini. Mulai pesan berikutnya, AI membalas dengan izin {{name}}. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
        "messageClear": "{{contact}} tidak akan menjadi milik siapa pun. AI tetap membalas, tetapi hanya bisa melihat toko, produk, stok, dan data toko. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
        "confirm": "Tugaskan",
        "cancel": "Batal"
      }
    },
    "edit": {
      "rename": "Ganti nama",
      "save": "Simpan",
      "cancel": "Batal",
      "hint": "Maksimal {{max}} karakter. Kosongkan untuk memakai nama bawaan.",
      "accountName": "Nama akun",
      "contactName": "Nama kontak"
    },
    "setup": {
      "title": "Pengaturan Feishu",
      "recheck": "Periksa lagi",
      "check": "Periksa",
      "justNow": "Baru saja diperiksa",
      "checkedAt": "Diperiksa {{time}}",
      "needsChanges": "{{n}} perlu diubah",
      "oneToReview": "1 perlu dilihat",
      "allReady": "Pengaturan Feishu sudah lengkap",
      "showRows": "Tampilkan rincian",
      "hideRows": "Sembunyikan rincian",
      "neverChecked": "Pengaturan Feishu aplikasi ini belum diperiksa",
      "failed": "Pengaturan Feishu tidak dapat diperiksa",
      "afterChange": "Setelah Anda mengubahnya dan menerbitkan versi baru di Feishu, klik “Periksa lagi”.",
      "notChecked": "Belum diperiksa",
      "item": {
        "PERMISSIONS": "Izin mengirim dan menerima pesan",
        "MESSAGE_EVENT": "Menerima pesan",
        "CARD_CALLBACK": "Tombol pada kartu serah ke orang",
        "PUBLISHED": "Versi",
        "VISIBILITY": "Siapa yang bisa memakai",
        "SELF_MANAGE_PERMISSION": "Agar sistem bisa memeriksa"
      },
      "permissions": {
        "ok": "Sudah diberikan",
        "missing": "Kurang “{{scopes}}”"
      },
      "messageEvent": {
        "ok": "Sudah berlangganan",
        "missing": "“Terima pesan” belum berlangganan"
      },
      "cardCallback": {
        "ok": "Berfungsi: lewat koneksi persisten",
        "url": "Tombol tidak berfungsi: callback memakai URL",
        "notSubscribed": "Tombol tidak berfungsi: “Interaksi kartu” belum berlangganan",
        "detail": "Di “Acara & Callback → Konfigurasi Callback”, pilih “Terima callback melalui koneksi persisten”, tambahkan “Interaksi kartu”, lalu terbitkan versi baru."
      },
      "published": {
        "ok": "Diterbitkan {{version}}",
        "no": "Belum diterbitkan",
        "detail": "Di “Manajemen & Penerbitan Versi”, buat dan terbitkan satu versi."
      },
      "visibility": {
        "onlyCreator": "Hanya pembuatnya",
        "detail": "Agar rekan kerja bisa mengirim pesan ke bot dan menerima pemberitahuan serah ke orang, tambahkan mereka dulu ke cakupan ketersediaan aplikasi di konsol Feishu, lalu terbitkan versi baru.",
        "people": "{{n}} orang",
        "departments": "{{n}} departemen",
        "groups": "{{n}} grup",
        "separator": ", ",
        "set": "Sudah diatur"
      },
      "selfManage": {
        "missing": "Kurang izin “Kelola sumber daya aplikasi sendiri”",
        "detail": "Sistem butuh izin ini untuk membaca butir di bawah. Aktifkan application:application:self_manage di “Manajemen Izin”, terbitkan versi baru, lalu klik “Periksa lagi”."
      },
      "actions": {
        "auth": "Buka izin",
        "event": "Berlangganan",
        "callback": "Ubah callback",
        "version": "Terbitkan",
        "colleagues": "Tambah rekan kerja"
      }
    },
    "feishu": {
      "title": "Tambah bot Feishu",
      "scanTitle": "Pindai dengan Feishu untuk membuat bot otomatis",
      "scanStep1": "Buka Feishu di ponsel dan pindai kode di sebelah kiri",
      "scanStep2": "Di Feishu, ketuk “Konfirmasi pembuatan”",
      "scanStep3": "Kembali ke sini. Bot terhubung sendiri",
      "openOnComputer": "Buka di komputer",
      "qrAlt": "Kode QR untuk membuat bot Feishu",
      "starting": "Membuat kode QR…",
      "waiting": "Menunggu pemindaian… Kode diganti otomatis saat kedaluwarsa",
      "createdNote": "Bot dibuat di organisasi Feishu milik orang yang memindai. Nama bawaannya “TK Copilot Assistant”; Anda bisa mengubahnya di Feishu.",
      "useExisting": "Sudah punya aplikasi Feishu? Isi App ID-nya",
      "backToScan": "Kembali ke pemindaian (disarankan)",
      "manualIntro": "Gunakan aplikasi yang Anda buat di konsol pengembang Feishu. Sistem memeriksanya ke Feishu saat Anda menghubungkan.",
      "openConsole": "Buka konsol pengembang Feishu",
      "manualCheckNote": "Setelah terhubung, sistem memeriksa pengaturan aplikasi ini di Feishu. Apa yang kurang dan di mana memperbaikinya tampil di bawah bot di halaman Kanal.",
      "connected": "Terhubung. Kirim pesan ke bot di Feishu untuk mencobanya.",
      "expired": "Kode QR sudah kedaluwarsa.",
      "failed": "Bot tidak berhasil dibuat.",
      "failedHint": "Mungkin dibatalkan di Feishu. Ambil kode QR baru dan pindai lagi.",
      "startFailed": "Kode QR tidak berhasil diambil",
      "again": "Ambil kode QR baru",
      "appId": "App ID",
      "appIdHint": "Diawali cli_. Salin dari halaman Kredensial & Info Dasar aplikasi.",
      "appSecret": "App Secret",
      "displayName": "Nama (opsional)",
      "domain": "Platform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Hubungkan",
      "submitting": "Memeriksa ke Feishu…",
      "cancel": "Batal",
      "error": {
        "appIdRequired": "Masukkan App ID",
        "appIdFormat": "App ID diawali cli_",
        "secretRequired": "Masukkan App Secret",
        "failed": "Tidak dapat terhubung"
      }
    },
    "wechat": {
      "title": "Hubungkan bot WeChat",
      "starting": "Mengambil kode QR…",
      "scan": "Pindai kode ini dengan WeChat di ponsel Anda. Orang yang memindai menjadi kontak pertama bot yang disetujui.",
      "qrAlt": "Kode QR login WeChat",
      "scanned": "Sudah dipindai. Konfirmasi login di ponsel Anda.",
      "verifyTitle": "Masukkan angka yang tampil di ponsel Anda",
      "verifyLabel": "Angka di ponsel Anda",
      "verifySubmit": "Lanjut",
      "verifying": "Memeriksa…",
      "confirmed": "Terhubung. Bot siap digunakan.",
      "expired": "Kode kedaluwarsa. Ambil kode baru.",
      "failed": "Login gagal.",
      "again": "Ambil kode baru",
      "close": "Tutup",
      "cancel": "Batal",
      "startFailed": "Login tidak dapat dimulai",
      "qrFailed": "Kode QR tidak dapat dibuat",
      "severalHint": "Untuk melayani beberapa orang di WeChat, tambahkan satu akun WeChat untuk masing-masing."
    }
  },
  it: {
    "title": "Canali",
    "description": "Collega la tua app Feishu o il tuo bot WeChat, così le persone parlano con il tuo assistente dall’app di chat che già usano.",
    "connectFeishu": "Collega Feishu",
    "connectWechat": "Collega WeChat",
    "loading": "Caricamento dei canali…",
    "retry": "Riprova",
    "loadFailed": "Impossibile caricare i tuoi canali",
    "disabled": {
      "title": "I canali non sono ancora disponibili per il tuo account",
      "description": "Il collegamento di Feishu e WeChat viene aperto gradualmente. Comparirà qui non appena sarà attivo per te."
    },
    "chatsHint": "Le conversazioni con i contatti approvati compaiono nell’elenco delle tue chat.",
    "openChats": "Apri le chat",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "Creala scansionando un codice, oppure collega un’app Feishu esistente."
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "Bot WeChat, ognuno collegato scansionando un codice QR."
      }
    },
    "empty": {
      "FEISHU": "Nessuna app Feishu collegata.",
      "WECHAT": "Nessun bot WeChat collegato."
    },
    "picker": {
      "noRecipients": "Ancora nessun destinatario. Chi deve ricevere gli avvisi scrive prima a questo bot. Per WeChat, approvalo anche in «Messaggistica»."
    },
    "account": {
      "fallbackName": "Account {{id}}",
      "manageInConsole": "Gestisci nella console sviluppatori",
      "facts": {
        "feishuApp": "App Feishu",
        "lastInbound": "Ultimo messaggio",
        "pausedUntil": "In pausa fino a",
        "manager": "Responsabile",
        "status": "Dettaglio stato"
      },
      "noInbound": "Nessun messaggio ricevuto finora",
      "scannedBy": "Proprietario: {{id}}",
      "disconnect": "Scollega",
      "disconnecting": "Scollegamento…",
      "confirm": {
        "title": "Scollegare questo account?",
        "message": "La connessione si interrompe e credenziali e contatti vengono eliminati. Le chat passate restano come cronologia. Potrai collegarlo di nuovo più tardi.",
        "confirm": "Scollega",
        "cancel": "Annulla"
      }
    },
    "status": {
      "CONNECTING": "Connessione",
      "CONNECTED": "Connesso",
      "RECONNECTING": "Riconnessione",
      "PAUSED": "In pausa",
      "FAILED": "Non riuscito",
      "OFFLINE": "Offline"
    },
    "contacts": {
      "pending": "In attesa della tua approvazione",
      "pendingHint": "I mittenti sconosciuti non ricevono risposta finché non li approvi.",
      "openPolicy": "Chiunque possa scrivere a questo bot riceve una risposta. Rifiuta un contatto per bloccarlo.",
      "approvedTitle": "Contatti",
      "empty": "Ancora nessun contatto. Chi scrive a questo bot comparirà qui per la tua approvazione.",
      "message": "Messaggio: {{text}}",
      "noPreview": "Nessuna anteprima del messaggio",
      "requestedAt": "Richiesto {{time}}",
      "source": {
        "OWNER_SCAN": "Ha scansionato il codice",
        "FIRST_MESSAGE": "Ha scritto per primo",
        "DESKTOP_IMPORT": "Importato da Desktop",
        "DESKTOP_ALLOWLIST": "Consentito su Desktop"
      },
      "status": {
        "PENDING": "In attesa",
        "APPROVED": "Approvato",
        "REJECTED": "Rifiutato"
      },
      "approve": "Approva",
      "reject": "Rifiuta",
      "block": "Revoca l’accesso"
    },
    "assign": {
      "label": "Appartiene a",
      "unassigned": "Non assegnato",
      "mainAccount": "Account principale (tu)",
      "searchPlaceholder": "Cerca membri",
      "assignedTo": "Assegnato a {{name}}",
      "unassignedHint": "L'IA risponde comunque, ma vede solo negozi, prodotti, stock e dati del negozio: niente ordini né chat dei clienti, e non può modificare nulla. Assegna il contatto a qualcuno perché l'IA lavori con i permessi di quella persona.",
      "assignedHint": "L'IA risponde a questo contatto con i permessi di {{name}}.",
      "assignedToMeHint": "L'IA risponde a questo contatto con i tuoi permessi.",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "Un bot WeChat ha un solo contatto. Assegnarlo rende anche quella persona responsabile del bot.",
      "mine": "Assegnati a te",
      "mineEmpty": "Nessun contatto ti è ancora stato assegnato.",
      "confirm": {
        "title": "Assegnare questo contatto?",
        "messageAssign": "{{contact}} apparterrà a {{name}}. Dal prossimo messaggio, l'IA risponde con i permessi di {{name}}. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
        "messageAssignWechat": "{{contact}} apparterrà a {{name}}, e {{name}} gestirà anche questo bot WeChat. Dal prossimo messaggio, l'IA risponde con i permessi di {{name}}. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
        "messageClear": "{{contact}} non apparterrà a nessuno. L'IA risponde comunque, ma vede solo negozi, prodotti, stock e dati del negozio. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
        "confirm": "Assegna",
        "cancel": "Annulla"
      }
    },
    "edit": {
      "rename": "Rinomina",
      "save": "Salva",
      "cancel": "Annulla",
      "hint": "Al massimo {{max}} caratteri. Lascia vuoto per usare il nome predefinito.",
      "accountName": "Nome dell’account",
      "contactName": "Nome del contatto"
    },
    "setup": {
      "title": "Impostazioni Feishu",
      "recheck": "Ricontrolla",
      "check": "Controlla",
      "justNow": "Controllato adesso",
      "checkedAt": "Controllato {{time}}",
      "needsChanges": "{{n}} da modificare",
      "oneToReview": "1 da verificare",
      "allReady": "Le impostazioni Feishu sono tutte a posto",
      "showRows": "Mostra dettagli",
      "hideRows": "Nascondi dettagli",
      "neverChecked": "Le impostazioni Feishu di questa app non sono ancora state controllate",
      "failed": "Impossibile controllare le impostazioni Feishu",
      "afterChange": "Dopo la modifica e la pubblicazione di una nuova versione in Feishu, premi «Ricontrolla».",
      "notChecked": "Non controllato",
      "item": {
        "PERMISSIONS": "Permessi per inviare e ricevere messaggi",
        "MESSAGE_EVENT": "Ricezione dei messaggi",
        "CARD_CALLBACK": "Pulsanti delle schede di passaggio",
        "PUBLISHED": "Versione",
        "VISIBILITY": "Chi può usarla",
        "SELF_MANAGE_PERMISSION": "Controllo da parte del sistema"
      },
      "permissions": {
        "ok": "Concessi",
        "missing": "Manca «{{scopes}}»"
      },
      "messageEvent": {
        "ok": "Sottoscritto",
        "missing": "«Ricevi messaggio» non è sottoscritto"
      },
      "cardCallback": {
        "ok": "Funziona: tramite connessione persistente",
        "url": "I pulsanti non funzionano: i callback usano un URL",
        "notSubscribed": "I pulsanti non funzionano: «Interazione scheda» non è sottoscritta",
        "detail": "In «Eventi e callback → Configurazione callback» scegli «Ricevi callback tramite connessione persistente», aggiungi «Interazione scheda» e pubblica una nuova versione."
      },
      "published": {
        "ok": "Pubblicata {{version}}",
        "no": "Non ancora pubblicata",
        "detail": "In «Gestione e pubblicazione versioni» crea e pubblica una versione."
      },
      "visibility": {
        "onlyCreator": "Solo chi l’ha creata",
        "detail": "Perché i colleghi scrivano al bot e ricevano le notifiche di passaggio, aggiungili prima all’ambito di disponibilità dell’app nella console Feishu e pubblica una nuova versione.",
        "people": "{{n}} persone",
        "departments": "{{n}} reparti",
        "groups": "{{n}} gruppi",
        "separator": ", ",
        "set": "Impostato"
      },
      "selfManage": {
        "missing": "Manca il permesso «Gestire le risorse dell’app stessa»",
        "detail": "Il sistema ha bisogno di questo permesso per leggere le voci qui sotto. Attiva application:application:self_manage in «Gestione permessi», pubblica una nuova versione e premi «Ricontrolla»."
      },
      "actions": {
        "auth": "Apri i permessi",
        "event": "Sottoscrivi",
        "callback": "Modifica il callback",
        "version": "Pubblica",
        "colleagues": "Aggiungi colleghi"
      }
    },
    "feishu": {
      "title": "Aggiungi un bot Feishu",
      "scanTitle": "Scansiona con Feishu per creare un bot automaticamente",
      "scanStep1": "Apri Feishu sul telefono e scansiona il codice a sinistra",
      "scanStep2": "In Feishu, tocca “Conferma creazione”",
      "scanStep3": "Torna qui. Il bot si collega da solo",
      "openOnComputer": "Apri sul computer",
      "qrAlt": "Codice QR per creare un bot Feishu",
      "starting": "Generazione del codice QR…",
      "waiting": "In attesa della scansione… Il codice si rinnova da solo alla scadenza",
      "createdNote": "Il bot viene creato nell’organizzazione Feishu di chi scansiona. Il nome predefinito è “TK Copilot Assistant”; puoi cambiarlo in Feishu.",
      "useExisting": "Hai già un’app Feishu? Inserisci il suo App ID",
      "backToScan": "Torna alla scansione (consigliato)",
      "manualIntro": "Usa un’app creata nella console sviluppatori di Feishu. Il sistema la verifica con Feishu quando ti colleghi.",
      "openConsole": "Apri la console sviluppatori di Feishu",
      "manualCheckNote": "Dopo il collegamento, il sistema controlla le impostazioni di questa app in Feishu. Cosa manca e dove correggerlo compare sotto il bot nella pagina Canali.",
      "connected": "Collegato. Mandagli un messaggio in Feishu per provarlo.",
      "expired": "Il codice QR è scaduto.",
      "failed": "Non è stato possibile creare il bot.",
      "failedHint": "Forse è stato annullato in Feishu. Ottieni un nuovo codice QR e scansionalo di nuovo.",
      "startFailed": "Non è stato possibile ottenere un codice QR",
      "again": "Ottieni un nuovo codice QR",
      "appId": "App ID",
      "appIdHint": "Inizia con cli_. Copialo dalla pagina «Credenziali e informazioni di base» dell’app.",
      "appSecret": "App Secret",
      "displayName": "Nome (facoltativo)",
      "domain": "Piattaforma",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "Collega",
      "submitting": "Verifica con Feishu…",
      "cancel": "Annulla",
      "error": {
        "appIdRequired": "Inserisci l’App ID",
        "appIdFormat": "L’App ID inizia con cli_",
        "secretRequired": "Inserisci l’App Secret",
        "failed": "Impossibile collegare"
      }
    },
    "wechat": {
      "title": "Collega un bot WeChat",
      "starting": "Recupero del codice QR…",
      "scan": "Scansiona questo codice con WeChat sul telefono. Chi scansiona diventa il primo contatto approvato del bot.",
      "qrAlt": "Codice QR di accesso a WeChat",
      "scanned": "Scansionato. Conferma l’accesso sul telefono.",
      "verifyTitle": "Inserisci il numero mostrato sul telefono",
      "verifyLabel": "Numero sul telefono",
      "verifySubmit": "Continua",
      "verifying": "Verifica…",
      "confirmed": "Collegato. Il bot è pronto.",
      "expired": "Il codice è scaduto. Ottienine uno nuovo.",
      "failed": "Accesso non riuscito.",
      "again": "Ottieni un nuovo codice",
      "close": "Chiudi",
      "cancel": "Annulla",
      "startFailed": "Impossibile avviare l’accesso",
      "qrFailed": "Impossibile disegnare il codice QR",
      "severalHint": "Per servire più persone su WeChat, aggiungi un account WeChat per ciascuna."
    }
  },
  th: {
    "title": "ช่องทาง",
    "description": "เชื่อมต่อแอป Feishu หรือบอท WeChat ของคุณ เพื่อให้ผู้คนคุยกับผู้ช่วยของคุณผ่านแอปแชตที่ใช้อยู่แล้ว",
    "connectFeishu": "เชื่อมต่อ Feishu",
    "connectWechat": "เชื่อมต่อ WeChat",
    "loading": "กำลังโหลดช่องทาง…",
    "retry": "ลองอีกครั้ง",
    "loadFailed": "โหลดช่องทางของคุณไม่ได้",
    "disabled": {
      "title": "ช่องทางยังไม่เปิดให้บัญชีของคุณใช้งาน",
      "description": "การเชื่อมต่อ Feishu และ WeChat กำลังเปิดทีละขั้น จะแสดงที่นี่ทันทีที่เปิดให้คุณ"
    },
    "chatsHint": "บทสนทนากับผู้ติดต่อที่อนุมัติแล้วจะแสดงในรายการแชตของคุณ",
    "openChats": "เปิดแชต",
    "platform": {
      "FEISHU": {
        "name": "Feishu",
        "description": "สร้างด้วยการสแกนโค้ด หรือเชื่อมต่อแอป Feishu ที่มีอยู่แล้ว"
      },
      "WECHAT": {
        "name": "WeChat",
        "description": "บอท WeChat ที่เชื่อมต่อด้วยการสแกน QR code แยกกันทีละบอท"
      }
    },
    "empty": {
      "FEISHU": "ยังไม่ได้เชื่อมต่อแอป Feishu",
      "WECHAT": "ยังไม่ได้เชื่อมต่อบอท WeChat"
    },
    "picker": {
      "noRecipients": "ยังไม่มีผู้รับ ให้คนที่จะรับการแจ้งเตือนส่งข้อความหาบอทนี้ก่อน สำหรับ WeChat ต้องอนุมัติใน “การส่งข้อความ” ด้วย"
    },
    "account": {
      "fallbackName": "บัญชี {{id}}",
      "manageInConsole": "จัดการในคอนโซลนักพัฒนา",
      "facts": {
        "feishuApp": "แอป Feishu",
        "lastInbound": "ข้อความล่าสุด",
        "pausedUntil": "หยุดชั่วคราวถึง",
        "manager": "ผู้ดูแล",
        "status": "รายละเอียดสถานะ"
      },
      "noInbound": "ยังไม่ได้รับข้อความ",
      "scannedBy": "เจ้าของ: {{id}}",
      "disconnect": "ยกเลิกการเชื่อมต่อ",
      "disconnecting": "กำลังยกเลิกการเชื่อมต่อ…",
      "confirm": {
        "title": "ยกเลิกการเชื่อมต่อบัญชีนี้?",
        "message": "การเชื่อมต่อจะหยุดลง และข้อมูลรับรองกับผู้ติดต่อจะถูกลบ แชตที่ผ่านมายังเก็บไว้เป็นประวัติ คุณเชื่อมต่อใหม่ได้ภายหลัง",
        "confirm": "ยกเลิกการเชื่อมต่อ",
        "cancel": "ยกเลิก"
      }
    },
    "status": {
      "CONNECTING": "กำลังเชื่อมต่อ",
      "CONNECTED": "เชื่อมต่อแล้ว",
      "RECONNECTING": "กำลังเชื่อมต่อใหม่",
      "PAUSED": "หยุดชั่วคราว",
      "FAILED": "ล้มเหลว",
      "OFFLINE": "ออฟไลน์"
    },
    "contacts": {
      "pending": "รอการอนุมัติจากคุณ",
      "pendingHint": "ผู้ส่งที่ไม่รู้จักจะไม่ได้รับคำตอบจนกว่าคุณจะอนุมัติ",
      "openPolicy": "ทุกคนที่ส่งข้อความถึงบอทนี้ได้จะได้รับคำตอบ หากต้องการบล็อกใคร ให้กดปฏิเสธผู้ติดต่อคนนั้น",
      "approvedTitle": "ผู้ติดต่อ",
      "empty": "ยังไม่มีผู้ติดต่อ ใครที่ส่งข้อความถึงบอทนี้จะปรากฏที่นี่เพื่อรอการอนุมัติ",
      "message": "ข้อความ: {{text}}",
      "noPreview": "ไม่มีตัวอย่างข้อความ",
      "requestedAt": "ขอเมื่อ {{time}}",
      "source": {
        "OWNER_SCAN": "สแกนโค้ด",
        "FIRST_MESSAGE": "ส่งข้อความมาก่อน",
        "DESKTOP_IMPORT": "นำเข้าจาก Desktop",
        "DESKTOP_ALLOWLIST": "อนุญาตไว้ใน Desktop"
      },
      "status": {
        "PENDING": "รออนุมัติ",
        "APPROVED": "อนุมัติแล้ว",
        "REJECTED": "ปฏิเสธแล้ว"
      },
      "approve": "อนุมัติ",
      "reject": "ปฏิเสธ",
      "block": "เพิกถอนสิทธิ์"
    },
    "assign": {
      "label": "เป็นของ",
      "unassigned": "ยังไม่ได้มอบหมาย",
      "mainAccount": "บัญชีหลัก (คุณ)",
      "searchPlaceholder": "ค้นหาสมาชิก",
      "assignedTo": "มอบหมายให้ {{name}}",
      "unassignedHint": "AI ยังตอบกลับ แต่ดูได้เฉพาะร้านค้า สินค้า สต็อก และข้อมูลร้านค้า ดูคำสั่งซื้อและแชตลูกค้าไม่ได้ และเปลี่ยนแปลงอะไรไม่ได้ มอบหมายผู้ติดต่อให้ใครสักคน แล้ว AI จะทำงานตามสิทธิ์ของคนนั้น",
      "assignedHint": "AI ตอบผู้ติดต่อนี้ตามสิทธิ์ของ {{name}}",
      "assignedToMeHint": "AI ตอบผู้ติดต่อนี้ตามสิทธิ์ของคุณ",
      "hintWithWechat": "{{permissions}} {{wechat}}",
      "wechatHint": "บอท WeChat มีผู้ติดต่อเพียงคนเดียว การมอบหมายจะทำให้คนนั้นเป็นผู้ดูแลบอทด้วย",
      "mine": "มอบหมายให้คุณ",
      "mineEmpty": "ยังไม่มีผู้ติดต่อที่มอบหมายให้คุณ",
      "confirm": {
        "title": "มอบหมายผู้ติดต่อนี้?",
        "messageAssign": "{{contact}} จะเป็นของ {{name}} ตั้งแต่ข้อความถัดไป AI จะตอบตามสิทธิ์ของ {{name}} ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
        "messageAssignWechat": "{{contact}} จะเป็นของ {{name}} และ {{name}} จะดูแลบอท WeChat นี้ด้วย ตั้งแต่ข้อความถัดไป AI จะตอบตามสิทธิ์ของ {{name}} ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
        "messageClear": "{{contact}} จะไม่เป็นของใคร AI ยังตอบกลับ แต่ดูได้เฉพาะร้านค้า สินค้า สต็อก และข้อมูลร้านค้า ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
        "confirm": "มอบหมาย",
        "cancel": "ยกเลิก"
      }
    },
    "edit": {
      "rename": "เปลี่ยนชื่อ",
      "save": "บันทึก",
      "cancel": "ยกเลิก",
      "hint": "ไม่เกิน {{max}} ตัวอักษร เว้นว่างไว้เพื่อใช้ชื่อเริ่มต้น",
      "accountName": "ชื่อบัญชี",
      "contactName": "ชื่อผู้ติดต่อ"
    },
    "setup": {
      "title": "การตั้งค่า Feishu",
      "recheck": "ตรวจอีกครั้ง",
      "check": "ตรวจ",
      "justNow": "เพิ่งตรวจ",
      "checkedAt": "ตรวจเมื่อ {{time}}",
      "needsChanges": "ต้องแก้ {{n}} รายการ",
      "oneToReview": "ควรดู 1 รายการ",
      "allReady": "การตั้งค่า Feishu พร้อมแล้วทั้งหมด",
      "showRows": "ดูรายละเอียด",
      "hideRows": "ซ่อนรายละเอียด",
      "neverChecked": "ยังไม่ได้ตรวจการตั้งค่า Feishu ของแอปนี้",
      "failed": "ตรวจการตั้งค่า Feishu ไม่สำเร็จ",
      "afterChange": "เมื่อแก้แล้วและเผยแพร่เวอร์ชันใหม่ใน Feishu ให้กด “ตรวจอีกครั้ง”",
      "notChecked": "ยังไม่ได้ตรวจ",
      "item": {
        "PERMISSIONS": "สิทธิ์รับและส่งข้อความ",
        "MESSAGE_EVENT": "การรับข้อความ",
        "CARD_CALLBACK": "ปุ่มบนการ์ดส่งต่อให้คน",
        "PUBLISHED": "เวอร์ชัน",
        "VISIBILITY": "ใครใช้ได้บ้าง",
        "SELF_MANAGE_PERMISSION": "ให้ระบบตรวจได้"
      },
      "permissions": {
        "ok": "เปิดสิทธิ์แล้ว",
        "missing": "ขาด “{{scopes}}”"
      },
      "messageEvent": {
        "ok": "สมัครรับแล้ว",
        "missing": "ยังไม่ได้สมัครรับ “รับข้อความ”"
      },
      "cardCallback": {
        "ok": "ใช้ได้: ผ่านการเชื่อมต่อแบบถาวร",
        "url": "ปุ่มกดไม่ได้: callback ใช้ URL",
        "notSubscribed": "ปุ่มกดไม่ได้: ยังไม่ได้สมัครรับ “การโต้ตอบของการ์ด”",
        "detail": "ใน “เหตุการณ์และ Callback → การตั้งค่า Callback” เลือก “รับ Callback ผ่านการเชื่อมต่อแบบถาวร” เพิ่ม “การโต้ตอบของการ์ด” แล้วเผยแพร่เวอร์ชันใหม่"
      },
      "published": {
        "ok": "เผยแพร่แล้ว {{version}}",
        "no": "ยังไม่ได้เผยแพร่",
        "detail": "ใน “จัดการและเผยแพร่เวอร์ชัน” ให้สร้างและเผยแพร่หนึ่งเวอร์ชัน"
      },
      "visibility": {
        "onlyCreator": "เฉพาะผู้สร้าง",
        "detail": "ถ้าต้องการให้เพื่อนร่วมงานส่งข้อความหาบอทและรับการแจ้งเตือนส่งต่อให้คน ให้เพิ่มพวกเขาในขอบเขตการใช้งานของแอปในคอนโซล Feishu ก่อน แล้วเผยแพร่เวอร์ชันใหม่",
        "people": "{{n}} คน",
        "departments": "{{n}} แผนก",
        "groups": "{{n}} กลุ่ม",
        "separator": " ",
        "set": "ตั้งค่าแล้ว"
      },
      "selfManage": {
        "missing": "ขาดสิทธิ์ “จัดการทรัพยากรของแอปตัวเอง”",
        "detail": "ระบบต้องใช้สิทธิ์นี้เพื่ออ่านรายการด้านล่าง เปิด application:application:self_manage ใน “จัดการสิทธิ์” เผยแพร่เวอร์ชันใหม่ แล้วกด “ตรวจอีกครั้ง”"
      },
      "actions": {
        "auth": "ไปเปิดสิทธิ์",
        "event": "ไปสมัครรับ",
        "callback": "ไปแก้ callback",
        "version": "ไปเผยแพร่",
        "colleagues": "ไปเพิ่มเพื่อนร่วมงาน"
      }
    },
    "feishu": {
      "title": "เพิ่มบอท Feishu",
      "scanTitle": "สแกนด้วย Feishu เพื่อสร้างบอทอัตโนมัติ",
      "scanStep1": "เปิด Feishu บนมือถือแล้วสแกนโค้ดทางซ้าย",
      "scanStep2": "ใน Feishu ให้แตะ “ยืนยันการสร้าง”",
      "scanStep3": "กลับมาที่นี่ บอทจะเชื่อมต่อเอง",
      "openOnComputer": "เปิดบนคอมพิวเตอร์",
      "qrAlt": "คิวอาร์โค้ดสำหรับสร้างบอท Feishu",
      "starting": "กำลังสร้างคิวอาร์โค้ด…",
      "waiting": "รอการสแกน… เมื่อโค้ดหมดอายุจะเปลี่ยนใหม่ให้อัตโนมัติ",
      "createdNote": "บอทจะถูกสร้างในองค์กร Feishu ของผู้ที่สแกน ชื่อเริ่มต้นคือ “TK Copilot Assistant” และเปลี่ยนได้ใน Feishu",
      "useExisting": "มีแอป Feishu อยู่แล้ว? กรอก App ID",
      "backToScan": "กลับไปสแกน (แนะนำ)",
      "manualIntro": "ใช้แอปที่คุณสร้างไว้ในคอนโซลนักพัฒนา Feishu ระบบจะตรวจสอบกับ Feishu เมื่อคุณเชื่อมต่อ",
      "openConsole": "เปิดคอนโซลนักพัฒนา Feishu",
      "manualCheckNote": "หลังเชื่อมต่อ ระบบจะตรวจการตั้งค่าของแอปนี้ใน Feishu สิ่งที่ขาดและต้องไปแก้ที่ไหนจะแสดงใต้บอทในหน้าช่องทาง",
      "connected": "เชื่อมต่อแล้ว ลองส่งข้อความหาบอทใน Feishu ดู",
      "expired": "คิวอาร์โค้ดหมดอายุแล้ว",
      "failed": "สร้างบอทไม่สำเร็จ",
      "failedHint": "อาจถูกยกเลิกใน Feishu ขอคิวอาร์โค้ดใหม่แล้วสแกนอีกครั้ง",
      "startFailed": "ขอคิวอาร์โค้ดไม่สำเร็จ",
      "again": "ขอคิวอาร์โค้ดใหม่",
      "appId": "App ID",
      "appIdHint": "ขึ้นต้นด้วย cli_ คัดลอกได้จากหน้าข้อมูลรับรองและข้อมูลพื้นฐานของแอป",
      "appSecret": "App Secret",
      "displayName": "ชื่อ (ไม่บังคับ)",
      "domain": "แพลตฟอร์ม",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "submit": "เชื่อมต่อ",
      "submitting": "กำลังตรวจสอบกับ Feishu…",
      "cancel": "ยกเลิก",
      "error": {
        "appIdRequired": "กรอก App ID",
        "appIdFormat": "App ID ขึ้นต้นด้วย cli_",
        "secretRequired": "กรอก App Secret",
        "failed": "เชื่อมต่อไม่ได้"
      }
    },
    "wechat": {
      "title": "เชื่อมต่อบอท WeChat",
      "starting": "กำลังขอ QR code…",
      "scan": "สแกนโค้ดนี้ด้วย WeChat บนโทรศัพท์ ผู้ที่สแกนจะเป็นผู้ติดต่อที่อนุมัติแล้วคนแรกของบอท",
      "qrAlt": "QR code เข้าสู่ระบบ WeChat",
      "scanned": "สแกนแล้ว โปรดยืนยันการเข้าสู่ระบบบนโทรศัพท์",
      "verifyTitle": "กรอกตัวเลขที่แสดงบนโทรศัพท์",
      "verifyLabel": "ตัวเลขบนโทรศัพท์",
      "verifySubmit": "ต่อไป",
      "verifying": "กำลังตรวจสอบ…",
      "confirmed": "เชื่อมต่อแล้ว บอทพร้อมใช้งาน",
      "expired": "โค้ดหมดอายุ โปรดขอโค้ดใหม่",
      "failed": "เข้าสู่ระบบไม่สำเร็จ",
      "again": "ขอโค้ดใหม่",
      "close": "ปิด",
      "cancel": "ยกเลิก",
      "startFailed": "เริ่มการเข้าสู่ระบบไม่ได้",
      "qrFailed": "สร้าง QR code ไม่ได้",
      "severalHint": "หากต้องการให้บริการหลายคนบน WeChat ให้เพิ่มบัญชี WeChat แยกสำหรับแต่ละคน"
    }
  },
};
