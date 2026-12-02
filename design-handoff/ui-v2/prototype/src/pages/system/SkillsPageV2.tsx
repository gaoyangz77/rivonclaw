import { useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
import * as Switch from "@radix-ui/react-switch";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FolderOpen,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SearchInput,
  SimpleModal,
  StatusBadge,
  UnderlineTabs,
} from "../../components/shell/PagePrimitives";
import {
  INITIAL_SKILLS,
  type SkillItem,
  type SystemPageProps,
} from "./systemMockData";

const PAGE_SIZE = 6;

export function SkillsPageV2({ onNotify }: SystemPageProps) {
  const [skills, setSkills] = useState<SkillItem[]>(INITIAL_SKILLS);
  const [activeTab, setActiveTab] = useState<"market" | "installed">("market");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const [configuringSlug, setConfiguringSlug] = useState<string | null>(null);
  const [draftModel, setDraftModel] = useState("claude-sonnet-4");
  const [draftTrigger, setDraftTrigger] = useState<"auto" | "manual" | "approval">("auto");
  const [draftLimit, setDraftLimit] = useState("500");
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set(skills.map((s) => s.category));
    return ["all", ...Array.from(set)];
  }, [skills]);

  const installedSkills = useMemo(
    () => skills.filter((s) => s.isInstalled),
    [skills],
  );

  const enabledCount = useMemo(
    () => installedSkills.filter((s) => s.enabled).length,
    [installedSkills],
  );

  const filteredSkills = useMemo(() => {
    const base = activeTab === "installed" ? installedSkills : skills;
    const q = searchQuery.trim().toLowerCase();
    return base.filter((skill) => {
      const catMatch = selectedCategory === "all" || skill.category === selectedCategory;
      const queryMatch =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.slug.toLowerCase().includes(q) ||
        skill.desc.toLowerCase().includes(q) ||
        skill.author.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [activeTab, installedSkills, skills, searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredSkills.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedSkills = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSkills.slice(start, start + PAGE_SIZE);
  }, [filteredSkills, safePage]);

  const configuringSkill = useMemo(
    () => skills.find((s) => s.slug === configuringSlug) ?? null,
    [skills, configuringSlug],
  );

  const deletingSkill = useMemo(
    () => skills.find((s) => s.slug === confirmDeleteSlug) ?? null,
    [skills, confirmDeleteSlug],
  );

  function openConfigDrawer(skill: SkillItem) {
    setConfiguringSlug(skill.slug);
    setDraftModel(skill.defaultModel);
    setDraftTrigger(skill.triggerMode);
    setDraftLimit(String(skill.dailyLimit));
  }

  function handleInstall(slug: string) {
    setSkills((prev) =>
      prev.map((item) =>
        item.slug === slug ? { ...item, isInstalled: true, enabled: true } : item,
      ),
    );
    const target = skills.find((s) => s.slug === slug);
    onNotify(`已安装并启用技能「${target?.name ?? slug}」`);
  }

  function handleToggleEnable(slug: string, enabled: boolean) {
    setSkills((prev) =>
      prev.map((item) => (item.slug === slug ? { ...item, enabled } : item)),
    );
    const target = skills.find((s) => s.slug === slug);
    onNotify(`${enabled ? "已启用" : "已停用"}技能「${target?.name ?? slug}」`);
  }

  function handleSaveConfig() {
    if (!configuringSkill) return;
    const parsedLimit = Math.max(10, Number(draftLimit) || configuringSkill.dailyLimit);
    setSkills((prev) =>
      prev.map((item) =>
        item.slug === configuringSkill.slug
          ? {
              ...item,
              defaultModel: draftModel,
              triggerMode: draftTrigger,
              dailyLimit: parsedLimit,
            }
          : item,
      ),
    );
    onNotify(`已保存「${configuringSkill.name}」的运行配置`);
    setConfiguringSlug(null);
  }

  function handleConfirmDelete() {
    if (!deletingSkill) return;
    setSkills((prev) =>
      prev.map((item) =>
        item.slug === deletingSkill.slug
          ? { ...item, isInstalled: false, enabled: false }
          : item,
      ),
    );
    onNotify(`已卸载技能「${deletingSkill.name}」`);
    setConfirmDeleteSlug(null);
    if (configuringSlug === deletingSkill.slug) {
      setConfiguringSlug(null);
    }
  }

  function handleCopySlug(slug: string) {
    navigator.clipboard?.writeText(slug).catch(() => {});
    setCopiedSlug(slug);
    onNotify(`已复制技能标识：${slug}`);
    window.setTimeout(() => setCopiedSlug(null), 1500);
  }

  const triggerLabel: Record<SkillItem["triggerMode"], string> = {
    auto: "全自动执行",
    approval: "需人工确认后执行",
    manual: "仅手动触发",
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="技能中心"
        subtitle="为 TK匠 智能体按需装配客服合规、达人建联、库存预警与投流诊断能力，支持本地目录扩展。"
        actions={
          <button
            type="button"
            onClick={() => onNotify("已打开本地技能目录 ~/.tkjiang/skills")}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <FolderOpen className="h-3.5 w-3.5 text-slate-500" />
            打开技能目录
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiStatCard
          label="已安装技能"
          value={installedSkills.length}
          delta={`共 ${skills.length} 个可用`}
          tone="blue"
          sublabel="含 2 个官方内置核心技能"
        />
        <KpiStatCard
          label="当前运行中"
          value={enabledCount}
          delta="实时生效"
          tone="teal"
          sublabel="可在卡片或配置弹窗一键启停"
        />
        <KpiStatCard
          label="近 7 日技能调用"
          value="14,820"
          delta="+18.4%"
          tone="emerald"
          sublabel="客服合规与达人写手占比 74%"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <UnderlineTabs
          id="skills-v2-tabs"
          value={activeTab}
          onChange={(val) => {
            setActiveTab(val as "market" | "installed");
            setPage(1);
          }}
          tabs={[
            { value: "market", label: "技能市场", count: skills.length },
            { value: "installed", label: "已安装", count: installedSkills.length },
          ]}
          rightSlot={
            <SearchInput
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setPage(1);
              }}
              placeholder="搜索技能名称、标识或作者"
              className="w-[240px]"
            />
          }
        />

        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-[#F7F9FC] px-4 py-2.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`h-7.5 cursor-pointer rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#EBF2FC] text-[#0754AD] ring-1 ring-[#0754AD]/20"
                    : "bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {cat === "all" ? "全部分类" : cat}
              </button>
            );
          })}
        </div>

        <div className="p-4">
          {pagedSkills.length === 0 ? (
            <EmptyState
              title="未找到匹配的技能"
              description="尝试清空关键词或切换分类标签，探索更多官方与社区技能。"
              actionLabel="重置筛选"
              onAction={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setPage(1);
              }}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {pagedSkills.map((skill) => (
                <article
                  key={skill.slug}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-slate-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate text-[15px] font-semibold text-[#1F2329]">
                            {skill.name}
                          </h3>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] font-medium text-slate-500 tabular-nums">
                            v{skill.version}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopySlug(skill.slug)}
                          className="mt-1 inline-flex cursor-pointer items-center gap-1 font-mono text-[13px] text-slate-500 hover:text-[#0754AD]"
                          title="点击复制技能标识"
                        >
                          <span>{skill.slug}</span>
                          {copiedSlug === skill.slug ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-60" />
                          )}
                        </button>
                      </div>

                      {skill.isInstalled && (
                        <Switch.Root
                          checked={skill.enabled}
                          onCheckedChange={(checked) => handleToggleEnable(skill.slug, checked)}
                          aria-label={`启用 ${skill.name}`}
                          className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74] focus:outline-none focus:ring-2 focus:ring-[#086B74]/30"
                        >
                          <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                        </Switch.Root>
                      )}
                    </div>

                    <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
                      {skill.desc}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <StatusBadge label={skill.category} tone="neutral" />
                      {skill.recommended && <StatusBadge label="官方推荐" tone="teal" />}
                      {skill.isBundled && <StatusBadge label="系统内置" tone="blue" />}
                      {skill.isInstalled && !skill.isBundled && (
                        <StatusBadge
                          label={skill.enabled ? "运行中" : "已停用"}
                          tone={skill.enabled ? "emerald" : "neutral"}
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between gap-2 text-[13px] text-slate-500">
                      <span className="truncate">作者：{skill.author}</span>
                      {activeTab === "market" ? (
                        <div className="flex shrink-0 items-center gap-3 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 text-amber-500" />
                            {skill.stars}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Download className="h-3.5 w-3.5 text-slate-400" />
                            {skill.downloads.toLocaleString()}
                          </span>
                        </div>
                      ) : (
                        <span className="shrink-0 text-slate-500">{triggerLabel[skill.triggerMode]}</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {skill.isInstalled ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openConfigDrawer(skill)}
                            className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#0754AD]/40 hover:bg-[#F2F7FD] hover:text-[#0754AD]"
                          >
                            <Settings2 className="h-3.5 w-3.5" />
                            配置参数
                          </button>
                          {!skill.isBundled && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSlug(skill.slug)}
                              className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50"
                              aria-label={`卸载 ${skill.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleInstall(skill.slug)}
                          className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          一键安装
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[13px] text-slate-500">
              <span className="tabular-nums">
                共 {filteredSkills.length} 项技能，第 {safePage} / {totalPages} 页
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  上一页
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`h-8 min-w-8 cursor-pointer rounded-lg px-2.5 text-[13px] font-medium tabular-nums transition-colors ${
                      p === safePage
                        ? "bg-[#0754AD] text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  下一页
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <SimpleModal
        open={configuringSkill !== null}
        onOpenChange={(open) => {
          if (!open) setConfiguringSlug(null);
        }}
        size="lg"
        title={configuringSkill ? `技能配置 · ${configuringSkill.name}` : "技能配置"}
        subtitle={configuringSkill ? `${configuringSkill.slug} · v${configuringSkill.version}` : undefined}
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfiguringSlug(null)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveConfig}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              保存配置
            </button>
          </>
        }
      >
        {configuringSkill && (
          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#1F2329]">技能运行状态</div>
                  <div className="mt-0.5 text-[13px] text-slate-500">
                    {configuringSkill.configSummary}
                  </div>
                </div>
                <Switch.Root
                  checked={configuringSkill.enabled}
                  onCheckedChange={(checked) => handleToggleEnable(configuringSkill.slug, checked)}
                  aria-label="切换技能运行状态"
                  className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#1F2329]">默认推理模型</label>
              <Select.Root value={draftModel} onValueChange={setDraftModel}>
                <Select.Trigger className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] hover:border-slate-300 focus:border-[#0754AD] focus:outline-none">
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
                      {[
                        { value: "claude-sonnet-4", label: "Claude Sonnet 4（复杂推理推荐）" },
                        { value: "gpt-4.1", label: "GPT-4.1（多语种均衡）" },
                        { value: "gpt-4.1-mini", label: "GPT-4.1 Mini（高并发低成本）" },
                        { value: "deepseek-v3", label: "DeepSeek V3（国内低延迟）" },
                      ].map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#1F2329]">执行触发方式</label>
              <div className="grid grid-cols-1 gap-2">
                {(["auto", "approval", "manual"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDraftTrigger(mode)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-left text-[13px] transition-colors ${
                      draftTrigger === mode
                        ? "border-[#0754AD] bg-[#F2F7FD] text-[#0754AD]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-medium">{triggerLabel[mode]}</span>
                    {draftTrigger === mode && <Check className="h-4 w-4 text-[#0754AD]" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#1F2329]">单日调用上限（次）</label>
              <input
                type="number"
                min={10}
                max={10000}
                value={draftLimit}
                onChange={(e) => setDraftLimit(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
              <span className="text-[13px] text-slate-500">
                超出上限后将自动暂停执行，并在消息渠道推送提醒。
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1F2329]">
                <ShieldCheck className="h-4 w-4 text-[#086B74]" />
                已声明工具权限范围
              </div>
              <div className="flex flex-wrap gap-1.5">
                {configuringSkill.permissions.map((perm) => (
                  <StatusBadge key={perm} label={perm} tone="neutral" />
                ))}
              </div>
            </div>

            {!configuringSkill.isBundled && (
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-semibold text-rose-800">卸载此技能</div>
                    <div className="mt-0.5 text-[13px] text-rose-700/90">
                      卸载后将移除本地配置，不影响历史执行记录。
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteSlug(configuringSkill.slug)}
                    className="h-8 shrink-0 cursor-pointer rounded-lg border border-rose-300 bg-white px-3 text-[13px] font-medium text-rose-700 transition-colors hover:bg-rose-50"
                  >
                    卸载技能
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </SimpleModal>

      <Dialog.Root
        open={confirmDeleteSlug !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteSlug(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[420px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              确认卸载技能
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              确定卸载「{deletingSkill?.name}」吗？卸载后智能体将无法调用该技能，后续可随时从技能市场重新安装。
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSlug(null)}
                className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="h-8.5 cursor-pointer rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-rose-700"
              >
                确认卸载
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
