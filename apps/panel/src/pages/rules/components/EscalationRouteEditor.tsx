import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkAlert, TkChoiceSelect, TkFormStack } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import { fetchAllowlist, type AllowlistResult } from "../../../api/channels.js";
import { buildAccountsList } from "../../../lib/channel-accounts.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { EscalationRouteValue } from "../cs-setting-values.js";

type Option = { value: string; label: string };

/** Add the current value when it is no longer among the options, so it stays visible. */
function withCurrent(options: Option[], current: string, label: string): Option[] {
  return current && !options.some((option) => option.value === current)
    ? [...options, { value: current, label }]
    : options;
}

/**
 * Where Customer Service escalations are delivered: a channel account and a recipient on it.
 * Choosing a channel clears the recipient, because a recipient belongs to one channel; the first
 * allowlisted recipient of the new channel is then filled in, as the shop drawer does.
 */
export const EscalationRouteEditor = observer(function EscalationRouteEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<EscalationRouteValue>) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const channel = value.escalationChannelId;
  const recipient = value.escalationRecipientId;
  const [allowlist, setAllowlist] = useState<Omit<AllowlistResult, "owners"> | null>(null);
  const [allowlistFailed, setAllowlistFailed] = useState(false);

  // The recipients of the chosen channel account. Fills in the first recipient when the route
  // names a channel but no recipient yet; a recipient already chosen is never replaced.
  useEffect(() => {
    setAllowlist(null);
    setAllowlistFailed(false);
    const separator = channel.indexOf(":");
    if (separator === -1) return;
    let cancelled = false;
    fetchAllowlist(channel.slice(0, separator), channel.slice(separator + 1))
      .then((data) => {
        if (cancelled) return;
        setAllowlist({ allowlist: data.allowlist, labels: data.labels });
        const first = data.allowlist[0];
        if (first && recipient === "") {
          onChange({ escalationChannelId: channel, escalationRecipientId: first });
        }
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("[shop-settings] could not load the escalation recipients", error);
        setAllowlistFailed(true);
      });
    return () => {
      cancelled = true;
    };
    // Only a change of channel loads recipients; the callback and the recipient are read as they are then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel]);

  const channelOptions = withCurrent(
    [
      { value: "", label: t("common.none") },
      ...buildAccountsList(entityStore.channelAccounts, null, t).map(({ channelId, channelLabel, account }) => ({
        value: `${channelId}:${account.accountId}`,
        label: `${channelLabel} - ${account.name || account.accountId}`,
      })),
    ],
    channel,
    `${channel} (${t("crons.channelDisconnected")})`,
  );
  const recipientOptions = withCurrent(
    (allowlist?.allowlist ?? []).map((recipientId) => {
      const name = allowlist?.labels[recipientId];
      return { value: recipientId, label: name ? `${name} (${recipientId})` : recipientId };
    }),
    recipient,
    recipient,
  );

  return (
    <TkFormStack gap="sm">
      <TkChoiceSelect
        label={t("tiktokShops.detail.escalationChannel")}
        width="md"
        value={channel}
        onChange={(next) => onChange({ escalationChannelId: next, escalationRecipientId: "" })}
        options={channelOptions}
        hint={t("tiktokShops.detail.escalationChannelHint")}
        disabled={disabled}
      />
      <TkChoiceSelect
        label={t("tiktokShops.detail.escalationRecipient")}
        width="md"
        value={recipient}
        onChange={(next) => onChange({ escalationChannelId: channel, escalationRecipientId: next })}
        options={recipientOptions}
        disabled={disabled || channel === ""}
      />
      {allowlistFailed && (
        <TkAlert tone="warning">{t("shopSettings.groups.csEscalationRoute.recipientsFailed")}</TkAlert>
      )}
    </TkFormStack>
  );
});
