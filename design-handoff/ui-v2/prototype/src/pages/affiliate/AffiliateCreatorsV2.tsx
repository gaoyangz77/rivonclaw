import { useMemo, useState } from "react";
import {
  Copy,
  Download,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  EmptyState,
  PageHeader,
  SearchInput,
  SectionCard,
  SimpleModal,
  StatusBadge,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, ShopSelect } from "../../components/ui/Controls";
import {
  INITIAL_CREATORS,
  type AffiliateCreatorRecord,
} from "./affiliateData";

const STATUS_TONE: Record<
  AffiliateCreatorRecord["status"],
  "emerald" | "blue" | "amber" | "neutral"
> = {
  合作中: "emerald",
  已寄样: "blue",
  待跟进: "amber",
  可建联: "neutral",
};

export function AffiliateCreatorsV2({ onNotify, onNavigate }: PageProps) {
  const [creators, setCreators] = useState<AffiliateCreatorRecord[]>(INITIAL_CREATORS);
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [gmvFilter, setGmvFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeCreatorId, setActiveCreatorId] = useState<string | null>(null);

  const filteredCreators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creators.filter((c) => {
      if (selectedShop !== "all" && !c.cooperationShops.includes(selectedShop)) return false;
      if (regionFilter !== "all" && c.region !== regionFilter) return false;
      if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
      if (tierFilter !== "all" && c.sampleTier !== tierFilter) return false;
      if (gmvFilter === "10k" && c.gmv30dNum < 10000) return false;
      if (gmvFilter === "30k" && c.gmv30dNum < 30000) return false;
      if (q) {
        const hit =
          c.name.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          c.bdOwner.toLowerCase().includes(q) ||
          c.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [creators, selectedShop, regionFilter, categoryFilter, tierFilter, gmvFilter, searchQuery]);

  const activeCreator = useMemo(
    () => creators.find((c) => c.id === activeCreatorId) ?? null,
    [creators, activeCreatorId]
  );

  const allChecked =
    filteredCreators.length > 0 &&
    filteredCreators.every((c) => selectedIds.includes(c.id));

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleQuickInvite(creator: AffiliateCreatorRecord) {
    setCreators((prev) =>
      prev.map((c) => (c.id === creator.id ? { ...c, status: "已寄样" } : c))
    );
    onNotify(`已向「${creator.name} (${creator.handle})」发出定向高佣邀约`);
  }

  function handleToggleProtect(creator: AffiliateCreatorRecord) {
    const nextProtected = !creator.protectedCreator;
    setCreators((prev) =>
      prev.map((c) => (c.id === creator.id ? { ...c, protectedCreator: nextProtected } : c))
    );
    onNotify(
      nextProtected
        ? `已将「${creator.name}」纳入专属 BD 保护期`
        : `已释放「${creator.name}」至团队公海池`
    );
  }

  function handleCopy(text: string, label: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onNotify(`已复制${label}：${text}`);
  }

  function handleResetFilters() {
    setSelectedShop("all");
    setRegionFilter("all");
    setCategoryFilter("all");
    setTierFilter("all");
    setGmvFilter("all");
    setSearchQuery("");
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="达人库"
        subtitle="跨店铺沉淀带货达人资产，按类目、30天 GMV、均播与匹配分快速筛选并一键定向建联"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索达人名、Handle、标签或 BD"
              className="w-[240px]"
            />
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => onNotify(`已导出当前筛选的 ${filteredCreators.length} 位达人数据 (.xlsx)`)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>导出列表</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const count = selectedIds.length || filteredCreators.length;
                onNotify(`已将 ${count} 位达人加入批量定向邀约队列`);
                onNavigate("/commerce/affiliate/manual-workbench");
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {selectedIds.length > 0 ? `批量建联 (${selectedIds.length})` : "批量定向建联"}
              </span>
            </button>
          </>
        }
        extraRow={
          <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="筛选站点"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 focus:border-[#0754AD] focus:outline-none"
              >
                <option value="all">全部站点</option>
                <option value="US">美国站 (US)</option>
                <option value="UK">英国站 (UK)</option>
                <option value="DE">德国站 (DE)</option>
              </select>

              <select
                aria-label="筛选类目"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 focus:border-[#0754AD] focus:outline-none"
              >
                <option value="all">全部垂直类目</option>
                <option value="居家收纳">居家收纳</option>
                <option value="厨房好物">厨房好物</option>
                <option value="美妆个护">美妆个护</option>
                <option value="健身户外">健身户外</option>
              </select>

              <select
                aria-label="筛选达人分层"
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 focus:border-[#0754AD] focus:outline-none"
              >
                <option value="all">全部带货等级</option>
                <option value="S 级">S 级核心达人</option>
                <option value="A 级">A 级潜力达人</option>
                <option value="B 级">B 级测款达人</option>
              </select>

              <select
                aria-label="筛选 30 天 GMV"
                value={gmvFilter}
                onChange={(e) => setGmvFilter(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-slate-700 focus:border-[#0754AD] focus:outline-none"
              >
                <option value="all">全部 30天 GMV</option>
                <option value="10k">GMV $10,000+</option>
                <option value="30k">GMV $30,000+</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-slate-500 tabular-nums">
                匹配达人 <strong className="text-[#1F2329]">{filteredCreators.length}</strong> 位
              </span>
              {(regionFilter !== "all" ||
                categoryFilter !== "all" ||
                tierFilter !== "all" ||
                gmvFilter !== "all" ||
                selectedShop !== "all" ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer font-medium text-[#0754AD] hover:underline"
                >
                  重置筛选
                </button>
              )}
            </div>
          </div>
        }
      />

      <SectionCard noPadding>
        {filteredCreators.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="未找到匹配的达人"
            description="尝试放宽类目、GMV 或站点筛选条件以查看更多达人。"
            actionLabel="重置全部筛选"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <th className="w-10 py-2.5 pr-2 pl-4">
                    <NiceCheckbox
                      checked={allChecked}
                      onCheckedChange={(checked) =>
                        setSelectedIds(checked ? filteredCreators.map((c) => c.id) : [])
                      }
                      ariaLabel="全选达人"
                    />
                  </th>
                  <th className="px-3 py-2.5">达人身份</th>
                  <th className="px-3 py-2.5">类目与合作店铺</th>
                  <th className="px-3 py-2.5 text-right">粉丝数 / 均播</th>
                  <th className="px-3 py-2.5 text-right">30天 GMV</th>
                  <th className="px-3 py-2.5 text-right">匹配分 / 履约率</th>
                  <th className="px-3 py-2.5">状态与归属 BD</th>
                  <th className="py-2.5 pr-4 pl-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filteredCreators.map((creator) => {
                  const checked = selectedIds.includes(creator.id);
                  return (
                    <tr
                      key={creator.id}
                      onClick={() => setActiveCreatorId(creator.id)}
                      className={`cursor-pointer transition-colors ${
                        checked ? "bg-[#F2F7FD]/70" : "bg-white hover:bg-[#F7F9FC]"
                      }`}
                    >
                      <td
                        className="py-3 pr-2 pl-4 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <NiceCheckbox
                          checked={checked}
                          onCheckedChange={() => toggleRow(creator.id)}
                          ariaLabel={`选择 ${creator.name}`}
                        />
                      </td>

                      <td className="px-3 py-3 align-top">
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full bg-[#EBF2FC] text-[13px] font-semibold text-[#0754AD]">
                            {creator.initials}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[14px] font-semibold text-[#1F2329]">
                                {creator.name}
                              </span>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600">
                                {creator.region}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500">
                              {creator.handle}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 align-top">
                        <div className="font-medium text-[#1F2329]">{creator.category}</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          {creator.cooperationShops.join(" · ")}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right align-top tabular-nums">
                        <div className="font-semibold text-[#1F2329]">{creator.followersLabel}</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          均播 {creator.avgViewsLabel}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right align-top tabular-nums">
                        <div className="font-semibold text-[#1F2329]">{creator.gmv30dLabel}</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          我方出单 {creator.totalOrdersWithUs}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right align-top tabular-nums">
                        <div className="font-semibold text-[#086B74]">
                          {creator.matchScore} 分
                        </div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          履约 {creator.fulfillmentRate}%
                        </div>
                      </td>

                      <td className="px-3 py-3 align-top">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge
                            label={creator.status}
                            tone={STATUS_TONE[creator.status]}
                          />
                          {creator.protectedCreator && (
                            <span
                              title="BD 专属保护达人"
                              className="inline-flex items-center text-[#0754AD]"
                            >
                              <ShieldCheck className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[13px] text-slate-500">
                          {creator.bdOwner} · {creator.sampleTier}
                        </div>
                      </td>

                      <td
                        className="py-3 pr-4 pl-3 text-right align-top whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleQuickInvite(creator)}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#EBF2FC] px-2.5 text-[13px] font-medium whitespace-nowrap text-[#0754AD] transition-colors hover:bg-[#DCE9FA]"
                        >
                          <Send className="h-3.5 w-3.5 shrink-0" />
                          <span>一键邀约</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* 达人档案居中弹窗 */}
      <SimpleModal
        open={Boolean(activeCreator)}
        onOpenChange={(open) => {
          if (!open) setActiveCreatorId(null);
        }}
        title={activeCreator ? `${activeCreator.name} (${activeCreator.handle})` : "达人档案"}
        subtitle={
          activeCreator
            ? `${activeCreator.region} 站 · ${activeCreator.category} · 归属 ${activeCreator.bdOwner}`
            : undefined
        }
        size="xl"
        headerSlot={
          activeCreator ? (
            <StatusBadge
              label={activeCreator.status}
              tone={STATUS_TONE[activeCreator.status]}
            />
          ) : undefined
        }
        footer={
          activeCreator ? (
            <>
              <button
                type="button"
                onClick={() => handleToggleProtect(activeCreator)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <ShieldCheck className="h-4 w-4 text-[#0754AD]" />
                <span>{activeCreator.protectedCreator ? "释放公海" : "开启保护期"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleQuickInvite(activeCreator);
                  setActiveCreatorId(null);
                }}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>一键发送定向邀约</span>
              </button>
            </>
          ) : undefined
        }
      >
        {activeCreator && (
          <div className="space-y-4 text-[13px]">
            {/* 核心指标 */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 tabular-nums">
              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
                <div className="text-slate-500">粉丝 / 均播</div>
                <div className="mt-1 text-[18px] font-semibold text-[#1F2329]">
                  {activeCreator.followersLabel}
                </div>
                <div className="mt-0.5 text-slate-500">均播 {activeCreator.avgViewsLabel}</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
                <div className="text-slate-500">30天 GMV</div>
                <div className="mt-1 text-[18px] font-semibold text-[#0754AD]">
                  {activeCreator.gmv30dLabel}
                </div>
                <div className="mt-0.5 text-slate-500">我方出单 {activeCreator.totalOrdersWithUs}</div>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
                <div className="text-slate-500">AI 匹配与履约</div>
                <div className="mt-1 text-[18px] font-semibold text-[#086B74]">
                  {activeCreator.matchScore} 分
                </div>
                <div className="mt-0.5 text-slate-500">履约率 {activeCreator.fulfillmentRate}%</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* 联系方式 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-2.5 font-semibold text-[#1F2329]">建联联系方式</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] px-3 py-2">
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span>{activeCreator.email}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeCreator.email, "邮箱")}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[#0754AD] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] px-3 py-2">
                    <span className="inline-flex items-center gap-2 text-slate-700 tabular-nums">
                      <MessageCircle className="h-4 w-4 text-slate-400" />
                      <span>{activeCreator.whatsapp}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeCreator.whatsapp, "WhatsApp")}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[#0754AD] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 达人标签与合作店铺 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-2 font-semibold text-[#1F2329]">系统与人工标签</div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge label={activeCreator.sampleTier} tone="teal" />
                  {activeCreator.tags.map((tag) => (
                    <StatusBadge key={tag} label={tag} tone="neutral" />
                  ))}
                </div>
                <div className="mt-3 text-slate-500">
                  历史合作店铺：{activeCreator.cooperationShops.join("、")}
                </div>
              </div>
            </div>

            {/* 近期爆款内容风格 */}
            <div className="rounded-xl border border-[#086B74]/20 bg-[#F2FAFA] p-4">
              <div className="flex items-center gap-1.5 font-semibold text-[#086B74]">
                <Sparkles className="h-4 w-4" />
                <span>AI 提炼近期代表爆款切口</span>
              </div>
              <p className="mt-1.5 text-[14px] text-[#1F2329]">{activeCreator.recentVideoHook}</p>
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
