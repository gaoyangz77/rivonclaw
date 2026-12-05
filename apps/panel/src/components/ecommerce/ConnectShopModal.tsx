import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { TkModal as Modal, TkModalBody, TkModalFooter } from "../design-system/Overlays.js";
import { CopyIcon, CheckIcon } from "../icons.js";
import { GQL } from "@rivonclaw/core";
import type { PlatformApp } from "@rivonclaw/core/models";
import {
  onboardingMarkets,
  onboardingPlatforms,
  onboardingSellerTypes,
  platformAppsForOnboardingSelection,
} from "../../lib/shop-onboarding-options.js";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkFormGroup,
  TkFormStack,
  TkLoadingState,
} from "../design-system/Primitives.js";
import { TkCluster } from "../design-system/Cluster.js";
import { TkText } from "../design-system/Text.js";

interface ConnectShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  platformApps: PlatformApp[];
  oauthLoading: boolean;
  oauthWaiting: boolean;
  oauthAuthUrl: string | null;
  linkCopied: boolean;
  onConnectShop: (platformAppId: string) => void;
  onCopyAuthUrl: () => void;
  onCancelOAuth: () => void;
}

export function ConnectShopModal({
  isOpen,
  onClose,
  platformApps,
  oauthLoading,
  oauthWaiting,
  oauthAuthUrl,
  linkCopied,
  onConnectShop,
  onCopyAuthUrl,
  onCancelOAuth,
}: ConnectShopModalProps) {
  const { t } = useTranslation();

  const [selectedPlatform, setSelectedPlatform] = useState<string>("");
  const [selectedMarket, setSelectedMarket] = useState<string>("");
  const [selectedSellerType, setSelectedSellerType] = useState<string>("");
  const prevOpenRef = useRef(false);

  const availablePlatforms = onboardingPlatforms(platformApps);
  const availableMarkets = onboardingMarkets(platformApps, selectedPlatform);
  const availableSellerTypes = onboardingSellerTypes(
    platformApps,
    selectedPlatform,
    selectedMarket,
  );
  const preferredPlatform = availablePlatforms.includes(GQL.PlatformType.TiktokShop)
    ? GQL.PlatformType.TiktokShop
    : (availablePlatforms[0] ?? "");

  // TikTok Shop is the primary onboarding platform; market remains explicit.
  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      setSelectedPlatform(preferredPlatform);
      setSelectedMarket("");
      setSelectedSellerType("");
    } else if (isOpen && !selectedPlatform && preferredPlatform) {
      // PlatformApps may finish loading after the modal opens.
      setSelectedPlatform(preferredPlatform);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen, preferredPlatform, selectedPlatform]);

  const matchedApps = platformAppsForOnboardingSelection(
    platformApps,
    selectedPlatform,
    selectedMarket,
    selectedSellerType,
  );

  const selectedPlatformAppId = matchedApps.length === 1 ? matchedApps[0].id : "";

  const matchError =
    !selectedMarket || !selectedSellerType || !selectedPlatform
      ? null
      : matchedApps.length === 0
        ? t("ecommerce.addShopModal.noMatch")
        : matchedApps.length > 1
          ? t("ecommerce.addShopModal.multipleMatch")
          : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (oauthWaiting) {
          onCancelOAuth();
        }
        onClose();
      }}
      title={t("ecommerce.addShopModal.title")}
      preventBackdropClose={oauthWaiting}
      size="md"
      padding="none"
    >
      {!oauthWaiting ? (
        <TkModalBody data-tutorial-id="shops-connect-form">
          <TkFormStack>
            {platformApps.length === 0 ? (
              <TkFormGroup title={t("ecommerce.addShopModal.platformLabel")} headingLevel={4}>
                <TkText tone="muted" size="supporting">
                  {t("tiktokShops.noPlatformApps")}
                </TkText>
              </TkFormGroup>
            ) : (
              <TkChoiceSelect
                required
                width="md"
                label={t("ecommerce.addShopModal.platformLabel")}
                value={selectedPlatform}
                onChange={(value) => {
                  setSelectedPlatform(value);
                  setSelectedMarket("");
                  setSelectedSellerType("");
                }}
                placeholder={t("ecommerce.addShopModal.platformPlaceholder")}
                options={availablePlatforms.map((platform) => ({
                  value: platform,
                  label: t(`ecommerce.platform.${platform}`, { defaultValue: platform }),
                }))}
              />
            )}
            <TkChoiceSelect
              required
              width="md"
              label={t("ecommerce.addShopModal.marketLabel")}
              value={selectedMarket}
              onChange={(value) => {
                setSelectedMarket(value);
                const sellerTypes = onboardingSellerTypes(platformApps, selectedPlatform, value);
                setSelectedSellerType(sellerTypes[0] ?? "");
              }}
              placeholder={t("ecommerce.addShopModal.marketPlaceholder")}
              searchable
              searchPlaceholder={t("ecommerce.addShopModal.marketSearchPlaceholder")}
              disabled={!selectedPlatform}
              options={availableMarkets.map((market) => ({
                value: market,
                label: t(`ecommerce.market.${market}`, { defaultValue: market }),
              }))}
            />
            <TkChoiceSelect
              required
              width="md"
              label={t("ecommerce.addShopModal.sellerTypeLabel")}
              value={selectedSellerType}
              onChange={setSelectedSellerType}
              placeholder={t("ecommerce.addShopModal.sellerTypePlaceholder")}
              disabled={!selectedPlatform || !selectedMarket}
              options={availableSellerTypes.map((sellerType) => ({
                value: sellerType,
                label: t(`ecommerce.sellerType.${sellerType}`, { defaultValue: sellerType }),
              }))}
            />
            {matchError && <TkAlert tone="danger">{matchError}</TkAlert>}
          </TkFormStack>
        </TkModalBody>
      ) : (
        <>
          <TkModalBody className="oauth-flow" data-tutorial-id="shops-oauth-flow">
            <div className="oauth-flow-step">
              <span className="oauth-flow-step-num">1</span>
              <span className="oauth-flow-step-text">{t("ecommerce.addShopModal.authLink")}</span>
            </div>
            <div className="auth-link-box">
              <div className="auth-link-url-row">
                <div className="auth-link-url">{oauthAuthUrl}</div>
                <TkCluster justify="end">
                  <TkButton
                    variant="ghost"
                    size="sm"
                    leadingIcon={linkCopied ? <CheckIcon /> : <CopyIcon />}
                    onClick={onCopyAuthUrl}
                  >
                    {linkCopied
                      ? t("ecommerce.addShopModal.copySuccess")
                      : t("ecommerce.addShopModal.copyButton")}
                  </TkButton>
                </TkCluster>
              </div>
            </div>
            <TkAlert tone="info">{t("ecommerce.addShopModal.tooltip")}</TkAlert>
            <div className="oauth-flow-step">
              <span className="oauth-flow-step-num">2</span>
              <span className="oauth-flow-step-text">
                {t("ecommerce.addShopModal.waitingAuth")}
              </span>
            </div>
            <TkLoadingState size="inline" label={t("ecommerce.addShopModal.waitingAuth")} />
          </TkModalBody>
          <TkModalFooter
            cancel={
              <TkButton variant="secondary" onClick={onCancelOAuth}>
                {t("common.cancel")}
              </TkButton>
            }
          />
        </>
      )}
      {!oauthWaiting && (
        <TkModalFooter
          data-tutorial-id="shops-connect-actions"
          cancel={
            <TkButton variant="secondary" data-tutorial-id="shops-connect-cancel" onClick={onClose}>
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="primary"
              onClick={() => onConnectShop(selectedPlatformAppId)}
              disabled={oauthLoading || !selectedPlatformAppId}
            >
              {oauthLoading ? t("common.loading") : t("ecommerce.addShopModal.addButton")}
            </TkButton>
          }
        />
      )}
    </Modal>
  );
}
