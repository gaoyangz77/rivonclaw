// Backend channels page (ADR-123 decisions 12 and 13). Every locale carries every key.
export const backendChannelsTranslations = {
  en: {
    "title": "Channels",
    "description": "Connect your Lark app or WeChat bot so your team can talk to the assistant from the chat app they already use.",
    "desktopHint": "Disconnect an account in the desktop app before connecting it here. A Lark app connected in two places splits incoming messages unpredictably, and a WeChat bot connected in two places competes for messages.",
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
        "description": "Lark or Feishu apps connected with an App ID and secret."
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
      "facts": {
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
      "assignedTo": "Assigned to {{name}}",
      "unassignedHint": "Still answered as an unassigned contact.",
      "wechatHint": "Each WeChat bot has one contact. Assigning it also makes that person the bot's manager.",
      "mine": "Assigned to you",
      "mineEmpty": "No contacts are assigned to you yet.",
      "confirm": {
        "title": "Assign this contact?",
        "messageAssign": "{{contact}} will be assigned to {{name}}. A new chat will start for this contact; previous messages remain in history.",
        "messageAssignWechat": "{{contact}} will be assigned to {{name}}, and {{name}} will also manage this WeChat bot. A new chat will start for this contact; previous messages remain in history.",
        "messageClear": "{{contact}} will be unassigned and answered as an unassigned contact. A new chat will start for this contact; previous messages remain in history.",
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
    "feishu": {
      "title": "Connect a Lark app",
      "appId": "App ID",
      "appIdHint": "Starts with cli_",
      "appSecret": "App Secret",
      "displayName": "Name (optional)",
      "domain": "Platform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Before you connect",
      "setupEvent": "In the Lark or Feishu developer console, subscribe the app to the im.message.receive_v1 event and select “Receive events through persistent connection.” We can't verify this automatically — without it, the app connects but receives no messages.",
      "setupCallback": "To answer hand-off cards right in Lark or Feishu, also go to Events & Callbacks → Callback Configuration, select “Receive callbacks through persistent connection,” and add the card.action.trigger callback. Without it, pressing a button on a card shows a submit error.",
      "setupPermission": "Grant the app permission to read and send messages.",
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
    "desktopHint": "同一个账号请先在桌面端断开,再在这里连接。同一个飞书应用在两处同时连接,消息会被随机分到其中一处;同一个微信机器人在两处连接,会互相抢消息。",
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
        "description": "用 App ID 和密钥连接的飞书或 Lark 应用。"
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
      "facts": {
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
      "assignedTo": "已指派给 {{name}}",
      "unassignedHint": "仍会收到回复,按“未指派联系人”处理。",
      "wechatHint": "一个微信机器人只有一个联系人。指派后,这个人也会成为机器人的管理者。",
      "mine": "指派给我的联系人",
      "mineEmpty": "还没有联系人指派给你。",
      "confirm": {
        "title": "指派这位联系人?",
        "messageAssign": "{{contact}} 将归属于 {{name}}。这位联系人会开始一段全新的空白对话,之前的对话作为历史保留。",
        "messageAssignWechat": "{{contact}} 将归属于 {{name}},{{name}} 也会成为这个微信机器人的管理者。这位联系人会开始一段全新的空白对话,之前的对话作为历史保留。",
        "messageClear": "{{contact}} 将不再归属于任何人,并按“未指派联系人”回复。这位联系人会开始一段全新的空白对话,之前的对话作为历史保留。",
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
    "feishu": {
      "title": "连接飞书应用",
      "appId": "App ID",
      "appIdHint": "以 cli_ 开头",
      "appSecret": "App Secret",
      "displayName": "名称(可选)",
      "domain": "平台",
      "domainFeishu": "飞书",
      "domainLark": "Lark",
      "setupTitle": "连接之前",
      "setupEvent": "在飞书开发者后台为应用订阅 im.message.receive_v1 事件,并选择“使用长连接接收事件”(persistent connection)。我们无法替你检查这一项:没有它,应用能连上但收不到任何消息。",
      "setupCallback": "要在飞书里直接回复转人工卡片,还需在“事件与回调 → 回调配置”中选择“使用长连接接收回调”,并添加回调 card.action.trigger(卡片回传交互)。没有这一项,按卡片上的按钮会提示提交失败。",
      "setupPermission": "给应用开通读取和发送消息的权限。",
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
    "desktopHint": "Trennen Sie ein Konto in der Desktop-App, bevor Sie es hier verbinden. Eine Feishu-App, die an zwei Orten verbunden ist, verteilt ihre Nachrichten zufällig, und ein WeChat-Bot an zwei Orten streitet sich um seine Nachrichten.",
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
        "description": "Feishu- oder Lark-Apps, verbunden mit App-ID und Secret."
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
      "facts": {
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
      "assignedTo": "Zugewiesen an {{name}}",
      "unassignedHint": "Wird trotzdem beantwortet, als nicht zugewiesener Kontakt.",
      "wechatHint": "Ein WeChat-Bot hat einen Kontakt. Mit der Zuweisung wird diese Person auch Verwalter des Bots.",
      "mine": "Ihnen zugewiesen",
      "mineEmpty": "Ihnen ist noch kein Kontakt zugewiesen.",
      "confirm": {
        "title": "Diesen Kontakt zuweisen?",
        "messageAssign": "{{contact}} gehört dann zu {{name}}. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
        "messageAssignWechat": "{{contact}} gehört dann zu {{name}}, und {{name}} verwaltet auch diesen WeChat-Bot. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
        "messageClear": "{{contact}} gehört dann zu niemandem und wird als nicht zugewiesener Kontakt beantwortet. Für diesen Kontakt beginnt ein neuer, leerer Chat; der bisherige Chat bleibt als Verlauf erhalten.",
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
    "feishu": {
      "title": "Feishu-App verbinden",
      "appId": "App-ID",
      "appIdHint": "Beginnt mit cli_",
      "appSecret": "App-Secret",
      "displayName": "Name (optional)",
      "domain": "Plattform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Vor dem Verbinden",
      "setupEvent": "Abonnieren Sie in der Feishu-Entwicklerkonsole das Ereignis im.message.receive_v1 und wählen Sie „Ereignisse über persistente Verbindung empfangen“ (长连接). Das können wir nicht für Sie prüfen: Ohne diese Einstellung verbindet sich die App, empfängt aber nichts.",
      "setupCallback": "Damit Sie Übergabe-Karten direkt in Feishu beantworten können, wählen Sie außerdem unter „Ereignisse und Callbacks → Callback-Konfiguration“ „Callbacks über persistente Verbindung empfangen“ (长连接) und fügen den Callback card.action.trigger hinzu. Ohne diese Einstellung meldet ein Klick auf eine Kartenschaltfläche einen Fehler.",
      "setupPermission": "Geben Sie der App die Berechtigung, Nachrichten zu lesen und zu senden.",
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
    "desktopHint": "Desconecta una cuenta en la app de escritorio antes de conectarla aquí. Una app de Feishu conectada en dos sitios reparte sus mensajes al azar, y un bot de WeChat conectado en dos sitios se pelea por sus mensajes.",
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
        "description": "Apps de Feishu o Lark conectadas con App ID y secreto."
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
      "facts": {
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
      "assignedTo": "Asignado a {{name}}",
      "unassignedHint": "Se le sigue respondiendo, como contacto sin asignar.",
      "wechatHint": "Un bot de WeChat tiene un solo contacto. Al asignarlo, esa persona también pasa a ser la responsable del bot.",
      "mine": "Asignados a usted",
      "mineEmpty": "Todavía no tiene contactos asignados.",
      "confirm": {
        "title": "¿Asignar este contacto?",
        "messageAssign": "{{contact}} pasará a pertenecer a {{name}}. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
        "messageAssignWechat": "{{contact}} pasará a pertenecer a {{name}}, y {{name}} también será responsable de este bot de WeChat. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
        "messageClear": "{{contact}} dejará de pertenecer a nadie y se le responderá como contacto sin asignar. Para este contacto empieza un chat nuevo y vacío; el chat anterior se conserva como historial.",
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
    "feishu": {
      "title": "Conectar una app de Feishu",
      "appId": "App ID",
      "appIdHint": "Empieza por cli_",
      "appSecret": "App Secret",
      "displayName": "Nombre (opcional)",
      "domain": "Plataforma",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Antes de conectar",
      "setupEvent": "En la consola de desarrolladores de Feishu, suscribe la app al evento im.message.receive_v1 y elige “Recibir eventos mediante conexión persistente” (长连接). No podemos comprobarlo por ti: sin esto la app se conecta pero no recibe nada.",
      "setupCallback": "Para responder las tarjetas de traspaso directamente en Feishu, ve también a “Eventos y callbacks → Configuración de callbacks”, elige “Recibir callbacks mediante conexión persistente” (长连接) y añade el callback card.action.trigger. Sin esto, pulsar un botón de la tarjeta muestra un error al enviar.",
      "setupPermission": "Da a la app permiso para leer y enviar mensajes.",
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
    "desktopHint": "Déconnectez un compte dans l’application de bureau avant de le connecter ici. Une application Feishu connectée à deux endroits répartit ses messages au hasard, et un bot WeChat connecté à deux endroits se dispute ses messages.",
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
        "description": "Applications Feishu ou Lark connectées avec un App ID et un secret."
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
      "facts": {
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
      "assignedTo": "Attribué à {{name}}",
      "unassignedHint": "Il reçoit quand même des réponses, comme contact non attribué.",
      "wechatHint": "Un bot WeChat n’a qu’un contact. L’attribuer rend aussi cette personne responsable du bot.",
      "mine": "Attribués à vous",
      "mineEmpty": "Aucun contact ne vous est encore attribué.",
      "confirm": {
        "title": "Attribuer ce contact ?",
        "messageAssign": "{{contact}} appartiendra à {{name}}. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
        "messageAssignWechat": "{{contact}} appartiendra à {{name}}, et {{name}} sera aussi responsable de ce bot WeChat. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
        "messageClear": "{{contact}} n’appartiendra plus à personne et recevra des réponses comme contact non attribué. Une nouvelle conversation vide commence pour ce contact ; l’ancienne reste dans l’historique.",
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
    "feishu": {
      "title": "Connecter une application Feishu",
      "appId": "App ID",
      "appIdHint": "Commence par cli_",
      "appSecret": "App Secret",
      "displayName": "Nom (facultatif)",
      "domain": "Plateforme",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Avant de connecter",
      "setupEvent": "Dans la console développeur Feishu, abonnez l’application à l’événement im.message.receive_v1 et choisissez « Recevoir les événements via une connexion persistante » (长连接). Nous ne pouvons pas le vérifier pour vous : sans cela, l’application se connecte mais ne reçoit rien.",
      "setupCallback": "Pour répondre aux cartes de transfert directement dans Feishu, allez aussi dans « Événements et callbacks → Configuration des callbacks », choisissez « Recevoir les callbacks via une connexion persistante » (长连接) et ajoutez le callback card.action.trigger. Sans cela, appuyer sur un bouton de la carte affiche une erreur d’envoi.",
      "setupPermission": "Donnez à l’application l’autorisation de lire et d’envoyer des messages.",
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
    "desktopHint": "Putuskan akun di aplikasi desktop sebelum menghubungkannya di sini. Aplikasi Feishu yang terhubung di dua tempat membagi pesannya secara acak, dan bot WeChat yang terhubung di dua tempat akan berebut pesan.",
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
        "description": "Aplikasi Feishu atau Lark yang dihubungkan dengan App ID dan secret."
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
      "facts": {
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
      "assignedTo": "Ditugaskan ke {{name}}",
      "unassignedHint": "Tetap dibalas, sebagai kontak yang belum ditugaskan.",
      "wechatHint": "Satu bot WeChat hanya punya satu kontak. Menugaskannya juga menjadikan orang itu pengelola bot.",
      "mine": "Ditugaskan ke Anda",
      "mineEmpty": "Belum ada kontak yang ditugaskan ke Anda.",
      "confirm": {
        "title": "Tugaskan kontak ini?",
        "messageAssign": "{{contact}} akan menjadi milik {{name}}. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
        "messageAssignWechat": "{{contact}} akan menjadi milik {{name}}, dan {{name}} juga akan mengelola bot WeChat ini. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
        "messageClear": "{{contact}} tidak akan menjadi milik siapa pun dan dibalas sebagai kontak yang belum ditugaskan. Obrolan baru yang kosong dimulai untuk kontak ini; obrolan sebelumnya tetap tersimpan sebagai riwayat.",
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
    "feishu": {
      "title": "Hubungkan aplikasi Feishu",
      "appId": "App ID",
      "appIdHint": "Diawali cli_",
      "appSecret": "App Secret",
      "displayName": "Nama (opsional)",
      "domain": "Platform",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Sebelum menghubungkan",
      "setupEvent": "Di konsol pengembang Feishu, langganan aplikasi ke event im.message.receive_v1 dan pilih “Terima event melalui koneksi persisten” (长连接). Kami tidak dapat memeriksanya untuk Anda: tanpa ini aplikasi tetap terhubung tetapi tidak menerima apa pun.",
      "setupCallback": "Agar bisa membalas kartu alih ke manusia langsung di Feishu, buka juga “Event & Callback → Konfigurasi Callback”, pilih “Terima callback melalui koneksi persisten” (长连接), lalu tambahkan callback card.action.trigger. Tanpa ini, menekan tombol di kartu akan menampilkan galat kirim.",
      "setupPermission": "Beri aplikasi izin untuk membaca dan mengirim pesan.",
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
    "desktopHint": "Scollega un account nell’app desktop prima di collegarlo qui. Un’app Feishu collegata in due posti divide i messaggi a caso, e un bot WeChat collegato in due posti si contende i messaggi.",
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
        "description": "App Feishu o Lark collegate con App ID e secret."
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
      "facts": {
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
      "assignedTo": "Assegnato a {{name}}",
      "unassignedHint": "Riceve comunque risposta, come contatto non assegnato.",
      "wechatHint": "Un bot WeChat ha un solo contatto. Assegnarlo rende anche quella persona responsabile del bot.",
      "mine": "Assegnati a te",
      "mineEmpty": "Nessun contatto ti è ancora stato assegnato.",
      "confirm": {
        "title": "Assegnare questo contatto?",
        "messageAssign": "{{contact}} apparterrà a {{name}}. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
        "messageAssignWechat": "{{contact}} apparterrà a {{name}}, e {{name}} gestirà anche questo bot WeChat. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
        "messageClear": "{{contact}} non apparterrà a nessuno e riceverà risposta come contatto non assegnato. Per questo contatto inizia una nuova chat vuota; la chat precedente resta nella cronologia.",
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
    "feishu": {
      "title": "Collega un’app Feishu",
      "appId": "App ID",
      "appIdHint": "Inizia con cli_",
      "appSecret": "App Secret",
      "displayName": "Nome (facoltativo)",
      "domain": "Piattaforma",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "Prima di collegare",
      "setupEvent": "Nella console sviluppatori di Feishu, iscrivi l’app all’evento im.message.receive_v1 e scegli “Ricevi eventi tramite connessione persistente” (长连接). Non possiamo verificarlo per te: senza questo passaggio l’app si collega ma non riceve nulla.",
      "setupCallback": "Per rispondere alle schede di passaggio direttamente in Feishu, vai anche in “Eventi e callback → Configurazione callback”, scegli “Ricevi callback tramite connessione persistente” (长连接) e aggiungi il callback card.action.trigger. Senza questo, premere un pulsante della scheda mostra un errore di invio.",
      "setupPermission": "Concedi all’app il permesso di leggere e inviare messaggi.",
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
    "desktopHint": "ให้ยกเลิกการเชื่อมต่อบัญชีในแอปเดสก์ท็อปก่อนเชื่อมต่อที่นี่ แอป Feishu ที่เชื่อมต่อสองที่จะแบ่งข้อความแบบสุ่ม และบอท WeChat ที่เชื่อมต่อสองที่จะแย่งข้อความกัน",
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
        "description": "แอป Feishu หรือ Lark ที่เชื่อมต่อด้วย App ID และ secret"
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
      "facts": {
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
      "assignedTo": "มอบหมายให้ {{name}}",
      "unassignedHint": "ยังตอบกลับตามปกติ โดยถือเป็นผู้ติดต่อที่ยังไม่ได้มอบหมาย",
      "wechatHint": "บอท WeChat มีผู้ติดต่อเพียงคนเดียว การมอบหมายจะทำให้คนนั้นเป็นผู้ดูแลบอทด้วย",
      "mine": "มอบหมายให้คุณ",
      "mineEmpty": "ยังไม่มีผู้ติดต่อที่มอบหมายให้คุณ",
      "confirm": {
        "title": "มอบหมายผู้ติดต่อนี้?",
        "messageAssign": "{{contact}} จะเป็นของ {{name}} ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
        "messageAssignWechat": "{{contact}} จะเป็นของ {{name}} และ {{name}} จะดูแลบอท WeChat นี้ด้วย ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
        "messageClear": "{{contact}} จะไม่เป็นของใคร และจะถูกตอบกลับในฐานะผู้ติดต่อที่ยังไม่ได้มอบหมาย ผู้ติดต่อนี้จะเริ่มแชตใหม่ที่ว่างเปล่า ส่วนแชตเดิมยังเก็บไว้เป็นประวัติ",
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
    "feishu": {
      "title": "เชื่อมต่อแอป Feishu",
      "appId": "App ID",
      "appIdHint": "ขึ้นต้นด้วย cli_",
      "appSecret": "App Secret",
      "displayName": "ชื่อ (ไม่บังคับ)",
      "domain": "แพลตฟอร์ม",
      "domainFeishu": "Feishu",
      "domainLark": "Lark",
      "setupTitle": "ก่อนเชื่อมต่อ",
      "setupEvent": "ในคอนโซลนักพัฒนา Feishu ให้สมัครรับเหตุการณ์ im.message.receive_v1 ของแอป และเลือก “รับเหตุการณ์ผ่านการเชื่อมต่อแบบถาวร” (长连接) เราตรวจสอบข้อนี้แทนคุณไม่ได้ หากไม่ตั้งค่า แอปจะเชื่อมต่อได้แต่จะไม่ได้รับอะไรเลย",
      "setupCallback": "หากต้องการตอบการ์ดส่งต่อให้คนดูแลได้ใน Feishu โดยตรง ให้ไปที่ “เหตุการณ์และ Callback → การตั้งค่า Callback” เลือก “รับ Callback ผ่านการเชื่อมต่อแบบถาวร” (长连接) และเพิ่ม Callback card.action.trigger ด้วย หากไม่ตั้งค่า เมื่อกดปุ่มบนการ์ดจะแจ้งว่าส่งไม่สำเร็จ",
      "setupPermission": "ให้สิทธิ์แอปในการอ่านและส่งข้อความ",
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
