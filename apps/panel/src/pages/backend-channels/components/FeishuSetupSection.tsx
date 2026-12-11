import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import type { TFunction } from "i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkItemList,
  TkItemListRow,
  TkSection,
  TkStack,
  TkText,
} from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import {
  feishuConsoleUrl,
  setupItemConsolePage,
  setupStatusTone,
} from "../backend-channels-format.js";
import {
  useBackendChannelsController,
  useBackendChannelsStore,
} from "../BackendChannelsProvider.js";

/** A check younger than this reads "just checked". */
const JUST_NOW_MS = 60_000;

/** What a row says: its status in the seller's words, and, when something is to do, one line about it. */
interface RowText {
  statusText: string;
  detail?: string;
}

/** Plain values of one row, read from the store during render (no node leaves the render). */
interface RowView {
  key: string;
  status: string;
  missingScopes: string[];
  cardCallbackProblem: string | null;
  visiblePeople: number | null;
  visibleDepartments: number | null;
  visibleGroups: number | null;
  onlyCreator: boolean | null;
}

function visibilityParts(row: RowView, t: TFunction): string {
  const parts: string[] = [];
  if (row.visiblePeople)
    parts.push(t("backendChannels.setup.visibility.people", { n: row.visiblePeople }));
  if (row.visibleDepartments)
    parts.push(t("backendChannels.setup.visibility.departments", { n: row.visibleDepartments }));
  if (row.visibleGroups)
    parts.push(t("backendChannels.setup.visibility.groups", { n: row.visibleGroups }));
  return parts.join(t("backendChannels.setup.visibility.separator"));
}

function rowText(row: RowView, versionLabel: string | null, t: TFunction): RowText {
  const k = (key: string, values?: Record<string, unknown>) =>
    t(`backendChannels.setup.${key}`, values);
  if (row.status === "NOT_CHECKED") return { statusText: k("notChecked") };
  switch (row.key) {
    case "PERMISSIONS":
      return row.status === "OK"
        ? { statusText: k("permissions.ok") }
        : { statusText: k("permissions.missing", { scopes: row.missingScopes.join(", ") }) };
    case "MESSAGE_EVENT":
      return row.status === "OK"
        ? { statusText: k("messageEvent.ok") }
        : { statusText: k("messageEvent.missing") };
    case "CARD_CALLBACK":
      if (row.status === "OK") return { statusText: k("cardCallback.ok") };
      return row.cardCallbackProblem === "URL"
        ? { statusText: k("cardCallback.url"), detail: k("cardCallback.detail") }
        : { statusText: k("cardCallback.notSubscribed"), detail: k("cardCallback.detail") };
    case "PUBLISHED":
      return row.status === "OK"
        ? { statusText: k("published.ok", { version: versionLabel ?? "" }) }
        : { statusText: k("published.no"), detail: k("published.detail") };
    case "VISIBILITY":
      return row.status === "NOTICE"
        ? { statusText: k("visibility.onlyCreator"), detail: k("visibility.detail") }
        : { statusText: visibilityParts(row, t) || k("visibility.set") };
    default:
      // SELF_MANAGE_PERMISSION
      return { statusText: k("selfManage.missing"), detail: k("selfManage.detail") };
  }
}

const ACTION_LABEL_KEYS: Record<string, string> = {
  PERMISSIONS: "actions.auth",
  SELF_MANAGE_PERMISSION: "actions.auth",
  MESSAGE_EVENT: "actions.event",
  CARD_CALLBACK: "actions.callback",
  PUBLISHED: "actions.version",
  VISIBILITY: "actions.colleagues",
};

/**
 * The Feishu setup of one account: the result of the backend reading the app's configuration from Feishu,
 * as a checklist with a link to the console page that fixes each row, and a button to check again.
 */
export const FeishuSetupSection = observer(function FeishuSetupSection({
  accountId,
}: {
  accountId: string;
}) {
  const { t, i18n } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  // UI-only flags: a check in flight, and the READY list opened.
  const [checking, setChecking] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const account = store.accountById(accountId);
  if (!account || account.platform !== "FEISHU") return null;

  const domain = account.feishuDomain;
  const appId = account.platformAccountId;
  const setup = account.feishuSetup;

  async function check() {
    setChecking(true);
    try {
      await controller.checkFeishuSetup(accountId);
    } finally {
      setChecking(false);
    }
  }

  const checkButton = (label: string, testId: string) => (
    <TkButton
      size="sm"
      variant="secondary"
      onClick={check}
      loading={checking}
      disabled={checking}
      data-testid={testId}
    >
      {label}
    </TkButton>
  );
  const title = t("backendChannels.setup.title");

  if (!setup) {
    return (
      <TkSection aria-label={title} title={title} data-testid={`setup-${accountId}`}>
        <TkStack gap="sm">
          <TkText as="p" tone="secondary" data-testid={`setup-never-${accountId}`}>
            {t("backendChannels.setup.neverChecked")}
          </TkText>
          <div>{checkButton(t("backendChannels.setup.check"), `setup-check-${accountId}`)}</div>
        </TkStack>
      </TkSection>
    );
  }

  const checkedMs = new Date(setup.checkedAt).getTime();
  const checkedLabel =
    Date.now() - checkedMs < JUST_NOW_MS
      ? t("backendChannels.setup.justNow")
      : t("backendChannels.setup.checkedAt", {
          time: formatShortDateTime(setup.checkedAt, i18n.language),
        });
  const counts = [
    setup.needsChangeCount > 0
      ? t("backendChannels.setup.needsChanges", { n: setup.needsChangeCount })
      : null,
    setup.noticeCount > 0 ? t("backendChannels.setup.oneToReview") : null,
  ].filter((part): part is string => part !== null);
  const meta = [checkedLabel, ...counts].join(" · ");
  const recheck = checkButton(t("backendChannels.setup.recheck"), `setup-recheck-${accountId}`);

  if (setup.outcome === "FAILED") {
    return (
      <TkSection
        aria-label={title}
        title={title}
        description={checkedLabel}
        action={recheck}
        data-testid={`setup-${accountId}`}
      >
        <TkAlert tone="danger" title={t("backendChannels.setup.failed")}>
          <span data-testid={`setup-error-${accountId}`}>{setup.errorMessage}</span>
        </TkAlert>
      </TkSection>
    );
  }

  const versionLabel = setup.versionLabel;
  const rows: RowView[] = setup.orderedItems.map((item) => ({
    key: item.key,
    status: item.status,
    missingScopes: [...item.missingScopes],
    cardCallbackProblem: item.cardCallbackProblem,
    visiblePeople: item.visiblePeople,
    visibleDepartments: item.visibleDepartments,
    visibleGroups: item.visibleGroups,
    onlyCreator: item.onlyCreator,
  }));
  const allReady = setup.outcome === "READY" && setup.noticeCount === 0;

  return (
    <TkSection
      aria-label={title}
      title={title}
      description={meta}
      action={recheck}
      data-testid={`setup-${accountId}`}
    >
      {allReady && !expanded ? (
        <TkStack gap="sm">
          <TkText as="p" data-testid={`setup-ready-${accountId}`}>
            {t("backendChannels.setup.allReady")}
          </TkText>
          <div>
            <TkButton
              size="sm"
              variant="ghost"
              onClick={() => setExpanded(true)}
              data-testid={`setup-toggle-${accountId}`}
            >
              {t("backendChannels.setup.showRows")}
            </TkButton>
          </div>
        </TkStack>
      ) : (
        <TkStack gap="sm">
          <TkItemList divided>
            {rows.map((row) => {
              const text = rowText(row, versionLabel, t);
              const needsAction = row.status === "NEEDS_CHANGE" || row.status === "NOTICE";
              return (
                <TkItemListRow
                  key={row.key}
                  data-testid={`setup-row-${accountId}-${row.key}`}
                  title={t(`backendChannels.setup.item.${row.key}`)}
                  badges={
                    <TkBadge tone={setupStatusTone(row.status)} dot>
                      {text.statusText}
                    </TkBadge>
                  }
                  description={needsAction ? text.detail : undefined}
                  action={
                    needsAction ? (
                      <a
                        href={feishuConsoleUrl(domain, appId, setupItemConsolePage(row.key))}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`setup-link-${accountId}-${row.key}`}
                      >
                        {t(`backendChannels.setup.${ACTION_LABEL_KEYS[row.key]}`)}
                      </a>
                    ) : undefined
                  }
                />
              );
            })}
          </TkItemList>
          {setup.outcome === "NEEDS_CHANGES" && (
            <TkText as="p" tone="secondary" data-testid={`setup-note-${accountId}`}>
              {t("backendChannels.setup.afterChange")}
            </TkText>
          )}
          {allReady && (
            <div>
              <TkButton
                size="sm"
                variant="ghost"
                onClick={() => setExpanded(false)}
                data-testid={`setup-toggle-${accountId}`}
              >
                {t("backendChannels.setup.hideRows")}
              </TkButton>
            </div>
          )}
        </TkStack>
      )}
    </TkSection>
  );
});
