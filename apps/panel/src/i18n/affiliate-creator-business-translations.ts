export const AFFILIATE_CREATOR_BUSINESS_TRANSLATIONS = {
  en: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Creator business rules",
        creatorBusinessSummaryOff: "No rules on",
        creatorBusinessSummaryOn: "{{count}} of 3 rules on",
        creatorBusiness: {
          triggers: {
            title: "Scenarios that assign a new Creator to a BD",
            description:
              "When an unassigned, unprotected Creator has a new action in any scenario checked below, the system randomly assigns the Creator to a BD. Protected Creators always go to their protection BD. Sample applications managed by a service provider (MCN) and buy-and-refund samples never trigger assignment.",
            restoreDefaults: "Restore defaults",
            restored: "Defaults restored.",
            CREATOR_INBOUND: { label: "Creator sends a message", hint: "When a new message arrives from the Creator" },
            SAMPLE_APPLICATION: { label: "Creator sample application (seller can review)", hint: "When a new sample application appears" },
            TARGET_COLLABORATION: { label: "Target collaboration", hint: "When the Creator first appears in a target collaboration" },
            CAMPAIGN_FIRST_TOUCH: { label: "First outreach of an invitation", hint: "When an invitation task contacts the Creator for the first time" },
            PLATFORM_ACTION: { label: "Platform action", hint: "When a platform action such as an approval is performed on the Creator in the system" },
          },
          title: "Creator business rules",
          description:
            "These rules apply to all shops of this seller account and are off by default.",
          autoClaim: "Auto-claim when a new Creator's sample application is approved",
          autoClaimHint:
            "When a BD approves a sample application with their own BD login, and the Creator has no BD, is not protected and has no collaboration progress (sample shipped, received, fulfilled or ordered) in any shop, the Creator is assigned to that BD.",
          autoRelease:
            "Auto-release a new Creator to the public pool after a sample rejection or ignore",
          autoReleaseHint:
            "When the BD who owns a Creator rejects or ignores that Creator's sample application, and the Creator is not protected and has no collaboration progress (sample shipped, received, fulfilled or ordered) in any shop, the Creator is released to the public pool.",
          deadlineRelease:
            "Auto-release to the public pool when a sample application is still unreviewed near TikTok's deadline",
          deadlineReleaseHint:
            "For a new Creator assigned to an individual BD: if a sample application is still unreviewed within the set number of hours before TikTok's review deadline, the system checks hourly and releases the Creator to the public pool so another BD can review it. Protected Creators are not affected.",
          deadlineReleaseHours: "Hours before the deadline",
          deadlineReleaseHoursInvalid: "Enter a whole number between 1 and 142",
          bdCampaignDays: "Days a BD's own Campaign keeps its sample applicants",
          bdCampaignDaysHint:
            "When a Creator reached by a Campaign that a BD created applies for a sample of that Campaign's product within this many days, and the Creator is in the public pool and not protected, the Creator is assigned to that BD instead of a random one. 0 turns this off. Default 7.",
          bdCampaignDaysInvalid: "Enter a whole number between 0 and 30",
          campaignName: {
            label: "Default Campaign name",
            hint:
              "Pre-fills the name when a Campaign is created or copied in the Campaign wizard. People can still change it by hand. Leave empty to turn this off.",
            variablesTitle: "Click a variable to insert it at the cursor",
            variablesHint:
              "The daily sequence is the number of Campaigns the same BD (or the same login) already created today for the same product, plus 1. When the BD English name is empty, the separators stay as typed. The product code is the code of the Product Knowledge entry linked to the product; it stays empty when there is none.",
            recommended: "Use the recommended format",
            preview: "Preview",
            previewOff: "Off: new and copied Campaigns are not named automatically.",
            previewNote:
              "Sample values: BD Rosa / 黄海燕, product ID 1737647724406212416, product code Magcom-C, today's date, sequence 1.",
            unknownVariable: "Unknown variable: {{variables}}",
            unterminated: "A variable is missing its closing braces, or braces are nested.",
            controlCharacters:
              "The template must not contain control characters such as tabs or line breaks.",
            variables: {
              bd_name: "BD Chinese name",
              bd_english_name: "BD English name",
              product_id: "Product ID",
              product_code: "Product code",
              date: "Date",
              sequence: "Daily sequence",
            },
          },
          outreachLimits: {
            title: "Daily outreach limits for BD-created Campaigns",
            description: "Limits how many Creators the invitations of Campaigns created by BDs can reach each day. Campaigns created by the seller account or admins are never limited. Leave a field empty for no limit.",
            bdDaily: "Daily limit of invited Creators per BD",
            bdDailyHint: "One number for all BDs of this seller. Counts only the Campaigns that BD created, per shop-local day. Empty means no limit.",
            bdShopDaily: "Daily limit of invited Creators per BD in each shop",
            bdShopDailyHint: "Counted separately for each shop, over the Campaigns that BD created in that shop, per shop-local day. Applies together with the limit above. Empty means no limit.",
            creatorListDaily: "Creator-list Campaigns: daily limit per Campaign",
            creatorListDailyHint: "Applies only to Creator-list (Excel) Campaigns that BDs created, not to keyword-search Campaigns. Counted per Campaign per day. Empty means no limit.",
            creatorListMax: "BD Excel list campaigns: most creators in one list",
            creatorListMaxHint: "Only for Creator-list campaigns created by BDs. A list with more distinct creators is rejected on upload; admins are not limited by this. Empty means no limit (a list can never exceed 5,000).",
            creatorListMaxInvalid: "Leave empty for no limit, or enter a whole number from 1 to 5000",
            unlimited: "No limit",
            invalid: "Leave empty for no limit, or enter a whole number between 1 and 10000",
          },
          exclusions:
            "Reviews done with the main account, by AI on its own, or by the automatic pre-filter rules do not trigger the first two rules. The deadline release does not depend on any review decision.",
          saved: "Creator business rules saved.",
          saveFailed: "Could not save the Creator business rules. Please retry.",
        },
      },
    },
  },
  zh: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "达人业务配置",
        creatorBusinessSummaryOff: "未启用",
        creatorBusinessSummaryOn: "已启用 {{count}}/3 项规则",
        creatorBusiness: {
          triggers: {
            title: "新达人分配 BD 的场景",
            description:
              "未分配、未受保护的达人在以下勾选的场景出现新动作时，系统会随机分配给一位 BD。受保护的达人始终归保护 BD。服务商管理的申样和买返样品不会触发分配。",
            restoreDefaults: "恢复默认设置",
            restored: "已恢复默认设置",
            CREATOR_INBOUND: { label: "达人主动发消息", hint: "达人发来新消息时" },
            SAMPLE_APPLICATION: { label: "达人申样（卖家可审核）", hint: "出现一条新的样品申请时" },
            TARGET_COLLABORATION: { label: "定向合作", hint: "达人首次出现在一个定向合作中时" },
            CAMPAIGN_FIRST_TOUCH: { label: "邀约首次触达", hint: "邀约任务第一次联系达人时" },
            PLATFORM_ACTION: { label: "平台操作", hint: "在系统里对达人执行审批等平台操作时" },
          },
          title: "达人业务配置",
          description: "以下规则对本卖家账号下的所有店铺生效，默认均为关闭。",
          autoClaim: "新达人申样通过时自动申领",
          autoClaimHint:
            "BD 使用自己的 BD 登录通过达人的申样申请时，如果该达人没有归属 BD、未受保护，且在任何店铺都没有合作进度（已发样、已收样、已履约、已出单），该达人会自动归属这位 BD。",
          autoRelease: "新达人拒绝/忽略申样后自动释放到公海",
          autoReleaseHint:
            "达人所属的 BD 拒绝或忽略该达人的申样申请时，如果该达人未受保护，且在任何店铺都没有合作进度（已发样、已收样、已履约、已出单），该达人会被释放到公海。",
          deadlineRelease: "申样临期未审自动释放到公海",
          deadlineReleaseHint:
            "分配给个人 BD 的新达人，如果有申样在审核截止前设定的小时数内仍未审核，系统每小时检查一次，把达人释放到公海，交给其他 BD 审核。受保护的达人不受影响。",
          deadlineReleaseHours: "截止前（小时）",
          deadlineReleaseHoursInvalid: "请输入 1–142 之间的整数",
          bdCampaignDays: "BD 自建推广计划的申样归属天数",
          bdCampaignDaysHint:
            "BD 自己创建的推广计划触达达人后，达人在这个天数内申请该推广计划产品的样品，且达人在公海、未被保护，就直接分配给这个 BD，不走随机分配。填 0 关闭，默认 7 天。",
          bdCampaignDaysInvalid: "请输入 0–30 之间的整数",
          campaignName: {
            label: "推广计划默认名称",
            hint: "在新建或复制推广计划时自动填入名称，创建人仍可手动修改。留空则不自动命名。",
            variablesTitle: "点击变量，在光标处插入",
            variablesHint:
              "当天序号 = 同一位 BD（或同一登录账号）今天已为同一商品创建的推广计划数量 + 1，从 1 开始。BD 英文名为空时，前后的分隔符按原样保留。商品编号取自与该商品关联的商品知识；没有关联时为空。",
            recommended: "使用推荐格式",
            preview: "预览",
            previewOff: "未启用：新建和复制推广计划时不会自动命名。",
            previewNote: "示例：BD Rosa / 黄海燕，商品 ID 1737647724406212416，商品编号 Magcom-C，今天的日期，当天序号 1。",
            unknownVariable: "未知变量：{{variables}}",
            unterminated: "变量缺少结束的双花括号，或花括号嵌套了。",
            controlCharacters: "模板不能包含制表符、换行等控制字符。",
            variables: {
              bd_name: "BD 中文名",
              bd_english_name: "BD 英文名",
              product_id: "商品 ID",
              product_code: "商品编号",
              date: "日期",
              sequence: "当天序号",
            },
          },
          outreachLimits: {
            title: "BD 推广计划每日触达上限",
            description: "限制 BD 创建的推广计划每天能触达的达人数量。卖家主账号或管理员创建的推广计划不受限制。留空表示不限制。",
            bdDaily: "每个 BD 每天可发出的定邀达人数量上限",
            bdDailyHint: "所有 BD 共用同一个数字，只统计该 BD 自己创建的推广计划，按店铺当地时间的一天计算。留空表示不限制。",
            bdShopDaily: "每个 BD 在每个店铺每天可发出的定邀达人数量上限",
            bdShopDailyHint: "每个店铺单独计算，只统计该 BD 在这个店铺创建的推广计划，按店铺当地时间的一天计算。与上一项同时生效。留空表示不限制。",
            creatorListDaily: "BD 用 Excel 上传名单的推广计划：每个推广计划每天最多触达的达人数",
            creatorListDailyHint: "只针对 BD 创建的、用 Excel 上传达人名单的推广计划，关键词搜索的推广计划不受影响。每个推广计划每天单独计算。留空表示不限制。",
            creatorListMax: "BD 用 Excel 上传名单的推广计划：每张名单最多达人数",
            creatorListMaxHint: "只针对 BD 创建的、用 Excel 上传达人名单的推广计划，去重后超过这个数的名单上传时会被拒绝；管理员不受这项限制。留空表示不限制（任何名单最多 5,000 人）。",
            creatorListMaxInvalid: "留空表示不限制，或填写 1–5000 之间的整数",
            unlimited: "不限制",
            invalid: "留空表示不限制，或填写 1–10000 之间的整数",
          },
          exclusions:
            "使用主账号审核、AI 自行审核，以及自动预筛规则完成的审核，都不会触发前两条规则。申样临期未审释放不依赖任何审核结果。",
          saved: "达人业务配置已保存。",
          saveFailed: "达人业务配置保存失败，请重试。",
        },
      },
    },
  },
  de: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Creator-Geschäftsregeln",
        creatorBusinessSummaryOff: "Keine Regel aktiv",
        creatorBusinessSummaryOn: "{{count}} von 3 Regeln aktiv",
        creatorBusiness: {
          triggers: {
            title: "Szenarien, in denen ein neuer Creator einem BD zugewiesen wird",
            description:
              "Tritt bei einem nicht zugewiesenen, nicht geschützten Creator in einem der unten ausgewählten Szenarien eine neue Aktion auf, weist das System den Creator zufällig einem BD zu. Geschützte Creator gehören immer ihrem Schutz-BD. Von einem Dienstleister (MCN) verwaltete Muster-Anfragen und Kauf-und-Rückerstattungs-Muster lösen nie eine Zuweisung aus.",
            restoreDefaults: "Standardeinstellungen wiederherstellen",
            restored: "Standardeinstellungen wiederhergestellt.",
            CREATOR_INBOUND: { label: "Creator schreibt eine Nachricht", hint: "Wenn eine neue Nachricht vom Creator eintrifft" },
            SAMPLE_APPLICATION: { label: "Muster-Anfrage des Creators (Verkäufer kann prüfen)", hint: "Wenn eine neue Muster-Anfrage erscheint" },
            TARGET_COLLABORATION: { label: "Gezielte Zusammenarbeit", hint: "Wenn der Creator erstmals in einer gezielten Zusammenarbeit auftaucht" },
            CAMPAIGN_FIRST_TOUCH: { label: "Erste Kontaktaufnahme einer Einladung", hint: "Wenn eine Einladungsaufgabe den Creator zum ersten Mal kontaktiert" },
            PLATFORM_ACTION: { label: "Plattformaktion", hint: "Wenn im System eine Plattformaktion wie eine Genehmigung für den Creator ausgeführt wird" },
          },
          title: "Creator-Geschäftsregeln",
          description:
            "Diese Regeln gelten für alle Shops dieses Verkäuferkontos und sind standardmäßig deaktiviert.",
          autoClaim:
            "Automatisch übernehmen, wenn der Musterantrag eines neuen Creators genehmigt wird",
          autoClaimHint:
            "Genehmigt ein BD mit seinem eigenen BD-Login einen Musterantrag, und der Creator hat keinen BD, ist nicht geschützt und hat in keinem Shop einen Kooperationsfortschritt (Muster versandt, erhalten, erfüllt oder bestellt), wird der Creator diesem BD zugewiesen.",
          autoRelease:
            "Neuen Creator nach abgelehntem oder ignoriertem Musterantrag automatisch in den öffentlichen Pool freigeben",
          autoReleaseHint:
            "Lehnt der BD, dem ein Creator gehört, dessen Musterantrag ab oder ignoriert ihn, und der Creator ist nicht geschützt und hat in keinem Shop einen Kooperationsfortschritt (Muster versandt, erhalten, erfüllt oder bestellt), wird der Creator in den öffentlichen Pool freigegeben.",
          deadlineRelease:
            "Neuen Creator in den öffentlichen Pool freigeben, wenn ein Musterantrag kurz vor Ablauf der Prüffrist noch nicht geprüft ist",
          deadlineReleaseHint:
            "Für einen neuen Creator, der einem einzelnen BD zugewiesen ist: Ist ein Musterantrag in der eingestellten Stundenzahl vor Ablauf der TikTok-Prüffrist noch nicht geprüft, prüft das System stündlich und gibt den Creator in den öffentlichen Pool frei, damit ein anderer BD ihn prüfen kann. Geschützte Creator sind nicht betroffen.",
          deadlineReleaseHours: "Stunden vor Fristende",
          deadlineReleaseHoursInvalid: "Bitte eine ganze Zahl zwischen 1 und 142 eingeben",
          bdCampaignDays: "Tage, in denen Musteranfragen aus der eigenen Kampagne eines BD an diesen BD gehen",
          bdCampaignDaysHint:
            "Wenn ein Creator, den eine von einem BD erstellte Kampagne erreicht hat, innerhalb dieser Anzahl Tage ein Muster eines Produkts dieser Kampagne anfragt und sich im öffentlichen Pool befindet und nicht geschützt ist, wird er diesem BD zugewiesen statt zufällig. 0 schaltet dies aus. Standard: 7.",
          bdCampaignDaysInvalid: "Bitte eine ganze Zahl zwischen 0 und 30 eingeben",
          campaignName: {
            label: "Standardname der Kampagne",
            hint:
              "Füllt den Namen aus, wenn im Kampagnen-Assistenten eine Kampagne erstellt oder kopiert wird. Er lässt sich weiterhin von Hand ändern. Leer lassen, um die Funktion auszuschalten.",
            variablesTitle: "Variable anklicken, um sie an der Cursorposition einzufügen",
            variablesHint:
              "Die Tagesnummer ist die Zahl der Kampagnen, die derselbe BD (oder dasselbe Login) heute schon für dasselbe Produkt erstellt hat, plus 1. Ist der englische BD-Name leer, bleiben die Trennzeichen wie eingegeben. Der Produktcode ist der Code des mit dem Produkt verknüpften Produktwissens; ohne Verknüpfung bleibt er leer.",
            recommended: "Empfohlenes Format verwenden",
            preview: "Vorschau",
            previewOff: "Aus: Neue und kopierte Kampagnen werden nicht automatisch benannt.",
            previewNote:
              "Beispielwerte: BD Rosa / 黄海燕, Produkt-ID 1737647724406212416, Produktcode Magcom-C, heutiges Datum, Nummer 1.",
            unknownVariable: "Unbekannte Variable: {{variables}}",
            unterminated:
              "Bei einer Variable fehlen die schließenden geschweiften Klammern, oder Klammern sind verschachtelt.",
            controlCharacters:
              "Die Vorlage darf keine Steuerzeichen wie Tabulatoren oder Zeilenumbrüche enthalten.",
            variables: {
              bd_name: "BD-Name (Chinesisch)",
              bd_english_name: "BD-Name (Englisch)",
              product_id: "Produkt-ID",
              product_code: "Produktcode",
              date: "Datum",
              sequence: "Tagesnummer",
            },
          },
          outreachLimits: {
            title: "Tägliche Kontaktlimits für von BDs erstellte Kampagnen",
            description: "Begrenzt, wie viele Creator die Einladungen von BD-Kampagnen pro Tag erreichen. Kampagnen des Verkäuferkontos oder von Admins sind nie begrenzt. Ein leeres Feld bedeutet kein Limit.",
            bdDaily: "Tägliches Limit eingeladener Creator pro BD",
            bdDailyHint: "Eine Zahl für alle BDs dieses Verkäufers. Zählt nur Kampagnen, die der BD selbst erstellt hat, pro Tag in der Ortszeit des Shops. Leer bedeutet kein Limit.",
            bdShopDaily: "Tägliches Limit eingeladener Creator pro BD und Shop",
            bdShopDailyHint: "Wird für jeden Shop getrennt gezählt, über die Kampagnen, die der BD in diesem Shop erstellt hat, pro Tag in der Ortszeit des Shops. Gilt zusätzlich zum Limit oben. Leer bedeutet kein Limit.",
            creatorListDaily: "Creator-Listen-Kampagnen: Tageslimit pro Kampagne",
            creatorListDailyHint: "Gilt nur für von BDs erstellte Creator-Listen-Kampagnen (Excel), nicht für Kampagnen mit Stichwortsuche. Gezählt pro Kampagne und Tag. Leer bedeutet kein Limit.",
            creatorListMax: "Kampagnen mit BD-Excel-Liste: höchstens so viele Creator pro Liste",
            creatorListMaxHint: "Nur für Creator-Listen-Kampagnen, die BDs erstellt haben. Eine Liste mit mehr eindeutigen Creatorn wird beim Hochladen abgelehnt; Admins sind davon nicht betroffen. Leer bedeutet kein Limit (eine Liste hat nie mehr als 5.000).",
            creatorListMaxInvalid: "Leer lassen für kein Limit oder eine ganze Zahl von 1 bis 5000 eingeben",
            unlimited: "Kein Limit",
            invalid: "Leer lassen für kein Limit oder eine ganze Zahl zwischen 1 und 10000 eingeben",
          },
          exclusions:
            "Prüfungen über das Hauptkonto, durch die KI allein oder durch die automatischen Vorfilterregeln lösen die ersten beiden Regeln nicht aus. Die Freigabe vor Fristende hängt von keiner Prüfentscheidung ab.",
          saved: "Creator-Geschäftsregeln gespeichert.",
          saveFailed:
            "Creator-Geschäftsregeln konnten nicht gespeichert werden. Bitte erneut versuchen.",
        },
      },
    },
  },
  es: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Reglas de negocio de creadores",
        creatorBusinessSummaryOff: "Sin reglas activas",
        creatorBusinessSummaryOn: "{{count}} de 3 reglas activas",
        creatorBusiness: {
          triggers: {
            title: "Escenarios que asignan un creador nuevo a un BD",
            description:
              "Cuando un creador sin asignar y sin protección tiene una acción nueva en alguno de los escenarios marcados abajo, el sistema lo asigna al azar a un BD. Los creadores protegidos siempre van a su BD de protección. Las solicitudes de muestra gestionadas por un proveedor de servicios (MCN) y las muestras de compra y reembolso nunca activan una asignación.",
            restoreDefaults: "Restaurar valores predeterminados",
            restored: "Valores predeterminados restaurados.",
            CREATOR_INBOUND: { label: "El creador envía un mensaje", hint: "Cuando llega un mensaje nuevo del creador" },
            SAMPLE_APPLICATION: { label: "Solicitud de muestra del creador (el vendedor puede revisar)", hint: "Cuando aparece una solicitud de muestra nueva" },
            TARGET_COLLABORATION: { label: "Colaboración dirigida", hint: "Cuando el creador aparece por primera vez en una colaboración dirigida" },
            CAMPAIGN_FIRST_TOUCH: { label: "Primer contacto de una invitación", hint: "Cuando una tarea de invitación contacta al creador por primera vez" },
            PLATFORM_ACTION: { label: "Acción de la plataforma", hint: "Cuando se realiza en el sistema una acción de la plataforma, como una aprobación, sobre el creador" },
          },
          title: "Reglas de negocio de creadores",
          description:
            "Estas reglas se aplican a todas las tiendas de esta cuenta de vendedor y están desactivadas de forma predeterminada.",
          autoClaim:
            "Asignar automáticamente al aprobar la solicitud de muestra de un creador nuevo",
          autoClaimHint:
            "Cuando un BD aprueba una solicitud de muestra con su propio acceso de BD, y el creador no tiene BD, no está protegido y no tiene avance de colaboración (muestra enviada, recibida, cumplida o con pedido) en ninguna tienda, el creador se asigna a ese BD.",
          autoRelease:
            "Devolver automáticamente un creador nuevo al grupo público tras rechazar o ignorar su solicitud de muestra",
          autoReleaseHint:
            "Cuando el BD propietario de un creador rechaza o ignora su solicitud de muestra, y el creador no está protegido y no tiene avance de colaboración (muestra enviada, recibida, cumplida o con pedido) en ninguna tienda, el creador se devuelve al grupo público.",
          deadlineRelease:
            "Devolver un creador nuevo al grupo público cuando una solicitud de muestra sigue sin revisar cerca del plazo de TikTok",
          deadlineReleaseHint:
            "Para un creador nuevo asignado a un BD individual: si una solicitud de muestra sigue sin revisar dentro del número de horas indicado antes del plazo de revisión de TikTok, el sistema comprueba cada hora y devuelve el creador al grupo público para que otro BD lo revise. Los creadores protegidos no se ven afectados.",
          deadlineReleaseHours: "Horas antes del plazo",
          deadlineReleaseHoursInvalid: "Introduce un número entero entre 1 y 142",
          bdCampaignDays: "Días en que las solicitudes de muestra de la campaña propia de un BD van a ese BD",
          bdCampaignDaysHint:
            "Si un creador alcanzado por una campaña creada por un BD solicita una muestra de un producto de esa campaña dentro de este número de días, y está en el grupo público y no protegido, se asigna a ese BD en lugar de a uno aleatorio. 0 lo desactiva. Valor predeterminado: 7.",
          bdCampaignDaysInvalid: "Introduce un número entero entre 0 y 30",
          campaignName: {
            label: "Nombre predeterminado de la campaña",
            hint:
              "Rellena el nombre al crear o copiar una campaña en el asistente de campañas. Se puede seguir cambiando a mano. Déjalo vacío para desactivarlo.",
            variablesTitle: "Haz clic en una variable para insertarla en el cursor",
            variablesHint:
              "El número del día es la cantidad de campañas que el mismo BD (o el mismo inicio de sesión) ya creó hoy para el mismo producto, más 1. Si el nombre en inglés del BD está vacío, los separadores se conservan tal como se escribieron. El código de producto es el del conocimiento de producto vinculado al producto; queda vacío si no hay ninguno.",
            recommended: "Usar el formato recomendado",
            preview: "Vista previa",
            previewOff:
              "Desactivado: las campañas nuevas y copiadas no se nombran automáticamente.",
            previewNote:
              "Valores de ejemplo: BD Rosa / 黄海燕, ID de producto 1737647724406212416, código de producto Magcom-C, fecha de hoy, número 1.",
            unknownVariable: "Variable desconocida: {{variables}}",
            unterminated: "A una variable le faltan las llaves de cierre o hay llaves anidadas.",
            controlCharacters:
              "La plantilla no puede contener caracteres de control como tabuladores o saltos de línea.",
            variables: {
              bd_name: "Nombre del BD (chino)",
              bd_english_name: "Nombre del BD (inglés)",
              product_id: "ID de producto",
              product_code: "Código de producto",
              date: "Fecha",
              sequence: "Número del día",
            },
          },
          outreachLimits: {
            title: "Límites diarios de contacto para campañas creadas por BD",
            description: "Limita cuántos creadores alcanzan cada día las invitaciones de campañas creadas por BD. Las campañas de la cuenta del vendedor o de administradores nunca tienen límite. Un campo vacío significa sin límite.",
            bdDaily: "Límite diario de creadores invitados por BD",
            bdDailyHint: "Un solo número para todos los BD de este vendedor. Cuenta solo las campañas que ese BD creó, por día en la hora local de la tienda. Vacío significa sin límite.",
            bdShopDaily: "Límite diario de creadores invitados por BD en cada tienda",
            bdShopDailyHint: "Se cuenta por separado en cada tienda, sobre las campañas que ese BD creó en ella, por día en la hora local de la tienda. Se aplica junto con el límite anterior. Vacío significa sin límite.",
            creatorListDaily: "Campañas con lista de creadores: límite diario por campaña",
            creatorListDailyHint: "Solo se aplica a campañas con lista de creadores (Excel) creadas por BD, no a campañas de búsqueda por palabras clave. Se cuenta por campaña y por día. Vacío significa sin límite.",
            creatorListMax: "Campañas con lista Excel de BD: máximo de creadores por lista",
            creatorListMaxHint: "Solo para campañas de lista de creadores creadas por BD. Una lista con más creadores distintos se rechaza al subirla; los administradores no tienen este límite. Vacío significa sin límite (una lista nunca supera 5.000).",
            creatorListMaxInvalid: "Déjalo vacío para no limitar o introduce un número entero de 1 a 5000",
            unlimited: "Sin límite",
            invalid: "Déjalo vacío para no tener límite o introduce un número entero entre 1 y 10000",
          },
          exclusions:
            "Las revisiones hechas con la cuenta principal, por la IA por sí sola o por las reglas de prefiltrado automático no activan las dos primeras reglas. La devolución por plazo no depende de ninguna decisión de revisión.",
          saved: "Reglas de negocio de creadores guardadas.",
          saveFailed:
            "No se pudieron guardar las reglas de negocio de creadores. Inténtalo de nuevo.",
        },
      },
    },
  },
  fr: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Règles métier créateurs",
        creatorBusinessSummaryOff: "Aucune règle active",
        creatorBusinessSummaryOn: "{{count}} règle(s) active(s) sur 3",
        creatorBusiness: {
          triggers: {
            title: "Scénarios d’affectation d’un nouveau créateur à un BD",
            description:
              "Lorsqu’un créateur non affecté et non protégé a une nouvelle action dans l’un des scénarios cochés ci-dessous, le système l’affecte au hasard à un BD. Les créateurs protégés reviennent toujours à leur BD de protection. Les demandes d’échantillon gérées par un prestataire (MCN) et les échantillons achetés puis remboursés ne déclenchent jamais d’affectation.",
            restoreDefaults: "Restaurer les paramètres par défaut",
            restored: "Paramètres par défaut restaurés.",
            CREATOR_INBOUND: { label: "Le créateur envoie un message", hint: "Lorsqu’un nouveau message du créateur arrive" },
            SAMPLE_APPLICATION: { label: "Demande d’échantillon du créateur (le vendeur peut l’examiner)", hint: "Lorsqu’une nouvelle demande d’échantillon apparaît" },
            TARGET_COLLABORATION: { label: "Collaboration ciblée", hint: "Lorsque le créateur apparaît pour la première fois dans une collaboration ciblée" },
            CAMPAIGN_FIRST_TOUCH: { label: "Premier contact d’une invitation", hint: "Lorsqu’une tâche d’invitation contacte le créateur pour la première fois" },
            PLATFORM_ACTION: { label: "Action de la plateforme", hint: "Lorsqu’une action de la plateforme, comme une approbation, est effectuée sur le créateur dans le système" },
          },
          title: "Règles métier créateurs",
          description:
            "Ces règles s’appliquent à toutes les boutiques de ce compte vendeur et sont désactivées par défaut.",
          autoClaim:
            "Attribuer automatiquement à l’approbation de la demande d’échantillon d’un nouveau créateur",
          autoClaimHint:
            "Lorsqu’un BD approuve une demande d’échantillon avec son propre identifiant BD, et que le créateur n’a pas de BD, n’est pas protégé et n’a aucune progression de collaboration (échantillon envoyé, reçu, honoré ou commandé) dans aucune boutique, le créateur est attribué à ce BD.",
          autoRelease:
            "Remettre automatiquement un nouveau créateur dans le pool public après un refus ou une demande ignorée",
          autoReleaseHint:
            "Lorsque le BD propriétaire d’un créateur refuse ou ignore sa demande d’échantillon, et que le créateur n’est pas protégé et n’a aucune progression de collaboration (échantillon envoyé, reçu, honoré ou commandé) dans aucune boutique, le créateur est remis dans le pool public.",
          deadlineRelease:
            "Remettre un nouveau créateur dans le pool public lorsqu’une demande d’échantillon reste non examinée près de l’échéance de TikTok",
          deadlineReleaseHint:
            "Pour un nouveau créateur attribué à un BD individuel : si une demande d’échantillon n’est toujours pas examinée dans le nombre d’heures défini avant l’échéance d’examen de TikTok, le système vérifie chaque heure et remet le créateur dans le pool public afin qu’un autre BD l’examine. Les créateurs protégés ne sont pas concernés.",
          deadlineReleaseHours: "Heures avant l’échéance",
          deadlineReleaseHoursInvalid: "Saisissez un nombre entier entre 1 et 142",
          bdCampaignDays: "Jours pendant lesquels les demandes d'échantillon issues de la campagne d'un BD lui reviennent",
          bdCampaignDaysHint:
            "Si un créateur contacté par une campagne créée par un BD demande un échantillon d'un produit de cette campagne dans ce nombre de jours, et qu'il est dans le pool public et non protégé, il est attribué à ce BD plutôt qu'au hasard. 0 désactive cette règle. Par défaut : 7.",
          bdCampaignDaysInvalid: "Saisissez un nombre entier entre 0 et 30",
          campaignName: {
            label: "Nom par défaut de la campagne",
            hint:
              "Préremplit le nom lors de la création ou de la copie d’une campagne dans l’assistant. Il reste modifiable à la main. Laissez vide pour désactiver.",
            variablesTitle: "Cliquez sur une variable pour l’insérer au curseur",
            variablesHint:
              "Le numéro du jour correspond au nombre de campagnes que le même BD (ou le même identifiant) a déjà créées aujourd’hui pour le même produit, plus 1. Si le nom anglais du BD est vide, les séparateurs sont conservés tels quels. Le code produit est celui de la fiche de connaissances produit liée au produit ; il reste vide s’il n’y en a pas.",
            recommended: "Utiliser le format recommandé",
            preview: "Aperçu",
            previewOff:
              "Désactivé : les campagnes nouvelles et copiées ne sont pas nommées automatiquement.",
            previewNote:
              "Valeurs d’exemple : BD Rosa / 黄海燕, ID produit 1737647724406212416, code produit Magcom-C, date du jour, numéro 1.",
            unknownVariable: "Variable inconnue : {{variables}}",
            unterminated:
              "Une variable n’a pas d’accolades fermantes, ou des accolades sont imbriquées.",
            controlCharacters:
              "Le modèle ne doit pas contenir de caractères de contrôle comme des tabulations ou des sauts de ligne.",
            variables: {
              bd_name: "Nom du BD (chinois)",
              bd_english_name: "Nom du BD (anglais)",
              product_id: "ID produit",
              product_code: "Code produit",
              date: "Date",
              sequence: "Numéro du jour",
            },
          },
          outreachLimits: {
            title: "Limites quotidiennes de contact pour les campagnes créées par les BD",
            description: "Limite le nombre de créateurs que les invitations des campagnes créées par des BD atteignent chaque jour. Les campagnes du compte vendeur ou des administrateurs ne sont jamais limitées. Un champ vide signifie aucune limite.",
            bdDaily: "Limite quotidienne de créateurs invités par BD",
            bdDailyHint: "Un seul nombre pour tous les BD de ce vendeur. Ne compte que les campagnes créées par ce BD, par jour à l'heure locale de la boutique. Vide signifie aucune limite.",
            bdShopDaily: "Limite quotidienne de créateurs invités par BD et par boutique",
            bdShopDailyHint: "Comptée séparément pour chaque boutique, sur les campagnes que ce BD y a créées, par jour à l'heure locale de la boutique. S'applique en plus de la limite ci-dessus. Vide signifie aucune limite.",
            creatorListDaily: "Campagnes avec liste de créateurs : limite quotidienne par campagne",
            creatorListDailyHint: "S'applique uniquement aux campagnes avec liste de créateurs (Excel) créées par des BD, pas aux campagnes de recherche par mots-clés. Comptée par campagne et par jour. Vide signifie aucune limite.",
            creatorListMax: "Campagnes avec liste Excel de BD : nombre maximal de créateurs par liste",
            creatorListMaxHint: "Uniquement pour les campagnes de liste de créateurs créées par des BD. Une liste comptant plus de créateurs distincts est refusée à l'import ; les administrateurs ne sont pas limités. Vide signifie aucune limite (une liste ne dépasse jamais 5 000).",
            creatorListMaxInvalid: "Laissez vide pour aucune limite ou saisissez un entier de 1 à 5000",
            unlimited: "Aucune limite",
            invalid: "Laissez vide pour aucune limite, ou saisissez un nombre entier entre 1 et 10000",
          },
          exclusions:
            "Les examens effectués avec le compte principal, par l’IA seule ou par les règles de préfiltrage automatique ne déclenchent pas les deux premières règles. La remise à l’échéance ne dépend d’aucune décision d’examen.",
          saved: "Règles métier créateurs enregistrées.",
          saveFailed: "Impossible d’enregistrer les règles métier créateurs. Réessayez.",
        },
      },
    },
  },
  id: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Aturan bisnis kreator",
        creatorBusinessSummaryOff: "Tidak ada aturan aktif",
        creatorBusinessSummaryOn: "{{count}} dari 3 aturan aktif",
        creatorBusiness: {
          triggers: {
            title: "Skenario penugasan kreator baru ke BD",
            description:
              "Saat kreator yang belum ditugaskan dan tidak dilindungi memiliki aksi baru pada skenario yang dicentang di bawah, sistem menugaskannya secara acak ke seorang BD. Kreator yang dilindungi selalu masuk ke BD perlindungannya. Permintaan sampel yang dikelola penyedia layanan (MCN) dan sampel beli-dan-refund tidak pernah memicu penugasan.",
            restoreDefaults: "Pulihkan pengaturan default",
            restored: "Pengaturan default dipulihkan.",
            CREATOR_INBOUND: { label: "Kreator mengirim pesan", hint: "Saat pesan baru dari kreator masuk" },
            SAMPLE_APPLICATION: { label: "Permintaan sampel kreator (penjual dapat meninjau)", hint: "Saat muncul permintaan sampel baru" },
            TARGET_COLLABORATION: { label: "Kolaborasi terarah", hint: "Saat kreator pertama kali muncul dalam kolaborasi terarah" },
            CAMPAIGN_FIRST_TOUCH: { label: "Kontak pertama undangan", hint: "Saat tugas undangan menghubungi kreator untuk pertama kali" },
            PLATFORM_ACTION: { label: "Aksi platform", hint: "Saat aksi platform seperti persetujuan dilakukan pada kreator di dalam sistem" },
          },
          title: "Aturan bisnis kreator",
          description:
            "Aturan ini berlaku untuk semua toko di akun penjual ini dan nonaktif secara default.",
          autoClaim: "Klaim otomatis saat permintaan sampel kreator baru disetujui",
          autoClaimHint:
            "Saat BD menyetujui permintaan sampel dengan login BD miliknya sendiri, dan kreator tidak memiliki BD, tidak dilindungi, serta tidak memiliki progres kolaborasi (sampel dikirim, diterima, dipenuhi, atau ada pesanan) di toko mana pun, kreator ditetapkan ke BD tersebut.",
          autoRelease:
            "Lepaskan kreator baru ke pool publik otomatis setelah permintaan sampel ditolak atau diabaikan",
          autoReleaseHint:
            "Saat BD pemilik kreator menolak atau mengabaikan permintaan sampel kreator itu, dan kreator tidak dilindungi serta tidak memiliki progres kolaborasi (sampel dikirim, diterima, dipenuhi, atau ada pesanan) di toko mana pun, kreator dilepaskan ke pool publik.",
          deadlineRelease:
            "Lepaskan kreator baru ke pool publik otomatis saat permintaan sampel belum ditinjau mendekati batas waktu TikTok",
          deadlineReleaseHint:
            "Untuk kreator baru yang ditetapkan ke BD perorangan: jika permintaan sampel masih belum ditinjau dalam jumlah jam yang ditetapkan sebelum batas waktu peninjauan TikTok, sistem memeriksa setiap jam dan melepaskan kreator ke pool publik agar BD lain dapat meninjaunya. Kreator yang dilindungi tidak terpengaruh.",
          deadlineReleaseHours: "Jam sebelum batas waktu",
          deadlineReleaseHoursInvalid: "Masukkan bilangan bulat antara 1 dan 142",
          bdCampaignDays: "Hari permintaan sampel dari kampanye milik BD diberikan ke BD tersebut",
          bdCampaignDaysHint:
            "Jika kreator yang dijangkau kampanye buatan BD meminta sampel produk kampanye itu dalam jumlah hari ini, dan kreator ada di kolam publik serta tidak dilindungi, kreator diberikan ke BD tersebut, bukan secara acak. 0 menonaktifkan aturan ini. Bawaan: 7.",
          bdCampaignDaysInvalid: "Masukkan bilangan bulat antara 0 dan 30",
          campaignName: {
            label: "Nama kampanye default",
            hint:
              "Mengisi nama saat kampanye dibuat atau disalin di panduan kampanye. Nama tetap bisa diubah manual. Kosongkan untuk menonaktifkan.",
            variablesTitle: "Klik variabel untuk menyisipkannya di posisi kursor",
            variablesHint:
              "Nomor harian adalah jumlah kampanye yang sudah dibuat BD yang sama (atau login yang sama) hari ini untuk produk yang sama, ditambah 1. Jika nama Inggris BD kosong, pemisah tetap seperti yang diketik. Kode produk adalah kode dari pengetahuan produk yang ditautkan ke produk; kosong jika tidak ada.",
            recommended: "Gunakan format yang disarankan",
            preview: "Pratinjau",
            previewOff: "Nonaktif: kampanye baru dan salinan tidak diberi nama otomatis.",
            previewNote:
              "Nilai contoh: BD Rosa / 黄海燕, ID produk 1737647724406212416, kode produk Magcom-C, tanggal hari ini, nomor 1.",
            unknownVariable: "Variabel tidak dikenal: {{variables}}",
            unterminated:
              "Sebuah variabel tidak memiliki kurung kurawal penutup, atau kurung kurawal bersarang.",
            controlCharacters:
              "Templat tidak boleh berisi karakter kontrol seperti tab atau pemisah baris.",
            variables: {
              bd_name: "Nama BD (Mandarin)",
              bd_english_name: "Nama BD (Inggris)",
              product_id: "ID produk",
              product_code: "Kode produk",
              date: "Tanggal",
              sequence: "Nomor harian",
            },
          },
          outreachLimits: {
            title: "Batas jangkauan harian untuk kampanye buatan BD",
            description: "Membatasi jumlah kreator yang dijangkau undangan kampanye buatan BD setiap hari. Kampanye buatan akun penjual atau admin tidak pernah dibatasi. Kolom kosong berarti tanpa batas.",
            bdDaily: "Batas harian kreator yang diundang per BD",
            bdDailyHint: "Satu angka untuk semua BD penjual ini. Hanya menghitung kampanye yang dibuat BD itu sendiri, per hari menurut waktu lokal toko. Kosong berarti tanpa batas.",
            bdShopDaily: "Batas harian kreator yang diundang per BD di setiap toko",
            bdShopDailyHint: "Dihitung terpisah untuk setiap toko, dari kampanye yang dibuat BD itu di toko tersebut, per hari menurut waktu lokal toko. Berlaku bersama batas di atas. Kosong berarti tanpa batas.",
            creatorListDaily: "Kampanye daftar kreator: batas harian per kampanye",
            creatorListDailyHint: "Hanya berlaku untuk kampanye daftar kreator (Excel) buatan BD, bukan kampanye pencarian kata kunci. Dihitung per kampanye per hari. Kosong berarti tanpa batas.",
            creatorListMax: "Kampanye daftar Excel BD: maksimal kreator per daftar",
            creatorListMaxHint: "Hanya untuk kampanye daftar kreator yang dibuat BD. Daftar dengan kreator unik lebih banyak ditolak saat diunggah; admin tidak dibatasi. Kosong berarti tanpa batas (satu daftar tidak pernah lebih dari 5.000).",
            creatorListMaxInvalid: "Kosongkan untuk tanpa batas, atau isi bilangan bulat 1 sampai 5000",
            unlimited: "Tanpa batas",
            invalid: "Kosongkan untuk tanpa batas, atau masukkan bilangan bulat antara 1 dan 10000",
          },
          exclusions:
            "Peninjauan yang dilakukan dengan akun utama, oleh AI sendiri, atau oleh aturan penyaring awal otomatis tidak memicu dua aturan pertama. Pelepasan menjelang batas waktu tidak bergantung pada keputusan peninjauan apa pun.",
          saved: "Aturan bisnis kreator disimpan.",
          saveFailed: "Aturan bisnis kreator gagal disimpan. Coba lagi.",
        },
      },
    },
  },
  it: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "Regole business creator",
        creatorBusinessSummaryOff: "Nessuna regola attiva",
        creatorBusinessSummaryOn: "{{count}} regole attive su 3",
        creatorBusiness: {
          triggers: {
            title: "Scenari che assegnano un nuovo creator a un BD",
            description:
              "Quando un creator non assegnato e non protetto compie una nuova azione in uno degli scenari selezionati qui sotto, il sistema lo assegna a caso a un BD. I creator protetti vanno sempre al loro BD di protezione. Le richieste di campione gestite da un fornitore di servizi (MCN) e i campioni acquistati e rimborsati non attivano mai un’assegnazione.",
            restoreDefaults: "Ripristina impostazioni predefinite",
            restored: "Impostazioni predefinite ripristinate.",
            CREATOR_INBOUND: { label: "Il creator invia un messaggio", hint: "Quando arriva un nuovo messaggio dal creator" },
            SAMPLE_APPLICATION: { label: "Richiesta di campione del creator (il venditore può esaminarla)", hint: "Quando compare una nuova richiesta di campione" },
            TARGET_COLLABORATION: { label: "Collaborazione mirata", hint: "Quando il creator compare per la prima volta in una collaborazione mirata" },
            CAMPAIGN_FIRST_TOUCH: { label: "Primo contatto di un invito", hint: "Quando un’attività di invito contatta il creator per la prima volta" },
            PLATFORM_ACTION: { label: "Azione della piattaforma", hint: "Quando nel sistema viene eseguita sul creator un’azione della piattaforma, come un’approvazione" },
          },
          title: "Regole business creator",
          description:
            "Queste regole valgono per tutti i negozi di questo account venditore e sono disattivate per impostazione predefinita.",
          autoClaim:
            "Assegna automaticamente quando la richiesta di campione di un nuovo creator è approvata",
          autoClaimHint:
            "Quando un BD approva una richiesta di campione con il proprio login BD, e il creator non ha un BD, non è protetto e non ha alcun avanzamento di collaborazione (campione spedito, ricevuto, evaso o ordinato) in nessun negozio, il creator viene assegnato a quel BD.",
          autoRelease:
            "Restituisci automaticamente un nuovo creator al pool pubblico dopo il rifiuto o l’ignoramento della richiesta di campione",
          autoReleaseHint:
            "Quando il BD proprietario di un creator rifiuta o ignora la sua richiesta di campione, e il creator non è protetto e non ha alcun avanzamento di collaborazione (campione spedito, ricevuto, evaso o ordinato) in nessun negozio, il creator viene restituito al pool pubblico.",
          deadlineRelease:
            "Restituisci un nuovo creator al pool pubblico quando una richiesta di campione è ancora non esaminata vicino alla scadenza di TikTok",
          deadlineReleaseHint:
            "Per un nuovo creator assegnato a un singolo BD: se una richiesta di campione non è ancora stata esaminata entro il numero di ore impostato prima della scadenza di revisione di TikTok, il sistema controlla ogni ora e restituisce il creator al pool pubblico perché un altro BD lo esamini. I creator protetti non sono interessati.",
          deadlineReleaseHours: "Ore prima della scadenza",
          deadlineReleaseHoursInvalid: "Inserisci un numero intero tra 1 e 142",
          bdCampaignDays: "Giorni in cui le richieste di campioni dalla campagna di un BD vanno a quel BD",
          bdCampaignDaysHint:
            "Se un creator raggiunto da una campagna creata da un BD richiede un campione di un prodotto di quella campagna entro questo numero di giorni, ed è nel pool pubblico e non protetto, viene assegnato a quel BD invece che a caso. 0 disattiva la regola. Predefinito: 7.",
          bdCampaignDaysInvalid: "Inserisci un numero intero tra 0 e 30",
          campaignName: {
            label: "Nome predefinito della campagna",
            hint:
              "Compila il nome quando una campagna viene creata o copiata nella procedura guidata. Resta modificabile a mano. Lascia vuoto per disattivare.",
            variablesTitle: "Fai clic su una variabile per inserirla nella posizione del cursore",
            variablesHint:
              "Il numero del giorno è il numero di campagne che lo stesso BD (o lo stesso login) ha già creato oggi per lo stesso prodotto, più 1. Se il nome inglese del BD è vuoto, i separatori restano come digitati. Il codice prodotto è quello della scheda di conoscenza prodotto collegata al prodotto; resta vuoto se non c’è.",
            recommended: "Usa il formato consigliato",
            preview: "Anteprima",
            previewOff:
              "Disattivato: le campagne nuove e copiate non vengono nominate automaticamente.",
            previewNote:
              "Valori di esempio: BD Rosa / 黄海燕, ID prodotto 1737647724406212416, codice prodotto Magcom-C, data di oggi, numero 1.",
            unknownVariable: "Variabile sconosciuta: {{variables}}",
            unterminated:
              "A una variabile mancano le parentesi graffe di chiusura, oppure le parentesi sono annidate.",
            controlCharacters:
              "Il modello non può contenere caratteri di controllo come tabulazioni o a capo.",
            variables: {
              bd_name: "Nome BD (cinese)",
              bd_english_name: "Nome BD (inglese)",
              product_id: "ID prodotto",
              product_code: "Codice prodotto",
              date: "Data",
              sequence: "Numero del giorno",
            },
          },
          outreachLimits: {
            title: "Limiti giornalieri di contatto per le campagne create dai BD",
            description: "Limita quanti creator raggiungono ogni giorno gli inviti delle campagne create dai BD. Le campagne dell'account venditore o degli amministratori non sono mai limitate. Un campo vuoto significa nessun limite.",
            bdDaily: "Limite giornaliero di creator invitati per BD",
            bdDailyHint: "Un solo numero per tutti i BD di questo venditore. Conta solo le campagne create da quel BD, per giorno secondo l'ora locale del negozio. Vuoto significa nessun limite.",
            bdShopDaily: "Limite giornaliero di creator invitati per BD in ogni negozio",
            bdShopDailyHint: "Conteggiato separatamente per ogni negozio, sulle campagne create da quel BD in quel negozio, per giorno secondo l'ora locale del negozio. Si applica insieme al limite precedente. Vuoto significa nessun limite.",
            creatorListDaily: "Campagne con elenco di creator: limite giornaliero per campagna",
            creatorListDailyHint: "Si applica solo alle campagne con elenco di creator (Excel) create dai BD, non a quelle con ricerca per parole chiave. Conteggiato per campagna e per giorno. Vuoto significa nessun limite.",
            creatorListMax: "Campagne con lista Excel dei BD: massimo di creator per lista",
            creatorListMaxHint: "Solo per le campagne con lista di creator create dai BD. Una lista con più creator distinti viene rifiutata al caricamento; gli amministratori non hanno questo limite. Vuoto significa nessun limite (una lista non supera mai 5.000).",
            creatorListMaxInvalid: "Lascia vuoto per nessun limite o inserisci un numero intero da 1 a 5000",
            unlimited: "Nessun limite",
            invalid: "Lascia vuoto per nessun limite, oppure inserisci un numero intero tra 1 e 10000",
          },
          exclusions:
            "Le revisioni fatte con l’account principale, dall’IA da sola o dalle regole di prefiltro automatico non attivano le prime due regole. La restituzione alla scadenza non dipende da alcuna decisione di revisione.",
          saved: "Regole business creator salvate.",
          saveFailed: "Impossibile salvare le regole business creator. Riprova.",
        },
      },
    },
  },
  th: {
    ecommerce: {
      affiliateTeam: {
        creatorBusinessTab: "กฎธุรกิจครีเอเตอร์",
        creatorBusinessSummaryOff: "ยังไม่เปิดใช้กฎ",
        creatorBusinessSummaryOn: "เปิดใช้ {{count}} จาก 3 กฎ",
        creatorBusiness: {
          triggers: {
            title: "สถานการณ์ที่มอบหมายครีเอเตอร์ใหม่ให้ BD",
            description:
              "เมื่อครีเอเตอร์ที่ยังไม่ได้มอบหมายและไม่ได้รับการคุ้มครองมีการดำเนินการใหม่ในสถานการณ์ที่เลือกไว้ด้านล่าง ระบบจะสุ่มมอบหมายให้ BD หนึ่งคน ครีเอเตอร์ที่ได้รับการคุ้มครองจะเป็นของ BD ผู้คุ้มครองเสมอ คำขอตัวอย่างที่ผู้ให้บริการ (MCN) ดูแลและตัวอย่างแบบซื้อแล้วคืนเงินจะไม่ทำให้เกิดการมอบหมาย",
            restoreDefaults: "คืนค่าเริ่มต้น",
            restored: "คืนค่าเริ่มต้นแล้ว",
            CREATOR_INBOUND: { label: "ครีเอเตอร์ส่งข้อความมา", hint: "เมื่อมีข้อความใหม่จากครีเอเตอร์" },
            SAMPLE_APPLICATION: { label: "คำขอตัวอย่างจากครีเอเตอร์ (ผู้ขายตรวจสอบได้)", hint: "เมื่อมีคำขอตัวอย่างใหม่เกิดขึ้น" },
            TARGET_COLLABORATION: { label: "ความร่วมมือแบบเจาะจง", hint: "เมื่อครีเอเตอร์ปรากฏในความร่วมมือแบบเจาะจงเป็นครั้งแรก" },
            CAMPAIGN_FIRST_TOUCH: { label: "การติดต่อครั้งแรกจากคำเชิญ", hint: "เมื่องานคำเชิญติดต่อครีเอเตอร์เป็นครั้งแรก" },
            PLATFORM_ACTION: { label: "การดำเนินการของแพลตฟอร์ม", hint: "เมื่อมีการดำเนินการของแพลตฟอร์ม เช่น การอนุมัติ กับครีเอเตอร์ในระบบ" },
          },
          title: "กฎธุรกิจครีเอเตอร์",
          description: "กฎเหล่านี้ใช้กับทุกร้านค้าของบัญชีผู้ขายนี้ และปิดอยู่ตามค่าเริ่มต้น",
          autoClaim: "รับครีเอเตอร์ใหม่อัตโนมัติเมื่ออนุมัติคำขอตัวอย่าง",
          autoClaimHint:
            "เมื่อ BD อนุมัติคำขอตัวอย่างด้วยการเข้าสู่ระบบ BD ของตนเอง และครีเอเตอร์ไม่มี BD ไม่ได้รับการป้องกัน และไม่มีความคืบหน้าการร่วมงาน (ส่งตัวอย่างแล้ว ได้รับตัวอย่างแล้ว ทำตามข้อตกลงแล้ว หรือมีคำสั่งซื้อ) ในร้านค้าใดเลย ครีเอเตอร์จะถูกมอบหมายให้ BD คนนั้น",
          autoRelease: "ปล่อยครีเอเตอร์ใหม่สู่ส่วนกลางอัตโนมัติหลังปฏิเสธหรือเพิกเฉยคำขอตัวอย่าง",
          autoReleaseHint:
            "เมื่อ BD เจ้าของครีเอเตอร์ปฏิเสธหรือเพิกเฉยคำขอตัวอย่างของครีเอเตอร์นั้น และครีเอเตอร์ไม่ได้รับการป้องกันและไม่มีความคืบหน้าการร่วมงาน (ส่งตัวอย่างแล้ว ได้รับตัวอย่างแล้ว ทำตามข้อตกลงแล้ว หรือมีคำสั่งซื้อ) ในร้านค้าใดเลย ครีเอเตอร์จะถูกปล่อยสู่ส่วนกลาง",
          deadlineRelease:
            "ปล่อยครีเอเตอร์ใหม่สู่ส่วนกลางอัตโนมัติเมื่อคำขอตัวอย่างยังไม่ได้ตรวจสอบใกล้กำหนดของ TikTok",
          deadlineReleaseHint:
            "สำหรับครีเอเตอร์ใหม่ที่มอบหมายให้ BD รายบุคคล: หากคำขอตัวอย่างยังไม่ได้ตรวจสอบภายในจำนวนชั่วโมงที่ตั้งไว้ก่อนกำหนดตรวจสอบของ TikTok ระบบจะตรวจสอบทุกชั่วโมงและปล่อยครีเอเตอร์สู่ส่วนกลางเพื่อให้ BD คนอื่นตรวจสอบ ครีเอเตอร์ที่ได้รับการป้องกันไม่ได้รับผลกระทบ",
          deadlineReleaseHours: "ชั่วโมงก่อนถึงกำหนด",
          deadlineReleaseHoursInvalid: "กรอกจำนวนเต็มระหว่าง 1 ถึง 142",
          bdCampaignDays: "จำนวนวันที่คำขอตัวอย่างจากแคมเปญของ BD จะมอบให้ BD นั้น",
          bdCampaignDaysHint:
            "หากครีเอเตอร์ที่แคมเปญซึ่ง BD สร้างเองได้ติดต่อไป ขอตัวอย่างสินค้าของแคมเปญนั้นภายในจำนวนวันนี้ และครีเอเตอร์อยู่ในพูลสาธารณะและไม่ได้รับการคุ้มครอง ครีเอเตอร์จะถูกมอบให้ BD นั้นแทนการสุ่ม ใส่ 0 เพื่อปิด ค่าเริ่มต้น 7 วัน",
          bdCampaignDaysInvalid: "กรอกจำนวนเต็มระหว่าง 0 ถึง 30",
          campaignName: {
            label: "ชื่อแคมเปญเริ่มต้น",
            hint:
              "เติมชื่อให้อัตโนมัติเมื่อสร้างหรือคัดลอกแคมเปญในตัวช่วยสร้างแคมเปญ ยังแก้ไขเองได้ ปล่อยว่างไว้เพื่อปิดใช้งาน",
            variablesTitle: "คลิกตัวแปรเพื่อแทรกที่ตำแหน่งเคอร์เซอร์",
            variablesHint:
              "ลำดับของวันคือจำนวนแคมเปญที่ BD คนเดียวกัน (หรือบัญชีล็อกอินเดียวกัน) สร้างไว้แล้ววันนี้สำหรับสินค้าเดียวกัน บวก 1 หากชื่อภาษาอังกฤษของ BD ว่างอยู่ ตัวคั่นจะคงไว้ตามที่พิมพ์ รหัสสินค้าของผู้ขายคือรหัสจากความรู้สินค้าที่ผูกกับสินค้า หากไม่มีการผูกจะเว้นว่าง",
            recommended: "ใช้รูปแบบที่แนะนำ",
            preview: "ตัวอย่าง",
            previewOff: "ปิดอยู่: แคมเปญใหม่และแคมเปญที่คัดลอกจะไม่ถูกตั้งชื่ออัตโนมัติ",
            previewNote:
              "ค่าตัวอย่าง: BD Rosa / 黄海燕, รหัสสินค้า 1737647724406212416, รหัสสินค้าของผู้ขาย Magcom-C, วันที่วันนี้, ลำดับ 1",
            unknownVariable: "ตัวแปรที่ไม่รู้จัก: {{variables}}",
            unterminated: "ตัวแปรขาดวงเล็บปีกกาปิด หรือมีวงเล็บปีกกาซ้อนกัน",
            controlCharacters: "เทมเพลตต้องไม่มีอักขระควบคุม เช่น แท็บหรือการขึ้นบรรทัดใหม่",
            variables: {
              bd_name: "ชื่อ BD (ภาษาจีน)",
              bd_english_name: "ชื่อ BD (ภาษาอังกฤษ)",
              product_id: "รหัสสินค้า",
              product_code: "รหัสสินค้าของผู้ขาย",
              date: "วันที่",
              sequence: "ลำดับของวัน",
            },
          },
          outreachLimits: {
            title: "ขีดจำกัดการติดต่อรายวันของแคมเปญที่ BD สร้าง",
            description: "จำกัดจำนวนครีเอเตอร์ที่คำเชิญจากแคมเปญซึ่ง BD สร้างเข้าถึงได้ในแต่ละวัน แคมเปญที่สร้างโดยบัญชีผู้ขายหรือผู้ดูแลไม่ถูกจำกัด เว้นว่างไว้หมายถึงไม่จำกัด",
            bdDaily: "ขีดจำกัดรายวันของครีเอเตอร์ที่เชิญต่อ BD",
            bdDailyHint: "ตัวเลขเดียวใช้กับ BD ทุกคนของผู้ขายนี้ นับเฉพาะแคมเปญที่ BD คนนั้นสร้างเอง ตามวันตามเวลาท้องถิ่นของร้าน เว้นว่างไว้หมายถึงไม่จำกัด",
            bdShopDaily: "ขีดจำกัดรายวันของครีเอเตอร์ที่เชิญต่อ BD ในแต่ละร้าน",
            bdShopDailyHint: "นับแยกตามร้าน เฉพาะแคมเปญที่ BD คนนั้นสร้างในร้านนั้น ตามวันตามเวลาท้องถิ่นของร้าน ใช้ร่วมกับขีดจำกัดด้านบน เว้นว่างไว้หมายถึงไม่จำกัด",
            creatorListDaily: "แคมเปญรายชื่อครีเอเตอร์: ขีดจำกัดรายวันต่อแคมเปญ",
            creatorListDailyHint: "ใช้เฉพาะแคมเปญรายชื่อครีเอเตอร์ (Excel) ที่ BD สร้าง ไม่รวมแคมเปญค้นหาด้วยคำสำคัญ นับต่อแคมเปญต่อวัน เว้นว่างไว้หมายถึงไม่จำกัด",
            creatorListMax: "แคมเปญรายชื่อ Excel ของ BD: จำนวนครีเอเตอร์สูงสุดต่อรายชื่อ",
            creatorListMaxHint: "ใช้เฉพาะแคมเปญรายชื่อครีเอเตอร์ที่ BD สร้าง รายชื่อที่มีครีเอเตอร์ไม่ซ้ำมากกว่านี้จะถูกปฏิเสธตอนอัปโหลด ผู้ดูแลไม่ถูกจำกัดด้วยข้อนี้ เว้นว่างไว้หมายถึงไม่จำกัด (รายชื่อมีได้ไม่เกิน 5,000)",
            creatorListMaxInvalid: "เว้นว่างไว้หากไม่จำกัด หรือกรอกจำนวนเต็ม 1 ถึง 5000",
            unlimited: "ไม่จำกัด",
            invalid: "เว้นว่างไว้เพื่อไม่จำกัด หรือกรอกจำนวนเต็มระหว่าง 1 ถึง 10000",
          },
          exclusions:
            "การตรวจสอบด้วยบัญชีหลัก โดย AI เพียงลำพัง หรือโดยกฎคัดกรองล่วงหน้าอัตโนมัติ จะไม่ทำให้สองกฎแรกทำงาน การปล่อยก่อนถึงกำหนดไม่ขึ้นกับผลการตรวจสอบใดๆ",
          saved: "บันทึกกฎธุรกิจครีเอเตอร์แล้ว",
          saveFailed: "บันทึกกฎธุรกิจครีเอเตอร์ไม่สำเร็จ โปรดลองอีกครั้ง",
        },
      },
    },
  },
} as const;
