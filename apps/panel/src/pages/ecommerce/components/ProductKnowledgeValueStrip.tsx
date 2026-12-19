import type { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkInset,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { ChatIcon, HandshakeIcon, ShopIcon } from "../../../components/icons.js";
import "./ProductKnowledgeValueStrip.css";

type KnowledgeSummaryItem = Pick<
  GQL.ProductKnowledge,
  "usageInstructionsMarkdown" | "qaMarkdown" | "creativeCasesMarkdown" | "bindingCount"
>;

export interface ProductKnowledgeValueStripProps {
  items: readonly KnowledgeSummaryItem[];
  totalCount: number;
  loading: boolean;
  connectedShopCount: number;
}

export function ProductKnowledgeValueStrip({
  items,
  totalCount,
  loading,
  connectedShopCount,
}: ProductKnowledgeValueStripProps) {
  const { t } = useTranslation();

  const loadedCount = items.length;
  const csReadyCount = items.filter(
    (item) =>
      Boolean(item.usageInstructionsMarkdown.trim()) || Boolean(item.qaMarkdown.trim()),
  ).length;
  const bdReadyCount = items.filter((item) =>
    Boolean(item.creativeCasesMarkdown.trim()),
  ).length;
  const pageBindingsCount = items.reduce(
    (sum, item) => sum + (item.bindingCount ?? 0),
    0,
  );

  const csLiveText =
    !loading && loadedCount > 0
      ? t("opsDiscovery.knowledge.csLivePage", {
          ready: csReadyCount,
          loaded: loadedCount,
        })
      : t("opsDiscovery.knowledge.csLiveEmpty");

  const bdLiveText =
    !loading && loadedCount > 0
      ? t("opsDiscovery.knowledge.bdLivePage", {
          ready: bdReadyCount,
          loaded: loadedCount,
        })
      : t("opsDiscovery.knowledge.bdLiveEmpty");

  const crossStoreLiveText = loading
    ? t("opsDiscovery.knowledge.crossStoreLiveLoading")
    : totalCount > loadedCount
      ? t("opsDiscovery.knowledge.crossStoreLivePaged", {
          total: totalCount,
          bindings: pageBindingsCount,
          shops: connectedShopCount,
        })
      : t("opsDiscovery.knowledge.crossStoreLiveExact", {
          total: totalCount,
          bindings: pageBindingsCount,
          shops: connectedShopCount,
        });

  return (
    <TkPanel as="section" padding="none" data-testid="product-knowledge-value-strip">
      <TkPanelHeader
        headingLevel={2}
        eyebrow={t("opsDiscovery.knowledge.eyebrow")}
        title={t("opsDiscovery.knowledge.title")}
        description={t("opsDiscovery.knowledge.subtitle")}
        actions={
          <TkBadge tone="accent" dot>
            {t("opsDiscovery.knowledge.syncBadge")}
          </TkBadge>
        }
      />
      <TkPanelBody>
        <div className="pk-value-strip-grid">
          <TkInset
            as="article"
            tone="subtle"
            padding="md"
            className="pk-value-strip-pillar"
            data-testid="pk-value-pillar-cs"
          >
            <div className="pk-value-strip-pillar-head">
              <div className="pk-value-strip-pillar-title">
                <ChatIcon size={16} />
                <TkText as="h3" size="body" strong>
                  {t("opsDiscovery.knowledge.csTitle")}
                </TkText>
              </div>
              <TkBadge tone="info">{t("opsDiscovery.knowledge.csBadge")}</TkBadge>
            </div>
            <TkText as="p" tone="secondary" size="supporting">
              {t("opsDiscovery.knowledge.csBody")}
            </TkText>
            <TkText as="p" tone="muted" size="micro" className="pk-value-strip-live">
              {csLiveText}
            </TkText>
          </TkInset>

          <TkInset
            as="article"
            tone="subtle"
            padding="md"
            className="pk-value-strip-pillar"
            data-testid="pk-value-pillar-bd"
          >
            <div className="pk-value-strip-pillar-head">
              <div className="pk-value-strip-pillar-title">
                <HandshakeIcon size={16} />
                <TkText as="h3" size="body" strong>
                  {t("opsDiscovery.knowledge.bdTitle")}
                </TkText>
              </div>
              <TkBadge tone="accent">{t("opsDiscovery.knowledge.bdBadge")}</TkBadge>
            </div>
            <TkText as="p" tone="secondary" size="supporting">
              {t("opsDiscovery.knowledge.bdBody")}
            </TkText>
            <TkText as="p" tone="muted" size="micro" className="pk-value-strip-live">
              {bdLiveText}
            </TkText>
          </TkInset>

          <TkInset
            as="article"
            tone="subtle"
            padding="md"
            className="pk-value-strip-pillar"
            data-testid="pk-value-pillar-cross-store"
          >
            <div className="pk-value-strip-pillar-head">
              <div className="pk-value-strip-pillar-title">
                <ShopIcon size={16} />
                <TkText as="h3" size="body" strong>
                  {t("opsDiscovery.knowledge.crossStoreTitle")}
                </TkText>
              </div>
              <span data-testid="pk-value-entry-count-badge">
                <TkBadge tone="success">
                  {loading
                    ? t("opsDiscovery.knowledge.crossStoreLoadingBadge")
                    : t("opsDiscovery.knowledge.crossStoreBadge", { count: totalCount })}
                </TkBadge>
              </span>
            </div>
            <TkText as="p" tone="secondary" size="supporting">
              {t("opsDiscovery.knowledge.crossStoreBody")}
            </TkText>
            <TkText as="p" tone="muted" size="micro" className="pk-value-strip-live">
              {crossStoreLiveText}
            </TkText>
          </TkInset>
        </div>
      </TkPanelBody>
    </TkPanel>
  );
}
