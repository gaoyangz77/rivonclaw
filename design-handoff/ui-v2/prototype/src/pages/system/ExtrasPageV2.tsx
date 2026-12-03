import { useState } from "react";
import * as Select from "@radix-ui/react-select";
import * as Switch from "@radix-ui/react-switch";
import {
  Box,
  Check,
  ChevronDown,
  ExternalLink,
  Globe,
  HelpCircle,
  KeyRound,
  Mic,
  Save,
  Zap,
} from "lucide-react";
import {
  PageHeader,
  SectionCard,
  StatusBadge,
} from "../../components/shell/PagePrimitives";
import type { SystemPageProps } from "./systemMockData";

type SttProvider = "volcengine" | "groq";
type WebSearchProvider = "brave" | "perplexity" | "grok" | "gemini" | "kimi";
type EmbeddingProvider = "openai" | "gemini" | "voyage" | "mistral" | "ollama";

function ProviderSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        aria-label={ariaLabel}
        className="inline-flex h-9 w-full max-w-[360px] cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] transition-colors hover:border-slate-300 focus:border-[#0754AD] focus:outline-none"
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-50 min-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          <Select.Viewport>
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
              >
                <Select.ItemText>{opt.label}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function ExtrasPageV2({ onNotify }: SystemPageProps) {
  // Speech-to-Text state
  const [sttEnabled, setSttEnabled] = useState(true);
  const [sttProvider, setSttProvider] = useState<SttProvider>("volcengine");
  const [groqApiKey, setGroqApiKey] = useState("");
  const [volcAppKey, setVolcAppKey] = useState("");
  const [volcAccessKey, setVolcAccessKey] = useState("");
  const [hasVolcKeys, setHasVolcKeys] = useState(true);
  const [hasGroqKey, setHasGroqKey] = useState(false);
  const [volcGuideOpen, setVolcGuideOpen] = useState(false);

  // Web Search state
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [webSearchProvider, setWebSearchProvider] = useState<WebSearchProvider>("brave");
  const [webSearchKey, setWebSearchKey] = useState("");
  const [savedWebSearchKeys, setSavedWebSearchKeys] = useState<Record<string, boolean>>({
    brave: true,
    kimi: true,
  });

  // Embedding / Memory state
  const [embeddingEnabled, setEmbeddingEnabled] = useState(false);
  const [embeddingProvider, setEmbeddingProvider] = useState<EmbeddingProvider>("openai");
  const [embeddingKey, setEmbeddingKey] = useState("");
  const [savedEmbeddingKeys, setSavedEmbeddingKeys] = useState<Record<string, boolean>>({
    openai: false,
    ollama: true,
  });

  const webSearchHelp: Record<WebSearchProvider, { text: string; url: string; label: string }> = {
    brave: {
      text: "适合高频实时商品与竞品检索，每月含免费基础查询额度。",
      url: "https://brave.com/search/api/",
      label: "brave.com/search/api",
    },
    perplexity: {
      text: "直接返回带引用的总结结果，适合政策解读与市场趋势调研。",
      url: "https://docs.perplexity.ai/",
      label: "docs.perplexity.ai",
    },
    grok: {
      text: "擅长追踪欧美社媒实时热点与 TikTok 话题风向。",
      url: "https://console.x.ai/",
      label: "console.x.ai",
    },
    gemini: {
      text: "接入 Google Search Grounding，海外站点覆盖面广。",
      url: "https://aistudio.google.com/apikey",
      label: "aistudio.google.com",
    },
    kimi: {
      text: "国内网络直连稳定，中文与跨境双语检索响应迅速。",
      url: "https://platform.moonshot.cn/console/api-keys",
      label: "platform.moonshot.cn",
    },
  };

  const embeddingHelp: Record<EmbeddingProvider, { text: string; url?: string; label?: string }> = {
    openai: {
      text: "使用 text-embedding-3-small 索引商品 FAQ 与历史工单，性价比高。",
      url: "https://platform.openai.com/api-keys",
      label: "platform.openai.com",
    },
    gemini: {
      text: "多语种语义检索表现优秀，适合美区与欧洲多站点知识库。",
      url: "https://aistudio.google.com/apikey",
      label: "aistudio.google.com",
    },
    voyage: {
      text: "高精度文档切块检索，适合超长商品说明书与售后条款。",
      url: "https://dash.voyageai.com/api-keys",
      label: "dash.voyageai.com",
    },
    mistral: {
      text: "欧洲区合规友好，支持德法西意多语种向量化。",
      url: "https://console.mistral.ai/api-keys",
      label: "console.mistral.ai",
    },
    ollama: {
      text: "使用本机运行的 Ollama 向量模型，无需填写 API Key，数据完全不出本地。",
    },
  };

  function handleSaveStt() {
    if (sttEnabled) {
      if (sttProvider === "groq" && !groqApiKey.trim() && !hasGroqKey) {
        onNotify("请先填写 Groq API Key 后再保存");
        return;
      }
      if (sttProvider === "volcengine" && !hasVolcKeys && (!volcAppKey.trim() || !volcAccessKey.trim())) {
        onNotify("请完整填写火山引擎 App Key 与 Access Key");
        return;
      }
      if (sttProvider === "groq" && groqApiKey.trim()) {
        setHasGroqKey(true);
        setGroqApiKey("");
      }
      if (sttProvider === "volcengine" && volcAppKey.trim() && volcAccessKey.trim()) {
        setHasVolcKeys(true);
        setVolcAppKey("");
        setVolcAccessKey("");
      }
    }
    onNotify(`已保存语音转文字设置（${sttEnabled ? sttProvider : "已关闭"}）`);
  }

  function handleSaveWebSearch() {
    if (webSearchEnabled && !webSearchKey.trim() && !savedWebSearchKeys[webSearchProvider]) {
      onNotify(`请先填写 ${webSearchProvider} 的 API Key`);
      return;
    }
    if (webSearchEnabled && webSearchKey.trim()) {
      setSavedWebSearchKeys((prev) => ({ ...prev, [webSearchProvider]: true }));
      setWebSearchKey("");
    }
    onNotify(`已保存联网搜索设置（${webSearchEnabled ? webSearchProvider : "已关闭"}）`);
  }

  function handleSaveEmbedding() {
    if (
      embeddingEnabled &&
      embeddingProvider !== "ollama" &&
      !embeddingKey.trim() &&
      !savedEmbeddingKeys[embeddingProvider]
    ) {
      onNotify(`请先填写 ${embeddingProvider} 的 API Key`);
      return;
    }
    if (embeddingEnabled && embeddingKey.trim()) {
      setSavedEmbeddingKeys((prev) => ({ ...prev, [embeddingProvider]: true }));
      setEmbeddingKey("");
    }
    onNotify(`已保存向量记忆设置（${embeddingEnabled ? embeddingProvider : "已关闭"}）`);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="插件与扩展"
        subtitle="配置语音转文字（STT）、联网搜索与本地向量记忆等增强能力，密钥仅加密保存在本地凭据库。"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge
              label={`已启用 ${[sttEnabled, webSearchEnabled, embeddingEnabled].filter(Boolean).length} / 3 项扩展`}
              tone="teal"
            />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF2FC] text-[#0754AD]">
              <Mic className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="text-[14px] font-semibold text-[#1F2329]">语音转文字</div>
              <div className="text-[13px] text-slate-500">
                {sttProvider === "volcengine" ? "火山引擎语音识别" : "Groq Whisper"}
              </div>
            </div>
          </div>
          <StatusBadge label={sttEnabled ? "已启用" : "未启用"} tone={sttEnabled ? "emerald" : "neutral"} />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F4F5] text-[#086B74]">
              <Globe className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="text-[14px] font-semibold text-[#1F2329]">联网搜索</div>
              <div className="text-[13px] text-slate-500 uppercase">{webSearchProvider}</div>
            </div>
          </div>
          <StatusBadge
            label={webSearchEnabled ? "已启用" : "未启用"}
            tone={webSearchEnabled ? "emerald" : "neutral"}
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Box className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="text-[14px] font-semibold text-[#1F2329]">向量记忆检索</div>
              <div className="text-[13px] text-slate-500 uppercase">{embeddingProvider}</div>
            </div>
          </div>
          <StatusBadge
            label={embeddingEnabled ? "已启用" : "未启用"}
            tone={embeddingEnabled ? "emerald" : "neutral"}
          />
        </div>
      </div>

      {/* Card 1: Speech-to-Text */}
      <SectionCard noPadding>
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF2FC] text-[#0754AD]">
              <Mic className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2329]">语音转文字（STT）</h2>
              <p className="mt-0.5 text-[13px] text-slate-500">
                在对话与客服工作台支持语音输入、达人语音消息自动转写，识别中英双语口播。
              </p>
            </div>
          </div>
          <Switch.Root
            checked={sttEnabled}
            onCheckedChange={setSttEnabled}
            aria-label="启用语音转文字"
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
          >
            <Switch.Thumb className="block h-5 w-5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-5" />
          </Switch.Root>
        </div>

        {sttEnabled && (
          <div className="flex flex-col gap-4 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#1F2329]">识别服务商</label>
              <ProviderSelect
                ariaLabel="选择语音识别服务商"
                value={sttProvider}
                onChange={(v) => setSttProvider(v as SttProvider)}
                options={[
                  { value: "volcengine", label: "火山引擎（国内推荐，含免费额度）" },
                  { value: "groq", label: "Groq Whisper Large v3（海外极速）" },
                ]}
              />
              <span className="text-[13px] text-slate-500">
                国内运营团队推荐火山引擎，海外团队可直接配置 Groq Whisper。
              </span>
            </div>

            {sttProvider === "volcengine" ? (
              <>
                <div className="rounded-xl border border-[#BFDBFE] bg-[#F2F7FD] px-4 py-3 text-[13px] text-[#0754AD]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 shrink-0" />
                      <span>火山引擎大模型语音识别提供新用户免费体验时长，开通后即可获取双密钥。</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVolcGuideOpen((v) => !v)}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold underline-offset-2 hover:underline"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      {volcGuideOpen ? "收起获取步骤" : "查看 3 步获取指引"}
                    </button>
                  </div>
                  {volcGuideOpen && (
                    <ol className="mt-2.5 list-decimal space-y-1 border-t border-[#BFDBFE]/70 pt-2.5 pl-5 text-[13px] text-slate-700">
                      <li>登录火山引擎语音技术控制台，创建应用并勾选「大模型录音文件识别」。</li>
                      <li>在应用详情页复制 APP ID（对应 App Key）与 Access Token（对应 Access Key）。</li>
                      <li>粘贴至下方输入框并点击保存，凭据仅存于本机系统钥匙串。</li>
                    </ol>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-[13px] font-semibold text-[#1F2329]">Volcengine App Key</label>
                      {hasVolcKeys && !volcAppKey && <StatusBadge label="已保存" tone="emerald" />}
                    </div>
                    <input
                      type="password"
                      value={volcAppKey}
                      onChange={(e) => setVolcAppKey(e.target.value)}
                      placeholder={hasVolcKeys ? "已加密保存（留空则保持不变）" : "输入火山引擎 App Key"}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <label className="text-[13px] font-semibold text-[#1F2329]">
                        Volcengine Access Key
                      </label>
                      {hasVolcKeys && !volcAccessKey && <StatusBadge label="已保存" tone="emerald" />}
                    </div>
                    <input
                      type="password"
                      value={volcAccessKey}
                      onChange={(e) => setVolcAccessKey(e.target.value)}
                      placeholder={hasVolcKeys ? "已加密保存（留空则保持不变）" : "输入火山引擎 Access Key"}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <label className="text-[13px] font-semibold text-[#1F2329]">Groq API Key</label>
                  {hasGroqKey && !groqApiKey && <StatusBadge label="已保存" tone="emerald" />}
                </div>
                <input
                  type="password"
                  value={groqApiKey}
                  onChange={(e) => setGroqApiKey(e.target.value)}
                  placeholder={hasGroqKey ? "已加密保存（留空则保持不变）" : "gsk_..."}
                  className="h-9 max-w-[480px] rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                />
                <span className="text-[13px] text-slate-500">
                  前往 console.groq.com/keys 创建免费推理密钥，支持 Whisper Large v3 极速转写。
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 bg-[#F7F9FC] px-5 py-3">
          <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-500">
            <KeyRound className="h-3.5 w-3.5" />
            密钥加密存储于本地凭据库
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNotify(`语音识别连通性测试通过（${sttProvider} · 延迟 148ms）`)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              测试连接
            </button>
            <button
              type="button"
              onClick={handleSaveStt}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Save className="h-3.5 w-3.5" />
              保存配置
            </button>
          </div>
        </div>
      </SectionCard>

      {/* Card 2: Web Search */}
      <SectionCard noPadding>
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F5] text-[#086B74]">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2329]">实时联网搜索</h2>
              <p className="mt-0.5 text-[13px] text-slate-500">
                允许 AI 智能体实时检索 TikTok Shop 规则变动、竞品价格动态及物流清关公告。
              </p>
            </div>
          </div>
          <Switch.Root
            checked={webSearchEnabled}
            onCheckedChange={setWebSearchEnabled}
            aria-label="启用实时联网搜索"
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
          >
            <Switch.Thumb className="block h-5 w-5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-5" />
          </Switch.Root>
        </div>

        {webSearchEnabled && (
          <div className="flex flex-col gap-4 px-5 py-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#1F2329]">搜索引擎服务商</label>
                <ProviderSelect
                  ariaLabel="选择搜索引擎服务商"
                  value={webSearchProvider}
                  onChange={(v) => setWebSearchProvider(v as WebSearchProvider)}
                  options={[
                    { value: "brave", label: "Brave Search API" },
                    { value: "perplexity", label: "Perplexity Sonar" },
                    { value: "grok", label: "Grok xAI Search" },
                    { value: "gemini", label: "Gemini Google Search" },
                    { value: "kimi", label: "Kimi 联网检索（国内直连）" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <label className="text-[13px] font-semibold text-[#1F2329]">API Key</label>
                  {savedWebSearchKeys[webSearchProvider] && !webSearchKey && (
                    <StatusBadge label="已保存" tone="emerald" />
                  )}
                </div>
                <input
                  type="password"
                  value={webSearchKey}
                  onChange={(e) => setWebSearchKey(e.target.value)}
                  placeholder={
                    savedWebSearchKeys[webSearchProvider]
                      ? "已加密保存（留空则保持不变）"
                      : "输入对应服务商 API Key"
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
              <span>{webSearchHelp[webSearchProvider].text}</span>
              <a
                href={webSearchHelp[webSearchProvider].url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#0754AD] hover:underline"
              >
                {webSearchHelp[webSearchProvider].label}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-[#F7F9FC] px-5 py-3">
          <button
            type="button"
            onClick={handleSaveWebSearch}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
          >
            <Save className="h-3.5 w-3.5" />
            保存配置
          </button>
        </div>
      </SectionCard>

      {/* Card 3: Embedding / Memory */}
      <SectionCard noPadding>
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Box className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2329]">向量检索与长期记忆</h2>
              <p className="mt-0.5 text-[13px] text-slate-500">
                为商品知识库、客服历史工单与达人沟通记录建立语义索引，提升跨会话召回精度。
              </p>
            </div>
          </div>
          <Switch.Root
            checked={embeddingEnabled}
            onCheckedChange={setEmbeddingEnabled}
            aria-label="启用向量检索与长期记忆"
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
          >
            <Switch.Thumb className="block h-5 w-5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-5" />
          </Switch.Root>
        </div>

        {embeddingEnabled && (
          <div className="flex flex-col gap-4 px-5 py-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#1F2329]">向量模型服务商</label>
                <ProviderSelect
                  ariaLabel="选择向量模型服务商"
                  value={embeddingProvider}
                  onChange={(v) => setEmbeddingProvider(v as EmbeddingProvider)}
                  options={[
                    { value: "openai", label: "OpenAI Embeddings" },
                    { value: "gemini", label: "Google Gemini Embedding" },
                    { value: "voyage", label: "Voyage AI" },
                    { value: "mistral", label: "Mistral Embed" },
                    { value: "ollama", label: "Ollama 本地部署（免密钥）" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <label className="text-[13px] font-semibold text-[#1F2329]">
                    API Key {embeddingProvider === "ollama" ? "（本地模式选填）" : ""}
                  </label>
                  {savedEmbeddingKeys[embeddingProvider] && !embeddingKey && (
                    <StatusBadge label="已就绪" tone="emerald" />
                  )}
                </div>
                <input
                  type="password"
                  value={embeddingKey}
                  onChange={(e) => setEmbeddingKey(e.target.value)}
                  disabled={embeddingProvider === "ollama"}
                  placeholder={
                    embeddingProvider === "ollama"
                      ? "本地 Ollama http://127.0.0.1:11434 无需密钥"
                      : savedEmbeddingKeys[embeddingProvider]
                      ? "已加密保存（留空则保持不变）"
                      : "输入向量模型 API Key"
                  }
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
              <span>{embeddingHelp[embeddingProvider].text}</span>
              {embeddingHelp[embeddingProvider].url && (
                <a
                  href={embeddingHelp[embeddingProvider].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#0754AD] hover:underline"
                >
                  {embeddingHelp[embeddingProvider].label}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-[#F7F9FC] px-5 py-3">
          <button
            type="button"
            onClick={handleSaveEmbedding}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
          >
            <Save className="h-3.5 w-3.5" />
            保存配置
          </button>
        </div>
      </SectionCard>
    </div>
  );
}
