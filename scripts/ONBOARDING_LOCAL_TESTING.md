# Onboarding 本地沙盒测试指南（测试账号、店铺与商品 ID 清单）

本文档记录如何在不污染真实账号及 `staging` 数据的前提下，一键启动 TK匠 Web 本地引导沙盒环境，验证从「0 店铺首次激活 → 模拟 OAuth 授权 → 达人建联 4 步向导 → AI 客服 4 步向导（含模拟微信/飞书通道）→ 店群批量规则与单店例外」的完整流程。

---

## 1. 启动与重启本地测试环境

脚本位于 [`scripts/dev-web-onboarding-sandbox.mjs`](./dev-web-onboarding-sandbox.mjs)，并在根目录 [`package.json`](../package.json) 注册了 `dev:web:onboarding-sandbox`。脚本启动 Panel Vite dev 时会自动注入 `VITE_AGENT_CHAT=1` 与 `VITE_AGENT_CHANNELS=1`。

```bash
# 1. 若端口 5190 / 5191 / 5192 被占用，先清端口
lsof -ti :5190 -i :5191 -i :5192 | xargs kill -9 2>/dev/null || true

# 2. 在 rivonclaw 仓库根目录启动沙盒（默认读取同级 ../easyclaw-server/web）
node scripts/dev-web-onboarding-sandbox.mjs
# 或
npm run dev:web:onboarding-sandbox
```

如果 `easyclaw-server/web` 不在默认同级目录 `../easyclaw-server/web`（或需要指定单独 worktree），可通过环境变量覆写：

```bash
EASYCLAW_WEB_ROOT="/path/to/easyclaw-server/web" node scripts/dev-web-onboarding-sandbox.mjs
```

看到控制台输出 `READY: http://app.localhost:5190/` 即代表就绪：
- `5190`：统一同源入口（`http://app.localhost:5190`）
- `5191`：`easyclaw-server/web`（登录、注册页面）
- `5192`：`rivonclaw/apps/panel` Vite dev（`/__panel/`，已启用 `VITE_AGENT_CHAT=1`、`VITE_AGENT_CHANNELS=1`）

---

## 2. 预置测试账号（完全隔离 staging 与真实数据）

- **测试控制台**：`http://app.localhost:5190/__dev`
- **通用登录密码**：`test1234`
- **自助注册任意测试号**：前往 `http://app.localhost:5190/account/register`，使用任意 `xxx@tktest.local` 邮箱，图形验证码任意填写，邮箱验证码固定填 `123456` 即可完成（不发真实邮件、不写 `staging`）。

| 账号邮箱 | 初始状态 | 一键重置并登录直达链接 |
|---|---|---|
| `newuser@tktest.local` | **0 店铺全新账号**：测试首登强制弹窗（支持选择美区本土 / 美区跨境 / 英区跨境）→ 模拟授权 → 5 秒体检快照 → 从头配置 | `http://app.localhost:5190/__dev/login-as?user=newuser&reset=1` |
| `seller-us@tktest.local` | **已连 1 家美区本土测试店（`dev_app_tiktok_us_local`，未开客服/达人开关）**：跳过连店，直接测达人 & AI 客服手把手配置 | `http://app.localhost:5190/__dev/login-as?user=seller-us&reset=1` |
| `seller-us-cb@tktest.local` | **已连 1 家美区跨境测试店（`dev_app_tiktok_us_cb`）**：测试 AI 客服正常使用 + 达人页「美区跨境暂未开放」礼貌提示 | `http://app.localhost:5190/__dev/login-as?user=seller-us-cb&reset=1` |
| `seller-group@tktest.local` | **多店店群账号（已连 3 家混合店铺）**：含 `GlowLab Beauty US`（美区本土）、`GlowLab Skincare UK`（英区·带单店例外）、`GlowLab Home US`（美区跨境），测试全店继承批量配置 + 单店例外 + 混连提示 | `http://app.localhost:5190/__dev/login-as?user=seller-group&reset=1` |
| `seller-live@tktest.local` | **已连美区本土店且已上线**：AI 客服已开启（带模拟微信转人工路由），含 1 条 `ACTIVE` 达人计划与 1 份商品知识库 | `http://app.localhost:5190/__dev/login-as?user=seller-live&reset=1` |

常用辅助开发路由：
- **本地模拟 TikTok Shop OAuth 授权页**：`http://app.localhost:5190/__dev/authorize-tiktok`（点击「同意授权并返回 TK匠」会通过本地 `graphql-ws` 实时推送 `oauthComplete` 事件给引导弹窗）
- **立即连上测试店并回首页**：`http://app.localhost:5190/__dev/connect`
- **一键给当前账号连入模拟微信通道并跳转通道页**：`http://app.localhost:5190/__dev/connect-wechat`
- **一键给当前账号连入模拟飞书通道并跳转通道页**：`http://app.localhost:5190/__dev/connect-feishu`
- **仅重置当前测试账号数据与前端引导状态**：`http://app.localhost:5190/__dev/reset`

---

## 3. 测试店铺、商品与模拟通道速查表

### 预置店铺

| 账号适用范围 | 店铺别名 | `shopId` | `platformShopId` | `platformAppId` / 站点 / 卖家类型 / 时区 |
|---|---|---|---|---|
| `seller-us` / `seller-live` / `seller-group` 第 1 店 | `GlowLab Beauty US` | `dev_shop_glowlab_us` | `749500018821` | `dev_app_tiktok_us_local` · `US` 美区 · `LOCAL` · `America/Los_Angeles` |
| `seller-us-cb`（美区跨境单店） | `GlowLab Beauty US (跨境)` | `dev_shop_glowlab_us` | `749500018821` | `dev_app_tiktok_us_cb` · `US` 美区 · `CROSS_BORDER` · `America/Los_Angeles` |
| `seller-group` 第 2 店 | `GlowLab Skincare UK` | `dev_shop_glowlab_uk` | `749500018822` | `dev_app_tiktok_gb_cb` · `GB` 英区 · `CROSS_BORDER` · `Europe/London`（含单店例外） |
| `seller-group` 第 3 店 | `GlowLab Home US (跨境)` | `dev_shop_glowlab_home_us` | `749500018823` | `dev_app_tiktok_us_cb` · `US` 美区 · `CROSS_BORDER` · `America/Los_Angeles` |

### 模拟微信 / 飞书通知通道（`/connections/channels`）

沙盒已开启 `VITE_AGENT_CHANNELS=1` 与 `viewerAgentFeatures.channels: true`，可直接测试网页端消息通道与 CS 转人工通知链路：
- **模拟连接微信**：进入 `/connections/channels` 点击「连接微信」，二维码弹窗打开后约 **1 秒内会自动模拟扫码确认连入**（无需真机扫码），并自动生成 2 位已批准接收人（`店主微信 (本人)`、`售后值班微信`）。
- **模拟连接飞书**：进入 `/connections/channels` 点击「连接飞书」，填写任意 `cli_` 开头 App ID（如 `cli_dev_test_01`）和任意 App Secret（如 `secret123`）提交即可连入，并自动生成 2 位已批准接收人（`店主飞书 (本人)`、`客服转人工值班群`）。
- **快捷直连**：也可直接打开 `/__dev/connect-wechat` 或 `/__dev/connect-feishu` 跳过弹窗一步连入。

### 预置商品 ID（达人建联第 1 步可直接点选或手动粘贴）

| 商品 ID (`productId`) | 商品标题 | 价格区间 (USD) | SKU |
|---|---|---|---|
| `1729401001` | Vitamin C Brightening Serum 30ml (3-Pack) | `$24.90 – $29.90` | `GL-VITC-30ML` |
| `1729401002` | Barrier Repair Ceramide Gel Cream 50ml | `$29.00` | `GL-CERAMIDE-50` |
| `1729401003` | Peptide Lip Plumping Balm 12ml | `$16.50 – $18.50` | `GL-PEPLIP-12` |

### 预置买家对话 / 售后 / 差评 / 申样数据
- **买家消息 & 订单 ID**：
  - `dev_conv_001` / 订单 `5769024882910001` — `Hannah M.`（物流卡在 Label Created 咨询）
  - `dev_conv_002` / 订单 `5769024882910002` — `Lauren K.`（破损漏液申请退款；关联待审售后 `dev_ret_001`，`$29.00`）
  - `dev_conv_003` / 订单 `5769024882910003` — `Sarah T.`（维 C 精华敏感肌用法咨询）
- **近期差评**：`dev_rev_001` / 订单 `5769024882910004`（2 星，外盒运输挤压）
- **待审达人申样**：
  - `dev_sample_row_1`：`Maya Lin` (`@maya.glows`) · 商品 `1729401001`
  - `dev_sample_row_2`：`Chloe Bennett` (`@chloeskincare`) · 商品 `1729401002`

---

## 4. 完整手工测试 Walkthrough Checklist

1. **0 店铺首登与模拟授权（使用 `newuser` 入口）**：
   - 打开 `http://app.localhost:5190/__dev/login-as?user=newuser&reset=1`，自动弹出强制 `FirstRunActivationModal`（不会重定向死循环或白屏）。
   - 分别可选择 **US 美区本土 (`dev_app_tiktok_us_local`)** 或 **US 美区跨境 (`dev_app_tiktok_us_cb`)**（均无任何“不支持/仅限本土”拦截或警告），点主按钮生成授权链接，打开 `http://app.localhost:5190/__dev/authorize-tiktok` 确认显示的是刚才所选的 `platformAppId` 与站点类型，点「同意授权并返回 TK匠」。
   - 返回主标签页，确认切入第 2 步 **5 秒店铺体检快照**（3 在售商品 / 3 待回消息 / 2 待审申样 / 1 售后 / 1 差评），且顶部显示 **「14 天全功能试用（含 AI 额度）已自动激活」**。

1b. **美区跨境店提示验证（使用 `seller-us-cb` 入口）**：
   - 打开 `http://app.localhost:5190/__dev/login-as?user=seller-us-cb&reset=1`：
   - 访问 `/commerce/customer-service/conversations` 与 `/commerce/customer-service/rules`，确认 AI 客服与所有店铺功能完全正常，无任何拦截。
   - 访问 `/commerce/affiliate/campaigns` 与 `/commerce/affiliate/rules`，确认页面顶部出现礼貌 `info` 提示「美区跨境店达人建联即将支持」，建联向导 Step 1 选中该店时也会出现对应的内联提示。

2. **达人建联 4 步向导 & 进阶地图**：
   - 点击「去建达人计划」进入 `/commerce/affiliate/campaigns`，自动打开 4 步向导且无多余开关报错。
   - **Step 1**：选品 `1729401001` 并检查「知识库」(`/commerce/product-knowledge`) 爆款拍法/卖点提示。
   - **Step 2**：点击高亮的 `填入新手推荐参数`（每日 30 个达人、30 天、邮箱），确认「每日建联上限是店铺安全护栏」以及多店批量配置可前往 `/commerce/affiliate/rules` 的提示清晰。
   - **Step 3**：点击 AI 生成邀约文案按钮，检查发送时段（当地 08:00–22:00）与匀速控频说明。
   - **Step 4**：点击 `创建并开启`，检查 AI 达人开关状态说明与「发布后去哪看 & 高级调优」跳转卡片（rules / workbench / creators / analytics / team / product-knowledge）。
   - 发布后回到 `/commerce/affiliate/campaigns` 刷新，确认顶部 NUX 横幅已自动收起（不再长期滞留）。

3. **AI 客服新 4 步向导 & 微信/飞书通道串联（使用 `seller-us` 入口）**：
   - 从引导助手或 `/commerce/customer-service/conversations` 打开客服向导（确认不再有旧版「仅桌面端设备绑定」Step 1，也无无法关闭的 `cs-nux-live-bar`）。
   - **Step 1（回复规则 & 售后红线）**：确认防冲突告警（关闭 TikTok 商家后台内置自动回复）、类目与赔付上限模板、以及 `AI 自动处理退款退货` 开关（默认关闭；开启时若 `afterSaleRules` 为空会提示必填）。
   - **Step 2（转人工通知：何时通知 vs 通知到哪）**：
     - 勾选触发条件，确认站内「会话 / 售后审核」兜底常亮可见。
     - 点击「去连接微信 / 飞书」跳转到 `/connections/channels`，用 1 键模拟微信扫码或填写飞书 `cli_...` 连入，点击顶部「返回继续配置」横幅回到 CS 向导 **Step 2**，此时可直接在下拉框选中刚连入的通道与接收人。
   - **Step 3（增效开关 & 商品知识库）**：切换物流提醒、差评跟进、消息自动翻译（默认 `ESCALATED`），并确认支持打开 `/commerce/product-knowledge`。
   - **Step 4（模拟回复预览 & 开启）**：查看只读 AI 回复预览与配置汇总，点击开启 AI 客服；开启成功后无常驻横幅，且若所有核心里程碑已完成，侧边栏引导入口自动收起。

4. **多店店群批量规则与单店例外（使用 `seller-group` 入口）**：
   - 打开 `http://app.localhost:5190/__dev/login-as?user=seller-group&reset=1`。
   - 访问 `/commerce/customer-service/rules` 与 `/commerce/affiliate/rules`，确认 14 项设置组全部无 GraphQL 报错正常渲染。
   - 确认能看到 `GlowLab Beauty US`（美区本土）、`GlowLab Skincare UK`（默认带 `CS_BUSINESS_PROMPT` / `AFFILIATE_DAILY_OUTREACH_LIMIT` 单店例外）、`GlowLab Home US (跨境)`（美区跨境）3 家店铺的继承状态，且达人页提示「仅列出美区跨境店 `GlowLab Home US (跨境)`」；修改账号级规则后保存，确认跟随店铺同步更新，且支持增删单店例外、对齐与恢复继承。

---

## 5. 自动化回归验证命令

```bash
# 1. 本地沙盒脚本语法检查
node --check scripts/dev-web-onboarding-sandbox.mjs

# 2. Panel 架构与 CSS 图谱检查
node scripts/check-panel-architecture.mjs && node scripts/check-panel-css-usage.mjs && node scripts/check-panel-css-graph.mjs

# 3. TypeScript 全量类型检查 & Onboarding 关键回归测试
cd apps/panel
./node_modules/.bin/tsc --noEmit

NODE_OPTIONS="--no-experimental-webstorage" ./node_modules/.bin/vitest run \
  src/lib/onboarding-state.test.ts \
  src/pages/ecommerce/components/CustomerServiceQuickstartWizard.test.tsx \
  src/pages/ecommerce/AffiliateCampaignPage.guided.test.tsx \
  src/components/onboarding/OnboardingAssistantDrawer.test.tsx \
  src/pages/onboarding/OnboardingPage.test.tsx \
  src/i18n/languages.test.ts \
  src/i18n/onboarding-honest-wording.test.ts \
  src/components/ecommerce/CsRuleTemplateBuilder.test.tsx
```
