import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkItemList,
  TkItemListRow,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkProgress,
  TkText,
} from "../../../components/design-system/index.js";
import {
  currentPatch,
  describeDraftFieldValue,
  describeDraftLimits,
  describeDraftQuota,
  draftCheckHeadline,
  draftFieldLabel,
  draftSellerKindLabel,
  parseDraftSuggestions,
  patchHolds,
  suggestionPatch,
  usableTimeZone,
  type DraftAdoption,
  type DraftCheckFields,
  type DraftSuggestion,
} from "../affiliate-campaign-draft-check.js";
import type { DraftCheckPhase } from "../hooks/useAffiliateCampaignDraftCheck.js";
import "./AffiliateCampaignDraftCheck.css";

const KEY = "ecommerce.affiliateCampaign.quota.draftCheck";
const QUOTA_KEY = "ecommerce.affiliateCampaign.quota";

/**
 * The AI check on the wizard's last step (ADR-162 §3, §3a): what kind of seller this looks like,
 * what works against the draft, changes the seller can adopt into the form with one tap, and advice
 * with a place to go. It only advises: launching or saving is never held back by it, whether it is
 * still loading, failed or has findings.
 */
export function AffiliateCampaignDraftCheck({
  editing,
  phase,
  analysis,
  adoptions,
  fields,
  creatorList,
  timeZone,
  canAdoptStrategy,
  onAdopt,
  onUndo,
  onRetry,
  onEditRequirements,
  onEditStrategy,
}: {
  /** Saving a stored Campaign rather than launching a new one. */
  editing: boolean;
  phase: DraftCheckPhase;
  analysis: GQL.AffiliateCampaignDraftAnalysis | null;
  adoptions: readonly DraftAdoption[];
  /** The form as it is now: a suggestion reads "from → to" against it. */
  fields: DraftCheckFields;
  creatorList: boolean;
  /** The shop's IANA time zone; the quota's reset moment is shown only when it is usable. */
  timeZone: string | null;
  /** Whether adopting this strategy is a plain form change here (offered, and AI ready if it is AI). */
  canAdoptStrategy: (strategy: GQL.AffiliateCampaignSelectionStrategy) => boolean;
  onAdopt: (suggestion: DraftSuggestion) => void;
  onUndo: (field: GQL.AffiliateCampaignDraftSuggestionField) => void;
  onRetry: () => void;
  /** Goes to the step with 搜索方向说明 and focuses it. */
  onEditRequirements: () => void;
  /** Goes to the step where 达人筛选方式 is chosen. */
  onEditStrategy: () => void;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const mode = editing ? "Edit" : "Create";

  if (phase === "idle") return null;

  const headline = analysis ? draftCheckHeadline(analysis, t) : null;
  return (
    <TkPanel as="section" padding="none" data-testid="campaign-draft-check">
      <TkPanelHeader
        headingLevel={3}
        title={t(`${KEY}.title${mode}`)}
        actions={headline ? <TkBadge tone={headline.tone}>{headline.text}</TkBadge> : undefined}
      />
      <TkPanelBody>
        {phase === "loading" && <TkLoadingState size="inline" label={t(`${KEY}.loading`)} />}
        {phase === "failed" && (
          <TkAlert
            tone="warning"
            data-testid="campaign-draft-check-failed"
            actions={
              <TkButton variant="secondary" size="sm" onClick={onRetry}>
                {t(`${KEY}.retry`)}
              </TkButton>
            }
          >
            {t(`${KEY}.failed${mode}`)}
          </TkAlert>
        )}
        {phase === "ready" && analysis && (
          <DraftCheckResult
            mode={mode}
            analysis={analysis}
            adoptions={adoptions}
            fields={fields}
            creatorList={creatorList}
            editing={editing}
            timeZone={usableTimeZone(timeZone)}
            locale={locale}
            canAdoptStrategy={canAdoptStrategy}
            onAdopt={onAdopt}
            onUndo={onUndo}
            onEditRequirements={onEditRequirements}
            onEditStrategy={onEditStrategy}
          />
        )}
      </TkPanelBody>
    </TkPanel>
  );
}

function DraftCheckResult({
  mode,
  analysis,
  adoptions,
  fields,
  creatorList,
  editing,
  timeZone,
  locale,
  canAdoptStrategy,
  onAdopt,
  onUndo,
  onEditRequirements,
  onEditStrategy,
}: {
  mode: "Edit" | "Create";
  analysis: GQL.AffiliateCampaignDraftAnalysis;
  adoptions: readonly DraftAdoption[];
  fields: DraftCheckFields;
  creatorList: boolean;
  editing: boolean;
  timeZone: string | null;
  locale: string;
  canAdoptStrategy: (strategy: GQL.AffiliateCampaignSelectionStrategy) => boolean;
  onAdopt: (suggestion: DraftSuggestion) => void;
  onUndo: (field: GQL.AffiliateCampaignDraftSuggestionField) => void;
  onEditRequirements: () => void;
  onEditStrategy: () => void;
}) {
  const { t } = useTranslation();
  const kindLabel = draftSellerKindLabel(analysis.sellerKind, t);
  const suggestions = parseDraftSuggestions(analysis.suggestions, { editing, creatorList });
  const quota = describeDraftQuota(analysis.quota, { t, locale, timeZone });
  const limits = describeDraftLimits(analysis, { t, locale });
  const adoptionFor = (field: GQL.AffiliateCampaignDraftSuggestionField) =>
    adoptions.find((adoption) => adoption.field === field) ?? null;
  // A suggestion the form already holds (and the seller did not adopt) has nothing left to offer.
  const offered = suggestions.filter(
    (suggestion) =>
      adoptionFor(suggestion.field) !== null || !patchHolds(fields, suggestionPatch(suggestion)),
  );

  return (
    <div className="affiliate-campaign-draft-check">
      <div className="affiliate-campaign-draft-check-main">
        {analysis.sellerKindSummary && (
          <div className="affiliate-campaign-draft-check-kind" data-testid="campaign-draft-kind">
            {kindLabel && <TkBadge tone="info">{kindLabel}</TkBadge>}
            <TkText as="p">{analysis.sellerKindSummary}</TkText>
          </div>
        )}
        {analysis.findings.length > 0 && (
          <TkItemList data-testid="campaign-draft-findings">
            {analysis.findings.map((finding) => (
              <TkItemListRow
                key={finding.title}
                title={finding.title}
                description={
                  <TkText as="p" size="supporting" tone="secondary">
                    {finding.detail}
                  </TkText>
                }
              />
            ))}
          </TkItemList>
        )}
        {offered.length > 0 && (
          <section
            className="affiliate-campaign-draft-check-section"
            data-testid="campaign-draft-suggestions"
          >
            <TkText as="p" strong>
              {t(`${KEY}.suggestionsTitle`)}
            </TkText>
            <TkItemList>
              {offered.map((suggestion) => {
                const adoption = adoptionFor(suggestion.field);
                // Only a strategy can be unadoptable (AI mode before the shop is ready): it is then
                // text with a jump to where the strategy is chosen.
                const adoptable =
                  suggestion.field !==
                    GQL.AffiliateCampaignDraftSuggestionField.SelectionStrategy ||
                  canAdoptStrategy(suggestion.value);
                return (
                  <TkItemListRow
                    key={suggestion.field}
                    data-testid="campaign-draft-suggestion"
                    data-field={suggestion.field}
                    title={draftFieldLabel(suggestion.field, t)}
                    badges={
                      adoption ? (
                        <TkBadge tone="success">{t(`${KEY}.adopted${mode}`)}</TkBadge>
                      ) : undefined
                    }
                    description={
                      <div className="affiliate-campaign-draft-check-change">
                        <TkText as="p" strong>
                          {describeDraftFieldValue(
                            adoption ? adoption.previous : currentPatch(suggestion.field, fields),
                            t,
                            locale,
                          )}
                          {" → "}
                          {describeDraftFieldValue(suggestionPatch(suggestion), t, locale)}
                        </TkText>
                        <TkText as="p" size="supporting" tone="secondary">
                          {suggestion.reason}
                        </TkText>
                      </div>
                    }
                    action={
                      adoption ? (
                        <TkButton
                          variant="ghost"
                          size="sm"
                          data-testid="campaign-draft-undo"
                          onClick={() => onUndo(suggestion.field)}
                        >
                          {t(`${KEY}.undo`)}
                        </TkButton>
                      ) : adoptable ? (
                        <TkButton
                          variant="secondary"
                          size="sm"
                          data-testid="campaign-draft-adopt"
                          onClick={() => onAdopt(suggestion)}
                        >
                          {t(`${KEY}.adopt`)}
                        </TkButton>
                      ) : (
                        <TkButton
                          variant="secondary"
                          size="sm"
                          data-testid="campaign-draft-go-strategy"
                          onClick={onEditStrategy}
                        >
                          {t(`${KEY}.goToStrategy`)}
                        </TkButton>
                      )
                    }
                  />
                );
              })}
            </TkItemList>
          </section>
        )}
        {analysis.advice.length > 0 && (
          <section
            className="affiliate-campaign-draft-check-section"
            data-testid="campaign-draft-advice"
          >
            <TkText as="p" strong>
              {t(`${KEY}.adviceTitle`)}
            </TkText>
            <TkItemList>
              {analysis.advice.map((advice) => (
                <TkItemListRow
                  key={`${advice.destination}:${advice.text}`}
                  data-testid="campaign-draft-advice-item"
                  title={
                    <TkText as="p" tone="secondary">
                      {advice.text}
                    </TkText>
                  }
                  action={
                    advice.destination ===
                      GQL.AffiliateCampaignDraftAdviceDestination.CreatorRequirements &&
                    !creatorList ? (
                      <TkButton
                        variant="secondary"
                        size="sm"
                        data-testid="campaign-draft-go-requirements"
                        onClick={onEditRequirements}
                      >
                        {t(`${KEY}.goToRequirements`)}
                      </TkButton>
                    ) : undefined
                  }
                />
              ))}
            </TkItemList>
          </section>
        )}
        <TkText as="p" size="supporting" tone="muted">
          {t(`${KEY}.note${mode}`)}
        </TkText>
      </div>
      <aside className="affiliate-campaign-draft-check-quota" data-testid="campaign-draft-quota">
        {quota && (
          <TkPanel variant="subtle" padding="md">
            <div className="affiliate-campaign-draft-check-quota-body">
              <div>
                <TkText as="p" strong>
                  {quota.title}
                </TkText>
                {quota.subtitle && (
                  <TkText as="p" size="supporting" tone="muted">
                    {quota.subtitle}
                  </TkText>
                )}
              </div>
              {quota.oneOff?.used != null && (
                <TkProgress
                  label={quota.title}
                  hideLabel
                  value={
                    quota.oneOff.limit !== null && quota.oneOff.limit > 0 ? quota.oneOff.used : 0
                  }
                  max={
                    quota.oneOff.limit !== null && quota.oneOff.limit > 0 ? quota.oneOff.limit : 1
                  }
                  valueText={quota.oneOff.valueText ?? undefined}
                  tone={
                    quota.oneOff.limit === null
                      ? "neutral"
                      : quota.oneOff.used >= quota.oneOff.limit
                        ? "warning"
                        : "accent"
                  }
                />
              )}
              {quota.groups.map((group) => (
                <div
                  key={group.key}
                  className="affiliate-campaign-draft-check-group"
                  data-testid="campaign-draft-quota-group"
                >
                  <TkProgress
                    label={group.label}
                    value={group.value}
                    max={group.max}
                    valueText={group.valueText}
                    tone={group.tone}
                    size="sm"
                  />
                  <TkCluster>
                    {group.exhausted ? (
                      <TkBadge tone="warning">{group.note}</TkBadge>
                    ) : (
                      <TkText tone="muted" size="supporting">
                        {group.note}
                      </TkText>
                    )}
                    {group.targeted && (
                      <TkBadge tone="info">{t(`${QUOTA_KEY}.card.targeted`)}</TkBadge>
                    )}
                  </TkCluster>
                </div>
              ))}
            </div>
          </TkPanel>
        )}
        <div className="affiliate-campaign-draft-check-limits" data-testid="campaign-draft-limits">
          {limits.map((line) => (
            <TkText key={line} as="p" size="supporting" tone="secondary">
              {line}
            </TkText>
          ))}
        </div>
      </aside>
    </div>
  );
}
