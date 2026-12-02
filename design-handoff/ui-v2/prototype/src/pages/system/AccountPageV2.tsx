import { useMemo, useState } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import {
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  UserCheck,
  UserPlus,
} from "lucide-react";
import {
  EmptyState,
  PageHeader,
  SearchInput,
  SectionCard,
  SimpleModal,
  StatusBadge,
} from "../../components/shell/PagePrimitives";
import {
  INITIAL_RUN_PROFILES,
  INITIAL_SURFACES,
  INITIAL_TEAM_MEMBERS,
  type SystemPageProps,
  type TeamMemberItem,
} from "./systemMockData";

const ALL_PERMISSION_SCOPES = [
  "客服对话",
  "售后工单",
  "中差评挽回",
  "商品知识库",
  "客服绩效",
  "达人推广计划",
  "达人工作台",
  "合作达人库",
  "样品审批",
  "店铺分析",
  "广告管理",
  "库存管理",
  "定时任务",
];

function CompactSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        aria-label={ariaLabel}
        className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] hover:border-slate-300 focus:border-[#0754AD] focus:outline-none"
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
          className="z-50 min-w-[240px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          <Select.Viewport>
            {options.map((opt) => (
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
  );
}

export function AccountPageV2({ onNotify, onNavigate }: SystemPageProps) {
  const [inviteCopied, setInviteCopied] = useState(false);
  const [aiLocale, setAiLocale] = useState("ZH");
  const [timeZone, setTimeZone] = useState("Asia/Shanghai");
  const [defaultRunProfileId, setDefaultRunProfileId] = useState("rp-default");

  const [members, setMembers] = useState<TeamMemberItem[]>(INITIAL_TEAM_MEMBERS);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberDrawerOpen, setMemberDrawerOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftEmail, setDraftEmail] = useState("");
  const [draftRole, setDraftRole] = useState("客服专员");
  const [draftScopes, setDraftScopes] = useState<string[]>(["客服对话", "商品知识库"]);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const inviteCode = "TKJ-PRO-8842";

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q),
    );
  }, [members, memberSearch]);

  const deletingMember = useMemo(
    () => members.find((m) => m.id === confirmDeleteId) ?? null,
    [members, confirmDeleteId],
  );

  function handleCopyInvite() {
    navigator.clipboard?.writeText(inviteCode).catch(() => {});
    setInviteCopied(true);
    onNotify(`已复制伙伴邀请码：${inviteCode}`);
    window.setTimeout(() => setInviteCopied(false), 1500);
  }

  function openCreateMember() {
    setEditingMemberId(null);
    setDraftName("");
    setDraftEmail("");
    setDraftRole("客服专员");
    setDraftScopes(["客服对话", "售后工单", "商品知识库"]);
    setMemberDrawerOpen(true);
  }

  function openEditMember(member: TeamMemberItem) {
    setEditingMemberId(member.id);
    setDraftName(member.name);
    setDraftEmail(member.email);
    setDraftRole(member.role);
    setDraftScopes(member.scopes);
    setMemberDrawerOpen(true);
  }

  function toggleScope(scope: string) {
    setDraftScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  }

  function handleSaveMember() {
    if (!draftName.trim() || !draftEmail.trim()) {
      onNotify("请填写成员姓名与登录邮箱");
      return;
    }
    if (editingMemberId) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMemberId
            ? { ...m, name: draftName.trim(), email: draftEmail.trim(), role: draftRole, scopes: draftScopes }
            : m,
        ),
      );
      onNotify(`已更新成员「${draftName.trim()}」的权限配置`);
    } else {
      const next: TeamMemberItem = {
        id: `mem-${Date.now()}`,
        name: draftName.trim(),
        email: draftEmail.trim(),
        role: draftRole,
        status: "active",
        createdAt: "2026-12-01",
        lastActive: "尚未登录",
        scopes: draftScopes,
      };
      setMembers((prev) => [next, ...prev]);
      onNotify(`已创建子账号「${next.name}」并发送激活邮件`);
    }
    setMemberDrawerOpen(false);
  }

  function toggleMemberStatus(member: TeamMemberItem) {
    const nextStatus = member.status === "active" ? "disabled" : "active";
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m)),
    );
    onNotify(`${nextStatus === "active" ? "已启用" : "已停用"}成员「${member.name}」`);
  }

  function handleConfirmDeleteMember() {
    if (!deletingMember) return;
    setMembers((prev) => prev.filter((m) => m.id !== deletingMember.id));
    onNotify(`已移除团队子账号「${deletingMember.name}」`);
    setConfirmDeleteId(null);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="账号与成员"
        subtitle="管理主账号资料、AI 全局语言时区、子账号角色权限范围以及工具权限面配置。"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("/account/billing")}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              订阅与账单
            </button>
            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-[13px] font-medium text-rose-700 transition-colors hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              退出登录
            </button>
          </div>
        }
      />

      {/* 1. Profile Card */}
      <SectionCard>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0754AD] text-[18px] font-semibold text-white">
                G
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[16px] font-semibold text-[#1F2329]">潘可登 · Golden</span>
                  <StatusBadge label="主账号 Owner" tone="blue" />
                  <StatusBadge label="专业团队版 Pro" tone="teal" />
                </div>
                <div className="mt-0.5 text-[13px] text-slate-500">
                  golden@brightloom.co · Brightloom 跨境运营主体
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNotify("已向绑定邮箱发送密码重置链接")}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                安全与密码
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-3.5 py-2.5">
              <div className="text-[13px] text-slate-500">当前订阅方案</div>
              <div className="mt-1 text-[14px] font-semibold text-[#1F2329]">专业团队版 Pro</div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-3.5 py-2.5">
              <div className="text-[13px] text-slate-500">注册时间</div>
              <div className="mt-1 text-[14px] font-semibold text-[#1F2329] tabular-nums">
                2026-06-12
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-3.5 py-2.5">
              <div className="text-[13px] text-slate-500">套餐有效期至</div>
              <div className="mt-1 text-[14px] font-semibold text-[#1F2329] tabular-nums">
                2027-01-15
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-3.5 py-2.5">
              <div className="text-[13px] text-slate-500">渠道推荐邀请码</div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="font-mono text-[14px] font-semibold text-[#0754AD]">
                  {inviteCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/70"
                >
                  {inviteCopied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {inviteCopied ? "已复制" : "复制"}
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-semibold text-[#1F2329]">
                本周账号共享模型额度
                <span className="ml-2 font-normal text-slate-500">自然周重置</span>
              </span>
              <span className="text-slate-500 tabular-nums">下次重置：2026-12-07 00:00</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-[#086B74]" style={{ width: "66%" }} />
              </div>
              <span className="shrink-0 text-[13px] font-semibold text-[#086B74] tabular-nums">
                剩余 34%
              </span>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 2. Account Preferences */}
      <SectionCard
        title="AI 输出语言与工作时区"
        subtitle="账号级全局设置，团队成员默认继承主账号时区与报告输出语言"
        actions={
          <button
            type="button"
            onClick={() => onNotify("已保存账号 AI 输出语言与工作时区")}
            className="h-8 cursor-pointer rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
          >
            保存偏好
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1F2329]">AI 报告与总结语言</label>
            <CompactSelect
              ariaLabel="AI 报告与总结语言"
              value={aiLocale}
              onChange={setAiLocale}
              options={[
                { value: "ZH", label: "简体中文（客服译文与运营日报默认中文）" },
                { value: "EN", label: "English（全英文输出）" },
                { value: "DE", label: "Deutsch（德语站点团队）" },
              ]}
            />
            <span className="text-[13px] text-slate-500">
              独立于客户端界面语言，买家外语回复仍按目标站点语言自动适配。
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1F2329]">账号业务统计时区</label>
            <CompactSelect
              ariaLabel="账号业务统计时区"
              value={timeZone}
              onChange={setTimeZone}
              options={[
                { value: "Asia/Shanghai", label: "UTC+08:00 北京 / 上海时间" },
                { value: "America/Los_Angeles", label: "UTC-08:00 美西洛杉矶（TikTok 美区）" },
                { value: "Europe/London", label: "UTC+00:00 伦敦时间（TikTok 英区）" },
                { value: "Europe/Berlin", label: "UTC+01:00 柏林时间（TikTok 德区）" },
              ]}
            />
            <span className="text-[13px] text-slate-500">
              用于定时任务触发、模型日用量切分与客服绩效日报归档。
            </span>
          </div>
        </div>
      </SectionCard>

      {/* 3. Team Members & Permission Scopes */}
      <SectionCard
        title="团队成员与权限范围"
        subtitle="子账号按角色权限范围控制侧边栏可见模块，支持主账号一键切换视角核查"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={memberSearch}
              onChange={setMemberSearch}
              placeholder="搜索姓名、邮箱或角色"
              className="w-[220px]"
            />
            <button
              type="button"
              onClick={openCreateMember}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              新建子账号
            </button>
          </div>
        }
      >
        {filteredMembers.length === 0 ? (
          <EmptyState
            title="未找到匹配的团队成员"
            description="尝试调整搜索关键词，或点击右上角新建团队子账号。"
            actionLabel="清空搜索"
            onAction={() => setMemberSearch("")}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-[#1F2329]">{member.name}</span>
                    <StatusBadge
                      label={member.status === "active" ? "正常启用" : "已停用"}
                      tone={member.status === "active" ? "emerald" : "neutral"}
                    />
                    <StatusBadge label={member.role} tone="blue" />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={member.status !== "active"}
                      onClick={() => onNotify(`已切换至「${member.name}」成员视角预览`)}
                      className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-slate-500" />
                      切换登录
                    </button>
                    {!member.isBusinessDeveloper && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditMember(member)}
                          className="h-7.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          编辑权限
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMemberStatus(member)}
                          className="h-7.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {member.status === "active" ? "停用" : "启用"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(member.id)}
                          className="h-7.5 cursor-pointer rounded-lg border border-rose-200 bg-white px-2.5 text-[13px] font-medium text-rose-700 hover:bg-rose-50"
                        >
                          移除
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-500">
                  <span>{member.email}</span>
                  <span className="tabular-nums">创建于 {member.createdAt}</span>
                  <span>最近活跃：{member.lastActive}</span>
                </div>

                {member.isBusinessDeveloper && (
                  <div className="text-[13px] text-[#086B74]">
                    该成员由「达人联盟 / 团队与配置」同步管理，可在达人团队页调整分配店铺。
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {member.scopes.map((scope) => (
                    <span
                      key={scope}
                      className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[13px] font-medium text-slate-700"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* 4. Surfaces & Run Profiles */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SectionCard
          title="工具权限面（Surfaces）"
          subtitle="限制不同业务场景下 AI 智能体可调用的工具集合"
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNotify("已刷新云端工具清单（共 28 项工具）")}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                刷新工具
              </button>
              <button
                type="button"
                onClick={() => onNotify("已打开新建工具权限面向导")}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0754AD] px-2.5 text-[13px] font-medium text-white hover:bg-[#064794]"
              >
                <Plus className="h-3.5 w-3.5" />
                新建
              </button>
            </div>
          }
        >
          <div className="flex flex-col gap-3">
            {INITIAL_SURFACES.map((surface) => (
              <div
                key={surface.id}
                className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#0754AD]" />
                    <span className="text-[14px] font-semibold text-[#1F2329]">{surface.name}</span>
                    {surface.isSystem && <StatusBadge label="系统预置" tone="neutral" />}
                    {surface.isDefault && <StatusBadge label="无限制" tone="teal" />}
                  </div>
                  <span className="text-[13px] text-slate-500 tabular-nums">
                    关联 {surface.profileCount} 个运行配置
                  </span>
                </div>
                {surface.allowedTools.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {surface.allowedTools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[13px] text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="默认运行配置（Run Profiles）"
          subtitle="为对话工作台指定默认生效的工具集与权限边界"
        >
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-semibold text-[#1F2329]">新会话默认运行配置</label>
              <CompactSelect
                ariaLabel="新会话默认运行配置"
                value={defaultRunProfileId}
                onChange={(v) => {
                  setDefaultRunProfileId(v);
                  onNotify("已更新默认运行配置");
                }}
                options={INITIAL_RUN_PROFILES.map((p) => ({
                  value: p.id,
                  label: `${p.name}（${p.surfaceName}）`,
                }))}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {INITIAL_RUN_PROFILES.map((profile) => (
                <div
                  key={profile.id}
                  className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#1F2329]">
                        {profile.name}
                      </span>
                      {profile.id === defaultRunProfileId && (
                        <StatusBadge label="当前默认" tone="blue" />
                      )}
                    </div>
                    <span className="text-[13px] text-slate-500">{profile.surfaceName}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {profile.selectedTools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-[13px] text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Create / Edit Member Modal */}
      <SimpleModal
        open={memberDrawerOpen}
        onOpenChange={setMemberDrawerOpen}
        size="lg"
        title={editingMemberId ? "编辑成员权限" : "新建团队子账号"}
        subtitle="配置子账号登录信息与侧边栏可见业务范围"
        footer={
          <>
            <button
              type="button"
              onClick={() => setMemberDrawerOpen(false)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveMember}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              保存成员
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1F2329]">成员姓名</label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="例如：张若琳"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1F2329]">登录邮箱</label>
            <input
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              placeholder="member@company.com"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1F2329]">岗位角色</label>
            <CompactSelect
              ariaLabel="选择岗位角色"
              value={draftRole}
              onChange={setDraftRole}
              options={[
                { value: "客服主管", label: "客服主管" },
                { value: "客服专员", label: "客服专员" },
                { value: "达人商务 BD", label: "达人商务 BD" },
                { value: "店铺运营专员", label: "店铺运营专员" },
              ]}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[13px] font-semibold text-[#1F2329]">
              功能模块授权范围（已选 {draftScopes.length} 项）
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3">
              {ALL_PERMISSION_SCOPES.map((scope) => {
                const checked = draftScopes.includes(scope);
                return (
                  <label
                    key={scope}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-slate-700 hover:bg-white"
                  >
                    <Checkbox.Root
                      checked={checked}
                      onCheckedChange={() => toggleScope(scope)}
                      className="flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-slate-300 bg-white data-[state=checked]:border-[#0754AD] data-[state=checked]:bg-[#0754AD]"
                    >
                      <Checkbox.Indicator className="text-white">
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span>{scope}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </SimpleModal>

      {/* Delete Member Confirm */}
      <Dialog.Root
        open={confirmDeleteId !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[420px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              移除团队子账号
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              确定移除成员「{deletingMember?.name}」（{deletingMember?.email}）吗？移除后该账号将立即失效，但历史客服与达人操作记录会被保留。
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteMember}
                className="h-8.5 cursor-pointer rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white hover:bg-rose-700"
              >
                确认移除
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Logout Confirm */}
      <Dialog.Root open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[400px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              退出当前账号
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              退出登录后将暂停当前桌面端的云端同步，但不影响已在云端运行的店铺定时任务。确认退出吗？
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setLogoutDialogOpen(false)}
                className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutDialogOpen(false);
                  onNotify("已安全退出登录，跳转至欢迎引导页");
                  onNavigate("/onboarding");
                }}
                className="h-8.5 cursor-pointer rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white hover:bg-rose-700"
              >
                确认退出
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
