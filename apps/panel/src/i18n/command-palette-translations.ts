import type { SupportedLanguageCode } from "./meta.js";

export interface CommandPaletteTranslationBlock {
  triggerLabel: string;
  placeholder: string;
  emptyText: string;
  searchLabel: string;
  currentBadge: string;
  activeBadge: string;
  enabledBadge: string;
  disabledBadge: string;
  groups: {
    navigation: string;
    actions: string;
  };
  hints: {
    navigate: string;
    select: string;
    close: string;
  };
  routes: {
    onboardingLabel: string;
    onboardingDescription: string;
    designSystemLabel: string;
    designSystemDescription: string;
  };
  actions: {
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    languageZh: string;
    languageEn: string;
    togglePrivacy: string;
    togglePrivacyDescription: string;
    toggleSidebar: string;
    toggleSidebarDescription: string;
  };
  toast: {
    themeSwitched: string;
    languageSwitched: string;
    privacyEnabled: string;
    privacyDisabled: string;
    sidebarCollapsed: string;
    sidebarExpanded: string;
  };
}

export const COMMAND_PALETTE_TRANSLATIONS: Record<
  SupportedLanguageCode,
  { commandPalette: CommandPaletteTranslationBlock }
> = {
  en: {
    commandPalette: {
      triggerLabel: "Quick commands",
      placeholder: "Jump to a page or run an action...",
      emptyText: "No matching pages or commands",
      searchLabel: "Search pages and quick commands",
      currentBadge: "Current",
      activeBadge: "Active",
      enabledBadge: "On",
      disabledBadge: "Off",
      groups: {
        navigation: "Navigation",
        actions: "Quick actions",
      },
      hints: {
        navigate: "Navigate",
        select: "Run",
        close: "Close",
      },
      routes: {
        onboardingLabel: "Onboarding hub",
        onboardingDescription: "Store checkup, sample triage sandbox & live AI reply preview",
        designSystemLabel: "Design system lab",
        designSystemDescription: "Inspect visual tokens, motion primitives & components",
      },
      actions: {
        themeLight: "Switch to light theme",
        themeDark: "Switch to dark theme",
        themeSystem: "Follow system theme",
        languageZh: "Switch language to 中文",
        languageEn: "Switch language to English",
        togglePrivacy: "Toggle privacy mode",
        togglePrivacyDescription: "Mask sensitive store names, IDs, and business metrics",
        toggleSidebar: "Toggle sidebar",
        toggleSidebarDescription: "Expand or collapse the left navigation sidebar",
      },
      toast: {
        themeSwitched: "Theme switched to {{theme}}",
        languageSwitched: "Language switched to {{language}}",
        privacyEnabled: "Privacy mode enabled",
        privacyDisabled: "Privacy mode disabled",
        sidebarCollapsed: "Sidebar collapsed",
        sidebarExpanded: "Sidebar expanded",
      },
    },
  },
  zh: {
    commandPalette: {
      triggerLabel: "快捷命令",
      placeholder: "搜索页面、功能或快捷操作...",
      emptyText: "未找到匹配的页面或命令",
      searchLabel: "搜索页面与快捷命令",
      currentBadge: "当前",
      activeBadge: "已启用",
      enabledBadge: "开启",
      disabledBadge: "关闭",
      groups: {
        navigation: "页面导航",
        actions: "快捷操作",
      },
      hints: {
        navigate: "移动",
        select: "执行",
        close: "关闭",
      },
      routes: {
        onboardingLabel: "新手诊断驾驶舱",
        onboardingDescription: "店铺实时诊断、达人审样演练与 AI 回复预览",
        designSystemLabel: "设计系统实验室",
        designSystemDescription: "浏览视觉规范、动效原语与明暗主题组件",
      },
      actions: {
        themeLight: "切换浅色主题",
        themeDark: "切换深色主题",
        themeSystem: "跟随系统主题",
        languageZh: "切换语言为 中文",
        languageEn: "切换语言为 English",
        togglePrivacy: "切换隐私模式",
        togglePrivacyDescription: "遮罩店铺名称、买家信息与敏感经营数据",
        toggleSidebar: "展开 / 收起侧边栏",
        toggleSidebarDescription: "切换左侧导航栏形态以扩大工作区视野",
      },
      toast: {
        themeSwitched: "主题已切换为 {{theme}}",
        languageSwitched: "界面语言已切换为 {{language}}",
        privacyEnabled: "已开启隐私模式",
        privacyDisabled: "已关闭隐私模式",
        sidebarCollapsed: "侧边栏已收起",
        sidebarExpanded: "侧边栏已展开",
      },
    },
  },
  de: {
    commandPalette: {
      triggerLabel: "Schnellbefehle",
      placeholder: "Zu einer Seite springen oder Aktion ausführen...",
      emptyText: "Keine passenden Seiten oder Befehle",
      searchLabel: "Seiten und Schnellbefehle durchsuchen",
      currentBadge: "Aktuell",
      activeBadge: "Aktiv",
      enabledBadge: "Ein",
      disabledBadge: "Aus",
      groups: {
        navigation: "Navigation",
        actions: "Schnellaktionen",
      },
      hints: {
        navigate: "Navigieren",
        select: "Ausführen",
        close: "Schließen",
      },
      routes: {
        onboardingLabel: "Onboarding-Cockpit",
        onboardingDescription: "Shop-Check, Sample-Sandbox und KI-Antwortvorschau",
        designSystemLabel: "Design-System-Labor",
        designSystemDescription: "Design-Tokens, Motion-Bausteine und Komponenten prüfen",
      },
      actions: {
        themeLight: "Zu hellem Design wechseln",
        themeDark: "Zu dunklem Design wechseln",
        themeSystem: "Systemdesign folgen",
        languageZh: "Sprache auf 中文 umstellen",
        languageEn: "Sprache auf English umstellen",
        togglePrivacy: "Datenschutzmodus umschalten",
        togglePrivacyDescription: "Sensible Shop-Namen, IDs und Kennzahlen ausblenden",
        toggleSidebar: "Seitenleiste umschalten",
        toggleSidebarDescription: "Linke Navigationsleiste ein- oder ausklappen",
      },
      toast: {
        themeSwitched: "Design gewechselt zu {{theme}}",
        languageSwitched: "Sprache gewechselt zu {{language}}",
        privacyEnabled: "Datenschutzmodus aktiviert",
        privacyDisabled: "Datenschutzmodus deaktiviert",
        sidebarCollapsed: "Seitenleiste eingeklappt",
        sidebarExpanded: "Seitenleiste ausgeklappt",
      },
    },
  },
  es: {
    commandPalette: {
      triggerLabel: "Comandos rápidos",
      placeholder: "Ir a una página o ejecutar una acción...",
      emptyText: "No hay páginas ni comandos coincidentes",
      searchLabel: "Buscar páginas y comandos rápidos",
      currentBadge: "Actual",
      activeBadge: "Activo",
      enabledBadge: "Activado",
      disabledBadge: "Desactivado",
      groups: {
        navigation: "Navegación",
        actions: "Acciones rápidas",
      },
      hints: {
        navigate: "Mover",
        select: "Ejecutar",
        close: "Cerrar",
      },
      routes: {
        onboardingLabel: "Panel de inicio rápido",
        onboardingDescription: "Diagnóstico de tienda, prueba de muestras y vista previa de IA",
        designSystemLabel: "Laboratorio de Design System",
        designSystemDescription: "Explorar tokens visuales, animaciones y componentes",
      },
      actions: {
        themeLight: "Cambiar a tema claro",
        themeDark: "Cambiar a tema oscuro",
        themeSystem: "Seguir el tema del sistema",
        languageZh: "Cambiar idioma a 中文",
        languageEn: "Cambiar idioma a English",
        togglePrivacy: "Alternar modo de privacidad",
        togglePrivacyDescription: "Ocultar nombres de tiendas, IDs y datos sensibles",
        toggleSidebar: "Mostrar u ocultar barra lateral",
        toggleSidebarDescription: "Contraer o expandir el panel izquierdo de navegación",
      },
      toast: {
        themeSwitched: "Tema cambiado a {{theme}}",
        languageSwitched: "Idioma cambiado a {{language}}",
        privacyEnabled: "Modo de privacidad activado",
        privacyDisabled: "Modo de privacidad desactivado",
        sidebarCollapsed: "Barra lateral contraída",
        sidebarExpanded: "Barra lateral expandida",
      },
    },
  },
  fr: {
    commandPalette: {
      triggerLabel: "Commandes rapides",
      placeholder: "Aller vers une page ou lancer une action...",
      emptyText: "Aucune page ni commande correspondante",
      searchLabel: "Rechercher des pages et commandes rapides",
      currentBadge: "Actuelle",
      activeBadge: "Actif",
      enabledBadge: "Activé",
      disabledBadge: "Désactivé",
      groups: {
        navigation: "Navigation",
        actions: "Actions rapides",
      },
      hints: {
        navigate: "Naviguer",
        select: "Exécuter",
        close: "Fermer",
      },
      routes: {
        onboardingLabel: "Cockpit de démarrage",
        onboardingDescription: "Diagnostic boutique, bac à sable échantillons et aperçu IA",
        designSystemLabel: "Laboratoire Design System",
        designSystemDescription: "Inspecter les tokens visuels, transitions et composants",
      },
      actions: {
        themeLight: "Passer au thème clair",
        themeDark: "Passer au thème sombre",
        themeSystem: "Suivre le thème système",
        languageZh: "Passer la langue en 中文",
        languageEn: "Passer la langue en English",
        togglePrivacy: "Basculer le mode confidentialité",
        togglePrivacyDescription: "Masquer les noms de boutique, identifiants et métriques",
        toggleSidebar: "Afficher ou réduire la barre latérale",
        toggleSidebarDescription: "Déplier ou replier la navigation de gauche",
      },
      toast: {
        themeSwitched: "Thème changé en {{theme}}",
        languageSwitched: "Langue changée en {{language}}",
        privacyEnabled: "Mode confidentialité activé",
        privacyDisabled: "Mode confidentialité désactivé",
        sidebarCollapsed: "Barre latérale réduite",
        sidebarExpanded: "Barre latérale déployée",
      },
    },
  },
  id: {
    commandPalette: {
      triggerLabel: "Perintah cepat",
      placeholder: "Buka halaman atau jalankan aksi...",
      emptyText: "Tidak ada halaman atau perintah yang cocok",
      searchLabel: "Cari halaman dan perintah cepat",
      currentBadge: "Saat ini",
      activeBadge: "Aktif",
      enabledBadge: "Aktif",
      disabledBadge: "Nonaktif",
      groups: {
        navigation: "Navigasi",
        actions: "Aksi cepat",
      },
      hints: {
        navigate: "Pindah",
        select: "Jalankan",
        close: "Tutup",
      },
      routes: {
        onboardingLabel: "Kokpit panduan awal",
        onboardingDescription: "Pemindaian toko, simulasi sampel & pratinjau balasan AI",
        designSystemLabel: "Lab Design System",
        designSystemDescription: "Periksa token visual, animasi & komponen antarmuka",
      },
      actions: {
        themeLight: "Ubah ke tema terang",
        themeDark: "Ubah ke tema gelap",
        themeSystem: "Ikuti tema sistem",
        languageZh: "Ubah bahasa ke 中文",
        languageEn: "Ubah bahasa ke English",
        togglePrivacy: "Ubah mode privasi",
        togglePrivacyDescription: "Samarkan nama toko, ID, dan metrik bisnis sensitif",
        toggleSidebar: "Ubah tampilan bilah sisi",
        toggleSidebarDescription: "Ciutkan atau bentangkan bilah navigasi kiri",
      },
      toast: {
        themeSwitched: "Tema diubah ke {{theme}}",
        languageSwitched: "Bahasa diubah ke {{language}}",
        privacyEnabled: "Mode privasi diaktifkan",
        privacyDisabled: "Mode privasi dinonaktifkan",
        sidebarCollapsed: "Bilah sisi diciutkan",
        sidebarExpanded: "Bilah sisi dibentangkan",
      },
    },
  },
  it: {
    commandPalette: {
      triggerLabel: "Comandi rapidi",
      placeholder: "Vai a una pagina o esegui un'azione...",
      emptyText: "Nessuna pagina o comando corrispondente",
      searchLabel: "Cerca pagine e comandi rapidi",
      currentBadge: "Attuale",
      activeBadge: "Attivo",
      enabledBadge: "Attivo",
      disabledBadge: "Disattivo",
      groups: {
        navigation: "Navigazione",
        actions: "Azioni rapide",
      },
      hints: {
        navigate: "Sposta",
        select: "Esegui",
        close: "Chiudi",
      },
      routes: {
        onboardingLabel: "Cockpit di avvio",
        onboardingDescription: "Diagnostica negozio, sandbox campioni e anteprima AI",
        designSystemLabel: "Laboratorio Design System",
        designSystemDescription: "Esplora token visivi, animazioni e componenti",
      },
      actions: {
        themeLight: "Passa al tema chiaro",
        themeDark: "Passa al tema scuro",
        themeSystem: "Segui il tema di sistema",
        languageZh: "Imposta lingua su 中文",
        languageEn: "Imposta lingua su English",
        togglePrivacy: "Attiva o disattiva modalità privacy",
        togglePrivacyDescription: "Oscura nomi negozio, ID e metriche sensibili",
        toggleSidebar: "Mostra o comprimi barra laterale",
        toggleSidebarDescription: "Espandi o comprimi la barra di navigazione a sinistra",
      },
      toast: {
        themeSwitched: "Tema cambiato in {{theme}}",
        languageSwitched: "Lingua cambiata in {{language}}",
        privacyEnabled: "Modalità privacy attivata",
        privacyDisabled: "Modalità privacy disattivata",
        sidebarCollapsed: "Barra laterale compressa",
        sidebarExpanded: "Barra laterale espansa",
      },
    },
  },
  th: {
    commandPalette: {
      triggerLabel: "คำสั่งด่วน",
      placeholder: "ไปยังหน้าอื่นหรือเรียกใช้คำสั่ง...",
      emptyText: "ไม่พบหน้าหรือคำสั่งที่ตรงกัน",
      searchLabel: "ค้นหาหน้าและคำสั่งด่วน",
      currentBadge: "หน้าปัจจุบัน",
      activeBadge: "ใช้งานอยู่",
      enabledBadge: "เปิด",
      disabledBadge: "ปิด",
      groups: {
        navigation: "นำทางหน้า",
        actions: "คำสั่งด่วน",
      },
      hints: {
        navigate: "เลื่อน",
        select: "เลือก",
        close: "ปิด",
      },
      routes: {
        onboardingLabel: "ห้องควบคุมเริ่มต้นใช้งาน",
        onboardingDescription: "สแกนร้านค้า ทดลองคัดเลือกตัวอย่าง และดูตัวอย่างคำตอบ AI",
        designSystemLabel: "ห้องทดลอง Design System",
        designSystemDescription: "ตรวจสอบโทเค็นภาพ แอนิเมชัน และคอมโพเนนต์",
      },
      actions: {
        themeLight: "เปลี่ยนเป็นธีมสว่าง",
        themeDark: "เปลี่ยนเป็นธีมมืด",
        themeSystem: "ใช้ธีมตามระบบ",
        languageZh: "เปลี่ยนภาษาเป็น 中文",
        languageEn: "เปลี่ยนภาษาเป็น English",
        togglePrivacy: "สลับโหมดความเป็นส่วนตัว",
        togglePrivacyDescription: "ซ่อนชื่อร้าน รหัส และตัวเลขทางธุรกิจที่ละเอียดอ่อน",
        toggleSidebar: "ย่อ / ขยายแถบด้านข้าง",
        toggleSidebarDescription: "พับหรือกางแถบนำทางด้านซ้าย",
      },
      toast: {
        themeSwitched: "เปลี่ยนธีมเป็น {{theme}} แล้ว",
        languageSwitched: "เปลี่ยนภาษาเป็น {{language}} แล้ว",
        privacyEnabled: "เปิดโหมดความเป็นส่วนตัวแล้ว",
        privacyDisabled: "ปิดโหมดความเป็นส่วนตัวแล้ว",
        sidebarCollapsed: "ย่อแถบด้านข้างแล้ว",
        sidebarExpanded: "ขยายแถบด้านข้างแล้ว",
      },
    },
  },
};
