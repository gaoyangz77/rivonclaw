import { useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkFormStack,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../../components/design-system/index.js";
import type { OutcomeShop, SettingOutcomeScope } from "../../../../components/rules/rules-types.js";
import { shopSelectSearchTerms } from "../../../../lib/shop-display.js";
import { formatLocalizedDateTime } from "../../../../lib/format-datetime.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { understoodCards, type UnderstoodCard } from "../../affiliate-sample-review-rule-text.js";
import { useAffiliateSampleReviewRuleSet } from "../../hooks/useAffiliateSampleReviewRuleSet.js";

const STEM = "shopSettings.groups.affiliateSampleReviewInstructions.understood";

function Card({ card }: { card: UnderstoodCard }) {
  return (
    <TkAlert tone={card.tone} title={card.title}>
      <TkText as="p" tone="secondary">
        {card.badge}
      </TkText>
      {card.bodies.length === 1 ? (
        <p>{card.bodies[0]}</p>
      ) : (
        <ul>
          {card.bodies.map((body) => (
            <li key={body}>{body}</li>
          ))}
        </ul>
      )}
    </TkAlert>
  );
}

/**
 * "How the system understood it" (ADR-143), read-only: what the rule compiler made of one shop's
 * sample review text. For the account setting it shows the shop the seller picks among the shops
 * that follow it; in a shop's own dialog it shows that shop. Only ids are held here; the shop's
 * saved texts are read from the store on each render, and a change of them (the save arriving at
 * the shop) reads the result again.
 */
export const AffiliateSampleReviewUnderstood = observer(function AffiliateSampleReviewUnderstood({
  scope,
}: {
  scope: SettingOutcomeScope;
}) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const [pickedShopId, setPickedShopId] = useState<string | null>(null);

  const shops: readonly OutcomeShop[] = scope.kind === "account" ? scope.shops : [scope.shop];
  const shop = scope.kind === "shop" ? scope.shop : (shops.find((candidate) => candidate.id === pickedShopId) ?? shops[0] ?? null);
  const shopId = shop?.id ?? null;

  const storeShop = shopId ? entityStore.shops.find((candidate) => candidate.id === shopId) : undefined;
  const service = storeShop?.services?.affiliateService;
  const sampleReviewText = service?.sampleReviewInstructions ?? "";
  const replyText = service?.businessPrompt ?? "";
  const searchTermsById = new Map(
    entityStore.shops.map((candidate) => [candidate.id, shopSelectSearchTerms(candidate, candidate.id)] as const),
  );

  const { state, gaveUp, refresh } = useAffiliateSampleReviewRuleSet(shopId, `${sampleReviewText}\u0000${replyText}`);
  const ruleSet = state.phase === "ready" || state.phase === "error" ? state.ruleSet : null;

  const cards = useMemo(() => {
    if (!ruleSet) return [];
    try {
      return understoodCards(ruleSet, t);
    } catch (error) {
      console.error("[affiliate-rules] could not describe the sample review rules", error);
      return null;
    }
  }, [ruleSet, t]);

  const updatedAt = ruleSet?.compiledAt
    ? t(`${STEM}.updatedAt`, { time: formatLocalizedDateTime(ruleSet.compiledAt, i18n.language) })
    : undefined;

  function body() {
    if (shop === null) return <TkText as="p" tone="muted">{t(`${STEM}.noFollowingShops`)}</TkText>;
    if (state.phase === "idle" || state.phase === "loading") {
      return <TkLoadingState label={t(`${STEM}.loading`)} size="inline" />;
    }
    if (state.phase === "error") {
      return (
        <TkAlert
          tone="danger"
          actions={
            <TkButton size="sm" onClick={refresh}>
              {t("shopSettings.retry")}
            </TkButton>
          }
        >
          {t(`${STEM}.loadFailed`)}
        </TkAlert>
      );
    }
    const view = state.ruleSet;
    // Rules while no text of the shop's own exists come from the text written before the split.
    const fromReplyText = sampleReviewText.trim() === "" && cards !== null && cards.length > 0;
    return (
      <TkFormStack gap="sm">
        {view.status === null && <TkText as="p" tone="muted">{t(`${STEM}.neverCompiled`)}</TkText>}
        {!view.upToDate && view.status !== null && view.failureCode == null && (
          <TkAlert tone="info">{t(`${STEM}.updating`)}</TkAlert>
        )}
        {view.failureCode != null && <TkAlert tone="warning">{t(`${STEM}.failed`)}</TkAlert>}
        {gaveUp && !view.upToDate && <TkAlert tone="info">{t(`${STEM}.stillUpdating`)}</TkAlert>}
        {fromReplyText && <TkAlert tone="info">{t(`${STEM}.rulesFromReplyText`)}</TkAlert>}
        {cards === null ? (
          <TkAlert tone="danger">{t(`${STEM}.loadFailed`)}</TkAlert>
        ) : (
          cards.map((card) => <Card key={card.key} card={card} />)
        )}
        {view.status !== null && view.rules.length === 0 && (
          <TkText as="p" tone="muted">{t(`${STEM}.noRules`)}</TkText>
        )}
        {view.status !== null && <TkText as="p" tone="muted">{t(`${STEM}.footnote`)}</TkText>}
      </TkFormStack>
    );
  }

  return (
    <TkPanel variant="subtle" padding="none" data-testid="affiliate-sample-review-understood">
      <TkPanelHeader
        title={t(`${STEM}.title`)}
        description={updatedAt}
        actions={
          shop !== null && (
            <TkButton size="sm" onClick={refresh}>
              {t(`${STEM}.refresh`)}
            </TkButton>
          )
        }
      />
      <TkPanelBody>
        <TkFormStack gap="sm">
          {scope.kind === "account" && shops.length > 0 && (
            <TkChoiceSelect
              label={t(`${STEM}.shopLabel`)}
              hint={t(`${STEM}.shopHint`)}
              value={shopId ?? ""}
              onChange={setPickedShopId}
              searchable={shops.length > 8}
              searchPlaceholder={t("shopSettings.exceptions.search")}
              options={shops.map((candidate) => ({
                value: candidate.id,
                label: candidate.label,
                sensitive: candidate.labelSensitive,
                searchTerms: searchTermsById.get(candidate.id),
              }))}
            />
          )}
          {body()}
        </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
});
