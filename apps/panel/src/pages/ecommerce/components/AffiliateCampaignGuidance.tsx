import { useId } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkDisclosure,
  TkFormGroup,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkList,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import {
  guidanceTreatmentCounts,
  guidanceTreatmentPresentation,
  guidanceUsageGroups,
  type GuidanceChecklistItemView,
  type GuidancePreviewErrorKey,
  type GuidanceTreatmentCounts,
  type GuidanceUsageCapabilities,
} from "../affiliate-campaign-guidance.js";

const KEY_PREFIX = "ecommerce.affiliateCampaign.guidance.";

/**
 * The seller's search guidance as the backend understood it (ADR-097): the
 * restatement first, because it summarizes the whole reading in one sentence,
 * then one row per requirement with how it is enforced. Shared by the wizard's
 * confirmation step and the Campaign detail so both say the same thing.
 */
export function AffiliateCampaignGuidanceChecklist({
  checklist,
  restatement,
}: {
  checklist: readonly GuidanceChecklistItemView[];
  restatement?: string | null;
}) {
  const { t } = useTranslation();
  return (
    <TkFormStack gap="sm">
      {restatement && (
        <TkAlert tone="info" title={t(`${KEY_PREFIX}restatementTitle`)}>
          {restatement}
        </TkAlert>
      )}
      {checklist.length > 0 && (
        <TkItemList divided aria-label={t(`${KEY_PREFIX}checklistTitle`)}>
          {checklist.map((item, index) => {
            const presentation = guidanceTreatmentPresentation(item.treatment);
            return (
              <TkItemListRow
                key={`${index}-${item.requirement}`}
                title={item.requirement}
                badges={
                  <TkBadge tone={presentation.tone}>
                    <span aria-hidden="true">{presentation.marker}</span>{" "}
                    {t(`${KEY_PREFIX}${presentation.labelKey}`)}
                  </TkBadge>
                }
                description={presentation.showsNote && item.note ? item.note : undefined}
              />
            );
          })}
        </TkItemList>
      )}
    </TkFormStack>
  );
}

/** "1 as requested · 1 approximate · 3 not filterable", leaving out empty treatments. */
function guidanceCountsLabel(counts: GuidanceTreatmentCounts, t: TFunction): string {
  return [
    counts.exact > 0 && t(`${KEY_PREFIX}countExact`, { count: counts.exact }),
    counts.approximate > 0 && t(`${KEY_PREFIX}countApproximate`, { count: counts.approximate }),
    counts.unsupported > 0 && t(`${KEY_PREFIX}countUnsupported`, { count: counts.unsupported }),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Target step, under the guidance input: how the guidance will run, reviewed
 * before the seller moves on, while the text can still be changed. Continue
 * interprets it on the first click; this block offers the same explicitly and
 * says when the text changed after the checklist was made.
 */
export function AffiliateCampaignGuidancePreview({
  state,
  stale,
  onRequest,
}: {
  state:
    | null
    | { status: "loading" }
    | { status: "error"; errorKey: GuidancePreviewErrorKey }
    | {
        status: "ready";
        checklist: readonly GuidanceChecklistItemView[];
        restatement?: string | null;
      };
  /** The guidance, shop or locale changed after `state` was produced. */
  stale: boolean;
  onRequest: () => void;
}) {
  const { t } = useTranslation();
  const titleId = useId();
  const loading = state?.status === "loading" && !stale;
  const actionKey = state === null ? "generateChecklist" : "refreshChecklist";
  const showAction = !loading && (state === null || stale || state.status === "error");
  const hasBody =
    state !== null &&
    (stale ||
      loading ||
      state.status === "error" ||
      (state.status === "ready" && (state.checklist.length > 0 || Boolean(state.restatement))));
  return (
    <TkPanel as="section" padding="none" aria-labelledby={titleId} aria-live="polite">
      <TkPanelHeader
        headingLevel={4}
        title={<span id={titleId}>{t(`${KEY_PREFIX}checklistTitle`)}</span>}
        description={t(
          `${KEY_PREFIX}${state === null ? "checklistPending" : "checklistDescription"}`,
        )}
        actions={
          showAction ? (
            <TkButton size="sm" variant={stale ? "primary" : "secondary"} onClick={onRequest}>
              {t(`${KEY_PREFIX}${actionKey}`)}
            </TkButton>
          ) : undefined
        }
      />
      {hasBody && (
        <TkPanelBody>
          <TkFormStack gap="sm">
            {stale && <TkAlert tone="warning">{t(`${KEY_PREFIX}checklistStale`)}</TkAlert>}
            {loading && <TkLoadingState size="inline" label={t(`${KEY_PREFIX}interpreting`)} />}
            {state?.status === "error" && !stale && (
              <TkAlert tone="danger">{t(`${KEY_PREFIX}previewError.${state.errorKey}`)}</TkAlert>
            )}
            {state?.status === "ready" && (
              <AffiliateCampaignGuidanceChecklist
                checklist={state.checklist}
                restatement={state.restatement}
              />
            )}
          </TkFormStack>
        </TkPanelBody>
      )}
    </TkPanel>
  );
}

/**
 * Campaign detail header toggle. Collapsed it still says how many requirements
 * are enforced, approximated or not filterable, so the seller sees at a glance
 * whether anything they asked for is not applied.
 */
export function AffiliateCampaignGuidanceToggle({
  open,
  checklist,
  onToggle,
}: {
  open: boolean;
  checklist: readonly GuidanceChecklistItemView[] | null;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const counts = checklist ? guidanceTreatmentCounts(checklist) : null;
  return (
    <TkButton
      type="button"
      variant="secondary"
      size="sm"
      aria-expanded={open}
      title={counts ? guidanceCountsLabel(counts, t) : undefined}
      badges={
        counts ? (
          <>
            {counts.exact > 0 && <TkBadge tone="success">✓{counts.exact}</TkBadge>}
            {counts.approximate > 0 && <TkBadge tone="warning">≈{counts.approximate}</TkBadge>}
            {counts.unsupported > 0 && <TkBadge tone="neutral">✕{counts.unsupported}</TkBadge>}
          </>
        ) : undefined
      }
      onClick={onToggle}
    >
      {t(`${KEY_PREFIX}${open ? "hideChecklist" : "viewChecklist"}`)}
    </TkButton>
  );
}

/** Campaign detail, expanded: the stored interpretation, or a note that none exists yet. */
export function AffiliateCampaignGuidanceSummary({
  loading,
  interpretation,
}: {
  loading: boolean;
  interpretation: {
    checklist: readonly GuidanceChecklistItemView[];
    restatement?: string | null;
  } | null;
}) {
  const { t } = useTranslation();
  const titleId = useId();
  return (
    <TkPanel as="section" padding="none" aria-labelledby={titleId}>
      <TkPanelHeader
        headingLevel={4}
        title={<span id={titleId}>{t(`${KEY_PREFIX}checklistTitle`)}</span>}
        actions={
          interpretation ? (
            <TkBadge tone="neutral">
              {guidanceCountsLabel(guidanceTreatmentCounts(interpretation.checklist), t)}
            </TkBadge>
          ) : undefined
        }
      />
      <TkPanelBody>
        {interpretation ? (
          <AffiliateCampaignGuidanceChecklist
            checklist={interpretation.checklist}
            restatement={interpretation.restatement}
          />
        ) : loading ? (
          <TkLoadingState size="inline" label={t(`${KEY_PREFIX}interpreting`)} />
        ) : (
          <TkText as="p" tone="secondary" size="supporting">
            {t(`${KEY_PREFIX}notInterpreted`)}
          </TkText>
        )}
      </TkPanelBody>
    </TkPanel>
  );
}

/** Plain-language guide under the guidance textarea: what can be filtered, approximated, or not. */
export function AffiliateCampaignGuidanceUsage({
  capabilities,
  marketplaceLabel,
}: {
  capabilities: GuidanceUsageCapabilities | null | undefined;
  marketplaceLabel: (value: string) => string;
}) {
  const { t } = useTranslation();
  const groups = guidanceUsageGroups(capabilities);
  const renderItem = (key: string) => (
    <li key={key}>
      {t(`${KEY_PREFIX}${key}`, {
        labels: groups.categoryPros.map(marketplaceLabel).join(", "),
      })}
    </li>
  );
  return (
    <TkDisclosure label={t(`${KEY_PREFIX}usageToggle`)}>
      <TkFormGroup
        divider={false}
        title={
          <>
            <span aria-hidden="true">✓</span> {t(`${KEY_PREFIX}usageExactTitle`)}
          </>
        }
      >
        <TkList>{groups.exact.map((item) => renderItem(item.key))}</TkList>
      </TkFormGroup>
      <TkFormGroup
        title={
          <>
            <span aria-hidden="true">≈</span> {t(`${KEY_PREFIX}usageApproximateTitle`)}
          </>
        }
      >
        <TkList>{groups.approximate.map((item) => renderItem(item.key))}</TkList>
      </TkFormGroup>
      <TkFormGroup
        title={
          <>
            <span aria-hidden="true">✕</span> {t(`${KEY_PREFIX}usageUnsupportedTitle`)}
          </>
        }
      >
        <TkList>{groups.unsupported.map((item) => renderItem(item.key))}</TkList>
      </TkFormGroup>
    </TkDisclosure>
  );
}
