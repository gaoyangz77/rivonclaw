# TK匠 UI v2 全站设计交付包

> **分支**：`feat/ui-v2-design-handoff`  
> **目录位置**：`design-handoff/ui-v2/`（独立设计参考目录，不干扰 `apps/panel` 现有构建）  
> **视觉规范**：字节系大厂风格（Style 1：T Blue `#0754AD` + AI Teal `#086B74` + `#F4F6FA` 极净工作台），全站 29 个路由 100% 沿用现网大布局与居中弹窗规范。

---

## 一、10 秒看效果（Caden 先验收视觉）

无需装依赖或跑构建，直接二选一查看全部 29 页交互效果与居中弹窗：

1. **发到微信/飞书的 HTML**：直接用 Chrome / 浏览器打开收到的 `TK匠-全站高保真UI-v2完整原型.html`。
2. **从仓库本地打开**：拉取本分支后，直接双击浏览器打开：
   `design-handoff/ui-v2/preview/TK匠-全站高保真UI-v2完整原型.html`

> **查看小贴士**：
> - 点击右上角 **「隐藏顶条」** 可进入真实桌面端全屏体验。
> - 点击 **「设计系统规范」**（或左下角路由）可实时验收所有颜色、字阶、按钮与 Radix 交互组件。
> - 重点体验：左侧浮层二级菜单（`客服 >` / `达人联盟 >` / `扩展 >`）、`客服对话` 精简头与气泡、`店铺管理` 宽弹窗、`达人活动` 3 段式页面及 Campaign 详情漏斗弹窗。

---

## 二、目录结构

| 路径 | 用途 | 面向对象 |
|---|---|---|
| `preview/TK匠-全站高保真UI-v2完整原型.html` | 单文件离线可交互全站原型（29 路由） | Caden / Golden 验收 |
| `UI-v2-设计系统与迁移规范.md` | Tokens 映射、`tk-v2.css` 施工总纲与各页对照清单 | Agent / 前端研发 |
| `AGENT_PROMPT.md` | 给 Coding Agent 的一键执行指令 | Coding Agent |
| `prototype/src/` | 干净无依赖的 React 19 + Radix + Lucide + Recharts 高保真源码 | Agent 1:1 照抄 |

---

## 三、确认效果后怎么让 Agent 落地

已确认 **`apps/panel` 允许引入 `lucide-react` 与 `@radix-ui/*`**。视觉确认通过后：

1. 基于 `main` 切出业务开发分支（例如 `feat/ui-v2`），并把本分支的 `design-handoff/ui-v2/` 作为参考保留或合入工作区。
2. 对 Coding Agent 直接发一句话即可：

```text
请先完整阅读 design-handoff/ui-v2/AGENT_PROMPT.md、design-handoff/ui-v2/UI-v2-设计系统与迁移规范.md，以及 design-handoff/ui-v2/prototype/src/ 下的高保真源码，按规范在当前分支 1:1 完成 TK匠 UI v2 迁移并跑通全套校验。
```
