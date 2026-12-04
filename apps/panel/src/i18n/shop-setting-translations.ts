import type { SupportedLanguageCode } from "./languages.js";

/**
 * Customer Service rules page (ADR-139, ADR-140): the account setting of each setting group and
 * the shops that differ. Terms follow the product owner's wording: "account setting" (账号设置),
 * "exception" (例外), the three modes follow / add to the account setting / use its own, and the
 * "business prompt" (业务提示词). Counts are stated as "label: {{count}}" so no language needs
 * plural forms.
 */
const en = {
  nav: { customerServiceRules: "Customer Service rules" },
  shopSettings: {
    pageTitle: "Customer Service rules",
    pageDescription: "Tell the AI how to do the job. Set one rule for the whole account, then change only the shops that differ.",
    loading: "Loading the account settings…",
    loadFailed: "Could not load the account settings.",
    retry: "Try again",
    groupList: {
      title: "Settings",
      withAccount: "Account setting · Following: {{following}} · Exceptions: {{exceptions}}",
      withoutAccount: "No account setting yet, shops use their own",
    },
    groups: {
      csBusinessPrompt: {
        title: "Business prompt",
        cardTitle: "Business prompt · Account setting",
        cardHint: "The rules and wording the AI follows when it replies to buyers. Change it here and every shop that follows changes with it.",
        emptyDescription: "There is no account setting yet, so every shop keeps its own business prompt. Write one for the whole account, or start from a shop you have already tuned: shops with an identical prompt will follow it automatically, and the rest stay as exceptions.",
        editorLabel: "Account business prompt",
      },
    },
    account: {
      write: "Write an account setting",
      adopt: "Use a shop's current prompt",
      create: "Create account setting",
      save: "Save",
      cancel: "Cancel",
      template: "Generate from template",
    },
    status: {
      following: "Following: {{count}}",
      pending: "Updating: {{count}}",
      failed: "Failed: {{count}}",
      hint: "After you save, following shops are updated one by one in the background. Progress shows here.",
      failedTitle: "Shops that could not be updated",
      failedMore: ", and {{count}} more",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Plan does not include this feature: {{count}}",
      APPLY_FAILED: "Saving failed, will be tried again: {{count}}",
    },
    align: { action: "Make shops with identical content follow the account setting" },
    clear: {
      action: "Remove the account setting",
      title: "Remove the account setting?",
      message:
        "Every shop keeps the business prompt it has now and becomes an exception that uses its own. Nothing is deleted from any shop.",
      confirm: "Remove",
    },
    notice: {
      saved: "Account setting saved. Shops that follow it will be updated shortly.",
      adopted: "Account setting created. Shops following it now: {{count}}.",
      aligned: "Shops now following the account setting: {{count}}.",
      alignedNone: "No other shop has content identical to the account setting.",
      cleared: "Account setting removed. Every shop keeps its current content.",
    },
    adopt: {
      title: "Use a shop's current prompt",
      description:
        "Choose the shop whose prompt should become the account setting. Shops with an identical prompt start following it; no shop's prompt changes.",
      search: "Search shops",
      noCandidates: "No shop has a business prompt yet.",
      noMatch: "No shop matches your search.",
      use: "Use this prompt",
      more: "Showing the first {{count}} shops. Refine your search to find others.",
    },
    exceptions: {
      title: "Shops with exceptions · {{count}}",
      description: "Only shops that differ from the account setting are listed. The other {{count}} shops follow it and do not appear here.",
      search: "Search shops",
      empty: "No exceptions: every shop follows the account setting.",
      noMatch: "No shop matches your search.",
      shop: "Shop",
      source: "Method",
      content: "This shop's content",
      actions: "Action",
      change: "Edit",
      failedBadge: "Update failed",
      pendingBadge: "Updating",
      summary: "{{from}}–{{to}} of {{total}}",
      previous: "Previous",
      next: "Next",
    },
    modes: {
      INHERIT: "Follow the account setting",
      APPEND: "Add to the account setting",
      OWN: "Use its own",
    },
    modeHint: {
      INHERIT: "Exactly like the other shops",
      APPEND: "Shared part stays; add only what is different here",
      OWN: "Not affected by the account setting",
    },
    dialog: {
      market: "Market: {{market}}",
      source: "Source",
      addition: "Text added for this shop",
      preview: "What the AI actually sees for this shop",
      sections: {
        platform: "Platform rules",
        platformHint: "The same for every seller, maintained by us",
        account: "Account setting",
        addition: "Shop addition",
        own: "Shop's own content",
      },
      footerHint: "If you later edit the prompt directly in the shop, it automatically becomes “Use its own”.",
      save: "Save",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "This content cannot be saved. Check that it is not empty and not too long.",
      SHOP_SETTING_DEFAULT_REQUIRED: "The account setting no longer exists. Create it first.",
      SHOP_SETTING_DEFAULT_EXISTS: "An account setting already exists. Reload the page to see it.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED: "This setting cannot be added to. Choose another option.",
      generic: "Something went wrong. Please try again.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Customer Service rules",
      welcomeBody:
        "Set the rules the AI follows once for the whole account. Shops follow them, and you only manage the shops that differ.",
      accountTitle: "Account setting",
      accountBody:
        "Write the business prompt here, or start from a shop you have already tuned. Shops with an identical prompt follow it automatically.",
      exceptionsTitle: "Shops with exceptions",
      exceptionsBody:
        "Shops that use their own prompt or add to the account setting are listed here. Change a shop to follow, add to, or use its own.",
    },
  },
};

type ShopSettingTranslations = typeof en;

const zh: ShopSettingTranslations = {
  nav: { customerServiceRules: "客服规则" },
  shopSettings: {
    pageTitle: "客服规则",
    pageDescription: "告诉 AI 客服怎么干活。先定一份全账号通用的，个别店铺不一样再单独改。",
    loading: "正在加载账号设置…",
    loadFailed: "账号设置加载失败。",
    retry: "重试",
    groupList: {
      title: "设置项",
      withAccount: "有账号设置 · {{following}} 个店铺沿用 · {{exceptions}} 个例外",
      withoutAccount: "还没有账号设置，各店铺用自己的",
    },
    groups: {
      csBusinessPrompt: {
        title: "业务提示词",
        cardTitle: "业务提示词 · 账号设置",
        cardHint: "AI 回复买家时遵守的规则和话术。改这里，所有沿用的店铺一起变。",
        emptyDescription: "目前还没有账号设置,每家店铺都在用自己的业务提示词。您可以为整个账号写一份,也可以从已经调好的某家店铺开始:提示词完全相同的店铺会自动改为沿用,其余店铺作为例外保留。",
        editorLabel: "账号业务提示词",
      },
    },
    account: {
      write: "写一份账号设置",
      adopt: "用某个店铺现在的提示词",
      create: "创建账号设置",
      save: "保存",
      cancel: "取消",
      template: "用模板生成",
    },
    status: {
      following: "{{count}} 个店铺沿用",
      pending: "{{count}} 个更新中",
      failed: "{{count}} 个失败",
      hint: "保存后，沿用的店铺会在后台逐个更新，这里显示进度。",
      failedTitle: "未能更新的店铺",
      failedMore: "，以及另外 {{count}} 个",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "{{count}} 家:所在套餐不包含此功能",
      APPLY_FAILED: "{{count}} 家:写入失败,系统会自动重试",
    },
    align: { action: "把内容相同的店铺改成沿用" },
    clear: {
      action: "移除账号设置",
      title: "移除账号设置?",
      message: "每家店铺会保留它现在的业务提示词,并改为“使用自己的”。不会删除任何店铺的内容。",
      confirm: "移除",
    },
    notice: {
      saved: "账号设置已保存,沿用它的店铺会陆续更新。",
      adopted: "账号设置已创建,现在有 {{count}} 家店铺沿用。",
      aligned: "已有 {{count}} 家店铺改为沿用账号设置。",
      alignedNone: "没有其他店铺的内容与账号设置完全相同。",
      cleared: "账号设置已移除,所有店铺保留各自当前的内容。",
    },
    adopt: {
      title: "用某家店铺现在的提示词",
      description:
        "选择要作为账号设置的店铺。提示词完全相同的店铺会自动改为沿用,所有店铺现有的内容都不会改变。",
      search: "搜索店铺",
      noCandidates: "还没有店铺写过业务提示词。",
      noMatch: "没有匹配的店铺。",
      use: "用这一份",
      more: "仅显示前 {{count}} 家店铺,请缩小搜索范围查找其他店铺。",
    },
    exceptions: {
      title: "有例外的店铺 · {{count}}",
      description: "只列出和账号设置不一样的店铺。其余 {{count}} 个店铺沿用账号设置，不在这里出现。",
      search: "搜索店铺",
      empty: "没有例外：所有店铺都沿用账号设置。",
      noMatch: "没有匹配的店铺。",
      shop: "店铺",
      source: "方式",
      content: "本店内容",
      actions: "操作",
      change: "修改",
      failedBadge: "更新失败",
      pendingBadge: "更新中",
      summary: "第 {{from}}–{{to}} 个，共 {{total}} 个",
      previous: "上一页",
      next: "下一页",
    },
    modes: {
      INHERIT: "沿用账号设置",
      APPEND: "在账号设置后面追加",
      OWN: "使用自己的",
    },
    modeHint: {
      INHERIT: "和其他店铺完全一样",
      APPEND: "共用的照旧，只补本店不同的",
      OWN: "不受账号设置影响",
    },
    dialog: {
      market: "市场：{{market}}",
      source: "来源",
      addition: "本店追加的内容",
      preview: "AI 在这个店铺实际看到的",
      sections: {
        platform: "平台规则",
        platformHint: "所有卖家相同，由我们维护",
        account: "账号设置",
        addition: "本店追加",
        own: "本店自己的内容",
      },
      footerHint: "以后在店铺里直接改提示词，会自动变成“使用自己的”。",
      save: "保存",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID: "这些内容无法保存,请确认不为空且长度没有超限。",
      SHOP_SETTING_DEFAULT_REQUIRED: "账号设置已不存在,请先创建。",
      SHOP_SETTING_DEFAULT_EXISTS: "账号设置已经存在,请刷新页面查看。",
      SHOP_SETTING_APPEND_NOT_SUPPORTED: "这项设置不支持追加,请选择其他方式。",
      generic: "操作没有成功,请稍后再试。",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "客服规则",
      welcomeBody:
        "在这里为整个账号统一设置 AI 遵循的规则。店铺直接沿用,您只需管理与账号设置不同的店铺。",
      accountTitle: "账号设置",
      accountBody: "在这里写业务提示词,或者从一家已经调好的店铺开始;提示词完全相同的店铺会自动沿用。",
      exceptionsTitle: "有例外的店铺",
      exceptionsBody:
        "使用自己的提示词,或在账号设置后面追加内容的店铺会列在这里。您可以把某家店铺改成沿用、追加或使用自己的。",
    },
  },
};

const de: ShopSettingTranslations = {
  nav: { customerServiceRules: "Regeln für den Kundenservice" },
  shopSettings: {
    pageTitle: "Regeln für den Kundenservice",
    pageDescription: "Sagen Sie der KI, wie sie arbeiten soll. Legen Sie eine Regel für das ganze Konto fest und ändern Sie nur die Shops, die abweichen.",
    loading: "Kontoeinstellungen werden geladen …",
    loadFailed: "Die Kontoeinstellungen konnten nicht geladen werden.",
    retry: "Erneut versuchen",
    groupList: {
      title: "Einstellungen",
      withAccount: "Kontoeinstellung · Folgen: {{following}} · Ausnahmen: {{exceptions}}",
      withoutAccount: "Noch keine Kontoeinstellung, Shops nutzen ihre eigene",
    },
    groups: {
      csBusinessPrompt: {
        title: "Geschäftsprompt",
        cardTitle: "Geschäftsprompt · Kontoeinstellung",
        cardHint: "Die Regeln und Formulierungen, nach denen die KI Käufern antwortet. Ändern Sie sie hier, ändern sich alle folgenden Shops mit.",
        emptyDescription: "Es gibt noch keine Kontoeinstellung, daher behält jeder Shop seinen eigenen Geschäftsprompt. Schreiben Sie einen für das ganze Konto oder starten Sie mit einem Shop, den Sie bereits optimiert haben: Shops mit identischem Prompt folgen ihm automatisch, alle anderen bleiben Ausnahmen.",
        editorLabel: "Geschäftsprompt des Kontos",
      },
    },
    account: {
      write: "Kontoeinstellung schreiben",
      adopt: "Aktuellen Prompt eines Shops verwenden",
      create: "Kontoeinstellung erstellen",
      save: "Speichern",
      cancel: "Abbrechen",
      template: "Aus Vorlage erstellen",
    },
    status: {
      following: "Folgen: {{count}}",
      pending: "Wird aktualisiert: {{count}}",
      failed: "Fehlgeschlagen: {{count}}",
      hint: "Nach dem Speichern werden folgende Shops nacheinander im Hintergrund aktualisiert. Der Fortschritt erscheint hier.",
      failedTitle: "Shops, die nicht aktualisiert werden konnten",
      failedMore: ", und {{count}} weitere",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Tarif enthält diese Funktion nicht: {{count}}",
      APPLY_FAILED: "Speichern fehlgeschlagen, wird erneut versucht: {{count}}",
    },
    align: { action: "Shops mit identischem Inhalt auf „Folgen“ umstellen" },
    clear: {
      action: "Kontoeinstellung entfernen",
      title: "Kontoeinstellung entfernen?",
      message:
        "Jeder Shop behält seinen aktuellen Geschäftsprompt und wird zu einer Ausnahme mit eigenem Prompt. Bei keinem Shop wird etwas gelöscht.",
      confirm: "Entfernen",
    },
    notice: {
      saved: "Kontoeinstellung gespeichert. Shops, die ihr folgen, werden nach und nach aktualisiert.",
      adopted: "Kontoeinstellung erstellt. Shops, die ihr jetzt folgen: {{count}}.",
      aligned: "Shops, die jetzt der Kontoeinstellung folgen: {{count}}.",
      alignedNone: "Kein weiterer Shop hat einen Inhalt, der mit der Kontoeinstellung identisch ist.",
      cleared: "Kontoeinstellung entfernt. Jeder Shop behält seinen aktuellen Inhalt.",
    },
    adopt: {
      title: "Aktuellen Prompt eines Shops verwenden",
      description:
        "Wählen Sie den Shop, dessen Prompt zur Kontoeinstellung werden soll. Shops mit identischem Prompt folgen ihr ab sofort; bei keinem Shop ändert sich der Prompt.",
      search: "Shops suchen",
      noCandidates: "Noch kein Shop hat einen Geschäftsprompt.",
      noMatch: "Kein Shop entspricht Ihrer Suche.",
      use: "Diesen Prompt verwenden",
      more: "Es werden die ersten {{count}} Shops angezeigt. Verfeinern Sie die Suche, um andere zu finden.",
    },
    exceptions: {
      title: "Shops mit Ausnahmen · {{count}}",
      description: "Es werden nur Shops aufgeführt, die von der Kontoeinstellung abweichen. Die übrigen {{count}} Shops folgen ihr und erscheinen hier nicht.",
      search: "Shops suchen",
      empty: "Keine Ausnahmen: Alle Shops folgen der Kontoeinstellung.",
      noMatch: "Kein Shop entspricht Ihrer Suche.",
      shop: "Shop",
      source: "Art",
      content: "Inhalt dieses Shops",
      actions: "Aktion",
      change: "Bearbeiten",
      failedBadge: "Aktualisierung fehlgeschlagen",
      pendingBadge: "Wird aktualisiert",
      summary: "{{from}}–{{to}} von {{total}}",
      previous: "Zurück",
      next: "Weiter",
    },
    modes: {
      INHERIT: "Der Kontoeinstellung folgen",
      APPEND: "An die Kontoeinstellung anhängen",
      OWN: "Eigenen verwenden",
    },
    modeHint: {
      INHERIT: "Genau wie die anderen Shops",
      APPEND: "Der gemeinsame Teil bleibt, nur das Abweichende kommt hinzu",
      OWN: "Von der Kontoeinstellung nicht betroffen",
    },
    dialog: {
      market: "Markt: {{market}}",
      source: "Quelle",
      addition: "Text für diesen Shop",
      preview: "Das sieht die KI in diesem Shop tatsächlich",
      sections: {
        platform: "Plattformregeln",
        platformHint: "Für alle Verkäufer gleich, von uns gepflegt",
        account: "Kontoeinstellung",
        addition: "Ergänzung des Shops",
        own: "Eigener Inhalt des Shops",
      },
      footerHint: "Wenn Sie den Prompt später direkt im Shop ändern, wird er automatisch zu „Eigenen verwenden“.",
      save: "Speichern",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "Dieser Inhalt kann nicht gespeichert werden. Prüfen Sie, dass er nicht leer und nicht zu lang ist.",
      SHOP_SETTING_DEFAULT_REQUIRED: "Die Kontoeinstellung existiert nicht mehr. Erstellen Sie sie zuerst.",
      SHOP_SETTING_DEFAULT_EXISTS: "Es gibt bereits eine Kontoeinstellung. Laden Sie die Seite neu.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED:
        "Diese Einstellung kann nicht ergänzt werden. Wählen Sie eine andere Option.",
      generic: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Regeln für den Kundenservice",
      welcomeBody:
        "Legen Sie die Regeln der KI einmal für das ganze Konto fest. Die Shops folgen ihnen, und Sie verwalten nur die Shops, die abweichen.",
      accountTitle: "Kontoeinstellung",
      accountBody:
        "Schreiben Sie hier den Geschäftsprompt oder starten Sie mit einem bereits optimierten Shop. Shops mit identischem Prompt folgen automatisch.",
      exceptionsTitle: "Shops mit Ausnahmen",
      exceptionsBody:
        "Hier stehen Shops, die ihren eigenen Prompt verwenden oder etwas an die Kontoeinstellung anhängen. Stellen Sie einen Shop auf Folgen, Anhängen oder Eigenen um.",
    },
  },
};

const es: ShopSettingTranslations = {
  nav: { customerServiceRules: "Reglas de atención al cliente" },
  shopSettings: {
    pageTitle: "Reglas de atención al cliente",
    pageDescription: "Dile a la IA cómo trabajar. Define una regla para toda la cuenta y cambia solo las tiendas que son distintas.",
    loading: "Cargando la configuración de la cuenta…",
    loadFailed: "No se pudo cargar la configuración de la cuenta.",
    retry: "Reintentar",
    groupList: {
      title: "Ajustes",
      withAccount: "Configuración de la cuenta · Siguen: {{following}} · Excepciones: {{exceptions}}",
      withoutAccount: "Aún no hay configuración de la cuenta, cada tienda usa la suya",
    },
    groups: {
      csBusinessPrompt: {
        title: "Prompt de negocio",
        cardTitle: "Prompt de negocio · Configuración de la cuenta",
        cardHint: "Las reglas y el tono que sigue la IA al responder a los compradores. Cámbialo aquí y cambian todas las tiendas que lo siguen.",
        emptyDescription: "Todavía no hay configuración de la cuenta, así que cada tienda conserva su propio prompt de negocio. Escribe uno para toda la cuenta o parte de una tienda que ya hayas ajustado: las tiendas con un prompt idéntico lo seguirán automáticamente y el resto quedará como excepciones.",
        editorLabel: "Prompt de negocio de la cuenta",
      },
    },
    account: {
      write: "Escribir una configuración de la cuenta",
      adopt: "Usar el prompt actual de una tienda",
      create: "Crear configuración de la cuenta",
      save: "Guardar",
      cancel: "Cancelar",
      template: "Generar con plantilla",
    },
    status: {
      following: "Siguen: {{count}}",
      pending: "Actualizando: {{count}}",
      failed: "Con error: {{count}}",
      hint: "Tras guardar, las tiendas que lo siguen se actualizan una a una en segundo plano. Aquí se muestra el progreso.",
      failedTitle: "Tiendas que no se pudieron actualizar",
      failedMore: ", y {{count}} más",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Su plan no incluye esta función: {{count}}",
      APPLY_FAILED: "Error al guardar, se reintentará: {{count}}",
    },
    align: { action: "Hacer que las tiendas con contenido idéntico sigan la configuración" },
    clear: {
      action: "Quitar la configuración de la cuenta",
      title: "¿Quitar la configuración de la cuenta?",
      message:
        "Cada tienda conserva el prompt de negocio que tiene ahora y pasa a ser una excepción con el suyo propio. No se borra nada de ninguna tienda.",
      confirm: "Quitar",
    },
    notice: {
      saved: "Configuración de la cuenta guardada. Las tiendas que la siguen se irán actualizando.",
      adopted: "Configuración de la cuenta creada. Tiendas que ahora la siguen: {{count}}.",
      aligned: "Tiendas que ahora siguen la configuración de la cuenta: {{count}}.",
      alignedNone: "Ninguna otra tienda tiene un contenido idéntico al de la configuración de la cuenta.",
      cleared: "Configuración de la cuenta quitada. Cada tienda conserva su contenido actual.",
    },
    adopt: {
      title: "Usar el prompt actual de una tienda",
      description:
        "Elige la tienda cuyo prompt pasará a ser la configuración de la cuenta. Las tiendas con un prompt idéntico empezarán a seguirla; el prompt de ninguna tienda cambia.",
      search: "Buscar tiendas",
      noCandidates: "Ninguna tienda tiene todavía un prompt de negocio.",
      noMatch: "Ninguna tienda coincide con la búsqueda.",
      use: "Usar este prompt",
      more: "Se muestran las primeras {{count}} tiendas. Afina la búsqueda para encontrar otras.",
    },
    exceptions: {
      title: "Tiendas con excepciones · {{count}}",
      description: "Solo se listan las tiendas distintas de la configuración de la cuenta. Las otras {{count}} tiendas la siguen y no aparecen aquí.",
      search: "Buscar tiendas",
      empty: "Sin excepciones: todas las tiendas siguen la configuración de la cuenta.",
      noMatch: "Ninguna tienda coincide con la búsqueda.",
      shop: "Tienda",
      source: "Modo",
      content: "Contenido de la tienda",
      actions: "Acción",
      change: "Editar",
      failedBadge: "Error al actualizar",
      pendingBadge: "Actualizando",
      summary: "{{from}}–{{to}} de {{total}}",
      previous: "Anterior",
      next: "Siguiente",
    },
    modes: {
      INHERIT: "Seguir la configuración de la cuenta",
      APPEND: "Añadir a la configuración de la cuenta",
      OWN: "Usar el suyo propio",
    },
    modeHint: {
      INHERIT: "Exactamente igual que las demás tiendas",
      APPEND: "Lo compartido sigue igual, solo se añade lo distinto",
      OWN: "No le afecta la configuración de la cuenta",
    },
    dialog: {
      market: "Mercado: {{market}}",
      source: "Origen",
      addition: "Texto añadido para esta tienda",
      preview: "Lo que la IA ve realmente en esta tienda",
      sections: {
        platform: "Reglas de la plataforma",
        platformHint: "Iguales para todos los vendedores, las mantenemos nosotros",
        account: "Configuración de la cuenta",
        addition: "Añadido de la tienda",
        own: "Contenido propio de la tienda",
      },
      footerHint: "Si más adelante editas el prompt directamente en la tienda, pasará automáticamente a “Usar el suyo propio”.",
      save: "Guardar",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "No se puede guardar este contenido. Comprueba que no esté vacío ni sea demasiado largo.",
      SHOP_SETTING_DEFAULT_REQUIRED: "La configuración de la cuenta ya no existe. Créala primero.",
      SHOP_SETTING_DEFAULT_EXISTS: "Ya existe una configuración de la cuenta. Recarga la página para verla.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED: "Esta configuración no admite añadidos. Elige otra opción.",
      generic: "Algo salió mal. Inténtalo de nuevo.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Reglas de atención al cliente",
      welcomeBody:
        "Define una sola vez las reglas que sigue la IA para toda la cuenta. Las tiendas las siguen y tú solo gestionas las que son distintas.",
      accountTitle: "Configuración de la cuenta",
      accountBody:
        "Escribe aquí el prompt de negocio o parte de una tienda que ya hayas ajustado. Las tiendas con un prompt idéntico lo siguen automáticamente.",
      exceptionsTitle: "Tiendas con excepciones",
      exceptionsBody:
        "Aquí aparecen las tiendas que usan su propio prompt o añaden texto a la configuración de la cuenta. Cambia una tienda para que siga, añada o use el suyo.",
    },
  },
};

const fr: ShopSettingTranslations = {
  nav: { customerServiceRules: "Règles du service client" },
  shopSettings: {
    pageTitle: "Règles du service client",
    pageDescription: "Dites à l'IA comment faire son travail. Définissez une règle pour tout le compte, puis ne modifiez que les boutiques qui diffèrent.",
    loading: "Chargement des paramètres du compte…",
    loadFailed: "Impossible de charger les paramètres du compte.",
    retry: "Réessayer",
    groupList: {
      title: "Réglages",
      withAccount: "Paramètre du compte · Suivent : {{following}} · Exceptions : {{exceptions}}",
      withoutAccount: "Pas encore de paramètre du compte, les boutiques utilisent le leur",
    },
    groups: {
      csBusinessPrompt: {
        title: "Prompt métier",
        cardTitle: "Prompt métier · Paramètre du compte",
        cardHint: "Les règles et la formulation que l'IA suit pour répondre aux acheteurs. Modifiez-le ici et toutes les boutiques qui le suivent changent avec lui.",
        emptyDescription: "Il n'y a pas encore de paramètre du compte : chaque boutique garde son propre prompt métier. Rédigez-en un pour tout le compte, ou partez d'une boutique déjà bien réglée : les boutiques au prompt identique le suivront automatiquement, les autres resteront des exceptions.",
        editorLabel: "Prompt métier du compte",
      },
    },
    account: {
      write: "Rédiger un paramètre du compte",
      adopt: "Utiliser le prompt actuel d'une boutique",
      create: "Créer le paramètre du compte",
      save: "Enregistrer",
      cancel: "Annuler",
      template: "Générer depuis un modèle",
    },
    status: {
      following: "Suivent : {{count}}",
      pending: "En cours de mise à jour : {{count}}",
      failed: "Échecs : {{count}}",
      hint: "Après l'enregistrement, les boutiques qui le suivent sont mises à jour une à une en arrière-plan. La progression s'affiche ici.",
      failedTitle: "Boutiques qui n'ont pas pu être mises à jour",
      failedMore: ", et {{count}} autres",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Forfait sans cette fonctionnalité : {{count}}",
      APPLY_FAILED: "Échec de l'enregistrement, nouvelle tentative automatique : {{count}}",
    },
    align: { action: "Faire suivre le paramètre aux boutiques au contenu identique" },
    clear: {
      action: "Supprimer le paramètre du compte",
      title: "Supprimer le paramètre du compte ?",
      message:
        "Chaque boutique conserve le prompt métier qu'elle a actuellement et devient une exception avec le sien. Rien n'est supprimé dans aucune boutique.",
      confirm: "Supprimer",
    },
    notice: {
      saved:
        "Paramètre du compte enregistré. Les boutiques qui le suivent seront mises à jour progressivement.",
      adopted: "Paramètre du compte créé. Boutiques qui le suivent maintenant : {{count}}.",
      aligned: "Boutiques qui suivent désormais le paramètre du compte : {{count}}.",
      alignedNone: "Aucune autre boutique n'a un contenu identique à celui du paramètre du compte.",
      cleared: "Paramètre du compte supprimé. Chaque boutique garde son contenu actuel.",
    },
    adopt: {
      title: "Utiliser le prompt actuel d'une boutique",
      description:
        "Choisissez la boutique dont le prompt devient le paramètre du compte. Les boutiques au prompt identique le suivront ; le prompt d'aucune boutique ne change.",
      search: "Rechercher une boutique",
      noCandidates: "Aucune boutique n'a encore de prompt métier.",
      noMatch: "Aucune boutique ne correspond à la recherche.",
      use: "Utiliser ce prompt",
      more: "Les {{count}} premières boutiques sont affichées. Affinez la recherche pour trouver les autres.",
    },
    exceptions: {
      title: "Boutiques avec exceptions · {{count}}",
      description: "Seules les boutiques qui diffèrent du paramètre du compte sont listées. Les {{count}} autres le suivent et n'apparaissent pas ici.",
      search: "Rechercher une boutique",
      empty: "Aucune exception : toutes les boutiques suivent le paramètre du compte.",
      noMatch: "Aucune boutique ne correspond à la recherche.",
      shop: "Boutique",
      source: "Mode",
      content: "Contenu de la boutique",
      actions: "Action",
      change: "Modifier",
      failedBadge: "Échec de la mise à jour",
      pendingBadge: "Mise à jour en cours",
      summary: "{{from}}–{{to}} sur {{total}}",
      previous: "Précédent",
      next: "Suivant",
    },
    modes: {
      INHERIT: "Suivre le paramètre du compte",
      APPEND: "Ajouter au paramètre du compte",
      OWN: "Utiliser le sien",
    },
    modeHint: {
      INHERIT: "Exactement comme les autres boutiques",
      APPEND: "Le commun reste, on ajoute seulement ce qui diffère",
      OWN: "Non concernée par le paramètre du compte",
    },
    dialog: {
      market: "Marché : {{market}}",
      source: "Source",
      addition: "Texte ajouté pour cette boutique",
      preview: "Ce que l'IA voit réellement pour cette boutique",
      sections: {
        platform: "Règles de la plateforme",
        platformHint: "Identiques pour tous les vendeurs, maintenues par nous",
        account: "Paramètre du compte",
        addition: "Ajout de la boutique",
        own: "Contenu propre de la boutique",
      },
      footerHint: "Si vous modifiez plus tard le prompt directement dans la boutique, il devient automatiquement « Utiliser le sien ».",
      save: "Enregistrer",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "Ce contenu ne peut pas être enregistré. Vérifiez qu'il n'est ni vide ni trop long.",
      SHOP_SETTING_DEFAULT_REQUIRED: "Le paramètre du compte n'existe plus. Créez-le d'abord.",
      SHOP_SETTING_DEFAULT_EXISTS:
        "Un paramètre du compte existe déjà. Rechargez la page pour le voir.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED:
        "Ce paramètre ne permet pas d'ajout. Choisissez une autre option.",
      generic: "Une erreur s'est produite. Veuillez réessayer.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Règles du service client",
      welcomeBody:
        "Définissez une seule fois les règles que l'IA suit pour tout le compte. Les boutiques les suivent et vous ne gérez que celles qui diffèrent.",
      accountTitle: "Paramètre du compte",
      accountBody:
        "Rédigez ici le prompt métier, ou partez d'une boutique déjà bien réglée. Les boutiques au prompt identique le suivent automatiquement.",
      exceptionsTitle: "Boutiques avec exceptions",
      exceptionsBody:
        "Les boutiques qui utilisent leur propre prompt ou ajoutent du texte au paramètre du compte sont listées ici. Faites-leur suivre, ajouter ou utiliser le leur.",
    },
  },
};

const id: ShopSettingTranslations = {
  nav: { customerServiceRules: "Aturan layanan pelanggan" },
  shopSettings: {
    pageTitle: "Aturan layanan pelanggan",
    pageDescription: "Beri tahu AI cara bekerja. Atur satu aturan untuk seluruh akun, lalu ubah hanya toko yang berbeda.",
    loading: "Memuat pengaturan akun…",
    loadFailed: "Pengaturan akun tidak dapat dimuat.",
    retry: "Coba lagi",
    groupList: {
      title: "Pengaturan",
      withAccount: "Pengaturan akun · Mengikuti: {{following}} · Pengecualian: {{exceptions}}",
      withoutAccount: "Belum ada pengaturan akun, toko memakai miliknya sendiri",
    },
    groups: {
      csBusinessPrompt: {
        title: "Prompt bisnis",
        cardTitle: "Prompt bisnis · Pengaturan akun",
        cardHint: "Aturan dan gaya bahasa yang diikuti AI saat membalas pembeli. Ubah di sini, semua toko yang mengikuti ikut berubah.",
        emptyDescription: "Belum ada pengaturan akun, jadi setiap toko memakai prompt bisnisnya sendiri. Tulis satu untuk seluruh akun, atau mulai dari toko yang sudah Anda sempurnakan: toko dengan prompt yang sama persis akan mengikutinya secara otomatis, sisanya tetap menjadi pengecualian.",
        editorLabel: "Prompt bisnis akun",
      },
    },
    account: {
      write: "Tulis pengaturan akun",
      adopt: "Pakai prompt toko saat ini",
      create: "Buat pengaturan akun",
      save: "Simpan",
      cancel: "Batal",
      template: "Buat dari templat",
    },
    status: {
      following: "Mengikuti: {{count}}",
      pending: "Sedang diperbarui: {{count}}",
      failed: "Gagal: {{count}}",
      hint: "Setelah disimpan, toko yang mengikuti diperbarui satu per satu di latar belakang. Progresnya tampil di sini.",
      failedTitle: "Toko yang gagal diperbarui",
      failedMore: ", dan {{count}} lainnya",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Paket tidak mencakup fitur ini: {{count}}",
      APPLY_FAILED: "Gagal menyimpan, sistem akan mencoba lagi: {{count}}",
    },
    align: { action: "Jadikan toko dengan isi yang sama mengikuti pengaturan akun" },
    clear: {
      action: "Hapus pengaturan akun",
      title: "Hapus pengaturan akun?",
      message:
        "Setiap toko tetap memakai prompt bisnis yang dimilikinya sekarang dan menjadi pengecualian dengan prompt sendiri. Tidak ada isi toko yang dihapus.",
      confirm: "Hapus",
    },
    notice: {
      saved: "Pengaturan akun disimpan. Toko yang mengikutinya akan diperbarui bertahap.",
      adopted: "Pengaturan akun dibuat. Toko yang kini mengikutinya: {{count}}.",
      aligned: "Toko yang kini mengikuti pengaturan akun: {{count}}.",
      alignedNone: "Tidak ada toko lain dengan isi yang sama persis dengan pengaturan akun.",
      cleared: "Pengaturan akun dihapus. Setiap toko mempertahankan isinya saat ini.",
    },
    adopt: {
      title: "Pakai prompt toko saat ini",
      description:
        "Pilih toko yang promptnya akan menjadi pengaturan akun. Toko dengan prompt yang sama persis akan mulai mengikutinya; prompt toko mana pun tidak berubah.",
      search: "Cari toko",
      noCandidates: "Belum ada toko yang punya prompt bisnis.",
      noMatch: "Tidak ada toko yang cocok dengan pencarian.",
      use: "Pakai prompt ini",
      more: "Menampilkan {{count}} toko pertama. Persempit pencarian untuk menemukan toko lain.",
    },
    exceptions: {
      title: "Toko dengan pengecualian · {{count}}",
      description: "Hanya toko yang berbeda dari pengaturan akun yang ditampilkan. {{count}} toko lainnya mengikutinya dan tidak muncul di sini.",
      search: "Cari toko",
      empty: "Tidak ada pengecualian: semua toko mengikuti pengaturan akun.",
      noMatch: "Tidak ada toko yang cocok dengan pencarian.",
      shop: "Toko",
      source: "Cara",
      content: "Isi toko ini",
      actions: "Tindakan",
      change: "Ubah",
      failedBadge: "Gagal diperbarui",
      pendingBadge: "Sedang diperbarui",
      summary: "{{from}}–{{to}} dari {{total}}",
      previous: "Sebelumnya",
      next: "Berikutnya",
    },
    modes: {
      INHERIT: "Ikuti pengaturan akun",
      APPEND: "Tambahkan setelah pengaturan akun",
      OWN: "Pakai milik sendiri",
    },
    modeHint: {
      INHERIT: "Sama persis dengan toko lain",
      APPEND: "Bagian bersama tetap, hanya tambahkan yang berbeda",
      OWN: "Tidak terpengaruh pengaturan akun",
    },
    dialog: {
      market: "Pasar: {{market}}",
      source: "Sumber",
      addition: "Teks tambahan untuk toko ini",
      preview: "Yang sebenarnya dilihat AI di toko ini",
      sections: {
        platform: "Aturan platform",
        platformHint: "Sama untuk semua penjual, dikelola oleh kami",
        account: "Pengaturan akun",
        addition: "Tambahan toko",
        own: "Isi toko sendiri",
      },
      footerHint: "Jika nanti Anda mengubah prompt langsung di toko, otomatis menjadi “Pakai milik sendiri”.",
      save: "Simpan",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "Isi ini tidak dapat disimpan. Pastikan tidak kosong dan tidak terlalu panjang.",
      SHOP_SETTING_DEFAULT_REQUIRED: "Pengaturan akun sudah tidak ada. Buat terlebih dahulu.",
      SHOP_SETTING_DEFAULT_EXISTS: "Pengaturan akun sudah ada. Muat ulang halaman untuk melihatnya.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED: "Pengaturan ini tidak dapat ditambahi. Pilih opsi lain.",
      generic: "Terjadi kesalahan. Silakan coba lagi.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Aturan layanan pelanggan",
      welcomeBody:
        "Atur sekali aturan yang diikuti AI untuk seluruh akun. Toko mengikutinya, dan Anda hanya mengelola toko yang berbeda.",
      accountTitle: "Pengaturan akun",
      accountBody:
        "Tulis prompt bisnis di sini, atau mulai dari toko yang sudah Anda sempurnakan. Toko dengan prompt yang sama persis mengikutinya otomatis.",
      exceptionsTitle: "Toko dengan pengecualian",
      exceptionsBody:
        "Toko yang memakai prompt sendiri atau menambahkan teks ke pengaturan akun tercantum di sini. Ubah sebuah toko agar mengikuti, menambahkan, atau memakai miliknya sendiri.",
    },
  },
};

const it: ShopSettingTranslations = {
  nav: { customerServiceRules: "Regole del servizio clienti" },
  shopSettings: {
    pageTitle: "Regole del servizio clienti",
    pageDescription: "Spiega all'IA come lavorare. Imposta una regola per l'intero account e modifica solo i negozi che si differenziano.",
    loading: "Caricamento delle impostazioni dell'account…",
    loadFailed: "Impossibile caricare le impostazioni dell'account.",
    retry: "Riprova",
    groupList: {
      title: "Impostazioni",
      withAccount: "Impostazione dell'account · Seguono: {{following}} · Eccezioni: {{exceptions}}",
      withoutAccount: "Ancora nessuna impostazione dell'account, i negozi usano la propria",
    },
    groups: {
      csBusinessPrompt: {
        title: "Prompt aziendale",
        cardTitle: "Prompt aziendale · Impostazione dell'account",
        cardHint: "Le regole e il tono che l'IA segue quando risponde agli acquirenti. Modificalo qui e cambiano tutti i negozi che lo seguono.",
        emptyDescription: "Non c'è ancora un'impostazione dell'account, quindi ogni negozio mantiene il proprio prompt aziendale. Scrivine uno per l'intero account oppure parti da un negozio che hai già messo a punto: i negozi con un prompt identico lo seguiranno automaticamente, gli altri resteranno eccezioni.",
        editorLabel: "Prompt aziendale dell'account",
      },
    },
    account: {
      write: "Scrivi un'impostazione dell'account",
      adopt: "Usa il prompt attuale di un negozio",
      create: "Crea impostazione dell'account",
      save: "Salva",
      cancel: "Annulla",
      template: "Genera da modello",
    },
    status: {
      following: "Seguono: {{count}}",
      pending: "In aggiornamento: {{count}}",
      failed: "Non riusciti: {{count}}",
      hint: "Dopo il salvataggio, i negozi che lo seguono vengono aggiornati uno per uno in background. L'avanzamento appare qui.",
      failedTitle: "Negozi che non è stato possibile aggiornare",
      failedMore: ", e altri {{count}}",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "Il piano non include questa funzione: {{count}}",
      APPLY_FAILED: "Salvataggio non riuscito, verrà ritentato: {{count}}",
    },
    align: { action: "Fai seguire l'impostazione ai negozi con contenuto identico" },
    clear: {
      action: "Rimuovi l'impostazione dell'account",
      title: "Rimuovere l'impostazione dell'account?",
      message:
        "Ogni negozio mantiene il prompt aziendale che ha ora e diventa un'eccezione con il proprio. Non viene eliminato nulla da nessun negozio.",
      confirm: "Rimuovi",
    },
    notice: {
      saved: "Impostazione dell'account salvata. I negozi che la seguono verranno aggiornati gradualmente.",
      adopted: "Impostazione dell'account creata. Negozi che ora la seguono: {{count}}.",
      aligned: "Negozi che ora seguono l'impostazione dell'account: {{count}}.",
      alignedNone: "Nessun altro negozio ha un contenuto identico all'impostazione dell'account.",
      cleared: "Impostazione dell'account rimossa. Ogni negozio mantiene il contenuto attuale.",
    },
    adopt: {
      title: "Usa il prompt attuale di un negozio",
      description:
        "Scegli il negozio il cui prompt diventerà l'impostazione dell'account. I negozi con un prompt identico inizieranno a seguirla; il prompt di nessun negozio cambia.",
      search: "Cerca negozi",
      noCandidates: "Nessun negozio ha ancora un prompt aziendale.",
      noMatch: "Nessun negozio corrisponde alla ricerca.",
      use: "Usa questo prompt",
      more: "Vengono mostrati i primi {{count}} negozi. Affina la ricerca per trovare gli altri.",
    },
    exceptions: {
      title: "Negozi con eccezioni · {{count}}",
      description: "Sono elencati solo i negozi diversi dall'impostazione dell'account. Gli altri {{count}} negozi la seguono e non compaiono qui.",
      search: "Cerca negozi",
      empty: "Nessuna eccezione: tutti i negozi seguono l'impostazione dell'account.",
      noMatch: "Nessun negozio corrisponde alla ricerca.",
      shop: "Negozio",
      source: "Modalità",
      content: "Contenuto del negozio",
      actions: "Azione",
      change: "Modifica",
      failedBadge: "Aggiornamento non riuscito",
      pendingBadge: "In aggiornamento",
      summary: "{{from}}–{{to}} di {{total}}",
      previous: "Precedente",
      next: "Successiva",
    },
    modes: {
      INHERIT: "Segui l'impostazione dell'account",
      APPEND: "Aggiungi all'impostazione dell'account",
      OWN: "Usa il proprio",
    },
    modeHint: {
      INHERIT: "Esattamente come gli altri negozi",
      APPEND: "La parte comune resta, si aggiunge solo ciò che è diverso",
      OWN: "Non influenzato dall'impostazione dell'account",
    },
    dialog: {
      market: "Mercato: {{market}}",
      source: "Origine",
      addition: "Testo aggiunto per questo negozio",
      preview: "Ciò che l'IA vede realmente in questo negozio",
      sections: {
        platform: "Regole della piattaforma",
        platformHint: "Uguali per tutti i venditori, gestite da noi",
        account: "Impostazione dell'account",
        addition: "Aggiunta del negozio",
        own: "Contenuto proprio del negozio",
      },
      footerHint: "Se in seguito modifichi il prompt direttamente nel negozio, diventa automaticamente «Usa il proprio».",
      save: "Salva",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID:
        "Questo contenuto non può essere salvato. Verifica che non sia vuoto né troppo lungo.",
      SHOP_SETTING_DEFAULT_REQUIRED: "L'impostazione dell'account non esiste più. Creala prima.",
      SHOP_SETTING_DEFAULT_EXISTS:
        "Esiste già un'impostazione dell'account. Ricarica la pagina per vederla.",
      SHOP_SETTING_APPEND_NOT_SUPPORTED:
        "Questa impostazione non può essere integrata. Scegli un'altra opzione.",
      generic: "Qualcosa è andato storto. Riprova.",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "Regole del servizio clienti",
      welcomeBody:
        "Imposta una sola volta le regole che l'IA segue per l'intero account. I negozi le seguono e tu gestisci solo quelli che si differenziano.",
      accountTitle: "Impostazione dell'account",
      accountBody:
        "Scrivi qui il prompt aziendale oppure parti da un negozio che hai già messo a punto. I negozi con un prompt identico lo seguono automaticamente.",
      exceptionsTitle: "Negozi con eccezioni",
      exceptionsBody:
        "Qui compaiono i negozi che usano il proprio prompt o aggiungono testo all'impostazione dell'account. Cambia un negozio perché segua, aggiunga o usi il proprio.",
    },
  },
};

const th: ShopSettingTranslations = {
  nav: { customerServiceRules: "กฎการบริการลูกค้า" },
  shopSettings: {
    pageTitle: "กฎการบริการลูกค้า",
    pageDescription: "บอก AI ว่าต้องทำงานอย่างไร ตั้งกฎเดียวสำหรับทั้งบัญชี แล้วแก้เฉพาะร้านค้าที่แตกต่าง",
    loading: "กำลังโหลดการตั้งค่าบัญชี…",
    loadFailed: "โหลดการตั้งค่าบัญชีไม่สำเร็จ",
    retry: "ลองอีกครั้ง",
    groupList: {
      title: "การตั้งค่า",
      withAccount: "การตั้งค่าบัญชี · ใช้ตาม: {{following}} · ข้อยกเว้น: {{exceptions}}",
      withoutAccount: "ยังไม่มีการตั้งค่าบัญชี แต่ละร้านใช้ของตัวเอง",
    },
    groups: {
      csBusinessPrompt: {
        title: "พรอมต์ธุรกิจ",
        cardTitle: "พรอมต์ธุรกิจ · การตั้งค่าบัญชี",
        cardHint: "กฎและถ้อยคำที่ AI ใช้ตอบผู้ซื้อ แก้ที่นี่ ร้านค้าที่ใช้ตามทุกร้านจะเปลี่ยนไปด้วย",
        emptyDescription: "ยังไม่มีการตั้งค่าบัญชี ทุกร้านค้าจึงใช้พรอมต์ธุรกิจของตัวเอง คุณเขียนหนึ่งชุดสำหรับทั้งบัญชี หรือเริ่มจากร้านที่ปรับไว้ดีแล้วก็ได้ ร้านที่มีพรอมต์เหมือนกันทุกตัวอักษรจะใช้ตามโดยอัตโนมัติ ร้านที่เหลือจะเป็นข้อยกเว้น",
        editorLabel: "พรอมต์ธุรกิจของบัญชี",
      },
    },
    account: {
      write: "เขียนการตั้งค่าบัญชี",
      adopt: "ใช้พรอมต์ปัจจุบันของร้านค้า",
      create: "สร้างการตั้งค่าบัญชี",
      save: "บันทึก",
      cancel: "ยกเลิก",
      template: "สร้างจากเทมเพลต",
    },
    status: {
      following: "ใช้ตาม: {{count}}",
      pending: "กำลังอัปเดต: {{count}}",
      failed: "ไม่สำเร็จ: {{count}}",
      hint: "หลังบันทึก ร้านค้าที่ใช้ตามจะอัปเดตทีละร้านในเบื้องหลัง ความคืบหน้าแสดงที่นี่",
      failedTitle: "ร้านค้าที่อัปเดตไม่สำเร็จ",
      failedMore: " และอีก {{count}} ร้าน",
    },
    failure: {
      PLAN_FEATURE_REQUIRED: "แพ็กเกจไม่รวมฟีเจอร์นี้: {{count}}",
      APPLY_FAILED: "บันทึกไม่สำเร็จ ระบบจะลองใหม่: {{count}}",
    },
    align: { action: "ให้ร้านค้าที่เนื้อหาเหมือนกันใช้ตามการตั้งค่าบัญชี" },
    clear: {
      action: "ลบการตั้งค่าบัญชี",
      title: "ลบการตั้งค่าบัญชีหรือไม่",
      message:
        "ทุกร้านค้าจะคงพรอมต์ธุรกิจที่มีอยู่และกลายเป็นข้อยกเว้นที่ใช้พรอมต์ของตัวเอง ไม่มีเนื้อหาของร้านใดถูกลบ",
      confirm: "ลบ",
    },
    notice: {
      saved: "บันทึกการตั้งค่าบัญชีแล้ว ร้านค้าที่ใช้ตามจะค่อย ๆ อัปเดต",
      adopted: "สร้างการตั้งค่าบัญชีแล้ว ขณะนี้มีร้านค้าใช้ตาม {{count}} แห่ง",
      aligned: "ร้านค้าที่ใช้ตามการตั้งค่าบัญชีตอนนี้: {{count}}",
      alignedNone: "ไม่มีร้านค้าอื่นที่เนื้อหาเหมือนกับการตั้งค่าบัญชี",
      cleared: "ลบการตั้งค่าบัญชีแล้ว ทุกร้านค้าคงเนื้อหาปัจจุบันไว้",
    },
    adopt: {
      title: "ใช้พรอมต์ปัจจุบันของร้านค้า",
      description:
        "เลือกร้านค้าที่พรอมต์จะกลายเป็นการตั้งค่าบัญชี ร้านที่มีพรอมต์เหมือนกันทุกตัวอักษรจะเริ่มใช้ตาม และพรอมต์ของทุกร้านไม่เปลี่ยน",
      search: "ค้นหาร้านค้า",
      noCandidates: "ยังไม่มีร้านค้าที่มีพรอมต์ธุรกิจ",
      noMatch: "ไม่พบร้านค้าที่ตรงกับการค้นหา",
      use: "ใช้พรอมต์นี้",
      more: "แสดง {{count}} ร้านแรก ลองค้นหาให้แคบลงเพื่อหาร้านอื่น",
    },
    exceptions: {
      title: "ร้านค้าที่มีข้อยกเว้น · {{count}}",
      description: "แสดงเฉพาะร้านค้าที่ต่างจากการตั้งค่าบัญชี ร้านอื่นอีก {{count}} ร้านใช้ตามและไม่แสดงที่นี่",
      search: "ค้นหาร้านค้า",
      empty: "ไม่มีข้อยกเว้น: ทุกร้านค้าใช้ตามการตั้งค่าบัญชี",
      noMatch: "ไม่พบร้านค้าที่ตรงกับการค้นหา",
      shop: "ร้านค้า",
      source: "วิธี",
      content: "เนื้อหาของร้านนี้",
      actions: "การทำงาน",
      change: "แก้ไข",
      failedBadge: "อัปเดตไม่สำเร็จ",
      pendingBadge: "กำลังอัปเดต",
      summary: "{{from}}–{{to}} จาก {{total}}",
      previous: "ก่อนหน้า",
      next: "ถัดไป",
    },
    modes: {
      INHERIT: "ใช้ตามการตั้งค่าบัญชี",
      APPEND: "ต่อท้ายการตั้งค่าบัญชี",
      OWN: "ใช้ของตัวเอง",
    },
    modeHint: {
      INHERIT: "เหมือนร้านอื่นทุกประการ",
      APPEND: "ส่วนที่ใช้ร่วมกันคงเดิม เพิ่มเฉพาะส่วนที่ต่าง",
      OWN: "ไม่ได้รับผลจากการตั้งค่าบัญชี",
    },
    dialog: {
      market: "ตลาด: {{market}}",
      source: "แหล่งที่มา",
      addition: "ข้อความที่เพิ่มสำหรับร้านนี้",
      preview: "สิ่งที่ AI เห็นจริงในร้านนี้",
      sections: {
        platform: "กฎของแพลตฟอร์ม",
        platformHint: "เหมือนกันทุกผู้ขาย ดูแลโดยเรา",
        account: "การตั้งค่าบัญชี",
        addition: "ส่วนที่ร้านเพิ่ม",
        own: "เนื้อหาของร้านเอง",
      },
      footerHint: "หากภายหลังคุณแก้พรอมต์โดยตรงในร้านค้า จะกลายเป็น “ใช้ของตัวเอง” โดยอัตโนมัติ",
      save: "บันทึก",
    },
    errors: {
      SHOP_SETTING_VALUE_INVALID: "บันทึกเนื้อหานี้ไม่ได้ โปรดตรวจสอบว่าไม่ว่างและไม่ยาวเกินไป",
      SHOP_SETTING_DEFAULT_REQUIRED: "ไม่มีการตั้งค่าบัญชีแล้ว โปรดสร้างก่อน",
      SHOP_SETTING_DEFAULT_EXISTS: "มีการตั้งค่าบัญชีอยู่แล้ว โปรดโหลดหน้าใหม่เพื่อดู",
      SHOP_SETTING_APPEND_NOT_SUPPORTED: "การตั้งค่านี้ต่อท้ายไม่ได้ โปรดเลือกตัวเลือกอื่น",
      generic: "เกิดข้อผิดพลาด โปรดลองอีกครั้ง",
    },
  },
  tutorial: {
    customerServiceRules: {
      welcomeTitle: "กฎการบริการลูกค้า",
      welcomeBody:
        "ตั้งกฎที่ AI ปฏิบัติตามครั้งเดียวสำหรับทั้งบัญชี ร้านค้าจะใช้ตาม และคุณจัดการเฉพาะร้านที่แตกต่าง",
      accountTitle: "การตั้งค่าบัญชี",
      accountBody:
        "เขียนพรอมต์ธุรกิจที่นี่ หรือเริ่มจากร้านที่ปรับไว้ดีแล้ว ร้านที่มีพรอมต์เหมือนกันทุกตัวอักษรจะใช้ตามโดยอัตโนมัติ",
      exceptionsTitle: "ร้านค้าที่มีข้อยกเว้น",
      exceptionsBody:
        "ร้านที่ใช้พรอมต์ของตัวเองหรือต่อท้ายการตั้งค่าบัญชีจะแสดงที่นี่ เปลี่ยนร้านให้ใช้ตาม ต่อท้าย หรือใช้ของตัวเองได้",
    },
  },
};

export const SHOP_SETTING_TRANSLATIONS = {
  en,
  zh,
  de,
  es,
  fr,
  id,
  it,
  th,
} as const satisfies Record<SupportedLanguageCode, ShopSettingTranslations>;
