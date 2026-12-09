/**
 * AI signal traces on operational pages (README 7): the affiliate workbench re-checking its AI work
 * queue over rows already on screen (then a short "up to date"), and Customer Service translating a
 * conversation.
 */
function translation(
  workbench: { checking: string; checkingDetail: string; upToDate: string },
  customerService: { translating: string },
) {
  return {
    ecommerce: {
      affiliateWorkspace: { workbenchSignal: workbench },
      customerServiceWorkspace: { aiSignal: customerService },
    },
  };
}

export const AI_SIGNAL_TRANSLATIONS = {
  en: translation(
    {
      checking: "AI is checking for new actions",
      checkingDetail: "You can keep working below while the queue refreshes.",
      upToDate: "Queue is up to date",
    },
    { translating: "AI is translating this conversation" },
  ),
  zh: translation(
    {
      checking: "AI 正在检查新的待办",
      checkingDetail: "更新期间下方列表仍可正常操作。",
      upToDate: "待办队列已是最新",
    },
    { translating: "AI 正在翻译本会话" },
  ),
  de: translation(
    {
      checking: "KI prüft auf neue Aufgaben",
      checkingDetail: "Die Zeilen unten bleiben während der Aktualisierung nutzbar.",
      upToDate: "Arbeitsliste ist aktuell",
    },
    { translating: "KI übersetzt dieses Gespräch" },
  ),
  es: translation(
    {
      checking: "La IA está buscando trabajo nuevo",
      checkingDetail: "Las filas de abajo siguen disponibles mientras se actualiza la cola.",
      upToDate: "La cola de trabajo está al día",
    },
    { translating: "La IA está traduciendo esta conversación" },
  ),
  fr: translation(
    {
      checking: "L'IA recherche de nouvelles tâches",
      checkingDetail: "Les lignes ci-dessous restent utilisables pendant la mise à jour.",
      upToDate: "La file de travail est à jour",
    },
    { translating: "L'IA traduit cette conversation" },
  ),
  id: translation(
    {
      checking: "AI sedang memeriksa pekerjaan baru",
      checkingDetail: "Baris di bawah tetap dapat digunakan selama antrean diperbarui.",
      upToDate: "Antrean kerja sudah terbaru",
    },
    { translating: "AI sedang menerjemahkan percakapan ini" },
  ),
  it: translation(
    {
      checking: "L'IA sta cercando nuovo lavoro",
      checkingDetail: "Le righe sotto restano utilizzabili durante l'aggiornamento.",
      upToDate: "La coda di lavoro è aggiornata",
    },
    { translating: "L'IA sta traducendo questa conversazione" },
  ),
  th: translation(
    {
      checking: "AI กำลังตรวจหางานใหม่",
      checkingDetail: "รายการด้านล่างยังใช้งานได้ระหว่างอัปเดตคิว",
      upToDate: "คิวงานเป็นปัจจุบันแล้ว",
    },
    { translating: "AI กำลังแปลบทสนทนานี้" },
  ),
};
