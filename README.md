<div align="center">

# OrcaWorld (Orca世界)

**English** | [简体中文](./README.zh-CN.md)

### Multi-Agent Squad Orchestration & Mission Control Plugin for Orca

[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![Orca Plugin v2](https://img.shields.io/badge/Orca-Plugin%20v2-0ea5e9?style=flat-square)](#how-to-install--get-started)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square)](#architecture--development)
[![i18n: EN / 中文](https://img.shields.io/badge/i18n-EN%20%2F%20%E4%B8%AD%E6%96%87-16a34a?style=flat-square)](#additional-experience-details)

> Turn isolated Orca Bots and Workers into organized multi-role squads — refine rough ideas through structured team consensus, visualize parallel execution on swimlanes, and approve key milestones from one command dashboard.

![OrcaWorld Mission Dashboard](./docs/images/en/dashboard.png)

</div>

---

## Why OrcaWorld?

Running multiple AI agents in [Orca](https://orca.so) is powerful, but once several bots and workspaces run in parallel, context fractures across chats, branches, and worktrees. OrcaWorld adds a structured **Squad Orchestration & Mission Control** layer on top of Orca:

| Pain Point | Single-Agent Chat / Scattered Sidebars | OrcaWorld |
| --- | --- | --- |
| **Requirement Clarity** | You have to write a full spec up front, or the agent guesses missing constraints. | Throw a rough 1-sentence idea to a squad; roles debate edge cases, break down tasks, and lock a pinned **Consensus Card**. |
| **Multi-Role Collaboration Visibility** | Parallel bot/worker progress is buried inside separate terminal logs and chat threads. | Live **4-Column Swimlane Topology** maps Lead Alignment → Team Roles → Workspace Output → Delivery Package at a glance. |
| **Global Multi-Repo Overview** | Switching across projects, standalone bots, and idle sessions requires constant hunting. | One **Mission Dashboard** aggregates all 3 sources with a 4-cell status HUD, `[Team]`/`[Bot]`/`[Project]` filters, and a 2-level ownership tree. |
| **Approval & Rework Loop** | Easy to miss blocked items, double-submit replies, or lose context when sending work back. | Built-in **Human-in-the-Loop Decision Gate** shows live multi-choice options, prevents duplicate clicks, auto-syncs status, and wakes the Lead Bot on rework. |

---

## Core Concepts & Capabilities

### 1. Mission Dashboard — One View for All Work

The **Mission Dashboard** (`Quest Log`) is your global control room. It automatically aggregates three live work sources in Orca without duplicating items:

- **Multi-Team Squad Demands** — Structured quests coordinated by your configured squads.
- **Standalone Orca Bot Tasks & Direct Chats** — Both structured Bot Items and direct Bot chats (including Home Chats) are aggregated automatically without dropping informal conversations.
- **Native Project Workspace Sessions** — Active or idle agent sessions across your local Orca git repositories and folders.

A clickable **4-cell status HUD** (`Boss Ask / Needs You`, `Active`, `Done`, `Idle`) separates decisions waiting on you from active execution, truly delivered items, and idle workspace sessions. Grouped owner dropdowns (`[Team]`, `[Bot]`, `[Project]`) and a default-expanded **2-level ownership tree** keep historical work tidy while keeping urgent items pinned at the top.

![OrcaWorld Mission Dashboard](./docs/images/en/dashboard.png)

---

### 2. Squad Configuration — Dynamic Multi-Team & Custom Roles

**Squad Configuration** (`Party Config`) lets you model real working teams instead of treating every task as a single generic prompt. Roles are completely dynamic and **not hardcoded to software engineering**:

- **Software Delivery Squad** — Lead CTO + Dev + QA + PM bound to multi-repo codebases (with Git diff and test verification).
- **Content & Docs Guild** — Editorial Lead + Technical Writer + Reviewer bound to documentation repos or non-Git content folders.
- **Data & Research Party** — Research Director + Data Collector + Strategy Analyst + Risk Reviewer for reports and backtests.

For each squad, you assign a **Lead Bot** (your entry point that receives new demands and coordinates execution), add/reorder custom roles (binding either an existing Orca Bot or a lightweight virtual worker dispatched by the Lead Bot), and bind target repositories or sub-apps with a tri-state folder tree.

When you click **Save Config** (with **Sync squad to Bot SOUL.md** enabled by default), OrcaWorld idempotently writes a managed roster block (`<!-- orcaworld:squad-start --> ... <!-- orcaworld:squad-end -->`) into the Lead Bot's (and any bound sub-Bot's) `SOUL.md` without touching your hand-written instructions. Roles left with no explicit repo selection automatically inherit the squad's bound repositories — so whether you chat with the Lead Bot directly or launch a structured quest from OrcaWorld, the Bot immediately knows its squad, virtual roles, and repositories.

![OrcaWorld Squad Configuration](./docs/images/en/squad-config.png)

---

### 3. End-to-End Core Workflow: From Setup to Delivery

OrcaWorld connects your native Orca Bots and structured squad execution into one continuous loop — **you do not need a 10-page PRD before starting**, and **you can work from either direct Bot chat or OrcaWorld's `+ Quest` button**:

```mermaid
flowchart LR
  S["0. Create Bot & Save Squad<br/>(Auto-sync to SOUL.md)"] --> A["1. Direct Bot Chat<br/>or + New Quest"]
  A --> B["2. Role Group Chat<br/>& Consensus Card"]
  B --> C["3. 4-Column Swimlane<br/>Parallel Execution"]
  C --> D["4. Decision Gate<br/>(Needs You)"]
  D -->|Approve| E["5. Ship & Verify<br/>Delivery Package"]
  D -->|Rework Notes| B
```

0. **Create Bot & Configure Squad (`Party Config`)** — Create or pick an Orca Bot as Lead Bot, define roles (`virtual-worker` or bound existing Bot), check target repos, and click **Save Config**. OrcaWorld saves `~/.orca-team/team.json` and syncs the managed squad roster into the Bot's `SOUL.md`.
1. **Start from Either Entry Point** —
   - **Direct Bot Chat**: Chat with your Lead Bot in Orca as usual; it already knows its squad roles & bound repos from `SOUL.md`, and the conversation automatically appears in OrcaWorld's Mission Dashboard.
   - **Structured Squad Quest (`+ Quest`)**: Pick a squad and target repos, describe your rough goal in plain language, and OrcaWorld hands a full brief + execution contract to the Lead Bot via `orca orchestration send`.
2. **Structured Group Chat & Consensus (`Chat & Consensus`)** — The Lead Bot coordinates squad roles to clarify boundaries, challenge risks, split concrete tasks, and define acceptance criteria. Your initial idea appears on the **right**, each AI role appears on the **left** with its own color-coded speaker badge, and the final agreed scope is pinned at the top in a collapsible **Agreed Consensus Card**.
3. **Live 4-Column Swimlane Topology** — As roles execute, the swimlane maps progress end-to-end across **Lead & Alignment → Team Roles → Workspace & Output → Delivery Package**, with `Fit / 75% / 100%` zoom controls so all columns stay readable alongside the right-hand inspector.
4. **Pause Safely at Milestones** — Whenever a squad hits a product decision, release gate, or ambiguity, it raises a **Needs You** gate instead of guessing silently.
5. **Approve or Trigger Closed-Loop Rework** — Approve to move straight to delivery, or send rework feedback to automatically bump the round and wake the Lead Bot with full context — and click **Open Workspace** at any time to inspect code directly in Orca.

![OrcaWorld Swimlane and Role Chat Consensus](./docs/images/en/swimlane-chat.png)

---

### 4. Human-in-the-Loop Decision Gate

When a squad or bot needs your call, clicking the alert opens the **Decision Gate** directly inside the Inspector Drawer:

- **Real Live Options** — Parses the item's live question, recommended option (`REC`), and full option list directly from Orca (no stale hardcoded choices).
- **Optimistic Version Lock & Dry-Run Preview** — Checks the latest item version before sending and lets you preview the exact `orca` CLI handoff command with **Dry Run**.
- **Duplicate-Submit Protection & Auto-Sync** — A 60-second backend `(item, version)` idempotency guard plus an instant frontend submission lock prevents accidental double-clicks while bounded auto-polling automatically transitions the quest from `Needs You` to `Active` as soon as the Bot picks it up.

![OrcaWorld Human-in-the-Loop Decision Gate](./docs/images/en/decision-gate.png)

---

### Additional Experience Details

- **Light & Dark Themes**: Light mode is shown above; a full Dark mode is built in with 1-click toggling.
- **Bilingual Interface**: Switch seamlessly between **English** and **简体中文** from the top bar.
- **Adaptive Layout & Visual Style**: Responsive from a 485px Orca right sidebar to a full-screen `.orcaworld` canvas, using a crisp high-contrast retro pixel visual language that works 100% offline with zero external font CDN dependencies.

---

## How to Install & Get Started

> **Prerequisites**: [Orca](https://orca.so) (`>= 1.4.259`). For local development builds (Method 2 & 3), also ensure Node.js `>= 20` and the `orca` CLI in `PATH`.

### Method 1: Install from Orca Community Plugins (Recommended)

OrcaWorld is listed directly in Orca's built-in **Orca Community Plugins** catalog (`https://onorca.dev/plugins/78654majesty/orca-world`):

1. Open **Orca → Settings → Plugins**.
2. Search for **OrcaWorld** (`78654majesty.orcaworld`) in **Orca Community Plugins** and click **Install** (or run `orca plugin install 78654majesty.orcaworld`).
3. Review the least-privilege capability prompt and approve installation.
4. When a new release ships, update in **Settings → Plugins** or run `orca plugin update 78654majesty.orcaworld` (updates with unchanged capabilities keep your existing approval).

### Method 2: Install from Source with AI

Copy and paste this prompt into **Orca Agent**, **Claude Code**, **Codex**, or **Antigravity**:

```text
Please install the OrcaWorld (orca-world) plugin into my local Orca instance:
1. Clone https://github.com/78654Majesty/orca-world.git into ~/orca-plugins/orca-world (or pull latest if it already exists).
2. Inside ~/orca-plugins/orca-world, run `npm install && npm run build`.
3. Validate the plugin with `orca plugin validate plugin --json` and `orca plugin check plugin --json`.
4. Load the plugin folder into Orca using `orca plugin dev load ./plugin --json` (or `orca plugin install ./plugin --json`).
   - If Orca returns `approval_required` with an `--approve <fingerprint>` command, pause and show me the exact capabilities and command so I can confirm before running it with `--approve`.
5. Run `orca plugin dev reload --json` and confirm `local.orcaworld` is running, then open the panel with `orca plugin open local.orcaworld --panel workbench`.
```

### Method 3: Manual Source Build

```bash
# 1. Clone the repository
git clone https://github.com/78654Majesty/orca-world.git
cd orca-world

# 2. Install dependencies and build the plugin bundle
npm install
npm run build

# 3. Validate the plugin manifest and UI surfaces
orca plugin validate plugin
orca plugin check plugin

# 4. Load into Orca as a local development plugin (or use `orca plugin install ./plugin`)
orca plugin dev load ./plugin
```

> **Capability Approval**: Because OrcaWorld runs a local Node worker (`trusted-worker`) with least-privilege permissions (`workspace:read`, `workspace:write`, `agent:read`, `storage:own`, `settings:own`, `notifications:show`), Orca will print an `approval_required` prompt with an exact `--approve <fingerprint>` command on first load. Review the permissions and re-run with `--approve <fingerprint>`.
>
> To open the panel after loading, run `orca plugin open local.orcaworld --panel workbench`. After local code edits, run `npm run build && orca plugin dev reload`.

### First 3-Minute Quickstart

1. **Create Your First Squad & Sync to Bot** — Open **Party Config** (`小队配置`), pick a starter template (or start blank), bind a Lead Bot, customize roles and repositories, keep **Sync squad to Bot SOUL.md** checked, and click **Save Config**. Your Lead Bot immediately knows its squad roles and bound projects even in direct chat.
2. **Start a Direct Chat or Submit a Quest** — Either chat directly with your Lead Bot in Orca (tracked automatically in the Mission Dashboard) or click **+ Quest** (`+ 发起需求`) to dispatch a structured squad brief with execution contract.
3. **Track Consensus & Parallel Execution** — Open the quest from the **Mission Dashboard** to watch roles refine requirements in **Chat & Consensus**, lock the **Agreed Consensus Card**, and progress across the 4-column **Swimlane**.
4. **Approve or Request Rework** — When the quest enters **Needs You**, pick an option (or add rework notes) in the **Decision Gate** and submit once — OrcaWorld locks duplicate clicks and syncs status automatically.

---

## Architecture & Development

```text
orca-world/
├── plugin/                  # Orca Plugin v2 manifest (id: "orca-world"), icons, .orcaworld template, built dist/
├── src/
│   ├── shared/              # Shared TypeScript contracts, redaction, and state helpers
│   ├── worker/              # Node.js trusted-worker: Orca CLI bridge, DemandAggregator, SafeActionGate, GitVerifier
│   └── ui/                  # React 18 UI: Mission Dashboard, Squad Config, SwimlaneGraph, InspectorDrawer, i18n
├── bin/team-ctl.mjs         # Zero-dependency local CLI for recording discussions, consensus, ledgers & delivery
├── test/                    # 500+ Node test runner unit & integration tests
├── docs/images/             # Sanitized Light-mode mock screenshots (en/ and zh/)
└── build.mjs                # esbuild bundler for worker + UI + layout worker
```

```bash
npm install                    # Install dependencies
npm run types                  # Generate local Orca plugin TypeScript typings (.orca/types/)
npm run typecheck              # Strict TypeScript check
npm test                       # Run all unit & integration tests
npm run build                  # Build plugin/dist/
orca plugin validate plugin    # Validate manifest & capabilities
orca plugin check plugin       # Check panels & custom editors
orca plugin dev watch ./plugin # Watch & auto-reload during development
```

---

## Credits, Upstream Acknowledgments & License

OrcaWorld builds upon and draws inspiration from the open-source community:

- **[sokpisethnhoeun/agent-flow](https://github.com/sokpisethnhoeun/agent-flow)** (MIT License) — Foundation for the Orca plugin v2 build toolchain, worker/panel RPC bridge, workflow canvas, and test harness.
- **[TheOrcDev/8bitcn-ui](https://github.com/TheOrcDev/8bitcn-ui)** (MIT License) — Inspiration for the retro pixel UI language, HUD, and dialogue styling.
- **Open-Source Libraries & Ecosystem** — Built with [React](https://react.dev/), [esbuild](https://esbuild.github.io/), [@xyflow/react](https://reactflow.dev/), [@dagrejs/dagre](https://github.com/dagrejs/dagre), [Radix UI](https://www.radix-ui.com/), [@assistant-ui/react](https://www.assistant-ui.com/), [TypeScript](https://www.typescriptlang.org/), and the **Orca** plugin ecosystem.

Full upstream license texts and copyright notices are preserved in [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

> **Non-Affiliation Disclaimer**: OrcaWorld is an independent community open-source project and is not officially affiliated with, sponsored by, or endorsed by Orca, `8bitcn-ui`, or `agent-flow`.

MIT License — see [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
