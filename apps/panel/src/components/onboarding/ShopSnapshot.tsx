import { useTranslation } from "react-i18next";
import { TkMetric, TkStatGrid } from "../design-system/index.js";
import type { ShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";

export type ShopSnapshotCounts = Pick<
  ShopDiagnosticSnapshot,
  | "syncedProductCount"
  | "unreadInquiryCount"
  | "pendingSampleCount"
  | "pendingAfterSaleCount"
  | "urgentAfterSaleCount"
  | "badReviewTotalCount"
>;

interface ShopSnapshotProps {
  snapshot: ShopSnapshotCounts;
  /**
   * `compact` packs the five numbers into one row of a dialog (`TkStatGrid minItemWidth="2xs"`);
   * `detailed` is the page panel: wider cards, each with a one-line note under its number.
   */
  variant?: "compact" | "detailed";
}

/**
 * The five numbers of the shop diagnosis (products, unread buyer messages, creator samples, returns
 * and refunds, low-rating reviews) as `TkStatGrid` + `TkMetric`. It is the ONE copy of this strip:
 * the first-run dialog and the onboarding page both render it. The heading, the "shop connected"
 * line and the refresh action belong to the surface that hosts it (`TkPanelHeader` on the page).
 * It carries the onboarding wording, so it lives here and not in the Design System.
 */
export function ShopSnapshot({ snapshot, variant = "detailed" }: ShopSnapshotProps) {
  const { t } = useTranslation();
  const detailed = variant === "detailed";

  return (
    <TkStatGrid minItemWidth={detailed ? "xs" : "2xs"}>
      <TkMetric
        label={t("onboardingEntry.snapshotMetricProductsLabel")}
        value={snapshot.syncedProductCount}
        note={
          detailed
            ? t("onboardingEntry.syncedProducts", { count: snapshot.syncedProductCount })
            : undefined
        }
      />
      <TkMetric
        label={t("onboardingEntry.snapshotMetricInquiriesLabel")}
        value={snapshot.unreadInquiryCount}
        note={
          detailed
            ? t("onboardingEntry.unreadInquiries", { count: snapshot.unreadInquiryCount })
            : undefined
        }
      />
      <TkMetric
        label={t("onboardingEntry.snapshotMetricSamplesLabel")}
        value={snapshot.pendingSampleCount}
        note={
          detailed
            ? t("onboardingEntry.pendingSamples", { count: snapshot.pendingSampleCount })
            : undefined
        }
      />
      <TkMetric
        label={t("onboardingEntry.snapshotMetricAfterSaleLabel")}
        value={snapshot.pendingAfterSaleCount}
        note={
          detailed
            ? t("onboardingEntry.urgentAfterSale", {
                count: snapshot.pendingAfterSaleCount,
                urgentCount: snapshot.urgentAfterSaleCount,
              })
            : undefined
        }
      />
      <TkMetric
        label={t("onboardingEntry.snapshotMetricBadReviewsLabel")}
        value={snapshot.badReviewTotalCount}
        note={
          detailed
            ? t("onboardingEntry.totalBadReviews", { count: snapshot.badReviewTotalCount })
            : undefined
        }
      />
    </TkStatGrid>
  );
}
