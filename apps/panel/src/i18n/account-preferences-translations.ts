/**
 * Copy of the Account page's "AI preferences" section: the language the AI writes in for the merchant
 * and the account's working time zone. Both belong to the account, not to this browser; the Panel's own
 * display language is a separate switch.
 */

const copy = {
  en: {
    title: "AI language and time zone",
    description:
      "Account-wide settings the AI uses when it works for your business. They do not change the language this app is displayed in.",
    localeLabel: "AI language",
    localeHint: "The language of AI-written notices, summaries and replies to your staff.",
    timeZoneLabel: "Time zone",
    timeZoneHint: "The time zone the AI uses for dates and times in conversations.",
    timeZoneSearch: "Search time zones",
    notSetNotice: "Not set yet. The AI currently uses {{locale}} and {{timeZone}}.",
    ownerOnly: "Only the account owner can change these settings.",
    save: "Save",
    saved: "Saved.",
    saveFailed: "Could not save: {{message}}",
  },
  zh: {
    title: "AI 语言与时区",
    description: "AI 为你的业务工作时使用的账号级设置，不会改变本应用的显示语言。",
    localeLabel: "AI 语言",
    localeHint: "AI 撰写的通知、摘要以及发给员工的回复所使用的语言。",
    timeZoneLabel: "时区",
    timeZoneHint: "AI 在对话中处理日期和时间时使用的时区。",
    timeZoneSearch: "搜索时区",
    notSetNotice: "尚未设置，AI 目前使用 {{locale}} 和 {{timeZone}}。",
    ownerOnly: "只有账号所有者可以修改这些设置。",
    save: "保存",
    saved: "已保存。",
    saveFailed: "保存失败：{{message}}",
  },
  de: {
    title: "KI-Sprache und Zeitzone",
    description:
      "Kontoweite Einstellungen, die die KI bei der Arbeit für Ihr Unternehmen verwendet. Sie ändern nicht die Anzeigesprache dieser App.",
    localeLabel: "KI-Sprache",
    localeHint:
      "Die Sprache von KI-verfassten Hinweisen, Zusammenfassungen und Antworten an Ihre Mitarbeitenden.",
    timeZoneLabel: "Zeitzone",
    timeZoneHint: "Die Zeitzone, die die KI für Datum und Uhrzeit in Unterhaltungen verwendet.",
    timeZoneSearch: "Zeitzonen suchen",
    notSetNotice: "Noch nicht festgelegt. Die KI verwendet derzeit {{locale}} und {{timeZone}}.",
    ownerOnly: "Nur der Kontoinhaber kann diese Einstellungen ändern.",
    save: "Speichern",
    saved: "Gespeichert.",
    saveFailed: "Speichern fehlgeschlagen: {{message}}",
  },
  es: {
    title: "Idioma de la IA y zona horaria",
    description:
      "Ajustes de toda la cuenta que la IA usa cuando trabaja para su negocio. No cambian el idioma en que se muestra esta aplicación.",
    localeLabel: "Idioma de la IA",
    localeHint:
      "El idioma de los avisos, resúmenes y respuestas a su personal que redacta la IA.",
    timeZoneLabel: "Zona horaria",
    timeZoneHint: "La zona horaria que la IA usa para las fechas y horas en las conversaciones.",
    timeZoneSearch: "Buscar zonas horarias",
    notSetNotice: "Aún sin configurar. La IA usa actualmente {{locale}} y {{timeZone}}.",
    ownerOnly: "Solo el propietario de la cuenta puede cambiar estos ajustes.",
    save: "Guardar",
    saved: "Guardado.",
    saveFailed: "No se pudo guardar: {{message}}",
  },
  fr: {
    title: "Langue de l’IA et fuseau horaire",
    description:
      "Réglages valables pour tout le compte, utilisés par l’IA lorsqu’elle travaille pour votre activité. Ils ne modifient pas la langue d’affichage de cette application.",
    localeLabel: "Langue de l’IA",
    localeHint:
      "La langue des notifications, résumés et réponses à votre équipe rédigés par l’IA.",
    timeZoneLabel: "Fuseau horaire",
    timeZoneHint: "Le fuseau horaire utilisé par l’IA pour les dates et heures des conversations.",
    timeZoneSearch: "Rechercher un fuseau horaire",
    notSetNotice: "Pas encore défini. L’IA utilise actuellement {{locale}} et {{timeZone}}.",
    ownerOnly: "Seul le propriétaire du compte peut modifier ces réglages.",
    save: "Enregistrer",
    saved: "Enregistré.",
    saveFailed: "Échec de l’enregistrement : {{message}}",
  },
  id: {
    title: "Bahasa AI dan zona waktu",
    description:
      "Pengaturan seluruh akun yang dipakai AI saat bekerja untuk bisnis Anda. Pengaturan ini tidak mengubah bahasa tampilan aplikasi.",
    localeLabel: "Bahasa AI",
    localeHint: "Bahasa pemberitahuan, ringkasan, dan balasan untuk staf Anda yang ditulis AI.",
    timeZoneLabel: "Zona waktu",
    timeZoneHint: "Zona waktu yang dipakai AI untuk tanggal dan jam dalam percakapan.",
    timeZoneSearch: "Cari zona waktu",
    notSetNotice: "Belum diatur. AI saat ini memakai {{locale}} dan {{timeZone}}.",
    ownerOnly: "Hanya pemilik akun yang dapat mengubah pengaturan ini.",
    save: "Simpan",
    saved: "Tersimpan.",
    saveFailed: "Gagal menyimpan: {{message}}",
  },
  it: {
    title: "Lingua dell’IA e fuso orario",
    description:
      "Impostazioni valide per tutto l’account, usate dall’IA quando lavora per la tua attività. Non cambiano la lingua di visualizzazione di questa app.",
    localeLabel: "Lingua dell’IA",
    localeHint: "La lingua di avvisi, riepiloghi e risposte al tuo personale scritti dall’IA.",
    timeZoneLabel: "Fuso orario",
    timeZoneHint: "Il fuso orario che l’IA usa per date e orari nelle conversazioni.",
    timeZoneSearch: "Cerca fusi orari",
    notSetNotice: "Non ancora impostato. L’IA usa attualmente {{locale}} e {{timeZone}}.",
    ownerOnly: "Solo il proprietario dell’account può modificare queste impostazioni.",
    save: "Salva",
    saved: "Salvato.",
    saveFailed: "Impossibile salvare: {{message}}",
  },
  th: {
    title: "ภาษา AI และเขตเวลา",
    description:
      "การตั้งค่าระดับบัญชีที่ AI ใช้เมื่อทำงานให้ธุรกิจของคุณ ไม่เปลี่ยนภาษาที่แอปนี้แสดงผล",
    localeLabel: "ภาษา AI",
    localeHint: "ภาษาของการแจ้งเตือน สรุป และข้อความตอบกลับถึงพนักงานที่ AI เขียน",
    timeZoneLabel: "เขตเวลา",
    timeZoneHint: "เขตเวลาที่ AI ใช้กับวันที่และเวลาในการสนทนา",
    timeZoneSearch: "ค้นหาเขตเวลา",
    notSetNotice: "ยังไม่ได้ตั้งค่า ขณะนี้ AI ใช้ {{locale}} และ {{timeZone}}",
    ownerOnly: "เฉพาะเจ้าของบัญชีเท่านั้นที่เปลี่ยนการตั้งค่านี้ได้",
    save: "บันทึก",
    saved: "บันทึกแล้ว",
    saveFailed: "บันทึกไม่สำเร็จ: {{message}}",
  },
} as const;

export const ACCOUNT_PREFERENCES_TRANSLATIONS = {
  en: { accountPreferences: copy.en },
  zh: { accountPreferences: copy.zh },
  de: { accountPreferences: copy.de },
  es: { accountPreferences: copy.es },
  fr: { accountPreferences: copy.fr },
  id: { accountPreferences: copy.id },
  it: { accountPreferences: copy.it },
  th: { accountPreferences: copy.th },
} as const;
