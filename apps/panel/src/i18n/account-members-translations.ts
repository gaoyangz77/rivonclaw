import type { SupportedLanguageCode } from "./languages.js";

/**
 * The account page "Members & permissions" (`/account/members`): where an account owner adds
 * sub-accounts and decides what each role can see and do. A member who opens its address sees the
 * owner-only notice instead of an empty page.
 */
function copy(
  nav: string,
  description: string,
  ownerOnlyTitle: string,
  ownerOnlyDescription: string,
) {
  return {
    nav: { members: nav },
    accountMembers: { title: nav, description, ownerOnlyTitle, ownerOnlyDescription },
  };
}

export const ACCOUNT_MEMBERS_TRANSLATIONS = {
  en: copy(
    "Members & permissions",
    "Add sub-accounts for your colleagues and decide what each of them can see and do.",
    "Only the account owner can manage members",
    "Ask the owner of this account to add sub-accounts or change what each role can do.",
  ),
  zh: copy(
    "成员与权限",
    "添加同事的子账号，决定每个人能看到和操作什么。",
    "只有主账号可以管理成员",
    "如需添加子账号或调整角色权限，请联系主账号。",
  ),
  de: copy(
    "Mitglieder & Berechtigungen",
    "Legen Sie Unterkonten für Ihre Kollegen an und bestimmen Sie, was jeder sehen und tun darf.",
    "Nur der Kontoinhaber kann Mitglieder verwalten",
    "Bitten Sie den Inhaber dieses Kontos, Unterkonten hinzuzufügen oder die Rechte der Rollen zu ändern.",
  ),
  es: copy(
    "Miembros y permisos",
    "Añade subcuentas para tus compañeros y decide qué puede ver y hacer cada uno.",
    "Solo el propietario de la cuenta puede gestionar los miembros",
    "Pide al propietario de esta cuenta que añada subcuentas o cambie lo que puede hacer cada rol.",
  ),
  fr: copy(
    "Membres et autorisations",
    "Ajoutez des sous-comptes pour vos collègues et décidez ce que chacun peut voir et faire.",
    "Seul le propriétaire du compte peut gérer les membres",
    "Demandez au propriétaire de ce compte d'ajouter des sous-comptes ou de modifier ce que chaque rôle peut faire.",
  ),
  id: copy(
    "Anggota & izin",
    "Tambahkan sub-akun untuk rekan kerja Anda dan tentukan apa yang boleh dilihat dan dilakukan masing-masing.",
    "Hanya pemilik akun yang dapat mengelola anggota",
    "Minta pemilik akun ini untuk menambahkan sub-akun atau mengubah apa yang boleh dilakukan setiap peran.",
  ),
  it: copy(
    "Membri e autorizzazioni",
    "Aggiungi sotto-account per i tuoi colleghi e decidi cosa può vedere e fare ciascuno.",
    "Solo il proprietario dell'account può gestire i membri",
    "Chiedi al proprietario di questo account di aggiungere sotto-account o di cambiare ciò che ogni ruolo può fare.",
  ),
  th: copy(
    "สมาชิกและสิทธิ์",
    "เพิ่มบัญชีย่อยให้เพื่อนร่วมงาน และกำหนดว่าแต่ละคนดูและทำอะไรได้บ้าง",
    "เฉพาะเจ้าของบัญชีเท่านั้นที่จัดการสมาชิกได้",
    "โปรดขอให้เจ้าของบัญชีนี้เพิ่มบัญชีย่อยหรือเปลี่ยนสิ่งที่แต่ละบทบาททำได้",
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof copy>>;
