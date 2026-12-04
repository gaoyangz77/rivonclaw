// Historical i18n backfill for keys that were previously present only in en/zh.
// Keep this file shrinking: once a locale file receives native entries, remove
// the corresponding keys here and lower the baseline in languages.test.ts.

export const LEGACY_I18N_BACKFILL = {
  de: {
    adsManagement: {
      adsReadyShops: "Anzeigenbereite Shops",
      advertiserTableSubtitle:
        "Nach der Verbindung mit TikTok Business oder Ads Manager synchronisiert das System Kampagnen, Anzeigengruppen, Anzeigen und GMV-Max-Berichte dieser Werbekonten.",
      advertiserTableTitle: "Werbekonten",
      authSeparationHint:
        "Der Zugriff auf TikTok Ads wird über den Business/Ads Manager gewährt. TK Copilot verwaltet nur Shops, die auch als TikTok Shops autorisiert sind.",
      authStatus: {
        AUTHORIZED: "Autorisiert",
        DISCONNECTED: "Getrennt",
        REVOKED: "Widerrufen",
        TOKEN_EXPIRED: "Token abgelaufen",
      },
      authorizedAdvertisers: "Autorisiert",
      needsAttention: "Benötigt Aufmerksamkeit",
      businessAccountHint:
        "Die TikTok Ads-Autorisierung gewährt Werbetreibenden Zugriff. Die Store-Abdeckung ist nur dann umsetzbar, wenn ein für den Werbetreibenden sichtbarer Store einem von TK Copilot autorisierten Shop zugeordnet ist.",
      columns: {
        actions: "Aktionen",
        advertiserId: "Werbetreibenden-ID",
        currency: "Währung",
        name: "Inserent",
        role: "Rolle",
        status: "Authentifizierungsstatus",
        syncHealth: "BI-Sync",
        tokenExpiry: "Token läuft ab",
        updatedAt: "Aktualisiert",
        visibleStores: "Sichtbare Geschäfte",
      },
      confirmDisconnect:
        "Dieses Werbekonto trennen? Die BI-Synchronisierung wird gestoppt, bis sie erneut autorisiert wird.",
      connect: "Verbinden Sie TikTok-Anzeigen",
      connectAdvertiser: "Ads-Konto verbinden",
      connectBusiness: "Verbinden Sie TikTok Business",
      copyFailed: "Der Autorisierungslink konnte nicht kopiert werden.",
      disconnect: "Trennen",
      disconnectFailed: "Das Werbekonto konnte nicht getrennt werden.",
      disconnectSuccess: "Werbekonto getrennt.",
      emptyAdvertisersBody:
        "Verbinden Sie TikTok Business oder Ads Manager, um Werbetreibende und ihre sichtbaren Shops zu entdecken.",
      emptyAdvertisersTitle: "Keine Werbekonten verbunden",
      loadFailed: "Die Anzeigenverwaltungsdaten konnten nicht geladen werden.",
      noShops: "Noch keine Shops verbunden.",
      oauthFailed: "Die TikTok Ads-Autorisierung konnte nicht gestartet werden.",
      oauthHint:
        "Öffnen Sie diesen Link in einem Browser, der beim TikTok Business Center oder Ads Manager-Konto angemeldet ist, dem die Werbetreibenden gehören.",
      oauthModalTitle: "Verbinden Sie TikTok-Anzeigen",
      oauthSuccess: "TikTok Business-Verbindung erfolgreich abgeschlossen.",
      oauthTimeout:
        "Zeitüberschreitung bei der Autorisierung. Aktualisieren Sie die Seite, wenn die Autorisierung im Browser abgeschlossen ist.",
      openAuthLink: "Öffnen Sie den Autorisierungslink für TikTok Ads",
      syncHealth: {
        FAILED: "Problem",
        HEALTHY: "Gesund",
      },
      syncIssue: {
        BACKEND_ERROR: "Backend-Sync-Problem",
        PERMISSION_DENIED: "Advertiser-Berechtigung verloren",
        PLATFORM_ERROR: "TikTok Ads API-Problem",
        UNKNOWN: "Sync-Problem",
      },
      shopAdsStatus: {
        connected: "Bedeckt",
        needs_advertiser: "Kein Werbekonto",
        needs_link: "Nicht abgedeckt",
      },
      shopColumns: {
        action: "Aktion",
        adsStatus: "Anzeigenstatus",
        advertiser: "Aktive Werbekonten",
        coverage: "Abdeckung",
        gmvMax: "Aktuelle GMV-Max-Autorisierung",
        region: "Region",
        shop: "Geschäft",
        storeId: "Store-ID",
      },
      currentGmvMaxAccount: "Aktuelles GMV Max",
      gmvMaxAvailable: "GMV Max verfügbar",
      currentGmvMaxUnknown: "Aktuell autorisiertes Konto wird synchronisiert",
      shopCoverageSubtitle:
        "Zeigt alle aktuell aktiven Werbekonten pro Shop und kennzeichnet die aktuelle GMV-Max-Autorisierung separat. Dies ist keine datumsbezogene Ansicht des Auslieferungskontos.",
      shopCoverageTitle: "Verwaltete Shop-Abdeckung",
      shopReadinessSubtitle:
        "Überprüfen Sie die Ads-Kontoabdeckung, die Shop-Sichtbarkeit und die GMV-Max-Bereitschaft jedes angeschlossenen Shops.",
      shopReadinessTitle: "Shop-Anzeigenbereitschaft",
      subtitle:
        "Verbinden Sie den TikTok Business-Zugang und überprüfen Sie, welche autorisierten Shops von diesen Werbekonten abgedeckt werden.",
      title: "TikTok-Anzeigenverwaltung",
      totalAdvertisers: "Werbekonten",
      unonboardedStoreCount:
        "Für Werbetreibende sichtbare {{count}}-Shops sind nicht in TK Copilot integriert",
      waitingAuth: "Warten auf die Autorisierung für TikTok Ads...",
    },
    common: {
      no: "Nein",
      website: "Webseite",
      yes: "Ja",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "Aktionsvorschläge",
        creatorRelationshipWorkPrimaryObject: "Kooperationsdatensatz",
        creatorRelationshipPrimaryObject: "Creator-Beziehung",
        creatorRelationshipWorkItems: "Kooperationsdatensätze",
        creatorIdentityObject: "Creator-Identität",
        creatorIdentityId: "Identitäts-System-ID",
        creatorBlocked: "Blockiert",
        relationshipShopStates: "Shop-Status",
        relationshipActiveCollaborations: "Aktive Kooperationen",
        relationshipTagCount: "{{count}} Tag(s)",
        relationshipWorkCollaborationCount: "{{count}} Kooperation(en)",
        relationshipWorkShortLabel: "Datensatz {{id}}",
        relationshipWorkActiveCollaborations: "Aktive Kooperationen",
        relationshipWorkPendingProposals: "KI-Aktionen zur Prüfung",
        focusedProposal: "Ausgewählter Vorschlag",
        relationshipWorkbenchSubtitle:
          "Arbeitsbereich für Creator-Profil, Kommunikation, Kooperationen und Aktionsverlauf.",
        relationshipInformation: "Beziehungsinformationen",
        relationshipContacts: "Creator-Kontaktdaten",
        relationshipInspectorOverview: "Übersicht",
        relationshipInspectorContacts: "Kontakte",
        relationshipInspectorManagement: "Verwaltung",
        relationshipProfileSummary: "Creator-Übersicht",
        relationshipCurrentDecision: "Aktuelle Aufgabe",
        relationshipPanelCurrentWork: "Aktuelle Aufgabe",
        relationshipPanelCommunication: "Kommunikationsverlauf",
        relationshipPanelCollaborations: "Plattformkooperationen",
        relationshipPanelSamples: "Musteranträge",
        relationshipPanelPlatformCollaborations: "Plattformkooperationen",
        relationshipProposalHistory: "Verlauf der KI-Aktionen",
        platformCollaborationTargetMembership: "Mitglied der gezielten Zusammenarbeit",
        platformCollaborationSampleReference: "Von einer Sample-Anfrage referenziert",
        selectMessageShop: "Vor dem Senden einen Shop auswählen",
        messageSubmitted: "Nachricht übermittelt",
        messageComposerPlaceholder: "Nachricht an den Creator schreiben…",
        messageComposerDefaultChannel: "Antwort/Standardkanal",
        messageComposerEmailSubject: "Betreff (für einen neuen Thread erforderlich)",
        messageComposerAddFiles: "Dateien hinzufügen",
        messageComposerInline: "Inline",
        messageComposerPartsHint:
          "1–10 geordnete Text-/Dateiteile; kein kanalübergreifendes Fallback",
        creatorActiveSamples: "{{count}} aktive Samples",
        creatorActivePlatformCollaborations: "{{count}} aktive Plattformkooperationen",
        creatorLastContactedAt: "Letzter Kontakt",
        creatorLastBusinessActivityAt: "Letzte Geschäftsaktivität",
        relationshipPanelActivity: "Aktionsverlauf",
        activity: {
          loadOlder: "Ältere Aktivitäten laden",
        },
        relationshipNoCurrentWork: "Keine aktive Aufgabe",
        relationshipNoCurrentWorkHint:
          "Für diesen Creator gibt es aktuell keine KI-Aktionen zur Prüfung und nichts, das eine Person erledigen muss.",
        relationshipNeedsManualReview:
          "Diese Creator-Beziehung muss vor dem nächsten Schritt von Mitarbeitenden geprüft werden.",
        relationshipAcrossShops: "Shopübergreifend",
        relationshipCommunicationHint:
          "Aus verfügbaren Shop-, Plattformchat-, WhatsApp- und E-Mail-Daten zusammengeführt.",
        noRecentContact: "Kein aktueller Kontakt",
        relationshipMoreShopStates: "+{{count}} weitere Shop-Status",
        relationshipWorkUnread: "Ungelesen",
        relationshipWorkMoreCollaborations: "+{{count}} weitere Kooperationen",
        relationshipWorkPlatformChat: "Konversation",
        relationshipWorkLastInbound: "Letzte Creator-Nachricht",
        relationshipWorkLastOutbound: "Letzte Händlerantwort",
        relationshipWorkContext: "Datensatzkontext",
        relationshipWorkAmbiguousCollaborations: "Mögliche Kooperationskontexte",
        relationshipWorkNoCollaborations:
          "Diesem Creator sind noch keine Plattformkooperationen zugeordnet.",
        relationshipWorkNoPendingProposals:
          "Keine ausstehenden Vorschläge in diesem Kooperationsdatensatz.",
        relationshipWorkActiveTitle: "{{count}} aktive Plattformkooperation(en)",
        relationshipWorkAmbiguousSummary:
          "Diese Aufgabe hat mehrere mögliche Plattformkooperationskontexte. Prüfen Sie sie vor produktspezifischen Aktionen.",
        openCreatorRelationshipWorkDetailHint:
          "Creator-Arbeitsbereich öffnen, um Aufgaben, Samples, Plattformkooperationen, Kommunikation und Aktivitäten zu prüfen.",
        copyRelationshipWorkSystemId: "System-ID kopieren",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        attentionFilters: {
          ALL: "Alle",
          APPROVAL_REQUIRED: "Zulassungen",
          MANUAL_FOLLOW_UP: "Manuelle Nachverfolgung",
          STAFF_ACTION_REQUIRED: "Mitarbeiteraktion",
        },
        collaborationWorkBadges: {
          agent: "Agent",
          approval: "Genehmigung",
          blocked: "Blockiert",
          done: "Erledigt",
          staff: "Personal",
          waitingCreator: "Schöpfer",
          waitingExternal: "Extern",
          waitingPlatform: "Plattform",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "Agent erforderlich",
          STAFF_REQUIRED: "Personal erforderlich",
          WAITING_EXTERNAL: "Wartet auf externe Antwort",
          IDLE: "Inaktiv",
        },
        collaborationWorkDescriptions: {
          BLOCKED:
            "Diese Zusammenarbeit ist blockiert und wird nicht automatisch weiterentwickelt.",
          DEFAULT:
            "Öffnen Sie die Detailansicht, um den Verlauf, Vorschläge und Plattformereignisse zu überprüfen.",
          DONE: "Zu dieser Zusammenarbeit gibt es keine offene Arbeit. Öffnen Sie die Detailansicht, um den Verlauf einzusehen.",
          FOLLOW_UP_CREATOR:
            "Der nächste Schritt auf Erstellerseite ist überfällig. Kontaktieren Sie den Ersteller basierend auf dem aktuellen Kontext der Zusammenarbeit.",
          PROPOSAL_REJECTED:
            "Das Personal lehnte die Empfehlung des Agenten ab. Das System wird diesen Vorschlag nicht ausführen; Behandeln Sie es manuell oder warten Sie auf das nächste Ersteller-/Plattformereignis.",
          RESOLVE_CREATOR_IDENTITY:
            "Das System kann diesen Ersteller noch nicht zuverlässig identifizieren. Bestätigen Sie die Identität manuell oder warten Sie auf weitere Plattformdaten.",
          RESPOND_TO_CREATOR:
            "Der Agent erstellt eine Antwort unter Verwendung der letzten Konversation, des Produktkontexts und des Kooperationsverlaufs. Wenn eine Genehmigung erforderlich ist, wird zunächst ein Vorschlag erstellt.",
          REVIEW_ACTION_PROPOSAL:
            "Der Agent hat einen Plattform-Aktionsvorschlag erstellt. Genehmigen oder lehnen Sie es auf der Seite Aktionsvorschläge ab.",
          REVIEW_AGENT_FAILURE:
            "Der Agent hat dieses Arbeitselement nicht abgeschlossen. Überprüfen Sie den Datensatz und entscheiden Sie manuell über den nächsten Schritt.",
          REVIEW_COLLABORATION:
            "Diese Zusammenarbeit erfordert das Urteilsvermögen des Personals. Öffnen Sie die Detailansicht, überprüfen Sie den Verlauf und entscheiden Sie dann, ob Sie ihn auf der Plattform bearbeiten möchten.",
          REVIEW_SAMPLE_APPLICATION:
            "Der Ersteller hat eine Beispielanfrage eingereicht. Der Agent verwendet Shop-Regeln und Vorhersageergebnisse, um eine Genehmigung oder Ablehnung zu empfehlen.",
          SHIP_SAMPLE:
            "Die Musteranforderung wurde genehmigt. Das Personal sollte den Versand im Plattform- oder Lagerfluss organisieren.",
          WAITING_CREATOR:
            "Derzeit sind keine Maßnahmen des Personals erforderlich. Warten darauf, dass der Ersteller antwortet, das Beispiel erhält oder Inhalte veröffentlicht.",
          WAITING_PLATFORM:
            "Derzeit sind keine Maßnahmen des Personals erforderlich. Warten darauf, dass der TikTok Shop Beispiel-, Inhalts- oder Kooperationsaktualisierungen synchronisiert.",
        },
        collaborationWorkQueueTitle: "Kooperationen, die eine personelle Betreuung erfordern",
        collaborationWorkTitles: {
          BLOCKED: "Dieser Ersteller ist blockiert",
          DONE: "Diese Zusammenarbeit wird abgewickelt",
          PROPOSAL_REJECTED: "Vorschlag abgelehnt; Nachbereitung durch das Personal erforderlich",
          PROPOSAL_REVISION_REQUESTED: "Überarbeitung des Vorschlags angefordert",
          RESPOND_TO_CREATOR: "Antworte dem Ersteller",
          REVIEW_ACTION_PROPOSAL: "Überprüfen Sie den Agentenvorschlag",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Musterinhalt nachfassen",
          WAITING_CREATOR: "Warten auf den Schöpfer",
          WAITING_PLATFORM: "Warten auf Plattform-Updates",
        },
        empty: {
          HISTORY: "Noch kein Affiliate-Arbeitsverlauf.",
          IN_PROGRESS: "Derzeit sind keine Affiliate-Kooperationen im Gange.",
          NEEDS_ATTENTION: "Im Moment braucht keine Affiliate-Arbeit Aufmerksamkeit.",
        },
        labels: {
          nextStep: "Nächster Schritt",
        },
        historyFilters: {
          AGENT_REQUIRED: "Agent erforderlich",
          STAFF_REQUIRED: "Personal erforderlich",
          WAITING_EXTERNAL: "Wartet auf externe Antwort",
          IDLE: "Inaktiv",
        },
        lifecycleEventPreview: "Plattform-/Systemereignis: {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "Neuerstellung der KI-Aktion angefordert",
        },
        manualFollowUpNote:
          "Der Agentenvorschlag wurde abgelehnt. Die Mitarbeiter sollten diesen Punkt manuell auf der Plattform oder in der Folgekommunikation bearbeiten.",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Musterinhalt nachfassen",
        },
        requiredActions: {
          NONE: "Keine Aktion erforderlich",
          NO_ACTION: "Keine Aktion erforderlich",
          RESPOND_TO_CREATOR: "Creator antworten",
          HANDLE_CREATOR_MESSAGE: "Creator-Nachricht bearbeiten",
          REVIEW_SAMPLE_APPLICATION: "Probenantrag prüfen",
          SHIP_SAMPLE: "Probe versenden",
          FOLLOW_UP_CREATOR: "Creator nachfassen",
          COMPLETE_COLLABORATION_TASK: "Kooperationsaufgabe abschließen",
          REVIEW_COLLABORATION: "Kooperation prüfen",
          RESOLVE_CREATOR_IDENTITY: "Creator-Identität klären",
          REVIEW_AGENT_FAILURE: "Prüfen, warum die KI gescheitert ist",
          REVIEW_ACTION_PROPOSAL: "KI-Aktion prüfen",
          REVIEW_AMBIGUOUS_CONTEXT: "Details der Zusammenarbeit bestätigen",
          WAIT_CREATOR_RESPONSE: "Auf Creator-Antwort warten",
          WAIT_PLATFORM_UPDATE: "Auf Plattform-Update warten",
        },
        statusLabels: {
          AGENT_REQUIRED: "KI erforderlich",
          STAFF_REQUIRED: "Personal erforderlich",
          EXTERNAL_WAITING: "Wartet auf externe Antwort",
          WAITING_EXTERNAL: "Wartet auf externe Antwort",
          IDLE: "Inaktiv",
        },
        workKinds: {
          RELATIONSHIP: "Creator-Beziehung",
          APPROVAL_REVIEW: "Genehmigungsprüfung",
          CONTENT_FOLLOW_UP: "Content-Nachfassung",
          CREATOR_FOLLOW_UP: "Creator-Nachfassung",
          IDENTITY_RESOLUTION: "Identitätsklärung",
          INBOUND_MESSAGE_TRIAGE: "Eingehende Nachricht prüfen",
          MANUAL_REVIEW: "Manuelle Prüfung",
          OBSERVATION_REVIEW: "Beobachtungsprüfung",
          SAMPLE_APPLICATION_DECISION: "Probenantrag-Entscheidung",
          SAMPLE_SHIPMENT: "Probenversand",
        },
        sampleStatusPreview:
          "Beispielstatus: {{status}}; {{contentCount}}-Inhaltselemente wurden beobachtet.",
        sectionHints: {
          HISTORY:
            "Ausgeführte Aktionen, abgelehnte Vorschläge, Plattformereignisse und direkte Agentenaktionen.",
          IN_PROGRESS:
            "Die Zusammenarbeit mit den Erstellern schreitet bereits voran, ohne dass das Personal sofort Maßnahmen ergreifen muss.",
          NEEDS_ATTENTION:
            "Affiliate-Arbeiten, die einer Genehmigung, manuellen Nachverfolgung oder Agentenbearbeitung bedürfen.",
        },
        sections: {
          HISTORY: "Geschichte",
          IN_PROGRESS: "Im Gange",
          NEEDS_ATTENTION: "Braucht Aufmerksamkeit",
        },
        summary: {
          historyHint: "Aktuelles Arbeitsprotokoll",
          inProgressHint: "Warten auf Ersteller oder Plattform",
          needsAttentionHint: "Genehmigungen und Nachverfolgung durch das Personal",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "KI-Handhabung",
        filterConversationStatus: "Gesprächsstatus",
        filterSearch: "Suchen",
        filterShop: "Geschäft",
      },
      shopAdsStatus: {
        connected: "Verbunden",
        hint_connected: "Dieser Shop ist mit einem TikTok Ads Store verknüpft.",
        hint_needs_advertiser:
          "Verknüpfen Sie ein TikTok Ads-Konto, bevor dieser Shop für die Anzeigenberichterstattung verwendet werden kann.",
        hint_needs_link:
          "Ein TikTok Ads-Konto ist verbunden, aber dieser Shop benötigt noch eine Überprüfung der Sichtbarkeit im Ads Store.",
        needs_advertiser: "Kein Ads-Konto",
        needs_link: "Muss überprüft werden",
      },
      table: {
        headers: {
          adsStatus: "Anzeigen",
        },
        manageAds: "Anzeigen verwalten",
      },
    },
    nav: {
      account: "Konto",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "Gesprächseskalationen ablehnen",
          ECOM_GET_OPERATION_REPORT: "Holen Sie sich den Betriebsbericht",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "Bestell-SKUs exportieren",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED: "Konversations-KI festlegen",
        },
      },
    },
  },
  es: {
    adsManagement: {
      adsReadyShops: "Tiendas listas para anuncios",
      advertiserTableSubtitle:
        "Tras conectar TikTok Business o Ads Manager, el sistema sincroniza las campañas, grupos de anuncios, anuncios e informes de GMV Max de estas cuentas publicitarias.",
      advertiserTableTitle: "Cuentas publicitarias",
      authSeparationHint:
        "El acceso a TikTok Ads se otorga a través de Business/Ads Manager. TK Copilot sólo gestiona tiendas que también estén autorizadas como TikTok Shops.",
      authStatus: {
        AUTHORIZED: "Autorizado",
        DISCONNECTED: "Desconectado",
        REVOKED: "Revocado",
        TOKEN_EXPIRED: "Token caducado",
      },
      authorizedAdvertisers: "Autorizado",
      needsAttention: "Requiere atención",
      businessAccountHint:
        "La autorización de TikTok Ads otorga acceso al anunciante. La cobertura de la tienda es procesable solo cuando una tienda visible para el anunciante se asigna a una tienda autorizada por TK Copilot.",
      columns: {
        actions: "Comportamiento",
        advertiserId: "ID de anunciante",
        currency: "Divisa",
        name: "Anunciante",
        role: "Role",
        status: "Estado de autenticación",
        syncHealth: "Sincronización BI",
        tokenExpiry: "El token caduca",
        updatedAt: "Actualizado",
        visibleStores: "Tiendas visibles",
      },
      confirmDisconnect:
        "¿Desconectar esta cuenta publicitaria? La sincronización de BI se detendrá hasta que se vuelva a autorizar.",
      connect: "Conectar anuncios de TikTok",
      connectAdvertiser: "Conectar cuenta de anuncios",
      connectBusiness: "Conecte el negocio de TikTok",
      copyFailed: "No se pudo copiar el enlace de autorización.",
      disconnect: "Desconectar",
      disconnectFailed: "No se pudo desconectar la cuenta publicitaria.",
      disconnectSuccess: "Cuenta publicitaria desconectada.",
      emptyAdvertisersBody:
        "Conecte TikTok Business o Ads Manager para descubrir anunciantes y sus tiendas visibles.",
      emptyAdvertisersTitle: "No hay cuentas publicitarias conectadas",
      loadFailed: "No se pudieron cargar los datos de administración de anuncios.",
      noShops: "Aún no hay tiendas conectadas.",
      oauthFailed: "No se pudo iniciar la autorización de anuncios de TikTok.",
      oauthHint:
        "Abra este enlace en un navegador que haya iniciado sesión en TikTok Business Center o en la cuenta del Administrador de anuncios propiedad de los anunciantes.",
      oauthModalTitle: "Conectar anuncios de TikTok",
      oauthSuccess: "La conexión de TikTok Business se completó con éxito.",
      oauthTimeout:
        "Se agotó el tiempo de autorización. Actualice la página si se completó la autorización en el navegador.",
      openAuthLink: "Abra el enlace de autorización de anuncios de TikTok",
      syncHealth: {
        FAILED: "Problema",
        HEALTHY: "Correcto",
      },
      syncIssue: {
        BACKEND_ERROR: "Problema de sincronización backend",
        PERMISSION_DENIED: "Permiso del anunciante perdido",
        PLATFORM_ERROR: "Problema de API de TikTok Ads",
        UNKNOWN: "Problema de sincronización",
      },
      shopAdsStatus: {
        connected: "Cubierto",
        needs_advertiser: "Sin cuenta publicitaria",
        needs_link: "No cubierto",
      },
      shopColumns: {
        action: "Acción",
        adsStatus: "Estado de los anuncios",
        advertiser: "Cuentas publicitarias activas",
        coverage: "Cobertura",
        gmvMax: "Autorización GMV Max actual",
        region: "Región",
        shop: "Comercio",
        storeId: "ID de tienda",
      },
      currentGmvMaxAccount: "GMV Max actual",
      gmvMaxAvailable: "GMV Max disponible",
      currentGmvMaxUnknown: "La cuenta autorizada actual está pendiente de sincronización",
      shopCoverageSubtitle:
        "Muestra todas las cuentas publicitarias activas de cada tienda e identifica por separado la autorización GMV Max actual. No es una vista por fecha de la cuenta de entrega.",
      shopCoverageTitle: "Cobertura de tienda administrada",
      shopReadinessSubtitle:
        "Revise la cobertura de la cuenta de anuncios de cada tienda conectada, la visibilidad de la tienda y la preparación de GMV Max.",
      shopReadinessTitle: "Preparación para los anuncios de la tienda",
      subtitle:
        "Conecte el acceso a TikTok Business y verifique qué tiendas autorizadas están cubiertas por esas cuentas publicitarias.",
      title: "Gestión de anuncios de TikTok",
      totalAdvertisers: "Cuentas publicitarias",
      unonboardedStoreCount:
        "Las tiendas {{count}} visibles para el anunciante no están incorporadas en TK Copilot",
      waitingAuth: "Esperando autorización de TikTok Ads...",
    },
    common: {
      no: "No",
      website: "Sitio web",
      yes: "Sí",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "Propuestas de acción",
        creatorRelationshipWorkPrimaryObject: "Registro de colaboración",
        creatorRelationshipPrimaryObject: "Relación con el creador",
        creatorRelationshipWorkItems: "Registros de colaboración",
        creatorIdentityObject: "Identidad del creador",
        creatorIdentityId: "ID del sistema de identidad",
        creatorBlocked: "Bloqueado",
        relationshipShopStates: "Estados de tienda",
        relationshipActiveCollaborations: "Colaboraciones activas",
        relationshipTagCount: "{{count}} etiqueta(s)",
        relationshipWorkCollaborationCount: "{{count}} colaboración(es)",
        relationshipWorkShortLabel: "Registro {{id}}",
        relationshipWorkActiveCollaborations: "Colaboraciones activas",
        relationshipWorkPendingProposals: "Acciones de la IA por revisar",
        focusedProposal: "Propuesta seleccionada",
        relationshipWorkbenchSubtitle:
          "Panel de trabajo para perfil del creador, comunicación, colaboraciones e historial de acciones.",
        relationshipInformation: "Información de la relación",
        relationshipContacts: "Contactos del creador",
        relationshipInspectorOverview: "Resumen",
        relationshipInspectorContacts: "Contactos",
        relationshipInspectorManagement: "Gestión",
        relationshipProfileSummary: "Resumen del creador",
        relationshipCurrentDecision: "Trabajo actual",
        relationshipPanelCurrentWork: "Trabajo actual",
        relationshipPanelCommunication: "Historial de comunicación",
        relationshipPanelCollaborations: "Colaboraciones de plataforma",
        relationshipPanelSamples: "Solicitudes de muestra",
        relationshipPanelPlatformCollaborations: "Colaboraciones de plataforma",
        relationshipProposalHistory: "Historial de acciones de la IA",
        platformCollaborationTargetMembership: "Miembro de la colaboración dirigida",
        platformCollaborationSampleReference: "Referenciada por una solicitud de muestra",
        selectMessageShop: "Selecciona una tienda antes de enviar",
        messageSubmitted: "Mensaje enviado",
        messageComposerPlaceholder: "Escribe un mensaje para el creador…",
        messageComposerDefaultChannel: "Respuesta/canal predeterminado",
        messageComposerEmailSubject: "Asunto (obligatorio para un hilo nuevo)",
        messageComposerAddFiles: "Añadir archivos",
        messageComposerInline: "En línea",
        messageComposerPartsHint:
          "1–10 partes ordenadas de texto/archivo; sin cambio entre canales",
        creatorActiveSamples: "{{count}} muestras activas",
        creatorActivePlatformCollaborations: "{{count}} colaboraciones de plataforma activas",
        creatorLastContactedAt: "Último contacto",
        creatorLastBusinessActivityAt: "Última actividad comercial",
        relationshipPanelActivity: "Historial de acciones",
        activity: {
          loadOlder: "Cargar acciones anteriores",
        },
        relationshipNoCurrentWork: "Sin trabajo activo",
        relationshipNoCurrentWorkHint:
          "Este creador no tiene ahora acciones de la IA por revisar ni tareas pendientes para una persona.",
        relationshipNeedsManualReview:
          "Esta relación con el creador necesita revisión del equipo antes de decidir el siguiente paso.",
        relationshipAcrossShops: "Entre tiendas",
        relationshipCommunicationHint:
          "Combinado desde registros disponibles de tienda, chat de plataforma, WhatsApp y email.",
        noRecentContact: "Sin contacto reciente",
        relationshipMoreShopStates: "+{{count}} estados de tienda más",
        relationshipWorkUnread: "No leído",
        relationshipWorkMoreCollaborations: "+{{count}} colaboraciones más",
        relationshipWorkPlatformChat: "Conversación",
        relationshipWorkLastInbound: "Último mensaje del creador",
        relationshipWorkLastOutbound: "Última respuesta del vendedor",
        relationshipWorkContext: "Contexto del registro",
        relationshipWorkAmbiguousCollaborations: "Contextos de colaboración posibles",
        relationshipWorkNoCollaborations:
          "Todavía no hay colaboraciones de plataforma asociadas a este creador.",
        relationshipWorkNoPendingProposals:
          "No hay propuestas pendientes en este registro de colaboración.",
        relationshipWorkActiveTitle: "{{count}} colaboración(es) de plataforma activa(s)",
        relationshipWorkAmbiguousSummary:
          "Este trabajo tiene varios contextos posibles de colaboración de plataforma. Revísalos antes de ejecutar acciones específicas de producto.",
        openCreatorRelationshipWorkDetailHint:
          "Abre el espacio del creador para revisar tareas, muestras, colaboraciones de plataforma, comunicación y actividad.",
        copyRelationshipWorkSystemId: "Copiar ID del sistema",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        attentionFilters: {
          ALL: "Todo",
          APPROVAL_REQUIRED: "Aprobaciones",
          MANUAL_FOLLOW_UP: "Seguimiento manual",
          STAFF_ACTION_REQUIRED: "Acción del personal",
        },
        collaborationWorkBadges: {
          agent: "Agente",
          approval: "Aprobación",
          blocked: "Obstruido",
          done: "Hecho",
          staff: "Personal",
          waitingCreator: "Creador",
          waitingExternal: "Externo",
          waitingPlatform: "Plataforma",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "Agente requerido",
          STAFF_REQUIRED: "Personal requerido",
          WAITING_EXTERNAL: "Esperando respuesta externa",
          IDLE: "Inactivo",
        },
        collaborationWorkDescriptions: {
          BLOCKED: "Esta colaboración está bloqueada y no avanzará automáticamente.",
          DEFAULT:
            "Abra la vista detallada para inspeccionar el historial, las propuestas y los eventos de la plataforma.",
          DONE: "No hay ningún trabajo abierto sobre esta colaboración. Abra la vista detallada para inspeccionar el historial.",
          FOLLOW_UP_CREATOR:
            "El siguiente paso del lado del creador está retrasado. Haga un seguimiento con el creador según el contexto de colaboración actual.",
          PROPOSAL_REJECTED:
            "El personal rechazó la recomendación del agente. El sistema no ejecutará esa propuesta; manéjelo manualmente o espere el próximo evento del creador/plataforma.",
          RESOLVE_CREATOR_IDENTITY:
            "El sistema todavía no puede identificar de forma fiable a este creador. Confirma la identidad manualmente o espera más datos de la plataforma.",
          RESPOND_TO_CREATOR:
            "El agente redactará una respuesta utilizando la conversación reciente, el contexto del producto y el historial de colaboración. Si se requiere aprobación, primero creará una propuesta.",
          REVIEW_ACTION_PROPOSAL:
            "El agente ha creado una propuesta de plataforma-acción. Aprobarlo o rechazarlo en la página de propuestas de acción.",
          REVIEW_AGENT_FAILURE:
            "El agente no completó este elemento de trabajo. Revisa el registro y decide el siguiente paso manualmente.",
          REVIEW_COLLABORATION:
            "Esta colaboración necesita el criterio del personal. Abra la vista detallada, revise el historial y luego decida si desea manejarlo en la plataforma.",
          REVIEW_SAMPLE_APPLICATION:
            "El creador envió una solicitud de muestra. El agente utilizará las reglas de la tienda y los resultados de predicción para recomendar la aprobación o el rechazo.",
          SHIP_SAMPLE:
            "La solicitud de muestra ha sido aprobada. El personal debe organizar el envío en la plataforma o flujo del almacén.",
          WAITING_CREATOR:
            "No es necesaria ninguna acción del personal en este momento. Esperando a que el creador responda, reciba la muestra o publique contenido.",
          WAITING_PLATFORM:
            "No es necesaria ninguna acción del personal en este momento. Esperando a que TikTok Shop sincronice muestras, contenido o actualizaciones de colaboración.",
        },
        collaborationWorkQueueTitle: "Colaboraciones que necesitan manejo de personal.",
        collaborationWorkTitles: {
          BLOCKED: "Este creador está bloqueado.",
          DONE: "Esta colaboración se gestiona",
          PROPOSAL_REJECTED: "Propuesta rechazada; Se necesita seguimiento del personal.",
          PROPOSAL_REVISION_REQUESTED: "Revisión de propuesta solicitada",
          RESPOND_TO_CREATOR: "Responder al creador",
          REVIEW_ACTION_PROPOSAL: "Revisar la propuesta del agente",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Hacer seguimiento del contenido de muestra",
          WAITING_CREATOR: "Esperando al creador",
          WAITING_PLATFORM: "Esperando actualizaciones de la plataforma",
        },
        empty: {
          HISTORY: "Aún no hay historial laboral de afiliado.",
          IN_PROGRESS: "Actualmente no hay colaboraciones con afiliados en curso.",
          NEEDS_ATTENTION: "Ningún trabajo de afiliado necesita atención en este momento.",
        },
        labels: {
          nextStep: "Siguiente paso",
        },
        historyFilters: {
          AGENT_REQUIRED: "Agente requerido",
          STAFF_REQUIRED: "Personal requerido",
          WAITING_EXTERNAL: "Esperando respuesta externa",
          IDLE: "Inactivo",
        },
        lifecycleEventPreview: "Evento de plataforma/sistema: {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "Regeneración de la acción de la IA solicitada",
        },
        manualFollowUpNote:
          "La propuesta del agente fue rechazada. El personal debe manejar este elemento manualmente en la plataforma o en comunicaciones de seguimiento.",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Seguimiento del contenido de muestra pendiente",
        },
        requiredActions: {
          NONE: "No requiere acción",
          NO_ACTION: "No requiere acción",
          RESPOND_TO_CREATOR: "Responder al creador",
          HANDLE_CREATOR_MESSAGE: "Gestionar mensaje del creador",
          REVIEW_SAMPLE_APPLICATION: "Revisar solicitud de muestra",
          SHIP_SAMPLE: "Enviar muestra",
          FOLLOW_UP_CREATOR: "Hacer seguimiento al creador",
          COMPLETE_COLLABORATION_TASK: "Completar tarea de colaboración",
          REVIEW_COLLABORATION: "Revisar colaboración",
          RESOLVE_CREATOR_IDENTITY: "Resolver identidad del creador",
          REVIEW_AGENT_FAILURE: "Revisar por qué falló la IA",
          REVIEW_ACTION_PROPOSAL: "Revisar la acción de la IA",
          REVIEW_AMBIGUOUS_CONTEXT: "Confirmar los detalles de la colaboración",
          WAIT_CREATOR_RESPONSE: "Esperar respuesta del creador",
          WAIT_PLATFORM_UPDATE: "Esperar actualización de la plataforma",
        },
        statusLabels: {
          AGENT_REQUIRED: "Requiere la IA",
          STAFF_REQUIRED: "Personal requerido",
          EXTERNAL_WAITING: "Esperando respuesta externa",
          WAITING_EXTERNAL: "Esperando respuesta externa",
          IDLE: "Inactivo",
        },
        workKinds: {
          RELATIONSHIP: "Relación con creador",
          APPROVAL_REVIEW: "Revisión de aprobación",
          CONTENT_FOLLOW_UP: "Seguimiento de contenido",
          CREATOR_FOLLOW_UP: "Seguimiento del creador",
          IDENTITY_RESOLUTION: "Resolución de identidad",
          INBOUND_MESSAGE_TRIAGE: "Triaje de mensaje entrante",
          MANUAL_REVIEW: "Revisión manual",
          OBSERVATION_REVIEW: "Revisión de observación",
          SAMPLE_APPLICATION_DECISION: "Decisión de solicitud de muestra",
          SAMPLE_SHIPMENT: "Envío de muestra",
        },
        sampleStatusPreview:
          "Estado de la muestra: {{status}}; Elementos de contenido {{contentCount}} observados.",
        sectionHints: {
          HISTORY:
            "Acciones ejecutadas, propuestas rechazadas, eventos de plataforma y acciones directas de agentes.",
          IN_PROGRESS:
            "Las colaboraciones de creadores ya están avanzando sin que el personal tome medidas inmediatas.",
          NEEDS_ATTENTION:
            "Trabajo de afiliado que necesita aprobación, seguimiento manual o manejo de agentes.",
        },
        sections: {
          HISTORY: "Historia",
          IN_PROGRESS: "En curso",
          NEEDS_ATTENTION: "necesita atencion",
        },
        summary: {
          historyHint: "Registro de trabajo reciente",
          inProgressHint: "Esperando al creador o plataforma",
          needsAttentionHint: "Aprobaciones y seguimiento del personal",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "Manejo de IA",
        filterConversationStatus: "Estado de la conversación",
        filterSearch: "Buscar",
        filterShop: "Comercio",
      },
      shopAdsStatus: {
        connected: "Conectado",
        hint_connected: "Esta tienda está vinculada a un enlace de tienda de TikTok Ads.",
        hint_needs_advertiser:
          "Conecte una cuenta de TikTok Ads antes de que esta tienda pueda usarse para informes de anuncios.",
        hint_needs_link:
          "Hay una cuenta de TikTok Ads conectada, pero esta tienda aún necesita verificación de visibilidad de la tienda de Ads.",
        needs_advertiser: "Sin cuenta de anuncios",
        needs_link: "Necesita revisión",
      },
      table: {
        headers: {
          adsStatus: "Anuncios",
        },
        manageAds: "Administrar anuncios",
      },
    },
    nav: {
      account: "Cuenta",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "Descartar escaladas de conversación",
          ECOM_GET_OPERATION_REPORT: "Obtener informe de operación",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "SKU de pedidos de exportación",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED: "Establecer conversación AI",
        },
      },
    },
  },
  fr: {
    adsManagement: {
      adsReadyShops: "Boutiques prêtes pour la publicité",
      advertiserTableSubtitle:
        "Après la connexion à TikTok Business ou Ads Manager, le système synchronise les campagnes, groupes d’annonces, annonces et rapports GMV Max de ces comptes publicitaires.",
      advertiserTableTitle: "Comptes publicitaires",
      authSeparationHint:
        "L’accès à TikTok Ads est accordé via Business/Ads Manager. TK Copilot gère uniquement les magasins également autorisés en tant que boutiques TikTok.",
      authStatus: {
        AUTHORIZED: "Autorisé",
        DISCONNECTED: "Déconnecté",
        REVOKED: "Révoqué",
        TOKEN_EXPIRED: "Jeton expiré",
      },
      authorizedAdvertisers: "Autorisé",
      needsAttention: "À traiter",
      businessAccountHint:
        "L’autorisation TikTok Ads accorde l’accès aux annonceurs. La couverture du magasin n'est exploitable que lorsqu'un magasin visible par l'annonceur correspond à un magasin autorisé par TK Copilot.",
      columns: {
        actions: "Actes",
        advertiserId: "Numéro d'annonceur",
        currency: "Devise",
        name: "Annonceur",
        role: "Rôle",
        status: "Statut d'authentification",
        syncHealth: "Synchro BI",
        tokenExpiry: "Le jeton expire",
        updatedAt: "Mis à jour",
        visibleStores: "Magasins visibles",
      },
      confirmDisconnect:
        "Déconnecter ce compte publicitaire ? La synchronisation BI s'arrêtera jusqu'à ce qu'elle soit à nouveau autorisée.",
      connect: "Connectez les publicités TikTok",
      connectAdvertiser: "Connecter le compte publicitaire",
      connectBusiness: "Connectez votre entreprise TikTok",
      copyFailed: "Échec de la copie du lien d'autorisation.",
      disconnect: "Déconnecter",
      disconnectFailed: "Échec de la déconnexion du compte publicitaire.",
      disconnectSuccess: "Compte publicitaire déconnecté.",
      emptyAdvertisersBody:
        "Connectez TikTok Business ou Ads Manager pour découvrir les annonceurs et leurs magasins visibles.",
      emptyAdvertisersTitle: "Aucun compte publicitaire connecté",
      loadFailed: "Échec du chargement des données de gestion des annonces.",
      noShops: "Aucun magasin connecté pour l'instant.",
      oauthFailed: "Échec du démarrage de l'autorisation TikTok Ads.",
      oauthHint:
        "Ouvrez ce lien dans un navigateur connecté au compte TikTok Business Center ou Ads Manager propriétaire des annonceurs.",
      oauthModalTitle: "Connectez les publicités TikTok",
      oauthSuccess: "La connexion TikTok Business s’est terminée avec succès.",
      oauthTimeout:
        "L'autorisation a expiré. Actualisez la page si l'autorisation est complétée dans le navigateur.",
      openAuthLink: "Ouvrez le lien d'autorisation TikTok Ads",
      syncHealth: {
        FAILED: "Problème",
        HEALTHY: "Sain",
      },
      syncIssue: {
        BACKEND_ERROR: "Problème de synchronisation backend",
        PERMISSION_DENIED: "Autorisation annonceur perdue",
        PLATFORM_ERROR: "Problème d'API TikTok Ads",
        UNKNOWN: "Problème de synchronisation",
      },
      shopAdsStatus: {
        connected: "Couvert",
        needs_advertiser: "Pas de compte publicitaire",
        needs_link: "Non couvert",
      },
      shopColumns: {
        action: "Action",
        adsStatus: "Statut des annonces",
        advertiser: "Comptes publicitaires actifs",
        coverage: "Couverture",
        gmvMax: "Autorisation GMV Max actuelle",
        region: "Région",
        shop: "Boutique",
        storeId: "Identifiant du magasin",
      },
      currentGmvMaxAccount: "GMV Max actuel",
      gmvMaxAvailable: "GMV Max disponible",
      currentGmvMaxUnknown: "Le compte actuellement autorisé est en attente de synchronisation",
      shopCoverageSubtitle:
        "Affiche tous les comptes publicitaires actuellement actifs pour chaque boutique et identifie séparément l'autorisation GMV Max actuelle. Il ne s'agit pas d'une vue datée du compte de diffusion.",
      shopCoverageTitle: "Couverture gérée de la boutique",
      shopReadinessSubtitle:
        "Examinez la couverture du compte Ads de chaque boutique connectée, la visibilité du magasin et la préparation au GMV Max.",
      shopReadinessTitle: "Préparation aux annonces d'achat",
      subtitle:
        "Connectez l'accès TikTok Business et vérifiez quels magasins autorisés sont couverts par ces comptes publicitaires.",
      title: "Gestion des publicités TikTok",
      totalAdvertisers: "Comptes publicitaires",
      unonboardedStoreCount:
        "Les magasins {{count}} visibles par les annonceurs ne sont pas intégrés dans TK Copilot",
      waitingAuth: "En attente de l'autorisation de TikTok Ads...",
    },
    common: {
      no: "Non",
      website: "Site web",
      yes: "Oui",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "Propositions d'actions",
        creatorRelationshipWorkPrimaryObject: "Dossier de collaboration",
        creatorRelationshipPrimaryObject: "Relation créateur",
        creatorRelationshipWorkItems: "Dossiers de collaboration",
        creatorIdentityObject: "Identité créateur",
        creatorIdentityId: "ID système de l'identité",
        creatorBlocked: "Bloqué",
        relationshipShopStates: "États boutique",
        relationshipActiveCollaborations: "Collaborations actives",
        relationshipTagCount: "{{count}} tag(s)",
        relationshipWorkCollaborationCount: "{{count}} collaboration(s)",
        relationshipWorkShortLabel: "Dossier {{id}}",
        relationshipWorkActiveCollaborations: "Collaborations actives",
        relationshipWorkPendingProposals: "Actions de l’IA à valider",
        focusedProposal: "Proposition ciblée",
        relationshipWorkbenchSubtitle:
          "Espace de travail pour le profil créateur, les échanges, les collaborations et l'historique des actions.",
        relationshipInformation: "Informations sur la relation",
        relationshipContacts: "Contacts du créateur",
        relationshipInspectorOverview: "Vue d’ensemble",
        relationshipInspectorContacts: "Contacts",
        relationshipInspectorManagement: "Gestion",
        relationshipProfileSummary: "Résumé du créateur",
        relationshipCurrentDecision: "Travail en cours",
        relationshipPanelCurrentWork: "Travail en cours",
        relationshipPanelCommunication: "Historique des échanges",
        relationshipPanelCollaborations: "Collaborations plateforme",
        relationshipPanelSamples: "Demandes d’échantillon",
        relationshipPanelPlatformCollaborations: "Collaborations plateforme",
        relationshipProposalHistory: "Historique des actions de l’IA",
        platformCollaborationTargetMembership: "Membre de la collaboration ciblée",
        platformCollaborationSampleReference: "Référencée par une demande d'échantillon",
        selectMessageShop: "Sélectionnez une boutique avant l'envoi",
        messageSubmitted: "Message envoyé",
        messageComposerPlaceholder: "Rédigez un message destiné au créateur…",
        messageComposerDefaultChannel: "Réponse/canal par défaut",
        messageComposerEmailSubject: "Objet (requis pour un nouveau fil)",
        messageComposerAddFiles: "Ajouter des fichiers",
        messageComposerInline: "Intégré",
        messageComposerPartsHint:
          "1 à 10 parties texte/fichier ordonnées ; aucun repli entre canaux",
        creatorActiveSamples: "{{count}} échantillons actifs",
        creatorActivePlatformCollaborations: "{{count}} collaborations plateforme actives",
        creatorLastContactedAt: "Dernier contact",
        creatorLastBusinessActivityAt: "Dernière activité commerciale",
        relationshipPanelActivity: "Historique des actions",
        activity: {
          loadOlder: "Charger les actions plus anciennes",
        },
        relationshipNoCurrentWork: "Aucun travail actif",
        relationshipNoCurrentWorkHint:
          "Ce créateur n’a actuellement aucune action de l’IA à valider ni tâche en attente d’une personne.",
        relationshipNeedsManualReview:
          "Cette relation créateur doit être examinée par l'équipe avant de décider de la prochaine étape.",
        relationshipAcrossShops: "Multi-boutiques",
        relationshipCommunicationHint:
          "Fusionné depuis les données disponibles de boutique, chat plateforme, WhatsApp et e-mail.",
        noRecentContact: "Aucun contact récent",
        relationshipMoreShopStates: "+{{count}} autres états de boutique",
        relationshipWorkUnread: "Non lu",
        relationshipWorkMoreCollaborations: "+{{count}} collaborations supplémentaires",
        relationshipWorkPlatformChat: "Conversation",
        relationshipWorkLastInbound: "Dernier message créateur",
        relationshipWorkLastOutbound: "Dernière réponse vendeur",
        relationshipWorkContext: "Contexte du dossier",
        relationshipWorkAmbiguousCollaborations: "Contextes de collaboration possibles",
        relationshipWorkNoCollaborations:
          "Aucune collaboration plateforme n’est encore associée à ce créateur.",
        relationshipWorkNoPendingProposals:
          "Aucune proposition en attente dans ce dossier de collaboration.",
        relationshipWorkActiveTitle: "{{count}} collaboration(s) plateforme active(s)",
        relationshipWorkAmbiguousSummary:
          "Ce travail possède plusieurs contextes possibles de collaboration plateforme. Vérifiez-les avant toute action liée à un produit.",
        openCreatorRelationshipWorkDetailHint:
          "Ouvrez l'espace du créateur pour examiner les tâches, échantillons, collaborations plateforme, échanges et activités.",
        copyRelationshipWorkSystemId: "Copier l'ID système",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        attentionFilters: {
          ALL: "Tous",
          APPROVAL_REQUIRED: "Approbations",
          MANUAL_FOLLOW_UP: "Suivi manuel",
          STAFF_ACTION_REQUIRED: "Action du personnel",
        },
        collaborationWorkBadges: {
          agent: "Agent",
          approval: "Approbation",
          blocked: "Bloqué",
          done: "Fait",
          staff: "Personnel",
          waitingCreator: "Créateur",
          waitingExternal: "Externe",
          waitingPlatform: "Plate-forme",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "Agent requis",
          STAFF_REQUIRED: "Personnel requis",
          WAITING_EXTERNAL: "En attente externe",
          IDLE: "Inactif",
        },
        collaborationWorkDescriptions: {
          BLOCKED: "Cette collaboration est bloquée et ne progressera pas automatiquement.",
          DEFAULT:
            "Ouvrez la vue détaillée pour inspecter l'historique, les propositions et les événements de la plateforme.",
          DONE: "Il n’y a pas de travail ouvert sur cette collaboration. Ouvrez la vue détaillée pour inspecter l'historique.",
          FOLLOW_UP_CREATOR:
            "La prochaine étape du côté des créateurs est attendue depuis longtemps. Effectuer un suivi auprès du créateur en fonction du contexte de collaboration actuel.",
          PROPOSAL_REJECTED:
            "Le personnel a rejeté la recommandation de l'agent. Le système n'exécutera pas cette proposition ; gérez-le manuellement ou attendez le prochain événement créateur/plateforme.",
          RESOLVE_CREATOR_IDENTITY:
            "Le système ne peut pas encore identifier de manière fiable ce créateur. Confirmez l'identité manuellement ou attendez plus de données sur la plateforme.",
          RESPOND_TO_CREATOR:
            "L'agent rédigera une réponse en utilisant la conversation récente, le contexte du produit et l'historique de collaboration. Si une approbation est requise, une proposition sera d'abord créée.",
          REVIEW_ACTION_PROPOSAL:
            "L'agent a créé une proposition de plateforme-action. Approuvez-le ou rejetez-le sur la page Propositions d'action.",
          REVIEW_AGENT_FAILURE:
            "L'agent n'a pas terminé cet élément de travail. Examinez l’enregistrement et décidez manuellement de l’étape suivante.",
          REVIEW_COLLABORATION:
            "Cette collaboration nécessite le jugement du personnel. Ouvrez la vue détaillée, consultez l'historique, puis décidez si vous souhaitez le gérer sur la plateforme.",
          REVIEW_SAMPLE_APPLICATION:
            "Le créateur a soumis un exemple de demande. L'agent utilisera les règles de l'atelier et les résultats des prédictions pour recommander l'approbation ou le rejet.",
          SHIP_SAMPLE:
            "La demande d'échantillon a été approuvée. Le personnel doit organiser l’expédition dans le flux de la plate-forme ou de l’entrepôt.",
          WAITING_CREATOR:
            "Aucune action du personnel n’est nécessaire pour le moment. En attente que le créateur réponde, reçoive l'échantillon ou publie le contenu.",
          WAITING_PLATFORM:
            "Aucune action du personnel n’est nécessaire pour le moment. En attente que TikTok Shop synchronise les mises à jour d’échantillons, de contenu ou de collaboration.",
        },
        collaborationWorkQueueTitle:
          "Collaborations nécessitant une prise en charge par le personnel",
        collaborationWorkTitles: {
          BLOCKED: "Ce créateur est bloqué",
          DONE: "Cette collaboration est gérée",
          PROPOSAL_REJECTED: "Proposition rejetée ; suivi du personnel nécessaire",
          PROPOSAL_REVISION_REQUESTED: "Révision de proposition demandée",
          RESPOND_TO_CREATOR: "Répondre au créateur",
          REVIEW_ACTION_PROPOSAL: "Examiner la proposition de l'agent",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Relancer le contenu d'échantillon",
          WAITING_CREATOR: "En attendant le créateur",
          WAITING_PLATFORM: "En attente des mises à jour de la plateforme",
        },
        empty: {
          HISTORY: "Aucun historique de travail d'affilié pour l'instant.",
          IN_PROGRESS: "Aucune collaboration d'affiliation n'est actuellement en cours.",
          NEEDS_ATTENTION: "Aucun travail d’affiliation ne nécessite d’attention pour le moment.",
        },
        labels: {
          nextStep: "Étape suivante",
        },
        historyFilters: {
          AGENT_REQUIRED: "Agent requis",
          STAFF_REQUIRED: "Personnel requis",
          WAITING_EXTERNAL: "En attente externe",
          IDLE: "Inactif",
        },
        lifecycleEventPreview: "Événement plateforme/système : {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "Régénération de l’action de l’IA demandée",
        },
        manualFollowUpNote:
          "La proposition de l'agent a été rejetée. Le personnel doit gérer cet élément manuellement sur la plateforme ou lors d'une communication de suivi.",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Suivi du contenu d'échantillon attendu",
        },
        requiredActions: {
          NONE: "Aucune action requise",
          NO_ACTION: "Aucune action requise",
          RESPOND_TO_CREATOR: "Répondre au créateur",
          HANDLE_CREATOR_MESSAGE: "Traiter le message du créateur",
          REVIEW_SAMPLE_APPLICATION: "Examiner la demande d'échantillon",
          SHIP_SAMPLE: "Expédier l'échantillon",
          FOLLOW_UP_CREATOR: "Relancer le créateur",
          COMPLETE_COLLABORATION_TASK: "Terminer la tâche de collaboration",
          REVIEW_COLLABORATION: "Examiner la collaboration",
          RESOLVE_CREATOR_IDENTITY: "Résoudre l'identité du créateur",
          REVIEW_AGENT_FAILURE: "Vérifier pourquoi l’IA a échoué",
          REVIEW_ACTION_PROPOSAL: "Valider l’action de l’IA",
          REVIEW_AMBIGUOUS_CONTEXT: "Confirmer les détails de la collaboration",
          WAIT_CREATOR_RESPONSE: "Attendre la réponse du créateur",
          WAIT_PLATFORM_UPDATE: "Attendre la mise à jour de la plateforme",
        },
        statusLabels: {
          AGENT_REQUIRED: "L’IA doit intervenir",
          STAFF_REQUIRED: "Personnel requis",
          EXTERNAL_WAITING: "En attente externe",
          WAITING_EXTERNAL: "En attente externe",
          IDLE: "Inactif",
        },
        workKinds: {
          RELATIONSHIP: "Relation créateur",
          APPROVAL_REVIEW: "Examen d'approbation",
          CONTENT_FOLLOW_UP: "Suivi du contenu",
          CREATOR_FOLLOW_UP: "Suivi créateur",
          IDENTITY_RESOLUTION: "Résolution d'identité",
          INBOUND_MESSAGE_TRIAGE: "Tri des messages entrants",
          MANUAL_REVIEW: "Examen manuel",
          OBSERVATION_REVIEW: "Examen d'observation",
          SAMPLE_APPLICATION_DECISION: "Décision de demande d'échantillon",
          SAMPLE_SHIPMENT: "Expédition d'échantillon",
        },
        sampleStatusPreview:
          "Statut de l'échantillon : {{status}} ; Élément(s) de contenu {{contentCount}} observé(s).",
        sectionHints: {
          HISTORY:
            "Actions exécutées, propositions rejetées, événements de plateforme et actions directes des agents.",
          IN_PROGRESS:
            "Les collaborations entre créateurs progressent déjà sans action immédiate du personnel.",
          NEEDS_ATTENTION:
            "Travail d'affiliation qui nécessite une approbation, un suivi manuel ou une gestion par un agent.",
        },
        sections: {
          HISTORY: "Histoire",
          IN_PROGRESS: "En cours",
          NEEDS_ATTENTION: "A besoin d'attention",
        },
        summary: {
          historyHint: "Journal de travail récent",
          inProgressHint: "En attente sur le créateur ou la plateforme",
          needsAttentionHint: "Approbations et suivi du personnel",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "Gestion de l'IA",
        filterConversationStatus: "Statut de la conversation",
        filterSearch: "Recherche",
        filterShop: "Boutique",
      },
      shopAdsStatus: {
        connected: "Connecté",
        hint_connected: "Cette boutique est liée à une liaison de boutique TikTok Ads.",
        hint_needs_advertiser:
          "Connectez un compte TikTok Ads avant que cette boutique puisse être utilisée pour les rapports publicitaires.",
        hint_needs_link:
          "Un compte TikTok Ads est connecté, mais cette boutique nécessite toujours une vérification de la visibilité du magasin Ads.",
        needs_advertiser: "Aucun compte publicitaire",
        needs_link: "Besoin d'un examen",
      },
      table: {
        headers: {
          adsStatus: "Annonces",
        },
        manageAds: "Gérer les annonces",
      },
    },
    nav: {
      account: "Compte",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "Ignorer les escalades de conversations",
          ECOM_GET_OPERATION_REPORT: "Obtenir le rapport d'opération",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "Numéros de commande d’exportation",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED: "Définir l'IA de conversation",
        },
      },
    },
  },
  id: {
    adsManagement: {
      adsReadyShops: "Toko yang siap beriklan",
      advertiserTableSubtitle:
        "Setelah menghubungkan TikTok Business atau Ads Manager, sistem menyinkronkan kampanye, grup iklan, iklan, dan laporan GMV Max dari akun iklan ini.",
      advertiserTableTitle: "Akun Periklanan",
      authSeparationHint:
        "Akses Iklan TikTok diberikan melalui Manajer Bisnis/Iklan. TK Copilot hanya mengelola toko yang juga resmi sebagai Toko TikTok.",
      authStatus: {
        AUTHORIZED: "Resmi",
        DISCONNECTED: "Terputus",
        REVOKED: "Dicabut",
        TOKEN_EXPIRED: "Token Kedaluwarsa",
      },
      authorizedAdvertisers: "Resmi",
      needsAttention: "Perlu perhatian",
      businessAccountHint:
        "Otorisasi Iklan TikTok memberikan akses kepada pengiklan. Cakupan toko hanya dapat ditindaklanjuti ketika toko yang terlihat oleh pengiklan dipetakan kembali ke toko resmi TK Copilot.",
      columns: {
        actions: "Tindakan",
        advertiserId: "ID Pengiklan",
        currency: "Mata uang",
        name: "Pemasang iklan",
        role: "Peran",
        status: "Status Otentikasi",
        syncHealth: "Sinkronisasi BI",
        tokenExpiry: "Token Kedaluwarsa",
        updatedAt: "Diperbarui",
        visibleStores: "Toko yang Terlihat",
      },
      confirmDisconnect:
        "Putuskan sambungan akun iklan ini? Sinkronisasi BI akan berhenti hingga diotorisasi ulang.",
      connect: "Hubungkan Iklan TikTok",
      connectAdvertiser: "Hubungkan Akun Iklan",
      connectBusiness: "Hubungkan Bisnis TikTok",
      copyFailed: "Gagal menyalin tautan otorisasi.",
      disconnect: "Memutuskan",
      disconnectFailed: "Gagal memutuskan sambungan akun iklan.",
      disconnectSuccess: "Akun periklanan terputus.",
      emptyAdvertisersBody:
        "Hubungkan TikTok Business atau Manajer Iklan untuk menemukan pengiklan dan toko mereka yang terlihat.",
      emptyAdvertisersTitle: "Tidak ada akun iklan yang terhubung",
      loadFailed: "Gagal memuat data pengelolaan Iklan.",
      noShops: "Belum ada toko yang terhubung.",
      oauthFailed: "Gagal memulai otorisasi Iklan TikTok.",
      oauthHint:
        "Buka tautan ini di browser yang masuk ke akun Pusat Bisnis TikTok atau Manajer Iklan milik pengiklan.",
      oauthModalTitle: "Hubungkan Iklan TikTok",
      oauthSuccess: "Koneksi TikTok Business berhasil diselesaikan.",
      oauthTimeout: "Waktu otorisasi habis. Refresh halaman jika otorisasi selesai di browser.",
      openAuthLink: "Buka tautan otorisasi Iklan TikTok",
      syncHealth: {
        FAILED: "Masalah",
        HEALTHY: "Sehat",
      },
      syncIssue: {
        BACKEND_ERROR: "Masalah sinkronisasi backend",
        PERMISSION_DENIED: "Izin pengiklan hilang",
        PLATFORM_ERROR: "Masalah API TikTok Ads",
        UNKNOWN: "Masalah sinkronisasi",
      },
      shopAdsStatus: {
        connected: "Tercakup",
        needs_advertiser: "Tidak ada akun iklan",
        needs_link: "Tidak tercakup",
      },
      shopColumns: {
        action: "Tindakan",
        adsStatus: "Status Iklan",
        advertiser: "Akun iklan aktif",
        coverage: "Cakupan",
        gmvMax: "Otorisasi GMV Max saat ini",
        region: "Wilayah",
        shop: "Toko",
        storeId: "ID toko",
      },
      currentGmvMaxAccount: "GMV Max saat ini",
      gmvMaxAvailable: "GMV Max tersedia",
      currentGmvMaxUnknown: "Akun yang diotorisasi saat ini menunggu sinkronisasi",
      shopCoverageSubtitle:
        "Menampilkan semua akun iklan yang sedang aktif untuk setiap toko dan menandai otorisasi GMV Max saat ini secara terpisah. Ini bukan tampilan akun penayangan berdasarkan tanggal.",
      shopCoverageTitle: "Cakupan Toko Terkelola",
      shopReadinessSubtitle:
        "Tinjau cakupan akun Iklan setiap toko yang terhubung, visibilitas toko, dan kesiapan GMV Max.",
      shopReadinessTitle: "Kesiapan Iklan Toko",
      subtitle:
        "Hubungkan akses TikTok Business dan verifikasi toko resmi mana yang dicakup oleh akun iklan tersebut.",
      title: "Manajemen Iklan TikTok",
      totalAdvertisers: "Akun iklan",
      unonboardedStoreCount:
        "Toko {{count}} yang terlihat oleh pengiklan tidak disertakan di TK Copilot",
      waitingAuth: "Menunggu otorisasi Iklan TikTok...",
    },
    common: {
      no: "Tidak",
      website: "Situs web",
      yes: "Ya",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "Usulan tindakan",
        creatorRelationshipWorkPrimaryObject: "Catatan kolaborasi",
        creatorRelationshipPrimaryObject: "Relasi kreator",
        creatorRelationshipWorkItems: "Catatan kolaborasi",
        creatorIdentityObject: "Identitas kreator",
        creatorIdentityId: "ID sistem identitas",
        creatorBlocked: "Diblokir",
        relationshipShopStates: "Status toko",
        relationshipActiveCollaborations: "Kolaborasi aktif",
        relationshipTagCount: "{{count}} tag",
        relationshipWorkCollaborationCount: "{{count}} kolaborasi",
        relationshipWorkShortLabel: "Catatan {{id}}",
        relationshipWorkActiveCollaborations: "Kolaborasi aktif",
        relationshipWorkPendingProposals: "Tindakan AI untuk ditinjau",
        focusedProposal: "Proposal terpilih",
        relationshipWorkbenchSubtitle:
          "Panel kerja untuk profil creator, komunikasi, kolaborasi, dan riwayat tindakan.",
        relationshipInformation: "Informasi hubungan",
        relationshipContacts: "Kontak creator",
        relationshipInspectorOverview: "Ringkasan",
        relationshipInspectorContacts: "Kontak",
        relationshipInspectorManagement: "Pengelolaan",
        relationshipProfileSummary: "Ringkasan creator",
        relationshipCurrentDecision: "Pekerjaan saat ini",
        relationshipPanelCurrentWork: "Pekerjaan saat ini",
        relationshipPanelCommunication: "Riwayat komunikasi",
        relationshipPanelCollaborations: "Kolaborasi platform",
        relationshipPanelSamples: "Permohonan sampel",
        relationshipPanelPlatformCollaborations: "Kolaborasi platform",
        relationshipProposalHistory: "Riwayat tindakan AI",
        platformCollaborationTargetMembership: "Anggota kolaborasi terarah",
        platformCollaborationSampleReference: "Dirujuk oleh aplikasi sampel",
        selectMessageShop: "Pilih toko sebelum mengirim",
        messageSubmitted: "Pesan dikirim",
        messageComposerPlaceholder: "Tulis pesan untuk kreator…",
        messageComposerDefaultChannel: "Balasan/channel default",
        messageComposerEmailSubject: "Subjek (wajib untuk thread baru)",
        messageComposerAddFiles: "Tambah file",
        messageComposerInline: "Inline",
        messageComposerPartsHint: "1–10 bagian teks/file berurutan; tanpa fallback lintas channel",
        creatorActiveSamples: "{{count}} sampel aktif",
        creatorActivePlatformCollaborations: "{{count}} kolaborasi platform aktif",
        creatorLastContactedAt: "Kontak terakhir",
        creatorLastBusinessActivityAt: "Aktivitas bisnis terakhir",
        relationshipPanelActivity: "Riwayat tindakan",
        activity: {
          loadOlder: "Muat aktivitas lebih lama",
        },
        relationshipNoCurrentWork: "Tidak ada pekerjaan aktif",
        relationshipNoCurrentWorkHint:
          "Kreator ini saat ini tidak memiliki tindakan AI untuk ditinjau dan tidak ada yang menunggu ditangani orang.",
        relationshipNeedsManualReview:
          "Relasi creator ini perlu ditinjau staf sebelum langkah berikutnya diputuskan.",
        relationshipAcrossShops: "Lintas toko",
        relationshipCommunicationHint:
          "Digabung dari catatan toko, chat platform, WhatsApp, dan email yang tersedia.",
        noRecentContact: "Belum ada kontak terbaru",
        relationshipMoreShopStates: "+{{count}} status toko lainnya",
        relationshipWorkUnread: "Belum dibaca",
        relationshipWorkMoreCollaborations: "+{{count}} kolaborasi lainnya",
        relationshipWorkPlatformChat: "Percakapan",
        relationshipWorkLastInbound: "Pesan kreator terakhir",
        relationshipWorkLastOutbound: "Balasan penjual terakhir",
        relationshipWorkContext: "Konteks catatan",
        relationshipWorkAmbiguousCollaborations: "Kandidat konteks kolaborasi",
        relationshipWorkNoCollaborations:
          "Belum ada kolaborasi platform yang terkait dengan kreator ini.",
        relationshipWorkNoPendingProposals:
          "Tidak ada proposal tertunda di catatan kolaborasi ini.",
        relationshipWorkActiveTitle: "{{count}} kolaborasi platform aktif",
        relationshipWorkAmbiguousSummary:
          "Pekerjaan ini memiliki beberapa kemungkinan konteks kolaborasi platform. Tinjau sebelum melakukan tindakan khusus produk.",
        openCreatorRelationshipWorkDetailHint:
          "Buka ruang kerja kreator untuk meninjau pekerjaan, sampel, kolaborasi platform, komunikasi, dan aktivitas.",
        copyRelationshipWorkSystemId: "Salin ID sistem",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        attentionFilters: {
          ALL: "Semua",
          APPROVAL_REQUIRED: "Persetujuan",
          MANUAL_FOLLOW_UP: "Tindak lanjut secara manual",
          STAFF_ACTION_REQUIRED: "Tindakan staf",
        },
        collaborationWorkBadges: {
          agent: "Agen",
          approval: "Persetujuan",
          blocked: "Diblokir",
          done: "Selesai",
          staff: "Staf",
          waitingCreator: "Pencipta",
          waitingExternal: "Eksternal",
          waitingPlatform: "Platform",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "Agen diperlukan",
          STAFF_REQUIRED: "Staf diperlukan",
          WAITING_EXTERNAL: "Menunggu pihak eksternal",
          IDLE: "Diam",
        },
        collaborationWorkDescriptions: {
          BLOCKED: "Kolaborasi ini diblokir dan tidak akan dilanjutkan secara otomatis.",
          DEFAULT:
            "Buka tampilan detail untuk memeriksa riwayat, proposal, dan peristiwa platform.",
          DONE: "Tidak ada kerja terbuka dalam kolaborasi ini. Buka tampilan detail untuk memeriksa riwayat.",
          FOLLOW_UP_CREATOR:
            "Langkah selanjutnya dari pihak pencipta sudah terlambat. Tindak lanjuti pembuatnya berdasarkan konteks kolaborasi saat ini.",
          PROPOSAL_REJECTED:
            "Staf menolak rekomendasi agen. Sistem tidak akan melaksanakan proposal tersebut; tangani secara manual atau tunggu acara pembuat/platform berikutnya.",
          RESOLVE_CREATOR_IDENTITY:
            "Sistem belum dapat mengidentifikasi pencipta ini dengan pasti. Konfirmasikan identitas secara manual atau tunggu data platform lainnya.",
          RESPOND_TO_CREATOR:
            "Agen akan menyusun balasan menggunakan percakapan terkini, konteks produk, dan riwayat kolaborasi. Jika diperlukan persetujuan, maka akan dibuat proposal terlebih dahulu.",
          REVIEW_ACTION_PROPOSAL:
            "Agen telah membuat proposal tindakan platform. Menyetujui atau menolaknya di halaman Usulan tindakan.",
          REVIEW_AGENT_FAILURE:
            "Agen tidak menyelesaikan item pekerjaan ini. Tinjau catatan dan putuskan langkah berikutnya secara manual.",
          REVIEW_COLLABORATION:
            "Kolaborasi ini memerlukan penilaian staf. Buka tampilan detail, tinjau riwayat, lalu putuskan apakah akan menanganinya di platform.",
          REVIEW_SAMPLE_APPLICATION:
            "Pencipta mengajukan permintaan sampel. Agen akan menggunakan peraturan toko dan hasil prediksi untuk merekomendasikan persetujuan atau penolakan.",
          SHIP_SAMPLE:
            "Permintaan sampel telah disetujui. Staf harus mengatur pengiriman di platform atau aliran gudang.",
          WAITING_CREATOR:
            "Tidak diperlukan tindakan staf saat ini. Menunggu pencipta membalas, menerima sampel, atau mempublikasikan konten.",
          WAITING_PLATFORM:
            "Tidak diperlukan tindakan staf saat ini. Menunggu TikTok Shop menyinkronkan pembaruan sampel, konten, atau kolaborasi.",
        },
        collaborationWorkQueueTitle: "Kolaborasi memerlukan penanganan staf",
        collaborationWorkTitles: {
          BLOCKED: "Pembuat konten ini diblokir",
          DONE: "Kolaborasi ini ditangani",
          PROPOSAL_REJECTED: "Usulan ditolak; diperlukan tindak lanjut staf",
          PROPOSAL_REVISION_REQUESTED: "Revisi proposal diminta",
          RESPOND_TO_CREATOR: "Balas ke penciptanya",
          REVIEW_ACTION_PROPOSAL: "Tinjau proposal agen",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Tindak lanjuti konten sampel",
          WAITING_CREATOR: "Menunggu penciptanya",
          WAITING_PLATFORM: "Menunggu pembaruan platform",
        },
        empty: {
          HISTORY: "Belum ada riwayat kerja afiliasi.",
          IN_PROGRESS: "Tidak ada kolaborasi afiliasi yang sedang berlangsung.",
          NEEDS_ATTENTION: "Tidak ada pekerjaan afiliasi yang memerlukan perhatian saat ini.",
        },
        labels: {
          nextStep: "Langkah selanjutnya",
        },
        historyFilters: {
          AGENT_REQUIRED: "Agen diperlukan",
          STAFF_REQUIRED: "Staf diperlukan",
          WAITING_EXTERNAL: "Menunggu pihak eksternal",
          IDLE: "Diam",
        },
        lifecycleEventPreview: "Acara platform/sistem: {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "Pembuatan ulang tindakan AI diminta",
        },
        manualFollowUpNote:
          "Proposal agen ditolak. Staf harus menangani item ini secara manual di platform atau dalam komunikasi tindak lanjut.",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Tindak lanjut konten sampel jatuh tempo",
        },
        requiredActions: {
          NONE: "Tidak perlu tindakan",
          NO_ACTION: "Tidak perlu tindakan",
          RESPOND_TO_CREATOR: "Balas kreator",
          HANDLE_CREATOR_MESSAGE: "Tangani pesan kreator",
          REVIEW_SAMPLE_APPLICATION: "Tinjau permintaan sampel",
          SHIP_SAMPLE: "Kirim sampel",
          FOLLOW_UP_CREATOR: "Tindak lanjuti kreator",
          COMPLETE_COLLABORATION_TASK: "Selesaikan tugas kolaborasi",
          REVIEW_COLLABORATION: "Tinjau kolaborasi",
          RESOLVE_CREATOR_IDENTITY: "Selesaikan identitas kreator",
          REVIEW_AGENT_FAILURE: "Periksa mengapa AI gagal",
          REVIEW_ACTION_PROPOSAL: "Tinjau tindakan AI",
          REVIEW_AMBIGUOUS_CONTEXT: "Konfirmasi detail kolaborasi",
          WAIT_CREATOR_RESPONSE: "Tunggu balasan kreator",
          WAIT_PLATFORM_UPDATE: "Tunggu pembaruan platform",
        },
        statusLabels: {
          AGENT_REQUIRED: "Perlu ditangani AI",
          STAFF_REQUIRED: "Staf diperlukan",
          EXTERNAL_WAITING: "Menunggu pihak eksternal",
          WAITING_EXTERNAL: "Menunggu pihak eksternal",
          IDLE: "Diam",
        },
        workKinds: {
          RELATIONSHIP: "Relasi kreator",
          APPROVAL_REVIEW: "Tinjauan persetujuan",
          CONTENT_FOLLOW_UP: "Tindak lanjut konten",
          CREATOR_FOLLOW_UP: "Tindak lanjut kreator",
          IDENTITY_RESOLUTION: "Penyelesaian identitas",
          INBOUND_MESSAGE_TRIAGE: "Triase pesan masuk",
          MANUAL_REVIEW: "Tinjauan manual",
          OBSERVATION_REVIEW: "Tinjauan observasi",
          SAMPLE_APPLICATION_DECISION: "Keputusan permintaan sampel",
          SAMPLE_SHIPMENT: "Pengiriman sampel",
        },
        sampleStatusPreview: "Status sampel: {{status}}; Item konten {{contentCount}} diamati.",
        sectionHints: {
          HISTORY:
            "Tindakan yang dijalankan, proposal yang ditolak, peristiwa platform, dan tindakan agen langsung.",
          IN_PROGRESS:
            "Kolaborasi pembuat konten sudah berjalan tanpa adanya tindakan langsung dari staf.",
          NEEDS_ATTENTION:
            "Pekerjaan afiliasi yang memerlukan persetujuan, tindak lanjut manual, atau penanganan agen.",
        },
        sections: {
          HISTORY: "Sejarah",
          IN_PROGRESS: "Sedang berlangsung",
          NEEDS_ATTENTION: "Perlu perhatian",
        },
        summary: {
          historyHint: "Log pekerjaan terkini",
          inProgressHint: "Menunggu pencipta atau platform",
          needsAttentionHint: "Persetujuan dan tindak lanjut staf",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "Penanganan AI",
        filterConversationStatus: "Status percakapan",
        filterSearch: "Mencari",
        filterShop: "Toko",
      },
      shopAdsStatus: {
        connected: "Terhubung",
        hint_connected: "Toko ini terhubung dengan pengikatan toko Iklan TikTok.",
        hint_needs_advertiser:
          "Hubungkan akun Iklan TikTok sebelum toko ini dapat digunakan untuk pelaporan Iklan.",
        hint_needs_link:
          "Akun Iklan TikTok telah terhubung, namun toko ini masih memerlukan verifikasi visibilitas toko Iklan.",
        needs_advertiser: "Tidak ada akun Iklan",
        needs_link: "Perlu peninjauan",
      },
      table: {
        headers: {
          adsStatus: "Iklan",
        },
        manageAds: "Kelola Iklan",
      },
    },
    nav: {
      account: "Akun",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "Tutup Eskalasi Percakapan",
          ECOM_GET_OPERATION_REPORT: "Dapatkan Laporan Operasi",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "Ekspor SKU Pesanan",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED: "Atur AI Percakapan",
        },
      },
    },
  },
  it: {
    adsManagement: {
      adsReadyShops: "Negozi pronti per gli annunci",
      advertiserTableSubtitle:
        "Dopo aver collegato TikTok Business o Ads Manager, il sistema sincronizza campagne, gruppi di annunci, annunci e report GMV Max di questi account pubblicitari.",
      advertiserTableTitle: "Conti pubblicitari",
      authSeparationHint:
        "L'accesso a TikTok Ads viene concesso tramite Business/Ads Manager. TK Copilot gestisce solo negozi autorizzati anche come TikTok Shops.",
      authStatus: {
        AUTHORIZED: "Autorizzato",
        DISCONNECTED: "Disconnesso",
        REVOKED: "Revocato",
        TOKEN_EXPIRED: "Gettone scaduto",
      },
      authorizedAdvertisers: "Autorizzato",
      needsAttention: "Richiede attenzione",
      businessAccountHint:
        "L'autorizzazione di TikTok Ads garantisce l'accesso all'inserzionista. La copertura del negozio è utilizzabile solo quando un negozio visibile dall'inserzionista corrisponde a un negozio autorizzato da TK Copilot.",
      columns: {
        actions: "Azioni",
        advertiserId: "ID inserzionista",
        currency: "Valuta",
        name: "Inserzionista",
        role: "Ruolo",
        status: "Stato di autenticazione",
        syncHealth: "Sincronizzazione BI",
        tokenExpiry: "Il token scade",
        updatedAt: "Aggiornato",
        visibleStores: "Negozi visibili",
      },
      confirmDisconnect:
        "Scollegare questo account pubblicitario? La sincronizzazione BI verrà interrotta finché non verrà nuovamente autorizzata.",
      connect: "Connetti gli annunci TikTok",
      connectAdvertiser: "Collega l'account pubblicitario",
      connectBusiness: "Connetti TikTok Business",
      copyFailed: "Impossibile copiare il collegamento di autorizzazione.",
      disconnect: "Disconnetti",
      disconnectFailed: "Impossibile disconnettere l'account pubblicitario.",
      disconnectSuccess: "Account pubblicitario disconnesso.",
      emptyAdvertisersBody:
        "Connetti TikTok Business o Ads Manager per scoprire gli inserzionisti e i loro negozi visibili.",
      emptyAdvertisersTitle: "Nessun account pubblicitario collegato",
      loadFailed: "Impossibile caricare i dati di gestione degli annunci.",
      noShops: "Nessun negozio ancora collegato.",
      oauthFailed: "Impossibile avviare l'autorizzazione per TikTok Ads.",
      oauthHint:
        "Apri questo collegamento in un browser connesso al TikTok Business Center o all'account Gestione annunci a cui appartengono gli inserzionisti.",
      oauthModalTitle: "Connetti gli annunci TikTok",
      oauthSuccess: "Connessione TikTok Business completata con successo.",
      oauthTimeout:
        "Autorizzazione scaduta. Aggiorna la pagina se l'autorizzazione è stata completata nel browser.",
      openAuthLink: "Apri il link di autorizzazione per TikTok Ads",
      syncHealth: {
        FAILED: "Problema",
        HEALTHY: "Integro",
      },
      syncIssue: {
        BACKEND_ERROR: "Problema di sincronizzazione backend",
        PERMISSION_DENIED: "Autorizzazione inserzionista persa",
        PLATFORM_ERROR: "Problema API TikTok Ads",
        UNKNOWN: "Problema di sincronizzazione",
      },
      shopAdsStatus: {
        connected: "Coperto",
        needs_advertiser: "Nessun account pubblicitario",
        needs_link: "Non coperto",
      },
      shopColumns: {
        action: "Azione",
        adsStatus: "Stato degli annunci",
        advertiser: "Account pubblicitari attivi",
        coverage: "Copertura",
        gmvMax: "Autorizzazione GMV Max attuale",
        region: "Regione",
        shop: "Negozio",
        storeId: "ID del negozio",
      },
      currentGmvMaxAccount: "GMV Max attuale",
      gmvMaxAvailable: "GMV Max disponibile",
      currentGmvMaxUnknown: "L'account attualmente autorizzato è in attesa di sincronizzazione",
      shopCoverageSubtitle:
        "Mostra tutti gli account pubblicitari attualmente attivi per ogni negozio e identifica separatamente l'autorizzazione GMV Max attuale. Non è una vista per data dell'account di pubblicazione.",
      shopCoverageTitle: "Copertura del negozio gestito",
      shopReadinessSubtitle:
        "Esamina la copertura dell'account Ads di ciascun negozio connesso, la visibilità del negozio e la preparazione a GMV Max.",
      shopReadinessTitle: "Acquista disponibilità degli annunci",
      subtitle:
        "Connetti l'accesso a TikTok Business e verifica quali negozi autorizzati sono coperti da tali account pubblicitari.",
      title: "Gestione degli annunci TikTok",
      totalAdvertisers: "Account pubblicitari",
      unonboardedStoreCount:
        "I negozi {{count}} visibili agli inserzionisti non sono integrati in TK Copilot",
      waitingAuth: "In attesa dell'autorizzazione per TikTok Ads...",
    },
    common: {
      no: "No",
      website: "Sito web",
      yes: "Sì",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "Proposte di azione",
        creatorBlocked: "Bloccato",
        creatorIdentityId: "ID sistema identità",
        creatorIdentityObject: "Identità creator",
        creatorRelationshipPrimaryObject: "Relazione creator",
        creatorRelationshipWorkPrimaryObject: "Record di collaborazione",
        creatorRelationshipWorkItems: "Record di collaborazione",
        openCreatorRelationshipWorkDetailHint:
          "Apri lo spazio di lavoro del creator per rivedere attività, campioni, collaborazioni della piattaforma, comunicazioni e cronologia.",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        relationshipActiveCollaborations: "Collaborazioni attive",
        relationshipShopStates: "Stati negozio",
        relationshipTagCount: "{{count}} tag",
        relationshipWorkCollaborationCount: "{{count}} collaborazione/i",
        relationshipWorkActiveCollaborations: "Collaborazioni attive",
        relationshipWorkActiveTitle: "{{count}} collaborazione/i della piattaforma attiva/e",
        relationshipWorkAmbiguousCollaborations: "Possibili contesti di collaborazione",
        relationshipWorkAmbiguousSummary:
          "Questo lavoro ha più contesti possibili di collaborazione della piattaforma. Verificali prima di eseguire azioni specifiche sul prodotto.",
        relationshipWorkPlatformChat: "Conversazione",
        relationshipWorkLastInbound: "Ultimo messaggio creator",
        relationshipWorkLastOutbound: "Ultima risposta venditore",
        relationshipWorkContext: "Contesto del record",
        relationshipWorkMoreCollaborations: "+{{count}} altre collaborazioni",
        relationshipWorkNoCollaborations:
          "Nessuna collaborazione della piattaforma è ancora associata a questo creator.",
        relationshipWorkNoPendingProposals:
          "Nessuna proposta in sospeso in questo record di collaborazione.",
        relationshipWorkPendingProposals: "Azioni dell’IA da revisionare",
        focusedProposal: "Proposta selezionata",
        relationshipWorkbenchSubtitle:
          "Pannello di lavoro per profilo creator, comunicazioni, collaborazioni e cronologia azioni.",
        relationshipInformation: "Informazioni sulla relazione",
        relationshipContacts: "Contatti del creator",
        relationshipInspectorOverview: "Panoramica",
        relationshipInspectorContacts: "Contatti",
        relationshipInspectorManagement: "Gestione",
        relationshipProfileSummary: "Riepilogo creator",
        relationshipCurrentDecision: "Lavoro corrente",
        relationshipPanelCurrentWork: "Lavoro corrente",
        relationshipPanelCommunication: "Cronologia comunicazioni",
        relationshipPanelCollaborations: "Collaborazioni della piattaforma",
        relationshipPanelSamples: "Richieste di campione",
        relationshipPanelPlatformCollaborations: "Collaborazioni della piattaforma",
        relationshipProposalHistory: "Cronologia delle azioni dell’IA",
        platformCollaborationTargetMembership: "Membro della collaborazione mirata",
        platformCollaborationSampleReference: "Riferita da una richiesta campione",
        selectMessageShop: "Seleziona uno store prima dell'invio",
        messageSubmitted: "Messaggio inviato",
        messageComposerPlaceholder: "Scrivi un messaggio per il creator…",
        messageComposerDefaultChannel: "Risposta/canale predefinito",
        messageComposerEmailSubject: "Oggetto (obbligatorio per un nuovo thread)",
        messageComposerAddFiles: "Aggiungi file",
        messageComposerInline: "In linea",
        messageComposerPartsHint: "1–10 parti testo/file ordinate; nessun fallback tra canali",
        creatorActiveSamples: "{{count}} campioni attivi",
        creatorActivePlatformCollaborations: "{{count}} collaborazioni piattaforma attive",
        creatorLastContactedAt: "Ultimo contatto",
        creatorLastBusinessActivityAt: "Ultima attività commerciale",
        relationshipPanelActivity: "Cronologia azioni",
        activity: {
          loadOlder: "Carica attività precedenti",
        },
        relationshipNoCurrentWork: "Nessun lavoro attivo",
        relationshipNoCurrentWorkHint:
          "Questo creator al momento non ha azioni dell’IA da revisionare né attività in attesa di una persona.",
        relationshipNeedsManualReview:
          "Questa relazione creator richiede revisione dello staff prima del prossimo passo.",
        relationshipAcrossShops: "Multi-store",
        relationshipCommunicationHint:
          "Unito dai dati disponibili di store, chat piattaforma, WhatsApp ed email.",
        noRecentContact: "Nessun contatto recente",
        relationshipMoreShopStates: "+{{count}} altri stati store",
        relationshipWorkShortLabel: "Record {{id}}",
        relationshipWorkUnread: "Non letto",
        copyRelationshipWorkSystemId: "Copia ID sistema",
        attentionFilters: {
          ALL: "Tutto",
          APPROVAL_REQUIRED: "Approvazioni",
          MANUAL_FOLLOW_UP: "Follow-up manuale",
          STAFF_ACTION_REQUIRED: "Azione del personale",
        },
        collaborationWorkBadges: {
          agent: "Agente",
          approval: "Approvazione",
          blocked: "Bloccato",
          done: "Fatto",
          staff: "Personale",
          waitingCreator: "Creatore",
          waitingExternal: "Esterno",
          waitingPlatform: "Piattaforma",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "Agente richiesto",
          IDLE: "Inattivo",
          STAFF_REQUIRED: "Personale richiesto",
          WAITING_EXTERNAL: "In attesa esterna",
        },
        collaborationWorkDescriptions: {
          BLOCKED: "Questa collaborazione è bloccata e non verrà avanzata automaticamente.",
          DEFAULT:
            "Apri la visualizzazione dettagli per esaminare la cronologia, le proposte e gli eventi della piattaforma.",
          DONE: "Non esiste alcun lavoro aperto su questa collaborazione. Apri la visualizzazione dettagliata per esaminare la cronologia.",
          FOLLOW_UP_CREATOR:
            "Il passaggio successivo da parte del creatore è in ritardo. Segui il creatore in base all'attuale contesto di collaborazione.",
          PROPOSAL_REJECTED:
            "Il personale ha rifiutato la raccomandazione dell'agente. Il sistema non eseguirà tale proposta; gestiscilo manualmente o attendi il prossimo evento creatore/piattaforma.",
          RESOLVE_CREATOR_IDENTITY:
            "Il sistema non è ancora in grado di identificare in modo affidabile questo creatore. Conferma l'identità manualmente o attendi ulteriori dati dalla piattaforma.",
          RESPOND_TO_CREATOR:
            "L'agente redigerà una risposta utilizzando la conversazione recente, il contesto del prodotto e la cronologia della collaborazione. Se è richiesta l'approvazione, verrà prima creata una proposta.",
          REVIEW_ACTION_PROPOSAL:
            "L'agente ha creato una proposta di azione della piattaforma. Approvalo o rifiutalo nella pagina Proposte di azioni.",
          REVIEW_AGENT_FAILURE:
            "L'agente non ha completato questo elemento di lavoro. Esamina il record e decidi manualmente il passaggio successivo.",
          REVIEW_COLLABORATION:
            "Questa collaborazione necessita del giudizio del personale. Apri la visualizzazione dettagliata, esamina la cronologia, quindi decidi se gestirla sulla piattaforma.",
          REVIEW_SAMPLE_APPLICATION:
            "Il creatore ha inviato una richiesta di esempio. L'agente utilizzerà le regole del negozio e i risultati delle previsioni per consigliare l'approvazione o il rifiuto.",
          SHIP_SAMPLE:
            "La richiesta del campione è stata approvata. Il personale deve organizzare la spedizione nella piattaforma o nel flusso del magazzino.",
          WAITING_CREATOR:
            "Al momento non è necessaria alcuna azione da parte del personale. In attesa che il creatore risponda, riceva il campione o pubblichi contenuto.",
          WAITING_PLATFORM:
            "Al momento non è necessaria alcuna azione da parte del personale. In attesa che TikTok Shop sincronizzi gli aggiornamenti di campioni, contenuti o collaborazione.",
        },
        collaborationWorkQueueTitle: "Collaborazioni che necessitano di gestione del personale",
        collaborationWorkTitles: {
          BLOCKED: "Questo creatore è bloccato",
          DONE: "Questa collaborazione viene gestita",
          PROPOSAL_REJECTED: "Proposta respinta; necessario il follow-up del personale",
          PROPOSAL_REVISION_REQUESTED: "Richiesta revisione della proposta",
          RESPOND_TO_CREATOR: "Rispondi al creatore",
          REVIEW_ACTION_PROPOSAL: "Esaminare la proposta dell'agente",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Seguire il contenuto del campione",
          WAITING_CREATOR: "Aspettando il creatore",
          WAITING_PLATFORM: "In attesa di aggiornamenti della piattaforma",
        },
        empty: {
          HISTORY: "Nessuna storia lavorativa di affiliazione ancora.",
          IN_PROGRESS: "Al momento non sono in corso collaborazioni di affiliazione.",
          NEEDS_ATTENTION: "Nessun lavoro di affiliazione richiede attenzione in questo momento.",
        },
        labels: {
          nextStep: "Prossimo passo",
        },
        historyFilters: {
          AGENT_REQUIRED: "Agente richiesto",
          IDLE: "Inattivo",
          STAFF_REQUIRED: "Personale richiesto",
          WAITING_EXTERNAL: "In attesa esterna",
        },
        lifecycleEventPreview: "Evento piattaforma/sistema: {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "Rigenerazione dell’azione dell’IA richiesta",
        },
        manualFollowUpNote:
          "La proposta dell'agente è stata respinta. Il personale dovrebbe gestire questo elemento manualmente sulla piattaforma o nelle comunicazioni di follow-up.",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "Follow-up del contenuto del campione dovuto",
        },
        requiredActions: {
          COMPLETE_COLLABORATION_TASK: "Completare attività collaborazione",
          FOLLOW_UP_CREATOR: "Seguire il creator",
          NONE: "Nessuna azione richiesta",
          NO_ACTION: "Nessuna azione richiesta",
          RESPOND_TO_CREATOR: "Rispondere al creator",
          HANDLE_CREATOR_MESSAGE: "Gestisci il messaggio del creator",
          RESOLVE_CREATOR_IDENTITY: "Risolvere identità creator",
          REVIEW_ACTION_PROPOSAL: "Revisiona l’azione dell’IA",
          REVIEW_AGENT_FAILURE: "Controlla perché l’IA non è riuscita",
          REVIEW_AMBIGUOUS_CONTEXT: "Conferma i dettagli della collaborazione",
          REVIEW_COLLABORATION: "Rivedere collaborazione",
          REVIEW_SAMPLE_APPLICATION: "Rivedere richiesta campione",
          SHIP_SAMPLE: "Spedire campione",
          WAIT_CREATOR_RESPONSE: "Attendere risposta creator",
          WAIT_PLATFORM_UPDATE: "Attendere aggiornamento piattaforma",
        },
        sampleStatusPreview:
          "Stato del campione: {{status}}; Elementi di contenuto {{contentCount}} osservati.",
        sectionHints: {
          HISTORY:
            "Azioni eseguite, proposte rifiutate, eventi della piattaforma e azioni dell'agente diretto.",
          IN_PROGRESS:
            "Le collaborazioni con i creatori stanno già andando avanti senza alcuna azione immediata da parte del personale.",
          NEEDS_ATTENTION:
            "Lavoro di affiliazione che necessita di approvazione, follow-up manuale o gestione da parte di agenti.",
        },
        sections: {
          HISTORY: "Storia",
          IN_PROGRESS: "In corso",
          NEEDS_ATTENTION: "Ha bisogno di attenzione",
        },
        summary: {
          historyHint: "Registro dei lavori recenti",
          inProgressHint: "In attesa del creatore o della piattaforma",
          needsAttentionHint: "Approvazioni e follow-up del personale",
        },
        statusLabels: {
          AGENT_REQUIRED: "Serve l’IA",
          EXTERNAL_WAITING: "In attesa esterna",
          IDLE: "Inattivo",
          STAFF_REQUIRED: "Personale richiesto",
          WAITING_EXTERNAL: "In attesa esterna",
        },
        workKinds: {
          APPROVAL_REVIEW: "Revisione approvazione",
          CONTENT_FOLLOW_UP: "Follow-up contenuto",
          CREATOR_FOLLOW_UP: "Follow-up creator",
          IDENTITY_RESOLUTION: "Risoluzione identità",
          INBOUND_MESSAGE_TRIAGE: "Smistamento messaggio in arrivo",
          MANUAL_REVIEW: "Revisione manuale",
          OBSERVATION_REVIEW: "Revisione osservazione",
          SAMPLE_APPLICATION_DECISION: "Decisione richiesta campione",
          SAMPLE_SHIPMENT: "Spedizione campione",
          RELATIONSHIP: "Relazione creator",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "Gestione dell'intelligenza artificiale",
        filterConversationStatus: "Stato della conversazione",
        filterSearch: "Ricerca",
        filterShop: "Negozio",
      },
      shopAdsStatus: {
        connected: "Collegato",
        hint_connected: "Questo negozio è collegato a un'associazione del negozio TikTok Ads.",
        hint_needs_advertiser:
          "Collega un account TikTok Ads prima che questo negozio possa essere utilizzato per i report sugli annunci.",
        hint_needs_link:
          "Un account TikTok Ads è collegato, ma questo negozio necessita ancora della verifica della visibilità del negozio Ads.",
        needs_advertiser: "Nessun account pubblicitario",
        needs_link: "Necessita di revisione",
      },
      table: {
        headers: {
          adsStatus: "Annunci",
        },
        manageAds: "Gestisci annunci",
      },
    },
    nav: {
      account: "Account",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "Ignora escalation di conversazione",
          ECOM_GET_OPERATION_REPORT: "Ottieni il rapporto sull'operazione",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "Esporta SKU dell'ordine",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED:
            "Imposta l'intelligenza artificiale della conversazione",
        },
      },
    },
  },
  th: {
    adsManagement: {
      adsReadyShops: "ร้านค้าพร้อมโฆษณา",
      advertiserTableSubtitle:
        "หลังเชื่อมต่อ TikTok Business หรือ Ads Manager ระบบจะซิงก์แคมเปญ กลุ่มโฆษณา โฆษณา และรายงาน GMV Max จากบัญชีโฆษณาเหล่านี้",
      advertiserTableTitle: "บัญชีโฆษณา",
      authSeparationHint:
        "การเข้าถึงโฆษณา TikTok ได้รับอนุญาตผ่านตัวจัดการธุรกิจ/โฆษณา TK Copilot จัดการเฉพาะร้านค้าที่ได้รับอนุญาตเป็น TikTok Shops เท่านั้น",
      authStatus: {
        AUTHORIZED: "ได้รับอนุญาต",
        DISCONNECTED: "ตัดการเชื่อมต่อแล้ว",
        REVOKED: "เพิกถอนแล้ว",
        TOKEN_EXPIRED: "โทเค็นหมดอายุ",
      },
      authorizedAdvertisers: "ได้รับอนุญาต",
      needsAttention: "ต้องตรวจสอบ",
      businessAccountHint:
        "การอนุญาตโฆษณา TikTok ให้สิทธิ์การเข้าถึงแก่ผู้ลงโฆษณา ความครอบคลุมของร้านค้าจะดำเนินการได้ก็ต่อเมื่อร้านค้าที่ผู้ลงโฆษณามองเห็นได้แม็ปกลับไปยังร้านค้าที่ได้รับอนุญาตจาก TK Copilot เท่านั้น",
      columns: {
        actions: "การดำเนินการ",
        advertiserId: "รหัสผู้ลงโฆษณา",
        currency: "สกุลเงิน",
        name: "ผู้ลงโฆษณา",
        role: "บทบาท",
        status: "สถานะการรับรองความถูกต้อง",
        syncHealth: "ซิงค์ BI",
        tokenExpiry: "โทเค็นหมดอายุ",
        updatedAt: "อัปเดตแล้ว",
        visibleStores: "ร้านค้าที่มองเห็นได้",
      },
      confirmDisconnect: "ยกเลิกการเชื่อมต่อบัญชีโฆษณานี้ใช่ไหม การซิงค์ BI จะหยุดจนกว่าจะได้รับอนุญาตอีกครั้ง",
      connect: "เชื่อมต่อโฆษณา TikTok",
      connectAdvertiser: "เชื่อมต่อบัญชีโฆษณา",
      connectBusiness: "เชื่อมต่อธุรกิจ TikTok",
      copyFailed: "คัดลอกลิงก์การให้สิทธิ์ไม่สำเร็จ",
      disconnect: "ตัดการเชื่อมต่อ",
      disconnectFailed: "ไม่สามารถยกเลิกการเชื่อมต่อบัญชีโฆษณาได้",
      disconnectSuccess: "บัญชีโฆษณาถูกตัดการเชื่อมต่อ",
      emptyAdvertisersBody:
        "เชื่อมต่อ TikTok Business หรือตัวจัดการโฆษณาเพื่อค้นหาผู้ลงโฆษณาและร้านค้าที่มองเห็นได้",
      emptyAdvertisersTitle: "ไม่มีบัญชีโฆษณาที่เชื่อมต่อ",
      loadFailed: "โหลดข้อมูลการจัดการโฆษณาไม่สำเร็จ",
      noShops: "ยังไม่มีร้านค้าที่เชื่อมต่อ",
      oauthFailed: "ไม่สามารถเริ่มการอนุญาตโฆษณา TikTok",
      oauthHint:
        "เปิดลิงก์นี้ในเบราว์เซอร์ที่ลงชื่อเข้าใช้บัญชี TikTok Business Center หรือตัวจัดการโฆษณาที่เป็นเจ้าของผู้ลงโฆษณา",
      oauthModalTitle: "เชื่อมต่อโฆษณา TikTok",
      oauthSuccess: "การเชื่อมต่อ TikTok Business เสร็จสมบูรณ์แล้ว",
      oauthTimeout: "การอนุญาตหมดเวลา รีเฟรชหน้าหากการอนุญาตเสร็จสมบูรณ์ในเบราว์เซอร์",
      openAuthLink: "เปิดลิงก์การอนุญาตโฆษณา TikTok",
      syncHealth: {
        FAILED: "มีปัญหา",
        HEALTHY: "ปกติ",
      },
      syncIssue: {
        BACKEND_ERROR: "ปัญหาการซิงค์ backend",
        PERMISSION_DENIED: "สิทธิ์ผู้ลงโฆษณาหายไป",
        PLATFORM_ERROR: "ปัญหา API ของ TikTok Ads",
        UNKNOWN: "ปัญหาการซิงค์",
      },
      shopAdsStatus: {
        connected: "ครอบคลุม",
        needs_advertiser: "ไม่มีบัญชีโฆษณา",
        needs_link: "ไม่ครอบคลุม",
      },
      shopColumns: {
        action: "การกระทำ",
        adsStatus: "สถานะโฆษณา",
        advertiser: "บัญชีโฆษณาที่ใช้งานอยู่",
        coverage: "ความคุ้มครอง",
        gmvMax: "การอนุญาต GMV Max ปัจจุบัน",
        region: "ภูมิภาค",
        shop: "ร้านค้า",
        storeId: "รหัสร้านค้า",
      },
      currentGmvMaxAccount: "GMV Max ปัจจุบัน",
      gmvMaxAvailable: "GMV Max พร้อมใช้งาน",
      currentGmvMaxUnknown: "บัญชีที่ได้รับอนุญาตในปัจจุบันกำลังรอการซิงค์",
      shopCoverageSubtitle:
        "แสดงบัญชีโฆษณาที่ใช้งานอยู่ทั้งหมดของแต่ละร้านค้า และระบุการอนุญาต GMV Max ปัจจุบันแยกต่างหาก ไม่ใช่มุมมองบัญชีที่ใช้เผยแพร่ตามวันที่",
      shopCoverageTitle: "ครอบคลุมร้านค้าที่ได้รับการจัดการ",
      shopReadinessSubtitle:
        "ตรวจสอบความครอบคลุมของบัญชี Ads ของร้านค้าที่เชื่อมต่อกัน การมองเห็นร้านค้า และความพร้อมของ GMV Max",
      shopReadinessTitle: "ความพร้อมของโฆษณาร้านค้า",
      subtitle:
        "เชื่อมต่อการเข้าถึง TikTok Business และตรวจสอบว่าร้านค้าที่ได้รับอนุญาตแห่งใดอยู่ภายใต้บัญชีโฆษณาเหล่านั้น",
      title: "การจัดการโฆษณา TikTok",
      totalAdvertisers: "บัญชีโฆษณา",
      unonboardedStoreCount: "ร้านค้าที่ผู้ลงโฆษณามองเห็น {{count}} ไม่ได้เปิดใช้งานใน TK Copilot",
      waitingAuth: "กำลังรอการอนุญาตโฆษณา TikTok...",
    },
    common: {
      no: "ไม่ใช่",
      website: "เว็บไซต์",
      yes: "ใช่",
    },
    ecommerce: {
      affiliateWorkspace: {
        approvalQueueTitle: "ข้อเสนอการดำเนินการ",
        creatorBlocked: "ถูกบล็อก",
        creatorIdentityId: "ID ระบบของตัวตน",
        creatorIdentityObject: "ตัวตนครีเอเตอร์",
        creatorRelationshipPrimaryObject: "ความสัมพันธ์กับครีเอเตอร์",
        creatorRelationshipWorkPrimaryObject: "บันทึกความร่วมมือ",
        creatorRelationshipWorkItems: "บันทึกความร่วมมือ",
        openCreatorRelationshipWorkDetailHint:
          "เปิดพื้นที่ทำงานของครีเอเตอร์เพื่อตรวจสอบงาน ตัวอย่าง ความร่วมมือบนแพลตฟอร์ม การสื่อสาร และกิจกรรม",
        messageChannels: {
          PLATFORM_CHAT: "TikTok Shop",
          WHATSAPP: "WhatsApp",
          EMAIL: "Email",
        },
        relationshipActiveCollaborations: "ความร่วมมือที่ใช้งานอยู่",
        relationshipShopStates: "สถานะร้านค้า",
        relationshipTagCount: "{{count}} แท็ก",
        relationshipWorkCollaborationCount: "{{count}} ความร่วมมือ",
        relationshipWorkActiveCollaborations: "ความร่วมมือที่ใช้งานอยู่",
        relationshipWorkActiveTitle: "ความร่วมมือบนแพลตฟอร์มที่ใช้งานอยู่ {{count}} รายการ",
        relationshipWorkAmbiguousCollaborations: "บริบทความร่วมมือที่เป็นไปได้",
        relationshipWorkAmbiguousSummary:
          "งานนี้มีบริบทความร่วมมือบนแพลตฟอร์มที่เป็นไปได้หลายรายการ โปรดตรวจสอบก่อนดำเนินการเฉพาะสินค้า",
        relationshipWorkPlatformChat: "การสนทนา",
        relationshipWorkLastInbound: "ข้อความล่าสุดจากครีเอเตอร์",
        relationshipWorkLastOutbound: "คำตอบล่าสุดจากผู้ขาย",
        relationshipWorkContext: "บริบทของบันทึก",
        relationshipWorkMoreCollaborations: "+{{count}} ความร่วมมือเพิ่มเติม",
        relationshipWorkNoCollaborations: "ยังไม่มีความร่วมมือบนแพลตฟอร์มที่เชื่อมโยงกับครีเอเตอร์รายนี้",
        relationshipWorkNoPendingProposals: "ไม่มีข้อเสนอที่รออนุมัติในบันทึกความร่วมมือนี้",
        relationshipWorkPendingProposals: "การดำเนินการของ AI ที่รอตรวจสอบ",
        focusedProposal: "ข้อเสนอที่เลือก",
        relationshipWorkbenchSubtitle:
          "พื้นที่ทำงานสำหรับโปรไฟล์ครีเอเตอร์ การสื่อสาร ความร่วมมือ และประวัติการดำเนินการ",
        relationshipInformation: "ข้อมูลความสัมพันธ์",
        relationshipContacts: "ช่องทางติดต่อครีเอเตอร์",
        relationshipInspectorOverview: "ภาพรวม",
        relationshipInspectorContacts: "ช่องทางติดต่อ",
        relationshipInspectorManagement: "การจัดการ",
        relationshipProfileSummary: "สรุปครีเอเตอร์",
        relationshipCurrentDecision: "งานปัจจุบัน",
        relationshipPanelCurrentWork: "งานปัจจุบัน",
        relationshipPanelCommunication: "ประวัติการสื่อสาร",
        relationshipPanelCollaborations: "ความร่วมมือบนแพลตฟอร์ม",
        relationshipPanelSamples: "คำขอตัวอย่าง",
        relationshipPanelPlatformCollaborations: "ความร่วมมือบนแพลตฟอร์ม",
        relationshipProposalHistory: "ประวัติการดำเนินการของ AI",
        platformCollaborationTargetMembership: "สมาชิกการร่วมงานแบบกำหนดเป้าหมาย",
        platformCollaborationSampleReference: "อ้างอิงโดยคำขอตัวอย่าง",
        selectMessageShop: "เลือกร้านค้าก่อนส่ง",
        messageSubmitted: "ส่งข้อความแล้ว",
        messageComposerPlaceholder: "เขียนข้อความถึงครีเอเตอร์…",
        messageComposerDefaultChannel: "ตอบกลับ/ช่องทางเริ่มต้น",
        messageComposerEmailSubject: "หัวเรื่อง (จำเป็นสำหรับเธรดใหม่)",
        messageComposerAddFiles: "เพิ่มไฟล์",
        messageComposerInline: "แทรกในเนื้อหา",
        messageComposerPartsHint: "ข้อความ/ไฟล์เรียงลำดับ 1–10 ส่วน; ไม่สลับช่องทางอัตโนมัติ",
        creatorActiveSamples: "ตัวอย่างที่ใช้งานอยู่ {{count}} รายการ",
        creatorActivePlatformCollaborations: "ความร่วมมือบนแพลตฟอร์มที่ใช้งานอยู่ {{count}} รายการ",
        creatorLastContactedAt: "ติดต่อล่าสุด",
        creatorLastBusinessActivityAt: "กิจกรรมธุรกิจล่าสุด",
        relationshipPanelActivity: "ประวัติการดำเนินการ",
        activity: {
          loadOlder: "โหลดกิจกรรมก่อนหน้า",
        },
        relationshipNoCurrentWork: "ไม่มีงานที่กำลังดำเนินอยู่",
        relationshipNoCurrentWorkHint:
          "ครีเอเตอร์รายนี้ยังไม่มีการดำเนินการของ AI ที่รอตรวจสอบ และไม่มีเรื่องที่รอให้คนจัดการ",
        relationshipNeedsManualReview: "ความสัมพันธ์กับครีเอเตอร์นี้ต้องให้พนักงานตรวจสอบก่อนตัดสินใจขั้นต่อไป",
        relationshipAcrossShops: "ข้ามร้านค้า",
        relationshipCommunicationHint: "รวมจากข้อมูลร้านค้า แชตแพลตฟอร์ม WhatsApp และอีเมลที่มีอยู่",
        noRecentContact: "ไม่มีการติดต่อล่าสุด",
        relationshipMoreShopStates: "+อีก {{count}} สถานะร้านค้า",
        relationshipWorkShortLabel: "บันทึก {{id}}",
        relationshipWorkUnread: "ยังไม่ได้อ่าน",
        copyRelationshipWorkSystemId: "คัดลอก ID ระบบ",
        attentionFilters: {
          ALL: "ทั้งหมด",
          APPROVAL_REQUIRED: "การอนุมัติ",
          MANUAL_FOLLOW_UP: "การติดตามผลด้วยตนเอง",
          STAFF_ACTION_REQUIRED: "การกระทำของพนักงาน",
        },
        collaborationWorkBadges: {
          agent: "ตัวแทน",
          approval: "การอนุมัติ",
          blocked: "ถูกบล็อก",
          done: "เสร็จแล้ว",
          staff: "พนักงาน",
          waitingCreator: "ผู้สร้าง",
          waitingExternal: "ภายนอก",
          waitingPlatform: "แพลตฟอร์ม",
        },
        collaborationFilters: {
          AGENT_REQUIRED: "ต้องใช้ Agent",
          IDLE: "ว่าง",
          STAFF_REQUIRED: "ต้องให้พนักงานจัดการ",
          WAITING_EXTERNAL: "รอการตอบกลับภายนอก",
        },
        collaborationWorkDescriptions: {
          BLOCKED: "การทำงานร่วมกันนี้ถูกบล็อกและจะไม่ก้าวหน้าโดยอัตโนมัติ",
          DEFAULT: "เปิดมุมมองรายละเอียดเพื่อตรวจสอบประวัติ ข้อเสนอ และกิจกรรมแพลตฟอร์ม",
          DONE: "ไม่มีงานเปิดเกี่ยวกับความร่วมมือนี้ เปิดมุมมองรายละเอียดเพื่อตรวจสอบประวัติ",
          FOLLOW_UP_CREATOR: "ขั้นตอนต่อไปฝั่งผู้สร้างเกินกำหนด ติดตามผลกับผู้สร้างตามบริบทการทำงานร่วมกันในปัจจุบัน",
          PROPOSAL_REJECTED:
            "พนักงานปฏิเสธคำแนะนำของตัวแทน ระบบจะไม่ดำเนินการตามข้อเสนอนั้น จัดการด้วยตนเองหรือรอกิจกรรมของผู้สร้าง/แพลตฟอร์มครั้งถัดไป",
          RESOLVE_CREATOR_IDENTITY:
            "ระบบยังไม่สามารถระบุผู้สร้างรายนี้ได้อย่างน่าเชื่อถือ ยืนยันตัวตนด้วยตนเองหรือรอข้อมูลแพลตฟอร์มเพิ่มเติม",
          RESPOND_TO_CREATOR:
            "ตัวแทนจะร่างการตอบกลับโดยใช้การสนทนาล่าสุด บริบทผลิตภัณฑ์ และประวัติการทำงานร่วมกัน หากจำเป็นต้องได้รับการอนุมัติ ระบบจะสร้างข้อเสนอก่อน",
          REVIEW_ACTION_PROPOSAL:
            "ตัวแทนได้สร้างข้อเสนอการดำเนินการตามแพลตฟอร์ม อนุมัติหรือปฏิเสธในหน้าข้อเสนอการดำเนินการ",
          REVIEW_AGENT_FAILURE:
            "เอเจนต์ไม่ได้ดำเนินการไอเท็มงานนี้ให้เสร็จสมบูรณ์ ตรวจสอบบันทึกและตัดสินใจขั้นตอนถัดไปด้วยตนเอง",
          REVIEW_COLLABORATION:
            "ความร่วมมือนี้จำเป็นต้องมีวิจารณญาณของพนักงาน เปิดมุมมองรายละเอียด ตรวจสอบประวัติ จากนั้นตัดสินใจว่าจะจัดการบนแพลตฟอร์มหรือไม่",
          REVIEW_SAMPLE_APPLICATION:
            "ผู้สร้างได้ส่งคำขอตัวอย่าง ตัวแทนจะใช้กฎของร้านค้าและผลการคาดการณ์เพื่อแนะนำการอนุมัติหรือการปฏิเสธ",
          SHIP_SAMPLE: "คำขอตัวอย่างได้รับการอนุมัติแล้ว พนักงานควรจัดเตรียมการจัดส่งในแพลตฟอร์มหรือโฟลว์คลังสินค้า",
          WAITING_CREATOR:
            "ไม่จำเป็นต้องดำเนินการใดๆ จากเจ้าหน้าที่ในขณะนี้ กำลังรอให้ผู้สร้างตอบกลับ รับตัวอย่าง หรือเผยแพร่เนื้อหา",
          WAITING_PLATFORM:
            "ไม่จำเป็นต้องดำเนินการใดๆ จากเจ้าหน้าที่ในขณะนี้ กำลังรอให้ TikTok Shop ซิงค์ตัวอย่าง เนื้อหา หรือการอัปเดตการทำงานร่วมกัน",
        },
        collaborationWorkQueueTitle: "การทำงานร่วมกันที่จำเป็นต้องมีการจัดการพนักงาน",
        collaborationWorkTitles: {
          BLOCKED: "ผู้สร้างรายนี้ถูกบล็อก",
          DONE: "ความร่วมมือนี้ได้รับการจัดการ",
          PROPOSAL_REJECTED: "ข้อเสนอถูกปฏิเสธ จำเป็นต้องมีการติดตามผลจากเจ้าหน้าที่",
          PROPOSAL_REVISION_REQUESTED: "มีการขอแก้ไขข้อเสนอ",
          RESPOND_TO_CREATOR: "ตอบกลับผู้สร้าง",
          REVIEW_ACTION_PROPOSAL: "ตรวจสอบข้อเสนอตัวแทน",
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "ติดตามคอนเทนต์ตัวอย่าง",
          WAITING_CREATOR: "รอผู้สร้างครับ",
          WAITING_PLATFORM: "รอการอัพเดตแพลตฟอร์ม",
        },
        empty: {
          HISTORY: "ยังไม่มีประวัติการทำงานในเครือ",
          IN_PROGRESS: "ขณะนี้ไม่มีความร่วมมือ Affiliate อยู่ระหว่างดำเนินการ",
          NEEDS_ATTENTION: "ไม่มีงานพันธมิตรที่ต้องการความสนใจในขณะนี้",
        },
        labels: {
          nextStep: "ขั้นตอนต่อไป",
        },
        historyFilters: {
          AGENT_REQUIRED: "ต้องใช้ Agent",
          IDLE: "ว่าง",
          STAFF_REQUIRED: "ต้องให้พนักงานจัดการ",
          WAITING_EXTERNAL: "รอการตอบกลับภายนอก",
        },
        lifecycleEventPreview: "เหตุการณ์แพลตฟอร์ม/ระบบ: {{eventType}}",
        lifecycleEvents: {
          PROPOSAL_REVISION_REQUESTED: "ขอให้ AI สร้างการดำเนินการใหม่แล้ว",
        },
        manualFollowUpNote:
          "ข้อเสนอตัวแทนถูกปฏิเสธ เจ้าหน้าที่ควรจัดการรายการนี้ด้วยตนเองบนแพลตฟอร์มหรือในการสื่อสารเพื่อติดตามผล",
        processReasons: {
          SAMPLE_CONTENT_FOLLOW_UP_DUE: "ถึงกำหนดติดตามคอนเทนต์ตัวอย่าง",
        },
        requiredActions: {
          COMPLETE_COLLABORATION_TASK: "ทำงานความร่วมมือให้เสร็จ",
          FOLLOW_UP_CREATOR: "ติดตามครีเอเตอร์",
          NONE: "ไม่ต้องดำเนินการ",
          NO_ACTION: "ไม่ต้องดำเนินการ",
          RESPOND_TO_CREATOR: "ตอบกลับครีเอเตอร์",
          HANDLE_CREATOR_MESSAGE: "จัดการข้อความครีเอเตอร์",
          RESOLVE_CREATOR_IDENTITY: "ระบุตัวตนครีเอเตอร์",
          REVIEW_ACTION_PROPOSAL: "ตรวจสอบการดำเนินการของ AI",
          REVIEW_AGENT_FAILURE: "ตรวจสอบสาเหตุที่ AI ทำงานไม่สำเร็จ",
          REVIEW_AMBIGUOUS_CONTEXT: "ยืนยันรายละเอียดการร่วมงาน",
          REVIEW_COLLABORATION: "ตรวจสอบความร่วมมือ",
          REVIEW_SAMPLE_APPLICATION: "ตรวจสอบคำขอตัวอย่าง",
          SHIP_SAMPLE: "จัดส่งตัวอย่าง",
          WAIT_CREATOR_RESPONSE: "รอครีเอเตอร์ตอบกลับ",
          WAIT_PLATFORM_UPDATE: "รอแพลตฟอร์มอัปเดต",
        },
        sampleStatusPreview: "สถานะตัวอย่าง: {{status}}; พบรายการเนื้อหา {{contentCount}}",
        sectionHints: {
          HISTORY:
            "การดำเนินการที่ดำเนินการ ข้อเสนอที่ถูกปฏิเสธ กิจกรรมแพลตฟอร์ม และการดำเนินการของตัวแทนโดยตรง",
          IN_PROGRESS: "การทำงานร่วมกันของครีเอเตอร์กำลังก้าวไปข้างหน้าโดยไม่มีการดำเนินการจากเจ้าหน้าที่ทันที",
          NEEDS_ATTENTION: "งานในเครือที่ต้องได้รับการอนุมัติ การติดตามผลด้วยตนเอง หรือการจัดการตัวแทน",
        },
        sections: {
          HISTORY: "ประวัติศาสตร์",
          IN_PROGRESS: "อยู่ระหว่างดำเนินการ",
          NEEDS_ATTENTION: "ต้องการความสนใจ",
        },
        summary: {
          historyHint: "บันทึกการทำงานล่าสุด",
          inProgressHint: "กำลังรอผู้สร้างหรือแพลตฟอร์ม",
          needsAttentionHint: "การอนุมัติและการติดตามผลพนักงาน",
        },
        statusLabels: {
          AGENT_REQUIRED: "ต้องให้ AI จัดการ",
          EXTERNAL_WAITING: "รอการตอบกลับภายนอก",
          IDLE: "ว่าง",
          STAFF_REQUIRED: "ต้องให้พนักงานจัดการ",
          WAITING_EXTERNAL: "รอการตอบกลับภายนอก",
        },
        workKinds: {
          APPROVAL_REVIEW: "ตรวจสอบการอนุมัติ",
          CONTENT_FOLLOW_UP: "ติดตามคอนเทนต์",
          CREATOR_FOLLOW_UP: "ติดตามครีเอเตอร์",
          IDENTITY_RESOLUTION: "ระบุตัวตน",
          INBOUND_MESSAGE_TRIAGE: "คัดแยกข้อความขาเข้า",
          MANUAL_REVIEW: "ตรวจสอบโดยพนักงาน",
          OBSERVATION_REVIEW: "ตรวจสอบผลการสังเกต",
          SAMPLE_APPLICATION_DECISION: "ตัดสินใจคำขอตัวอย่าง",
          SAMPLE_SHIPMENT: "จัดส่งตัวอย่าง",
          RELATIONSHIP: "ความสัมพันธ์ครีเอเตอร์",
        },
      },
      customerServiceWorkspace: {
        filterAiState: "การจัดการเอไอ",
        filterConversationStatus: "สถานะการสนทนา",
        filterSearch: "ค้นหา",
        filterShop: "ร้านค้า",
      },
      shopAdsStatus: {
        connected: "เชื่อมต่อแล้ว",
        hint_connected: "ร้านค้านี้เชื่อมโยงกับการผูกร้านค้า TikTok Ads",
        hint_needs_advertiser: "เชื่อมต่อบัญชีโฆษณา TikTok ก่อนที่จะใช้ร้านนี้เพื่อรายงานโฆษณา",
        hint_needs_link: "เชื่อมต่อบัญชีโฆษณา TikTok แล้ว แต่ร้านค้านี้ยังต้องมีการตรวจสอบการเปิดเผยร้านค้าโฆษณา",
        needs_advertiser: "ไม่มีบัญชีโฆษณา",
        needs_link: "จำเป็นต้องตรวจสอบ",
      },
      table: {
        headers: {
          adsStatus: "โฆษณา",
        },
        manageAds: "จัดการโฆษณา",
      },
    },
    nav: {
      account: "บัญชี",
    },
    tools: {
      selector: {
        name: {
          CS_DISMISS_CONVERSATION_ESCALATIONS: "ยกเลิกการยกระดับการสนทนา",
          ECOM_GET_OPERATION_REPORT: "รับรายงานการดำเนินงาน",
          ECOM_GET_SHOP_ORDER_SKU_EXPORT: "ส่งออก SKU ของคำสั่งซื้อ",
          ECOM_SET_CUSTOMER_SERVICE_CONVERSATION_AI_ENABLED: "ตั้งค่า AI การสนทนา",
        },
      },
    },
  },
} as const;
