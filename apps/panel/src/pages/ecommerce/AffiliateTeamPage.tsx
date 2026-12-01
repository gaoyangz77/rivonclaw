import { downloadAffiliateCreatorWorkbook } from "./affiliate-creator-export.js";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { GQL } from "@rivonclaw/core";
import {
  AuthIcon,
  ChannelsIcon,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  DownloadIcon,
  GlobeIcon,
  InfoIcon,
  ModuleIcon,
  RefreshIcon,
  SettingsIcon,
  UserIcon,
  UserPlusIcon,
} from "../../components/icons.js";
import { Select } from "../../components/inputs/Select.js";
import { affiliateBusinessDeveloperSearchTerms } from "../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { LoadingSpinner } from "../../components/LoadingSpinner.js";
import { useToast } from "../../components/Toast.js";
import {
  TkConfirmDialog as ConfirmDialog,
  TkField,
  TkInteractiveTableRow,
  TkModal as Modal,
  TkSegmented,
  TkSwitch,
  TkSwitchControl,
  TkTableFrame,
  TkTabs,
} from "../../components/design-system/index.js";
import {
  SHOP_REGIONS,
  businessDeveloperShopScopeErrorKey,
  isShopScopeDraftChanged,
  isShopScopeDraftSaveable,
  scopeShopsFrom,
  shopScopeDraftFrom,
  shopScopeOfDraft,
  type BusinessDeveloperShopScopeDraft,
} from "../../lib/affiliate-bd-shop-scope.js";
import { formatLocalizedDate } from "../../lib/format-datetime.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceTab } from "../../lib/workspace-tab-context.js";
import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY,
  AFFILIATE_CREATOR_CHANNEL_CONTACTS_QUERY,
  AFFILIATE_CREATOR_PROTECTIONS_QUERY,
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  ARCHIVE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
  ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_TO_BACKEND_MUTATION,
  ASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION,
  ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
  CREATOR_MANUAL_TAGS_QUERY,
  EMAIL_ACCOUNT_BINDINGS_QUERY,
  ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
  IMPORT_AFFILIATE_CREATOR_UPDATES_MUTATION,
  REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION,
  SET_AFFILIATE_BUSINESS_DEVELOPER_PREFERRED_ACCOUNT_MUTATION,
  UNASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION,
  UNASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION,
  WHATSAPP_ACCOUNT_BINDINGS_QUERY,
  WRITE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION,
} from "../../api/shops-queries.js";
import { useMyDeviceId } from "./hooks/useDeviceBinding.js";
import { useServiceExecutors } from "./hooks/useServiceExecutors.js";
import { hostSupports } from "../../host/index.js";
import { backendExecutorErrorKey } from "../../lib/backend-executor-errors.js";
import { assignSavedDeveloperToBackend, runsOutreachInCloud } from "./affiliate-team-cloud-utils.js";
import {
  fetchAllowlist,
  fetchChannelStatus,
  type ChannelsStatusSnapshot,
} from "../../api/channels.js";
import { buildAccountsList } from "../../lib/channel-accounts.js";
import { AffiliateEmailAccountPanel } from "./components/AffiliateEmailAccountPanel.js";
import { AffiliateMessageLookbackPanel } from "./components/AffiliateMessageLookbackPanel.js";
import { AffiliateCreatorBusinessSettingsPanel } from "./components/AffiliateCreatorBusinessSettingsPanel.js";
import { AffiliateApprovalPolicyPanel } from "./components/AffiliateApprovalPolicyPanel.js";
import { AffiliateBusinessDeveloperLoginPanel } from "./components/AffiliateBusinessDeveloperLoginPanel.js";
import { AffiliateBusinessDeveloperShopScopeEditor } from "./components/AffiliateBusinessDeveloperShopScopeEditor.js";
import { AffiliateBusinessDeveloperShopScopeSummary } from "./components/AffiliateBusinessDeveloperShopScopeSummary.js";
import { AffiliateCreatorAddModal } from "./components/AffiliateCreatorAddModal.js";
import { AffiliateCreatorTagCatalogPanel } from "./components/AffiliateCreatorTagCatalogPanel.js";
import { AffiliateTeamStructurePanel } from "./components/AffiliateTeamStructurePanel.js";
import { AffiliateWhatsAppAccountPanel } from "./components/AffiliateWhatsAppAccountPanel.js";
import { AffiliateWhatsAppProxyPanel } from "./components/AffiliateWhatsAppProxyPanel.js";
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import "./components/AffiliateUi.css";
import {
  AFFILIATE_CREATOR_UPDATE_TEMPLATE_HEADERS,
  buildAffiliateDeveloperProvisionBatches,
  buildAffiliateProtectionDeveloperResolutionSeeds,
  buildAffiliateCreatorUpdateImportBatches,
  classifyAffiliateProtectionPreviewRow,
  normalizeAffiliateBusinessDeveloperName,
  parseAffiliateCreatorUpdateRow,
  summarizeAffiliateProtectionAssignments,
  validateAffiliateCreatorUpdateTemplate,
} from "./affiliate-protection-import.js";
import {
  affiliateCreatorUpdateFailureFilename,
  buildAffiliateCreatorUpdateFailureWorkbook,
  buildAffiliateCreatorUpdateTemplateWorkbook,
} from "./affiliate-creator-update-template.js";

const UNASSIGNED_ID = "__UNASSIGNED__";

const DEVELOPER_PAGE_SIZE = 25;
const PROTECTION_PAGE_SIZE = 25;
const PROTECTION_PREVIEW_PAGE_SIZE = 50;
/** Matches the Creator list's chip cap so both tables truncate at the same point. */
const PROTECTION_MANUAL_TAG_CHIP_LIMIT = 3;
const PROTECTION_IMPORT_BATCH_TIMEOUT_MS = 90_000;
export { SHOP_REGIONS };
export const CREATOR_BULK_UPDATE_TEMPLATE_HEADERS = AFFILIATE_CREATOR_UPDATE_TEMPLATE_HEADERS;

type DeveloperSummary = GQL.AffiliateBusinessDeveloperSummary;
type ConnectChannel = "WHATSAPP" | "EMAIL" | null;
type DeveloperDetailTab = "CHANNELS" | "SETTINGS" | "LOGIN";
type TeamPageTab = "TEAM" | "STRUCTURE" | "ASSIGNMENTS" | "SAFETY" | "BUSINESS";
type ProtectionImportView = "ADD" | "RESOLVE" | "PREVIEW";
type ChannelAccount = {
  id: string;
  businessDeveloperId?: string | null;
  status: string;
  displayName?: string | null;
  phoneNumber?: string | null;
  emailAddress?: string | null;
  lastError?: string | null;
};
type PendingAccountTransfer = {
  channel: "WHATSAPP" | "EMAIL";
  accountId: string;
  displayName?: string | null;
  phoneNumber?: string | null;
  emailAddress?: string | null;
};
type PendingTeamConfirmation =
  | { kind: "DISCARD_DEVELOPER_CHANGES" }
  | { kind: "ARCHIVE_DEVELOPER"; developerId: string; displayName: string }
  | { kind: "MOVE_ACCOUNT"; channel: "WHATSAPP" | "EMAIL"; accountId: string; nextOwnerId: string }
  | { kind: "REMOVE_PROTECTION"; protectionId: string; creator: string }
  | null;

/** `regions` / `shopIds` / `shopScopeMode` are the shop access draft (ADR-110). */
export type DeveloperForm = BusinessDeveloperShopScopeDraft & {
  displayName: string;
  creatorDisplayName: string;
  acceptingCreators: boolean;
  creatorIntakeLimitsEnabled: boolean;
  weeklyCreatorLimit: number;
  monthlyCreatorLimit: number;
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode;
  businessPrompt: string;
  /** Outreach device draft; "" means unbound. */
  deviceId: string;
  /** Read-only: which runner serves this developer's outreach (not edited in the form). */
  executor: string | null;
  escalationChannelId: string;
  escalationRecipientId: string;
};

function validIntakeLimit(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
}

/** "Specific shops" with nothing selected would silently mean every shop, so it cannot be saved. */
export function validDeveloperShopScope(form: DeveloperForm): boolean {
  return isShopScopeDraftSaveable(form);
}

export function validDeveloperIntake(form: DeveloperForm): boolean {
  return (
    !form.creatorIntakeLimitsEnabled ||
    (validIntakeLimit(form.weeklyCreatorLimit) && validIntakeLimit(form.monthlyCreatorLimit))
  );
}

export function DeveloperIntakeLimits({
  form,
  setForm,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
}) {
  const { t } = useTranslation();
  if (!form.acceptingCreators) return null;
  // A sub-setting of intake, so it is a nested row of the same card rather than
  // a section of its own. The quota rules sit right under the switch but outside
  // its <label>: TkSwitch's description would fold the whole paragraph into the
  // switch's accessible name.
  return (
    <div className="affiliate-bd-intake-limits">
      <div className="affiliate-bd-intake-limits-head">
        <TkSwitch
          className="affiliate-bd-intake-toggle"
          label={t("ecommerce.affiliateTeam.intakeLimitsEnabled")}
          checked={form.creatorIntakeLimitsEnabled}
          onChange={(checked) => setForm({ ...form, creatorIntakeLimitsEnabled: checked })}
        />
        <p className="affiliate-bd-intake-hint">
          {t("ecommerce.affiliateTeam.creatorIntakeLimitsHint")}
        </p>
      </div>
      {form.creatorIntakeLimitsEnabled && (
        <div className="affiliate-bd-intake-fields">
          {(["weeklyCreatorLimit", "monthlyCreatorLimit"] as const).map((field) => (
            <TkField
              key={field}
              label={t(`ecommerce.affiliateTeam.${field}`)}
              type="number"
              min={1}
              max={2_147_483_647}
              step={1}
              value={form[field] || ""}
              error={
                !validIntakeLimit(form[field])
                  ? t("ecommerce.affiliateTeam.creatorIntakeLimitInvalid")
                  : undefined
              }
              onChange={(event) => setForm({ ...form, [field]: Number(event.target.value) })}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DeveloperCreatorIntake({
  form,
  setForm,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="affiliate-bd-creator-intake">
      <TkSwitch
        className="affiliate-bd-intake-toggle"
        label={t("ecommerce.affiliateTeam.acceptingCreators")}
        checked={form.acceptingCreators}
        onChange={(checked) => setForm({ ...form, acceptingCreators: checked })}
      />
      <DeveloperIntakeLimits form={form} setForm={setForm} />
    </div>
  );
}

type ProtectionPreviewRow = {
  overwrite?: boolean;
  businessDeveloperOnly?: boolean;
  rowNumber: number;
  platform: GQL.ShopPlatform;
  creatorOpenId: string | null;
  username: string | null;
  sellerProvidedUid: string | null;
  sellerNote: string | null;
  businessDeveloperId: string | null;
  businessDeveloperName: string | null;
  protect: boolean;
  protectionNote: string | null;
  manualTagNames: string[];
  error: string | null;
  excluded?: boolean;
  /** The row's cells as uploaded (aligned with the uploaded header row), kept for the failed-rows export. */
  sourceValues: unknown[];
};

type ProtectionImportProgress = {
  completed: number;
  total: number;
  batch: number;
  totalBatches: number;
};

type ProtectionImportPhase =
  | "IDLE"
  | "PARSING"
  | "AWAITING_CONFIRMATION"
  | "PROVISIONING_BDS"
  | "IMPORTING_PROTECTIONS"
  | "COMPLETED"
  | "PARTIAL_FAILED";

type BusinessDeveloperResolution = "CREATE" | "RESTORE" | "MAP" | "UNASSIGNED" | "EXCLUDE" | "";

type BusinessDeveloperResolutionGroup = {
  clientKey: string;
  sourceName: string;
  normalizedSourceName: string;
  proposedName: string;
  rowNumbers: number[];
  archivedDeveloperId: string | null;
  resolution: BusinessDeveloperResolution;
  mappedDeveloperId: string;
  error: string | null;
};

const EMPTY_DEVELOPER: DeveloperForm = {
  displayName: "",
  creatorDisplayName: "",
  shopScopeMode: "ALL",
  regions: [],
  shopIds: [],
  acceptingCreators: true,
  creatorIntakeLimitsEnabled: false,
  weeklyCreatorLimit: 100,
  monthlyCreatorLimit: 500,
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
  businessPrompt: "",
  deviceId: "",
  executor: null,
  escalationChannelId: "",
  escalationRecipientId: "",
};

type DeveloperFormSource = {
  displayName: string;
  creatorDisplayName?: string | null;
  regions: readonly GQL.ShopRegion[];
  shopIds: readonly string[];
  /** Present when the source is an earlier draft rather than a stored developer. */
  shopScopeMode?: BusinessDeveloperShopScopeDraft["shopScopeMode"];
  acceptingCreators: boolean;
  creatorIntakeLimitsEnabled?: boolean;
  weeklyCreatorLimit?: number;
  monthlyCreatorLimit?: number;
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode;
  businessPrompt?: string | null;
  deviceId?: string | null;
  executor?: string | null;
  escalationChannelId?: string | null;
  escalationRecipientId?: string | null;
};

/**
 * @param knownShopIds Shops that still exist. Granted ids outside it are
 *   dropped from the draft so a save never sends a deleted shop.
 */
export function developerFormFrom(
  source: DeveloperFormSource,
  knownShopIds?: ReadonlySet<string>,
): DeveloperForm {
  return {
    displayName: source.displayName,
    creatorDisplayName: source.creatorDisplayName ?? "",
    ...shopScopeDraftFrom(source, knownShopIds),
    acceptingCreators: source.acceptingCreators,
    creatorIntakeLimitsEnabled: source.creatorIntakeLimitsEnabled ?? false,
    weeklyCreatorLimit: source.weeklyCreatorLimit ?? 100,
    monthlyCreatorLimit: source.monthlyCreatorLimit ?? 500,
    agentAssistanceMode: source.agentAssistanceMode,
    businessPrompt: source.businessPrompt ?? "",
    deviceId: source.deviceId ?? "",
    executor: source.executor ?? null,
    escalationChannelId: source.escalationChannelId ?? "",
    escalationRecipientId: source.escalationRecipientId ?? "",
  };
}

export function isDeveloperFormDirty(form: DeveloperForm, source: DeveloperFormSource): boolean {
  return (
    form.displayName.trim() !== source.displayName ||
    form.creatorDisplayName.trim() !== (source.creatorDisplayName?.trim() ?? "") ||
    form.agentAssistanceMode !== source.agentAssistanceMode ||
    form.acceptingCreators !== source.acceptingCreators ||
    form.creatorIntakeLimitsEnabled !== (source.creatorIntakeLimitsEnabled ?? false) ||
    form.weeklyCreatorLimit !== (source.weeklyCreatorLimit ?? 100) ||
    form.monthlyCreatorLimit !== (source.monthlyCreatorLimit ?? 500) ||
    isShopScopeDraftChanged(form, source) ||
    form.businessPrompt.trim() !== (source.businessPrompt?.trim() ?? "") ||
    form.deviceId.trim() !== (source.deviceId?.trim() ?? "") ||
    form.escalationChannelId.trim() !== (source.escalationChannelId?.trim() ?? "") ||
    form.escalationRecipientId.trim() !== (source.escalationRecipientId?.trim() ?? "")
  );
}

export function writeDeveloperInputFrom(
  form: DeveloperForm,
  id?: string | null,
  /** The web host has no device: omitting `deviceId` keeps the current binding. */
  options: { includeDevice?: boolean } = {},
): GQL.WriteAffiliateBusinessDeveloperInput {
  return {
    id: id ?? null,
    displayName: form.displayName.trim(),
    creatorDisplayName: form.creatorDisplayName.trim() || null,
    ...shopScopeOfDraft(form),
    acceptingCreators: form.acceptingCreators,
    creatorIntakeLimitsEnabled: form.creatorIntakeLimitsEnabled,
    weeklyCreatorLimit: validIntakeLimit(form.weeklyCreatorLimit) ? form.weeklyCreatorLimit : 100,
    monthlyCreatorLimit: validIntakeLimit(form.monthlyCreatorLimit)
      ? form.monthlyCreatorLimit
      : 500,
    agentAssistanceMode: form.agentAssistanceMode,
    businessPrompt: form.businessPrompt.trim() || null,
    ...(options.includeDevice === false ? {} : { deviceId: form.deviceId.trim() || null }),
    escalationChannelId: form.escalationChannelId.trim() || null,
    escalationRecipientId: form.escalationRecipientId.trim() || null,
  };
}

function readTeamPageTab(view?: string): TeamPageTab {
  if (view === "structure") return "STRUCTURE";
  if (view === "assignments") return "ASSIGNMENTS";
  if (view === "safety") return "SAFETY";
  if (view === "business") return "BUSINESS";
  return "TEAM";
}

const TEAM_PAGE_TAB_VIEWS: Record<TeamPageTab, string> = {
  TEAM: "team",
  STRUCTURE: "structure",
  ASSIGNMENTS: "assignments",
  SAFETY: "safety",
  BUSINESS: "business",
};

export const AffiliateTeamPage = observer(function AffiliateTeamPage({
  detailOnlyDeveloper,
  onDetailClose,
}: {
  detailOnlyDeveloper?: GQL.AffiliateBusinessDeveloper;
  onDetailClose?: () => void;
} = {}) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const apolloClient = useApolloClient();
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
  const [pageTab, setPageTab] = useState<TeamPageTab>(() =>
    readTeamPageTab(workspaceTab.view.view),
  );
  const [developerPage, setDeveloperPage] = useState(0);
  const [developerSearch, setDeveloperSearch] = useState("");
  const [showArchivedDevelopers, setShowArchivedDevelopers] = useState(false);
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
  const [protectionRows, setProtectionRows] = useState<ProtectionPreviewRow[]>([]);
  const [protectionImportProgress, setProtectionImportProgress] =
    useState<ProtectionImportProgress | null>(null);
  const [protectionImportPhase, setProtectionImportPhase] = useState<ProtectionImportPhase>("IDLE");
  const [protectionImportOperationId, setProtectionImportOperationId] = useState<string | null>(
    null,
  );
  const [developerProvisionRevision, setDeveloperProvisionRevision] = useState(0);
  const [developerResolutionGroups, setDeveloperResolutionGroups] = useState<
    BusinessDeveloperResolutionGroup[]
  >([]);
  const [protectionImportOpen, setProtectionImportOpen] = useState(false);
  const [protectionImportView, setProtectionImportView] = useState<ProtectionImportView>("ADD");
  const [creatorUpdateMode, setCreatorUpdateMode] = useState<"FULL" | "BD_ONLY">("FULL");
  const [protectionImportFileName, setProtectionImportFileName] = useState("");
  /** The uploaded header row, as read; always replaced together with `protectionRows`. */
  const [protectionImportSourceHeaders, setProtectionImportSourceHeaders] = useState<unknown[]>([]);
  const [protectionDragActive, setProtectionDragActive] = useState(false);
  const [protectionPreviewPage, setProtectionPreviewPage] = useState(0);
  const [creatorAddOpen, setCreatorAddOpen] = useState(false);
  const [confirmedProtectionBoundary, setConfirmedProtectionBoundary] = useState(false);
  const [protectionPage, setProtectionPage] = useState(0);
  const [protectionSearch, setProtectionSearch] = useState("");
  const [protectionDeveloperId, setProtectionDeveloperId] = useState("");
  const [protectionResolution, setProtectionResolution] = useState<
    "" | GQL.AffiliateCreatorProtectionResolution
  >("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const deferredDeveloperSearch = useDeferredValue(developerSearch.trim());
  const deferredProtectionSearch = useDeferredValue(protectionSearch.trim());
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

  const developersQuery = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
  });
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
  const protectionQuery = useQuery<
    { affiliateCreatorProtections: GQL.AffiliateCreatorProtectionPage },
    { input: GQL.AffiliateCreatorProtectionPageInput }
  >(AFFILIATE_CREATOR_PROTECTIONS_QUERY, {
    skip: Boolean(detailOnlyDeveloper),
    variables: {
      input: {
        offset: protectionPage * PROTECTION_PAGE_SIZE,
        limit: PROTECTION_PAGE_SIZE,
        search: deferredProtectionSearch || null,
        businessDeveloperId: protectionDeveloperId || null,
        resolution: protectionResolution || null,
      },
    },
    fetchPolicy: "cache-and-network",
  });
  const creatorTagsQuery = useQuery<
    { creatorManualTags: GQL.CreatorManualTag[] },
    { input: GQL.ReadCreatorManualTagsInput }
  >(CREATOR_MANUAL_TAGS_QUERY, {
    skip: Boolean(detailOnlyDeveloper),
    variables: { input: {} },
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
    if (developersQuery.data)
      workspace.replaceAffiliateBusinessDevelopers(
        developersQuery.data.affiliateBusinessDevelopers,
      );
  }, [developersQuery.data, workspace]);
  useEffect(() => {
    if (settingsQuery.data)
      workspace.setAffiliateOperationalSettings(settingsQuery.data.affiliateOperationalSettings);
  }, [settingsQuery.data, workspace]);
  useEffect(
    () => setProtectionPage(0),
    [deferredProtectionSearch, protectionDeveloperId, protectionResolution],
  );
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
  }, [deferredDeveloperSearch, showArchivedDevelopers]);
  useEffect(() => {
    if (!detailOnlyDeveloper) setPageTab(readTeamPageTab(workspaceTab.view.view));
  }, [detailOnlyDeveloper, workspaceTab.view.view]);

  const [writeDeveloper, writeState] = useMutation<
    { writeAffiliateBusinessDeveloper: GQL.AffiliateBusinessDeveloper },
    { input: GQL.WriteAffiliateBusinessDeveloperInput }
  >(WRITE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION);
  const [assignDeveloperToBackend] = useMutation<
    { assignAffiliateBusinessDeveloperToBackend: GQL.AffiliateBusinessDeveloper },
    { id: string }
  >(ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_TO_BACKEND_MUTATION);
  const [ensureDevelopers, ensureDevelopersState] = useMutation<
    { ensureAffiliateBusinessDevelopers: GQL.EnsureAffiliateBusinessDevelopersPayload },
    { input: GQL.EnsureAffiliateBusinessDevelopersInput }
  >(ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION);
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
  const [importCreatorUpdates, importState] = useMutation<
    { importAffiliateCreatorUpdates: GQL.ImportAffiliateCreatorUpdatesPayload },
    { input: GQL.ImportAffiliateCreatorUpdatesInput }
  >(IMPORT_AFFILIATE_CREATOR_UPDATES_MUTATION);
  const [removeProtection, removeProtectionState] = useMutation<
    { removeAffiliateCreatorProtection: GQL.AffiliateCreatorProtectionRemovalPayload },
    { id: string }
  >(REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION);
  const [completeOnboarding, onboardingState] = useMutation<{
    completeAffiliateOperationalOnboarding: GQL.AffiliateOperationalSettings;
  }>(COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION);
  const protectionImportBusy =
    importState.loading || ensureDevelopersState.loading || protectionImportProgress !== null;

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
  const enabledCreatorBusinessRuleCount =
    Number(workspace.operationalSettings?.autoClaimOnSampleApproval === true) +
    Number(workspace.operationalSettings?.autoReleaseOnSampleRejection === true) +
    Number(workspace.operationalSettings?.releaseBeforeSampleExpiryHours != null);
  const protectionData = protectionQuery.data?.affiliateCreatorProtections;
  const protectedCreatorCount =
    (protectionData?.resolvedCount ?? 0) + (protectionData?.unresolvedCount ?? 0);
  const appliedProtectionCount = protectionData?.resolvedCount ?? 0;
  const protectionTotalPages = Math.max(
    1,
    Math.ceil((protectionData?.totalCount ?? 0) / PROTECTION_PAGE_SIZE),
  );
  const protectionPreviewTotalPages = Math.max(
    1,
    Math.ceil(protectionRows.length / PROTECTION_PREVIEW_PAGE_SIZE),
  );
  const visibleProtectionRows = protectionRows.slice(
    protectionPreviewPage * PROTECTION_PREVIEW_PAGE_SIZE,
    (protectionPreviewPage + 1) * PROTECTION_PREVIEW_PAGE_SIZE,
  );
  const protectionPreviewCounts = protectionRows.reduce(
    (counts, row) => {
      const disposition = classifyAffiliateProtectionPreviewRow(row);
      counts[disposition] += 1;
      return counts;
    },
    {
      ERROR: 0,
      EXCLUDED: 0,
      NEEDS_DEVELOPER_DECISION: 0,
      ASSIGNED: 0,
      PROTECTION_ONLY: 0,
    },
  );
  const protectionAssignmentSummary = useMemo(
    () => summarizeAffiliateProtectionAssignments(protectionRows),
    [protectionRows],
  );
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

  useEffect(() => {
    if (protectionPreviewPage > 0 && protectionPreviewPage >= protectionPreviewTotalPages) {
      setProtectionPreviewPage(protectionPreviewTotalPages - 1);
    }
  }, [protectionPreviewPage, protectionPreviewTotalPages]);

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
    const initialForm = developerFormFrom(
      developer as DeveloperFormSource,
      existingShopIds(),
    );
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

  function resetProtectionImportDraft() {
    setProtectionRows([]);
    setCreatorUpdateMode("FULL");
    setProtectionImportProgress(null);
    setProtectionImportPhase("IDLE");
    setProtectionImportOperationId(null);
    setDeveloperProvisionRevision(0);
    setDeveloperResolutionGroups([]);
    setProtectionImportFileName("");
    setProtectionImportSourceHeaders([]);
    setProtectionPreviewPage(0);
  }

  function openProtectionImport() {
    resetProtectionImportDraft();
    setProtectionImportView("ADD");
    setProtectionImportOpen(true);
  }

  function closeProtectionImport() {
    if (protectionImportBusy) return;
    setProtectionImportOpen(false);
    setProtectionDragActive(false);
    resetProtectionImportDraft();
  }

  async function processProtectionFile(file: File) {
    setProtectionImportPhase("PARSING");
    setProtectionImportFileName(file.name);
    try {
      const [developerResult, manualTagCatalogNames] = await Promise.all([
        developersQuery.refetch({ includeArchived: true }),
        refetchManualTagCatalogNames(),
      ]);
      const authoritativeDevelopers = developerResult.data?.affiliateBusinessDevelopers ?? [];
      workspace.replaceAffiliateBusinessDevelopers(authoritativeDevelopers);
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0] ?? ""];
      if (!sheet) throw new Error(t("ecommerce.affiliateTeam.emptySpreadsheet"));
      const sheetRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        defval: "",
        blankrows: false,
      });
      const templateValidation = validateAffiliateCreatorUpdateTemplate(sheetRows[0] ?? []);
      if (!templateValidation.valid) {
        throw new Error(
          t("ecommerce.affiliateTeam.creatorUpdateTemplateUnsupported", {
            missing: templateValidation.missingHeaders.join(", ") || "—",
            unsupported: templateValidation.unsupportedHeaders.join(", ") || "—",
          }),
        );
      }
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      // `rawRows[i]` and `sheetRows[i + 1]` are the same spreadsheet row; the failed-rows
      // export relies on that, so a divergence must stop the import instead of exporting
      // another row's cells.
      if (rawRows.length !== sheetRows.length - 1) {
        throw new Error(
          "Spreadsheet rows could not be read consistently; re-save the file and retry",
        );
      }
      const activeDevelopersByName = new Map(
        authoritativeDevelopers
          .filter((developer) => !developer.archivedAt)
          .map((developer) => [developer.normalizedDisplayName, developer]),
      );
      const seen = new Set<string>();
      const parsed = rawRows.map((raw, index): ProtectionPreviewRow => {
        const row = parseAffiliateCreatorUpdateRow(
          raw,
          manualTagCatalogNames,
          creatorUpdateMode === "BD_ONLY",
        );
        const creatorOpenId = null;
        const username = row.username;
        const developerName = row.businessDeveloperName;
        const normalizedDeveloperName = developerName
          ? normalizeAffiliateBusinessDeveloperName(developerName)
          : "";
        const developer = normalizedDeveloperName
          ? activeDevelopersByName.get(normalizedDeveloperName)
          : null;
        const key = username ? `username:${username.toLowerCase()}` : "";
        let error = creatorUpdateIssueMessage(row, t);
        if (!error && seen.has(key)) error = t("ecommerce.affiliateTeam.duplicateCreator");
        if (key) seen.add(key);
        return {
          rowNumber: index + 2,
          overwrite: true,
          businessDeveloperOnly: creatorUpdateMode === "BD_ONLY",
          platform: GQL.ShopPlatform.TiktokShop,
          creatorOpenId,
          username,
          sellerProvidedUid: row.sellerProvidedUid,
          sellerNote: row.sellerNote,
          businessDeveloperId: developer?.id ?? null,
          businessDeveloperName: developerName,
          protect: row.protect,
          protectionNote: row.protectionNote,
          manualTagNames: row.manualTagNames,
          error,
          sourceValues: sheetRows[index + 1] ?? [],
        };
      });
      const groups: BusinessDeveloperResolutionGroup[] =
        buildAffiliateProtectionDeveloperResolutionSeeds(parsed, authoritativeDevelopers).map(
          (seed) => ({
            ...seed,
            resolution: seed.defaultResolution,
            mappedDeveloperId: "",
            error: null,
          }),
        );
      const operationId = globalThis.crypto?.randomUUID?.() ?? `import-${Date.now()}`;
      setProtectionRows(parsed);
      setProtectionImportSourceHeaders(sheetRows[0] ?? []);
      setProtectionImportOperationId(operationId);
      setDeveloperProvisionRevision(0);
      setDeveloperResolutionGroups(groups);
      setProtectionPreviewPage(0);
      setProtectionImportView("RESOLVE");
      setProtectionImportPhase("AWAITING_CONFIRMATION");
    } catch (error) {
      setProtectionImportPhase("IDLE");
      setProtectionImportFileName("");
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function handleProtectionFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void processProtectionFile(file);
  }

  function handleProtectionDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setProtectionDragActive(false);
    if (protectionImportBusy) return;
    const file = event.dataTransfer.files?.[0];
    if (file) void processProtectionFile(file);
  }

  async function refreshAfterCreatorAdded() {
    try {
      await Promise.all([
        protectionQuery.refetch(),
        developersQuery.refetch(),
        developerPageQuery.refetch(),
      ]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function updateDeveloperResolutionGroup(
    clientKey: string,
    patch: Partial<BusinessDeveloperResolutionGroup>,
  ) {
    setDeveloperResolutionGroups((groups) =>
      groups.map((group) =>
        group.clientKey === clientKey ? { ...group, ...patch, error: patch.error ?? null } : group,
      ),
    );
  }

  async function confirmDeveloperResolutions() {
    const unresolved = developerResolutionGroups.some(
      (group) => !group.resolution || (group.resolution === "MAP" && !group.mappedDeveloperId),
    );
    if (unresolved || !protectionImportOperationId) return;
    if (developerResolutionGroups.length === 0) {
      setProtectionImportView("PREVIEW");
      setProtectionPreviewPage(0);
      setProtectionImportPhase("IDLE");
      return;
    }

    const provisionTargets = new Map<
      string,
      {
        clientKey: string;
        displayName: string;
        action: GQL.AffiliateBusinessDeveloperProvisionAction;
        groupKeys: string[];
      }
    >();
    const targetKeyByGroup = new Map<string, string>();
    for (const group of developerResolutionGroups) {
      if (group.resolution !== "CREATE" && group.resolution !== "RESTORE") continue;
      const normalizedTargetName = normalizeAffiliateBusinessDeveloperName(group.proposedName);
      const existing = provisionTargets.get(normalizedTargetName);
      const action =
        group.resolution === "RESTORE"
          ? GQL.AffiliateBusinessDeveloperProvisionAction.RestoreArchived
          : GQL.AffiliateBusinessDeveloperProvisionAction.CreateIfMissing;
      if (existing && existing.action !== action) {
        updateDeveloperResolutionGroup(group.clientKey, {
          error: t("ecommerce.affiliateTeam.conflictingDeveloperResolution"),
        });
        return;
      }
      const target = existing ?? {
        clientKey: group.clientKey,
        displayName: group.proposedName,
        action,
        groupKeys: [],
      };
      target.groupKeys.push(group.clientKey);
      provisionTargets.set(normalizedTargetName, target);
      targetKeyByGroup.set(group.clientKey, target.clientKey);
    }

    setProtectionImportPhase("PROVISIONING_BDS");
    try {
      const targets = [...provisionTargets.values()];
      const provisionResults: GQL.AffiliateBusinessDeveloperProvisionResult[] = [];
      const operationBaseKey =
        developerProvisionRevision === 0
          ? `${protectionImportOperationId}:business-developers`
          : `${protectionImportOperationId}:business-developers:revision-${developerProvisionRevision}`;
      const targetBatches = buildAffiliateDeveloperProvisionBatches(targets);
      for (const [batchIndex, batch] of targetBatches.entries()) {
        const result = await ensureDevelopers({
          variables: {
            input: {
              idempotencyKey:
                targetBatches.length === 1
                  ? operationBaseKey
                  : `${operationBaseKey}:batch-${batchIndex + 1}`,
              entries: batch.map((target) => ({
                clientKey: target.clientKey,
                displayName: target.displayName,
                action: target.action,
              })),
            },
          },
        });
        const payload = result.data?.ensureAffiliateBusinessDevelopers;
        if (!payload?.completed) throw new Error(t("ecommerce.updateFailed"));
        provisionResults.push(...payload.results);
      }
      const provisionResultByKey = new Map(provisionResults.map((item) => [item.clientKey, item]));
      const rejectedGroups = new Map<string, { message: string; errorCode: string | null }>();
      for (const target of targets) {
        const provisioned = provisionResultByKey.get(target.clientKey);
        if (
          !provisioned?.developer ||
          provisioned.disposition === GQL.AffiliateBusinessDeveloperProvisionDisposition.Rejected
        ) {
          const reason = provisioned?.errorMessage ?? t("ecommerce.updateFailed");
          target.groupKeys.forEach((groupKey) =>
            rejectedGroups.set(groupKey, {
              message: reason,
              errorCode: provisioned?.errorCode ?? null,
            }),
          );
        } else {
          workspace.upsertAffiliateBusinessDeveloper(provisioned.developer);
        }
      }
      if (rejectedGroups.size > 0) {
        setDeveloperResolutionGroups((groups) =>
          groups.map((group) => {
            const rejection = rejectedGroups.get(group.clientKey);
            if (!rejection) return group;
            return {
              ...group,
              archivedDeveloperId:
                rejection.errorCode === "ARCHIVED_CONFLICT"
                  ? (group.archivedDeveloperId ?? "archived-conflict")
                  : group.archivedDeveloperId,
              resolution: rejection.errorCode === "ARCHIVED_CONFLICT" ? "" : group.resolution,
              error: rejection.message,
            };
          }),
        );
        setDeveloperProvisionRevision((revision) => revision + 1);
        setProtectionImportPhase("AWAITING_CONFIRMATION");
        return;
      }

      const groupBySourceName = new Map(
        developerResolutionGroups.map((group) => [group.normalizedSourceName, group]),
      );
      const resolvedRows = protectionRows.map((row): ProtectionPreviewRow => {
        if (!row.businessDeveloperName || row.businessDeveloperId || row.error) return row;
        const group = groupBySourceName.get(
          normalizeAffiliateBusinessDeveloperName(row.businessDeveloperName),
        );
        if (!group) return row;
        if (group.resolution === "EXCLUDE") {
          return { ...row, excluded: true, businessDeveloperId: null };
        }
        if (group.resolution === "UNASSIGNED") {
          return {
            ...row,
            businessDeveloperId: null,
            businessDeveloperName: null,
            error:
              row.overwrite || row.protect || row.manualTagNames.length > 0
                ? null
                : t("ecommerce.affiliateTeam.creatorUpdateNoOperations"),
          };
        }
        if (group.resolution === "MAP") {
          const mapped = activeDevelopers.find(
            (developer) => developer.id === group.mappedDeveloperId,
          );
          return {
            ...row,
            businessDeveloperId: group.mappedDeveloperId,
            businessDeveloperName: mapped?.displayName ?? row.businessDeveloperName,
          };
        }
        const targetKey = targetKeyByGroup.get(group.clientKey);
        const provisioned = targetKey ? provisionResultByKey.get(targetKey) : null;
        return {
          ...row,
          businessDeveloperId: provisioned?.developer?.id ?? null,
          businessDeveloperName: provisioned?.developer?.displayName ?? row.businessDeveloperName,
        };
      });
      setProtectionRows(resolvedRows);
      setProtectionImportView("PREVIEW");
      setProtectionPreviewPage(0);
      setProtectionImportPhase("IDLE");
      await Promise.all([developersQuery.refetch(), developerPageQuery.refetch()]);
    } catch (error) {
      setProtectionImportPhase("AWAITING_CONFIRMATION");
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function submitProtectionRows() {
    const operationId =
      protectionImportOperationId ?? globalThis.crypto?.randomUUID?.() ?? `import-${Date.now()}`;
    if (!protectionImportOperationId) setProtectionImportOperationId(operationId);
    await submitResolvedProtectionRows(protectionRows, operationId);
  }

  async function submitResolvedProtectionRows(rows: ProtectionPreviewRow[], importBatchId: string) {
    const validRows = rows.filter((row) => !row.error && !row.excluded);
    if (!validRows.length) return;
    const entries: GQL.ImportAffiliateCreatorUpdateEntryInput[] = validRows.map((row) => ({
      platform: row.platform,
      creatorOpenId: row.creatorOpenId,
      username: row.username,
      sellerProvidedUid: row.sellerProvidedUid,
      sellerNote: row.sellerNote,
      businessDeveloperId: row.businessDeveloperId,
      overwrite: row.overwrite === true,
      businessDeveloperOnly: row.businessDeveloperOnly === true,
      protect: row.protect,
      protectionNote: row.protectionNote,
      manualTagNames: row.manualTagNames,
    }));
    let batches: ReturnType<typeof buildAffiliateCreatorUpdateImportBatches>;
    try {
      batches = buildAffiliateCreatorUpdateImportBatches(entries, importBatchId);
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
      return;
    }
    const attemptedRowNumbers = new Set(validRows.map((row) => row.rowNumber));
    const completedRowNumbers = new Set<number>();
    const rejectedRows = new Map<number, string>();
    const invalidRowCount = rows.length - validRows.length;
    let appliedCount = 0;
    let noOpCount = 0;
    let manualTagAssignmentsAdded = 0;
    let completedCount = 0;
    setProtectionImportPhase("IMPORTING_PROTECTIONS");
    setProtectionImportProgress({
      completed: 0,
      total: validRows.length,
      batch: 1,
      totalBatches: batches.length,
    });
    try {
      for (const [batchIndex, batch] of batches.entries()) {
        const controller = new AbortController();
        const timeout = window.setTimeout(
          () => controller.abort(),
          PROTECTION_IMPORT_BATCH_TIMEOUT_MS,
        );
        let result: Awaited<ReturnType<typeof importCreatorUpdates>>;
        try {
          result = await importCreatorUpdates({
            variables: {
              input: {
                importBatchId,
                entries: batch.entries,
              },
            },
            context: {
              fetchOptions: {
                signal: controller.signal,
              },
            },
          });
        } catch (error) {
          if (controller.signal.aborted) {
            throw new Error(
              t("ecommerce.affiliateTeam.protectionImportBatchTimeout", {
                batch: batchIndex + 1,
                total: batches.length,
              }),
            );
          }
          throw error;
        } finally {
          window.clearTimeout(timeout);
        }
        const payload = result.data?.importAffiliateCreatorUpdates;
        if (!payload) throw new Error(t("ecommerce.updateFailed"));
        const resultByIndex = new Map(payload.results.map((item) => [item.index, item]));
        if (
          payload.results.length !== batch.entries.length ||
          resultByIndex.size !== batch.entries.length ||
          batch.entries.some((_, index) => !resultByIndex.has(index))
        ) {
          throw new Error(
            "Affiliate Creator update response did not contain exactly one result per row",
          );
        }
        appliedCount += payload.appliedCount;
        noOpCount += payload.noOpCount;
        manualTagAssignmentsAdded += payload.manualTagAssignmentsAdded;
        for (let index = 0; index < batch.entries.length; index += 1) {
          const item = resultByIndex.get(index)!;
          const sourceRow = validRows[batch.startIndex + index];
          if (!sourceRow) throw new Error(`Affiliate Creator update row ${index} is missing`);
          if (
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Applied ||
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.NoOp
          ) {
            completedRowNumbers.add(sourceRow.rowNumber);
          } else if (
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Rejected ||
            item.status === GQL.AffiliateCreatorBulkUpdateStatus.Failed
          ) {
            rejectedRows.set(sourceRow.rowNumber, item.reason || item.status);
          } else {
            throw new Error(`Unknown Affiliate Creator update status: ${String(item.status)}`);
          }
        }
        completedCount += batch.entries.length;
        setProtectionImportProgress({
          completed: completedCount,
          total: validRows.length,
          batch: Math.min(batchIndex + 2, batches.length),
          totalBatches: batches.length,
        });
      }
      setProtectionRows((currentRows) =>
        currentRows.flatMap((row) => {
          if (!attemptedRowNumbers.has(row.rowNumber)) return [row];
          const rejection = rejectedRows.get(row.rowNumber);
          return rejection ? [{ ...row, error: rejection }] : [];
        }),
      );
      await Promise.all([
        protectionQuery.refetch(),
        developersQuery.refetch(),
        developerPageQuery.refetch(),
        apolloClient.refetchQueries({ include: [CREATOR_MANUAL_TAGS_QUERY] }),
      ]);
      showToast(
        t("ecommerce.affiliateTeam.creatorUpdatesImported", {
          applied: appliedCount,
          noOp: noOpCount,
          tagAssignments: manualTagAssignmentsAdded,
        }),
        rejectedRows.size > 0 || invalidRowCount > 0 ? "warning" : "success",
      );
      setProtectionImportPhase("COMPLETED");
      if (rejectedRows.size === 0 && invalidRowCount === 0) {
        setProtectionImportOpen(false);
        resetProtectionImportDraft();
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : t("ecommerce.updateFailed");
      setProtectionRows((currentRows) =>
        currentRows.flatMap((row) => {
          if (completedRowNumbers.has(row.rowNumber)) return [];
          const rejection = rejectedRows.get(row.rowNumber);
          return rejection ? [{ ...row, error: rejection }] : [row];
        }),
      );
      showToast(
        completedCount > 0
          ? t("ecommerce.affiliateTeam.protectionImportPartialFailure", {
              completed: completedCount,
              total: validRows.length,
              reason,
            })
          : reason,
        "error",
      );
      setProtectionImportPhase("PARTIAL_FAILED");
    } finally {
      setProtectionImportProgress(null);
    }
  }

  function requestRemovePersistedProtection(protection: GQL.AffiliateCreatorProtection) {
    const creator = protection.username
      ? `@${protection.username}`
      : (protection.creatorOpenId ?? protection.id);
    setPendingConfirmation({ kind: "REMOVE_PROTECTION", protectionId: protection.id, creator });
  }

  async function removePersistedProtection(protectionId: string) {
    try {
      await removeProtection({ variables: { id: protectionId } });
      await protectionQuery.refetch();
      showToast(
        t("ecommerce.affiliateTeam.protectionRemoved", { defaultValue: "Protection removed" }),
        "success",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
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
      case "REMOVE_PROTECTION":
        return t("ecommerce.affiliateTeam.removeProtection", { defaultValue: "Remove protection" });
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
      case "REMOVE_PROTECTION":
        return t("ecommerce.affiliateTeam.removeProtectionConfirm", {
          creator: pendingConfirmation.creator,
          defaultValue: `Remove protection for ${pendingConfirmation.creator}? Existing work may become eligible for AI immediately.`,
        });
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
      case "REMOVE_PROTECTION":
        return t("common.remove");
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
        return;
      case "REMOVE_PROTECTION":
        void removePersistedProtection(confirmation.protectionId);
    }
  }

  async function finishOnboarding() {
    if (!confirmedProtectionBoundary) return;
    try {
      const result = await completeOnboarding();
      if (result.data?.completeAffiliateOperationalOnboarding) {
        workspace.setAffiliateOperationalSettings(
          result.data.completeAffiliateOperationalOnboarding,
        );
      }
      showToast(t("ecommerce.affiliateTeam.onboardingCompleted"), "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  /**
   * The seller's current manual tag names, read fresh from the backend. The
   * template dropdown and the import preview both enforce this vocabulary, so a
   * stale cache would reject a tag created moments ago or offer a deleted one.
   */
  async function refetchManualTagCatalogNames(): Promise<string[]> {
    const result = await creatorTagsQuery.refetch();
    if (!result.data) throw new Error("Creator manual tag catalogue is unavailable");
    return result.data.creatorManualTags.map((tag) => tag.name);
  }

  async function downloadTemplate() {
    try {
      const [manualTagNames, { default: ExcelJS }] = await Promise.all([
        refetchManualTagCatalogNames(),
        import("exceljs"),
      ]);
      const workbook = buildAffiliateCreatorUpdateTemplateWorkbook(ExcelJS, t, manualTagNames);
      await downloadAffiliateCreatorWorkbook(workbook, "affiliate-creator-bulk-update.xlsx");
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  async function exportFailedProtectionRows() {
    // Snapshot plain values before awaiting; the draft may change while exceljs loads.
    const failedRows = protectionRows.flatMap((row) =>
      classifyAffiliateProtectionPreviewRow(row) === "ERROR" && row.error
        ? [{ rowNumber: row.rowNumber, reason: row.error, sourceValues: row.sourceValues }]
        : [],
    );
    const sourceHeaders = protectionImportSourceHeaders;
    const filename = affiliateCreatorUpdateFailureFilename(protectionImportFileName);
    try {
      const { default: ExcelJS } = await import("exceljs");
      const workbook = buildAffiliateCreatorUpdateFailureWorkbook(
        ExcelJS,
        t,
        sourceHeaders,
        failedRows,
      );
      await downloadAffiliateCreatorWorkbook(workbook, filename);
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function removeProtectionRow(rowNumber: number) {
    setProtectionRows((rows) => rows.filter((row) => row.rowNumber !== rowNumber));
    const remainingGroups = developerResolutionGroups
      .map((group) => ({
        ...group,
        rowNumbers: group.rowNumbers.filter((candidate) => candidate !== rowNumber),
      }))
      .filter((group) => group.rowNumbers.length > 0);
    setDeveloperResolutionGroups(remainingGroups);
    if (protectionImportPhase === "AWAITING_CONFIRMATION" && remainingGroups.length === 0) {
      setProtectionImportPhase("IDLE");
      setProtectionImportView("PREVIEW");
    }
  }

  function selectPageTab(nextTab: TeamPageTab, focusTab = false) {
    if (nextTab !== pageTab) {
      if (!detailOnlyDeveloper) {
        workspaceTab.setView({
          ...workspaceTab.view,
          view: TEAM_PAGE_TAB_VIEWS[nextTab],
        });
      }
      setPageTab(nextTab);
    }
    if (focusTab) {
      window.requestAnimationFrame(() => {
        document.getElementById(`affiliate-team-tab-${nextTab.toLowerCase()}`)?.focus();
      });
    }
  }

  const pageTabs: Array<{
    id: TeamPageTab;
    label: string;
    summary: string;
    icon: ReactNode;
    iconClassName?: string;
  }> = [
    {
      id: "TEAM",
      label: t("ecommerce.affiliateTeam.teamOperationsTab"),
      summary: `${t("ecommerce.affiliateTeam.ownerCount", { count: activeDevelopers.length })} · ${t("ecommerce.affiliateTeam.ownerChannelCount", { count: totalChannelCount })}`,
      icon: <UserIcon />,
    },
    {
      id: "STRUCTURE",
      label: t("ecommerce.affiliateTeam.structureTab"),
      summary: t("ecommerce.affiliateTeam.structureTabSummary"),
      icon: <ModuleIcon />,
    },
    {
      id: "ASSIGNMENTS",
      label: t("ecommerce.affiliateTeam.creatorAssignmentsTab"),
      summary: `${t("ecommerce.affiliateTeam.protectedCreators")} ${protectedCreatorCount} · ${t("ecommerce.affiliateTeam.appliedProtections", { count: appliedProtectionCount })}`,
      icon: <UserPlusIcon />,
    },
    {
      id: "SAFETY",
      label: t("ecommerce.affiliateTeam.safetyAndApprovalTab"),
      summary: t(
        onboardingComplete
          ? "ecommerce.affiliateTeam.setupReady"
          : "ecommerce.affiliateTeam.setupRequired",
      ),
      icon: onboardingComplete ? <CheckIcon /> : <InfoIcon />,
      iconClassName: onboardingComplete ? "is-ready" : "needs-setup",
    },
    {
      id: "BUSINESS",
      label: t("ecommerce.affiliateTeam.creatorBusinessTab"),
      summary:
        enabledCreatorBusinessRuleCount > 0
          ? t("ecommerce.affiliateTeam.creatorBusinessSummaryOn", {
              count: enabledCreatorBusinessRuleCount,
            })
          : t("ecommerce.affiliateTeam.creatorBusinessSummaryOff"),
      icon: <SettingsIcon />,
    },
  ];

  return (
    <AffiliatePageFrame
      className={`affiliate-team-page${detailOnlyDeveloper ? " is-detail-only" : ""}`}
    >
      <AffiliatePageHeader
        className="affiliate-team-header"
        data-tutorial-id="affiliate-team-header"
        eyebrow={t("ecommerce.affiliateTeam.eyebrow")}
        title={t("ecommerce.affiliateTeam.title")}
        subtitle={t("ecommerce.affiliateTeam.subtitle")}
        actions={
          <div className="affiliate-team-header-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() =>
                void Promise.all([
                  developersQuery.refetch(),
                  developerPageQuery.refetch(),
                  settingsQuery.refetch(),
                  whatsappQuery.refetch(),
                  emailQuery.refetch(),
                ])
              }
              disabled={loading}
            >
              <RefreshIcon /> {t("common.refresh")}
            </button>
            {pageTab === "TEAM" && (
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => setShowProxyPool(true)}
              >
                {t("ecommerce.affiliateWorkspace.whatsapp.proxyPoolButton", {
                  defaultValue: "Proxy pool",
                })}
              </button>
            )}
            {pageTab === "TEAM" && (
              <button className="btn btn-primary" type="button" onClick={beginCreateDeveloper}>
                <UserPlusIcon /> {t("ecommerce.affiliateTeam.addDeveloper")}
              </button>
            )}
          </div>
        }
      />

      <TkTabs
        variant="rail"
        className="affiliate-team-page-tabs"
        label={t("ecommerce.affiliateTeam.pageTabsLabel")}
        items={pageTabs.map((tab) => ({
          id: tab.id,
          label: tab.label,
          description: tab.summary,
          icon: tab.icon,
          tone:
            tab.id === "SAFETY"
              ? onboardingComplete
                ? ("success" as const)
                : ("warning" as const)
              : ("default" as const),
          buttonProps: {
            "aria-controls": `affiliate-team-panel-${tab.id.toLowerCase()}`,
            "data-tutorial-id": `affiliate-team-tab-${tab.id.toLowerCase()}`,
          },
        }))}
        value={pageTab}
        onChange={(value) => selectPageTab(value as TeamPageTab)}
        idPrefix="affiliate-team-tab"
        data-tutorial-id="affiliate-team-tabs"
      />

      <div
        id="affiliate-team-panel-team"
        className="affiliate-team-page-tab-panel"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-team"
        hidden={pageTab !== "TEAM"}
      >
        <section
          className="affiliate-team-overview"
          aria-label={t("ecommerce.affiliateTeam.operationsOverview")}
        >
          <div
            className={`affiliate-team-overview-status ${onboardingComplete ? "is-ready" : "needs-setup"}`}
          >
            <span className="affiliate-team-overview-icon">
              {onboardingComplete ? <CheckIcon /> : <InfoIcon />}
            </span>
            <div>
              <span>{t("ecommerce.affiliateTeam.setupStatus")}</span>
              <strong>
                {t(
                  onboardingComplete
                    ? "ecommerce.affiliateTeam.setupReady"
                    : "ecommerce.affiliateTeam.setupRequired",
                )}
              </strong>
            </div>
          </div>
          <div>
            <span>{t("ecommerce.affiliateTeam.humanDevelopers")}</span>
            <strong>{activeDevelopers.length}</strong>
          </div>
          <div>
            <span>{t("ecommerce.affiliateTeam.connectedChannels")}</span>
            <strong>{totalChannelCount}</strong>
            <small>
              {t("ecommerce.affiliateTeam.unassignedChannels", {
                count: unassignedChannelCount,
              })}
            </small>
          </div>
          <div>
            <span>{t("ecommerce.affiliateTeam.protectedCreators")}</span>
            <strong>{protectedCreatorCount}</strong>
            <small>
              {t("ecommerce.affiliateTeam.appliedProtections", {
                count: appliedProtectionCount,
              })}
            </small>
          </div>
        </section>

        <section
          className="affiliate-team-responsibility"
          data-tutorial-id="affiliate-team-responsibilities"
        >
          <div className="affiliate-team-responsibility-head">
            <div>
              <span>{t("ecommerce.affiliateTeam.responsibilityMap")}</span>
              <h2>{t("ecommerce.affiliateTeam.responsibilityTitle")}</h2>
              <p>
                {t("ecommerce.affiliateTeam.responsibilityHint", {
                  defaultValue: "Review each BD's workload and outreach accounts.",
                })}
              </p>
            </div>
            <span className="affiliate-team-owner-count">
              {t("ecommerce.affiliateTeam.ownerCount", { count: developerTotalCount })}
            </span>
          </div>
          <div className="affiliate-team-workspace">
            <div className="affiliate-bd-table-toolbar">
              <label className="affiliate-bd-search">
                <span>
                  {t("ecommerce.affiliateTeam.tableSearch", { defaultValue: "Search BDs" })}
                </span>
                <input
                  className="input"
                  value={developerSearch}
                  onChange={(event) => setDeveloperSearch(event.target.value)}
                  placeholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder", {
                    defaultValue: "Search by name",
                  })}
                />
              </label>
              <div className="affiliate-bd-table-filters">
                <label className="affiliate-bd-archive-toggle">
                  <input
                    type="checkbox"
                    checked={showArchivedDevelopers}
                    onChange={(event) => setShowArchivedDevelopers(event.target.checked)}
                  />
                  <span>
                    {t("ecommerce.affiliateTeam.showArchived", {
                      defaultValue: "Show archived",
                    })}
                  </span>
                </label>
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  onClick={() => setShowUnassignedAccounts(true)}
                  disabled={unassignedChannelCount === 0}
                >
                  {t("ecommerce.affiliateTeam.unassignedAccounts", {
                    count: unassignedChannelCount,
                    defaultValue: `Unassigned accounts (${unassignedChannelCount})`,
                  })}
                </button>
              </div>
            </div>

            {developerSummaries.length > 0 ? (
              <>
                <TkTableFrame variant="embedded" className="affiliate-bd-table-scroll">
                  <table className="affiliate-bd-table">
                    <thead>
                      <tr>
                        <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                        <th>{t("ecommerce.affiliateTeam.acceptingCreators")}</th>
                        <th className="is-numeric">
                          {t("ecommerce.affiliateTeam.managedCreators", {
                            defaultValue: "Creators",
                          })}
                        </th>
                        <th className="is-numeric">WhatsApp</th>
                        <th className="is-numeric">Outlook</th>
                        <th>{t("ecommerce.affiliateTeam.workMode")}</th>
                        <th>
                          <span className="sr-only">
                            {t("common.actions", { defaultValue: "Actions" })}
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {developerSummaries.map((summary) => {
                        const developer = summary.developer;
                        return (
                          <TkInteractiveTableRow
                            key={developer.id}
                            data-tutorial-id="affiliate-team-developer"
                            className={developer.archivedAt ? "is-archived" : undefined}
                            onActivate={() => openDeveloperDetail(summary)}
                          >
                            <td>
                              <div className="affiliate-bd-identity">
                                <span className="affiliate-bd-avatar">
                                  <UserIcon />
                                </span>
                                <span>
                                  <strong>
                                    {developer.displayName}
                                    {developer.profileStatus ===
                                      GQL.AffiliateBusinessDeveloperProfileStatus
                                        .NeedsConfiguration && (
                                      <span className="affiliate-bd-profile-status">
                                        {t("ecommerce.affiliateTeam.profileNeedsConfiguration")}
                                      </span>
                                    )}
                                  </strong>
                                  <small>
                                    <AffiliateBusinessDeveloperShopScopeSummary
                                      regions={developer.regions}
                                      shopIds={developer.shopIds}
                                    />
                                  </small>
                                </span>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`affiliate-bd-availability ${developer.acceptingCreators && !developer.archivedAt ? "is-accepting" : "is-paused"}`}
                              >
                                {developer.archivedAt
                                  ? t("ecommerce.affiliateTeam.archivedStatus", {
                                      defaultValue: "Archived",
                                    })
                                  : developer.acceptingCreators
                                    ? t("ecommerce.affiliateTeam.acceptingStatus", {
                                        defaultValue: "Accepting",
                                      })
                                    : t("ecommerce.affiliateTeam.pausedStatus", {
                                        defaultValue: "Paused",
                                      })}
                              </span>
                            </td>
                            <td className="is-numeric">
                              <strong>{summary.creatorRelationshipCount}</strong>
                            </td>
                            <td className="is-numeric">
                              <ChannelCount
                                total={summary.whatsappAccountCount}
                                unhealthy={summary.unhealthyWhatsappAccountCount}
                              />
                            </td>
                            <td className="is-numeric">
                              <ChannelCount
                                total={summary.emailAccountCount}
                                unhealthy={summary.unhealthyEmailAccountCount}
                              />
                            </td>
                            <td>
                              {developer.agentAssistanceMode ===
                              GQL.AffiliateAgentAssistanceMode.HumanOnly
                                ? t("ecommerce.affiliateTeam.humanOnly")
                                : t("ecommerce.affiliateTeam.aiAssisted")}
                            </td>
                            <td className="affiliate-bd-row-action">
                              <ChevronRightIcon />
                            </td>
                          </TkInteractiveTableRow>
                        );
                      })}
                    </tbody>
                  </table>
                </TkTableFrame>
                <div className="affiliate-bd-pagination">
                  <span>
                    {t("ecommerce.affiliateTeam.paginationSummary", {
                      start: developerPage * DEVELOPER_PAGE_SIZE + 1,
                      end: Math.min((developerPage + 1) * DEVELOPER_PAGE_SIZE, developerTotalCount),
                      total: developerTotalCount,
                      defaultValue: `${developerPage * DEVELOPER_PAGE_SIZE + 1}-${Math.min((developerPage + 1) * DEVELOPER_PAGE_SIZE, developerTotalCount)} of ${developerTotalCount}`,
                    })}
                  </span>
                  <div>
                    <button
                      className="affiliate-bd-page-button is-previous"
                      type="button"
                      onClick={() => setDeveloperPage((page) => Math.max(0, page - 1))}
                      disabled={developerPageQuery.loading || developerPage === 0}
                      title={t("ecommerce.affiliateTeam.previousPage", {
                        defaultValue: "Previous page",
                      })}
                      aria-label={t("ecommerce.affiliateTeam.previousPage", {
                        defaultValue: "Previous page",
                      })}
                    >
                      <ChevronRightIcon />
                    </button>
                    <span>
                      {developerPage + 1} / {developerTotalPages}
                    </span>
                    <button
                      className="affiliate-bd-page-button"
                      type="button"
                      onClick={() =>
                        setDeveloperPage((page) => Math.min(developerTotalPages - 1, page + 1))
                      }
                      disabled={
                        developerPageQuery.loading || developerPage + 1 >= developerTotalPages
                      }
                      title={t("ecommerce.affiliateTeam.nextPage", {
                        defaultValue: "Next page",
                      })}
                      aria-label={t("ecommerce.affiliateTeam.nextPage", {
                        defaultValue: "Next page",
                      })}
                    >
                      <ChevronRightIcon />
                    </button>
                  </div>
                </div>
              </>
            ) : developerPageQuery.loading ? (
              <LoadingSpinner variant="page" />
            ) : (
              <div className="affiliate-team-empty-developers">
                <span className="affiliate-team-empty-developers-icon">
                  <UserPlusIcon />
                </span>
                <h3>
                  {deferredDeveloperSearch
                    ? t("ecommerce.affiliateTeam.noSearchResults", {
                        defaultValue: "No matching business developers",
                      })
                    : t("ecommerce.affiliateTeam.emptyDevelopersTitle")}
                </h3>
                <p>
                  {deferredDeveloperSearch
                    ? t("ecommerce.affiliateTeam.noSearchResultsHint", {
                        defaultValue: "Try a different name or clear the archived filter.",
                      })
                    : t("ecommerce.affiliateTeam.emptyDevelopersHint")}
                </p>
                {!deferredDeveloperSearch && (
                  <button className="btn btn-primary" type="button" onClick={beginCreateDeveloper}>
                    <UserPlusIcon />
                    {t("ecommerce.affiliateTeam.addDeveloper")}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      <div
        id="affiliate-team-panel-assignments"
        className="affiliate-team-page-tab-panel is-assignments"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-assignments"
        hidden={pageTab !== "ASSIGNMENTS"}
      >
        <div
          className="affiliate-creator-management-toolbar"
          data-tutorial-id="affiliate-team-assignments"
        >
          <div>
            <strong>{t("ecommerce.affiliateTeam.creatorBulkUpdateTitle")}</strong>
            <span>{t("ecommerce.affiliateTeam.creatorUpdateIntro")}</span>
          </div>
          <div className="affiliate-creator-management-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => setCreatorAddOpen(true)}
              disabled={protectionImportBusy}
            >
              <UserPlusIcon /> {t("ecommerce.affiliateTeam.creatorAddButton")}
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={openProtectionImport}
              disabled={protectionImportBusy}
            >
              <UserPlusIcon /> {t("ecommerce.affiliateTeam.importCreatorUpdates")}
            </button>
          </div>
        </div>
        <section className="affiliate-protection-boundary">
          <div className="affiliate-protection-boundary-head">
            <div className="affiliate-protection-boundary-title">
              <span className="affiliate-protection-boundary-icon">
                <InfoIcon />
              </span>
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionBoundary")}</span>
                <h2>{t("ecommerce.affiliateTeam.onboardingTitle")}</h2>
                <p>
                  {t(
                    onboardingComplete
                      ? "ecommerce.affiliateTeam.protectionBoundaryReady"
                      : "ecommerce.affiliateTeam.onboardingHint",
                  )}
                </p>
              </div>
            </div>
          </div>

          {!onboardingComplete && (
            <div className="affiliate-onboarding-completion">
              <label className="affiliate-onboarding-confirm">
                <input
                  type="checkbox"
                  checked={confirmedProtectionBoundary}
                  onChange={(event) => setConfirmedProtectionBoundary(event.target.checked)}
                />
                <span>{t("ecommerce.affiliateTeam.confirmBoundary")}</span>
              </label>
              <button
                className="btn btn-primary"
                type="button"
                onClick={finishOnboarding}
                disabled={!confirmedProtectionBoundary || onboardingState.loading}
              >
                {t("ecommerce.affiliateTeam.completeSetup")}
              </button>
            </div>
          )}
          <div className="affiliate-protection-directory">
            <div className="affiliate-protection-directory-head">
              <div>
                <strong>{t("ecommerce.affiliateTeam.protectedCreators")}</strong>
                <span>
                  {t("ecommerce.affiliateTeam.protectionDirectorySummary", {
                    resolved: protectionData?.resolvedCount ?? 0,
                    unresolved: protectionData?.unresolvedCount ?? 0,
                    defaultValue: `${protectionData?.resolvedCount ?? 0} matched · ${protectionData?.unresolvedCount ?? 0} waiting for identity`,
                  })}
                </span>
              </div>
              <div className="affiliate-protection-directory-filters">
                <input
                  value={protectionSearch}
                  onChange={(event) => setProtectionSearch(event.target.value)}
                  placeholder={t("ecommerce.affiliateTeam.searchProtectedCreators", {
                    defaultValue: "Search username or OpenID",
                  })}
                />
                <Select
                  value={protectionDeveloperId}
                  onChange={setProtectionDeveloperId}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                  options={[
                    {
                      value: "",
                      label: t("ecommerce.affiliateTeam.allDevelopers", {
                        defaultValue: "All BD",
                      }),
                    },
                    ...activeDevelopers.map((developer) => ({
                      value: developer.id,
                      label: developer.displayName,
                      searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
                    })),
                  ]}
                />
                <Select
                  value={protectionResolution}
                  onChange={(value) =>
                    setProtectionResolution(value as "" | GQL.AffiliateCreatorProtectionResolution)
                  }
                  options={[
                    { value: "", label: t("common.all", { defaultValue: "All" }) },
                    {
                      value: GQL.AffiliateCreatorProtectionResolution.Resolved,
                      label: t("ecommerce.affiliateTeam.protectionResolved", {
                        defaultValue: "Matched Creator",
                      }),
                    },
                    {
                      value: GQL.AffiliateCreatorProtectionResolution.Unresolved,
                      label: t("ecommerce.affiliateTeam.protectionUnresolved", {
                        defaultValue: "Waiting for Creator identity",
                      }),
                    },
                  ]}
                />
              </div>
            </div>
            <div className="affiliate-protection-directory-counts">
              {(protectionData?.businessDeveloperCounts ?? []).map((entry) => (
                <span key={entry.businessDeveloperId ?? UNASSIGNED_ID}>
                  {entry.businessDeveloperId
                    ? (workspace.getBusinessDeveloper(entry.businessDeveloperId)?.displayName ??
                      entry.businessDeveloperId)
                    : t("ecommerce.affiliateTeam.protectedOnly")}
                  : {entry.count}
                </span>
              ))}
            </div>
            <TkTableFrame variant="embedded" className="affiliate-protection-directory-table">
              <table className="affiliate-protection-directory-grid">
                <colgroup>
                  <col className="affiliate-protection-directory-col-creator" />
                  <col className="affiliate-protection-directory-col-owner" />
                  <col className="affiliate-protection-directory-col-tags" />
                  <col className="affiliate-protection-directory-col-note" />
                  <col className="affiliate-protection-directory-col-date" />
                  <col className="affiliate-protection-directory-col-action" />
                </colgroup>
                <thead>
                  <tr>
                    <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
                    <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                    <th>{t("ecommerce.affiliateWorkspace.manualTags.title")}</th>
                    <th>{t("ecommerce.affiliateTeam.note")}</th>
                    <th>
                      {t("ecommerce.affiliateTeam.protectionUpdatedAt", {
                        defaultValue: "Updated",
                      })}
                    </th>
                    <th>
                      <span className="sr-only">
                        {t("common.actions", { defaultValue: "Actions" })}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(protectionData?.items ?? []).map((protection) => {
                    const developer = protection.businessDeveloperId
                      ? workspace.getBusinessDeveloper(protection.businessDeveloperId)
                      : null;
                    // Same chip vocabulary and overflow cap as the Creator list: a
                    // protection row's tags are that Creator's tags, not a second
                    // tag system.
                    const manualTags = protection.manualTags ?? [];
                    const visibleManualTags = manualTags.slice(0, PROTECTION_MANUAL_TAG_CHIP_LIMIT);
                    const hiddenManualTagCount = manualTags.length - visibleManualTags.length;
                    return (
                      <tr className="affiliate-protection-directory-row" key={protection.id}>
                        <td>
                          <div className="affiliate-protection-directory-creator">
                            <strong>
                              {protection.username
                                ? `@${protection.username}`
                                : (protection.creatorOpenId ?? protection.id)}
                            </strong>
                            <span
                              className={`affiliate-protection-directory-status ${protection.creatorId ? "is-resolved" : "is-unresolved"}`}
                            >
                              {protection.creatorId
                                ? t("ecommerce.affiliateTeam.protectionResolved", {
                                    defaultValue: "Matched Creator",
                                  })
                                : t("ecommerce.affiliateTeam.protectionUnresolved", {
                                    defaultValue: "Waiting for Creator identity",
                                  })}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="affiliate-protection-directory-owner">
                            <strong>
                              {developer?.displayName ?? t("ecommerce.affiliateTeam.protectedOnly")}
                            </strong>
                            <span>{protection.source}</span>
                          </div>
                        </td>
                        <td>
                          <span className="affiliate-protection-directory-tags">
                            {visibleManualTags.length ? (
                              <>
                                {visibleManualTags.map((tag) => (
                                  <span className="affiliate-creator-tag" key={tag.id}>
                                    <span>{tag.name}</span>
                                  </span>
                                ))}
                                {hiddenManualTagCount > 0 ? (
                                  <span
                                    className="affiliate-creator-tag affiliate-creator-tag-overflow"
                                    title={manualTags.map((tag) => tag.name).join(", ")}
                                  >
                                    <span>+{hiddenManualTagCount}</span>
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <span className="affiliate-creator-tag-empty">
                                {t("ecommerce.affiliateWorkspace.manualTagsEmpty")}
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="affiliate-protection-directory-note">
                          {protection.note || "—"}
                        </td>
                        <td className="affiliate-protection-directory-date">
                          {formatLocalizedDate(protection.updatedAt, i18n.language)}
                        </td>
                        <td className="affiliate-protection-directory-action-cell">
                          <button
                            className="btn btn-secondary btn-sm affiliate-protection-directory-action"
                            type="button"
                            disabled={removeProtectionState.loading}
                            onClick={() => requestRemovePersistedProtection(protection)}
                          >
                            {t("ecommerce.affiliateTeam.removeProtection", {
                              defaultValue: "Remove protection",
                            })}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!protectionQuery.loading && (protectionData?.items.length ?? 0) === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="affiliate-empty-state compact">
                          <p>
                            {t("ecommerce.affiliateTeam.noProtectedCreators", {
                              defaultValue: "No protected Creators match this search.",
                            })}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </TkTableFrame>
            {protectionTotalPages > 1 && (
              <div className="affiliate-pagination">
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  disabled={protectionPage === 0}
                  onClick={() => setProtectionPage((page) => Math.max(0, page - 1))}
                >
                  ‹
                </button>
                <span>
                  {protectionPage + 1} / {protectionTotalPages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  disabled={protectionPage + 1 >= protectionTotalPages}
                  onClick={() => setProtectionPage((page) => page + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </section>

        <AffiliateCreatorTagCatalogPanel />
      </div>

      <div
        id="affiliate-team-panel-safety"
        className="affiliate-team-page-tab-panel is-safety"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-safety"
        hidden={pageTab !== "SAFETY"}
      >
        <AffiliateMessageLookbackPanel />
        <section className="affiliate-team-policy-section is-open">
          <div className="affiliate-team-policy-heading" data-tutorial-id="affiliate-team-safety">
            <div>
              <span className="affiliate-team-eyebrow">
                {t("ecommerce.affiliateWorkspace.policies.title")}
              </span>
              <h2>
                {t("ecommerce.affiliateTeam.globalApprovalPolicies", {
                  defaultValue: "Account-wide approval policies",
                })}
              </h2>
            </div>
            <div className="affiliate-team-policy-heading-aside">
              <p>
                {t("ecommerce.affiliateTeam.globalApprovalPoliciesHint", {
                  defaultValue:
                    "Applies to every Affiliate shop under this seller account. SEND_MESSAGE rules review the exact draft before provider delivery.",
                })}
              </p>
            </div>
          </div>
          <div className="affiliate-team-policy-content">
            <AffiliateApprovalPolicyPanel />
          </div>
        </section>
      </div>

      <div
        id="affiliate-team-panel-structure"
        className="affiliate-team-page-tab-panel is-structure"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-structure"
        data-tutorial-id="affiliate-team-structure"
        hidden={pageTab !== "STRUCTURE"}
      >
        {/* Mounted only while open: the structure is an admin-only read nobody else needs. */}
        {pageTab === "STRUCTURE" && !detailOnlyDeveloper && <AffiliateTeamStructurePanel />}
      </div>

      <div
        id="affiliate-team-panel-business"
        className="affiliate-team-page-tab-panel is-business"
        role="tabpanel"
        aria-labelledby="affiliate-team-tab-business"
        data-tutorial-id="affiliate-team-business"
        hidden={pageTab !== "BUSINESS"}
      >
        <AffiliateCreatorBusinessSettingsPanel />
      </div>
      <AffiliateCreatorAddModal
        isOpen={creatorAddOpen}
        onClose={() => setCreatorAddOpen(false)}
        developers={activeDevelopers.map((developer) => ({
          id: developer.id,
          displayName: developer.displayName,
          creatorDisplayName: developer.creatorDisplayName ?? null,
        }))}
        tags={(creatorTagsQuery.data?.creatorManualTags ?? []).map((tag) => ({
          id: tag.id,
          name: tag.name,
        }))}
        tagsLoading={creatorTagsQuery.loading}
        onAdded={() => void refreshAfterCreatorAdded()}
      />
      <Modal
        isOpen={protectionImportOpen}
        onClose={closeProtectionImport}
        title={t("ecommerce.affiliateTeam.protectionImportModalTitle")}
        maxWidth={1080}
        className="affiliate-protection-import-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={protectionImportBusy}
        portal
      >
        <div
          className="affiliate-protection-import-steps"
          aria-label={t("ecommerce.affiliateTeam.protectionImportSteps")}
        >
          {(
            [
              ["ADD", t("ecommerce.affiliateTeam.protectionImportStepAdd")],
              ["RESOLVE", t("ecommerce.affiliateTeam.protectionImportStepResolve")],
              ["PREVIEW", t("ecommerce.affiliateTeam.protectionImportStepReview")],
            ] as const
          ).map(([view, label], index) => {
            const currentIndex =
              protectionImportView === "ADD" ? 0 : protectionImportView === "RESOLVE" ? 1 : 2;
            const completed = index < currentIndex;
            return (
              <div
                className={`affiliate-protection-import-step ${view === protectionImportView ? "is-active" : ""} ${completed ? "is-complete" : ""}`}
                key={view}
              >
                <span>{completed ? <CheckIcon /> : index + 1}</span>
                <strong>{label}</strong>
              </div>
            );
          })}
        </div>

        {protectionImportView === "ADD" && (
          <div className="affiliate-protection-import-body is-add">
            <TkSegmented
              items={[
                {
                  id: "FULL",
                  label: t("ecommerce.affiliateTeam.creatorUpdateFull"),
                  disabled: protectionImportBusy,
                },
                {
                  id: "BD_ONLY",
                  label: t("ecommerce.affiliateTeam.creatorUpdateBdOnlyMode"),
                  disabled: protectionImportBusy,
                },
              ]}
              value={creatorUpdateMode}
              onChange={(value) => setCreatorUpdateMode(value as "FULL" | "BD_ONLY")}
              label={t("ecommerce.affiliateTeam.creatorUpdateMode")}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              hidden
              onChange={handleProtectionFile}
            />
            <div className="affiliate-protection-template-card">
              <span className="affiliate-protection-template-card-icon">
                <DownloadIcon />
              </span>
              <div>
                <strong>{t("ecommerce.affiliateTeam.protectionTemplateTitle")}</strong>
                <p>
                  {t(
                    creatorUpdateMode === "BD_ONLY"
                      ? "ecommerce.affiliateTeam.creatorUpdateBdOnlyHint"
                      : "ecommerce.affiliateTeam.protectionTemplateHint",
                  )}
                </p>
                <p>
                  {t("ecommerce.affiliateTeam.templateInstructionsSheetHint", {
                    sheet: t("ecommerce.affiliateTeam.templateInstructionsSheetName"),
                  })}
                </p>
              </div>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => void downloadTemplate()}
                disabled={protectionImportBusy}
              >
                <DownloadIcon /> {t("ecommerce.affiliateTeam.downloadTemplate")}
              </button>
            </div>
            <div
              className={`affiliate-protection-dropzone ${protectionDragActive ? "is-dragging" : ""} ${protectionImportPhase === "PARSING" ? "is-busy" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                if (!protectionImportBusy) setProtectionDragActive(true);
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setProtectionDragActive(false);
                }
              }}
              onDrop={handleProtectionDrop}
            >
              <span className="affiliate-protection-dropzone-icon">
                <DownloadIcon />
              </span>
              <div>
                <h3>
                  {protectionImportPhase === "PARSING"
                    ? t("ecommerce.affiliateTeam.protectionImportParsing")
                    : t("ecommerce.affiliateTeam.protectionImportDropTitle")}
                </h3>
                <p>{t("ecommerce.affiliateTeam.protectionImportDropHint")}</p>
              </div>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={protectionImportBusy}
              >
                {t("ecommerce.affiliateTeam.protectionImportChooseFile")}
              </button>
              <small>.xlsx · .xls · .csv</small>
            </div>
          </div>
        )}

        {protectionImportView === "RESOLVE" && (
          <div className="affiliate-protection-import-body is-resolve">
            <div className="affiliate-protection-developer-intro">
              <span className="affiliate-protection-developer-intro-icon">
                <UserPlusIcon />
              </span>
              <div>
                <strong>
                  {developerResolutionGroups.length > 0
                    ? t("ecommerce.affiliateTeam.resolveDeveloperSummary", {
                        count: developerResolutionGroups.length,
                      })
                    : t("ecommerce.affiliateTeam.confirmMatchedDevelopersTitle")}
                </strong>
                <p>
                  {developerResolutionGroups.length > 0
                    ? t("ecommerce.affiliateTeam.resolveDeveloperHint")
                    : t("ecommerce.affiliateTeam.confirmMatchedDevelopersHint")}
                </p>
              </div>
            </div>

            <div className="affiliate-protection-confirmation-summary">
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionPreviewAssigned")}</span>
                <strong>{protectionAssignmentSummary.assignedRowCount}</strong>
              </div>
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionPreviewOnly")}</span>
                <strong>{protectionAssignmentSummary.protectionOnlyRowCount}</strong>
              </div>
              <div
                className={protectionAssignmentSummary.attentionRowCount > 0 ? "has-attention" : ""}
              >
                <span>{t("ecommerce.affiliateTeam.protectionPreviewAttention")}</span>
                <strong>{protectionAssignmentSummary.attentionRowCount}</strong>
              </div>
            </div>

            {protectionAssignmentSummary.assigned.length > 0 && (
              <section className="affiliate-protection-matched-developers">
                <div className="affiliate-protection-matched-developers-head">
                  <div>
                    <strong>{t("ecommerce.affiliateTeam.matchedDevelopers")}</strong>
                    <span>{t("ecommerce.affiliateTeam.matchedDevelopersHint")}</span>
                  </div>
                  <span>
                    {t("ecommerce.affiliateTeam.matchedDeveloperCount", {
                      count: protectionAssignmentSummary.assigned.length,
                    })}
                  </span>
                </div>
                <div className="affiliate-protection-matched-developer-list">
                  {protectionAssignmentSummary.assigned.map((assignment) => (
                    <div key={assignment.businessDeveloperId}>
                      <span className="affiliate-protection-matched-avatar">
                        {assignment.businessDeveloperName.slice(0, 1).toLocaleUpperCase()}
                      </span>
                      <strong>{assignment.businessDeveloperName}</strong>
                      <span>
                        {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                          count: assignment.rowCount,
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {developerResolutionGroups.length > 0 && (
              <div className="affiliate-protection-developer-list">
                {developerResolutionGroups.map((group) => {
                  const mappingOptions = activeDevelopers.map((developer) => ({
                    value: developer.id,
                    label: developer.displayName,
                    searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
                  }));
                  return (
                    <section
                      className={`affiliate-protection-developer-card ${group.error ? "has-error" : ""}`}
                      key={group.clientKey}
                    >
                      <div className="affiliate-protection-developer-card-head">
                        <div>
                          <span>
                            {group.archivedDeveloperId
                              ? t("ecommerce.affiliateTeam.archivedDeveloperFound")
                              : t("ecommerce.affiliateTeam.missingDeveloperFound")}
                          </span>
                          <strong>{group.sourceName}</strong>
                        </div>
                        <span>
                          {t("ecommerce.affiliateTeam.affectedCreatorRows", {
                            count: group.rowNumbers.length,
                          })}
                        </span>
                      </div>

                      <label className="affiliate-protection-developer-action">
                        <span>{t("ecommerce.affiliateTeam.importDecision")}</span>
                        <select
                          value={group.resolution}
                          onChange={(event) =>
                            updateDeveloperResolutionGroup(group.clientKey, {
                              resolution: event.target.value as BusinessDeveloperResolution,
                              mappedDeveloperId: "",
                            })
                          }
                          disabled={ensureDevelopersState.loading}
                        >
                          <option value="">
                            {t("ecommerce.affiliateTeam.chooseImportDecision")}
                          </option>
                          {!group.archivedDeveloperId && (
                            <option value="CREATE">
                              {t("ecommerce.affiliateTeam.createDeveloper")}
                            </option>
                          )}
                          {group.archivedDeveloperId && (
                            <option value="RESTORE">
                              {t("ecommerce.affiliateTeam.restoreDeveloper")}
                            </option>
                          )}
                          <option value="MAP">{t("ecommerce.affiliateTeam.mapDeveloper")}</option>
                          <option value="UNASSIGNED">
                            {t("ecommerce.affiliateTeam.importProtectionOnly")}
                          </option>
                          <option value="EXCLUDE">
                            {t("ecommerce.affiliateTeam.excludeAffectedRows")}
                          </option>
                        </select>
                      </label>

                      {group.resolution === "CREATE" && (
                        <label className="affiliate-protection-developer-name">
                          <span>{t("ecommerce.affiliateTeam.newDeveloperName")}</span>
                          <input
                            value={group.proposedName}
                            onChange={(event) =>
                              updateDeveloperResolutionGroup(group.clientKey, {
                                proposedName: event.target.value,
                              })
                            }
                            disabled={ensureDevelopersState.loading}
                          />
                          <small>{t("ecommerce.affiliateTeam.safeDeveloperDefaults")}</small>
                        </label>
                      )}

                      {group.resolution === "RESTORE" && (
                        <div className="affiliate-protection-developer-safety-note">
                          <InfoIcon />
                          <span>{t("ecommerce.affiliateTeam.restoreDeveloperSafety")}</span>
                        </div>
                      )}

                      {group.resolution === "MAP" && (
                        <div className="affiliate-protection-developer-map">
                          <label>
                            <span>{t("ecommerce.affiliateTeam.selectExistingDeveloper")}</span>
                            <Select
                              value={group.mappedDeveloperId}
                              onChange={(value) =>
                                updateDeveloperResolutionGroup(group.clientKey, {
                                  mappedDeveloperId: value,
                                })
                              }
                              options={mappingOptions}
                              placeholder={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                              ariaLabel={t("ecommerce.affiliateTeam.selectExistingDeveloper")}
                              searchable
                              searchPlaceholder={t(
                                "ecommerce.affiliateTeam.ownerSearchPlaceholder",
                              )}
                              disabled={ensureDevelopersState.loading}
                            />
                          </label>
                        </div>
                      )}

                      {group.error && (
                        <p className="affiliate-protection-developer-error">{group.error}</p>
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            <div className="affiliate-protection-developer-footer">
              <div>
                <strong>
                  {developerResolutionGroups.length > 0
                    ? t("ecommerce.affiliateTeam.importDecisionSummary", {
                        create: developerResolutionGroups.filter(
                          (group) => group.resolution === "CREATE",
                        ).length,
                        restore: developerResolutionGroups.filter(
                          (group) => group.resolution === "RESTORE",
                        ).length,
                        unassigned: developerResolutionGroups.filter(
                          (group) => group.resolution === "UNASSIGNED",
                        ).length,
                      })
                    : t("ecommerce.affiliateTeam.confirmedAssignmentSummary", {
                        assigned: protectionAssignmentSummary.assignedRowCount,
                        unassigned: protectionAssignmentSummary.protectionOnlyRowCount,
                      })}
                </strong>
                <span>
                  {developerResolutionGroups.length > 0
                    ? t("ecommerce.affiliateTeam.noSilentSkip")
                    : t("ecommerce.affiliateTeam.confirmationRequiredBeforeImport")}
                </span>
              </div>
              <div>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => setProtectionImportView("ADD")}
                  disabled={ensureDevelopersState.loading}
                >
                  {t("common.back", { defaultValue: "Back" })}
                </button>
                <button
                  className="btn btn-primary"
                  type="button"
                  onClick={() => void confirmDeveloperResolutions()}
                  disabled={
                    ensureDevelopersState.loading ||
                    developerResolutionGroups.some(
                      (group) =>
                        !group.resolution ||
                        (group.resolution === "MAP" && !group.mappedDeveloperId) ||
                        (group.resolution === "CREATE" && !group.proposedName.trim()),
                    )
                  }
                >
                  {ensureDevelopersState.loading
                    ? t("ecommerce.affiliateTeam.provisioningDevelopers")
                    : developerResolutionGroups.length > 0
                      ? t("ecommerce.affiliateTeam.resolveAndReview")
                      : t("ecommerce.affiliateTeam.confirmAssignmentsAndReview")}
                </button>
              </div>
            </div>
          </div>
        )}

        {protectionImportView === "PREVIEW" && (
          <div className="affiliate-protection-import-body is-preview">
            {protectionRows.some((row) => row.overwrite && !row.businessDeveloperOnly) && (
              <p className="form-hint">{t("ecommerce.affiliateTeam.creatorOverrideHint")}</p>
            )}
            <div className="affiliate-protection-preview-toolbar">
              <div>
                <strong>{t("ecommerce.affiliateTeam.importPreview")}</strong>
                <span>{protectionImportFileName}</span>
              </div>
              <div className="affiliate-team-detail-actions">
                {protectionPreviewCounts.ERROR > 0 && (
                  <button
                    className="btn btn-secondary btn-sm"
                    type="button"
                    onClick={() => void exportFailedProtectionRows()}
                    disabled={protectionImportBusy}
                  >
                    {t("ecommerce.affiliateTeam.exportFailedRows")}
                  </button>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  onClick={() => setProtectionImportView("ADD")}
                  disabled={protectionImportBusy}
                >
                  {t("ecommerce.affiliateTeam.protectionImportContinueAdding")}
                </button>
              </div>
            </div>

            <div className="affiliate-protection-preview-summary">
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionPreviewTotal")}</span>
                <strong>{protectionRows.length}</strong>
              </div>
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionPreviewAssigned")}</span>
                <strong>{protectionPreviewCounts.ASSIGNED}</strong>
              </div>
              <div>
                <span>{t("ecommerce.affiliateTeam.protectionPreviewOnly")}</span>
                <strong>{protectionPreviewCounts.PROTECTION_ONLY}</strong>
              </div>
              <div
                className={
                  protectionPreviewCounts.ERROR +
                    protectionPreviewCounts.EXCLUDED +
                    protectionPreviewCounts.NEEDS_DEVELOPER_DECISION >
                  0
                    ? "has-attention"
                    : ""
                }
              >
                <span>{t("ecommerce.affiliateTeam.protectionPreviewAttention")}</span>
                <strong>
                  {protectionPreviewCounts.ERROR +
                    protectionPreviewCounts.EXCLUDED +
                    protectionPreviewCounts.NEEDS_DEVELOPER_DECISION}
                </strong>
              </div>
            </div>

            <TkTableFrame className="affiliate-protection-preview-table">
              <table className="affiliate-protection-preview-grid">
                <colgroup>
                  <col className="affiliate-protection-preview-col-row" />
                  <col className="affiliate-protection-preview-col-creator" />
                  <col className="affiliate-protection-preview-col-owner" />
                  <col className="affiliate-protection-preview-col-changes" />
                  <col className="affiliate-protection-preview-col-outcome" />
                  <col className="affiliate-protection-preview-col-action" />
                </colgroup>
                <thead>
                  <tr>
                    <th>{t("ecommerce.affiliateTeam.protectionPreviewRow")}</th>
                    <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
                    <th>{t("ecommerce.affiliateTeam.assignDeveloper")}</th>
                    <th>{t("ecommerce.affiliateTeam.creatorUpdatePlannedChanges")}</th>
                    <th>{t("ecommerce.affiliateTeam.protectionPreviewOutcome")}</th>
                    <th>
                      <span className="sr-only">
                        {t("common.actions", { defaultValue: "Actions" })}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProtectionRows.map((row) => {
                    const disposition = classifyAffiliateProtectionPreviewRow(row);
                    const statusLabel =
                      disposition === "ERROR"
                        ? row.error
                        : disposition === "EXCLUDED"
                          ? t("ecommerce.affiliateTeam.excludedFromImport")
                          : disposition === "NEEDS_DEVELOPER_DECISION"
                            ? t("ecommerce.affiliateTeam.protectionImportNeedsDecision")
                            : disposition === "ASSIGNED"
                              ? t("ecommerce.affiliateTeam.protectionImportAssigned", {
                                  name: row.businessDeveloperName,
                                })
                              : t("ecommerce.affiliateTeam.protectionImportUnassigned");
                    return (
                      <tr className="affiliate-protection-preview-table-row" key={row.rowNumber}>
                        <td>#{row.rowNumber}</td>
                        <td>
                          <strong>{row.username ? `@${row.username}` : row.creatorOpenId}</strong>
                        </td>
                        <td>
                          {row.businessDeveloperName ||
                            (row.overwrite
                              ? t("ecommerce.affiliateTeam.creatorOverrideClearBd")
                              : "—")}
                        </td>
                        <td className="affiliate-creator-update-actions">
                          {row.businessDeveloperOnly
                            ? t("ecommerce.affiliateTeam.creatorUpdateBdOnlyHint")
                            : [
                                row.sellerProvidedUid
                                  ? `${t("ecommerce.affiliateWorkspace.sellerProvidedUid")}: ${row.sellerProvidedUid}`
                                  : row.overwrite
                                    ? t("ecommerce.affiliateTeam.creatorOverrideClearSellerUid")
                                    : null,
                                row.sellerNote
                                  ? `${t("ecommerce.affiliateWorkspace.sellerNote")}: ${row.sellerNote}`
                                  : row.overwrite
                                    ? t("ecommerce.affiliateTeam.creatorOverrideClearSellerNote")
                                    : null,
                                row.protect
                                  ? t("ecommerce.affiliateTeam.creatorUpdateProtectAction")
                                  : row.overwrite
                                    ? t("ecommerce.affiliateTeam.creatorOverrideUnprotect")
                                    : null,
                                row.overwrite
                                  ? t("ecommerce.affiliateTeam.creatorOverrideTags")
                                  : null,
                                ...row.manualTagNames.map((name) => `#${name}`),
                              ]
                                .filter(Boolean)
                                .join(" · ") || t("ecommerce.affiliateTeam.creatorUpdateBdOnly")}
                        </td>
                        <td>
                          <em className={`is-${disposition.toLowerCase().replaceAll("_", "-")}`}>
                            {statusLabel}
                          </em>
                        </td>
                        <td>
                          <button
                            className="affiliate-protection-remove"
                            type="button"
                            onClick={() => removeProtectionRow(row.rowNumber)}
                            title={t("ecommerce.affiliateTeam.removePreviewRow")}
                            aria-label={t("ecommerce.affiliateTeam.removePreviewRow")}
                            disabled={protectionImportBusy}
                          >
                            <CloseIcon />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>

            <div className="affiliate-protection-preview-footer">
              <span>
                {t("ecommerce.affiliateTeam.protectionPreviewRange", {
                  from:
                    protectionRows.length === 0
                      ? 0
                      : protectionPreviewPage * PROTECTION_PREVIEW_PAGE_SIZE + 1,
                  to: Math.min(
                    (protectionPreviewPage + 1) * PROTECTION_PREVIEW_PAGE_SIZE,
                    protectionRows.length,
                  ),
                  total: protectionRows.length,
                })}
              </span>
              <div className="affiliate-pagination">
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  disabled={protectionPreviewPage === 0}
                  onClick={() => setProtectionPreviewPage((page) => Math.max(0, page - 1))}
                >
                  ‹
                </button>
                <span>
                  {protectionPreviewPage + 1} / {protectionPreviewTotalPages}
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  disabled={protectionPreviewPage + 1 >= protectionPreviewTotalPages}
                  onClick={() => setProtectionPreviewPage((page) => page + 1)}
                >
                  ›
                </button>
              </div>
            </div>

            {protectionImportProgress && (
              <div className="affiliate-protection-import-live-progress" aria-live="polite">
                <div>
                  <strong>
                    {t(
                      "ecommerce.affiliateTeam.protectionImportBatchProgress",
                      protectionImportProgress,
                    )}
                  </strong>
                  <span>
                    {Math.round(
                      (protectionImportProgress.completed / protectionImportProgress.total) * 100,
                    )}
                    %
                  </span>
                </div>
                <progress
                  max={protectionImportProgress.total}
                  value={protectionImportProgress.completed}
                  aria-label={t(
                    "ecommerce.affiliateTeam.protectionImportBatchProgress",
                    protectionImportProgress,
                  )}
                />
              </div>
            )}

            <div className="affiliate-protection-import-footer">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={closeProtectionImport}
                disabled={protectionImportBusy}
              >
                {t("common.cancel")}
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={
                  protectionImportPhase === "AWAITING_CONFIRMATION"
                    ? () => setProtectionImportView("RESOLVE")
                    : submitProtectionRows
                }
                disabled={
                  protectionImportBusy || protectionRows.every((row) => row.error || row.excluded)
                }
              >
                {protectionImportProgress
                  ? t(
                      "ecommerce.affiliateTeam.protectionImportBatchProgress",
                      protectionImportProgress,
                    )
                  : protectionImportPhase === "AWAITING_CONFIRMATION"
                    ? t("ecommerce.affiliateTeam.resolveDevelopers")
                    : t("ecommerce.affiliateTeam.importValid", {
                        count: protectionRows.filter((row) => !row.error && !row.excluded).length,
                      })}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(detailOnlyDeveloper || (detailDeveloper && detailSummary))}
        onClose={closeDeveloperDetail}
        title={
          detailDeveloper?.displayName ??
          detailOnlyDeveloper?.displayName ??
          t("ecommerce.affiliateTeam.businessDeveloper")
        }
        maxWidth={1180}
        className="affiliate-bd-detail-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={writeState.loading}
        portal
      >
        {detailOnlyDeveloper && !detailSummary && <LoadingSpinner variant="inline" />}
        {detailDeveloper && detailSummary && (
          <>
            <div className="affiliate-bd-command-header" data-tutorial-id="affiliate-bd-detail">
              <div className="affiliate-bd-command-identity">
                <span className="affiliate-bd-command-avatar">
                  <UserIcon />
                  <i aria-hidden="true" />
                </span>
                <div>
                  <div className="affiliate-bd-command-chips">
                    <span
                      className={`affiliate-bd-availability ${detailDeveloper.acceptingCreators && !detailDeveloper.archivedAt ? "is-accepting" : "is-paused"}`}
                    >
                      {detailDeveloper.archivedAt
                        ? t("ecommerce.affiliateTeam.archivedStatus", { defaultValue: "Archived" })
                        : detailDeveloper.acceptingCreators
                          ? t("ecommerce.affiliateTeam.acceptingStatus", {
                              defaultValue: "Accepting",
                            })
                          : t("ecommerce.affiliateTeam.pausedStatus", { defaultValue: "Paused" })}
                    </span>
                    <span>
                      {detailDeveloper.agentAssistanceMode ===
                      GQL.AffiliateAgentAssistanceMode.HumanOnly
                        ? t("ecommerce.affiliateTeam.humanOnly")
                        : t("ecommerce.affiliateTeam.aiAssisted")}
                    </span>
                  </div>
                  <p>
                    <GlobeIcon />
                    <AffiliateBusinessDeveloperShopScopeSummary
                      regions={detailDeveloper.regions}
                      shopIds={detailDeveloper.shopIds}
                    />
                  </p>
                </div>
              </div>
              <div className="affiliate-bd-command-metrics">
                <div className="affiliate-bd-command-metric">
                  <span>
                    {t("ecommerce.affiliateTeam.managedCreators", {
                      defaultValue: "Managed creators",
                    })}
                  </span>
                  <strong>{detailSummary.creatorRelationshipCount}</strong>
                </div>
                <div className="affiliate-bd-command-metric">
                  <span>{t("ecommerce.affiliateTeam.connectedChannels")}</span>
                  <strong>
                    {detailHealthyChannelCount}
                    <small>/{detailChannelCount}</small>
                  </strong>
                </div>
              </div>
            </div>

            {detailDeveloper.profileStatus ===
              GQL.AffiliateBusinessDeveloperProfileStatus.NeedsConfiguration && (
              <div className="affiliate-bd-profile-review-banner">
                <InfoIcon />
                <div>
                  <strong>{t("ecommerce.affiliateTeam.profileNeedsConfiguration")}</strong>
                  <span>{t("ecommerce.affiliateTeam.profileNeedsConfigurationHint")}</span>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  type="button"
                  onClick={() => setDetailTab("SETTINGS")}
                >
                  {t("ecommerce.affiliateTeam.reviewDeveloperProfile")}
                </button>
              </div>
            )}

            <TkTabs
              items={[
                {
                  id: "CHANNELS",
                  label: t("ecommerce.affiliateTeam.channelsTab"),
                  icon: <ChannelsIcon />,
                  count: detailChannelCount,
                  buttonProps: { "aria-controls": "affiliate-bd-panel-channels" },
                },
                {
                  id: "SETTINGS",
                  label: (
                    <>
                      {t("ecommerce.affiliateTeam.settingsTab")}
                      {detailFormDirty ? ` · ${t("ecommerce.affiliateTeam.unsavedChanges")}` : ""}
                    </>
                  ),
                  icon: <UserIcon />,
                  buttonProps: { "aria-controls": "affiliate-bd-panel-settings" },
                },
                {
                  id: "LOGIN",
                  label: t("ecommerce.affiliateTeam.login.tab"),
                  icon: <AuthIcon />,
                  buttonProps: {
                    "aria-controls": "affiliate-bd-panel-login",
                    "data-tutorial-id": "affiliate-bd-login-tab",
                  },
                },
              ]}
              value={detailTab}
              onChange={(value) => setDetailTab(value as DeveloperDetailTab)}
              label={t("ecommerce.affiliateTeam.detailTabsLabel")}
              idPrefix="affiliate-bd-tab"
            />

            <div className={`affiliate-bd-detail-scroll is-${detailTab.toLowerCase()}`}>
              {detailTab === "CHANNELS" && (
                <section
                  id="affiliate-bd-panel-channels"
                  className="affiliate-bd-channel-command"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-channels"
                >
                  <div className="affiliate-bd-command-section-head">
                    <div className="affiliate-bd-section-title">
                      <span className="affiliate-bd-section-icon">
                        <ChannelsIcon />
                      </span>
                      <div>
                        <strong>{t("ecommerce.affiliateTeam.channels")}</strong>
                        <span>{t("ecommerce.affiliateTeam.channelTransferHint")}</span>
                      </div>
                    </div>
                    <span>
                      {detailSummary.whatsappAccountCount + detailSummary.emailAccountCount}
                    </span>
                  </div>
                  <div className="affiliate-bd-channel-grid">
                    <ChannelWorkspaceCard
                      channel="WHATSAPP"
                      accounts={detailWhatsapp}
                      preferredAccountId={detailDeveloper.preferredWhatsAppAccountBindingId ?? null}
                      onSetPreferred={handleSetPreferredAccount}
                      preferredBusy={preferredAccountState.loading}
                      onTransfer={beginAccountTransfer}
                      canConnect={!detailDeveloper.archivedAt}
                      connecting={connectChannel === "WHATSAPP"}
                      onConnect={() => {
                        setReconnectWhatsAppAccountId(null);
                        setConnectChannel((value) => (value === "WHATSAPP" ? null : "WHATSAPP"));
                      }}
                      onReconnect={(accountId) => {
                        setReconnectWhatsAppAccountId(accountId);
                        setConnectChannel("WHATSAPP");
                      }}
                      t={t}
                    />
                    <ChannelWorkspaceCard
                      channel="EMAIL"
                      accounts={detailEmail}
                      preferredAccountId={detailDeveloper.preferredEmailAccountBindingId ?? null}
                      onSetPreferred={handleSetPreferredAccount}
                      preferredBusy={preferredAccountState.loading}
                      onTransfer={beginAccountTransfer}
                      canConnect={!detailDeveloper.archivedAt}
                      connecting={connectChannel === "EMAIL"}
                      onConnect={() =>
                        setConnectChannel((value) => (value === "EMAIL" ? null : "EMAIL"))
                      }
                      t={t}
                    />
                  </div>
                  <section className="affiliate-bd-escalation-routing">
                    <div className="affiliate-bd-command-section-head">
                      <div className="affiliate-bd-section-title">
                        <span className="affiliate-bd-section-icon">
                          <InfoIcon />
                        </span>
                        <div>
                          <strong>
                            {t("ecommerce.affiliateWorkspace.escalations.routingTitle")}
                          </strong>
                          <span>{t("ecommerce.affiliateWorkspace.escalations.routingHint")}</span>
                        </div>
                      </div>
                    </div>
                    <div className="affiliate-bd-escalation-routing-fields">
                      <label>
                        <span>{t("ecommerce.affiliateWorkspace.escalations.routingChannel")}</span>
                        <Select
                          value={form.escalationChannelId}
                          options={escalationChannelOptions}
                          onChange={(value) =>
                            setForm({
                              ...form,
                              escalationChannelId: value,
                              escalationRecipientId: "",
                            })
                          }
                        />
                      </label>
                      <label>
                        <span>
                          {t("ecommerce.affiliateWorkspace.escalations.routingRecipient")}
                        </span>
                        <Select
                          value={form.escalationRecipientId}
                          options={visibleEscalationRecipientOptions}
                          onChange={(value) => setForm({ ...form, escalationRecipientId: value })}
                          disabled={!form.escalationChannelId}
                        />
                      </label>
                      <button
                        className="btn btn-primary"
                        type="button"
                        onClick={() => void saveDeveloper()}
                        disabled={
                          writeState.loading ||
                          Boolean(form.escalationChannelId && !form.escalationRecipientId)
                        }
                      >
                        {writeState.loading ? t("common.loading") : t("common.save")}
                      </button>
                    </div>
                  </section>
                  <div className="affiliate-bd-contact-ledger">
                    <div className="affiliate-bd-command-section-head">
                      <div className="affiliate-bd-section-title">
                        <span className="affiliate-bd-section-icon">
                          <UserIcon />
                        </span>
                        <div>
                          <strong>
                            {t("ecommerce.affiliateTeam.creatorContacts", {
                              defaultValue: "Creator contacts on these accounts",
                            })}
                          </strong>
                          <span>
                            {t("ecommerce.affiliateTeam.creatorContactsHint", {
                              defaultValue:
                                "Each row is one concrete sender account → Creator contact route.",
                            })}
                          </span>
                        </div>
                      </div>
                      <span>{detailChannelContacts.length}</span>
                    </div>
                    {channelContactsQuery.loading && !channelContactsQuery.data ? (
                      <LoadingSpinner variant="inline" />
                    ) : detailChannelContacts.length > 0 ? (
                      <div className="affiliate-bd-contact-list">
                        {detailChannelContacts.map((contact) => {
                          const account =
                            contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                              ? detailWhatsapp.find((item) => item.id === contact.accountBindingId)
                              : detailEmail.find((item) => item.id === contact.accountBindingId);
                          const accountAddress =
                            contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                              ? detailWhatsapp.find((item) => item.id === contact.accountBindingId)
                                  ?.phoneNumber
                              : detailEmail.find((item) => item.id === contact.accountBindingId)
                                  ?.emailAddress;
                          const address =
                            contact.creatorPhone ||
                            contact.creatorEmail ||
                            t("ecommerce.affiliateTeam.unknownContact", {
                              defaultValue: "Provider identity",
                            });
                          return (
                            <div className="affiliate-bd-contact-row" key={contact.id}>
                              <span
                                className={`affiliate-bd-contact-channel is-${contact.channel.toLowerCase()}`}
                              >
                                {contact.channel === GQL.AffiliateMessageChannel.Whatsapp
                                  ? "WhatsApp"
                                  : "Outlook"}
                              </span>
                              <div>
                                <strong>{contact.effectiveAlias || address}</strong>
                                <small>{address}</small>
                              </div>
                              <span className="affiliate-bd-contact-bridge">←</span>
                              <div>
                                <strong>
                                  {account?.displayName ||
                                    accountAddress ||
                                    t("ecommerce.affiliateTeam.unknownAccount", {
                                      defaultValue: "Unknown sender",
                                    })}
                                </strong>
                                <small>
                                  {accountAddress ||
                                    t("ecommerce.affiliateTeam.unknownAccount", {
                                      defaultValue: "Unavailable sender",
                                    })}
                                </small>
                              </div>
                              <span
                                className={`affiliate-channel-health ${contact.status.toLowerCase()}`}
                              >
                                {contact.status}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="affiliate-bd-channel-card-empty">
                        {t("ecommerce.affiliateTeam.noCreatorContacts", {
                          defaultValue:
                            "No Creator contact has been added on this BD's accounts yet.",
                        })}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {detailTab === "SETTINGS" && (
                <section
                  id="affiliate-bd-panel-settings"
                  className="affiliate-bd-profile-section"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-settings"
                >
                  <div className="affiliate-bd-command-section-head">
                    <div className="affiliate-bd-section-title">
                      <span className="affiliate-bd-section-icon">
                        <UserIcon />
                      </span>
                      <div>
                        <strong>
                          {t("ecommerce.affiliateTeam.detailOverview", {
                            defaultValue: "Overview",
                          })}
                        </strong>
                        <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
                      </div>
                    </div>
                  </div>
                  <DeveloperProfileEditor
                    form={form}
                    setForm={setForm}
                    myDeviceId={myDeviceId}
                    t={t}
                  />
                </section>
              )}

              {detailTab === "LOGIN" && (
                <section
                  id="affiliate-bd-panel-login"
                  className="affiliate-bd-profile-section"
                  role="tabpanel"
                  aria-labelledby="affiliate-bd-tab-login"
                >
                  <div className="affiliate-bd-command-section-head">
                    <div className="affiliate-bd-section-title">
                      <span className="affiliate-bd-section-icon">
                        <AuthIcon />
                      </span>
                      <div>
                        <strong>{t("ecommerce.affiliateTeam.login.title")}</strong>
                        <span>{t("ecommerce.affiliateTeam.login.subtitle")}</span>
                      </div>
                    </div>
                  </div>
                  <AffiliateBusinessDeveloperLoginPanel developerId={detailDeveloper.id} />
                </section>
              )}
            </div>

            {detailTab === "SETTINGS" && (
              <div className="affiliate-bd-detail-footer">
                {archiveBlocked && (
                  <span className="affiliate-bd-archive-note">
                    <InfoIcon />
                    {t("ecommerce.affiliateTeam.archiveBlockedHint", {
                      defaultValue:
                        "Move all creators and outreach accounts before archiving this BD.",
                    })}
                  </span>
                )}
                <div>
                  {!detailDeveloper.archivedAt && (
                    <button
                      className="btn btn-danger"
                      type="button"
                      onClick={handleArchiveDeveloper}
                      disabled={archiveState.loading || archiveBlocked}
                    >
                      {t("ecommerce.affiliateTeam.archive")}
                    </button>
                  )}
                  {!detailDeveloper.archivedAt && (
                    <button
                      className="btn btn-primary"
                      type="button"
                      onClick={saveDeveloper}
                      disabled={
                        writeState.loading ||
                        !form.displayName.trim() ||
                        !validDeveloperIntake(form) ||
                        !validDeveloperShopScope(form) ||
                        (!detailFormDirty && !detailNeedsProfileConfirmation)
                      }
                    >
                      {t("common.save")}
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(pendingAccountTransfer)}
        onClose={() => {
          if (transferBusy) return;
          setPendingAccountTransfer(null);
          setTransferTargetId("");
        }}
        title={
          pendingAccountTransfer
            ? `${t("ecommerce.affiliateTeam.transferAccount")} · ${pendingAccountTransfer.channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}`
            : t("ecommerce.affiliateTeam.transferAccount")
        }
        maxWidth={520}
        className="affiliate-account-transfer-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={transferBusy}
        portal
      >
        {pendingAccountTransfer && (
          <>
            <div className="affiliate-account-transfer-content">
              <div
                className={`affiliate-account-transfer-summary is-${pendingAccountTransfer.channel.toLowerCase()}`}
              >
                <span className="affiliate-account-transfer-mark" aria-hidden="true">
                  {pendingAccountTransfer.channel === "WHATSAPP" ? "W" : "O"}
                </span>
                <div>
                  <small>
                    {pendingAccountTransfer.channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}
                  </small>
                  <strong>
                    {pendingAccountTransfer.displayName ||
                      pendingAccountTransfer.phoneNumber ||
                      pendingAccountTransfer.emailAddress ||
                      t("ecommerce.affiliateTeam.unnamedAccount")}
                  </strong>
                  {(pendingAccountTransfer.phoneNumber || pendingAccountTransfer.emailAddress) &&
                    pendingAccountTransfer.displayName && (
                      <span>
                        {pendingAccountTransfer.phoneNumber || pendingAccountTransfer.emailAddress}
                      </span>
                    )}
                </div>
              </div>
              <label className="affiliate-account-transfer-target">
                <span>{t("ecommerce.affiliateTeam.transferTarget")}</span>
                <Select
                  value={transferTargetId}
                  onChange={setTransferTargetId}
                  options={transferOwnerOptions}
                  placeholder={t("ecommerce.affiliateTeam.transferTargetPlaceholder")}
                  ariaLabel={t("ecommerce.affiliateTeam.transferTarget")}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                />
              </label>
              <p className="affiliate-account-transfer-warning">
                <InfoIcon />
                {t("ecommerce.affiliateTeam.transferConfirm")}
              </p>
            </div>
            <div className="affiliate-account-transfer-footer">
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => {
                  setPendingAccountTransfer(null);
                  setTransferTargetId("");
                }}
                disabled={transferBusy}
              >
                {t("common.cancel")}
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={confirmAccountTransfer}
                disabled={transferBusy || !transferTargetId}
              >
                {t("ecommerce.affiliateTeam.confirmTransfer")}
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(connectChannel && detailDeveloper)}
        onClose={() => {
          setConnectChannel(null);
          setReconnectWhatsAppAccountId(null);
        }}
        title={
          connectChannel === "WHATSAPP"
            ? `${t("ecommerce.affiliateTeam.connectChannel")} · WhatsApp`
            : `${t("ecommerce.affiliateTeam.connectChannel")} · Outlook`
        }
        maxWidth={connectChannel === "WHATSAPP" ? 760 : 680}
        className={`affiliate-channel-onboarding-modal ${connectChannel === "WHATSAPP" ? "is-whatsapp" : "is-email"}`}
        padding="none"
        closeLabel={t("common.close")}
        portal
      >
        {detailDeveloper && connectChannel === "WHATSAPP" && (
          <AffiliateWhatsAppAccountPanel
            businessDeveloperId={detailDeveloper.id}
            showAccountList={false}
            reconnectBindingId={reconnectWhatsAppAccountId}
            onFlowComplete={() => {
              setReconnectWhatsAppAccountId(null);
              setConnectChannel(null);
            }}
            onAccountsChanged={refreshChannelData}
          />
        )}
        {detailDeveloper && connectChannel === "EMAIL" && (
          <AffiliateEmailAccountPanel
            businessDeveloperId={detailDeveloper.id}
            showAccountList={false}
            onAccountsChanged={refreshChannelData}
          />
        )}
      </Modal>

      <Modal
        isOpen={showProxyPool}
        onClose={() => setShowProxyPool(false)}
        title={t("ecommerce.affiliateWorkspace.whatsapp.proxyPool", { defaultValue: "Proxy pool" })}
        maxWidth={920}
        className="affiliate-proxy-pool-modal"
        closeLabel={t("common.close")}
        portal
      >
        <AffiliateWhatsAppProxyPanel />
      </Modal>

      <Modal
        isOpen={showUnassignedAccounts}
        onClose={() => setShowUnassignedAccounts(false)}
        title={t("ecommerce.affiliateTeam.unassignedAccountsTitle", {
          defaultValue: "Unassigned outreach accounts",
        })}
        maxWidth={920}
        className="affiliate-unassigned-modal"
        padding="none"
        closeLabel={t("common.close")}
        portal
      >
        <div className="affiliate-unassigned-body">
          <p>
            {t("ecommerce.affiliateTeam.unassignedAccountsHint", {
              defaultValue:
                "Assign each account to the BD who will use it for creator communication.",
            })}
          </p>
          <ChannelAccountRows
            channel="WHATSAPP"
            accounts={unassignedWhatsapp}
            ownerOptions={ownerOptions}
            onOwnerChange={requestAccountOwnerChange}
            t={t}
          />
          <ChannelAccountRows
            channel="EMAIL"
            accounts={unassignedEmail}
            ownerOptions={ownerOptions}
            onOwnerChange={requestAccountOwnerChange}
            t={t}
          />
          {unassignedChannelCount === 0 && (
            <div className="affiliate-channel-empty">
              {t("ecommerce.affiliateTeam.noUnassignedAccounts", {
                defaultValue: "All outreach accounts are assigned.",
              })}
            </div>
          )}
        </div>
      </Modal>

      <Modal
        isOpen={editing}
        onClose={closeDeveloperEditor}
        title={editingDeveloper?.displayName ?? t("ecommerce.affiliateTeam.newDeveloper")}
        maxWidth={960}
        className="affiliate-developer-modal"
        padding="none"
        closeLabel={t("common.close")}
        preventBackdropClose={writeState.loading}
        portal
      >
        <DeveloperEditor
          form={form}
          setForm={setForm}
          onCancel={closeDeveloperEditor}
          onSave={saveDeveloper}
          saving={writeState.loading}
          myDeviceId={myDeviceId}
          t={t}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(pendingConfirmation)}
        onCancel={() => setPendingConfirmation(null)}
        onConfirm={confirmPendingAction}
        title={pendingConfirmationTitle()}
        message={pendingConfirmationMessage()}
        confirmLabel={pendingConfirmationLabel()}
        cancelLabel={t("common.cancel")}
        confirmVariant={pendingConfirmation?.kind === "MOVE_ACCOUNT" ? "primary" : "danger"}
      />
    </AffiliatePageFrame>
  );
});

export function DeveloperEditor({
  form,
  setForm,
  onCancel,
  onSave,
  saving,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  myDeviceId: string | null;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <div className="affiliate-developer-editor">
      {/*
       * Only the body scrolls; the modal's title bar above and the decision row
       * below stay put, so Save is reachable however tall the form grows.
       */}
      <div className="affiliate-developer-editor-body">
        <div className="affiliate-developer-editor-column">
          <label>
            <span>{t("ecommerce.affiliateTeam.internalName")}</span>
            <input
              className="input"
              value={form.displayName}
              onChange={(event) => setForm({ ...form, displayName: event.target.value })}
            />
            <small className="form-hint">{t("ecommerce.affiliateTeam.internalNameHint")}</small>
          </label>
          <label>
            <span>{t("ecommerce.affiliateTeam.creatorDisplayName")}</span>
            <input
              className="input"
              value={form.creatorDisplayName}
              onChange={(event) => setForm({ ...form, creatorDisplayName: event.target.value })}
              placeholder={t("ecommerce.affiliateTeam.creatorDisplayNamePlaceholder")}
            />
            <small className="form-hint">
              {t("ecommerce.affiliateTeam.creatorDisplayNameHint")}
            </small>
          </label>
          <label>
            <span>{t("ecommerce.affiliateTeam.workMode")}</span>
            <Select
              value={form.agentAssistanceMode}
              onChange={(value) =>
                setForm({
                  ...form,
                  agentAssistanceMode: value as GQL.AffiliateAgentAssistanceMode,
                })
              }
              options={[
                {
                  value: GQL.AffiliateAgentAssistanceMode.AiAssisted,
                  label: t("ecommerce.affiliateTeam.aiAssisted"),
                },
                {
                  value: GQL.AffiliateAgentAssistanceMode.HumanOnly,
                  label: t("ecommerce.affiliateTeam.humanOnly"),
                },
              ]}
            />
          </label>
          <DeveloperDeviceBinding form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
        </div>
        <div className="affiliate-developer-editor-column">
          <AffiliateBusinessDeveloperShopScopeEditor
            value={form}
            onChange={(scope) => setForm({ ...form, ...scope })}
          />
          <DeveloperCreatorIntake form={form} setForm={setForm} />
        </div>
        <label className="affiliate-developer-editor-guidance">
          <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
          <textarea
            className="input"
            rows={4}
            value={form.businessPrompt}
            onChange={(event) => setForm({ ...form, businessPrompt: event.target.value })}
            placeholder={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
          />
          <small className="affiliate-bd-prompt-hint">
            <InfoIcon />
            {t("ecommerce.affiliateTeam.workingStylePlaceholder")}
          </small>
        </label>
      </div>
      <div className="affiliate-developer-editor-actions">
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          {t("common.cancel")}
        </button>
        <button
          className="btn btn-primary"
          type="button"
          onClick={onSave}
          disabled={
            saving ||
            !form.displayName.trim() ||
            !validDeveloperIntake(form) ||
            !validDeveloperShopScope(form)
          }
        >
          {t("common.save")}
        </button>
      </div>
    </div>
  );
}

function DeveloperProfileEditor({
  form,
  setForm,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  myDeviceId: string | null;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <div className="affiliate-bd-inline-editor">
      <label className="affiliate-bd-inline-name">
        <span>{t("ecommerce.affiliateTeam.internalName")}</span>
        <input
          className="input"
          value={form.displayName}
          onChange={(event) => setForm({ ...form, displayName: event.target.value })}
        />
        <small className="form-hint">{t("ecommerce.affiliateTeam.internalNameHint")}</small>
      </label>
      <label>
        <span>{t("ecommerce.affiliateTeam.creatorDisplayName")}</span>
        <input
          className="input"
          value={form.creatorDisplayName}
          onChange={(event) => setForm({ ...form, creatorDisplayName: event.target.value })}
          placeholder={t("ecommerce.affiliateTeam.creatorDisplayNamePlaceholder")}
        />
        <small className="form-hint">{t("ecommerce.affiliateTeam.creatorDisplayNameHint")}</small>
      </label>
      <label>
        <span>{t("ecommerce.affiliateTeam.workMode")}</span>
        <Select
          value={form.agentAssistanceMode}
          onChange={(value) =>
            setForm({ ...form, agentAssistanceMode: value as GQL.AffiliateAgentAssistanceMode })
          }
          options={[
            {
              value: GQL.AffiliateAgentAssistanceMode.AiAssisted,
              label: t("ecommerce.affiliateTeam.aiAssisted"),
            },
            {
              value: GQL.AffiliateAgentAssistanceMode.HumanOnly,
              label: t("ecommerce.affiliateTeam.humanOnly"),
            },
          ]}
        />
      </label>
      <DeveloperDeviceBinding form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
      <DeveloperCreatorIntake form={form} setForm={setForm} />
      <AffiliateBusinessDeveloperShopScopeEditor
        value={form}
        onChange={(scope) => setForm({ ...form, ...scope })}
      />
      <label className="affiliate-bd-inline-prompt">
        <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
        <textarea
          className="input"
          rows={5}
          value={form.businessPrompt}
          onChange={(event) => setForm({ ...form, businessPrompt: event.target.value })}
          placeholder={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
        />
        <small className="affiliate-bd-prompt-hint">
          <InfoIcon />
          {t("ecommerce.affiliateTeam.workingStylePlaceholder")}
        </small>
      </label>
    </div>
  );
}

/**
 * Outreach-device draft control for the BD editor. Reuses the shop-level
 * affiliate device-binding capability: the only bindable device is this
 * desktop (`useMyDeviceId`), in the same id space as
 * `shop.services.affiliateService.deviceId`. Writes the draft only — the save
 * boundary enforces that an active BD has a device.
 */
function DeveloperDeviceBinding({
  form,
  setForm,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  myDeviceId: string | null;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  const serviceExecutors = useServiceExecutors();
  if (!hostSupports("csBridge")) {
    // A browser has no device: show where the outreach runs instead of a switch.
    if (form.executor === "BACKEND") {
      return (
        <div className="affiliate-bd-device-field">
          <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
          <span className="badge badge-success">{t("ecommerce.affiliateTeam.outreachCloud")}</span>
        </div>
      );
    }
    if (serviceExecutors.affiliate) {
      return (
        <div className="affiliate-bd-device-field">
          <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
          <small className="form-hint">{t("ecommerce.affiliateTeam.outreachCloudPending")}</small>
        </div>
      );
    }
  }
  const boundDeviceId = form.deviceId.trim();
  const boundToThisDevice = Boolean(myDeviceId) && boundDeviceId === myDeviceId;
  const statusLabel = boundToThisDevice
    ? t("ecommerce.affiliateTeam.outreachDeviceThis")
    : boundDeviceId !== ""
      ? t("ecommerce.affiliateTeam.outreachDeviceOther")
      : t("ecommerce.affiliateTeam.outreachDeviceNone");
  return (
    <div className="affiliate-bd-device-field">
      <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
      <div className="affiliate-bd-device-control">
        <TkSwitchControl
          label={t("ecommerce.affiliateTeam.outreachDevice")}
          checked={boundToThisDevice}
          onChange={() =>
            setForm({ ...form, deviceId: boundToThisDevice ? "" : (myDeviceId ?? "") })
          }
          disabled={!myDeviceId}
        />
        <span className={`badge ${boundToThisDevice ? "badge-success" : "badge-warning"}`}>
          {statusLabel}
        </span>
      </div>
      <small className="form-hint">{t("ecommerce.affiliateTeam.outreachDeviceHint")}</small>
    </div>
  );
}

function ChannelCount({ total, unhealthy }: { total: number; unhealthy: number }) {
  return (
    <span className={`affiliate-bd-channel-count ${unhealthy > 0 ? "has-warning" : ""}`}>
      <strong>{total}</strong>
      {unhealthy > 0 && <small>{unhealthy}</small>}
    </span>
  );
}

function ChannelAccountRows({
  channel,
  accounts,
  ownerOptions,
  onOwnerChange,
  onTransfer,
  onReconnect,
  preferredAccountId,
  onSetPreferred,
  preferredBusy,
  t,
}: {
  channel: "WHATSAPP" | "EMAIL";
  accounts: ChannelAccount[];
  ownerOptions?: Array<{ value: string; label: string }>;
  onOwnerChange?: (channel: "WHATSAPP" | "EMAIL", accountId: string, ownerId: string) => void;
  onTransfer?: (channel: "WHATSAPP" | "EMAIL", account: ChannelAccount) => void;
  onReconnect?: (accountId: string) => void;
  preferredAccountId?: string | null;
  onSetPreferred?: (channel: "WHATSAPP" | "EMAIL", accountId: string) => void;
  preferredBusy?: boolean;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <>
      {accounts.map((account) => {
        const address = account.phoneNumber || account.emailAddress;
        const statusLabel =
          channel === "WHATSAPP"
            ? t(`ecommerce.affiliateWorkspace.whatsapp.status.${account.status}`, {
                defaultValue: account.status,
              })
            : t(`ecommerce.affiliateWorkspace.email.status.${account.status.toLowerCase()}`, {
                defaultValue: account.status,
              });
        const preferred = preferredAccountId === account.id;
        return (
          <div className="affiliate-channel-row" key={account.id}>
            <span className="affiliate-channel-kind">
              {channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}
            </span>
            <div className="affiliate-channel-account-identity">
              <span className="affiliate-channel-account-avatar">
                <UserIcon />
              </span>
              <div>
                <strong>
                  {account.displayName || address || t("ecommerce.affiliateTeam.unnamedAccount")}
                </strong>
                {address && account.displayName && <small>{address}</small>}
                {account.lastError && (
                  <small className="affiliate-channel-error-reason">{account.lastError}</small>
                )}
              </div>
            </div>
            <span className={`affiliate-channel-health ${account.status.toLowerCase()}`}>
              {statusLabel}
            </span>
            {onSetPreferred && (
              <button
                className={`affiliate-channel-preferred ${preferred ? "is-preferred" : ""}`}
                type="button"
                onClick={() => onSetPreferred(channel, account.id)}
                disabled={preferredBusy || preferred}
                aria-pressed={preferred}
              >
                <span aria-hidden="true">★</span>
                {preferred
                  ? t("ecommerce.affiliateTeam.preferredAccount", { defaultValue: "Preferred" })
                  : t("ecommerce.affiliateTeam.makePreferred", { defaultValue: "Make preferred" })}
              </button>
            )}
            {(onTransfer ||
              (channel === "WHATSAPP" &&
                account.status !== GQL.WhatsAppAccountStatus.Connected &&
                account.status !== GQL.WhatsAppAccountStatus.Revoked &&
                onReconnect)) && (
              <div className="affiliate-channel-row-actions">
                {channel === "WHATSAPP" &&
                  account.status !== GQL.WhatsAppAccountStatus.Connected &&
                  account.status !== GQL.WhatsAppAccountStatus.Revoked &&
                  onReconnect && (
                    <button
                      className="btn btn-primary btn-sm affiliate-channel-reconnect"
                      type="button"
                      onClick={() => onReconnect(account.id)}
                    >
                      {t("ecommerce.affiliateTeam.reconnectChannel", { defaultValue: "Reconnect" })}
                    </button>
                  )}
                {onTransfer && (
                  <button
                    className="affiliate-channel-transfer-button"
                    type="button"
                    onClick={() => onTransfer(channel, account)}
                  >
                    {t("ecommerce.affiliateTeam.transferAccount")}
                  </button>
                )}
              </div>
            )}
            {ownerOptions && onOwnerChange && (
              <label className="affiliate-channel-owner-field">
                <span>{t("ecommerce.affiliateTeam.assignDeveloper")}</span>
                <Select
                  value={account.businessDeveloperId ?? UNASSIGNED_ID}
                  onChange={(value) => onOwnerChange(channel, account.id, value)}
                  options={ownerOptions}
                  ariaLabel={t("ecommerce.affiliateTeam.assignDeveloper")}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                />
              </label>
            )}
          </div>
        );
      })}
    </>
  );
}

function ChannelWorkspaceCard({
  channel,
  accounts,
  onTransfer,
  canConnect,
  connecting,
  onConnect,
  onReconnect,
  preferredAccountId,
  onSetPreferred,
  preferredBusy,
  t,
}: {
  channel: "WHATSAPP" | "EMAIL";
  accounts: ChannelAccount[];
  onTransfer: (channel: "WHATSAPP" | "EMAIL", account: ChannelAccount) => void;
  canConnect: boolean;
  connecting: boolean;
  onConnect: () => void;
  onReconnect?: (accountId: string) => void;
  preferredAccountId?: string | null;
  onSetPreferred?: (channel: "WHATSAPP" | "EMAIL", accountId: string) => void;
  preferredBusy?: boolean;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  const label = channel === "WHATSAPP" ? "WhatsApp" : "Outlook";
  const healthyCount = accounts.filter(
    (account) => account.status.toLowerCase() === "connected",
  ).length;
  return (
    <section
      className={`affiliate-bd-channel-card is-${channel.toLowerCase()} ${connecting ? "is-expanded" : ""}`}
    >
      <header className="affiliate-bd-channel-card-head">
        <div className="affiliate-bd-channel-brand">
          <span aria-hidden="true">{channel === "WHATSAPP" ? "W" : "O"}</span>
          <div>
            <strong>{label}</strong>
            <small>
              {channel === "WHATSAPP"
                ? t("ecommerce.affiliateTeam.whatsappAccounts")
                : t("ecommerce.affiliateTeam.emailAccounts")}
            </small>
          </div>
        </div>
        <div className="affiliate-bd-channel-card-actions">
          <span
            className={`affiliate-bd-channel-signal ${healthyCount === accounts.length && accounts.length > 0 ? "is-healthy" : ""}`}
          >
            <i aria-hidden="true" />
            {healthyCount}/{accounts.length}
          </span>
          {canConnect && (
            <button
              className={`btn btn-secondary btn-sm affiliate-channel-connect-button ${connecting ? "is-expanded" : ""}`}
              type="button"
              onClick={onConnect}
              aria-expanded={connecting}
            >
              {connecting ? t("common.close") : t("ecommerce.affiliateTeam.connectChannel")}
            </button>
          )}
        </div>
      </header>
      <div className="affiliate-bd-channel-card-body">
        {accounts.length > 0 ? (
          <ChannelAccountRows
            channel={channel}
            accounts={accounts}
            onTransfer={onTransfer}
            onReconnect={onReconnect}
            preferredAccountId={preferredAccountId}
            onSetPreferred={onSetPreferred}
            preferredBusy={preferredBusy}
            t={t}
          />
        ) : (
          <div className="affiliate-bd-channel-card-empty">
            {t("ecommerce.affiliateTeam.noChannels")}
          </div>
        )}
      </div>
    </section>
  );
}

function creatorUpdateIssueMessage(
  row: ReturnType<typeof parseAffiliateCreatorUpdateRow>,
  t: TFunction,
): string | null {
  switch (row.issue) {
    case "MISSING_CREATOR":
      return t("ecommerce.affiliateTeam.missingCreatorIdentity");
    case "INVALID_PROTECTION_ACTION":
      return t("ecommerce.affiliateTeam.creatorUpdateInvalidProtectionAction");
    case "NOTE_WITHOUT_PROTECTION":
      return t("ecommerce.affiliateTeam.creatorUpdateNoteWithoutProtection");
    case "UID_MUST_BE_TEXT":
      return t("ecommerce.affiliateTeam.creatorUidMustBeText");
    case "UNKNOWN_MANUAL_TAGS":
      return t("ecommerce.affiliateTeam.creatorUpdateUnknownManualTags", {
        names: row.unknownManualTagNames.join(", "),
      });
    default:
      return null;
  }
}
