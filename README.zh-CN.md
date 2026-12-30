<div align="center">

# OrcaWorld（Orca世界）

[English](./README.md) | **简体中文**

### 面向 Orca 的多 Agent 小队编排与协同作战中心插件

[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![Orca Plugin v2](https://img.shields.io/badge/Orca-Plugin%20v2-0ea5e9?style=flat-square)](#安装与快速上手)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square)](#架构与二次开发)
[![i18n: EN / 中文](https://img.shields.io/badge/i18n-EN%20%2F%20%E4%B8%AD%E6%96%87-16a34a?style=flat-square)](#更多体验细节)

> 把 Orca 里各自为战的 Bot 和 Worker 组织成有明确分工的多角色 AI 小队 —— 从一句模糊想法出发，由小队通过群聊共识完善需求、在泳道图上透明并行执行，并在关键节点一键拍板或打回返修。

![OrcaWorld 作战大盘](./docs/images/zh/dashboard.png)

</div>

---

## 为什么需要 OrcaWorld？

在 [Orca](https://orca.so) 中同时运行多个 AI Bot 与工作区 Agent 时，需求上下文、角色进展和待决策事项很容易分散在各个聊天窗口与分支里。OrcaWorld 在 Orca 之上补齐了一层结构化的**多角色小队编排与协同指挥中心**：

| 常见痛点 | 单 Agent 聊天 / 分散侧栏 | OrcaWorld（Orca世界） |
| --- | --- | --- |
| **需求清晰度** | 往往需要自己先写很长的 PRD，否则 Agent 容易猜错边界或漏掉约束。 | 只需丢给小队一句初步想法，由总控带领各角色在群聊中补齐边界、拆解任务并沉淀为置顶**沟通共识结论卡**。 |
| **多角色协作透明度** | 多个子任务进展埋在各自终端日志或聊天流里，难以一眼看清卡点。 | 实时 **4 列泳道拓扑图**直观串联「总控立项 → 团队角色协同 → 项目目录产出 → 交付验收包」。 |
| **多项目全局视野** | 团队需求、独立 Bot 任务与普通项目会话分散在不同入口，反复切换耗时。 | **作战大盘**一站式聚合 3 类来源，配备 4 格精准状态 HUD、`[团队]`/`[Bot]`/`[项目]` 分组筛选与 2 级归属历史树。 |
| **拍板与返修闭环** | 容易漏看阻塞项、手快连点重复发送，或打回修改时丢失历史上下文。 | 内置**人工拍板与返修门禁**，直读实时多选项、支持防重锁止与自动同步状态，打回后自动唤醒总控 Bot 推进下一轮。 |

---

## 核心概念与能力详解

### 1. 作战大盘（Mission Dashboard）是什么？

**作战大盘**是整个工作空间的全局态势中心，自动将 Orca 中三类来源的工作统一收口、去重展示：

- **多角色小队需求** —— 通过自定义小队发起并协同推进的结构化任务。
- **独立 Bot 任务与直接聊天** —— 同时聚合独立 Orca Bot 的 Item 事项与日常直接聊天（含 Home Chat），不再遗漏未立项的私聊记录。
- **原生项目工作区会话** —— 本地 Git 仓库或文件夹工作区中正在运行或空闲的 Agent 会话。

顶部 **4 格可点击状态 HUD** 严格区分 `待拍板`、`进行中`、`已交付` 与 `空闲会话`，绝不把历史空闲会话误算作已交付；搭配按 `[团队]` / `[Bot]` / `[项目]` 统一前缀分组的筛选器与默认展开的 **2 级归属历史树**，既保证高优先级待办置顶醒目，又让大量历史记录井井有条。

![OrcaWorld 作战大盘](./docs/images/zh/dashboard.png)

---

### 2. 小队配置（Squad Configuration）是什么？

**小队配置**让你可以按真实协作方式编排多个动态团队，而**不局限于软件研发场景**：

- **软件研发交付小队** —— `CTO 总控 + 核心开发 + 质量测试 + 产品经理`，绑定多个 Git 代码仓，自动跟踪代码 Diff 与单测验收。
- **文档与增长小队** —— `内容总编 + 技术作者 + 体验审校`，绑定文档仓库或非 Git 素材目录，协作产出教程与发版说明。
- **数据与投研小队** —— `策略总监 + 数据采集 + 回测分析 + 风控复核`，沉淀结构化报告与复盘结论。

在每个小队中，你只需指定一个 **总控 Bot（Lead Bot）** 作为需求入口，按需增删和排序子角色（可绑定已有 Orca Bot，也可设为由总控按需派发的轻量虚拟角色 `virtual-worker`），并通过右侧三态目录树为对应角色勾选目标仓库或子应用。

点击 **保存配置**（默认勾选 **同步编组到 Bot (`SOUL.md`)**）时，OrcaWorld 会在总控 Bot 及所有绑定子 Bot 的 `SOUL.md` 末尾幂等写入一段带边界标记的受控区块（`<!-- orcaworld:squad-start --> ... <!-- orcaworld:squad-end -->`），绝不覆盖你手写的内容；未单独勾选仓库的角色会自动继承小队已绑定的全部仓库。此后无论你是**直接私聊总控 Bot**，还是**在面板点击 `+ 发起需求`**，总控都能立即感知自己的小队分工与负责仓库。

![OrcaWorld 小队配置](./docs/images/zh/squad-config.png)

---

### 3. 端到端核心工作流：从配小队到协同交付

OrcaWorld 把原生 Orca Bot 聊天与结构化小队编排打通成一条完整闭环 —— **你不需要一开始就把需求写得滴水不漏**，既可以直接私聊总控 Bot，也可以从面板发起结构化需求：

```mermaid
flowchart LR
  S["0. 创建 Bot & 保存小队<br/>（自动同步编组到 SOUL.md）"] --> A["1. 直接私聊总控 Bot<br/>或面板 + 发起需求"]
  A --> B["2. 多角色群聊完善需求<br/>& 沉淀共识结论卡"]
  B --> C["3. 4 列泳道图<br/>透明并行执行"]
  C --> D["4. 关键节点门禁<br/>（待你拍板）"]
  D -->|批准继续| E["5. 交付验收包<br/>& 跳转工作区"]
  D -->|填写返修意见| B
```

0. **创建 Bot 并完成小队配置（`小队配置`）** —— 指定总控 Bot、定义虚拟角色（`virtual-worker`）或绑定独立子 Bot、勾选目标项目仓库并点击 **保存配置**。OrcaWorld 会写入 `~/.orca-team/team.json` 并自动把编组同步至 Bot 的 `SOUL.md`（删改小队或更换总控时自动清理旧区块）。
1. **双入口无缝发起工作** ——
   - **直接私聊总控 Bot**：像平时一样在 Orca 聊天窗口问它或提想法，它已通过 `SOUL.md` 清楚自己的团队分工与负责项目，且该聊天会自动出现在 OrcaWorld 作战大盘中。
   - **结构化发起需求（`+ 发起需求`）**：选定小队与目标仓库，用一两句话描述目标，OrcaWorld 会落盘简报与协作契约并通过 `orca orchestration send` 派发给总控 Bot。
2. **多角色群聊完善需求并锁定共识（`群聊与共识`）** —— 总控 Bot 带动小队内各角色补充边界条件、质疑潜在风险、拆分子任务并约定验收标准。在右侧抽屉中，**你的原始想法靠右展示**，**各个 AI 角色靠左展示并以不同高对比度颜色高亮区分角色名**；最终收敛的范围、拆分任务与验收标准会置顶沉淀为可折叠的 **✓ 沟通共识结论卡**。
3. **4 列泳道图实时透视进展** —— 左侧主画布以 4 列泳道（`总控与需求沟通 → 团队角色协同 → 项目与工作目录 → 交付验收包`）实时呈现多角色并行进度，内置 `适应 / 75% / 100%` 缩放工具栏，展开右侧详情抽屉时也能一眼看全所有列。
4. **遇到关键分歧或上线节点安全暂停** —— 当小队需要你确认方案取舍或灰度策略时，不会擅自猜测，而是将任务置为 **待拍板（Needs You）** 等待你的决策。
5. **一键拍板推进或闭环返修** —— 批准后小队继续完成交付；如需调整，填写意见打回即可自动递增轮次并唤醒总控 Bot 带上下文返修；全程可随时点击 **跳转工作区 ↗** 直达 Orca 代码目录。

![OrcaWorld 泳道与多角色群聊共识](./docs/images/zh/swimlane-chat.png)

---

### 4. 一键拍板与返修闭环（Decision Gate）

当小队或 Bot 发起 `待拍板` 时，点击提醒即可在详情抽屉顶部直接处理：

- **直读实时多选项** —— 自动解析 Orca Item 最新的真实问题、全部候选项与 `推荐` 标记，彻底告别写死假选项。
- **乐观锁与预览模式** —— 提交前校验最新版本号防止覆盖并发更新，支持勾选 **预览模式** 查看即将执行的 `orca` 编排命令。
- **防连点重发与自动同步** —— 后端 60 秒 `(item, version)` 幂等防重 + 前端提交即锁止确认横幅，彻底避免异步等待期间手快连点导致重复派发；提交后自动有界轮询，Bot 处理完毕后状态自动从 `待拍板` 翻转为 `进行中`。

![OrcaWorld 人工拍板决策门禁](./docs/images/zh/decision-gate.png)

---

### 更多体验细节

- **浅色 & 暗色双主题**：上方展示浅色模式，同时内置完整暗色主题，顶栏一键切换。
- **中英双语界面**：支持简体中文与 English 一键切换，完整覆盖大盘、配置、泳道与抽屉。
- **多尺寸自适应与像素视觉风格**：从 485px Orca 右侧窄栏到宽屏 `.orcaworld` 独立画布均清晰无溢出，采用高对比度复古像素视觉风格，且零外部字体 CDN 依赖（离线环境同样清晰锐利）。

---

## 安装与快速上手

> **环境要求**：[Orca](https://orca.so)（`>= 1.4.259`）。若通过源码构建（方式二/三），另需 Node.js `>= 20` 且 `orca` CLI 在 `PATH` 中。

### 方式一：在 Orca 社区插件市场一键安装（推荐）

OrcaWorld 已上架 Orca 官方内置社区商店（`https://onorca.dev/plugins/78654majesty/orca-world`）：

1. 打开 **Orca → Settings → Plugins**。
2. 在 **Orca Community Plugins** 中搜索 **`OrcaWorld`**（`78654majesty.orcaworld`）并点击 **Install**（或终端运行 `orca plugin install 78654majesty.orcaworld`）。
3. 核对最小权限清单并批准启用。
4. 后续有新版本时，在 **Settings → Plugins** 手动点击更新，或运行 `orca plugin update 78654majesty.orcaworld`（未新增权限时无需重新审批）。

### 方式二：让 AI 助手从源码安装

直接复制以下提示词发送给 **Orca Agent**、**Claude Code**、**Codex** 或 **Antigravity**：

```text
请帮我把 OrcaWorld（orca-world）插件安装到我本机的 Orca 中：
1. 克隆 https://github.com/78654Majesty/orca-world.git 到 ~/orca-plugins/orca-world（若目录已存在则拉取最新代码）。
2. 在 ~/orca-plugins/orca-world 目录下执行 `npm install && npm run build`。
3. 执行 `orca plugin validate plugin --json` 和 `orca plugin check plugin --json` 验证插件合法性。
4. 执行 `orca plugin dev load ./plugin --json`（或 `orca plugin install ./plugin --json`）将插件加载到 Orca。
   - 如果 Orca 返回 `approval_required` 并给出 `--approve <fingerprint>` 命令，请先暂停并向我展示权限清单与完整命令，经我确认后再带 `--approve` 执行。
5. 执行 `orca plugin dev reload --json` 确认 `local.orcaworld` 运行正常，最后执行 `orca plugin open local.orcaworld --panel workbench` 打开插件面板。
```

### 方式三：手动源码构建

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

> **权限审批说明**：OrcaWorld 运行本地 Node.js 后端 Worker（`trusted-worker`），按最小权限声明了 `workspace:read`、`workspace:write`、`agent:read`、`storage:own`、`settings:own`、`notifications:show` 能力。首次加载时 Orca 会返回 `approval_required` 并给出精确的 `--approve <fingerprint>` 确认命令，核对权限后带该参数重跑即可启用。
>
> 加载完成后运行 `orca plugin open local.orcaworld --panel workbench` 打开右侧栏面板；本地修改代码后运行 `npm run build && orca plugin dev reload` 热重载。

### 3 分钟上手流程

1. **配置小队并自动同步给 Bot** —— 切到 **小队配置** 页，选择起始模板（或空白自定义），绑定总控 Bot、调整角色分工并勾选目标仓库，保持勾选 **同步编组到 Bot (`SOUL.md`)**，点击 **保存配置**。总控 Bot 立刻知晓小队编组与绑定仓库。
2. **私聊总控或面板发起需求** —— 既可以直接在 Orca 里和总控 Bot 对话（自动同步到作战大盘），也可以点击顶栏 **+ 发起需求** 派发结构化小队简报。
3. **观察小队完善需求与并行推进** —— 在 **作战大盘** 点开该任务，在右侧 **群聊与共识** 查看各角色如何把模糊想法细化为 **沟通共识结论卡**，并在左侧 **4 列泳道图** 实时追踪产出。
4. **一键拍板或打回返修** —— 遇到 **待拍板** 提醒时，在决策框勾选方案（或补充返修意见）提交一次即可，界面会自动锁止防重并同步最新进展。

---

## 架构与二次开发

```text
orca-world/
├── plugin/                  # Orca Plugin v2 清单（id: "orca-world"）、图标、.orcaworld 模板与构建产物 dist/
├── src/
│   ├── shared/              # 共享 TypeScript 契约、脱敏工具与状态模型
│   ├── worker/              # Node.js trusted-worker：Orca CLI 桥接、DemandAggregator、SafeActionGate、GitVerifier
│   └── ui/                  # React 18 界面：作战大盘、小队配置、SwimlaneGraph、InspectorDrawer、双语 i18n
├── bin/team-ctl.mjs         # 零依赖本地协作 CLI（记录讨论、共识、工作台账与交付）
├── test/                    # 500+ 条 Node 内置测试套件单测与集成测试
├── docs/images/             # 100% 脱敏浅色 Mock 功能演示截图（分 en/ 与 zh/ 两套）
└── build.mjs                # 基于 esbuild 的 worker / UI / layout-worker 构建脚本
```

```bash
npm install                    # 安装依赖
npm run types                  # 生成本地 Orca 插件 TypeScript 类型定义（.orca/types/）
npm run typecheck              # 严格 TypeScript 类型检查
npm test                       # 运行全部单元测试与集成测试
npm run build                  # 构建 plugin/dist/ 产物
orca plugin validate plugin    # 校验插件清单与能力声明
orca plugin check plugin       # 静态检查面板与自定义编辑器
orca plugin dev watch ./plugin # 开发态监听自动重载
```

---

## 开源致谢与协议声明

OrcaWorld 的实现离不开以下优秀开源项目与生态支持：

- **[sokpisethnhoeun/agent-flow](https://github.com/sokpisethnhoeun/agent-flow)**（MIT 协议）—— 提供了 Orca Plugin v2 构建工具链、Worker/Panel RPC 通信桥接、画布基础架构与测试脚手架。
- **[TheOrcDev/8bitcn-ui](https://github.com/TheOrcDev/8bitcn-ui)**（MIT 协议）—— 提供了复古像素视觉语言、HUD 与对话框组件设计灵感。
- **核心开源生态** —— 感谢 [React](https://react.dev/)、[esbuild](https://esbuild.github.io/)、[@xyflow/react](https://reactflow.dev/)、[@dagrejs/dagre](https://github.com/dagrejs/dagre)、[Radix UI](https://www.radix-ui.com/)、[@assistant-ui/react](https://www.assistant-ui.com/)、[TypeScript](https://www.typescriptlang.org/) 及 **Orca** 插件生态。

所有上游项目的完整开源协议与版权声明均保留在 [`LICENSE`](./LICENSE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) 中。

> **非官方关联声明**：OrcaWorld 为独立社区开源项目，与 Orca、`8bitcn-ui` 或 `agent-flow` 官方无隶属、赞助或背书关系。

本项目基于 MIT License 开源 —— 详见 [`LICENSE`](./LICENSE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)。
