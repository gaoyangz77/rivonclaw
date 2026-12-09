/**
 * Copy for the Affiliate information architecture (ADR-140): the Team page (BDs and team
 * structure), the Creator list's ownership work and protected list, and the Creator rules page.
 * Registered last, so its strings replace the older ones for the five-tab page.
 */
export const AFFILIATE_STRUCTURE_TRANSLATIONS = {
  en: {
    nav: { affiliateRules: "Creator rules" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "Creator Managers",
        teamTabsLabel: "Team sections: Creator Managers and team structure",
        manageTags: "Manage tags",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Creator list views",
          creators: "Creators",
          protections: "Protected list",
          platform: "Platform collaborations",
        },
      },
      affiliateRules: {
        title: "Creator rules",
        subtitle:
          "Control what the affiliate AI can handle automatically and which actions require human approval.",
        protectionListLink: "View protected list",
      },
    },
  },
  zh: {
    nav: { affiliateRules: "达人规则" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "团队：BD 与团队架构",
        manageTags: "管理标签",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "达人列表视图",
          creators: "达人",
          protections: "保护名单",
          platform: "平台合作",
        },
      },
      affiliateRules: {
        title: "达人规则",
        subtitle: "设定 AI 在达人合作中能做什么，以及哪些操作要先经过人工审批。",
        protectionListLink: "查看保护名单",
      },
    },
  },
  de: {
    nav: { affiliateRules: "Creator-Regeln" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "Team: BDs und Teamstruktur",
        manageTags: "Tags verwalten",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Ansichten der Creator-Liste",
          creators: "Creator",
          protections: "Schutzliste",
          platform: "Plattformkooperationen",
        },
      },
      affiliateRules: {
        title: "Creator-Regeln",
        subtitle:
          "Was die Affiliate-KI mit Creatorn tun darf und was zuerst von einer Person freigegeben werden muss.",
        protectionListLink: "Schutzliste ansehen",
      },
    },
  },
  es: {
    nav: { affiliateRules: "Reglas de creadores" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "Equipo: BD y estructura del equipo",
        manageTags: "Gestionar etiquetas",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Vistas de la lista de creadores",
          creators: "Creadores",
          protections: "Lista protegida",
          platform: "Colaboraciones de plataforma",
        },
      },
      affiliateRules: {
        title: "Reglas de creadores",
        subtitle:
          "Qué puede hacer la IA de afiliados con los creadores y qué necesita antes la aprobación de una persona.",
        protectionListLink: "Ver lista protegida",
      },
    },
  },
  fr: {
    nav: { affiliateRules: "Règles créateurs" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "Équipe : BD et structure de l'équipe",
        manageTags: "Gérer les tags",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Vues de la liste des créateurs",
          creators: "Créateurs",
          protections: "Liste protégée",
          platform: "Collaborations de plateforme",
        },
      },
      affiliateRules: {
        title: "Règles créateurs",
        subtitle:
          "Ce que l'IA d'affiliation peut faire avec les créateurs et ce qui requiert d'abord l'approbation d'une personne.",
        protectionListLink: "Voir la liste protégée",
      },
    },
  },
  id: {
    nav: { affiliateRules: "Aturan kreator" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "Tim: BD dan struktur tim",
        manageTags: "Kelola tag",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Tampilan daftar kreator",
          creators: "Kreator",
          protections: "Daftar terlindungi",
          platform: "Kolaborasi platform",
        },
      },
      affiliateRules: {
        title: "Aturan kreator",
        subtitle:
          "Apa yang boleh dilakukan AI afiliasi terhadap kreator, dan apa yang perlu disetujui orang terlebih dahulu.",
        protectionListLink: "Lihat daftar terlindungi",
      },
    },
  },
  it: {
    nav: { affiliateRules: "Regole creator" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "Team: BD e struttura del team",
        manageTags: "Gestisci tag",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "Viste dell'elenco creator",
          creators: "Creator",
          protections: "Elenco protetto",
          platform: "Collaborazioni della piattaforma",
        },
      },
      affiliateRules: {
        title: "Regole creator",
        subtitle:
          "Cosa può fare l'IA affiliate con i creator e cosa richiede prima l'approvazione di una persona.",
        protectionListLink: "Vedi elenco protetto",
      },
    },
  },
  th: {
    nav: { affiliateRules: "กฎครีเอเตอร์" },
    ecommerce: {
      affiliateTeam: {
        bdTab: "BD",
        teamTabsLabel: "ทีม: BD และโครงสร้างทีม",
        manageTags: "จัดการแท็ก",
      },
      affiliateWorkspace: {
        creatorsTabs: {
          label: "มุมมองรายการครีเอเตอร์",
          creators: "ครีเอเตอร์",
          protections: "รายชื่อที่ปกป้อง",
          platform: "ความร่วมมือบนแพลตฟอร์ม",
        },
      },
      affiliateRules: {
        title: "กฎครีเอเตอร์",
        subtitle: "สิ่งที่ AI ด้านพันธมิตรทำกับครีเอเตอร์ได้ และสิ่งที่ต้องให้คนอนุมัติก่อน",
        protectionListLink: "ดูรายชื่อที่ปกป้อง",
      },
    },
  },
} as const;
