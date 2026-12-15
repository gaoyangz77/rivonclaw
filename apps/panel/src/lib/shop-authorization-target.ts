import type { GQL } from "@rivonclaw/core";

/** What a seller asks to authorize; the backend picks the TikTok app. */
export type ShopAuthorizationTarget =
  | { kind: "connect"; market: GQL.PlatformMarket; sellerType: GQL.PlatformSellerType }
  | { kind: "reauthorize"; shopId: string }
  /** The extra TikTok app a shop's market offers for some features (ADR-176). */
  | { kind: "supplementary"; shopId: string };

/** The market and seller type the connect dialogs hand to their parent. */
export interface ShopConnectSelection {
  market: GQL.PlatformMarket;
  sellerType: GQL.PlatformSellerType;
}
