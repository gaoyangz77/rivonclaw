import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkButton,
  TkConfirmDialog,
  TkEmptyState,
  TkFormStack,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../components/design-system/index.js";
import { GQL } from "@rivonclaw/core";
import { usePlanFeature } from "../../components/billing/usePlanAccess.js";
import { PlanFeatureNotice } from "../../components/billing/PlanNotices.js";
import {
  consumePendingReturnWizard,
  requestOnboardingWizard,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { AccountCard } from "./components/AccountCard.js";
import { AssignedPeersSection } from "./components/AssignedPeersSection.js";
import { ConnectNotice } from "./components/ConnectNotice.js";
import { FeishuConnectModal } from "./components/FeishuConnectModal.js";
import { WechatConnectModal } from "./components/WechatConnectModal.js";
import {
  BackendChannelsProvider,
  useBackendChannelsController,
  useBackendChannelsStore,
} from "./BackendChannelsProvider.js";
import "./BackendChannelsPage.css";

type Connecting = "FEISHU" | "WECHAT" | null;

function openChats() {
  window.dispatchEvent(new CustomEvent("rivonclaw:open-route", { detail: { path: "/" } }));
}

/** The page without its services: a test supplies the store and controller through `BackendChannelsServices`. */
export const BackendChannelsPageView = observer(function BackendChannelsPageView() {
  const { t } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  // UI-only state: which dialog is open, and which account is being confirmed for disconnect (id and name only).
  const [connecting, setConnecting] = useState<Connecting>(null);
  // Connecting a Feishu app is the Feishu connection feature of the plan (ADR-136 §4).
  const feishuLocked = usePlanFeature(GQL.PlanFeature.FeishuConnection).state === "missing";
  const [disconnecting, setDisconnecting] = useState<{ id: string; name: string } | null>(null);
  const onboarding = useOnboardingState();
  const returnBanner = onboarding.pendingReturnWizard ? (
    <TkAlert
      tone="info"
      data-testid="channels-return-wizard-banner"
      actions={
        <TkButton
          variant="primary"
          size="sm"
          onClick={() => {
            const ret = consumePendingReturnWizard();
            if (!ret) return;
            requestOnboardingWizard(ret.target, ret.step);
            window.dispatchEvent(
              new CustomEvent("rivonclaw:open-route", { detail: { path: ret.returnPath } }),
            );
          }}
        >
          {t("onboardingAssistant.returnToWizardCta")}
        </TkButton>
      }
    >
      {t("onboardingAssistant.returnToWizardBanner")}
    </TkAlert>
  ) : null;

  const header = (
    <TkPageHeader
      title={t("backendChannels.title")}
      description={t("backendChannels.description")}
      actions={
        store.phase === "ready" ? (
          <>
            <TkButton
              variant="secondary"
              disabled={feishuLocked}
              onClick={() => setConnecting("FEISHU")}
            >
              {t("backendChannels.connectFeishu")}
            </TkButton>
            <TkButton variant="primary" onClick={() => setConnecting("WECHAT")}>
              {t("backendChannels.connectWechat")}
            </TkButton>
          </>
        ) : undefined
      }
    />
  );

  if (store.phase === "loading") {
    return (
      <TkPageFrame>
        {header}
        <TkLoadingState label={t("backendChannels.loading")} />
      </TkPageFrame>
    );
  }

  if (store.phase === "disabled") {
    return (
      <TkPageFrame>
        {header}
        <TkEmptyState
          title={t("backendChannels.disabled.title")}
          description={t("backendChannels.disabled.description")}
        />
      </TkPageFrame>
    );
  }

  if (store.phase === "failed") {
    return (
      <TkPageFrame>
        {header}
        <TkAlert
          tone="danger"
          title={t("backendChannels.loadFailed")}
          actions={
            <TkButton size="sm" variant="secondary" onClick={() => void controller.refresh()}>
              {t("backendChannels.retry")}
            </TkButton>
          }
        >
          {store.error}
        </TkAlert>
      </TkPageFrame>
    );
  }

  // Ids and primitives only: a refresh replaces the nodes behind them.
  const groups = store.groups.map((group) => ({
    platform: group.platform,
    accountIds: group.accounts.map((account) => account.id),
  }));

  return (
    <TkPageFrame>
      {header}
      {returnBanner}
      <PlanFeatureNotice
        feature={GQL.PlanFeature.FeishuConnection}
        subject={t("backendChannels.connectFeishu")}
      />
      <ConnectNotice />
      {store.error && (
        <TkAlert
          tone="danger"
          actions={
            <TkButton size="sm" variant="ghost" onClick={() => store.setError(null)}>
              {t("agentChat.dismiss")}
            </TkButton>
          }
        >
          {store.error}
        </TkAlert>
      )}
      {groups.map((group) => (
        <TkPanel
          key={group.platform}
          padding="none"
          as="section"
          data-testid={`group-${group.platform}`}
        >
          <TkPanelHeader
            headingLevel={2}
            title={t(`backendChannels.platform.${group.platform}.name`)}
            description={t(`backendChannels.platform.${group.platform}.description`)}
          />
          <TkPanelBody>
            {group.accountIds.length === 0 ? (
              <TkEmptyState title={t(`backendChannels.empty.${group.platform}`)} />
            ) : (
              <TkFormStack gap="lg">
                {group.accountIds.map((id) => (
                  <AccountCard key={id} accountId={id} onDisconnect={setDisconnecting} />
                ))}
              </TkFormStack>
            )}
          </TkPanelBody>
        </TkPanel>
      ))}
      {!store.isOwner && (
        <TkPanel padding="none" as="section">
          <TkPanelBody>
            <AssignedPeersSection />
          </TkPanelBody>
        </TkPanel>
      )}
      <TkText as="p" tone="secondary">
        {t("backendChannels.chatsHint")}{" "}
        <TkButton size="sm" variant="ghost" onClick={openChats}>
          {t("backendChannels.openChats")}
        </TkButton>
      </TkText>

      {connecting === "FEISHU" && <FeishuConnectModal onClose={() => setConnecting(null)} />}
      {connecting === "WECHAT" && <WechatConnectModal onClose={() => setConnecting(null)} />}
      <TkConfirmDialog
        isOpen={disconnecting !== null}
        title={t("backendChannels.account.confirm.title")}
        message={
          disconnecting
            ? `${disconnecting.name}: ${t("backendChannels.account.confirm.message")}`
            : ""
        }
        confirmLabel={t("backendChannels.account.confirm.confirm")}
        cancelLabel={t("backendChannels.account.confirm.cancel")}
        onCancel={() => setDisconnecting(null)}
        onConfirm={() => {
          const target = disconnecting;
          setDisconnecting(null);
          if (target) void controller.disconnect(target.id);
        }}
      />
    </TkPageFrame>
  );
});

/**
 * The channels page on the browser host: Feishu apps and WeChat bots that run on the backend
 * (ADR-123 decisions 12 and 13). Desktop keeps its own channels page in `pages/channels/`.
 */
export function BackendChannelsPage() {
  return (
    <BackendChannelsProvider>
      <BackendChannelsPageView />
    </BackendChannelsProvider>
  );
}
