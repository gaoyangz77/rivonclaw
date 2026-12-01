export const DRAWER_TABS = [
  "overview",
  "aiCustomerService",
  "warehouseMapping",
  "affiliateManagement",
] as const;
export type DrawerTab = (typeof DRAWER_TABS)[number];
