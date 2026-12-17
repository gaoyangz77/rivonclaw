import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { getHost, hostSupports } from "../../host/index.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { useToast } from "../Toast.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import { AffiliateBdDeviceBanner } from "./AffiliateBdDeviceBanner.js";
import { CloudLlmQuotaBanner } from "./CloudLlmQuotaBanner.js";
import { CloudToolsBanner } from "./CloudToolsBanner.js";
import { GatewayStartupFailureBanner } from "./GatewayStartupFailureBanner.js";
import {
  CustomerServiceBridgeBanner,
  CustomerServiceRoutingBanner,
  type CustomerServiceRoutingProblem,
} from "./CustomerServiceBanners.js";
import { LlmUnavailableBanner } from "./LlmUnavailableBanner.js";
import { PlanPausedFeaturesBanner } from "./PlanPausedFeaturesBanner.js";
import { PanelReleaseBanner } from "./PanelReleaseBanner.js";
import { UpdateBanner } from "./UpdateBanner.js";
import { AccountSwitchBanner } from "./AccountSwitchBanner.js";
import { DeprecatedDesktopBanner } from "../closeout/DeprecatedDesktopBanner.js";

interface GlobalBannerStackProps {
  onNavigate: (path: string) => void;
  onCurrentVersionChange: (version: string) => void;
}

export const GlobalBannerStack = observer(function GlobalBannerStack({
  onNavigate,
  onCurrentVersionChange,
}: GlobalBannerStackProps) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const runtimeStatus = useRuntimeStatus();

  useEffect(() => {
    const unsubscribeShop = getHost().events.subscribe("shop-updated", (raw) => {
      const { shopName } = raw as { shopId: string; shopName: string };
      showToast(t("ecommerce.shopUpdatedToast", { shopName }), "success");
    });
    return () => {
      unsubscribeShop();
    };
  }, [showToast, t]);

  const supportsLocalGateway = hostSupports("localGateway");
  const supportsCsBridge = hostSupports("csBridge");

  let showLlmUnavailableBanner = false;
  let gatewayStartupFailure = "";
  if (supportsLocalGateway) {
    const user = entityStore.currentUser;
    const authChecking = (entityStore as any).authBootstrap?.status === "loading";
    const hasActiveLlmProvider = entityStore.providerKeys.some((key) => key.isDefault);
    const shopsCount = entityStore.shops?.length ?? 0;
    showLlmUnavailableBanner =
      Boolean(user) && !authChecking && !hasActiveLlmProvider && shopsCount > 0;
    // A gateway that cannot start is the root cause of every downstream
    // disconnect, so its own reason replaces the generic CS bridge warning.
    gatewayStartupFailure = runtimeStatus.openClawConnector.startupFailure;
  }

  let csBridgeState = "";
  let csBridgeReconnectAttempt = 0;
  let showCsBridgeBanner = false;
  let customerServiceRoutingProblems: CustomerServiceRoutingProblem[] = [];
  if (supportsCsBridge) {
    csBridgeState = runtimeStatus.csBridge.state;
    csBridgeReconnectAttempt = runtimeStatus.csBridge.reconnectAttempt;
    const csGatewayFailure = supportsLocalGateway
      ? gatewayStartupFailure
      : runtimeStatus.openClawConnector.startupFailure;
    // CS bridge warning: show when shops need CS on this device but bridge isn't connected.
    // Derived from entity store + device identity — mirrors CS bridge's syncFromCache() filter.
    showCsBridgeBanner =
      csGatewayFailure === "" &&
      csBridgeState !== "connected" &&
      runtimeStatus.deviceId !== "" &&
      entityStore.shops.some((shop) => {
        const cs = shop.services?.customerService;
        return shop.handlesCustomerServiceOnDevice(runtimeStatus.deviceId) && cs?.assembledPrompt;
      });

    customerServiceRoutingProblems = entityStore.shops
      .map((shop) => {
        const issue = shop.getCustomerServiceRoutingIssue({
          currentDeviceId: runtimeStatus.deviceId || null,
          channelAccounts: entityStore.channelAccounts,
        });
        if (!issue) return null;
        const label = shopDisplayLabel(shop, shop.id);
        return {
          shopId: shop.id,
          shopName: label.text,
          shopNameSensitive: label.sensitive,
          issue,
        };
      })
      .filter((item): item is CustomerServiceRoutingProblem => item !== null);
  }

  return (
    <>
      <PanelReleaseBanner />
      {hostSupports("desktopCloseout") && <DeprecatedDesktopBanner />}
      <AccountSwitchBanner />
      {hostSupports("desktopUpdates") && (
        <UpdateBanner onCurrentVersionChange={onCurrentVersionChange} />
      )}
      <CloudLlmQuotaBanner onNavigate={onNavigate} />
      <PlanPausedFeaturesBanner onNavigate={onNavigate} />
      {/* Everything below reports on this machine: the local gateway, the CS bridge
          and the devices that hold WhatsApp/email accounts. A browser has none. */}
      {supportsLocalGateway && (
        <>
          <CloudToolsBanner state={runtimeStatus.cloudTools.state} />
          <LlmUnavailableBanner show={showLlmUnavailableBanner} />
          <GatewayStartupFailureBanner reason={gatewayStartupFailure} />
        </>
      )}
      {hostSupports("outreachAccounts") && <AffiliateBdDeviceBanner onNavigate={onNavigate} />}
      {supportsCsBridge && (
        <>
          <CustomerServiceBridgeBanner
            show={showCsBridgeBanner}
            state={csBridgeState}
            reconnectAttempt={csBridgeReconnectAttempt}
          />
          <CustomerServiceRoutingBanner problems={customerServiceRoutingProblems} />
        </>
      )}
    </>
  );
});
