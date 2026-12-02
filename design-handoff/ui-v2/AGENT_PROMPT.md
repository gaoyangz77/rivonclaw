# TK匠 UI v2 Coding Agent 1:1 迁移执行指令

## 1. 任务目标与唯一参考真源
请将 `rivonclaw/apps/panel` 从当前 `tk-v1` 视觉体系整包升级为 **TK匠 UI v2（字节系大厂风格 Style 1）**。在独立发布分支上完成全部页面与组件迁移后再一次性合入 `main`，严禁在生产分支留下新旧混杂的半成品页面。

请以以下同仓目录为**唯一视觉与交互参考真源**：
- 工程迁移总纲：`design-handoff/ui-v2/UI-v2-设计系统与迁移规范.md`
- 高保真 React 源码：`design-handoff/ui-v2/prototype/src/`（tokens 见 `src/design/tokens.ts`，壳层与基础组件见 `src/components/shell/`，29 页业务参考见 `src/pages/{core,cs,affiliate,ops,system}/`）

---

## 2. 已批准依赖与组件升级方式
- **允许在 `apps/panel` 安装引入**：`lucide-react` 与 `@radix-ui/react-dialog`、`@radix-ui/react-select`、`@radix-ui/react-switch`、`@radix-ui/react-checkbox`、`@radix-ui/react-slider`。
- **样式体系**：遵循 `apps/panel/ARCHITECTURE.md` 与 `check-panel-css-usage.mjs` / `check-panel-css-graph.mjs` 规则，按 `UI-v2-设计系统与迁移规范.md` 新建/更新 `tk-v2.css` 与 `apps/panel/src/components/design-system/`。

---

## 3. 分阶段实施步骤

### 阶段一：升级设计系统底座与全局壳层
1. **Tokens 与基础组件**（`apps/panel/src/components/design-system/`）：
   - 切换为 Style 1 纯色分层色板：主蓝 `#0754AD`（Hover `#064794`）、AI 专属青 `#086B74`（浅底 `#E6F4F5`）、激活点青 `#20C4D4`、画布 `#F4F6FA`、侧栏 `#F7F9FC`、卡片 `#FFFFFF`、细线 `rgba(226, 232, 240, 0.85)`、主文字 `#1F2329`。
   - 全站最小字号 `>= 13px`，数字/金额/时间/单号统一启用 `tabular-nums`，严禁使用 `transition: all`。
2. **弹窗体系硬约束（严禁右侧滑出抽屉）**：
   - 全站统一沿用居中 `TkModal` + `TkPopover` + `TkConfirmDialog`。
   - 为 `TkModal` 对齐 5 档居中宽度规范：`sm (440px)`、`md (560px)`、`lg (760px)`、`xl (960px)`、`2xl (1160px)`，均受 `max-width: calc(100vw - 2rem)` 与 `max-height: 88vh` 约束，固定页头与可选粘性页脚。
3. **全局壳层**（`apps/panel/src/layout/Layout.tsx` & `WorkspaceTabs.tsx`）：
   - 保持紧凑左侧边栏（支持折叠与拖拽调整宽度），`客服 >`、`达人联盟 >`、`扩展 >` 保持右侧浮层二级菜单，不纵向展开撑满侧栏；顶部工作区标签栏高度收紧为 `36px`。

### 阶段二：按模块 1:1 精修 29 个业务页面
对照 `design-handoff/ui-v2/prototype/src/pages/` 逐模块完成视图重绘与信息降噪：
1. **核心与店铺**（`core/`）：`对话`、`店铺管理`（含 2xl 居中店铺详情弹窗）、`店铺分析`、`商品知识库`（含 2xl 居中知识卡工作室弹窗）。
2. **客服中心**（`cs/`）：`客服对话`（精简左列表去框线 + 右头部 8 按钮收口为 AI 托管/翻译/订单/`···` 更多菜单 + 升级详情居中弹窗）、`售后审核`、`差评管理`、`客服绩效`、`实验分析`。
3. **达人联盟**（`affiliate/`）：`达人活动`（3 段式卡片 + 4 格 KPI 横条 + 2xl 居中 Campaign 详情漏斗弹窗）、`待处理建联`、`人工建联工作台`、`达人库`、`合作记录`、`达人分析`、`团队管理`、`达人情报`。
4. **运营与自动化**（`ops/`）：`广告管理`、`库存管理`、`定时任务`、`消息渠道`。
5. **系统、账号与规范**（`system/`）：`技能`、`插件扩展`、`模型用量`、`账单订阅`、`系统设置`、`账号成员`、`新手引导`、`设计系统`。

---

## 4. 不可突破的业务铁律
1. **严禁破坏既有业务逻辑**：只改造视图、组件、样式与局部交互呈现，严禁改动原有 Apollo GraphQL Query/Mutation、MobX-State-Tree store 结构、`host/` 双端桥接逻辑、权限 `scopes` 判定与路由注册路径。
2. **8 语种 i18n 严格对齐**：任何新增、修改或拆分的文案 key 必须同步更新 `en / zh / de / es / fr / id / it / th` 全部 8 个语种文件，不可仅改中英文。
3. **跨页面信息密度克制**：每条列表行最多保留 1 至 2 个核心状态标签，避免饱和色药丸堆砌；低频动作收进 `···` 更多菜单。

---

## 5. 验收与门禁命令
每完成一个模块及最终合入前，必须在仓库根目录执行并通过：
1. `pnpm --filter @rivonclaw/panel lint`（含 `oxlint`、架构边界校验、`check-panel-css-usage.mjs` 与 `check-panel-css-graph.mjs`）
2. `pnpm --filter @rivonclaw/panel test`（含 `i18n/languages.test.ts` 与路由/组件单测）
3. `pnpm --filter @rivonclaw/panel build` 与 `pnpm --filter @rivonclaw/panel build:web`
4. 启动面板并在桌面端与 Web 端校验核心页面在 `1440×900` 与 `1280×800` 下 **0 控制台报错、0 横向滚动溢出、所有弹窗居中无裁切**。
