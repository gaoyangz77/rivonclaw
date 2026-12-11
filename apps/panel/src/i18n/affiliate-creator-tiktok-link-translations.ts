/**
 * Wording for the button in the creator detail header that opens the creator's TikTok profile in a
 * new browser tab. Merged into every locale in locales/shared-overlays.ts.
 */
const profileLink = (openCreatorTikTokProfile: string) => ({
  ecommerce: { affiliateWorkspace: { openCreatorTikTokProfile } },
});

export const AFFILIATE_CREATOR_TIKTOK_LINK_TRANSLATIONS = {
  en: profileLink("Open TikTok profile"),
  zh: profileLink("在 TikTok 打开达人主页"),
  de: profileLink("TikTok-Profil öffnen"),
  es: profileLink("Abrir perfil de TikTok"),
  fr: profileLink("Ouvrir le profil TikTok"),
  id: profileLink("Buka profil TikTok"),
  it: profileLink("Apri profilo TikTok"),
  th: profileLink("เปิดโปรไฟล์ TikTok"),
} as const;
