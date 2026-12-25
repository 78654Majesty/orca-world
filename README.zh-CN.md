<div align="center">

# OrcaWorld（Orca世界）

[English](./README.md) | **简体中文**

[![License: MIT](https://img.shields.io/badge/License-MIT-FACC15?style=flat-square&labelColor=1B1B2F)](./LICENSE)
[![Orca Plugin v2](https://img.shields.io/badge/Orca-Plugin%20v2-38BDF8?style=flat-square&labelColor=1B1B2F)](#安装指南)
[![UI Style: 8-bit Pixel](https://img.shields.io/badge/UI-8--bit%20%E5%83%8F%E7%B4%A0%E9%A3%8E-4ADE80?style=flat-square&labelColor=1B1B2F)](#核心功能与界面预览)
[![i18n: EN / 中文](https://img.shields.io/badge/i18n-EN%20%2F%20%E4%B8%AD%E6%96%87-C084FC?style=flat-square&labelColor=1B1B2F)](#核心功能与界面预览)

> **面向 Orca 的 8-bit 复古像素风 AI 小队指挥世界 —— 组建你的像素 AI 冒险小队，追踪任务副本，坐看它们把需求稳稳交付。**

![OrcaWorld 浅色羊皮纸作战大盘](./docs/images/dashboard-light.png)

</div>

---

## 为什么做 OrcaWorld？

当你在 [Orca](https://orca.so) 中同时运行多个 AI Bot、子 Agent 和工作区会话时，很快就会面临「谁在负责哪个需求、哪里卡在等你拍板、多角色如何跨仓库协作」的信息分散问题。

**OrcaWorld（Orca世界 / `orca-world`）** 将多 Agent 协作升级为直观、清爽、充满手感的 **8-bit 复古像素风 AI 小队指挥部**：

- **作战大盘与 4 格精准 HUD** —— 严格拆分 `待拍板`、`进行中`、`已交付` 与 `空闲会话` 四个可点击统计格，搭配 6 段式 8-bit XP 进度条，零状态混淆、零大段文字墙。
- **自定义 8-bit 分组下拉菜单与 2 级归属历史树** —— 无障碍像素下拉菜单（`role="combobox"` / `listbox`）按 `[团队]` / `[Bot]` / `[项目]` 统一前缀分组；历史记录采用默认展开的 2 级归属树（`├─` / `└─`），清晰区分 `✓ 已交付` 与 `空闲`，不淹没高优先级任务。
- **4 角色泳道副本路线图 + Fit 缩放保护** —— 基于 1:1 确定性像素坐标的 SVG 贝塞尔连线泳道（总控立项 → 动态多角色协同 → 工作区执行 → 交付验收包），配备 `适应 / 75% / 100%` 缩放工具栏，展开右侧详情抽屉也绝不裁切节点。
- **8-bit IM 群聊气泡流** —— 「本人」发言靠右以暖金像素气泡展示，不同 AI 角色（CTO / Dev / QA / 产品 / 自定义角色）靠左展示并配独立像素头像与确定性高对比度角色名高亮，顶部附可折叠共识结论卡。
- **RPG 对话框安全拍板门禁** —— 自动拉取 Item 实时最新问题与选项，内置乐观锁版本校验、后端 60 秒 `(item, version)` 幂等防重、前端提交即锁止确认横幅及 20 秒有界自动轮询同步，彻底杜绝手快连点重复派发。
- **浅色羊皮纸 & 暗色地牢双主题 + 完整中英双语** —— 零外部字体 CDN 依赖（离线 / 严格 CSP 环境同样锐利），专为中文字体优化可读性，无缝适配 **485px Orca 侧栏** 到 **1200px+ 独立 `.orcaworld` 全屏画布**。
- **动态多团队与自定义角色编排引擎** —— 支持软件研发、量化策略或空白自定义模板，自由绑定现有 Orca Bot 或虚拟 Worker，并支持两级工作区多仓库三态勾选。

---

## 核心功能与界面预览

### 1. 暗色地牢 HUD 与自定义 8-bit 分组下拉框
全面替换样式割裂的系统原生 `<select>`，采用纯 8-bit 像素下拉菜单，按「团队协同 / Bot 助手 / 项目工作区」分组并统一类型前缀：

![OrcaWorld 暗色地牢 HUD 与自定义像素分组下拉框](./docs/images/dashboard-dark.png)

### 2. 485px Orca 窄侧栏专属布局
针对 Orca 右侧窄栏深度打磨：`OW` 像素徽章顶栏留白充裕、2×2 精准 HUD、紧凑卡片与 2 级归属树，零横向溢出：

<p align="center">
  <img src="./docs/images/sidebar-narrow.png" alt="OrcaWorld 485px 窄侧栏布局" width="440" />
</p>

### 3. 4 角色泳道副本路线图与 8-bit IM 群聊流
点击任意任务即可进入泳道视图，一键切换 `Fit / 适应` 完整查看全部 4 列节点与连线；右侧抽屉呈现真实 IM 左右气泡群聊与角色专属配色高亮：

![OrcaWorld 4 角色泳道与 8-bit IM 群聊流](./docs/images/swimlane-im-light.png)

### 4. RPG 对话框 —— 老板拍板门禁
当总控 Bot 触发 `Needs You` 请求拍板时，右侧抽屉以经典 RPG 对话框呈现真实问题、推荐选项标记、Dry-Run 命令预览，并在提交后自动锁定版本与轮询同步状态：

![OrcaWorld 暗色地牢 RPG 对话框拍板门禁](./docs/images/rpg-dialogue-dark.png)

---

## 安装指南

> **环境要求**：[Orca](https://orca.so)（`>= 1.4.259`，`orca` CLI 已加入 `PATH`）以及 Node.js `>= 20`。

### 方式一：AI 一键安装（推荐）

直接复制以下提示词发给 **Orca Agent**、**Claude Code**、**Codex** 或 **Antigravity**：

```text
请帮我把 OrcaWorld（orca-world）插件安装到我本机的 Orca 中：
1. 克隆 https://github.com/78654Majesty/orca-world.git 到 ~/orca-plugins/orca-world（若目录已存在则拉取最新代码）。
2. 在 ~/orca-plugins/orca-world 目录下执行 `npm install && npm run build`。
3. 执行 `orca plugin validate plugin --json` 和 `orca plugin check plugin --json` 验证插件合法性。
4. 执行 `orca plugin dev load ./plugin --json`（或 `orca plugin install ./plugin --json`）将插件加载到 Orca。
   - 如果 Orca 返回 `approval_required` 并给出 `--approve <fingerprint>` 命令，请先暂停并向我展示权限清单与完整命令，经我确认后再带 `--approve` 执行。
5. 执行 `orca plugin dev reload --json` 确认 `local.orca-world` 运行正常，最后执行 `orca plugin open local.orca-world --panel workbench` 打开插件面板。
```

### 方式二：手动安装

```bash
# 1. 克隆仓库
git clone https://github.com/78654Majesty/orca-world.git
cd orca-world

# 2. 安装依赖并构建插件产物
npm install
npm run build

# 3. 校验插件清单与 UI 视图
orca plugin validate plugin
orca plugin check plugin

# 4. 作为本地开发插件加载到 Orca（也可使用 `orca plugin install ./plugin`）
orca plugin dev load ./plugin
```

> **权限审批说明**：由于 OrcaWorld 运行本地 Node.js 后端 Worker（`trusted-worker`），并按最小权限声明了 `workspace:read`、`workspace:write`、`agent:read`、`storage:own`、`settings:own`、`notifications:show` 能力，首次加载时 Orca 会返回 `approval_required` 并给出精确的 `--approve <fingerprint>` 确认命令。确认权限范围后重新执行带 `--approve <fingerprint>` 的命令即可启用。

#### 日常重载与打开面板

```bash
# 修改代码后重新构建并热重载插件
npm run build && orca plugin dev reload

# 在 Orca 右侧栏打开 OrcaWorld 面板
orca plugin open local.orca-world --panel workbench
```

#### 常见问题排查
- **`npm run typecheck` 提示缺少 `orca` 类型定义**：请先执行 `npm run types`（即 `orca plugin types plugin`）生成本地 `.orca/types/` 类型文件。
- **页面未更新为最新构建**：执行 `npm run build && orca plugin dev reload`，必要时用 `orca plugin logs local.orca-world` 查看日志。
- **打开全屏大屏画布**：在 Orca 标签栏点击 `+ → New OrcaWorld Canvas (.orcaworld)`，或在「设置 → 插件 → OrcaWorld」中开启本地 Browser Dashboard。

---

## 架构与二次开发

```text
orca-world/
├── plugin/                  # Orca Plugin v2 清单、图标、模板与构建产物 dist/
│   ├── orca-plugin.json     # 插件清单（id: "orca-world"，侧栏面板 + .orcaworld 画布 + 命令）
│   └── templates/           # .orcaworld 全屏画布初始模板
├── src/
│   ├── shared/              # 共享 TypeScript 契约、脱敏工具与状态模型
│   ├── worker/              # Node.js trusted-worker：Orca CLI 桥接、DemandAggregator、SafeActionGate、GitVerifier
│   └── ui/                  # React 18 界面：8-bit 作战大盘、SwimlaneGraph、InspectorDrawer、PixelSelect、双语 i18n
├── bin/team-ctl.mjs         # 零依赖本地协作 CLI（记录讨论、共识、进展与交付）
├── test/                    # 500+ 条 Node 内置测试套件单测与集成测试
├── docs/images/             # 100% 脱敏 Mock 功能演示截图
└── build.mjs                # 基于 esbuild 的 worker / UI / layout-worker 构建脚本
```

### 开发常用命令

```bash
npm install                    # 安装开发依赖
npm run types                  # 生成 Orca 插件 TypeScript 类型定义
npm run typecheck              # 严格 TypeScript 类型检查
npm test                       # 运行全部单元测试与集成测试
npm run build                  # 构建 plugin/dist/ 产物
orca plugin validate plugin    # 校验插件清单与能力声明
orca plugin check plugin       # 静态检查面板与自定义编辑器
orca plugin dev watch ./plugin # 开发态监听自动重载
```

---

## 开源致谢与合规声明

OrcaWorld 的诞生离不开以下优秀开源项目的启发与基础设施支持：

- **[sokpisethnhoeun/agent-flow](https://github.com/sokpisethnhoeun/agent-flow)**（MIT 协议）—— 提供了 Orca Plugin v2 构建工具链、Worker/Panel RPC 通信桥接、画布基础架构与测试脚手架。
- **[TheOrcDev/8bitcn-ui](https://github.com/TheOrcDev/8bitcn-ui)**（MIT 协议）—— 提供了 8-bit 复古像素视觉风格、HUD 与 RPG 对话框组件设计灵感。
- **核心开源生态** —— 感谢 [React](https://react.dev/)、[esbuild](https://esbuild.github.io/)、[@xyflow/react](https://reactflow.dev/)、[@dagrejs/dagre](https://github.com/dagrejs/dagre)、[Radix UI](https://www.radix-ui.com/)、[@assistant-ui/react](https://www.assistant-ui.com/)、[TypeScript](https://www.typescriptlang.org/) 及 **Orca** 插件生态。

所有上游项目的完整开源协议与版权声明均保留在 [`LICENSE`](./LICENSE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) 中。

> **非官方关联声明**：OrcaWorld 为独立社区开源项目，与 Orca、`8bitcn-ui` 或 `agent-flow` 官方无隶属、赞助或背书关系。

---

## 开源协议

本项目基于 MIT License 开源 —— 详见 [`LICENSE`](./LICENSE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。
