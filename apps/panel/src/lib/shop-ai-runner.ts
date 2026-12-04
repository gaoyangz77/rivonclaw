/**
 * Who runs a shop's AI (ADR-141). Turning an AI switch on writes a flag; the AI only works when
 * something runs it: a computer bound to the shop (Desktop) or the cloud runner (web). These are
 * the plain facts about that, read off a shop without any store node leaving the caller.
 */

export type ShopAiService = "CUSTOMER_SERVICE" | "AFFILIATE";

/** The parts of a shop the runner questions read. */
export interface ShopRunnerFacts {
  id: string;
  services?: {
    customerService?: {
      enabled?: boolean | null;
      csDeviceId?: string | null;
      executor?: string | null;
    } | null;
    affiliateService?: {
      enabled?: boolean | null;
      deviceId?: string | null;
      executor?: string | null;
    } | null;
  } | null;
}

function serviceOf(shop: ShopRunnerFacts, service: ShopAiService) {
  const services = shop.services;
  return service === "CUSTOMER_SERVICE"
    ? { enabled: services?.customerService?.enabled, device: services?.customerService?.csDeviceId, executor: services?.customerService?.executor }
    : { enabled: services?.affiliateService?.enabled, device: services?.affiliateService?.deviceId, executor: services?.affiliateService?.executor };
}

/** The shop's AI of this kind is switched on. */
export function isShopAiOn(shop: ShopRunnerFacts, service: ShopAiService): boolean {
  return serviceOf(shop, service).enabled === true;
}

/** Something already runs this shop's AI: a bound computer or the cloud runner. */
export function hasShopAiRunner(shop: ShopRunnerFacts, service: ShopAiService): boolean {
  const { device, executor } = serviceOf(shop, service);
  return executor === "BACKEND" || executor === "DESKTOP" || !!device?.trim();
}

/** Ids of the shops whose AI is on and that nothing runs yet. */
export function shopIdsWithAiButNoRunner(
  shops: readonly ShopRunnerFacts[],
  service: ShopAiService,
): string[] {
  return shops
    .filter((shop) => isShopAiOn(shop, service) && !hasShopAiRunner(shop, service))
    .map((shop) => shop.id);
}
