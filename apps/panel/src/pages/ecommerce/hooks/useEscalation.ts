import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "../../../components/Toast.js";
import { useNoticeRoutePicker } from "../../../hooks/useNoticeRoutePicker.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { hasUpgradeRequired } from "../ecommerce-utils.js";

export function useEscalation(
  selectedShopId: string | null,
  setUpgradePrompt: (v: boolean) => void,
) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const selectedShop = selectedShopId
    ? (entityStore.shops.find((shop) => shop.id === selectedShopId) ?? null)
    : null;

  const [savingEscalation, setSavingEscalation] = useState(false);
  const [draftEscalationChannel, setDraftEscalationChannel] = useState("");
  const [draftEscalationRecipient, setDraftEscalationRecipient] = useState("");
  const pendingUserChannelSaveRef = useRef<string | null>(null);
  const route = useNoticeRoutePicker(draftEscalationChannel, draftEscalationRecipient);
  const { loadedRecipients } = route;

  // Sync draft escalation fields from shop data when shop selection changes
  useEffect(() => {
    const cs = selectedShop?.services?.customerService;
    pendingUserChannelSaveRef.current = null;
    setDraftEscalationChannel(cs?.escalationChannelId ?? "");
    setDraftEscalationRecipient(cs?.escalationRecipientId ?? "");
  }, [
    selectedShop?.id,
    selectedShop?.services?.customerService?.escalationChannelId,
    selectedShop?.services?.customerService?.escalationRecipientId,
  ]);

  function handleError(err: unknown, fallbackKey: string) {
    if (hasUpgradeRequired(err)) {
      setUpgradePrompt(true);
    } else {
      setUpgradePrompt(false);
      showToast(err instanceof Error ? err.message : t(fallbackKey), "error");
    }
  }

  async function handleDraftEscalationChannelChange(value: string) {
    setDraftEscalationChannel(value);
    // Clear recipient when channel changes — the previous recipient is invalid for a different channel
    setDraftEscalationRecipient("");
    pendingUserChannelSaveRef.current = value || null;

    // If user cleared the channel (selected "—"), immediately save both as empty strings
    if (!value) {
      const shopId = selectedShop?.id;
      if (!shopId) return;
      setSavingEscalation(true);
      setUpgradePrompt(false);
      try {
        const shop = entityStore.shops.find((s) => s.id === shopId);
        if (!shop) throw new Error(`Shop ${shopId} not found`);
        await shop.update({
          services: {
            customerService: {
              escalationChannelId: "",
              escalationRecipientId: "",
            },
          },
        });
      } catch (err) {
        handleError(err, "ecommerce.updateFailed");
      } finally {
        setSavingEscalation(false);
      }
    }
  }

  async function handleEscalationRecipientChange(value: string) {
    setDraftEscalationRecipient(value);
    // If user cleared the recipient (selected "—"), don't save — they might be switching
    if (!value) return;
    // Auto-save both channel + recipient when recipient is selected
    const shopId = selectedShop?.id;
    if (!shopId || !draftEscalationChannel) return;
    setSavingEscalation(true);
    setUpgradePrompt(false);
    try {
      const shop = entityStore.shops.find((s) => s.id === shopId);
      if (!shop) throw new Error(`Shop ${shopId} not found`);
      await shop.update({
        services: {
          customerService: {
            escalationChannelId: draftEscalationChannel,
            escalationRecipientId: value,
          },
        },
      });
    } catch (err) {
      handleError(err, "ecommerce.updateFailed");
    } finally {
      setSavingEscalation(false);
    }
  }

  // Auto-select the first recipient for a user-initiated channel change, once its recipients are
  // read. Passive draft syncs from shop data must not write back, or reopening the drawer can revert
  // a just-saved routing change with a stale snapshot. They also must not overwrite the displayed
  // draft recipient; otherwise every reopened drawer shows the first recipient instead of the value
  // stored on the shop.
  useEffect(() => {
    if (!loadedRecipients || pendingUserChannelSaveRef.current !== loadedRecipients.channel) return;
    pendingUserChannelSaveRef.current = null;
    const channel = loadedRecipients.channel;
    const firstRecipient = loadedRecipients.ids[0];
    if (!firstRecipient) return;
    setDraftEscalationRecipient(firstRecipient);
    const shop = entityStore.shops.find((s) => s.id === selectedShopId);
    const cs = shop?.services?.customerService;
    if (
      !shop ||
      (cs?.escalationChannelId === channel && cs?.escalationRecipientId === firstRecipient)
    ) {
      return;
    }
    setSavingEscalation(true);
    shop
      .update({
        services: {
          customerService: {
            escalationChannelId: channel,
            escalationRecipientId: firstRecipient,
          },
        },
      })
      .catch((err: unknown) => handleError(err, "ecommerce.updateFailed"))
      .finally(() => setSavingEscalation(false));
    // Only a read of the recipients fills in; the shop is looked up as it is then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedRecipients]);

  return {
    savingEscalation,
    draftEscalationChannel,
    draftEscalationRecipient,
    escalationChannelSelectOptions: route.channelOptions,
    escalationRecipientOptions: route.recipientOptions,
    loadingChannels: route.loading,
    channelsError: route.error,
    noRecipients: route.noRecipients,
    refreshChannels: route.refresh,
    handleDraftEscalationChannelChange,
    handleEscalationRecipientChange,
  };
}
