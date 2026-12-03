# Onboarding 本地沙盒测试指南（测试账号、店铺与商品 ID 清单）

本文档记录如何在不污染真实账号及 `staging` 数据的前提下，一键启动 TK匠 Web 本地引导沙盒环境，验证从「0 店铺首次激活 → 模拟 OAuth 授权 → 达人建联 4 步向导 → AI 客服 4 步向导」的完整线性流程。

---

## 1. 启动与重启本地测试环境

脚本位于 [`scripts/dev-web-onboarding-sandbox.mjs`](./dev-web-onboarding-sandbox.mjs)，并在根目录 [`package.json`](../package.json) 注册了 `dev:web:onboarding-sandbox`。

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
- `5191`：`easyclaw-server/web`（登录、注册、`/onboarding` 页面）
- `5192`：`rivonclaw/apps/panel` Vite dev（`/__panel/`）

---

## 2. 预置测试账号（完全隔离 staging 与真实数据）

- **测试控制台**：`http://app.localhost:5190/__dev`
- **通用登录密码**：`test1234`
- **自助注册任意测试号**：前往 `http://app.localhost:5190/account/register`，使用任意 `xxx@tktest.local` 邮箱，图形验证码任意填写，邮箱验证码固定填 `123456` 即可完成（不发真实邮件、不写 `staging`）。

| 账号邮箱 | 初始状态 | 一键重置并登录直达链接 |
|---|---|---|
| `newuser@tktest.local` | **0 店铺全新账号**：测试首登强制弹窗 → 模拟授权 → 5 秒体检快照 → 从头配置 | `http://app.localhost:5190/__dev/login-as?user=newuser&reset=1` |
| `seller-us@tktest.local` | **已连 1 家美区测试店（未开客服/达人开关）**：跳过连店，直接测达人 & AI 客服手把手配置 | `http://app.localhost:5190/__dev/login-as?user=seller-us&reset=1` |
| `seller-live@tktest.local` | **已连店且已上线**：AI 客服已开启，含 1 条 `ACTIVE` 达人计划与 1 份商品知识库 | `http://app.localhost:5190/__dev/login-as?user=seller-live&reset=1` |

常用辅助开发路由：
- **本地模拟 TikTok Shop OAuth 授权页**：`http://app.localhost:5190/__dev/authorize-tiktok`（点击「同意授权并返回 TK匠」会通过本地 `graphql-ws` 实时推送 `oauthComplete` 事件给引导弹窗）
- **立即连上测试店并回首页**：`http://app.localhost:5190/__dev/connect`
- **仅重置当前测试账号数据与前端引导状态**：`http://app.localhost:5190/__dev/reset`

---

## 3. 测试店铺与需要填写的 ID 速查表

### 预置店铺
- **店铺名**：`GlowLab Beauty US (本地测试店)`（别名：`GlowLab Beauty US`）
- **`shopId`**：`dev_shop_glowlab_us`
- **`platformShopId`**：`749500018821`
- **站点 / 卖家类型**：`TIKTOK_SHOP` · `US` 美区 · `CROSS_BORDER`（Platform App ID: `dev_app_tiktok_us_cb`）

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
   - 保持默认美区跨境店铺选项，点主按钮生成授权链接，打开 `http://app.localhost:5190/__dev/authorize-tiktok` 点「同意授权并返回 TK匠」。
   - 返回主标签页，确认切入第 2 步 **5 秒店铺体检快照**（3 在售商品 / 3 待回消息 / 2 待审申样 / 1 售后 / 1 差评），且顶部显示 **「14 天全功能试用（含 AI 额度）已自动激活」**。
2. **达人建联 4 步向导**：
   - 点击「去建达人计划」进入 `/commerce/affiliate/campaigns`，自动打开 4 步向导且**不再出现“当前店铺尚未开启达人建联服务开关/每日上限”黄色告警框**。
   - **Step 1**：在高亮提示下直接点击在售商品（或手动填 `1729401001` 点抓取），预览加载完成后高亮自动移至 `继续 >`。
   - **Step 2**：点击高亮的 `填入新手推荐参数`（自动填入每日 30 个达人、30 天及邮箱），高亮移至 `继续 >`。
   - **Step 3**：点击高亮的 AI 生成邀约文案按钮，生成后高亮移至 `继续 >`。
   - **Step 4**：点击高亮的 `创建并开启`，计划保存成功并**自动弹出右侧「引导助手」抽屉**提示衔接 AI 客服。
3. **AI 客服 4 步向导 & 常驻引导助手**：
   - 点击抽屉里的「继续第 3 步：配好 AI 客服 →」进入 `/commerce/customer-service/conversations`。
   - 走完 4 步高亮向导（第 2 步选类目与赔付红线，第 3 步无渠道可跳过，第 4 步点开启 AI 客服）：Web 端**不会报 `Current device ID is unavailable`**，开启成功且引导助手进度更新为 `3/3`。
   - 检查任意页面右下角悬浮按钮 **`引导助手`** 可随时打开/回退重走；检查 `/commerce/shops` → `GlowLab Beauty US` → `服务` 中的 AI 智能客服与达人管理开关均可正常切换。

---

## 5. 自动化回归验证命令

在 `apps/panel` 目录下运行（Node 25 下需带 `NODE_OPTIONS="--no-experimental-webstorage"` 以避免实验性 global webstorage 冲突）：

```bash
cd apps/panel

# 1. TypeScript 全量类型检查
./node_modules/.bin/tsc --noEmit

# 2. Onboarding 关键链路与多语言对齐测试
NODE_OPTIONS="--no-experimental-webstorage" ./node_modules/.bin/vitest run \
  src/store/models/ShopModel.test.ts \
  src/pages/ecommerce/AffiliateCampaignPage.guided.test.tsx \
  src/pages/ecommerce/components/CustomerServiceQuickstartWizard.test.tsx \
  src/components/onboarding/OnboardingAssistantDrawer.test.tsx \
  src/i18n/languages.test.ts
```
