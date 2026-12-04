import type { SupportedLanguageCode } from "./languages.js";

/** The Settings page's switch for the setup guide (the onboarding assistant's button and drawer). */
function copy(title: string, toggle: string, hint: string) {
  return { settings: { setupGuide: { title, toggle, hint } } };
}

export const SETTINGS_SETUP_GUIDE_TRANSLATIONS = {
  en: copy(
    "Setup guide",
    "Show the setup guide",
    "Turn off to hide the setup guide button and panel. Turn it on to bring them back.",
  ),
  zh: copy(
    "新手引导",
    "显示新手引导",
    "关闭后会隐藏新手引导的按钮和面板；重新打开即可恢复显示。",
  ),
  de: copy(
    "Einrichtungsassistent",
    "Einrichtungsassistent anzeigen",
    "Ausschalten blendet die Schaltfläche und das Fenster des Einrichtungsassistenten aus. Einschalten blendet sie wieder ein.",
  ),
  es: copy(
    "Guía de configuración",
    "Mostrar la guía de configuración",
    "Desactívala para ocultar el botón y el panel de la guía de configuración. Actívala para volver a mostrarlos.",
  ),
  fr: copy(
    "Guide de configuration",
    "Afficher le guide de configuration",
    "Désactivez pour masquer le bouton et le panneau du guide de configuration. Activez pour les afficher à nouveau.",
  ),
  id: copy(
    "Panduan penyiapan",
    "Tampilkan panduan penyiapan",
    "Matikan untuk menyembunyikan tombol dan panel panduan penyiapan. Nyalakan untuk menampilkannya kembali.",
  ),
  it: copy(
    "Guida alla configurazione",
    "Mostra la guida alla configurazione",
    "Disattiva per nascondere il pulsante e il pannello della guida alla configurazione. Attiva per mostrarli di nuovo.",
  ),
  th: copy(
    "คู่มือเริ่มต้นใช้งาน",
    "แสดงคู่มือเริ่มต้นใช้งาน",
    "ปิดเพื่อซ่อนปุ่มและแผงของคู่มือเริ่มต้นใช้งาน เปิดเพื่อแสดงอีกครั้ง",
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof copy>>;
