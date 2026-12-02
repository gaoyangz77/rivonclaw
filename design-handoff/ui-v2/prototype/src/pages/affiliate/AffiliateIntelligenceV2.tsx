import { useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Flame,
  RefreshCw,
  Send,
  Sparkles,
  TrendingUp,
  User,
} from "lucide-react";
import {
  EmptyState,
  PageHeader,
  SearchInput,
  SectionCard,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import {
  CATEGORY_OPPORTUNITIES,
  INITIAL_VIRAL_SIGNALS,
  INTELLIGENCE_MODELS,
  type ViralSignalItem,
} from "./affiliateData";

export function AffiliateIntelligenceV2({ onNotify, onNavigate }: PageProps) {
  const [signals, setSignals] = useState<ViralSignalItem[]>(INITIAL_VIRAL_SIGNALS);
  const [signalTab, setSignalTab] = useState<"ALL" | "WATCHLIST">("ALL");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedModelKey, setSelectedModelKey] = useState<string>(INTELLIGENCE_MODELS[0].key);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const selectedModel = useMemo(
    () =>
      INTELLIGENCE_MODELS.find((m) => m.key === selectedModelKey) ?? INTELLIGENCE_MODELS[0],
    [selectedModelKey]
  );

  const filteredSignals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return signals.filter((s) => {
      if (signalTab === "WATCHLIST" && !s.watchlisted) return false;
      if (regionFilter !== "all" && s.region !== regionFilter) return false;
      if (q) {
        const hit =
          s.creatorName.toLowerCase().includes(q) ||
          s.creatorHandle.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.hookFormula.toLowerCase().includes(q) ||
          s.competitorBrand.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [signals, signalTab, regionFilter, searchQuery]);

  const watchlistCount = useMemo(
    () => signals.filter((s) => s.watchlisted).length,
    [signals]
  );

  function handleToggleWatchlist(item: ViralSignalItem) {
    const nextVal = !item.watchlisted;
    setSignals((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, watchlisted: nextVal } : s))
    );
    onNotify(
      nextVal
        ? `已将「${item.creatorName} (${item.creatorHandle})」加入情报关注清单`
        : `已从关注清单移除「${item.creatorName}」`
    );
  }

  function handleRefresh() {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步最新爆款视频钩子与 AI 选人模型回测数据");
    }, 320);
  }

  const maxUnits = Math.max(selectedModel.modelExpectedUnits, selectedModel.humanExpectedUnits, 1);
  const modelPct = Math.round((selectedModel.modelExpectedUnits / maxUnits) * 100);
  const humanPct = Math.round((selectedModel.humanExpectedUnits / maxUnits) * 100);

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="达人情报洞察"
        subtitle="实时监测竞品爆款视频钩子、高增速细分品类机会与 AI 选人预期出单模型回测"
        filters={
          <>
            <select
              aria-label="站点筛选"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 focus:border-[#0754AD] focus:outline-none"
            >
              <option value="all">全部站点</option>
              <option value="US">美国站 (US)</option>
              <option value="UK">英国站 (UK)</option>
              <option value="DE">德国站 (DE)</option>
            </select>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索爆款钩子、达人或竞品"
              className="w-[230px]"
            />
          </>
        }
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : "text-slate-500"}`}
            />
            <span>刷新情报</span>
          </button>
        }
      />

      {/* 细分品类机会雷达卡片 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {CATEGORY_OPPORTUNITIES.map((opp) => (
          <div
            key={opp.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 text-[13px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1F2329] text-[14px]">
                  <TrendingUp className="h-4 w-4 text-[#086B74]" />
                  <span>{opp.category}</span>
                </span>
                <StatusBadge label={opp.growth} tone="emerald" />
              </div>
              <div className="mt-2.5 space-y-1.5 text-slate-600">
                <div>
                  <span className="text-slate-400">主力站点与佣金：</span>
                  <span className="font-medium text-[#1F2329] tabular-nums">
                    {opp.market} 站 · {opp.avgCommission}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">高转化 3 秒钩子：</span>
                  <span className="text-[#1F2329]">{opp.topHook}</span>
                </div>
                <div>
                  <span className="text-slate-400">供给窗口判断：</span>
                  <span>{opp.creatorGap}</span>
                </div>
              </div>
            </div>

            <div className="mt-3.5 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  onNotify(`已按「${opp.category}」机会参数预填新建建联计划`);
                  onNavigate("/commerce/affiliate/campaigns");
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#0754AD] hover:underline"
              >
                <span>基于该机会创建建联计划</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 竞品爆款视频与高潜达人信号 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="affiliate-intelligence-signals"
          value={signalTab}
          onChange={(v) => setSignalTab(v as "ALL" | "WATCHLIST")}
          tabs={[
            { value: "ALL", label: "爆款视频与竞品达人信号", count: signals.length },
            { value: "WATCHLIST", label: "已加入关注清单", count: watchlistCount },
          ]}
          rightSlot={
            <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-500">
              <Flame className="h-4 w-4 text-amber-500" />
              <span>每 6 小时自动抓取竞品出单爆款视频</span>
            </span>
          }
        />

        {filteredSignals.length === 0 ? (
          <EmptyState
            title="暂无匹配的爆款情报信号"
            description="尝试切换关注列表标签或放宽站点与关键词筛选。"
            actionLabel="查看全部信号"
            onAction={() => {
              setSignalTab("ALL");
              setRegionFilter("all");
              setSearchQuery("");
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <th className="py-2.5 pr-3 pl-4">达人与类目</th>
                  <th className="px-3 py-2.5">爆款视频与 3 秒钩子公式</th>
                  <th className="px-3 py-2.5">竞品品牌</th>
                  <th className="px-3 py-2.5 text-right">24h 播放 / 7日预估 GMV</th>
                  <th className="px-3 py-2.5 text-right">机会分</th>
                  <th className="py-2.5 pr-4 pl-3 text-right">动作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filteredSignals.map((sig) => (
                  <tr key={sig.id} className="bg-white transition-colors hover:bg-[#F7F9FC]">
                    <td className="py-3 pr-3 pl-4 align-top">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-semibold text-[#1F2329]">
                          {sig.creatorName}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600">
                          {sig.region}
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-500">
                        {sig.creatorHandle} · {sig.category}
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top">
                      <div className="max-w-[320px] font-medium text-[#1F2329]">
                        {sig.videoTitle}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#F2FAFA] px-2 py-0.5 text-[13px] font-medium text-[#086B74]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>钩子：{sig.hookFormula}</span>
                      </div>
                    </td>

                    <td className="px-3 py-3 align-top text-slate-600">{sig.competitorBrand}</td>

                    <td className="px-3 py-3 text-right align-top tabular-nums">
                      <div className="font-semibold text-[#1F2329]">{sig.estGmv7d}</div>
                      <div className="mt-0.5 text-slate-500">24h 播放 {sig.views24h}</div>
                    </td>

                    <td className="px-3 py-3 text-right align-top tabular-nums">
                      <StatusBadge
                        label={`${sig.opportunityScore} 分`}
                        tone={sig.opportunityScore >= 93 ? "emerald" : "blue"}
                      />
                    </td>

                    <td className="py-3 pr-4 pl-3 text-right align-top whitespace-nowrap">
                      <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleWatchlist(sig)}
                          className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                            sig.watchlisted
                              ? "border-[#086B74]/30 bg-[#E6F4F5] text-[#086B74]"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {sig.watchlisted ? (
                            <BookmarkCheck className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Bookmark className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>{sig.watchlisted ? "已关注" : "关注"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onNotify(`已将竞品高潜达人「${sig.creatorName}」加入人工建联队列`);
                            onNavigate("/commerce/affiliate/manual-workbench");
                          }}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#EBF2FC] px-2.5 text-[13px] font-medium whitespace-nowrap text-[#0754AD] transition-colors hover:bg-[#DCE9FA]"
                        >
                          <Send className="h-3.5 w-3.5 shrink-0" />
                          <span>抢先建联</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* AI 预期销量模型效能回测（保留 rivonclaw AffiliateMlInsightsPanel 结构） */}
      <SectionCard
        title="AI 选人模型效能回测（同等寄样预算对比）"
        subtitle="基于历史已审批达人出单数据，对比 TK匠 AI 预期销量模型与人工经验选人的产出提升"
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {INTELLIGENCE_MODELS.map((m) => {
              const active = m.key === selectedModel.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedModelKey(m.key)}
                  className={`h-8 cursor-pointer rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#0754AD] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* 左侧：AI vs 人工同预算预期出单对比条 */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[13px] text-slate-500">
                  当前评估范围：{selectedModel.label} · {selectedModel.scope}
                </div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#1F2329]">
                  同等寄样件数下，AI 模型选人预期出单量提升 {selectedModel.liftPercent}
                </div>
              </div>
              <div className="rounded-xl bg-[#E6F4F5] px-3.5 py-2 text-right tabular-nums">
                <div className="text-[18px] font-bold text-[#086B74]">
                  {selectedModel.liftPercent}
                </div>
                <div className="text-[13px] text-[#086B74]">同预算预期增效</div>
              </div>
            </div>

            <div className="mt-4 space-y-3.5 text-[13px] tabular-nums">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#086B74]">
                    <Sparkles className="h-4 w-4" />
                    <span>TK匠 AI 预期销量模型选人</span>
                  </span>
                  <span className="font-semibold text-[#1F2329]">
                    {selectedModel.modelExpectedUnits.toLocaleString()} 预期订单
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#086B74] to-[#20C4D4]"
                    style={{ width: `${modelPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <User className="h-4 w-4 text-slate-400" />
                    <span>历史人工经验审样选人</span>
                  </span>
                  <span className="font-medium text-slate-600">
                    {selectedModel.humanExpectedUnits.toLocaleString()} 预期订单
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-slate-400"
                    style={{ width: `${humanPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：统计置信证据卡 */}
          <div className="flex flex-col justify-between gap-2.5 text-[13px] tabular-nums">
            <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
              <div className="text-slate-500">模型稳定跑赢人工概率</div>
              <div className="mt-1 text-[20px] font-semibold text-[#086B74]">
                {selectedModel.outperformanceProb}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
              <div className="text-slate-500">90% 置信提升倍数区间</div>
              <div className="mt-1 text-[16px] font-semibold text-[#0754AD]">
                {selectedModel.confidenceRange}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3">
              <div className="text-slate-500">训练样本数据基础</div>
              <div className="mt-1 text-[14px] font-semibold text-[#1F2329]">
                {selectedModel.foundationLevel}
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
