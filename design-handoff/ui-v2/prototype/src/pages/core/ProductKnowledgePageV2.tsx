import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Archive,
  BookOpen,
  Check,
  Download,
  Eye,
  FileEdit,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Store,
  Unlink,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SearchInput,
  SectionCard,
  SimpleModal,
  StatusBadge,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, NiceSwitch, SegmentedTabs, ShopSelect } from "../../components/ui/Controls";
import { CountryFlag, ProductThumb } from "../../components/Visuals";
import {
  DISCOVERABLE_SKU_CATALOG,
  INITIAL_KNOWLEDGE_ITEMS,
  type KnowledgeStatus,
  type ProductKnowledgeItem,
} from "./coreData";

type ContentTabKey = "usage" | "qa" | "cases";

const MARKDOWN_MAX_LENGTH = 10000;

const CONTENT_TABS: Array<{
  key: ContentTabKey;
  index: string;
  label: string;
  desc: string;
  field: "usageInstructionsMarkdown" | "qaMarkdown" | "creativeCasesMarkdown";
}> = [
  {
    key: "usage",
    index: "01",
    label: "核心卖点与使用说明",
    desc: "材质规格、安装方法与使用注意事项",
    field: "usageInstructionsMarkdown",
  },
  {
    key: "qa",
    index: "02",
    label: "买家与达人高频 FAQ",
    desc: "AI 客服与达人建联可直接引用的标准问答",
    field: "qaMarkdown",
  },
  {
    key: "cases",
    index: "03",
    label: "尺码政策与合规禁语",
    desc: "退换红线、短视频卖点切口与平台违禁词",
    field: "creativeCasesMarkdown",
  },
];

interface KnowledgeDraft {
  name: string;
  merchantPid: string;
  syncToCs: boolean;
  syncToAffiliate: boolean;
  usageInstructionsMarkdown: string;
  qaMarkdown: string;
  creativeCasesMarkdown: string;
}

function draftFromItem(item: ProductKnowledgeItem): KnowledgeDraft {
  return {
    name: item.name,
    merchantPid: item.merchantPid,
    syncToCs: item.syncToCs,
    syncToAffiliate: item.syncToAffiliate,
    usageInstructionsMarkdown: item.usageInstructionsMarkdown,
    qaMarkdown: item.qaMarkdown,
    creativeCasesMarkdown: item.creativeCasesMarkdown,
  };
}

export function ProductKnowledgePageV2({ onNotify }: PageProps) {
  const [items, setItems] = useState<ProductKnowledgeItem[]>(INITIAL_KNOWLEDGE_ITEMS);
  const [statusFilter, setStatusFilter] = useState<KnowledgeStatus>("ACTIVE");
  const [shopFilter, setShopFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Detail Drawer & Editor state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [draft, setDraft] = useState<KnowledgeDraft | null>(null);
  const [activeTab, setActiveTab] = useState<ContentTabKey>("usage");
  const [previewMode, setPreviewMode] = useState<boolean>(false);

  // SKU Discovery inside Drawer
  const [skuSearchInput, setSkuSearchInput] = useState<string>("");
  const [skuSearched, setSkuSearched] = useState<boolean>(false);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<Set<string>>(() => new Set());

  // Create Knowledge Modal
  const [createOpen, setCreateOpen] = useState<boolean>(false);
  const [createName, setCreateName] = useState<string>("");
  const [createPid, setCreatePid] = useState<string>("");
  const [createPreFill, setCreatePreFill] = useState<boolean>(true);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? null,
    [items, selectedId]
  );

  const isDirty = useMemo(() => {
    if (!selectedItem || !draft) return false;
    return (
      draft.name !== selectedItem.name ||
      draft.merchantPid !== selectedItem.merchantPid ||
      draft.syncToCs !== selectedItem.syncToCs ||
      draft.syncToAffiliate !== selectedItem.syncToAffiliate ||
      draft.usageInstructionsMarkdown !== selectedItem.usageInstructionsMarkdown ||
      draft.qaMarkdown !== selectedItem.qaMarkdown ||
      draft.creativeCasesMarkdown !== selectedItem.creativeCasesMarkdown
    );
  }, [selectedItem, draft]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.status !== statusFilter) return false;
      if (
        shopFilter !== "all" &&
        !item.bindings.some((b) => b.shopName === shopFilter)
      ) {
        return false;
      }
      if (!q) return true;
      const skuMatch = item.bindings.some(
        (b) =>
          b.productTitle.toLowerCase().includes(q) ||
          b.sellerSkus.some((sku) => sku.toLowerCase().includes(q))
      );
      return (
        item.name.toLowerCase().includes(q) ||
        item.merchantPid.toLowerCase().includes(q) ||
        skuMatch
      );
    });
  }, [items, statusFilter, shopFilter, searchQuery]);

  const summaryStats = useMemo(() => {
    const activeItems = items.filter((i) => i.status === "ACTIVE");
    const totalBindings = activeItems.reduce((acc, i) => acc + i.bindings.length, 0);
    const fullCoverage = activeItems.filter(
      (i) =>
        i.usageInstructionsMarkdown.trim() &&
        i.qaMarkdown.trim() &&
        i.creativeCasesMarkdown.trim()
    ).length;
    const coveragePct = activeItems.length
      ? Math.round((fullCoverage / activeItems.length) * 100)
      : 0;
    const totalCitations = activeItems.reduce((acc, i) => acc + i.csCitations7d, 0);
    return {
      activeCount: activeItems.length,
      archivedCount: items.length - activeItems.length,
      totalBindings,
      coveragePct,
      totalCitations,
    };
  }, [items]);

  const discoveredCandidates = useMemo(() => {
    if (!skuSearched) return [];
    const tokens = skuSearchInput
      .split(/[\s,，]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    if (tokens.length === 0) return DISCOVERABLE_SKU_CATALOG;
    return DISCOVERABLE_SKU_CATALOG.filter((cand) =>
      tokens.some(
        (tok) =>
          cand.productTitle.toLowerCase().includes(tok) ||
          cand.sellerSkus.some((sku) => sku.toLowerCase().includes(tok))
      )
    );
  }, [skuSearched, skuSearchInput]);

  function openEditor(item: ProductKnowledgeItem) {
    setSelectedId(item.id);
    setDraft(draftFromItem(item));
    setActiveTab("usage");
    setPreviewMode(false);
    setSkuSearchInput("");
    setSkuSearched(false);
    setSelectedCandidateIds(new Set());
    setDrawerOpen(true);
  }

  function handleSaveDraft() {
    if (!selectedItem || !draft || !draft.name.trim()) return;
    const nowTime = `今天 ${new Date().toTimeString().slice(0, 5)}`;
    setItems((prev) =>
      prev.map((item) =>
        item.id === selectedItem.id
          ? {
              ...item,
              name: draft.name.trim(),
              merchantPid: draft.merchantPid.trim(),
              syncToCs: draft.syncToCs,
              syncToAffiliate: draft.syncToAffiliate,
              usageInstructionsMarkdown: draft.usageInstructionsMarkdown,
              qaMarkdown: draft.qaMarkdown,
              creativeCasesMarkdown: draft.creativeCasesMarkdown,
              revision: item.revision + 1,
              updatedAt: nowTime,
            }
          : item
      )
    );
    onNotify(`已保存「${draft.name.trim()}」(v${selectedItem.revision + 1}) 并实时同步至 AI 客服与达人建联`);
  }

  function handleToggleArchive(item: ProductKnowledgeItem) {
    const nextStatus: KnowledgeStatus = item.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, status: nextStatus } : it))
    );
    setDrawerOpen(false);
    onNotify(
      nextStatus === "ARCHIVED"
        ? `已归档知识卡「${item.name}」`
        : `已恢复知识卡「${item.name}」至使用中`
    );
  }

  function handleUnlinkProduct(bindingId: string) {
    if (!selectedItem) return;
    setItems((prev) =>
      prev.map((it) =>
        it.id === selectedItem.id
          ? { ...it, bindings: it.bindings.filter((b) => b.id !== bindingId) }
          : it
      )
    );
    onNotify("已解除该商品与当前知识卡的关联");
  }

  function handleLinkSelectedCandidates() {
    if (!selectedItem || selectedCandidateIds.size === 0) return;
    const toAdd = discoveredCandidates.filter((cand) =>
      selectedCandidateIds.has(`${cand.shopId}:${cand.productId}`)
    );
    const newBindings = toAdd.map((cand) => ({
      id: `b_${Date.now()}_${cand.productId}`,
      shopId: cand.shopId,
      shopName: cand.shopName,
      country: cand.country,
      productId: cand.productId,
      productTitle: cand.productTitle,
      sellerSkus: cand.sellerSkus,
      priceLabel: cand.priceLabel,
    }));
    setItems((prev) =>
      prev.map((it) =>
        it.id === selectedItem.id
          ? { ...it, bindings: [...it.bindings, ...newBindings] }
          : it
      )
    );
    setSelectedCandidateIds(new Set());
    onNotify(`已成功关联 ${newBindings.length} 个店铺商品至当前知识卡`);
  }

  function handleOneClickGenerate() {
    const exists = items.some((i) => i.merchantPid === "PK-BL-FRIDGE4");
    if (exists) {
      onNotify("热销未建卡 SKU「冰箱抽屉式透明分隔收纳盒 4 件组」已生成知识卡");
      return;
    }
    const generated: ProductKnowledgeItem = {
      id: `pk_gen_${Date.now()}`,
      name: "冰箱抽屉式透明分隔收纳盒 4 件组",
      merchantPid: "PK-BL-FRIDGE4",
      status: "ACTIVE",
      revision: 1,
      thumbKind: "containers",
      updatedAt: `今天 ${new Date().toTimeString().slice(0, 5)}`,
      csCitations7d: 0,
      syncToCs: true,
      syncToAffiliate: true,
      usageInstructionsMarkdown:
        "## 1. 核心卖点\n- 食品级无 BPA 加厚透明 PET，冰箱果蔬饮料一目了然。\n- 内置防滑把手与可调隔板，适配 95% 美区双开门及法式冰箱层架。\n\n## 2. 使用与清洁\n- 请使用温水手洗，避免高温洗碗机导致盒体变形。",
      qaMarkdown:
        "## 3. 买家与达人高频 FAQ\n- **Q:** 单个收纳盒尺寸是多少？\n  **A:** 12.5 x 6.3 x 3.5 英寸，可竖放 9 罐标准 12oz 易拉罐饮品。\n- **Q:** 能否放入冷冻室？\n  **A:** 耐低温至 -20°C，冷藏冷冻均适用。",
      creativeCasesMarkdown:
        "## 4. 售后与合规边界\n- 严禁宣称「永久抗菌」或「不可摔碎」。\n- 30 天内运输破损核验照片后直接补发单件。",
      bindings: [
        {
          id: `b_gen_${Date.now()}`,
          shopId: "shop_brightloom_us",
          shopName: "Brightloom US",
          country: "US",
          productId: "175990123456",
          productTitle: "Brightloom Fridge Drawer Clear Organizer Bins 4-Pack",
          sellerSkus: ["BL-FRIDGE-BIN4"],
          priceLabel: "$34.80",
        },
      ],
    };
    setItems((prev) => [generated, ...prev]);
    setStatusFilter("ACTIVE");
    openEditor(generated);
    onNotify("AI 已根据热销未建卡商品自动生成四段式知识卡并绑定 SKU");
  }

  function handleCreateKnowledge() {
    if (!createName.trim()) return;
    const created: ProductKnowledgeItem = {
      id: `pk_new_${Date.now()}`,
      name: createName.trim(),
      merchantPid: createPid.trim() || `PK-CUSTOM-${items.length + 1}`,
      status: "ACTIVE",
      revision: 1,
      thumbKind: "organizer",
      updatedAt: `今天 ${new Date().toTimeString().slice(0, 5)}`,
      csCitations7d: 0,
      syncToCs: true,
      syncToAffiliate: true,
      usageInstructionsMarkdown: createPreFill
        ? `## 核心卖点\n- ${createName.trim()}：请补充材质、尺寸、核心差异化优势。\n\n## 使用说明\n- 请填写安装或使用注意事项。`
        : "",
      qaMarkdown: createPreFill
        ? "## 买家与达人 FAQ\n- **Q:** 发货时效与物流方式？\n  **A:** 24 小时内本地仓出库，标准物流 2 到 5 个工作日送达。"
        : "",
      creativeCasesMarkdown: createPreFill
        ? "## 合规与禁语\n- 不做未经证实的绝对功效承诺，不引导站外联系或修改评价。"
        : "",
      bindings: [],
    };
    setItems((prev) => [created, ...prev]);
    setCreateOpen(false);
    setCreateName("");
    setCreatePid("");
    setStatusFilter("ACTIVE");
    openEditor(created);
    onNotify(`已新建商品知识卡「${created.name}」`);
  }

  const activeTabDef = CONTENT_TABS.find((t) => t.key === activeTab) ?? CONTENT_TABS[0];
  const activeMarkdown = draft ? draft[activeTabDef.field] : "";
  const isArchived = selectedItem?.status === "ARCHIVED";

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="商品知识库"
        subtitle="集中沉淀商品核心卖点、买家 FAQ、尺码与合规红线，实时同步驱动 AI 客服与达人建联"
        actions={
          <>
            <button
              type="button"
              onClick={handleOneClickGenerate}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-[#086B74]/30 bg-[#E6F4F5] px-3 text-[13px] font-medium text-[#086B74] transition-colors hover:bg-[#D5ECEE]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI 一键从热销品生成</span>
            </button>
            <button
              type="button"
              onClick={() => onNotify("已导出当前筛选条件下的商品知识库 Markdown 压缩包")}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Plus className="h-4 w-4" />
              <span>新建知识卡</span>
            </button>
          </>
        }
      />

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="生效中商品知识卡"
          value={`${summaryStats.activeCount} 张`}
          delta={`${summaryStats.archivedCount} 张已归档`}
          tone="blue"
          sublabel="一卡可绑定多站点同款 SKU"
        />
        <KpiStatCard
          label="已关联店铺商品"
          value={`${summaryStats.totalBindings} 个`}
          delta="跨美 / 德 / 英"
          tone="teal"
          sublabel="支持按 Seller SKU 批量发现关联"
        />
        <KpiStatCard
          label="三段内容完整率"
          value={`${summaryStats.coveragePct}%`}
          delta="卖点 · FAQ · 合规"
          tone={summaryStats.coveragePct >= 80 ? "emerald" : "amber"}
          sublabel="补全合规禁语可显著降低违规风险"
        />
        <KpiStatCard
          label="近 7 日 AI 引用次数"
          value={summaryStats.totalCitations.toLocaleString("en-US")}
          delta="客服 + 达人双端"
          tone="blue"
          sublabel="修改保存后 30 秒内热更新生效"
        />
      </div>

      {/* Main Catalog Table */}
      <SectionCard
        title="商品知识卡目录"
        subtitle="点击任意知识卡打开商品知识工作室弹窗，维护三段式 Markdown 内容并关联跨店 Seller SKU"
        noPadding
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索知识卡名、PID 或 SKU"
              className="w-[230px]"
            />
            <ShopSelect value={shopFilter} onValueChange={setShopFilter} />
            <SegmentedTabs
              id="pk-status-switch"
              value={statusFilter}
              onChange={(val) => setStatusFilter(val as KnowledgeStatus)}
              options={[
                { value: "ACTIVE", label: "使用中", count: summaryStats.activeCount },
                { value: "ARCHIVED", label: "已归档", count: summaryStats.archivedCount },
              ]}
            />
          </div>
        }
      >
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="未找到符合条件的商品知识卡"
            description="可以尝试清空筛选条件，或使用「AI 一键从热销品生成」快速初始化知识库。"
            actionLabel="重置筛选"
            onAction={() => {
              setSearchQuery("");
              setShopFilter("all");
              setStatusFilter("ACTIVE");
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F8FAFC] font-semibold text-slate-600">
                  <th className="px-4 py-3">知识卡名称与 Merchant PID</th>
                  <th className="px-4 py-3">同步生效端</th>
                  <th className="px-4 py-3">三段内容完整度</th>
                  <th className="px-4 py-3">关联商品</th>
                  <th className="px-4 py-3 text-right">7 日引用</th>
                  <th className="px-4 py-3 text-right">更新时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => {
                  const sections = [
                    item.usageInstructionsMarkdown,
                    item.qaMarkdown,
                    item.creativeCasesMarkdown,
                  ];
                  const filledCount = sections.filter((s) => s.trim().length > 0).length;
                  const charCount = sections.reduce((sum, s) => sum + s.length, 0);
                  return (
                    <tr
                      key={item.id}
                      onClick={() => openEditor(item)}
                      className="cursor-pointer transition-colors hover:bg-[#F7FAFF]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ProductThumb kind={item.thumbKind} />
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-[#1F2329]">{item.name}</div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500 tabular-nums">
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600">
                                {item.merchantPid}
                              </code>
                              <span>·</span>
                              <span>v{item.revision}</span>
                              <span>·</span>
                              <span>{charCount} 字</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {item.syncToCs && <StatusBadge label="AI 客服" tone="teal" />}
                          {item.syncToAffiliate && <StatusBadge label="达人建联" tone="blue" />}
                          {!item.syncToCs && !item.syncToAffiliate && (
                            <StatusBadge label="未同步" tone="neutral" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center gap-1" aria-hidden="true">
                            {sections.map((sec, idx) => (
                              <span
                                key={idx}
                                className={`h-2 w-6 rounded-full ${
                                  sec.trim() ? "bg-[#086B74]" : "bg-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-medium text-slate-700 tabular-nums">
                            {filledCount}/3 已填写
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 tabular-nums">
                            <Store className="h-3.5 w-3.5 text-slate-500" />
                            <span>{item.bindings.length}</span>
                          </span>
                          <div className="flex items-center gap-1">
                            {Array.from(new Set(item.bindings.map((b) => b.country))).map((code) => (
                              <CountryFlag key={code} code={code} />
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                        {item.csCitations7d.toLocaleString("en-US")}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 tabular-nums">
                        {item.updatedAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Knowledge Detail Studio Modal (1:1 centered wide-modal matching rivonclaw ProductKnowledgePage.tsx) */}
      <SimpleModal
        open={drawerOpen && selectedItem !== null && draft !== null}
        onOpenChange={(open) => setDrawerOpen(open)}
        title={draft?.name || "商品知识卡编辑"}
        subtitle={
          selectedItem
            ? `Merchant PID: ${draft?.merchantPid || "未设置"} · 版本 v${selectedItem.revision} · 最近更新 ${selectedItem.updatedAt}`
            : undefined
        }
        size="2xl"
        noBodyPadding
        headerSlot={
          selectedItem &&
          draft && (
            <div className="flex flex-wrap items-center gap-2">
              {isDirty ? (
                <StatusBadge label="有未保存更改" tone="amber" />
              ) : (
                <StatusBadge label={`已同步 v${selectedItem.revision}`} tone="emerald" />
              )}
              <button
                type="button"
                onClick={() => handleToggleArchive(selectedItem)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                {isArchived ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>恢复使用</span>
                  </>
                ) : (
                  <>
                    <Archive className="h-3.5 w-3.5" />
                    <span>归档</span>
                  </>
                )}
              </button>
              {!isArchived && (
                <button
                  type="button"
                  disabled={!isDirty || !draft.name.trim() || activeMarkdown.length > MARKDOWN_MAX_LENGTH}
                  onClick={handleSaveDraft}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>保存并同步 AI</span>
                </button>
              )}
            </div>
          )
        }
        footer={
          selectedItem &&
          draft && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] text-slate-500">
                修改保存后约 30 秒内热更新至所有已关联店铺的 AI 客服与达人建联 Agent
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  关闭
                </button>
                {!isArchived && (
                  <button
                    type="button"
                    disabled={!isDirty || !draft.name.trim() || activeMarkdown.length > MARKDOWN_MAX_LENGTH}
                    onClick={handleSaveDraft}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>保存并同步 AI</span>
                  </button>
                )}
              </div>
            </div>
          )
        }
      >
        {selectedItem && draft && (
          <div className="space-y-5 p-5">
            {/* Basic Meta + AI Sync Targets */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pk-edit-name"
                  className="block text-[13px] font-medium text-slate-600"
                >
                  知识卡名称
                </label>
                <input
                  id="pk-edit-name"
                  value={draft.name}
                  readOnly={isArchived}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="pk-edit-pid"
                  className="block text-[13px] font-medium text-slate-600"
                >
                  商家统一商品编码 (Merchant PID)
                </label>
                <input
                  id="pk-edit-pid"
                  value={draft.merchantPid}
                  readOnly={isArchived}
                  onChange={(e) => setDraft({ ...draft, merchantPid: e.target.value })}
                  placeholder="例如：PK-BL-ORG360"
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 sm:col-span-2">
                <span className="text-[13px] font-medium text-slate-600">
                  AI 知识库生效范围（保存后自动热更新）：
                </span>
                <div className="flex flex-wrap items-center gap-5">
                  <NiceSwitch
                    checked={draft.syncToCs}
                    label="同步给 AI 客服回复"
                    onCheckedChange={(checked) => setDraft({ ...draft, syncToCs: checked })}
                  />
                  <NiceSwitch
                    checked={draft.syncToAffiliate}
                    label="同步给达人建联 Agent"
                    onCheckedChange={(checked) => setDraft({ ...draft, syncToAffiliate: checked })}
                  />
                </div>
              </div>
            </div>

            {/* Section 01: 2-Column Content Studio (matches product-knowledge-content-studio) */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-[296px_minmax(0,1fr)]">
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EBF2FC] text-[13px] font-bold text-[#0754AD] tabular-nums">
                    01
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1F2329]">商品知识内容工作室</h3>
                    <p className="mt-0.5 text-[13px] text-slate-500">
                      按三段结构维护原生 Markdown，AI 自动检索对应章节回答买家与达人。
                    </p>
                  </div>
                </div>

                <nav className="space-y-2" aria-label="商品知识分段导航">
                  {CONTENT_TABS.map((tab) => {
                    const active = activeTab === tab.key;
                    const len = draft[tab.field].length;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? "border-[#0754AD] bg-[#F4F8FF]"
                            : "border-slate-200/80 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md text-[13px] font-semibold tabular-nums ${
                            active ? "bg-[#0754AD] text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {tab.index}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span
                              className={`truncate text-[13px] font-semibold ${
                                active ? "text-[#0754AD]" : "text-[#1F2329]"
                              }`}
                            >
                              {tab.label}
                            </span>
                            <span className="shrink-0 text-[13px] text-slate-400 tabular-nums">
                              {active ? "编辑中" : `${len} 字`}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-slate-500">
                            {tab.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Right Markdown Editor Panel */}
              <div className="flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 text-[13px]">
                  <div>
                    <span className="font-semibold text-[#1F2329]">{activeTabDef.label}</span>
                    <span className="ml-2 text-slate-400">{activeTabDef.desc}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`tabular-nums ${
                        activeMarkdown.length > MARKDOWN_MAX_LENGTH
                          ? "font-semibold text-rose-600"
                          : "text-slate-400"
                      }`}
                    >
                      {activeMarkdown.length.toLocaleString("en-US")} /{" "}
                      {MARKDOWN_MAX_LENGTH.toLocaleString("en-US")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewMode((v) => !v)}
                      className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {previewMode ? (
                        <>
                          <FileEdit className="h-3.5 w-3.5 text-[#0754AD]" />
                          <span>返回编辑</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-slate-500" />
                          <span>预览排版</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                {previewMode ? (
                  <div className="min-h-[250px] whitespace-pre-wrap p-4 text-[14px] leading-relaxed text-[#1F2329]">
                    {activeMarkdown || "（当前段落暂未填写内容）"}
                  </div>
                ) : (
                  <textarea
                    rows={11}
                    readOnly={isArchived}
                    value={activeMarkdown}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [activeTabDef.field]: e.target.value,
                      })
                    }
                    placeholder={`请输入${activeTabDef.label}（支持标准 Markdown 标题与列表）`}
                    className="min-h-[250px] w-full flex-1 resize-y rounded-b-xl bg-white p-4 font-mono text-[13px] leading-relaxed text-[#1F2329] placeholder:text-slate-400 focus:outline-none"
                  />
                )}
              </div>
            </section>

            {/* Section 02: Bound Products & Seller SKU Discovery */}
            <section className="space-y-3 border-t border-slate-200/80 pt-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F4F5] text-[13px] font-bold text-[#086B74] tabular-nums">
                    02
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1F2329]">
                      关联店铺商品与 Seller SKU 发现
                    </h3>
                  </div>
                </div>
                <StatusBadge
                  label={`已关联 ${selectedItem.bindings.length} 个商品`}
                  tone="blue"
                />
              </div>

              {selectedItem.bindings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-[13px] text-slate-500">
                  暂未绑定任何店铺商品，请在下方输入 Seller SKU 进行跨店发现关联。
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {selectedItem.bindings.map((binding) => (
                    <div
                      key={binding.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600">
                            <CountryFlag code={binding.country} />
                            <span>{binding.shopName}</span>
                          </span>
                          <span className="text-[13px] font-semibold text-[#1F2329] tabular-nums">
                            {binding.priceLabel}
                          </span>
                        </div>
                        <div className="mt-1.5 line-clamp-2 text-[13px] font-semibold text-[#1F2329]">
                          {binding.productTitle}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {binding.sellerSkus.map((sku) => (
                            <code
                              key={sku}
                              className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600"
                            >
                              {sku}
                            </code>
                          ))}
                        </div>
                      </div>

                      {!isArchived && (
                        <div className="mt-2.5 flex justify-end border-t border-slate-100 pt-2">
                          <button
                            type="button"
                            onClick={() => handleUnlinkProduct(binding.id)}
                            className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-slate-500 hover:text-rose-700"
                          >
                            <Unlink className="h-3.5 w-3.5" />
                            <span>解除关联</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Seller SKU Discovery Box */}
              {!isArchived && (
                <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                  <div className="text-[13px] font-semibold text-[#1F2329]">
                    按 Seller SKU 跨店发现同款商品
                  </div>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    输入一个或多个 Seller SKU（如 BL-FRIDGE-BIN4、LH-LID-6PK-DE，空格或逗号分隔），一键批量绑定多站点同款。
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSkuSearched(true);
                      setSelectedCandidateIds(new Set());
                    }}
                    className="mt-2.5 flex flex-wrap gap-2"
                  >
                    <input
                      value={skuSearchInput}
                      onChange={(e) => setSkuSearchInput(e.target.value)}
                      placeholder="输入 Seller SKU 或留空直接检索全部待关联商品"
                      className="h-9 min-w-[240px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794]"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>跨店发现商品</span>
                    </button>
                  </form>

                  {skuSearched && (
                    <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3">
                      {discoveredCandidates.length === 0 ? (
                        <p className="text-[13px] text-slate-500">
                          未在已授权店铺中找到匹配该 SKU 的商品。
                        </p>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            {discoveredCandidates.map((cand) => {
                              const key = `${cand.shopId}:${cand.productId}`;
                              const alreadyBoundHere = selectedItem.bindings.some(
                                (b) => b.shopId === cand.shopId && b.productId === cand.productId
                              );
                              const boundElsewhere =
                                Boolean(cand.existingKnowledgeId) &&
                                cand.existingKnowledgeId !== selectedItem.id;
                              const checked = alreadyBoundHere || selectedCandidateIds.has(key);

                              return (
                                <div
                                  key={key}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px]"
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <NiceCheckbox
                                      checked={checked}
                                      ariaLabel={cand.productTitle}
                                      onCheckedChange={() => {
                                        if (alreadyBoundHere || boundElsewhere) return;
                                        setSelectedCandidateIds((prev) => {
                                          const next = new Set(prev);
                                          if (next.has(key)) next.delete(key);
                                          else next.add(key);
                                          return next;
                                        });
                                      }}
                                    />
                                    <CountryFlag code={cand.country} />
                                    <div className="min-w-0">
                                      <div className="truncate font-medium text-[#1F2329]">
                                        {cand.productTitle}
                                      </div>
                                      <div className="text-[13px] text-slate-500">
                                        {cand.shopName} · {cand.sellerSkus.join(", ")} · {cand.priceLabel}
                                      </div>
                                    </div>
                                  </div>
                                  {alreadyBoundHere ? (
                                    <StatusBadge label="已关联本卡" tone="emerald" />
                                  ) : boundElsewhere ? (
                                    <StatusBadge
                                      label={`已绑定：${cand.existingKnowledgeName?.slice(0, 8)}`}
                                      tone="amber"
                                    />
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>

                          {selectedCandidateIds.size > 0 && (
                            <div className="flex items-center justify-between rounded-lg bg-[#EBF2FC] px-3 py-2 text-[13px]">
                              <span className="font-medium text-[#0754AD] tabular-nums">
                                已勾选 {selectedCandidateIds.size} 个待关联商品
                              </span>
                              <button
                                type="button"
                                onClick={handleLinkSelectedCandidates}
                                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#064794]"
                              >
                                <Link2 className="h-3.5 w-3.5" />
                                <span>关联选中商品</span>
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </SimpleModal>

      {/* Create Knowledge Modal */}
      <Dialog.Root open={createOpen} onOpenChange={setCreateOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[480px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              新建商品知识卡
            </Dialog.Title>
            <Dialog.Description className="mt-1 text-[13px] text-slate-500">
              创建后可在工作室中维护卖点、FAQ 与合规红线，并跨店关联同款 Seller SKU
            </Dialog.Description>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="new-pk-name"
                  className="block text-[13px] font-medium text-slate-700"
                >
                  知识卡名称 *
                </label>
                <input
                  id="new-pk-name"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  placeholder="例如：极简不锈钢厨房沥水架 2 层款"
                  className="mt-1 h-9.5 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-pk-pid"
                  className="block text-[13px] font-medium text-slate-700"
                >
                  商家统一编码 Merchant PID（可选）
                </label>
                <input
                  id="new-pk-pid"
                  value={createPid}
                  onChange={(e) => setCreatePid(e.target.value)}
                  placeholder="例如：PK-BL-RACK02"
                  className="mt-1 h-9.5 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-[13px] text-slate-700">
                <NiceCheckbox
                  checked={createPreFill}
                  onCheckedChange={setCreatePreFill}
                  ariaLabel="预填四段式结构模板"
                />
                <span>自动预填「核心卖点 / FAQ / 合规禁语」标准 Markdown 骨架</span>
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                disabled={!createName.trim()}
                onClick={handleCreateKnowledge}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794] disabled:opacity-45"
              >
                <Check className="h-4 w-4" />
                <span>创建并编辑</span>
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
