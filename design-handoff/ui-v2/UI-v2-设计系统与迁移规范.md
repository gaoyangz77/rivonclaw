# TK匠 (TK Copilot) UI v2 设计系统与工程迁移规范

> **适用对象**：Caden 研发团队及前端 Coding Agents（目标仓库：`rivonclaw/apps/panel`）
> **仓库交付分支与目录**：`feat/ui-v2-design-handoff` → `design-handoff/ui-v2/`（含交互预览 HTML、干净 React 源码、Agent 执行指令）
> **已确认技术决策**：`apps/panel` 允许引入 `lucide-react` 与 `@radix-ui/*`（`react-dialog` / `react-select` / `react-switch` / `react-checkbox` / `react-slider`）。
> **视觉方向**：Style 1（字节系大厂工作台风格：高信息密度、平面清晰秩序、零装饰噪音）

---

## 1. 升级原则与非目标

1. **保留既有业务骨架与权限边界**：`routes.tsx` 的 29 条路由路径、权限 `scopes`、宿主能力 `hostSupports()`、数据 Store（MST/GraphQL）及既有功能区块顺序**全部保持不变**。
2. **用位置、对比度与细线替代装饰性拟物**：移除 `tk-v1` 的光学渐变表面（`--tk-v1-canvas-optical`、`--tk-v1-surface-optical`、`--tk-v1-control-optical`）和三层环境阴影（`--tk-v1-elevation-surface`），切换为纯色微差分层 + `1px` 细线（Hairline）。
3. **可读性底线硬约束**：
   - 全站最小字号统一提升至 **`13px`**（淘汰 `11px` / `12px` micro 文本）。
   - 所有金额、数量、转化率、时间、订单号统一启用 `font-variant-numeric: tabular-nums`。
   - 禁止全局 `transition: all` 与静态按钮 `translateY(-1px)` 弹跳。
   - 列表行内状态标签控制在 **1 至 2 个**，避免“彩虹药丸”干扰扫读。

---

## 2. Design Tokens 对照（`tk-v1` -> `tk-v2`）

对应源码真源：`tk-ui-studio/src/design/tokens.ts` 与 `rivonclaw/apps/panel/src/components/design-system/styles/tokens.css`。

### 2.1 色彩语义映射

| 语义角色 | `tk-v1` 旧值 | `tk-v2` 新值 | 说明与使用场景 |
|---|---|---|---|
| 主品牌蓝（Primary CTA / 选中态） | `#4F74F8`（配蓝渐变） | `#0754AD`（纯色） | 主按钮、选中 Tab 下划线、激活导航文字；Hover `#064794` |
| 主品牌浅底（Selected / Soft） | `color-mix` 动态混合 | `#EBF2FC` / 选中行 `#F2F7FD` | 表格/会话列表选中底色、蓝调状态徽章 |
| AI 专属青绿（AI Signal / Switch） | 未独立区分 | `#086B74`（浅底 `#E6F4F5`） | AI 托管开关、AI 摘要/草稿卡片、AI 建议动作 |
| 活跃指示青（Active Rail Dot） | `#2BC4D7` | `#20C4D4` | 侧边栏激活项左侧 `3px` 竖条、工作区激活标签圆点 |
| 画布底色（L0 Canvas） | `#F2F4F6` + 径向渐变 | `#F4F6FA`（纯色） | 主视口背景，绝不加投影或纹理 |
| 侧边栏底色（Sidebar） | `#ECEFF2` | `#F7F9FC` | 与画布微差区分，右边框 `1px solid rgba(226,232,240,0.8)` |
| 顶部标签栏（Workspace Tabs） | 与表面混用 | `#EFF3F8` | `36px` 固定高度，激活标签纯白无底边连接主内容 |
| 卡片与容器表面（L1 Surface） | `#FBFCFD` + 光学渐变 | `#FFFFFF`（纯色） | 区块卡片、表格容器、列表底面 |
| 次级底面（Subtle / Header） | `#EEF1F3` | `#F7F9FC` | 筛选展开条、表头背景、弹窗底部操作栏 |
| 主/次/弱文字 | `#15191F` / `#525B66` / `#626D7A` | `#1F2329` / `#4E5969` / `#64748B` | 对齐飞书/Arco 中文高对比阅读标准 |
| 细线边框（Hairline） | `#D8DDE3` | `rgba(226, 232, 240, 0.85)` | 所有卡片、分隔线统一 `1px` |
| 语义状态色（Badge / Delta） | 饱和实色偏重 | `blue #0754AD/#EBF2FC`、`teal #086B74/#E6F4F5`、`amber #92400E/#FEF3C7`、`rose #BE123C/#FFF1F2`、`emerald #047857/#ECFDF5`、`neutral #475569/#F1F5F9` | 浅底深字，不加粗边框，严禁使用高饱和霓虹底 |
| 图表色板（Recharts） | 各页零散定义 | `["#0754AD", "#086B74", "#20C4D4", "#D97706", "#DC2626", "#64748B"]` | 按顺序取色，关闭无意义入场动画以提升桌面端响应速度 |

### 2.2 字体、圆角与间距映射

| 维度 | `tk-v1` 旧值 | `tk-v2` 新值 | 改造要点 |
|---|---|---|---|
| 字体栈 | `IBM Plex Sans` | `Inter, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif` | 优化中英文混排字重与基线对齐 |
| 页面标题（H1） | `26px / 32px` | `18px / 26px (600)` | 紧凑企业页头，首屏多释放 2 至 3 行有效数据 |
| 区块标题（H2/H3） | `16px / 22px` | `15px / 22px (600)` | 与 `SectionCard` 头部对齐 |
| 正文与表单 | `13px / 20px` | `14px / 20px (400)` | 提升长文本（买家对话、商品知识库）阅读舒适度 |
| 标签/表头/辅助文字 | `11px` ~ `12px` | **`13px / 18px (500)`** | 全站硬底线，不再出现 `< 13px` 字符 |
| KPI 主数值 | 无统一标尺 | `22px / 28px (600, tabular-nums)` | 卡片数字左对齐，变化幅度放右上角小徽章 |
| 圆角体系 | `2 / 4 / 6 / 8 / 12px` | 徽章/Tab `6px`、按钮/输入框 `8px`、卡片/面板 `12px`、弹窗 `16px` | 统一温和圆角，消除硬锐感 |
| 侧边栏宽度 | 默认 `200px` | 展开 `212px`（可拖拽 `184~272px`）、收起 `68px` | 收起态点击分组弹出悬浮二级菜单 |

---

## 3. `tk-v2.css` 覆写方案（零破坏渐进替换）

遵循 `rivonclaw/apps/panel/src/components/design-system/README.md` 的 CSS 所有权约束（不堆砌大单体文件、兼容 `pnpm css:check`）：

1. 在 `apps/panel/src/components/design-system/` 下新增 `tk-v2.css`（仅声明 import 清单）及 `styles/tokens-v2.css`、`styles/overrides-v2.css`。
2. 在 `apps/panel/src/main.tsx` 或根容器上根据特性开关写入 `<html data-tk-ui="v2">`。
3. 在 `styles/tokens-v2.css` 中直接覆写 `--tk-v1-*` 语义变量，即可在不修改业务页 TSX 的情况下完成 70% 视觉升级：

```css
/* apps/panel/src/components/design-system/styles/tokens-v2.css */
:root[data-tk-ui="v2"],
[data-tk-ui="v2"][data-tk-v1-theme="light"] {
  --tk-v1-font-sans:
    "Inter", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;

  /* 平面纯色分层（移除 optical 渐变） */
  --tk-v1-bg-canvas: #f4f6fa;
  --tk-v1-bg-surface: #ffffff;
  --tk-v1-bg-subtle: #f7f9fc;
  --tk-v1-bg-raised: #ffffff;
  --tk-v1-canvas-optical: #f4f6fa;
  --tk-v1-surface-optical: #ffffff;
  --tk-v1-surface-header-optical: transparent;
  --tk-v1-control-optical: #ffffff;
  --tk-v1-surface-highlight: none;
  --tk-v1-highlight: none;

  /* 文字与细线 */
  --tk-v1-fg-default: #1f2329;
  --tk-v1-fg-secondary: #4e5969;
  --tk-v1-fg-muted: #64748b;
  --tk-v1-border-subtle: rgba(226, 232, 240, 0.7);
  --tk-v1-border-default: rgba(226, 232, 240, 0.9);
  --tk-v1-border-strong: #cbd5e1;

  /* 品牌与 AI 信号色 */
  --tk-v1-accent: #0754ad;
  --tk-v1-accent-text: #0754ad;
  --tk-v1-accent-hover: #064794;
  --tk-v1-accent-active: #053b7a;
  --tk-v1-primary-optical: #0754ad;
  --tk-v1-signal: #20c4d4;
  --tk-v2-ai-teal: #086b74;
  --tk-v2-ai-teal-soft: #e6f4f5;
  --tk-v2-primary-soft: #ebf2fc;
  --tk-v2-selected-row: #f2f7fd;

  /* 阴影克制化 */
  --tk-v1-elevation-1: 0 1px 2px rgba(15, 23, 42, 0.03);
  --tk-v1-elevation-surface: 0 1px 2px rgba(15, 23, 42, 0.03);
  --tk-v1-elevation-2: 0 10px 28px -6px rgba(15, 23, 42, 0.14);
  --tk-v1-elevation-3: 0 24px 56px -12px rgba(15, 23, 42, 0.24);

  /* 圆角与最小 13px 字号底线 */
  --tk-v1-radius-2: 8px;
  --tk-v1-radius-3: 8px;
  --tk-v1-radius-4: 12px;
  --tk-v1-radius-5: 16px;
  --tk-v1-type-page-title: 18px;
  --tk-v1-line-page-title: 26px;
  --tk-v1-type-section-title: 15px;
  --tk-v1-line-section-title: 22px;
  --tk-v1-type-body: 14px;
  --tk-v1-type-control: 13px;
  --tk-v1-type-supporting: 13px;
  --tk-v1-type-micro: 13px;
  --tk-v1-shell-content-top: 16px;
  --tk-v1-shell-content-inline: 16px;
  --tk-v1-shell-content-bottom: 16px;
}
```

4. 同步在 `apps/panel/src/styles/foundation.css` 中修复两处历史债务：
   - 将 `button { transition: all var(--transition-fast); }` 改为 `transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);`。
   - 移除 `button:hover:not(:disabled) { transform: translateY(-1px); }` 全局跳动。

---

## 4. 共享原语 1:1 映射表

将原型中已验证的 `PagePrimitives.tsx` 与 `AppShell.tsx` 逐项映射回 `rivonclaw/apps/panel/src/components/design-system/`：

| 原型组件（`tk-ui-studio`） | 生产组件（`rivonclaw`） | 升级改动点 |
|---|---|---|
| `AppShell`（左侧栏 + 顶栏标签） | `layout/Layout.tsx` + `TkHierarchicalNav` + `TkWorkspaceTabs` | 侧栏底色改 `#F7F9FC`；保持客户端一级紧凑结构（`客服 >`、`达人联盟 >`、`扩展 >` 默认不纵向展开全部子项，悬停或点击弹出右侧二级菜单 Flyout）；激活项加纯白背景、`1px` 细边及左侧 `3px #20C4D4` 竖条；`TkWorkspaceTabs` 底色改 `#EFF3F8`、高度 `36px`、激活项加 `#20C4D4` 圆点。 |
| `PageHeader` | `TkPageHeader`（配合 `TkPageFrame`） | 标题字号从 `26px` 收敛为 `18px`；支持单行右侧内联 `filters` + `actions`；可选 `extraRow` 承接二级筛选展开条，减少页面顶部浪费高度。 |
| `SectionCard` | `TkPanel` / `TkSection` + `TkPanelHeader` / `TkPanelBody` | 去渐变与三层阴影，改为纯白 `12px` 圆角 + `1px` 细线；Header 底边用 `1px #F1F5F9` 分隔。 |
| `KpiStatCard` | `TkMetric` | 统一三行结构：顶部 `13px` 灰标签 + 右上角语义增量徽章 -> 中部 `22px tabular-nums` 主值 -> 底部 `13px` 补充说明。 |
| `UnderlineTabs` | `TkTabs` (`variant="line"`) | `40px` 高度，底部 `2px #0754AD` 指示条；高优计数（如升级待处理）使用浅红圆角数字 `bg-rose-50 text-rose-700`，普通计数用浅灰或蓝字。 |
| `StatusBadge` | `TkBadge` / `TkStatus` | 统一 6 种克制语义色（`neutral / blue / teal / amber / rose / emerald`），字体 `13px`，单行不换行。 |
| `EmptyState` | `TkEmptyState` | `44px` 浅灰圆角图标底座 + `14px` 粗标题 + `13px` 说明 + `#0754AD` 主行动按钮。 |
| `SearchInput` | `TkInput`（新增 `clearable` 与前置搜索图标） | 固定 `34px` 高度，聚焦边框 `#0754AD`，输入非空时展示右侧清空按钮。 |
| `SimpleModal`（居中分级弹窗） | `TkModal` + `TkModalHeader` + `TkPanelFooter`（`Overlays.tsx`） | **全站严禁使用右侧滑出抽屉（Zero Side Drawers）**，与 `rivonclaw/apps/panel/src/components/design-system/Overlays.tsx` 保持 100% 形态一致（仅居中 `TkModal` + 轻量 `TkPopover`）。统一五档宽度：`sm` (`440px` 确认/短表单)、`md` (`560px` 标准表单)、`lg` (`760px` 配置/日志/向导)、`xl` (`960px` 详情与审核)、`2xl` (`1160px` 店铺/达人活动/商品知识库宽体工作台，对齐生产 `ShopDrawer.tsx` 的 `<TkModal maxWidth={1680}>`)；均限制 `max-w-[calc(100vw-2rem)]` 与 `max-h-[88vh]`，固定顶栏（含可选 `headerSlot`）+ 内部单滚动体 + `#F7F9FC` 固定底栏。 |
| `ShopSelect` / `NiceSwitch` / `NiceCheckbox` / `SegmentedTabs` | `inputs/Select` / `TkSwitch` / `TkCheckbox` / `TkSegmented` | AI 开关激活色统一为 AI Teal `#086B74`；选择框与勾选框激活色统一为 `#0754AD`；分段切换保持 `32px` 轻底滑块。 |

---

## 5. 全站 29 个页面布局与信息密度改造清单

### 5.1 核心工作台与店铺运营（4 页）

| 路由 | 页面名称 | 关键布局与密度升级要点 |
|---|---|---|
| `/` | 对话（`ChatPage` / `AgentChatPage`） | 保持左右分栏（左会话列表含置顶/归档/搜索 + 右主对话流）；工具调用卡片统一为可折叠浅底卡片（AI Teal 标识）；输入区整合模型/店铺上下文与快捷诊断指令。 |
| `/commerce/shops` | 店铺管理（`EcommercePage`） | 顶部 KPI 概览行 + Token 到期预警横幅 + 按品牌分组的店铺列表（支持行内备注编辑、OAuth 授权弹窗、居中宽弹窗 `2xl` 店铺详情工作台，严格对齐 `ShopDrawer.tsx` 4 标签页与左侧锚点结构）。 |
| `/commerce/shop-analytics` | 店铺分析（`ShopAnalyticsPage`） | 紧凑页头放时间范围与多店筛选；4 卡 KPI 概览 + 8 指标可切换 Recharts 趋势图 + 市场 SPS 诊断折叠卡 + 可排序 Top SKU 明细表。 |
| `/commerce/product-knowledge` | 商品知识库（`ProductKnowledgePage`） | KPI 行 + 3 段式知识完整度进度条列表；居中宽弹窗 `2xl`（对齐 `product-knowledge-management-modal`）集成 3 标签 Markdown 编辑器/实时预览、客服与达人 AI 同步开关及跨店 Seller SKU 绑定。 |

### 5.2 客服套件（5 页）

| 路由 | 页面名称 | 关键布局与密度升级要点 |
|---|---|---|
| `/commerce/customer-service/conversations` | 客服对话（基准标杆页） | 单行页头（店铺/搜索/折叠筛选/刷新）+ 4 态下划线 Tab + 可拖拽平面会话列表（每行至多 1 个核心徽章）+ 单行详情头（AI 开关 / 翻译 / 订单 / `···` 更多菜单）+ 紧凑气泡流 + 输入区 + 升级处理弹窗。 |
| `/commerce/customer-service/after-sales` | 售后审核（`AfterSaleReviewPage`） | 状态 Tab + 店铺/关键词筛选 + 售后审核队列扁平表；点击行打开居中弹窗 `xl`（对齐 `AfterSaleDetailModal`），内嵌双栏布局（AI 决策建议/订单证据 + 物流侧栏）及批准/驳回底栏。 |
| `/commerce/customer-service/bad-reviews` | 差评管理（`BadReviewManagementPage`） | 星级/状态筛选 + 差评列表（展示星级、买家原文与中文译文、关联订单）；居中弹窗 `lg`（对齐 `BadReviewDetailModal`）支持 AI 生成安抚回复草稿、私信触达与结案标记。 |
| `/commerce/customer-service/performance` | 客服绩效（`CustomerServicePerformancePage`） | 日期/店铺筛选 + 4 卡 KPI（AI 解决率 / 平均首响 / 升级率 / 满意度）+ Recharts 响应与解决趋势图 + 店铺/成员绩效表。 |
| `/commerce/customer-service/experiments` | 实验分析（`CustomerServiceExperimentsPage`） | A/B 策略实验切换器 + 核心指标对照卡 + Recharts 提升趋势图 + 居中弹窗 `lg` 展示实验组阶段规则与话术配置。 |

### 5.3 达人联盟套件（8 页）

| 路由 | 页面名称 | 关键布局与密度升级要点 |
|---|---|---|
| `/commerce/affiliate/campaigns` | 达人活动 | KPI 汇总 + 活动列表（佣金率/样品预算/AI 自动建联开关）+ 居中宽弹窗 `2xl` 活动详情（严格对齐 `AffiliateCampaignPage.tsx`：商品与佣金策略 + 每日筛选转化漏斗与失败分流 + `AffiliateCampaignCreatorListPanel` 达人列表）及居中弹窗 `lg` 创建/编辑向导。 |
| `/commerce/affiliate/attention` | 待处理建联 | 全高双栏工作台（复用客服对话平面列表密度）：筛选 Tab + 高优达人列表 + 谈单对话与寄样审批面板 + AI 回复草稿一键采纳。 |
| `/commerce/affiliate/manual-workbench` | 人工建联工作台 | 全高双栏工作台：待外呼达人队列 + 话术模板选择 + 邀约与跟进编辑区 + 批量邀约操作条。 |
| `/commerce/affiliate/creators` | 达人库 | 多维筛选栏（类目/粉丝段/GMV/匹配分）+ 高密数据表（数字右对齐 `tabular-nums`）+ 居中弹窗 `xl` 达人档案与一键邀约。 |
| `/commerce/affiliate/history` | 合作记录 | 生命周期状态 Tab（已邀约/已回复/已寄样/已发布/已出单）+ 履约追踪表 + 居中弹窗 `xl` 物流与带货视频详情。 |
| `/commerce/affiliate/analytics` | 达人分析 | 4 卡 KPI（回复率/寄样履约率/带货 GMV/ROI）+ Recharts 转化漏斗与 GMV 趋势图 + Top 达人贡献榜。 |
| `/commerce/affiliate/team` | 团队管理 | BD/组长/区域管理员列表 + 配额与业绩指标 + 居中弹窗 `md` 角色与店铺权限范围配置。 |
| `/commerce/affiliate/intelligence` | 达人情报 | 爆款视频/钩子拆解与竞品达人信号卡片 + 类目机会雷达 + 一键加入关注清单/发起建联。 |

### 5.4 经营与自动化（4 页）

| 路由 | 页面名称 | 关键布局与密度升级要点 |
|---|---|---|
| `/commerce/ads` | 广告管理 | 广告账户/店铺选择器 + 4 卡 KPI（花费/GMV/ROAS/CPA）+ Recharts 花费与 ROAS 双轴趋势 + 计划启停表与居中弹窗 `md` 预算调整。 |
| `/commerce/inventory` | 库存管理 | 仓库/店铺/库存状态筛选 + SKU 可售天数与低库存预警表 + 居中弹窗 `lg` 补货建议与到岸成本计算。 |
| `/automation/crons` | 定时任务 | 任务列表（Cron 表达式/下次执行/启停开关/立即执行）+ 居中弹窗 `lg` 执行日志与新建/编辑定时任务。 |
| `/connections/channels` | 消息渠道 | 飞书/企微/微信机器人与 Webhook 卡片网格 + 连接健康状态徽章 + 居中弹窗 `lg` 测试推送与通道配置。 |

### 5.5 拓展、账户与规范（8 页）

| 路由 | 页面名称 | 关键布局与密度升级要点 |
|---|---|---|
| `/automation/skills` | 技能 | 已安装与可启用 AI 技能卡片/列表 + 开关控制 + 居中弹窗 `lg` 参数配置。 |
| `/connections/extensions` | 插件 | 语音转写（STT）及桌面拓展卡片 + 运行状态 + 详细设置。 |
| `/account/usage` | 模型用量 | Token 与费用 KPI 卡 + Recharts 每日消耗趋势 + 分模型用量明细表。 |
| `/account/billing` | 账单 | 当前套餐与额度进度条 + 升级方案对比卡 + 居中弹窗 `md` 订阅结账与店铺服务详情 + 历史账单表。 |
| `/account/settings` | 设置 | 分类设置区块（通用/语言/主题/模型连接/通知/隐私），使用统一 `TkFormStack` + Radix Switch/Select。 |
| `/account/profile` | 账号 | 个人资料、团队成员与权限 Scope 标签 + 居中弹窗 `lg` 新建/编辑成员权限 + 安全退出管理。 |
| `/onboarding` | 新手引导 | 4 步向导式落地流程（登录账号 -> 绑定 TikTok Shop -> 配置 AI 客服规则 -> 开启达人建联），每步直达对应业务页。 |
| `/design-system` | 设计系统 | 交互式活规范画廊：实时展示全套色彩 Token、字号标尺、按钮、徽章、Radix 表单控件、居中分级弹窗（`sm/md/xl`）、表格与空态。 |

---

## 6. Feature-Flag 大爆炸上线 Checklist

推荐采用 **单一特性开关（Big-Bang Switch）** 完成全站统一切换，避免新旧两套视觉混排产生割裂感：

- [ ] **Step 1 · 开关与 Token 接入**
  - 在 Panel `appSettings` 增加 `uiVersion: "v1" | "v2"`（支持 URL 参数 `?ui=v2` 或本地开关实时预览）。
  - 根元素同步写入 `data-tk-ui="v2"`，加载 `tk-v2.css`（包含 `tokens-v2.css` 与 `overrides-v2.css`）。
  - 清理 `styles/foundation.css` 中的全局 `transition: all` 与按钮 hover 弹跳。
- [ ] **Step 2 · 壳层与核心原语升级**
  - 更新 `Layout.tsx`、`TkHierarchicalNav`、`TkWorkspaceTabs` 的颜色、激活指示条与间距。
  - 在 `Overlays.tsx` 统一 `TkModal` 五档尺寸规范（`sm/md/lg/xl/2xl`，零侧滑抽屉）；对齐 `TkPageHeader`（18px 紧凑头）、`TkTabs`、`TkBadge`、`TkMetric`、`TkEmptyState`。
  - 更新 `/design-system` 页面同步展示 v2 全套原语与状态，供研发与产品验收。
- [ ] **Step 3 · 核心高频工作台精修**
  - 重点回归 `CustomerServiceConversationsPage`、`AffiliateAttention`、`AffiliateManualWorkbench` 与 `ChatPage` 的分栏拖拽、消息流密度、Popover 定位与输入区交互。
  - 核对所有表格与卡片中无 `< 13px` 字体，所有数字列开启 `tabular-nums`。
- [ ] **Step 4 · 自动化质量门禁**
  - 运行 `pnpm css:check` 确保零无主样式、零裸色值违例。
  - 运行 `pnpm typecheck` 与单元测试（`Primitives.test.tsx`、`Overlays.test.tsx`、`HierarchicalNav.test.tsx`、`WorkspaceTabs.test.tsx`）。
  - 在 `1440×900` 与 `1280×800` 两个标准视口下遍历 29 条路由，验证零 Console Error、零水平溢出（`scrollWidth <= innerWidth`）及中英文标签不截断。
- [ ] **Step 5 · 灰度与全量切流**
  - 内部账号与种子客户开启 `uiVersion = "v2"` 试用 3 至 5 天收集反馈。
  - 全量默认切至 `v2`，保留回退开关 1 个发版周期后下线 `tk-v1` 废弃样式。
