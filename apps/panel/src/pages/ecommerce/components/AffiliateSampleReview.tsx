import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkInset,
  TkPrivate,
  TkText,
  TkTooltip,
  tkTextClass,
} from "../../../components/design-system/index.js";
import { formatAffiliateActor } from "../../../lib/affiliate-actor.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import "./AffiliateSampleReview.css";

/** Shared identity: an operator alias never replaces the platform shop name. */
export const AffiliateSampleShopIdentity = observer(function AffiliateSampleShopIdentity({
  shopId,
}: {
  shopId?: string | null;
}) {
  const { t } = useTranslation();
  const store = useEntityStore();
  const shop = store.shops.find((candidate) => candidate.id === shopId);
  const alias = shop?.alias?.trim();
  const name = shop?.shopName?.trim();
  return (
    <div className="affiliate-sample-shop-identity">
      <TkText tone="secondary" size="body" breakAnywhere>
        {t("ecommerce.affiliateWorkspace.workbench.colShop")}
      </TkText>
      {alias ? (
        <TkText strong size="body" breakAnywhere>
          {alias}
        </TkText>
      ) : null}
      {name ? (
        <TkPrivate
          className={`${tkTextClass({ tone: "secondary", size: "body", breakAnywhere: true })} affiliate-sample-shop-name`}
          sensitive
          title={name}
        >
          {name}
        </TkPrivate>
      ) : null}
      {!alias && !name ? (
        <TkText tone="secondary" size="body" breakAnywhere>
          {shopId || "—"}
        </TkText>
      ) : null}
    </div>
  );
});

export function AffiliateSampleIgnoreButton({
  disabled,
  onClick,
}: {
  disabled?: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  return (
    <TkTooltip
      label={t("ecommerce.affiliateWorkspace.workbench.reviewDescriptions.SOFT_REJECT")}
      trigger={(props) => (
        <TkButton {...props} variant="secondary" disabled={disabled} onClick={onClick}>
          {t("ecommerce.affiliateWorkspace.workbench.softReject")}
        </TkButton>
      )}
    />
  );
}

/** TikTok's status for a Sample Application the seller rejected (or that was cancelled by rejection). */
const PLATFORM_REJECTED_STATUS = "REJECT_CANCELLED";

/**
 * "Rejected" for a Sample Application TikTok reports as rejected, else null.
 *
 * Our own work status folds a rejection into CANCELLED, which reads as if the
 * Creator withdrew; the platform status is what says the seller said no. Every
 * surface that labels a Sample's state asks here first so they cannot disagree.
 */
export function sampleRejectedStatusLabel(
  sampleApplication: Pick<GQL.SampleApplicationRecord, "platformStatus">,
  t: TFunction,
): string | null {
  return isSampleRejectedByPlatform(sampleApplication)
    ? t("ecommerce.affiliateWorkspace.workbench.sampleStatusRejected")
    : null;
}

export function isSampleRejectedByPlatform(
  sampleApplication: Pick<GQL.SampleApplicationRecord, "platformStatus">,
): boolean {
  return sampleApplication.platformStatus === PLATFORM_REJECTED_STATUS;
}

/**
 * The one status label every surface shows for a Sample Application, so the same
 * application never reads differently from page to page. In priority order: the
 * seller ignored it, TikTok reports it rejected, otherwise our own work status.
 */
export function affiliateSampleStatusLabel(
  sampleApplication: Pick<
    GQL.SampleApplicationRecord,
    "platformStatus" | "reviewDisposition" | "sampleWorkStatus"
  >,
  t: TFunction,
): string {
  if (sampleApplication.reviewDisposition === GQL.AffiliateSampleReviewDisposition.SoftRejected) {
    return t("ecommerce.affiliateWorkspace.workbench.sampleStatusIgnored");
  }
  const rejected = sampleRejectedStatusLabel(sampleApplication, t);
  if (rejected) return rejected;
  return t(
    `ecommerce.affiliateWorkspace.sampleWorkStatusLabels.${sampleApplication.sampleWorkStatus}`,
    {
      defaultValue: humanizeEnum(sampleApplication.sampleWorkStatus),
    },
  );
}

function humanizeEnum(value: string): string {
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * The origin marker of a Sample Application, placed immediately before the
 * status text; renders nothing for an ordinary seller-reviewed Sample.
 * - "Service provider": a service provider / MCN owns it on TikTok; hovering
 *   shows who manages it. The partner name stays for the record's whole life.
 * - "Refundable sample": the Creator bought it and the seller refunds later, so
 *   there is no review and TikTok lists it on its own seller-center tab, not
 *   among free samples. Inferred by the backend and sticky.
 * - "Campaign" / "Target invitation": the application came through a Campaign's
 *   or the seller's own target collaboration (ADR-114); hovering names it.
 * A partner wins, then a refundable sample, then the target source.
 */
export function AffiliateSampleOriginBadge({
  sampleApplication,
}: {
  sampleApplication: Pick<GQL.SampleApplicationRecord, "partnerName" | "sampleType"> &
    Partial<Pick<GQL.SampleApplicationRecord, "sourceCollaboration">>;
}) {
  const { t } = useTranslation();
  const partner = sampleApplication.partnerName?.trim();
  if (partner) {
    return (
      <TkBadge
        tone="info"
        title={t("ecommerce.affiliateWorkspace.sampleApplication.managedByPartner", { partner })}
      >
        {t("ecommerce.affiliateWorkspace.sampleApplication.partnerBadge")}
      </TkBadge>
    );
  }
  if (sampleApplication.sampleType === GQL.AffiliateSampleApplicationType.RefundableSample) {
    return (
      <TkBadge
        tone="info"
        title={t("ecommerce.affiliateWorkspace.sampleApplication.refundableSampleHint")}
      >
        {t("ecommerce.affiliateWorkspace.sampleApplication.refundableSampleBadge")}
      </TkBadge>
    );
  }
  const source = sampleApplication.sourceCollaboration;
  if (source?.type === GQL.AffiliateCollaborationType.Target) {
    return (
      <TkBadge tone="info" title={affiliateSampleSourceLabel(source, t) ?? undefined}>
        {t(
          source.campaignId
            ? "ecommerce.affiliateWorkspace.sampleSource.campaignBadge"
            : "ecommerce.affiliateWorkspace.sampleSource.targetBadge",
        )}
      </TkBadge>
    );
  }
  return null;
}

/**
 * The target collaboration a Sample Application came through (ADR-114), as one
 * readable line: a Campaign invitation names the Campaign, a seller's own
 * target invitation names the collaboration. Absent link → null; "no link" is
 * never shown as self-initiated, because open collaborations cannot be ruled out.
 */
export function affiliateSampleSourceLabel(
  source: GQL.SampleApplicationRecord["sourceCollaboration"],
  t: TFunction,
): string | null {
  if (source?.type !== GQL.AffiliateCollaborationType.Target) return null;
  if (source.campaignId) {
    return t("ecommerce.affiliateWorkspace.sampleSource.campaign", {
      name: source.campaignName?.trim() || source.campaignId,
    });
  }
  return t("ecommerce.affiliateWorkspace.sampleSource.target", {
    name: source.name?.trim() || source.platformCollaborationId,
  });
}

type SampleReviewResultRecord = Pick<
  GQL.SampleApplicationRecord,
  | "merchantReviewDecidedAt"
  | "merchantReviewActorType"
  | "merchantReviewActor"
  | "merchantReviewRejectReason"
  | "merchantReviewRejectReasonExplanation"
  | "merchantReviewByShopRules"
>;

/**
 * The outcome of a Sample Application's review, as lines of one block: who
 * reviewed it and when, and why it was rejected. The resolved actor names the
 * person (or Agent); a record that carries only the coarse actor type keeps
 * the generic Agent / Staff label. A review the shop's rules made shows one
 * general reason rather than the Provider reason code it sent.
 *
 * Renders nothing when there is nothing to say.
 */
export function SampleReviewResult({
  sampleApplication,
}: {
  sampleApplication: SampleReviewResultRecord;
}) {
  const { t, i18n } = useTranslation();
  const decidedAt = sampleApplication.merchantReviewDecidedAt;
  const rejectReason = sampleApplication.merchantReviewRejectReason;
  const prefix = "ecommerce.affiliateWorkspace.sampleReviewResult";
  const reasonText = sampleApplication.merchantReviewByShopRules
    ? t(`${prefix}.shopRulesReason`)
    : rejectReason
      ? [
          t(`ecommerce.affiliateWorkspace.rejectReasons.${rejectReason}`, {
            defaultValue: rejectReason,
          }),
          sampleApplication.merchantReviewRejectReasonExplanation?.trim(),
        ]
          .filter(Boolean)
          .join(" · ")
      : null;
  if (!decidedAt && !reasonText) return null;

  const actor = sampleApplication.merchantReviewActor
    ? formatAffiliateActor(sampleApplication.merchantReviewActor, t)
    : t(
        sampleApplication.merchantReviewActorType === GQL.AffiliateLifecycleActorType.Agent
          ? "ecommerce.affiliateWorkspace.workbench.reviewActorAgent"
          : "ecommerce.affiliateWorkspace.workbench.reviewActorHuman",
      );

  return (
    <TkInset
      as="section"
      padding="sm"
      className="affiliate-sample-review-result"
      aria-label={t(`${prefix}.label`)}
    >
      {decidedAt ? (
        <TkText
          as="p"
          size="supporting"
          breakAnywhere
          className="affiliate-sample-review-result-line affiliate-sample-review-result-reviewer"
        >
          {t("ecommerce.affiliateWorkspace.actor.reviewer", { actor })}
          <TkText tone="muted" aria-hidden="true">
            ·
          </TkText>
          <TkText as="time" tone="muted" dateTime={decidedAt}>
            {formatLocalizedDateTime(decidedAt, i18n.language)}
          </TkText>
        </TkText>
      ) : null}
      {reasonText ? (
        <TkText
          as="p"
          size="supporting"
          breakAnywhere
          className="affiliate-sample-review-result-line"
        >
          {t(`${prefix}.rejectReason`, { reason: reasonText })}
        </TkText>
      ) : null}
    </TkInset>
  );
}
