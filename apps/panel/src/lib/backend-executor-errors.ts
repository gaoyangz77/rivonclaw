import { graphQLErrorCode } from "./graphql-error-code.js";

/**
 * Refusal codes the backend sends when a service cannot be assigned to (or
 * moved off) the backend runner, mapped to the Panel message that explains it.
 * Codes not listed here are not executor refusals and keep their own handling.
 */
const BACKEND_EXECUTOR_ERROR_KEYS: Record<string, string> = {
  BACKEND_EXECUTOR_DISABLED: "ecommerce.backendExecutor.unavailable",
  SHOP_SERVED_BY_DESKTOP: "ecommerce.backendExecutor.shopOnDesktop",
  ACCOUNT_SERVED_BY_DESKTOP: "ecommerce.backendExecutor.accountOnDesktop",
  BACKEND_EXECUTOR_ROLLED_BACK: "ecommerce.backendExecutor.rolledBack",
  SHADOW_ENABLED: "ecommerce.backendExecutor.shadowActive",
  BUSINESS_DEVELOPER_SERVED_BY_DESKTOP: "ecommerce.backendExecutor.shopOnDesktop",
  // Guards that stop a Desktop device from taking over a service the cloud runs.
  SERVED_BY_BACKEND: "ecommerce.backendExecutor.servedByBackendLocked",
  BACKEND_DEVICE_RESERVED: "ecommerce.backendExecutor.servedByBackendLocked",
};

/** The i18n key for a backend executor refusal, or null when the error is not one. */
export function backendExecutorErrorKey(error: unknown): string | null {
  const code = graphQLErrorCode(error);
  return code ? (BACKEND_EXECUTOR_ERROR_KEYS[code] ?? null) : null;
}

/**
 * Returned when assigning a business developer to the backend before the
 * account has any shop on the backend: not a failure, the developer starts once
 * Affiliate is turned on for a shop.
 */
export const AFFILIATE_ACCOUNT_NOT_ON_BACKEND = "AFFILIATE_ACCOUNT_NOT_ON_BACKEND";

export function isAffiliateAccountNotOnBackend(error: unknown): boolean {
  return graphQLErrorCode(error) === AFFILIATE_ACCOUNT_NOT_ON_BACKEND;
}
