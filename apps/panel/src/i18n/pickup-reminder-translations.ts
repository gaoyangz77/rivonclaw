import type { SupportedLanguageCode } from "./languages.js";

interface ReminderTranslations {
  ecommerce: {
    shopDrawer: { aiCS: { reminders: string } };
    pickupReminder: { title: string; enabled: string; hint: string; saveFailed: string };
    deliveryFailureReminder: { title: string; enabled: string; hint: string; saveFailed: string };
  };
}

export const PICKUP_REMINDER_TRANSLATIONS = {
  "en": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Reminders"
        }
      },
      "pickupReminder": {
        "title": "Pickup reminders",
        "enabled": "Remind buyers to collect their orders",
        "hint": "At 10:00 and 17:00 in the shop’s timezone, remind buyers whose single-package orders are still awaiting collection. Reminders stop when collection or delivery is confirmed. Sent automatically by the system, even when this app is closed.",
        "saveFailed": "Could not save pickup reminder settings."
      },
      "deliveryFailureReminder": {
        "title": "Delivery-failure reminders",
        "enabled": "Remind buyers after a failed delivery attempt",
        "hint": "After a failed delivery attempt, send the buyer one message at the next 10:00 or 17:00 in the shop’s timezone, asking them to follow the tracking updates, contact the courier if needed and check where the parcel is being held. One message per delivery attempt. Nothing is sent once the parcel is out for redelivery, at a pickup point, delivered or being returned. Sent automatically by the system, even when this app is closed.",
        "saveFailed": "Could not save delivery-failure reminder settings."
      }
    }
  },
  "zh": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "提醒"
        }
      },
      "pickupReminder": {
        "title": "自提提醒",
        "enabled": "提醒买家领取自提订单",
        "hint": "按店铺当地时间，每天 10:00 和 17:00 提醒买家领取还没取走的单包裹订单。确认领取或送达后停止提醒。由系统自动发送，不用开着页面也会发送。",
        "saveFailed": "保存自提提醒设置失败。"
      },
      "deliveryFailureReminder": {
        "title": "派送失败提醒",
        "enabled": "派送失败后提醒买家",
        "hint": "包裹派送失败后，在店铺时区的下一个 10:00 或 17:00 给买家发一条消息，提醒买家查看物流信息、必要时联系快递员，并查询包裹存放地址。每次派送只发一条。包裹已重新派送、到达自提点、已签收或正在退回时不再发送。由系统自动发送，不用开着页面也会发送。",
        "saveFailed": "派送失败提醒设置保存失败。"
      }
    }
  },
  "de": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Erinnerungen"
        }
      },
      "pickupReminder": {
        "title": "Abholerinnerungen",
        "enabled": "Käufer an die Abholung erinnern",
        "hint": "Um 10:00 und 17:00 Uhr in der Zeitzone des Shops erhalten Käufer eine Erinnerung für noch abzuholende Bestellungen mit einem Paket. Nach bestätigter Abholung oder Zustellung enden die Erinnerungen. Wird automatisch vom System gesendet, auch bei geschlossener App.",
        "saveFailed": "Abholeinstellungen konnten nicht gespeichert werden."
      },
      "deliveryFailureReminder": {
        "title": "Erinnerungen bei fehlgeschlagener Zustellung",
        "enabled": "Käufer nach einem fehlgeschlagenen Zustellversuch erinnern",
        "hint": "Nach einem fehlgeschlagenen Zustellversuch erhält der Käufer zum nächsten Zeitpunkt um 10:00 oder 17:00 Uhr in der Zeitzone des Shops eine Nachricht mit der Bitte, die Sendungsverfolgung zu beachten, bei Bedarf den Zusteller zu kontaktieren und zu prüfen, wo das Paket liegt. Pro Zustellversuch wird nur eine Nachricht gesendet. Es wird nichts gesendet, wenn das Paket erneut zugestellt wird, an einer Abholstelle liegt, zugestellt wurde oder zurückgeschickt wird. Wird automatisch vom System gesendet, auch bei geschlossener App.",
        "saveFailed": "Einstellungen für Zustellungserinnerungen konnten nicht gespeichert werden."
      }
    }
  },
  "es": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Recordatorios"
        }
      },
      "pickupReminder": {
        "title": "Recordatorios de recogida",
        "enabled": "Recordar a los compradores que recojan sus pedidos",
        "hint": "A las 10:00 y 17:00 en la zona horaria de la tienda, se recuerdan a los compradores los pedidos de un solo paquete pendientes de recogida. Se detienen al confirmarse la recogida o entrega. El sistema los envía automáticamente aunque la aplicación esté cerrada.",
        "saveFailed": "No se pudieron guardar los recordatorios."
      },
      "deliveryFailureReminder": {
        "title": "Recordatorios de entrega fallida",
        "enabled": "Avisar a los compradores tras un intento de entrega fallido",
        "hint": "Tras un intento de entrega fallido, se envía al comprador un mensaje a las próximas 10:00 o 17:00 en la zona horaria de la tienda para que siga el seguimiento, contacte con el transportista si hace falta y compruebe dónde está el paquete. Se envía un solo mensaje por intento de entrega. No se envía nada si el paquete está en reparto de nuevo, en un punto de recogida, entregado o en devolución. El sistema lo envía automáticamente aunque la aplicación esté cerrada.",
        "saveFailed": "No se pudo guardar la configuración de recordatorios de entrega fallida."
      }
    }
  },
  "fr": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Rappels"
        }
      },
      "pickupReminder": {
        "title": "Rappels de retrait",
        "enabled": "Rappeler aux acheteurs de retirer leurs commandes",
        "hint": "À 10 h et 17 h dans le fuseau de la boutique, rappel aux acheteurs pour les commandes à un seul colis en attente de retrait. Arrêt après confirmation du retrait ou de la livraison. Envoi automatique par le système, même si l’application est fermée.",
        "saveFailed": "Impossible d’enregistrer les rappels."
      },
      "deliveryFailureReminder": {
        "title": "Rappels d’échec de livraison",
        "enabled": "Prévenir l’acheteur après une tentative de livraison échouée",
        "hint": "Après une tentative de livraison échouée, l’acheteur reçoit un message au prochain créneau de 10 h ou 17 h dans le fuseau de la boutique, lui demandant de suivre le suivi du colis, de contacter le transporteur si besoin et de vérifier où se trouve le colis. Un seul message par tentative de livraison. Rien n’est envoyé si le colis est en nouvelle livraison, en point relais, livré ou en retour. Envoi automatique par le système, même si l’application est fermée.",
        "saveFailed": "Impossible d’enregistrer les paramètres des rappels d’échec de livraison."
      }
    }
  },
  "id": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Pengingat"
        }
      },
      "pickupReminder": {
        "title": "Pengingat pengambilan",
        "enabled": "Ingatkan pembeli untuk mengambil pesanan",
        "hint": "Pukul 10.00 dan 17.00 di zona waktu toko, ingatkan pembeli tentang pesanan satu paket yang masih menunggu pengambilan. Berhenti setelah pengambilan atau pengantaran dikonfirmasi. Dikirim otomatis oleh sistem, bahkan saat aplikasi ditutup.",
        "saveFailed": "Gagal menyimpan pengaturan pengingat."
      },
      "deliveryFailureReminder": {
        "title": "Pengingat gagal kirim",
        "enabled": "Ingatkan pembeli setelah percobaan pengiriman gagal",
        "hint": "Setelah percobaan pengantaran gagal, pembeli menerima satu pesan pada pukul 10.00 atau 17.00 berikutnya di zona waktu toko, yang meminta mereka memantau pelacakan, menghubungi kurir jika perlu, dan memeriksa di mana paket disimpan. Hanya satu pesan per percobaan pengantaran. Tidak ada pesan yang dikirim jika paket sedang diantar ulang, berada di titik ambil, sudah diterima, atau sedang dikembalikan. Dikirim otomatis oleh sistem, bahkan saat aplikasi ditutup.",
        "saveFailed": "Gagal menyimpan pengaturan pengingat gagal kirim."
      }
    }
  },
  "it": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "Promemoria"
        }
      },
      "pickupReminder": {
        "title": "Promemoria di ritiro",
        "enabled": "Ricorda agli acquirenti di ritirare gli ordini",
        "hint": "Alle 10:00 e alle 17:00 nel fuso del negozio, ricorda agli acquirenti gli ordini con un solo pacco ancora da ritirare. I promemoria terminano quando il ritiro o la consegna sono confermati. Inviati automaticamente dal sistema, anche quando l’app è chiusa.",
        "saveFailed": "Impossibile salvare i promemoria."
      },
      "deliveryFailureReminder": {
        "title": "Promemoria consegna non riuscita",
        "enabled": "Avvisa gli acquirenti dopo un tentativo di consegna non riuscito",
        "hint": "Dopo un tentativo di consegna fallito, l’acquirente riceve un messaggio alle successive 10:00 o 17:00 nel fuso del negozio, in cui gli si chiede di seguire il tracciamento, contattare il corriere se serve e verificare dove si trova il pacco. Un solo messaggio per tentativo di consegna. Non viene inviato nulla se il pacco è in nuova consegna, presso un punto di ritiro, consegnato o in restituzione. Inviato automaticamente dal sistema, anche quando l’app è chiusa.",
        "saveFailed": "Impossibile salvare le impostazioni dei promemoria di consegna non riuscita."
      }
    }
  },
  "th": {
    "ecommerce": {
      "shopDrawer": {
        "aiCS": {
          "reminders": "การแจ้งเตือน"
        }
      },
      "pickupReminder": {
        "title": "แจ้งเตือนรับพัสดุ",
        "enabled": "เตือนผู้ซื้อให้รับคำสั่งซื้อ",
        "hint": "แจ้งเตือนผู้ซื้อเวลา 10:00 และ 17:00 ตามเขตเวลาร้าน สำหรับคำสั่งซื้อที่มีพัสดุหนึ่งชิ้นและยังรอรับ หยุดเมื่อยืนยันการรับหรือส่งมอบแล้ว ระบบส่งให้อัตโนมัติแม้ปิดแอป",
        "saveFailed": "บันทึกการตั้งค่าแจ้งเตือนไม่สำเร็จ"
      },
      "deliveryFailureReminder": {
        "title": "การแจ้งเตือนจัดส่งไม่สำเร็จ",
        "enabled": "แจ้งเตือนผู้ซื้อหลังการจัดส่งไม่สำเร็จ",
        "hint": "หลังจากจัดส่งไม่สำเร็จ ระบบจะส่งข้อความหาผู้ซื้อหนึ่งครั้งในเวลา 10:00 หรือ 17:00 ถัดไปตามเขตเวลาร้าน เพื่อขอให้ติดตามสถานะพัสดุ ติดต่อพนักงานจัดส่งหากจำเป็น และตรวจสอบว่าพัสดุเก็บไว้ที่ไหน ส่งเพียงหนึ่งข้อความต่อการจัดส่งหนึ่งครั้ง และจะไม่ส่งเมื่อพัสดุกำลังจัดส่งใหม่ อยู่ที่จุดรับพัสดุ ส่งถึงแล้ว หรือกำลังส่งคืน ระบบส่งให้อัตโนมัติแม้ปิดแอป",
        "saveFailed": "ไม่สามารถบันทึกการตั้งค่าการแจ้งเตือนจัดส่งไม่สำเร็จได้"
      }
    }
  }
} as const satisfies Record<SupportedLanguageCode, ReminderTranslations>;
