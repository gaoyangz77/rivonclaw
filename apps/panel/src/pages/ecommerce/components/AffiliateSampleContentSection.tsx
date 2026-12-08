import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronUp, Video } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkMediaGrid,
  TkMediaTile,
  TkText,
} from "../../../components/design-system/index.js";
import { AFFILIATE_RELATIONSHIP_CONTENTS_QUERY } from "../../../api/shops-queries.js";
import {
  SAMPLE_CONTENT_PAGE_SIZE,
  mergeContentPages,
  sampleHasShipped,
} from "../affiliate-sample-content.js";
import { useAffiliateLoadedQuery } from "../hooks/useAffiliateLoadedQuery.js";
import { AffiliateContentTile } from "./AffiliateContentTile.js";
import "./AffiliateSampleContent.css";

type SampleContentFacts = Pick<
  GQL.SampleApplicationRecord,
  | "id"
  | "observedContentCount"
  | "sampleWorkStatus"
  | "shippedAt"
  | "deliveredAt"
  | "trackingNumber"
  | "order"
>;

/**
 * What the creator posted for one sample: a strip of the newest few, then "view all", which unfolds
 * the full list in place (and "show less" folds it). Only React UI state lives here (the folded flag);
 * the previews come from the samples page and the full list is a plain GraphQL page read on demand.
 * After shipment with no posts yet it says so; before shipment nothing is shown.
 */
export function AffiliateSampleContentSection({
  sample,
  creatorRelationshipId,
  previews,
  previewsReady = true,
}: {
  sample: SampleContentFacts;
  creatorRelationshipId: string;
  previews: readonly GQL.AffiliateSampleContent[];
  /** False while the samples page that carries the previews is still loading: the strip stays empty then. */
  previewsReady?: boolean;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const total = sample.observedContentCount ?? 0;
  const contentsQuery = useAffiliateLoadedQuery<
    GQL.AffiliateSampleContent,
    GQL.AffiliateRelationshipContentPage,
    GQL.AffiliateRelationshipContentPageInput,
    "affiliateRelationshipContents"
  >(AFFILIATE_RELATIONSHIP_CONTENTS_QUERY, {
    field: "affiliateRelationshipContents",
    input: {
      creatorRelationshipId,
      sampleApplicationRecordId: sample.id,
      limit: SAMPLE_CONTENT_PAGE_SIZE,
    },
    queryKey: `${creatorRelationshipId}:${sample.id}:sample-contents`,
    enabled: expanded,
    rowKey: (content) => content.id,
    mergePages: mergeContentPages,
  });

  if (total === 0 && previews.length === 0) {
    if (!sampleHasShipped(sample)) return null;
    return (
      <section
        className="affiliate-sample-content"
        aria-label={t("ecommerce.affiliateWorkspace.sampleContent.title")}
      >
        <TkText as="div" strong className="affiliate-sample-content-title">
          {t("ecommerce.affiliateWorkspace.sampleContent.title")}
        </TkText>
        <TkEmptyState
          size="compact"
          headingLevel={3}
          icon={<Video size={18} strokeWidth={1.75} aria-hidden="true" />}
          title={t("ecommerce.affiliateWorkspace.sampleContent.emptyTitle")}
          description={t("ecommerce.affiliateWorkspace.sampleContent.emptyBody")}
        />
      </section>
    );
  }

  const page = contentsQuery.data?.affiliateRelationshipContents;
  // The previews stand in until the full list arrives, so opening it never blanks the strip.
  const shown = expanded && page ? page.items : previews;
  const hiddenCount = previewsReady ? Math.max(0, total - previews.length) : 0;
  const title = t("ecommerce.affiliateWorkspace.sampleContent.title");

  return (
    <section className="affiliate-sample-content" aria-label={title}>
      <div className="affiliate-sample-content-head">
        <TkText as="div" strong className="affiliate-sample-content-title">
          {title}
        </TkText>
        <TkText as="div" tone="muted" className="affiliate-sample-content-count">
          · {t("ecommerce.affiliateWorkspace.sampleContent.count", { count: total })}
        </TkText>
        {expanded ? (
          <TkButton
            variant="ghost"
            size="sm"
            className="affiliate-sample-content-toggle"
            leadingIcon={<ChevronUp size={14} aria-hidden="true" />}
            aria-expanded
            onClick={() => setExpanded(false)}
          >
            {t("ecommerce.affiliateWorkspace.sampleContent.showLess")}
          </TkButton>
        ) : null}
      </div>
      <TkMediaGrid size="strip" label={title}>
        {shown.map((content) => (
          <AffiliateContentTile key={content.id} content={content} size="strip" />
        ))}
        {!expanded && hiddenCount > 0 ? (
          <TkMediaTile
            kind="more"
            size="strip"
            count={hiddenCount}
            moreLabel={t("ecommerce.affiliateWorkspace.sampleContent.viewAll")}
            label={t("ecommerce.affiliateWorkspace.sampleContent.viewAllLabel", { count: total })}
            onClick={() => setExpanded(true)}
          />
        ) : null}
      </TkMediaGrid>
      {expanded && !page && contentsQuery.loading ? (
        <TkText as="div" tone="muted" size="supporting">
          {t("common.loading")}
        </TkText>
      ) : null}
      {expanded && contentsQuery.error ? (
        <TkAlert
          tone="danger"
          role="alert"
          title={t("common.error", { defaultValue: "Unable to load data" })}
          actions={
            <TkButton
              variant="secondary"
              size="sm"
              onClick={() => void contentsQuery.refetch()}
            >
              {t("common.retry", { defaultValue: "Retry" })}
            </TkButton>
          }
        >
          {contentsQuery.error instanceof Error
            ? contentsQuery.error.message
            : String(contentsQuery.error)}
        </TkAlert>
      ) : null}
      {expanded && page?.hasMore ? (
        <div className="affiliate-sample-content-more">
          <TkButton
            variant="secondary"
            size="sm"
            disabled={contentsQuery.loading}
            onClick={() => void contentsQuery.loadMore()}
          >
            {contentsQuery.loading
              ? t("common.loading")
              : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
          </TkButton>
        </div>
      ) : null}
    </section>
  );
}
