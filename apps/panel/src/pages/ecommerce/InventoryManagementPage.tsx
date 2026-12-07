import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
} from "../../components/design-system/index.js";
import { PlanFeatureNotice } from "../../components/billing/PlanNotices.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { AddWmsAccountModal } from "./components/AddWmsAccountModal.js";
import { InventoryGoodModal } from "./components/InventoryGoodModal.js";
import { InventoryGoodsTableSection } from "./components/InventoryGoodsTableSection.js";
import { WmsAccountTable } from "./components/WmsAccountTable.js";
import { WmsInventoryGoodsSyncModal } from "./components/WmsInventoryGoodsSyncModal.js";

export const InventoryManagementPage = observer(function InventoryManagementPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const inventory = entityStore.ecommerceInventory;

  useEffect(() => {
    if (!user) return;
    Promise.all([inventory.fetchWmsInventory(), inventory.fetchInventoryGoods()]).catch(() => {});
  }, [inventory, user]);

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkLoadingState label={t("common.loading")} />
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            headingLevel={2}
            title={t("auth.loginRequired")}
            description={t("auth.loginFromSidebar")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  return (
    <TkPageFrame>
      <TkPageHeader
        title={t("ecommerce.inventory.pageTitle")}
        description={t("ecommerce.inventory.pageSubtitle")}
        data-tutorial-id="inventory-header"
      />

      <PlanFeatureNotice
        feature={GQL.PlanFeature.WmsInventory}
        subject={t("ecommerce.inventory.pageTitle")}
      />

      <WmsAccountTable
        accounts={entityStore.wmsAccounts}
        warehouses={entityStore.warehouses}
        onAddAccount={() => inventory.setAddWmsAccountModalOpen(true)}
      />

      <InventoryGoodsTableSection />

      <AddWmsAccountModal />
      <WmsInventoryGoodsSyncModal />
      <InventoryGoodModal />
    </TkPageFrame>
  );
});
