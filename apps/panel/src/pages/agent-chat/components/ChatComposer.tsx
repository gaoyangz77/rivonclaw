import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { AlertCircle, Check, ChevronDown, Loader2, Paperclip, Square, Store, X } from "lucide-react";
import {
  TkButton,
  TkChatContextPill,
  TkChatSlashMenu,
  TkComposer,
  TkIconButton,
  TkMenu,
  type TkChatSlashItem,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { recordChatOnboardingInteraction } from "../../../lib/onboarding-state.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { formatBytes } from "../agent-chat-format.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";

/** The message box: explicit shop context grounding, / SOP playbooks, attachments, and in-place send/stop morph. */
export const ChatComposer = observer(function ChatComposer() {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  const entityStore = useEntityStore();

  // An unsent draft: primitive text, cleared once the backend accepted the message.
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);
  const [slashDismissed, setSlashDismissed] = useState(false);
  const [selectedShopId, setSelectedShopId] = useState<string | "ALL" | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const authorizedShops = entityStore.shops.filter((shop) => shop.authStatus === "AUTHORIZED");
  const shops = authorizedShops.length > 0 ? authorizedShops : entityStore.shops;
  const activeShop = useMemo(() => {
    if (shops.length === 0) return null;
    if (selectedShopId === "ALL") return null;
    if (selectedShopId) return shops.find((s) => s.id === selectedShopId) ?? shops[0] ?? null;
    return shops[0] ?? null;
  }, [selectedShopId, shops]);

  const activeShopName = activeShop
    ? activeShop.alias?.trim() || activeShop.shopName || activeShop.platformShopId
    : null;

  const slashItems = useMemo<TkChatSlashItem[]>(() => {
    const scopePrefix = activeShopName
      ? t("agentChat.slash.shopPrefix", { shop: activeShopName })
      : "";
    return [
      {
        id: "restock",
        command: "/restock",
        label: t("agentChat.starters.restockLabel"),
        description: t("agentChat.slash.restockDesc"),
        prompt: `${scopePrefix}${t("agentChat.starters.restockPrompt")}`,
      },
      {
        id: "reviews",
        command: "/reviews",
        label: t("agentChat.starters.reviewsLabel"),
        description: t("agentChat.slash.reviewsDesc"),
        prompt: `${scopePrefix}${t("agentChat.starters.reviewsPrompt")}`,
      },
      {
        id: "creators",
        command: "/creators",
        label: t("agentChat.starters.creatorsLabel"),
        description: t("agentChat.slash.creatorsDesc"),
        prompt: `${scopePrefix}${t("agentChat.starters.creatorsPrompt")}`,
      },
      {
        id: "cs",
        command: "/cs",
        label: t("agentChat.slash.csLabel"),
        description: t("agentChat.slash.csDesc"),
        prompt: `${scopePrefix}${t("agentChat.slash.csPrompt")}`,
      },
      {
        id: "report",
        command: "/briefing",
        label: t("agentChat.starters.reportLabel"),
        description: t("agentChat.slash.reportDesc"),
        prompt: `${scopePrefix}${t("agentChat.starters.reportPrompt")}`,
      },
    ];
  }, [activeShopName, t]);

  const slashQuery = draft.startsWith("/") && !draft.includes("\n") && !draft.includes(" ") ? draft.slice(1).toLowerCase() : null;
  const filteredSlashItems = useMemo(() => {
    if (slashQuery === null) return [];
    if (!slashQuery) return slashItems;
    return slashItems.filter(
      (item) =>
        item.command.toLowerCase().includes(slashQuery) ||
        item.label.toLowerCase().includes(slashQuery) ||
        item.description.toLowerCase().includes(slashQuery),
    );
  }, [slashItems, slashQuery]);

  const slashOpen = slashQuery !== null && !slashDismissed && filteredSlashItems.length > 0;
  const safeSlashIndex = filteredSlashItems.length > 0 ? slashIndex % filteredSlashItems.length : 0;
  const activeSlashOptionId = slashOpen
    ? `tk-chat-slash-opt-${filteredSlashItems[safeSlashIndex]?.id ?? ""}`
    : undefined;

  // Smooth auto-growing textarea up to 200px without snapping.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 44), 200)}px`;
  }, [draft]);

  // Receive draft prefills from command-deck cards or cross-page prompt handoffs.
  useEffect(() => {
    const prefill = store.pendingPrefill;
    if (!prefill) return;
    setDraft(prefill);
    setSlashDismissed(false);
    setSlashIndex(0);
    store.clearPendingPrefill();

    const focusInput = () => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(prefill.length, prefill.length);
    };
    focusInput();
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(focusInput);
    }
  }, [store, store.pendingPrefill, store.prefillNonce]);

  const run = store.activeRun;
  const attachments = store.attachments.map((attachment) => ({
    id: attachment.id,
    name: attachment.name,
    status: attachment.status,
    sizeBytes: attachment.sizeBytes,
    error: attachment.error,
  }));
  const canSend =
    (draft.trim() !== "" || store.readyAttachmentPaths.length > 0) &&
    !store.hasUploadsInFlight &&
    run === null;

  async function submit() {
    if (!canSend || sending) return;
    setSending(true);
    try {
      if (await controller.send(draft)) {
        setDraft("");
        setSlashDismissed(false);
        recordChatOnboardingInteraction(null, { deferComplete: true });
      }
    } finally {
      setSending(false);
    }
  }

  function applySlashItem(item: TkChatSlashItem) {
    setDraft(item.prompt);
    setSlashDismissed(false);
    setSlashIndex(0);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(item.prompt.length, item.prompt.length);
    });
  }

  function toggleSlashTrigger() {
    if (slashOpen) {
      setDraft("");
      setSlashDismissed(false);
    } else {
      setDraft("/");
      setSlashDismissed(false);
      setSlashIndex(0);
      textareaRef.current?.focus();
    }
  }

  function attach(files: FileList | File[] | null | undefined) {
    const list = Array.from(files ?? []);
    if (list.length > 0) void controller.attachFiles(list);
  }

  const shopContext =
    shops.length === 0 ? null : (
      <span className="tk-v1-chat-context-bar" data-testid="agent-chat-shop-context">
        {shops.length === 1 ? (
          <TkChatContextPill label={activeShopName ?? t("agentChat.shopScope.all")} />
        ) : (
          <TkMenu
            label={activeShopName ?? t("agentChat.shopScope.all")}
            triggerLabel={
              <>
                <Store size={13} aria-hidden="true" />
                <span className="tk-v1-chat-context-pill-text">
                  {activeShopName ?? t("agentChat.shopScope.all")}
                </span>
                <ChevronDown size={12} aria-hidden="true" />
              </>
            }
            triggerVariant="ghost"
            triggerSize="sm"
            placement="top-start"
            items={[
              ...shops.map((shop) => {
                const label = shop.alias?.trim() || shop.shopName || shop.platformShopId;
                return {
                  id: shop.id,
                  label,
                  leadingIcon:
                    activeShop?.id === shop.id ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true" />,
                  onSelect: () => setSelectedShopId(shop.id),
                };
              }),
              { type: "separator" as const, id: "all-separator" },
              {
                id: "ALL",
                label: t("agentChat.shopScope.all"),
                leadingIcon: activeShop === null ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true" />,
                onSelect: () => setSelectedShopId("ALL"),
              },
            ]}
          />
        )}
      </span>
    );

  return (
    <div
      className={`agent-chat-composer tk-v1-chat-composer-shell${run ? " is-running" : ""}`}
    >
      {slashOpen ? (
        <TkChatSlashMenu
          items={filteredSlashItems}
          activeIndex={safeSlashIndex}
          heading={t("agentChat.slash.heading")}
          footer={t("agentChat.slash.footer")}
          onSelect={applySlashItem}
          onHover={setSlashIndex}
        />
      ) : null}

      {attachments.length > 0 && (
        <ul className="tk-v1-chat-attachments">
          {attachments.map((attachment) => (
            <li
              key={attachment.id}
              className={`tk-v1-chat-attachment-chip${
                attachment.status === "FAILED"
                  ? " is-failed"
                  : attachment.status === "UPLOADING"
                    ? " is-uploading"
                    : ""
              }`}
            >
              {attachment.status === "UPLOADING" ? (
                <Loader2 size={13} aria-hidden="true" />
              ) : attachment.status === "FAILED" ? (
                <AlertCircle size={13} aria-hidden="true" />
              ) : (
                <Paperclip size={13} aria-hidden="true" />
              )}
              <TkHoverTip onlyWhenClipped className="tk-v1-chat-attachment-name" label={attachment.name}>
                {attachment.name}
              </TkHoverTip>
              <span className="tk-v1-chat-attachment-meta">
                {attachment.status === "UPLOADING"
                  ? t("agentChat.attach.uploading")
                  : attachment.status === "FAILED"
                    ? attachment.error === "TOO_LARGE"
                      ? t("agentChat.attach.tooLarge")
                      : t("agentChat.attach.failed", { reason: attachment.error ?? "" })
                    : formatBytes(attachment.sizeBytes)}
              </span>
              <TkIconButton
                size="sm"
                variant="ghost"
                label={t("agentChat.attach.remove")}
                onClick={() => controller.removeAttachment(attachment.id)}
              >
                <X size={13} aria-hidden="true" />
              </TkIconButton>
            </li>
          ))}
        </ul>
      )}
      <TkComposer
        value={draft}
        onValueChange={(next) => {
          setDraft(next);
          setSlashDismissed(false);
          setSlashIndex(0);
        }}
        onSubmit={() => void submit()}
        placeholder={t("agentChat.placeholder")}
        submitLabel={t("agentChat.send")}
        submitting={sending}
        submitDisabled={!canSend}
        textareaRef={textareaRef}
        textareaProps={{
          rows: 2,
          "aria-activedescendant": activeSlashOptionId,
          onKeyDown: (event) => {
            if (slashOpen) {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setSlashIndex((i) => (i + 1) % filteredSlashItems.length);
                return;
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setSlashIndex((i) => (i - 1 + filteredSlashItems.length) % filteredSlashItems.length);
                return;
              }
              if ((event.key === "Enter" || event.key === "Tab") && !event.nativeEvent.isComposing) {
                event.preventDefault();
                const picked = filteredSlashItems[safeSlashIndex];
                if (picked) applySlashItem(picked);
                return;
              }
              if (event.key === "Escape") {
                event.preventDefault();
                setSlashDismissed(true);
                return;
              }
            }
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void submit();
            }
          },
          onPaste: (event) => {
            const files = Array.from(event.clipboardData.files);
            if (files.length > 0) {
              event.preventDefault();
              attach(files);
            }
          },
        }}
        tools={
          <>
            {shopContext}
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              data-testid="agent-chat-file-input"
              onChange={(event) => {
                attach(event.target.files);
                event.target.value = "";
              }}
            />
            {/* Dropping or pasting files is said once, on the attach button; dragging over the page
                shows its own drop zone. */}
            <TkIconButton
              label={t("agentChat.attach.label")}
              title={t("agentChat.attach.hint")}
              variant="ghost"
              size="sm"
              onClick={() => fileInput.current?.click()}
            >
              <Paperclip size={16} aria-hidden="true" />
            </TkIconButton>
            <button
              type="button"
              className={`tk-v1-chat-slash-trigger${slashOpen ? " is-active" : ""}`}
              aria-expanded={slashOpen}
              aria-label={t("agentChat.slash.trigger")}
              onClick={toggleSlashTrigger}
            >
              <kbd className="tk-v1-chat-kbd" aria-hidden="true">/</kbd>
              <span>{t("agentChat.slash.trigger")}</span>
            </button>
          </>
        }
        secondaryActions={
          run && (
            <TkButton
              variant="danger"
              size="sm"
              className="tk-v1-chat-stop-morph"
              leadingIcon={<Square size={11} aria-hidden="true" />}
              disabled={run.aborting}
              onClick={() => void controller.abort()}
            >
              {run.aborting ? t("agentChat.stopping") : t("agentChat.stop")}
            </TkButton>
          )
        }
      />
    </div>
  );
});
