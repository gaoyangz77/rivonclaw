/**
 * Labels for the person (or process) that performed an Affiliate action: the
 * kind labels resolved by `formatAffiliateActor` plus the captions that put
 * those labels next to a sample review and an outbound message. Merged into
 * every locale in languages.ts.
 *
 * AGENT stays "Agent" in every locale so it matches the existing review and
 * timeline wording.
 */
export const AFFILIATE_ACTOR_TRANSLATIONS = {
  en: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Account owner",
            DELETED_MEMBER: "Deleted account",
            UNKNOWN_HUMAN: "Team member",
            AGENT: "Agent",
            SYSTEM: "System",
          },
          reviewer: "Reviewer: {{actor}}",
          sentBy: "Sent by {{actor}}",
          decidedBy: "Handled by {{actor}}",
        },
      },
    },
  },
  zh: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "主账号",
            DELETED_MEMBER: "已删除的账号",
            UNKNOWN_HUMAN: "人工",
            AGENT: "Agent",
            SYSTEM: "系统",
          },
          reviewer: "审核人：{{actor}}",
          sentBy: "{{actor}} 发送",
          decidedBy: "处理人：{{actor}}",
        },
      },
    },
  },
  de: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Hauptkonto",
            DELETED_MEMBER: "Gelöschtes Konto",
            UNKNOWN_HUMAN: "Mitarbeiter",
            AGENT: "Agent",
            SYSTEM: "System",
          },
          reviewer: "Prüfer: {{actor}}",
          sentBy: "Gesendet von {{actor}}",
          decidedBy: "Bearbeitet von {{actor}}",
        },
      },
    },
  },
  es: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Cuenta principal",
            DELETED_MEMBER: "Cuenta eliminada",
            UNKNOWN_HUMAN: "Personal",
            AGENT: "Agent",
            SYSTEM: "Sistema",
          },
          reviewer: "Revisor: {{actor}}",
          sentBy: "Enviado por {{actor}}",
          decidedBy: "Gestionado por {{actor}}",
        },
      },
    },
  },
  fr: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Compte principal",
            DELETED_MEMBER: "Compte supprimé",
            UNKNOWN_HUMAN: "Équipe",
            AGENT: "Agent",
            SYSTEM: "Système",
          },
          reviewer: "Examiné par : {{actor}}",
          sentBy: "Envoyé par {{actor}}",
          decidedBy: "Traité par {{actor}}",
        },
      },
    },
  },
  id: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Akun utama",
            DELETED_MEMBER: "Akun yang dihapus",
            UNKNOWN_HUMAN: "Staf",
            AGENT: "Agent",
            SYSTEM: "Sistem",
          },
          reviewer: "Peninjau: {{actor}}",
          sentBy: "Dikirim oleh {{actor}}",
          decidedBy: "Ditangani oleh {{actor}}",
        },
      },
    },
  },
  it: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "Account principale",
            DELETED_MEMBER: "Account eliminato",
            UNKNOWN_HUMAN: "Staff",
            AGENT: "Agent",
            SYSTEM: "Sistema",
          },
          reviewer: "Revisore: {{actor}}",
          sentBy: "Inviato da {{actor}}",
          decidedBy: "Gestito da {{actor}}",
        },
      },
    },
  },
  th: {
    ecommerce: {
      affiliateWorkspace: {
        actor: {
          kinds: {
            OWNER: "บัญชีหลัก",
            DELETED_MEMBER: "บัญชีที่ถูกลบ",
            UNKNOWN_HUMAN: "พนักงาน",
            AGENT: "Agent",
            SYSTEM: "ระบบ",
          },
          reviewer: "ผู้ตรวจสอบ: {{actor}}",
          sentBy: "ส่งโดย {{actor}}",
          decidedBy: "ดำเนินการโดย {{actor}}",
        },
      },
    },
  },
} as const;
