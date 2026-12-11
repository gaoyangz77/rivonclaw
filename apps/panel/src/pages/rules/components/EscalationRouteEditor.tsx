import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkAlert, TkChoiceSelect, TkFormStack } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import { useNoticeRoutePicker } from "../../../hooks/useNoticeRoutePicker.js";
import type { EscalationRouteValue } from "../cs-setting-values.js";

/**
 * Where Customer Service escalations are delivered: a channel account and a recipient on it.
 * Choosing a channel clears the recipient, because a recipient belongs to one channel; the first
 * recipient of the new channel is then filled in, as the shop drawer does.
 */
export const EscalationRouteEditor = observer(function EscalationRouteEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<EscalationRouteValue>) {
  const { t } = useTranslation();
  const channel = value.escalationChannelId;
  const recipient = value.escalationRecipientId;
  const route = useNoticeRoutePicker(channel, recipient);
  const { loadedRecipients } = route;

  // Fills in the first recipient when the route names a channel but no recipient yet; a recipient
  // already chosen is never replaced.
  useEffect(() => {
    const first = loadedRecipients?.ids[0];
    if (loadedRecipients && first && recipient === "") {
      onChange({ escalationChannelId: loadedRecipients.channel, escalationRecipientId: first });
    }
    // Only a read of the recipients fills in; the callback and the recipient are read as they are then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedRecipients]);

  return (
    <TkFormStack gap="sm">
      <TkChoiceSelect
        label={t("tiktokShops.detail.escalationChannel")}
        width="md"
        value={channel}
        onChange={(next) => onChange({ escalationChannelId: next, escalationRecipientId: "" })}
        options={route.channelOptions}
        hint={t("tiktokShops.detail.escalationChannelHint")}
        disabled={disabled}
      />
      <TkChoiceSelect
        label={t("tiktokShops.detail.escalationRecipient")}
        width="md"
        value={recipient}
        onChange={(next) => onChange({ escalationChannelId: channel, escalationRecipientId: next })}
        options={route.recipientOptions}
        hint={route.noRecipients ? t("backendChannels.picker.noRecipients") : undefined}
        disabled={disabled || channel === ""}
      />
      {route.error && <TkAlert tone="warning">{route.error}</TkAlert>}
    </TkFormStack>
  );
});
