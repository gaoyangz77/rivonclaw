import type { SupportedLanguageCode } from "./languages.js";

/**
 * Creator rules page (ADR-139, ADR-140): the Affiliate setting groups a shop may except from the
 * account setting. They join the shared `shopSettings` shell by adding `shopSettings.groups.<id>`
 * (the shell's own wording lives in `shop-setting-translations.ts`). Terms follow the product
 * owner's wording: "account setting" (账号设置), the groups 达人业务提示词, 寄样审核标准,
 * 每日建联上限 and 履约后销量跟进. Each group's `cardHint` is its one-line description.
 */
const en = {
  shopSettings: {
    groups: {
      affiliateAiEnabled: {
        title: "AI Affiliate",
        cardTitle: "AI Affiliate · Account setting",
        cardHint: "When off, the AI no longer handles creator business; creator data keeps syncing and both workbenches stay available. When on, the AI still does not contact protected creators or creators assigned to a human BD.",
        emptyDescription: "There is no account setting yet, so every shop decides on its own whether AI Affiliate is on. Set it once for the whole account, or start from a shop you have already set up: shops with the same switch will follow it automatically, and the rest stay as exceptions.",
        editorLabel: "AI Affiliate",
        turnOff: {
          title: "Turn off AI Affiliate?",
          message: "Once it is off, the AI no longer handles creator business for these shops. Creator data keeps syncing and both workbenches stay available.",
          messageShop: "Once it is off, the AI no longer handles creator business for this shop. Creator data keeps syncing and both workbenches stay available.",
          confirm: "Turn off AI Affiliate",
        },
      },
      affiliateBusinessPrompt: {
        title: "Creator business prompt",
        cardTitle: "Creator business prompt · Account setting",
        cardHint:
          "The rules the AI follows when it talks to creators. Change it here and every shop that follows changes with it.",
        emptyDescription:
          "There is no account setting yet, so every shop keeps its own creator business prompt. Write one for the whole account, or start from a shop you have already tuned: shops with an identical prompt will follow it automatically, and the rest stay as exceptions.",
        editorLabel: "Account creator business prompt",
        shopEditorLabel: "Creator business prompt of this shop",
      },
      affiliateDecisionThresholds: {
        title: "Sample review standard",
        cardTitle: "Sample review standard · Account setting",
        cardHint:
          "Below what expected sales a sample is not recommended. Change it here and every shop that follows changes with it.",
        emptyDescription:
          "There is no account setting yet, so every shop keeps its own standard. Set one for the whole account, or start from a shop you have already tuned: shops with an identical standard will follow it automatically, and the rest stay as exceptions.",
        editorLabel: "Minimum expected sales (units)",
        editorHint:
          "A reference for the AI's judgment when an expected-sales prediction is available. It never approves or rejects a sample by itself. Campaign automation uses only the threshold set on the campaign.",
        editorInvalid: "Enter a number of 0 or more.",
      },
      affiliateDailyOutreachLimit: {
        title: "Daily outreach limit",
        cardTitle: "Daily outreach limit · Account setting",
        cardHint:
          "The most creators each shop may contact on its own per day. Change it here and every shop that follows changes with it.",
        emptyDescription:
          "There is no account setting yet, so every shop keeps its own limit. Set one for the whole account, or start from a shop you have already tuned: shops with an identical limit will follow it automatically, and the rest stay as exceptions.",
        editorLabel: "Daily automatic creator outreach limit",
        editorHint:
          "How many creators a shop may contact automatically per local day. A shop that never set one uses TikTok's standard daily allowance of 10,000; lower it to pace outreach more slowly.",
        editorInvalid: "The daily limit must be a whole number from 1 to 20,000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Post-fulfillment sales follow-up",
        cardTitle: "Post-fulfillment sales follow-up · Account setting",
        cardHint:
          "How long after a creator receives a sample to follow up, and how few orders counts as low. Change it here and every shop that follows changes with it.",
        emptyDescription:
          "There is no account setting yet, so every shop keeps its own follow-up policy. Set one for the whole account, or start from a shop you have already tuned: shops with an identical policy will follow it automatically, and the rest stay as exceptions.",
        editor: {
          enabledLabel: "Enable low-sales Sample follow-up",
          enabledHint:
            "At each configured checkpoint, the AI reviews the exact Sample, its attributed sales snapshot, and the current conversation. An ongoing discussion about that Sample can be resolved without sending another message.",
          thresholdLabel: "Low attributed-order threshold",
          thresholdHint:
            "A Sample is eligible only while its attributed order count is strictly below this whole number. Attribution is not a causal estimate of sales created by the Sample.",
          thresholdInvalid: "The low attributed-order threshold must be a whole number of at least 1.",
          stagesTitle: "Follow-up checkpoints",
          stagesHint:
            "Configure 1–3 whole-day offsets from the latest published content. Checkpoints must increase by at least 3 days; each is valid for 48 hours and the sequence ends within 90 days.",
          stageLabel: "Checkpoint {{index}} (days after latest content)",
          addStage: "Add checkpoint",
          removeStage: "Remove checkpoint {{index}}",
          delayInvalid:
            "Checkpoint days must be whole numbers from 1 to 88, in increasing order with at least 3 days between them.",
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
        cardHint: "关掉后 AI 不再处理达人业务；达人数据照常同步，两个工作台照常可用。开着时，受保护的达人和分配给人工 BD 的达人，AI 也不会联系。",
        emptyDescription: "目前还没有账号设置，每家店铺各自决定 AI 达人开不开。您可以为整个账号设置一次，也可以从已经设好的某家店铺开始：开关相同的店铺会自动改为沿用，其余店铺作为例外保留。",
        editorLabel: "AI 达人",
        turnOff: {
          title: "关闭 AI 达人？",
          message: "关闭后 AI 不再处理这些店铺的达人业务；达人数据照常同步，两个工作台照常可用。",
          messageShop: "关闭后 AI 不再处理这家店铺的达人业务；达人数据照常同步，两个工作台照常可用。",
          confirm: "关闭 AI 达人",
        },
      },
      affiliateBusinessPrompt: {
        title: "达人业务提示词",
        cardTitle: "达人业务提示词 · 账号设置",
        cardHint: "AI 和达人沟通时遵守的规则。改这里，所有沿用的店铺一起变。",
        emptyDescription:
          "目前还没有账号设置，每家店铺都在用自己的达人业务提示词。您可以为整个账号写一份，也可以从已经调好的某家店铺开始：提示词完全相同的店铺会自动改为沿用，其余店铺作为例外保留。",
        editorLabel: "账号达人业务提示词",
        shopEditorLabel: "这家店铺的达人业务提示词",
      },
      affiliateDecisionThresholds: {
        title: "寄样审核标准",
        cardTitle: "寄样审核标准 · 账号设置",
        cardHint: "预期销量低于多少不建议寄样。改这里，所有沿用的店铺一起变。",
        emptyDescription:
          "目前还没有账号设置，每家店铺都在用自己的标准。您可以为整个账号定一个，也可以从已经调好的某家店铺开始：标准完全相同的店铺会自动改为沿用，其余店铺作为例外保留。",
        editorLabel: "最低预期销量（件）",
        editorHint:
          "有可用的预期销量预测时，作为 AI 判断的参考，本身不会自动批准或拒绝样品。推广计划的自动筛选只使用推广计划自己设置的阈值。",
        editorInvalid: "请输入 0 或更大的数字。",
      },
      affiliateDailyOutreachLimit: {
        title: "每日建联上限",
        cardTitle: "每日建联上限 · 账号设置",
        cardHint: "每个店铺每天最多主动联系多少达人。改这里，所有沿用的店铺一起变。",
        emptyDescription:
          "目前还没有账号设置，每家店铺都在用自己的上限。您可以为整个账号定一个，也可以从已经调好的某家店铺开始：上限完全相同的店铺会自动改为沿用，其余店铺作为例外保留。",
        editorLabel: "每日自动联系达人上限",
        editorHint:
          "店铺每个当地日最多自动联系多少位达人。没有设置过的店铺使用 TikTok 标准的每日可触达数量 10,000，可调低以放慢触达节奏。",
        editorInvalid: "每日上限必须是 1–20,000 的整数。",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "履约后销量跟进",
        cardTitle: "履约后销量跟进 · 账号设置",
        cardHint: "达人收到样品后多久跟进、出单少于多少算低。改这里，所有沿用的店铺一起变。",
        emptyDescription:
          "目前还没有账号设置，每家店铺都在用自己的跟进设置。您可以为整个账号定一份，也可以从已经调好的某家店铺开始：设置完全相同的店铺会自动改为沿用，其余店铺作为例外保留。",
        editor: {
          enabledLabel: "启用低出单 Sample 跟进",
          enabledHint:
            "每个检查点到期时，AI 会结合这个 Sample、归因销量 snapshot 和当前完整对话判断；如果正在讨论同一个 Sample，可以不再重复发消息，并正常消耗本次检查点。",
          thresholdLabel: "低出单阈值",
          thresholdHint:
            "仅当 Sample 的归因订单数严格小于该整数时才进入跟进。归因销量不代表寄送样品带来的因果增量。",
          thresholdInvalid: "低出单阈值必须是大于等于 1 的整数。",
          stagesTitle: "跟进检查点",
          stagesHint:
            "设置最近一次发布作品后的 1–3 个整数天数。相邻检查点至少间隔 3 天；每次有效 48 小时，整个序列不超过 90 天。",
          stageLabel: "第 {{index}} 次（最近作品发布后天数）",
          addStage: "添加检查点",
          removeStage: "移除第 {{index}} 个检查点",
          delayInvalid: "检查点必须是 1–88 的整数，并按递增顺序配置，且相邻至少间隔 3 天。",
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
        cardHint: "Wenn aus, bearbeitet die KI das Creator-Geschäft nicht mehr; die Creator-Daten werden weiter synchronisiert und beide Arbeitsbereiche bleiben verfügbar. Wenn an, kontaktiert die KI geschützte Creator und Creator, die einem menschlichen BD zugewiesen sind, trotzdem nicht.",
        emptyDescription: "Es gibt noch keine Kontoeinstellung, daher entscheidet jeder Shop selbst, ob die KI für Creator an ist. Legen Sie sie einmal für das ganze Konto fest oder starten Sie mit einem bereits eingerichteten Shop: Shops mit gleichem Schalter folgen ihr automatisch, die übrigen bleiben Ausnahmen.",
        editorLabel: "KI für Creator",
        turnOff: {
          title: "KI für Creator ausschalten?",
          message: "Danach bearbeitet die KI das Creator-Geschäft dieser Shops nicht mehr. Die Creator-Daten werden weiter synchronisiert und beide Arbeitsbereiche bleiben verfügbar.",
          messageShop: "Danach bearbeitet die KI das Creator-Geschäft dieses Shops nicht mehr. Die Creator-Daten werden weiter synchronisiert und beide Arbeitsbereiche bleiben verfügbar.",
          confirm: "KI für Creator ausschalten",
        },
      },
      affiliateBusinessPrompt: {
        title: "Creator-Geschäftsprompt",
        cardTitle: "Creator-Geschäftsprompt · Kontoeinstellung",
        cardHint:
          "Die Regeln, nach denen die KI mit Creatorn spricht. Ändern Sie sie hier, ändern sich alle folgenden Shops mit.",
        emptyDescription:
          "Es gibt noch keine Kontoeinstellung, daher behält jeder Shop seinen eigenen Creator-Geschäftsprompt. Schreiben Sie einen für das ganze Konto oder starten Sie mit einem Shop, den Sie bereits optimiert haben: Shops mit identischem Prompt folgen ihm automatisch, die übrigen bleiben Ausnahmen.",
        editorLabel: "Creator-Geschäftsprompt des Kontos",
        shopEditorLabel: "Creator-Geschäftsprompt dieses Shops",
      },
      affiliateDecisionThresholds: {
        title: "Kriterium für Sample-Prüfung",
        cardTitle: "Kriterium für Sample-Prüfung · Kontoeinstellung",
        cardHint:
          "Unter welchen erwarteten Verkäufen ein Sample nicht empfohlen wird. Ändern Sie es hier, ändern sich alle folgenden Shops mit.",
        emptyDescription:
          "Es gibt noch keine Kontoeinstellung, daher behält jeder Shop sein eigenes Kriterium. Legen Sie eines für das ganze Konto fest oder starten Sie mit einem Shop, den Sie bereits optimiert haben: Shops mit identischem Kriterium folgen ihm automatisch, die übrigen bleiben Ausnahmen.",
        editorLabel: "Mindestens erwartete Verkäufe (Einheiten)",
        editorHint:
          "Referenz für die Entscheidung der KI, wenn eine Expected-Sales-Prognose verfügbar ist. Sie genehmigt oder lehnt Samples nie von selbst ab. Campaign-Automatisierung nutzt nur den in der Campaign festgelegten Schwellenwert.",
        editorInvalid: "Geben Sie eine Zahl von 0 oder mehr ein.",
      },
      affiliateDailyOutreachLimit: {
        title: "Tägliches Kontaktlimit",
        cardTitle: "Tägliches Kontaktlimit · Kontoeinstellung",
        cardHint:
          "Wie viele Creator jeder Shop pro Tag selbst anschreiben darf. Ändern Sie es hier, ändern sich alle folgenden Shops mit.",
        emptyDescription:
          "Es gibt noch keine Kontoeinstellung, daher behält jeder Shop sein eigenes Limit. Legen Sie eines für das ganze Konto fest oder starten Sie mit einem Shop, den Sie bereits optimiert haben: Shops mit identischem Limit folgen ihm automatisch, die übrigen bleiben Ausnahmen.",
        editorLabel: "Tägliches automatisches Creator-Kontaktlimit",
        editorHint:
          "Wie viele Creator ein Shop pro lokalem Tag automatisch kontaktieren darf. Ein Shop ohne eigenen Wert nutzt TikToks übliches Tageskontingent von 10.000; senken Sie den Wert, um langsamer zu kontaktieren.",
        editorInvalid: "Das tägliche Limit muss eine ganze Zahl von 1 bis 20.000 sein.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Verkaufsnachverfolgung nach Erfüllung",
        cardTitle: "Verkaufsnachverfolgung nach Erfüllung · Kontoeinstellung",
        cardHint:
          "Wann nach Erhalt eines Samples nachgefasst wird und wie wenige Bestellungen als niedrig gelten. Ändern Sie es hier, ändern sich alle folgenden Shops mit.",
        emptyDescription:
          "Es gibt noch keine Kontoeinstellung, daher behält jeder Shop seine eigene Nachverfolgung. Legen Sie eine für das ganze Konto fest oder starten Sie mit einem Shop, den Sie bereits optimiert haben: Shops mit identischer Einstellung folgen ihr automatisch, die übrigen bleiben Ausnahmen.",
        editor: {
          enabledLabel: "Nachverfolgung für Samples mit wenigen Verkäufen aktivieren",
          enabledHint:
            "An jedem Prüfpunkt bewertet die KI das konkrete Sample, den Snapshot der zugeordneten Verkäufe und den aktuellen Dialog. Ein laufendes Gespräch zum selben Sample kann ohne weitere Nachricht abgeschlossen werden.",
          thresholdLabel: "Schwellenwert für wenige zugeordnete Bestellungen",
          thresholdHint:
            "Ein Sample ist nur berechtigt, solange seine zugeordnete Bestellzahl strikt unter dieser ganzen Zahl liegt. Attribution ist keine kausale Verkaufsschätzung.",
          thresholdInvalid: "Der Schwellenwert muss eine ganze Zahl von mindestens 1 sein.",
          stagesTitle: "Nachverfolgungsprüfpunkte",
          stagesHint:
            "Konfigurieren Sie 1–3 Tagesabstände ab dem neuesten veröffentlichten Inhalt. Zwischen Prüfpunkten müssen mindestens 3 Tage liegen; jeder gilt 48 Stunden und die Folge endet innerhalb von 90 Tagen.",
          stageLabel: "Prüfpunkt {{index}} (Tage nach dem neuesten Inhalt)",
          addStage: "Prüfpunkt hinzufügen",
          removeStage: "Prüfpunkt {{index}} entfernen",
          delayInvalid:
            "Prüfpunkttage müssen ganze Zahlen von 1 bis 88 sein, aufsteigend mit mindestens 3 Tagen Abstand.",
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
        cardHint: "Cuando está desactivada, la IA deja de gestionar el negocio con creators; los datos de creators se siguen sincronizando y los dos espacios de trabajo siguen disponibles. Cuando está activada, la IA tampoco contacta con creators protegidos ni con los asignados a un BD humano.",
        emptyDescription: "Todavía no hay configuración de la cuenta, así que cada tienda decide por su cuenta si la IA de creators está activada. Defínela una vez para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con el mismo interruptor la seguirán automáticamente y el resto quedarán como excepciones.",
        editorLabel: "IA de creators",
        turnOff: {
          title: "¿Desactivar la IA de creators?",
          message: "Una vez desactivada, la IA deja de gestionar el negocio con creators de estas tiendas. Los datos de creators se siguen sincronizando y los dos espacios de trabajo siguen disponibles.",
          messageShop: "Una vez desactivada, la IA deja de gestionar el negocio con creators de esta tienda. Los datos de creators se siguen sincronizando y los dos espacios de trabajo siguen disponibles.",
          confirm: "Desactivar la IA de creators",
        },
      },
      affiliateBusinessPrompt: {
        title: "Prompt de negocio para creators",
        cardTitle: "Prompt de negocio para creators · Configuración de la cuenta",
        cardHint:
          "Las reglas que sigue la IA cuando habla con los creators. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        emptyDescription:
          "Todavía no hay configuración de la cuenta, así que cada tienda conserva su propio prompt de negocio para creators. Escribe uno para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con un prompt idéntico lo seguirán automáticamente y el resto quedarán como excepciones.",
        editorLabel: "Prompt de negocio para creators de la cuenta",
        shopEditorLabel: "Prompt de negocio para creators de esta tienda",
      },
      affiliateDecisionThresholds: {
        title: "Criterio de revisión de Samples",
        cardTitle: "Criterio de revisión de Samples · Configuración de la cuenta",
        cardHint:
          "Por debajo de qué ventas esperadas no se recomienda enviar un Sample. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        emptyDescription:
          "Todavía no hay configuración de la cuenta, así que cada tienda conserva su propio criterio. Define uno para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con un criterio idéntico lo seguirán automáticamente y el resto quedarán como excepciones.",
        editorLabel: "Ventas esperadas mínimas (unidades)",
        editorHint:
          "Referencia para el criterio de la IA cuando existe una predicción de ventas esperadas. Nunca aprueba ni rechaza un Sample por sí sola. La automatización de campañas usa solo el umbral configurado en la propia campaña.",
        editorInvalid: "Introduce un número igual o mayor que 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Límite diario de contactos",
        cardTitle: "Límite diario de contactos · Configuración de la cuenta",
        cardHint:
          "Cuántos creators puede contactar cada tienda por su cuenta al día. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        emptyDescription:
          "Todavía no hay configuración de la cuenta, así que cada tienda conserva su propio límite. Define uno para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con un límite idéntico lo seguirán automáticamente y el resto quedarán como excepciones.",
        editorLabel: "Límite diario de contacto automático de creators",
        editorHint:
          "Cuántos creators puede contactar automáticamente una tienda por día local. Una tienda sin valor propio usa el límite diario estándar de TikTok de 10.000; redúcelo para contactar más despacio.",
        editorInvalid: "El límite diario debe ser un entero entre 1 y 20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Seguimiento de ventas tras el cumplimiento",
        cardTitle: "Seguimiento de ventas tras el cumplimiento · Configuración de la cuenta",
        cardHint:
          "Cuánto tiempo después de que el creator reciba el Sample se hace el seguimiento y cuántos pedidos se consideran pocos. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        emptyDescription:
          "Todavía no hay configuración de la cuenta, así que cada tienda conserva su propio seguimiento. Define uno para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con una configuración idéntica la seguirán automáticamente y el resto quedarán como excepciones.",
        editor: {
          enabledLabel: "Activar seguimiento de Samples con pocas ventas",
          enabledHint:
            "En cada punto, la IA revisa el Sample exacto, su snapshot de ventas atribuidas y la conversación actual. Una conversación en curso sobre el mismo Sample puede cerrarse sin enviar otro mensaje.",
          thresholdLabel: "Umbral de pocos pedidos atribuidos",
          thresholdHint:
            "Un Sample solo es elegible mientras sus pedidos atribuidos sean estrictamente menores que este entero. La atribución no estima causalmente las ventas del Sample.",
          thresholdInvalid: "El umbral debe ser un entero de al menos 1.",
          stagesTitle: "Puntos de seguimiento",
          stagesHint:
            "Configura 1–3 días desde el contenido publicado más reciente. Deben separarse al menos 3 días; cada punto dura 48 horas y la secuencia termina en 90 días.",
          stageLabel: "Punto {{index}} (días tras el contenido más reciente)",
          addStage: "Añadir punto",
          removeStage: "Eliminar punto {{index}}",
          delayInvalid: "Los días deben ser enteros de 1 a 88, crecientes y separados al menos 3 días.",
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
        cardHint: "Lorsqu'elle est désactivée, l'IA ne gère plus les affaires avec les créateurs ; les données des créateurs continuent d'être synchronisées et les deux espaces de travail restent disponibles. Lorsqu'elle est activée, l'IA ne contacte toujours pas les créateurs protégés ni ceux attribués à un BD humain.",
        emptyDescription: "Il n'y a pas encore de paramètre du compte : chaque boutique décide seule si l'IA créateurs est activée. Définissez-le une fois pour tout le compte, ou partez d'une boutique déjà réglée : les boutiques au même interrupteur le suivront automatiquement, les autres resteront des exceptions.",
        editorLabel: "IA créateurs",
        turnOff: {
          title: "Désactiver l'IA créateurs ?",
          message: "Une fois désactivée, l'IA ne gère plus les affaires avec les créateurs de ces boutiques. Les données des créateurs continuent d'être synchronisées et les deux espaces de travail restent disponibles.",
          messageShop: "Une fois désactivée, l'IA ne gère plus les affaires avec les créateurs de cette boutique. Les données des créateurs continuent d'être synchronisées et les deux espaces de travail restent disponibles.",
          confirm: "Désactiver l'IA créateurs",
        },
      },
      affiliateBusinessPrompt: {
        title: "Prompt métier créateurs",
        cardTitle: "Prompt métier créateurs · Paramètre du compte",
        cardHint:
          "Les règles que l'IA suit quand elle parle aux créateurs. Modifiez-les ici et toutes les boutiques qui les suivent changent avec elles.",
        emptyDescription:
          "Il n'y a pas encore de paramètre du compte : chaque boutique garde son propre prompt métier créateurs. Rédigez-en un pour tout le compte, ou partez d'une boutique déjà bien réglée : les boutiques au prompt identique le suivront automatiquement, les autres resteront des exceptions.",
        editorLabel: "Prompt métier créateurs du compte",
        shopEditorLabel: "Prompt métier créateurs de cette boutique",
      },
      affiliateDecisionThresholds: {
        title: "Critère de validation des Samples",
        cardTitle: "Critère de validation des Samples · Paramètre du compte",
        cardHint:
          "En dessous de quelles ventes attendues un Sample n'est pas recommandé. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        emptyDescription:
          "Il n'y a pas encore de paramètre du compte : chaque boutique garde son propre critère. Définissez-en un pour tout le compte, ou partez d'une boutique déjà bien réglée : les boutiques au critère identique le suivront automatiquement, les autres resteront des exceptions.",
        editorLabel: "Ventes attendues minimales (unités)",
        editorHint:
          "Référence pour le jugement de l'IA lorsqu'une prévision de ventes est disponible. Elle n'approuve ni ne refuse jamais un Sample à elle seule. L'automatisation Campaign utilise uniquement le seuil défini sur la Campaign.",
        editorInvalid: "Saisissez un nombre supérieur ou égal à 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Limite quotidienne de contacts",
        cardTitle: "Limite quotidienne de contacts · Paramètre du compte",
        cardHint:
          "Le nombre maximal de créateurs que chaque boutique peut contacter d'elle-même par jour. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        emptyDescription:
          "Il n'y a pas encore de paramètre du compte : chaque boutique garde sa propre limite. Définissez-en une pour tout le compte, ou partez d'une boutique déjà bien réglée : les boutiques à la limite identique la suivront automatiquement, les autres resteront des exceptions.",
        editorLabel: "Limite quotidienne de contacts automatiques de créateurs",
        editorHint:
          "Nombre de créateurs qu'une boutique peut contacter automatiquement par jour local. Une boutique sans valeur propre utilise le quota quotidien standard de TikTok, soit 10 000 ; abaissez-le pour ralentir la prise de contact.",
        editorInvalid: "La limite quotidienne doit être un entier compris entre 1 et 20 000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Suivi des ventes après réalisation",
        cardTitle: "Suivi des ventes après réalisation · Paramètre du compte",
        cardHint:
          "Combien de temps après la réception du Sample relancer, et à partir de combien de commandes les ventes sont jugées faibles. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        emptyDescription:
          "Il n'y a pas encore de paramètre du compte : chaque boutique garde son propre suivi. Définissez-en un pour tout le compte, ou partez d'une boutique déjà bien réglée : les boutiques au réglage identique le suivront automatiquement, les autres resteront des exceptions.",
        editor: {
          enabledLabel: "Activer le suivi des Samples à faibles ventes",
          enabledHint:
            "À chaque échéance, l'IA examine le Sample concerné, son snapshot de ventes attribuées et la conversation actuelle. Une discussion en cours sur le même Sample peut être clôturée sans nouveau message.",
          thresholdLabel: "Seuil de commandes attribuées faibles",
          thresholdHint:
            "Un Sample est éligible uniquement si ses commandes attribuées sont strictement inférieures à cet entier. L'attribution n'est pas une estimation causale des ventes.",
          thresholdInvalid: "Le seuil doit être un entier supérieur ou égal à 1.",
          stagesTitle: "Échéances de suivi",
          stagesHint:
            "Configurez 1 à 3 décalages en jours depuis le dernier contenu publié. Ils doivent être espacés d'au moins 3 jours ; chacun reste valable 48 heures et la séquence se termine sous 90 jours.",
          stageLabel: "Échéance {{index}} (jours après le dernier contenu)",
          addStage: "Ajouter une échéance",
          removeStage: "Supprimer l'échéance {{index}}",
          delayInvalid: "Les jours doivent être des entiers de 1 à 88, croissants et espacés d'au moins 3 jours.",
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
        cardHint: "Saat nonaktif, AI tidak lagi menangani bisnis kreator; data kreator tetap disinkronkan dan kedua ruang kerja tetap tersedia. Saat aktif, AI tetap tidak menghubungi kreator yang dilindungi maupun kreator yang ditugaskan ke BD manusia.",
        emptyDescription: "Belum ada pengaturan akun, jadi setiap toko menentukan sendiri apakah AI kreator aktif. Atur sekali untuk seluruh akun, atau mulai dari toko yang sudah Anda atur: toko dengan sakelar yang sama akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editorLabel: "AI kreator",
        turnOff: {
          title: "Nonaktifkan AI kreator?",
          message: "Setelah dinonaktifkan, AI tidak lagi menangani bisnis kreator untuk toko-toko ini. Data kreator tetap disinkronkan dan kedua ruang kerja tetap tersedia.",
          messageShop: "Setelah dinonaktifkan, AI tidak lagi menangani bisnis kreator untuk toko ini. Data kreator tetap disinkronkan dan kedua ruang kerja tetap tersedia.",
          confirm: "Nonaktifkan AI kreator",
        },
      },
      affiliateBusinessPrompt: {
        title: "Prompt bisnis kreator",
        cardTitle: "Prompt bisnis kreator · Pengaturan akun",
        cardHint:
          "Aturan yang diikuti AI saat berbicara dengan kreator. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        emptyDescription:
          "Belum ada pengaturan akun, jadi setiap toko memakai prompt bisnis kreatornya sendiri. Tulis satu untuk seluruh akun, atau mulai dari toko yang sudah Anda sempurnakan: toko dengan prompt yang sama persis akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editorLabel: "Prompt bisnis kreator akun",
        shopEditorLabel: "Prompt bisnis kreator toko ini",
      },
      affiliateDecisionThresholds: {
        title: "Standar peninjauan Sample",
        cardTitle: "Standar peninjauan Sample · Pengaturan akun",
        cardHint:
          "Di bawah berapa penjualan yang diharapkan, Sample tidak disarankan dikirim. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        emptyDescription:
          "Belum ada pengaturan akun, jadi setiap toko memakai standarnya sendiri. Tetapkan satu untuk seluruh akun, atau mulai dari toko yang sudah Anda sempurnakan: toko dengan standar yang sama persis akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editorLabel: "Penjualan minimum yang diharapkan (unit)",
        editorHint:
          "Referensi untuk pertimbangan AI saat prediksi penjualan yang diharapkan tersedia. Nilai ini tidak pernah menyetujui atau menolak Sample dengan sendirinya. Otomatisasi Campaign hanya memakai ambang yang diatur pada Campaign itu sendiri.",
        editorInvalid: "Masukkan angka 0 atau lebih.",
      },
      affiliateDailyOutreachLimit: {
        title: "Batas kontak harian",
        cardTitle: "Batas kontak harian · Pengaturan akun",
        cardHint:
          "Jumlah maksimum kreator yang boleh dihubungi sendiri oleh setiap toko per hari. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        emptyDescription:
          "Belum ada pengaturan akun, jadi setiap toko memakai batasnya sendiri. Tetapkan satu untuk seluruh akun, atau mulai dari toko yang sudah Anda sempurnakan: toko dengan batas yang sama persis akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editorLabel: "Batas harian kontak kreator otomatis",
        editorHint:
          "Berapa banyak kreator yang boleh dihubungi otomatis oleh sebuah toko per hari lokal. Toko yang belum pernah menetapkannya memakai jatah harian standar TikTok sebesar 10.000; turunkan untuk memperlambat penjangkauan.",
        editorInvalid: "Batas harian harus berupa bilangan bulat 1–20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Tindak lanjut penjualan setelah pemenuhan",
        cardTitle: "Tindak lanjut penjualan setelah pemenuhan · Pengaturan akun",
        cardHint:
          "Berapa lama setelah kreator menerima Sample untuk menindaklanjuti, dan berapa pesanan yang dianggap rendah. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        emptyDescription:
          "Belum ada pengaturan akun, jadi setiap toko memakai tindak lanjutnya sendiri. Tetapkan satu untuk seluruh akun, atau mulai dari toko yang sudah Anda sempurnakan: toko dengan pengaturan yang sama persis akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editor: {
          enabledLabel: "Aktifkan tindak lanjut Sample dengan penjualan rendah",
          enabledHint:
            "Pada setiap checkpoint, AI meninjau Sample yang tepat, snapshot penjualan teratribusi, dan percakapan saat ini. Topik aktif untuk Sample yang sama dapat diselesaikan tanpa pesan tambahan.",
          thresholdLabel: "Ambang pesanan teratribusi rendah",
          thresholdHint:
            "Sample hanya memenuhi syarat saat jumlah pesanan teratribusi benar-benar di bawah bilangan bulat ini. Atribusi bukan estimasi penjualan kausal.",
          thresholdInvalid: "Ambang harus berupa bilangan bulat minimal 1.",
          stagesTitle: "Checkpoint tindak lanjut",
          stagesHint:
            "Atur 1–3 jarak hari dari konten terbaru. Jarak antar-checkpoint minimal 3 hari; masing-masing berlaku 48 jam dan rangkaian berakhir dalam 90 hari.",
          stageLabel: "Checkpoint {{index}} (hari setelah konten terbaru)",
          addStage: "Tambah checkpoint",
          removeStage: "Hapus checkpoint {{index}}",
          delayInvalid: "Hari checkpoint harus berupa bilangan bulat 1–88, meningkat, dengan jarak minimal 3 hari.",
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
        cardHint: "Quando è disattivata, l'IA non gestisce più l'attività con i creator; i dati dei creator continuano a sincronizzarsi e i due spazi di lavoro restano disponibili. Quando è attiva, l'IA non contatta comunque i creator protetti né quelli assegnati a un BD umano.",
        emptyDescription: "Non c'è ancora un'impostazione dell'account, quindi ogni negozio decide da sé se l'IA per i creator è attiva. Impostala una volta per l'intero account oppure parti da un negozio che hai già configurato: i negozi con lo stesso interruttore la seguiranno automaticamente e gli altri resteranno eccezioni.",
        editorLabel: "IA per i creator",
        turnOff: {
          title: "Disattivare l'IA per i creator?",
          message: "Una volta disattivata, l'IA non gestisce più l'attività con i creator di questi negozi. I dati dei creator continuano a sincronizzarsi e i due spazi di lavoro restano disponibili.",
          messageShop: "Una volta disattivata, l'IA non gestisce più l'attività con i creator di questo negozio. I dati dei creator continuano a sincronizzarsi e i due spazi di lavoro restano disponibili.",
          confirm: "Disattiva l'IA per i creator",
        },
      },
      affiliateBusinessPrompt: {
        title: "Prompt aziendale per i creator",
        cardTitle: "Prompt aziendale per i creator · Impostazione dell'account",
        cardHint:
          "Le regole che l'IA segue quando parla con i creator. Modificale qui e cambiano tutti i negozi che le seguono.",
        emptyDescription:
          "Non c'è ancora un'impostazione dell'account, quindi ogni negozio mantiene il proprio prompt aziendale per i creator. Scrivine uno per l'intero account oppure parti da un negozio che hai già messo a punto: i negozi con un prompt identico lo seguiranno automaticamente e gli altri resteranno eccezioni.",
        editorLabel: "Prompt aziendale per i creator dell'account",
        shopEditorLabel: "Prompt aziendale per i creator di questo negozio",
      },
      affiliateDecisionThresholds: {
        title: "Criterio di revisione dei Sample",
        cardTitle: "Criterio di revisione dei Sample · Impostazione dell'account",
        cardHint:
          "Sotto quali vendite attese un Sample non è consigliato. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        emptyDescription:
          "Non c'è ancora un'impostazione dell'account, quindi ogni negozio mantiene il proprio criterio. Definiscine uno per l'intero account oppure parti da un negozio che hai già messo a punto: i negozi con un criterio identico lo seguiranno automaticamente e gli altri resteranno eccezioni.",
        editorLabel: "Vendite attese minime (unità)",
        editorHint:
          "Riferimento per il giudizio dell'IA quando è disponibile una previsione di vendite. Non approva né rifiuta mai un Sample da sola. L'automazione Campaign usa solo la soglia impostata sulla Campaign stessa.",
        editorInvalid: "Inserisci un numero maggiore o uguale a 0.",
      },
      affiliateDailyOutreachLimit: {
        title: "Limite giornaliero di contatti",
        cardTitle: "Limite giornaliero di contatti · Impostazione dell'account",
        cardHint:
          "Quanti creator ogni negozio può contattare da solo al giorno. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        emptyDescription:
          "Non c'è ancora un'impostazione dell'account, quindi ogni negozio mantiene il proprio limite. Definiscine uno per l'intero account oppure parti da un negozio che hai già messo a punto: i negozi con un limite identico lo seguiranno automaticamente e gli altri resteranno eccezioni.",
        editorLabel: "Limite giornaliero di contatti automatici dei creator",
        editorHint:
          "Quanti creator un negozio può contattare automaticamente per giorno locale. Un negozio senza un valore proprio usa il limite giornaliero standard di TikTok di 10.000; abbassalo per rallentare i contatti.",
        editorInvalid: "Il limite giornaliero deve essere un intero tra 1 e 20.000.",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "Follow-up vendite dopo l'adempimento",
        cardTitle: "Follow-up vendite dopo l'adempimento · Impostazione dell'account",
        cardHint:
          "Dopo quanto tempo dalla ricezione del Sample fare il follow-up e quanti ordini contano come pochi. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        emptyDescription:
          "Non c'è ancora un'impostazione dell'account, quindi ogni negozio mantiene il proprio follow-up. Definiscine uno per l'intero account oppure parti da un negozio che hai già messo a punto: i negozi con un'impostazione identica la seguiranno automaticamente e gli altri resteranno eccezioni.",
        editor: {
          enabledLabel: "Attiva il follow-up per Sample con poche vendite",
          enabledHint:
            "A ogni checkpoint, l'IA esamina il Sample specifico, lo snapshot delle vendite attribuite e la conversazione corrente. Una discussione attiva sullo stesso Sample può essere chiusa senza un altro messaggio.",
          thresholdLabel: "Soglia di ordini attribuiti bassi",
          thresholdHint:
            "Un Sample è idoneo solo se gli ordini attribuiti sono strettamente inferiori a questo numero intero. L'attribuzione non è una stima causale delle vendite.",
          thresholdInvalid: "La soglia deve essere un intero di almeno 1.",
          stagesTitle: "Checkpoint di follow-up",
          stagesHint:
            "Configura 1–3 intervalli in giorni dall'ultimo contenuto pubblicato. Devono distare almeno 3 giorni; ciascuno vale 48 ore e la sequenza termina entro 90 giorni.",
          stageLabel: "Checkpoint {{index}} (giorni dopo l'ultimo contenuto)",
          addStage: "Aggiungi checkpoint",
          removeStage: "Rimuovi checkpoint {{index}}",
          delayInvalid: "I giorni devono essere interi da 1 a 88, crescenti e distanti almeno 3 giorni.",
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
        cardHint: "เมื่อปิด AI จะไม่จัดการงานครีเอเตอร์อีก ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติและพื้นที่ทำงานทั้งสองยังใช้งานได้ เมื่อเปิด AI ก็ยังไม่ติดต่อครีเอเตอร์ที่ได้รับการป้องกันและครีเอเตอร์ที่มอบหมายให้ BD ที่เป็นคน",
        emptyDescription: "ยังไม่มีการตั้งค่าบัญชี ร้านค้าแต่ละร้านจึงตัดสินใจเองว่าจะเปิด AI ครีเอเตอร์หรือไม่ คุณตั้งค่าครั้งเดียวสำหรับทั้งบัญชี หรือเริ่มจากร้านที่ตั้งค่าไว้แล้วก็ได้ ร้านที่มีสวิตช์เหมือนกันจะใช้ตามโดยอัตโนมัติ ส่วนร้านอื่นยังเป็นข้อยกเว้น",
        editorLabel: "AI ครีเอเตอร์",
        turnOff: {
          title: "ปิด AI ครีเอเตอร์?",
          message: "เมื่อปิดแล้ว AI จะไม่จัดการงานครีเอเตอร์ของร้านเหล่านี้ ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติและพื้นที่ทำงานทั้งสองยังใช้งานได้",
          messageShop: "เมื่อปิดแล้ว AI จะไม่จัดการงานครีเอเตอร์ของร้านนี้ ข้อมูลครีเอเตอร์ยังซิงก์ตามปกติและพื้นที่ทำงานทั้งสองยังใช้งานได้",
          confirm: "ปิด AI ครีเอเตอร์",
        },
      },
      affiliateBusinessPrompt: {
        title: "พรอมต์ธุรกิจสำหรับครีเอเตอร์",
        cardTitle: "พรอมต์ธุรกิจสำหรับครีเอเตอร์ · การตั้งค่าบัญชี",
        cardHint: "กฎที่ AI ปฏิบัติตามเมื่อสื่อสารกับครีเอเตอร์ แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        emptyDescription:
          "ยังไม่มีการตั้งค่าบัญชี ทุกร้านค้าจึงใช้พรอมต์ธุรกิจสำหรับครีเอเตอร์ของตัวเอง คุณเขียนหนึ่งชุดสำหรับทั้งบัญชี หรือเริ่มจากร้านที่ปรับไว้ดีแล้วก็ได้ ร้านที่มีพรอมต์เหมือนกันทุกตัวอักษรจะใช้ตามโดยอัตโนมัติ ส่วนร้านอื่นยังเป็นข้อยกเว้น",
        editorLabel: "พรอมต์ธุรกิจสำหรับครีเอเตอร์ของบัญชี",
        shopEditorLabel: "พรอมต์ธุรกิจสำหรับครีเอเตอร์ของร้านนี้",
      },
      affiliateDecisionThresholds: {
        title: "เกณฑ์ตรวจสอบการส่งตัวอย่าง",
        cardTitle: "เกณฑ์ตรวจสอบการส่งตัวอย่าง · การตั้งค่าบัญชี",
        cardHint: "ยอดขายที่คาดการณ์ต่ำกว่าเท่าไรจึงไม่แนะนำให้ส่งตัวอย่าง แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        emptyDescription:
          "ยังไม่มีการตั้งค่าบัญชี ทุกร้านค้าจึงใช้เกณฑ์ของตัวเอง คุณกำหนดหนึ่งเกณฑ์สำหรับทั้งบัญชี หรือเริ่มจากร้านที่ปรับไว้ดีแล้วก็ได้ ร้านที่มีเกณฑ์เหมือนกันทุกประการจะใช้ตามโดยอัตโนมัติ ส่วนร้านอื่นยังเป็นข้อยกเว้น",
        editorLabel: "ยอดขายที่คาดการณ์ขั้นต่ำ (หน่วย)",
        editorHint:
          "ค่าอ้างอิงสำหรับการตัดสินใจของ AI เมื่อมีการคาดการณ์ยอดขาย ค่านี้จะไม่อนุมัติหรือปฏิเสธตัวอย่างด้วยตัวเอง ระบบอัตโนมัติของ Campaign ใช้เฉพาะเกณฑ์ที่ตั้งไว้ใน Campaign นั้น",
        editorInvalid: "โปรดกรอกตัวเลขที่ตั้งแต่ 0 ขึ้นไป",
      },
      affiliateDailyOutreachLimit: {
        title: "ขีดจำกัดการติดต่อรายวัน",
        cardTitle: "ขีดจำกัดการติดต่อรายวัน · การตั้งค่าบัญชี",
        cardHint: "แต่ละร้านค้าติดต่อครีเอเตอร์เองได้สูงสุดกี่คนต่อวัน แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        emptyDescription:
          "ยังไม่มีการตั้งค่าบัญชี ทุกร้านค้าจึงใช้ขีดจำกัดของตัวเอง คุณกำหนดหนึ่งค่าสำหรับทั้งบัญชี หรือเริ่มจากร้านที่ปรับไว้ดีแล้วก็ได้ ร้านที่มีขีดจำกัดเหมือนกันทุกประการจะใช้ตามโดยอัตโนมัติ ส่วนร้านอื่นยังเป็นข้อยกเว้น",
        editorLabel: "จำนวนครีเอเตอร์สูงสุดที่ติดต่ออัตโนมัติต่อวัน",
        editorHint:
          "จำนวนครีเอเตอร์ที่ร้านค้าติดต่ออัตโนมัติได้ต่อวันตามเวลาท้องถิ่น ร้านที่ไม่เคยตั้งค่าจะใช้โควตารายวันมาตรฐานของ TikTok ที่ 10,000 ลดค่าลงเพื่อให้ติดต่อช้าลงได้",
        editorInvalid: "ขีดจำกัดรายวันต้องเป็นจำนวนเต็มระหว่าง 1–20,000",
      },
      affiliateSamplePerformanceFollowUp: {
        title: "ติดตามยอดขายหลังส่งมอบงาน",
        cardTitle: "ติดตามยอดขายหลังส่งมอบงาน · การตั้งค่าบัญชี",
        cardHint:
          "ติดตามหลังครีเอเตอร์ได้รับตัวอย่างนานเท่าไร และคำสั่งซื้อน้อยกว่าเท่าไรถือว่าต่ำ แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        emptyDescription:
          "ยังไม่มีการตั้งค่าบัญชี ทุกร้านค้าจึงใช้การติดตามของตัวเอง คุณกำหนดหนึ่งชุดสำหรับทั้งบัญชี หรือเริ่มจากร้านที่ปรับไว้ดีแล้วก็ได้ ร้านที่มีการตั้งค่าเหมือนกันทุกประการจะใช้ตามโดยอัตโนมัติ ส่วนร้านอื่นยังเป็นข้อยกเว้น",
        editor: {
          enabledLabel: "เปิดการติดตาม Sample ที่มียอดขายต่ำ",
          enabledHint:
            "ในแต่ละจุดตรวจ AI จะตรวจ Sample ที่เกี่ยวข้อง snapshot ยอดขายที่ระบุแหล่งที่มา และบทสนทนาปัจจุบัน หากกำลังคุยเรื่อง Sample เดียวกันอยู่ สามารถจบจุดตรวจได้โดยไม่ส่งข้อความเพิ่ม",
          thresholdLabel: "เกณฑ์คำสั่งซื้อที่ระบุแหล่งที่มาต่ำ",
          thresholdHint:
            "Sample เข้าเกณฑ์เฉพาะเมื่อจำนวนคำสั่งซื้อที่ระบุแหล่งที่มาต่ำกว่าจำนวนเต็มนี้อย่างเคร่งครัด การระบุแหล่งที่มาไม่ใช่การประเมินยอดขายเชิงเหตุผล",
          thresholdInvalid: "เกณฑ์ต้องเป็นจำนวนเต็มอย่างน้อย 1",
          stagesTitle: "จุดตรวจการติดตาม",
          stagesHint:
            "ตั้งค่า 1–3 ช่วงวันหลังเนื้อหาล่าสุด แต่ละจุดห่างกันอย่างน้อย 3 วัน มีผล 48 ชั่วโมง และลำดับสิ้นสุดภายใน 90 วัน",
          stageLabel: "จุดตรวจ {{index}} (วันหลังเนื้อหาล่าสุด)",
          addStage: "เพิ่มจุดตรวจ",
          removeStage: "ลบจุดตรวจ {{index}}",
          delayInvalid: "วันของจุดตรวจต้องเป็นจำนวนเต็ม 1–88 เรียงจากน้อยไปมาก และห่างกันอย่างน้อย 3 วัน",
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
