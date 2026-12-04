/** The tabs of the Affiliate creators page: creators, the protected list, platform collaborations. */
export const AFFILIATE_CREATORS_PAGE_TABS = ["creators", "protections", "platform"] as const;

export type AffiliateCreatorsPageTab = (typeof AFFILIATE_CREATORS_PAGE_TABS)[number];

/**
 * The tabs a viewer sees. Creators is always there; the protected list belongs to full Affiliate
 * control (the people who manage creators), and platform collaborations to whoever may open the
 * collaboration surface (a staff profile without VIEW may not).
 */
export function visibleAffiliateCreatorsTabs({
  canManageCreators,
  canSeePlatformCollaborations,
}: {
  canManageCreators: boolean;
  canSeePlatformCollaborations: boolean;
}): readonly AffiliateCreatorsPageTab[] {
  return AFFILIATE_CREATORS_PAGE_TABS.filter((tab) =>
    tab === "protections"
      ? canManageCreators
      : tab === "platform"
        ? canSeePlatformCollaborations
        : true,
  );
}

/**
 * The tab to show for the one the address names. A link to a tab the viewer may not see means
 * nothing to them, so it opens the creators tab instead.
 */
export function resolveAffiliateCreatorsTab(
  requested: AffiliateCreatorsPageTab,
  visible: readonly AffiliateCreatorsPageTab[],
): AffiliateCreatorsPageTab {
  return visible.includes(requested) ? requested : "creators";
}
