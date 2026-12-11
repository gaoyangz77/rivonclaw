<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/panel/src/assets/brand/tkjiang-wordmark-dark.svg">
    <img src="apps/panel/src/assets/brand/tkjiang-wordmark-light.svg" width="300" alt="TK匠">
  </picture>
</p>

<p align="center">
  <a href="README.md">English</a> | 中文
</p>

# TK匠（TK Copilot）

TK匠是给 TikTok Shop 卖家用的 AI 运营产品。卖家接入店铺后，日常工作由 AI 来做：
回复买家、对接达人，并分析店铺、广告和库存。卖家和员工查看 AI 做的事，需要人的地方由人接手。

- 产品：<https://app.tkcopilot.com>
- 官网：<https://www.tkcopilot.com>

TK匠是网页应用。AI 在 TK匠 的后端运行，没人打开页面也会照常工作。

## 这个仓库里有什么

这个仓库是 **Panel**，也就是卖家在 `app.tkcopilot.com` 使用的 React 前端，以及它依赖的共享包。

后端、官网和数据管道在另外的私有仓库里，不在本仓库中。

项目最早叫 **RivonClaw**（更早叫 EasyClaw），是包装
[OpenClaw](https://github.com/openclaw/openclaw) Agent 运行时的 Electron 桌面应用，
所以包名都是 `@rivonclaw/*`。桌面版已于 2026-12-10 停用。它的代码作为遗留代码留在这里，
不再开发，新功能只做网页版。

| 路径                                                                                                 | 内容                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/panel/`                                                                                        | Panel（React 19、Vite、MobX-State-Tree），用 `build:web` 构建网页版。`src/host/web/` 负责连接后端，`src/host/desktop/` 是遗留的桌面版宿主 |
| `packages/core/`                                                                                     | 共享类型、MST 模型、生成的 GraphQL 类型，以及 Panel 用的 GraphQL 结果入库逻辑                                                             |
| `packages/scene-contract/`、`packages/pixel-agents-bridge/`                                          | Panel 里的像素办公室动画                                                                                                                  |
| `apps/desktop/`                                                                                      | 遗留：已停用的 Electron 应用                                                                                                              |
| `packages/{gateway,storage,secrets,proxy-router,stt,telemetry,updater,logger,device-id,plugin-sdk}/` | 遗留：只有桌面版用的库                                                                                                                    |
| `extensions/`                                                                                        | 遗留：桌面版的 OpenClaw 插件                                                                                                              |
| `vendor-patches/openclaw/`                                                                           | 遗留：桌面版构建时打在 OpenClaw 上的补丁                                                                                                  |
| `scripts/`                                                                                           | 构建、检查和本地开发脚本                                                                                                                  |

## Panel 怎么和后端通信

- **请求**：通过 HTTPS 调 GraphQL，带 bearer access token。每个结果都写进 Panel 的
  MobX-State-Tree store，页面从 store 渲染。
- **实时更新**：通过 WebSocket 的 GraphQL 订阅（graphql-ws）。
- **登录**：access token 只放在内存里，另配一个 HttpOnly 刷新 cookie。
- **类型**：GraphQL schema 归后端，`packages/core/src/generated/graphql.ts` 由它生成，
  不要手改。

## 开发

需要 Node.js `>=24.16.0 <25` 或 `>=26.1.0`，pnpm `10.6.2`。

```bash
pnpm install
```

`postinstall` 还会准备 Electron，并把 `better-sqlite3` 分别为 Node.js 和 Electron 各编译一份
（`scripts/rebuild-native.cjs`），因为遗留代码和测试仍会加载它。不要自己运行 `electron-rebuild`。

构建网页版 Panel：

```bash
pnpm --filter "@rivonclaw/panel^..." build
```

```bash
pnpm --filter @rivonclaw/panel build:web
```

测试和检查 Panel：

```bash
pnpm --filter @rivonclaw/panel test
```

```bash
pnpm --filter @rivonclaw/panel lint
```

`lint` 包含 Panel 的架构检查和 CSS 检查（`scripts/check-panel-architecture.mjs`）。
少数 Panel 测试会拿查询去对照后端 schema（`../../server/backend/schema.graphql`），
需要把后端仓库检出到 `server/`。

要在浏览器里带热更新运行 Panel，用 `pnpm dev:web`。它把所有内容放在同一个源
`http://app.localhost:5190` 上，需要一个后端：

```bash
pnpm dev:web -- --backend local
```

`--backend local` 连接 `http://localhost:4100` 上的后端。不加 `--backend` 时，它使用检出在
`mock-cloud/` 的本地模拟后端。模拟后端和登录页面（`server/web`）都是私有仓库。

全仓库命令：

```bash
pnpm build
```

```bash
pnpm test
```

```bash
pnpm lint
```

```bash
pnpm format
```

## Panel 规则

- 每个页面放在 `apps/panel/src/pages/<feature>/`，并在 `apps/panel/src/routes.tsx` 注册。
  功能之间不互相导入。
- 样式使用 `apps/panel/src/components/design-system/` 里的设计系统。不写内联样式，不写死颜色。
- 每条用户可见的文字都要同时加进八种语言（en、zh、de、es、fr、id、it、th），
  `apps/panel/src/i18n/languages.test.ts` 会检查。

## 许可

专有许可，见 [LICENSE](LICENSE)。第三方组件仍按各自的许可。
