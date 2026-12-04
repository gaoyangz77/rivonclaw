export const DRAWER_TABS = ["overview", "warehouseMapping"] as const;
export type DrawerTab = (typeof DRAWER_TABS)[number];
