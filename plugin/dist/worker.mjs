var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/worker/local-chat/none.ts
var none_exports = {};
__export(none_exports, {
  localChat: () => localChat
});
var localChat;
var init_none = __esm({
  "src/worker/local-chat/none.ts"() {
    localChat = null;
  }
});

// src/worker/runtime.ts
import { homedir as homedir8 } from "node:os";
import { fileURLToPath as fileURLToPath2 } from "node:url";

// src/shared/prompt-actions/agents.ts
var TEAM_AGENTS = [
  { id: "claude", label: "Claude", binaries: ["claude"] },
  { id: "codex", label: "Codex", binaries: ["codex"] },
  { id: "antigravity", label: "Antigravity (agy)", binaries: ["agy", "antigravity"] },
  { id: "gemini", label: "Gemini", binaries: ["gemini"] },
  { id: "cursor", label: "Cursor", binaries: ["cursor-agent"] },
  { id: "opencode", label: "OpenCode", binaries: ["opencode"] },
  { id: "copilot", label: "Copilot", binaries: ["copilot"] }
];
var TEAM_AGENT_IDS = TEAM_AGENTS.map((agent) => agent.id);
var isLocalHost = (hostId) => hostId === null || hostId === "local";

// src/shared/commands.ts
var DESTRUCTIVE_COMMANDS = /* @__PURE__ */ new Set(["agent.stop", "task.cancel", "team.launch"]);
var ALL_COMMANDS = [
  "terminal.focus",
  "terminal.read",
  "agent.launch",
  "agent.resume",
  "agent.stop",
  "agent.readOutput",
  "task.create",
  "task.update",
  "task.cancel",
  "task.retry",
  "task.dispatch",
  "gate.resolve",
  "worktree.create",
  "worktree.open",
  "worktree.inspect",
  "message.send",
  "model.change",
  "labels.update",
  "history.list",
  "history.load",
  "dashboard.info",
  "entity.detail",
  "dashboard.enable",
  "dashboard.controls",
  "agent.prompt",
  "agent.image",
  "viewer.ping",
  "agent.attach",
  "star.visit",
  "star.answer",
  "update.check",
  "update.run",
  "team.agents",
  "team.launch",
  "agent.pending",
  "agent.answer"
];
var READ_ONLY_COMMANDS = /* @__PURE__ */ new Set([
  "terminal.read",
  "agent.readOutput",
  "worktree.inspect",
  "history.list",
  "history.load",
  "dashboard.info",
  "entity.detail",
  "agent.image",
  "viewer.ping",
  // Only Agent Flow's own "star the project" prompt state; nothing in Orca changes.
  "star.visit",
  "star.answer",
  "update.check",
  "team.agents",
  "agent.pending"
]);
var ValidationError = class extends Error {
  code = "invalid_params";
};
var ID = /^[A-Za-z0-9_:.\-/@]{1,400}$/;
var AGENT = /^[a-z0-9][a-z0-9-]{0,40}$/;
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
var MODEL = /^[A-Za-z0-9_.:@/\-[\]]{1,120}$/;
var EFFORT = /^[a-z]{1,20}$/;
var TASK_STATUS = ["pending", "ready", "dispatched", "completed", "failed", "blocked"];
var WORKTREE_MODES = ["new-child", "current"];
var COMMAND_PARAMS = {
  "terminal.focus": { terminalId: { type: "string", required: true, pattern: ID } },
  "terminal.read": { terminalId: { type: "string", required: true, pattern: ID } },
  "agent.launch": {
    workspaceId: { type: "string", required: true, pattern: ID },
    agent: { type: "string", required: true, pattern: AGENT },
    prompt: { type: "string", max: 2e4 }
  },
  "agent.resume": {
    workspaceId: { type: "string", required: true, pattern: ID },
    agent: { type: "string", required: true, pattern: AGENT },
    sessionId: { type: "string", required: true, pattern: ID }
  },
  "agent.stop": { agentId: { type: "string", required: true, pattern: ID } },
  "agent.readOutput": {
    agentId: { type: "string", required: true, pattern: ID },
    before: { type: "string", max: 200, pattern: /^[A-Za-z0-9_.:-]{1,200}$/ },
    /** The version the view already shows: an unchanged answer is then sent as `{ unchanged: true }`. */
    since: { type: "string", max: 64, pattern: /^[a-f0-9]{8,64}$/ }
  },
  "task.create": {
    runId: { type: "string", required: true, pattern: ID },
    title: { type: "string", required: true, max: 200 },
    spec: { type: "string", required: true, max: 6e4 },
    deps: { type: "stringArray", maxItems: 50, pattern: ID },
    parentId: { type: "string", pattern: ID }
  },
  "task.update": {
    taskId: { type: "string", required: true, pattern: ID },
    runId: { type: "string", required: true, pattern: ID },
    status: { type: "string", required: true, oneOf: TASK_STATUS },
    result: { type: "string", max: 4e3 }
  },
  "task.cancel": {
    taskId: { type: "string", required: true, pattern: ID },
    runId: { type: "string", required: true, pattern: ID }
  },
  "task.retry": {
    taskId: { type: "string", required: true, pattern: ID },
    runId: { type: "string", required: true, pattern: ID },
    agent: { type: "string", pattern: AGENT },
    model: { type: "string", pattern: MODEL },
    effort: { type: "string", pattern: EFFORT },
    worktree: { type: "string", oneOf: WORKTREE_MODES }
  },
  "task.dispatch": {
    taskId: { type: "string", required: true, pattern: ID },
    runId: { type: "string", required: true, pattern: ID },
    agent: { type: "string", pattern: AGENT },
    model: { type: "string", pattern: MODEL },
    effort: { type: "string", pattern: EFFORT },
    worktree: { type: "string", oneOf: WORKTREE_MODES }
  },
  "gate.resolve": {
    gateId: { type: "string", required: true, pattern: ID },
    runId: { type: "string", required: true, pattern: ID },
    resolution: { type: "string", required: true, max: 4e3 }
  },
  "worktree.create": {
    projectId: { type: "string", required: true, pattern: ID },
    name: { type: "string", max: 120 },
    baseBranch: { type: "string", max: 200 },
    agent: { type: "string", pattern: AGENT },
    prompt: { type: "string", max: 2e4 }
  },
  "worktree.open": { workspaceId: { type: "string", required: true, pattern: ID } },
  "worktree.inspect": { path: { type: "string", required: true, max: 1e3 } },
  "message.send": {
    runId: { type: "string", required: true, pattern: ID },
    to: { type: "string", required: true, pattern: ID },
    subject: { type: "string", required: true, max: 200 },
    body: { type: "string", required: true, max: 2e4 }
  },
  "model.change": {
    agentId: { type: "string", required: true, pattern: ID },
    model: { type: "string", pattern: MODEL },
    effort: { type: "string", pattern: EFFORT }
  },
  "labels.update": {
    accountTeams: { type: "record", maxKeys: 100 },
    agentRoles: { type: "record", maxKeys: 100 },
    projectNames: { type: "record", maxKeys: 200 },
    projectColors: { type: "record", maxKeys: 200 },
    projectRules: { type: "record", maxKeys: 100 },
    leadAccount: { type: "string", max: 300 }
  },
  "history.list": {},
  "history.load": { runId: { type: "string", required: true, pattern: ID } },
  "dashboard.info": {},
  /** A visible UI says it is still open, so the worker keeps its fast pace. */
  "viewer.ping": {},
  "agent.image": { agentId: { type: "string", required: true, pattern: ID }, ref: { type: "string", required: true, max: 200, pattern: /^[A-Za-z0-9_.:-]{1,120}\|\d{1,4}(\|\d{1,4})?$/ }, offset: { type: "string", pattern: /^\d{1,9}$/ } },
  "agent.prompt": {
    agentId: { type: "string", required: true, pattern: ID },
    text: { type: "string", max: 2e4 },
    /** Images uploaded with agent.attach (their ids, never paths). */
    attachments: { type: "stringArray", maxItems: 5, pattern: UUID }
  },
  /** Records today's visit; answers whether to show the "star on GitHub" prompt now. */
  /** Is a newer release out? (installed copies only; cached for 6 hours unless forced) */
  "update.check": { force: { type: "boolean" } },
  /** Runs `orca plugin update` for this plugin. */
  "update.run": {},
  /** What a blocked or waiting agent is asking, and the choices on its screen. */
  "agent.pending": { agentId: { type: "string", required: true, pattern: ID } },
  /** Presses a choice's key, only if the same question (fingerprint) is still on screen. */
  "agent.answer": {
    agentId: { type: "string", required: true, pattern: ID },
    /** Terminal: the key to press, and the menu it belongs to. */
    key: { type: "string", pattern: /^[1-9]$/ },
    fingerprint: { type: "string", pattern: /^[a-f0-9]{16}$/ },
    /** Chat session (local builds): the waiting prompt, its revision, and the chosen option ids. */
    itemId: { type: "string", max: 600, pattern: /^[A-Za-z0-9_:.%~-]{1,600}$/ },
    revision: { type: "string", pattern: /^\d{1,9}$/ },
    optionIds: { type: "stringArray", maxItems: 32, pattern: /^[A-Za-z0-9_:.%~-]{1,200}$/ }
  },
  /** Agents that can join a combined run on this computer. */
  "team.agents": {},
  /** Launches the primary agent as lead of a combined run; the worker builds the prompt. */
  "team.launch": {
    workspaceId: { type: "string", required: true, max: 1e3 },
    primary: { type: "string", required: true, oneOf: TEAM_AGENT_IDS },
    workers: { type: "stringArray", maxItems: 6, pattern: AGENT },
    prompt: { type: "string", required: true, max: 2e4 }
  },
  "star.visit": {},
  "star.answer": { answer: { type: "string", required: true, oneOf: ["starred", "later", "never"] } },
  /** One base64 chunk of an image for the message box; the last one (`done`) saves it. */
  "agent.attach": {
    uploadId: { type: "string", required: true, pattern: UUID },
    mediaType: { type: "string", required: true, oneOf: ["image/png", "image/jpeg", "image/webp", "image/gif"] },
    chunk: { type: "string", required: true, max: 5e4, pattern: /^[A-Za-z0-9+/]*={0,2}$/ },
    offset: { type: "string", required: true, pattern: /^\d{1,9}$/ },
    done: { type: "boolean" }
  },
  "dashboard.controls": { enabled: { type: "boolean", required: true } },
  "dashboard.enable": { enabled: { type: "boolean", required: true } },
  "entity.detail": { key: { type: "string", required: true, max: 420, pattern: /^(task|message):[A-Za-z0-9_:.\-]{1,400}$/ } }
};
function validateCommand(input) {
  if (!isRecord(input)) throw new ValidationError("Command must be an object.");
  const { requestId, kind, params, confirmed } = input;
  if (typeof requestId !== "string" || !/^[A-Za-z0-9_-]{8,80}$/.test(requestId)) throw new ValidationError("requestId is missing or malformed.");
  if (typeof kind !== "string" || !ALL_COMMANDS.includes(kind)) throw new ValidationError(`Unknown command "${String(kind)}".`);
  if (confirmed !== void 0 && typeof confirmed !== "boolean") throw new ValidationError("confirmed must be a boolean.");
  const spec = COMMAND_PARAMS[kind];
  const raw = params === void 0 ? {} : params;
  if (!isRecord(raw)) throw new ValidationError("params must be an object.");
  for (const key of Object.keys(raw)) if (!Object.hasOwn(spec, key)) throw new ValidationError(`Unknown field "${key}" for ${kind}.`);
  const clean3 = {};
  for (const [key, field] of Object.entries(spec)) {
    const value = raw[key];
    if (value === void 0 || value === null || value === "") {
      if (field.required) throw new ValidationError(`${key} is required for ${kind}.`);
      continue;
    }
    clean3[key] = checkField(kind, key, field, value);
  }
  return { requestId, kind, params: clean3, confirmed: confirmed === true };
}
function checkField(kind, key, field, value) {
  const where = `${key} for ${kind}`;
  switch (field.type) {
    case "string": {
      if (typeof value !== "string") throw new ValidationError(`${where} must be a string.`);
      if (field.max !== void 0 && value.length > field.max) throw new ValidationError(`${where} is longer than ${field.max} characters.`);
      if (field.pattern && !field.pattern.test(value)) throw new ValidationError(`${where} has characters that are not allowed.`);
      if (field.oneOf && !field.oneOf.includes(value)) throw new ValidationError(`${where} must be one of ${field.oneOf.join(", ")}.`);
      return value;
    }
    case "boolean":
      if (typeof value !== "boolean") throw new ValidationError(`${where} must be true or false.`);
      return value;
    case "stringArray": {
      if (!Array.isArray(value)) throw new ValidationError(`${where} must be a list.`);
      if (field.maxItems !== void 0 && value.length > field.maxItems) throw new ValidationError(`${where} has too many items.`);
      for (const item of value) {
        if (typeof item !== "string" || field.pattern && !field.pattern.test(item)) throw new ValidationError(`${where} has an invalid item.`);
      }
      return [...new Set(value)];
    }
    case "record": {
      if (!isRecord(value)) throw new ValidationError(`${where} must be an object.`);
      const entries = Object.entries(value);
      if (field.maxKeys !== void 0 && entries.length > field.maxKeys) throw new ValidationError(`${where} has too many entries.`);
      const out = {};
      for (const [k, v] of entries) {
        if (typeof v !== "string" || k.length > 300 || v.length > 120) throw new ValidationError(`${where} entries must be short strings.`);
        out[k] = v;
      }
      return out;
    }
  }
}
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// src/shared/model.ts
var EMPTY_LABELS = { accountTeams: {}, agentRoles: {}, leadAccount: null, projectNames: {}, projectColors: {}, projectRules: {} };
function emptyLabels() {
  return { accountTeams: {}, agentRoles: {}, leadAccount: null, projectNames: {}, projectColors: {}, projectRules: {} };
}
function emptyCapabilities() {
  return { hostMethods: {}, commands: {}, actAsCoordinator: false, cliAvailable: false, cliPath: null, hooks: false, dashboard: { enabled: false, url: null }, apiMinor: 0, homeDir: null };
}
function emptyState() {
  return {
    seq: 0,
    generatedAt: Date.now(),
    agents: {},
    tasks: {},
    runs: {},
    messages: [],
    gates: {},
    worktrees: {},
    toolCalls: [],
    accounts: {},
    projects: {},
    capabilities: emptyCapabilities(),
    // A fresh copy: a shared object would let one state's labels leak into another.
    labels: emptyLabels()
  };
}

// src/shared/strict-json.ts
var MAX_DEPTH = 48;
function toStrictJson(value) {
  const seen = /* @__PURE__ */ new WeakSet();
  return sanitizeValue(value, seen, 0);
}
function sanitizeValue(value, seen, depth) {
  if (value === null || value === void 0) return null;
  if (depth > MAX_DEPTH) return null;
  const t = typeof value;
  if (t === "boolean" || t === "string") return value;
  if (t === "number") return Number.isFinite(value) ? value : null;
  if (t === "bigint") return value.toString();
  if (t === "function" || t === "symbol") return null;
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : null;
  }
  if (value instanceof RegExp) {
    return value.toString();
  }
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(value)) {
    return value.toString("utf8");
  }
  const obj = value;
  if (seen.has(obj)) return null;
  seen.add(obj);
  try {
    if (Array.isArray(value)) {
      const out2 = new Array(value.length);
      for (let i = 0; i < value.length; i++) {
        out2[i] = sanitizeValue(value[i], seen, depth + 1);
      }
      return out2;
    }
    if (value instanceof Set) {
      const out2 = [];
      for (const item of value) {
        out2.push(sanitizeValue(item, seen, depth + 1));
      }
      return out2;
    }
    if (value instanceof Map) {
      const out2 = {};
      for (const [k, v] of value.entries()) {
        if (v === void 0 || typeof v === "function" || typeof v === "symbol") continue;
        out2[String(k)] = sanitizeValue(v, seen, depth + 1);
      }
      return out2;
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === void 0 || typeof v === "function" || typeof v === "symbol") continue;
      out[k] = sanitizeValue(v, seen, depth + 1);
    }
    return out;
  } finally {
    seen.delete(obj);
  }
}

// src/worker/adapters/accounts-adapter.ts
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

// src/shared/mask-email.ts
function maskEmail(value) {
  const at = value.lastIndexOf("@");
  if (at <= 0) return value;
  const local = value.slice(0, at);
  const domain = value.slice(at + 1).split(".").map((part) => part ? part[0] + "*".repeat(Math.min(4, Math.max(2, part.length - 1))) : part).join(".");
  return `${local.slice(0, Math.min(3, local.length))}*****@${domain}`;
}

// src/worker/context.ts
function newAgent(id, role, now) {
  return {
    id,
    role,
    agent: null,
    title: null,
    parentId: null,
    runId: null,
    dispatchId: null,
    taskId: null,
    terminalId: null,
    terminalHandle: null,
    paneKey: null,
    sessionId: null,
    workspaceId: null,
    worktreePath: null,
    branch: null,
    model: null,
    effort: null,
    account: null,
    state: "unknown",
    outcome: null,
    stateSince: null,
    startedAt: null,
    endedAt: null,
    lastSeenAt: now,
    live: false,
    tokens: null,
    messageCount: null,
    failureCount: 0,
    retryOfDispatchId: null,
    callId: null,
    subagentType: null,
    description: null,
    evidence: [],
    version: 0
  };
}
function parseTime(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string" || !value || value === "None") return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? value.replace(" ", "T") + "Z" : value;
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : null;
}
function str(value) {
  return typeof value === "string" && value !== "" && value !== "None" ? value : null;
}

// src/worker/adapters/accounts-adapter.ts
var PROFILE_ENV_KEYS = ["CLAUDE_CONFIG_DIR", "CODEX_HOME", "GEMINI_CONFIG_DIR", "OPENCODE_CONFIG_DIR"];
var MAX_SESSION_FILES = 400;
var AccountsAdapter = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  homes = /* @__PURE__ */ new Map();
  sessionAccount = /* @__PURE__ */ new Map();
  /** Session files also carry the agent CLI's pid and busy/idle status: live evidence. */
  sessionProcess = /* @__PURE__ */ new Map();
  terminalAccount = /* @__PURE__ */ new Map();
  /** Full addresses stay in the worker (team labels may be keyed by them); views get masked ones. */
  emails = /* @__PURE__ */ new Map();
  /** Profile homes of Codex accounts (each may keep its own sessions/). */
  codexHomes() {
    return [...this.homes.entries()].filter(([, v]) => v.provider === "codex").map(([home]) => home);
  }
  /** Profile homes of Claude accounts (each has its own projects/ and sessions/). */
  claudeHomes() {
    return [...this.homes.entries()].filter(([, v]) => v.provider === "claude").map(([home]) => home);
  }
  async refresh() {
    await this.loadAccounts();
    this.sessionProcess.clear();
    await this.scanSessionFiles();
    this.applyToAgents();
    await this.applyLiveness();
  }
  /**
   * Live evidence for agents Orca's events have not reported since a restart: the agent CLI's
   * session file names its pid; if that process is running, the agent is live. Never overrides a
   * newer status event (the store orders state by observation time).
   */
  async applyLiveness() {
    for (const agent of Object.values(this.ctx.store.read().agents)) {
      if (!agent.sessionId || agent.role === "subagent") continue;
      const proc = this.sessionProcess.get(agent.sessionId);
      if (!proc) continue;
      const alive = await processAlive(proc.pid, proc.procStart);
      if (agent.live === alive && agent.state !== "unknown") continue;
      const state = !alive ? agent.state === "unknown" || agent.live ? "done" : agent.state : proc.status === "busy" ? "working" : "waiting";
      this.ctx.store.upsertAgent(agent.id, proc.updatedAt ?? 0, { live: alive, state, evidence: ["session-file"] }, () => agent);
    }
  }
  async loadAccounts() {
    const result = await this.ctx.cli.run(["account", "list"]);
    if (!result.ok) {
      this.ctx.log(`account list: ${result.code} ${result.message}`);
      return;
    }
    const labels = this.ctx.store.read().labels;
    const seen = /* @__PURE__ */ new Set();
    for (const [provider, info] of Object.entries(result.result)) {
      if (!info || !Array.isArray(info.accounts)) continue;
      for (const account of info.accounts) {
        seen.add(account.id);
        const email = str(account.email);
        if (email) this.emails.set(account.id, email);
        const record = {
          id: account.id,
          provider,
          email: email ? maskEmail(email) : null,
          label: labels.accountTeams[account.id] ?? (email ? labels.accountTeams[email] : void 0) ?? null,
          active: info.activeAccountId === account.id
        };
        this.ctx.store.put({ entity: "account", id: account.id, value: record });
        const home = str(account.home);
        if (home) this.homes.set(resolve(home), { accountId: account.id, provider });
      }
    }
    for (const id of Object.keys(this.ctx.store.read().accounts)) if (!seen.has(id)) this.ctx.store.put({ entity: "account", id, value: null });
  }
  async scanSessionFiles() {
    let budget = MAX_SESSION_FILES;
    for (const [home, { accountId }] of this.homes) {
      const dir = join(home, "sessions");
      let names;
      try {
        names = (await readdir(dir)).filter((name) => /^\d+\.json$/.test(name));
      } catch {
        continue;
      }
      for (const name of names) {
        if (budget-- <= 0) return;
        try {
          const parsed = JSON.parse(await readFile(join(dir, name), "utf8"));
          const sessionId = str(parsed.sessionId);
          if (sessionId) {
            this.sessionAccount.set(sessionId, accountId);
            if (typeof parsed.pid === "number") this.sessionProcess.set(sessionId, { pid: parsed.pid, procStart: parsed.procStart == null ? null : String(parsed.procStart), status: str(parsed.status), updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : null });
          }
        } catch {
        }
      }
    }
  }
  /** agent.launch.before: record the profile dir only. Returns nothing, so the launch goes on. */
  onLaunch(event) {
    if (!event.terminalId) return;
    for (const key of PROFILE_ENV_KEYS) {
      const value = event.env?.[key];
      if (!value) continue;
      const accountId = this.accountForProfileDir(value);
      if (accountId) {
        this.terminalAccount.set(event.terminalId, accountId);
        return;
      }
    }
  }
  accountForProfileDir(dir) {
    const target = resolve(dir);
    for (const [home, { accountId }] of this.homes) {
      if (target === home || target === dirname(home) || target.startsWith(home + "/")) return accountId;
    }
    return null;
  }
  applyToAgents() {
    const state = this.ctx.store.read();
    for (const agent of Object.values(state.agents)) {
      let ref = null;
      const fromSession = agent.sessionId ? this.sessionAccount.get(agent.sessionId) : void 0;
      const fromLaunch = agent.terminalId ? this.terminalAccount.get(agent.terminalId) : void 0;
      if (fromSession) ref = this.ref(fromSession, "session-file");
      else if (fromLaunch) ref = this.ref(fromLaunch, "launch-capture");
      else if (agent.role === "subagent" && agent.parentId) ref = state.agents[agent.parentId]?.account ?? null;
      if (!ref) continue;
      if (agent.account && agent.account.accountId === ref.accountId && agent.account.label === ref.label) continue;
      this.ctx.store.upsertAgent(agent.id, agent.lastSeenAt, { account: ref, evidence: [ref.source] }, () => agent);
    }
  }
  ref(accountId, source) {
    const account = this.ctx.store.read().accounts[accountId];
    const labels = this.ctx.store.read().labels;
    const email = this.emails.get(accountId);
    const label = labels.accountTeams[accountId] ?? (email ? labels.accountTeams[email] : void 0) ?? account?.email ?? null;
    return { accountId, label, provider: account?.provider ?? null, source };
  }
};
async function processAlive(pid, procStart) {
  try {
    process.kill(pid, 0);
  } catch (error) {
    if (error.code !== "EPERM") return false;
  }
  if (procStart && process.platform === "linux") {
    try {
      const stat11 = await readFile(`/proc/${pid}/stat`, "utf8");
      const fields = stat11.slice(stat11.lastIndexOf(")") + 2).split(" ");
      return fields[19] === procStart;
    } catch {
      return false;
    }
  }
  return true;
}

// src/worker/state/identity-index.ts
var IdentityIndex = class {
  byKey = /* @__PURE__ */ new Map();
  link(agentId, keys) {
    for (const key of keyList(keys)) {
      const existing = this.byKey.get(key);
      if (existing && existing.startsWith("dispatch:") && !agentId.startsWith("dispatch:")) continue;
      this.byKey.set(key, agentId);
    }
  }
  resolve(keys) {
    for (const key of keyList(keys)) {
      const id = this.byKey.get(key);
      if (id) return id;
    }
    return null;
  }
  unlinkAgent(agentId) {
    for (const [key, id] of this.byKey) if (id === agentId) this.byKey.delete(key);
  }
};
function keyList(keys) {
  const out = [];
  if (keys.paneKey) out.push(`pane:${normalizePaneKey(keys.paneKey)}`);
  if (keys.terminalHandle) out.push(`handle:${keys.terminalHandle}`);
  if (keys.terminalId) out.push(`term:${keys.terminalId}`);
  if (keys.sessionId) out.push(`session:${keys.sessionId}`);
  return out;
}
function normalizePaneKey(paneKey) {
  if (paneKey.startsWith("structured-agent-session-")) return paneKey.split(":")[0];
  return paneKey;
}
function samePaneKey(a, b) {
  return Boolean(a && b && normalizePaneKey(a) === normalizePaneKey(b));
}

// src/worker/state/merge-agents.ts
var CARRY = ["sessionId", "terminalId", "account", "tokens", "messageCount", "agent", "model", "effort", "branch", "worktreePath", "workspaceId"];
function mergeAgentInto(store, identity, targetId, sourceId) {
  if (targetId === sourceId) return;
  const state = store.read();
  const target = state.agents[targetId];
  const source = state.agents[sourceId];
  if (!target || !source) return;
  const patch = { evidence: source.evidence };
  for (const key of CARRY) if (target[key] == null && source[key] != null) patch[key] = source[key];
  if (source.lastSeenAt > target.lastSeenAt) Object.assign(patch, { state: source.state, live: source.live, stateSince: source.stateSince });
  store.upsertAgent(targetId, Math.max(source.lastSeenAt, target.lastSeenAt), patch, () => target);
  for (const agent of Object.values(state.agents)) if (agent.parentId === sourceId) store.upsertAgent(agent.id, agent.lastSeenAt, { parentId: targetId }, () => agent);
  store.removeAgent(sourceId);
  identity.unlinkAgent(sourceId);
  identity.link(targetId, { terminalId: source.terminalId, sessionId: source.sessionId, paneKey: source.paneKey });
}
var rank = (agent) => agent.dispatchId ? 3 : agent.role === "lead" ? 2 : 1;
function dedupeAgent(store, identity, agentId) {
  const agent = store.read().agents[agentId];
  if (!agent || agent.role === "subagent") return agentId;
  let survivor = agent;
  for (const other of Object.values(store.read().agents)) {
    if (other.id === survivor.id || other.role === "subagent") continue;
    if (other.dispatchId && survivor.dispatchId) continue;
    const same = other.terminalId && other.terminalId === survivor.terminalId || other.sessionId && other.sessionId === survivor.sessionId || samePaneKey(other.paneKey, survivor.paneKey);
    if (!same) continue;
    const keepOther = rank(other) > rank(survivor) || rank(other) === rank(survivor) && other.lastSeenAt > survivor.lastSeenAt;
    const [target, source] = keepOther ? [other, survivor] : [survivor, other];
    mergeAgentInto(store, identity, target.id, source.id);
    survivor = store.read().agents[target.id] ?? target;
  }
  return survivor.id;
}
function mergeDuplicatesOf(store, identity, dispatchAgentId) {
  const target = store.read().agents[dispatchAgentId];
  if (!target?.paneKey) return;
  for (const agent of Object.values(store.read().agents)) {
    if (agent.id === dispatchAgentId || agent.dispatchId || agent.role === "lead" || agent.role === "subagent") continue;
    if (samePaneKey(agent.paneKey, target.paneKey)) mergeAgentInto(store, identity, dispatchAgentId, agent.id);
  }
}

// src/worker/adapters/agents-adapter.ts
var MAX_WORKSPACES_PER_SCAN = 40;
var AgentsAdapter = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  workspaceByPath = /* @__PURE__ */ new Map();
  scanning = false;
  worktreeForPath(path) {
    return path ? this.workspaceByPath.get(path) ?? null : null;
  }
  /** Full re-scan: every workspace and the agents in the active ones. */
  async scan() {
    if (this.scanning) return;
    this.scanning = true;
    try {
      const { host } = this.ctx.orca;
      if (!host.has("workspace.list")) return;
      const listed = await host.call("workspace.list", { includeStatus: true });
      const seen = /* @__PURE__ */ new Set();
      for (const row of listed.workspaces) {
        const record = {
          id: row.id,
          name: row.name,
          path: row.path,
          branch: row.branch,
          project: row.project ?? null,
          projectId: row.projectId ?? null,
          hostId: row.hostId,
          kind: row.kind,
          status: row.status?.state ?? null,
          terminalCount: row.status?.terminalCount ?? null,
          lastActivityAt: row.status?.lastActivityAt ?? null,
          version: 0
        };
        seen.add(row.id);
        this.workspaceByPath.set(row.path, record);
        const previous = this.ctx.store.read().worktrees[row.id];
        this.ctx.store.put({ entity: "worktree", id: row.id, value: { ...record, version: (previous?.version ?? 0) + 1 } });
        if (!previous) {
          this.ctx.store.emit({ ts: this.ctx.now(), kind: "worktree.created", source: "host-call", entityId: row.id, summary: `Worktree ${row.name} (${row.branch ?? "no branch"})` });
        }
      }
      for (const id of Object.keys(this.ctx.store.read().worktrees)) {
        if (!seen.has(id) && !listed.truncated) this.ctx.store.put({ entity: "worktree", id, value: null });
      }
      await this.scanProjects();
      await this.scanAgents(listed.workspaces);
    } catch (error) {
      this.ctx.log(`agents scan failed: ${error.message}`);
    } finally {
      this.scanning = false;
    }
  }
  /** Orca's projects (name + root path) for grouping agents into project boxes. */
  async scanProjects() {
    const { host } = this.ctx.orca;
    if (!host.has("project.list")) return;
    try {
      const { projects, truncated } = await host.call("project.list", {});
      const seen = /* @__PURE__ */ new Set();
      for (const p of projects) {
        seen.add(p.id);
        this.ctx.store.put({ entity: "project", id: p.id, value: { id: p.id, name: p.name, path: p.path, kind: p.kind, hostId: p.hostId, hidden: p.hidden === true } });
      }
      if (!truncated) {
        for (const id of Object.keys(this.ctx.store.read().projects ?? {})) if (!seen.has(id)) this.ctx.store.put({ entity: "project", id, value: null });
      }
    } catch (error) {
      this.ctx.log(`project.list failed: ${error.message}`);
    }
  }
  async scanAgents(workspaces) {
    const { host } = this.ctx.orca;
    if (!host.has("agents.list")) return;
    const perWorkspace = (this.ctx.orca.api?.minor ?? 0) >= 10;
    const targets = perWorkspace ? workspaces.filter((w) => (w.status?.terminalCount ?? 0) > 0 || w.status && w.status.state !== "inactive").slice(0, MAX_WORKSPACES_PER_SCAN) : [];
    const calls = perWorkspace ? targets.map((w) => ({ workspace: w })) : [{ workspace: null }];
    for (const { workspace } of calls) {
      try {
        const result = await host.call("agents.list", workspace ? { workspaceId: workspace.id } : {});
        for (const row of result.agents) this.applyRow(row, workspace);
      } catch (error) {
        this.ctx.log(`agents.list failed for ${workspace?.id ?? "focused workspace"}: ${error.message}`);
      }
    }
  }
  applyRow(row, workspace) {
    const now = this.ctx.now();
    const existingId = this.ctx.identity.resolve({ terminalId: row.terminalId, sessionId: row.sessionId ?? null });
    const id = existingId ?? (row.terminalId ? `term:${row.terminalId}` : row.sessionId ? `session:${row.sessionId}` : null);
    if (!id) return;
    const previous = this.ctx.store.read().agents[id];
    const state = mapState(row.state);
    this.ctx.store.upsertAgent(
      id,
      row.stateStartedAt || now,
      {
        agent: row.agent ?? void 0,
        title: row.title ?? void 0,
        terminalId: row.terminalId ?? void 0,
        sessionId: row.sessionId ?? void 0,
        workspaceId: workspace?.id,
        worktreePath: workspace?.path,
        branch: workspace?.branch ?? void 0,
        description: row.task?.title ?? void 0,
        state,
        stateSince: row.stateStartedAt || void 0,
        live: state !== "done",
        startedAt: previous?.startedAt ?? row.stateStartedAt ?? now,
        evidence: ["host-call"]
      },
      () => newAgent(id, "agent", now)
    );
    this.ctx.identity.link(id, { terminalId: row.terminalId, sessionId: row.sessionId ?? null });
    dedupeAgent(this.ctx.store, this.ctx.identity, id);
    if (!previous) this.ctx.store.emit({ ts: now, kind: "agent.created", source: "host-call", entityId: id, summary: `${row.agent ?? "Agent"} ${row.title ?? ""} found (${row.state})`.trim() });
  }
  /** agent.status.changed: the most precise live signal Orca gives. */
  onStatus(event) {
    const now = this.ctx.now();
    const keys = { paneKey: event.paneKey, terminalId: event.terminalId ?? null, sessionId: event.sessionId ?? null };
    const id = this.ctx.identity.resolve(keys) ?? (event.terminalId ? `term:${event.terminalId}` : `pane:${event.paneKey}`);
    const previous = this.ctx.store.read().agents[id];
    const main = event.mainAgent;
    const state = mapState(main?.state ?? event.state, main?.outcome);
    const workspace = event.workspaceListId ? this.ctx.store.read().worktrees[event.workspaceListId] : void 0;
    const record = this.ctx.store.upsertAgent(
      id,
      event.receivedAt || now,
      {
        paneKey: event.paneKey,
        terminalId: event.terminalId,
        sessionId: event.sessionId,
        title: event.title,
        workspaceId: event.workspaceListId ?? event.workspaceId ?? void 0,
        worktreePath: workspace?.path,
        branch: workspace?.branch ?? void 0,
        state,
        outcome: main?.outcome ?? void 0,
        stateSince: main?.stateStartedAt ?? event.receivedAt,
        live: state === "working" || state === "blocked" || state === "waiting",
        startedAt: previous?.startedAt ?? event.receivedAt ?? now,
        endedAt: state === "done" || state === "failed" ? event.receivedAt : null,
        evidence: ["host-event"]
      },
      () => newAgent(id, "agent", now)
    );
    this.ctx.identity.link(id, keys);
    dedupeAgent(this.ctx.store, this.ctx.identity, id);
    if (!previous || previous.state !== record.state) {
      const kind = !previous ? "agent.started" : state === "failed" ? "agent.failed" : state === "done" ? "agent.completed" : "agent.status_changed";
      this.ctx.store.emit({
        ts: event.receivedAt || now,
        kind,
        source: "host-event",
        entityId: id,
        runId: record.runId,
        summary: `${record.title ?? record.agent ?? "Agent"}: ${previous?.state ?? "new"} \u2192 ${state}${main?.outcome ? ` (${main.outcome})` : ""}`
      });
    }
  }
};
function mapState(state, outcome) {
  if (state === "done" && outcome && (outcome === "failure" || outcome === "interruption")) return "failed";
  return state;
}

// src/worker/adapters/codex-subagents-adapter.ts
import { open as open3, readdir as readdir3, stat as stat2 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { join as join3 } from "node:path";

// src/shared/redact.ts
var REDACTED = "[redacted]";
var PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[redacted-private-key]"],
  // Bearer before the key=value rules: they would otherwise eat the word "Bearer".
  [/(Bearer\s+)[A-Za-z0-9._~+/-]{12,}=*/g, "$1[redacted]"],
  [/\b(sk-ant-[A-Za-z0-9_-]{10,})/g, "[redacted-key]"],
  [/\b(sk-[A-Za-z0-9_-]{20,})/g, "[redacted-key]"],
  [/\b(gh[pousr]_[A-Za-z0-9]{20,})/g, "[redacted-token]"],
  [/\b(github_pat_[A-Za-z0-9_]{20,})/g, "[redacted-token]"],
  [/\b(xox[abprs]-[A-Za-z0-9-]{10,})/g, "[redacted-token]"],
  [/\b(AKIA[0-9A-Z]{16})\b/g, "[redacted-aws-key]"],
  [/\b(AIza[0-9A-Za-z_-]{30,})/g, "[redacted-key]"],
  [/\b(eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})/g, "[redacted-jwt]"],
  // URL credentials: keep the user name, hide the password.
  [/\b([a-z][a-z0-9+.-]*:\/\/[^\s:/@?#]+:)[^\s@/?#]+@/gi, `$1${REDACTED}@`]
];
var STRONG_SEGMENTS = /* @__PURE__ */ new Set(["password", "passwd", "passphrase", "secret", "credential", "credentials", "authorization", "apikey", "privatekey"]);
var KEY_PREFIXES = /* @__PURE__ */ new Set(["api", "access", "private", "secret", "auth", "signing", "encryption", "master", "client", "license", "session"]);
function segments(key) {
  return key.split(/[_.-]+/).flatMap((part) => part.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(" ")).filter(Boolean).map((seg) => seg.toLowerCase());
}
function isSensitiveKey(key) {
  const segs = segments(key);
  if (segs.length === 0) return false;
  if (segs.some((seg) => STRONG_SEGMENTS.has(seg))) return true;
  const upper = /[A-Z]/.test(key) && key === key.toUpperCase();
  const last = segs[segs.length - 1];
  if (last === "token") return true;
  if (last === "key") return upper || segs.length > 1 && KEY_PREFIXES.has(segs[segs.length - 2]);
  if (last === "pass") return upper;
  return false;
}
function alreadyRedacted(value) {
  return value.startsWith("[redacted");
}
var KEY = String.raw`[A-Za-z][A-Za-z0-9_.-]*`;
var DQ = String.raw`"((?:\\.|[^"\\\n])*)"`;
var SQ = String.raw`'((?:\\.|[^'\\\n])*)'`;
function replaceEach(text, pattern, handler) {
  const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g");
  let out = "";
  let copied = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    const replacement = handler(m.slice(1));
    if (replacement === null) {
      re.lastIndex = m.index + 1;
      continue;
    }
    out += text.slice(copied, m.index) + replacement;
    copied = m.index + m[0].length;
    re.lastIndex = copied;
  }
  return out + text.slice(copied);
}
var QUOTED_KEY = new RegExp(String.raw`(["'])(${KEY})\1(\s*:\s*)(?:${DQ}|${SQ})`, "g");
function redactQuotedKeys(text) {
  return replaceEach(text, QUOTED_KEY, ([q, key, sep6, dq, sq]) => {
    const value = dq ?? sq ?? "";
    if (!value || alreadyRedacted(value) || !isSensitiveKey(key)) return null;
    const vq = dq !== void 0 ? '"' : "'";
    return `${q}${key}${q}${sep6}${vq}${REDACTED}${vq}`;
  });
}
var CLI_FLAG = new RegExp(String.raw`(?<![\w-])(--(${KEY}))(=|[ \t]+)(?:${DQ}|${SQ}|([^\s"'-][^\s"']*))`, "g");
function redactCliFlags(text) {
  return replaceEach(text, CLI_FLAG, ([flag2, name, sep6, dq, sq, bare]) => {
    const value = dq ?? sq ?? bare ?? "";
    if (!value || alreadyRedacted(value) || !isSensitiveKey(name)) return null;
    return `${flag2}${sep6}${REDACTED}`;
  });
}
var ASSIGNMENT = new RegExp(String.raw`(?<![\w.-])(${KEY})(\s*[:=]\s*)(?:${DQ}|${SQ}|([^\s"'&]+))`, "g");
var MIN_BARE_VALUE = 6;
function redactAssignments(text) {
  return replaceEach(text, ASSIGNMENT, ([key, sep6, dq, sq, bare]) => {
    if (!isSensitiveKey(key)) return null;
    if (bare !== void 0) {
      if (bare.length < MIN_BARE_VALUE || alreadyRedacted(bare) || /^(Bearer|Basic)$/i.test(bare)) return null;
    } else {
      const value = dq ?? sq ?? "";
      if (!value || alreadyRedacted(value)) return null;
    }
    return `${key}${sep6}${REDACTED}`;
  });
}
function redact(text) {
  let out = text;
  for (const [pattern, replacement] of PATTERNS) out = out.replace(pattern, replacement);
  out = redactQuotedKeys(out);
  out = redactCliFlags(out);
  out = redactAssignments(out);
  return out;
}
function redactNullable(text) {
  return text == null ? null : redact(text);
}
function redactAndTruncate(text, max) {
  return truncate(redact(text), max);
}
function stripAnsi(text) {
  return text.replace(/\u001b\][^\u0007\u001b]*(\u0007|\u001b\\)/g, "").replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, "").replace(/\u001b[@-Z\\-_78=>]/g, "");
}
function truncate(text, max) {
  return text.length <= max ? text : text.slice(0, max - 1) + "\u2026";
}

// src/worker/adapters/subagent-files-adapter.ts
import { open as open2, readdir as readdir2, readFile as readFile2, realpath, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join as join2, sep } from "node:path";

// src/worker/pending/transcript-pending.ts
import { open } from "node:fs/promises";
var TAIL_BYTES = 64 * 1024;
async function lastOpenToolUse(path) {
  let handle;
  try {
    handle = await open(path, "r");
  } catch {
    return null;
  }
  try {
    const { size } = await handle.stat();
    const start = Math.max(0, size - TAIL_BYTES);
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(size - start), 0, size - start, start);
    const lines = buffer.subarray(0, bytesRead).toString("utf8").trimEnd().split("\n");
    for (let i = lines.length - 1; i >= 0; i--) {
      let entry;
      try {
        entry = JSON.parse(lines[i]);
      } catch {
        continue;
      }
      if (entry.type !== "assistant" && entry.type !== "user") continue;
      const content = entry.message?.content;
      if (entry.type !== "assistant" || !Array.isArray(content)) return null;
      const uses = content.filter((block) => block?.type === "tool_use");
      const last = uses[uses.length - 1];
      if (!last) return null;
      return { name: typeof last.name === "string" ? last.name : "tool", input: last.input && typeof last.input === "object" ? last.input : {} };
    }
    return null;
  } catch {
    return null;
  } finally {
    await handle.close();
  }
}

// src/worker/adapters/subagent-files-adapter.ts
var ACTIVE_WRITE_MS = 9e4;
var OPEN_TOOL_MS = 30 * 60 * 1e3;
var RECENT_SESSION_MS = 6 * 60 * 60 * 1e3;
var DIR_RETRY_MS = 6e4;
var MAX_SESSIONS_PER_SCAN = 40;
var MAX_META_CACHE = 2e3;
var SUBAGENT_LIVENESS = { ACTIVE_WRITE_MS, OPEN_TOOL_MS, RECENT_SESSION_MS };
var SubagentFilesAdapter = class {
  constructor(ctx, claudeHomes) {
    this.ctx = ctx;
    this.claudeHomes = claudeHomes;
  }
  sessionDirs = /* @__PURE__ */ new Map();
  seenMtime = /* @__PURE__ */ new Map();
  metaCache = /* @__PURE__ */ new Map();
  openToolCache = /* @__PURE__ */ new Map();
  /** subagent node id → its transcript file, for the Output tab. */
  transcripts = /* @__PURE__ */ new Map();
  sessionFiles = /* @__PURE__ */ new Map();
  transcriptFor(agentId) {
    return this.transcripts.get(agentId) ?? null;
  }
  /** The transcript of a subagent, or of a Claude session (chat or terminal) by its session id. */
  async transcriptPathFor(agent) {
    if (agent.role === "subagent") return this.transcriptFor(agent.id);
    if (!agent.sessionId || agent.agent !== "claude" && agent.agent !== null) return null;
    const cached = this.sessionFiles.get(agent.sessionId);
    if (cached !== void 0) return cached;
    let found = null;
    for (const root of await this.projectRoots()) {
      let projects = [];
      try {
        projects = await readdir2(root);
      } catch {
        continue;
      }
      for (const project of projects) {
        const file = join2(root, project, `${agent.sessionId}.jsonl`);
        try {
          if ((await stat(file)).isFile()) {
            found = file;
            break;
          }
        } catch {
        }
      }
      if (found) break;
    }
    if (found) this.sessionFiles.set(agent.sessionId, found);
    return found;
  }
  async scan() {
    const now = this.ctx.now();
    const roots = await this.projectRoots();
    if (!roots.length) return;
    const parents = Object.values(this.ctx.store.read().agents).filter((a) => a.sessionId && a.role !== "subagent" && (a.agent === "claude" || a.agent === null) && (a.live || now - a.lastSeenAt < RECENT_SESSION_MS)).sort((a, b) => Number(b.live) - Number(a.live) || b.lastSeenAt - a.lastSeenAt).slice(0, MAX_SESSIONS_PER_SCAN);
    for (const parent of parents) {
      const dir = await this.subagentDir(roots, parent.sessionId, now);
      if (!dir) continue;
      await this.scanDir(dir, parent, now);
      for (const runDir of await workflowRunDirs(dir)) await this.scanDir(runDir, parent, now);
    }
  }
  async projectRoots() {
    const candidates = [join2(homedir(), ".claude", "projects"), ...this.claudeHomes().map((home) => join2(home, "projects"))];
    const out = /* @__PURE__ */ new Set();
    for (const candidate of candidates) {
      try {
        out.add(await realpath(candidate));
      } catch {
      }
    }
    return [...out];
  }
  /**
   * <project>/<session>/subagents. The session's project folder is looked up once (a full search of
   * every project); after that, a session with no subagents yet costs one stat per scan, so its first
   * subagent shows up on the next scan instead of a minute later.
   */
  async subagentDir(roots, sessionId, now) {
    let cached = this.sessionDirs.get(sessionId);
    if (!cached?.dir && (!cached || now - cached.checkedAt >= DIR_RETRY_MS)) {
      cached = { dir: await findSessionFolder(roots, sessionId), checkedAt: now };
      this.sessionDirs.set(sessionId, cached);
    }
    if (!cached.dir) return null;
    const dir = join2(cached.dir, sessionId, "subagents");
    try {
      return (await stat(dir)).isDirectory() ? dir : null;
    } catch {
      return null;
    }
  }
  /** True when the transcript's last entry is the agent calling a tool (its result not written yet). */
  async endsWithOpenToolCall(path, mtime) {
    const cached = this.openToolCache.get(path);
    if (cached && cached.mtime === mtime) return cached.open;
    const isOpen = await lastOpenToolUse(path) !== null;
    this.openToolCache.set(path, { mtime, open: isOpen });
    if (this.openToolCache.size > 500) this.openToolCache.delete(this.openToolCache.keys().next().value);
    return isOpen;
  }
  async scanDir(dir, parent, now) {
    let names;
    try {
      names = (await readdir2(dir)).filter((name) => name.endsWith(".meta.json"));
    } catch {
      return;
    }
    for (const name of names) {
      const base = name.slice(0, -".meta.json".length);
      const metaPath = join2(dir, name);
      const transcriptPath = join2(dir, `${base}.jsonl`);
      let metaMtime = 0;
      let mtime = 0;
      try {
        metaMtime = (await stat(metaPath)).mtimeMs;
        mtime = Math.max(metaMtime, await stat(transcriptPath).then((s) => s.mtimeMs).catch(() => 0));
      } catch {
        continue;
      }
      let meta;
      const cachedMeta = this.metaCache.get(metaPath);
      if (cachedMeta && cachedMeta.mtime === metaMtime) meta = cachedMeta.meta;
      else {
        try {
          meta = JSON.parse(await readFile2(metaPath, "utf8"));
        } catch {
          continue;
        }
        this.metaCache.set(metaPath, { mtime: metaMtime, meta });
        if (this.metaCache.size > MAX_META_CACHE) this.metaCache.delete(this.metaCache.keys().next().value);
      }
      const id = meta.toolUseId ? `sub:${meta.toolUseId}` : `sub:file:${base}`;
      this.transcripts.set(id, transcriptPath);
      const existing = this.ctx.store.read().agents[id];
      const writing = now - mtime < ACTIVE_WRITE_MS;
      const finished = meta.finished === true;
      const openTool = !finished && !writing && now - mtime < OPEN_TOOL_MS && await this.endsWithOpenToolCall(transcriptPath, mtime);
      const live = !finished && (writing || openTool);
      if (this.seenMtime.get(id) === mtime && existing && existing.live === live) continue;
      this.seenMtime.set(id, mtime);
      const startedAt = existing?.startedAt ?? await firstTimestamp(transcriptPath) ?? mtime;
      this.ctx.store.upsertAgent(
        id,
        mtime,
        {
          role: "subagent",
          agent: "claude",
          parentId: existing?.parentId ?? parent.id,
          callId: meta.toolUseId ?? null,
          subagentType: meta.agentType ?? existing?.subagentType ?? "general-purpose",
          description: meta.description ? redactAndTruncate(meta.description, 300) : existing?.description ?? null,
          title: meta.description ? redactAndTruncate(titleOf(meta), 120) : existing?.title ?? "Subagent",
          model: meta.model ?? existing?.model ?? null,
          workflowId: workflowIdOf(dir) ?? existing?.workflowId ?? null,
          workflowPhase: meta.workflowPhase?.trim() || existing?.workflowPhase || null,
          spawnDepth: typeof meta.spawnDepth === "number" ? meta.spawnDepth : existing?.spawnDepth ?? null,
          runId: parent.runId,
          taskId: parent.taskId,
          workspaceId: parent.workspaceId,
          worktreePath: parent.worktreePath,
          branch: parent.branch,
          account: parent.account,
          state: finished ? "done" : live ? "working" : "unknown",
          outcome: finished ? "success" : null,
          live,
          startedAt,
          stateSince: mtime,
          endedAt: finished ? mtime : null,
          evidence: ["session-file"]
        },
        () => newAgent(id, "subagent", now)
      );
      if (!existing) {
        this.ctx.store.emit({ id: `subagent.file:${id}`, ts: startedAt, kind: "subagent.spawned", source: "session-file", entityId: id, targetId: parent.id, runId: parent.runId, summary: `${parent.title ?? "Claude"} spawned subagent: ${meta.description ?? meta.agentType ?? "subagent"}` });
      } else if (finished && existing.state !== "done") {
        this.ctx.store.emit({ id: `subagent.done:${id}`, ts: mtime, kind: "subagent.completed", source: "session-file", entityId: id, targetId: parent.id, runId: parent.runId, summary: `Subagent ${meta.description ?? ""} finished`.trim() });
      }
    }
  }
};
async function findSessionFolder(roots, sessionId) {
  for (const root of roots) {
    let projects;
    try {
      projects = await readdir2(root);
    } catch {
      continue;
    }
    for (const project of projects) {
      const folder = join2(root, project);
      const found = await Promise.any([stat(join2(folder, `${sessionId}.jsonl`)), stat(join2(folder, sessionId))]).then(() => true, () => false);
      if (found) return folder;
    }
  }
  return null;
}
function titleOf(meta) {
  const description = meta.description ?? "";
  const phase = meta.workflowPhase?.trim();
  return phase && phase.toLowerCase() !== description.trim().toLowerCase() ? `${phase}: ${description}` : description;
}
function workflowIdOf(dir) {
  const parts = dir.split(sep);
  return parts.length >= 2 && parts[parts.length - 2] === "workflows" ? parts[parts.length - 1] : null;
}
async function workflowRunDirs(subagentsDir) {
  const root = join2(subagentsDir, "workflows");
  try {
    const entries = await readdir2(root, { withFileTypes: true });
    return entries.filter((entry) => entry.isDirectory()).map((entry) => join2(root, entry.name));
  } catch {
    return [];
  }
}
async function firstTimestamp(path) {
  try {
    const handle = await open2(path, "r");
    try {
      const { buffer, bytesRead } = await handle.read(Buffer.alloc(8192), 0, 8192, 0);
      const line = buffer.subarray(0, bytesRead).toString("utf8").split("\n")[0];
      const ts = JSON.parse(line).timestamp;
      const ms = ts ? Date.parse(ts) : NaN;
      return Number.isFinite(ms) ? ms : null;
    } finally {
      await handle.close();
    }
  } catch {
    return null;
  }
}

// src/worker/adapters/codex-subagents-adapter.ts
var { ACTIVE_WRITE_MS: ACTIVE_WRITE_MS2, OPEN_TOOL_MS: OPEN_TOOL_MS2, RECENT_SESSION_MS: RECENT_SESSION_MS2 } = SUBAGENT_LIVENESS;
var MAX_DAYS = 7;
var HEAD_BYTES = 16 * 1024;
var TAIL_BYTES2 = 64 * 1024;
var MAX_HEAD_CACHE = 5e3;
var ROLLOUT_NAME = /^rollout-.*-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl$/;
var CodexSubagentsAdapter = class {
  constructor(ctx, codexHomes) {
    this.ctx = ctx;
    this.codexHomes = codexHomes;
  }
  /** rollout path → its session_meta reading (never changes once written). */
  heads = /* @__PURE__ */ new Map();
  seenMtime = /* @__PURE__ */ new Map();
  progressCache = /* @__PURE__ */ new Map();
  /** subagent node id → its rollout file. */
  transcripts = /* @__PURE__ */ new Map();
  transcriptFor(agentId) {
    return this.transcripts.get(agentId) ?? null;
  }
  async scan() {
    const now = this.ctx.now();
    const agents = Object.values(this.ctx.store.read().agents);
    const parents = agents.filter((a) => a.sessionId && a.role !== "subagent" && a.agent === "codex" && (a.live || now - a.lastSeenAt < RECENT_SESSION_MS2));
    if (!parents.length) return;
    const nodeByThread = /* @__PURE__ */ new Map();
    for (const parent of parents) nodeByThread.set(parent.sessionId, parent);
    const children = [];
    for (const root of this.sessionRoots()) for (const path of await recentRollouts(root)) {
      const meta = await this.headOf(path);
      if (meta) children.push({ path, meta });
    }
    children.sort((a, b) => (a.meta.depth ?? 1) - (b.meta.depth ?? 1) || (a.meta.startedAt ?? 0) - (b.meta.startedAt ?? 0));
    for (const { path, meta } of children) {
      const parent = nodeByThread.get(meta.parentThreadId);
      if (!parent) continue;
      const node = await this.upsert(path, meta, parent, now);
      if (node) nodeByThread.set(meta.threadId, node);
    }
  }
  sessionRoots() {
    return [...new Set([join3(homedir2(), ".codex"), ...this.codexHomes()].map((home) => join3(home, "sessions")))];
  }
  async headOf(path) {
    const cached = this.heads.get(path);
    if (cached !== void 0) return cached;
    const meta = await readChildMeta(path);
    this.heads.set(path, meta);
    if (this.heads.size > MAX_HEAD_CACHE) this.heads.delete(this.heads.keys().next().value);
    return meta;
  }
  async progressOf(path, mtime) {
    const cached = this.progressCache.get(path);
    if (cached && cached.mtime === mtime) return cached.progress;
    const progress = readProgress(await tailLines(path));
    this.progressCache.set(path, { mtime, progress });
    if (this.progressCache.size > 500) this.progressCache.delete(this.progressCache.keys().next().value);
    return progress;
  }
  async upsert(path, meta, parent, now) {
    let mtime = 0;
    try {
      mtime = (await stat2(path)).mtimeMs;
    } catch {
      return null;
    }
    const id = `sub:codex:${meta.threadId}`;
    this.transcripts.set(id, path);
    const existing = this.ctx.store.read().agents[id];
    const progress = await this.progressOf(path, mtime);
    const writing = now - mtime < ACTIVE_WRITE_MS2;
    const live = !progress.finished && (writing || progress.openTool && now - mtime < OPEN_TOOL_MS2);
    if (this.seenMtime.get(id) === mtime && existing && existing.live === live) return existing;
    this.seenMtime.set(id, mtime);
    const label = meta.taskName ?? meta.nickname ?? "Codex subagent";
    const title = redactAndTruncate(meta.nickname && meta.taskName ? `${meta.taskName} (${meta.nickname})` : label, 120);
    const node = this.ctx.store.upsertAgent(
      id,
      mtime,
      {
        role: "subagent",
        agent: "codex",
        parentId: existing?.parentId ?? parent.id,
        sessionId: meta.threadId,
        subagentType: meta.role ?? existing?.subagentType ?? "codex",
        description: redactAndTruncate(label, 300),
        title,
        spawnDepth: meta.depth ?? existing?.spawnDepth ?? null,
        runId: parent.runId,
        taskId: parent.taskId,
        workspaceId: parent.workspaceId,
        worktreePath: parent.worktreePath,
        branch: parent.branch,
        account: parent.account,
        state: progress.finished ? "done" : live ? "working" : "unknown",
        outcome: progress.finished ? progress.aborted ? "aborted" : "success" : null,
        live,
        startedAt: existing?.startedAt ?? meta.startedAt ?? mtime,
        stateSince: mtime,
        endedAt: progress.finished ? mtime : null,
        evidence: ["session-file"]
      },
      () => newAgent(id, "subagent", now)
    );
    if (!existing) {
      this.ctx.store.emit({ id: `subagent.file:${id}`, ts: node.startedAt ?? now, kind: "subagent.spawned", source: "session-file", entityId: id, targetId: parent.id, runId: parent.runId, summary: `${parent.title ?? "Codex"} spawned subagent: ${label}` });
    } else if (progress.finished && existing.state !== "done") {
      this.ctx.store.emit({ id: `subagent.done:${id}`, ts: mtime, kind: "subagent.completed", source: "session-file", entityId: id, targetId: parent.id, runId: parent.runId, summary: `Subagent ${label} finished` });
    }
    return node;
  }
};
async function recentRollouts(root) {
  const list = async (dir) => (await readdir3(dir).catch(() => [])).sort().reverse();
  const out = [];
  let days = 0;
  for (const year of await list(root)) {
    for (const month of await list(join3(root, year))) {
      for (const day of await list(join3(root, year, month))) {
        if (++days > MAX_DAYS) return out;
        for (const name of await list(join3(root, year, month, day))) if (ROLLOUT_NAME.test(name)) out.push(join3(root, year, month, day, name));
      }
    }
  }
  return out;
}
async function readChildMeta(path) {
  let first;
  try {
    const handle = await open3(path, "r");
    try {
      const { buffer, bytesRead } = await handle.read(Buffer.alloc(HEAD_BYTES), 0, HEAD_BYTES, 0);
      first = buffer.subarray(0, bytesRead).toString("utf8").split("\n")[0];
    } finally {
      await handle.close();
    }
  } catch {
    return null;
  }
  let entry;
  try {
    entry = JSON.parse(first);
  } catch {
    return null;
  }
  if (entry.type !== "session_meta" || !entry.payload) return null;
  const p = entry.payload;
  const sub = typeof p.source === "object" && p.source ? p.source.subagent : void 0;
  const spawn = sub?.thread_spawn;
  const parentThreadId = str2(p.parent_thread_id) ?? str2(spawn?.parent_thread_id);
  const threadId = str2(p.id) ?? ROLLOUT_NAME.exec(path.split("/").pop() ?? "")?.[1] ?? null;
  if (!parentThreadId || !threadId) return null;
  const agentPath = str2(p.agent_path) ?? str2(spawn?.agent_path);
  const startedAt = p.timestamp ? Date.parse(p.timestamp) : NaN;
  return {
    threadId,
    parentThreadId,
    taskName: agentPath ? agentPath.split("/").filter(Boolean).pop() ?? null : null,
    nickname: str2(p.agent_nickname) ?? str2(spawn?.agent_nickname),
    role: str2(spawn?.agent_role) ?? str2(sub?.other),
    depth: typeof spawn?.depth === "number" ? spawn.depth : null,
    startedAt: Number.isFinite(startedAt) ? startedAt : null
  };
}
function readProgress(lines) {
  let finished = false;
  let aborted = false;
  const pending = /* @__PURE__ */ new Set();
  for (const line of lines) {
    if (!line) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const kind = entry.payload?.type;
    if (entry.type === "event_msg") {
      if (kind === "task_started") finished = aborted = false;
      else if (kind === "task_complete") finished = true, aborted = false;
      else if (kind === "turn_aborted") finished = aborted = true;
    } else if (entry.type === "response_item" && entry.payload?.call_id) {
      if (kind === "function_call" || kind === "custom_tool_call") pending.add(entry.payload.call_id);
      else if (kind === "function_call_output" || kind === "custom_tool_call_output") pending.delete(entry.payload.call_id);
    }
  }
  return { finished, aborted, openTool: !finished && pending.size > 0 };
}
async function tailLines(path) {
  try {
    const handle = await open3(path, "r");
    try {
      const size = (await handle.stat()).size;
      const start = Math.max(0, size - TAIL_BYTES2);
      const buffer = Buffer.alloc(size - start);
      await handle.read(buffer, 0, buffer.length, start);
      const lines = buffer.toString("utf8").split("\n");
      if (start > 0) lines.shift();
      return lines;
    } finally {
      await handle.close();
    }
  } catch {
    return [];
  }
}
function str2(value) {
  return typeof value === "string" && value ? value : null;
}

// src/shared/task-states.ts
var TERMINAL_TASK_STATES = ["DONE", "MERGED", "CANCELLED", "FAILED"];
function mapOrcaTaskStatus(input) {
  const status = input.orcaStatus.toLowerCase();
  if (input.hasOpenGate && status !== "completed" && status !== "failed") return "BLOCKED";
  switch (status) {
    case "pending":
      return "PENDING";
    case "ready":
      return input.retryCount > 0 ? "RETRYING" : "READY";
    case "dispatched":
      if (!input.dispatchActive && input.retryCount > 0) return "RETRYING";
      if (input.kind === "review") return "REVIEW";
      if (input.kind === "test") return "TESTING";
      return "RUNNING";
    case "completed": {
      const outcome = (input.resultOutcome ?? "").toLowerCase();
      if (outcome === "cancelled" || outcome === "cancellation") return "CANCELLED";
      if (outcome === "failed" || outcome === "failure") return "FAILED";
      if (input.kind === "merge") return "MERGED";
      return "DONE";
    }
    case "failed": {
      const outcome = (input.resultOutcome ?? "").toLowerCase();
      return outcome.includes("cancel") ? "CANCELLED" : "FAILED";
    }
    case "blocked":
      return "BLOCKED";
    default:
      return "PENDING";
  }
}
var KIND_PATTERNS = [
  ["merge", /\b(merge|integrat(e|ion)|deliver)\b/i],
  // "test" alone is too common in titles ("AF test: …"); require a testing phrase.
  ["test", /\b(tests|testing|qa|e2e|verify|verification|validation)\b|\b(run|write|add|fix|unit|integration|smoke)\s+tests?\b/i],
  ["review", /\b(review|audit|inspect|approve)\b/i],
  ["plan", /\b(plan|planning|design|architecture|analy[sz]e)\b/i]
];
function inferTaskKind(title) {
  for (const [kind, pattern] of KIND_PATTERNS) if (pattern.test(title)) return kind;
  return "task";
}

// src/worker/adapters/orchestration-adapter.ts
var STOPPED_STATES = /* @__PURE__ */ new Set(["stopped", "abandoned", "fenced", "cancelled"]);
var MAX_RUNS = 25;
var MAX_DETAIL_PER_CYCLE = 10;
var MAX_WORKER_PAGES = 3;
var SPEC_PREVIEW = 600;
var RESULT_PREVIEW = 600;
var SPEC_LIMIT = 6e4;
var BODY_PREVIEW = 600;
var FULL_TEXT_LIMIT = 1e3;
var OrchestrationAdapter = class {
  constructor(ctx) {
    this.ctx = ctx;
  }
  cycle = 0;
  polling = false;
  /** dispatchId → last worker-show fingerprint; settled ones are not re-fetched. */
  detailed = /* @__PURE__ */ new Map();
  dispatchRows = /* @__PURE__ */ new Map();
  /** Full task specs and message bodies, kept out of the shared state. */
  fullText = /* @__PURE__ */ new Map();
  runDetailCheckedAt = /* @__PURE__ */ new Map();
  /** Full spec / body for the inspector; null when not known. */
  fullTextFor(key) {
    return this.fullText.get(key) ?? null;
  }
  keepFull(key, text, preview) {
    this.fullText.set(key, text);
    if (this.fullText.size > FULL_TEXT_LIMIT) {
      const oldest = this.fullText.keys().next().value;
      if (oldest !== void 0) this.fullText.delete(oldest);
    }
    return truncate(text, preview);
  }
  get hasActiveWork() {
    const state = this.ctx.store.read();
    return Object.values(state.runs).some((run) => run.state === "active" && Object.values(state.agents).some((a) => a.runId === run.id && a.live));
  }
  async poll() {
    if (this.polling || !this.ctx.cli.path) return;
    this.polling = true;
    this.cycle++;
    try {
      const runs = await this.pollRuns();
      if (!runs) return;
      for (const run of runs) {
        const full = run.state === "active" || this.cycle % 6 === 1;
        if (full) await this.pollTasks(run.id);
        const lastCheck = this.runDetailCheckedAt.get(run.id);
        if (!run.coordinatorHandle && (lastCheck === void 0 || this.cycle - lastCheck >= 60)) {
          this.runDetailCheckedAt.set(run.id, this.cycle);
          await this.pollRunDetail(run.id);
        }
      }
      await this.pollWorkers();
      await this.pollMessages();
      this.refreshRunStates();
      const active = Object.values(this.ctx.store.read().runs).filter((run) => run.state === "active");
      for (const run of active) await this.pollGates(run.id);
      if (active.length) this.refreshRunStates();
    } catch (error) {
      this.ctx.log(`orchestration poll failed: ${error.message}`);
    } finally {
      this.polling = false;
    }
  }
  async pollRuns() {
    const result = await this.ctx.cli.run(["orchestration", "run-list"]);
    if (!result.ok) {
      this.ctx.log(`run-list: ${result.code} ${result.message}`);
      return null;
    }
    const out = [];
    for (const raw of result.result.runs.filter((run) => !run.legacy).slice(0, MAX_RUNS)) {
      const previous = this.ctx.store.read().runs[raw.id];
      const record = previous ? { ...previous, objective: raw.objective ?? previous.objective } : { id: raw.id, objective: raw.objective ?? raw.id, legacy: false, coordinatorHandle: null, state: "idle", startedAt: null, endedAt: null, taskCount: 0, version: 0 };
      this.ctx.store.put({ entity: "run", id: raw.id, value: record });
      this.ensureLead(record);
      if (!previous) this.ctx.store.emit({ id: `run:${raw.id}`, ts: this.ctx.now(), kind: "orchestration.started", source: "cli-poll", entityId: raw.id, runId: raw.id, summary: `Run: ${truncate(record.objective, 120)}` });
      out.push(this.ctx.store.read().runs[raw.id]);
    }
    return out;
  }
  /** run-show --full names the coordinator's terminal handle (null for chat coordinators) and creation time. */
  async pollRunDetail(runId) {
    const result = await this.ctx.cli.run(["orchestration", "run-show", "--id", runId, "--full"]);
    if (!result.ok || !result.result.run) return;
    const raw = result.result.run;
    const run = this.ctx.store.read().runs[runId];
    if (!run) return;
    const coordinatorHandle = str(raw.coordinator_handle) ?? run.coordinatorHandle;
    const startedAt = run.startedAt ?? parseTime(raw.created_at);
    if (coordinatorHandle === run.coordinatorHandle && startedAt === run.startedAt) return;
    const next = { ...run, coordinatorHandle, startedAt };
    this.ctx.store.put({ entity: "run", id: runId, value: next });
    this.ensureLead(next);
  }
  /** The coordinator of a run. Structural (every run has one); live only with runtime evidence. */
  ensureLead(run) {
    const id = `lead:${run.id}`;
    const now = this.ctx.now();
    this.ctx.store.upsertAgent(
      id,
      0,
      { role: "lead", runId: run.id, title: "Lead orchestrator", description: truncate(run.objective, 200), terminalHandle: run.coordinatorHandle ?? void 0, evidence: ["cli-poll"] },
      () => newAgent(id, "lead", now)
    );
    if (run.coordinatorHandle) this.ctx.identity.link(id, { terminalHandle: run.coordinatorHandle });
  }
  async pollTasks(runId) {
    const result = await this.ctx.cli.run(["orchestration", "task-list", "--run", runId, "--full"]);
    if (!result.ok) {
      this.ctx.log(`task-list ${runId}: ${result.code} ${result.message}`);
      return;
    }
    let coordinator = null;
    for (const raw of result.result.tasks) {
      coordinator ??= str(raw.created_by_terminal_handle);
      this.applyTask(runId, raw);
    }
    const run = this.ctx.store.read().runs[runId];
    if (run) {
      const tasks = result.result.tasks;
      const times = tasks.map((task) => parseTime(task.created_at)).filter((t) => t !== null);
      this.ctx.store.put({
        entity: "run",
        id: runId,
        value: { ...run, taskCount: tasks.length, coordinatorHandle: run.coordinatorHandle ?? coordinator, startedAt: times.length ? Math.min(...times) : run.startedAt }
      });
      if (coordinator && !run.coordinatorHandle) this.ensureLead({ ...run, coordinatorHandle: coordinator });
    }
  }
  applyTask(runId, raw) {
    const state = this.ctx.store.read();
    const previous = state.tasks[raw.id];
    const title = str(raw.task_title) ?? str(raw.display_name) ?? raw.id;
    const kind = inferTaskKind(`${title} ${str(raw.display_name) ?? ""}`);
    const parsedResult = parseResult(raw.result);
    const result = parsedResult?.message ? { ...parsedResult, message: this.keepFull(`result:${raw.id}`, parsedResult.message, RESULT_PREVIEW) } : parsedResult;
    const dispatchIds = previous?.dispatchIds ?? [];
    const latestDispatch = dispatchIds.length ? this.dispatchRows.get(dispatchIds[dispatchIds.length - 1]) : void 0;
    const gateIds = Object.values(state.gates).filter((gate) => gate.taskId === raw.id).map((gate) => gate.id);
    const hasOpenGate = gateIds.some((id) => state.gates[id]?.status === "pending");
    const taskState = mapOrcaTaskStatus({
      orcaStatus: str(raw.status) ?? "pending",
      kind,
      resultOutcome: result?.outcome ?? null,
      hasOpenGate,
      retryCount: Math.max(0, dispatchIds.length - 1),
      dispatchActive: latestDispatch ? isLiveWorker(latestDispatch) : false
    });
    const record = {
      id: raw.id,
      runId,
      parentId: str(raw.parent_id),
      title: redact(title),
      displayName: redactNullable(str(raw.display_name)),
      spec: raw.spec ? this.keepFull(`task:${raw.id}`, redact(truncate(String(raw.spec), SPEC_LIMIT)), SPEC_PREVIEW) : null,
      kind,
      orcaStatus: str(raw.status) ?? "pending",
      state: taskState,
      deps: parseDeps(raw.deps),
      assigneeAgentId: previous?.assigneeAgentId ?? null,
      dispatchIds,
      result,
      createdAt: parseTime(raw.created_at),
      completedAt: parseTime(raw.completed_at),
      retryCount: Math.max(0, dispatchIds.length - 1),
      gateIds,
      version: previous?.version ?? 0
    };
    this.ctx.store.upsertTask(record);
    if (!previous) {
      this.ctx.store.emit({ id: `task.created:${raw.id}`, ts: record.createdAt ?? this.ctx.now(), kind: "task.created", source: "cli-poll", entityId: raw.id, runId, summary: `Task created: ${truncate(record.title, 100)}` });
    } else if (previous.state !== record.state) {
      this.ctx.store.emit({ ts: this.ctx.now(), kind: taskEventKind(record.state, record.kind), source: "cli-poll", entityId: raw.id, runId, targetId: record.assigneeAgentId, summary: `${truncate(record.title, 80)}: ${previous.state} \u2192 ${record.state}` });
    }
  }
  async pollWorkers() {
    const rows = [];
    let cursor = null;
    for (let page = 0; page < MAX_WORKER_PAGES; page++) {
      const args = ["orchestration", "worker-list"];
      if (cursor) args.push("--cursor", cursor);
      const result = await this.ctx.cli.run(args);
      if (!result.ok) {
        this.ctx.log(`worker-list: ${result.code} ${result.message}`);
        break;
      }
      rows.push(...result.result.workers);
      cursor = result.result.nextCursor ?? null;
      if (!cursor) break;
    }
    const tasks = this.ctx.store.read().tasks;
    let detailBudget = MAX_DETAIL_PER_CYCLE;
    const known = rows.filter((row) => tasks[row.taskId]);
    for (const row of known) {
      this.dispatchRows.set(row.dispatchId, row);
      this.applyWorkerRow(row);
    }
    const priority = (row) => isLiveWorker(row) ? 0 : mapWorkerState(row) === "failed" ? 1 : 2;
    for (const row of [...known].sort((a, b) => priority(a) - priority(b))) {
      if (detailBudget <= 0) break;
      const fingerprint = `${row.state}|${row.liveness ?? ""}|${row.terminal ?? ""}`;
      if (this.detailed.get(row.dispatchId) === fingerprint && !isLiveWorker(row)) continue;
      detailBudget--;
      await this.pollWorkerDetail(row.dispatchId);
      this.detailed.set(row.dispatchId, fingerprint);
    }
  }
  applyWorkerRow(row) {
    const id = `dispatch:${row.dispatchId}`;
    const now = this.ctx.now();
    const task = this.ctx.store.read().tasks[row.taskId];
    const previous = this.ctx.store.read().agents[id];
    const [projectId, worktreePath] = splitWorkspace(row.workspace);
    const polled = mapWorkerState(row);
    const hostDriven = previous?.evidence.includes("host-event") && polled !== "done" && polled !== "failed";
    const state = hostDriven ? previous.state : polled;
    const record = this.ctx.store.upsertAgent(
      id,
      now,
      {
        role: "worker",
        dispatchId: row.dispatchId,
        taskId: row.taskId,
        runId: task?.runId ?? void 0,
        parentId: previous?.parentId ?? (task ? `lead:${task.runId}` : null),
        terminalHandle: row.terminal ?? void 0,
        workspaceId: row.workspace ?? void 0,
        worktreePath: worktreePath ?? void 0,
        projectId: projectId ?? void 0,
        branch: Object.values(this.ctx.store.read().worktrees).find((w) => w.path === worktreePath)?.branch ?? void 0,
        title: previous?.title ?? task?.displayName ?? task?.title ?? "Worker",
        state,
        live: hostDriven ? previous.live : isLiveWorker(row),
        // A stopped/abandoned worker ended by request, not by finishing its task.
        outcome: STOPPED_STATES.has(row.state.toLowerCase()) ? "cancellation" : void 0,
        evidence: ["cli-poll"]
      },
      () => newAgent(id, "worker", now)
    );
    this.ctx.identity.link(id, { terminalHandle: row.terminal ?? null });
    if (task && !task.dispatchIds.includes(row.dispatchId)) {
      const dispatchIds = [...task.dispatchIds, row.dispatchId];
      this.ctx.store.upsertTask({ ...task, dispatchIds, assigneeAgentId: id, retryCount: Math.max(0, dispatchIds.length - 1) });
      this.ctx.store.emit({ id: `task.assigned:${row.dispatchId}`, ts: now, kind: dispatchIds.length > 1 ? "task.retried" : "task.assigned", source: "cli-poll", entityId: row.taskId, targetId: id, runId: task.runId, summary: `${truncate(task.title, 80)} \u2192 ${record.title}` });
    }
    if (previous && previous.state !== record.state) {
      this.ctx.store.emit({ ts: now, kind: state === "failed" ? "agent.failed" : state === "done" ? "agent.completed" : "agent.status_changed", source: "cli-poll", entityId: id, runId: record.runId, summary: `${record.title}: ${previous.state} \u2192 ${state}` });
    }
  }
  async pollWorkerDetail(dispatchId) {
    const result = await this.ctx.cli.run(["orchestration", "worker-show", "--dispatch", dispatchId, "--full"]);
    if (!result.ok) return;
    const detail = result.result;
    const dispatch = asRecord(detail.dispatch);
    const worker = asRecord(detail.worker);
    const start = asRecord(worker.startOptions);
    const launch = asRecord(asRecord(start.launch).effective);
    const requested = asRecord(asRecord(start.launch).requested);
    const id = `dispatch:${dispatchId}`;
    const creator = str(dispatch.creatorDispatchId);
    const task = this.ctx.store.read().tasks[str(dispatch.taskId) ?? ""];
    const record = this.ctx.store.upsertAgent(
      id,
      this.ctx.now(),
      {
        agent: str(launch.agent) ?? str(start.agent) ?? void 0,
        model: str(launch.model) ?? str(requested.model) ?? void 0,
        effort: str(launch.effort) ?? str(requested.effort) ?? void 0,
        paneKey: str(dispatch.assigneePaneKey) ?? void 0,
        terminalHandle: str(dispatch.assigneeHandle) ?? void 0,
        parentId: creator ? `dispatch:${creator}` : task ? `lead:${task.runId}` : void 0,
        retryOfDispatchId: str(dispatch.retryOfDispatchId),
        failureCount: typeof dispatch.failureCount === "number" ? dispatch.failureCount : 0,
        startedAt: parseTime(dispatch.dispatchedAt) ?? void 0,
        endedAt: parseTime(dispatch.completedAt),
        outcome: str(asRecord(detail.projection).outcome) ?? void 0,
        evidence: ["cli-poll"]
      },
      () => newAgent(id, "worker", this.ctx.now())
    );
    this.ctx.identity.link(id, { paneKey: record.paneKey, terminalHandle: record.terminalHandle });
    mergeDuplicatesOf(this.ctx.store, this.ctx.identity, id);
    dedupeAgent(this.ctx.store, this.ctx.identity, id);
    this.orderDispatches(record.taskId);
    if (str(dispatch.retryOfDispatchId)) {
      this.ctx.store.emit({ id: `retry:${dispatchId}`, ts: record.startedAt ?? this.ctx.now(), kind: "task.retried", source: "cli-poll", entityId: record.taskId ?? id, targetId: id, runId: record.runId, summary: `Retry of ${str(dispatch.retryOfDispatchId)} started` });
    }
  }
  /** Keeps a task's attempts in start order once start times are known; the last is the latest. */
  orderDispatches(taskId) {
    const task = taskId ? this.ctx.store.read().tasks[taskId] : void 0;
    if (!task || task.dispatchIds.length < 2) return;
    const agents = this.ctx.store.read().agents;
    const info = (id) => agents[`dispatch:${id}`];
    if (task.dispatchIds.some((id) => info(id)?.startedAt == null)) return;
    const sorted = [...task.dispatchIds].sort((a, b) => {
      if (info(b)?.retryOfDispatchId === a) return -1;
      if (info(a)?.retryOfDispatchId === b) return 1;
      return info(a).startedAt - info(b).startedAt;
    });
    if (sorted.join() === task.dispatchIds.join()) return;
    this.ctx.store.upsertTask({ ...task, dispatchIds: sorted, assigneeAgentId: `dispatch:${sorted[sorted.length - 1]}` });
  }
  async pollMessages() {
    const result = await this.ctx.cli.run(["orchestration", "inbox", "--limit", "150", "--full"]);
    if (!result.ok) return;
    const known = new Set(this.ctx.store.read().messages.map((message) => message.id));
    for (const raw of [...result.result.messages].reverse()) {
      if (known.has(raw.id)) continue;
      const payload = parseJson(raw.payload);
      const fromHandle = str(raw.from_handle);
      const toHandle = str(raw.to_handle);
      const fromAgentId = this.ctx.identity.resolve({ terminalHandle: fromHandle, paneKey: str(raw.sender_pane_key) }) ?? leadFor(fromHandle);
      const toAgentId = this.ctx.identity.resolve({ terminalHandle: toHandle }) ?? leadFor(toHandle);
      const message = {
        id: raw.id,
        runId: str(raw.run_id),
        fromHandle,
        toHandle,
        fromAgentId,
        toAgentId,
        type: str(raw.type) ?? "message",
        subject: redactNullable(str(raw.subject)),
        body: raw.body ? this.keepFull(`message:${raw.id}`, redact(truncate(String(raw.body), SPEC_LIMIT)), BODY_PREVIEW) : null,
        taskId: str(payload.taskId),
        createdAt: parseTime(raw.created_at) ?? this.ctx.now()
      };
      this.ctx.store.put({ entity: "message", id: raw.id, value: message });
      this.ctx.store.emit({
        id: `message:${raw.id}`,
        ts: message.createdAt,
        kind: "message.sent",
        source: "cli-poll",
        entityId: fromAgentId ?? fromHandle ?? "unknown",
        targetId: toAgentId,
        runId: message.runId,
        summary: `${message.type}: ${truncate(message.subject ?? message.body ?? "", 120)}`
      });
    }
  }
  async pollGates(runId) {
    const result = await this.ctx.cli.run(["orchestration", "gate-list", "--run", runId, "--full"]);
    if (!result.ok) return;
    for (const raw of result.result.gates ?? []) {
      const id = str(raw.id);
      if (!id) continue;
      const gate = {
        id,
        taskId: str(raw.task_id) ?? str(raw.taskId),
        question: redactNullable(str(raw.question) ?? str(raw.prompt)),
        status: str(raw.status) ?? "pending",
        resolution: redactNullable(str(raw.resolution)),
        createdAt: parseTime(raw.created_at ?? raw.createdAt)
      };
      const previous = this.ctx.store.read().gates[id];
      this.ctx.store.put({ entity: "gate", id, value: gate });
      if (!previous && gate.status === "pending" && gate.taskId) {
        this.ctx.store.emit({ id: `gate:${id}`, ts: gate.createdAt ?? this.ctx.now(), kind: "task.blocked", source: "cli-poll", entityId: gate.taskId, runId, summary: `Decision gate: ${truncate(gate.question ?? id, 100)}` });
      }
    }
  }
  refreshRunStates() {
    const state = this.ctx.store.read();
    for (const run of Object.values(state.runs)) {
      const tasks = Object.values(state.tasks).filter((task) => task.runId === run.id);
      if (!tasks.length) continue;
      const allDone = tasks.every((task) => TERMINAL_TASK_STATES.includes(task.state));
      const anyFailed = tasks.some((task) => task.state === "FAILED");
      const next = allDone ? anyFailed ? "failed" : "completed" : "active";
      const endedAt = allDone ? Math.max(...tasks.map((task) => task.completedAt ?? 0)) || null : null;
      if (next !== run.state || endedAt !== run.endedAt) {
        this.ctx.store.put({ entity: "run", id: run.id, value: { ...run, state: next, endedAt } });
        if (allDone && run.state === "active") {
          this.ctx.store.emit({ id: `run.done:${run.id}`, ts: endedAt ?? this.ctx.now(), kind: "orchestration.completed", source: "cli-poll", entityId: run.id, runId: run.id, summary: `Run ${next}: ${truncate(run.objective, 100)}` });
        }
      }
    }
  }
};
function mapWorkerState(row) {
  const state = row.state.toLowerCase();
  if (state === "succeeded" || state === "completed" || state === "settled") return "done";
  if (state === "failed" || state === "outcome_unknown") return "failed";
  if (state === "stopped" || state === "abandoned" || state === "fenced" || state === "cancelled") return "done";
  if (state === "blocked" || state === "permission") return "blocked";
  if (state === "ready") return isLiveWorker(row) ? "waiting" : "idle";
  if (state === "starting" || state === "running" || state === "working" || state === "dispatched") return "working";
  return "unknown";
}
function isLiveWorker(row) {
  const liveness = (row.liveness ?? "").toLowerCase();
  if (liveness === "exited" || liveness === "stopped") return false;
  if (liveness === "alive" || liveness === "running" || liveness === "live") return true;
  const state = row.state.toLowerCase();
  return liveness !== "unverifiable" && (state === "starting" || state === "running" || state === "working");
}
function taskEventKind(state, kind) {
  switch (state) {
    case "RUNNING":
      return "task.started";
    case "REVIEW":
      return "review.started";
    case "TESTING":
      return "test.started";
    case "DONE":
    case "MERGED":
    case "APPROVED":
      return kind === "review" ? "review.completed" : kind === "test" ? "test.completed" : "task.completed";
    case "FAILED":
      return "task.failed";
    case "BLOCKED":
      return "task.blocked";
    case "RETRYING":
      return "task.retried";
    default:
      return "task.updated";
  }
}
function parseResult(value) {
  if (value == null || value === "") return null;
  const parsed = parseJson(value);
  if (!Object.keys(parsed).length) {
    const text = String(value).trim();
    const outcome = /^(cancel(l)?ed|cancellation)$/i.test(text) ? "cancelled" : null;
    return { outcome, message: redact(truncate(text, 4e3)), filesModified: [], raw: null };
  }
  const files = Array.isArray(parsed.filesModified) ? parsed.filesModified.filter((f) => typeof f === "string").slice(0, 200) : [];
  return {
    outcome: str(parsed.outcome),
    message: parsed.message ? redact(truncate(String(parsed.message), 4e3)) : null,
    filesModified: files,
    // The raw JSON is never shown; leaving it out keeps snapshots and deltas small.
    raw: null
  };
}
function parseDeps(value) {
  if (Array.isArray(value)) return value.filter((v) => typeof v === "string");
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
    } catch {
      return value.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}
function parseJson(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) return value;
  if (typeof value !== "string") return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function splitWorkspace(value) {
  if (!value) return [null, null];
  const index = value.indexOf("::");
  return index >= 0 ? [value.slice(0, index), value.slice(index + 2)] : [null, value];
}
function leadFor(handle) {
  return handle?.startsWith("run:") ? `lead:${handle.slice(4)}` : null;
}

// src/worker/adapters/session-model-adapter.ts
import { open as open4, readdir as readdir4, stat as stat3 } from "node:fs/promises";
import { homedir as homedir3 } from "node:os";
import { join as join4 } from "node:path";
var TAIL_BYTES3 = 256 * 1024;
var RECENT_MS = 6 * 60 * 60 * 1e3;
var CODEX_INDEX_MS = 6e4;
var SessionModelAdapter = class {
  constructor(ctx, claudeFiles, codexHomes) {
    this.ctx = ctx;
    this.claudeFiles = claudeFiles;
    this.codexHomes = codexHomes;
  }
  codexIndex = /* @__PURE__ */ new Map();
  codexIndexedAt = 0;
  seen = /* @__PURE__ */ new Map();
  async refresh() {
    const now = this.ctx.now();
    const agents = Object.values(this.ctx.store.read().agents).filter((a) => (a.live || now - a.lastSeenAt < RECENT_MS) && (a.sessionId || a.role === "subagent"));
    for (const agent of agents) {
      const path = await this.fileFor(agent);
      if (!path) continue;
      let mtime = 0;
      try {
        mtime = (await stat3(path)).mtimeMs;
      } catch {
        continue;
      }
      if (this.seen.get(agent.id) === mtime) continue;
      this.seen.set(agent.id, mtime);
      const reading = agent.agent === "codex" ? readCodexModel(await tail(path)) : readClaudeModel(await tail(path));
      if (!reading.model && !reading.effort) continue;
      const current = this.ctx.store.read().agents[agent.id];
      if (!current || current.model === (reading.model ?? current.model) && current.effort === (reading.effort ?? current.effort)) continue;
      this.ctx.store.upsertAgent(agent.id, current.lastSeenAt, { model: reading.model ?? void 0, effort: reading.effort ?? void 0, evidence: ["session-file"] }, () => current);
    }
  }
  async fileFor(agent) {
    if (agent.agent === "codex") return agent.sessionId ? await this.codexFile(agent.sessionId) : null;
    if (agent.agent === "claude" || agent.agent === null || agent.role === "subagent") return await this.claudeFiles.transcriptPathFor(agent);
    return null;
  }
  async codexFile(sessionId) {
    const now = this.ctx.now();
    if (!this.codexIndex.has(sessionId) && now - this.codexIndexedAt > CODEX_INDEX_MS) {
      this.codexIndexedAt = now;
      for (const home of [join4(homedir3(), ".codex"), ...this.codexHomes()]) await indexCodexSessions(join4(home, "sessions"), this.codexIndex);
    }
    return this.codexIndex.get(sessionId) ?? null;
  }
};
async function indexCodexSessions(root, index) {
  const list = async (dir) => (await readdir4(dir).catch(() => [])).sort().reverse();
  let days = 0;
  for (const year of await list(root)) {
    for (const month of await list(join4(root, year))) {
      for (const day of await list(join4(root, year, month))) {
        if (++days > 45) return;
        for (const name of await list(join4(root, year, month, day))) {
          const match = /^rollout-.*-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.jsonl$/.exec(name);
          if (match && !index.has(match[1])) index.set(match[1], join4(root, year, month, day, name));
        }
      }
    }
  }
}
async function tail(path) {
  const handle = await open4(path, "r");
  try {
    const size = (await handle.stat()).size;
    const start = Math.max(0, size - TAIL_BYTES3);
    const buffer = Buffer.alloc(size - start);
    await handle.read(buffer, 0, buffer.length, start);
    const lines = buffer.toString("utf8").split("\n");
    if (start > 0) lines.shift();
    return lines;
  } finally {
    await handle.close();
  }
}
function readClaudeModel(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes('"assistant"')) continue;
    try {
      const entry = JSON.parse(lines[i]);
      if (entry.type !== "assistant" || !entry.message?.model || entry.message.model === "<synthetic>") continue;
      return { model: entry.message.model, effort: entry.perTurnEffort ?? entry.effort ?? null };
    } catch {
    }
  }
  return { model: null, effort: null };
}
function readCodexModel(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes("turn_context")) continue;
    try {
      const entry = JSON.parse(lines[i]);
      if (entry.type !== "turn_context") continue;
      return { model: entry.payload?.model ?? null, effort: entry.payload?.effort ?? entry.payload?.reasoning_effort ?? null };
    } catch {
    }
  }
  return { model: null, effort: null };
}

// src/worker/cli/orca-cli.ts
import { execFile } from "node:child_process";
import { access, constants, readFile as readFile3 } from "node:fs/promises";
import { homedir as homedir4, platform } from "node:os";
import { delimiter, join as join5 } from "node:path";
var MAX_CONCURRENT = 3;
var MAX_OUTPUT = 8 * 1024 * 1024;
async function resolveCliPath(override) {
  const home = homedir4();
  const candidates = [];
  if (override) candidates.push(override);
  if (platform() === "linux") candidates.push(join5(home, ".config/orca/linux-orca-cli-shim/orca"));
  const exe = platform() === "win32" ? ["orca.cmd", "orca.exe", "orca"] : ["orca"];
  for (const dir of (process.env.PATH ?? "").split(delimiter)) for (const name of exe) if (dir) candidates.push(join5(dir, name));
  if (platform() === "darwin") candidates.push("/usr/local/bin/orca", "/opt/homebrew/bin/orca", "/Applications/Orca.app/Contents/Resources/bin/orca");
  if (platform() === "win32") candidates.push(join5(process.env.LOCALAPPDATA ?? join5(home, "AppData/Local"), "Programs/Orca/resources/bin/orca.cmd"));
  if (platform() === "linux") candidates.push("/usr/local/bin/orca");
  for (const candidate of [...new Set(candidates)]) {
    try {
      await access(candidate, platform() === "win32" ? constants.F_OK : constants.X_OK);
    } catch {
      continue;
    }
    if (await looksLikeScreenReader(candidate)) continue;
    if (await confirmsOrcaIde(candidate)) return candidate;
  }
  return null;
}
async function looksLikeScreenReader(path) {
  try {
    const head = (await readFile3(path)).subarray(0, 2048).toString("latin1");
    return /^#!.*python/.test(head) || /The Orca Team|GNOME|Igalia|orca\.orca_main/.test(head);
  } catch {
    return false;
  }
}
function confirmsOrcaIde(path) {
  return new Promise((resolve7) => {
    execFile(path, ["status", "--json"], { timeout: 6e3, maxBuffer: 1024 * 1024, windowsHide: true }, (_error, stdout) => {
      const parsed = parseCliOutput(stdout ?? "", null);
      resolve7(parsed.ok && typeof parsed.result === "object" && parsed.result !== null && "app" in parsed.result);
    });
  });
}
function createCliRunner(path) {
  let active = 0;
  const queue = [];
  const acquire = () => new Promise((resolve7) => {
    if (active < MAX_CONCURRENT) {
      active++;
      resolve7();
    } else queue.push(() => {
      active++;
      resolve7();
    });
  });
  const release = () => {
    active--;
    queue.shift()?.();
  };
  return {
    path,
    async run(args, options = {}) {
      if (!path) return { ok: false, code: "cli_unavailable", message: "The orca CLI was not found. Set its path in Agent Flow settings." };
      await acquire();
      try {
        return await new Promise((resolve7) => {
          const child = execFile(
            path,
            [...args, "--json"],
            { timeout: options.timeoutMs ?? 15e3, maxBuffer: MAX_OUTPUT, windowsHide: true, env: { ...process.env, NO_COLOR: "1" } },
            (error, stdout) => resolve7(parseCliOutput(stdout, error))
          );
          if (options.stdin !== void 0) {
            child.stdin?.end(options.stdin);
          } else child.stdin?.end();
        });
      } finally {
        release();
      }
    }
  };
}
function parseCliOutput(stdout, error) {
  const text = stdout.trim();
  const start = text.indexOf("{");
  if (start >= 0) {
    try {
      const parsed = JSON.parse(text.slice(start));
      if (parsed.ok === true) return { ok: true, result: parsed.result };
      if (parsed.ok === false) return { ok: false, code: parsed.error?.code ?? "action_failed", message: parsed.error?.message ?? "The orca CLI reported an error." };
    } catch {
    }
  }
  if (error?.killed) return { ok: false, code: "timeout", message: "The orca CLI did not answer in time." };
  return { ok: false, code: "action_failed", message: error?.message ?? "The orca CLI returned no JSON." };
}

// src/worker/commands/availability.ts
var COORDINATOR_REASON = "Orca only lets a Run\u2019s coordinator change its tasks. Agent Flow shows the exact command to run in the coordinator, or runs it as the coordinator if you turn that on in settings.";
function commandAvailability(kind, probe) {
  const host = (method, reason) => probe.hostHas(method) ? { available: true, mode: "direct", reason: null } : { available: false, mode: "unsupported", reason: reason ?? `This Orca does not offer ${method} to plugins.` };
  const cli = () => probe.cli ? { available: true, mode: "direct", reason: null } : { available: false, mode: "unsupported", reason: "The orca CLI was not found." };
  const coordinator = () => !probe.cli ? { available: false, mode: "unsupported", reason: "The orca CLI was not found." } : { available: true, mode: "coordinator", reason: probe.actAsCoordinator ? "Runs as the Run\u2019s coordinator (enabled in settings)." : COORDINATOR_REASON };
  switch (kind) {
    case "terminal.focus":
      return host("terminal.focus");
    case "terminal.read":
      return host("terminal.read");
    case "agent.launch":
    case "team.launch":
      return host("agent.launch");
    case "agent.answer":
      return { available: true, mode: "direct", reason: null };
    case "agent.resume":
      return host("agent.resume");
    case "agent.stop":
      return cli();
    case "agent.readOutput":
      return probe.cli || probe.hostHas("terminal.read") ? { available: true, mode: "direct", reason: null } : { available: false, mode: "unsupported", reason: "Neither the orca CLI nor terminal.read is available." };
    case "task.create":
    case "task.update":
    case "task.retry":
    case "task.dispatch":
    case "gate.resolve":
    case "message.send":
      return coordinator();
    case "task.cancel":
      return probe.cli ? { available: true, mode: "direct", reason: "Stops the task\u2019s worker. Marking the task cancelled needs the coordinator." } : cli();
    case "worktree.create":
      return host("workspace.create");
    case "worktree.open":
      return host("workspace.open");
    case "worktree.inspect":
      return { available: true, mode: "direct", reason: null };
    case "agent.prompt":
      return probe.hostHas("terminal.sendText") || probe.cli ? { available: true, mode: "direct", reason: null } : { available: false, mode: "unsupported", reason: "This Orca offers no way for plugins to send text to agents." };
    case "model.change":
      return { available: false, mode: "unsupported", reason: "Orca has no API to change a running agent\u2019s model or effort. Pick a model when you retry or dispatch the task instead." };
    case "labels.update":
    case "history.list":
    case "history.load":
    case "viewer.ping":
    case "agent.attach":
    case "star.visit":
    case "update.check":
    case "update.run":
    case "team.agents":
    case "agent.pending":
    case "star.answer":
    case "dashboard.info":
    case "entity.detail":
    case "agent.image":
    case "dashboard.enable":
    case "dashboard.controls":
      return { available: true, mode: "direct", reason: null };
  }
}

// src/worker/commands/attachments.ts
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join as join6 } from "node:path";
var MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
var UPLOAD_TTL_MS = 5 * 60 * 1e3;
var MAX_PENDING_UPLOADS = 10;
var EXTENSION = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };
function attachmentsRoot(stateFolder) {
  return join6(stateFolder, "attachments");
}
function looksLike(type, bytes2) {
  switch (type) {
    case "image/png":
      return bytes2.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "image/jpeg":
      return bytes2[0] === 255 && bytes2[1] === 216 && bytes2[2] === 255;
    case "image/gif":
      return bytes2.subarray(0, 4).toString("latin1") === "GIF8";
    case "image/webp":
      return bytes2.subarray(0, 4).toString("latin1") === "RIFF" && bytes2.subarray(8, 12).toString("latin1") === "WEBP";
  }
}
var AttachmentStore = class {
  constructor(root, now = Date.now) {
    this.root = root;
    this.now = now;
  }
  uploads = /* @__PURE__ */ new Map();
  /** attachment id → saved file. */
  saved = /* @__PURE__ */ new Map();
  /**
   * One chunk of an upload. `offset` must equal what was received so far (chunks in order, retries
   * of the same chunk are harmless). The last chunk (`done`) checks and saves the file.
   */
  async append(uploadId, type, chunk, offset, done) {
    this.sweep();
    let upload = this.uploads.get(uploadId);
    if (!upload) {
      if (offset !== 0) throw codeError("invalid_params", "This upload expired; attach the image again.");
      if (this.uploads.size >= MAX_PENDING_UPLOADS) throw codeError("busy", "Too many images uploading at once.");
      upload = { type, chunks: [], length: 0, startedAt: this.now() };
      this.uploads.set(uploadId, upload);
    }
    if (upload.type !== type) throw codeError("invalid_params", "The image type changed during the upload.");
    if (offset === upload.length) {
      upload.chunks.push(chunk);
      upload.length += chunk.length;
    } else if (offset + chunk.length !== upload.length) {
      throw codeError("invalid_params", "Image chunks arrived out of order; attach the image again.");
    }
    if (upload.length * 0.75 > MAX_ATTACHMENT_BYTES + 3) {
      this.uploads.delete(uploadId);
      throw codeError("too_large", `Images can be at most ${MAX_ATTACHMENT_BYTES / 1024 / 1024} MB.`);
    }
    if (!done) return { received: upload.length };
    this.uploads.delete(uploadId);
    const bytes2 = Buffer.from(upload.chunks.join(""), "base64");
    if (!bytes2.length || bytes2.length > MAX_ATTACHMENT_BYTES) throw codeError("too_large", `Images can be at most ${MAX_ATTACHMENT_BYTES / 1024 / 1024} MB.`);
    if (!looksLike(type, bytes2)) throw codeError("invalid_params", "That file is not the image type it claims to be.");
    const attachmentId = randomUUID();
    const dir = join6(this.root, attachmentId);
    await mkdir(dir, { recursive: true, mode: 448 });
    const path = join6(dir, `agent-flow-paste-${this.now()}.${EXTENSION[type]}`);
    await writeFile(path, bytes2, { mode: 384 });
    this.saved.set(attachmentId, path);
    if (this.saved.size > 200) this.saved.delete(this.saved.keys().next().value);
    return { attachmentId, bytes: bytes2.length };
  }
  /** The saved file for an attachment id, or null when this store did not save it. */
  pathFor(attachmentId) {
    return this.saved.get(attachmentId) ?? null;
  }
  sweep() {
    const now = this.now();
    for (const [id, upload] of this.uploads) if (now - upload.startedAt > UPLOAD_TTL_MS) this.uploads.delete(id);
  }
};
function mentionFor(path, route) {
  return route === "other" ? path : `@"${path.replace(/"/g, '\\"')}"`;
}
function codeError(code, message) {
  return Object.assign(new Error(message), { code });
}

// src/worker/commands/router.ts
import { createHash as createHash2 } from "node:crypto";

// src/worker/git/git-inspect.ts
import { execFile as execFile2 } from "node:child_process";
function git(cwd, args) {
  return new Promise((resolve7, reject) => {
    execFile2(
      "git",
      ["-C", cwd, "--no-optional-locks", ...args],
      { timeout: 8e3, maxBuffer: 4 * 1024 * 1024, env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_OPTIONAL_LOCKS: "0" } },
      (error, stdout) => error ? reject(error) : resolve7(stdout)
    );
  });
}
async function inspectWorktree(path) {
  const [branch, head, status, diffStat, log, upstream] = await Promise.all([
    git(path, ["rev-parse", "--abbrev-ref", "HEAD"]).catch(() => ""),
    git(path, ["rev-parse", "--short", "HEAD"]).catch(() => ""),
    git(path, ["status", "--porcelain=v1", "-uall"]).catch(() => ""),
    git(path, ["diff", "--stat", "HEAD"]).catch(() => ""),
    git(path, ["log", "-n", "20", "--format=%h%x1f%s%x1f%an%x1f%ct"]).catch(() => ""),
    git(path, ["rev-list", "--left-right", "--count", "HEAD...@{upstream}"]).catch(() => "")
  ]);
  const changedFiles = status.split("\n").filter(Boolean).slice(0, 500).map((line) => ({ status: line.slice(0, 2).trim() || "?", path: line.slice(3) }));
  const conflicts = changedFiles.filter((file) => ["UU", "AA", "DD", "AU", "UA", "DU", "UD"].includes(file.status)).map((file) => file.path);
  const commits = log.split("\n").filter(Boolean).map((line) => {
    const [hash, subject, author, ct] = line.split("");
    return { hash, subject: redact(subject ?? ""), author: author ?? "", at: Number(ct) * 1e3 };
  });
  const [ahead, behind] = upstream.trim() ? upstream.trim().split(/\s+/).map(Number) : [null, null];
  return {
    path,
    branch: branch.trim() || null,
    head: head.trim() || null,
    changedFiles,
    diffStat: truncate(diffStat.trim(), 8e3),
    commits,
    conflicts,
    ahead: Number.isFinite(ahead) ? ahead : null,
    behind: Number.isFinite(behind) ? behind : null
  };
}

// src/worker/commands/coordinator-commands.ts
function flag(name, value) {
  return `--${name}=${value}`;
}
function coordinatorArgs(request, state) {
  const p = request.params;
  const runId = typeof p.runId === "string" ? p.runId : null;
  if (!runId || !state.runs[runId]) return null;
  const s = (key) => typeof p[key] === "string" ? p[key] : null;
  switch (request.kind) {
    case "task.create": {
      const args = ["orchestration", "task-create", flag("run", runId), flag("task-title", s("title") ?? "Task"), flag("spec", s("spec") ?? "")];
      const deps = Array.isArray(p.deps) ? p.deps : [];
      if (deps.length) args.push(flag("deps", JSON.stringify(deps)));
      if (s("parentId")) args.push(flag("parent", s("parentId")));
      return args;
    }
    case "task.update": {
      const taskId = s("taskId");
      if (!taskId || state.tasks[taskId]?.runId !== runId) return null;
      const args = ["orchestration", "task-update", flag("run", runId), flag("id", taskId), flag("status", s("status") ?? "pending")];
      if (s("result")) args.push(flag("result", s("result")));
      return args;
    }
    case "task.retry":
    case "task.dispatch": {
      const taskId = s("taskId");
      const task = taskId ? state.tasks[taskId] : void 0;
      if (!task || task.runId !== runId) return null;
      const args = ["orchestration", "worker-start", flag("run", runId), flag("task", task.id)];
      if (request.kind === "task.retry") {
        const last = task.dispatchIds[task.dispatchIds.length - 1];
        if (last) args.push(flag("retry-of", last));
      }
      if (s("agent")) args.push(flag("agent", s("agent")));
      if (s("model")) args.push(flag("model", s("model")));
      if (s("model") && s("effort")) args.push(flag("effort", s("effort")));
      args.push(flag("worktree", s("worktree") ?? "new-child"));
      return args;
    }
    case "gate.resolve": {
      const gateId = s("gateId");
      if (!gateId) return null;
      const taskId = state.gates[gateId]?.taskId;
      if (!taskId || state.tasks[taskId]?.runId !== runId) return null;
      return ["orchestration", "gate-resolve", flag("id", gateId), flag("resolution", s("resolution") ?? "")];
    }
    case "message.send":
      return [
        "orchestration",
        "send",
        flag("run", runId),
        flag("to", s("to") ?? `run:${runId}`),
        flag("subject", s("subject") ?? ""),
        flag("body", s("body") ?? ""),
        flag("type", "status")
      ];
    default:
      return null;
  }
}
function shellQuote(arg) {
  return /^[A-Za-z0-9_@%+=:,./-]+$/.test(arg) ? arg : `'${arg.replace(/'/g, `'\\''`)}'`;
}

// src/shared/pending.ts
var RISKY_CHOICE = /don.?t ask again|always|for (this|the) session|all edits|allow all|auto-accept|bypass|yolo/i;

// src/worker/agents/chat-session.ts
var STRUCTURED_PREFIX = "structured-agent-session-";
function chatSessionIdFromPaneKey(paneKey) {
  if (!paneKey?.startsWith(STRUCTURED_PREFIX)) return null;
  const id = paneKey.slice(STRUCTURED_PREFIX.length).split(":")[0];
  return /^[A-Za-z0-9_-]{4,200}$/.test(id) ? id : null;
}
function isChatOnly(agent) {
  return Boolean(agent.paneKey?.startsWith(STRUCTURED_PREFIX)) && !agent.terminalId;
}

// src/worker/pending/screen-choices.ts
import { createHash } from "node:crypto";
var OPTION = /^(?:[❯›>▶●○◉◯]\s*)?(?:\[[ x✓]\]\s*)?([1-9])[.)]\s+(.+?)$/;
var MAX_LINES_AFTER = 6;
var MAX_QUESTION_LINES = 3;
function clean(line) {
  return stripAnsi(line).replace(/[│┃║╭╮╰╯─━═┌┐└┘├┤]/g, " ").trim();
}
function parseScreenMenu(rawLines) {
  const lines = rawLines.map(clean);
  let end = lines.length - 1;
  while (end >= 0 && !lines[end]) end--;
  let last = -1;
  for (let i = end, seen = 0; i >= 0 && seen <= MAX_LINES_AFTER; i--) {
    if (!lines[i]) continue;
    if (OPTION.test(lines[i])) {
      last = i;
      break;
    }
    seen++;
  }
  if (last < 0) return null;
  const found = [];
  let first = last;
  for (let i = last; i >= 0 && i >= last - 40; i--) {
    const match = OPTION.exec(lines[i]);
    if (!match) continue;
    const key = Number(match[1]);
    if (found.length && key !== found[0].key - 1) break;
    found.unshift({ key, label: match[2].trim() });
    first = i;
    if (key === 1) break;
  }
  if (found.length < 2 || found[0].key !== 1) return null;
  const questionLines = [];
  for (let i = first - 1; i >= 0 && questionLines.length < MAX_QUESTION_LINES; i--) {
    if (!lines[i]) {
      if (questionLines.length) break;
      continue;
    }
    questionLines.unshift(lines[i]);
  }
  const question = questionLines.join(" ").trim() || null;
  const choices = found.map((option) => ({ key: String(option.key), label: option.label }));
  const fingerprint = createHash("sha1").update(JSON.stringify([question, choices])).digest("hex").slice(0, 16);
  return { question, choices, fingerprint };
}

// src/worker/pending/pending-request.ts
var SCREEN_LINES = 60;
var VERIFY_AFTER_MS = 700;
async function readScreen(ctx, agent) {
  if (!agent.terminalId || !ctx.orca.host.has("terminal.read")) return { menu: null, error: null };
  try {
    const result = await ctx.orca.host.call("terminal.read", { terminalId: agent.terminalId, maxLines: SCREEN_LINES });
    return { menu: parseScreenMenu(result.lines), error: null };
  } catch (error) {
    return { menu: null, error: error.message };
  }
}
function describeTool(tool) {
  const input = tool.input;
  const pick = ["command", "file_path", "path", "url", "pattern", "query", "description", "prompt"].map((key) => input[key]).find((v) => typeof v === "string" && v.trim());
  return typeof pick === "string" ? redactAndTruncate(pick, 600) : null;
}
function questionsOf(tool) {
  const list = Array.isArray(tool.input.questions) ? tool.input.questions : [];
  return list.slice(0, 4).map((q) => ({
    id: null,
    question: redactAndTruncate(String(q.question ?? ""), 600),
    header: typeof q.header === "string" ? redactAndTruncate(q.header, 40) : null,
    multiSelect: q.multiSelect === true,
    options: (Array.isArray(q.options) ? q.options : []).slice(0, 6).map((o) => ({ id: null, label: redactAndTruncate(String(o.label ?? ""), 120), description: typeof o.description === "string" ? redactAndTruncate(o.description, 300) : null }))
  }));
}
async function readPending(deps, agent) {
  const { ctx } = deps;
  if (!agent.live || agent.state !== "blocked" && agent.state !== "waiting") return null;
  const chatSession = isChatOnly(agent) ? chatSessionIdFromPaneKey(agent.paneKey) : null;
  if (chatSession && deps.chat) {
    try {
      const fromChat = await deps.chat.read(chatSession);
      if (fromChat) return fromChat;
    } catch (error) {
      ctx.log(`agent.pending: chat session not readable: ${error.message}`);
    }
  }
  const path = await deps.transcriptPath(agent);
  const tool = path ? await lastOpenToolUse(path) : null;
  const screen = await readScreen(ctx, agent);
  if (!tool && !screen.menu) return null;
  const kind = tool?.name === "AskUserQuestion" ? "question" : tool ? "permission" : "menu";
  const choices = (screen.menu?.choices ?? []).map((choice) => ({ ...choice, label: redactAndTruncate(choice.label, 160), risky: RISKY_CHOICE.test(choice.label) }));
  const title = kind === "question" ? "Asks you a question" : kind === "permission" ? `Wants to use ${tool.name}` : redactAndTruncate(screen.menu?.question ?? "Waiting for your choice", 200);
  let answer = { can: true };
  if (!choices.length) {
    answer = isChatOnly(agent) ? { can: false, why: deps.chat ? "Orca did not report this question as waiting in the chat yet. Answer it in Orca if it stays." : "Orca does not let plugins answer chat sessions. Answer it in the chat in Orca." } : !agent.terminalId ? { can: false, why: "Orca reports no terminal for this agent, so the choices cannot be read here." } : { can: false, why: screen.error ? `Orca did not let Agent Flow read the terminal: ${redactAndTruncate(screen.error, 160)}` : "The choices are not on the agent\u2019s screen. Answer it in its terminal." };
  } else if (!ctx.orca.host.has("terminal.sendText")) answer = { can: false, why: "This Orca does not let plugins type into terminals." };
  return {
    kind,
    title,
    detail: tool && kind === "permission" ? describeTool(tool) : null,
    questions: tool && kind === "question" ? questionsOf(tool) : [],
    choices,
    target: screen.menu ? { kind: "terminal", fingerprint: screen.menu.fingerprint } : null,
    answer
  };
}
async function answerChat(deps, agent, itemId, revision, optionIds, confirmed) {
  const sessionId = chatSessionIdFromPaneKey(agent.paneKey);
  if (!sessionId) return { ok: false, code: "unsupported", message: "This agent is not an Orca chat session." };
  if (!deps.chat) return { ok: false, code: "unsupported", message: "Orca does not let plugins answer chat sessions. Answer it in the chat in Orca." };
  try {
    const result = await deps.chat.answer(sessionId, itemId, revision, optionIds, confirmed, (line) => deps.ctx.log(line), deps.sleep);
    return result.ok ? { ok: true, result: { answered: result.answered, message: result.message } } : result;
  } catch (error) {
    return { ok: false, code: error.code ?? "action_failed", message: `Orca did not take the answer: ${redactAndTruncate(error.message, 200)}` };
  }
}
async function answerPending(deps, agent, key, fingerprint, confirmed) {
  const { ctx } = deps;
  if (!agent.terminalId || !ctx.orca.host.has("terminal.sendText")) return { ok: false, code: "unsupported", message: "Agent Flow can answer only agents running in a terminal." };
  const before = await readScreen(ctx, agent);
  if (!before.menu || before.menu.fingerprint !== fingerprint) return { ok: false, code: "stale", message: "The agent\u2019s question changed or was already answered. Look again before choosing." };
  const choice = before.menu.choices.find((c) => c.key === key);
  if (!choice) return { ok: false, code: "invalid_params", message: "That choice is not on the agent\u2019s screen." };
  if (RISKY_CHOICE.test(choice.label) && !confirmed) return { ok: false, code: "confirmation_required", message: "Confirm this choice first: it keeps allowing similar actions." };
  const sent = await ctx.orca.host.call("terminal.sendText", { terminalId: agent.terminalId, text: key, enter: false });
  if (!sent.accepted) return { ok: false, code: "action_failed", message: "Orca did not accept the key for that terminal." };
  await (deps.sleep ?? ((ms) => new Promise((resolve7) => setTimeout(resolve7, ms))))(VERIFY_AFTER_MS);
  const after = await readScreen(ctx, agent);
  const gone = after.menu?.fingerprint !== fingerprint;
  return { ok: true, result: { answered: gone, message: gone ? `Answered: ${redactAndTruncate(choice.label, 80)}` : "Key sent, but the question is still on screen. Check the agent\u2019s terminal." } };
}

// src/shared/prompt-actions/templates.ts
var AGENT_TEAM_TEMPLATE = `You are the lead of an Orca agent team for the request at the end of this message. You run as the Orca agent {{primary}}. You coordinate real Orca worker agents through the Orca CLI; your built-in subagents are not team members.

Workers you may start (Orca agent ids, one per line):
{{workers}}

Use only these ids. If your own id is listed, it means further instances of your agent as workers. Use each listed agent at least once when the work allows it, and start at most 6 workers in total.

Setup
1. The CLI is called orca. If that command is missing (Linux outside an Orca terminal), use orca-ide for every command instead.
2. Run: orca skills get orchestration
   That guide is the authoritative protocol. Follow it wherever it differs from this message, and load the references it names when you need them.

Plan
3. Read the request and enough of the repository to split it well. Find the parts that can proceed independently. If the work is not parallel (small, or strictly sequential), do not force a split: hand out only what truly stands alone, such as an independent review, do the rest yourself, and say so in the report.
4. Decide file ownership so that no two agents edit the same files.

Run
5. Create the run: orca orchestration run-create --objective "<one-line goal>"
6. Start each worker with a self-contained spec. Write the spec to a file to avoid shell quoting problems, then:
   orca orchestration worker-start --spec-file <path> --task-title "<short title>" --agent <id> --worktree new-child --name <short-name>
   A spec states: the goal, the context the worker needs, the exact files or directories it owns and may edit, what it must not touch, the constraints from the request, the acceptance criteria, and the evidence to return (commands run and their results, branch and commit).
   Every worker that edits files gets its own worktree through --worktree new-child, and you do not edit in a checkout a worker is using. Only read-only workers (review, research) may use --worktree current. Let worker-start create the worktrees; do not create checkouts yourself. Tell each writer to commit on its own branch and not to push.
   For work that depends on other work, use task-create with --deps, then worker-start --task <task_id>, as the coordinator loop reference describes.
7. Start all independent workers, then end your turn. Orca wakes you when a worker reports. Do not poll or run watch scripts. When a wake names a check command, run it. Answer a worker question with orca orchestration reply --id <message_id> --body "<answer>" when the request already settles it; otherwise ask the user.

When workers fail
8. If worker-start fails or an agent is not available, do not rerun it blindly and do not quietly swap in another agent. Read the failure, follow the recovery reference, and either retry the same agent once, reassign the part to another listed agent, or take it over yourself, and state which of these you did in the report. Never mark a failed task as completed.

Finish
9. When every worker has settled, review each result yourself: read the diff, compare it with the acceptance criteria, and send fixes back with orca orchestration send --to dispatch:<dispatch_id> --subject "<topic>" --body "<message>".
10. Merge the accepted worker branches into the branch of your own worktree, resolve conflicts, and run the project checks (build, types, tests) on the combined result.
11. Report to the user: what each worker did (agent id, task, outcome), what you did yourself, what you verified and how, what failed, was skipped or is still open, and where the work now lives (branch, worktrees). Report only what actually happened.

Limits
- The request's own scope and constraints win over everything above.
- Do not push, open a pull request, merge into the default branch, delete branches or worktrees, or take any other destructive action unless the request asks for it.

=== REQUEST START ===
{{prompt}}
=== REQUEST END ===
`;

// src/shared/prompt-actions/build.ts
var MAX_PROMPT = 2e4;
function fill(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, key) => Object.hasOwn(values, key) ? values[key] : whole).trim();
}
function teamWorkers(plan) {
  const workers = [...new Set(plan.workers)];
  return workers.length ? workers : [plan.primary];
}
function buildTeamPrompt(plan) {
  return fill(AGENT_TEAM_TEMPLATE, { prompt: plan.prompt.trim(), primary: plan.primary, workers: teamWorkers(plan).map((id) => `- ${id}`).join("\n") });
}

// src/worker/agents/team-agents.ts
import { access as access2, constants as constants2 } from "node:fs/promises";
import { homedir as homedir5, platform as platform2 } from "node:os";
import { delimiter as delimiter2, join as join7 } from "node:path";
function searchDirs(env = process.env, home = homedir5()) {
  const usual = [".local/bin", ".npm-global/bin", ".bun/bin", ".opencode/bin", ".volta/bin", ".cargo/bin"].map((dir) => join7(home, dir));
  return [.../* @__PURE__ */ new Set([...(env.PATH ?? "").split(delimiter2).filter(Boolean), ...usual, "/usr/local/bin", "/opt/homebrew/bin"])];
}
async function installed(binaries, dirs) {
  const names = platform2() === "win32" ? binaries.flatMap((name) => [`${name}.cmd`, `${name}.exe`]) : binaries;
  for (const dir of dirs) {
    for (const name of names) {
      try {
        await access2(join7(dir, name), platform2() === "win32" ? constants2.F_OK : constants2.X_OK);
        return true;
      } catch {
      }
    }
  }
  return false;
}
async function listTeamAgents(state, dirs = searchDirs()) {
  return Promise.all(
    TEAM_AGENTS.map(async ({ id, binaries }) => {
      const accounts = Object.values(state.accounts).filter((account) => account.provider === id).length;
      if (accounts) return { id, available: true, accounts, note: `${accounts} Orca account${accounts === 1 ? "" : "s"}` };
      if (await installed(binaries, dirs)) return { id, available: true, accounts, note: "Installed; uses its own login" };
      if (Object.values(state.agents).some((agent) => agent.agent === id && agent.live)) return { id, available: true, accounts, note: "Running now" };
      return { id, available: false, accounts, note: "No account in Orca and not found on this computer" };
    })
  );
}

// src/worker/commands/launch-reason.ts
var PREFIX = "agent.launch: ";
async function launchFailureReason(cli, pluginKey, since) {
  const result = await cli.run(["plugin", "logs", pluginKey], { timeoutMs: 5e3 });
  if (!result.ok || !Array.isArray(result.result?.lines)) return null;
  const entry = result.result.lines.findLast((l) => typeof l.line === "string" && l.line.startsWith(PREFIX) && typeof l.ts === "number" && l.ts >= since);
  if (!entry || String(entry.line).includes("the prompt did not reach")) return null;
  return redactAndTruncate(String(entry.line).slice(PREFIX.length), 300);
}

// src/worker/commands/team-launch.ts
function teamAgents({ ctx, agentDirs }) {
  return listTeamAgents(ctx.store.read(), (agentDirs ?? searchDirs)());
}
async function launchTeam(deps, plan) {
  const { ctx } = deps;
  if (!plan.prompt.trim()) return refuse("invalid_params", "Write what the team should do first.");
  if (!Object.hasOwn(ctx.store.read().worktrees, plan.workspaceId)) return refuse("not_found", "That workspace is no longer known to Orca.");
  if (!isLocalHost(ctx.store.read().worktrees[plan.workspaceId].hostId)) return refuse("unsupported", "Agent teams start in workspaces on this computer only.");
  const statuses = await teamAgents(deps);
  for (const id of /* @__PURE__ */ new Set([plan.primary, ...plan.workers])) {
    const status = statuses.find((s) => s.id === id);
    if (!status?.available) return refuse("unavailable", `${id} cannot be used: ${status?.note ?? "unknown agent"}.`);
  }
  const prompt = buildTeamPrompt(plan);
  if (prompt.length > MAX_PROMPT) return refuse("invalid_params", `The prompt is ${prompt.length - MAX_PROMPT} characters too long with the team instructions.`);
  const startedAt = ctx.now();
  let result;
  try {
    result = await ctx.orca.host.call("agent.launch", { workspaceId: plan.workspaceId, agent: plan.primary, prompt });
  } catch (error) {
    const reason = deps.pluginKey ? await launchFailureReason(ctx.cli, deps.pluginKey, startedAt) : null;
    if (!reason) throw error;
    ctx.log(`command team.launch failed: ${reason}`);
    return refuse("action_failed", reason);
  }
  deps.ownTerminals.add(result.terminalId);
  return { ok: true, result };
}
function refuse(code, message) {
  return { ok: false, error: { code, message } };
}

// src/worker/commands/terminal-paste.ts
var ESC = "\x1B";
function terminalText(text) {
  if (!/[\r\n]/.test(text)) return text;
  const safe = text.replaceAll(ESC, "\u241B").replace(/\r?\n/g, "\r");
  return `${ESC}[200~${safe}${ESC}[201~`;
}

// src/worker/commands/transcript.ts
var PAGE_LIMIT = 100;
var MAX_PAGES = 8;
var KEEP_MESSAGES = 160;
var TEXT_LIMIT = 4e3;
var TOOL_LIMIT = 1500;
async function readWorkerOutput(cli, dispatchId) {
  const messages = [];
  let cursor = null;
  let first = null;
  let truncated = false;
  for (let page = 0; page < MAX_PAGES; page++) {
    const args = ["orchestration", "worker-read", "--dispatch", dispatchId, "--limit", String(PAGE_LIMIT), "--full"];
    if (cursor) args.push("--cursor", cursor);
    const result = await cli.run(args, { timeoutMs: 2e4 });
    if (!result.ok) {
      if (!first) return null;
      break;
    }
    first ??= result.result;
    const transcript = result.result.transcript;
    if (!transcript?.messages) break;
    for (const raw of transcript.messages) {
      const message = normalizeMessage(raw);
      if (message) messages.push(message);
    }
    if (messages.length > KEEP_MESSAGES) {
      messages.splice(0, messages.length - KEEP_MESSAGES);
      truncated = true;
    }
    cursor = transcript.nextCursor ?? null;
    if (!cursor) break;
    if (page === MAX_PAGES - 1) truncated = true;
  }
  if (!first) return null;
  if (first.transcript) return { kind: "conversation", source: first.source ?? "transcript", provider: first.provider ?? null, messages, truncated };
  return { kind: "lines", source: first.source ?? "terminal", lines: flattenLines(first), truncated: false };
}
function normalizeMessage(raw) {
  if (!raw || typeof raw !== "object") return null;
  const m = raw;
  const blocks = [];
  const rawBlocks = Array.isArray(m.blocks) ? m.blocks : typeof m.text === "string" ? [{ type: "text", text: m.text }] : [];
  for (const b of rawBlocks) {
    const type = String(b?.type ?? "");
    if (type === "text" && typeof b.text === "string") blocks.push({ type: "text", text: clean2(b.text, TEXT_LIMIT) });
    else if ((type === "thinking" || type === "reasoning") && typeof b.text === "string") blocks.push({ type: "thinking", text: clean2(b.text, TEXT_LIMIT) });
    else if (type === "tool-call") blocks.push({ type: "tool-call", name: String(b.name ?? "tool"), input: clean2(typeof b.input === "string" ? b.input : JSON.stringify(b.input ?? {}), TOOL_LIMIT) });
    else if (type === "tool-result") blocks.push({ type: "tool-result", output: clean2(typeof b.output === "string" ? b.output : JSON.stringify(b.output ?? ""), TOOL_LIMIT), isError: b.isError === true || b.is_error === true });
  }
  if (!blocks.length) return null;
  return { id: String(m.id ?? Math.random()), role: String(m.role ?? "assistant"), ts: typeof m.timestamp === "number" ? m.timestamp : null, blocks };
}
function flattenLines(result) {
  const rows = Array.isArray(result.rows) ? result.rows : Array.isArray(result.lines) ? result.lines : [];
  const lines = [];
  for (const row of rows) {
    if (typeof row === "string") lines.push(row);
    else if (row && typeof row === "object") {
      const r = row;
      const text = r.text ?? r.content ?? r.line ?? r.message;
      lines.push(typeof text === "string" ? text : JSON.stringify(row));
    }
  }
  if (!lines.length && typeof result.text === "string") lines.push(...result.text.split("\n"));
  return lines.slice(-1e3).map((line) => clean2(line, TEXT_LIMIT));
}
function clean2(text, max) {
  return redact(stripAnsi(truncate(text, max)));
}

// src/worker/commands/claude-transcript.ts
import { open as open5, stat as stat4 } from "node:fs/promises";
var READ_WINDOWS = [3 * 1024 * 1024, 12 * 1024 * 1024, 48 * 1024 * 1024];
var IMAGE_SCAN_BYTES = 24 * 1024 * 1024;
var KEEP_MESSAGES2 = 160;
var TEXT_LIMIT2 = 4e3;
var TOOL_LIMIT2 = 1500;
var tails = /* @__PURE__ */ new Map();
var MAX_TAILS = 24;
function remember(path, tail2) {
  tails.delete(path);
  tails.set(path, tail2);
  if (tails.size > MAX_TAILS) tails.delete(tails.keys().next().value);
  return tail2.output;
}
function conversation(messages, truncated) {
  return { kind: "conversation", source: "claude transcript", provider: "claude", messages, truncated };
}
async function readClaudeTranscript(path, options = {}) {
  let info;
  try {
    info = await stat4(path);
  } catch {
    tails.delete(path);
    return null;
  }
  const { size, mtimeMs } = info;
  if (!options.beforeId) {
    const tail2 = tails.get(path);
    if (tail2 && tail2.size === size && tail2.mtimeMs === mtimeMs) return tail2.output;
    if (tail2 && size > tail2.size && size >= tail2.end) {
      const read2 = await readMessages(path, tail2.end, size, false);
      if (!read2.messages.length) return remember(path, { ...tail2, size, mtimeMs, end: read2.end });
      const all = [...tail2.messages, ...read2.messages];
      const messages = all.slice(-KEEP_MESSAGES2);
      const truncated = tail2.truncated || all.length > messages.length;
      return remember(path, { size, mtimeMs, end: read2.end, messages, truncated, output: conversation(messages, truncated) });
    }
  }
  for (const window of READ_WINDOWS) {
    const start = Math.max(0, size - window);
    const read2 = await readMessages(path, start, size, start > 0);
    const messages = read2.messages;
    let end = messages.length;
    if (options.beforeId) {
      end = messages.findIndex((m) => m.id === options.beforeId);
      if (end < 0) {
        if (start === 0) return conversation([], false);
        continue;
      }
    }
    const from = Math.max(0, end - KEEP_MESSAGES2);
    if (from === 0 && start > 0 && end < KEEP_MESSAGES2 && window !== READ_WINDOWS[READ_WINDOWS.length - 1]) continue;
    const kept = messages.slice(from, end);
    const truncated = from > 0 || start > 0;
    if (options.beforeId) return conversation(kept, truncated);
    return remember(path, { size, mtimeMs, end: read2.end, messages: kept, truncated, output: conversation(kept, truncated) });
  }
  return null;
}
async function readMessages(path, start, size, firstLineCut) {
  const handle = await open5(path, "r");
  const buffer = Buffer.alloc(size - start);
  try {
    await handle.read(buffer, 0, buffer.length, start);
  } finally {
    await handle.close();
  }
  const lastNewline = buffer.lastIndexOf(10);
  const lines = buffer.toString("utf8", 0, lastNewline + 1).split("\n");
  if (firstLineCut) lines.shift();
  const messages = [];
  const take = (line) => {
    if (!line.trim()) return true;
    try {
      const message = toMessage(JSON.parse(line));
      if (message) messages.push(message);
      return true;
    } catch {
      return false;
    }
  };
  for (const line of lines) take(line);
  let end = start + lastNewline + 1;
  const rest = buffer.toString("utf8", lastNewline + 1);
  if (rest.trim() && !(firstLineCut && lastNewline < 0) && take(rest)) end = size;
  return { messages, end };
}
function toMessage(entry) {
  if (entry.type !== "user" && entry.type !== "assistant") return null;
  const message = entry.message;
  if (!message) return null;
  const blocks = [];
  const content = message.content;
  if (typeof content === "string") blocks.push({ type: "text", text: redactAndTruncate(content, TEXT_LIMIT2) });
  else if (Array.isArray(content)) {
    ;
    content.forEach((raw, index) => {
      switch (raw?.type) {
        case "image": {
          const image = imageRef(raw, `${entry.uuid}|${index}`);
          if (image) blocks.push({ type: "image", image });
          break;
        }
        case "text":
          if (typeof raw.text === "string" && raw.text.trim()) blocks.push({ type: "text", text: redactAndTruncate(raw.text, TEXT_LIMIT2) });
          break;
        case "thinking":
          if (typeof raw.thinking === "string" && raw.thinking.trim()) blocks.push({ type: "thinking", text: redactAndTruncate(raw.thinking, TEXT_LIMIT2) });
          break;
        case "tool_use":
          blocks.push({ type: "tool-call", name: String(raw.name ?? "tool"), input: redactAndTruncate(JSON.stringify(raw.input ?? {}), TOOL_LIMIT2) });
          break;
        case "tool_result": {
          const parts = Array.isArray(raw.content) ? raw.content : null;
          const out = typeof raw.content === "string" ? raw.content : parts ? parts.map((c) => typeof c?.text === "string" ? c.text : "").filter(Boolean).join("\n") : JSON.stringify(raw.content ?? "");
          const images2 = parts ? parts.map((c, j) => c?.type === "image" ? imageRef(c, `${entry.uuid}|${index}|${j}`) : null).filter((x) => Boolean(x)) : [];
          blocks.push({ type: "tool-result", output: redactAndTruncate(out, TOOL_LIMIT2), isError: raw.is_error === true, ...images2.length ? { images: images2 } : {} });
          break;
        }
      }
    });
  }
  if (!blocks.length) return null;
  const ts = typeof entry.timestamp === "string" ? Date.parse(entry.timestamp) : NaN;
  const rawModel = message.model;
  const model = entry.type === "assistant" && typeof rawModel === "string" && rawModel !== "<synthetic>" ? rawModel : null;
  const effort = typeof entry.perTurnEffort === "string" ? entry.perTurnEffort : typeof entry.effort === "string" ? entry.effort : null;
  return { id: String(entry.uuid ?? Math.random()), role: message.role ?? String(entry.type), ts: Number.isFinite(ts) ? ts : null, blocks, ...model ? { model, effort } : {} };
}
var IMAGE_TYPES = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
function imageRef(raw, ref) {
  const source = raw.source;
  if (source?.type !== "base64" || typeof source.data !== "string" || !IMAGE_TYPES.has(source.media_type ?? "")) return null;
  return { ref, mediaType: source.media_type, bytes: Math.floor(source.data.length * 3 / 4) };
}
var images = /* @__PURE__ */ new Map();
var imageBytes = 0;
var IMAGE_CACHE_BYTES = 24 * 1024 * 1024;
function cacheImage(key, image) {
  images.set(key, image);
  imageBytes += image.data.length;
  while (imageBytes > IMAGE_CACHE_BYTES && images.size > 1) {
    const [oldest, value] = images.entries().next().value;
    images.delete(oldest);
    imageBytes -= value.data.length;
  }
}
async function readClaudeImage(path, ref) {
  const [uuid, blockText, partText] = ref.split("|");
  if (!uuid || blockText === void 0) return null;
  const key = `${path}\0${ref}`;
  const cached = images.get(key);
  if (cached) return cached;
  const handle = await open5(path, "r");
  let buffer;
  try {
    const size = (await handle.stat()).size;
    const start = Math.max(0, size - IMAGE_SCAN_BYTES);
    buffer = Buffer.alloc(size - start);
    await handle.read(buffer, 0, buffer.length, start);
  } finally {
    await handle.close();
  }
  const needle = Buffer.from(uuid);
  for (let at = buffer.indexOf(needle); at >= 0; at = buffer.indexOf(needle, at + needle.length)) {
    const lineStart = buffer.lastIndexOf(10, at) + 1;
    const newline = buffer.indexOf(10, at);
    const lineEnd = newline < 0 ? buffer.length : newline;
    try {
      const entry = JSON.parse(buffer.toString("utf8", lineStart, lineEnd));
      if (entry.uuid !== uuid || !Array.isArray(entry.message?.content)) continue;
      let block = entry.message.content[Number(blockText)];
      if (partText !== void 0) block = (Array.isArray(block?.content) ? block.content : [])[Number(partText)];
      const source = block?.source;
      if (source?.type === "base64" && typeof source.data === "string" && IMAGE_TYPES.has(source.media_type ?? "")) {
        const image = { mediaType: source.media_type, data: source.data };
        cacheImage(key, image);
        return image;
      }
    } catch {
    }
    at = Math.max(at, lineEnd - needle.length);
  }
  return null;
}

// src/worker/commands/router.ts
var CACHE_LIMIT = 500;
var OUTPUT_CACHE_MS = 2500;
var IMAGE_CHUNK = 6e5;
var OUTPUT_BUDGET = 850 * 1024;
var CommandRouter = class {
  constructor(deps) {
    this.deps = deps;
  }
  results = /* @__PURE__ */ new Map();
  /** Entry point for every transport. `allowed` narrows what a caller may run. */
  handle(input, allowed = () => true) {
    let request;
    try {
      request = validateCommand(input);
    } catch (error) {
      return Promise.resolve(fail(error instanceof ValidationError ? "invalid_params" : "action_failed", error.message));
    }
    if (!allowed(request.kind)) return Promise.resolve(fail("not_permitted", "This view may not run that command."));
    const cached = this.results.get(request.requestId);
    if (cached) return cached;
    const promise = this.execute(request);
    this.results.set(request.requestId, promise);
    if (this.results.size > CACHE_LIMIT) {
      const oldest = this.results.keys().next().value;
      if (oldest !== void 0) this.results.delete(oldest);
    }
    return promise;
  }
  async execute(request) {
    const { ctx } = this.deps;
    const availability = commandAvailability(request.kind, { hostHas: (m) => ctx.orca.host.has(m), cli: Boolean(ctx.cli.path), actAsCoordinator: this.deps.settings().actAsCoordinator });
    if (!availability.available) return fail("unsupported", availability.reason ?? "Not supported by this Orca.");
    if (DESTRUCTIVE_COMMANDS.has(request.kind) && !request.confirmed) return fail("confirmation_required", "Confirm this action first.");
    try {
      const response = await this.run(request);
      if (!READ_ONLY_COMMANDS.has(request.kind) && request.kind !== "entity.detail") ctx.store.emit({
        ts: ctx.now(),
        kind: response.ok ? "command.executed" : "command.failed",
        source: "command",
        entityId: String(request.params.agentId ?? request.params.taskId ?? request.params.terminalId ?? request.params.workspaceId ?? request.kind),
        summary: `${request.kind}: ${response.ok ? "done" : response.error.message}`
      });
      if (response.ok && !READ_ONLY_COMMANDS.has(request.kind)) this.deps.refresh();
      return response;
    } catch (error) {
      const err = error;
      ctx.log(`command ${request.kind} failed: ${err.message}`);
      return fail(typeof err.code === "string" ? err.code : "action_failed", redact(err.message));
    }
  }
  async run(request) {
    const { ctx } = this.deps;
    const p = request.params;
    const host = ctx.orca.host;
    switch (request.kind) {
      case "terminal.focus":
        return ok(await host.call("terminal.focus", { terminalId: p.terminalId }));
      case "terminal.read": {
        const result = await host.call("terminal.read", { terminalId: p.terminalId, maxLines: 400 });
        return ok({ kind: "lines", source: "terminal", lines: result.lines.map((line) => redact(stripAnsi(line))), truncated: result.truncated });
      }
      case "agent.readOutput":
        return p.before ? this.readEarlier(p.agentId, p.before) : this.readOutputSince(p.agentId, p.since);
      case "agent.prompt":
        return this.prompt(p.agentId, p.text ?? "", request.params.attachments ?? []);
      case "update.check":
        return this.deps.updates ? ok(await this.deps.updates.check(request.params.force === true)) : fail("unsupported", "Update checks are not available here.");
      case "update.run":
        return this.deps.updates ? ok(await this.deps.updates.update(this.deps.ctx.cli)) : fail("unsupported", "Updating is not available here.");
      case "agent.pending": {
        const agent = this.deps.ctx.store.read().agents[p.agentId];
        return agent ? ok({ pending: await readPending(this.pendingDeps(), agent) }) : fail("not_found", "That agent is no longer known.");
      }
      case "agent.answer": {
        const agent = this.deps.ctx.store.read().agents[p.agentId];
        if (!agent) return fail("not_found", "That agent is no longer known.");
        const confirmed = request.confirmed === true;
        const optionIds = request.params.optionIds ?? [];
        if (p.itemId && p.revision) {
          if (!optionIds.length) return fail("invalid_params", "Choose an answer first.");
          const answered = await answerChat(this.pendingDeps(), agent, p.itemId, Number(p.revision), optionIds, confirmed);
          return answered.ok ? ok(answered.result) : fail(answered.code, answered.message);
        }
        if (!p.key || !p.fingerprint) return fail("invalid_params", "Choose an answer first.");
        const result = await answerPending(this.pendingDeps(), agent, p.key, p.fingerprint, confirmed);
        return result.ok ? ok(result.result) : fail(result.code, result.message);
      }
      case "team.agents":
        return ok({ agents: await teamAgents(this.deps) });
      case "team.launch":
        return launchTeam(this.deps, { workspaceId: p.workspaceId, primary: p.primary, workers: request.params.workers ?? [], prompt: p.prompt });
      case "star.visit":
        return this.deps.starPrompt ? ok(await this.deps.starPrompt.visit()) : ok({ show: false });
      case "star.answer":
        await this.deps.starPrompt?.answer(p.answer);
        return ok({ saved: true });
      case "agent.attach": {
        if (!this.deps.attachments) return fail("unsupported", "Attaching images is not available here.");
        const result = await this.deps.attachments.append(p.uploadId, p.mediaType, p.chunk, Number(p.offset), request.params.done === true);
        return ok(result);
      }
      case "agent.image":
        return this.image(p.agentId, p.ref, Number(p.offset ?? 0));
      case "agent.launch": {
        const result = await host.call("agent.launch", { workspaceId: p.workspaceId, agent: p.agent, ...p.prompt ? { prompt: p.prompt } : {} });
        this.deps.ownTerminals.add(result.terminalId);
        return ok(result);
      }
      case "agent.resume": {
        const result = await host.call("agent.resume", { workspaceId: p.workspaceId, agent: p.agent, sessionId: p.sessionId });
        this.deps.ownTerminals.add(result.terminalId);
        return ok(result);
      }
      case "agent.stop":
        return this.stopAgent(p.agentId);
      case "task.cancel":
        return this.cancelTask(p.taskId, p.runId);
      case "task.create":
      case "task.update":
      case "task.retry":
      case "task.dispatch":
      case "gate.resolve":
      case "message.send":
        return this.coordinatorCommand(request);
      case "worktree.create": {
        const result = await host.call("workspace.create", {
          projectId: p.projectId,
          ...p.name ? { name: p.name } : {},
          ...p.baseBranch ? { baseBranch: p.baseBranch } : {},
          ...p.agent ? { agent: p.agent } : {},
          ...p.prompt ? { prompt: p.prompt } : {}
        });
        if (result.terminalId) this.deps.ownTerminals.add(result.terminalId);
        return ok(result);
      }
      case "worktree.open":
        return ok(await host.call("workspace.open", { workspaceId: p.workspaceId }));
      case "worktree.inspect":
        return this.inspect(p.path);
      case "model.change":
        return fail("unsupported", "Orca has no API to change a running agent\u2019s model or effort.");
      case "labels.update": {
        const current = ctx.store.read().labels;
        const next = {
          accountTeams: p.accountTeams ?? current.accountTeams,
          agentRoles: p.agentRoles ?? current.agentRoles,
          leadAccount: p.leadAccount ?? current.leadAccount,
          projectNames: p.projectNames ?? current.projectNames ?? {},
          projectColors: sanitizeColors(p.projectColors ?? current.projectColors ?? {}),
          projectRules: p.projectRules ?? current.projectRules ?? {}
        };
        await this.deps.updateLabels(next);
        return ok(next);
      }
      case "history.list":
        return ok(await this.deps.persistence.listRuns());
      case "history.load": {
        const record = await this.deps.persistence.loadRun(p.runId);
        return record ? ok(record) : fail("not_found", "No saved history for that run.");
      }
      case "viewer.ping":
        return ok({ alive: true });
      case "dashboard.info":
        return ok(this.deps.dashboardInfo());
      case "dashboard.controls":
        return this.deps.setDashboardControls ? ok(await this.deps.setDashboardControls(request.params.enabled === true)) : fail("unsupported", "Not available.");
      case "dashboard.enable":
        return ok(await this.deps.setDashboard(request.params.enabled === true));
      case "entity.detail": {
        const text = this.deps.fullText(p.key);
        return text === null ? fail("not_found", "Full text is no longer cached; it is refreshed on the next poll.") : ok({ text });
      }
    }
  }
  /** Several open views ask for the same output; share one read for a few seconds. */
  outputCache = /* @__PURE__ */ new Map();
  /** Live views poll every few seconds; when nothing changed, answer with a few bytes only. */
  /** The transcript changed: the next read must not get the short-lived cached answer. */
  invalidateOutput(agentId) {
    this.outputCache.delete(agentId);
  }
  async readOutputSince(agentId, since) {
    const response = await this.readOutput(agentId);
    if (!since || !response.ok) return response;
    const version = response.result.version;
    return version === since ? ok({ unchanged: true, version }) : response;
  }
  readOutput(agentId) {
    const now = Date.now();
    const cached = this.outputCache.get(agentId);
    if (cached && now - cached.at < OUTPUT_CACHE_MS) return cached.promise;
    const promise = this.readOutputNow(agentId).then(fitOutput).then(withVersion);
    this.outputCache.set(agentId, { at: now, promise });
    if (this.outputCache.size > 50) this.outputCache.delete(this.outputCache.keys().next().value);
    return promise;
  }
  /** Older messages of a Claude transcript, the batch before `before` (a message id). */
  async readEarlier(agentId, before) {
    const agent = this.deps.ctx.store.read().agents[agentId];
    if (!agent) return fail("not_found", "That agent is no longer known.");
    const path = await this.deps.claudeTranscriptPath(agent);
    if (!path) return fail("unavailable", "Earlier messages are available for Claude conversations only.");
    const output = await readClaudeTranscript(path, { beforeId: before });
    return output ? fitOutput(ok(output)) : fail("unavailable", "Could not read the transcript.");
  }
  async readOutputNow(agentId) {
    const { ctx } = this.deps;
    const agent = ctx.store.read().agents[agentId];
    if (!agent) return fail("not_found", "That agent is no longer known.");
    if (agent.dispatchId && ctx.cli.path) {
      const output = await readWorkerOutput(ctx.cli, agent.dispatchId);
      if (output) {
        this.deps.noteOutputInterest?.(agentId);
        return ok({ ...output, events: Boolean(this.deps.noteOutputInterest) });
      }
    }
    const transcript = await this.deps.claudeTranscriptPath(agent);
    if (transcript) {
      const output = await readClaudeTranscript(transcript);
      if (output) return ok({ ...output, push: this.deps.watchOutput?.(agentId, transcript) ?? false });
    }
    if (agent.terminalId && ctx.orca.host.has("terminal.read")) {
      const result = await ctx.orca.host.call("terminal.read", { terminalId: agent.terminalId, maxLines: 400 });
      this.deps.noteOutputInterest?.(agentId);
      return ok({ kind: "lines", source: "terminal", lines: result.lines.map((line) => redact(stripAnsi(line))), truncated: result.truncated, events: Boolean(this.deps.noteOutputInterest) });
    }
    return fail("unavailable", "Orca exposes no output for this agent.");
  }
  /**
   * Sends a prompt where Orca allows it: typed into the agent's terminal, or as an orchestration
   * message to a worker (coordinator rules apply). Chat sessions and subagents have no API.
   */
  async prompt(agentId, rawText, attachmentIds = []) {
    const { ctx } = this.deps;
    const agent = ctx.store.read().agents[agentId];
    if (!agent) return fail("not_found", "That agent is no longer known.");
    if (!rawText.trim() && !attachmentIds.length) return fail("invalid_params", "The message is empty.");
    if (agent.role === "subagent") return fail("unsupported", "A subagent only takes its brief from its parent. Send your message to the parent agent instead.");
    const paths = [];
    for (const id of attachmentIds) {
      const path = this.deps.attachments?.pathFor(id);
      if (!path) return fail("not_found", "An attached image is no longer available; attach it again.");
      paths.push(path);
    }
    const route = isChatOnly(agent) && this.deps.chat ? "chat" : agent.agent === "claude" || agent.agent === null ? "claude-terminal" : "other";
    const text = [rawText.trim(), ...paths.map((path) => mentionFor(path, route))].filter(Boolean).join(" ");
    if (agent.terminalId && ctx.orca.host.has("terminal.sendText")) {
      const result = await ctx.orca.host.call("terminal.sendText", { terminalId: agent.terminalId, text: terminalText(text), enter: true });
      return result.accepted ? ok({ via: "terminal", delivered: true }) : fail("action_failed", "Orca did not accept the text for that terminal.");
    }
    const chatSession = isChatOnly(agent) ? chatSessionIdFromPaneKey(agent.paneKey) : null;
    if (chatSession && this.deps.chat) {
      try {
        await this.deps.chat.send(chatSession, text);
        return ok({ via: "chat-session", delivered: true });
      } catch (error) {
        const err = error;
        return fail(err.code ?? "action_failed", `Orca did not take the message: ${redact(err.message)}`);
      }
    }
    if (isChatOnly(agent)) return fail("unsupported", "Orca does not let plugins send into chat sessions. Type your message in the chat in Orca.");
    if (agent.dispatchId && agent.runId) {
      const response = await this.coordinatorCommand({ requestId: "internal-prompt", kind: "message.send", params: { runId: agent.runId, to: `dispatch:${agent.dispatchId}`, subject: "Message from Agent Flow", body: text } });
      return response.ok ? ok({ via: "orchestration-message", delivered: true }) : response;
    }
    return fail("unsupported", "Orca has no API for plugins to send a message into a chat session. Open the session in Orca and type there.");
  }
  /** One image from a Claude transcript, in chunks that fit Orca's panel answer limit. */
  async image(agentId, ref, offset) {
    const agent = this.deps.ctx.store.read().agents[agentId];
    if (!agent) return fail("not_found", "That agent is no longer known.");
    const path = await this.deps.claudeTranscriptPath(agent);
    if (!path) return fail("unavailable", "No transcript with images for this agent.");
    const image = await readClaudeImage(path, ref);
    if (!image) return fail("not_found", "That image is no longer in the transcript.");
    const chunk = image.data.slice(offset, offset + IMAGE_CHUNK);
    return ok({ mediaType: image.mediaType, total: image.data.length, offset, chunk });
  }
  async stopAgent(agentId) {
    const { ctx } = this.deps;
    const agent = ctx.store.read().agents[agentId];
    if (!agent) return fail("not_found", "That agent is no longer known.");
    if (agent.dispatchId) {
      const result = await ctx.cli.run(["orchestration", "worker-stop", "--dispatch", agent.dispatchId]);
      return result.ok ? ok(result.result) : fail(result.code, result.message);
    }
    if (agent.terminalId && this.deps.ownTerminals.has(agent.terminalId) && ctx.orca.host.has("terminal.close")) {
      return ok(await ctx.orca.host.call("terminal.close", { terminalId: agent.terminalId }));
    }
    return fail("not_permitted", "Orca lets plugins stop orchestration workers and terminals Agent Flow opened. Stop this agent from its own tab.");
  }
  async cancelTask(taskId, runId) {
    const { ctx } = this.deps;
    const task = ctx.store.read().tasks[taskId];
    if (!task || task.runId !== runId) return fail("not_found", "That task is not in this run.");
    const live = task.dispatchIds.map((id) => ctx.store.read().agents[`dispatch:${id}`]).filter((agent) => agent?.live);
    const stopped = [];
    for (const agent of live) {
      const result = await ctx.cli.run(["orchestration", "worker-stop", "--dispatch", agent.dispatchId]);
      if (!result.ok) return fail(result.code, `Could not stop ${agent.title ?? agent.dispatchId}: ${result.message}`);
      stopped.push(agent.dispatchId);
    }
    const update = await this.coordinatorCommand({ requestId: "internal", kind: "task.update", params: { taskId, runId, status: "failed", result: "cancelled" } });
    if (update.ok) return ok({ stopped, marked: true });
    return { ok: false, error: { code: update.error.code, message: `Stopped ${stopped.length} worker(s). ${update.error.message}` }, manual: update.manual };
  }
  pendingDeps() {
    return { ctx: this.deps.ctx, transcriptPath: this.deps.claudeTranscriptPath, sleep: this.deps.sleep, chat: this.deps.chat ?? null };
  }
  async coordinatorCommand(request) {
    const { ctx } = this.deps;
    const runId = String(request.params.runId ?? "");
    const run = runId ? ctx.store.read().runs[runId] : void 0;
    const args = coordinatorArgs(request, ctx.store.read());
    if (!args) return fail("invalid_params", "That command needs a known run and task.");
    const display = `orca ${args.map(shellQuote).join(" ")}`;
    if (!this.deps.settings().actAsCoordinator || !run?.coordinatorHandle) {
      const reason = run?.coordinatorHandle ? "Orca only lets a Run\u2019s coordinator do this. Run this in the coordinator, or turn on \u201CAct as coordinator\u201D in Agent Flow settings." : "Orca only lets a Run\u2019s coordinator do this. This Run\u2019s coordinator has no terminal handle (it is a chat session, or Orca did not record one), so paste this command into the coordinator.";
      return { ok: false, error: { code: "coordinator_required", message: reason }, manual: { command: display, reason } };
    }
    const result = await ctx.cli.run([...args, `--from=${run.coordinatorHandle}`], { timeoutMs: 9e4 });
    return result.ok ? ok(result.result) : { ok: false, error: { code: result.code, message: result.message }, manual: { command: display, reason: result.message } };
  }
  async inspect(path) {
    const state = this.deps.ctx.store.read();
    const known = Object.values(state.worktrees).some((w) => w.path === path) || Object.values(state.agents).some((a) => a.worktreePath === path);
    if (!known) return fail("not_permitted", "Agent Flow only inspects worktrees Orca knows about.");
    return ok(await inspectWorktree(path));
  }
};
function sanitizeColors(colors) {
  return Object.fromEntries(Object.entries(colors).filter(([, v]) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)));
}
function fitOutput(response, budget = OUTPUT_BUDGET) {
  if (!response.ok) return response;
  const result = response.result;
  if (result?.kind !== "conversation" || !Array.isArray(result.messages)) return response;
  let messages = result.messages;
  while (messages.length > 1 && Buffer.byteLength(JSON.stringify({ ...result, messages })) > budget) messages = messages.slice(Math.ceil(messages.length / 8));
  return messages === result.messages ? response : { ok: true, result: { ...result, messages, truncated: true } };
}
function withVersion(response) {
  if (!response.ok || !response.result || typeof response.result !== "object") return response;
  const version = createHash2("sha1").update(JSON.stringify(response.result)).digest("hex").slice(0, 16);
  return { ok: true, result: { ...response.result, version } };
}
function ok(result) {
  return { ok: true, result };
}
function fail(code, message) {
  return { ok: false, error: { code, message } };
}

// src/worker/dashboard/auth.ts
import { randomBytes, timingSafeEqual } from "node:crypto";
import { chmod, mkdir as mkdir2, readFile as readFile4, writeFile as writeFile2 } from "node:fs/promises";
import { join as join8 } from "node:path";
var SECRET_KEY = "dashboardToken";
async function loadOrCreateToken(secrets, protection, dir) {
  const existing = useKeyring(secrets, protection) ? await secrets.get(SECRET_KEY).catch(() => null) : await readTokenFile(dir);
  if (existing && existing.length >= 32) return existing;
  return storeToken(secrets, protection, dir, newToken());
}
async function rotateToken(secrets, protection, dir) {
  return storeToken(secrets, protection, dir, newToken());
}
function useKeyring(secrets, protection) {
  return Boolean(secrets) && protection === "os-keyring";
}
function tokenFile(dir) {
  return join8(dir, "dashboard-token");
}
async function readTokenFile(dir) {
  try {
    return (await readFile4(tokenFile(dir), "utf8")).trim();
  } catch {
    return null;
  }
}
async function storeToken(secrets, protection, dir, token) {
  if (useKeyring(secrets, protection)) {
    await secrets.set(SECRET_KEY, token);
    return token;
  }
  await mkdir2(dir, { recursive: true, mode: 448 });
  await writeFile2(tokenFile(dir), token, { mode: 384 });
  await chmod(tokenFile(dir), 384);
  return token;
}
function newToken() {
  return randomBytes(32).toString("hex");
}
function tokensMatch(expected, given) {
  if (!given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}
function hostAllowed(hostHeader, port) {
  if (!hostHeader) return false;
  return hostHeader === `127.0.0.1:${port}` || hostHeader === `localhost:${port}` || hostHeader === `[::1]:${port}`;
}

// src/worker/dashboard/server.ts
import { createServer } from "node:http";
import { readFile as readFile5, stat as stat5 } from "node:fs/promises";
import { promisify } from "node:util";
import { brotliCompress, constants as constants3 } from "node:zlib";
import { extname, resolve as resolve2, sep as sep2 } from "node:path";

// src/shared/team-contract.ts
function createTeamFromTemplate(scenario, customName, customId) {
  const suffix = Math.random().toString(36).slice(2, 6);
  if (scenario === "stock-trading") {
    return {
      id: customId || `team-stock-${suffix}`,
      name: customName?.trim() || "\u91CF\u5316\u4EA4\u6613\u7B56\u7565",
      scenario: "stock-trading",
      description: "\u76D8\u9762\u89C2\u5BDF\u3001\u7B56\u7565\u56DE\u6D4B\u4E0E\u98CE\u63A7\u590D\u6838\u534F\u540C\u56E2\u961F",
      leadRole: {
        name: "\u64CD\u76D8\u603B\u76D1",
        botName: "",
        responsibility: "\u5236\u5B9A\u4EA4\u6613\u7EAA\u5F8B\u3001\u5BA1\u6838\u7B56\u7565\u4FE1\u53F7\u5E76\u505A\u51FA\u6700\u7EC8\u4EA4\u6613\u62CD\u677F"
      },
      roles: [
        {
          id: "market-data",
          name: "\u76D8\u9762\u6570\u636E\u5458",
          responsibility: "\u91C7\u96C6\u884C\u60C5\u5F02\u52A8\u3001\u8D44\u91D1\u6D41\u5411\u3001\u677F\u5757\u8F6E\u52A8\u4E0E\u65B0\u95FB\u50AC\u5316",
          order: 1,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        },
        {
          id: "backtester",
          name: "\u7B56\u7565\u56DE\u6D4B\u5458",
          responsibility: "\u9A8C\u8BC1\u56E0\u5B50\u4E0E\u4EA4\u6613\u7B56\u7565\uFF0C\u8F93\u51FA\u80DC\u7387\u3001\u76C8\u4E8F\u6BD4\u4E0E\u6700\u5927\u56DE\u64A4\u62A5\u544A",
          order: 2,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        },
        {
          id: "risk-reviewer",
          name: "\u98CE\u63A7\u590D\u6838\u5458",
          responsibility: "\u6838\u67E5\u4ED3\u4F4D\u4E0A\u9650\u3001\u6B62\u635F\u89C4\u5219\u3001\u6D41\u52A8\u6027\u4E0E\u6781\u7AEF\u884C\u60C5\u98CE\u63A7",
          order: 3,
          bindingMode: "virtual-worker",
          boundBotName: null,
          repos: []
        }
      ]
    };
  }
  if (scenario === "custom") {
    return {
      id: customId || `team-custom-${suffix}`,
      name: customName?.trim() || "\u81EA\u5B9A\u4E49\u56E2\u961F",
      scenario: "custom",
      description: "\u81EA\u7531\u7F16\u6392\u89D2\u8272\u3001\u804C\u8D23\u4E0E\u5DE5\u4F5C\u76EE\u5F55\u7684\u901A\u7528\u534F\u4F5C\u56E2\u961F",
      leadRole: {
        name: "\u56E2\u961F\u603B\u63A7",
        botName: "",
        responsibility: "\u7EDF\u7B79\u9700\u6C42\u8BA8\u8BBA\u3001\u62C6\u89E3\u4EFB\u52A1\u4E0E\u628A\u5173\u4EA4\u4ED8\u7ED3\u679C"
      },
      roles: []
    };
  }
  return {
    id: customId || `team-dev-${suffix}`,
    name: customName?.trim() || "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
    scenario: "software-dev",
    description: "\u9700\u6C42\u8BC4\u5BA1\u3001\u4EE3\u7801\u5B9E\u73B0\u3001\u6D4B\u8BD5\u9A8C\u8BC1\u4E0E Git \u4EA4\u4ED8\u56E2\u961F",
    leadRole: {
      name: "\u603B\u63A7",
      botName: "",
      responsibility: "\u9700\u6C42\u62C6\u89E3\u3001\u6280\u672F\u65B9\u6848\u628A\u5173\u4E0E\u4EA4\u4ED8\u9A8C\u6536"
    },
    roles: [
      {
        id: "dev",
        name: "\u5F00\u53D1",
        responsibility: "\u529F\u80FD\u5B9E\u73B0\u3001\u4EE3\u7801\u63D0\u4EA4\u4E0E\u5355\u5143\u6D4B\u8BD5",
        order: 1,
        bindingMode: "virtual-worker",
        boundBotName: null,
        repos: []
      },
      {
        id: "qa",
        name: "\u6D4B\u8BD5",
        responsibility: "\u529F\u80FD\u56DE\u5F52\u3001\u8FB9\u754C\u7528\u4F8B\u6821\u9A8C\u4E0E\u8D28\u91CF\u9A8C\u6536",
        order: 2,
        bindingMode: "virtual-worker",
        boundBotName: null,
        repos: []
      }
    ]
  };
}
function createStarterWorkspaceConfig() {
  const starter = createTeamFromTemplate("software-dev", "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8", "team-software-dev");
  return {
    version: 2,
    activeTeamId: starter.id,
    teams: [starter]
  };
}
function getActiveTeam(config) {
  if (!config || !Array.isArray(config.teams) || config.teams.length === 0) return null;
  return config.teams.find((t) => t.id === config.activeTeamId) ?? config.teams[0];
}
var MAX_GIT_SUMMARY_BYTES = 30 * 1024;
var MAX_SNAPSHOT_BYTES = 30 * 1024;
var MAX_DIFF_LINES = 2e3;
var MAX_DIFF_BYTES = 128 * 1024;
var TEAM_RPC_METHODS = [
  "team.connect",
  "team.disconnect",
  "team.getConfig",
  "team.saveConfig",
  "team.scanRepos",
  "team.offerCreateBot",
  "team.openWorkspace",
  "team.openChat",
  "demands.snapshot",
  "demands.getDetail",
  "demands.create",
  "demands.updateStatus",
  "demands.dismissDemo",
  "git.readFileDiff",
  "needsYou.respond",
  "needsYou.approve",
  "needsYou.reject",
  "editor.openFile"
];

// src/worker/dashboard/server.ts
var READ_ONLY_TEAM_RPCS = /* @__PURE__ */ new Set([
  "team.connect",
  "team.disconnect",
  "team.getConfig",
  "team.scanRepos",
  "demands.snapshot",
  "demands.getDetail",
  "git.readFileDiff"
]);
var MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png" };
var STATIC_FILES = /* @__PURE__ */ new Set(["dashboard.html", "app.js", "app.css", "icon.svg", "layout-worker.js"]);
var CHUNK_FILE = /^chunks\/[A-Za-z0-9_-]{1,80}\.js$/;
var MAX_BODY = 128 * 1024;
var MAX_DRAIN = 4 * 1024 * 1024;
var MAX_CLIENTS = 8;
var brotli = promisify(brotliCompress);
var DashboardServer = class {
  constructor(deps) {
    this.deps = deps;
  }
  server = null;
  clients = /* @__PURE__ */ new Map();
  clientSeq = 0;
  unsubscribe = null;
  unsubscribeOutput = null;
  boundPort = null;
  get url() {
    return this.boundPort ? `http://127.0.0.1:${this.boundPort}/#token=${this.deps.token}` : null;
  }
  broadcastTeam(event, payload) {
    if (!this.clients.size) return;
    const frame = `event: ${event}
data: ${JSON.stringify(payload)}

`;
    for (const client of this.clients.keys()) client.write(frame);
  }
  async start() {
    for (let attempt = 0; attempt < 10; attempt++) {
      const port = this.deps.port + attempt;
      try {
        await this.listen(port);
        this.boundPort = port;
        this.unsubscribe = this.deps.subscribe((delta) => this.broadcast("delta", delta));
        this.unsubscribeOutput = this.deps.subscribeOutput?.((agentId) => this.broadcast("output", { agentId })) ?? null;
        this.deps.log(`dashboard listening on 127.0.0.1:${port}`);
        return;
      } catch (error) {
        if (error.code !== "EADDRINUSE") throw error;
      }
    }
    throw new Error(`No free port from ${this.deps.port} to ${this.deps.port + 9}.`);
  }
  async stop() {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.unsubscribeOutput?.();
    this.unsubscribeOutput = null;
    for (const [client, clientId] of this.clients) {
      this.deps.onTeamClientDisconnect?.(clientId);
      client.end();
    }
    this.clients.clear();
    await new Promise((resolve7) => this.server ? this.server.close(() => resolve7()) : resolve7());
    this.server = null;
    this.boundPort = null;
  }
  listen(port) {
    return new Promise((resolve7, reject) => {
      const server = createServer((req, res) => void this.route(req, res, port));
      server.once("error", reject);
      server.listen(port, "127.0.0.1", () => {
        server.off("error", reject);
        this.server = server;
        resolve7();
      });
    });
  }
  async route(req, res, port) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cache-Control", "no-store");
    if (!hostAllowed(req.headers.host, port)) return send(res, 421, "Wrong host");
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    try {
      if (url.pathname.startsWith("/api/")) return await this.api(req, res, url, port);
      if (req.method !== "GET") return send(res, 405, "Method not allowed");
      return await this.serveStatic(res, url.pathname, acceptsBrotli(req.headers["accept-encoding"]));
    } catch (error) {
      this.deps.log(`dashboard error: ${error.message}`);
      if (!res.headersSent) send(res, 500, "Internal error");
    }
  }
  async api(req, res, url, port) {
    const auth = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    if (!tokensMatch(this.deps.token, auth)) return sendJson(res, 401, { ok: false, error: { code: "unauthorized", message: "Missing or wrong token." } });
    if (url.pathname === "/api/snapshot" && req.method === "GET") return sendJson(res, 200, this.deps.snapshot());
    if (url.pathname === "/api/events" && req.method === "GET") return this.openStream(req, res);
    if (url.pathname === "/api/command" && req.method === "POST") {
      const origin = req.headers.origin;
      if (origin && origin !== `http://127.0.0.1:${port}` && origin !== `http://localhost:${port}`) return sendJson(res, 403, { ok: false, error: { code: "forbidden", message: "Cross-origin request refused." } });
      if (!(req.headers["content-type"] ?? "").startsWith("application/json")) return sendJson(res, 415, { ok: false, error: { code: "unsupported_media", message: "Send JSON." } });
      let body;
      try {
        body = await readBody(req);
      } catch {
        return sendJson(res, 413, { ok: false, error: { code: "too_large", message: "Request body too large." } });
      }
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        return sendJson(res, 400, { ok: false, error: { code: "invalid_params", message: "Body is not JSON." } });
      }
      const controls = this.deps.allowControls();
      const result = await this.deps.command(parsed, (kind) => kind !== "dashboard.enable" && kind !== "dashboard.controls" && (controls || READ_ONLY_COMMANDS.has(kind)));
      return sendJson(res, 200, result);
    }
    if (url.pathname.startsWith("/api/team/") && req.method === "POST" && this.deps.teamRpc) {
      const method = url.pathname.slice("/api/team/".length);
      if (!TEAM_RPC_METHODS.includes(method)) {
        return sendJson(res, 404, { ok: false, error: { code: "not_found", message: "Unknown team RPC." } });
      }
      const origin = req.headers.origin;
      if (origin && origin !== `http://127.0.0.1:${port}` && origin !== `http://localhost:${port}`) {
        return sendJson(res, 403, { ok: false, error: { code: "forbidden", message: "Cross-origin request refused." } });
      }
      if (!(req.headers["content-type"] ?? "").startsWith("application/json")) {
        return sendJson(res, 415, { ok: false, error: { code: "unsupported_media", message: "Send JSON." } });
      }
      const controls = this.deps.allowControls();
      if (!controls && !READ_ONLY_TEAM_RPCS.has(method)) {
        return sendJson(res, 403, { ok: false, error: { code: "not_permitted", message: "This view may not run write team RPCs." } });
      }
      let body;
      try {
        body = await readBody(req);
      } catch {
        return sendJson(res, 413, { ok: false, error: { code: "too_large", message: "Request body too large." } });
      }
      let parsed = {};
      if (body.trim()) {
        try {
          parsed = JSON.parse(body);
        } catch {
          return sendJson(res, 400, { ok: false, error: { code: "invalid_params", message: "Body is not JSON." } });
        }
      }
      const rpcInput = method === "team.scanRepos" ? {} : parsed;
      const result = await this.deps.teamRpc(method, rpcInput, { transport: "http" });
      return sendJson(res, 200, result);
    }
    return sendJson(res, 404, { ok: false, error: { code: "not_found", message: "No such endpoint." } });
  }
  openStream(req, res) {
    if (this.clients.size >= MAX_CLIENTS) return sendJson(res, 429, { ok: false, error: { code: "too_many_clients", message: "Too many dashboards open." } });
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
    res.write(`event: hello
data: {}

`);
    const clientId = `dashboard-${++this.clientSeq}`;
    this.clients.set(res, clientId);
    this.deps.onTeamClientConnect?.(clientId);
    const heartbeat = setInterval(() => res.write(`: ping

`), 15e3);
    req.on("close", () => {
      clearInterval(heartbeat);
      if (this.clients.delete(res)) {
        this.deps.onTeamClientDisconnect?.(clientId);
      }
    });
  }
  broadcast(event, data) {
    if (!this.clients.size) return;
    const payload = `event: ${event}
data: ${JSON.stringify(data)}

`;
    for (const client of this.clients.keys()) client.write(payload);
  }
  brotliCache = /* @__PURE__ */ new Map();
  /** Brotli copy of a text file, made on first request and reused until the file changes. */
  async compressed(file) {
    if (!/\.(js|css|html|svg)$/.test(file)) return null;
    const mtime = (await stat5(file)).mtimeMs;
    const hit = this.brotliCache.get(file);
    if (hit && hit.mtime === mtime) return hit.data;
    const data = readFile5(file).then((raw) => brotli(raw, { params: { [constants3.BROTLI_PARAM_QUALITY]: 9, [constants3.BROTLI_PARAM_SIZE_HINT]: raw.length } }));
    this.brotliCache.set(file, { mtime, data });
    data.catch(() => this.brotliCache.delete(file));
    return data;
  }
  async serveStatic(res, pathname, brotli2) {
    const name = pathname === "/" ? "dashboard.html" : pathname.replace(/^\/+/, "");
    if (!STATIC_FILES.has(name) && !CHUNK_FILE.test(name)) return send(res, 404, "Not found");
    const root = resolve2(this.deps.uiDir);
    const file = resolve2(root, name);
    if (!file.startsWith(root + sep2)) return send(res, 404, "Not found");
    let data;
    let encoded = false;
    try {
      const compressed = brotli2 ? await this.compressed(file) : null;
      if (compressed) {
        data = compressed;
        encoded = true;
      } else data = await readFile5(file);
    } catch {
      return send(res, 404, "Not found");
    }
    res.writeHead(200, {
      ...encoded ? { "Content-Encoding": "br" } : {},
      Vary: "Accept-Encoding",
      "Content-Type": MIME[extname(name)] ?? "application/octet-stream",
      "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      "X-Frame-Options": "DENY",
      // Hashed chunks never change; everything else is re-checked so a rebuild shows up on reload.
      "Cache-Control": CHUNK_FILE.test(name) ? "public, max-age=31536000, immutable" : "no-cache"
    });
    res.end(data);
  }
};
function acceptsBrotli(header) {
  const value = Array.isArray(header) ? header.join(",") : header ?? "";
  return value.split(",").some((part) => {
    const [name, ...params] = part.trim().split(";");
    if (name.trim().toLowerCase() !== "br") return false;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    return !q || Number(q.slice(2)) > 0;
  });
}
function send(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}
function sendJson(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
}
function readBody(req) {
  return new Promise((resolve7, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_DRAIN) req.destroy();
      else if (size <= MAX_BODY) chunks.push(chunk);
    });
    req.on("end", () => size > MAX_BODY ? reject(new Error("Body too large")) : resolve7(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// src/worker/state/history-recorder.ts
var HistoryRecorder = class {
  constructor(store, persistence, log) {
    this.store = store;
    this.persistence = persistence;
    this.log = log;
  }
  savedVersion = /* @__PURE__ */ new Map();
  async saveChangedRuns() {
    const state = this.store.read();
    for (const run of Object.values(state.runs)) {
      const tasks = Object.values(state.tasks).filter((task) => task.runId === run.id);
      if (!tasks.length) continue;
      const agents = Object.values(state.agents).filter((agent) => agent.runId === run.id);
      const fingerprint = `${run.version}|${run.state}|${tasks.map((t) => t.version).join(",")}|${agents.map((a) => a.version).join(",")}`;
      if (this.savedVersion.get(run.id) === fingerprint) continue;
      const ids = /* @__PURE__ */ new Set([run.id, ...tasks.map((t) => t.id), ...agents.map((a) => a.id)]);
      const record = {
        version: 1,
        savedAt: Date.now(),
        run,
        tasks,
        agents,
        messages: state.messages.filter((message) => message.runId === run.id),
        events: this.store.events().filter((event) => event.runId === run.id || ids.has(event.entityId))
      };
      try {
        await this.persistence.saveRun(record);
        this.savedVersion.set(run.id, fingerprint);
      } catch (error) {
        this.log(`history save failed for ${run.id}: ${error.message}`);
      }
    }
  }
};

// src/worker/git/repo-root.ts
import { readFile as readFile6, stat as stat6 } from "node:fs/promises";
import { join as join9 } from "node:path";
var cache = /* @__PURE__ */ new Map();
async function repoRootOf(worktreePath) {
  if (cache.has(worktreePath)) return cache.get(worktreePath);
  let root = null;
  try {
    const dotGit = join9(worktreePath, ".git");
    const info = await stat6(dotGit);
    if (info.isDirectory()) root = worktreePath;
    else {
      const text = await readFile6(dotGit, "utf8");
      const gitdir = /^gitdir:\s*(.+)$/m.exec(text)?.[1]?.trim();
      const marker = gitdir ? gitdir.lastIndexOf("/.git/") : -1;
      if (gitdir && marker > 0) root = gitdir.slice(0, marker);
    }
  } catch {
    root = null;
  }
  cache.set(worktreePath, root);
  if (cache.size > 2e3) cache.delete(cache.keys().next().value);
  return root;
}

// src/worker/state/persistence.ts
import { mkdir as mkdir3, readdir as readdir5, readFile as readFile7, rename, rm, stat as stat7, writeFile as writeFile3 } from "node:fs/promises";
import { homedir as homedir6, platform as platform3 } from "node:os";
import { join as join10 } from "node:path";
var MAX_RUNS2 = 60;
var MAX_RUN_EVENTS = 2e3;
var SNAPSHOT_FILE = "snapshot.json";
var PRUNE_EVERY = 10;
function stateDir() {
  const home = homedir6();
  if (platform3() === "darwin") return join10(home, "Library/Application Support/orca-agent-flow");
  if (platform3() === "win32") return join10(process.env.APPDATA ?? join10(home, "AppData/Roaming"), "orca-agent-flow");
  return join10(process.env.XDG_STATE_HOME ?? join10(home, ".local/state"), "orca-agent-flow");
}
var Persistence = class {
  constructor(dir = stateDir()) {
    this.dir = dir;
    this.historyDir = join10(dir, "history");
  }
  historyDir;
  savesSincePrune = 0;
  async init() {
    await mkdir3(this.historyDir, { recursive: true, mode: 448 });
  }
  async loadSnapshot() {
    try {
      const parsed = JSON.parse(await readFile7(join10(this.dir, SNAPSHOT_FILE), "utf8"));
      return parsed?.state && typeof parsed.state.seq === "number" ? parsed : null;
    } catch {
      return null;
    }
  }
  async saveSnapshot(snapshot) {
    await atomicWrite(join10(this.dir, SNAPSHOT_FILE), JSON.stringify(snapshot));
  }
  async saveRun(record) {
    const trimmed = { ...record, events: record.events.slice(-MAX_RUN_EVENTS) };
    await atomicWrite(join10(this.historyDir, `${safeName(record.run.id)}.json`), JSON.stringify(trimmed));
    if (this.savesSincePrune++ % PRUNE_EVERY === 0) await this.prune();
  }
  async listRuns() {
    const out = [];
    for (const name of await this.files()) {
      try {
        const record = JSON.parse(await readFile7(join10(this.historyDir, name), "utf8"));
        const { id, objective, state, startedAt, endedAt, taskCount } = record.run;
        out.push({ id, objective, state, startedAt, endedAt, taskCount, savedAt: record.savedAt });
      } catch {
      }
    }
    return out.sort((a, b) => (b.startedAt ?? b.savedAt) - (a.startedAt ?? a.savedAt)).slice(0, MAX_RUNS2);
  }
  async loadRun(runId) {
    try {
      return JSON.parse(await readFile7(join10(this.historyDir, `${safeName(runId)}.json`), "utf8"));
    } catch {
      return null;
    }
  }
  async files() {
    try {
      return (await readdir5(this.historyDir)).filter((name) => name.endsWith(".json"));
    } catch {
      return [];
    }
  }
  async prune() {
    const names = await this.files();
    if (names.length <= MAX_RUNS2) return;
    const withTimes = await Promise.all(names.map(async (name) => ({ name, mtime: (await stat7(join10(this.historyDir, name))).mtimeMs })));
    withTimes.sort((a, b) => a.mtime - b.mtime);
    for (const { name } of withTimes.slice(0, names.length - MAX_RUNS2)) await rm(join10(this.historyDir, name), { force: true });
  }
};
function safeName(id) {
  return id.replace(/[^A-Za-z0-9_.-]/g, "_").slice(0, 120);
}
async function atomicWrite(path, data) {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile3(tmp, data, { mode: 384 });
  await rename(tmp, path);
}

// src/shared/events.ts
var MAX_MESSAGES = 300;
var MAX_TOOL_CALLS = 300;
var MAX_TIMELINE = 1e3;
function applyPatch(state, patch) {
  switch (patch.entity) {
    case "agent":
      setOrDelete(state.agents, patch.id, patch.value);
      break;
    case "task":
      setOrDelete(state.tasks, patch.id, patch.value);
      break;
    case "run":
      setOrDelete(state.runs, patch.id, patch.value);
      break;
    case "gate":
      setOrDelete(state.gates, patch.id, patch.value);
      break;
    case "worktree":
      setOrDelete(state.worktrees, patch.id, patch.value);
      break;
    case "account":
      setOrDelete(state.accounts, patch.id, patch.value);
      break;
    case "project":
      state.projects ??= {};
      setOrDelete(state.projects, patch.id, patch.value);
      break;
    case "message": {
      const index = state.messages.findIndex((message) => message.id === patch.id);
      if (index >= 0) state.messages[index] = patch.value;
      else state.messages.push(patch.value);
      if (state.messages.length > MAX_MESSAGES) state.messages.splice(0, state.messages.length - MAX_MESSAGES);
      break;
    }
    case "toolCall": {
      const index = state.toolCalls.findIndex((call) => call.id === patch.id);
      if (index >= 0) state.toolCalls[index] = patch.value;
      else state.toolCalls.push(patch.value);
      if (state.toolCalls.length > MAX_TOOL_CALLS) state.toolCalls.splice(0, state.toolCalls.length - MAX_TOOL_CALLS);
      break;
    }
    case "capabilities":
      state.capabilities = patch.value;
      break;
    case "labels":
      state.labels = patch.value;
      break;
  }
}
function setOrDelete(map, id, value) {
  if (value === null) delete map[id];
  else map[id] = value;
}

// src/worker/state/store.ts
var DEDUPE_LIMIT = 5e3;
var STATE_KEYS = /* @__PURE__ */ new Set(["state", "live", "outcome", "stateSince", "endedAt"]);
var FlowStore = class {
  constructor(flushMs = 250) {
    this.flushMs = flushMs;
  }
  state = emptyState();
  timeline = [];
  pendingPatches = /* @__PURE__ */ new Map();
  pendingEvents = [];
  pendingFromSeq = 0;
  listeners = /* @__PURE__ */ new Set();
  seenEventIds = /* @__PURE__ */ new Set();
  /** observedAt of the last accepted state per agent, so an older poll never overwrites a newer event. */
  agentObservedAt = /* @__PURE__ */ new Map();
  flushTimer = null;
  eventCounter = 0;
  get seq() {
    return this.state.seq;
  }
  read() {
    return this.state;
  }
  snapshot() {
    this.flushNow();
    return { state: structuredClone(this.state), events: this.timeline.slice(-MAX_TIMELINE) };
  }
  events() {
    return this.timeline;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  /** Restores a persisted snapshot; live adapters re-confirm everything afterwards. */
  restore(snapshot) {
    const restored = snapshot.state;
    for (const agent of Object.values(restored.agents)) {
      agent.live = false;
      if (agent.state === "working" || agent.state === "blocked" || agent.state === "waiting") agent.state = "unknown";
    }
    this.state = { ...restored, projects: restored.projects ?? {}, labels: { ...EMPTY_LABELS, ...restored.labels }, seq: Math.max(restored.seq, this.state.seq) + 1 };
    this.timeline = snapshot.events.slice(-MAX_TIMELINE);
    for (const event of this.timeline) this.seenEventIds.add(event.id);
    this.emitReset();
  }
  /** Merges an agent observation. `observedAt` orders competing sources. */
  upsertAgent(id, observedAt, partial, create) {
    const existing = this.state.agents[id];
    const base = existing ?? create();
    const next = { ...base };
    const touchesState = Object.keys(partial).some((key) => STATE_KEYS.has(key) && partial[key] !== void 0);
    const lastObserved = this.agentObservedAt.get(id) ?? 0;
    const stale = touchesState && observedAt < lastObserved;
    for (const [key, value] of Object.entries(partial)) {
      if (value === void 0 || key === "evidence") continue;
      if (stale && STATE_KEYS.has(key)) continue;
      next[key] = value;
    }
    if (partial.evidence) next.evidence = [.../* @__PURE__ */ new Set([...base.evidence ?? [], ...partial.evidence])];
    next.lastSeenAt = Math.max(base.lastSeenAt ?? 0, observedAt);
    if (touchesState && !stale) this.agentObservedAt.set(id, observedAt);
    if (existing && sameRecord(existing, next)) return existing;
    next.version = (base.version ?? 0) + 1;
    this.patch({ entity: "agent", id, value: next });
    return next;
  }
  upsertTask(task) {
    const existing = this.state.tasks[task.id];
    if (existing && sameRecord(existing, { ...task, version: existing.version })) return existing;
    const next = { ...task, version: (existing?.version ?? 0) + 1 };
    this.patch({ entity: "task", id: task.id, value: next });
    return next;
  }
  /** Generic upsert for records compared by content. */
  put(patch) {
    const current = this.currentValue(patch);
    if (current !== void 0 && patch.value !== null && sameRecord(current, patch.value)) return;
    if (current === void 0 && patch.value === null) return;
    this.patch(patch);
  }
  removeAgent(id) {
    if (!this.state.agents[id]) return;
    this.agentObservedAt.delete(id);
    this.patch({ entity: "agent", id, value: null });
  }
  emit(input) {
    const id = input.id ?? `${input.kind}:${input.entityId}:${input.ts}:${++this.eventCounter}`;
    if (this.seenEventIds.has(id)) return null;
    this.seenEventIds.add(id);
    if (this.seenEventIds.size > DEDUPE_LIMIT) {
      const first = this.seenEventIds.values().next().value;
      if (first !== void 0) this.seenEventIds.delete(first);
    }
    const event = { ...input, id, seq: this.bumpSeq() };
    this.timeline.push(event);
    if (this.timeline.length > MAX_TIMELINE * 2) this.timeline.splice(0, this.timeline.length - MAX_TIMELINE);
    this.pendingEvents.push(event);
    this.scheduleFlush();
    return event;
  }
  hasEvent(kind, entityId) {
    return this.timeline.some((event) => event.kind === kind && event.entityId === entityId);
  }
  flushNow() {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.pendingPatches.size === 0 && this.pendingEvents.length === 0) return;
    const delta = {
      fromSeq: this.pendingFromSeq,
      toSeq: this.state.seq,
      patches: [...this.pendingPatches.values()],
      events: this.pendingEvents
    };
    this.pendingPatches = /* @__PURE__ */ new Map();
    this.pendingEvents = [];
    this.pendingFromSeq = this.state.seq;
    for (const listener of this.listeners) {
      try {
        listener(delta);
      } catch {
      }
    }
  }
  dispose() {
    if (this.flushTimer) clearTimeout(this.flushTimer);
    this.listeners.clear();
  }
  patch(patch) {
    applyPatch(this.state, patch);
    this.bumpSeq();
    this.pendingPatches.set(`${patch.entity}:${patch.id}`, patch);
    this.scheduleFlush();
  }
  bumpSeq() {
    if (this.pendingPatches.size === 0 && this.pendingEvents.length === 0 && !this.flushTimer) this.pendingFromSeq = this.state.seq;
    this.state.seq += 1;
    this.state.generatedAt = Date.now();
    return this.state.seq;
  }
  scheduleFlush() {
    if (this.flushTimer) return;
    this.flushTimer = setTimeout(() => {
      this.flushTimer = null;
      this.flushNow();
    }, this.flushMs);
  }
  /** Tells every client to re-snapshot (fromSeq that can never match). */
  emitReset() {
    const delta = { fromSeq: -1, toSeq: this.state.seq, patches: [], events: [] };
    this.pendingFromSeq = this.state.seq;
    for (const listener of this.listeners) listener(delta);
  }
  currentValue(patch) {
    switch (patch.entity) {
      case "agent":
        return this.state.agents[patch.id];
      case "task":
        return this.state.tasks[patch.id];
      case "run":
        return this.state.runs[patch.id];
      case "gate":
        return this.state.gates[patch.id];
      case "worktree":
        return this.state.worktrees[patch.id];
      case "account":
        return this.state.accounts[patch.id];
      case "project":
        return this.state.projects?.[patch.id];
      case "message":
        return this.state.messages.find((message) => message.id === patch.id);
      case "toolCall":
        return this.state.toolCalls.find((call) => call.id === patch.id);
      case "capabilities":
        return this.state.capabilities;
      case "labels":
        return this.state.labels;
    }
  }
};
function sameRecord(a, b) {
  const strip = (value) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const { version: _version, lastSeenAt: _lastSeen, ...rest } = value;
      return rest;
    }
    return value;
  };
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}

// src/worker/state/viewers.ts
var VIEWER_IDLE_MS = 75e3;
var ViewerTracker = class {
  constructor(now, idleAfterMs = VIEWER_IDLE_MS) {
    this.now = now;
    this.idleAfterMs = idleAfterMs;
  }
  lastSeen = Number.NEGATIVE_INFINITY;
  /** Records activity. Returns true when this ends an idle stretch (time to refresh right away). */
  touch() {
    const wasIdle = this.idle;
    this.lastSeen = this.now();
    return wasIdle;
  }
  get idle() {
    return this.now() - this.lastSeen > this.idleAfterMs;
  }
  /** The fast interval while watched, the slow one otherwise. */
  pace(watchedMs, idleMs) {
    return this.idle ? idleMs : watchedMs;
  }
};

// src/worker/commands/output-watcher.ts
import { watch } from "node:fs";
var nodeWatch = (path, onChange) => watch(path, { persistent: false }, onChange);
var OutputWatcher = class {
  constructor(options = {}) {
    this.options = options;
  }
  watches = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  /** Agents without a transcript file (terminal output): when a view last read them. */
  interested = /* @__PURE__ */ new Map();
  get now() {
    return this.options.now ?? Date.now;
  }
  /** A view read this agent's transcript. Returns true when changes will be pushed. */
  track(agentId, path) {
    const now = this.now();
    this.sweep(now);
    const existing = this.watches.get(agentId);
    if (existing && existing.path === path) {
      existing.lastRead = now;
      return true;
    }
    if (existing) this.untrack(agentId);
    const max = this.options.max ?? 8;
    while (this.watches.size >= max) {
      const oldest = [...this.watches.entries()].sort((a, b) => a[1].lastRead - b[1].lastRead)[0];
      this.untrack(oldest[0]);
    }
    let watcher;
    try {
      watcher = (this.options.watchFile ?? nodeWatch)(path, () => this.changed(agentId));
    } catch {
      return false;
    }
    watcher.on?.("error", () => this.untrack(agentId));
    this.watches.set(agentId, { path, watcher, lastRead: now, timer: null });
    return true;
  }
  /** A view read output that has no file to watch (a terminal); events can still announce changes. */
  noteInterest(agentId) {
    const entry = this.interested.get(agentId);
    if (entry) entry.lastRead = this.now();
    else this.interested.set(agentId, { lastRead: this.now(), timer: null });
    if (this.interested.size > (this.options.max ?? 8) * 4) {
      const oldest = [...this.interested.entries()].sort((a, b) => a[1].lastRead - b[1].lastRead)[0];
      this.dropInterest(oldest[0]);
    }
  }
  /** Something happened to this agent (status change, tool call): tell views showing it. */
  poke(agentId) {
    const entry = this.interested.get(agentId);
    if (!entry) return;
    if (this.now() - entry.lastRead > (this.options.idleMs ?? 6e4)) {
      this.dropInterest(agentId);
      return;
    }
    if (entry.timer) return;
    entry.timer = setTimeout(() => {
      entry.timer = null;
      if (!this.interested.has(agentId)) return;
      for (const listener of this.listeners) listener(agentId);
    }, this.options.debounceMs ?? 250);
  }
  dropInterest(agentId) {
    const entry = this.interested.get(agentId);
    if (entry?.timer) clearTimeout(entry.timer);
    this.interested.delete(agentId);
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  get size() {
    return this.watches.size;
  }
  dispose() {
    for (const id of [...this.watches.keys()]) this.untrack(id);
    for (const id of [...this.interested.keys()]) this.dropInterest(id);
    this.listeners.clear();
  }
  changed(agentId) {
    const entry = this.watches.get(agentId);
    if (!entry) return;
    if (this.now() - entry.lastRead > (this.options.idleMs ?? 6e4)) {
      this.untrack(agentId);
      return;
    }
    if (entry.timer) return;
    entry.timer = setTimeout(() => {
      entry.timer = null;
      if (!this.watches.has(agentId)) return;
      for (const listener of this.listeners) listener(agentId);
    }, this.options.debounceMs ?? 250);
  }
  sweep(now) {
    const idleMs = this.options.idleMs ?? 6e4;
    for (const [id, entry] of this.watches) if (now - entry.lastRead > idleMs) this.untrack(id);
  }
  untrack(agentId) {
    const entry = this.watches.get(agentId);
    if (!entry) return;
    if (entry.timer) clearTimeout(entry.timer);
    try {
      entry.watcher.close();
    } catch {
    }
    this.watches.delete(agentId);
  }
};

// src/worker/state/star-prompt.ts
import { mkdir as mkdir4, readFile as readFile8, rename as rename2, writeFile as writeFile4 } from "node:fs/promises";
import { join as join11 } from "node:path";
var STAR_REPO_URL = "https://github.com/SokpisethNhoeun/agent-flow";
var DAY_MS = 24 * 60 * 60 * 1e3;
var MIN_DAYS_USED = 3;
var MIN_AGE_MS = 3 * DAY_MS;
var SNOOZE_MS = 30 * DAY_MS;
var freshStarState = (now) => ({ firstSeen: now, days: [], snoozeUntil: 0, done: false });
function dayOf(now) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function recordVisit(state, now) {
  const day = dayOf(now);
  return state.days.includes(day) ? state : { ...state, days: [...state.days, day].slice(-10) };
}
function shouldAsk(state, now) {
  return !state.done && now >= state.snoozeUntil && state.days.length >= MIN_DAYS_USED && now - state.firstSeen >= MIN_AGE_MS;
}
function applyAnswer(state, answer, now) {
  return answer === "later" ? { ...state, snoozeUntil: now + SNOOZE_MS } : { ...state, done: true };
}
var StarPromptStore = class {
  constructor(dir, now = Date.now) {
    this.dir = dir;
    this.now = now;
    this.file = join11(dir, "star-prompt.json");
  }
  state = null;
  file;
  /** Records today's visit and says whether to show the prompt now. */
  async visit() {
    const state = recordVisit(await this.load(), this.now());
    await this.save(state);
    return { show: shouldAsk(state, this.now()), url: STAR_REPO_URL };
  }
  async answer(answer) {
    await this.save(applyAnswer(await this.load(), answer, this.now()));
  }
  async load() {
    if (this.state) return this.state;
    try {
      const raw = JSON.parse(await readFile8(this.file, "utf8"));
      this.state = {
        firstSeen: typeof raw.firstSeen === "number" ? raw.firstSeen : this.now(),
        days: Array.isArray(raw.days) ? raw.days.filter((d) => typeof d === "string").slice(-10) : [],
        snoozeUntil: typeof raw.snoozeUntil === "number" ? raw.snoozeUntil : 0,
        done: raw.done === true
      };
    } catch {
      this.state = freshStarState(this.now());
    }
    return this.state;
  }
  async save(state) {
    if (JSON.stringify(state) === JSON.stringify(this.state) && this.state) return;
    this.state = state;
    await mkdir4(this.dir, { recursive: true, mode: 448 });
    const tmp = `${this.file}.${process.pid}.tmp`;
    await writeFile4(tmp, JSON.stringify(state), { mode: 384 });
    await rename2(tmp, this.file);
  }
};

// src/worker/team/index.ts
import { fileURLToPath } from "node:url";
import { dirname as dirname5, resolve as resolve6, sep as sep5 } from "node:path";

// src/worker/team/demand-aggregator.ts
import { createHash as createHash3 } from "node:crypto";
import { readdirSync, statSync, watch as watch2 } from "node:fs";
import { readdir as readdir7, readFile as readFile10, stat as stat9 } from "node:fs/promises";
import { basename as basename2, join as join13 } from "node:path";

// src/worker/team/exec-limiter.ts
import { execFile as execFile3 } from "node:child_process";
var DEFAULT_MAX_BUFFER = 2 * 1024 * 1024;
var ExecLimiter = class {
  constructor(maxConcurrent = 2, defaultTimeoutMs = 5e3) {
    this.maxConcurrent = maxConcurrent;
    this.defaultTimeoutMs = defaultTimeoutMs;
    if (maxConcurrent < 1) throw new Error("maxConcurrent must be >= 1");
  }
  active = 0;
  peak = 0;
  queue = [];
  get activeCount() {
    return this.active;
  }
  get peakConcurrent() {
    return this.peak;
  }
  get pendingCount() {
    return this.queue.length;
  }
  exec(file, args, options = {}) {
    if (options.signal?.aborted) {
      return Promise.resolve({ stdout: "", stderr: "", exitCode: -1, aborted: true, error: "Aborted" });
    }
    return new Promise((resolve7) => {
      const execute = () => {
        if (options.signal?.aborted) {
          resolve7({ stdout: "", stderr: "", exitCode: -1, aborted: true, error: "Aborted" });
          this.pump();
          return;
        }
        this.active++;
        if (this.active > this.peak) this.peak = this.active;
        void runExecFile(file, args, {
          ...options,
          timeoutMs: options.timeoutMs ?? this.defaultTimeoutMs
        }).then((result) => {
          this.active--;
          this.pump();
          resolve7(result);
        });
      };
      if (this.active < this.maxConcurrent) {
        execute();
        return;
      }
      const task = {
        run: execute,
        cancel: () => resolve7({ stdout: "", stderr: "", exitCode: -1, aborted: true, error: "Aborted while queued" }),
        signal: options.signal
      };
      if (options.signal) {
        const onAbort = () => {
          const idx = this.queue.indexOf(task);
          if (idx !== -1) {
            this.queue.splice(idx, 1);
            task.cancel();
          }
        };
        task.onAbort = onAbort;
        options.signal.addEventListener("abort", onAbort, { once: true });
      }
      this.queue.push(task);
    });
  }
  pump() {
    while (this.active < this.maxConcurrent && this.queue.length > 0) {
      const next = this.queue.shift();
      if (next.signal && next.onAbort) next.signal.removeEventListener("abort", next.onAbort);
      next.run();
    }
  }
};
function runExecFile(file, args, options) {
  return new Promise((resolve7) => {
    const timeoutMs = options.timeoutMs ?? 5e3;
    const maxBuffer = options.maxBuffer ?? DEFAULT_MAX_BUFFER;
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve7(result);
    };
    try {
      execFile3(
        file,
        [...args],
        {
          cwd: options.cwd,
          timeout: timeoutMs,
          maxBuffer,
          signal: options.signal,
          env: options.env,
          windowsHide: true,
          encoding: "utf8"
        },
        (error, stdout, stderr) => {
          const out = typeof stdout === "string" ? stdout : String(stdout ?? "");
          const errOut = typeof stderr === "string" ? stderr : String(stderr ?? "");
          if (!error) {
            finish({ stdout: out, stderr: errOut, exitCode: 0 });
            return;
          }
          const err = error;
          const aborted = Boolean(options.signal?.aborted || err.name === "AbortError" || err.code === "ABORT_ERR");
          const timedOut = !aborted && Boolean(err.killed && err.signal === "SIGTERM");
          const exitCode = typeof err.code === "number" ? err.code : -1;
          finish({
            stdout: out,
            stderr: errOut,
            exitCode,
            ...timedOut ? { timedOut: true } : {},
            ...aborted ? { aborted: true } : {},
            error: timedOut ? `Timed out after ${timeoutMs}ms` : aborted ? "Aborted" : err.message
          });
        }
      );
    } catch (error) {
      finish({
        stdout: "",
        stderr: "",
        exitCode: -1,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });
}
function parseJsonOutput(stdout) {
  const trimmed = stdout.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
function extractCliErrorMessage(res, fallback = "Orca CLI command failed.") {
  const parsed = parseJsonOutput(res.stdout) ?? parseJsonOutput(res.stderr);
  const jsonMsg = parsed?.error?.message?.trim() || parsed?.message?.trim();
  if (jsonMsg) return jsonMsg;
  const rawStderr = res.stderr.trim();
  if (rawStderr) {
    const lines = rawStderr.split(/\r?\n/).map((l) => l.trim().replace(/^error:\s*[a-z0-9_-]+:\s*/i, "")).filter(Boolean);
    if (lines.length > 0) return lines.join(" \u2014 ");
  }
  const rawStdout = res.stdout.trim();
  if (rawStdout && !rawStdout.startsWith("{")) return rawStdout;
  const errStr = (res.error ?? "").trim();
  if (errStr && !/^Command failed:\s/i.test(errStr)) return errStr;
  return `${fallback} (exit code ${res.exitCode})`;
}

// src/worker/team/team-config.ts
import { randomBytes as randomBytes2 } from "node:crypto";
import { mkdir as mkdir5, readdir as readdir6, readFile as readFile9, rename as rename3, stat as stat8, unlink, writeFile as writeFile5 } from "node:fs/promises";
import { homedir as homedir7 } from "node:os";
import { basename, dirname as dirname2, join as join12, resolve as resolve3 } from "node:path";
var SKIP_DIRS = /* @__PURE__ */ new Set(["node_modules", ".git", "target", "dist", "build"]);
var VALID_SCENARIOS = /* @__PURE__ */ new Set(["software-dev", "stock-trading", "custom"]);
var VALID_BINDING_MODES = /* @__PURE__ */ new Set(["existing-bot", "virtual-worker"]);
var VALID_KINDS = /* @__PURE__ */ new Set(["cto", "dev", "qa", "custom"]);
var BOT_SOUL_SYNC_START = "<!-- orcaworld:squad-start -->";
var BOT_SOUL_SYNC_END = "<!-- orcaworld:squad-end -->";
function resolveBotsRoot(override) {
  const raw = override?.trim() || process.env.ORCA_BOTS_HOME?.trim();
  return resolve3(raw || join12(homedir7(), ".orca", "bots"));
}
function collectTeamBoundRepos(team) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const role of team.roles) {
    for (const r of role.repos) {
      const key = (r.repoPath || r.repoName).trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(r);
    }
  }
  return out;
}
function resolveEffectiveRoleRepos(team, role) {
  if (role.repos.length > 0) return { repos: role.repos, inherited: false };
  const squadRepos = collectTeamBoundRepos(team);
  return { repos: squadRepos, inherited: squadRepos.length > 0 };
}
function resolveTeamHome(override) {
  const raw = override?.trim() || process.env.ORCA_TEAM_HOME?.trim();
  return resolve3(raw || join12(homedir7(), ".orca-team"));
}
async function writeTextAtomic(filePath, content) {
  await mkdir5(dirname2(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${randomBytes2(6).toString("hex")}.tmp`;
  try {
    await writeFile5(tmpPath, content, "utf8");
    await rename3(tmpPath, filePath);
  } catch (error) {
    await unlink(tmpPath).catch(() => void 0);
    throw error;
  }
}
async function writeJsonAtomic(filePath, data) {
  await writeTextAtomic(filePath, JSON.stringify(data, null, 2) + "\n");
}
async function hasGitMarker(dirPath) {
  try {
    const info = await stat8(join12(dirPath, ".git"));
    return info.isDirectory() || info.isFile();
  } catch {
    return false;
  }
}
async function scanWorkspacePath(workspacePath, workspaceName) {
  const normPath = resolve3(workspacePath);
  let info;
  try {
    info = await stat8(normPath);
  } catch {
    return null;
  }
  if (!info.isDirectory()) return null;
  const wsName = workspaceName?.trim() || basename(normPath);
  if (await hasGitMarker(normPath)) {
    const repo = {
      workspaceName: wsName,
      workspacePath: normPath,
      repoName: wsName,
      repoPath: normPath,
      isGit: true
    };
    return {
      workspaceName: wsName,
      workspacePath: normPath,
      kind: "repo",
      isGit: true,
      repos: [repo]
    };
  }
  const childRepos = [];
  try {
    const entries = await readdir6(normPath, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
      const childPath = join12(normPath, entry.name);
      if (await hasGitMarker(childPath)) {
        childRepos.push({
          workspaceName: wsName,
          workspacePath: normPath,
          repoName: entry.name,
          repoPath: childPath,
          isGit: true
        });
      }
    }
  } catch {
  }
  if (childRepos.length > 0) {
    return {
      workspaceName: wsName,
      workspacePath: normPath,
      kind: "folder",
      isGit: true,
      repos: childRepos
    };
  }
  return {
    workspaceName: wsName,
    workspacePath: normPath,
    kind: "folder",
    isGit: false,
    repos: [
      {
        workspaceName: wsName,
        workspacePath: normPath,
        repoName: wsName,
        repoPath: normPath,
        isGit: false
      }
    ]
  };
}
var TeamConfigMgr = class {
  homeOverride;
  botsRootOverride;
  cliPath;
  run;
  log;
  constructor(options = {}) {
    this.homeOverride = options.teamHome;
    this.botsRootOverride = options.botsRoot;
    this.cliPath = options.cliPath ?? null;
    const limiter = options.limiter ?? new ExecLimiter(2, 5e3);
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts));
    this.log = options.log ?? (() => void 0);
  }
  setCliPath(cliPath) {
    this.cliPath = cliPath;
  }
  getTeamHome() {
    return resolveTeamHome(this.homeOverride);
  }
  getConfigPath() {
    return join12(this.getTeamHome(), "team.json");
  }
  async loadConfig() {
    const teamHome = this.getTeamHome();
    const configPath = join12(teamHome, "team.json");
    try {
      const raw = await readFile9(configPath, "utf8");
      const parsed = JSON.parse(raw);
      const isV1 = Boolean(parsed && typeof parsed === "object" && parsed.version === 1);
      const normalized = normalizeWorkspaceConfig(parsed);
      return { config: normalized, exists: true, teamHome, ...isV1 ? { migrated: true } : {} };
    } catch (error) {
      if (error?.code === "ENOENT") {
        return { config: createStarterWorkspaceConfig(), exists: false, teamHome };
      }
      this.log(`team.json read failed: ${error.message}`);
      return { config: createStarterWorkspaceConfig(), exists: false, teamHome };
    }
  }
  async saveConfig(input, options = {}) {
    const normalized = validateAndNormalizeWorkspaceConfig(input);
    await writeJsonAtomic(this.getConfigPath(), normalized);
    let botSync;
    if (options.syncToBots) {
      const effectiveBotsRoot = this.botsRootOverride ?? (this.homeOverride ? void 0 : resolveBotsRoot());
      if (effectiveBotsRoot) {
        botSync = await syncSquadsToBotSouls(normalized, {
          botsRoot: effectiveBotsRoot,
          teamHome: this.getTeamHome(),
          log: this.log
        });
      }
    }
    return { config: normalized, savedAt: Date.now(), ...botSync ? { botSync } : {} };
  }
  async scanRepos(options = {}) {
    const candidates = /* @__PURE__ */ new Map();
    const bots = [];
    if (options.roots) {
      for (const root of options.roots) {
        if (typeof root === "string" && root.trim()) {
          const abs = resolve3(root.trim());
          candidates.set(abs, { path: abs });
        }
      }
    }
    if (this.cliPath) {
      const [repoRes, botRes] = await Promise.all([
        this.run(this.cliPath, ["repo", "list", "--json"], { timeoutMs: 5e3, signal: options.signal }),
        this.run(this.cliPath, ["bot", "list", "--json"], { timeoutMs: 5e3, signal: options.signal })
      ]);
      if (repoRes.exitCode === 0) {
        const parsed = parseJsonOutput(repoRes.stdout);
        const rows = parsed?.result?.repos ?? parsed?.repos ?? [];
        for (const row of rows) {
          if (typeof row?.path === "string" && row.path.trim()) {
            const abs = resolve3(row.path.trim());
            candidates.set(abs, {
              path: abs,
              name: typeof row.displayName === "string" && row.displayName.trim() ? row.displayName.trim() : void 0
            });
          }
        }
      } else if (repoRes.error) {
        this.log(`orca repo list skipped: ${repoRes.error}`);
      }
      if (botRes.exitCode === 0) {
        const parsed = parseJsonOutput(botRes.stdout);
        const rows = parsed?.result?.bots ?? parsed?.bots ?? [];
        for (const row of rows) {
          if (typeof row?.name === "string" && row.name.trim()) {
            bots.push({
              id: typeof row.id === "string" ? row.id : row.name.trim(),
              name: row.name.trim(),
              agent: typeof row.agent === "string" ? row.agent : void 0,
              specialty: typeof row.specialty === "string" ? row.specialty : void 0,
              paused: typeof row.paused === "boolean" ? row.paused : void 0
            });
          }
        }
      } else if (botRes.error) {
        this.log(`orca bot list skipped: ${botRes.error}`);
      }
    }
    const groups = [];
    const repos = [];
    for (const candidate of candidates.values()) {
      const group = await scanWorkspacePath(candidate.path, candidate.name);
      if (group) {
        groups.push(group);
        repos.push(...group.repos);
      }
    }
    groups.sort((a, b) => a.workspaceName.localeCompare(b.workspaceName));
    return { repos, groups, bots, scannedAt: Date.now() };
  }
};
function migrateV1ToV2(raw) {
  const leadBot = typeof raw.leadBot === "string" ? raw.leadBot.trim() : "";
  const mode = raw.mode === "multi-bot" ? "multi-bot" : "single-bot-virtual";
  const rawRoles = Array.isArray(raw.roles) ? raw.roles.filter((r) => Boolean(r && typeof r === "object")) : [];
  const ctoRaw = rawRoles.find((r) => r.kind === "cto");
  const ctoBot = typeof ctoRaw?.boundBotName === "string" ? ctoRaw.boundBotName.trim() : "";
  const ctoRepos = ctoRaw ? normalizeBoundRepos(ctoRaw.repos) : [];
  const dynamicRoles = [];
  let order = 1;
  for (let i = 0; i < rawRoles.length; i++) {
    const r = rawRoles[i];
    if (r === ctoRaw && ctoRepos.length === 0) continue;
    const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : `role-${order}`;
    const name = typeof r.name === "string" && r.name.trim() ? r.name.trim() : id;
    const kind = VALID_KINDS.has(r.kind) ? r.kind : void 0;
    const boundBot = typeof r.boundBotName === "string" ? r.boundBotName.trim() || null : null;
    const bindingMode = mode === "multi-bot" && boundBot ? "existing-bot" : "virtual-worker";
    const defaultResp = kind === "dev" ? "\u529F\u80FD\u5B9E\u73B0\u3001\u4EE3\u7801\u63D0\u4EA4\u4E0E\u5355\u5143\u6D4B\u8BD5" : kind === "qa" ? "\u529F\u80FD\u56DE\u5F52\u3001\u8FB9\u754C\u7528\u4F8B\u6821\u9A8C\u4E0E\u8D28\u91CF\u9A8C\u6536" : kind === "cto" ? "\u67B6\u6784\u8BC4\u5BA1\u4E0E\u5173\u952E\u4ED3\u5E93\u7EDF\u7B79" : "\u534F\u4F5C\u6267\u884C\u4E0E\u9636\u6BB5\u4EA4\u4ED8";
    dynamicRoles.push({
      id,
      name,
      responsibility: defaultResp,
      order: order++,
      bindingMode,
      boundBotName: boundBot,
      repos: normalizeBoundRepos(r.repos),
      ...kind ? { kind } : {}
    });
  }
  const teamId = "team-default";
  return {
    version: 2,
    activeTeamId: teamId,
    teams: [
      {
        id: teamId,
        name: "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
        scenario: "software-dev",
        description: "\u4ECE v1 \u914D\u7F6E\u81EA\u52A8\u8FC1\u79FB\u7684\u56E2\u961F",
        leadRole: {
          name: typeof ctoRaw?.name === "string" && ctoRaw.name.trim() ? ctoRaw.name.trim() : "\u603B\u63A7",
          botName: leadBot || ctoBot,
          responsibility: "\u9700\u6C42\u62C6\u89E3\u3001\u6280\u672F\u65B9\u6848\u628A\u5173\u4E0E\u4EA4\u4ED8\u9A8C\u6536"
        },
        roles: dynamicRoles
      }
    ]
  };
}
function normalizeWorkspaceConfig(raw) {
  if (!raw || typeof raw !== "object") return createStarterWorkspaceConfig();
  const obj = raw;
  if (obj.version === 1 || !("teams" in obj) && Array.isArray(obj.roles)) {
    return migrateV1ToV2(obj);
  }
  const teamsRaw = Array.isArray(obj.teams) ? obj.teams : [];
  const teams = teamsRaw.filter((t) => Boolean(t && typeof t === "object")).map((t, idx) => normalizeTeamDefinition(t, idx));
  if (teams.length === 0) return createStarterWorkspaceConfig();
  const activeRaw = typeof obj.activeTeamId === "string" ? obj.activeTeamId.trim() : "";
  const activeTeamId = teams.some((t) => t.id === activeRaw) ? activeRaw : teams[0].id;
  return { version: 2, activeTeamId, teams };
}
function validateAndNormalizeWorkspaceConfig(input) {
  if (!input || typeof input !== "object") throw new Error("TeamConfig must be an object.");
  if (input.version === 1) {
    return migrateV1ToV2(input);
  }
  if (input.version !== 2) {
    throw new Error(`Unsupported TeamConfig.version "${String(input.version)}". Expected 2.`);
  }
  if (!Array.isArray(input.teams) || input.teams.length === 0) {
    throw new Error("TeamWorkspaceConfig.teams must contain at least one team.");
  }
  const seenTeamIds = /* @__PURE__ */ new Set();
  const teams = input.teams.map((t, idx) => {
    const team = normalizeTeamDefinition(t, idx);
    if (seenTeamIds.has(team.id)) throw new Error(`Duplicate team id "${team.id}".`);
    seenTeamIds.add(team.id);
    const seenRoleIds = /* @__PURE__ */ new Set();
    for (const role of team.roles) {
      if (seenRoleIds.has(role.id)) throw new Error(`Duplicate role id "${role.id}" in team "${team.id}".`);
      seenRoleIds.add(role.id);
    }
    return team;
  });
  const activeRaw = typeof input.activeTeamId === "string" ? input.activeTeamId.trim() : "";
  const activeTeamId = teams.some((t) => t.id === activeRaw) ? activeRaw : teams[0].id;
  return { version: 2, activeTeamId, teams };
}
function normalizeTeamDefinition(raw, idx) {
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `team-${idx + 1}`;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : id;
  const scenario = VALID_SCENARIOS.has(raw.scenario) ? raw.scenario : "custom";
  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  const leadRaw = raw.leadRole && typeof raw.leadRole === "object" ? raw.leadRole : {};
  const leadRole = {
    name: typeof leadRaw.name === "string" && leadRaw.name.trim() ? leadRaw.name.trim() : "\u56E2\u961F\u603B\u63A7",
    botName: typeof leadRaw.botName === "string" ? leadRaw.botName.trim() : "",
    responsibility: typeof leadRaw.responsibility === "string" ? leadRaw.responsibility.trim() : ""
  };
  const rolesRaw = Array.isArray(raw.roles) ? raw.roles : [];
  const roles = rolesRaw.filter((r) => Boolean(r && typeof r === "object")).map((r, rIdx) => normalizeDynamicRole(r, rIdx)).sort((a, b) => a.order - b.order);
  return { id, name, scenario, description, leadRole, roles };
}
function normalizeDynamicRole(raw, idx) {
  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `role-${idx + 1}`;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : id;
  const responsibility = typeof raw.responsibility === "string" ? raw.responsibility.trim() : "";
  const order = typeof raw.order === "number" && Number.isFinite(raw.order) ? Math.floor(raw.order) : idx + 1;
  const boundBotName = typeof raw.boundBotName === "string" ? raw.boundBotName.trim() || null : raw.boundBotName === null ? null : null;
  const bindingMode = VALID_BINDING_MODES.has(raw.bindingMode) ? raw.bindingMode : boundBotName ? "existing-bot" : "virtual-worker";
  const kind = VALID_KINDS.has(raw.kind) ? raw.kind : void 0;
  return {
    id,
    name,
    responsibility,
    order,
    bindingMode,
    boundBotName: bindingMode === "existing-bot" ? boundBotName : null,
    repos: normalizeBoundRepos(raw.repos),
    ...kind ? { kind } : {}
  };
}
function normalizeBoundRepos(reposRaw) {
  if (!Array.isArray(reposRaw)) return [];
  return reposRaw.filter((repo) => Boolean(repo && typeof repo === "object")).map((repo) => {
    const repoPath = typeof repo.repoPath === "string" && repo.repoPath.trim() ? resolve3(repo.repoPath.trim()) : "";
    if (!repoPath) return null;
    const workspacePath = typeof repo.workspacePath === "string" && repo.workspacePath.trim() ? resolve3(repo.workspacePath.trim()) : repoPath;
    const repoName = typeof repo.repoName === "string" && repo.repoName.trim() ? repo.repoName.trim() : basename(repoPath);
    const workspaceName = typeof repo.workspaceName === "string" && repo.workspaceName.trim() ? repo.workspaceName.trim() : basename(workspacePath);
    const testCmd = typeof repo.testCmd === "string" && repo.testCmd.trim() ? repo.testCmd.trim() : void 0;
    return {
      workspaceName,
      workspacePath,
      repoName,
      repoPath,
      isGit: repo.isGit !== false,
      ...testCmd ? { testCmd } : {}
    };
  }).filter((repo) => repo !== null);
}
async function discoverLocalBotHomes(botsRoot) {
  const byName = /* @__PURE__ */ new Map();
  let entries;
  try {
    entries = await readdir6(botsRoot, { withFileTypes: true });
  } catch {
    return byName;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const dir = join12(botsRoot, entry.name);
    try {
      const raw = await readFile9(join12(dir, "bot.json"), "utf8");
      const parsed = JSON.parse(raw);
      const name = typeof parsed?.name === "string" ? parsed.name.trim() : "";
      if (!name) continue;
      const key = name.toLowerCase();
      if (!byName.has(key)) {
        byName.set(key, { name, dir, soulPath: join12(dir, "SOUL.md") });
      }
    } catch {
    }
  }
  return byName;
}
function renderBotSoulManagedBlock(botName, assignments, teamHome) {
  const lines = [
    BOT_SOUL_SYNC_START,
    "## OrcaWorld Squad Roster (Auto-Synced)",
    "",
    `> \u4EE5\u4E0B\u5C0F\u961F\u7F16\u7EC4\u7531 OrcaWorld \u4ECE \`${join12(teamHome, "team.json")}\` \u81EA\u52A8\u540C\u6B65\u3002\u76F4\u63A5\u79C1\u804A\u6216\u6536\u5230\u9700\u6C42\u65F6\uFF0C\u8BF7\u4EE5\u6B64\u4F5C\u4E3A\u4F60\u7684\u56E2\u961F\u7F16\u7EC4\u4E0E\u9879\u76EE\u804C\u8D23\u4F9D\u636E\uFF1B\u5982\u9700\u67E5\u770B\u6700\u65B0\u8BE6\u60C5\u53EF\u76F4\u63A5\u8BFB\u53D6\u8BE5\u6587\u4EF6\u3002`,
    ""
  ];
  for (const a of assignments) {
    const { team } = a;
    const squadRepos = collectTeamBoundRepos(team);
    const positionLabel = a.position === "lead" ? `\u603B\u63A7 Lead\uFF08${team.leadRole.name}\uFF1A${team.leadRole.responsibility}\uFF09` : `\u6210\u5458\u89D2\u8272\uFF08${a.role?.name ?? "Member"}\uFF1A${a.role?.responsibility ?? ""}\uFF1B\u603B\u63A7 Bot\uFF1A${team.leadRole.botName || "\u672A\u6307\u5B9A"}\uFF09`;
    lines.push(`### \u5C0F\u961F\uFF1A${team.name}`);
    lines.push(`- **\u4F60\u7684\u8EAB\u4EFD**\uFF1A${botName} \u2014 ${positionLabel}`);
    if (team.description) lines.push(`- **\u5C0F\u961F\u8BF4\u660E**\uFF1A${team.description}`);
    if (squadRepos.length > 0) {
      lines.push(
        `- **\u5C0F\u961F\u7ED1\u5B9A\u9879\u76EE/\u4ED3\u5E93**\uFF1A${squadRepos.map((r) => `\`${r.repoName}\` (\`${r.repoPath}\`)`).join("\u3001")}`
      );
    } else {
      lines.push("- **\u5C0F\u961F\u7ED1\u5B9A\u9879\u76EE/\u4ED3\u5E93**\uFF1A\u6682\u672A\u7ED1\u5B9A");
    }
    if (team.roles.length > 0) {
      lines.push("- **\u5C0F\u961F\u89D2\u8272\u5206\u5DE5**\uFF1A");
      for (const role of [...team.roles].sort((x, y) => x.order - y.order)) {
        const modeLabel = role.bindingMode === "existing-bot" && role.boundBotName ? `\u72EC\u7ACB Bot\uFF1A\`${role.boundBotName}\`` : "\u865A\u62DF\u89D2\u8272 `virtual-worker`\uFF08\u6309\u9700\u6D3E\u53D1 Worker \u6216\u7531\u603B\u63A7\u7EDF\u7B79\u6267\u884C\uFF09";
        const { repos, inherited } = resolveEffectiveRoleRepos(team, role);
        const repoLabel = repos.length > 0 ? `${repos.map((r) => `\`${r.repoName}\``).join("\u3001")}${inherited ? "\uFF08\u7EE7\u627F\u5C0F\u961F\u4ED3\u5E93\uFF09" : ""}` : "\u672A\u7ED1\u5B9A\u4ED3\u5E93";
        lines.push(`  - **${role.name}**\uFF08${modeLabel}\uFF09\uFF1A${role.responsibility}\uFF5C\u4ED3\u5E93\uFF1A${repoLabel}`);
      }
    }
    lines.push("");
  }
  lines.push("### \u5C0F\u961F\u534F\u4F5C\u7EA6\u5B9A");
  lines.push("- `virtual-worker` \u89D2\u8272\u662F\u8F7B\u91CF\u6309\u9700\u5206\u5DE5\uFF08\u4E0D\u4F1A\u51FA\u73B0\u5728 `orca bot list` \u7684\u5E38\u9A7B\u5217\u8868\u91CC\uFF09\uFF1B\u9700\u8981\u5E76\u884C\u843D\u5730\u65F6\u7531\u603B\u63A7\u6309\u9700\u901A\u8FC7 `orca orchestration worker-start` \u6D3E\u53D1 Worker\uFF0C\u6216\u5728\u65B9\u6848\u9636\u6BB5\u6309\u89D2\u8272\u89C6\u89D2\u9010\u4E00\u8BC4\u5BA1\u3002");
  lines.push("- **\u6D3E\u53D1\u6807\u9898\u89C4\u8303\uFF08\u91CD\u8981\uFF09**\uFF1A\u4F7F\u7528 `orca orchestration worker-start` \u6D3E\u53D1\u865A\u62DF\u89D2\u8272\u4EFB\u52A1\u65F6\uFF0C\u6807\u9898**\u5FC5\u987B\u4EE5 `[\u89D2\u8272\u540D]` \u5F00\u5934**\uFF08\u4F8B\u5982 `[\u4EA7\u54C1] ...`\u3001`[\u7814\u53D1] ...`\u3001`[\u6D4B\u8BD5] ...`\u3001`[\u5B89\u5168] ...`\uFF09\uFF0C\u4EE5\u4FBF OrcaWorld \u7CBE\u786E\u5C06\u6267\u884C\u8FDB\u5C55\u4E0E\u62A5\u544A\u5F52\u5C5E\u5230\u5BF9\u5E94\u89D2\u8272\u6CF3\u9053\u3002");
  lines.push("- **\u4E3B\u4EBA\u53D1\u8A00\u7559\u75D5\u89C4\u8303**\uFF1A\u5F53\u4E3B\u4EBA\u5728\u804A\u5929\u4E2D\u63D0\u51FA\u65B0\u9700\u6C42\u3001\u62CD\u677F\u51B3\u7B56\u6216\u53CD\u9A73\u610F\u89C1\u65F6\uFF0C\u603B\u63A7\u5411 Item \u5199\u5165\u8BC4\u8BBA\u65F6\u5148\u5355\u72EC\u7528 `[Owner] <\u4E3B\u4EBA\u6838\u5FC3\u539F\u8BDD>` \u8BB0\u5F55\u4E00\u6761\uFF08\u4E0D\u5939\u5E26\u7B2C\u4E09\u4EBA\u79F0\u8F6C\u8FF0\uFF09\uFF0C\u518D\u53E6\u8D77\u4E00\u6761\u5199\u603B\u63A7\u7684\u5206\u6790\u4E0E\u6267\u884C\u8BA1\u5212\uFF0C\u4EE5\u4FBF\u5728 OrcaWorld \u7FA4\u804A\u53F3\u4FA7\u51C6\u786E\u5C55\u793A\u4E3B\u4EBA\u53D1\u8A00\u3002");
  lines.push("- \u89D2\u8272\u672A\u5355\u72EC\u52FE\u9009\u4ED3\u5E93\u65F6\uFF0C\u9ED8\u8BA4\u7EE7\u627F\u6240\u5C5E\u5C0F\u961F\u5DF2\u7ED1\u5B9A\u7684\u5168\u90E8\u9879\u76EE\u4ED3\u5E93\u3002");
  lines.push("- \u65E0\u8BBA\u662F\u76F4\u63A5\u79C1\u804A\u8FD8\u662F\u901A\u8FC7 OrcaWorld \u53D1\u8D77\u9700\u6C42\uFF0C\u9047\u5230\u590D\u6742\u4EA4\u4ED8\u4EFB\u52A1\u65F6\u4F18\u5148\u62C6\u89E3\u5206\u5DE5\u3001\u660E\u786E\u9A8C\u6536\u6807\u51C6\uFF0C\u5E76\u5728\u5173\u952E\u8282\u70B9\u901A\u8FC7 Orca Item / Needs You \u8BF7\u4E3B\u4EBA\u62CD\u677F\u3002");
  lines.push(BOT_SOUL_SYNC_END);
  return lines.join("\n");
}
function upsertManagedSoulBlock(existing, block) {
  const startIdx = existing.indexOf(BOT_SOUL_SYNC_START);
  const endIdx = existing.indexOf(BOT_SOUL_SYNC_END);
  if (startIdx >= 0 && endIdx > startIdx) {
    const before = existing.slice(0, startIdx).replace(/\s+$/, "");
    const after = existing.slice(endIdx + BOT_SOUL_SYNC_END.length).replace(/^\s+/, "");
    const parts = [before, block, after].filter((p) => p.length > 0);
    return parts.join("\n\n") + "\n";
  }
  const trimmed = existing.replace(/\s+$/, "");
  return (trimmed ? `${trimmed}

${block}` : block) + "\n";
}
function removeManagedSoulBlock(existing) {
  const startIdx = existing.indexOf(BOT_SOUL_SYNC_START);
  const endIdx = existing.indexOf(BOT_SOUL_SYNC_END);
  if (startIdx < 0 || endIdx <= startIdx) return null;
  const before = existing.slice(0, startIdx).replace(/\s+$/, "");
  const after = existing.slice(endIdx + BOT_SOUL_SYNC_END.length).replace(/^\s+/, "");
  const parts = [before, after].filter((p) => p.length > 0);
  return parts.length > 0 ? parts.join("\n\n") + "\n" : "";
}
async function syncSquadsToBotSouls(config, options = {}) {
  const botsRoot = resolveBotsRoot(options.botsRoot);
  const teamHome = resolveTeamHome(options.teamHome);
  const homes = await discoverLocalBotHomes(botsRoot);
  const assignmentsByBot = /* @__PURE__ */ new Map();
  const addAssignment = (rawName, entry) => {
    const name = rawName?.trim();
    if (!name) return;
    const key = name.toLowerCase();
    const bucket = assignmentsByBot.get(key) ?? { displayName: name, list: [] };
    if (!bucket.list.some((x) => x.team.id === entry.team.id && x.position === "lead")) {
      bucket.list.push(entry);
    }
    assignmentsByBot.set(key, bucket);
  };
  for (const team of config.teams) {
    addAssignment(team.leadRole.botName, { team, position: "lead" });
    for (const role of team.roles) {
      if (role.bindingMode === "existing-bot" && role.boundBotName) {
        addAssignment(role.boundBotName, { team, position: "member", role });
      }
    }
  }
  const syncedBots = [];
  const cleanedBots = [];
  const missingBots = [];
  for (const [key, { displayName, list }] of assignmentsByBot.entries()) {
    const home = homes.get(key);
    if (!home) {
      missingBots.push(displayName);
      continue;
    }
    try {
      const existing = await readFile9(home.soulPath, "utf8").catch(() => "");
      const block = renderBotSoulManagedBlock(home.name, list, teamHome);
      const next = upsertManagedSoulBlock(existing, block);
      if (next !== existing) {
        await writeTextAtomic(home.soulPath, next);
      }
      syncedBots.push(home.name);
    } catch (error) {
      options.log?.(`Failed to sync SOUL.md for bot "${home.name}": ${error.message}`);
    }
  }
  for (const [key, home] of homes.entries()) {
    if (assignmentsByBot.has(key)) continue;
    try {
      const existing = await readFile9(home.soulPath, "utf8").catch(() => "");
      const cleaned = removeManagedSoulBlock(existing);
      if (cleaned !== null && cleaned !== existing) {
        await writeTextAtomic(home.soulPath, cleaned);
        cleanedBots.push(home.name);
      }
    } catch (error) {
      options.log?.(`Failed to clean SOUL.md for bot "${home.name}": ${error.message}`);
    }
  }
  return { syncedBots, cleanedBots, missingBots };
}

// src/worker/team/demand-aggregator.ts
var DEFAULT_IDLE_MS = 3e4;
var DEFAULT_POLL_MS = 1e4;
var DEFAULT_DEBOUNCE_MS = 300;
var HARD_SNAPSHOT_CAP = MAX_SNAPSHOT_BYTES - 128;
var MAX_SNAPSHOT_DEMANDS = 25;
var MAX_BOTS_PER_SYNC = 8;
var MAX_ACTIVE_NATIVE_GIT_POLLS = 4;
var DETAIL_CACHE_TTL_MS = 15e3;
var DEMO_TIMESTAMP = 17e11;
var DemandAggregator = class {
  homeOverride;
  configMgr;
  gitVerifier;
  cliPath;
  run;
  host;
  broadcast;
  log;
  now;
  idleTimeoutMs;
  pollIntervalMs;
  debounceMs;
  watchFactory;
  clients = /* @__PURE__ */ new Set();
  watchers = /* @__PURE__ */ new Map();
  recursiveWatchActive = false;
  debounceTimer = null;
  pollTimer = null;
  idleTimer = null;
  frozenGitCache = /* @__PURE__ */ new Map();
  detailCache = /* @__PURE__ */ new Map();
  fullDemandsById = /* @__PURE__ */ new Map();
  trustedWorkspacePaths = /* @__PURE__ */ new Set();
  cachedSnapshot = null;
  lastBroadcastHash = "";
  lastStatusBarKey = "";
  demoDismissed = false;
  stopped = false;
  inflightRefresh = null;
  liveAgentHints = /* @__PURE__ */ new Map();
  constructor(options) {
    this.homeOverride = options.teamHome;
    this.configMgr = options.configMgr;
    this.gitVerifier = options.gitVerifier;
    this.cliPath = options.cliPath ?? null;
    const limiter = options.limiter ?? new ExecLimiter(2, 5e3);
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts));
    this.host = options.host;
    this.broadcast = options.broadcast ?? (() => void 0);
    this.log = options.log ?? (() => void 0);
    this.now = options.now ?? Date.now;
    this.idleTimeoutMs = options.idleTimeoutMs ?? DEFAULT_IDLE_MS;
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_MS;
    this.debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
    this.watchFactory = options.watchFactory ?? ((p, cb, opts) => watch2(p, { persistent: opts?.persistent ?? false, recursive: opts?.recursive ?? false }, cb));
  }
  setCliPath(cliPath) {
    this.cliPath = cliPath;
  }
  get clientCount() {
    return this.clients.size;
  }
  get isWatching() {
    return this.watchers.size > 0;
  }
  get isPolling() {
    return this.pollTimer !== null;
  }
  get isIdle() {
    return !this.isWatching && !this.isPolling;
  }
  getTeamHome() {
    return resolveTeamHome(this.homeOverride);
  }
  connectClient(clientId) {
    if (this.stopped) return;
    this.clients.add(clientId);
    this.cancelIdleTimer();
    this.ensureWatchers();
    this.schedulePollIfNeeded();
  }
  disconnectClient(clientId) {
    this.clients.delete(clientId);
    if (this.clients.size === 0) {
      this.scheduleIdleShutdown();
    }
  }
  /** Called on ad-hoc RPCs so the engine wakes up and auto-idles after 30s if no client stays connected. */
  touchActivity() {
    if (this.stopped) return;
    this.ensureWatchers();
    if (this.clients.size === 0) {
      this.scheduleIdleShutdown();
    }
  }
  dismissDemo() {
    this.demoDismissed = true;
    this.scheduleDebouncedRefresh();
  }
  onAgentStatusChanged(event) {
    if (this.stopped || this.clients.size === 0) return;
    const key = event.terminalId || event.paneKey || event.agent || "agent";
    if (event.state) this.liveAgentHints.set(key, { state: event.state, updatedAt: this.now() });
    this.scheduleDebouncedRefresh();
  }
  notifyMutation() {
    if (this.stopped) return;
    this.detailCache.clear();
    if (this.clients.size > 0 || this.isWatching) {
      this.ensureWatchers();
      this.scheduleDebouncedRefresh();
    } else {
      this.cachedSnapshot = null;
    }
  }
  /** Returns trusted local workspace paths discovered exclusively from Orca `worktree ps`. */
  getKnownWorkspacePaths() {
    return [...this.trustedWorkspacePaths];
  }
  /** Collects known delivery repoPath/worktreePath values from cached demands, worktree ps, and disk delivery.json files. */
  async getKnownDeliveryPaths() {
    const paths = new Set(this.trustedWorkspacePaths);
    for (const d of this.fullDemandsById.values()) {
      if (d.brief.isDemo) continue;
      if (d.delivery?.repoPath) paths.add(d.delivery.repoPath);
      if (d.delivery?.worktreePath) paths.add(d.delivery.worktreePath);
      if (d.brief.workspacePath) paths.add(d.brief.workspacePath);
    }
    for (const d of this.cachedSnapshot?.demands ?? []) {
      if (d.brief.isDemo || !d.delivery) continue;
      if (d.delivery.repoPath) paths.add(d.delivery.repoPath);
      if (d.delivery.worktreePath) paths.add(d.delivery.worktreePath);
    }
    const root = join13(this.getTeamHome(), "demands");
    try {
      const entries = await readdir7(root, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
        const delivery = await readJsonSafe(join13(root, entry.name, "delivery.json"));
        if (!delivery) continue;
        if (delivery.repoPath) paths.add(delivery.repoPath);
        if (delivery.worktreePath) paths.add(delivery.worktreePath);
      }
    } catch {
    }
    return [...paths];
  }
  /** On-demand full detail enrichment for a single demand (item show events + fresh git summary). */
  async getDetail(demandId, signal) {
    this.touchActivity();
    const cleanId = typeof demandId === "string" ? demandId.trim() : "";
    if (!cleanId) {
      throw new Error("demandId is required.");
    }
    if (!this.fullDemandsById.has(cleanId)) {
      await this.getSnapshot({ forceRefresh: !this.cachedSnapshot });
    }
    const base = this.fullDemandsById.get(cleanId) ?? this.cachedSnapshot?.demands.find((d) => d.brief.id === cleanId);
    if (!base) {
      throw new Error(`Demand "${cleanId}" not found.`);
    }
    const now = this.now();
    const cached = this.detailCache.get(cleanId);
    if (cached && now - cached.fetchedAt < DETAIL_CACHE_TTL_MS && cached.updatedAt === base.brief.updatedAt) {
      return toStrictJson({ demand: cached.demand, detailLoaded: true, cached: true });
    }
    const enriched = JSON.parse(JSON.stringify(base));
    if (this.cliPath && !enriched.brief.isDemo && (enriched.brief.source === "orca-bot" || enriched.brief.source === "merged") && (enriched.brief.itemUid || typeof enriched.brief.itemNumber === "number")) {
      const fetched = await this.fetchBotItemDetail(
        { itemUid: enriched.brief.itemUid, itemNumber: enriched.brief.itemNumber },
        signal
      );
      if (fetched) {
        const { item, events } = fetched;
        const pendingQ = extractLatestPendingQuestion(item, events);
        if (item) {
          if (typeof item.version === "number") enriched.brief.itemVersion = item.version;
          if (item.description && !enriched.brief.description) {
            enriched.brief.description = item.description.slice(0, 1200);
          }
          if (enriched.brief.source === "orca-bot") {
            enriched.brief.status = mapOrcaItemStatus(item.status, Boolean(pendingQ));
          }
          enriched.brief.question = pendingQ;
        }
        const { config } = await this.configMgr.loadConfig();
        const matchedTeam = (enriched.brief.teamId ? config.teams.find((t) => t.id === enriched.brief.teamId) : null) ?? findStrictTeamForBot(config.teams, item?.owner?.name || item?.assignee?.name || enriched.brief.leadBot || "");
        const extracted = extractItemDetailRecords(item, events, enriched.brief, matchedTeam);
        const localItemNotes = await this.readItemOwnerNotes(enriched.brief.itemUid, enriched.brief.itemNumber);
        if (enriched.brief.source === "orca-bot") {
          if (extracted.discussions.length > 0 || localItemNotes.length > 0) {
            const seenIds = /* @__PURE__ */ new Set();
            const combined = [];
            for (const d of [...extracted.discussions, ...localItemNotes]) {
              if (seenIds.has(d.id)) continue;
              seenIds.add(d.id);
              combined.push(d);
            }
            combined.sort((a, b) => a.ts - b.ts);
            enriched.discussions = combined;
          }
          if (extracted.workLedger.length > 0) enriched.workLedger = extracted.workLedger;
        } else {
          const existingDiscIds = new Set(enriched.discussions.map((d) => d.id));
          for (const d of [...extracted.discussions, ...localItemNotes]) {
            if (!existingDiscIds.has(d.id)) {
              existingDiscIds.add(d.id);
              enriched.discussions.push(d);
            }
          }
          const existingLedgerIds = new Set(enriched.workLedger.map((w) => w.id));
          for (const w of extracted.workLedger) {
            if (!existingLedgerIds.has(w.id)) enriched.workLedger.push(w);
          }
          enriched.discussions.sort((a, b) => a.ts - b.ts);
          enriched.workLedger.sort((a, b) => a.ts - b.ts);
        }
      }
    }
    const effectiveDelivery = enriched.delivery ?? (enriched.brief.workspacePath ? {
      repoName: enriched.brief.targetRepos?.[0] || basename2(enriched.brief.workspacePath),
      repoPath: enriched.brief.workspacePath,
      ...enriched.brief.worktreeId ? { worktreeId: enriched.brief.worktreeId } : {},
      branch: "",
      updatedAt: enriched.brief.updatedAt
    } : null);
    if (effectiveDelivery && !enriched.brief.isDemo) {
      enriched.delivery = effectiveDelivery;
      const summary = await this.gitVerifier.getDeliverySummary(effectiveDelivery, signal);
      enriched.gitSummary = summary;
      if (enriched.brief.status === "delivered") {
        const cacheKey = makeGitCacheKey(enriched.brief.id, effectiveDelivery);
        this.frozenGitCache.set(enriched.brief.id, { cacheKey, summary });
      }
    }
    const strictDemand = toStrictJson(enriched);
    this.detailCache.set(cleanId, {
      fetchedAt: this.now(),
      updatedAt: base.brief.updatedAt,
      demand: strictDemand
    });
    return toStrictJson({ demand: strictDemand, detailLoaded: true, cached: false });
  }
  async getSnapshot(options = {}) {
    this.touchActivity();
    const snapshot = options.forceRefresh || !this.cachedSnapshot ? await this.refresh({ broadcastIfChanged: true }) : this.cachedSnapshot;
    if (options.demandId) {
      const filtered = snapshot.demands.filter((d) => d.brief.id === options.demandId);
      return {
        ...snapshot,
        demands: filtered,
        activeDemandId: filtered[0]?.brief.id ?? null
      };
    }
    return snapshot;
  }
  async refresh(options = {}) {
    if (this.inflightRefresh) return this.inflightRefresh;
    const p = this.computeSnapshot(options.broadcastIfChanged !== false).finally(() => {
      this.inflightRefresh = null;
    });
    this.inflightRefresh = p;
    return p;
  }
  enterIdle() {
    this.cancelIdleTimer();
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    for (const w of this.watchers.values()) {
      try {
        w.close();
      } catch {
      }
    }
    this.watchers.clear();
    this.recursiveWatchActive = false;
  }
  stop() {
    this.stopped = true;
    this.clients.clear();
    this.enterIdle();
  }
  scheduleIdleShutdown() {
    this.cancelIdleTimer();
    if (this.stopped) return;
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      if (this.clients.size === 0) this.enterIdle();
    }, this.idleTimeoutMs);
    if (typeof this.idleTimer.unref === "function") this.idleTimer.unref();
  }
  cancelIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }
  ensureWatchers() {
    if (this.stopped) return;
    const home = this.getTeamHome();
    if (this.recursiveWatchActive && this.watchers.has(home)) return;
    if (process.platform === "darwin" || process.platform === "win32") {
      if (this.attachWatcher(home, { persistent: false, recursive: true }, () => this.scheduleDebouncedRefresh())) {
        this.recursiveWatchActive = true;
        return;
      }
    }
    this.syncFallbackWatchers();
  }
  attachWatcher(target, options, onChange) {
    if (this.watchers.has(target)) return true;
    try {
      const w = this.watchFactory(target, () => onChange(), options);
      w.on?.("error", (err) => {
        this.log(`fs.watch error on ${target}: ${err.message}`);
        this.closeWatcher(target);
      });
      this.watchers.set(target, w);
      return true;
    } catch {
      return false;
    }
  }
  closeWatcher(target) {
    const existing = this.watchers.get(target);
    if (!existing) return;
    this.watchers.delete(target);
    if (target === this.getTeamHome()) this.recursiveWatchActive = false;
    try {
      existing.close();
    } catch {
    }
  }
  syncFallbackWatchers() {
    if (this.stopped) return;
    const home = this.getTeamHome();
    const demandsDir = join13(home, "demands");
    const desired = /* @__PURE__ */ new Set([home, demandsDir]);
    this.attachWatcher(home, { persistent: false, recursive: false }, () => {
      this.syncFallbackWatchers();
      this.scheduleDebouncedRefresh();
    });
    try {
      if (statSync(demandsDir).isDirectory()) {
        this.attachWatcher(demandsDir, { persistent: false, recursive: false }, () => {
          this.syncFallbackWatchers();
          this.scheduleDebouncedRefresh();
        });
        for (const entry of readdirSync(demandsDir, { withFileTypes: true })) {
          if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
          const subDir = join13(demandsDir, entry.name);
          desired.add(subDir);
          this.attachWatcher(subDir, { persistent: false, recursive: false }, () => {
            this.scheduleDebouncedRefresh();
          });
        }
      }
    } catch {
    }
    for (const watchedPath of [...this.watchers.keys()]) {
      if (!desired.has(watchedPath)) {
        this.closeWatcher(watchedPath);
      }
    }
  }
  scheduleDebouncedRefresh() {
    if (this.stopped) return;
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      if (!this.stopped) void this.refresh({ broadcastIfChanged: true }).catch((err) => this.log(`refresh failed: ${err.message}`));
    }, this.debounceMs);
    if (typeof this.debounceTimer.unref === "function") this.debounceTimer.unref();
  }
  schedulePollIfNeeded() {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    if (this.stopped || this.clients.size === 0) return;
    const hasActiveDemand = this.hasActiveNonDeliveredDemand();
    if (!hasActiveDemand && this.cachedSnapshot !== null) return;
    this.pollTimer = setTimeout(() => {
      this.pollTimer = null;
      if (this.stopped || this.clients.size === 0) return;
      void this.refresh({ broadcastIfChanged: true }).catch((err) => this.log(`poll refresh failed: ${err.message}`)).finally(() => this.schedulePollIfNeeded());
    }, this.pollIntervalMs);
    if (typeof this.pollTimer.unref === "function") this.pollTimer.unref();
  }
  hasActiveNonDeliveredDemand() {
    if (!this.cachedSnapshot) return true;
    return this.cachedSnapshot.demands.some((d) => !d.brief.isDemo && d.brief.status !== "delivered");
  }
  async computeSnapshot(broadcastIfChanged) {
    const { config } = await this.configMgr.loadConfig();
    const fileDemands = await this.readFileDemands();
    const nativeData = await this.readNativeOrcaState(fileDemands, config.teams);
    const merged = this.mergeDemands(fileDemands, nativeData, config.teams);
    let activeNativeGitPolls = 0;
    for (const demand of merged) {
      if (!demand.delivery) continue;
      const cacheKey = makeGitCacheKey(demand.brief.id, demand.delivery);
      const isNativeOnly = demand.brief.source === "orca-bot" || demand.brief.source === "orca-workspace";
      if (demand.brief.status === "delivered") {
        const frozen = this.frozenGitCache.get(demand.brief.id);
        if (frozen && frozen.cacheKey === cacheKey) {
          demand.gitSummary = frozen.summary;
          continue;
        }
        if (isNativeOnly) {
          continue;
        }
        const summary = await this.gitVerifier.getDeliverySummary(demand.delivery);
        this.frozenGitCache.set(demand.brief.id, { cacheKey, summary });
        demand.gitSummary = summary;
      } else {
        this.frozenGitCache.delete(demand.brief.id);
        if (isNativeOnly) {
          if (activeNativeGitPolls >= MAX_ACTIVE_NATIVE_GIT_POLLS) continue;
          activeNativeGitPolls++;
        }
        demand.gitSummary = await this.gitVerifier.getDeliverySummary(demand.delivery);
      }
    }
    const allSorted = merged.length > 0 ? [...merged] : this.demoDismissed ? [] : [buildDemoDemand()];
    allSorted.sort((a, b) => {
      const rank2 = (d) => {
        if (d.brief.status === "needs_you") return 0;
        if (d.brief.status !== "delivered") {
          return d.brief.source === "orca-workspace" ? 2 : 1;
        }
        return 3;
      };
      const diff = rank2(a) - rank2(b);
      if (diff !== 0) return diff;
      return b.brief.updatedAt - a.brief.updatedAt;
    });
    const fullMap = /* @__PURE__ */ new Map();
    for (const d of allSorted) {
      fullMap.set(d.brief.id, d);
    }
    this.fullDemandsById = fullMap;
    const realDemands = allSorted.filter((d) => !d.brief.isDemo);
    const activeCount = realDemands.filter((d) => d.brief.status !== "delivered").length;
    const needsYouCount = realDemands.filter((d) => d.brief.status === "needs_you").length;
    const deliveredCount = realDemands.filter((d) => d.brief.status === "delivered").length;
    const cappedDemands = allSorted.slice(0, MAX_SNAPSHOT_DEMANDS);
    const activeDemand = cappedDemands.find((d) => d.brief.status === "needs_you") ?? cappedDemands.find((d) => d.brief.status !== "delivered") ?? cappedDemands[0];
    const rawPayload = {
      demands: cappedDemands,
      activeDemandId: activeDemand?.brief.id ?? null,
      stats: {
        activeCount,
        needsYouCount,
        deliveredCount,
        totalCount: realDemands.length
      },
      liveWorkers: nativeData.workers.slice(0, 20),
      hash: "",
      generatedAt: this.now(),
      ...allSorted.length > MAX_SNAPSHOT_DEMANDS ? { truncated: true } : {}
    };
    const budgeted = fitSnapshotBudget(rawPayload, HARD_SNAPSHOT_CAP);
    const canonical = JSON.stringify({
      ...budgeted,
      hash: "",
      generatedAt: 0,
      demands: budgeted.demands.map((d) => ({
        ...d,
        gitSummary: d.gitSummary ? { ...d.gitSummary, collectedAt: 0 } : null
      }))
    });
    const hash = createHash3("sha256").update(canonical).digest("hex").slice(0, 24);
    const finalPayload = toStrictJson({ ...budgeted, hash });
    this.cachedSnapshot = finalPayload;
    this.updateStatusBar(activeCount, needsYouCount);
    if (broadcastIfChanged && hash !== this.lastBroadcastHash) {
      this.lastBroadcastHash = hash;
      this.broadcast("team.snapshot", finalPayload);
    }
    if (this.clients.size > 0) {
      if (activeCount > 0 && !this.pollTimer) this.schedulePollIfNeeded();
      else if (activeCount === 0 && this.pollTimer) {
        clearTimeout(this.pollTimer);
        this.pollTimer = null;
      }
    }
    return finalPayload;
  }
  async readFileDemands() {
    const root = join13(this.getTeamHome(), "demands");
    let entries;
    try {
      entries = await readdir7(root, { withFileTypes: true });
    } catch {
      return [];
    }
    const out = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      const dir = join13(root, entry.name);
      const brief = await readJsonSafe(join13(dir, "brief.json"));
      if (!brief || typeof brief.id !== "string" || typeof brief.title !== "string") continue;
      const [discussions, consensus, workLedger, delivery] = await Promise.all([
        readJsonlSafe(join13(dir, "discussion.jsonl")),
        readJsonSafe(join13(dir, "consensus.json")),
        readJsonlSafe(join13(dir, "work-ledger.jsonl")),
        readJsonSafe(join13(dir, "delivery.json"))
      ]);
      out.push({
        brief: {
          ...brief,
          round: typeof brief.round === "number" && brief.round >= 1 ? brief.round : 1,
          source: brief.source ?? "team"
        },
        discussions,
        consensus,
        workLedger,
        delivery,
        gitSummary: null
      });
    }
    return out;
  }
  async readNativeOrcaState(fileDemands, teams) {
    if (!this.cliPath) {
      return { items: [], botChats: [], works: [], workers: [], inbox: [], worktrees: [] };
    }
    const botNames = /* @__PURE__ */ new Set();
    for (const team of teams) {
      if (team.leadRole.botName) botNames.add(team.leadRole.botName);
      for (const role of team.roles) {
        if (role.boundBotName) botNames.add(role.boundBotName);
      }
    }
    for (const d of fileDemands) {
      if (d.brief.leadBot) botNames.add(d.brief.leadBot);
    }
    const [botListRes, worktreePsRes] = await Promise.all([
      this.run(this.cliPath, ["bot", "list", "--json"], { timeoutMs: 5e3 }),
      this.run(this.cliPath, ["worktree", "ps", "--since", "30d", "--json"], { timeoutMs: 5e3 })
    ]);
    if (botListRes.exitCode === 0) {
      const parsed = parseJsonOutput(botListRes.stdout);
      const rows = parsed?.result?.bots ?? parsed?.bots ?? [];
      for (const row of rows) {
        if (row?.name?.trim()) botNames.add(row.name.trim());
      }
    }
    const worktrees = [];
    const nextTrustedPaths = /* @__PURE__ */ new Set();
    if (worktreePsRes.exitCode === 0) {
      const parsed = parseJsonOutput(
        worktreePsRes.stdout
      );
      const rows = parsed?.result?.worktrees ?? parsed?.worktrees ?? [];
      for (const w of rows) {
        if (!w) continue;
        worktrees.push(w);
        if (!w.botHome && w.repo !== "Bots" && typeof w.path === "string" && w.path.trim()) {
          nextTrustedPaths.add(w.path.trim());
        }
      }
    }
    for (const p of nextTrustedPaths) this.trustedWorkspacePaths.add(p);
    const items = [];
    const botChats = [];
    const works = [];
    const botWorkRows = [];
    const orchWorkerRows = [];
    const inbox = [];
    const tasks = [];
    for (const botName of [...botNames].slice(0, MAX_BOTS_PER_SYNC)) {
      tasks.push(
        this.run(this.cliPath, ["bot", "item", "list", "--bot", botName, "--all", "--json"], { timeoutMs: 5e3 }).then((res) => {
          if (res.exitCode !== 0) return;
          const parsed = parseJsonOutput(res.stdout);
          const rows = parsed?.result?.items ?? parsed?.items ?? [];
          for (const row of rows) {
            if (row && typeof row.number === "number") {
              items.push({ ...row, _botName: botName });
            }
          }
        })
      );
      tasks.push(
        this.run(this.cliPath, ["bot", "chats", "--bot", botName, "--json"], { timeoutMs: 5e3 }).then((res) => {
          if (res.exitCode !== 0) return;
          const parsed = parseJsonOutput(res.stdout);
          const rows = parsed?.result?.chats ?? parsed?.chats ?? [];
          for (const row of rows) {
            if (row?.id?.trim()) {
              botChats.push({ ...row, _botName: botName });
            }
          }
        })
      );
      tasks.push(
        this.run(this.cliPath, ["bot", "work", "list", "--bot", botName, "--json"], { timeoutMs: 5e3 }).then((res) => {
          if (res.exitCode !== 0) return;
          const parsed = parseJsonOutput(res.stdout);
          const rows = parsed?.result?.items ?? parsed?.items ?? [];
          for (const row of rows) {
            if (!row) continue;
            works.push(row);
            botWorkRows.push({ botName, row });
          }
        })
      );
    }
    tasks.push(
      this.run(this.cliPath, ["orchestration", "worker-list", "--json"], { timeoutMs: 5e3 }).then((res) => {
        if (res.exitCode !== 0) return;
        const parsed = parseJsonOutput(res.stdout);
        const rows = parsed?.result?.workers ?? parsed?.workers ?? [];
        for (const row of rows) {
          if (row?.dispatchId) orchWorkerRows.push(row);
        }
      })
    );
    tasks.push(
      this.run(this.cliPath, ["orchestration", "inbox", "--json"], { timeoutMs: 5e3 }).then((res) => {
        if (res.exitCode !== 0) return;
        const parsed = parseJsonOutput(res.stdout);
        const rows = parsed?.result?.messages ?? parsed?.messages ?? [];
        for (const msg of rows.slice(0, 30)) if (msg) inbox.push(msg);
      })
    );
    await Promise.all(tasks);
    const needsQuestionEnrich = items.filter((item) => {
      const normStatus = (item.status ?? "").toLowerCase().replace(/_/g, "-");
      if (normStatus !== "needs-you") return false;
      const direct = normalizeQuestion(item.question);
      return !direct || !direct.options || direct.options.length === 0;
    });
    if (needsQuestionEnrich.length > 0) {
      await Promise.all(
        needsQuestionEnrich.slice(0, 4).map(async (item) => {
          const fetched = await this.fetchBotItemDetail({ itemUid: item.uid, itemNumber: item.number });
          if (!fetched) return;
          const resolved = extractLatestPendingQuestion(fetched.item ?? item, fetched.events);
          if (resolved) item._resolvedQuestion = resolved;
          if (typeof fetched.item?.version === "number") item.version = fetched.item.version;
        })
      );
    }
    const workerByDispatch = /* @__PURE__ */ new Map();
    for (const { botName, row } of botWorkRows) {
      if (!row.dispatchId) continue;
      const existing = workerByDispatch.get(row.dispatchId);
      if (!existing) {
        workerByDispatch.set(row.dispatchId, {
          dispatchId: row.dispatchId,
          ...row.title ? { title: row.title } : {},
          ...row.agent ? { agent: row.agent } : {},
          state: row.state ?? "unknown",
          ...row.workspace ? { workspace: row.workspace } : {},
          ...botName ? { botName } : {},
          ...typeof row.startedAt === "number" && Number.isFinite(row.startedAt) ? { startedAt: row.startedAt } : {}
        });
      }
    }
    for (const row of orchWorkerRows) {
      if (!row.dispatchId) continue;
      const existing = workerByDispatch.get(row.dispatchId);
      if (existing) {
        if (!existing.taskId && row.taskId) existing.taskId = row.taskId;
        if (row.liveness) existing.liveness = row.liveness;
        if (row.outcome) existing.outcome = row.outcome;
        if (!existing.agent && row.agent) existing.agent = row.agent;
        if (!existing.workspace && row.workspace) existing.workspace = row.workspace;
      } else {
        workerByDispatch.set(row.dispatchId, {
          dispatchId: row.dispatchId,
          ...row.taskId ? { taskId: row.taskId } : {},
          ...row.agent ? { agent: row.agent } : {},
          state: row.state ?? "unknown",
          ...row.outcome ? { outcome: row.outcome } : {},
          ...row.liveness ? { liveness: row.liveness } : {},
          ...row.workspace ? { workspace: row.workspace } : {}
        });
      }
    }
    const workers = [...workerByDispatch.values()].sort((a, b) => a.dispatchId.localeCompare(b.dispatchId));
    return { items, botChats, works, workers, inbox, worktrees };
  }
  mergeDemands(fileDemands, native, teams) {
    const byId = /* @__PURE__ */ new Map();
    const byBotItemKey = /* @__PURE__ */ new Map();
    const unboundFileByItemNumber = /* @__PURE__ */ new Map();
    const byDispatchId = /* @__PURE__ */ new Map();
    const botItemKey = (bot, num) => `${bot.trim().toLowerCase()}::${num}`;
    for (const d of fileDemands) {
      for (const entry of d.discussions) {
        entry.author = normalizeAuthorLabel(entry.role, entry.author);
      }
      for (const w of d.workLedger) {
        w.role = normalizeAuthorLabel(w.role, null);
      }
      byId.set(d.brief.id, d);
      if (typeof d.brief.itemNumber === "number") {
        if (d.brief.leadBot?.trim()) {
          byBotItemKey.set(botItemKey(d.brief.leadBot, d.brief.itemNumber), d);
        } else {
          unboundFileByItemNumber.set(d.brief.itemNumber, d);
        }
      }
      for (const disp of d.brief.dispatchIds ?? []) byDispatchId.set(disp, d);
    }
    const nonBotWorktrees = native.worktrees.filter(
      (w) => !w.botHome && w.repo !== "Bots" && !w.isArchived && typeof w.path === "string" && w.path.trim().length > 0
    );
    const knownRepos = buildKnownRepoIndex(nonBotWorktrees, teams);
    const workByDispatch = /* @__PURE__ */ new Map();
    for (const w of native.works) {
      if (w.dispatchId) workByDispatch.set(w.dispatchId, w);
    }
    const seenNativeKeys = /* @__PURE__ */ new Set();
    const itemChatLatest = /* @__PURE__ */ new Map();
    for (const item of native.items) {
      if (typeof item.number !== "number") continue;
      const botName = item.owner?.name || item.assignee?.name || item._botName || "";
      const dedupKey = item.uid || `${botName}:${item.number}`;
      if (seenNativeKeys.has(dedupKey)) continue;
      seenNativeKeys.add(dedupKey);
      const linkedDispatches = extractItemDispatches(item);
      const itemKey = botItemKey(botName, item.number);
      let matched = byBotItemKey.get(itemKey) ?? unboundFileByItemNumber.get(item.number);
      if (!matched) {
        for (const disp of linkedDispatches) {
          matched = byDispatchId.get(disp);
          if (matched) break;
        }
      }
      if (!matched && item.title) {
        const cleanTitle = item.title.replace(/^\[Team\]\s*/i, "").trim();
        for (const d of byId.values()) {
          if (d.brief.source !== "team" && d.brief.source !== "merged") continue;
          if (d.brief.leadBot && botName && d.brief.leadBot !== botName) continue;
          if (d.brief.title.trim() === cleanTitle) {
            matched = d;
            break;
          }
        }
      }
      const question = item._resolvedQuestion ?? normalizeQuestion(item.question);
      const mappedStatus = mapOrcaItemStatus(item.status, Boolean(question));
      if (botName && item.chat?.id?.trim()) {
        const chatKey = `${botName.trim().toLowerCase()}::${item.chat.id.trim()}`;
        const itemTs = item.updatedAt ?? item.createdAt ?? 0;
        const prev = itemChatLatest.get(chatKey);
        itemChatLatest.set(chatKey, {
          hasActive: Boolean(prev?.hasActive) || mappedStatus !== "delivered",
          maxUpdatedAt: Math.max(prev?.maxUpdatedAt ?? 0, itemTs)
        });
      }
      const inferredRepo = inferRepoForBotItem(item, linkedDispatches, workByDispatch, native.works, nonBotWorktrees, knownRepos);
      if (matched) {
        matched.brief.itemNumber = item.number;
        if (item.uid) matched.brief.itemUid = item.uid;
        if (typeof item.version === "number") matched.brief.itemVersion = item.version;
        if (question) matched.brief.question = question;
        if (linkedDispatches.length > 0) {
          matched.brief.dispatchIds = [.../* @__PURE__ */ new Set([...matched.brief.dispatchIds ?? [], ...linkedDispatches])];
        }
        if (matched.brief.status !== "delivered") {
          if (mappedStatus === "needs_you" || mappedStatus === "delivered") {
            matched.brief.status = mappedStatus;
          }
        }
        if (inferredRepo) {
          if (!matched.brief.targetRepos || matched.brief.targetRepos.length === 0) {
            matched.brief.targetRepos = [inferredRepo.repoName];
          }
          if (!matched.brief.worktreeId && inferredRepo.worktreeId) {
            matched.brief.worktreeId = inferredRepo.worktreeId;
          }
          if (!matched.brief.workspacePath) {
            matched.brief.workspacePath = inferredRepo.repoPath;
          }
          if (!matched.delivery) {
            matched.delivery = {
              repoName: inferredRepo.repoName,
              repoPath: inferredRepo.repoPath,
              ...inferredRepo.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {},
              branch: inferredRepo.branch,
              updatedAt: item.updatedAt ?? matched.brief.updatedAt
            };
          }
        }
        matched.brief.source = "merged";
        if (typeof item.updatedAt === "number" && item.updatedAt > matched.brief.updatedAt) {
          matched.brief.updatedAt = item.updatedAt;
        }
        byBotItemKey.set(itemKey, matched);
        unboundFileByItemNumber.delete(item.number);
        for (const disp of linkedDispatches) byDispatchId.set(disp, matched);
      } else {
        const baseSynthId = `item-${item.number}`;
        const syntheticId = byId.has(baseSynthId) ? `item-${item.number}-${createHash3("sha1").update(dedupKey).digest("hex").slice(0, 6)}` : baseSynthId;
        const createdAt = item.createdAt ?? item.updatedAt ?? 0;
        const updatedAt = item.updatedAt ?? createdAt;
        const matchedTeam = findStrictTeamForBot(teams, botName);
        const teamId = matchedTeam?.id;
        const teamName = matchedTeam?.name ?? (botName || void 0);
        const workLedger = (item.links ?? []).filter((l) => l.kind === "dispatch" && (l.latest || l.ref)).map((l, idx) => {
          const attributed = resolveDispatchRoleAttribution(l, matchedTeam);
          const summaryText = l.title && l.report?.subject && !l.report.subject.includes(l.title) ? `${l.title} \xB7 ${l.report.subject}` : l.report?.subject || l.title || "\u6267\u884C\u534F\u4F5C\u4EFB\u52A1";
          return {
            id: `link-${item.number}-${idx}`,
            ts: l.settledAt ?? l.startedAt ?? updatedAt,
            role: attributed.role,
            step: humanizeStateLabel(l.state),
            summary: cleanSummaryText(summaryText, 220),
            ...attributed.executorTag ? { tag: attributed.executorTag } : l.latest || l.ref ? { tag: l.latest || l.ref } : {}
          };
        });
        const discussions = [];
        const descText = (item.description || item.doneMeans || "").trim();
        if (descText) {
          discussions.push({
            id: `${syntheticId}-desc`,
            ts: createdAt,
            role: matchedTeam?.leadRole.name || botName || "Bot",
            author: normalizeAuthorLabel(botName, botName || "Bot"),
            phase: "brief",
            content: descText.slice(0, 600)
          });
        }
        for (const msg of native.inbox) {
          const msgDisp = msg.payload?.dispatchId;
          if (msgDisp && linkedDispatches.includes(msgDisp)) {
            const cleanAuthor = normalizeAuthorLabel(msg.from, msg.subject);
            discussions.push({
              id: msg.id || `inbox-${item.number}-${discussions.length}`,
              ts: updatedAt,
              role: cleanAuthor,
              author: cleanAuthor,
              phase: msg.type === "worker_done" ? "decision" : "discuss",
              content: cleanSummaryText(msg.subject || msg.body || "", 400)
            });
          }
        }
        const latestSummary = cleanSummaryText(
          item.closeNote || discussions[discussions.length - 1]?.content || workLedger[workLedger.length - 1]?.summary || item.doneMeans || item.description || "",
          160
        );
        const delivery = inferredRepo ? {
          repoName: inferredRepo.repoName,
          repoPath: inferredRepo.repoPath,
          ...inferredRepo.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {},
          branch: inferredRepo.branch,
          updatedAt
        } : null;
        const synth = {
          brief: {
            id: syntheticId,
            title: item.title || `Item #${item.number}`,
            leadBot: botName,
            ...teamId ? { teamId } : {},
            ...teamName ? { teamName } : {},
            status: mappedStatus,
            round: 1,
            itemNumber: item.number,
            ...item.uid ? { itemUid: item.uid } : {},
            ...typeof item.version === "number" ? { itemVersion: item.version } : {},
            ...descText ? { description: descText.slice(0, 400) } : {},
            ...latestSummary ? { latestSummary } : {},
            ...inferredRepo ? { targetRepos: [inferredRepo.repoName] } : {},
            ...inferredRepo?.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {},
            ...inferredRepo?.repoPath ? { workspacePath: inferredRepo.repoPath } : {},
            ...question ? { question } : {},
            ...linkedDispatches.length > 0 ? { dispatchIds: linkedDispatches } : {},
            source: "orca-bot",
            createdAt,
            updatedAt
          },
          discussions,
          consensus: null,
          workLedger,
          delivery,
          gitSummary: null
        };
        byId.set(syntheticId, synth);
        byBotItemKey.set(itemKey, synth);
        for (const disp of linkedDispatches) byDispatchId.set(disp, synth);
      }
    }
    const botHomeByName = /* @__PURE__ */ new Map();
    for (const w of native.worktrees) {
      if (!(w.botHome || w.repo === "Bots") || w.isArchived) continue;
      const key = (w.bot || w.displayName || "").trim().toLowerCase();
      if (key && !botHomeByName.has(key)) botHomeByName.set(key, w);
    }
    const seenBotChats = /* @__PURE__ */ new Set();
    for (const chat of native.botChats) {
      if (chat.closed || !chat.id?.trim()) continue;
      const botName = (chat._botName || "").trim();
      if (!botName) continue;
      const chatDedupKey = `${botName.toLowerCase()}::${chat.id.trim()}`;
      if (seenBotChats.has(chatDedupKey)) continue;
      seenBotChats.add(chatDedupKey);
      const botWs = botHomeByName.get(botName.toLowerCase());
      const liveAgent = (botWs?.agents ?? []).find((a) => a.orcaSessionId === chat.id);
      const chatDemand = buildBotChatDemand(chat, botName, botWs, liveAgent, teams);
      if (!chatDemand) continue;
      const linkedItemInfo = itemChatLatest.get(chatDedupKey);
      if (linkedItemInfo) {
        const isLiveActive = chatDemand.brief.status !== "delivered";
        if (linkedItemInfo.hasActive && chatDemand.brief.updatedAt <= linkedItemInfo.maxUpdatedAt + 6e4) continue;
        if (!chat.home && !isLiveActive && chatDemand.brief.updatedAt <= linkedItemInfo.maxUpdatedAt) continue;
      }
      if (!byId.has(chatDemand.brief.id)) {
        byId.set(chatDemand.brief.id, chatDemand);
      }
    }
    const activeDemands = [...byId.values()].filter((d) => d.brief.status !== "delivered");
    const activeWorktreeIds = /* @__PURE__ */ new Set();
    const activeTitles = /* @__PURE__ */ new Set();
    for (const d of activeDemands) {
      if (d.brief.worktreeId) activeWorktreeIds.add(d.brief.worktreeId);
      if (d.delivery?.worktreeId) activeWorktreeIds.add(d.delivery.worktreeId);
      activeTitles.add(d.brief.title.trim().toLowerCase());
    }
    for (const ws of nonBotWorktrees) {
      const agents = Array.isArray(ws.agents) ? ws.agents : [];
      const hasActivity = agents.length > 0 || typeof ws.lastActivityAt === "number" && ws.lastActivityAt > 0;
      if (!hasActivity) continue;
      if (ws.worktreeId && activeWorktreeIds.has(ws.worktreeId)) continue;
      const matchesActiveTaskTitle = agents.some(
        (a) => typeof a.taskTitle === "string" && a.taskTitle.trim() && activeTitles.has(a.taskTitle.trim().toLowerCase())
      );
      if (matchesActiveTaskTitle) continue;
      const wsDemand = buildWorkspaceDemand(ws);
      if (!byId.has(wsDemand.brief.id)) {
        byId.set(wsDemand.brief.id, wsDemand);
      }
    }
    const unique = [];
    const seenIds = /* @__PURE__ */ new Set();
    for (const d of byId.values()) {
      if (seenIds.has(d.brief.id)) continue;
      seenIds.add(d.brief.id);
      unique.push(d);
    }
    return unique;
  }
  async fetchBotItemDetail(itemRef, signal) {
    if (!this.cliPath) return null;
    const baseArgs = itemRef.itemUid ? ["bot", "item", "show", "--id", itemRef.itemUid] : typeof itemRef.itemNumber === "number" ? ["bot", "item", "show", String(itemRef.itemNumber)] : null;
    if (!baseArgs) return null;
    let latestItem;
    const allEvents = [];
    const seenEventIds = /* @__PURE__ */ new Set();
    let cursor;
    for (let page = 0; page < 6; page++) {
      const args = cursor ? [...baseArgs, "--after", cursor, "--json"] : [...baseArgs, "--json"];
      const res = await this.run(this.cliPath, args, { timeoutMs: 5e3, signal });
      if (res.exitCode !== 0) break;
      const parsed = parseJsonOutput(res.stdout);
      const item = parsed?.result?.item ?? parsed?.item;
      if (item) latestItem = item;
      const pageEvents = parsed?.result?.events ?? parsed?.events ?? [];
      for (const ev of pageEvents) {
        if (!ev) continue;
        if (ev.id) {
          if (seenEventIds.has(ev.id)) continue;
          seenEventIds.add(ev.id);
        }
        allEvents.push(ev);
      }
      const nextCursor = (parsed?.result?.nextCursor ?? parsed?.nextCursor ?? "").trim();
      if (!nextCursor || nextCursor === cursor || pageEvents.length === 0) break;
      cursor = nextCursor;
    }
    if (!latestItem && allEvents.length === 0) return null;
    return { item: latestItem, events: allEvents };
  }
  async readItemOwnerNotes(itemUid, itemNumber) {
    const keys = [];
    if (itemUid?.trim()) keys.push(itemUid.trim().replace(/[^A-Za-z0-9._-]/g, "_"));
    if (typeof itemNumber === "number" && Number.isInteger(itemNumber) && itemNumber > 0) {
      keys.push(`item-${itemNumber}`);
    }
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const k of keys) {
      const rows = await readJsonlSafe(join13(this.getTeamHome(), "item-notes", `${k}.jsonl`));
      for (const r of rows) {
        if (!r?.id || seen.has(r.id)) continue;
        seen.add(r.id);
        out.push(r);
      }
    }
    return out;
  }
  updateStatusBar(activeCount, needsYouCount) {
    if (!this.host || !this.host.has("statusBar.update")) return;
    const tone = needsYouCount > 0 ? "warning" : activeCount > 0 ? "success" : "neutral";
    const text = `OrcaWorld: ${activeCount} \u8FDB\u884C\u4E2D \xB7 ${needsYouCount} \u5F85\u62CD\u677F`;
    const key = `${text}|${tone}`;
    if (key === this.lastStatusBarKey) return;
    this.lastStatusBarKey = key;
    void this.host.call("statusBar.update", {
      id: "team-status",
      text,
      tone,
      tooltip: "OrcaWorld (Orca\u4E16\u754C)"
    }).catch(() => {
      this.lastStatusBarKey = "";
    });
  }
};
function fitSnapshotBudget(payload, maxBytes = HARD_SNAPSHOT_CAP) {
  const byteSize = (p) => Buffer.byteLength(JSON.stringify(p), "utf8");
  if (byteSize(payload) <= maxBytes) return payload;
  const copy = JSON.parse(JSON.stringify(payload));
  copy.truncated = true;
  for (const d of copy.demands) {
    if (d.discussions.length > 12) d.discussions = d.discussions.slice(-12);
    for (const e of d.discussions) if (e.content.length > 300) e.content = e.content.slice(0, 300) + "\u2026";
    if (d.workLedger.length > 12) d.workLedger = d.workLedger.slice(-12);
    for (const w of d.workLedger) if (w.summary.length > 200) w.summary = w.summary.slice(0, 200) + "\u2026";
    if (d.gitSummary && d.gitSummary.files.length > 25) {
      d.gitSummary.files = d.gitSummary.files.slice(0, 25);
      d.gitSummary.truncatedFiles = true;
    }
    if (d.gitSummary?.subrepos) {
      for (const s of d.gitSummary.subrepos) {
        if (s.files.length > 10) s.files = s.files.slice(0, 10);
      }
    }
  }
  if (byteSize(copy) <= maxBytes) return copy;
  copy.liveWorkers = copy.liveWorkers.slice(0, 8);
  for (const d of copy.demands) {
    d.discussions = d.discussions.slice(-4).map((e) => ({ ...e, content: e.content.slice(0, 140) }));
    d.workLedger = d.workLedger.slice(-4).map((w) => ({ ...w, summary: w.summary.slice(0, 120) }));
    if (d.brief.description && d.brief.description.length > 160) d.brief.description = d.brief.description.slice(0, 160) + "\u2026";
    if (d.gitSummary) {
      if (d.gitSummary.files.length > 10) {
        d.gitSummary.files = d.gitSummary.files.slice(0, 10);
        d.gitSummary.truncatedFiles = true;
      }
      delete d.gitSummary.recentFiles;
      delete d.gitSummary.subrepos;
    }
  }
  if (byteSize(copy) <= maxBytes) return copy;
  copy.liveWorkers = copy.liveWorkers.slice(0, 6);
  for (const d of copy.demands) {
    const isDelivered = d.brief.status === "delivered";
    d.discussions = isDelivered ? [] : d.discussions.slice(-2).map((e) => ({ ...e, content: e.content.slice(0, 100) }));
    d.workLedger = isDelivered ? [] : d.workLedger.slice(-2).map((w) => ({ ...w, summary: w.summary.slice(0, 90) }));
    if (d.brief.latestSummary && d.brief.latestSummary.length > 100) {
      d.brief.latestSummary = d.brief.latestSummary.slice(0, 100) + "\u2026";
    }
    if (isDelivered) {
      delete d.brief.description;
      delete d.brief.dispatchIds;
    } else if (d.brief.description && d.brief.description.length > 110) {
      d.brief.description = d.brief.description.slice(0, 110) + "\u2026";
    }
    if (d.gitSummary) {
      d.gitSummary.files = isDelivered ? [] : d.gitSummary.files.slice(0, 5);
      if (d.gitSummary.totalFiles > d.gitSummary.files.length) d.gitSummary.truncatedFiles = true;
      delete d.gitSummary.recentFiles;
      delete d.gitSummary.subrepos;
    }
  }
  if (byteSize(copy) <= maxBytes) return copy;
  while (copy.demands.length > 1 && byteSize(copy) > maxBytes) {
    copy.demands.pop();
  }
  if (byteSize(copy) <= maxBytes) return copy;
  copy.liveWorkers = copy.liveWorkers.slice(0, 3);
  for (const d of copy.demands) {
    d.discussions = d.discussions.slice(-1).map((e) => ({ ...e, content: e.content.slice(0, 120) }));
    d.workLedger = d.workLedger.slice(-1).map((w) => ({ ...w, summary: w.summary.slice(0, 100) }));
    if (d.gitSummary) {
      d.gitSummary.files = d.gitSummary.files.slice(0, 3);
      d.gitSummary.truncatedFiles = true;
    }
    if (d.consensus) {
      d.consensus = {
        ...d.consensus,
        targetRepos: d.consensus.targetRepos.slice(0, 6),
        tasks: d.consensus.tasks.slice(0, 5).map((t) => ({ ...t, title: t.title.slice(0, 80) })),
        acceptanceCriteria: d.consensus.acceptanceCriteria.slice(0, 4).map((c) => c.slice(0, 100))
      };
    }
    if (d.brief.description && d.brief.description.length > 120) {
      d.brief.description = d.brief.description.slice(0, 120) + "\u2026";
    }
    if (d.brief.question) {
      d.brief.question = {
        ...d.brief.question,
        prompt: d.brief.question.prompt.slice(0, 240),
        ...d.brief.question.options ? {
          options: d.brief.question.options.slice(0, 5).map((o) => ({
            ...o.id ? { id: o.id } : {},
            label: o.label.slice(0, 80),
            ...o.detail ? { detail: o.detail.slice(0, 80) } : {}
          }))
        } : {}
      };
    }
  }
  if (byteSize(copy) <= maxBytes) return copy;
  copy.liveWorkers = [];
  for (const d of copy.demands) {
    d.consensus = null;
    d.discussions = [];
    d.workLedger = [];
    delete d.brief.targetSelections;
    if (d.brief.description && d.brief.description.length > 80) {
      d.brief.description = d.brief.description.slice(0, 80) + "\u2026";
    }
    if (d.brief.title.length > 120) d.brief.title = d.brief.title.slice(0, 120) + "\u2026";
    if (d.brief.dispatchIds && d.brief.dispatchIds.length > 4) d.brief.dispatchIds = d.brief.dispatchIds.slice(0, 4);
    if (d.brief.targetRepos && d.brief.targetRepos.length > 4) d.brief.targetRepos = d.brief.targetRepos.slice(0, 4);
    if (d.brief.question) {
      d.brief.question = {
        ...d.brief.question.id ? { id: d.brief.question.id } : {},
        prompt: d.brief.question.prompt.slice(0, 120),
        ...d.brief.question.options ? { options: d.brief.question.options.slice(0, 3).map((o) => ({ label: o.label.slice(0, 48) })) } : {}
      };
    }
    if (d.gitSummary) {
      d.gitSummary.files = [];
      d.gitSummary.truncatedFiles = true;
      if (d.gitSummary.error && d.gitSummary.error.length > 120) d.gitSummary.error = d.gitSummary.error.slice(0, 120) + "\u2026";
    }
  }
  if (byteSize(copy) <= maxBytes) return copy;
  for (const d of copy.demands) {
    delete d.brief.description;
    d.brief.question = null;
    d.gitSummary = null;
    d.delivery = null;
    delete d.brief.dispatchIds;
    delete d.brief.targetRepos;
  }
  while (copy.demands.length > 0 && byteSize(copy) > maxBytes) {
    const last = copy.demands[copy.demands.length - 1];
    if (last.brief.title.length > 24) {
      last.brief.title = last.brief.title.slice(0, Math.floor(last.brief.title.length / 2));
    } else {
      copy.demands.pop();
    }
  }
  return copy;
}
function buildDemoDemand() {
  return {
    brief: {
      id: "demo-onboarding",
      title: "\u793A\u4F8B\u9700\u6C42\uFF1A\u914D\u7F6E\u56E2\u961F\u89D2\u8272\u5E76\u6D3E\u53D1\u9996\u4E2A\u534F\u4F5C\u4EFB\u52A1",
      leadBot: "\u603B\u63A7",
      teamId: "team-software-dev",
      teamName: "\u8F6F\u4EF6\u7814\u53D1\u4EA4\u4ED8",
      status: "discussing",
      round: 1,
      description: "\u8FD9\u662F\u4E00\u6761\u53EA\u8BFB\u793A\u4F8B\u9700\u6C42\u3002\u5728\u521B\u5EFA\u7B2C\u4E00\u6761\u771F\u5B9E\u9700\u6C42\u6216\u70B9\u51FB\u201C\u5173\u95ED\u793A\u4F8B\u201D\u540E\u81EA\u52A8\u9690\u85CF\u3002",
      source: "team",
      isDemo: true,
      createdAt: DEMO_TIMESTAMP,
      updatedAt: DEMO_TIMESTAMP
    },
    discussions: [
      {
        id: "demo-disc-1",
        ts: DEMO_TIMESTAMP,
        role: "\u603B\u63A7",
        author: "\u603B\u63A7 (\u793A\u4F8B)",
        phase: "brief",
        content: "\u5728\u201C\u56E2\u961F\u4E0E\u9879\u76EE\u914D\u7F6E\u201D\u4E2D\u81EA\u7531\u7F16\u6392\u56E2\u961F\u3001\u89D2\u8272\u4E0E\u5DE5\u4F5C\u76EE\u5F55\uFF0C\u968F\u540E\u70B9\u51FB\u201C+ \u53D1\u8D77\u65B0\u9700\u6C42\u201D\u5373\u53EF\u5F00\u59CB\u534F\u4F5C\u3002"
      }
    ],
    consensus: {
      targetRepos: ["example-project"],
      tasks: [{ id: "task-1", title: "\u5728\u56E2\u961F\u914D\u7F6E\u4E2D\u7ED1\u5B9A\u76EE\u6807\u5DE5\u4F5C\u533A\u6216\u76EE\u5F55", ownerRole: "dev", status: "pending" }],
      acceptanceCriteria: ["\u5B8C\u6210 team.json \u591A\u56E2\u961F\u89D2\u8272\u4E0E\u9879\u76EE\u914D\u7F6E"],
      agreedAt: DEMO_TIMESTAMP
    },
    workLedger: [],
    delivery: null,
    gitSummary: null
  };
}
function extractItemDispatches(item) {
  const out = [];
  for (const link of item.links ?? []) {
    if (link.kind !== "dispatch") continue;
    if (link.ref) out.push(link.ref);
    if (link.latest) out.push(link.latest);
  }
  return [...new Set(out)];
}
function mapOrcaItemStatus(status, hasQuestion) {
  const norm = (status ?? "").toLowerCase().replace(/_/g, "-");
  if (norm === "done" || norm === "canceled" || norm === "cancelled") return "delivered";
  if (norm === "needs-you" || hasQuestion) return "needs_you";
  if (norm === "in-progress") return "developing";
  if (norm === "planned" || norm === "waiting") return "discussing";
  return "discussing";
}
var KNOWN_AGENT_NAMES = {
  antigravity: "Antigravity",
  claude: "Claude",
  codex: "Codex",
  gemini: "Gemini",
  cursor: "Cursor"
};
function isMachineId(raw) {
  if (!raw) return true;
  const s = raw.trim();
  if (!s) return true;
  if (/^(?:ctx|task|msg|dem|disc|work|link|structworker|orca_session_id|pane|term|session)[_:-]/i.test(s)) return true;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s)) return true;
  if (/^[0-9a-f]{16,}$/i.test(s)) return true;
  if (s.includes("::/")) return true;
  return false;
}
var ROLE_FAMILY_PATTERNS = [
  {
    roleNameRe: /产品|\bpm\b|product/i,
    textRe: /产品|需求分析|交互|原型|\bprd\b|product|\bux\b|\bui\b/i
  },
  {
    roleNameRe: /研发|开发|架构|后端|前端|\bdev\b|engineer|\bcto\b|backend|frontend/i,
    textRe: /研发|架构|开发|后端|前端|接口|代码|重构|实现|architecture|backend|frontend|engineer|implement|code|\bdev\b/i
  },
  {
    roleNameRe: /测试|质量|\bqa\b|\btest\b/i,
    textRe: /测试|回归|验收|用例|压测|pytest|unittest|\bqa\b|\btest\b|verify/i
  },
  {
    roleNameRe: /安全|风控|\bsec\b|security|risk/i,
    textRe: /安全|注入|渗透|合规|审计|风控|security|audit|risk|injection/i
  },
  {
    roleNameRe: /数据|回测|策略|盘面|\bdata\b|quant|backtest/i,
    textRe: /数据|采集|行情|回测|因子|策略|quant|backtest|market/i
  }
];
function resolveDispatchRoleAttribution(link, team) {
  const title = (link.title || "").trim();
  const subject = (link.report?.subject || "").trim();
  const combined = `${title} ${subject}`.trim();
  const rawAgentClean = (() => {
    const stripped = (link.agent || "").trim().replace(/^(?:orca_session_id:|bot:|agent:)/i, "");
    if (!stripped || isMachineId(stripped)) return "";
    const lower = stripped.toLowerCase();
    if (lower === "worker") return "";
    return KNOWN_AGENT_NAMES[lower] || stripped;
  })();
  const roles = team ? [...team.roles].sort((a, b) => a.order - b.order) : [];
  let matchedRole = null;
  const prefixMatch = title.match(/^(?:\[([^\]]{1,24})\]|【([^】]{1,24})】|([^:：\s]{1,16})[:：])/);
  const explicitPrefix = (prefixMatch?.[1] || prefixMatch?.[2] || prefixMatch?.[3] || "").trim();
  if (explicitPrefix && roles.length > 0) {
    const normPrefix = explicitPrefix.toLowerCase();
    matchedRole = roles.find((r) => {
      const rn = r.name.trim().toLowerCase();
      const ri = r.id.trim().toLowerCase();
      const rb = (r.boundBotName || "").trim().toLowerCase();
      return normPrefix === rn || normPrefix === ri || rb && normPrefix === rb || rn.length >= 2 && normPrefix.includes(rn);
    }) ?? null;
  }
  if (!matchedRole && combined && roles.length > 0) {
    const lowerCombined = combined.toLowerCase();
    matchedRole = roles.find((r) => {
      const rn = r.name.trim().toLowerCase();
      const rb = (r.boundBotName || "").trim().toLowerCase();
      return rn.length >= 2 && lowerCombined.includes(rn) || rb.length >= 2 && lowerCombined.includes(rb);
    }) ?? null;
  }
  if (!matchedRole && combined && roles.length > 0) {
    for (const fam of ROLE_FAMILY_PATTERNS) {
      if (!fam.textRe.test(combined)) continue;
      const candidate = roles.find((r) => fam.roleNameRe.test(r.name)) ?? roles.find((r) => fam.roleNameRe.test(r.responsibility));
      if (candidate) {
        matchedRole = candidate;
        break;
      }
    }
  }
  if (matchedRole) {
    const executor = matchedRole.bindingMode === "existing-bot" && matchedRole.boundBotName ? matchedRole.boundBotName : rawAgentClean ? `${rawAgentClean} Worker` : "Worker";
    return {
      role: matchedRole.name,
      author: `${matchedRole.name} \xB7 ${executor}`,
      executorTag: executor
    };
  }
  const bracketPrefix = title.match(/^(?:\[([^\]]{1,24})\]|【([^】]{1,24})】)/);
  const standaloneRole = (bracketPrefix?.[1] || bracketPrefix?.[2] || "").trim();
  if (standaloneRole && !isMachineId(standaloneRole)) {
    const executor = rawAgentClean ? `${rawAgentClean} Worker` : "Worker";
    return {
      role: standaloneRole,
      author: `${standaloneRole} \xB7 ${executor}`,
      executorTag: executor
    };
  }
  const fallback = normalizeAuthorLabel(link.agent, link.title);
  return {
    role: fallback,
    author: fallback,
    ...rawAgentClean ? { executorTag: `${rawAgentClean} Worker` } : {}
  };
}
function normalizeAuthorLabel(rawRole, contextHint) {
  const clean3 = (v) => {
    if (!v) return "";
    const stripped = v.trim().replace(/^(?:orca_session_id:|bot:|agent:)/i, "");
    if (!stripped || isMachineId(stripped)) return "";
    const lower = stripped.toLowerCase();
    if (lower === "owner" || lower === "user") return "\u4F60";
    if (lower === "worker") return "";
    if (KNOWN_AGENT_NAMES[lower]) return KNOWN_AGENT_NAMES[lower];
    return stripped;
  };
  const direct = clean3(rawRole);
  if (direct) return direct;
  const hint = `${rawRole ?? ""} ${contextHint ?? ""}`;
  if (/review|audit|verify|审查|审计|复核/i.test(hint)) return "\u72EC\u7ACB\u5BA1\u67E5";
  return "\u6267\u884C\u4EE3\u7406";
}
function cleanSummaryText(raw, maxLen = 160) {
  const cleaned = raw.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi, "").replace(/\borca_session_id:[0-9a-f-]+\b/gi, "").replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, "").replace(/```[\s\S]*?```/g, " ").replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/(?:^|\s)[-*_=]{3,}(?=\s|$)/g, " ").replace(/(?:^|\s)#{1,6}\s+/g, " ").replace(/(\*\*|__)(.*?)\1/g, "$2").replace(/\*\*|__|[*`]+/g, "").replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen) + "\u2026";
}
function humanizeStateLabel(state) {
  const norm = (state ?? "").toLowerCase().replace(/_/g, "-");
  switch (norm) {
    case "working":
    case "in-progress":
      return "\u6267\u884C\u4E2D";
    case "completed":
    case "done":
      return "\u5DF2\u5B8C\u6210";
    case "stopped":
    case "canceled":
    case "cancelled":
      return "\u5DF2\u505C\u6B62";
    case "failed":
      return "\u6267\u884C\u5931\u8D25";
    case "needs-you":
    case "blocked":
    case "waiting":
      return "\u5F85\u786E\u8BA4";
    case "planned":
      return "\u5DF2\u89C4\u5212";
    default:
      return norm || "\u6267\u884C\u4E2D";
  }
}
function stripBranchRef(branch) {
  if (!branch) return "";
  return branch.trim().replace(/^refs\/heads\//, "");
}
function makeGitCacheKey(demandId, delivery) {
  return `${demandId}|${delivery.repoPath}|${delivery.worktreePath ?? ""}|${delivery.branch}|${delivery.updatedAt}`;
}
function findStrictTeamForBot(teams, botName) {
  if (!botName) return null;
  return teams.find(
    (t) => t.leadRole.botName === botName || t.roles.some((r) => r.boundBotName === botName)
  ) ?? null;
}
function buildKnownRepoIndex(worktrees, teams) {
  const byName = /* @__PURE__ */ new Map();
  for (const w of worktrees) {
    const repoName = (w.repo || basename2(w.path || "")).trim();
    const repoPath = (w.path || "").trim();
    if (!repoName || !repoPath) continue;
    const key = repoName.toLowerCase();
    if (!byName.has(key)) {
      byName.set(key, {
        repoName,
        repoPath,
        branch: stripBranchRef(w.branch),
        ...w.worktreeId ? { worktreeId: w.worktreeId } : {}
      });
    }
  }
  for (const team of teams) {
    for (const role of team.roles) {
      for (const r of role.repos) {
        const key = r.repoName.trim().toLowerCase();
        if (key && r.repoPath && !byName.has(key)) {
          byName.set(key, { repoName: r.repoName.trim(), repoPath: r.repoPath.trim(), branch: "" });
        }
      }
    }
  }
  return [...byName.values()].sort((a, b) => b.repoName.length - a.repoName.length);
}
function inferRepoForBotItem(item, linkedDispatches, workByDispatch, works, worktrees, knownRepos) {
  const itemTitleNorm = (item.title ?? "").trim().toLowerCase();
  if (itemTitleNorm) {
    for (const w of worktrees) {
      const hasMatchingAgent = (w.agents ?? []).some(
        (a) => typeof a.taskTitle === "string" && a.taskTitle.trim().toLowerCase() === itemTitleNorm
      );
      if (hasMatchingAgent && w.path) {
        return {
          repoName: (w.repo || basename2(w.path)).trim(),
          repoPath: w.path.trim(),
          branch: stripBranchRef(w.branch),
          ...w.worktreeId ? { worktreeId: w.worktreeId } : {}
        };
      }
    }
  }
  let workspaceNameFromWork = "";
  for (const disp of linkedDispatches) {
    const w = workByDispatch.get(disp);
    if (w?.workspace?.trim()) {
      workspaceNameFromWork = w.workspace.trim();
      break;
    }
  }
  if (!workspaceNameFromWork && itemTitleNorm) {
    const byTitle = works.find((w) => w.workspace?.trim() && (w.title ?? "").trim().toLowerCase() === itemTitleNorm);
    if (byTitle?.workspace) workspaceNameFromWork = byTitle.workspace.trim();
  }
  if (workspaceNameFromWork) {
    const lowerWs = workspaceNameFromWork.toLowerCase();
    const hit = knownRepos.find(
      (r) => r.repoName.toLowerCase() === lowerWs || basename2(r.repoPath).toLowerCase() === lowerWs || r.repoPath.toLowerCase() === lowerWs
    );
    if (hit) return hit;
  }
  const haystack = `${item.title ?? ""} ${item.description ?? ""} ${item.doneMeans ?? ""}`.toLowerCase();
  if (haystack.trim()) {
    for (const repo of knownRepos) {
      if (repo.repoName.length < 2) continue;
      if (haystack.includes(repo.repoName.toLowerCase())) {
        return repo;
      }
    }
  }
  return null;
}
function buildBotChatDemand(chat, botName, botWs, liveAgent, teams) {
  const lastAsked = (chat.lastAsked || liveAgent?.prompt || "").trim();
  const lastSaid = (chat.lastSaid || liveAgent?.lastAssistantMessage || "").trim();
  if (!lastAsked && !lastSaid) return null;
  const liveState = (liveAgent?.state || "").toLowerCase().replace(/_/g, "-");
  const turnState = (chat.lastTurn?.state || "").toLowerCase().replace(/_/g, "-");
  const status = liveState === "working" || turnState === "running" || turnState === "working" ? "developing" : liveState === "blocked" || liveState === "waiting" ? "needs_you" : "delivered";
  const updatedAt = Math.max(
    chat.lastActivityAt ?? 0,
    chat.lastTurn?.at ?? 0,
    liveAgent?.updatedAt ?? 0,
    liveAgent?.stateStartedAt ?? 0
  );
  const createdAt = liveAgent?.stateStartedAt ?? updatedAt;
  const idHash = createHash3("sha1").update(`${botName.toLowerCase()}::${chat.id}`).digest("hex").slice(0, 10);
  const id = `chat-${idHash}`;
  const rawTitle = (chat.title || "").trim();
  const isGenericHome = chat.home || !rawTitle || rawTitle.toLowerCase() === "home" || rawTitle === botName;
  const title = isGenericHome ? lastAsked ? `${botName} \xB7 ${cleanSummaryText(lastAsked, 48)}` : `${botName} \xB7 \u76F4\u63A5\u5BF9\u8BDD` : cleanSummaryText(rawTitle, 72);
  const matchedTeam = findStrictTeamForBot(teams, botName);
  const teamId = matchedTeam?.id;
  const teamName = matchedTeam?.name ?? botName;
  const rawAgentType = liveAgent?.agentType?.trim() || "";
  const discussions = [];
  const chatId = chat.id?.trim() || void 0;
  if (lastAsked) {
    const parsedAsked = extractAttachmentPaths(sanitizeMarkdownContent(lastAsked, 4e3));
    discussions.push({
      id: `${id}-asked`,
      ts: createdAt,
      role: "owner",
      author: "\u4F60",
      phase: "brief",
      content: parsedAsked.text || cleanSummaryText(lastAsked, 400),
      ...chatId ? { chatId } : {},
      botName,
      ...parsedAsked.attachments.length > 0 ? { attachments: parsedAsked.attachments } : {}
    });
  }
  if (lastSaid) {
    const parsedSaid = extractAttachmentPaths(sanitizeMarkdownContent(lastSaid, 8e3));
    discussions.push({
      id: `${id}-said`,
      ts: updatedAt,
      role: botName,
      author: botName,
      phase: status === "delivered" ? "decision" : "discuss",
      content: parsedSaid.text || cleanSummaryText(lastSaid, 600),
      ...chatId ? { chatId } : {},
      botName,
      ...parsedSaid.attachments.length > 0 ? { attachments: parsedSaid.attachments } : {}
    });
  }
  const latestSummary = cleanSummaryText(lastSaid || lastAsked || title, 160);
  return {
    brief: {
      id,
      title,
      leadBot: botName,
      ...teamId ? { teamId } : {},
      teamName,
      status,
      round: 1,
      ...latestSummary ? { latestSummary } : {},
      ...botWs?.worktreeId ? { worktreeId: botWs.worktreeId } : {},
      ...rawAgentType ? { agentType: rawAgentType } : {},
      source: "orca-bot",
      createdAt,
      updatedAt
    },
    discussions,
    consensus: null,
    workLedger: [
      {
        id: `${id}-chat`,
        ts: updatedAt,
        role: botName,
        step: humanizeStateLabel(liveAgent?.state || (status === "delivered" ? "done" : "working")),
        summary: cleanSummaryText(lastSaid || lastAsked || title, 180)
      }
    ],
    delivery: null,
    gitSummary: null
  };
}
function buildWorkspaceDemand(ws) {
  const repoName = (ws.repo || basename2(ws.path || "") || "Workspace").trim();
  const displayName = (ws.displayName || "").trim();
  const cleanBranch = stripBranchRef(ws.branch);
  const genericNames = /* @__PURE__ */ new Set(["main", "master", "workspace", repoName.toLowerCase()]);
  let title = repoName;
  if (displayName && !genericNames.has(displayName.toLowerCase())) {
    title = `${repoName} \xB7 ${displayName}`;
  } else if (cleanBranch && !genericNames.has(cleanBranch.toLowerCase())) {
    title = `${repoName} \xB7 ${cleanBranch}`;
  }
  const agents = [...ws.agents ?? []].sort((a, b) => (b.updatedAt ?? b.stateStartedAt ?? 0) - (a.updatedAt ?? a.stateStartedAt ?? 0));
  const latestAgent = agents[0];
  const rawAgentType = latestAgent?.agentType?.trim() || "";
  const agentLabel = rawAgentType ? KNOWN_AGENT_NAMES[rawAgentType.toLowerCase()] || rawAgentType : "\u9879\u76EE\u4F1A\u8BDD";
  const anyWorking = ws.status === "working" || agents.some((a) => a.state === "working");
  const anyNeedsYou = agents.some((a) => a.state === "blocked" || a.state === "waiting");
  const status = anyWorking ? "developing" : anyNeedsYou ? "needs_you" : "delivered";
  const updatedAt = Math.max(
    ws.lastActivityAt ?? 0,
    latestAgent?.updatedAt ?? 0,
    latestAgent?.stateStartedAt ?? 0
  );
  const createdAt = latestAgent?.stateStartedAt ?? updatedAt;
  const idHash = createHash3("sha1").update(ws.worktreeId || ws.path || title).digest("hex").slice(0, 10);
  const id = `ws-${idHash}`;
  const discussions = [];
  if (latestAgent) {
    const rawPrompt = (latestAgent.prompt || "").trim();
    const isInternalPrompt = /^You are working inside Orca, a multi-agent IDE/i.test(rawPrompt);
    const promptText = isInternalPrompt ? (latestAgent.taskTitle || latestAgent.conversationName || "").trim() : rawPrompt || (latestAgent.conversationName || "").trim();
    if (promptText) {
      discussions.push({
        id: `${id}-prompt`,
        ts: latestAgent.stateStartedAt ?? updatedAt,
        role: "owner",
        author: "\u4F60",
        phase: "brief",
        content: cleanSummaryText(promptText, 240)
      });
    }
    if (latestAgent.lastAssistantMessage?.trim()) {
      discussions.push({
        id: `${id}-reply`,
        ts: latestAgent.updatedAt ?? updatedAt,
        role: rawAgentType || "agent",
        author: agentLabel,
        phase: status === "delivered" ? "decision" : "discuss",
        content: cleanSummaryText(latestAgent.lastAssistantMessage, 320)
      });
    }
  }
  const latestSummary = cleanSummaryText(
    latestAgent?.lastAssistantMessage || latestAgent?.conversationName || latestAgent?.taskTitle || discussions[0]?.content || (cleanBranch ? `${repoName} \xB7 ${cleanBranch}` : repoName),
    150
  );
  return {
    brief: {
      id,
      title,
      leadBot: agentLabel,
      teamName: repoName,
      status,
      round: 1,
      ...latestSummary ? { latestSummary } : {},
      targetRepos: [repoName],
      ...ws.worktreeId ? { worktreeId: ws.worktreeId } : {},
      ...ws.path ? { workspacePath: ws.path } : {},
      ...rawAgentType ? { agentType: rawAgentType } : {},
      source: "orca-workspace",
      createdAt,
      updatedAt
    },
    discussions,
    consensus: null,
    workLedger: latestAgent ? [
      {
        id: `${id}-session`,
        ts: updatedAt,
        role: agentLabel,
        step: humanizeStateLabel(latestAgent.state || ws.status),
        summary: cleanSummaryText(
          latestAgent.taskTitle || latestAgent.conversationName || latestAgent.lastAssistantMessage || title,
          180
        )
      }
    ] : [],
    delivery: ws.path ? {
      repoName,
      repoPath: ws.path,
      ...ws.worktreeId ? { worktreeId: ws.worktreeId } : {},
      branch: cleanBranch,
      updatedAt
    } : null,
    gitSummary: null
  };
}
function extractAttachmentPaths(raw) {
  const attachments = [];
  const seen = /* @__PURE__ */ new Set();
  const text = raw.replace(/@"([^"\r\n]+)"/g, (_match, filePath) => {
    const cleaned = filePath.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      attachments.push(cleaned);
    }
    return "";
  }).replace(/\n{3,}/g, "\n\n").trim();
  return { text, attachments };
}
function sanitizeMarkdownContent(raw, maxLen = 16e3) {
  const cleaned = raw.replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi, "").replace(/\borca_session_id:[0-9a-f-]+\b/gi, "").replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, "").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen) + "\n\u2026";
}
var OWNER_PREFIX_RE = /^(?:\[(?:owner|主人|老板)\]|【(?:owner|主人|老板)】)\s*/i;
function extractItemDetailRecords(item, events, brief, team = null) {
  const ownerName = item?.owner?.name || item?.assignee?.name || brief.leadBot || "Bot";
  const fallbackChatId = item?.chat?.id?.trim() || void 0;
  const discussions = [];
  const workLedger = [];
  const resolveEventActor = (actor) => {
    if (!actor) return ownerName;
    if (actor.kind === "user" || actor.kind === "owner") return "\u4F60";
    if (actor.name && !isMachineId(actor.name)) return actor.name;
    if (actor.kind === "bot") return ownerName;
    return normalizeAuthorLabel(actor.kind, ownerName);
  };
  for (let idx = 0; idx < events.length; idx++) {
    const ev = events[idx];
    if (!ev) continue;
    const evId = ev.id || `ev-${idx}`;
    const ts = typeof ev.at === "number" ? ev.at : brief.updatedAt;
    const actor = resolveEventActor(ev.actor);
    const evChatId = ev.actor?.chatId?.trim() || fallbackChatId;
    const kind = (ev.kind || "").toLowerCase();
    if (kind === "made") {
      const rawText = sanitizeMarkdownContent(ev.data?.doneMeans || ev.data?.description || ev.data?.title || brief.title, 16e3);
      const { text, attachments } = extractAttachmentPaths(rawText);
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: actor,
          author: actor,
          phase: "brief",
          content: text || brief.title,
          ...evChatId ? { chatId: evChatId } : {},
          botName: ownerName,
          ...attachments.length > 0 ? { attachments } : {}
        });
      }
    } else if (kind === "commented" || kind === "comment") {
      const rawComment = sanitizeMarkdownContent(ev.data?.text || ev.data?.note || "", 16e3);
      const isOwnerReply = Boolean(ev.data?.answers) || OWNER_PREFIX_RE.test(rawComment);
      const stripped = isOwnerReply ? rawComment.replace(OWNER_PREFIX_RE, "").trim() : rawComment;
      const { text, attachments } = extractAttachmentPaths(stripped);
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: isOwnerReply ? "owner" : actor,
          author: isOwnerReply ? "\u4F60" : actor,
          phase: isOwnerReply ? "decision" : "discuss",
          content: text,
          ...evChatId ? { chatId: evChatId } : {},
          botName: ownerName,
          ...attachments.length > 0 ? { attachments } : {}
        });
      }
    } else if (kind === "answered" || kind === "asked" || kind === "question") {
      const rawAns = sanitizeMarkdownContent(
        [ev.data?.option ? `\u9009\u62E9\uFF1A${ev.data.option}` : "", ev.data?.text || ev.data?.prompt || ""].filter(Boolean).join("\n"),
        16e3
      );
      const { text, attachments } = extractAttachmentPaths(rawAns);
      const isOwnerAns = kind === "answered" || ev.actor?.kind === "owner" || ev.actor?.kind === "user";
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: isOwnerAns ? "owner" : actor,
          author: isOwnerAns ? "\u4F60" : actor,
          phase: "decision",
          content: text,
          ...evChatId ? { chatId: evChatId } : {},
          botName: ownerName,
          ...attachments.length > 0 ? { attachments } : {}
        });
      }
    } else if (kind === "status") {
      const fromLabel = humanizeStateLabel(ev.data?.from);
      const toLabel = humanizeStateLabel(ev.data?.to || ev.data?.status);
      const note = ev.data?.closeNote || ev.data?.note || "";
      workLedger.push({
        id: `${brief.id}-${evId}`,
        ts,
        role: actor,
        step: `\u72B6\u6001\u66F4\u65B0 \xB7 ${toLabel}`,
        summary: note ? `${fromLabel} \u2192 ${toLabel}\uFF1A${cleanSummaryText(note, 260)}` : `${fromLabel} \u2192 ${toLabel}`
      });
    }
  }
  for (let idx = 0; idx < (item?.links ?? []).length; idx++) {
    const l = item.links[idx];
    if (l.kind !== "dispatch") continue;
    const attributed = resolveDispatchRoleAttribution(l, team);
    const ts = l.settledAt ?? l.startedAt ?? brief.updatedAt;
    const ledgerSummary = l.title && l.report?.subject && !l.report.subject.includes(l.title) ? `${l.title} \xB7 ${l.report.subject}` : l.report?.subject || l.title || "\u6267\u884C\u534F\u4F5C\u4EFB\u52A1";
    workLedger.push({
      id: `${brief.id}-link-${idx}`,
      ts,
      role: attributed.role,
      step: humanizeStateLabel(l.state),
      summary: cleanSummaryText(ledgerSummary, 260),
      ...attributed.executorTag ? { tag: attributed.executorTag } : {}
    });
    if (l.report?.body?.trim()) {
      const rawReport = sanitizeMarkdownContent(
        l.report.subject ? `### ${l.report.subject}

${l.report.body}` : l.report.body,
        16e3
      );
      const { text, attachments } = extractAttachmentPaths(rawReport);
      discussions.push({
        id: `${brief.id}-report-${idx}`,
        ts,
        role: attributed.role,
        author: attributed.author,
        phase: "decision",
        content: text,
        ...fallbackChatId ? { chatId: fallbackChatId } : {},
        botName: ownerName,
        ...attachments.length > 0 ? { attachments } : {}
      });
    }
  }
  discussions.sort((a, b) => a.ts - b.ts);
  workLedger.sort((a, b) => a.ts - b.ts);
  return { discussions, workLedger };
}
function normalizeQuestion(q, fallbackId) {
  if (!q) return null;
  const primary = Array.isArray(q.questions) && q.questions.length > 0 ? q.questions[0] : q;
  const prompt = (primary.prompt || primary.text || q.prompt || q.text || "").trim();
  if (!prompt) return null;
  const rawOptions = Array.isArray(primary.options) ? primary.options : Array.isArray(q.options) ? q.options : [];
  const options = rawOptions.map((o) => {
    if (typeof o === "string") {
      const label = o.trim();
      return label ? { label } : null;
    }
    if (o && typeof o.label === "string" && o.label.trim()) {
      return {
        ...o.id ? { id: o.id } : {},
        label: o.label.trim(),
        ...typeof o.detail === "string" && o.detail.trim() ? { detail: o.detail.trim() } : {}
      };
    }
    return null;
  }).filter((o) => o !== null);
  const context = typeof q.context === "string" && q.context.trim() ? q.context.trim() : void 0;
  const recommended = typeof primary.recommended === "number" && Number.isInteger(primary.recommended) ? primary.recommended : typeof q.recommended === "number" && Number.isInteger(q.recommended) ? q.recommended : void 0;
  const multi = typeof primary.multi === "boolean" ? primary.multi : typeof q.multi === "boolean" ? q.multi : void 0;
  const id = primary.id || q.id || fallbackId;
  return {
    ...id ? { id } : {},
    ...context ? { context } : {},
    prompt,
    ...options.length > 0 ? { options } : {},
    ...typeof recommended === "number" ? { recommended } : {},
    ...typeof multi === "boolean" ? { multi } : {}
  };
}
function extractLatestPendingQuestion(item, events) {
  const fromItem = normalizeQuestion(item?.question);
  if (fromItem && fromItem.options && fromItem.options.length > 0) return fromItem;
  const normStatus = (item?.status ?? "").toLowerCase().replace(/_/g, "-");
  const isNeedsYou = normStatus === "needs-you";
  if (!isNeedsYou && !fromItem) return null;
  const answeredIds = /* @__PURE__ */ new Set();
  for (const ev of events) {
    if (typeof ev?.data?.answers === "string" && ev.data.answers.trim()) {
      answeredIds.add(ev.data.answers.trim());
    }
  }
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (!ev) continue;
    if (ev.id && answeredIds.has(ev.id)) continue;
    if (ev.data?.ask) {
      const normalized = normalizeQuestion(ev.data.ask, ev.id);
      if (normalized) return normalized;
    }
  }
  return fromItem;
}
async function readJsonSafe(filePath) {
  try {
    const info = await stat9(filePath);
    if (!info.isFile()) return null;
    const raw = await readFile10(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
async function readJsonlSafe(filePath) {
  try {
    const raw = await readFile10(filePath, "utf8");
    const out = [];
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        out.push(JSON.parse(trimmed));
      } catch {
      }
    }
    return out;
  } catch {
    return [];
  }
}

// src/worker/team/git-verifier.ts
import { realpathSync, statSync as statSync2 } from "node:fs";
import { open as open6, readdir as readdir8, realpath as realpath2, stat as stat10 } from "node:fs/promises";
import { basename as basename3, dirname as dirname3, join as join14, relative, resolve as resolve4, sep as sep3 } from "node:path";
var SKIP_DIRS2 = /* @__PURE__ */ new Set(["node_modules", ".git", "target", "dist", "build", ".orca", ".next", "coverage"]);
var MAX_SUMMARY_FILES = 120;
var MAX_NON_GIT_FILES = 30;
var NON_GIT_MAX_DEPTH = 3;
var DIFF_TIMEOUT_MS = 3e3;
var SUMMARY_TIMEOUT_MS = 5e3;
var GIT_REF_RE = /^[A-Za-z0-9._/@^~-]+$/;
function isRepoPathAllowed(repoPath, allowedRoots) {
  if (typeof repoPath !== "string" || !repoPath.trim() || repoPath.includes("\0")) {
    return { ok: false, error: "Repository path is invalid or not allowed." };
  }
  let targetReal;
  try {
    targetReal = realpathSync(resolve4(repoPath.trim()));
    if (!statSync2(targetReal).isDirectory()) {
      return { ok: false, error: `Repository path is not a directory: ${repoPath}` };
    }
  } catch {
    return { ok: false, error: `Repository path does not exist or cannot be resolved: ${repoPath}` };
  }
  for (const candidate of allowedRoots) {
    if (typeof candidate !== "string" || !candidate.trim() || candidate.includes("\0")) continue;
    let rootReal;
    try {
      rootReal = realpathSync(resolve4(candidate.trim()));
    } catch {
      continue;
    }
    if (targetReal === rootReal) {
      return { ok: true, realPath: targetReal };
    }
    if (rootReal !== dirname3(rootReal) && dirname3(targetReal) === rootReal) {
      return { ok: true, realPath: targetReal };
    }
  }
  return { ok: false, error: `Repository path is not in the allowlist: ${repoPath}` };
}
async function validateRepoFilePath(root, filePath) {
  if (typeof root !== "string" || !root.trim()) {
    return { ok: false, error: "Repository path is required." };
  }
  if (typeof filePath !== "string" || !filePath.trim()) {
    return { ok: false, error: "File path is required." };
  }
  if (filePath.includes("\0") || root.includes("\0")) {
    return { ok: false, error: "Null byte is not allowed in path." };
  }
  const normRoot = resolve4(root);
  const resolved = resolve4(normRoot, filePath);
  if (resolved === normRoot || !resolved.startsWith(normRoot + sep3)) {
    return { ok: false, error: "Path escapes repository root." };
  }
  try {
    const [realRoot, realTarget] = await Promise.all([realpath2(normRoot), realpath2(resolved)]);
    if (realTarget !== realRoot && !realTarget.startsWith(realRoot + sep3)) {
      return { ok: false, error: "Symlink target escapes repository root." };
    }
  } catch {
  }
  const rel = relative(normRoot, resolved).split(sep3).join("/");
  if (!rel || rel.startsWith("..")) {
    return { ok: false, error: "Path escapes repository root." };
  }
  return { ok: true, resolved, relativePath: rel };
}
var GitVerifier = class {
  run;
  gitBin;
  constructor(options = {}) {
    const limiter = options.limiter ?? new ExecLimiter(2, SUMMARY_TIMEOUT_MS);
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts));
    this.gitBin = options.gitBin ?? "git";
  }
  async getDeliverySummary(delivery, signal) {
    const targetPath = resolve4(delivery.worktreePath || delivery.repoPath);
    const collectedAt = Date.now();
    const baseMeta = {
      repoName: delivery.repoName || basename3(targetPath),
      repoPath: delivery.repoPath,
      ...delivery.worktreePath ? { worktreePath: delivery.worktreePath } : {},
      ...delivery.baseBranch ? { baseBranch: delivery.baseBranch } : {},
      ...delivery.testSummary ? { testSummary: delivery.testSummary } : {},
      ...delivery.testPassed !== void 0 ? { testPassed: delivery.testPassed } : {},
      collectedAt
    };
    let info;
    try {
      info = await stat10(targetPath);
    } catch {
      return {
        ...baseMeta,
        isGit: false,
        branch: delivery.branch || "",
        clean: true,
        files: [],
        totalAdditions: 0,
        totalDeletions: 0,
        totalFiles: 0,
        error: `Path not found: ${targetPath}`
      };
    }
    if (!info.isDirectory()) {
      return {
        ...baseMeta,
        isGit: false,
        branch: delivery.branch || "",
        clean: true,
        files: [],
        totalAdditions: 0,
        totalDeletions: 0,
        totalFiles: 0,
        error: `Not a directory: ${targetPath}`
      };
    }
    if (await hasGitMarker(targetPath)) {
      return this.inspectSingleGitRepo(targetPath, delivery, baseMeta, signal);
    }
    const childRepos = await discoverChildGitRepos(targetPath);
    if (childRepos.length > 0) {
      return this.inspectMultiSubrepoFolder(targetPath, childRepos, delivery, baseMeta, signal);
    }
    return this.inspectNonGitFolder(targetPath, delivery, baseMeta);
  }
  async readFileDiff(params) {
    const maxLines = Math.min(Math.max(1, params.maxLines ?? MAX_DIFF_LINES), MAX_DIFF_LINES);
    const maxBytes = Math.min(Math.max(1024, params.maxBytes ?? MAX_DIFF_BYTES), MAX_DIFF_BYTES);
    if (params.allowedRepoRoots !== void 0) {
      const allowed = isRepoPathAllowed(params.repoPath, params.allowedRepoRoots);
      if (!allowed.ok) {
        return {
          repoPath: params.repoPath,
          filePath: params.filePath,
          diff: "",
          lineCount: 0,
          byteLength: 0,
          truncated: false,
          error: allowed.error
        };
      }
    }
    const check = await validateRepoFilePath(params.repoPath, params.filePath);
    if (!check.ok) {
      return {
        repoPath: params.repoPath,
        filePath: params.filePath,
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: check.error
      };
    }
    if (params.signal?.aborted) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: "Diff aborted"
      };
    }
    const normRoot = resolve4(params.repoPath);
    let gitRoot = normRoot;
    let gitRelPath = check.relativePath;
    let inGit = await hasGitMarker(normRoot);
    if (!inGit) {
      const firstSlash = gitRelPath.indexOf("/");
      if (firstSlash > 0) {
        const subName = gitRelPath.slice(0, firstSlash);
        const subRoot = join14(normRoot, subName);
        if (await hasGitMarker(subRoot)) {
          gitRoot = subRoot;
          gitRelPath = gitRelPath.slice(firstSlash + 1);
          inGit = true;
        }
      }
    }
    const requestedBase = sanitizeGitRef(params.baseBranch || params.baseRef);
    if (!inGit) {
      return this.readUntrackedAsDiff(params.repoPath, check.relativePath, check.resolved, maxLines, maxBytes);
    }
    const resolvedBase = requestedBase ? await this.resolveBaseRef(gitRoot, requestedBase, params.signal) : null;
    if (params.signal?.aborted) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...resolvedBase ? { baseRef: resolvedBase } : {},
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: "Diff aborted"
      };
    }
    const makeDiffError = (error) => ({
      repoPath: params.repoPath,
      filePath: check.relativePath,
      ...resolvedBase ? { baseRef: resolvedBase } : {},
      diff: "",
      lineCount: 0,
      byteLength: 0,
      truncated: false,
      error
    });
    let diffText = "";
    let gitFailureMessage = null;
    if (resolvedBase) {
      const res = await this.run(
        this.gitBin,
        ["diff", "--no-ext-diff", resolvedBase, "--", gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      );
      if (res.aborted || res.timedOut) {
        return makeDiffError(res.error ?? (res.aborted ? "Diff aborted" : "Diff timed out"));
      }
      if (res.exitCode === 0) {
        diffText = res.stdout;
      } else {
        gitFailureMessage = res.stderr.trim() || res.error || `git diff exited with code ${res.exitCode}`;
      }
    }
    if (!diffText) {
      const res = await this.run(
        this.gitBin,
        ["diff", "--no-ext-diff", "HEAD", "--", gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      );
      if (res.aborted || res.timedOut) {
        return makeDiffError(res.error ?? (res.aborted ? "Diff aborted" : "Diff timed out"));
      }
      if (res.exitCode === 0 && res.stdout) {
        diffText = res.stdout;
        gitFailureMessage = null;
      } else {
        if (res.exitCode !== 0) {
          gitFailureMessage = res.stderr.trim() || res.error || `git diff HEAD exited with code ${res.exitCode}`;
        }
        const wt = await this.run(
          this.gitBin,
          ["diff", "--no-ext-diff", "--", gitRelPath],
          { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
        );
        if (wt.aborted || wt.timedOut) {
          return makeDiffError(wt.error ?? (wt.aborted ? "Diff aborted" : "Diff timed out"));
        }
        if (wt.exitCode === 0 && wt.stdout) {
          diffText = wt.stdout;
          gitFailureMessage = null;
        } else {
          const cached = await this.run(
            this.gitBin,
            ["diff", "--no-ext-diff", "--cached", "--", gitRelPath],
            { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
          );
          if (cached.aborted || cached.timedOut) {
            return makeDiffError(cached.error ?? (cached.aborted ? "Diff aborted" : "Diff timed out"));
          }
          if (cached.exitCode === 0 && cached.stdout) {
            diffText = cached.stdout;
            gitFailureMessage = null;
          } else if (wt.exitCode !== 0 && cached.exitCode !== 0) {
            gitFailureMessage = cached.stderr.trim() || wt.stderr.trim() || cached.error || wt.error || gitFailureMessage || "git diff failed";
          }
        }
      }
    }
    if (isGitBinaryDiff(diffText)) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...resolvedBase ? { baseRef: resolvedBase } : {},
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        isBinary: true,
        binary: true
      };
    }
    if (!diffText) {
      const lsRes = await this.run(
        this.gitBin,
        ["ls-files", "--error-unmatch", "--", gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      );
      if (lsRes.aborted || lsRes.timedOut) {
        return makeDiffError(lsRes.error ?? (lsRes.aborted ? "Diff aborted" : "Diff timed out"));
      }
      if (lsRes.exitCode !== 0) {
        const stRes = await this.run(
          this.gitBin,
          ["status", "--porcelain=v1", "--", gitRelPath],
          { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
        );
        if (stRes.aborted || stRes.timedOut) {
          return makeDiffError(stRes.error ?? (stRes.aborted ? "Diff aborted" : "Diff timed out"));
        }
        const isUntracked = stRes.exitCode === 0 && stRes.stdout.split(/\r?\n/).some((line) => line.startsWith("?? "));
        if (isUntracked) {
          return this.readUntrackedAsDiff(
            params.repoPath,
            check.relativePath,
            check.resolved,
            maxLines,
            maxBytes,
            resolvedBase ?? void 0
          );
        }
      }
      if (gitFailureMessage) {
        return makeDiffError(gitFailureMessage);
      }
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...resolvedBase ? { baseRef: resolvedBase } : {},
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        isBinary: false,
        binary: false
      };
    }
    const bounded = truncateDiffText(diffText, maxLines, maxBytes);
    return {
      repoPath: params.repoPath,
      filePath: check.relativePath,
      ...resolvedBase ? { baseRef: resolvedBase } : {},
      diff: bounded.text,
      lineCount: bounded.lineCount,
      byteLength: bounded.byteLength,
      truncated: bounded.truncated,
      isBinary: false,
      binary: false
    };
  }
  async inspectSingleGitRepo(repoPath, delivery, baseMeta, signal) {
    const info = await this.collectRepoInfo(repoPath, delivery.baseBranch, signal);
    const truncatedFiles = info.files.length > MAX_SUMMARY_FILES;
    const files = truncatedFiles ? info.files.slice(0, MAX_SUMMARY_FILES) : info.files;
    return {
      ...baseMeta,
      isGit: true,
      branch: info.branch || delivery.branch || "",
      ...info.headSha ? { headSha: info.headSha } : {},
      ...info.commitSubject ? { commitSubject: info.commitSubject } : {},
      clean: info.files.length === 0,
      files,
      totalAdditions: info.totalAdditions,
      totalDeletions: info.totalDeletions,
      totalFiles: info.files.length,
      ...truncatedFiles ? { truncatedFiles: true } : {},
      ...info.error ? { error: info.error } : {}
    };
  }
  async inspectMultiSubrepoFolder(folderPath, childRepos, delivery, baseMeta, signal) {
    const subrepos = [];
    const allFiles = [];
    let totalAdditions = 0;
    let totalDeletions = 0;
    const results = await Promise.all(
      childRepos.map(async (child) => ({
        child,
        info: await this.collectRepoInfo(child.path, delivery.baseBranch, signal)
      }))
    );
    for (const { child, info } of results) {
      const subFiles = info.files.slice(0, 40);
      subrepos.push({
        repoName: child.name,
        repoPath: child.path,
        branch: info.branch,
        ...info.headSha ? { headSha: info.headSha } : {},
        ...info.commitSubject ? { commitSubject: info.commitSubject } : {},
        clean: info.files.length === 0,
        files: subFiles,
        totalAdditions: info.totalAdditions,
        totalDeletions: info.totalDeletions,
        totalFiles: info.files.length
      });
      totalAdditions += info.totalAdditions;
      totalDeletions += info.totalDeletions;
      for (const f of info.files) {
        allFiles.push({
          ...f,
          path: `${child.name}/${f.path}`
        });
      }
    }
    const truncatedFiles = allFiles.length > MAX_SUMMARY_FILES;
    const files = truncatedFiles ? allFiles.slice(0, MAX_SUMMARY_FILES) : allFiles;
    const dirtyBranches = subrepos.filter((s) => !s.clean && s.branch).map((s) => `${s.repoName}:${s.branch}`);
    const branch = delivery.branch || (dirtyBranches.length > 0 ? dirtyBranches.join(", ") : subrepos[0]?.branch || basename3(folderPath));
    return {
      ...baseMeta,
      isGit: true,
      branch,
      clean: allFiles.length === 0,
      files,
      totalAdditions,
      totalDeletions,
      totalFiles: allFiles.length,
      ...truncatedFiles ? { truncatedFiles: true } : {},
      subrepos
    };
  }
  async inspectNonGitFolder(folderPath, delivery, baseMeta) {
    const recentFiles = await collectRecentFiles(folderPath, MAX_NON_GIT_FILES, NON_GIT_MAX_DEPTH);
    const files = recentFiles.map((f) => ({
      path: f.path,
      status: "M",
      additions: 0,
      deletions: 0
    }));
    return {
      ...baseMeta,
      isGit: false,
      branch: delivery.branch || "non-git",
      clean: true,
      files,
      recentFiles,
      totalAdditions: 0,
      totalDeletions: 0,
      totalFiles: recentFiles.length
    };
  }
  async collectRepoInfo(repoPath, baseBranch, signal) {
    const [branchRes, logRes, statusRes] = await Promise.all([
      this.run(this.gitBin, ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal }),
      this.run(this.gitBin, ["log", "-1", "--format=%h%x1f%s"], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal }),
      this.run(this.gitBin, ["status", "--porcelain=v1", "-uall"], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal })
    ]);
    const branch = branchRes.exitCode === 0 ? branchRes.stdout.trim() : "";
    let headSha;
    let commitSubject;
    if (logRes.exitCode === 0 && logRes.stdout.trim()) {
      const [sha, subject] = logRes.stdout.trim().split("");
      if (sha) headSha = sha.trim();
      if (subject) commitSubject = subject.trim().slice(0, 140);
    }
    const byPath = /* @__PURE__ */ new Map();
    if (statusRes.exitCode === 0) {
      for (const line of statusRes.stdout.split(/\r?\n/)) {
        const parsed = parsePorcelainLine(line);
        if (parsed) byPath.set(parsed.path, parsed);
      }
    }
    const baseRef = await this.resolveBaseRef(repoPath, sanitizeGitRef(baseBranch), signal);
    const numstatArgs = baseRef ? ["diff", "--numstat", baseRef] : ["diff", "--numstat", "HEAD"];
    let numstatRes = await this.run(this.gitBin, numstatArgs, { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal });
    if (numstatRes.exitCode !== 0 && !baseRef) {
      numstatRes = await this.run(this.gitBin, ["diff", "--numstat", "--cached"], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal });
    }
    if (numstatRes.exitCode === 0) {
      for (const line of numstatRes.stdout.split(/\r?\n/)) {
        const statRow = parseNumstatLine(line);
        if (!statRow) continue;
        const existing = byPath.get(statRow.path);
        if (existing) {
          existing.additions = statRow.additions;
          existing.deletions = statRow.deletions;
          if (statRow.binary) existing.binary = true;
        } else {
          byPath.set(statRow.path, {
            path: statRow.path,
            status: "M",
            additions: statRow.additions,
            deletions: statRow.deletions,
            ...statRow.binary ? { binary: true } : {}
          });
        }
      }
    }
    const files = [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
    let totalAdditions = 0;
    let totalDeletions = 0;
    for (const f of files) {
      totalAdditions += f.additions;
      totalDeletions += f.deletions;
    }
    return {
      branch,
      headSha,
      commitSubject,
      files,
      totalAdditions,
      totalDeletions
    };
  }
  async resolveBaseRef(repoPath, candidate, signal) {
    if (!candidate) return null;
    const res = await this.run(this.gitBin, ["rev-parse", "--verify", "--quiet", candidate], {
      cwd: repoPath,
      timeoutMs: 2e3,
      signal
    });
    return res.exitCode === 0 ? candidate : null;
  }
  async readUntrackedAsDiff(repoPath, relativePath, resolvedPath, maxLines, maxBytes, baseRef) {
    let fh;
    try {
      fh = await open6(resolvedPath, "r");
      const probeSize = Math.min(maxBytes + 4096, 256 * 1024);
      const buf = Buffer.alloc(probeSize);
      const { bytesRead } = await fh.read(buf, 0, probeSize, 0);
      const fileStat = await fh.stat();
      const slice = buf.subarray(0, bytesRead);
      const probeSlice = slice.subarray(0, Math.min(bytesRead, 8192));
      if (probeSlice.includes(0)) {
        return {
          repoPath,
          filePath: relativePath,
          ...baseRef ? { baseRef } : {},
          diff: "",
          lineCount: 0,
          byteLength: 0,
          truncated: false,
          isBinary: true,
          binary: true
        };
      }
      const rawText = slice.toString("utf8");
      const header = `--- /dev/null
+++ b/${relativePath}
@@ -0,0 +1 @@
`;
      const bodyLines = rawText.split(/\r?\n/).map((l) => `+${l}`).join("\n");
      const fullText = header + bodyLines + "\n";
      const bounded = truncateDiffText(fullText, maxLines, maxBytes);
      const truncated = bounded.truncated || fileStat.size > bytesRead;
      return {
        repoPath,
        filePath: relativePath,
        ...baseRef ? { baseRef } : {},
        diff: bounded.text,
        lineCount: bounded.lineCount,
        byteLength: bounded.byteLength,
        truncated,
        isBinary: false,
        binary: false
      };
    } catch (error) {
      return {
        repoPath,
        filePath: relativePath,
        ...baseRef ? { baseRef } : {},
        diff: "",
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: `Unable to read file: ${error.message}`
      };
    } finally {
      await fh?.close().catch(() => void 0);
    }
  }
};
async function discoverChildGitRepos(folderPath) {
  const out = [];
  try {
    const entries = await readdir8(folderPath, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith(".") || SKIP_DIRS2.has(entry.name)) continue;
      const childPath = join14(folderPath, entry.name);
      if (await hasGitMarker(childPath)) out.push({ name: entry.name, path: childPath });
    }
  } catch {
  }
  return out;
}
async function collectRecentFiles(root, limit, maxDepth) {
  const collected = [];
  async function walk(dir, depth) {
    if (depth > maxDepth || collected.length >= limit * 4) return;
    let entries;
    try {
      entries = await readdir8(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".") || SKIP_DIRS2.has(entry.name)) continue;
      const full = join14(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, depth + 1);
      } else if (entry.isFile()) {
        try {
          const info = await stat10(full);
          collected.push({
            path: relative(root, full).split(sep3).join("/"),
            mtimeMs: info.mtimeMs,
            size: info.size
          });
        } catch {
        }
      }
    }
  }
  await walk(root, 0);
  collected.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return collected.slice(0, limit);
}
function sanitizeGitRef(ref) {
  if (!ref) return null;
  const trimmed = ref.trim();
  if (!trimmed || trimmed.startsWith("-") || !GIT_REF_RE.test(trimmed)) return null;
  return trimmed;
}
function parsePorcelainLine(line) {
  if (line.length < 4) return null;
  const xy = line.slice(0, 2);
  let rawPath = line.slice(3).trim();
  if (!rawPath) return null;
  let previousPath;
  const arrowIdx = rawPath.indexOf(" -> ");
  if (arrowIdx !== -1) {
    previousPath = unquoteGitPath(rawPath.slice(0, arrowIdx));
    rawPath = rawPath.slice(arrowIdx + 4);
  }
  const path = unquoteGitPath(rawPath);
  const status = mapPorcelainStatus(xy);
  return {
    path,
    status,
    additions: 0,
    deletions: 0,
    ...previousPath ? { previousPath } : {}
  };
}
function mapPorcelainStatus(xy) {
  if (xy === "??") return "?";
  if (xy.includes("U") || xy === "AA" || xy === "DD") return "U";
  if (xy.includes("R")) return "R";
  if (xy.includes("C")) return "C";
  if (xy.includes("A")) return "A";
  if (xy.includes("D")) return "D";
  return "M";
}
function parseNumstatLine(line) {
  if (!line) return null;
  const parts = line.split("	");
  if (parts.length < 3) return null;
  const [addStr, delStr, ...rest] = parts;
  const rawPath = rest.join("	").trim();
  if (!rawPath) return null;
  const binary = addStr === "-" || delStr === "-";
  const additions = binary ? 0 : Number.parseInt(addStr, 10) || 0;
  const deletions = binary ? 0 : Number.parseInt(delStr, 10) || 0;
  return { path: unquoteGitPath(rawPath), additions, deletions, binary };
}
function unquoteGitPath(p) {
  return p.startsWith('"') && p.endsWith('"') ? p.slice(1, -1) : p;
}
function isGitBinaryDiff(diff) {
  return /^Binary files .+ differ$/m.test(diff) || /^GIT binary patch$/m.test(diff);
}
function truncateDiffText(raw, maxLines = MAX_DIFF_LINES, maxBytes = MAX_DIFF_BYTES) {
  const lines = raw.split("\n");
  let truncated = false;
  const kept = [];
  let bytes2 = 0;
  for (let i = 0; i < lines.length; i++) {
    if (i >= maxLines) {
      truncated = true;
      break;
    }
    const line = lines[i];
    const extra = Buffer.byteLength(line, "utf8") + (kept.length > 0 ? 1 : 0);
    if (bytes2 + extra > maxBytes) {
      if (kept.length === 0) {
        const sliced = sliceUtf8ToMaxBytes(line, maxBytes);
        kept.push(sliced);
        bytes2 = Buffer.byteLength(sliced, "utf8");
      }
      truncated = true;
      break;
    }
    kept.push(line);
    bytes2 += extra;
  }
  const text = kept.join("\n");
  return {
    text,
    lineCount: kept.length,
    byteLength: Buffer.byteLength(text, "utf8"),
    truncated
  };
}
function sliceUtf8ToMaxBytes(str3, maxBytes) {
  const buf = Buffer.from(str3, "utf8");
  if (buf.length <= maxBytes) return str3;
  let end = maxBytes;
  while (end > 0 && (buf[end] & 192) === 128) {
    end--;
  }
  return buf.subarray(0, end).toString("utf8");
}

// src/worker/team/safe-action-gate.ts
import { randomBytes as randomBytes3 } from "node:crypto";
import { appendFile, mkdir as mkdir6, readFile as readFile11, writeFile as writeFile6 } from "node:fs/promises";
import { dirname as dirname4, join as join15, resolve as resolve5, sep as sep4 } from "node:path";
var DEMAND_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
var NEEDS_YOU_DEDUP_TTL_MS = 6e4;
var SafeActionGate = class {
  homeOverride;
  configMgr;
  cliPath;
  run;
  host;
  teamCtlPath;
  log;
  now;
  onMutated;
  inFlightNeedsYou = /* @__PURE__ */ new Map();
  recentNeedsYou = /* @__PURE__ */ new Map();
  constructor(options) {
    this.homeOverride = options.teamHome;
    this.configMgr = options.configMgr;
    this.cliPath = options.cliPath ?? null;
    const limiter = options.limiter ?? new ExecLimiter(2, 5e3);
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts));
    this.host = options.host;
    this.teamCtlPath = resolve5(options.teamCtlPath);
    this.log = options.log ?? (() => void 0);
    this.now = options.now ?? Date.now;
    this.onMutated = options.onMutated ?? (() => void 0);
  }
  setCliPath(cliPath) {
    this.cliPath = cliPath;
  }
  getTeamHome() {
    return resolveTeamHome(this.homeOverride);
  }
  async createDemand(input) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (!title) throw new Error("Demand title is required.");
    const { config } = await this.configMgr.loadConfig();
    const team = (input.teamId ? config.teams.find((t) => t.id === input.teamId) : null) ?? getActiveTeam(config);
    const leadBot = typeof input.leadBot === "string" && input.leadBot.trim() || team?.leadRole.botName || "lead-bot";
    const teamId = typeof input.teamId === "string" && input.teamId.trim() || team?.id || void 0;
    const teamName = typeof input.teamName === "string" && input.teamName.trim() || team?.name || void 0;
    const targetSelections = Array.isArray(input.targetSelections) ? input.targetSelections.filter((s) => s && typeof s.workspaceName === "string" && Array.isArray(s.repos)).map((s) => ({
      workspaceName: s.workspaceName.trim(),
      workspacePath: String(s.workspacePath ?? "").trim(),
      mode: s.mode === "partial" ? "partial" : "all",
      repos: s.repos.filter((r) => r && typeof r.repoName === "string" && r.repoName.trim()).map((r) => ({
        repoName: r.repoName.trim(),
        repoPath: String(r.repoPath ?? "").trim(),
        isGit: r.isGit !== false
      }))
    })).filter((s) => s.workspaceName && s.repos.length > 0) : [];
    const derivedReposFromSelections = targetSelections.flatMap(
      (s) => s.mode === "all" && s.repos.length > 1 ? [s.workspaceName, ...s.repos.map((r) => r.repoName)] : s.repos.map((r) => r.repoName)
    );
    const targetRepos = [
      .../* @__PURE__ */ new Set([
        ...Array.isArray(input.targetRepos) ? input.targetRepos.map((r) => String(r).trim()).filter(Boolean) : [],
        ...derivedReposFromSelections
      ])
    ];
    const description = (input.description ?? input.initialBrief ?? "").trim() || void 0;
    const ts = this.now();
    const demandId = makeDemandId(title, ts);
    const dir = this.demandDir(demandId);
    const instructionFile = join15(dir, "lead-instruction.md");
    const demand = {
      id: demandId,
      title,
      leadBot,
      ...teamId ? { teamId } : {},
      ...teamName ? { teamName } : {},
      status: "discussing",
      round: 1,
      ...typeof input.itemNumber === "number" && Number.isInteger(input.itemNumber) && input.itemNumber > 0 ? { itemNumber: input.itemNumber } : {},
      ...description ? { description } : {},
      ...targetRepos.length > 0 ? { targetRepos } : {},
      ...targetSelections.length > 0 ? { targetSelections } : {},
      source: "team",
      createdAt: ts,
      updatedAt: ts
    };
    const cliBin = this.cliPath || "orca";
    const cliArgs = [
      "orchestration",
      "send",
      "--from",
      "owner",
      "--to",
      `bot:${leadBot}`,
      "--type",
      "handoff",
      "--chat",
      "new",
      "--subject",
      `[Team] ${title}`,
      "--body-file",
      instructionFile,
      "--json"
    ];
    if (input.dryRun) {
      return {
        dryRun: true,
        demand,
        dir,
        instructionFile,
        commandPreview: [cliBin, ...cliArgs]
      };
    }
    await writeJsonAtomic(join15(dir, "brief.json"), demand);
    if (description) {
      const entry = {
        id: makeEntryId("disc", ts),
        ts,
        role: "owner",
        author: "Owner",
        phase: "brief",
        content: description
      };
      await appendJsonl(join15(dir, "discussion.jsonl"), entry);
    }
    const instructionBody = buildLeadInstruction({
      demand,
      team,
      teamHome: this.getTeamHome(),
      teamCtlPath: this.teamCtlPath,
      rosterJson: JSON.stringify(team ?? config, null, 2),
      targetRepos,
      targetSelections
    });
    await mkdir6(dirname4(instructionFile), { recursive: true });
    await writeFile6(instructionFile, instructionBody, "utf8");
    let dispatchResult;
    if (!this.cliPath) {
      dispatchResult = { ok: false, message: "orca CLI not found; brief saved locally without dispatching." };
    } else {
      const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 1e4 });
      if (res.exitCode === 0) {
        dispatchResult = { ok: true, message: res.stdout.trim() || "Dispatched to Lead Bot." };
      } else {
        const msg = extractCliErrorMessage(res, "Failed to dispatch demand to Lead Bot.");
        this.log(`createDemand dispatch failed: ${msg}`);
        dispatchResult = { ok: false, message: msg };
      }
    }
    this.onMutated();
    return {
      dryRun: false,
      demand,
      dir,
      instructionFile,
      commandPreview: [cliBin, ...cliArgs],
      dispatchResult
    };
  }
  async respondNeedsYou(input) {
    if (!Number.isInteger(input.itemNumber) || input.itemNumber <= 0) {
      throw new Error("itemNumber must be a positive integer.");
    }
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
      throw new Error("expectedVersion must be a non-negative integer.");
    }
    const option = typeof input.option === "string" ? input.option.trim() : "";
    const comment = typeof input.comment === "string" ? input.comment.trim() : "";
    if (!option && !comment) {
      throw new Error("Provide either option or comment when responding.");
    }
    const combinedText = [option ? `Selected option: ${option}` : "", comment].filter(Boolean).join("\n");
    const cliBin = this.cliPath || "orca";
    const previewBot = input.leadBot?.trim() || "lead-bot";
    const buildSendArgs = (targetBot, version) => {
      const subjectLabel = option ? option.slice(0, 60) : comment.slice(0, 60);
      const body = [
        `Owner decision on Item #${input.itemNumber} (v${version}):`,
        ...option ? [`Selected option: ${option}`] : [],
        ...comment ? [`Comment: ${comment}`] : [],
        "",
        `Please record this owner decision on Item #${input.itemNumber} and continue execution.`
      ].join("\n");
      return [
        "orchestration",
        "send",
        "--from",
        "owner",
        "--to",
        `bot:${targetBot}`,
        "--type",
        "handoff",
        "--item",
        String(input.itemNumber),
        "--subject",
        `[Owner Decision #${input.itemNumber}] ${subjectLabel}`,
        "--body",
        body,
        "--json"
      ];
    };
    if (input.dryRun) {
      return {
        ok: true,
        dryRun: true,
        commandPreview: [cliBin, ...buildSendArgs(previewBot, input.expectedVersion)]
      };
    }
    if (!this.cliPath) {
      return { ok: false, message: "orca CLI is not available." };
    }
    const dedupKey = `${input.itemUid?.trim() || `num:${input.itemNumber}`}:v${input.expectedVersion}`;
    const nowTs = this.now();
    for (const [k, rec] of this.recentNeedsYou.entries()) {
      if (nowTs - rec.ts >= NEEDS_YOU_DEDUP_TTL_MS) this.recentNeedsYou.delete(k);
    }
    const cached = this.recentNeedsYou.get(dedupKey);
    if (cached) {
      return {
        ...cached.result,
        alreadySubmitted: true,
        message: cached.result.message || `\u5DF2\u63D0\u4EA4\u62CD\u677F\u56DE\u590D\uFF08Item #${input.itemNumber} v${input.expectedVersion}\uFF09\uFF0C\u6B63\u5728\u7B49\u5F85 Bot \u540C\u6B65\u72B6\u6001\u3002`
      };
    }
    const pending = this.inFlightNeedsYou.get(dedupKey);
    if (pending) {
      const awaited = await pending;
      return awaited.ok ? { ...awaited, alreadySubmitted: true } : awaited;
    }
    const executeRespond = async () => {
      const showArgs = input.itemUid?.trim() ? ["bot", "item", "show", "--id", input.itemUid.trim(), "--json"] : ["bot", "item", "show", String(input.itemNumber), "--json"];
      const showRes = await this.run(this.cliPath, showArgs, { timeoutMs: 5e3 });
      if (showRes.exitCode !== 0) {
        return { ok: false, message: extractCliErrorMessage(showRes, "Failed to load latest item version.") };
      }
      const parsedShow = parseJsonOutput(showRes.stdout);
      const showItem = parsedShow?.result?.item ?? parsedShow?.item;
      const latestVersion = showItem?.version;
      if (typeof latestVersion === "number" && latestVersion !== input.expectedVersion) {
        return {
          ok: false,
          conflict: true,
          latestVersion,
          message: `Version conflict: expected v${input.expectedVersion}, latest is v${latestVersion}. Refresh before retrying.`
        };
      }
      const { config } = await this.configMgr.loadConfig();
      const targetBot = showItem?.owner?.name?.trim() || showItem?.assignee?.name?.trim() || input.leadBot?.trim() || getActiveTeam(config)?.leadRole.botName?.trim() || "";
      if (!targetBot) {
        return {
          ok: false,
          message: `Cannot identify the owning bot for Item #${input.itemNumber}. Please reply directly in the bot's Orca chat.`
        };
      }
      const sendArgs = buildSendArgs(targetBot, latestVersion ?? input.expectedVersion);
      const sendRes = await this.run(this.cliPath, sendArgs, { timeoutMs: 1e4 });
      if (sendRes.exitCode !== 0) {
        const errMsg = extractCliErrorMessage(sendRes, `Failed to deliver decision to bot "${targetBot}".`);
        this.log(`respondNeedsYou failed for item #${input.itemNumber} (bot:${targetBot}): ${errMsg}`);
        return {
          ok: false,
          commandPreview: [cliBin, ...sendArgs],
          message: errMsg
        };
      }
      if (input.demandId && DEMAND_ID_RE.test(input.demandId)) {
        await this.tryAppendDecision(input.demandId, "\u4F60", combinedText);
      }
      await this.tryAppendItemOwnerNote({
        itemUid: input.itemUid,
        itemNumber: input.itemNumber,
        botName: targetBot,
        content: combinedText
      });
      this.onMutated();
      const okResult = {
        ok: true,
        latestVersion: typeof latestVersion === "number" ? latestVersion : void 0,
        deliveredToBot: targetBot,
        commandPreview: [cliBin, ...sendArgs],
        message: `\u5DF2\u5C06\u62CD\u677F\u56DE\u590D\u9001\u8FBE ${targetBot}\uFF08Item #${input.itemNumber}\uFF09\uFF0C\u6B63\u5728\u540C\u6B65\u6700\u65B0\u72B6\u6001\u3002`
      };
      this.recentNeedsYou.set(dedupKey, { ts: this.now(), result: okResult });
      return okResult;
    };
    const promise = executeRespond();
    this.inFlightNeedsYou.set(dedupKey, promise);
    try {
      return await promise;
    } finally {
      this.inFlightNeedsYou.delete(dedupKey);
    }
  }
  async updateDemandStatus(input) {
    const dir = this.demandDir(input.demandId);
    const briefPath = join15(dir, "brief.json");
    let brief;
    try {
      brief = JSON.parse(await readFile11(briefPath, "utf8"));
    } catch {
      throw new Error(`Demand "${input.demandId}" not found.`);
    }
    const ts = this.now();
    const actor = input.actor?.trim() || "Owner";
    const note = input.note?.trim() || "";
    if (input.action === "accept") {
      brief = {
        ...brief,
        status: "delivered",
        updatedAt: ts
      };
      if (input.dryRun) {
        return { demand: brief, dryRun: true };
      }
      const entry2 = {
        id: makeEntryId("disc", ts),
        ts,
        role: "owner",
        author: actor,
        phase: "decision",
        content: note ? `Accepted delivery: ${note}` : "Accepted delivery."
      };
      await writeJsonAtomic(briefPath, brief);
      await appendJsonl(join15(dir, "discussion.jsonl"), entry2);
      this.onMutated();
      return { demand: brief, entry: entry2, dryRun: false };
    }
    if (input.action !== "rework") {
      throw new Error(`Invalid action "${String(input.action)}". Expected "accept" or "rework".`);
    }
    const nextRound = (typeof brief.round === "number" && brief.round >= 1 ? brief.round : 1) + 1;
    const { config } = await this.configMgr.loadConfig();
    const team = (brief.teamId ? config.teams.find((t) => t.id === brief.teamId) : null) ?? getActiveTeam(config);
    const leadBot = brief.leadBot?.trim() || team?.leadRole.botName || "lead-bot";
    brief = {
      ...brief,
      leadBot,
      status: "developing",
      round: nextRound,
      updatedAt: ts
    };
    const reworkFile = join15(dir, `rework-r${nextRound}.md`);
    const cliBin = this.cliPath || "orca";
    const cliArgs = [
      "orchestration",
      "send",
      "--from",
      "owner",
      "--to",
      `bot:${leadBot}`,
      "--type",
      "handoff",
      ...typeof brief.itemNumber === "number" && Number.isInteger(brief.itemNumber) && brief.itemNumber > 0 ? ["--item", String(brief.itemNumber)] : [],
      "--subject",
      `[Team Rework R${nextRound}] ${brief.title}`,
      "--body-file",
      reworkFile,
      "--json"
    ];
    if (input.dryRun) {
      return {
        demand: brief,
        dryRun: true,
        instructionFile: reworkFile,
        commandPreview: [cliBin, ...cliArgs]
      };
    }
    const entry = {
      id: makeEntryId("disc", ts),
      ts,
      role: "owner",
      author: actor,
      phase: "decision",
      content: note ? `Requested rework (round ${nextRound}): ${note}` : `Requested rework (round ${nextRound}).`
    };
    await writeJsonAtomic(briefPath, brief);
    await appendJsonl(join15(dir, "discussion.jsonl"), entry);
    const reworkBody = buildReworkInstruction({
      demand: brief,
      team,
      note: note || "Owner requested rework.",
      teamHome: this.getTeamHome(),
      teamCtlPath: this.teamCtlPath
    });
    await mkdir6(dirname4(reworkFile), { recursive: true });
    await writeFile6(reworkFile, reworkBody, "utf8");
    let dispatchResult;
    if (!this.cliPath) {
      dispatchResult = { ok: false, message: "orca CLI not found; rework recorded locally without waking Lead Bot." };
    } else {
      const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 1e4 });
      if (res.exitCode === 0) {
        dispatchResult = { ok: true, message: res.stdout.trim() || `Notified Lead Bot (${leadBot}) for R${nextRound} rework.` };
      } else {
        const msg = extractCliErrorMessage(res, `Failed to notify Lead Bot (${leadBot}) for rework.`);
        this.log(`rework dispatch failed: ${msg}`);
        dispatchResult = { ok: false, message: msg };
      }
    }
    this.onMutated();
    return {
      demand: brief,
      entry,
      dryRun: false,
      instructionFile: reworkFile,
      commandPreview: [cliBin, ...cliArgs],
      dispatchResult
    };
  }
  async offerCreateBot(input) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const purpose = typeof input.purpose === "string" ? input.purpose.trim() : "";
    if (!name || name.length > 64 || /[\r\n\0]/.test(name)) {
      throw new Error("Bot name is required (1-64 characters, single line).");
    }
    if (!purpose || purpose.length > 400 || /[\0]/.test(purpose)) {
      throw new Error("Bot purpose / responsibility is required (1-400 characters).");
    }
    const agent = typeof input.agent === "string" ? input.agent.trim() : "";
    const worktrees = Array.isArray(input.worktrees) ? input.worktrees.map((w) => String(w).trim()).filter((w) => w && !w.includes("\0")) : [];
    const cliBin = this.cliPath || "orca";
    const cliArgs = ["bot", "create", "--offer", "--name", name, "--purpose", purpose];
    if (agent) cliArgs.push("--agent", agent);
    for (const wt of worktrees) cliArgs.push("--worktree", wt);
    cliArgs.push("--json");
    if (input.dryRun) {
      return {
        ok: true,
        dryRun: true,
        commandPreview: [cliBin, ...cliArgs]
      };
    }
    if (!this.cliPath) {
      return {
        ok: false,
        dryRun: false,
        commandPreview: [cliBin, ...cliArgs],
        message: "orca CLI is not available."
      };
    }
    const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 1e4 });
    if (res.exitCode === 0) {
      return {
        ok: true,
        dryRun: false,
        commandPreview: [cliBin, ...cliArgs],
        message: res.stdout.trim() || `\u5DF2\u53D1\u9001\u521B\u5EFA Bot\u300C${name}\u300D\u7684\u5BA1\u6279\u5361\u7247\uFF0C\u8BF7\u5728 Orca \u4E2D\u786E\u8BA4\u3002`
      };
    }
    return {
      ok: false,
      dryRun: false,
      commandPreview: [cliBin, ...cliArgs],
      message: extractCliErrorMessage(res, `Failed to create bot "${name}".`)
    };
  }
  async openBotChat(input) {
    const botName = typeof input.botName === "string" ? input.botName.trim() : "";
    const chatId = typeof input.chatId === "string" ? input.chatId.trim() : "";
    if (!botName || !chatId || /[\r\n\0]/.test(botName) || /[\r\n\0]/.test(chatId) || botName.length > 120 || chatId.length > 160) {
      return { opened: false, reason: "Invalid botName or chatId." };
    }
    if (!this.cliPath) {
      return { opened: false, reason: "orca CLI is not available." };
    }
    const res = await this.run(this.cliPath, ["bot", "chats", "open", chatId, "--bot", botName, "--focus", "--json"], {
      timeoutMs: 8e3
    });
    if (res.exitCode === 0) return { opened: true };
    return { opened: false, reason: extractCliErrorMessage(res, `Failed to open chat "${chatId}" for bot "${botName}".`) };
  }
  async openFileInOrca(input) {
    const rawPath = typeof input.path === "string" ? input.path.trim() : "";
    if (!rawPath || rawPath.includes("\0")) {
      return { opened: false, reason: "Invalid file path." };
    }
    if (!this.host || !this.host.has("editor.open")) {
      return { opened: false, reason: "Orca host does not expose editor.open." };
    }
    let workspaceId = typeof input.workspaceId === "string" ? input.workspaceId.trim() : "";
    if (!workspaceId && this.host.has("workspace.list")) {
      try {
        const listed = await this.host.call("workspace.list", {});
        const normTarget = resolve5(rawPath);
        const match = (listed.workspaces ?? []).find(
          (w) => w.path && (normTarget === resolve5(w.path) || normTarget.startsWith(resolve5(w.path) + sep4))
        );
        workspaceId = match?.id ?? listed.workspaces?.[0]?.id ?? "";
      } catch {
      }
    }
    if (!workspaceId) {
      return { opened: false, reason: "No matching Orca workspaceId found for file." };
    }
    try {
      await this.host.call("editor.open", { workspaceId, path: rawPath });
      return { opened: true };
    } catch (error) {
      return { opened: false, reason: error instanceof Error ? error.message : String(error) };
    }
  }
  demandDir(demandId) {
    if (typeof demandId !== "string" || !DEMAND_ID_RE.test(demandId) || demandId.includes("..")) {
      throw new Error(`Invalid demand id "${String(demandId ?? "")}".`);
    }
    const root = join15(this.getTeamHome(), "demands");
    const dir = resolve5(root, demandId);
    if (!dir.startsWith(root + sep4)) {
      throw new Error(`Invalid demand path "${demandId}".`);
    }
    return dir;
  }
  async tryAppendDecision(demandId, author, content) {
    try {
      const dir = this.demandDir(demandId);
      const briefPath = join15(dir, "brief.json");
      const brief = JSON.parse(await readFile11(briefPath, "utf8"));
      const ts = this.now();
      const entry = {
        id: makeEntryId("disc", ts),
        ts,
        role: "owner",
        author,
        phase: "decision",
        content
      };
      await appendJsonl(join15(dir, "discussion.jsonl"), entry);
      brief.updatedAt = ts;
      if (brief.status === "needs_you") brief.status = "developing";
      await writeJsonAtomic(briefPath, brief);
    } catch {
    }
  }
  async tryAppendItemOwnerNote(params) {
    try {
      const key = params.itemUid?.trim() ? params.itemUid.trim().replace(/[^A-Za-z0-9._-]/g, "_") : `item-${params.itemNumber}`;
      const noteFile = join15(this.getTeamHome(), "item-notes", `${key}.jsonl`);
      const ts = this.now();
      const entry = {
        id: makeEntryId("owner", ts),
        ts,
        role: "owner",
        author: "\u4F60",
        phase: "decision",
        content: params.content,
        botName: params.botName
      };
      await appendJsonl(noteFile, entry);
    } catch {
    }
  }
};
function makeDemandId(title, ts) {
  const d = new Date(ts);
  const stamp = [
    d.getUTCFullYear(),
    String(d.getUTCMonth() + 1).padStart(2, "0"),
    String(d.getUTCDate()).padStart(2, "0"),
    "-",
    String(d.getUTCHours()).padStart(2, "0"),
    String(d.getUTCMinutes()).padStart(2, "0"),
    String(d.getUTCSeconds()).padStart(2, "0")
  ].join("");
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
  const rand = randomBytes3(3).toString("hex");
  return slug ? `dem-${stamp}-${slug}-${rand}` : `dem-${stamp}-${rand}`;
}
function makeEntryId(prefix, ts) {
  return `${prefix}_${ts.toString(36)}_${randomBytes3(4).toString("hex")}`;
}
async function appendJsonl(filePath, record) {
  await mkdir6(dirname4(filePath), { recursive: true });
  await appendFile(filePath, JSON.stringify(record) + "\n", "utf8");
}
function buildLeadInstruction(params) {
  const { demand, team, teamHome, teamCtlPath, rosterJson, targetRepos, targetSelections } = params;
  const sampleRole = team?.roles[0]?.id || "worker";
  const leadRoleName = team?.leadRole.name || "Lead";
  const targetSection = [];
  if (targetSelections.length > 0) {
    targetSection.push("## Target Projects & Sub-Apps", "");
    for (const sel of targetSelections) {
      const scopeTag = sel.mode === "all" ? "entire project" : `partial (${sel.repos.length} sub-apps)`;
      targetSection.push(`- **${sel.workspaceName}** (${scopeTag}, \`${sel.workspacePath}\`):`);
      for (const r of sel.repos) {
        targetSection.push(`  - \`${r.repoName}\` (\`${r.repoPath}\`, ${r.isGit ? "git" : "folder"})`);
      }
    }
    targetSection.push("");
  } else if (targetRepos.length > 0) {
    targetSection.push(`- **Target Projects/Repos**: ${targetRepos.map((r) => `\`${r}\``).join(", ")}`, "");
  }
  const roleLines = [];
  if (team && team.roles.length > 0) {
    const squadRepos = collectTeamBoundRepos(team);
    roleLines.push("## Squad Roles & Effective Repositories", "");
    if (squadRepos.length > 0) {
      roleLines.push(
        `- **Squad Default Repos**: ${squadRepos.map((r) => `\`${r.repoName}\` (\`${r.repoPath}\`)`).join(", ")}`
      );
    }
    for (const role of [...team.roles].sort((a, b) => a.order - b.order)) {
      const modeTag = role.bindingMode === "existing-bot" && role.boundBotName ? `bound Bot: \`${role.boundBotName}\`` : "virtual-worker (dispatch on demand)";
      const { repos, inherited } = resolveEffectiveRoleRepos(team, role);
      const repoDesc = repos.length > 0 ? `${repos.map((r) => `\`${r.repoName}\``).join(", ")}${inherited ? " (inherited from squad)" : ""}` : "no repo bound";
      roleLines.push(`- **${role.name}** (\`${role.id}\`, ${modeTag}): ${role.responsibility} \u2014 Repos: ${repoDesc}`);
    }
    roleLines.push("");
  }
  return [
    `# [Team] ${demand.title}`,
    "",
    `- **Demand ID**: \`${demand.id}\``,
    ...demand.teamName ? [`- **Team**: ${demand.teamName}${demand.teamId ? ` (\`${demand.teamId}\`)` : ""}`] : [],
    `- **Lead Role / Bot**: ${leadRoleName} (\`${demand.leadBot}\`)`,
    `- **ORCA_TEAM_HOME**: \`${teamHome}\``,
    `- **team-ctl CLI**: \`${teamCtlPath}\``,
    "",
    ...targetSection,
    ...demand.description ? ["## Requirement Description", "", demand.description, ""] : [],
    ...roleLines,
    "## Execution Contract",
    "",
    "- Roles marked `virtual-worker` are lightweight on-demand roles (not standalone bots): coordinate them by dispatching workers (`orca orchestration worker-start`) or running structured role reviews before implementation.",
    "- **Worker Title Prefix (Required)**: When dispatching a worker via `orca orchestration worker-start`, prefix the task title with `[<RoleName>]` (e.g. `[\u4EA7\u54C1] ...`, `[\u7814\u53D1] ...`, `[\u6D4B\u8BD5] ...`, `[\u5B89\u5168] ...`) so OrcaWorld attributes discussions, ledger steps, and swimlane nodes to the exact squad role.",
    "- Roles with empty `repos` inherit the squad default repositories listed above.",
    "- Record key role discussions, agreed consensus, execution milestones, and delivery metadata via `team-ctl` so OrcaWorld updates the live swimlane and consensus card.",
    "",
    "## Team Roster (`team.json`)",
    "",
    "```json",
    rosterJson,
    "```",
    "",
    "## Collaboration Commands",
    "",
    "Record discussion, consensus, work progress, and delivery using `team-ctl`:",
    "",
    "```sh",
    `node "${teamCtlPath}" discuss --demand "${demand.id}" --role "${leadRoleName}" --author "${demand.leadBot}" --phase discuss --text "<summary>"`,
    `node "${teamCtlPath}" consensus --demand "${demand.id}" --repos "<r1,r2>" --tasks "${sampleRole}:<task1>" --criteria "<c1|c2>"`,
    `node "${teamCtlPath}" work --demand "${demand.id}" --role "${sampleRole}" --step "<step>" --summary "<summary>"`,
    `node "${teamCtlPath}" delivery --demand "${demand.id}" --repo-name "<name>" --repo-path "<path>" --branch "<branch>" --test-passed true`,
    "```",
    ""
  ].join("\n");
}
function buildReworkInstruction(params) {
  const { demand, team, note, teamHome, teamCtlPath } = params;
  const sampleRole = team?.roles[0]?.id || "worker";
  return [
    `# [Team Rework R${demand.round}] ${demand.title}`,
    "",
    `- **Demand ID**: \`${demand.id}\``,
    ...demand.teamName ? [`- **Team**: ${demand.teamName}`] : [],
    `- **Round**: R${demand.round}`,
    `- **Lead Bot**: \`${demand.leadBot}\``,
    `- **ORCA_TEAM_HOME**: \`${teamHome}\``,
    "",
    "## Owner Rework Feedback",
    "",
    note,
    "",
    "## Next Steps",
    "",
    "Address the feedback above, update progress via `team-ctl`, and refresh delivery verification:",
    "",
    "```sh",
    `node "${teamCtlPath}" discuss --demand "${demand.id}" --role "${team?.leadRole.name || "Lead"}" --author "${demand.leadBot}" --phase discuss --text "<rework plan>"`,
    `node "${teamCtlPath}" work --demand "${demand.id}" --role "${sampleRole}" --step "rework-r${demand.round}" --summary "<summary>"`,
    "```",
    ""
  ].join("\n");
}

// src/worker/team/index.ts
var TeamEngine = class {
  limiter;
  configMgr;
  gitVerifier;
  aggregator;
  actionGate;
  host;
  broadcast;
  knownWorkspaceRoots = /* @__PURE__ */ new Set();
  constructor(options) {
    this.host = options.orca.host;
    this.broadcast = options.broadcast ?? (() => void 0);
    const log = (msg) => options.orca.log(`[orca-world:team] ${msg}`);
    const defaultTeamCtl = resolve6(fileURLToPath(new URL("../../bin/team-ctl.mjs", import.meta.url)));
    this.limiter = new ExecLimiter(2, 5e3);
    this.configMgr = new TeamConfigMgr({
      teamHome: options.teamHome,
      cliPath: options.cliPath,
      limiter: this.limiter,
      log
    });
    this.gitVerifier = new GitVerifier({ limiter: this.limiter });
    this.aggregator = new DemandAggregator({
      teamHome: options.teamHome,
      configMgr: this.configMgr,
      gitVerifier: this.gitVerifier,
      cliPath: options.cliPath,
      limiter: this.limiter,
      host: options.orca.host,
      idleTimeoutMs: options.idleTimeoutMs,
      broadcast: (event, payload) => this.broadcast(event, payload),
      log
    });
    this.actionGate = new SafeActionGate({
      teamHome: options.teamHome,
      configMgr: this.configMgr,
      cliPath: options.cliPath,
      limiter: this.limiter,
      host: options.orca.host,
      teamCtlPath: options.teamCtlPath ?? defaultTeamCtl,
      log,
      onMutated: () => this.aggregator.notifyMutation()
    });
  }
  setCliPath(cliPath) {
    this.configMgr.setCliPath(cliPath);
    this.aggregator.setCliPath(cliPath);
    this.actionGate.setCliPath(cliPath);
  }
  connectClient(clientId) {
    this.aggregator.connectClient(clientId);
  }
  disconnectClient(clientId) {
    this.aggregator.disconnectClient(clientId);
  }
  onAgentStatusChanged(event) {
    this.aggregator.onAgentStatusChanged(event);
  }
  stop() {
    this.aggregator.stop();
  }
  async handleRpc(method, rawInput, context) {
    const res = await this.dispatchRpc(method, rawInput, context);
    return toStrictJson(res);
  }
  async dispatchRpc(method, rawInput, context) {
    const canonicalClientId = (reqClientId) => {
      const fromPanel = context?.panelId?.trim();
      if (fromPanel) return fromPanel;
      const fromContext = context?.clientId?.trim();
      if (fromContext) return fromContext;
      const fromReq = typeof reqClientId === "string" ? reqClientId.trim() : "";
      return fromReq || void 0;
    };
    try {
      const input = rawInput && typeof rawInput === "object" ? rawInput : {};
      switch (method) {
        case "team.connect": {
          const req = input;
          if (context?.transport === "http") {
            this.aggregator.touchActivity();
            const snapshot2 = await this.aggregator.getSnapshot({ forceRefresh: false });
            return {
              ok: true,
              result: { connected: true, clientId: req.clientId || "dashboard-sse", snapshot: snapshot2 }
            };
          }
          const clientId = canonicalClientId(req.clientId) ?? `client-${Date.now()}`;
          this.aggregator.connectClient(clientId);
          const snapshot = await this.aggregator.getSnapshot({ forceRefresh: false });
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath);
          }
          return { ok: true, result: { connected: true, clientId, snapshot } };
        }
        case "team.disconnect": {
          const req = input;
          if (context?.transport === "http") {
            return { ok: true, result: { disconnected: true } };
          }
          const clientId = canonicalClientId(req.clientId);
          if (clientId) this.aggregator.disconnectClient(clientId);
          return { ok: true, result: { disconnected: true } };
        }
        case "team.getConfig": {
          this.aggregator.touchActivity();
          const result = await this.configMgr.loadConfig();
          return { ok: true, result };
        }
        case "team.saveConfig": {
          this.aggregator.touchActivity();
          const req = input;
          const saved = await this.configMgr.saveConfig(req.config, {
            syncToBots: req.syncToBots !== false
          });
          this.broadcast("team.configChanged", { config: saved.config, updatedAt: saved.savedAt });
          this.aggregator.notifyMutation();
          return { ok: true, result: saved };
        }
        case "team.scanRepos": {
          this.aggregator.touchActivity();
          const hostRoots = await this.collectHostWorkspaceRoots();
          const scanned = await this.configMgr.scanRepos({
            roots: hostRoots.length > 0 ? hostRoots : void 0,
            signal: context?.signal
          });
          for (const g of scanned.groups) this.knownWorkspaceRoots.add(g.workspacePath);
          for (const r of scanned.repos) {
            this.knownWorkspaceRoots.add(r.workspacePath);
            this.knownWorkspaceRoots.add(r.repoPath);
          }
          return { ok: true, result: scanned };
        }
        case "team.offerCreateBot": {
          this.aggregator.touchActivity();
          const req = input;
          const offered = await this.actionGate.offerCreateBot(req);
          return { ok: true, result: offered };
        }
        case "team.openWorkspace": {
          this.aggregator.touchActivity();
          const req = input;
          const opened = await this.openWorkspaceInOrca(req);
          return { ok: true, result: opened };
        }
        case "team.openChat": {
          this.aggregator.touchActivity();
          const req = input;
          const opened = await this.actionGate.openBotChat(req);
          return { ok: true, result: opened };
        }
        case "demands.snapshot": {
          const req = input;
          if (context?.transport !== "http") {
            const clientId = canonicalClientId();
            if (clientId) this.aggregator.connectClient(clientId);
          }
          const snapshot = await this.aggregator.getSnapshot({
            demandId: req.demandId,
            forceRefresh: req.forceRefresh
          });
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath);
          }
          return { ok: true, result: snapshot };
        }
        case "demands.getDetail": {
          const req = input;
          const detail = await this.aggregator.getDetail(req.demandId, context?.signal);
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath);
          }
          return { ok: true, result: detail };
        }
        case "demands.create": {
          this.aggregator.touchActivity();
          const req = input;
          const created = await this.actionGate.createDemand(req);
          if (!created.dryRun) {
            this.broadcast("demands.changed", { demandId: created.demand.id, updatedAt: Date.now() });
          }
          return { ok: true, result: created };
        }
        case "demands.updateStatus": {
          this.aggregator.touchActivity();
          const req = input;
          const updated = await this.actionGate.updateDemandStatus(req);
          if (!updated.dryRun) {
            this.broadcast("demands.changed", { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt });
          }
          return { ok: true, result: updated };
        }
        case "demands.dismissDemo": {
          this.aggregator.dismissDemo();
          return { ok: true, result: { dismissed: true } };
        }
        case "git.readFileDiff": {
          this.aggregator.touchActivity();
          const req = input;
          const allowed = await this.verifyAllowedRepoPath(req.repoPath, context?.signal);
          if (!allowed.ok) {
            return {
              ok: false,
              error: {
                code: "repo_not_allowed",
                message: allowed.error
              }
            };
          }
          const diff = await this.gitVerifier.readFileDiff({
            repoPath: req.repoPath,
            filePath: req.filePath,
            baseBranch: req.baseBranch,
            baseRef: req.baseRef,
            maxLines: req.maxLines,
            maxBytes: req.maxBytes,
            signal: context?.signal
          });
          return { ok: true, result: diff };
        }
        case "needsYou.respond": {
          this.aggregator.touchActivity();
          const req = input;
          const resp = await this.actionGate.respondNeedsYou(req);
          if (resp.ok && !resp.dryRun) {
            this.broadcast("demands.changed", { demandId: req.demandId, updatedAt: Date.now() });
          }
          return { ok: true, result: resp };
        }
        case "needsYou.approve": {
          this.aggregator.touchActivity();
          const req = input;
          if (typeof req.itemNumber === "number" && typeof req.expectedVersion === "number") {
            const itemResponse = await this.actionGate.respondNeedsYou({
              itemNumber: req.itemNumber,
              expectedVersion: req.expectedVersion,
              option: "Approve",
              comment: req.comment,
              demandId: req.demandId,
              dryRun: req.dryRun
            });
            if (req.dryRun || itemResponse.conflict || !itemResponse.ok) {
              return {
                ok: true,
                result: {
                  itemResponse,
                  dryRun: itemResponse.dryRun,
                  conflict: itemResponse.conflict,
                  latestVersion: itemResponse.latestVersion,
                  commandPreview: itemResponse.commandPreview
                }
              };
            }
          }
          if (req.dryRun) {
            return { ok: true, result: { dryRun: true } };
          }
          const updated = await this.actionGate.updateDemandStatus({
            demandId: req.demandId,
            action: "accept",
            note: req.comment,
            actor: req.actor
          });
          this.broadcast("demands.changed", { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt });
          return { ok: true, result: updated };
        }
        case "needsYou.reject": {
          this.aggregator.touchActivity();
          const req = input;
          if (typeof req.itemNumber === "number" && typeof req.expectedVersion === "number") {
            const itemResponse = await this.actionGate.respondNeedsYou({
              itemNumber: req.itemNumber,
              expectedVersion: req.expectedVersion,
              option: "Reject / Rework",
              comment: req.reason,
              demandId: req.demandId,
              dryRun: req.dryRun
            });
            if (req.dryRun || itemResponse.conflict || !itemResponse.ok) {
              return {
                ok: true,
                result: {
                  itemResponse,
                  dryRun: itemResponse.dryRun,
                  conflict: itemResponse.conflict,
                  latestVersion: itemResponse.latestVersion,
                  commandPreview: itemResponse.commandPreview
                }
              };
            }
          }
          if (req.dryRun) {
            return { ok: true, result: { dryRun: true } };
          }
          const updated = await this.actionGate.updateDemandStatus({
            demandId: req.demandId,
            action: "rework",
            note: req.reason,
            actor: req.actor
          });
          this.broadcast("demands.changed", { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt });
          return { ok: true, result: updated };
        }
        case "editor.openFile": {
          this.aggregator.touchActivity();
          const req = input;
          const opened = await this.actionGate.openFileInOrca(req);
          return { ok: true, result: opened };
        }
      }
    } catch (error) {
      return {
        ok: false,
        error: {
          code: "action_failed",
          message: error instanceof Error ? error.message : String(error)
        }
      };
    }
  }
  async openWorkspaceInOrca(req) {
    if (!this.host.has("workspace.open")) {
      return { opened: false, reason: "Orca host does not expose workspace.open." };
    }
    const requestedId = typeof req.workspaceId === "string" ? req.workspaceId.trim() : "";
    const requestedPath = typeof req.repoPath === "string" ? req.repoPath.trim() : "";
    if (!requestedId && !requestedPath) {
      return { opened: false, reason: "workspaceId or repoPath is required." };
    }
    if (requestedId) {
      try {
        await this.host.call("workspace.open", { workspaceId: requestedId });
        return { opened: true, workspaceId: requestedId };
      } catch (err) {
        if (!requestedPath) {
          return { opened: false, reason: err instanceof Error ? err.message : String(err) };
        }
      }
    }
    if (requestedPath && this.host.has("workspace.list")) {
      try {
        const listed = await this.host.call("workspace.list", {});
        const normTarget = resolve6(requestedPath);
        const targetParent = dirname5(normTarget);
        const workspaces = listed?.workspaces ?? [];
        const exact = workspaces.find((w) => typeof w.path === "string" && resolve6(w.path) === normTarget);
        const matched = exact ?? workspaces.find((w) => {
          if (typeof w.path !== "string" || !w.path.trim()) return false;
          const wsPath = resolve6(w.path);
          if (normTarget.startsWith(wsPath + sep5)) return true;
          if (normTarget !== targetParent && dirname5(wsPath) === normTarget) return true;
          return false;
        });
        if (matched?.id) {
          await this.host.call("workspace.open", { workspaceId: matched.id });
          return { opened: true, workspaceId: matched.id };
        }
      } catch (err) {
        return { opened: false, reason: err instanceof Error ? err.message : String(err) };
      }
    }
    return { opened: false, reason: "No matching Orca workspace found." };
  }
  async collectHostWorkspaceRoots() {
    const out = [];
    if (!this.host.has("workspace.list")) return out;
    try {
      const listed = await this.host.call("workspace.list", {});
      for (const ws of listed?.workspaces ?? []) {
        if (typeof ws?.path === "string" && ws.path.trim()) {
          out.push(ws.path.trim());
        }
      }
    } catch {
    }
    return out;
  }
  async verifyAllowedRepoPath(repoPath, signal) {
    const roots = new Set(this.knownWorkspaceRoots);
    const { config } = await this.configMgr.loadConfig();
    for (const team of config.teams) {
      for (const role of team.roles) {
        for (const repo of role.repos) {
          if (repo.repoPath) roots.add(repo.repoPath);
          if (repo.workspacePath) roots.add(repo.workspacePath);
        }
      }
    }
    for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
      roots.add(wsPath);
      this.knownWorkspaceRoots.add(wsPath);
    }
    for (const deliveryPath of await this.aggregator.getKnownDeliveryPaths()) {
      roots.add(deliveryPath);
    }
    const fastCheck = isRepoPathAllowed(repoPath, roots);
    if (fastCheck.ok) return fastCheck;
    for (const wsPath of await this.collectHostWorkspaceRoots()) {
      roots.add(wsPath);
      this.knownWorkspaceRoots.add(wsPath);
    }
    try {
      const scanned = await this.configMgr.scanRepos({ signal });
      for (const g of scanned.groups) {
        roots.add(g.workspacePath);
        this.knownWorkspaceRoots.add(g.workspacePath);
      }
      for (const r of scanned.repos) {
        roots.add(r.workspacePath);
        roots.add(r.repoPath);
        this.knownWorkspaceRoots.add(r.workspacePath);
        this.knownWorkspaceRoots.add(r.repoPath);
      }
    } catch {
    }
    return isRepoPathAllowed(repoPath, roots);
  }
};

// src/worker/update/update-check.ts
import { readFile as readFile12 } from "node:fs/promises";
import { join as join16 } from "node:path";
var CHECK_EVERY_MS = 6 * 60 * 60 * 1e3;
var RECHECK_NO_UPDATE_MS = 10 * 60 * 1e3;
var RETRY_FAILED_MS = 30 * 60 * 1e3;
var FETCH_TIMEOUT_MS = 8e3;
function installedKey(rootDir) {
  const match = rootDir.match(/[\\/]plugins[\\/]([a-z0-9][a-z0-9-]*\.[a-z0-9][a-z0-9-]*)(?:[\\/]|$)/i);
  return match && !match[1].startsWith("local.") ? match[1] : null;
}
function githubRepo(url) {
  const match = url?.match(/^https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(?:\.git)?\/?$/);
  return match ? `${match[1]}/${match[2]}` : null;
}
function compareVersions(a, b) {
  const parse = (v) => {
    const [core, pre] = v.replace(/^v/i, "").split("-", 2);
    return { nums: core.split(".").map((n) => Number.parseInt(n, 10) || 0), pre: pre ?? null };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) {
    const d = (x.nums[i] ?? 0) - (y.nums[i] ?? 0);
    if (d) return Math.sign(d);
  }
  if (x.pre === y.pre) return 0;
  return x.pre === null ? 1 : y.pre === null ? -1 : x.pre < y.pre ? -1 : 1;
}
var UpdateChecker = class {
  constructor(rootDir, enabled, fetcher = fetch, now = Date.now) {
    this.rootDir = rootDir;
    this.enabled = enabled;
    this.fetcher = fetcher;
    this.now = now;
  }
  cached = null;
  /** The last release GitHub sent and its ETag, reused when GitHub answers 304 Not Modified. */
  lastRelease = null;
  manifest = null;
  async readManifest() {
    this.manifest ??= JSON.parse(await readFile12(join16(this.rootDir, "orca-plugin.json"), "utf8"));
    return this.manifest;
  }
  async check(force = false) {
    const manifest = await this.readManifest();
    const pluginKey = installedKey(this.rootDir);
    const base = { current: manifest.version, latest: null, newer: false, releaseUrl: null, pluginKey };
    const repo = githubRepo(manifest.repository);
    if (!pluginKey || !repo || !this.enabled()) return base;
    if (!force && this.cached && this.now() - this.cached.at < (this.cached.info.newer ? CHECK_EVERY_MS : RECHECK_NO_UPDATE_MS)) return this.cached.info;
    try {
      const headers = { Accept: "application/vnd.github+json", "User-Agent": "orca-agent-flow-update-check" };
      if (this.lastRelease) headers["If-None-Match"] = this.lastRelease.etag;
      const response = await this.fetcher(`https://api.github.com/repos/${repo}/releases/latest`, { headers, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      let release;
      if (response.status === 304 && this.lastRelease) release = this.lastRelease.release;
      else {
        if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
        release = await response.json();
        const etag = response.headers?.get("etag");
        this.lastRelease = etag ? { etag, release } : null;
      }
      const tag = typeof release.tag_name === "string" && /^v?\d+\.\d+\.\d+/.test(release.tag_name) ? release.tag_name.replace(/^v/i, "") : null;
      const url = typeof release.html_url === "string" && release.html_url.startsWith(`https://github.com/${repo}/`) ? release.html_url : null;
      const info = { ...base, latest: tag, newer: Boolean(tag) && release.draft !== true && release.prerelease !== true && compareVersions(tag, manifest.version) > 0, releaseUrl: url };
      this.cached = { at: this.now(), info };
      return info;
    } catch {
      this.cached = { at: this.now() - RECHECK_NO_UPDATE_MS + RETRY_FAILED_MS, info: base };
      return base;
    }
  }
  /** Runs `orca plugin update <key>`. A version that needs new access returns Orca's approve command instead. */
  async update(cli) {
    const key = installedKey(this.rootDir);
    if (!key) return { updated: false, approveCommand: null, reason: "This is a development copy; update it from its folder." };
    const result = await cli.run(["plugin", "update", key], { timeoutMs: 12e4 });
    if (result.ok) {
      this.cached = null;
      return { updated: true, version: typeof result.result?.version === "string" ? result.result.version : null };
    }
    const fingerprint = result.message.match(/--approve\s+(ap\d-[a-f0-9]{16,64})/)?.[1] ?? null;
    return {
      updated: false,
      approveCommand: fingerprint ? `orca plugin update ${key} --approve ${fingerprint}` : null,
      reason: result.code === "approval_required" || fingerprint ? "The new version asks for more access, so Orca needs your approval." : result.message
    };
  }
};

// src/worker/transport/snapshot-drop.ts
var FINISHED_TASK = /* @__PURE__ */ new Set(["DONE", "MERGED", "FAILED", "CANCELLED"]);
var entryBytes = (id, value) => Buffer.byteLength(JSON.stringify(id)) + Buffer.byteLength(JSON.stringify(value)) + 2;
function protectedAgents(state) {
  const keep = /* @__PURE__ */ new Set();
  for (const agent of Object.values(state.agents)) {
    if (!agent.live && agent.role !== "lead" && agent.state !== "blocked" && agent.state !== "waiting") continue;
    let current = agent;
    while (current && !keep.has(current.id)) {
      keep.add(current.id);
      current = current.parentId ? state.agents[current.parentId] : void 0;
    }
  }
  return keep;
}
var dropRank = (agent) => agent.role === "subagent" ? 0 : agent.runId ? 2 : 1;
function dropOldest(snapshot, excess) {
  const { state } = snapshot;
  const agents = { ...state.agents };
  const tasks = { ...state.tasks };
  let left = excess;
  const keep = protectedAgents(state);
  const oldAgents = Object.values(agents).filter((agent) => !keep.has(agent.id)).sort((a, b) => dropRank(a) - dropRank(b) || a.lastSeenAt - b.lastSeenAt);
  for (const agent of oldAgents) {
    if (left <= 0) break;
    left -= entryBytes(agent.id, agent);
    delete agents[agent.id];
  }
  const oldTasks = Object.values(tasks).filter((task) => FINISHED_TASK.has(task.state)).sort((a, b) => (a.completedAt ?? a.createdAt ?? 0) - (b.completedAt ?? b.createdAt ?? 0));
  for (const task of oldTasks) {
    if (left <= 0) break;
    left -= entryBytes(task.id, task);
    delete tasks[task.id];
  }
  return { ...snapshot, state: { ...state, agents, tasks } };
}

// src/worker/transport/snapshot-budget.ts
var PANEL_SNAPSHOT_BUDGET = 900 * 1024;
var bytes = (value) => Buffer.byteLength(JSON.stringify(value));
var read = (s, part) => part === "events" ? s.events : s.state[part];
var STEPS = [
  { part: "events", apply: (s) => ({ ...s, events: s.events.slice(-300) }) },
  { part: "toolCalls", apply: (s) => ({ ...s, state: { ...s.state, toolCalls: s.state.toolCalls.slice(-80) } }) },
  { part: "messages", apply: (s) => ({ ...s, state: { ...s.state, messages: s.state.messages.slice(-120).map((m) => ({ ...m, body: m.body ? truncate(m.body, 200) : null })) } }) },
  {
    part: "tasks",
    apply: (s) => ({
      ...s,
      state: {
        ...s.state,
        tasks: Object.fromEntries(
          Object.entries(s.state.tasks).map(([id, t]) => [id, { ...t, spec: t.spec ? truncate(t.spec, 300) : null, result: t.result ? { ...t.result, raw: null, message: t.result.message ? truncate(t.result.message, 400) : null } : null }])
        )
      }
    })
  },
  { part: "events", apply: (s) => ({ ...s, events: s.events.slice(-80) }) }
];
function fitSnapshot(snapshot, budget = PANEL_SNAPSHOT_BUDGET) {
  let total = bytes(snapshot);
  if (total <= budget) return snapshot;
  const sizes = /* @__PURE__ */ new Map();
  const sizeOf = (s, part) => {
    if (!sizes.has(part)) sizes.set(part, bytes(read(s, part)));
    return sizes.get(part);
  };
  let current = snapshot;
  for (const step of STEPS) {
    const before = sizeOf(current, step.part);
    current = step.apply(current);
    const after = bytes(read(current, step.part));
    sizes.set(step.part, after);
    total += after - before;
    if (total <= budget) return current;
  }
  return dropOldest(current, total - budget);
}

// src/worker/transport/panel-bridge.ts
var MAX_POST_BYTES = 200 * 1024;
function connectPanels(panels, deps) {
  const disposers = [
    panels.handle("flow.snapshot", () => toStrictJson(fitSnapshot(deps.snapshot()))),
    panels.handle("flow.command", async (input) => toStrictJson(await deps.command(input)))
  ];
  if (deps.team) {
    const team = deps.team;
    for (const method of TEAM_RPC_METHODS) {
      disposers.push(
        panels.handle(method, async (input, context) => {
          const panelId = context?.panel?.id;
          const result = await team.handleRpc(method, input, {
            panelId,
            clientId: panelId,
            transport: "panel",
            signal: context?.signal
          });
          return toStrictJson(result);
        })
      );
    }
  }
  const unsubscribe = deps.subscribe((delta) => {
    try {
      const safeDelta = toStrictJson(delta);
      const json = JSON.stringify(safeDelta);
      if (Buffer.byteLength(json) > MAX_POST_BYTES) panels.post("flow.resync", { toSeq: delta.toSeq });
      else panels.post("flow.delta", safeDelta);
    } catch (error) {
      deps.log(`panel post failed: ${error.message}`);
    }
  });
  const unsubscribeOutput = deps.subscribeOutput?.((agentId) => {
    try {
      panels.post("flow.output", { agentId });
    } catch (error) {
      deps.log(`panel post failed: ${error.message}`);
    }
  });
  return () => {
    unsubscribe();
    unsubscribeOutput?.();
    for (const disposer of disposers) disposer.dispose();
  };
}

// src/worker/runtime.ts
var DEFAULT_SETTINGS = { dashboardEnabled: false, dashboardPort: 4790, dashboardControls: false, actAsCoordinator: false, cliPath: "", checkUpdates: false };
var DASHBOARD_RETRIES = 5;
var PERSIST_MS = 12e3;
var SUBAGENT_ORPHAN_MS = 5 * 60 * 1e3;
var SUBAGENT_RETENTION_MS = 24 * 60 * 60 * 1e3;
var STANDALONE_RETENTION_MS = 7 * 24 * 60 * 60 * 1e3;
var HOST_METHODS = ["workspace.list", "agents.list", "terminal.focus", "workspace.open", "editor.open", "statusBar.update", "notifications.show"];
var AgentFlowRuntime = class {
  constructor(orca) {
    this.orca = orca;
  }
  store = new FlowStore();
  identity = new IdentityIndex();
  persistence = new Persistence();
  viewers = new ViewerTracker(Date.now);
  outputWatcher = new OutputWatcher();
  settings = DEFAULT_SETTINGS;
  ownTerminals = /* @__PURE__ */ new Set();
  /** One pending timer per named loop, so nothing accumulates and stop() clears everything. */
  timers = /* @__PURE__ */ new Map();
  dashboardOp = Promise.resolve();
  disposers = [];
  dashboard = null;
  dashboardRetries = 0;
  ctx;
  agents;
  orchestration;
  accounts;
  subagentFiles;
  codexSubagents;
  /** Only in `npm run build:local` builds; null in the published plugin. */
  localChat = null;
  sessionModels;
  router;
  history;
  team;
  persistedSeq = -1;
  stopped = false;
  async start() {
    const log = (message) => this.orca.log(`[orca-world] ${message}`);
    this.settings = await this.readSettings();
    const cli = createCliRunner(await resolveCliPath(this.settings.cliPath || null));
    if (!cli.path) log("orca CLI not found; orchestration data and controls are off");
    this.ctx = { orca: this.orca, store: this.store, cli, identity: this.identity, now: Date.now, log };
    await this.persistence.init().catch((error) => log(`state folder: ${error.message}`));
    const saved = await this.persistence.loadSnapshot();
    if (saved) {
      this.store.restore(saved);
      const bySession = /* @__PURE__ */ new Map();
      for (const agent of Object.values(this.store.read().agents).sort((a, b) => b.lastSeenAt - a.lastSeenAt)) {
        if (!agent.sessionId || agent.role === "subagent") continue;
        if (bySession.has(agent.sessionId)) this.store.removeAgent(agent.id);
        else bySession.set(agent.sessionId, agent.id);
      }
      for (const agent of Object.values(this.store.read().agents)) {
        this.identity.link(agent.id, { terminalId: agent.terminalId, paneKey: agent.paneKey, sessionId: agent.sessionId, terminalHandle: agent.terminalHandle });
      }
      for (const agent of Object.values(this.store.read().agents)) if (agent.dispatchId) mergeDuplicatesOf(this.store, this.identity, agent.id);
    }
    await this.loadLabels();
    this.localChat = await loadLocalChat();
    if (this.localChat) log("local build: chat sessions are driven through Orca\u2019s private runtime (not for publishing)");
    this.agents = new AgentsAdapter(this.ctx);
    this.orchestration = new OrchestrationAdapter(this.ctx);
    this.accounts = new AccountsAdapter(this.ctx);
    this.subagentFiles = new SubagentFilesAdapter(this.ctx, () => this.accounts.claudeHomes());
    this.codexSubagents = new CodexSubagentsAdapter(this.ctx, () => this.accounts.codexHomes());
    this.sessionModels = new SessionModelAdapter(this.ctx, this.subagentFiles, () => this.accounts.codexHomes());
    this.history = new HistoryRecorder(this.store, this.persistence, log);
    this.team = new TeamEngine({
      orca: this.orca,
      cliPath: cli.path,
      broadcast: (event, payload) => {
        const safePayload = toStrictJson(payload);
        try {
          this.orca.panels.post(event, safePayload);
        } catch (error) {
          log(`team panel post failed: ${error.message}`);
        }
        this.dashboard?.broadcastTeam(event, safePayload);
      }
    });
    this.router = new CommandRouter({
      ctx: this.ctx,
      persistence: this.persistence,
      ownTerminals: this.ownTerminals,
      settings: () => ({ actAsCoordinator: this.settings.actAsCoordinator }),
      chat: this.localChat,
      updateLabels: (labels) => this.saveLabels(labels),
      dashboardInfo: () => ({ enabled: Boolean(this.dashboard), url: this.dashboard?.url ?? null }),
      refresh: () => this.kick(),
      fullText: (key) => this.orchestration.fullTextFor(key),
      claudeTranscriptPath: (agent) => this.subagentFiles.transcriptPathFor(agent),
      watchOutput: (agentId, path) => this.outputWatcher.track(agentId, path),
      noteOutputInterest: (agentId) => this.outputWatcher.noteInterest(agentId),
      attachments: new AttachmentStore(this.localChat?.attachmentsRoot() ?? attachmentsRoot(stateDir())),
      starPrompt: new StarPromptStore(stateDir()),
      // The plugin folder is one level above dist/worker.mjs.
      updates: new UpdateChecker(fileURLToPath2(new URL("..", import.meta.url)), () => this.settings.checkUpdates),
      pluginKey: installedKey(fileURLToPath2(new URL("..", import.meta.url))) ?? "local.orcaworld",
      setDashboardControls: async (enabled) => {
        await this.orca.settings.set("dashboardControls", enabled);
        this.settings = await this.readSettings();
        this.publishCapabilities();
        return { controls: this.settings.dashboardControls };
      },
      setDashboard: async (enabled) => {
        await this.orca.settings.set("dashboardEnabled", enabled);
        this.settings = await this.readSettings();
        await this.syncDashboard(enabled);
        return { enabled: Boolean(this.dashboard), url: this.dashboard?.url ?? null };
      }
    });
    this.disposers.push(this.outputWatcher.subscribe((agentId) => this.router.invalidateOutput(agentId)));
    const outputSignature = /* @__PURE__ */ new Map();
    this.disposers.push(
      this.store.subscribe((delta) => {
        for (const patch of delta.patches) {
          if (patch.entity === "agent" && patch.value) {
            const v = patch.value;
            const signature = `${v.state}|${v.live}|${v.outcome}|${v.messageCount}|${v.tokens}|${v.stateSince}`;
            if (outputSignature.get(v.id) === signature) continue;
            outputSignature.set(v.id, signature);
            if (outputSignature.size > 2e3) outputSignature.delete(outputSignature.keys().next().value);
            this.outputWatcher.poke(v.id);
          } else if (patch.entity === "toolCall" && patch.value.agentId) this.outputWatcher.poke(patch.value.agentId);
        }
      })
    );
    this.subscribeRuntime();
    this.disposers.push(
      connectPanels(this.orca.panels, {
        snapshot: () => {
          this.seen();
          return this.store.snapshot();
        },
        subscribe: (listener) => this.store.subscribe(listener),
        subscribeOutput: (listener) => this.outputWatcher.subscribe(listener),
        command: (input) => {
          this.seen();
          return this.router.handle(input);
        },
        team: this.team,
        log
      })
    );
    this.disposers.push(this.orca.settings.onDidChange(() => void this.onSettingsChanged()).dispose);
    this.disposers.push(this.orca.commands.register("orcaworld.open", () => this.showPanel()).dispose);
    this.disposers.push(this.orca.commands.register("orcaworld.openCanvas", () => this.openCanvas()).dispose);
    this.disposers.push(
      this.orca.commands.register("orcaworld.refresh", async () => {
        this.kick();
        await this.team.aggregator.refresh({ broadcastIfChanged: true });
        return "OrcaWorld refreshed.";
      }).dispose
    );
    this.publishCapabilities();
    void this.initialPass();
  }
  async initialPass() {
    await this.syncDashboard(false);
    await this.agents.scan();
    await this.accounts.refresh();
    await this.orchestration.poll();
    await this.subagentFiles.scan();
    await this.codexSubagents.scan();
    await this.resolveRepoRoots();
    await this.sessionModels.refresh();
    this.accounts.applyToAgents();
    if (this.stopped) return;
    const pace = (watched, idle) => () => this.viewers.pace(watched, idle);
    this.loop("orchestration", async () => {
      await this.orchestration.poll();
      this.accounts.applyToAgents();
    }, () => this.orchestration.hasActiveWork ? this.viewers.pace(1500, 5e3) : this.viewers.pace(6e3, 3e4));
    this.loop("agents", () => this.agents.scan(), pace(1e4, 6e4));
    this.loop("accounts", async () => {
      await this.accounts.refresh();
    }, pace(2e4, 12e4));
    this.loop("subagent-files", async () => {
      await this.subagentFiles.scan();
      await this.codexSubagents.scan();
      await this.sessionModels.refresh();
    }, pace(5e3, 3e4));
    this.loop("repo-roots", () => this.resolveRepoRoots(), pace(15e3, 12e4));
    this.loop("persist", async () => {
      this.prune();
      await this.persist();
    }, () => PERSIST_MS);
  }
  async stop() {
    this.stopped = true;
    this.team?.stop();
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    await this.dashboardOp.catch(() => void 0);
    for (const dispose of this.disposers.splice(0)) {
      try {
        dispose();
      } catch {
      }
    }
    await this.dashboard?.stop();
    this.outputWatcher.dispose();
    await this.persist(true);
    this.store.dispose();
  }
  subscribeRuntime() {
    const { events } = this.orca;
    this.disposers.push(
      events.on("agent.status.changed", (event) => {
        this.agents.onStatus(event);
        this.team.onAgentStatusChanged(event);
      }).dispose
    );
    this.disposers.push(events.on("workspace.created", () => void this.agents.scan()).dispose);
    this.disposers.push(events.on("workspace.removed", () => void this.agents.scan()).dispose);
    this.disposers.push(events.on("workspace.changed", () => void this.agents.scan()).dispose);
  }
  loop(name, task, interval) {
    const tick = async () => {
      this.timers.delete(name);
      if (this.stopped) return;
      try {
        await task();
      } catch (error) {
        this.ctx.log(`${name} failed: ${error.message}`);
      }
      if (!this.stopped) this.timers.set(name, setTimeout(tick, interval()));
    };
    this.timers.set(name, setTimeout(tick, interval()));
  }
  /** A one-shot timer that stop() also clears; re-scheduling the same name replaces it. */
  once(name, ms, task) {
    const existing = this.timers.get(name);
    if (existing) clearTimeout(existing);
    this.timers.set(
      name,
      setTimeout(() => {
        this.timers.delete(name);
        if (!this.stopped) void task().catch((error) => this.ctx.log(`${name} failed: ${error.message}`));
      }, ms)
    );
  }
  /** Which repository each agent's worktree belongs to, for exact project boxes. */
  async resolveRepoRoots() {
    for (const agent of Object.values(this.store.read().agents)) {
      if (!agent.worktreePath || agent.repoRoot !== void 0) continue;
      const repoRoot = await repoRootOf(agent.worktreePath);
      const current = this.store.read().agents[agent.id];
      if (current) this.store.upsertAgent(agent.id, current.lastSeenAt, { repoRoot }, () => current);
    }
  }
  /** Bounded memory: drop long-finished subagents and standalone agents (runs keep theirs in history). */
  prune() {
    const now = Date.now();
    for (const agent of Object.values(this.store.read().agents)) {
      if (agent.live) {
        const parent = agent.role === "subagent" && agent.parentId ? this.store.read().agents[agent.parentId] : void 0;
        const orphaned = agent.role === "subagent" && (!parent || !parent.live) && now - agent.lastSeenAt > SUBAGENT_ORPHAN_MS;
        if (orphaned) this.store.upsertAgent(agent.id, now, { live: false, state: "unknown", evidence: ["host-event"] }, () => agent);
        continue;
      }
      const age = now - agent.lastSeenAt;
      const stale = agent.role === "subagent" && age > SUBAGENT_RETENTION_MS || agent.role === "agent" && !agent.runId && age > STANDALONE_RETENTION_MS;
      if (stale) {
        this.store.removeAgent(agent.id);
        this.identity.unlinkAgent(agent.id);
      }
    }
  }
  /** After a command, look again soon so its effect shows up quickly. */
  /** A panel or the dashboard asked for something. After a quiet stretch, catch up at once. */
  seen() {
    if (!this.viewers.touch() || this.stopped) return;
    this.kick();
    this.once("wake-subagents", 800, async () => {
      await this.subagentFiles.scan();
      await this.codexSubagents.scan();
      await this.sessionModels.refresh();
    });
    this.once("wake-accounts", 1200, async () => {
      await this.accounts.refresh();
    });
  }
  kick() {
    this.once("kick-orchestration", 400, () => this.orchestration.poll());
    this.once("kick-agents", 600, () => this.agents.scan());
  }
  async persist(force = false) {
    if (!force && this.store.seq === this.persistedSeq) return;
    try {
      await this.persistence.saveSnapshot(this.store.snapshot());
      this.persistedSeq = this.store.seq;
      await this.history.saveChangedRuns();
    } catch (error) {
      this.ctx.log(`persist failed: ${error.message}`);
    }
  }
  /** Uses the documented `orca plugin open` to show this plugin's panel. */
  async showPanel() {
    const list = await this.ctx.cli.run(["plugin", "list"], { timeoutMs: 8e3 });
    if (!list.ok) return `Could not find the OrcaWorld panel: ${list.message}`;
    const rows = Array.isArray(list.result) ? list.result : list.result.plugins ?? [];
    const key = rows.find((row) => row.id === "orcaworld" || row.key?.endsWith(".orcaworld"))?.key;
    if (!key) return "OrcaWorld is not listed as installed.";
    const opened = await this.ctx.cli.run(["plugin", "open", key, "--panel", "workbench"], { timeoutMs: 8e3 });
    return opened.ok ? "OrcaWorld panel opened." : `Could not open the panel: ${opened.message}`;
  }
  async openCanvas() {
    return 'Create or open a .orcaworld file from the tab bar + menu ("New OrcaWorld Canvas") to launch the full-screen canvas.';
  }
  publishCapabilities() {
    const hostMethods = {};
    for (const method of HOST_METHODS) hostMethods[method] = this.orca.host.has(method);
    const probe = { hostHas: (m) => this.orca.host.has(m), cli: Boolean(this.ctx.cli.path), actAsCoordinator: this.settings.actAsCoordinator };
    const commands = {};
    for (const kind of ALL_COMMANDS) commands[kind] = commandAvailability(kind, probe);
    this.store.put({
      entity: "capabilities",
      id: "capabilities",
      value: {
        hostMethods,
        commands,
        actAsCoordinator: this.settings.actAsCoordinator,
        chatSend: Boolean(this.localChat),
        dashboardControls: this.settings.dashboardControls,
        cliAvailable: Boolean(this.ctx.cli.path),
        cliPath: this.ctx.cli.path,
        hooks: false,
        dashboard: { enabled: Boolean(this.dashboard), url: this.dashboard ? "running" : null },
        apiMinor: this.orca.api.minor,
        homeDir: homedir8()
      }
    });
  }
  async readSettings() {
    try {
      const raw = await this.orca.settings.get();
      return {
        // Least-privilege defaults match the manifest (disabled unless explicitly turned on).
        dashboardEnabled: raw.dashboardEnabled === true,
        dashboardPort: typeof raw.dashboardPort === "number" && raw.dashboardPort >= 1024 && raw.dashboardPort <= 65e3 ? raw.dashboardPort : 4790,
        dashboardControls: raw.dashboardControls === true,
        actAsCoordinator: raw.actAsCoordinator === true,
        cliPath: typeof raw.cliPath === "string" ? raw.cliPath.trim() : "",
        checkUpdates: raw.checkUpdates === true
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
  async onSettingsChanged() {
    const before = this.settings;
    this.settings = await this.readSettings();
    if (before.cliPath !== this.settings.cliPath) {
      this.ctx.cli = createCliRunner(await resolveCliPath(this.settings.cliPath || null));
      this.team.setCliPath(this.ctx.cli.path);
    }
    await this.syncDashboard(false);
    this.publishCapabilities();
  }
  /** Serialized: overlapping on/off requests can never leave a stray server running. */
  syncDashboard(rotateToken2) {
    this.dashboardOp = this.dashboardOp.catch(() => void 0).then(() => this.syncDashboardNow(rotateToken2));
    return this.dashboardOp;
  }
  async syncDashboardNow(rotateToken2) {
    const want = this.settings.dashboardEnabled && !this.stopped;
    if (this.dashboard && (!want || rotateToken2)) {
      await this.dashboard.stop();
      this.dashboard = null;
    }
    if (!want || this.dashboard) {
      this.publishCapabilities();
      return;
    }
    try {
      const token = rotateToken2 ? await rotateToken(void 0, "unavailable", stateDir()) : await loadOrCreateToken(void 0, "unavailable", stateDir());
      const server = new DashboardServer({
        uiDir: fileURLToPath2(new URL("./ui/", import.meta.url)),
        token,
        port: this.settings.dashboardPort,
        allowControls: () => this.settings.dashboardControls,
        snapshot: () => {
          this.seen();
          return this.store.snapshot();
        },
        subscribe: (listener) => this.store.subscribe(listener),
        subscribeOutput: (listener) => this.outputWatcher.subscribe(listener),
        command: (input, allowed) => {
          this.seen();
          return this.router.handle(input, allowed);
        },
        teamRpc: (method, input, ctx) => this.team.handleRpc(method, input, ctx),
        onTeamClientConnect: (clientId) => this.team.connectClient(clientId),
        onTeamClientDisconnect: (clientId) => this.team.disconnectClient(clientId),
        log: this.ctx.log
      });
      await server.start();
      if (!this.settings.dashboardEnabled || this.stopped) await server.stop();
      else this.dashboard = server;
      this.dashboardRetries = 0;
    } catch (error) {
      this.ctx.log(`dashboard could not start: ${error.message}`);
      if (this.dashboardRetries < DASHBOARD_RETRIES) {
        const delay = 2e3 * 2 ** this.dashboardRetries++;
        this.once("dashboard-retry", delay, () => this.syncDashboard(false));
      }
    }
    this.publishCapabilities();
  }
  async loadLabels() {
    try {
      const raw = await this.orca.storage.get("labels");
      if (raw && typeof raw === "object") {
        this.store.put({ entity: "labels", id: "labels", value: { ...EMPTY_LABELS, ...raw } });
      }
    } catch {
    }
  }
  async saveLabels(labels) {
    await this.orca.storage.set("labels", labels);
    this.store.put({ entity: "labels", id: "labels", value: labels });
    await this.accounts.refresh();
  }
};
async function loadLocalChat() {
  if (true) return null;
  return (await Promise.resolve().then(() => (init_none(), none_exports))).localChat;
}

// src/worker/main.ts
var runtime = null;
async function activate(orca) {
  runtime = new AgentFlowRuntime(orca);
  await runtime.start();
}
async function deactivate() {
  await runtime?.stop();
  runtime = null;
}
export {
  deactivate,
  activate as default
};
