import { describe, expect, it } from "vitest";
import {
  backendExecutorErrorKey,
  isAffiliateAccountNotOnBackend,
} from "./backend-executor-errors.js";

const withCode = (code: string) => ({ errors: [{ extensions: { code } }] });

describe("backendExecutorErrorKey", () => {
  it.each([
    ["BACKEND_EXECUTOR_DISABLED", "ecommerce.backendExecutor.unavailable"],
    ["SHOP_SERVED_BY_DESKTOP", "ecommerce.backendExecutor.shopOnDesktop"],
    ["ACCOUNT_SERVED_BY_DESKTOP", "ecommerce.backendExecutor.accountOnDesktop"],
    ["BACKEND_EXECUTOR_ROLLED_BACK", "ecommerce.backendExecutor.rolledBack"],
    ["SHADOW_ENABLED", "ecommerce.backendExecutor.shadowActive"],
    ["BUSINESS_DEVELOPER_SERVED_BY_DESKTOP", "ecommerce.backendExecutor.shopOnDesktop"],
    ["SERVED_BY_BACKEND", "ecommerce.backendExecutor.servedByBackendLocked"],
    ["BACKEND_DEVICE_RESERVED", "ecommerce.backendExecutor.servedByBackendLocked"],
  ])("maps %s", (code, key) => {
    expect(backendExecutorErrorKey(withCode(code))).toBe(key);
  });

  it("returns null for other codes and non-GraphQL errors", () => {
    expect(backendExecutorErrorKey(withCode("SOMETHING_ELSE"))).toBeNull();
    expect(backendExecutorErrorKey(new Error("boom"))).toBeNull();
    expect(backendExecutorErrorKey(null)).toBeNull();
  });

  it("recognises the pending-account code only", () => {
    expect(isAffiliateAccountNotOnBackend(withCode("AFFILIATE_ACCOUNT_NOT_ON_BACKEND"))).toBe(true);
    expect(isAffiliateAccountNotOnBackend(withCode("BACKEND_EXECUTOR_DISABLED"))).toBe(false);
  });
});
