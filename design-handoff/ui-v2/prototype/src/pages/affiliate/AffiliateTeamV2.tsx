import { useMemo, useState } from "react";
import {
  Mail,
  MessageCircle,
  Shield,
  Sliders,
  UserPlus,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SearchInput,
  SectionCard,
  SimpleModal,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, NiceSwitch } from "../../components/ui/Controls";
import {
  INITIAL_TEAM_MEMBERS,
  type AffiliateTeamMember,
  type TeamRoleKind,
} from "./affiliateData";

const ROLE_TONE: Record<TeamRoleKind, "blue" | "teal" | "amber" | "neutral"> = {
  主管: "blue",
  区域管理员: "teal",
  团队组长: "amber",
  "商务 BD": "neutral",
};

const ALL_SHOP_NAMES = [
  "Brightloom US",
  "Aurora Beauty US",
  "Nordic Nest UK",
  "Lumen Home DE",
];

export function AffiliateTeamV2({ onNotify }: PageProps) {
  const [members, setMembers] = useState<AffiliateTeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [activeTab, setActiveTab] = useState<"TEAM" | "CHANNELS" | "SAFETY">("TEAM");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // 规则开关
  const [autoClaimOnApprove, setAutoClaimOnApprove] = useState<boolean>(true);
  const [autoReleaseOnReject, setAutoReleaseOnReject] = useState<boolean>(true);
  const [strictProtectionBoundary, setStrictProtectionBoundary] = useState<boolean>(true);

  // 编辑抽屉
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState<string>("");
  const [draftCreatorAlias, setDraftCreatorAlias] = useState<string>("");
  const [draftRole, setDraftRole] = useState<TeamRoleKind>("商务 BD");
  const [draftShops, setDraftShops] = useState<string[]>(["Brightloom US"]);
  const [draftAccepting, setDraftAccepting] = useState<boolean>(true);
  const [draftWeeklyLimit, setDraftWeeklyLimit] = useState<number>(80);
  const [draftMonthlyLimit, setDraftMonthlyLimit] = useState<number>(300);
  const [draftWorkMode, setDraftWorkMode] =
    useState<AffiliateTeamMember["workMode"]>("AI 辅助托管");

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== "all" && m.role !== roleFilter) return false;
      if (q) {
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.creatorDisplayName.toLowerCase().includes(q) ||
          m.regionScope.toLowerCase().includes(q) ||
          m.shops.some((s) => s.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [members, roleFilter, searchQuery]);

  const totalChannels = useMemo(
    () => members.reduce((sum, m) => sum + m.whatsappTotal + m.emailTotal, 0),
    [members]
  );
  const healthyChannels = useMemo(
    () => members.reduce((sum, m) => sum + m.whatsappConnected + m.emailConnected, 0),
    [members]
  );
  const totalProtected = useMemo(
    () => members.reduce((sum, m) => sum + m.protectedCreators, 0),
    [members]
  );

  function openMemberDrawer(member: AffiliateTeamMember | null) {
    if (member) {
      setEditingMemberId(member.id);
      setDraftName(member.name);
      setDraftCreatorAlias(member.creatorDisplayName);
      setDraftRole(member.role);
      setDraftShops(member.shops);
      setDraftAccepting(member.acceptingCreators);
      setDraftWeeklyLimit(member.weeklyLimit);
      setDraftMonthlyLimit(member.monthlyLimit);
      setDraftWorkMode(member.workMode);
    } else {
      setEditingMemberId(null);
      setDraftName("");
      setDraftCreatorAlias("");
      setDraftRole("商务 BD");
      setDraftShops(["Brightloom US"]);
      setDraftAccepting(true);
      setDraftWeeklyLimit(80);
      setDraftMonthlyLimit(300);
      setDraftWorkMode("AI 辅助托管");
    }
    setDrawerOpen(true);
  }

  function toggleDraftShop(shopName: string) {
    setDraftShops((prev) =>
      prev.includes(shopName) ? prev.filter((s) => s !== shopName) : [...prev, shopName]
    );
  }

  function handleSaveMember() {
    const trimmed = draftName.trim();
    if (!trimmed) {
      onNotify("请输入成员姓名");
      return;
    }
    if (draftShops.length === 0) {
      onNotify("请至少选择 1 个授权负责店铺");
      return;
    }
    const regionLabel =
      draftShops.length === ALL_SHOP_NAMES.length
        ? "全区域 (US / UK / DE)"
        : draftShops.every((s) => s.includes("US"))
        ? "美国站 (US)"
        : "跨区域指定店铺";

    if (editingMemberId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMemberId
            ? {
                ...m,
                name: trimmed,
                creatorDisplayName: draftCreatorAlias.trim() || `${trimmed} · Partnerships`,
                role: draftRole,
                regionScope: regionLabel,
                shops: draftShops,
                acceptingCreators: draftAccepting,
                weeklyLimit: draftWeeklyLimit,
                monthlyLimit: draftMonthlyLimit,
                workMode: draftWorkMode,
              }
            : m
        )
      );
      onNotify(`已更新「${trimmed}」的角色权限与配额配置`);
    } else {
      const created: AffiliateTeamMember = {
        id: `bd_${Date.now()}`,
        name: trimmed,
        creatorDisplayName: draftCreatorAlias.trim() || `${trimmed} · Brightloom Desk`,
        role: draftRole,
        regionScope: regionLabel,
        shops: draftShops,
        acceptingCreators: draftAccepting,
        weeklyLimit: draftWeeklyLimit,
        weeklyUsed: 0,
        monthlyLimit: draftMonthlyLimit,
        monthlyUsed: 0,
        managedCreators: 0,
        protectedCreators: 0,
        whatsappConnected: 0,
        whatsappTotal: 0,
        emailConnected: 1,
        emailTotal: 1,
        workMode: draftWorkMode,
        monthlyGmv: "$0",
        responseRate: "0.0%",
        permissions: ["达人建联", "样品初审"],
      };
      setMembers((prev) => [created, ...prev]);
      onNotify(`已新增团队成员「${trimmed}」`);
    }
    setDrawerOpen(false);
  }

  function handleToggleAccepting(member: AffiliateTeamMember, checked: boolean) {
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, acceptingCreators: checked } : m))
    );
    onNotify(
      checked
        ? `已恢复「${member.name}」的新达人自动分配`
        : `已暂停「${member.name}」的新达人分配`
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="团队与权限"
        subtitle="管理商务 BD、团队组长与区域管理员的店铺授权范围、达人承接配额及外联渠道"
        filters={
          <>
            <select
              aria-label="筛选角色"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 focus:border-[#0754AD] focus:outline-none"
            >
              <option value="all">全部角色</option>
              <option value="主管">主管</option>
              <option value="区域管理员">区域管理员</option>
              <option value="团队组长">团队组长</option>
              <option value="商务 BD">商务 BD</option>
            </select>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索成员、外显名或店铺"
              className="w-[220px]"
            />
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => openMemberDrawer(null)}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
          >
            <UserPlus className="h-4 w-4" />
            <span>新增 BD 成员</span>
          </button>
        }
      />

      {/* 团队概览 KPI */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <KpiStatCard
          label="在岗团队成员"
          value={`${members.length} 人`}
          delta={`接单中 ${members.filter((m) => m.acceptingCreators).length}`}
          tone="blue"
          sublabel="主管 1 · 区域管理员 1 · 组长 1 · BD 2"
        />
        <KpiStatCard
          label="外联渠道健康度"
          value={`${healthyChannels} / ${totalChannels}`}
          delta={healthyChannels === totalChannels ? "全部在线" : "1 个待重连"}
          tone={healthyChannels === totalChannels ? "emerald" : "amber"}
          sublabel="WhatsApp 与 Outlook 邮件账号"
        />
        <KpiStatCard
          label="保护期达人资产"
          value={totalProtected}
          delta="防撞单已开启"
          tone="teal"
          sublabel="按 BD 归属隔离自动建联"
        />
        <KpiStatCard
          label="本月团队带货 GMV"
          value="$123,250"
          delta="+24.6%"
          tone="emerald"
          sublabel="平均邀约回复率 19.6%"
        />
      </div>

      {/* 主内容 Tabs */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="affiliate-team-tabs"
          value={activeTab}
          onChange={(v) => setActiveTab(v as "TEAM" | "CHANNELS" | "SAFETY")}
          tabs={[
            { value: "TEAM", label: "成员与配额分配", count: filteredMembers.length },
            { value: "CHANNELS", label: "WhatsApp / 邮箱渠道", count: totalChannels },
            { value: "SAFETY", label: "保护期与流转规则" },
          ]}
        />

        {activeTab === "TEAM" &&
          (filteredMembers.length === 0 ? (
            <EmptyState
              title="没有匹配的团队成员"
              description="尝试清空搜索条件或切换角色筛选。"
              actionLabel="重置筛选"
              onAction={() => {
                setRoleFilter("all");
                setSearchQuery("");
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                    <th className="py-2.5 pr-3 pl-4 whitespace-nowrap">成员与角色</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">授权店铺范围</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">接单状态</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">周 / 月承接配额</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">外联账号与协作模式</th>
                    <th className="px-3 py-2.5 text-right whitespace-nowrap">本月 GMV / 回复率</th>
                    <th className="py-2.5 pr-4 pl-3 text-right whitespace-nowrap">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {filteredMembers.map((member) => {
                    const weekPct = Math.min(
                      100,
                      Math.round((member.weeklyUsed / Math.max(1, member.weeklyLimit)) * 100)
                    );
                    return (
                      <tr
                        key={member.id}
                        onClick={() => openMemberDrawer(member)}
                        className="cursor-pointer bg-white transition-colors hover:bg-[#F7F9FC]"
                      >
                        <td className="py-3 pr-3 pl-4 align-top">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#1F2329]">
                              {member.name}
                            </span>
                            <StatusBadge label={member.role} tone={ROLE_TONE[member.role]} />
                          </div>
                          <div className="mt-0.5 text-[13px] text-slate-500">
                            外显：{member.creatorDisplayName}
                          </div>
                        </td>

                        <td className="px-3 py-3 align-top">
                          <div className="font-medium text-[#1F2329]">{member.regionScope}</div>
                          <div className="mt-0.5 text-[13px] text-slate-500">
                            {member.shops.join(" · ")}
                          </div>
                        </td>

                        <td
                          className="px-3 py-3 align-top whitespace-nowrap [&_span]:whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <NiceSwitch
                            checked={member.acceptingCreators}
                            onCheckedChange={(checked) => handleToggleAccepting(member, checked)}
                            label={member.acceptingCreators ? "正常接单" : "已暂停"}
                          />
                        </td>

                        <td className="px-3 py-3 align-top tabular-nums">
                          <div className="font-medium text-[#1F2329]">
                            周 {member.weeklyUsed} / {member.weeklyLimit} · 月 {member.monthlyUsed}{" "}
                            / {member.monthlyLimit}
                          </div>
                          <div className="mt-1.5 h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#0754AD]"
                              style={{ width: `${weekPct}%` }}
                            />
                          </div>
                          <div className="mt-1 text-[13px] text-slate-500">
                            跟进中 {member.managedCreators} · 保护期 {member.protectedCreators}
                          </div>
                        </td>

                        <td className="px-3 py-3 align-top">
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="inline-flex items-center gap-1 text-slate-700">
                              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                              WA {member.whatsappConnected}/{member.whatsappTotal}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-700">
                              <Mail className="h-3.5 w-3.5 text-[#0754AD]" />
                              邮件 {member.emailConnected}/{member.emailTotal}
                            </span>
                          </div>
                          <div className="mt-1 text-[13px] text-slate-500">{member.workMode}</div>
                        </td>

                        <td className="px-3 py-3 text-right align-top tabular-nums">
                          <div className="font-semibold text-[#1F2329]">{member.monthlyGmv}</div>
                          <div className="mt-0.5 text-[13px] text-[#086B74]">
                            回复率 {member.responseRate}
                          </div>
                        </td>

                        <td
                          className="py-3 pr-4 pl-3 text-right align-top whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => openMemberDrawer(member)}
                            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-[#0754AD] hover:text-[#0754AD]"
                          >
                            <Sliders className="h-3.5 w-3.5 shrink-0" />
                            <span>权限</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}

        {activeTab === "CHANNELS" && (
          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
            {members.map((m) => {
              const waWarn = m.whatsappConnected < m.whatsappTotal;
              return (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 text-[13px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[14px] font-semibold text-[#1F2329]">{m.name}</span>
                      <span className="ml-2 text-slate-500">{m.regionScope}</span>
                    </div>
                    <StatusBadge
                      label={waWarn ? "1 个 WhatsApp 掉线" : "渠道运行正常"}
                      tone={waWarn ? "amber" : "emerald"}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] px-3 py-2.5 tabular-nums">
                    <span>
                      WhatsApp 绑定：{m.whatsappConnected} / {m.whatsappTotal} · Outlook 邮箱：
                      {m.emailConnected} / {m.emailTotal}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNotify(`已触发「${m.name}」的渠道健康检测与重新授权`)}
                      className="cursor-pointer font-medium text-[#0754AD] hover:underline"
                    >
                      {waWarn ? "重新扫码重连" : "检测连通性"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "SAFETY" && (
          <div className="space-y-3 p-4 text-[13px]">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4">
              <div>
                <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1F2329]">
                  <Shield className="h-4 w-4 text-[#0754AD]" />
                  <span>审样通过后自动归属并锁定保护期 (30 天)</span>
                </div>
                <p className="mt-1 text-slate-500">
                  BD 审批通过某达人申样后，自动将达人锁定至该 BD 名下，防止同团队重复发信撞单。
                </p>
              </div>
              <NiceSwitch
                checked={autoClaimOnApprove}
                onCheckedChange={(v) => {
                  setAutoClaimOnApprove(v);
                  onNotify(v ? "已开启审样自动归属保护" : "已关闭审样自动归属保护");
                }}
                label={autoClaimOnApprove ? "已开启" : "已关闭"}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4">
              <div>
                <div className="text-[14px] font-semibold text-[#1F2329]">
                  拒审或超时未跟进自动释放至 AI 公海池
                </div>
                <p className="mt-1 text-slate-500">
                  若达人申样被拒或超过 72 小时无人工回复，自动交由 AI 公海队列重新激活。
                </p>
              </div>
              <NiceSwitch
                checked={autoReleaseOnReject}
                onCheckedChange={(v) => {
                  setAutoReleaseOnReject(v);
                  onNotify(v ? "已开启超时自动回流公海" : "已关闭超时自动回流公海");
                }}
                label={autoReleaseOnReject ? "已开启" : "已关闭"}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-4">
              <div>
                <div className="text-[14px] font-semibold text-[#1F2329]">
                  固定坑位费与低库存强升级拦截
                </div>
                <p className="mt-1 text-slate-500">
                  达人索要固定坑位费或对应 SKU 可售库存低于 20 件时，强制升级人工审批，AI 不得自动放行。
                </p>
              </div>
              <NiceSwitch
                checked={strictProtectionBoundary}
                onCheckedChange={(v) => {
                  setStrictProtectionBoundary(v);
                  onNotify(v ? "已开启预算与库存强拦截规则" : "已放宽拦截规则");
                }}
                label={strictProtectionBoundary ? "已开启" : "已关闭"}
              />
            </div>
          </div>
        )}
      </SectionCard>

      {/* 成员角色与店铺范围居中弹窗 */}
      <SimpleModal
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title={editingMemberId ? `配置成员权限 · ${draftName}` : "新增达人商务成员"}
        subtitle="设置成员角色、可操作店铺范围、AI 协作模式与每周/每月达人承接上限"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveMember}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              保存成员配置
            </button>
          </>
        }
      >
        <div className="space-y-4 text-[13px]">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">成员姓名</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="例如：李思涵"
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">团队角色</label>
              <select
                value={draftRole}
                onChange={(e) => setDraftRole(e.target.value as TeamRoleKind)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              >
                <option value="主管">主管</option>
                <option value="区域管理员">区域管理员</option>
                <option value="团队组长">团队组长</option>
                <option value="商务 BD">商务 BD</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-[#1F2329]">
              达人侧外显署名（用于发信落款）
            </label>
            <input
              type="text"
              value={draftCreatorAlias}
              onChange={(e) => setDraftCreatorAlias(e.target.value)}
              placeholder="例如：Hannah · Brightloom Partnerships"
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-[#1F2329]">授权负责店铺范围</label>
            <div className="grid grid-cols-2 gap-2">
              {ALL_SHOP_NAMES.map((shop) => {
                const checked = draftShops.includes(shop);
                return (
                  <label
                    key={shop}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
                      checked
                        ? "border-[#0754AD] bg-[#F2F7FD]"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <NiceCheckbox
                      checked={checked}
                      onCheckedChange={() => toggleDraftShop(shop)}
                      ariaLabel={`授权店铺 ${shop}`}
                    />
                    <span className="font-medium text-[#1F2329]">{shop}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">每周承接达人上限</label>
              <input
                type="number"
                min={10}
                max={500}
                value={draftWeeklyLimit}
                onChange={(e) => setDraftWeeklyLimit(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">每月承接达人上限</label>
              <input
                type="number"
                min={20}
                max={2000}
                value={draftMonthlyLimit}
                onChange={(e) => setDraftMonthlyLimit(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3">
              <div className="mb-2 font-medium text-[#1F2329]">新达人自动分配</div>
              <NiceSwitch
                checked={draftAccepting}
                onCheckedChange={setDraftAccepting}
                label={draftAccepting ? "正常接单" : "暂停分配"}
              />
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3">
              <div className="mb-1.5 font-medium text-[#1F2329]">AI 协作模式</div>
              <select
                value={draftWorkMode}
                onChange={(e) =>
                  setDraftWorkMode(e.target.value as AffiliateTeamMember["workMode"])
                }
                className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              >
                <option value="AI 辅助托管">AI 辅助托管</option>
                <option value="仅人工跟进">仅人工跟进</option>
              </select>
            </div>
          </div>
        </div>
      </SimpleModal>
    </div>
  );
}
