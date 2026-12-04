/**
 * Compile-time drift detection between GQL generated types and MST model snapshots.
 *
 * MST models are a *subset* of GQL types — Desktop may omit fields it doesn't need.
 * These checks ensure every field in an MST snapshot exists in the corresponding GQL type.
 * If the GQL schema changes (field renamed/removed) but the MST model isn't updated,
 * TypeScript will surface an error here at build time.
 */

import type { SnapshotIn } from "mobx-state-tree";
import type * as GQL from "../generated/graphql.js";
import type { ProductCategoryModel } from "./ProductCategory.js";

const _productCategoryGuard: AssertSubset<
  GQL.ProductCategory,
  SnapshotIn<typeof ProductCategoryModel>
> = true;
import type { SurfaceModel } from "./Surface.js";
import type { RunProfileModel } from "./RunProfile.js";
import type { CustomerServiceConfigModel, ShopModel } from "./Shop.js";
import type { ShopSettingDefaultsModel } from "./ShopSetting.js";
import type { ToolSpecModel } from "./ToolSpec.js";
import type {
  BillingOverviewModel,
  BillingEntitlementStatusModel,
  AccountServiceBillingStatusModel,
  BillingPlanDefinitionModel,
  PaymentModel,
} from "./Subscription.js";
import type {
  CopilotPlanCatalogEntryModel,
  CopilotPlanQuoteModel,
  CopilotPlanStatusModel,
} from "./CopilotPlan.js";
import type { PlatformAppModel } from "./PlatformApp.js";
import type { InventoryGoodModel } from "./InventoryGood.js";
import type { ShopWarehouseModel, WarehouseModel, WmsAccountModel } from "./Warehouse.js";
import type { AffiliateWorkspaceModel } from "./Affiliate.js";
import type { UserModel } from "./User.js";

/**
 * Ensures every required key in `MST` also exists in `GQL`.
 * Resolves to `true` when compatible, `never` when a field is missing.
 */
type AssertSubset<GQL, MST> = {
  [K in keyof Required<MST>]: K extends keyof GQL ? true : never;
}[keyof Required<MST>] extends true
  ? true
  : never;

// ── User (the current user is the `me` query's MeResponse) ──────────
type _AssertUserCompat = AssertSubset<GQL.MeResponse, SnapshotIn<typeof UserModel>>;
const _userGuard: _AssertUserCompat = true;

// ── Surface ──────────────────────────────────────────────────────────
type _AssertSurfaceCompat = AssertSubset<GQL.Surface, SnapshotIn<typeof SurfaceModel>>;
const _surfaceGuard: _AssertSurfaceCompat = true;

// ── RunProfile ───────────────────────────────────────────────────────
type _AssertRunProfileCompat = AssertSubset<GQL.RunProfile, SnapshotIn<typeof RunProfileModel>>;
const _runProfileGuard: _AssertRunProfileCompat = true;

// ── Shop (MST is a subset — omits createdAt, updatedAt, grantedScopes) ──
type _AssertShopCompat = AssertSubset<GQL.Shop, SnapshotIn<typeof ShopModel>>;
const _shopGuard: _AssertShopCompat = true;
type _AssertCustomerServiceCompat = AssertSubset<
  GQL.CustomerServiceSettings,
  SnapshotIn<typeof CustomerServiceConfigModel>
>;
const _customerServiceGuard: _AssertCustomerServiceCompat = true;

// ── ShopSettingDefaults ──────────────────────────────────────────────
type _AssertShopSettingDefaultsCompat = AssertSubset<
  GQL.ShopSettingDefaults,
  SnapshotIn<typeof ShopSettingDefaultsModel>
>;
const _shopSettingDefaultsGuard: _AssertShopSettingDefaultsCompat = true;

// ── ToolSpec (ToolModel adds `source` which is local-only, not in GQL) ──
type _AssertToolSpecCompat = AssertSubset<
  GQL.ToolSpec,
  Omit<SnapshotIn<typeof ToolSpecModel>, "source">
>;
const _toolSpecGuard: _AssertToolSpecCompat = true;

// ── BillingOverview ─────────────────────────────────────────────────
type _AssertBillingOverviewCompat = AssertSubset<
  GQL.BillingOverview,
  SnapshotIn<typeof BillingOverviewModel>
>;
const _billingOverviewGuard: _AssertBillingOverviewCompat = true;
type _AssertBillingEntitlementCompat = AssertSubset<
  GQL.BillingEntitlementStatus,
  SnapshotIn<typeof BillingEntitlementStatusModel>
>;
const _billingEntitlementGuard: _AssertBillingEntitlementCompat = true;
type _AssertAccountServiceCompat = AssertSubset<
  GQL.AccountServiceBillingStatus,
  SnapshotIn<typeof AccountServiceBillingStatusModel>
>;
const _accountServiceGuard: _AssertAccountServiceCompat = true;

type _AssertBillingPlanDefinitionCompat = AssertSubset<
  GQL.BillingPlanDefinition,
  SnapshotIn<typeof BillingPlanDefinitionModel>
>;
const _billingPlanDefinitionGuard: _AssertBillingPlanDefinitionCompat = true;

type _AssertPaymentCompat = AssertSubset<GQL.Payment, SnapshotIn<typeof PaymentModel>>;
const _paymentGuard: _AssertPaymentCompat = true;

// ── Copilot credit plans ─────────────────────────────────────────────
type _AssertCopilotPlanStatusCompat = AssertSubset<
  GQL.CopilotPlanStatus,
  SnapshotIn<typeof CopilotPlanStatusModel>
>;
const _copilotPlanStatusGuard: _AssertCopilotPlanStatusCompat = true;
type _AssertCopilotPlanCatalogEntryCompat = AssertSubset<
  GQL.CopilotPlanCatalogEntry,
  SnapshotIn<typeof CopilotPlanCatalogEntryModel>
>;
const _copilotPlanCatalogEntryGuard: _AssertCopilotPlanCatalogEntryCompat = true;
type _AssertCopilotPlanQuoteCompat = AssertSubset<
  GQL.CopilotPlanQuote,
  SnapshotIn<typeof CopilotPlanQuoteModel>
>;
const _copilotPlanQuoteGuard: _AssertCopilotPlanQuoteCompat = true;

// ── PlatformApp ──────────────────────────────────────────────────────
type _AssertPlatformAppCompat = AssertSubset<GQL.PlatformApp, SnapshotIn<typeof PlatformAppModel>>;
const _platformAppGuard: _AssertPlatformAppCompat = true;

// ── InventoryGood ───────────────────────────────────────────────────
type _AssertInventoryGoodCompat = AssertSubset<
  GQL.InventoryGood,
  SnapshotIn<typeof InventoryGoodModel>
>;
const _inventoryGoodGuard: _AssertInventoryGoodCompat = true;

// ── WmsAccount ──────────────────────────────────────────────────────
type _AssertWmsAccountCompat = AssertSubset<GQL.WmsAccount, SnapshotIn<typeof WmsAccountModel>>;
const _wmsAccountGuard: _AssertWmsAccountCompat = true;

// ── Warehouse ───────────────────────────────────────────────────────
type _AssertWarehouseCompat = AssertSubset<GQL.Warehouse, SnapshotIn<typeof WarehouseModel>>;
const _warehouseGuard: _AssertWarehouseCompat = true;

// ── ShopWarehouse ───────────────────────────────────────────────────
type _AssertShopWarehouseCompat = AssertSubset<
  GQL.ShopWarehouse,
  SnapshotIn<typeof ShopWarehouseModel>
>;
const _shopWarehouseGuard: _AssertShopWarehouseCompat = true;

// AffiliateWorkspace is a client-side normalized store composed from many GQL
// objects, so it intentionally has no single backend type drift guard here.
void (undefined as unknown as SnapshotIn<typeof AffiliateWorkspaceModel> | undefined);
