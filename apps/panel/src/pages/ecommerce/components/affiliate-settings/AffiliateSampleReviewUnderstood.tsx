import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkFormStack,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../../components/design-system/index.js";
import type { OutcomeShop, SettingOutcomeScope } from "../../../../components/rules/rules-types.js";
import { formatLocalizedDateTime } from "../../../../lib/format-datetime.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { ruleSetUsesMoney, understoodCards, type UnderstoodCard } from "../../affiliate-sample-review-rule-text.js";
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
 * "How the system understood it" (ADR-143), read-only: what the rule compiler made of the sample
 * review text. The seller wrote one text, so the account setting shows one result and asks for no
 * shop: the backend compiles per shop, and the result of the first shop that follows the account
 * setting stands for all of them. The one thing that differs between following shops is the
 * currency of an amount (each shop is judged in its market's currency), so amounts are shown
 * without a currency here and a line says so. A shop's own dialog shows that shop, currency
 * included. Only ids are held here; the shop's saved texts are read from the store on each render,
 * and a change of them (the save arriving at the shop) reads the result again.
 */
export const AffiliateSampleReviewUnderstood = observer(function AffiliateSampleReviewUnderstood({
  scope,
}: {
  scope: SettingOutcomeScope;
}) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const forAccount = scope.kind === "account";
  const shop: OutcomeShop | null = scope.kind === "shop" ? scope.shop : (scope.shops[0] ?? null);
  const shopId = shop?.id ?? null;

  const storeShop = shopId ? entityStore.shops.find((candidate) => candidate.id === shopId) : undefined;
  const service = storeShop?.services?.affiliateService;
  const sampleReviewText = service?.sampleReviewInstructions ?? "";
  const replyText = service?.businessPrompt ?? "";

  const { state, gaveUp, refresh } = useAffiliateSampleReviewRuleSet(shopId, `${sampleReviewText}\u0000${replyText}`);
  const ruleSet = state.phase === "ready" || state.phase === "error" ? state.ruleSet : null;

  const cards = useMemo(() => {
    if (!ruleSet) return [];
    try {
      return understoodCards(ruleSet, t, { showCurrency: !forAccount });
    } catch (error) {
      console.error("[affiliate-rules] could not describe the sample review rules", error);
      return null;
    }
  }, [ruleSet, t, forAccount]);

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
        {forAccount && cards !== null && ruleSetUsesMoney(view) && (
          <TkText as="p" tone="muted">{t(`${STEM}.currencyNote`)}</TkText>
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
        {body()}
      </TkPanelBody>
    </TkPanel>
  );
});
