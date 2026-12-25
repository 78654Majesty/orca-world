<div align="center">

# OrcaWorld (Orca世界)

**English** | [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-FACC15?style=flat-square&labelColor=1B1B2F)](./LICENSE)
[![Orca Plugin v2](https://img.shields.io/badge/Orca-Plugin%20v2-38BDF8?style=flat-square&labelColor=1B1B2F)](#installation)
[![UI Style: 8-bit Pixel](https://img.shields.io/badge/UI-8--bit%20Pixel-4ADE80?style=flat-square&labelColor=1B1B2F)](#feature-gallery)
[![i18n: EN / 中文](https://img.shields.io/badge/i18n-EN%20%2F%20%E4%B8%AD%E6%96%87-C084FC?style=flat-square&labelColor=1B1B2F)](#feature-gallery)

> **Your 8-bit AI Agent World for Orca — Build your pixel party, track quests, and watch them ship while you dream.**

![OrcaWorld Light Parchment Quest Log](./docs/images/dashboard-light.png)

</div>

---

## Why OrcaWorld?

When multiple AI bots, sub-agents, and workspace sessions run in parallel inside [Orca](https://orca.so), tracking who owns what, where decisions are blocked, and how roles collaborate across repositories quickly turns into tab-switching fatigue.

**OrcaWorld (`orca-world`)** turns your Orca multi-agent workflow into an authentic **8-bit Retro Pixel AI Party Command Center**:

- **Quest Log & 4-Cell Clickable HUD** — Separates `BOSS ASK` (Needs You), `ACTIVE` (In Progress), `DONE` (Delivered), and `IDLE` (Workspace Sessions) with zero status conflation and segmented 8-bit XP progress bars.
- **Custom 8-bit Grouped Filter & 2-Level Ownership Tree** — Accessible pixel dropdowns (`role="combobox"` / `listbox`) with consistent `[Team]`, `[Bot]`, and `[Project]` prefixes, plus a default-expanded 2-level ownership tree (`├─` / `└─`) so historical sessions stay organized without drowning out active quests.
- **4-Role Swimlane Quest Roadmap + Fit Zoom** — Deterministic 1:1 pixel-aligned SVG Bezier roadmap connecting Lead Brief → Dynamic Team Roles → Workspace Execution → Delivery Package, with `Fit / 75% / 100%` viewport controls so docked inspectors never clip columns.
- **8-bit IM Role Chat Stream** — Right-aligned warm gold Owner bubbles and left-aligned AI role bubbles with square pixel avatars and deterministic high-contrast role highlight colors (CTO, Dev, QA, PM, and custom roles), plus a collapsible pinned consensus banner.
- **RPG Dialogue Box Owner Decision Gate** — Displays each item's real live Needs You question & options with optimistic version locking, backend 60-second `(item, version)` idempotency deduplication, instant UI submit lock, and bounded auto-sync polling so rapid clicks never send duplicate handoffs.
- **Light Parchment & Dark Dungeon + Full EN / 简体中文 i18n** — Zero external font CDN dependency (100% offline/CSP-safe), crisp Chinese + English readability, adapting seamlessly from a **485px Orca sidebar** to a **1200px+ full-screen `.orcaworld` canvas**.
- **Dynamic Multi-Team & Custom Role Engine** — Configure multiple squads (Software Delivery, Quantitative Strategy, or Custom), bind existing Orca Bots or virtual workers, and map multi-repo workspaces with tri-state repo selection.

---

## Feature Gallery

### 1. Dark Dungeon HUD & Custom 8-bit Grouped Dropdown
Accessible `PixelSelect` dropdowns replace mismatched native OS selects, organizing every owner cleanly under `TEAMS`, `BOTS`, and `PROJECTS`:

![OrcaWorld Dark Dungeon HUD with PixelSelect Dropdown](./docs/images/dashboard-dark.png)

### 2. 485px Narrow Orca Sidebar Layout
Built specifically for Orca's right sidebar: compact `OW` crest header with breathing room, 2×2 clickable HUD, stacked quest cards, and zero horizontal overflow:

<p align="center">
  <img src="./docs/images/sidebar-narrow.png" alt="OrcaWorld 485px Narrow Sidebar" width="440" />
</p>

### 3. 4-Role Swimlane Quest Roadmap & 8-bit IM Chat Stream
Click any quest to inspect its full 4-column Swimlane Roadmap in `Fit` mode alongside the docked Inspector Drawer with color-coded AI role chat bubbles on the left and Owner messages on the right:

![OrcaWorld 4-Role Swimlane and 8-bit IM Chat Stream](./docs/images/swimlane-im-light.png)

### 4. RPG Dialogue Box — Safe Owner Decision Gate
When a Bot asks for approval (`Needs You`), OrcaWorld renders an 8-bit RPG Dialogue Box with the item's live question, recommended option tag, dry-run command preview, duplicate-submit protection, and automatic status sync:

![OrcaWorld Dark Dungeon RPG Dialogue Box](./docs/images/rpg-dialogue-dark.png)

---

## Installation

> **Prerequisites**: [Orca](https://orca.so) (`>= 1.4.259`) with the `orca` CLI available in `PATH`, and Node.js `>= 20`.

### Option 1: Install with AI (Recommended)

Copy and paste the prompt below directly into **Orca Agent**, **Claude Code**, **Codex**, or **Antigravity**:

```text
Please install the OrcaWorld (orca-world) plugin into my local Orca instance:
1. Clone https://github.com/78654Majesty/orca-world.git into ~/orca-plugins/orca-world (or pull latest if it already exists).
2. Inside ~/orca-plugins/orca-world, run `npm install && npm run build`.
3. Validate the plugin with `orca plugin validate plugin --json` and `orca plugin check plugin --json`.
4. Load the plugin folder into Orca using `orca plugin dev load ./plugin --json` (or `orca plugin install ./plugin --json`).
   - If Orca returns `approval_required` with an `--approve <fingerprint>` command, pause and show me the exact capabilities and command so I can confirm before running it with `--approve`.
5. Run `orca plugin dev reload --json` and confirm `local.orca-world` is running, then open the panel with `orca plugin open local.orca-world --panel workbench`.
```

### Option 2: Manual Installation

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

> **Capability Approval**: Because OrcaWorld runs a local Node worker (`trusted-worker`) with least-privilege capabilities (`workspace:read`, `workspace:write`, `agent:read`, `storage:own`, `settings:own`, `notifications:show`), Orca will print an `approval_required` summary with an exact `--approve <fingerprint>` command on first load. Review the permissions and re-run with the printed `--approve <fingerprint>` flag.

#### Reloading & Opening the Panel

```bash
# Reload after rebuilding local changes
npm run build && orca plugin dev reload

# Open the OrcaWorld panel in Orca's right sidebar
orca plugin open local.orca-world --panel workbench
```

#### Troubleshooting
- **`tsc` reports missing `orca` types**: Run `npm run types` first (`orca plugin types plugin`) to generate `.orca/types/` locally.
- **Panel does not reflect new UI changes**: Run `npm run build && orca plugin dev reload` and check `orca plugin logs local.orca-world`.
- **Full-screen canvas**: Click `+ → New OrcaWorld Canvas (.orcaworld)` in Orca's tab bar, or enable **Browser dashboard** in Orca Settings → Plugins → OrcaWorld.

---

## Architecture & Development

```text
orca-world/
├── plugin/                  # Orca Plugin v2 manifest, icons, templates, built dist/
│   ├── orca-plugin.json     # Manifest (id: "orca-world", panel + .orcaworld editor + commands)
│   └── templates/           # Starter .orcaworld canvas template
├── src/
│   ├── shared/              # Shared TypeScript contracts, redaction, state helpers
│   ├── worker/              # Node.js trusted-worker: Orca CLI bridge, DemandAggregator, SafeActionGate, GitVerifier
│   └── ui/                  # React 18 UI: 8-bit Quest Log, SwimlaneGraph, InspectorDrawer, PixelSelect, i18n
├── bin/team-ctl.mjs         # Zero-dependency local CLI for recording discussions, consensus & ledgers
├── test/                    # 500+ Node test runner unit & integration tests
├── docs/images/             # Sanitized mock feature screenshots
└── build.mjs                # esbuild bundler for worker + UI + layout worker
```

### Development Commands

```bash
npm install                  # Install dev dependencies
npm run types                # Generate local Orca plugin TypeScript definitions
npm run typecheck            # Run strict TypeScript typecheck
npm test                     # Run all unit & integration tests
npm run build                # Build plugin/dist/ (worker + UI bundles)
orca plugin validate plugin  # Validate plugin manifest & capabilities
orca plugin check plugin     # Statically check panels & custom editors
orca plugin dev watch ./plugin # Live-reload plugin during development
```

---

## Credits & Acknowledgments

OrcaWorld stands on the shoulders of awesome open-source projects:

- **[sokpisethnhoeun/agent-flow](https://github.com/sokpisethnhoeun/agent-flow)** (MIT License) — Foundation for the Orca plugin v2 build toolchain, worker/panel RPC bridge, workflow canvas, and test harness.
- **[TheOrcDev/8bitcn-ui](https://github.com/TheOrcDev/8bitcn-ui)** (MIT License) — Inspiration for OrcaWorld's 8-bit retro pixel aesthetic, RPG dialogue boxes, and HUD components.
- **Open-Source Ecosystem** — Powered by [React](https://react.dev/), [esbuild](https://esbuild.github.io/), [@xyflow/react](https://reactflow.dev/), [@dagrejs/dagre](https://github.com/dagrejs/dagre), [Radix UI](https://www.radix-ui.com/), [@assistant-ui/react](https://www.assistant-ui.com/), [TypeScript](https://www.typescriptlang.org/), and the **Orca** plugin ecosystem.

Full upstream license texts and copyright notices are preserved in [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

> **Non-Affiliation Disclaimer**: OrcaWorld is an independent community open-source project and is not officially affiliated with, sponsored by, or endorsed by Orca, `8bitcn-ui`, or `agent-flow`.

---

## License

MIT — see [`LICENSE`](./LICENSE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
