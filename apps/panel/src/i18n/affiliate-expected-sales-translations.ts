export const AFFILIATE_EXPECTED_SALES_TRANSLATIONS = {
  en: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Production model",
        bestAvailableModel: "Expected Sales",
        bestAvailableExplanation: "Predicted sales for affiliate sample applications.",
        bestAvailableCurrentReview: "Best current prediction · used when reviewing samples",
        bestAvailableNoEvaluation:
          "The best-available model is ready; this version has no backtest report yet.",
        bootstrapModel: "Bootstrap model",
        bootstrapApproximation: "Cold-start approximation using CURRENT_STATE_PROXY features.",
        modelDataAccumulating: "Data accumulating",
        productionCurrentReview: "Production model · used for current sample review",
        bootstrapCurrentReview: "Bootstrap model · used for current sample review",
        bootstrapBackup: "Backup model",
        evaluationSamples: "Historical applications",
        evaluationLift: "Expected sales lift",
        intelligenceHistoricalSelectedCount: "Historical selections",
        intelligenceModelSelectedCount: "Suggested selections",
        intelligenceClaimPrecisionTitle: "Expected sales lift",
        intelligenceSellerSafeDisclaimer:
          "Based on historical applications and sales data. Actual results may vary.",
        intelligenceComparisonUnavailable:
          "There is not enough historical data to generate a reliable comparison.",
        intelligenceOutperformanceProbability: "Probability of outperforming historical selection",
        intelligenceOutperformanceProbabilityTooltip:
          "With the same number of samples, how likely the AI's picks are to sell more than the creators your staff chose in the past. This is the chance of doing better, not how much better.",
        intelligencePrimaryRange: "{{level}}% reference range",
        intelligencePrimaryRangeTooltip:
          "The range where the estimated sales lift is more likely to fall. A wider range means the size of the lift is less certain.",
        intelligenceDataFoundation: "Data foundation",
        intelligenceDataFoundationTooltip:
          "How much representative evaluation data supports this comparison. It describes data coverage, not the probability of success.",
        intelligenceAutomaticallySelected: "Currently selected automatically",
        intelligenceDataFoundationLevels: {
          sufficient: "Sufficient",
          moderate: "Moderate",
          limited: "Limited",
          insufficient: "Insufficient",
        },
        intelligenceConfidenceHighHint: "The historical comparison is highly reliable.",
        intelligenceConfidenceMediumHint: "The historical comparison is moderately reliable.",
        intelligenceConfidenceLowHint: "Use this comparison as a directional reference.",
        evaluationBalancedAccuracy: "Balanced accuracy",
        evaluationTrainedAt: "Trained",
        bootstrapNoEvaluation:
          "Bootstrap is available for sample review; this version has no backtest report yet.",
        productionNoEvaluation:
          "Production model is ready; this version has no backtest report yet.",
        modelAvailabilityUnavailable: "No READY artifact matches this scope and contract.",
        modelAvailabilityEmpty: "Could not load whether expected sales is available right now.",
        modelReady: "Expected sales ready",
        modelFallback: "Using {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Bootstrap estimate",
          bootstrapBadge: "Bootstrap",
          humanDecision: "Human decision",
          modelUnavailable: "No prediction available",
          humanBootstrapEstimate: "Bootstrap human-decision estimate",
          humanBootstrapExplanation:
            "Built from current-state proxy features and historical staff decisions. Used until enough decision-time Human Decision examples accumulate.",
          bootstrapExplanation:
            "Built from creators’ current performance and recently completed collaborations. Used as the Expected Sales fallback until enough decision-time data accumulates.",
          effectiveScope: "Prediction scope: {{scope}}",
          evidenceMissing: "Prediction evidence missing — data contract violation",
          merchantApprovalTendency: "Merchant historical approval tendency",
          merchantApprovalTendencyHint:
            "Based on how your staff approved samples in the past. It is not an AI recommendation and not a sales prediction.",
        },
      },
    },
  },
  zh: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "正式模型",
        bestAvailableModel: "预计销量",
        bestAvailableExplanation: "预测达人样品申请可能带来的销量。",
        bestAvailableCurrentReview: "当前最佳预测 · 审核样品时使用",
        bestAvailableNoEvaluation: "当前最佳模型已就绪，当前版本尚无回测报告。",
        bootstrapModel: "冷启动模型",
        bootstrapApproximation: "使用 CURRENT_STATE_PROXY 特征的冷启动近似。",
        modelDataAccumulating: "数据积累中",
        productionCurrentReview: "正式模型 · 当前审样使用",
        bootstrapCurrentReview: "冷启动模型 · 当前审样使用",
        bootstrapBackup: "备用模型",
        evaluationSamples: "历史申请数量",
        evaluationLift: "预计销量提升",
        intelligenceHistoricalSelectedCount: "历史选择数量",
        intelligenceModelSelectedCount: "建议选择数量",
        intelligenceClaimPrecisionTitle: "预计销量提升",
        intelligenceSellerSafeDisclaimer: "基于历史申请与销量数据预测，实际结果可能不同。",
        intelligenceComparisonUnavailable: "历史数据暂不足以生成可靠对比。",
        intelligenceOutperformanceProbability: "优于历史选择的概率",
        intelligenceOutperformanceProbabilityTooltip:
          "发样数量相同时，AI 挑出的达人预计销量高于过去人工所选达人的可能性。这是胜出的概率，不是预计多卖多少。",
        intelligencePrimaryRange: "{{level}}% 参考范围",
        intelligencePrimaryRangeTooltip:
          "预计销量提升较可能落入的范围。范围越宽，表示提升幅度的不确定性越高。",
        intelligenceDataFoundation: "数据基础",
        intelligenceDataFoundationTooltip:
          "支撑这次对比的评估数据覆盖程度。它反映数据是否充足，不代表成功概率。",
        intelligenceAutomaticallySelected: "当前自动采用",
        intelligenceDataFoundationLevels: {
          sufficient: "充足",
          moderate: "中等",
          limited: "有限",
          insufficient: "不足",
        },
        intelligenceConfidenceHighHint: "历史对比具有较高可信度。",
        intelligenceConfidenceMediumHint: "历史对比具有中等可信度。",
        intelligenceConfidenceLowHint: "请将该对比作为方向性参考。",
        evaluationBalancedAccuracy: "平衡准确率",
        evaluationTrainedAt: "训练时间",
        bootstrapNoEvaluation: "冷启动模型可用于审样，当前版本尚无回测报告",
        productionNoEvaluation: "正式模型已就绪，当前版本尚无回测报告",
        modelAvailabilityUnavailable: "当前范围与契约下没有 READY artifact。",
        modelAvailabilityEmpty: "暂时无法读取预计销量的可用状态。",
        modelReady: "预计销量已就绪",
        modelFallback: "使用{{scope}}",
        predictionComparison: {
          bootstrapEstimate: "冷启动估算",
          bootstrapBadge: "冷启动",
          humanDecision: "人工决策",
          modelUnavailable: "暂无预测",
          humanBootstrapEstimate: "人工决策冷启动估算",
          humanBootstrapExplanation:
            "基于当前状态近似特征和历史真实人工审核构建。在积累足够的决策时点人工审核样本前使用。",
          bootstrapExplanation:
            "基于 Creator 当前表现和近期已完成合作构建。在积累足够的决策时点数据前，作为 Expected Sales 的 fallback。",
          effectiveScope: "预测所用范围：{{scope}}",
          evidenceMissing: "预测证据缺失（数据契约异常）",
          merchantApprovalTendency: "商家历史审批倾向",
          merchantApprovalTendencyHint:
            "根据你们员工过去的审批习惯得出，不是 AI 的建议，也不是销量预测。",
        },
      },
    },
  },
  de: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Produktionsmodell",
        bestAvailableModel: "Erwartete Verkäufe",
        bestAvailableExplanation: "Prognostizierte Verkäufe für Affiliate-Musteranträge.",
        bestAvailableCurrentReview: "Beste aktuelle Prognose · für die Musterprüfung verwendet",
        bestAvailableNoEvaluation:
          "Das bestverfügbare Modell ist bereit; für diese Version liegt noch kein Backtest vor.",
        bootstrapModel: "Kaltstartmodell",
        bootstrapApproximation: "Kaltstart-Näherung mit CURRENT_STATE_PROXY-Merkmalen.",
        modelDataAccumulating: "Daten werden gesammelt",
        productionCurrentReview: "Produktionsmodell · aktuell für Musterprüfungen",
        bootstrapCurrentReview: "Kaltstartmodell · aktuell für Musterprüfungen",
        bootstrapBackup: "Ersatzmodell",
        evaluationSamples: "Historische Anträge",
        evaluationLift: "Erwartete Verkaufssteigerung",
        intelligenceHistoricalSelectedCount: "Historische Auswahl",
        intelligenceModelSelectedCount: "Empfohlene Auswahl",
        intelligenceClaimPrecisionTitle: "Erwartete Verkaufssteigerung",
        intelligenceSellerSafeDisclaimer:
          "Basierend auf historischen Anträgen und Verkaufsdaten. Tatsächliche Ergebnisse können abweichen.",
        intelligenceComparisonUnavailable:
          "Es liegen nicht genügend historische Daten für einen verlässlichen Vergleich vor.",
        intelligenceOutperformanceProbability:
          "Wahrscheinlichkeit, die historische Auswahl zu übertreffen",
        intelligenceOutperformanceProbabilityTooltip:
          "Bei gleicher Musteranzahl: wie wahrscheinlich die Auswahl der KI mehr verkauft als die Creator, die Ihr Team früher gewählt hat. Das ist die Wahrscheinlichkeit, besser zu sein, nicht wie viel besser.",
        intelligencePrimaryRange: "{{level}}-%-Referenzbereich",
        intelligencePrimaryRangeTooltip:
          "Der Bereich, in dem die geschätzte Verkaufssteigerung wahrscheinlich liegt. Ein breiterer Bereich bedeutet mehr Unsicherheit über die Höhe der Steigerung.",
        intelligenceDataFoundation: "Datengrundlage",
        intelligenceDataFoundationTooltip:
          "Wie viele repräsentative Bewertungsdaten diesen Vergleich stützen. Dies beschreibt die Datenabdeckung, nicht die Erfolgswahrscheinlichkeit.",
        intelligenceAutomaticallySelected: "Derzeit automatisch ausgewählt",
        intelligenceDataFoundationLevels: {
          sufficient: "Ausreichend",
          moderate: "Mittel",
          limited: "Begrenzt",
          insufficient: "Unzureichend",
        },
        intelligenceConfidenceHighHint: "Der historische Vergleich ist sehr zuverlässig.",
        intelligenceConfidenceMediumHint: "Der historische Vergleich ist mäßig zuverlässig.",
        intelligenceConfidenceLowHint: "Nutzen Sie den Vergleich als Orientierung.",
        evaluationBalancedAccuracy: "Ausgewogene Genauigkeit",
        evaluationTrainedAt: "Trainiert",
        bootstrapNoEvaluation:
          "Das Kaltstartmodell ist für Musterprüfungen verfügbar; für diese Version liegt noch kein Backtest vor.",
        productionNoEvaluation:
          "Das Produktionsmodell ist bereit; für diese Version liegt noch kein Backtest vor.",
        modelAvailabilityUnavailable: "Kein READY-Artefakt entspricht diesem Bereich und Vertrag.",
        modelAvailabilityEmpty: "Es konnte nicht geladen werden, ob die erwarteten Verkäufe gerade verfügbar sind.",
        modelReady: "Erwartete Verkäufe bereit",
        modelFallback: "Verwendet {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Kaltstart-Schätzung",
          bootstrapBadge: "Kaltstart",
          humanDecision: "Menschliche Entscheidung",
          modelUnavailable: "Keine Prognose verfügbar",
          humanBootstrapEstimate: "Kaltstart-Schätzung der menschlichen Entscheidung",
          humanBootstrapExplanation:
            "Basiert auf aktuellen Proxy-Merkmalen und historischen Teamentscheidungen. Wird genutzt, bis genügend Human-Decision-Beispiele zum Entscheidungszeitpunkt vorliegen.",
          bootstrapExplanation:
            "Basiert auf der aktuellen Creator-Leistung und kürzlich abgeschlossenen Kooperationen. Dient als Expected-Sales-Fallback, bis genügend Daten zum Entscheidungszeitpunkt vorliegen.",
          effectiveScope: "Prognosebereich: {{scope}}",
          evidenceMissing: "Vorhersage-Evidenz fehlt – Verstoß gegen den Datenvertrag",
          merchantApprovalTendency: "Historische Freigabetendenz des Händlers",
          merchantApprovalTendencyHint:
            "Basiert darauf, wie Ihre Mitarbeitenden Muster bisher freigegeben haben. Es ist weder eine KI-Empfehlung noch eine Verkaufsprognose.",
        },
      },
    },
  },
  es: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Modelo de producción",
        bestAvailableModel: "Ventas previstas",
        bestAvailableExplanation: "Ventas previstas para solicitudes de muestras de afiliados.",
        bestAvailableCurrentReview: "Mejor predicción actual · se usa al revisar muestras",
        bestAvailableNoEvaluation:
          "El mejor modelo disponible está listo; esta versión aún no tiene informe de backtest.",
        bootstrapModel: "Modelo de arranque",
        bootstrapApproximation: "Aproximación de arranque con características CURRENT_STATE_PROXY.",
        modelDataAccumulating: "Acumulando datos",
        productionCurrentReview: "Modelo de producción · usado en la revisión actual",
        bootstrapCurrentReview: "Modelo de arranque · usado en la revisión actual",
        bootstrapBackup: "Modelo de respaldo",
        evaluationSamples: "Solicitudes históricas",
        evaluationLift: "Mejora de ventas prevista",
        intelligenceHistoricalSelectedCount: "Selecciones históricas",
        intelligenceModelSelectedCount: "Selecciones sugeridas",
        intelligenceClaimPrecisionTitle: "Mejora de ventas prevista",
        intelligenceSellerSafeDisclaimer:
          "Predicción basada en solicitudes y ventas históricas. Los resultados reales pueden variar.",
        intelligenceComparisonUnavailable:
          "No hay suficientes datos históricos para generar una comparación fiable.",
        intelligenceOutperformanceProbability: "Probabilidad de superar la selección histórica",
        intelligenceOutperformanceProbabilityTooltip:
          "Con el mismo número de muestras, la probabilidad de que los creadores elegidos por la IA vendan más que los que eligió tu equipo antes. Es la probabilidad de ganar, no cuánto más se vendería.",
        intelligencePrimaryRange: "Rango de referencia del {{level}}%",
        intelligencePrimaryRangeTooltip:
          "El rango donde es más probable que se sitúe la mejora estimada de ventas. Un rango más amplio implica mayor incertidumbre sobre la magnitud de la mejora.",
        intelligenceDataFoundation: "Base de datos",
        intelligenceDataFoundationTooltip:
          "Cuántos datos de evaluación representativos respaldan esta comparación. Describe la cobertura de datos, no la probabilidad de éxito.",
        intelligenceAutomaticallySelected: "Selección automática actual",
        intelligenceDataFoundationLevels: {
          sufficient: "Suficiente",
          moderate: "Media",
          limited: "Limitada",
          insufficient: "Insuficiente",
        },
        intelligenceConfidenceHighHint: "La comparación histórica tiene alta fiabilidad.",
        intelligenceConfidenceMediumHint: "La comparación histórica tiene fiabilidad media.",
        intelligenceConfidenceLowHint: "Use esta comparación como referencia orientativa.",
        evaluationBalancedAccuracy: "Exactitud equilibrada",
        evaluationTrainedAt: "Entrenado",
        bootstrapNoEvaluation:
          "El modelo de arranque está disponible para revisar muestras; esta versión aún no tiene informe retrospectivo.",
        productionNoEvaluation:
          "El modelo de producción está listo; esta versión aún no tiene informe retrospectivo.",
        modelAvailabilityUnavailable: "Ningún artefacto READY coincide con este ámbito y contrato.",
        modelAvailabilityEmpty: "No se pudo cargar si las ventas esperadas están disponibles ahora.",
        modelReady: "Ventas esperadas listas",
        modelFallback: "Usando {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Estimación de arranque",
          bootstrapBadge: "Arranque",
          humanDecision: "Decisión humana",
          modelUnavailable: "Predicción no disponible",
          humanBootstrapEstimate: "Estimación inicial de decisión humana",
          humanBootstrapExplanation:
            "Se basa en características proxy del estado actual y decisiones históricas reales. Se usa hasta reunir suficientes ejemplos de decisión humana en el momento de decidir.",
          bootstrapExplanation:
            "Se basa en el rendimiento actual de los creadores y en colaboraciones finalizadas recientemente. Se usa como respaldo de Expected Sales hasta reunir suficientes datos del momento de decisión.",
          effectiveScope: "Alcance de la predicción: {{scope}}",
          evidenceMissing: "Falta la evidencia de predicción: infracción del contrato de datos",
          merchantApprovalTendency: "Tendencia histórica de aprobación del comerciante",
          merchantApprovalTendencyHint:
            "Se basa en cómo tu equipo aprobó muestras en el pasado. No es una recomendación de la IA ni una predicción de ventas.",
        },
      },
    },
  },
  fr: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Modèle de production",
        bestAvailableModel: "Ventes prévues",
        bestAvailableExplanation: "Ventes prévues pour les demandes d’échantillons affiliés.",
        bestAvailableCurrentReview: "Meilleure prévision actuelle · utilisée pour l’examen des échantillons",
        bestAvailableNoEvaluation:
          "Le meilleur modèle disponible est prêt ; cette version n’a pas encore de rapport de backtest.",
        bootstrapModel: "Modèle de démarrage",
        bootstrapApproximation:
          "Approximation de démarrage avec des variables CURRENT_STATE_PROXY.",
        modelDataAccumulating: "Données en cours d’accumulation",
        productionCurrentReview: "Modèle de production · utilisé pour la revue actuelle",
        bootstrapCurrentReview: "Modèle de démarrage · utilisé pour la revue actuelle",
        bootstrapBackup: "Modèle de secours",
        evaluationSamples: "Demandes historiques",
        evaluationLift: "Hausse prévue des ventes",
        intelligenceHistoricalSelectedCount: "Sélections historiques",
        intelligenceModelSelectedCount: "Sélections suggérées",
        intelligenceClaimPrecisionTitle: "Hausse prévue des ventes",
        intelligenceSellerSafeDisclaimer:
          "Prévision fondée sur les demandes et ventes historiques. Les résultats réels peuvent varier.",
        intelligenceComparisonUnavailable:
          "Les données historiques sont insuffisantes pour produire une comparaison fiable.",
        intelligenceOutperformanceProbability: "Probabilité de dépasser la sélection historique",
        intelligenceOutperformanceProbabilityTooltip:
          "À nombre d’échantillons égal, la probabilité que les créateurs choisis par l’IA vendent plus que ceux choisis par votre équipe par le passé. C’est une probabilité de faire mieux, pas l’ampleur du gain.",
        intelligencePrimaryRange: "Plage de référence à {{level}} %",
        intelligencePrimaryRangeTooltip:
          "La plage dans laquelle la hausse estimée des ventes a le plus de chances de se situer. Une plage plus large indique davantage d’incertitude sur l’ampleur du gain.",
        intelligenceDataFoundation: "Base de données",
        intelligenceDataFoundationTooltip:
          "La quantité de données d’évaluation représentatives qui étayent cette comparaison. Elle décrit la couverture des données, pas la probabilité de réussite.",
        intelligenceAutomaticallySelected: "Sélection automatique actuelle",
        intelligenceDataFoundationLevels: {
          sufficient: "Suffisante",
          moderate: "Moyenne",
          limited: "Limitée",
          insufficient: "Insuffisante",
        },
        intelligenceConfidenceHighHint: "La comparaison historique est très fiable.",
        intelligenceConfidenceMediumHint: "La comparaison historique est moyennement fiable.",
        intelligenceConfidenceLowHint: "Utilisez cette comparaison comme indication.",
        evaluationBalancedAccuracy: "Exactitude équilibrée",
        evaluationTrainedAt: "Entraîné",
        bootstrapNoEvaluation:
          "Le modèle de démarrage peut revoir les échantillons ; cette version n’a pas encore de rapport de backtest.",
        productionNoEvaluation:
          "Le modèle de production est prêt ; cette version n’a pas encore de rapport de backtest.",
        modelAvailabilityUnavailable:
          "Aucun artefact READY ne correspond à ce périmètre et à ce contrat.",
        modelAvailabilityEmpty: "Impossible de charger la disponibilité des ventes attendues pour le moment.",
        modelReady: "Ventes attendues prêtes",
        modelFallback: "Utilise {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Estimation de démarrage",
          bootstrapBadge: "Démarrage",
          humanDecision: "Décision humaine",
          modelUnavailable: "Aucune prévision disponible",
          humanBootstrapEstimate: "Estimation de démarrage de la décision humaine",
          humanBootstrapExplanation:
            "Fondée sur des caractéristiques proxy actuelles et des décisions humaines historiques. Utilisée jusqu’à disposer de suffisamment d’exemples au moment de la décision.",
          bootstrapExplanation:
            "Fondée sur les performances actuelles des créateurs et les collaborations récemment terminées. Sert de solution de repli pour Expected Sales jusqu’à disposer de suffisamment de données au moment de la décision.",
          effectiveScope: "Périmètre de la prévision : {{scope}}",
          evidenceMissing: "Évidence de prédiction manquante — violation du contrat de données",
          merchantApprovalTendency: "Tendance historique d’approbation du marchand",
          merchantApprovalTendencyHint:
            "Basé sur la façon dont votre équipe a approuvé les échantillons par le passé. Ce n’est ni une recommandation de l’IA ni une prévision de ventes.",
        },
      },
    },
  },
  id: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Model produksi",
        bestAvailableModel: "Perkiraan penjualan",
        bestAvailableExplanation: "Perkiraan penjualan untuk permohonan sampel afiliasi.",
        bestAvailableCurrentReview: "Prediksi terbaik saat ini · dipakai saat meninjau sampel",
        bestAvailableNoEvaluation:
          "Model terbaik yang tersedia sudah siap; versi ini belum memiliki laporan backtest.",
        bootstrapModel: "Model bootstrap",
        bootstrapApproximation: "Perkiraan awal dengan fitur CURRENT_STATE_PROXY.",
        modelDataAccumulating: "Data sedang dikumpulkan",
        productionCurrentReview: "Model produksi · digunakan untuk tinjauan sampel saat ini",
        bootstrapCurrentReview: "Model bootstrap · digunakan untuk tinjauan sampel saat ini",
        bootstrapBackup: "Model cadangan",
        evaluationSamples: "Permohonan historis",
        evaluationLift: "Peningkatan perkiraan penjualan",
        intelligenceHistoricalSelectedCount: "Pilihan historis",
        intelligenceModelSelectedCount: "Pilihan yang disarankan",
        intelligenceClaimPrecisionTitle: "Peningkatan perkiraan penjualan",
        intelligenceSellerSafeDisclaimer:
          "Prediksi berdasarkan data permohonan dan penjualan historis. Hasil aktual dapat berbeda.",
        intelligenceComparisonUnavailable:
          "Data historis belum cukup untuk membuat perbandingan yang andal.",
        intelligenceOutperformanceProbability: "Peluang mengungguli pilihan historis",
        intelligenceOutperformanceProbabilityTooltip:
          "Dengan jumlah sampel yang sama, seberapa besar kemungkinan kreator pilihan AI menjual lebih banyak daripada pilihan staf Anda sebelumnya. Ini peluang untuk lebih baik, bukan seberapa besar peningkatannya.",
        intelligencePrimaryRange: "Rentang referensi {{level}}%",
        intelligencePrimaryRangeTooltip:
          "Rentang tempat perkiraan peningkatan penjualan kemungkinan besar berada. Rentang yang lebih lebar berarti besarnya peningkatan lebih tidak pasti.",
        intelligenceDataFoundation: "Dasar data",
        intelligenceDataFoundationTooltip:
          "Seberapa banyak data evaluasi representatif yang mendukung perbandingan ini. Ini menjelaskan cakupan data, bukan peluang keberhasilan.",
        intelligenceAutomaticallySelected: "Dipilih otomatis saat ini",
        intelligenceDataFoundationLevels: {
          sufficient: "Memadai",
          moderate: "Sedang",
          limited: "Terbatas",
          insufficient: "Tidak memadai",
        },
        intelligenceConfidenceHighHint: "Perbandingan historis memiliki keandalan tinggi.",
        intelligenceConfidenceMediumHint: "Perbandingan historis memiliki keandalan sedang.",
        intelligenceConfidenceLowHint: "Gunakan perbandingan ini sebagai acuan arah.",
        evaluationBalancedAccuracy: "Akurasi seimbang",
        evaluationTrainedAt: "Dilatih",
        bootstrapNoEvaluation:
          "Model bootstrap tersedia untuk tinjauan sampel; versi ini belum memiliki laporan backtest.",
        productionNoEvaluation: "Model produksi siap; versi ini belum memiliki laporan backtest.",
        modelAvailabilityUnavailable:
          "Tidak ada artefak READY yang cocok dengan cakupan dan kontrak ini.",
        modelAvailabilityEmpty: "Tidak dapat memuat apakah perkiraan penjualan tersedia saat ini.",
        modelReady: "Perkiraan penjualan siap",
        modelFallback: "Menggunakan {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Estimasi bootstrap",
          bootstrapBadge: "Bootstrap",
          humanDecision: "Keputusan manusia",
          modelUnavailable: "Prediksi belum tersedia",
          humanBootstrapEstimate: "Estimasi bootstrap keputusan manusia",
          humanBootstrapExplanation:
            "Dibangun dari fitur proxy keadaan saat ini dan keputusan staf historis. Digunakan sampai contoh Human Decision pada waktu keputusan mencukupi.",
          bootstrapExplanation:
            "Dibangun dari performa kreator saat ini dan kolaborasi yang baru selesai. Digunakan sebagai fallback Expected Sales sampai data pada waktu keputusan mencukupi.",
          effectiveScope: "Cakupan prediksi: {{scope}}",
          evidenceMissing: "Bukti prediksi hilang — pelanggaran kontrak data",
          merchantApprovalTendency: "Kecenderungan persetujuan historis merchant",
          merchantApprovalTendencyHint:
            "Berdasarkan cara staf Anda menyetujui sampel sebelumnya. Ini bukan rekomendasi AI dan bukan prediksi penjualan.",
        },
      },
    },
  },
  it: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "Modello di produzione",
        bestAvailableModel: "Vendite previste",
        bestAvailableExplanation: "Vendite previste per le richieste di campioni affiliati.",
        bestAvailableCurrentReview: "Migliore previsione attuale · usata per la revisione dei campioni",
        bestAvailableNoEvaluation:
          "Il miglior modello disponibile è pronto; questa versione non ha ancora un report di backtest.",
        bootstrapModel: "Modello di avvio",
        bootstrapApproximation: "Approssimazione iniziale con feature CURRENT_STATE_PROXY.",
        modelDataAccumulating: "Raccolta dati in corso",
        productionCurrentReview: "Modello di produzione · usato per la revisione corrente",
        bootstrapCurrentReview: "Modello di avvio · usato per la revisione corrente",
        bootstrapBackup: "Modello di riserva",
        evaluationSamples: "Richieste storiche",
        evaluationLift: "Incremento previsto delle vendite",
        intelligenceHistoricalSelectedCount: "Selezioni storiche",
        intelligenceModelSelectedCount: "Selezioni suggerite",
        intelligenceClaimPrecisionTitle: "Incremento previsto delle vendite",
        intelligenceSellerSafeDisclaimer:
          "Previsione basata su richieste e vendite storiche. I risultati effettivi possono variare.",
        intelligenceComparisonUnavailable:
          "I dati storici non sono ancora sufficienti per un confronto affidabile.",
        intelligenceOutperformanceProbability: "Probabilità di superare la selezione storica",
        intelligenceOutperformanceProbabilityTooltip:
          "A parità di campioni, la probabilità che i creator scelti dall’IA vendano più di quelli scelti in passato dal tuo team. È la probabilità di fare meglio, non di quanto.",
        intelligencePrimaryRange: "Intervallo di riferimento {{level}}%",
        intelligencePrimaryRangeTooltip:
          "L’intervallo in cui è più probabile che ricada l’aumento stimato delle vendite. Un intervallo più ampio indica maggiore incertezza sull’entità dell’aumento.",
        intelligenceDataFoundation: "Base dati",
        intelligenceDataFoundationTooltip:
          "La quantità di dati di valutazione rappresentativi che supporta il confronto. Descrive la copertura dei dati, non la probabilità di successo.",
        intelligenceAutomaticallySelected: "Selezionato automaticamente",
        intelligenceDataFoundationLevels: {
          sufficient: "Sufficiente",
          moderate: "Media",
          limited: "Limitata",
          insufficient: "Insufficiente",
        },
        intelligenceConfidenceHighHint: "Il confronto storico ha un’elevata affidabilità.",
        intelligenceConfidenceMediumHint: "Il confronto storico ha un’affidabilità media.",
        intelligenceConfidenceLowHint: "Usa questo confronto come riferimento orientativo.",
        evaluationBalancedAccuracy: "Accuratezza bilanciata",
        evaluationTrainedAt: "Addestrato",
        bootstrapNoEvaluation:
          "Il modello di avvio è disponibile per la revisione; questa versione non ha ancora un report di backtest.",
        productionNoEvaluation:
          "Il modello di produzione è pronto; questa versione non ha ancora un report di backtest.",
        modelAvailabilityUnavailable:
          "Nessun artefatto READY corrisponde a questo ambito e contratto.",
        modelAvailabilityEmpty: "Impossibile caricare la disponibilità delle vendite previste in questo momento.",
        modelReady: "Vendite previste pronte",
        modelFallback: "Usa {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "Stima di avvio",
          bootstrapBadge: "Avvio",
          humanDecision: "Decisione umana",
          modelUnavailable: "Previsione non disponibile",
          humanBootstrapEstimate: "Stima iniziale della decisione umana",
          humanBootstrapExplanation:
            "Basata su feature proxy dello stato attuale e decisioni storiche reali. Usata finché non sono disponibili esempi sufficienti al momento della decisione.",
          bootstrapExplanation:
            "Basata sulle prestazioni attuali dei creator e sulle collaborazioni concluse di recente. Viene usata come fallback di Expected Sales finché non sono disponibili dati sufficienti al momento della decisione.",
          effectiveScope: "Ambito della previsione: {{scope}}",
          evidenceMissing: "Evidenza di previsione mancante — violazione del contratto dati",
          merchantApprovalTendency: "Tendenza storica di approvazione del merchant",
          merchantApprovalTendencyHint:
            "Basato su come il tuo team ha approvato i campioni in passato. Non è un consiglio dell’IA né una previsione di vendite.",
        },
      },
    },
  },
  th: {
    ecommerce: {
      affiliateWorkspace: {
        productionModel: "โมเดลใช้งานจริง",
        bestAvailableModel: "ยอดขายที่คาดการณ์",
        bestAvailableExplanation: "ยอดขายที่คาดการณ์สำหรับคำขอตัวอย่าง Affiliate",
        bestAvailableCurrentReview: "การคาดการณ์ที่ดีที่สุดตอนนี้ · ใช้เมื่อตรวจสอบตัวอย่าง",
        bestAvailableNoEvaluation: "โมเดลที่ดีที่สุดในขณะนี้พร้อมใช้งาน แต่เวอร์ชันนี้ยังไม่มีรายงาน backtest",
        bootstrapModel: "โมเดลเริ่มต้น",
        bootstrapApproximation: "การประมาณช่วงเริ่มต้นด้วยฟีเจอร์ CURRENT_STATE_PROXY",
        modelDataAccumulating: "กำลังสะสมข้อมูล",
        productionCurrentReview: "โมเดลใช้งานจริง · ใช้ตรวจตัวอย่างปัจจุบัน",
        bootstrapCurrentReview: "โมเดลเริ่มต้น · ใช้ตรวจตัวอย่างปัจจุบัน",
        bootstrapBackup: "โมเดลสำรอง",
        evaluationSamples: "คำขอในอดีต",
        evaluationLift: "ยอดขายที่คาดว่าจะเพิ่มขึ้น",
        intelligenceHistoricalSelectedCount: "จำนวนที่เลือกในอดีต",
        intelligenceModelSelectedCount: "จำนวนที่แนะนำ",
        intelligenceClaimPrecisionTitle: "ยอดขายที่คาดว่าจะเพิ่มขึ้น",
        intelligenceSellerSafeDisclaimer: "คาดการณ์จากข้อมูลคำขอและยอดขายในอดีต ผลลัพธ์จริงอาจแตกต่างกัน",
        intelligenceComparisonUnavailable: "ข้อมูลในอดีตยังไม่เพียงพอสำหรับการเปรียบเทียบที่น่าเชื่อถือ",
        intelligenceOutperformanceProbability: "โอกาสที่จะดีกว่าการเลือกในอดีต",
        intelligenceOutperformanceProbabilityTooltip:
          "เมื่อใช้จำนวนตัวอย่างเท่ากัน โอกาสที่ครีเอเตอร์ที่ AI เลือกจะขายได้มากกว่าที่พนักงานเคยเลือก นี่คือโอกาสที่จะทำได้ดีกว่า ไม่ใช่ว่าดีกว่าเท่าไร",
        intelligencePrimaryRange: "ช่วงอ้างอิง {{level}}%",
        intelligencePrimaryRangeTooltip:
          "ช่วงที่ยอดขายที่คาดว่าจะเพิ่มขึ้นมีแนวโน้มอยู่ภายใน ช่วงที่กว้างขึ้นหมายถึงขนาดของการเพิ่มขึ้นมีความไม่แน่นอนมากขึ้น",
        intelligenceDataFoundation: "พื้นฐานข้อมูล",
        intelligenceDataFoundationTooltip:
          "ปริมาณข้อมูลประเมินที่เป็นตัวแทนและรองรับการเปรียบเทียบนี้ อธิบายความครอบคลุมของข้อมูล ไม่ใช่โอกาสสำเร็จ",
        intelligenceAutomaticallySelected: "เลือกอัตโนมัติในปัจจุบัน",
        intelligenceDataFoundationLevels: {
          sufficient: "เพียงพอ",
          moderate: "ปานกลาง",
          limited: "จำกัด",
          insufficient: "ไม่เพียงพอ",
        },
        intelligenceConfidenceHighHint: "การเปรียบเทียบในอดีตมีความน่าเชื่อถือสูง",
        intelligenceConfidenceMediumHint: "การเปรียบเทียบในอดีตมีความน่าเชื่อถือปานกลาง",
        intelligenceConfidenceLowHint: "ใช้การเปรียบเทียบนี้เป็นข้อมูลอ้างอิงเชิงทิศทาง",
        evaluationBalancedAccuracy: "ความแม่นยำแบบสมดุล",
        evaluationTrainedAt: "ฝึกเมื่อ",
        bootstrapNoEvaluation: "โมเดลเริ่มต้นพร้อมตรวจตัวอย่าง แต่เวอร์ชันนี้ยังไม่มีรายงาน backtest",
        productionNoEvaluation: "โมเดลใช้งานจริงพร้อมแล้ว แต่เวอร์ชันนี้ยังไม่มีรายงาน backtest",
        modelAvailabilityUnavailable: "ไม่มี artifact สถานะ READY ที่ตรงกับขอบเขตและสัญญานี้",
        modelAvailabilityEmpty: "ไม่สามารถโหลดสถานะว่ายอดขายคาดการณ์พร้อมใช้งานหรือไม่ในตอนนี้",
        modelReady: "ยอดขายคาดการณ์พร้อมแล้ว",
        modelFallback: "กำลังใช้ {{scope}}",
        predictionComparison: {
          bootstrapEstimate: "ค่าประมาณช่วงเริ่มต้น",
          bootstrapBadge: "ช่วงเริ่มต้น",
          humanDecision: "การตัดสินใจของพนักงาน",
          modelUnavailable: "ยังไม่มีการคาดการณ์",
          humanBootstrapEstimate: "ค่าประมาณช่วงเริ่มต้นของการตัดสินใจ",
          humanBootstrapExplanation:
            "สร้างจากฟีเจอร์ตัวแทนของสถานะปัจจุบันและการตัดสินใจจริงในอดีต ใช้จนกว่าจะมีตัวอย่าง Human Decision ณ เวลาตัดสินใจเพียงพอ",
          bootstrapExplanation:
            "สร้างจากผลงานปัจจุบันของ Creator และความร่วมมือที่เพิ่งเสร็จสิ้น ใช้เป็น fallback ของ Expected Sales จนกว่าจะมีข้อมูล ณ เวลาตัดสินใจเพียงพอ",
          effectiveScope: "ขอบเขตการคาดการณ์: {{scope}}",
          evidenceMissing: "ไม่มีหลักฐานการคาดการณ์ — ผิดสัญญาข้อมูล",
          merchantApprovalTendency: "แนวโน้มการอนุมัติในอดีตของร้านค้า",
          merchantApprovalTendencyHint:
            "อิงจากวิธีที่พนักงานของคุณเคยอนุมัติตัวอย่างในอดีต ไม่ใช่คำแนะนำจาก AI และไม่ใช่การคาดการณ์ยอดขาย",
        },
      },
    },
  },
} as const;
