import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkPanel,
  TkPrivate,
  TkText,
} from "../../../../components/design-system/index.js";
import { openPanelRoute } from "../../../../lib/open-route.js";
import { shopDisplayLabel } from "../../../../lib/shop-display.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  CS_RULES_PATH,
  CS_RULE_GROUPS,
  canOpenCustomerServiceRules,
  summarizeCsAutomation,
} from "../../cs-automation-summary.js";

const BAR_I18N = "ecommerce.customerServiceAutomation.afterSaleBar";
const MAX_SHOWN_SHOPS = 3;

export const AfterSaleAutomationBar = observer(function AfterSaleAutomationBar() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const shops = entityStore.shops;
  const canOpenRules = canOpenCustomerServiceRules(entityStore.currentUser);
  const { totalShops, afterSale } = summarizeCsAutomation(shops);

  const hasAutoShops = afterSale.enabledShops > 0;
  const shownShops = afterSale.autoApprovingShops.slice(0, MAX_SHOWN_SHOPS);
  const remainingShopCount = Math.max(0, afterSale.autoApprovingShops.length - shownShops.length);

  return (
    <TkPanel
      variant="subtle"
      padding="sm"
      data-testid="after-sale-automation-bar"
    >
      <div className="after-sale-automation-bar">
        <div className="after-sale-automation-copy">
          <TkCluster gap="xs">
            <TkBadge
              tone={
                !hasAutoShops
                  ? "neutral"
                  : afterSale.enabledShops >= totalShops
                    ? "success"
                    : "info"
              }
            >
              {!hasAutoShops
                ? t(`${BAR_I18N}.manualBadge`)
                : afterSale.enabledShops >= totalShops && totalShops <= 1
                  ? t(`${BAR_I18N}.autoBadge`)
                  : t(`${BAR_I18N}.partialBadge`, {
                      active: afterSale.enabledShops,
                      total: totalShops,
                    })}
            </TkBadge>
            <TkText strong>
              {hasAutoShops ? t(`${BAR_I18N}.autoTitle`) : t(`${BAR_I18N}.manualTitle`)}
            </TkText>
          </TkCluster>

          {hasAutoShops ? (
            <TkCluster gap="xs">
              <TkText tone="secondary" size="supporting">
                {t(`${BAR_I18N}.autoShopsPrefix`)}
              </TkText>
              {shownShops.map((shop) => {
                const label = shopDisplayLabel(shop, shop.id);
                return (
                  <TkBadge key={shop.id} tone="neutral">
                    <TkPrivate sensitive={label.sensitive}>{label.text}</TkPrivate>
                  </TkBadge>
                );
              })}
              {remainingShopCount > 0 ? (
                <TkBadge tone="neutral" dashed>
                  {t(`${BAR_I18N}.moreShops`, { count: remainingShopCount })}
                </TkBadge>
              ) : null}
            </TkCluster>
          ) : (
            <TkText as="p" tone="secondary" size="supporting">
              {t(`${BAR_I18N}.manualDescription`)}
            </TkText>
          )}
        </div>

        {canOpenRules ? (
          <TkButton
            variant={hasAutoShops ? "secondary" : "primary"}
            size="sm"
            onClick={() => openPanelRoute(CS_RULES_PATH, { group: CS_RULE_GROUPS.afterSale })}
            data-testid="after-sale-automation-configure-btn"
          >
            {t(`${BAR_I18N}.configureAction`)}
          </TkButton>
        ) : null}
      </div>
    </TkPanel>
  );
});
