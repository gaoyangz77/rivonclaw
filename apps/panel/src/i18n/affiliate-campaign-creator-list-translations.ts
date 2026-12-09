// ADR-106: copy for creator-list campaigns (strategy card, upload section, progress detail).
// Nested under `ecommerce.affiliateCampaign.creatorList`; every locale carries every key.

const en = {
  strategyKicker: "Your list",
  strategyTitle: "Creator list",
  strategyDescription:
    "Upload a list of creator usernames to reach those exact creators—no searching or filtering.",
  strategyOrder:
    "Creators already on record match immediately. The rest are searched on TikTok one by one, in a queue shared by all campaigns, which can take a long time.",
  sectionTitle: "Creator list",
  sectionDescription:
    "Download the template, enter one creator username per row in the creator_username column, and upload the file (.xlsx, .xls, or .csv).",
  downloadTemplate: "Download template",
  uploadFile: "Upload list",
  replaceFile: "Replace list",
  reading: "Reading file…",
  readFailed: "Couldn't read the file. Upload an .xlsx, .xls, or .csv file.",
  missingColumn: "The first row must use the header creator_username. Use the template.",
  noRows: "No usernames found below the header row.",
  summaryValid: "{{count}} usernames",
  summaryDuplicates: "{{count}} duplicates removed",
  summaryInvalid: "{{count}} invalid usernames",
  invalidRow: "Row {{row}}: {{value}}",
  invalidMore: "and {{count}} more rows",
  tooMany: "Lists can hold up to {{max}} usernames; this file has {{count}}.",
  listRequired: "Upload a creator list before continuing.",
  existingList:
    "Current list: {{total}} usernames. Uploading a new file replaces it; creators you've already contacted won't be contacted again.",
  lookupNote:
    "Creators already on record match immediately. The rest are searched on TikTok one by one, in a queue shared by all campaigns, which can take a long time. Progress appears in campaign details.",
  selectionSummary: "Reaches only the creators in your uploaded list",
  screeningHint:
    "Creators on your list skip AI screening and don't receive an AI score. Protection, cooldown, and duplicate-contact rules still apply.",
  notScreened: "From your list",
  template: {
    instructionsSheetName: "Instructions",
    field: "Field",
    requirement: "Requirement",
    instructions: "How to fill",
    example: "Example",
    required: "Required",
    usernameHint:
      "One creator username per row. Leading @ symbols and pasted profile URLs are accepted. Letters, numbers, periods, and underscores only (up to 24 characters). Maximum {{max}} usernames.",
  },
  confirmTitle: "Creator source",
  confirmValue: "Creator list · {{count}} usernames",
  detail: {
    viewList: "View creator list",
    hideList: "Hide creator list",
    title: "Creator list progress",
    resolved: "Matched",
    pendingLookup: "Queued",
    pendingShort: "{{count}} queued",
    queuedTitle: "{{count}} creators are still queued",
    queuedFound: "The {{count}} creators already found are being contacted as usual. You don't need to wait for the whole list.",
    waitingTitle: "Every creator found has been contacted; {{count}} are still queued",
    waitingBody: "Each creator is contacted as soon as they are found. You don't need to do anything.",
    queueReason: "These creators have to be searched on TikTok one by one. TikTok limits how many searches we can run, and all campaigns share that queue, so it is slow.",
    notFound: "Not found",
    ambiguous: "Ambiguous",
    lookupFailed: "Lookup failed",
    fed: "Sent to outreach",
    problemTitle: "Unmatched usernames",
    problemEmpty: "Every username has been matched or is still queued.",
    loadMore: "Load more",
    loadFailed: "Couldn't load the creator list.",
  },
  status: {
    PENDING_LOOKUP: "Queued",
    RESOLVED: "Matched",
    NOT_FOUND: "Not found",
    AMBIGUOUS: "Ambiguous",
    LOOKUP_FAILED: "Lookup failed",
  },
  source: {
    IDENTITY_STORE: "Already on record",
    MARKETPLACE_SEARCH: "Found via search",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Every creator in your list has been reached. Upload more usernames to continue.",
  },
  readinessListEmpty: "Your creator list is empty. Upload a list to get started.",
  errors: {
    required: "Upload a creator list before continuing.",
    tooLarge: "This list is too large. A list can hold up to 5,000 usernames.",
    usernameInvalid: "Some usernames are invalid: {{rows}}",
    overBdLimit: "This list has {{count}} creators, which exceeds the limit of {{max}} per list for Creator Managers. Shorten the list and upload it again.",
    notAllowed:
      "A creator list can only be used when the campaign is created with the Creator list strategy.",
    sourceImmutable: "You can't change how creators are selected after creating a campaign.",
  },
};

export type CreatorListCopy = typeof en;

const zh: CreatorListCopy = {
  strategyKicker: "按名单",
  strategyTitle: "达人名单",
  strategyDescription: "上传达人用户名名单，只联系名单里的达人，不做搜索和筛选。",
  strategyOrder:
    "系统里已有记录的达人会立即匹配。其余的要逐个在 TikTok 上搜索，所有计划一起排队，可能要等较长时间。",
  sectionTitle: "达人名单",
  sectionDescription:
    "下载模板，在 creator_username 列中每行填一个达人用户名，然后上传文件（.xlsx、.xls 或 .csv）。",
  downloadTemplate: "下载模板",
  uploadFile: "上传名单",
  replaceFile: "替换名单",
  reading: "正在读取文件…",
  readFailed: "无法读取该文件，请上传 .xlsx、.xls 或 .csv 文件。",
  missingColumn: "第一行必须是表头 creator_username，请使用模板。",
  noRows: "表头下方没有用户名。",
  summaryValid: "{{count}} 个用户名",
  summaryDuplicates: "已去除 {{count}} 个重复",
  summaryInvalid: "{{count}} 行不是有效的用户名",
  invalidRow: "第 {{row}} 行：{{value}}",
  invalidMore: "另有 {{count}} 行",
  tooMany: "名单最多 {{max}} 个用户名，该文件有 {{count}} 个。",
  listRequired: "请先上传达人名单再继续。",
  existingList: "当前名单：{{total}} 个用户名。上传新文件会替换它；已联系过的达人不会被重复联系。",
  lookupNote:
    "系统里已有记录的达人会立即匹配。其余的要逐个在 TikTok 上搜索，所有计划一起排队，可能要等较长时间。进度显示在计划详情中。",
  selectionSummary: "只联系你上传名单中的达人",
  screeningHint: "名单中的达人不做筛选，也没有 AI 评分。保护期、冷却期和已联系过的规则仍然适用。",
  notScreened: "来自名单",
  template: {
    instructionsSheetName: "填写说明",
    field: "字段",
    requirement: "是否必填",
    instructions: "填写方式",
    example: "示例",
    required: "必填",
    usernameHint:
      "每行一个达人用户名，可以带开头的 @，也可以直接粘贴主页链接。仅限字母、数字、点和下划线，最长 24 个字符。最多 {{max}} 个用户名。",
  },
  confirmTitle: "达人来源",
  confirmValue: "达人名单 · {{count}} 个用户名",
  detail: {
    viewList: "查看达人名单",
    hideList: "收起达人名单",
    title: "达人名单进度",
    resolved: "已匹配",
    pendingLookup: "排队中",
    pendingShort: "排队 {{count}}",
    queuedTitle: "还有 {{count}} 位达人在排队中",
    queuedFound: "已经找到的 {{count}} 位达人照常联系，不用等全部查完。",
    waitingTitle: "找到的达人都联系过了，还有 {{count}} 位在排队中",
    waitingBody: "查到一位就联系一位，计划不用你操作。",
    queueReason: "这些达人要逐个在 TikTok 上搜索。TikTok 限制了搜索次数，所有计划一起排队，所以比较慢。",
    notFound: "未找到",
    ambiguous: "不唯一",
    lookupFailed: "查找失败",
    fed: "已进入联系流程",
    problemTitle: "未能匹配的用户名",
    problemEmpty: "所有用户名都已匹配或仍在排队中。",
    loadMore: "加载更多",
    loadFailed: "无法加载名单。",
  },
  status: {
    PENDING_LOOKUP: "排队中",
    RESOLVED: "已匹配",
    NOT_FOUND: "未找到",
    AMBIGUOUS: "不唯一",
    LOOKUP_FAILED: "查找失败",
  },
  source: {
    IDENTITY_STORE: "已知达人",
    MARKETPLACE_SEARCH: "搜索找到",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED: "名单中的达人已全部使用，上传更多用户名即可继续。",
  },
  readinessListEmpty: "达人名单为空，请上传名单后开始。",
  errors: {
    required: "请先上传达人名单再继续。",
    tooLarge: "达人名单过大，名单最多 5,000 个用户名。",
    usernameInvalid: "部分用户名无效：{{rows}}",
    overBdLimit: "名单有 {{count}} 位达人，超过了卖家设置的 BD 每张名单最多 {{max}} 人。请删减后重新上传。",
    notAllowed: "只有以达人名单方式创建的计划才能使用达人名单。",
    sourceImmutable: "计划创建后，不能更改达人的选择方式。",
  },
};

const de: CreatorListCopy = {
  strategyKicker: "Ihre Liste",
  strategyTitle: "Creator-Liste",
  strategyDescription:
    "Laden Sie eine Liste von Creator-Benutzernamen hoch und erreichen Sie genau diese Creator. Es wird nichts gesucht oder gefiltert.",
  strategyOrder:
    "Creator, die wir bereits erfasst haben, werden sofort zugeordnet. Die übrigen werden einzeln auf TikTok gesucht, in einer Warteschlange für alle Kampagnen; das kann lange dauern.",
  sectionTitle: "Creator-Liste",
  sectionDescription:
    "Laden Sie die Vorlage herunter, tragen Sie pro Zeile einen Creator-Benutzernamen in die Spalte creator_username ein und laden Sie die Datei hoch (.xlsx, .xls oder .csv).",
  downloadTemplate: "Vorlage herunterladen",
  uploadFile: "Liste hochladen",
  replaceFile: "Liste ersetzen",
  reading: "Datei wird gelesen…",
  readFailed:
    "Die Datei konnte nicht gelesen werden. Laden Sie eine .xlsx-, .xls- oder .csv-Datei hoch.",
  missingColumn:
    "Die erste Zeile muss die Kopfzeile creator_username sein. Verwenden Sie die Vorlage.",
  noRows: "Unter der Kopfzeile stehen keine Benutzernamen.",
  summaryValid: "{{count}} Benutzernamen",
  summaryDuplicates: "{{count}} Duplikate entfernt",
  summaryInvalid: "{{count}} Zeilen sind keine gültigen Benutzernamen",
  invalidRow: "Zeile {{row}}: {{value}}",
  invalidMore: "und {{count}} weitere Zeilen",
  tooMany: "Eine Liste kann höchstens {{max}} Benutzernamen enthalten; diese Datei hat {{count}}.",
  listRequired: "Laden Sie eine Creator-Liste hoch, bevor Sie fortfahren.",
  existingList:
    "Aktuelle Liste: {{total}} Benutzernamen. Ein neuer Upload ersetzt sie; bereits erreichte Creator werden nicht erneut erreicht.",
  lookupNote:
    "Creator, die wir bereits erfasst haben, werden sofort zugeordnet. Die übrigen werden einzeln auf TikTok gesucht, in einer Warteschlange für alle Kampagnen; das kann lange dauern. Der Fortschritt erscheint in den Kampagnendetails.",
  selectionSummary: "Erreicht genau die Creator Ihrer hochgeladenen Liste",
  screeningHint:
    "Creator auf Ihrer Liste werden nicht gefiltert und erhalten keine KI-Bewertung. Schutz-, Wartezeit- und Bereits-kontaktiert-Regeln gelten weiterhin.",
  notScreened: "Aus Ihrer Liste",
  template: {
    instructionsSheetName: "Anleitung",
    field: "Feld",
    requirement: "Pflichtangabe",
    instructions: "So füllen Sie es aus",
    example: "Beispiel",
    required: "Erforderlich",
    usernameHint:
      "Ein Creator-Benutzername pro Zeile. Ein führendes @ und eingefügte Profil-Links sind erlaubt. Nur Buchstaben, Ziffern, Punkte und Unterstriche, höchstens 24 Zeichen. Höchstens {{max}} Benutzernamen.",
  },
  confirmTitle: "Creator-Quelle",
  confirmValue: "Creator-Liste · {{count}} Benutzernamen",
  detail: {
    viewList: "Creator-Liste anzeigen",
    hideList: "Creator-Liste ausblenden",
    title: "Fortschritt der Creator-Liste",
    resolved: "Zugeordnet",
    pendingLookup: "In der Warteschlange",
    pendingShort: "{{count}} wartend",
    queuedTitle: "{{count}} Creator warten noch in der Warteschlange",
    queuedFound: "Die {{count}} bereits gefundenen Creator werden wie gewohnt kontaktiert. Sie müssen nicht auf die ganze Liste warten.",
    waitingTitle: "Alle gefundenen Creator wurden kontaktiert; {{count}} warten noch",
    waitingBody: "Jeder Creator wird kontaktiert, sobald er gefunden ist. Sie müssen nichts tun.",
    queueReason: "Diese Creator müssen einzeln auf TikTok gesucht werden. TikTok begrenzt die Zahl der Suchen, und alle Kampagnen teilen sich die Warteschlange, daher dauert es.",
    notFound: "Nicht gefunden",
    ambiguous: "Nicht eindeutig",
    lookupFailed: "Suche fehlgeschlagen",
    fed: "An die Ansprache übergeben",
    problemTitle: "Benutzernamen, die nicht zugeordnet werden konnten",
    problemEmpty: "Jeder Benutzername wurde zugeordnet oder wartet noch.",
    loadMore: "Mehr laden",
    loadFailed: "Die Liste konnte nicht geladen werden.",
  },
  status: {
    PENDING_LOOKUP: "In der Warteschlange",
    RESOLVED: "Zugeordnet",
    NOT_FOUND: "Nicht gefunden",
    AMBIGUOUS: "Nicht eindeutig",
    LOOKUP_FAILED: "Suche fehlgeschlagen",
  },
  source: {
    IDENTITY_STORE: "Bereits bekannt",
    MARKETPLACE_SEARCH: "Per Suche gefunden",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Alle Creator Ihrer Liste wurden verwendet. Laden Sie weitere Benutzernamen hoch, um fortzufahren.",
  },
  readinessListEmpty: "Die Creator-Liste ist leer. Laden Sie eine Liste hoch, um zu starten.",
  errors: {
    required: "Laden Sie eine Creator-Liste hoch, bevor Sie fortfahren.",
    tooLarge:
      "Die Creator-Liste ist zu groß. Eine Liste kann höchstens 5.000 Benutzernamen enthalten.",
    usernameInvalid: "Einige Benutzernamen sind ungültig: {{rows}}",
    overBdLimit: "Die Liste enthält {{count}} Creator und überschreitet das vom Verkäufer festgelegte Limit von {{max}} pro Liste für BDs. Kürze die Liste und lade sie erneut hoch.",
    notAllowed:
      "Eine Creator-Liste kann nur verwendet werden, wenn die Kampagne mit der Strategie „Creator-Liste“ erstellt wird.",
    sourceImmutable:
      "Die Auswahl der Creator kann nach dem Erstellen der Kampagne nicht mehr geändert werden.",
  },
};

const es: CreatorListCopy = {
  strategyKicker: "Tu lista",
  strategyTitle: "Lista de creadores",
  strategyDescription:
    "Sube una lista de nombres de usuario de creadores y llega exactamente a esos creadores. No se busca ni se filtra nada.",
  strategyOrder:
    "Los creadores que ya tenemos registrados se emparejan al instante. El resto se busca uno a uno en TikTok, en una cola compartida por todas las campañas, y puede tardar bastante.",
  sectionTitle: "Lista de creadores",
  sectionDescription:
    "Descarga la plantilla, escribe un nombre de usuario de creador por fila en la columna creator_username y sube el archivo (.xlsx, .xls o .csv).",
  downloadTemplate: "Descargar plantilla",
  uploadFile: "Subir lista",
  replaceFile: "Reemplazar lista",
  reading: "Leyendo el archivo…",
  readFailed: "No se pudo leer el archivo. Sube un archivo .xlsx, .xls o .csv.",
  missingColumn: "La primera fila debe ser el encabezado creator_username. Usa la plantilla.",
  noRows: "El archivo no tiene nombres de usuario debajo del encabezado.",
  summaryValid: "{{count}} nombres de usuario",
  summaryDuplicates: "{{count}} duplicados eliminados",
  summaryInvalid: "{{count}} filas no son nombres de usuario válidos",
  invalidRow: "Fila {{row}}: {{value}}",
  invalidMore: "y {{count}} filas más",
  tooMany: "Una lista admite como máximo {{max}} nombres de usuario; este archivo tiene {{count}}.",
  listRequired: "Sube una lista de creadores antes de continuar.",
  existingList:
    "Lista actual: {{total}} nombres de usuario. Al subir un archivo nuevo se reemplaza; los creadores ya contactados no se vuelven a contactar.",
  lookupNote:
    "Los creadores que ya tenemos registrados se emparejan al instante. El resto se busca uno a uno en TikTok, en una cola compartida por todas las campañas, y puede tardar bastante. El progreso aparece en los detalles de la campaña.",
  selectionSummary: "Llega exactamente a los creadores de tu lista subida",
  screeningHint:
    "Los creadores de tu lista no se filtran ni reciben puntuación de la IA. Siguen aplicándose las reglas de protección, de enfriamiento y de ya contactados.",
  notScreened: "De tu lista",
  template: {
    instructionsSheetName: "Instrucciones",
    field: "Campo",
    requirement: "Requisito",
    instructions: "Cómo rellenarlo",
    example: "Ejemplo",
    required: "Obligatorio",
    usernameHint:
      "Un nombre de usuario de creador por fila. Se acepta una @ inicial y enlaces de perfil pegados. Solo letras, dígitos, puntos y guiones bajos, hasta 24 caracteres. Como máximo {{max}} nombres de usuario.",
  },
  confirmTitle: "Origen de los creadores",
  confirmValue: "Lista de creadores · {{count}} nombres de usuario",
  detail: {
    viewList: "Ver lista de creadores",
    hideList: "Ocultar lista de creadores",
    title: "Progreso de la lista de creadores",
    resolved: "Emparejados",
    pendingLookup: "En cola",
    pendingShort: "{{count}} en cola",
    queuedTitle: "Quedan {{count}} creadores en cola",
    queuedFound: "Los {{count}} creadores ya encontrados se contactan con normalidad. No hace falta esperar a toda la lista.",
    waitingTitle: "Ya se contactó a todos los creadores encontrados; quedan {{count}} en cola",
    waitingBody: "Cada creador se contacta en cuanto se encuentra. No tienes que hacer nada.",
    queueReason: "Estos creadores se buscan uno a uno en TikTok. TikTok limita el número de búsquedas y todas las campañas comparten la cola, por eso va lento.",
    notFound: "No encontrados",
    ambiguous: "Ambiguos",
    lookupFailed: "Búsqueda fallida",
    fed: "Enviados a contacto",
    problemTitle: "Nombres de usuario que no se pudieron emparejar",
    problemEmpty: "Todos los nombres de usuario están emparejados o siguen en cola.",
    loadMore: "Cargar más",
    loadFailed: "No se pudo cargar la lista.",
  },
  status: {
    PENDING_LOOKUP: "En cola",
    RESOLVED: "Emparejado",
    NOT_FOUND: "No encontrado",
    AMBIGUOUS: "Ambiguo",
    LOOKUP_FAILED: "Búsqueda fallida",
  },
  source: {
    IDENTITY_STORE: "Ya conocido",
    MARKETPLACE_SEARCH: "Encontrado por búsqueda",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Se han usado todos los creadores de tu lista. Sube más nombres de usuario para continuar.",
  },
  readinessListEmpty: "La lista de creadores está vacía. Sube una lista para empezar.",
  errors: {
    required: "Sube una lista de creadores antes de continuar.",
    tooLarge:
      "La lista de creadores es demasiado grande. Una lista admite como máximo 5.000 nombres de usuario.",
    usernameInvalid: "Algunos nombres de usuario no son válidos: {{rows}}",
    overBdLimit: "La lista tiene {{count}} creadores y supera el límite de {{max}} por lista que el vendedor fijó para los BD. Acorta la lista y vuelve a subirla.",
    notAllowed:
      "Una lista de creadores solo se puede usar cuando la campaña se crea con la estrategia de lista de creadores.",
    sourceImmutable:
      "La forma de elegir creadores no se puede cambiar después de crear la campaña.",
  },
};

const fr: CreatorListCopy = {
  strategyKicker: "Votre liste",
  strategyTitle: "Liste de créateurs",
  strategyDescription:
    "Importez une liste de noms d’utilisateur de créateurs et contactez exactement ces créateurs. Rien n’est recherché ni filtré.",
  strategyOrder:
    "Les créateurs déjà connus sont associés immédiatement. Les autres sont recherchés un par un sur TikTok, dans une file partagée par toutes les campagnes, ce qui peut prendre du temps.",
  sectionTitle: "Liste de créateurs",
  sectionDescription:
    "Téléchargez le modèle, saisissez un nom d’utilisateur de créateur par ligne dans la colonne creator_username, puis importez le fichier (.xlsx, .xls ou .csv).",
  downloadTemplate: "Télécharger le modèle",
  uploadFile: "Importer la liste",
  replaceFile: "Remplacer la liste",
  reading: "Lecture du fichier…",
  readFailed: "Le fichier n’a pas pu être lu. Importez un fichier .xlsx, .xls ou .csv.",
  missingColumn: "La première ligne doit être l’en-tête creator_username. Utilisez le modèle.",
  noRows: "Le fichier ne contient aucun nom d’utilisateur sous l’en-tête.",
  summaryValid: "{{count}} noms d’utilisateur",
  summaryDuplicates: "{{count}} doublons supprimés",
  summaryInvalid: "{{count}} lignes ne sont pas des noms d’utilisateur valides",
  invalidRow: "Ligne {{row}} : {{value}}",
  invalidMore: "et {{count}} lignes de plus",
  tooMany:
    "Une liste peut contenir au plus {{max}} noms d’utilisateur ; ce fichier en contient {{count}}.",
  listRequired: "Importez une liste de créateurs avant de continuer.",
  existingList:
    "Liste actuelle : {{total}} noms d’utilisateur. Importer un nouveau fichier la remplace ; les créateurs déjà contactés ne le sont pas de nouveau.",
  lookupNote:
    "Les créateurs déjà connus sont associés immédiatement. Les autres sont recherchés un par un sur TikTok, dans une file partagée par toutes les campagnes, ce qui peut prendre du temps. La progression s'affiche dans les détails de la campagne.",
  selectionSummary: "Contacte exactement les créateurs de votre liste importée",
  screeningHint:
    "Les créateurs de votre liste ne sont pas filtrés et n’ont pas de note de l’IA. Les règles de protection, de délai d’attente et de contact déjà établi s’appliquent toujours.",
  notScreened: "De votre liste",
  template: {
    instructionsSheetName: "Instructions",
    field: "Champ",
    requirement: "Obligation",
    instructions: "Comment remplir",
    example: "Exemple",
    required: "Obligatoire",
    usernameHint:
      "Un nom d’utilisateur de créateur par ligne. Un @ initial et des liens de profil collés sont acceptés. Lettres, chiffres, points et tirets bas uniquement, 24 caractères au maximum. {{max}} noms d’utilisateur au plus.",
  },
  confirmTitle: "Source des créateurs",
  confirmValue: "Liste de créateurs · {{count}} noms d’utilisateur",
  detail: {
    viewList: "Voir la liste de créateurs",
    hideList: "Masquer la liste de créateurs",
    title: "Avancement de la liste de créateurs",
    resolved: "Associés",
    pendingLookup: "En file d'attente",
    pendingShort: "{{count}} en attente",
    queuedTitle: "{{count}} créateurs sont encore en file d'attente",
    queuedFound: "Les {{count}} créateurs déjà trouvés sont contactés normalement. Inutile d'attendre toute la liste.",
    waitingTitle: "Tous les créateurs trouvés ont été contactés ; {{count}} sont encore en attente",
    waitingBody: "Chaque créateur est contacté dès qu'il est trouvé. Vous n'avez rien à faire.",
    queueReason: "Ces créateurs doivent être recherchés un par un sur TikTok. TikTok limite le nombre de recherches et toutes les campagnes partagent la file, c'est donc lent.",
    notFound: "Introuvables",
    ambiguous: "Ambigus",
    lookupFailed: "Recherche échouée",
    fed: "Transmis à la prise de contact",
    problemTitle: "Noms d’utilisateur qui n’ont pas pu être associés",
    problemEmpty: "Chaque nom d'utilisateur est associé ou encore en file d'attente.",
    loadMore: "Charger plus",
    loadFailed: "La liste n’a pas pu être chargée.",
  },
  status: {
    PENDING_LOOKUP: "En file d'attente",
    RESOLVED: "Associé",
    NOT_FOUND: "Introuvable",
    AMBIGUOUS: "Ambigu",
    LOOKUP_FAILED: "Recherche échouée",
  },
  source: {
    IDENTITY_STORE: "Déjà connu",
    MARKETPLACE_SEARCH: "Trouvé par recherche",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Tous les créateurs de votre liste ont été utilisés. Importez d’autres noms d’utilisateur pour continuer.",
  },
  readinessListEmpty: "La liste de créateurs est vide. Importez une liste pour commencer.",
  errors: {
    required: "Importez une liste de créateurs avant de continuer.",
    tooLarge:
      "La liste de créateurs est trop volumineuse. Une liste peut contenir au plus 5 000 noms d’utilisateur.",
    usernameInvalid: "Certains noms d’utilisateur ne sont pas valides : {{rows}}",
    overBdLimit: "La liste contient {{count}} créateurs, au-delà de la limite de {{max}} par liste fixée par le vendeur pour les BD. Raccourcissez la liste et importez-la de nouveau.",
    notAllowed:
      "Une liste de créateurs ne peut être utilisée que si la campagne est créée avec la stratégie de liste de créateurs.",
    sourceImmutable:
      "La façon de choisir les créateurs ne peut plus être modifiée après la création de la campagne.",
  },
};

const id: CreatorListCopy = {
  strategyKicker: "Daftar Anda",
  strategyTitle: "Daftar kreator",
  strategyDescription:
    "Unggah daftar username kreator dan jangkau tepat kreator tersebut. Tidak ada pencarian atau penyaringan.",
  strategyOrder:
    "Kreator yang sudah tercatat langsung dicocokkan. Sisanya dicari satu per satu di TikTok, dalam antrean bersama semua kampanye, dan bisa memakan waktu lama.",
  sectionTitle: "Daftar kreator",
  sectionDescription:
    "Unduh templat, isi satu username kreator per baris pada kolom creator_username, lalu unggah file (.xlsx, .xls, atau .csv).",
  downloadTemplate: "Unduh templat",
  uploadFile: "Unggah daftar",
  replaceFile: "Ganti daftar",
  reading: "Membaca file…",
  readFailed: "File tidak dapat dibaca. Unggah file .xlsx, .xls, atau .csv.",
  missingColumn: "Baris pertama harus berupa header creator_username. Gunakan templat.",
  noRows: "File tidak memiliki username di bawah header.",
  summaryValid: "{{count}} username",
  summaryDuplicates: "{{count}} duplikat dihapus",
  summaryInvalid: "{{count}} baris bukan username yang valid",
  invalidRow: "Baris {{row}}: {{value}}",
  invalidMore: "dan {{count}} baris lainnya",
  tooMany: "Satu daftar maksimal berisi {{max}} username; file ini berisi {{count}}.",
  listRequired: "Unggah daftar kreator sebelum melanjutkan.",
  existingList:
    "Daftar saat ini: {{total}} username. Mengunggah file baru akan menggantinya; kreator yang sudah dihubungi tidak dihubungi lagi.",
  lookupNote:
    "Kreator yang sudah tercatat langsung dicocokkan. Sisanya dicari satu per satu di TikTok, dalam antrean bersama semua kampanye, dan bisa memakan waktu lama. Progresnya tampil di detail kampanye.",
  selectionSummary: "Menjangkau tepat kreator dalam daftar yang Anda unggah",
  screeningHint:
    "Kreator dalam daftar Anda tidak disaring dan tidak mendapat skor AI. Aturan perlindungan, masa jeda, dan sudah pernah dihubungi tetap berlaku.",
  notScreened: "Dari daftar Anda",
  template: {
    instructionsSheetName: "Petunjuk",
    field: "Kolom",
    requirement: "Persyaratan",
    instructions: "Cara mengisi",
    example: "Contoh",
    required: "Wajib",
    usernameHint:
      "Satu username kreator per baris. @ di depan dan tautan profil yang ditempel diterima. Hanya huruf, angka, titik, dan garis bawah, maksimal 24 karakter. Maksimal {{max}} username.",
  },
  confirmTitle: "Sumber kreator",
  confirmValue: "Daftar kreator · {{count}} username",
  detail: {
    viewList: "Lihat daftar kreator",
    hideList: "Sembunyikan daftar kreator",
    title: "Progres daftar kreator",
    resolved: "Cocok",
    pendingLookup: "Dalam antrean",
    pendingShort: "{{count}} mengantre",
    queuedTitle: "Masih ada {{count}} kreator dalam antrean",
    queuedFound: "{{count}} kreator yang sudah ditemukan tetap dihubungi seperti biasa. Tidak perlu menunggu seluruh daftar.",
    waitingTitle: "Semua kreator yang ditemukan sudah dihubungi; {{count}} masih dalam antrean",
    waitingBody: "Setiap kreator langsung dihubungi begitu ditemukan. Anda tidak perlu melakukan apa pun.",
    queueReason: "Kreator ini harus dicari satu per satu di TikTok. TikTok membatasi jumlah pencarian dan semua kampanye berbagi antrean yang sama, jadi prosesnya lambat.",
    notFound: "Tidak ditemukan",
    ambiguous: "Ambigu",
    lookupFailed: "Pencarian gagal",
    fed: "Diteruskan ke penjangkauan",
    problemTitle: "Username yang tidak dapat dicocokkan",
    problemEmpty: "Semua nama pengguna sudah cocok atau masih dalam antrean.",
    loadMore: "Muat lebih banyak",
    loadFailed: "Daftar tidak dapat dimuat.",
  },
  status: {
    PENDING_LOOKUP: "Dalam antrean",
    RESOLVED: "Cocok",
    NOT_FOUND: "Tidak ditemukan",
    AMBIGUOUS: "Ambigu",
    LOOKUP_FAILED: "Pencarian gagal",
  },
  source: {
    IDENTITY_STORE: "Sudah dikenal",
    MARKETPLACE_SEARCH: "Ditemukan lewat pencarian",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Semua kreator dalam daftar Anda sudah digunakan. Unggah lebih banyak username untuk melanjutkan.",
  },
  readinessListEmpty: "Daftar kreator kosong. Unggah daftar untuk memulai.",
  errors: {
    required: "Unggah daftar kreator sebelum melanjutkan.",
    tooLarge: "Daftar kreator terlalu besar. Satu daftar maksimal berisi 5.000 username.",
    usernameInvalid: "Beberapa username tidak valid: {{rows}}",
    overBdLimit: "Daftar berisi {{count}} kreator, melebihi batas {{max}} per daftar yang ditetapkan penjual untuk BD. Kurangi daftar lalu unggah ulang.",
    notAllowed:
      "Daftar kreator hanya dapat digunakan jika kampanye dibuat dengan strategi daftar kreator.",
    sourceImmutable: "Cara memilih kreator tidak dapat diubah setelah kampanye dibuat.",
  },
};

const it: CreatorListCopy = {
  strategyKicker: "La tua lista",
  strategyTitle: "Elenco creator",
  strategyDescription:
    "Carica un elenco di nomi utente di creator e raggiungi esattamente quei creator. Non viene cercato né filtrato nulla.",
  strategyOrder:
    "I creator che abbiamo già in archivio vengono abbinati subito. Gli altri vengono cercati uno per uno su TikTok, in una coda condivisa da tutte le campagne, e può volerci molto tempo.",
  sectionTitle: "Elenco creator",
  sectionDescription:
    "Scarica il modello, inserisci un nome utente di creator per riga nella colonna creator_username e carica il file (.xlsx, .xls o .csv).",
  downloadTemplate: "Scarica il modello",
  uploadFile: "Carica elenco",
  replaceFile: "Sostituisci elenco",
  reading: "Lettura del file…",
  readFailed: "Impossibile leggere il file. Carica un file .xlsx, .xls o .csv.",
  missingColumn: "La prima riga deve essere l’intestazione creator_username. Usa il modello.",
  noRows: "Il file non contiene nomi utente sotto l’intestazione.",
  summaryValid: "{{count}} nomi utente",
  summaryDuplicates: "{{count}} duplicati rimossi",
  summaryInvalid: "{{count}} righe non sono nomi utente validi",
  invalidRow: "Riga {{row}}: {{value}}",
  invalidMore: "e altre {{count}} righe",
  tooMany:
    "Un elenco può contenere al massimo {{max}} nomi utente; questo file ne contiene {{count}}.",
  listRequired: "Carica un elenco di creator prima di continuare.",
  existingList:
    "Elenco attuale: {{total}} nomi utente. Caricare un nuovo file lo sostituisce; i creator già contattati non vengono contattati di nuovo.",
  lookupNote:
    "I creator che abbiamo già in archivio vengono abbinati subito. Gli altri vengono cercati uno per uno su TikTok, in una coda condivisa da tutte le campagne, e può volerci molto tempo. L'avanzamento compare nei dettagli della campagna.",
  selectionSummary: "Raggiunge esattamente i creator del tuo elenco caricato",
  screeningHint:
    "I creator nel tuo elenco non vengono filtrati e non ricevono un punteggio dell’IA. Restano valide le regole di protezione, di attesa e di già contattati.",
  notScreened: "Dal tuo elenco",
  template: {
    instructionsSheetName: "Istruzioni",
    field: "Campo",
    requirement: "Requisito",
    instructions: "Come compilare",
    example: "Esempio",
    required: "Obbligatorio",
    usernameHint:
      "Un nome utente di creator per riga. Sono accettati una @ iniziale e i link al profilo incollati. Solo lettere, cifre, punti e trattini bassi, fino a 24 caratteri. Al massimo {{max}} nomi utente.",
  },
  confirmTitle: "Origine dei creator",
  confirmValue: "Elenco creator · {{count}} nomi utente",
  detail: {
    viewList: "Mostra elenco creator",
    hideList: "Nascondi elenco creator",
    title: "Avanzamento dell’elenco creator",
    resolved: "Abbinati",
    pendingLookup: "In coda",
    pendingShort: "{{count}} in coda",
    queuedTitle: "Ci sono ancora {{count}} creator in coda",
    queuedFound: "I {{count}} creator già trovati vengono contattati come al solito. Non serve aspettare tutto l'elenco.",
    waitingTitle: "Tutti i creator trovati sono stati contattati; {{count}} sono ancora in coda",
    waitingBody: "Ogni creator viene contattato appena viene trovato. Non devi fare nulla.",
    queueReason: "Questi creator vanno cercati uno per uno su TikTok. TikTok limita il numero di ricerche e tutte le campagne condividono la coda, quindi è lento.",
    notFound: "Non trovati",
    ambiguous: "Ambigui",
    lookupFailed: "Ricerca non riuscita",
    fed: "Passati al contatto",
    problemTitle: "Nomi utente che non è stato possibile abbinare",
    problemEmpty: "Ogni nome utente è stato abbinato o è ancora in coda.",
    loadMore: "Carica altri",
    loadFailed: "Impossibile caricare l’elenco.",
  },
  status: {
    PENDING_LOOKUP: "In coda",
    RESOLVED: "Abbinato",
    NOT_FOUND: "Non trovato",
    AMBIGUOUS: "Ambiguo",
    LOOKUP_FAILED: "Ricerca non riuscita",
  },
  source: {
    IDENTITY_STORE: "Già noto",
    MARKETPLACE_SEARCH: "Trovato con la ricerca",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED:
      "Tutti i creator del tuo elenco sono stati utilizzati. Carica altri nomi utente per continuare.",
  },
  readinessListEmpty: "L’elenco creator è vuoto. Carica un elenco per iniziare.",
  errors: {
    required: "Carica un elenco di creator prima di continuare.",
    tooLarge:
      "L’elenco creator è troppo grande. Un elenco può contenere al massimo 5.000 nomi utente.",
    usernameInvalid: "Alcuni nomi utente non sono validi: {{rows}}",
    overBdLimit: "La lista contiene {{count}} creator e supera il limite di {{max}} per lista fissato dal venditore per i BD. Accorcia la lista e caricala di nuovo.",
    notAllowed:
      "Un elenco creator può essere usato solo se la campagna è creata con la strategia elenco creator.",
    sourceImmutable:
      "Il modo di scegliere i creator non può essere modificato dopo la creazione della campagna.",
  },
};

const th: CreatorListCopy = {
  strategyKicker: "รายชื่อของคุณ",
  strategyTitle: "รายชื่อครีเอเตอร์",
  strategyDescription:
    "อัปโหลดรายชื่อผู้ใช้ของครีเอเตอร์ แล้วติดต่อเฉพาะครีเอเตอร์เหล่านั้นเท่านั้น ไม่มีการค้นหาหรือกรอง",
  strategyOrder:
    "ครีเอเตอร์ที่เรามีข้อมูลอยู่แล้วจะจับคู่ทันที ที่เหลือจะค้นหาบน TikTok ทีละคนในคิวที่ทุกแคมเปญใช้ร่วมกัน ซึ่งอาจใช้เวลานาน",
  sectionTitle: "รายชื่อครีเอเตอร์",
  sectionDescription:
    "ดาวน์โหลดเทมเพลต กรอกชื่อผู้ใช้ครีเอเตอร์ 1 รายต่อ 1 แถวในคอลัมน์ creator_username แล้วอัปโหลดไฟล์ (.xlsx, .xls หรือ .csv)",
  downloadTemplate: "ดาวน์โหลดเทมเพลต",
  uploadFile: "อัปโหลดรายชื่อ",
  replaceFile: "แทนที่รายชื่อ",
  reading: "กำลังอ่านไฟล์…",
  readFailed: "ไม่สามารถอ่านไฟล์ได้ กรุณาอัปโหลดไฟล์ .xlsx, .xls หรือ .csv",
  missingColumn: "แถวแรกต้องเป็นหัวคอลัมน์ creator_username กรุณาใช้เทมเพลต",
  noRows: "ไม่มีชื่อผู้ใช้ใต้หัวคอลัมน์ในไฟล์",
  summaryValid: "{{count}} ชื่อผู้ใช้",
  summaryDuplicates: "ลบรายการซ้ำแล้ว {{count}} รายการ",
  summaryInvalid: "{{count}} แถวไม่ใช่ชื่อผู้ใช้ที่ถูกต้อง",
  invalidRow: "แถว {{row}}: {{value}}",
  invalidMore: "และอีก {{count}} แถว",
  tooMany: "รายชื่อใส่ได้สูงสุด {{max}} ชื่อผู้ใช้ แต่ไฟล์นี้มี {{count}}",
  listRequired: "กรุณาอัปโหลดรายชื่อครีเอเตอร์ก่อนดำเนินการต่อ",
  existingList:
    "รายชื่อปัจจุบัน: {{total}} ชื่อผู้ใช้ การอัปโหลดไฟล์ใหม่จะแทนที่รายชื่อนี้ ครีเอเตอร์ที่ติดต่อไปแล้วจะไม่ถูกติดต่อซ้ำ",
  lookupNote:
    "ครีเอเตอร์ที่เรามีข้อมูลอยู่แล้วจะจับคู่ทันที ที่เหลือจะค้นหาบน TikTok ทีละคนในคิวที่ทุกแคมเปญใช้ร่วมกัน ซึ่งอาจใช้เวลานาน ความคืบหน้าแสดงในรายละเอียดแคมเปญ",
  selectionSummary: "ติดต่อเฉพาะครีเอเตอร์ในรายชื่อที่คุณอัปโหลดเท่านั้น",
  screeningHint:
    "ครีเอเตอร์ในรายชื่อของคุณจะไม่ถูกคัดกรองและไม่มีคะแนนจาก AI กฎการปกป้อง ช่วงพัก และเคยติดต่อแล้วยังคงใช้อยู่",
  notScreened: "จากรายชื่อของคุณ",
  template: {
    instructionsSheetName: "คำแนะนำ",
    field: "ฟิลด์",
    requirement: "ข้อกำหนด",
    instructions: "วิธีกรอก",
    example: "ตัวอย่าง",
    required: "จำเป็น",
    usernameHint:
      "ชื่อผู้ใช้ครีเอเตอร์ 1 รายต่อ 1 แถว รองรับ @ นำหน้าและลิงก์โปรไฟล์ที่วาง ใช้ได้เฉพาะตัวอักษร ตัวเลข จุด และขีดล่าง ยาวไม่เกิน 24 ตัวอักษร สูงสุด {{max}} ชื่อผู้ใช้",
  },
  confirmTitle: "แหล่งที่มาของครีเอเตอร์",
  confirmValue: "รายชื่อครีเอเตอร์ · {{count}} ชื่อผู้ใช้",
  detail: {
    viewList: "ดูรายชื่อครีเอเตอร์",
    hideList: "ซ่อนรายชื่อครีเอเตอร์",
    title: "ความคืบหน้าของรายชื่อครีเอเตอร์",
    resolved: "จับคู่แล้ว",
    pendingLookup: "อยู่ในคิว",
    pendingShort: "รอคิว {{count}}",
    queuedTitle: "ยังมีครีเอเตอร์ {{count}} คนอยู่ในคิว",
    queuedFound: "ครีเอเตอร์ {{count}} คนที่พบแล้วจะได้รับการติดต่อตามปกติ ไม่ต้องรอให้ครบทั้งรายชื่อ",
    waitingTitle: "ติดต่อครีเอเตอร์ที่พบครบแล้ว ยังมีอีก {{count}} คนอยู่ในคิว",
    waitingBody: "พบครีเอเตอร์คนใดก็จะติดต่อคนนั้นทันที คุณไม่ต้องทำอะไร",
    queueReason: "ครีเอเตอร์เหล่านี้ต้องค้นหาบน TikTok ทีละคน TikTok จำกัดจำนวนการค้นหา และทุกแคมเปญใช้คิวเดียวกัน จึงค่อนข้างช้า",
    notFound: "ไม่พบ",
    ambiguous: "ไม่ชัดเจน",
    lookupFailed: "ค้นหาไม่สำเร็จ",
    fed: "ส่งเข้าสู่การติดต่อแล้ว",
    problemTitle: "ชื่อผู้ใช้ที่จับคู่ไม่ได้",
    problemEmpty: "ชื่อผู้ใช้ทั้งหมดจับคู่แล้วหรือยังอยู่ในคิว",
    loadMore: "โหลดเพิ่ม",
    loadFailed: "ไม่สามารถโหลดรายชื่อได้",
  },
  status: {
    PENDING_LOOKUP: "อยู่ในคิว",
    RESOLVED: "จับคู่แล้ว",
    NOT_FOUND: "ไม่พบ",
    AMBIGUOUS: "ไม่ชัดเจน",
    LOOKUP_FAILED: "ค้นหาไม่สำเร็จ",
  },
  source: {
    IDENTITY_STORE: "รู้จักอยู่แล้ว",
    MARKETPLACE_SEARCH: "พบจากการค้นหา",
  },
  stopReason: {
    CREATOR_LIST_EXHAUSTED: "ครีเอเตอร์ในรายชื่อของคุณถูกใช้ครบแล้ว อัปโหลดชื่อผู้ใช้เพิ่มเพื่อดำเนินการต่อ",
  },
  readinessListEmpty: "รายชื่อครีเอเตอร์ว่างเปล่า กรุณาอัปโหลดรายชื่อเพื่อเริ่มต้น",
  errors: {
    required: "กรุณาอัปโหลดรายชื่อครีเอเตอร์ก่อนดำเนินการต่อ",
    tooLarge: "รายชื่อครีเอเตอร์ใหญ่เกินไป รายชื่อใส่ได้สูงสุด 5,000 ชื่อผู้ใช้",
    usernameInvalid: "ชื่อผู้ใช้บางรายการไม่ถูกต้อง: {{rows}}",
    overBdLimit: "รายชื่อมีครีเอเตอร์ {{count}} คน เกินขีดจำกัด {{max}} คนต่อรายชื่อที่ผู้ขายกำหนดสำหรับ BD โปรดลดรายชื่อแล้วอัปโหลดใหม่",
    notAllowed: "ใช้รายชื่อครีเอเตอร์ได้เฉพาะเมื่อสร้างแคมเปญด้วยกลยุทธ์รายชื่อครีเอเตอร์เท่านั้น",
    sourceImmutable: "ไม่สามารถเปลี่ยนวิธีเลือกครีเอเตอร์ได้หลังจากสร้างแคมเปญแล้ว",
  },
};

export const campaignCreatorListCopy = { en, zh, de, es, fr, id, it, th } as const;
