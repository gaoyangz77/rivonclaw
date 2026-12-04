import { useEffect, useState } from "react";
import { countShopsNeedingAuthAttention, type ShopAuthFacts } from "../lib/shop-auth-alert.js";

/** The seven-day threshold is crossed by the clock, not by an event, so the count is re-read now and then. */
const SHOP_ALERT_TICK_MS = 10 * 60 * 1000;

/**
 * How many shops need their authorization looked at, from the shops already in the store. Call it
 * from an observer component and pass the store's shops: they are read during that render, so a
 * change to any shop re-renders it, and the timer moves "now" so a shop whose token is about to
 * run out is flagged without a reload.
 */
export function useShopAlertCount(shops: readonly ShopAuthFacts[]): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), SHOP_ALERT_TICK_MS);
    return () => clearInterval(interval);
  }, []);
  return countShopsNeedingAuthAttention(shops, now);
}
