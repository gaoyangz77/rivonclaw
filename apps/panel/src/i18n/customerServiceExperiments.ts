const base = {
  subtitle:
    "Read live signals, maturity, and final outcomes from unpaid-order randomized experiments.",
  tabs: { label: "Experiment view", realtime: "Realtime", history: "History" },
  filters: {
    shop: "Shop",
    type: "Experiment type",
    allShops: "All shops",
    allTypes: "All experiment types",
    searchShops: "Search shops",
    searchExperiments: "Search experiments",
  },
  terms: {
    control: "Control",
    treatment: "Reachout-eligible traffic",
    productionConfig: "Current production configuration",
    configExploration: "Configuration optimization traffic",
  },
  duration: { minute: "{{count}} min", hour: "{{count}} hr", day: "{{count}} day" },
  types: { holdout: "Incrementality holdout", config: "Configuration A/B test" },
  status: { RUNNING: "Running", STOPPED_MATURING: "Ended", FINAL: "Final" },
  dataStatus: { PROVISIONAL: "Provisional", FINAL: "Final" },
  actions: {
    NO_REACHOUT: "No reachout",
    CONTINUE: "Standard reachout",
    APPLY_CONFIG: "Apply configuration",
  },
  metrics: {
    PAYMENT_WITHIN_WINDOW: "Payment rate within the observation period",
    GMV_PER_ASSIGNED_ORDER: "GMV per assigned order",
    UNITS_PER_ASSIGNED_ORDER: "Units per assigned order",
    PAYMENT_LATENCY: "Payment latency",
    MESSAGE_SEND_FAILURE_RATE: "Message send failure rate",
  },
  ranges: {
    REALTIME_6H: "Last 6 hours",
    REALTIME_24H: "Last 24 hours",
    REALTIME_72H: "Last 72 hours",
    DAILY_30D: "Last 30 days",
    DAILY_90D: "Last 90 days",
  },
  kpis: {
    assigned: "Assigned",
    matured: "Matured",
    variants: "Variants",
    srm: "Allocation quality",
    started: "Started",
    healthy: "Healthy",
    review: "Review SRM",
  },
  asOf: "Data as of {{time}}",
  experimentList: "Experiments",
  liveQueue: "Live queue",
  archive: "Final archive",
  variants: "variants",
  sampleSize: "Sample {{value}}",
  unknownShop: "Unknown shop",
  loadMore: "Load more",
  loadFailed: "Failed to load experiment data",
  emptyTitle: "No experiments in this view",
  emptyBody: "Try another shop, experiment type, or switch between realtime and history.",
  allocation: "Traffic & configurations",
  allocationHint: "Variant percentages are calculated within experiment traffic.",
  actualAllocationHint:
    "Observed share of assigned orders. Incrementality compares only Control with the current production configuration A.",
  actualAssignedOrders: "{{count}} assigned orders",
  excludedFromIncrementality: "Analyzed in the configuration test; excluded from incrementality",
  noReachout: "No message configuration",
  usesBaseConfiguration: "Uses the shop's base reachout configuration",
  viewConfiguration: "View configuration",
  configurationTitle: "{{variant}} configuration",
  configurationSubtitle: "The immutable reachout plan assigned to this experiment variant.",
  stageLabel: "Stage {{index}}",
  enabledStage: "Enabled",
  disabledStage: "Disabled",
  afterOrder: "{{minutes}} minutes after order",
  messageTemplate: "Message template",
  configurationUnavailable: "The settings used in this past experiment are unavailable.",
  analysis: "Outcome signal",
  comparisons: "Statistical comparisons",
  comparisonHint:
    "Randomized comparisons only. Live results may still change until the orders reach their final result.",
  noTrend: "No trend data is available for this range.",
  noComparison: "No statistical comparison is available yet.",
  awaitingMaturityTitle: "Waiting for the first orders to reach a result",
  awaitingMaturityBody:
    "{{assigned}} grouped orders are still within the fixed observation period. The next ones are expected to reach a result around {{time}}. Comparing payment rates earlier would skew the experiment.",
  comparisonAwaitingTitle: "Statistical comparison is not ready",
  comparisonAwaitingBody:
    "A comparison appears once both the control group and the reachout group have orders with a result. The next ones are expected around {{time}}.",
  curve: {
    paymentProgress: "Payment progress",
    metricTrend: "Metric trend",
    estimatorLabel: "Payment-progress estimator",
    modelEstimator: "Modeled signal",
    modelEstimatorHint: "Same natural payment pattern for all groups before reachout",
    rawEstimator: "Raw steps",
    rawEstimatorHint: "Worked out straight from the data",
    asOf: "Estimated {{time}}",
    focusedScale: "Focused scale {{low}}–{{high}}%",
    timeWindow: "Time window",
    fullWindow: "Full",
    resetWindow: "Reset range",
    dragHint: "Drag horizontally on the chart to zoom into any range",
    searchVariants: "Search variants",
    selectAll: "Select all",
    clear: "Clear",
    baselineBadge: "Baseline",
    pointEstimate: "Estimate {{value}}%",
    directionalOnly: "Directional signal",
    noExposureTitle: "No order has reached its message time yet",
    noExposureBody:
      "This curve only shows natural payment and cancellation before any reachout. It cannot be used to evaluate reachout impact yet.",
    tooltipCounts:
      "Orders in group {{assigned}} · paid {{paid}} · cancelled {{cancelled}} · observation ended {{censored}} · still waiting {{risk}} · observed {{coverage}}%",
    modelAxisNote:
      "From minute 1 after the order: until a group is messaged, all groups are calculated from the same natural payment pattern.",
    rawAxisNote:
      "From minute 1 after the order: the share still unpaid, worked out straight from the data with no adjustment.",
    modelIntervalLabel: "95% uncertainty band",
    rawIntervalLabel: "95% CI",
    reliabilityNote:
      "Faded dashed segments are less reliable: fewer than 100 orders in the group, a result range wider than 10 percentage points, or fewer than 80% of orders observed.",
    glossaryTitle: "How to read the order counts",
    censoredDefinition:
      "Observation ended: orders that were neither paid nor cancelled by the time of this calculation and whose observation time is over.",
    atRiskDefinition:
      "Still waiting: orders not yet paid or cancelled at this time that could still be paid or cancelled.",
    coverageDefinition:
      "Observed: share of orders in the group that were seen up to this time or had already been paid or cancelled.",
    endpointCancelled: "Endpoint cancelled {{value}}%",
    endpointStillUnpaid: "Endpoint still unpaid {{value}}%",
    endpointDirectional: "Endpoint estimate remains directional",
    preparingTitle: "Building the first payment-progress estimate",
    preparingBody:
      "After orders are grouped, the system refreshes about every five minutes to produce the live estimated curve.",
    loadFailed: "Payment-progress curve failed to load",
    retry: "Retry",
    controlLabel: "Control · no reachout",
  },
  insufficient: "More data needed",
  ready: "Analyzable",
  table: {
    comparison: "Comparison",
    rate: "Observed value",
    lift: "Relative difference",
    confidenceInterval: "95% confidence interval",
    pValue: "p-value",
    versus: "versus {{baseline}}",
    signal: "Signal",
  },
};

type Translation = typeof base;
type TranslationOverride = Partial<
  Omit<
    Translation,
    | "tabs"
    | "filters"
    | "terms"
    | "duration"
    | "types"
    | "status"
    | "dataStatus"
    | "actions"
    | "metrics"
    | "ranges"
    | "kpis"
    | "curve"
    | "table"
  >
> & {
  tabs?: Partial<Translation["tabs"]>;
  filters?: Partial<Translation["filters"]>;
  terms?: Partial<Translation["terms"]>;
  duration?: Partial<Translation["duration"]>;
  types?: Partial<Translation["types"]>;
  status?: Partial<Translation["status"]>;
  dataStatus?: Partial<Translation["dataStatus"]>;
  actions?: Partial<Translation["actions"]>;
  metrics?: Partial<Translation["metrics"]>;
  ranges?: Partial<Translation["ranges"]>;
  kpis?: Partial<Translation["kpis"]>;
  curve?: Partial<Translation["curve"]>;
  table?: Partial<Translation["table"]>;
};
const localized = (value: TranslationOverride): Translation => ({
  ...base,
  ...value,
  tabs: { ...base.tabs, ...value.tabs },
  filters: { ...base.filters, ...value.filters },
  terms: { ...base.terms, ...value.terms },
  duration: { ...base.duration, ...value.duration },
  types: { ...base.types, ...value.types },
  status: { ...base.status, ...value.status },
  dataStatus: { ...base.dataStatus, ...value.dataStatus },
  actions: { ...base.actions, ...value.actions },
  metrics: { ...base.metrics, ...value.metrics },
  ranges: { ...base.ranges, ...value.ranges },
  kpis: { ...base.kpis, ...value.kpis },
  curve: { ...base.curve, ...value.curve },
  table: { ...base.table, ...value.table },
});

export const customerServiceExperimentTranslations = {
  de: localized({
    subtitle:
      "Live-Signale, Reifegrad und Endergebnisse randomisierter Experimente für unbezahlte Bestellungen.",
    tabs: { label: "Experimentansicht", realtime: "Echtzeit", history: "Verlauf" },
    filters: {
      shop: "Shop",
      type: "Experimenttyp",
      allShops: "Alle Shops",
      allTypes: "Alle Experimenttypen",
      searchShops: "Shops durchsuchen",
      searchExperiments: "Experimente durchsuchen",
    },
    terms: {
      control: "Kontrollgruppe",
      treatment: "Für Kontaktaufnahme vorgesehener Traffic",
      productionConfig: "Aktuelle Produktionskonfiguration",
      configExploration: "Traffic zur Konfigurationsoptimierung",
    },
    duration: { minute: "{{count}} Min.", hour: "{{count}} Std.", day: "{{count}} Tag" },
    actions: {
      NO_REACHOUT: "Keine Kontaktaufnahme",
      CONTINUE: "Standard-Kontaktaufnahme",
      APPLY_CONFIG: "Konfiguration anwenden",
    },
    types: { holdout: "Inkrementalitäts-Holdout", config: "Konfigurations-A/B-Test" },
    status: { RUNNING: "Läuft", STOPPED_MATURING: "Beendet", FINAL: "Final" },
    dataStatus: { PROVISIONAL: "Vorläufig", FINAL: "Final" },
    asOf: "Datenstand {{time}}",
    liveQueue: "Live-Experimente",
    archive: "Finales Archiv",
    variants: "Varianten",
    actualAllocationHint:
      "Beobachteter Anteil der zugewiesenen Bestellungen. Die Inkrementalität vergleicht nur die Kontrollgruppe mit der aktuellen Produktionskonfiguration A.",
    actualAssignedOrders: "{{count}} zugewiesene Bestellungen",
    excludedFromIncrementality:
      "Wird im Konfigurationstest analysiert und nicht in die Inkrementalität einbezogen",
    sampleSize: "Stichprobe {{value}}",
    loadMore: "Mehr laden",
    analysis: "Ergebnissignal",
    comparisons: "Statistische Vergleiche",
    curve: {
      modelEstimator: "Modellsignal",
      modelEstimatorHint:
        "Vor der Ansprache gilt für alle Gruppen derselbe natürliche Zahlungsverlauf",
      rawEstimator: "Rohdaten-Stufen",
      rawEstimatorHint: "Direkt aus den Daten berechnet",
      timeWindow: "Zeitfenster",
      fullWindow: "Gesamt",
      resetWindow: "Bereich zurücksetzen",
      dragHint: "Im Diagramm horizontal ziehen, um einen Bereich zu vergrößern",
      modelAxisNote:
        "Ab Minute 1 nach der Bestellung: Bis eine Gruppe angeschrieben wird, werden alle Gruppen nach demselben natürlichen Zahlungsverlauf berechnet.",
      rawAxisNote:
        "Ab Minute 1 nach der Bestellung: der noch unbezahlte Anteil, direkt aus den Daten berechnet und ohne Anpassung.",
      modelIntervalLabel: "95-%-Unsicherheitsintervall",
      rawIntervalLabel: "95-%-Konfidenzintervall",
      controlLabel: "Kontrollgruppe · keine Kontaktaufnahme",
      preparingBody:
        "Nachdem die Bestellungen gruppiert wurden, aktualisiert das System etwa alle fünf Minuten und erstellt die Live-Schätzkurve.",
      atRiskDefinition:
        "Wartend: Bestellungen, die zu diesem Zeitpunkt weder bezahlt noch storniert sind und noch bezahlt oder storniert werden können.",
      censoredDefinition:
        "Beobachtung beendet: Bestellungen, die zum Zeitpunkt dieser Berechnung weder bezahlt noch storniert waren und deren Beobachtungszeit abgelaufen ist.",
      coverageDefinition:
        "Beobachtet: Anteil der Bestellungen der Gruppe, die bis zu diesem Zeitpunkt beobachtet wurden oder bereits bezahlt bzw. storniert waren.",
      glossaryTitle: "So liest du die Bestellzahlen",
      reliabilityNote:
        "Blasse gestrichelte Abschnitte sind weniger verlässlich: weniger als 100 Bestellungen in der Gruppe, eine Schwankungsbreite von über 10 Prozentpunkten oder weniger als 80 % beobachtete Bestellungen.",
      tooltipCounts:
        "Bestellungen in der Gruppe {{assigned}} · bezahlt {{paid}} · storniert {{cancelled}} · Beobachtung beendet {{censored}} · wartend {{risk}} · beobachtet {{coverage}} %",
    },
    table: {
      confidenceInterval: "95-%-Konfidenzintervall",
      pValue: "p-Wert",
      versus: "gegen {{baseline}}",
    },
    insufficient: "Mehr Daten nötig",
    ready: "Analysierbar",
    comparisonHint:
      "Nur randomisierte Vergleiche. Live-Ergebnisse können sich noch ändern, bis die Bestellungen ihr endgültiges Ergebnis haben.",
    metrics: { PAYMENT_WITHIN_WINDOW: "Zahlungsquote im Beobachtungszeitraum" },
    comparisonAwaitingBody:
      "Ein Vergleich erscheint, sobald sowohl die Kontrollgruppe als auch die Ansprachegruppe Bestellungen mit Ergebnis haben. Die nächsten werden gegen {{time}} erwartet.",
    awaitingMaturityBody:
      "{{assigned}} gruppierte Bestellungen befinden sich noch im festen Beobachtungszeitraum. Die nächsten haben voraussichtlich gegen {{time}} ein Ergebnis. Ein früherer Vergleich der Zahlungsquoten würde das Experiment verfälschen.",
    awaitingMaturityTitle: "Warten auf die ersten Bestellungen mit Ergebnis",
    configurationUnavailable: "Die Einstellungen dieses früheren Experiments sind nicht verfügbar.",
  }),
  es: localized({
    subtitle:
      "Consulta señales en vivo, madurez y resultados finales de experimentos aleatorios de pedidos sin pagar.",
    tabs: { label: "Vista del experimento", realtime: "Tiempo real", history: "Historial" },
    filters: {
      shop: "Tienda",
      type: "Tipo de experimento",
      allShops: "Todas las tiendas",
      allTypes: "Todos los tipos",
      searchShops: "Buscar tiendas",
      searchExperiments: "Buscar experimentos",
    },
    terms: {
      control: "Grupo de control",
      treatment: "Tráfico apto para contacto",
      productionConfig: "Configuración actual de producción",
      configExploration: "Tráfico de optimización de configuración",
    },
    duration: { minute: "{{count}} min", hour: "{{count}} h", day: "{{count}} día" },
    actions: {
      NO_REACHOUT: "Sin contacto",
      CONTINUE: "Contacto estándar",
      APPLY_CONFIG: "Aplicar configuración",
    },
    types: { holdout: "Holdout de incrementalidad", config: "Prueba A/B de configuración" },
    status: { RUNNING: "En curso", STOPPED_MATURING: "Finalizado", FINAL: "Final" },
    dataStatus: { PROVISIONAL: "Provisional", FINAL: "Final" },
    asOf: "Datos hasta {{time}}",
    liveQueue: "Cola activa",
    archive: "Archivo final",
    variants: "variantes",
    actualAllocationHint:
      "Proporción observada de pedidos asignados. La incrementalidad compara solo el control con la configuración de producción A.",
    actualAssignedOrders: "{{count}} pedidos asignados",
    excludedFromIncrementality:
      "Se analiza en la prueba de configuración y se excluye de incrementalidad",
    sampleSize: "Muestra {{value}}",
    loadMore: "Cargar más",
    analysis: "Señal de resultado",
    comparisons: "Comparaciones estadísticas",
    curve: {
      modelEstimator: "Señal modelada",
      modelEstimatorHint: "Mismo patrón natural de pago para todos los grupos antes del contacto",
      rawEstimator: "Escalones sin ajustar",
      rawEstimatorHint: "Calculado directamente de los datos",
      timeWindow: "Intervalo de tiempo",
      fullWindow: "Todo",
      resetWindow: "Restablecer intervalo",
      dragHint: "Arrastra horizontalmente en el gráfico para ampliar cualquier intervalo",
      modelAxisNote:
        "Desde el minuto 1 tras el pedido: hasta que se contacta a un grupo, todos se calculan con el mismo patrón natural de pago.",
      rawAxisNote:
        "Desde el minuto 1 tras el pedido: la proporción aún sin pagar, calculada directamente de los datos y sin ajustes.",
      modelIntervalLabel: "Intervalo de incertidumbre del 95 %",
      rawIntervalLabel: "Intervalo de confianza del 95 %",
      controlLabel: "Grupo de control · sin contacto",
      preparingBody:
        "Una vez agrupados los pedidos, el sistema se actualiza cada cinco minutos aproximadamente para generar la curva estimada en vivo.",
      atRiskDefinition:
        "En espera: pedidos aún sin pagar ni cancelar en este momento y que todavía pueden pagarse o cancelarse.",
      censoredDefinition:
        "Observación terminada: pedidos que no estaban pagados ni cancelados en el momento de este cálculo y cuyo tiempo de observación ya terminó.",
      coverageDefinition:
        "Observados: proporción de pedidos del grupo vistos hasta este momento o que ya estaban pagados o cancelados.",
      glossaryTitle: "Cómo leer los recuentos de pedidos",
      reliabilityNote:
        "Los tramos tenues y discontinuos son menos fiables: menos de 100 pedidos en el grupo, un rango de resultados de más de 10 puntos porcentuales o menos del 80 % de pedidos observados.",
      tooltipCounts:
        "Pedidos en el grupo {{assigned}} · pagados {{paid}} · cancelados {{cancelled}} · observación terminada {{censored}} · en espera {{risk}} · observados {{coverage}} %",
    },
    table: {
      confidenceInterval: "Intervalo de confianza del 95 %",
      pValue: "valor p",
      versus: "frente a {{baseline}}",
    },
    insufficient: "Faltan datos",
    ready: "Analizable",
    comparisonHint:
      "Solo comparaciones aleatorizadas. Los resultados en vivo pueden cambiar hasta que los pedidos tengan su resultado final.",
    metrics: { PAYMENT_WITHIN_WINDOW: "Tasa de pago dentro del periodo de observación" },
    comparisonAwaitingBody:
      "La comparación aparece cuando tanto el grupo de control como el de contacto tienen pedidos con resultado. Los siguientes se esperan hacia las {{time}}.",
    awaitingMaturityBody:
      "{{assigned}} pedidos agrupados siguen dentro del periodo de observación fijo. Los siguientes tendrán resultado hacia las {{time}}. Comparar antes las tasas de pago sesgaría el experimento.",
    awaitingMaturityTitle: "Esperando el resultado de los primeros pedidos",
    configurationUnavailable: "Los ajustes de este experimento pasado no están disponibles.",
  }),
  fr: localized({
    subtitle:
      "Consultez les signaux en direct, la maturité et les résultats finaux des expériences sur les commandes impayées.",
    tabs: { label: "Vue expérience", realtime: "Temps réel", history: "Historique" },
    filters: {
      shop: "Boutique",
      type: "Type d’expérience",
      allShops: "Toutes les boutiques",
      allTypes: "Tous les types",
      searchShops: "Rechercher des boutiques",
      searchExperiments: "Rechercher des expériences",
    },
    terms: {
      control: "Groupe témoin",
      treatment: "Trafic éligible à la relance",
      productionConfig: "Configuration de production actuelle",
      configExploration: "Trafic d’optimisation de configuration",
    },
    duration: { minute: "{{count}} min", hour: "{{count}} h", day: "{{count}} jour" },
    actions: {
      NO_REACHOUT: "Aucun contact",
      CONTINUE: "Contact standard",
      APPLY_CONFIG: "Appliquer la configuration",
    },
    types: { holdout: "Holdout d’incrémentalité", config: "Test A/B de configuration" },
    status: { RUNNING: "En cours", STOPPED_MATURING: "Terminée", FINAL: "Final" },
    dataStatus: { PROVISIONAL: "Provisoire", FINAL: "Final" },
    asOf: "Données au {{time}}",
    liveQueue: "File active",
    archive: "Archive finale",
    variants: "variantes",
    actualAllocationHint:
      "Part observée des commandes assignées. L’incrémentalité compare uniquement le contrôle à la configuration de production A.",
    actualAssignedOrders: "{{count}} commandes assignées",
    excludedFromIncrementality:
      "Analysé dans le test de configuration et exclu de l’incrémentalité",
    sampleSize: "Échantillon {{value}}",
    loadMore: "Charger plus",
    analysis: "Signal de résultat",
    comparisons: "Comparaisons statistiques",
    curve: {
      modelEstimator: "Signal modélisé",
      modelEstimatorHint:
        "Même comportement naturel de paiement pour tous les groupes avant le contact",
      rawEstimator: "Paliers bruts",
      rawEstimatorHint: "Calculé directement à partir des données",
      timeWindow: "Fenêtre temporelle",
      fullWindow: "Tout",
      resetWindow: "Réinitialiser la plage",
      dragHint: "Faites glisser horizontalement sur le graphique pour agrandir une plage",
      modelAxisNote:
        "À partir de la minute 1 après la commande : tant qu’un groupe n’est pas contacté, tous sont calculés selon le même comportement naturel de paiement.",
      rawAxisNote:
        "À partir de la minute 1 après la commande : la part encore impayée, calculée directement à partir des données, sans ajustement.",
      modelIntervalLabel: "Intervalle d’incertitude à 95 %",
      rawIntervalLabel: "Intervalle de confiance à 95 %",
      controlLabel: "Groupe témoin · aucun contact",
      preparingBody:
        "Une fois les commandes regroupées, le système se met à jour environ toutes les cinq minutes pour produire la courbe estimée en direct.",
      atRiskDefinition:
        "En attente : commandes ni payées ni annulées à ce moment et qui peuvent encore être payées ou annulées.",
      censoredDefinition:
        "Observation terminée : commandes ni payées ni annulées au moment de ce calcul et dont la période d’observation est écoulée.",
      coverageDefinition:
        "Observées : part des commandes du groupe vues jusqu’à ce moment ou déjà payées ou annulées.",
      glossaryTitle: "Comment lire les nombres de commandes",
      reliabilityNote:
        "Les segments pâles en pointillés sont moins fiables : moins de 100 commandes dans le groupe, une plage de résultats de plus de 10 points de pourcentage ou moins de 80 % de commandes observées.",
      tooltipCounts:
        "Commandes du groupe {{assigned}} · payées {{paid}} · annulées {{cancelled}} · observation terminée {{censored}} · en attente {{risk}} · observées {{coverage}} %",
    },
    table: {
      confidenceInterval: "Intervalle de confiance à 95 %",
      pValue: "valeur p",
      versus: "par rapport à {{baseline}}",
    },
    insufficient: "Données insuffisantes",
    ready: "Analysable",
    comparisonHint:
      "Comparaisons randomisées uniquement. Les résultats en direct peuvent encore changer tant que les commandes n’ont pas de résultat définitif.",
    metrics: { PAYMENT_WITHIN_WINDOW: "Taux de paiement pendant la période d’observation" },
    comparisonAwaitingBody:
      "La comparaison apparaît dès que le groupe témoin et le groupe contacté ont des commandes avec un résultat. Les suivantes sont attendues vers {{time}}.",
    awaitingMaturityBody:
      "{{assigned}} commandes regroupées sont encore dans la période d’observation fixe. Les suivantes auront un résultat vers {{time}}. Comparer plus tôt les taux de paiement fausserait l’expérience.",
    awaitingMaturityTitle: "En attente du résultat des premières commandes",
    configurationUnavailable: "Les réglages de cette expérience passée ne sont pas disponibles.",
  }),
  id: localized({
    subtitle:
      "Lihat sinyal langsung, kematangan, dan hasil akhir eksperimen acak pesanan belum dibayar.",
    tabs: { label: "Tampilan eksperimen", realtime: "Waktu nyata", history: "Riwayat" },
    filters: {
      shop: "Toko",
      type: "Jenis eksperimen",
      allShops: "Semua toko",
      allTypes: "Semua jenis eksperimen",
      searchShops: "Cari toko",
      searchExperiments: "Cari eksperimen",
    },
    terms: {
      control: "Grup kontrol",
      treatment: "Traffic yang memenuhi syarat untuk dijangkau",
      productionConfig: "Konfigurasi produksi saat ini",
      configExploration: "Traffic optimasi konfigurasi",
    },
    duration: { minute: "{{count}} mnt", hour: "{{count}} jam", day: "{{count}} hari" },
    actions: {
      NO_REACHOUT: "Tanpa pesan",
      CONTINUE: "Pesan standar",
      APPLY_CONFIG: "Terapkan konfigurasi",
    },
    types: { holdout: "Holdout inkrementalitas", config: "Uji A/B konfigurasi" },
    status: { RUNNING: "Berjalan", STOPPED_MATURING: "Selesai", FINAL: "Final" },
    dataStatus: { PROVISIONAL: "Sementara", FINAL: "Final" },
    asOf: "Data per {{time}}",
    liveQueue: "Antrean aktif",
    archive: "Arsip final",
    variants: "varian",
    actualAllocationHint:
      "Porsi aktual pesanan yang ditetapkan. Inkrementalitas hanya membandingkan kontrol dengan konfigurasi produksi A.",
    actualAssignedOrders: "{{count}} pesanan ditetapkan",
    excludedFromIncrementality:
      "Dianalisis dalam uji konfigurasi dan dikecualikan dari inkrementalitas",
    sampleSize: "Sampel {{value}}",
    loadMore: "Muat lagi",
    analysis: "Sinyal hasil",
    comparisons: "Perbandingan statistik",
    curve: {
      modelEstimator: "Sinyal model",
      modelEstimatorHint: "Pola pembayaran alami yang sama untuk semua grup sebelum dihubungi",
      rawEstimator: "Tangga mentah",
      rawEstimatorHint: "Dihitung langsung dari data",
      timeWindow: "Rentang waktu",
      fullWindow: "Semua",
      resetWindow: "Atur ulang rentang",
      dragHint: "Seret secara horizontal pada grafik untuk memperbesar rentang mana pun",
      modelAxisNote:
        "Mulai menit ke-1 setelah pesanan: sebelum sebuah grup dihubungi, semua grup dihitung dari pola pembayaran alami yang sama.",
      rawAxisNote:
        "Mulai menit ke-1 setelah pesanan: persentase yang belum dibayar, dihitung langsung dari data tanpa penyesuaian.",
      modelIntervalLabel: "Rentang ketidakpastian 95%",
      rawIntervalLabel: "Interval kepercayaan 95%",
      controlLabel: "Grup kontrol · tanpa pesan",
      preparingBody:
        "Setelah pesanan dikelompokkan, sistem memperbarui sekitar setiap lima menit untuk membuat kurva perkiraan langsung.",
      atRiskDefinition:
        "Masih menunggu: pesanan yang pada waktu ini belum dibayar atau dibatalkan dan masih bisa dibayar atau dibatalkan.",
      censoredDefinition:
        "Pengamatan berakhir: pesanan yang belum dibayar maupun dibatalkan saat perhitungan ini dan masa pengamatannya sudah habis.",
      coverageDefinition:
        "Teramati: proporsi pesanan dalam grup yang terpantau hingga waktu ini atau sudah dibayar/dibatalkan.",
      glossaryTitle: "Cara membaca jumlah pesanan",
      reliabilityNote:
        "Segmen putus-putus yang pudar kurang andal: kurang dari 100 pesanan dalam grup, rentang hasil lebih dari 10 poin persentase, atau kurang dari 80% pesanan teramati.",
      tooltipCounts:
        "Pesanan dalam grup {{assigned}} · dibayar {{paid}} · dibatalkan {{cancelled}} · pengamatan berakhir {{censored}} · masih menunggu {{risk}} · teramati {{coverage}}%",
    },
    table: {
      confidenceInterval: "Interval kepercayaan 95%",
      pValue: "nilai p",
      versus: "dibanding {{baseline}}",
    },
    insufficient: "Perlu lebih banyak data",
    ready: "Dapat dianalisis",
    comparisonHint:
      "Hanya perbandingan acak. Hasil langsung masih bisa berubah sampai pesanan mendapat hasil akhir.",
    metrics: { PAYMENT_WITHIN_WINDOW: "Tingkat pembayaran dalam masa pengamatan" },
    comparisonAwaitingBody:
      "Perbandingan muncul setelah grup kontrol dan grup yang dihubungi sama-sama memiliki pesanan dengan hasil. Pesanan berikutnya diperkirakan sekitar {{time}}.",
    awaitingMaturityBody:
      "{{assigned}} pesanan yang dikelompokkan masih dalam masa pengamatan tetap. Pesanan berikutnya diperkirakan mendapat hasil sekitar {{time}}. Membandingkan tingkat pembayaran lebih awal akan membuat eksperimen bias.",
    awaitingMaturityTitle: "Menunggu hasil dari pesanan pertama",
    configurationUnavailable: "Pengaturan eksperimen lampau ini tidak tersedia.",
  }),
  it: localized({
    subtitle:
      "Consulta segnali in tempo reale, maturazione e risultati finali degli esperimenti sugli ordini non pagati.",
    tabs: { label: "Vista esperimento", realtime: "Tempo reale", history: "Cronologia" },
    filters: {
      shop: "Negozio",
      type: "Tipo di esperimento",
      allShops: "Tutti i negozi",
      allTypes: "Tutti i tipi",
      searchShops: "Cerca negozi",
      searchExperiments: "Cerca esperimenti",
    },
    terms: {
      control: "Gruppo di controllo",
      treatment: "Traffico idoneo al contatto",
      productionConfig: "Configurazione di produzione attuale",
      configExploration: "Traffico di ottimizzazione della configurazione",
    },
    duration: { minute: "{{count}} min", hour: "{{count}} h", day: "{{count}} giorno" },
    actions: {
      NO_REACHOUT: "Nessun contatto",
      CONTINUE: "Contatto standard",
      APPLY_CONFIG: "Applica configurazione",
    },
    types: { holdout: "Holdout di incrementalità", config: "Test A/B di configurazione" },
    status: { RUNNING: "In corso", STOPPED_MATURING: "Terminato", FINAL: "Finale" },
    dataStatus: { PROVISIONAL: "Provvisorio", FINAL: "Finale" },
    asOf: "Dati aggiornati al {{time}}",
    liveQueue: "Coda attiva",
    archive: "Archivio finale",
    variants: "varianti",
    actualAllocationHint:
      "Quota osservata degli ordini assegnati. L’incrementalità confronta solo il controllo con la configurazione di produzione A.",
    actualAssignedOrders: "{{count}} ordini assegnati",
    excludedFromIncrementality:
      "Analizzato nel test di configurazione ed escluso dall’incrementalità",
    sampleSize: "Campione {{value}}",
    loadMore: "Carica altro",
    analysis: "Segnale risultato",
    comparisons: "Confronti statistici",
    curve: {
      modelEstimator: "Segnale modellato",
      modelEstimatorHint:
        "Stesso andamento naturale dei pagamenti per tutti i gruppi prima del contatto",
      rawEstimator: "Gradini grezzi",
      rawEstimatorHint: "Calcolato direttamente dai dati",
      timeWindow: "Intervallo temporale",
      fullWindow: "Tutto",
      resetWindow: "Reimposta intervallo",
      dragHint: "Trascina orizzontalmente sul grafico per ingrandire qualsiasi intervallo",
      modelAxisNote:
        "Dal minuto 1 dopo l’ordine: finché un gruppo non viene contattato, tutti i gruppi sono calcolati con lo stesso andamento naturale dei pagamenti.",
      rawAxisNote:
        "Dal minuto 1 dopo l’ordine: la quota ancora non pagata, calcolata direttamente dai dati senza correzioni.",
      modelIntervalLabel: "Intervallo di incertezza al 95%",
      rawIntervalLabel: "Intervallo di confidenza al 95%",
      controlLabel: "Gruppo di controllo · nessun contatto",
      preparingBody:
        "Dopo il raggruppamento degli ordini, il sistema si aggiorna circa ogni cinque minuti per produrre la curva stimata in tempo reale.",
      atRiskDefinition:
        "Ancora in attesa: ordini non ancora pagati né annullati a questo punto e che possono ancora essere pagati o annullati.",
      censoredDefinition:
        "Osservazione conclusa: ordini né pagati né annullati al momento di questo calcolo e il cui tempo di osservazione è terminato.",
      coverageDefinition:
        "Osservati: quota di ordini del gruppo osservati fino a questo momento o già pagati o annullati.",
      glossaryTitle: "Come leggere i conteggi degli ordini",
      reliabilityNote:
        "I tratti sbiaditi e tratteggiati sono meno affidabili: meno di 100 ordini nel gruppo, un intervallo dei risultati superiore a 10 punti percentuali o meno dell’80% di ordini osservati.",
      tooltipCounts:
        "Ordini nel gruppo {{assigned}} · pagati {{paid}} · annullati {{cancelled}} · osservazione conclusa {{censored}} · ancora in attesa {{risk}} · osservati {{coverage}}%",
    },
    table: {
      confidenceInterval: "Intervallo di confidenza al 95%",
      pValue: "valore p",
      versus: "rispetto a {{baseline}}",
    },
    insufficient: "Servono più dati",
    ready: "Analizzabile",
    comparisonHint:
      "Solo confronti randomizzati. I risultati in tempo reale possono ancora cambiare finché gli ordini non hanno un risultato definitivo.",
    metrics: { PAYMENT_WITHIN_WINDOW: "Tasso di pagamento nel periodo di osservazione" },
    comparisonAwaitingBody:
      "Il confronto compare quando sia il gruppo di controllo sia quello contattato hanno ordini con un risultato. I prossimi sono attesi verso le {{time}}.",
    awaitingMaturityBody:
      "{{assigned}} ordini raggruppati sono ancora nel periodo di osservazione fisso. I prossimi avranno un risultato verso le {{time}}. Confrontare prima i tassi di pagamento falserebbe l’esperimento.",
    awaitingMaturityTitle: "In attesa del risultato dei primi ordini",
    configurationUnavailable: "Le impostazioni di questo esperimento passato non sono disponibili.",
  }),
  th: localized({
    subtitle: "ดูสัญญาณแบบเรียลไทม์ ความสมบูรณ์ และผลลัพธ์สุดท้ายของการทดลองคำสั่งซื้อที่ยังไม่ชำระเงิน",
    tabs: { label: "มุมมองการทดลอง", realtime: "เรียลไทม์", history: "ประวัติ" },
    filters: {
      shop: "ร้านค้า",
      type: "ประเภทการทดลอง",
      allShops: "ทุกร้านค้า",
      allTypes: "ทุกประเภท",
      searchShops: "ค้นหาร้านค้า",
      searchExperiments: "ค้นหาการทดลอง",
    },
    terms: {
      control: "กลุ่มควบคุม",
      treatment: "ทราฟฟิกที่เข้าเกณฑ์การติดต่อ",
      productionConfig: "การกำหนดค่าที่ใช้งานจริงในปัจจุบัน",
      configExploration: "ทราฟฟิกสำหรับปรับแต่งการกำหนดค่า",
    },
    duration: { minute: "{{count}} นาที", hour: "{{count}} ชม.", day: "{{count}} วัน" },
    actions: {
      NO_REACHOUT: "ไม่ส่งข้อความ",
      CONTINUE: "ส่งข้อความตามปกติ",
      APPLY_CONFIG: "ใช้การตั้งค่า",
    },
    types: { holdout: "การวัดผลส่วนเพิ่ม", config: "ทดสอบการตั้งค่า A/B" },
    status: { RUNNING: "กำลังทำงาน", STOPPED_MATURING: "สิ้นสุดแล้ว", FINAL: "เสร็จสิ้น" },
    dataStatus: { PROVISIONAL: "ชั่วคราว", FINAL: "สุดท้าย" },
    asOf: "ข้อมูล ณ {{time}}",
    liveQueue: "รายการสด",
    archive: "ประวัติที่เสร็จแล้ว",
    variants: "รูปแบบ",
    actualAllocationHint:
      "สัดส่วนจริงของคำสั่งซื้อที่ถูกจัดกลุ่ม การประเมินส่วนเพิ่มเปรียบเทียบเฉพาะกลุ่มควบคุมกับการกำหนดค่าที่ใช้งานจริง A",
    actualAssignedOrders: "คำสั่งซื้อที่จัดกลุ่ม {{count}} รายการ",
    excludedFromIncrementality: "วิเคราะห์ใน A/B test การกำหนดค่า และไม่นับในการประเมินส่วนเพิ่ม",
    sampleSize: "ตัวอย่าง {{value}}",
    loadMore: "โหลดเพิ่ม",
    analysis: "สัญญาณผลลัพธ์",
    comparisons: "การเปรียบเทียบทางสถิติ",
    curve: {
      modelEstimator: "สัญญาณจากแบบจำลอง",
      modelEstimatorHint: "ก่อนติดต่อ ทุกกลุ่มใช้รูปแบบการชำระเงินตามธรรมชาติเดียวกัน",
      rawEstimator: "ขั้นข้อมูลดิบ",
      rawEstimatorHint: "คำนวณตรงจากข้อมูล",
      timeWindow: "ช่วงเวลา",
      fullWindow: "ทั้งหมด",
      resetWindow: "รีเซ็ตช่วง",
      dragHint: "ลากในแนวนอนบนกราฟเพื่อขยายช่วงเวลาใดก็ได้",
      modelAxisNote:
        "ตั้งแต่นาทีที่ 1 หลังสั่งซื้อ: ก่อนที่กลุ่มใดจะได้รับข้อความ ทุกกลุ่มคำนวณจากรูปแบบการชำระเงินตามธรรมชาติเดียวกัน",
      rawAxisNote: "ตั้งแต่นาทีที่ 1 หลังสั่งซื้อ: สัดส่วนที่ยังไม่ชำระ คำนวณตรงจากข้อมูลโดยไม่ปรับแต่ง",
      modelIntervalLabel: "ช่วงความไม่แน่นอน 95%",
      rawIntervalLabel: "ช่วงความเชื่อมั่น 95%",
      controlLabel: "กลุ่มควบคุม · ไม่ส่งข้อความ",
      preparingBody: "หลังจัดกลุ่มออเดอร์แล้ว ระบบจะอัปเดตทุกประมาณห้านาทีเพื่อสร้างเส้นประมาณการสด",
      atRiskDefinition: "ยังรอ: ออเดอร์ที่ ณ เวลานี้ยังไม่ชำระและไม่ยกเลิก และยังอาจชำระหรือยกเลิกได้",
      censoredDefinition: "การสังเกตสิ้นสุด: ออเดอร์ที่ ณ เวลาคำนวณนี้ยังไม่ชำระและไม่ยกเลิก และหมดเวลาสังเกตแล้ว",
      coverageDefinition: "สังเกตแล้ว: สัดส่วนออเดอร์ในกลุ่มที่สังเกตได้ถึงเวลานี้ หรือที่ชำระหรือยกเลิกไปแล้ว",
      glossaryTitle: "วิธีอ่านตัวเลขออเดอร์",
      reliabilityNote:
        "ช่วงเส้นประสีจางเชื่อถือได้น้อยกว่า: มีออเดอร์ในกลุ่มไม่ถึง 100 รายการ ช่วงความแกว่งของผลเกิน 10 จุดเปอร์เซ็นต์ หรือสังเกตออเดอร์ได้ไม่ถึง 80%",
      tooltipCounts:
        "ออเดอร์ในกลุ่ม {{assigned}} · ชำระแล้ว {{paid}} · ยกเลิกแล้ว {{cancelled}} · การสังเกตสิ้นสุด {{censored}} · ยังรอ {{risk}} · สังเกตแล้ว {{coverage}}%",
    },
    table: {
      confidenceInterval: "ช่วงความเชื่อมั่น 95%",
      pValue: "ค่า p",
      versus: "เทียบกับ {{baseline}}",
    },
    insufficient: "ข้อมูลยังไม่พอ",
    ready: "วิเคราะห์ได้",
    comparisonHint: "เปรียบเทียบเฉพาะการทดลองแบบสุ่ม ผลสดอาจเปลี่ยนได้จนกว่าออเดอร์จะได้ผลสุดท้าย",
    metrics: { PAYMENT_WITHIN_WINDOW: "อัตราการชำระเงินในช่วงสังเกต" },
    comparisonAwaitingBody:
      "การเปรียบเทียบจะปรากฏเมื่อทั้งกลุ่มควบคุมและกลุ่มที่ถูกติดต่อมีออเดอร์ที่ได้ผลแล้ว ชุดถัดไปคาดว่าจะได้ผลราว {{time}}",
    awaitingMaturityBody:
      "ออเดอร์ที่จัดกลุ่มแล้ว {{assigned}} รายการยังอยู่ในช่วงสังเกตที่กำหนด ชุดถัดไปคาดว่าจะได้ผลราว {{time}} การเปรียบเทียบอัตราการชำระเงินก่อนหน้านั้นจะทำให้ผลการทดลองคลาดเคลื่อน",
    awaitingMaturityTitle: "กำลังรอผลของออเดอร์ชุดแรก",
    configurationUnavailable: "ไม่มีข้อมูลการตั้งค่าของการทดลองครั้งก่อนนี้",
  }),
} as const;
