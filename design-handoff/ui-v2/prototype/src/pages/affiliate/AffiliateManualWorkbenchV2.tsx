import { useMemo, useState } from "react";
import {
  Check,
  FileText,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  EmptyState,
  SearchInput,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, NiceSwitch, ShopSelect } from "../../components/ui/Controls";
import { DeadlineBadge, ProductThumb } from "../../components/Visuals";
import {
  INITIAL_MANUAL_SAMPLES,
  OUTREACH_TEMPLATES,
  type ManualSampleQueueItem,
} from "./affiliateData";

export function AffiliateManualWorkbenchV2({ onNotify, onNavigate }: PageProps) {
  const [samples, setSamples] = useState<ManualSampleQueueItem[]>(INITIAL_MANUAL_SAMPLES);
  const [activeTab, setActiveTab] = useState<"SAMPLES" | "MESSAGES">("SAMPLES");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [selectedBd, setSelectedBd] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([INITIAL_MANUAL_SAMPLES[0].id]);

  // 右侧人工建联编排状态
  const [templateId, setTemplateId] = useState<string>(OUTREACH_TEMPLATES[0].id);
  const [channel, setChannel] = useState<"TikTok 站内信" | "WhatsApp" | "Outlook 邮件">(
    OUTREACH_TEMPLATES[0].channel
  );
  const [commissionRate, setCommissionRate] = useState<number>(20);
  const [includeFreeSample, setIncludeFreeSample] = useState<boolean>(true);
  const [composerBody, setComposerBody] = useState<string>(OUTREACH_TEMPLATES[0].body);

  const filteredSamples = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return samples.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (selectedBd !== "all" && item.bdOwner !== selectedBd) return false;
      if (q) {
        const hit =
          item.creatorName.toLowerCase().includes(q) ||
          item.creatorHandle.toLowerCase().includes(q) ||
          item.productTitle.toLowerCase().includes(q) ||
          item.productSku.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [samples, selectedShop, selectedBd, searchQuery]);

  const pendingSampleCount = useMemo(
    () => samples.filter((s) => s.sampleStatus === "待审样").length,
    [samples]
  );

  const selectedCreators = useMemo(
    () => samples.filter((s) => selectedIds.includes(s.id)),
    [samples, selectedIds]
  );

  function toggleRowSelection(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleAllVisible(checked: boolean) {
    if (checked) {
      setSelectedIds(filteredSamples.map((s) => s.id));
    } else {
      setSelectedIds([]);
    }
  }

  function handleSelectTemplate(id: string) {
    setTemplateId(id);
    const tpl = OUTREACH_TEMPLATES.find((t) => t.id === id);
    if (tpl) {
      setChannel(tpl.channel);
      setComposerBody(tpl.body);
      onNotify(`已套用话术模板「${tpl.name}」`);
    }
  }

  function handleDecideSample(item: ManualSampleQueueItem, approve: boolean) {
    setSamples((prev) =>
      prev.map((s) =>
        s.id === item.id ? { ...s, sampleStatus: approve ? "已通过" : "已拒审" } : s
      )
    );
    onNotify(
      approve
        ? `已手动通过「${item.creatorName}」的寄样申请`
        : `已拒绝「${item.creatorName}」的寄样申请`
    );
  }

  function handleBatchSendInvite() {
    if (selectedCreators.length === 0) {
      onNotify("请先在左侧勾选至少 1 位达人");
      return;
    }
    if (!composerBody.trim()) {
      onNotify("邀约话术不能为空");
      return;
    }
    const count = selectedCreators.length;
    onNotify(
      `已通过 ${channel} 向 ${count} 位达人发送建联邀约（佣金 ${commissionRate}%${
        includeFreeSample ? " · 含免费寄样" : ""
      }）`
    );
  }

  const allChecked =
    filteredSamples.length > 0 &&
    filteredSamples.every((item) => selectedIds.includes(item.id));

  const previewTargetName = selectedCreators[0]?.creatorName ?? "Chloe Martinez";
  const renderedPreview = composerBody.replace(/\{\{creator_name\}\}/g, previewTargetName);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3.5">
      {/* 页头 */}
      <header className="shrink-0 rounded-t-xl border border-b-0 border-slate-200/80 bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[18px] font-semibold tracking-tight text-[#1F2329]">
              人工建联工作台
            </h1>
            <span className="text-[13px] text-slate-500">
              BD 手动审样队列、话术模板编排与多渠道批量建联发送
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <select
              aria-label="筛选负责 BD"
              value={selectedBd}
              onChange={(e) => setSelectedBd(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 focus:border-[#0754AD] focus:outline-none"
            >
              <option value="all">全部 BD</option>
              <option value="王语桐">王语桐</option>
              <option value="陈佳宁">陈佳宁</option>
              <option value="张明远">张明远</option>
            </select>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索达人、商品或 SKU"
              className="w-[210px]"
            />
          </div>
        </div>
      </header>

      {/* 子标签 */}
      <UnderlineTabs
        id="affiliate-manual-workbench-tabs"
        className="border-x border-t border-slate-200/80"
        value={activeTab}
        onChange={(v) => setActiveTab(v as "SAMPLES" | "MESSAGES")}
        tabs={[
          { value: "SAMPLES", label: "申样人工队列", count: pendingSampleCount },
          { value: "MESSAGES", label: "批量建联与催片队列", count: samples.length },
        ]}
        rightSlot={
          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-slate-500 tabular-nums">
              已勾选 <strong className="text-[#0754AD]">{selectedIds.length}</strong> 位达人
            </span>
            <button
              type="button"
              onClick={() => onNavigate("/commerce/affiliate/creators")}
              className="cursor-pointer rounded-md px-2.5 py-1 font-medium text-[#0754AD] transition-colors hover:bg-[#EBF2FC]"
            >
              从达人库选人
            </button>
          </div>
        }
      />

      {/* 双栏主区：左队列 + 右人工邀约编排器 */}
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-b-xl border border-t-0 border-slate-200/80 bg-white">
        {/* 左侧人工队列 */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden bg-white">
          <div className="flex-1 overflow-auto">
            {filteredSamples.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="暂无待处理的队列记录"
                description="切换店铺或清空搜索条件查看全部达人队列。"
              />
            ) : (
              <table className="w-full min-w-[740px] border-collapse text-left">
                <thead className="sticky top-0 z-10 border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <tr>
                    <th className="w-9 py-2.5 pr-1.5 pl-3">
                      <NiceCheckbox
                        checked={allChecked}
                        onCheckedChange={toggleAllVisible}
                        ariaLabel="全选当前列表"
                      />
                    </th>
                    <th className="px-2 py-2.5 whitespace-nowrap">达人与分层</th>
                    <th className="px-2 py-2.5 whitespace-nowrap">目标商品与来源</th>
                    <th className="px-2 py-2.5 whitespace-nowrap">历史表现</th>
                    <th className="px-2 py-2.5 whitespace-nowrap">
                      {activeTab === "SAMPLES" ? "审核时效" : "建联状态"}
                    </th>
                    <th className="py-2.5 pr-3 pl-2 text-right whitespace-nowrap">快捷操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {filteredSamples.map((item) => {
                    const checked = selectedIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          checked ? "bg-[#F2F7FD]/70" : "bg-white hover:bg-[#F7F9FC]"
                        }`}
                      >
                        <td className="py-3 pr-1.5 pl-3 align-top">
                          <NiceCheckbox
                            checked={checked}
                            onCheckedChange={() => toggleRowSelection(item.id)}
                            ariaLabel={`选择 ${item.creatorName}`}
                          />
                        </td>

                        <td className="px-2 py-3 align-top">
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="text-[14px] font-semibold text-[#1F2329]">
                              {item.creatorName}
                            </span>
                            <StatusBadge
                              label={item.tier}
                              tone={item.tier === "S 级优选" ? "teal" : "neutral"}
                            />
                          </div>
                          <div className="mt-0.5 text-[13px] text-slate-500 whitespace-nowrap">
                            {item.creatorHandle} · {item.bdOwner}
                          </div>
                        </td>

                        <td className="px-2 py-3 align-top">
                          <div className="flex items-start gap-2">
                            <ProductThumb kind={item.productThumb} />
                            <div className="min-w-0">
                              <div className="max-w-[132px] truncate font-medium text-[#1F2329]">
                                {item.productTitle}
                              </div>
                              <div className="mt-0.5 text-[13px] text-slate-500 whitespace-nowrap">
                                {item.shopName} · {item.origin}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-2 py-3 align-top tabular-nums whitespace-nowrap">
                          <div className="font-semibold text-[#1F2329]">
                            GMV {item.thirtyDayGmv}
                          </div>
                          <div className="mt-0.5 text-[13px] text-slate-500">
                            粉 {item.followers} · 履约 {item.fulfillmentRate}
                          </div>
                        </td>

                        <td className="px-2 py-3 align-top whitespace-nowrap">
                          {activeTab === "SAMPLES" ? (
                            <div className="inline-flex items-center whitespace-nowrap [&_span]:whitespace-nowrap">
                              {item.sampleStatus === "待审样" ? (
                                <DeadlineBadge
                                  text={item.deadlineLabel}
                                  urgency={item.deadlineUrgency}
                                />
                              ) : (
                                <StatusBadge
                                  label={item.sampleStatus}
                                  tone={item.sampleStatus === "已通过" ? "emerald" : "neutral"}
                                />
                              )}
                            </div>
                          ) : (
                            <StatusBadge
                              label={checked ? "已加入发送列表" : "待触达"}
                              tone={checked ? "blue" : "neutral"}
                            />
                          )}
                        </td>

                        <td className="py-3 pr-3 pl-2 text-right align-top whitespace-nowrap">
                          {activeTab === "SAMPLES" && item.sampleStatus === "待审样" ? (
                            <div className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleDecideSample(item, true)}
                                className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#E6F4F5] px-2 text-[13px] font-medium whitespace-nowrap text-[#086B74] transition-colors hover:bg-[#D5ECEE]"
                              >
                                <Check className="h-3.5 w-3.5 shrink-0" />
                                <span>通过</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDecideSample(item, false)}
                                className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[13px] font-medium whitespace-nowrap text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                              >
                                <X className="h-3.5 w-3.5 shrink-0" />
                                <span>拒审</span>
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (!checked) toggleRowSelection(item.id);
                                onNotify(`已将「${item.creatorName}」加入右侧发送对象`);
                              }}
                              className="inline-flex h-7.5 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-[#0754AD] hover:text-[#0754AD]"
                            >
                              <span>载入编排</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* 右侧人工建联编排器 */}
        <aside className="flex w-[320px] shrink-0 flex-col border-l border-slate-200/80 bg-[#FAFBFD]">
          <div className="shrink-0 border-b border-slate-200/80 bg-white px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-[#1F2329]">邀约与跟进编排器</h2>
              <StatusBadge label={`目标 ${selectedCreators.length} 人`} tone="blue" />
            </div>
            <p className="mt-0.5 text-[13px] text-slate-500">
              选择话术模板并批量发送个性化邀约卡片
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-[13px]">
            {/* 模板选择 */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#1F2329]">
                <FileText className="h-4 w-4 text-[#0754AD]" />
                <span>话术模板库</span>
              </div>
              <div className="space-y-2">
                {OUTREACH_TEMPLATES.map((tpl) => {
                  const active = templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => handleSelectTemplate(tpl.id)}
                      className={`w-full cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                        active
                          ? "border-[#0754AD] bg-[#F2F7FD]"
                          : "border-slate-200/80 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1F2329]">{tpl.name}</span>
                        <StatusBadge label={tpl.scenario} tone={active ? "blue" : "neutral"} />
                      </div>
                      <div className="mt-1 text-[13px] text-slate-500">
                        {tpl.channel} · {tpl.commissionHint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 通道与条件 */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block font-medium text-[#1F2329]">发送通道</label>
                <select
                  value={channel}
                  onChange={(e) =>
                    setChannel(
                      e.target.value as "TikTok 站内信" | "WhatsApp" | "Outlook 邮件"
                    )
                  }
                  className="h-8.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                >
                  <option value="TikTok 站内信">TikTok 站内信</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Outlook 邮件">Outlook 邮件</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2329]">定向佣金 (%)</label>
                <input
                  type="number"
                  min={5}
                  max={45}
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value) || 0)}
                  className="h-8.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3 py-2.5">
              <span className="font-medium text-[#1F2329]">附带免费寄样卡片</span>
              <NiceSwitch
                checked={includeFreeSample}
                onCheckedChange={setIncludeFreeSample}
                label={includeFreeSample ? "附带" : "不附带"}
              />
            </div>

            {/* 正文编辑 */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="font-medium text-[#1F2329]">邀约正文</label>
                <button
                  type="button"
                  onClick={() => {
                    setComposerBody(
                      `${composerBody.trim()} We also support Spark Ads boosting for top-performing reels.`
                    );
                    onNotify("已通过 AI 补全投流激励话术");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#086B74] hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI 润色增效</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={composerBody}
                onChange={(e) => setComposerBody(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] leading-relaxed text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              />
            </div>

            {/* 实时预览 */}
            <div className="rounded-lg border border-slate-200/80 bg-white p-3">
              <div className="text-[13px] font-medium text-slate-500">
                变量替换预览（首位达人：{previewTargetName}）
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                {renderedPreview}
              </p>
            </div>
          </div>

          <div className="shrink-0 border-t border-slate-200/80 bg-white p-3.5">
            <button
              type="button"
              onClick={handleBatchSendInvite}
              className="flex h-9.5 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#064794]"
            >
              <Send className="h-4 w-4" />
              <span>
                {selectedCreators.length > 1
                  ? `批量发送邀约 (${selectedCreators.length} 位达人)`
                  : "发送建联邀约"}
              </span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
