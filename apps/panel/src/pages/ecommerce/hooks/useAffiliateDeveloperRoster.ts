import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { affiliateBusinessDeveloperSearchTerms } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { useToast } from "../../../components/Toast.js";
import {
  businessDeveloperShopScopeErrorKey,
  scopeShopsFrom,
} from "../../../lib/affiliate-bd-shop-scope.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useWorkspaceTab } from "../../../lib/workspace-tab-context.js";
import {
  AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY,
  AFFILIATE_CREATOR_CHANNEL_CONTACTS_QUERY,
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  ARCHIVE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
  ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_TO_BACKEND_MUTATION,
  ASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION,
  ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION,
  EMAIL_ACCOUNT_BINDINGS_QUERY,
  SET_AFFILIATE_BUSINESS_DEVELOPER_PREFERRED_ACCOUNT_MUTATION,
  UNASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION,
  UNASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION,
  WHATSAPP_ACCOUNT_BINDINGS_QUERY,
  WRITE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
} from "../../../api/shops-queries.js";
import { useMyDeviceId } from "./useDeviceBinding.js";
import { useAffiliateBusinessDevelopers } from "./useAffiliateBusinessDevelopers.js";
import { useServiceExecutors } from "./useServiceExecutors.js";
import { hostSupports } from "../../../host/index.js";
import { backendExecutorErrorKey } from "../../../lib/backend-executor-errors.js";
import {
  assignSavedDeveloperToBackend,
  runsOutreachInCloud,
} from "../affiliate-team-cloud-utils.js";
import {
  fetchAllowlist,
  fetchChannelStatus,
  type ChannelsStatusSnapshot,
} from "../../../api/channels.js";
import { buildAccountsList } from "../../../lib/channel-accounts.js";
import {
  EMPTY_DEVELOPER,
  developerFormFrom,
  isDeveloperFormDirty,
  validDeveloperIntake,
  validDeveloperShopScope,
  writeDeveloperInputFrom,
  type DeveloperForm,
  type DeveloperFormSource,
} from "../affiliate-developer-form.js";
import { UNASSIGNED_ID, type ChannelAccount } from "../components/AffiliateDeveloperChannels.js";

export const DEVELOPER_PAGE_SIZE = 25;

type DeveloperSummary = GQL.AffiliateBusinessDeveloperSummary;
export type ConnectChannel = "WHATSAPP" | "EMAIL" | null;
export type DeveloperDetailTab = "CHANNELS" | "SETTINGS" | "LOGIN";
/** The roster's intake filter: any, accepting new Creators, or paused. */
export type DeveloperIntakeFilter = "" | "ACCEPTING" | "PAUSED";
export type PendingAccountTransfer = {
  channel: "WHATSAPP" | "EMAIL";
  accountId: string;
  displayName?: string | null;
  phoneNumber?: string | null;
  emailAddress?: string | null;
};
export type PendingTeamConfirmation =
  | { kind: "DISCARD_DEVELOPER_CHANGES" }
  | { kind: "ARCHIVE_DEVELOPER"; developerId: string; displayName: string }
  | { kind: "MOVE_ACCOUNT"; channel: "WHATSAPP" | "EMAIL"; accountId: string; nextOwnerId: string }
  | null;

/**
 * The business developer roster of the Affiliate team: the paged BD list, the BD detail (outreach
 * channels, work settings, login), the editor for a new BD, and the account moves between BDs.
 * `detailOnlyDeveloper` opens just one BD's detail, for the Creator list, which shows no roster.
 */
export function useAffiliateDeveloperRoster({
  detailOnlyDeveloper,
  onDetailClose,
}: {
  detailOnlyDeveloper?: GQL.AffiliateBusinessDeveloper;
  onDetailClose?: () => void;
} = {}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const workspace = entityStore.affiliateWorkspace;
  const workspaceTab = useWorkspaceTab();
  const [escalationChannelSnapshot, setEscalationChannelSnapshot] =
    useState<ChannelsStatusSnapshot | null>(null);
  const [escalationRecipientOptions, setEscalationRecipientOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);
  const myDeviceId = useMyDeviceId();
  const serviceExecutors = useServiceExecutors();
  const [developerPage, setDeveloperPage] = useState(0);
  const [developerSearch, setDeveloperSearch] = useState("");
  const [showArchivedDevelopers, setShowArchivedDevelopers] = useState(false);
  // "" means "any" for each of the three roster filters.
  const [developerRegion, setDeveloperRegion] = useState<GQL.ShopRegion | "">("");
  const [developerIntake, setDeveloperIntake] = useState<DeveloperIntakeFilter>("");
  const [developerWorkMode, setDeveloperWorkMode] = useState<GQL.AffiliateAgentAssistanceMode | "">(
    "",
  );
  const [detailSummary, setDetailSummary] = useState<DeveloperSummary | null>(null);
  const [detailTab, setDetailTab] = useState<DeveloperDetailTab>("CHANNELS");
  const [connectChannel, setConnectChannel] = useState<ConnectChannel>(null);
  const [reconnectWhatsAppAccountId, setReconnectWhatsAppAccountId] = useState<string | null>(null);
  const [pendingAccountTransfer, setPendingAccountTransfer] =
    useState<PendingAccountTransfer | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingTeamConfirmation>(null);
  const [transferTargetId, setTransferTargetId] = useState("");
  const [transferBusy, setTransferBusy] = useState(false);
  const [showUnassignedAccounts, setShowUnassignedAccounts] = useState(false);
  const [showProxyPool, setShowProxyPool] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editingDeveloperId, setEditingDeveloperId] = useState<string | null>(null);
  const [form, setForm] = useState<DeveloperForm>(EMPTY_DEVELOPER);
  const [savedDetailForm, setSavedDetailForm] = useState<DeveloperForm | null>(null);
  const deferredDeveloperSearch = useDeferredValue(developerSearch.trim());
  const developerPageSize = detailOnlyDeveloper ? 100 : DEVELOPER_PAGE_SIZE;

  useEffect(() => {
    let cancelled = false;
    fetchChannelStatus(false)
      .then((snapshot) => {
        if (!cancelled) setEscalationChannelSnapshot(snapshot);
      })
      .catch(() => {
        if (!cancelled) setEscalationChannelSnapshot(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const route = form.escalationChannelId.trim();
    const separator = route.indexOf(":");
    if (separator <= 0 || separator === route.length - 1) {
      setEscalationRecipientOptions([]);
      return;
    }
    let cancelled = false;
    fetchAllowlist(route.slice(0, separator), route.slice(separator + 1))
      .then((data) => {
        if (cancelled) return;
        setEscalationRecipientOptions(
          data.allowlist.map((recipientId) => ({
            value: recipientId,
            label: data.labels[recipientId]
              ? `${data.labels[recipientId]} (${recipientId})`
              : recipientId,
          })),
        );
      })
      .catch(() => {
        if (!cancelled) setEscalationRecipientOptions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [form.escalationChannelId]);

  const escalationChannelOptions = useMemo(() => {
    const options = [
      { value: "", label: t("common.none") },
      ...buildAccountsList(entityStore.channelAccounts, escalationChannelSnapshot, t).map(
        ({ channelId, channelLabel, account }) => ({
          value: `${channelId}:${account.accountId}`,
          label: `${channelLabel} - ${account.name || account.accountId}`,
        }),
      ),
    ];
    if (
      form.escalationChannelId &&
      !options.some((option) => option.value === form.escalationChannelId)
    ) {
      options.push({
        value: form.escalationChannelId,
        label: `${form.escalationChannelId} (${t("crons.channelDisconnected")})`,
      });
    }
    return options;
  }, [entityStore.channelAccounts, escalationChannelSnapshot, form.escalationChannelId, t]);
  const visibleEscalationRecipientOptions = useMemo(() => {
    const options = [...escalationRecipientOptions];
    if (
      form.escalationRecipientId &&
      !options.some((option) => option.value === form.escalationRecipientId)
    ) {
      options.push({ value: form.escalationRecipientId, label: form.escalationRecipientId });
    }
    return options;
  }, [escalationRecipientOptions, form.escalationRecipientId]);

  const developersQuery = useAffiliateBusinessDevelopers();
  const developerPageQuery = useQuery<
    { affiliateBusinessDeveloperPage: GQL.AffiliateBusinessDeveloperPage },
    { input: GQL.AffiliateBusinessDeveloperPageInput }
  >(AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY, {
    variables: {
      input: {
        offset: developerPage * developerPageSize,
        limit: developerPageSize,
        search: detailOnlyDeveloper?.displayName ?? (deferredDeveloperSearch || null),
        includeArchived: Boolean(detailOnlyDeveloper) || showArchivedDevelopers,
        // Sent only when set, so the unfiltered request is unchanged. A detail-only
        // lookup finds one developer by name; the roster filters do not apply.
        ...(detailOnlyDeveloper
          ? {}
          : {
              ...(developerRegion ? { region: developerRegion } : {}),
              ...(developerIntake
                ? { acceptingCreators: developerIntake === "ACCEPTING" }
                : {}),
              ...(developerWorkMode ? { agentAssistanceMode: developerWorkMode } : {}),
            }),
      },
    },
    fetchPolicy: "cache-and-network",
  });
  const settingsQuery = useQuery<{
    affiliateOperationalSettings: GQL.AffiliateOperationalSettings;
  }>(AFFILIATE_OPERATIONAL_SETTINGS_QUERY, {
    skip: Boolean(detailOnlyDeveloper),
    fetchPolicy: "cache-and-network",
  });
  const whatsappQuery = useQuery<{ whatsAppAccountBindings: GQL.WhatsAppAccountBinding[] }>(
    WHATSAPP_ACCOUNT_BINDINGS_QUERY,
    {
      fetchPolicy: "cache-and-network",
    },
  );
  const emailQuery = useQuery<{ emailAccountBindings: GQL.EmailAccountBinding[] }>(
    EMAIL_ACCOUNT_BINDINGS_QUERY,
    { fetchPolicy: "cache-and-network" },
  );
  const channelContactsQuery = useQuery<
    { affiliateCreatorChannelContacts: GQL.AffiliateCreatorChannelContactPage },
    { input: GQL.AffiliateCreatorChannelContactPageInput }
  >(AFFILIATE_CREATOR_CHANNEL_CONTACTS_QUERY, {
    variables: {
      input: {
        businessDeveloperId: detailSummary?.developer.id ?? null,
        includeHistorical: false,
        offset: 0,
        limit: 100,
      },
    },
    skip: !detailSummary?.developer.id,
    fetchPolicy: "cache-and-network",
  });

  useEffect(() => {
    if (settingsQuery.data)
      workspace.setAffiliateOperationalSettings(settingsQuery.data.affiliateOperationalSettings);
  }, [settingsQuery.data, workspace]);
  useEffect(() => {
    if (whatsappQuery.data)
      workspace.replaceAffiliateWhatsAppAccounts(whatsappQuery.data.whatsAppAccountBindings);
  }, [whatsappQuery.data, workspace]);
  useEffect(() => {
    if (emailQuery.data)
      workspace.replaceAffiliateEmailAccounts(emailQuery.data.emailAccountBindings);
  }, [emailQuery.data, workspace]);
  useEffect(() => {
    setDeveloperPage(0);
  }, [
    deferredDeveloperSearch,
    showArchivedDevelopers,
    developerRegion,
    developerIntake,
    developerWorkMode,
  ]);

  const [writeDeveloper, writeState] = useMutation<
    { writeAffiliateBusinessDeveloper: GQL.AffiliateBusinessDeveloper },
    { input: GQL.WriteAffiliateBusinessDeveloperInput }
  >(WRITE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION);
  const [assignDeveloperToBackend] = useMutation<
    { assignAffiliateBusinessDeveloperToBackend: GQL.AffiliateBusinessDeveloper },
    { id: string }
  >(ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_TO_BACKEND_MUTATION);
  const [archiveDeveloper, archiveState] = useMutation<
    { archiveAffiliateBusinessDeveloper: GQL.AffiliateBusinessDeveloper },
    { id: string }
  >(ARCHIVE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION);
  const [assignWhatsapp] = useMutation(ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION);
  const [unassignWhatsapp] = useMutation(UNASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION);
  const [assignEmail] = useMutation(ASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION);
  const [unassignEmail] = useMutation(UNASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION);
  const [setPreferredAccount, preferredAccountState] = useMutation<
    { setAffiliateBusinessDeveloperPreferredAccount: GQL.AffiliateBusinessDeveloper },
    { input: GQL.SetAffiliateBusinessDeveloperPreferredAccountInput }
  >(SET_AFFILIATE_BUSINESS_DEVELOPER_PREFERRED_ACCOUNT_MUTATION);

  const activeDevelopers = workspace.businessDevelopers.filter(
    (developer) => !developer.archivedAt,
  );
  const developerPageData = developerPageQuery.data?.affiliateBusinessDeveloperPage;
  const developerSummaries = developerPageData?.items ?? [];
  const developerTotalCount = developerPageData?.totalCount ?? 0;
  const developerTotalPages = Math.max(1, Math.ceil(developerTotalCount / developerPageSize));
  const detailDeveloper = detailSummary
    ? (workspace.getBusinessDeveloper(detailSummary.developer.id) ?? detailSummary.developer)
    : null;
  const editingDeveloper = editingDeveloperId
    ? workspace.getBusinessDeveloper(editingDeveloperId)
    : null;
  const activeWhatsappAccounts = workspace.whatsappAccounts.filter(
    (account) => account.status !== GQL.WhatsAppAccountStatus.Revoked,
  );
  const activeEmailAccounts = workspace.emailAccounts.filter(
    (account) => account.status !== GQL.EmailAccountStatus.Revoked,
  );
  const detailWhatsapp = detailDeveloper
    ? activeWhatsappAccounts.filter((account) => account.businessDeveloperId === detailDeveloper.id)
    : [];
  const detailEmail = detailDeveloper
    ? activeEmailAccounts.filter((account) => account.businessDeveloperId === detailDeveloper.id)
    : [];
  const detailChannelCount = detailWhatsapp.length + detailEmail.length;
  const detailHealthyChannelCount = [...detailWhatsapp, ...detailEmail].filter(
    (account) => account.status.toLowerCase() === "connected",
  ).length;
  const detailChannelContacts =
    channelContactsQuery.data?.affiliateCreatorChannelContacts.items ?? [];
  const unassignedWhatsapp = activeWhatsappAccounts.filter(
    (account) => !account.businessDeveloperId,
  );
  const unassignedEmail = activeEmailAccounts.filter((account) => !account.businessDeveloperId);
  const totalChannelCount = activeWhatsappAccounts.length + activeEmailAccounts.length;
  const unassignedChannelCount = unassignedWhatsapp.length + unassignedEmail.length;
  const ownerOptions = useMemo(
    () => [
      { value: UNASSIGNED_ID, label: t("ecommerce.affiliateTeam.unassignedOwner") },
      ...activeDevelopers.map((developer) => ({
        value: developer.id,
        label: developer.displayName,
        searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
      })),
    ],
    [activeDevelopers, t],
  );
  const transferOwnerOptions = useMemo(
    () => ownerOptions.filter((option) => option.value !== detailDeveloper?.id),
    [detailDeveloper?.id, ownerOptions],
  );
  const loading =
    developersQuery.loading ||
    developerPageQuery.loading ||
    settingsQuery.loading ||
    whatsappQuery.loading ||
    emailQuery.loading;
  const onboardingComplete = Boolean(workspace.operationalSettings?.onboardingCompletedAt);
  const archiveBlocked = Boolean(
    detailSummary &&
    detailSummary.creatorRelationshipCount +
      detailSummary.whatsappAccountCount +
      detailSummary.emailAccountCount >
      0,
  );
  const detailFormDirty = Boolean(
    detailDeveloper && savedDetailForm && isDeveloperFormDirty(form, savedDetailForm),
  );
  useEffect(() => {
    workspaceTab.setDirty(detailFormDirty);
    return () => workspaceTab.setDirty(false);
  }, [detailFormDirty, workspaceTab.tabId]); // eslint-disable-line react-hooks/exhaustive-deps
  const detailNeedsProfileConfirmation =
    detailDeveloper?.profileStatus ===
    GQL.AffiliateBusinessDeveloperProfileStatus.NeedsConfiguration;

  useEffect(() => {
    if (!detailOnlyDeveloper || detailSummary || developerPageQuery.loading) return;
    const summary = developerSummaries.find((item) => item.developer.id === detailOnlyDeveloper.id);
    if (summary) {
      openDeveloperDetail(summary);
    } else if (developerPageQuery.data && developerPage + 1 < developerTotalPages) {
      setDeveloperPage((page) => page + 1);
    } else if (developerPageQuery.data || developerPageQuery.error) {
      showToast(
        t("common.operationFailed", {
          message: developerPageQuery.error?.message ?? detailOnlyDeveloper.displayName,
        }),
        "error",
      );
      onDetailClose?.();
    }
  }, [
    detailOnlyDeveloper,
    detailSummary,
    developerPageQuery.data,
    developerPageQuery.error,
    developerPageQuery.loading,
    developerPage,
    developerSummaries,
    developerTotalPages,
    onDetailClose,
    showToast,
    t,
  ]);

  useEffect(() => {
    // Apollo clears data while loading a new offset; that is not a one-page result.
    if (developerPageQuery.loading || !developerPageData) return;
    if (developerPage > 0 && developerPage >= developerTotalPages) {
      setDeveloperPage(developerTotalPages - 1);
    }
  }, [developerPage, developerTotalPages, developerPageQuery.loading, developerPageData]);

  const refreshChannelData = useCallback(async () => {
    const [whatsappResult, emailResult, pageResult] = await Promise.all([
      whatsappQuery.refetch(),
      emailQuery.refetch(),
      developerPageQuery.refetch(),
    ]);
    if (detailSummary?.developer.id) await channelContactsQuery.refetch();
    workspace.replaceAffiliateWhatsAppAccounts(whatsappResult.data?.whatsAppAccountBindings ?? []);
    workspace.replaceAffiliateEmailAccounts(emailResult.data?.emailAccountBindings ?? []);
    setDetailSummary((current) => {
      if (!current) return current;
      return (
        pageResult.data?.affiliateBusinessDeveloperPage.items.find(
          (item) => item.developer.id === current.developer.id,
        ) ?? current
      );
    });
  }, [
    channelContactsQuery,
    detailSummary?.developer.id,
    developerPageQuery,
    emailQuery,
    whatsappQuery,
    workspace,
  ]);

  async function handleSetPreferredAccount(channel: "WHATSAPP" | "EMAIL", accountId: string) {
    if (!detailDeveloper) return;
    try {
      const result = await setPreferredAccount({
        variables: {
          input: {
            businessDeveloperId: detailDeveloper.id,
            channel:
              channel === "WHATSAPP"
                ? GQL.AffiliateMessageChannel.Whatsapp
                : GQL.AffiliateMessageChannel.Email,
            accountBindingId: accountId,
          },
        },
      });
      const developer = result.data?.setAffiliateBusinessDeveloperPreferredAccount;
      if (developer) {
        workspace.upsertAffiliateBusinessDeveloper(developer);
        setDetailSummary((current) => (current ? { ...current, developer } : current));
      }
      showToast(
        t("ecommerce.affiliateTeam.preferredAccountSaved", {
          defaultValue: "Preferred sender updated.",
        }),
        "success",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  /** Ids of the shops that exist right now, read from the store at call time. */
  function existingShopIds(): ReadonlySet<string> {
    return new Set(scopeShopsFrom(entityStore.shops).map((shop) => shop.id));
  }

  function openDeveloperDetail(summary: DeveloperSummary) {
    const developer = workspace.getBusinessDeveloper(summary.developer.id) ?? summary.developer;
    const initialForm = developerFormFrom(developer as DeveloperFormSource, existingShopIds());
    setDetailSummary(summary);
    setEditingDeveloperId(developer.id);
    setForm(initialForm);
    setSavedDetailForm(initialForm);
    setConnectChannel(null);
    setReconnectWhatsAppAccountId(null);
    setPendingAccountTransfer(null);
    setTransferTargetId("");
    setDetailTab("CHANNELS");
  }

  function closeDeveloperDetailImmediately() {
    setDetailSummary(null);
    setEditingDeveloperId(null);
    setSavedDetailForm(null);
    setConnectChannel(null);
    setReconnectWhatsAppAccountId(null);
    setPendingAccountTransfer(null);
    setTransferTargetId("");
    setDetailTab("CHANNELS");
    onDetailClose?.();
  }

  function closeDeveloperDetail() {
    if (writeState.loading) return;
    if (detailFormDirty) {
      setPendingConfirmation({ kind: "DISCARD_DEVELOPER_CHANGES" });
      return;
    }
    closeDeveloperDetailImmediately();
  }

  function beginCreateDeveloper() {
    setEditingDeveloperId(null);
    setForm(EMPTY_DEVELOPER);
    setEditing(true);
  }

  async function saveDeveloper() {
    if (!validDeveloperIntake(form)) {
      showToast(t("ecommerce.affiliateTeam.creatorIntakeLimitInvalid"), "error");
      return;
    }
    if (!validDeveloperShopScope(form)) {
      showToast(t("ecommerce.affiliateTeam.shopScopeNothingSelected"), "error");
      return;
    }
    const displayName = form.displayName.trim();
    if (!displayName) {
      showToast(t("ecommerce.affiliateTeam.nameRequired"), "error");
      return;
    }
    // Panel-side enforcement (backend stays permissive, like the shop-level
    // minimum expected sales requirement): an active BD must have an outreach
    // device. Archived BDs are exempt.
    const desktopHost = hostSupports("csBridge");
    const runsInCloud = runsOutreachInCloud({
      desktopHost,
      cloudAvailable: serviceExecutors.affiliate,
      executor: form.executor,
    });
    if (!editingDeveloper?.archivedAt && !runsInCloud && !form.deviceId.trim()) {
      showToast(t("ecommerce.affiliateTeam.deviceRequired"), "error");
      return;
    }
    const updatingExistingDeveloper = Boolean(editingDeveloperId);
    const savingDetail = Boolean(detailSummary && updatingExistingDeveloper);
    try {
      const result = await writeDeveloper({
        variables: {
          input: writeDeveloperInputFrom(form, editingDeveloperId, { includeDevice: desktopHost }),
        },
      });
      let developer = result.data?.writeAffiliateBusinessDeveloper;
      if (!developer) throw new Error("AffiliateBusinessDeveloper was not returned");
      if (runsInCloud) {
        // The save succeeded; a refusal to move outreach to the cloud is reported
        // on its own and does not undo it.
        try {
          developer = (
            await assignSavedDeveloperToBackend(developer, async (id) => {
              const assigned = await assignDeveloperToBackend({ variables: { id } });
              const next = assigned.data?.assignAffiliateBusinessDeveloperToBackend;
              if (!next) throw new Error("AffiliateBusinessDeveloper was not returned");
              return next;
            })
          ).developer;
        } catch (assignError) {
          const executorKey = backendExecutorErrorKey(assignError);
          showToast(
            executorKey
              ? t(executorKey)
              : assignError instanceof Error
                ? assignError.message
                : t("ecommerce.updateFailed"),
            "error",
          );
        }
      }
      workspace.upsertAffiliateBusinessDeveloper(developer);
      setEditing(false);
      if (savingDetail) {
        const savedForm = developerFormFrom(developer, existingShopIds());
        setEditingDeveloperId(developer.id);
        setForm(savedForm);
        setSavedDetailForm(savedForm);
        setDetailSummary((current) => (current ? { ...current, developer } : current));
      } else {
        setEditingDeveloperId(null);
      }
      if (!updatingExistingDeveloper) setDeveloperPage(0);
      await Promise.all([developersQuery.refetch(), developerPageQuery.refetch()]);
      showToast(t("ecommerce.affiliateTeam.saved"), "success");
    } catch (error) {
      const scopeErrorKey = businessDeveloperShopScopeErrorKey(error);
      showToast(
        scopeErrorKey
          ? t(scopeErrorKey)
          : error instanceof Error
            ? error.message
            : t("ecommerce.updateFailed"),
        "error",
      );
    }
  }

  function closeDeveloperEditor() {
    if (writeState.loading) return;
    setEditing(false);
    setEditingDeveloperId(null);
  }

  function handleArchiveDeveloper() {
    if (!detailDeveloper || archiveBlocked) return;
    setPendingConfirmation({
      kind: "ARCHIVE_DEVELOPER",
      developerId: detailDeveloper.id,
      displayName: detailDeveloper.displayName,
    });
  }

  async function archiveDeveloperNow(developerId: string) {
    try {
      const result = await archiveDeveloper({ variables: { id: developerId } });
      if (result.data?.archiveAffiliateBusinessDeveloper) {
        workspace.upsertAffiliateBusinessDeveloper(result.data.archiveAffiliateBusinessDeveloper);
      }
      closeDeveloperDetailImmediately();
      await Promise.all([developersQuery.refetch(), developerPageQuery.refetch()]);
      showToast(t("ecommerce.affiliateTeam.archived"), "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function requestAccountOwnerChange(
    channel: "WHATSAPP" | "EMAIL",
    accountId: string,
    nextOwnerId: string,
  ) {
    setPendingConfirmation({ kind: "MOVE_ACCOUNT", channel, accountId, nextOwnerId });
  }

  async function changeAccountOwner(
    channel: "WHATSAPP" | "EMAIL",
    accountId: string,
    nextOwner: string,
  ): Promise<boolean> {
    try {
      if (channel === "WHATSAPP") {
        if (nextOwner === UNASSIGNED_ID)
          await unassignWhatsapp({ variables: { accountBindingId: accountId } });
        else
          await assignWhatsapp({
            variables: { accountBindingId: accountId, businessDeveloperId: nextOwner },
          });
      } else {
        if (nextOwner === UNASSIGNED_ID)
          await unassignEmail({ variables: { accountBindingId: accountId } });
        else
          await assignEmail({
            variables: { accountBindingId: accountId, businessDeveloperId: nextOwner },
          });
      }
      await refreshChannelData();
      showToast(t("ecommerce.affiliateTeam.accountMoved"), "success");
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      return false;
    }
  }

  function beginAccountTransfer(channel: "WHATSAPP" | "EMAIL", account: ChannelAccount) {
    setPendingAccountTransfer({
      channel,
      accountId: account.id,
      displayName: account.displayName,
      phoneNumber: account.phoneNumber,
      emailAddress: account.emailAddress,
    });
    setTransferTargetId("");
  }

  async function confirmAccountTransfer() {
    if (!pendingAccountTransfer || !transferTargetId) return;
    setTransferBusy(true);
    const moved = await changeAccountOwner(
      pendingAccountTransfer.channel,
      pendingAccountTransfer.accountId,
      transferTargetId,
    );
    setTransferBusy(false);
    if (moved) {
      setPendingAccountTransfer(null);
      setTransferTargetId("");
    }
  }

  function pendingConfirmationTitle(): string {
    switch (pendingConfirmation?.kind) {
      case "DISCARD_DEVELOPER_CHANGES":
        return t("ecommerce.affiliateTeam.unsavedChanges");
      case "ARCHIVE_DEVELOPER":
        return t("ecommerce.affiliateTeam.archive");
      case "MOVE_ACCOUNT":
        return t("ecommerce.affiliateTeam.transferAccount");
      default:
        return "";
    }
  }

  function pendingConfirmationMessage(): string {
    switch (pendingConfirmation?.kind) {
      case "DISCARD_DEVELOPER_CHANGES":
        return t("ecommerce.affiliateTeam.unsavedChangesConfirm");
      case "ARCHIVE_DEVELOPER":
        return t("ecommerce.affiliateTeam.archiveConfirm", {
          name: pendingConfirmation.displayName,
        });
      case "MOVE_ACCOUNT":
        return t("ecommerce.affiliateTeam.transferConfirm");
      default:
        return "";
    }
  }

  function pendingConfirmationLabel(): string {
    switch (pendingConfirmation?.kind) {
      case "ARCHIVE_DEVELOPER":
        return t("ecommerce.affiliateTeam.archive");
      case "MOVE_ACCOUNT":
        return t("ecommerce.affiliateTeam.confirmTransfer");
      default:
        return t("common.close");
    }
  }

  function confirmPendingAction() {
    const confirmation = pendingConfirmation;
    if (!confirmation) return;
    setPendingConfirmation(null);
    switch (confirmation.kind) {
      case "DISCARD_DEVELOPER_CHANGES":
        closeDeveloperDetailImmediately();
        return;
      case "ARCHIVE_DEVELOPER":
        void archiveDeveloperNow(confirmation.developerId);
        return;
      case "MOVE_ACCOUNT":
        void changeAccountOwner(
          confirmation.channel,
          confirmation.accountId,
          confirmation.nextOwnerId,
        );
    }
  }

  function refresh() {
    void Promise.all([
      developersQuery.refetch(),
      developerPageQuery.refetch(),
      settingsQuery.refetch(),
      whatsappQuery.refetch(),
      emailQuery.refetch(),
    ]);
  }

  return {
    refresh,
    loading,
    beginCreateDeveloper,
    overview: {
      onboardingComplete,
      activeDeveloperCount: activeDevelopers.length,
      totalChannelCount,
      unassignedChannelCount,
    },
    list: {
      developerSearch,
      setDeveloperSearch,
      showArchivedDevelopers,
      setShowArchivedDevelopers,
      developerRegion,
      setDeveloperRegion,
      developerIntake,
      setDeveloperIntake,
      developerWorkMode,
      setDeveloperWorkMode,
      deferredDeveloperSearch,
      developerSummaries,
      developerTotalCount,
      developerPage,
      setDeveloperPage,
      developerTotalPages,
      developerLoading: developerPageQuery.loading,
      unassignedChannelCount,
      setShowUnassignedAccounts,
      openDeveloperDetail,
      beginCreateDeveloper,
    },
    detail: {
      detailOnlyDeveloper,
      detailDeveloper,
      detailSummary,
      detailTab,
      setDetailTab,
      detailFormDirty,
      detailNeedsProfileConfirmation,
      detailChannelCount,
      detailHealthyChannelCount,
      detailWhatsapp,
      detailEmail,
      detailChannelContacts,
      channelContactsLoading: channelContactsQuery.loading,
      channelContactsLoaded: Boolean(channelContactsQuery.data),
      connectChannel,
      setConnectChannel,
      setReconnectWhatsAppAccountId,
      handleSetPreferredAccount,
      preferredAccountBusy: preferredAccountState.loading,
      beginAccountTransfer,
      form,
      setForm,
      escalationChannelOptions,
      visibleEscalationRecipientOptions,
      saveDeveloper,
      writeBusy: writeState.loading,
      myDeviceId,
      archiveBlocked,
      archiveBusy: archiveState.loading,
      handleArchiveDeveloper,
      closeDeveloperDetail,
    },
    transfer: {
      pendingAccountTransfer,
      setPendingAccountTransfer,
      transferTargetId,
      setTransferTargetId,
      transferBusy,
      transferOwnerOptions,
      confirmAccountTransfer,
    },
    connect: {
      connectChannel,
      setConnectChannel,
      reconnectWhatsAppAccountId,
      setReconnectWhatsAppAccountId,
      businessDeveloperId: detailDeveloper?.id ?? null,
      refreshChannelData,
    },
    proxyPool: { showProxyPool, setShowProxyPool },
    unassigned: {
      showUnassignedAccounts,
      setShowUnassignedAccounts,
      unassignedWhatsapp,
      unassignedEmail,
      unassignedChannelCount,
      ownerOptions,
      requestAccountOwnerChange,
    },
    editor: {
      editing,
      editingDeveloperName: editingDeveloper?.displayName ?? null,
      closeDeveloperEditor,
      saveDeveloper,
      writeBusy: writeState.loading,
      form,
      setForm,
      myDeviceId,
    },
    confirmation: {
      open: Boolean(pendingConfirmation),
      kind: pendingConfirmation?.kind ?? null,
      cancel: () => setPendingConfirmation(null),
      confirm: confirmPendingAction,
      title: pendingConfirmationTitle(),
      message: pendingConfirmationMessage(),
      label: pendingConfirmationLabel(),
    },
  };
}
