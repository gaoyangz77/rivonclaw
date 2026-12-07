import { useState, useEffect, useId } from "react";
import { useTranslation } from "react-i18next";
import {
  trackEvent,
  fetchSttCredentials,
  saveSttCredentials,
  fetchExtrasCredentials,
  saveExtrasCredentials,
} from "../../api/index.js";
import type { SttProvider } from "@rivonclaw/core";
import { Select } from "../../components/inputs/Select.js";
import { useToast } from "../../components/Toast.js";
import { observer } from "mobx-react-lite";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import {
  TkAlert,
  TkButton,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkSwitchControl,
} from "../../components/design-system/index.js";

type WebSearchProvider = "brave" | "perplexity" | "grok" | "gemini" | "kimi";
type EmbeddingProvider = "openai" | "gemini" | "voyage" | "mistral" | "ollama";

export const ExtrasPage = observer(function ExtrasPage() {
  const { t, i18n } = useTranslation();
  const baseId = useId();
  const groqKeyId = `${baseId}-groq-key`;
  const volcAppKeyId = `${baseId}-volc-app-key`;
  const volcAccessKeyId = `${baseId}-volc-access-key`;
  const webSearchKeyId = `${baseId}-web-search-key`;
  const embeddingKeyId = `${baseId}-embedding-key`;
  const runtimeStatus = useRuntimeStatus();
  const defaultSttProvider: SttProvider = i18n.language === "zh" ? "volcengine" : "groq";

  // Local draft state — initialized from MST store, user edits locally, persisted on Save
  const [sttEnabled, setSttEnabled] = useState(false);
  const [sttProvider, setSttProvider] = useState<SttProvider>(defaultSttProvider);
  const [groqApiKey, setGroqApiKey] = useState("");
  const [volcengineAppKey, setVolcengineAppKey] = useState("");
  const [volcengineAccessKey, setVolcengineAccessKey] = useState("");
  const [hasGroqKey, setHasGroqKey] = useState(false);
  const [hasVolcengineKeys, setHasVolcengineKeys] = useState(false);

  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [webSearchProvider, setWebSearchProvider] = useState<WebSearchProvider>("brave");
  const [webSearchApiKey, setWebSearchApiKey] = useState("");
  const [hasWebSearchKeys, setHasWebSearchKeys] = useState<Record<string, boolean>>({});

  const [embeddingEnabled, setEmbeddingEnabled] = useState(false);
  const [embeddingProvider, setEmbeddingProvider] = useState<EmbeddingProvider>("openai");
  const [embeddingApiKey, setEmbeddingApiKey] = useState("");
  const [hasEmbeddingKeys, setHasEmbeddingKeys] = useState<Record<string, boolean>>({});

  // Per-section UI state
  const [sttSaving, setSttSaving] = useState(false);
  const [webSearchSaving, setWebSearchSaving] = useState(false);
  const [embeddingSaving, setEmbeddingSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { showToast } = useToast();
  // Per-section dirty flags — stop syncing from store once user edits
  const [sttDirty, setSttDirty] = useState(false);
  const [webSearchDirty, setWebSearchDirty] = useState(false);
  const [embeddingDirty, setEmbeddingDirty] = useState(false);

  // Keep draft in sync with MST store until user starts editing each section.
  // Handles the race where the page mounts before SSE snapshot arrives.
  useEffect(() => {
    if (sttDirty || !runtimeStatus.snapshotReceived) return;
    setSttEnabled(runtimeStatus.appSettings.sttEnabled);
    const sp = runtimeStatus.appSettings.sttProvider;
    if (sp) setSttProvider(sp as SttProvider);
  }, [
    sttDirty,
    runtimeStatus.snapshotReceived,
    runtimeStatus.appSettings.sttEnabled,
    runtimeStatus.appSettings.sttProvider,
  ]);

  useEffect(() => {
    if (webSearchDirty || !runtimeStatus.snapshotReceived) return;
    setWebSearchEnabled(runtimeStatus.appSettings.webSearchEnabled);
    const wp = runtimeStatus.appSettings.webSearchProvider;
    if (wp) setWebSearchProvider(wp as WebSearchProvider);
  }, [
    webSearchDirty,
    runtimeStatus.snapshotReceived,
    runtimeStatus.appSettings.webSearchEnabled,
    runtimeStatus.appSettings.webSearchProvider,
  ]);

  useEffect(() => {
    if (embeddingDirty || !runtimeStatus.snapshotReceived) return;
    setEmbeddingEnabled(runtimeStatus.appSettings.embeddingEnabled);
    const ep = runtimeStatus.appSettings.embeddingProvider;
    if (ep) setEmbeddingProvider(ep as EmbeddingProvider);
  }, [
    embeddingDirty,
    runtimeStatus.snapshotReceived,
    runtimeStatus.appSettings.embeddingEnabled,
    runtimeStatus.appSettings.embeddingProvider,
  ]);

  useEffect(() => {
    loadCredentials();
  }, []);

  async function loadCredentials() {
    try {
      // Check STT credentials
      try {
        const credentials = await fetchSttCredentials();
        setHasGroqKey(credentials.groq);
        setHasVolcengineKeys(credentials.volcengine);
      } catch (credErr) {
        console.warn("Failed to check STT credentials:", credErr);
      }

      // Check extras credentials
      try {
        const extras = await fetchExtrasCredentials();
        setHasWebSearchKeys(extras.webSearch || {});
        setHasEmbeddingKeys(extras.embedding || {});
      } catch (credErr) {
        console.warn("Failed to check extras credentials:", credErr);
      }

      setLoadError(null);
    } catch (err) {
      setLoadError(t("extras.failedToLoad") + String(err));
    }
  }

  async function handleSaveStt() {
    setSttSaving(true);

    try {
      // Validate STT credentials
      if (sttEnabled) {
        if (sttProvider === "groq" && !groqApiKey.trim() && !hasGroqKey) {
          showToast(t("stt.groqApiKeyRequired"), "error");
          setSttSaving(false);
          return;
        }
        if (sttProvider === "volcengine" && !hasVolcengineKeys) {
          if (!volcengineAppKey.trim() || !volcengineAccessKey.trim()) {
            showToast(t("stt.volcengineKeysRequired"), "error");
            setSttSaving(false);
            return;
          }
        }
      }

      // Save settings via MST model actions
      await runtimeStatus.appSettings.updateBulk({
        "stt.enabled": sttEnabled.toString(),
        "stt.provider": sttProvider,
      });

      // Save STT credentials
      if (sttEnabled) {
        if (sttProvider === "groq" && groqApiKey.trim()) {
          await saveSttCredentials({
            provider: "groq",
            apiKey: groqApiKey.trim(),
          });
          setHasGroqKey(true);
          setGroqApiKey("");
        }
        if (sttProvider === "volcengine" && volcengineAppKey.trim() && volcengineAccessKey.trim()) {
          await saveSttCredentials({
            provider: "volcengine",
            appKey: volcengineAppKey.trim(),
            accessKey: volcengineAccessKey.trim(),
          });
          setHasVolcengineKeys(true);
          setVolcengineAppKey("");
          setVolcengineAccessKey("");
        }
      }

      setSttDirty(false);
      showToast(t("common.saved"), "success");
      trackEvent("extras.stt.saved", { provider: sttProvider, enabled: sttEnabled });
    } catch (err) {
      showToast(t("extras.failedToSave") + String(err), "error");
    } finally {
      setSttSaving(false);
    }
  }

  async function handleSaveWebSearch() {
    setWebSearchSaving(true);

    try {
      // Validate
      if (webSearchEnabled && !webSearchApiKey.trim() && !hasWebSearchKeys[webSearchProvider]) {
        showToast(t("extras.webSearchApiKeyRequired"), "error");
        setWebSearchSaving(false);
        return;
      }

      // Save settings via MST model actions
      await runtimeStatus.appSettings.updateBulk({
        "webSearch.enabled": webSearchEnabled.toString(),
        "webSearch.provider": webSearchProvider,
      });

      // Save credentials
      if (webSearchEnabled && webSearchApiKey.trim()) {
        await saveExtrasCredentials({
          type: "webSearch",
          provider: webSearchProvider,
          apiKey: webSearchApiKey.trim(),
        });
        setHasWebSearchKeys((prev) => ({ ...prev, [webSearchProvider]: true }));
        setWebSearchApiKey("");
      }

      setWebSearchDirty(false);
      showToast(t("common.saved"), "success");
      trackEvent("extras.webSearch.saved", {
        provider: webSearchProvider,
        enabled: webSearchEnabled,
      });
    } catch (err) {
      showToast(t("extras.failedToSave") + String(err), "error");
    } finally {
      setWebSearchSaving(false);
    }
  }

  async function handleSaveEmbedding() {
    setEmbeddingSaving(true);

    try {
      // Validate (Ollama key is optional)
      if (
        embeddingEnabled &&
        embeddingProvider !== "ollama" &&
        !embeddingApiKey.trim() &&
        !hasEmbeddingKeys[embeddingProvider]
      ) {
        showToast(t("extras.embeddingApiKeyRequired"), "error");
        setEmbeddingSaving(false);
        return;
      }

      // Save settings via MST model actions
      await runtimeStatus.appSettings.updateBulk({
        "embedding.enabled": embeddingEnabled.toString(),
        "embedding.provider": embeddingProvider,
      });

      // Save credentials
      if (embeddingEnabled && embeddingApiKey.trim()) {
        await saveExtrasCredentials({
          type: "embedding",
          provider: embeddingProvider,
          apiKey: embeddingApiKey.trim(),
        });
        setHasEmbeddingKeys((prev) => ({ ...prev, [embeddingProvider]: true }));
        setEmbeddingApiKey("");
      }

      setEmbeddingDirty(false);
      showToast(t("common.saved"), "success");
      trackEvent("extras.embedding.saved", {
        provider: embeddingProvider,
        enabled: embeddingEnabled,
      });
    } catch (err) {
      showToast(t("extras.failedToSave") + String(err), "error");
    } finally {
      setEmbeddingSaving(false);
    }
  }

  return (
    <TkPageFrame className="extras-page">
      <TkPageHeader
        data-tutorial-id="extras-header"
        title={t("extras.title")}
        description={t("extras.description")}
      />

      {loadError && <TkAlert tone="danger">{loadError}</TkAlert>}

      <div className="extras-list">
        {/* ── Card 1: Speech-to-Text ── */}
        <TkPanel as="section" className="section-card extras-card" data-tutorial-id="extras-stt">
          <div className="extras-card-head">
            <div className="extras-card-icon extras-card-icon--stt">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </div>
            <div className="extras-card-title-group">
              <h3>{t("extras.sttSection")}</h3>
              <p className="extras-card-desc">{t("stt.enableHelp")}</p>
            </div>
            <TkSwitchControl
              label={t("extras.sttSection")}
              checked={sttEnabled}
              onChange={(checked) => {
                setSttEnabled(checked);
                setSttDirty(true);
              }}
            />
          </div>

          {sttEnabled && (
            <div className="extras-card-body">
              <div className="extras-fields">
                <div className="form-group">
                  <div className="form-label">{t("stt.provider")}</div>
                  <Select
                    ariaLabel={t("stt.provider")}
                    value={sttProvider}
                    onChange={(v) => {
                      setSttProvider(v as SttProvider);
                      setSttDirty(true);
                    }}
                    options={[
                      { value: "groq", label: t("stt.providerGroq") },
                      { value: "volcengine", label: t("stt.providerVolcengine") },
                    ]}
                  />
                  <p className="form-help">{t("stt.providerHelp")}</p>
                </div>

                {sttProvider === "groq" && (
                  <div className="form-group">
                    <label className="form-label stt-label-with-badge" htmlFor={groqKeyId}>
                      {t("stt.groqApiKey")}
                      {hasGroqKey && !groqApiKey && (
                        <span className="badge-saved">{t("stt.keySaved")}</span>
                      )}
                    </label>
                    <input
                      id={groqKeyId}
                      type="password"
                      className="input-full input-mono"
                      value={groqApiKey}
                      onChange={(e) => setGroqApiKey(e.target.value)}
                      placeholder={
                        hasGroqKey
                          ? `${t("stt.groqApiKeyPlaceholder")} (${t("stt.keyNotChanged")})`
                          : t("stt.groqApiKeyPlaceholder")
                      }
                    />
                    <p className="form-help">
                      {t("stt.groqHelp")}{" "}
                      <a
                        href="https://console.groq.com/keys"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        console.groq.com/keys
                      </a>
                    </p>
                  </div>
                )}

                {sttProvider === "volcengine" && (
                  <>
                    <div className="info-box info-box-blue">
                      <div className="stt-free-tier-content">
                        <span>{t("stt.volcengineFreeTier")}</span>
                        <a
                          href="https://console.volcengine.com/speech/app"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium"
                        >
                          {t("stt.volcentineFreeLink")}
                        </a>
                        <span className="stt-tooltip-wrapper">
                          <TkButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="volcengine-help-trigger stt-help-icon"
                            aria-label={t("stt.volcengineStepsTitle")}
                          >
                            ?
                          </TkButton>
                          <div className="volcengine-help-tooltip">
                            <div className="stt-tooltip-title">{t("stt.volcengineStepsTitle")}</div>
                            <div>{t("stt.volcengineStep1")}</div>
                            <div>{t("stt.volcengineStep2")}</div>
                            <div>{t("stt.volcengineStep3")}</div>
                          </div>
                        </span>
                      </div>
                    </div>

                    <div className="extras-fields-row">
                      <div className="form-group">
                        <label className="form-label stt-label-with-badge" htmlFor={volcAppKeyId}>
                          {t("stt.volcengineAppKey")}
                          {hasVolcengineKeys && !volcengineAppKey && (
                            <span className="badge-saved">{t("stt.keySaved")}</span>
                          )}
                        </label>
                        <input
                          id={volcAppKeyId}
                          type="password"
                          className="input-full input-mono"
                          value={volcengineAppKey}
                          onChange={(e) => setVolcengineAppKey(e.target.value)}
                          placeholder={
                            hasVolcengineKeys
                              ? `${t("stt.volcengineAppKeyPlaceholder")} (${t("stt.keyNotChanged")})`
                              : t("stt.volcengineAppKeyPlaceholder")
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor={volcAccessKeyId}>
                          {t("stt.volcengineAccessKey")}
                        </label>
                        <input
                          id={volcAccessKeyId}
                          type="password"
                          className="input-full input-mono"
                          value={volcengineAccessKey}
                          onChange={(e) => setVolcengineAccessKey(e.target.value)}
                          placeholder={
                            hasVolcengineKeys
                              ? `${t("stt.volcengineAccessKeyPlaceholder")} (${t("stt.keyNotChanged")})`
                              : t("stt.volcengineAccessKeyPlaceholder")
                          }
                        />
                      </div>
                    </div>

                    <p className="form-help stt-volcengine-help">
                      {t("stt.volcengineHelp")}{" "}
                      <a
                        href="https://console.volcengine.com/speech/app"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        console.volcengine.com/speech/app
                      </a>
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="extras-card-foot">
            <TkButton variant="primary" onClick={handleSaveStt} disabled={sttSaving}>
              {sttSaving ? t("common.loading") : t("common.save")}
            </TkButton>
          </div>
        </TkPanel>

        {/* ── Card 2: Web Search ── */}
        <TkPanel as="section" className="section-card extras-card" data-tutorial-id="extras-search">
          <div className="extras-card-head">
            <div className="extras-card-icon extras-card-icon--search">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <div className="extras-card-title-group">
              <h3>{t("extras.webSearchSection")}</h3>
              <p className="extras-card-desc">{t("extras.webSearchDescription")}</p>
            </div>
            <TkSwitchControl
              label={t("extras.webSearchSection")}
              checked={webSearchEnabled}
              onChange={(checked) => {
                setWebSearchEnabled(checked);
                setWebSearchDirty(true);
              }}
            />
          </div>

          {webSearchEnabled && (
            <div className="extras-card-body">
              <div className="extras-fields">
                <div className="form-group">
                  <div className="form-label">{t("extras.webSearchProvider")}</div>
                  <Select
                    ariaLabel={t("extras.webSearchProvider")}
                    value={webSearchProvider}
                    onChange={(v) => {
                      setWebSearchProvider(v as WebSearchProvider);
                      setWebSearchDirty(true);
                    }}
                    options={[
                      { value: "brave", label: t("extras.webSearchProviderBrave") },
                      { value: "perplexity", label: t("extras.webSearchProviderPerplexity") },
                      { value: "grok", label: t("extras.webSearchProviderGrok") },
                      { value: "gemini", label: t("extras.webSearchProviderGemini") },
                      { value: "kimi", label: t("extras.webSearchProviderKimi") },
                    ]}
                  />
                  <p className="form-help">{t("extras.webSearchProviderHelp")}</p>
                </div>

                <div className="form-group">
                  <label className="form-label stt-label-with-badge" htmlFor={webSearchKeyId}>
                    {t("extras.webSearchApiKey")}
                    {hasWebSearchKeys[webSearchProvider] && !webSearchApiKey && (
                      <span className="badge-saved">{t("extras.keySaved")}</span>
                    )}
                  </label>
                  <input
                    id={webSearchKeyId}
                    type="password"
                    className="input-full input-mono"
                    value={webSearchApiKey}
                    onChange={(e) => setWebSearchApiKey(e.target.value)}
                    placeholder={
                      hasWebSearchKeys[webSearchProvider]
                        ? `${t("extras.webSearchApiKeyPlaceholder")} (${t("extras.keyNotChanged")})`
                        : t("extras.webSearchApiKeyPlaceholder")
                    }
                  />
                  <p className="form-help">
                    {webSearchProvider === "brave" && (
                      <>
                        {t("extras.webSearchBraveHelp")}{" "}
                        <a
                          href="https://brave.com/search/api/"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          brave.com/search/api
                        </a>
                      </>
                    )}
                    {webSearchProvider === "perplexity" && (
                      <>
                        {t("extras.webSearchPerplexityHelp")}{" "}
                        <a
                          href="https://docs.perplexity.ai/"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          docs.perplexity.ai
                        </a>
                      </>
                    )}
                    {webSearchProvider === "grok" && (
                      <>
                        {t("extras.webSearchGrokHelp")}{" "}
                        <a href="https://console.x.ai/" target="_blank" rel="noopener noreferrer">
                          console.x.ai
                        </a>
                      </>
                    )}
                    {webSearchProvider === "gemini" && (
                      <>
                        {t("extras.webSearchGeminiHelp")}{" "}
                        <a
                          href="https://aistudio.google.com/apikey"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          aistudio.google.com
                        </a>
                      </>
                    )}
                    {webSearchProvider === "kimi" && (
                      <>
                        {t("extras.webSearchKimiHelp")}{" "}
                        <a
                          href="https://platform.moonshot.cn/console/api-keys"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          platform.moonshot.cn
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="extras-card-foot">
            <TkButton variant="primary" onClick={handleSaveWebSearch} disabled={webSearchSaving}>
              {webSearchSaving ? t("common.loading") : t("common.save")}
            </TkButton>
          </div>
        </TkPanel>

        {/* ── Card 3: Embedding / Memory ── */}
        <TkPanel
          as="section"
          className="section-card extras-card"
          data-tutorial-id="extras-embedding"
        >
          <div className="extras-card-head">
            <div className="extras-card-icon extras-card-icon--memory">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
            </div>
            <div className="extras-card-title-group">
              <h3>{t("extras.embeddingSection")}</h3>
              <p className="extras-card-desc">{t("extras.embeddingDescription")}</p>
            </div>
            <TkSwitchControl
              label={t("extras.embeddingSection")}
              checked={embeddingEnabled}
              onChange={(checked) => {
                setEmbeddingEnabled(checked);
                setEmbeddingDirty(true);
              }}
            />
          </div>

          {embeddingEnabled && (
            <div className="extras-card-body">
              <div className="extras-fields">
                <div className="form-group">
                  <div className="form-label">{t("extras.embeddingProvider")}</div>
                  <Select
                    ariaLabel={t("extras.embeddingProvider")}
                    value={embeddingProvider}
                    onChange={(v) => {
                      setEmbeddingProvider(v as EmbeddingProvider);
                      setEmbeddingDirty(true);
                    }}
                    options={[
                      { value: "openai", label: t("extras.embeddingProviderOpenai") },
                      { value: "gemini", label: t("extras.embeddingProviderGemini") },
                      { value: "voyage", label: t("extras.embeddingProviderVoyage") },
                      { value: "mistral", label: t("extras.embeddingProviderMistral") },
                      { value: "ollama", label: t("extras.embeddingProviderOllama") },
                    ]}
                  />
                  <p className="form-help">{t("extras.embeddingProviderHelp")}</p>
                </div>

                <div className="form-group">
                  <label className="form-label stt-label-with-badge" htmlFor={embeddingKeyId}>
                    {t("extras.embeddingApiKey")}
                    {hasEmbeddingKeys[embeddingProvider] && !embeddingApiKey && (
                      <span className="badge-saved">{t("extras.keySaved")}</span>
                    )}
                  </label>
                  <input
                    id={embeddingKeyId}
                    type="password"
                    className="input-full input-mono"
                    value={embeddingApiKey}
                    onChange={(e) => setEmbeddingApiKey(e.target.value)}
                    placeholder={
                      hasEmbeddingKeys[embeddingProvider]
                        ? `${t("extras.embeddingApiKeyPlaceholder")} (${t("extras.keyNotChanged")})`
                        : t("extras.embeddingApiKeyPlaceholder")
                    }
                  />
                  <p className="form-help">
                    {embeddingProvider === "openai" && (
                      <>
                        {t("extras.embeddingOpenaiHelp")}{" "}
                        <a
                          href="https://platform.openai.com/api-keys"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          platform.openai.com
                        </a>
                      </>
                    )}
                    {embeddingProvider === "gemini" && (
                      <>
                        {t("extras.embeddingGeminiHelp")}{" "}
                        <a
                          href="https://aistudio.google.com/apikey"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          aistudio.google.com
                        </a>
                      </>
                    )}
                    {embeddingProvider === "voyage" && (
                      <>
                        {t("extras.embeddingVoyageHelp")}{" "}
                        <a
                          href="https://dash.voyageai.com/api-keys"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          dash.voyageai.com
                        </a>
                      </>
                    )}
                    {embeddingProvider === "mistral" && (
                      <>
                        {t("extras.embeddingMistralHelp")}{" "}
                        <a
                          href="https://console.mistral.ai/api-keys"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          console.mistral.ai
                        </a>
                      </>
                    )}
                    {embeddingProvider === "ollama" && t("extras.embeddingOllamaHelp")}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="extras-card-foot">
            <TkButton variant="primary" onClick={handleSaveEmbedding} disabled={embeddingSaving}>
              {embeddingSaving ? t("common.loading") : t("common.save")}
            </TkButton>
          </div>
        </TkPanel>
      </div>
    </TkPageFrame>
  );
});
