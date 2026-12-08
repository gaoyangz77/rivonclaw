/** Excel rows replace state. Manual add-protection remains an additive operation. */
const copy = {
  en: {
    hint: "Each Excel row overwrites that creator's Creator Manager, protection status, manual tags, UID note, and seller note. Leave Creator Manager blank to clear assignment, protection blank to remove protection, all tag cells blank to clear manual tags, and UID note (creator_uid_note), note (creator_note), or protection note blank to clear saved values. Creators omitted from the file and system tags remain unchanged.",
    bd: "Enter the Creator Manager's internal name to assign or reassign. Leave blank to unassign (returns to Public creators).",
    protection: "Enter PROTECT to enable protection; enter UNPROTECT or leave blank to remove it.",
    note: "Applies only with PROTECT. Leave blank to clear any previous protection note.",
    tags: "Enter one manual tag per cell. These replace all existing manual tags; leave all blank to clear them. Select an existing tag from the dropdown—unrecognized tags are rejected. To use a new tag, create it in the app first, then re-download the template. System tags aren't affected.",
    invalidTitle: "Invalid value",
    actionInvalid:
      "Select PROTECT or UNPROTECT from the list, or leave blank to remove protection.",
    tagInvalid:
      "Select an existing manual tag from the list. Unrecognized tags are rejected. Create new tags in the app first, then re-download the template.",
    noTags:
      "No manual tags exist yet, so this column must stay blank. Create tags in the app first, then re-download the template.",
    unknownTags:
      "Unknown manual tags: {{names}}. Create them in the app first or select an existing tag.",
    clearBd: "Clear Creator Manager → Public creators", clearUid: "Clear UID note", clearNote: "Clear seller note",
    unprotect: "Not protected",
    replaceTags: "Manual tags (blank = none)",
    unassignedEvent: "Creator Manager unassigned",
    noBd: "No Creator Manager specified",
    summary: "{{assigned}} assigned · {{unassigned}} unassigned",
    decision: "Create {{create}} · restore {{restore}} · unassigned {{unassigned}}",
    timeout:
      "Batch {{batch}} of {{total}} timed out. Some rows may have already been applied. Retrying the same file will safely reapply the target state.",
  },
  zh: {
    hint: "Excel 里每一行会覆盖该达人的 BD、保护状态、人工标签、备注 UID 和备注。BD 留空：清除分配。保护留空：取消保护。标签全空：清除所有人工标签。备注 UID（creator_uid_note）、备注（creator_note）、保护备注留空：清除已保存的内容。表格里没有的达人和系统标签不受影响。",
    bd: "填写 BD 的内部名称以分配或改派；留空清除 BD 分配，回到公共达人。",
    protection: "PROTECT 表示保护；UNPROTECT 或留空表示取消保护。",
    note: "仅用于 PROTECT；留空会清除原保护备注。",
    tags: "每格一个人工标签，整行标签替换现有人工标签；全空则全部清除。请从下拉列表选择已有标签，不存在的标签会被拒绝；如需新标签，请先在系统中创建，再重新下载模板。系统标签不变。",
    invalidTitle: "输入值无效",
    actionInvalid: "请从列表中选择 PROTECT 或 UNPROTECT；留空表示取消保护。",
    tagInvalid:
      "请从列表中选择已有的人工标签。不存在的标签会被拒绝；请先在系统中创建新标签，再重新下载模板。",
    noTags: "目前还没有人工标签，此列只能留空。请先在系统中创建标签，再重新下载模板。",
    unknownTags: "人工标签不存在：{{names}}。请先在系统中创建，或改选已有标签。",
    clearBd: "清除 BD → 公共达人", clearUid: "清除备注 UID", clearNote: "清除备注",
    unprotect: "不保护",
    replaceTags: "目标人工标签（空＝无）",
    unassignedEvent: "清除达人 BD 分配",
    noBd: "未指定 BD",
    summary: "{{assigned}} 行指定 BD · {{unassigned}} 行未指定 BD",
    decision: "创建 {{create}} 个 · 恢复 {{restore}} 个 · 未指定 BD {{unassigned}} 个",
    timeout:
      "第 {{batch}} / {{total}} 批超时，部分行可能已生效。重试同一文件会再次应用文件中的目标状态。",
  },
  de: {
    hint: "Jede Excel-Zeile überschreibt BD, Schutz, manuelle Tags, UID-Notiz und Notiz dieses Creators. BD leer: Zuordnung wird gelöscht. Schutz leer: Schutz wird aufgehoben. Alle Tags leer: alle manuellen Tags werden gelöscht. UID-Notiz (creator_uid_note), Notiz (creator_note) oder Schutznotiz leer: Gespeichertes wird gelöscht. Creator, die nicht in der Datei stehen, und System-Tags bleiben unverändert.",
    bd: "Internen BD-Namen für Zuweisung oder Wechsel eingeben. Leer entfernt die Zuweisung (Öffentliche Creator).",
    protection: "PROTECT aktiviert den Schutz; UNPROTECT oder leer entfernt ihn.",
    note: "Nur mit PROTECT. Leer löscht die bisherige Schutznotiz.",
    tags: "Ein manueller Tag je Zelle. Ersetzt alle manuellen Tags; alle leer löscht sie. Wählen Sie einen vorhandenen Tag aus der Liste: Nicht vorhandene Tags werden abgelehnt. Neue Tags zuerst im System anlegen und die Vorlage erneut herunterladen. System-Tags bleiben unverändert.",
    invalidTitle: "Ungültiger Wert",
    actionInvalid:
      "Wählen Sie PROTECT oder UNPROTECT aus der Liste oder lassen Sie die Zelle leer, um den Schutz zu entfernen.",
    tagInvalid:
      "Wählen Sie einen vorhandenen manuellen Tag aus der Liste. Nicht vorhandene Tags werden abgelehnt. Legen Sie neue Tags zuerst im System an und laden Sie die Vorlage erneut herunter.",
    noTags:
      "Es gibt noch keine manuellen Tags, daher muss diese Spalte leer bleiben. Legen Sie Tags zuerst im System an und laden Sie die Vorlage erneut herunter.",
    unknownTags:
      "Unbekannte manuelle Tags: {{names}}. Legen Sie sie zuerst im System an oder wählen Sie einen vorhandenen Tag.",
    clearBd: "BD entfernen → Öffentliche Creator", clearUid: "UID-Notiz löschen", clearNote: "Verkäufernotiz löschen",
    unprotect: "Nicht geschützt",
    replaceTags: "Ziel-Tags (leer = keine)",
    unassignedEvent: "BD-Zuweisung des Creators entfernt",
    noBd: "Kein BD angegeben",
    summary: "{{assigned}} mit BD · {{unassigned}} ohne BD",
    decision: "{{create}} erstellen · {{restore}} wiederherstellen · {{unassigned}} ohne BD",
    timeout:
      "Stapel {{batch}} / {{total}} hat das Zeitlimit erreicht. Einige Zeilen können bereits wirksam sein. Ein erneuter Import derselben Datei wendet den Zielzustand erneut an.",
  },
  es: {
    hint: "Cada fila de Excel sobrescribe el BD, la protección, las etiquetas manuales, el UID de nota y la nota de ese creador. BD vacío: borra la asignación. Protección vacía: quita la protección. Etiquetas todas vacías: borra todas las etiquetas manuales. UID de nota (creator_uid_note), nota (creator_note) o nota de protección vacíos: borra lo guardado. Los creadores que no están en el archivo y las etiquetas del sistema no cambian.",
    bd: "Nombre interno del BD para asignar o reasignar. Vacío elimina la asignación (Creadores públicos).",
    protection: "PROTECT activa la protección; UNPROTECT o vacío la elimina.",
    note: "Solo con PROTECT. Vacío elimina la nota anterior.",
    tags: "Una etiqueta manual por celda. Reemplazan todas las anteriores; todas vacías las eliminan. Elige una etiqueta existente de la lista: las que no existen se rechazan. Para usar una nueva, créala primero en el sistema y vuelve a descargar la plantilla. No cambia las etiquetas del sistema.",
    invalidTitle: "Valor no válido",
    actionInvalid:
      "Elige PROTECT o UNPROTECT de la lista, o deja la celda vacía para quitar la protección.",
    tagInvalid:
      "Elige una etiqueta manual existente de la lista. Las etiquetas que no existen se rechazan. Crea primero las nuevas en el sistema y vuelve a descargar la plantilla.",
    noTags:
      "Aún no hay etiquetas manuales, así que esta columna debe quedar vacía. Crea primero las etiquetas en el sistema y vuelve a descargar la plantilla.",
    unknownTags:
      "Etiquetas manuales desconocidas: {{names}}. Créalas primero en el sistema o elige una etiqueta existente.",
    clearBd: "Quitar BD → Creadores públicos", clearUid: "Borrar UID anotado", clearNote: "Borrar nota del vendedor",
    unprotect: "Sin protección",
    replaceTags: "Etiquetas destino (vacío = ninguna)",
    unassignedEvent: "Asignación de BD del creador eliminada",
    noBd: "Sin BD indicado",
    summary: "{{assigned}} con BD · {{unassigned}} sin BD",
    decision: "Crear {{create}} · restaurar {{restore}} · sin BD {{unassigned}}",
    timeout:
      "El lote {{batch}} / {{total}} agotó el tiempo. Algunas filas pueden haberse aplicado. Reintentar el mismo archivo vuelve a aplicar su estado objetivo.",
  },
  fr: {
    hint: "Chaque ligne Excel remplace le BD, la protection, les étiquettes manuelles, l’UID de note et la note de ce créateur. BD vide : supprime l’affectation. Protection vide : retire la protection. Étiquettes toutes vides : efface toutes les étiquettes manuelles. UID de note (creator_uid_note), note (creator_note) ou note de protection vide : efface la valeur enregistrée. Les créateurs absents du fichier et les étiquettes système ne changent pas.",
    bd: "Nom interne du BD pour affecter ou réaffecter. Vide supprime l’affectation (Créateurs publics).",
    protection: "PROTECT active la protection ; UNPROTECT ou vide la supprime.",
    note: "Uniquement avec PROTECT. Vide efface la note précédente.",
    tags: "Un tag manuel par cellule. Remplace tous les tags manuels ; tous vides les efface. Choisissez un tag existant dans la liste : les tags inexistants sont refusés. Pour un nouveau tag, créez-le d’abord dans le système, puis retéléchargez le modèle. Les tags système restent inchangés.",
    invalidTitle: "Valeur non valide",
    actionInvalid:
      "Choisissez PROTECT ou UNPROTECT dans la liste, ou laissez la cellule vide pour retirer la protection.",
    tagInvalid:
      "Choisissez un tag manuel existant dans la liste. Les tags inexistants sont refusés. Créez d’abord les nouveaux tags dans le système, puis retéléchargez le modèle.",
    noTags:
      "Aucun tag manuel n’existe encore : cette colonne doit rester vide. Créez d’abord des tags dans le système, puis retéléchargez le modèle.",
    unknownTags:
      "Tags manuels inconnus : {{names}}. Créez-les d’abord dans le système ou choisissez un tag existant.",
    clearBd: "Retirer le BD → Créateurs publics", clearUid: "Effacer l’UID noté", clearNote: "Effacer la note vendeur",
    unprotect: "Non protégé",
    replaceTags: "Tags cibles (vide = aucun)",
    unassignedEvent: "Affectation BD du créateur supprimée",
    noBd: "Aucun BD indiqué",
    summary: "{{assigned}} avec BD · {{unassigned}} sans BD",
    decision: "Créer {{create}} · restaurer {{restore}} · sans BD {{unassigned}}",
    timeout:
      "Le lot {{batch}} / {{total}} a expiré. Certaines lignes peuvent être appliquées. Réessayer le même fichier réapplique son état cible.",
  },
  id: {
    hint: "Setiap baris Excel menimpa BD, perlindungan, tag manual, UID catatan, dan catatan kreator tersebut. BD kosong: menghapus penugasan. Perlindungan kosong: menghapus perlindungan. Semua tag kosong: menghapus semua tag manual. UID catatan (creator_uid_note), catatan (creator_note), atau catatan perlindungan kosong: menghapus isi yang tersimpan. Kreator yang tidak ada di file dan tag sistem tidak berubah.",
    bd: "Nama internal BD untuk menetapkan atau mengganti BD. Kosong menghapus penugasan (Kreator publik).",
    protection: "PROTECT mengaktifkan perlindungan; UNPROTECT atau kosong menghapusnya.",
    note: "Hanya dengan PROTECT. Kosong menghapus catatan sebelumnya.",
    tags: "Satu tag manual per sel. Mengganti semua tag manual; kosong semua menghapusnya. Pilih tag yang sudah ada dari daftar: tag yang belum ada akan ditolak. Untuk tag baru, buat dulu di sistem lalu unduh ulang template. Tag sistem tidak berubah.",
    invalidTitle: "Nilai tidak valid",
    actionInvalid:
      "Pilih PROTECT atau UNPROTECT dari daftar, atau kosongkan sel untuk menghapus perlindungan.",
    tagInvalid:
      "Pilih tag manual yang sudah ada dari daftar. Tag yang belum ada akan ditolak. Buat tag baru di sistem terlebih dahulu, lalu unduh ulang template.",
    noTags:
      "Belum ada tag manual, jadi kolom ini harus dikosongkan. Buat tag di sistem terlebih dahulu, lalu unduh ulang template.",
    unknownTags:
      "Tag manual tidak dikenal: {{names}}. Buat dulu di sistem, atau pilih tag yang sudah ada.",
    clearBd: "Hapus BD → Kreator publik", clearUid: "Hapus catatan UID", clearNote: "Hapus catatan penjual",
    unprotect: "Tidak dilindungi",
    replaceTags: "Tag tujuan (kosong = tidak ada)",
    unassignedEvent: "Penugasan BD kreator dihapus",
    noBd: "BD tidak ditentukan",
    summary: "{{assigned}} dengan BD · {{unassigned}} tanpa BD",
    decision: "Buat {{create}} · pulihkan {{restore}} · tanpa BD {{unassigned}}",
    timeout:
      "Batch {{batch}} / {{total}} melewati batas waktu. Sebagian baris mungkin sudah diterapkan. Mengulangi file yang sama menerapkan kembali status tujuannya.",
  },
  it: {
    hint: "Ogni riga Excel sovrascrive BD, protezione, tag manuali, UID della nota e nota di quel creator. BD vuoto: cancella l’assegnazione. Protezione vuota: rimuove la protezione. Tag tutti vuoti: cancella tutti i tag manuali. UID della nota (creator_uid_note), nota (creator_note) o nota di protezione vuoti: cancella il valore salvato. I creator non presenti nel file e i tag di sistema non cambiano.",
    bd: "Nome interno del BD per assegnare o riassegnare. Vuoto rimuove l’assegnazione (Creator pubblici).",
    protection: "PROTECT attiva la protezione; UNPROTECT o vuoto la rimuove.",
    note: "Solo con PROTECT. Vuoto cancella la nota precedente.",
    tags: "Un tag manuale per cella. Sostituisce tutti i tag manuali; tutti vuoti li cancella. Scegli un tag esistente dall’elenco: i tag inesistenti vengono rifiutati. Per un nuovo tag, crealo prima nel sistema e scarica di nuovo il modello. I tag di sistema restano invariati.",
    invalidTitle: "Valore non valido",
    actionInvalid:
      "Scegli PROTECT o UNPROTECT dall’elenco, oppure lascia la cella vuota per rimuovere la protezione.",
    tagInvalid:
      "Scegli un tag manuale esistente dall’elenco. I tag inesistenti vengono rifiutati. Crea prima i nuovi tag nel sistema, poi scarica di nuovo il modello.",
    noTags:
      "Non esistono ancora tag manuali, quindi questa colonna deve restare vuota. Crea prima i tag nel sistema, poi scarica di nuovo il modello.",
    unknownTags:
      "Tag manuali sconosciuti: {{names}}. Creali prima nel sistema oppure scegli un tag esistente.",
    clearBd: "Rimuovi BD → Creator pubblici", clearUid: "Cancella UID annotato", clearNote: "Cancella nota venditore",
    unprotect: "Non protetto",
    replaceTags: "Tag di destinazione (vuoto = nessuno)",
    unassignedEvent: "Assegnazione BD del creator rimossa",
    noBd: "Nessun BD indicato",
    summary: "{{assigned}} con BD · {{unassigned}} senza BD",
    decision: "Crea {{create}} · ripristina {{restore}} · senza BD {{unassigned}}",
    timeout:
      "Il lotto {{batch}} / {{total}} è scaduto. Alcune righe potrebbero essere già applicate. Riprovare lo stesso file riapplica il suo stato di destinazione.",
  },
  th: {
    hint: "แต่ละแถวใน Excel จะเขียนทับ BD การปกป้อง แท็กที่ติดเอง UID บันทึก และบันทึกของครีเอเตอร์คนนั้น BD ว่าง: ล้างการมอบหมาย การปกป้องว่าง: ยกเลิกการปกป้อง แท็กว่างทั้งหมด: ล้างแท็กที่ติดเองทั้งหมด UID บันทึก (creator_uid_note) บันทึก (creator_note) หรือบันทึกการปกป้องว่าง: ล้างค่าที่บันทึกไว้ ครีเอเตอร์ที่ไม่อยู่ในไฟล์และแท็กระบบจะไม่เปลี่ยน",
    bd: "ใช้ชื่อภายในของ BD เพื่อมอบหมายหรือเปลี่ยนผู้ดูแล เว้นว่างเพื่อล้างการมอบหมาย (ครีเอเตอร์ส่วนกลาง)",
    protection: "PROTECT เปิดการปกป้อง ส่วน UNPROTECT หรือช่องว่างยกเลิกการปกป้อง",
    note: "ใช้กับ PROTECT เท่านั้น เว้นว่างเพื่อล้างหมายเหตุเดิม",
    tags: "หนึ่งแท็กต่อช่อง แทนที่แท็กที่กำหนดเองทั้งหมด หากว่างทั้งหมดจะล้างแท็ก เลือกแท็กที่มีอยู่จากรายการ แท็กที่ไม่มีอยู่จะถูกปฏิเสธ หากต้องการแท็กใหม่ ให้สร้างในระบบก่อนแล้วดาวน์โหลดเทมเพลตใหม่ แท็กระบบไม่เปลี่ยน",
    invalidTitle: "ค่าไม่ถูกต้อง",
    actionInvalid: "เลือก PROTECT หรือ UNPROTECT จากรายการ หรือเว้นว่างเพื่อยกเลิกการปกป้อง",
    tagInvalid:
      "เลือกแท็กที่กำหนดเองที่มีอยู่จากรายการ แท็กที่ไม่มีอยู่จะถูกปฏิเสธ ให้สร้างแท็กใหม่ในระบบก่อน แล้วดาวน์โหลดเทมเพลตใหม่",
    noTags: "ยังไม่มีแท็กที่กำหนดเอง คอลัมน์นี้จึงต้องเว้นว่าง ให้สร้างแท็กในระบบก่อน แล้วดาวน์โหลดเทมเพลตใหม่",
    unknownTags: "ไม่พบแท็กที่กำหนดเอง: {{names}} ให้สร้างในระบบก่อน หรือเลือกแท็กที่มีอยู่",
    clearBd: "ล้าง BD → ครีเอเตอร์ส่วนกลาง", clearUid: "ล้าง UID ที่บันทึก", clearNote: "ล้างหมายเหตุผู้ขาย",
    unprotect: "ไม่ปกป้อง",
    replaceTags: "แท็กเป้าหมาย (ว่าง = ไม่มี)",
    unassignedEvent: "ล้างการมอบหมาย BD ของครีเอเตอร์แล้ว",
    noBd: "ไม่ได้ระบุ BD",
    summary: "มี BD {{assigned}} · ไม่มี BD {{unassigned}}",
    decision: "สร้าง {{create}} · กู้คืน {{restore}} · ไม่มี BD {{unassigned}}",
    timeout: "ชุด {{batch}} / {{total}} หมดเวลา บางแถวอาจมีผลแล้ว การลองไฟล์เดิมอีกครั้งจะใช้สถานะเป้าหมายซ้ำ",
  },
} as const;

export function creatorOverrideCopy(locale: keyof typeof copy) {
  const c = copy[locale];
  return {
    creatorOverrideHint: c.hint,
    creatorBulkUpdateHint: c.hint,
    protectionTemplateHint: c.hint,
    templateDeveloperHint: c.bd,
    templateProtectionActionHint: c.protection,
    creatorUpdateInvalidProtectionAction: c.protection,
    templateProtectionNoteHint: c.note,
    templateManualTagHint: c.tags,
    templateInvalidValueTitle: c.invalidTitle,
    templateProtectionActionInvalid: c.actionInvalid,
    templateManualTagInvalid: c.tagInvalid,
    templateNoManualTags: c.noTags,
    creatorUpdateUnknownManualTags: c.unknownTags,
    creatorOverrideClearBd: c.clearBd,
    creatorOverrideClearSellerUid: c.clearUid,
    creatorOverrideClearSellerNote: c.clearNote,
    creatorOverrideUnprotect: c.unprotect,
    creatorOverrideTags: c.replaceTags,
    protectionPreviewOnly: c.noBd,
    protectionImportUnassigned: c.noBd,
    importProtectionOnly: c.noBd,
    confirmedAssignmentSummary: c.summary,
    importDecisionSummary: c.decision,
    protectionImportBatchTimeout: c.timeout,
  };
}

export function creatorOverrideUnassignedEvent(locale: keyof typeof copy) {
  return copy[locale].unassignedEvent;
}
