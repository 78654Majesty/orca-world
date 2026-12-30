// Event-driven DemandAggregator:
// - Merges ~/.orca-team/demands/<id>/ files + native Orca CLI (bot items/work, orchestration workers/inbox) + live agent events
// - Deduplicates by demandId / itemNumber / dispatchId / branch
// - Freezes delivered demands (caches Git summary once, zero repeat polling)
// - Enforces < 30 KiB snapshot budget and SHA-256 content-hash dedup
// - Uses fs.watch (300ms debounce) + 10s fallback poll ONLY while >=1 client connected AND >=1 active demand exists
// - Auto-shuts down all timers and watchers 30s after the last UI client disconnects
import { createHash } from 'node:crypto'
import { readdirSync, statSync, watch, type FSWatcher } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { OrcaWorkerApi } from 'orca/worker'
import {
  MAX_SNAPSHOT_BYTES,
  type DemandBrief,
  type DemandConsensus,
  type DemandSnapshot,
  type DemandStatus,
  type DeliveryLink,
  type DiscussionEntry,
  type GitDeliverySummary,
  type LiveWorkerSummary,
  type NeedsYouQuestion,
  type TeamDefinition,
  type TeamSnapshotPayload,
  type WorkLedgerEntry
} from '../../shared/team-contract.ts'
import { toStrictJson } from '../../shared/strict-json.ts'
import { ExecLimiter, parseJsonOutput, type ExecRunner } from './exec-limiter.ts'
import { GitVerifier } from './git-verifier.ts'
import { resolveTeamHome, TeamConfigMgr } from './team-config.ts'

export type WatchFactory = (
  path: string,
  listener: (eventType: string, filename: string | null) => void,
  options?: { persistent?: boolean; recursive?: boolean }
) => FSWatcher

export interface DemandAggregatorOptions {
  teamHome?: string
  configMgr: TeamConfigMgr
  gitVerifier: GitVerifier
  cliPath?: string | null
  limiter?: ExecLimiter
  exec?: ExecRunner
  host?: Pick<OrcaWorkerApi['host'], 'has' | 'call'>
  broadcast?: (event: 'team.snapshot', payload: TeamSnapshotPayload) => void
  log?: (message: string) => void
  now?: () => number
  idleTimeoutMs?: number
  pollIntervalMs?: number
  debounceMs?: number
  watchFactory?: WatchFactory
}

const DEFAULT_IDLE_MS = 30_000
const DEFAULT_POLL_MS = 10_000
const DEFAULT_DEBOUNCE_MS = 300
const HARD_SNAPSHOT_CAP = MAX_SNAPSHOT_BYTES - 128 // strictly < 30 KiB
const MAX_SNAPSHOT_DEMANDS = 25
const MAX_BOTS_PER_SYNC = 8
const MAX_ACTIVE_NATIVE_GIT_POLLS = 4
const DETAIL_CACHE_TTL_MS = 15_000
const DEMO_TIMESTAMP = 1_700_000_000_000

interface FrozenGitEntry {
  cacheKey: string
  summary: GitDeliverySummary
}

interface DetailCacheEntry {
  fetchedAt: number
  updatedAt: number
  demand: DemandSnapshot
}

interface OrcaAskQuestionRaw {
  id?: string
  prompt?: string
  text?: string
  options?: (string | { id?: string; label?: string; detail?: string })[]
  recommended?: number
  multi?: boolean
}

interface OrcaAskEnvelopeRaw extends OrcaAskQuestionRaw {
  context?: string
  questions?: OrcaAskQuestionRaw[]
}

interface OrcaBotItemRaw {
  uid?: string
  number?: number
  title?: string
  description?: string | null
  doneMeans?: string | null
  closeNote?: string | null
  status?: string
  version?: number
  owner?: { botId?: string; name?: string }
  assignee?: { kind?: string; botId?: string; name?: string }
  chat?: { id?: string; kind?: string; title?: string } | null
  question?: OrcaAskEnvelopeRaw | null
  links?: {
    kind?: string
    ref?: string
    latest?: string | null
    title?: string
    state?: string
    agent?: string
    startedAt?: number
    settledAt?: number | null
    report?: { subject?: string; body?: string } | null
  }[]
  createdAt?: number
  updatedAt?: number
  closedAt?: number | null
  _botName?: string
  _resolvedQuestion?: NeedsYouQuestion | null
}

interface OrcaBotItemEventRaw {
  id?: string
  kind?: string
  actor?: { kind?: string; botId?: string; name?: string; chatId?: string }
  data?: {
    title?: string
    description?: string
    doneMeans?: string
    text?: string
    from?: string
    to?: string
    status?: string
    prompt?: string
    option?: string
    note?: string
    closeNote?: string
    answers?: string
    ask?: OrcaAskEnvelopeRaw | null
  }
  at?: number
}

interface OrcaWorktreeAgentRaw {
  paneKey?: string
  orcaSessionId?: string
  state?: string
  agentType?: string
  prompt?: string | null
  taskTitle?: string | null
  displayName?: string | null
  conversationName?: string | null
  lastAssistantMessage?: string | null
  stateStartedAt?: number
  updatedAt?: number
}

interface OrcaBotChatRaw {
  id?: string
  title?: string
  lastActivityAt?: number
  lastAsked?: string | null
  lastSaid?: string | null
  lastTurn?: {
    state?: string
    at?: number
    outcome?: string
  } | null
  home?: boolean
  homeOf?: string | null
  self?: boolean
  closed?: boolean
  _botName?: string
}

interface OrcaWorktreePsRaw {
  workspaceKind?: string
  bot?: string
  botHome?: boolean
  worktreeId?: string
  repo?: string
  path?: string
  branch?: string
  isArchived?: boolean
  displayName?: string
  workspaceStatus?: string
  lastActivityAt?: number
  status?: string
  sidebarStatus?: string
  agents?: OrcaWorktreeAgentRaw[]
}

interface KnownRepoHint {
  repoName: string
  repoPath: string
  branch: string
  worktreeId?: string
}

interface OrcaBotWorkRaw {
  id?: string
  title?: string
  agent?: string
  state?: string
  dispatchId?: string
  workspace?: string
  startedAt?: number
}

interface OrcaWorkerRaw {
  dispatchId?: string
  taskId?: string
  state?: string
  outcome?: string
  liveness?: string
  agent?: string
  workspace?: string
}

interface OrcaInboxMsgRaw {
  id?: string
  type?: string
  from?: string
  to?: string
  subject?: string
  body?: string
  payload?: { taskId?: string; dispatchId?: string; itemNumber?: number }
}

export class DemandAggregator {
  private readonly homeOverride?: string
  private readonly configMgr: TeamConfigMgr
  private readonly gitVerifier: GitVerifier
  private cliPath: string | null
  private readonly run: ExecRunner
  private readonly host?: Pick<OrcaWorkerApi['host'], 'has' | 'call'>
  private readonly broadcast: (event: 'team.snapshot', payload: TeamSnapshotPayload) => void
  private readonly log: (message: string) => void
  private readonly now: () => number
  private readonly idleTimeoutMs: number
  private readonly pollIntervalMs: number
  private readonly debounceMs: number
  private readonly watchFactory: WatchFactory

  private clients = new Set<string>()
  private watchers = new Map<string, FSWatcher>()
  private recursiveWatchActive = false
  private debounceTimer: ReturnType<typeof setTimeout> | null = null
  private pollTimer: ReturnType<typeof setTimeout> | null = null
  private idleTimer: ReturnType<typeof setTimeout> | null = null

  private frozenGitCache = new Map<string, FrozenGitEntry>()
  private detailCache = new Map<string, DetailCacheEntry>()
  private fullDemandsById = new Map<string, DemandSnapshot>()
  private trustedWorkspacePaths = new Set<string>()
  private cachedSnapshot: TeamSnapshotPayload | null = null
  private lastBroadcastHash = ''
  private lastStatusBarKey = ''
  private demoDismissed = false
  private stopped = false
  private inflightRefresh: Promise<TeamSnapshotPayload> | null = null
  private liveAgentHints = new Map<string, { state: string; updatedAt: number }>()

  constructor(options: DemandAggregatorOptions) {
    this.homeOverride = options.teamHome
    this.configMgr = options.configMgr
    this.gitVerifier = options.gitVerifier
    this.cliPath = options.cliPath ?? null
    const limiter = options.limiter ?? new ExecLimiter(2, 5000)
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts))
    this.host = options.host
    this.broadcast = options.broadcast ?? (() => undefined)
    this.log = options.log ?? (() => undefined)
    this.now = options.now ?? Date.now
    this.idleTimeoutMs = options.idleTimeoutMs ?? DEFAULT_IDLE_MS
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_MS
    this.debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS
    this.watchFactory =
      options.watchFactory ??
      ((p, cb, opts) => watch(p, { persistent: opts?.persistent ?? false, recursive: opts?.recursive ?? false }, cb))
  }

  setCliPath(cliPath: string | null): void {
    this.cliPath = cliPath
  }

  get clientCount(): number {
    return this.clients.size
  }

  get isWatching(): boolean {
    return this.watchers.size > 0
  }

  get isPolling(): boolean {
    return this.pollTimer !== null
  }

  get isIdle(): boolean {
    return !this.isWatching && !this.isPolling
  }

  getTeamHome(): string {
    return resolveTeamHome(this.homeOverride)
  }

  connectClient(clientId: string): void {
    if (this.stopped) return
    this.clients.add(clientId)
    this.cancelIdleTimer()
    this.ensureWatchers()
    this.schedulePollIfNeeded()
  }

  disconnectClient(clientId: string): void {
    this.clients.delete(clientId)
    if (this.clients.size === 0) {
      this.scheduleIdleShutdown()
    }
  }

  /** Called on ad-hoc RPCs so the engine wakes up and auto-idles after 30s if no client stays connected. */
  touchActivity(): void {
    if (this.stopped) return
    this.ensureWatchers()
    if (this.clients.size === 0) {
      this.scheduleIdleShutdown()
    }
  }

  dismissDemo(): void {
    this.demoDismissed = true
    this.scheduleDebouncedRefresh()
  }

  onAgentStatusChanged(event: { agent?: string; terminalId?: string; paneKey?: string; state?: string }): void {
    if (this.stopped || this.clients.size === 0) return
    const key = event.terminalId || event.paneKey || event.agent || 'agent'
    if (event.state) this.liveAgentHints.set(key, { state: event.state, updatedAt: this.now() })
    this.scheduleDebouncedRefresh()
  }

  notifyMutation(): void {
    if (this.stopped) return
    this.detailCache.clear()
    if (this.clients.size > 0 || this.isWatching) {
      this.ensureWatchers()
      this.scheduleDebouncedRefresh()
    } else {
      this.cachedSnapshot = null
    }
  }

  /** Returns trusted local workspace paths discovered exclusively from Orca `worktree ps`. */
  getKnownWorkspacePaths(): string[] {
    return [...this.trustedWorkspacePaths]
  }

  /** Collects known delivery repoPath/worktreePath values from cached demands, worktree ps, and disk delivery.json files. */
  async getKnownDeliveryPaths(): Promise<string[]> {
    const paths = new Set<string>(this.trustedWorkspacePaths)
    for (const d of this.fullDemandsById.values()) {
      if (d.brief.isDemo) continue
      if (d.delivery?.repoPath) paths.add(d.delivery.repoPath)
      if (d.delivery?.worktreePath) paths.add(d.delivery.worktreePath)
      if (d.brief.workspacePath) paths.add(d.brief.workspacePath)
    }
    for (const d of this.cachedSnapshot?.demands ?? []) {
      if (d.brief.isDemo || !d.delivery) continue
      if (d.delivery.repoPath) paths.add(d.delivery.repoPath)
      if (d.delivery.worktreePath) paths.add(d.delivery.worktreePath)
    }
    const root = join(this.getTeamHome(), 'demands')
    try {
      const entries = await readdir(root, { withFileTypes: true })
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue
        const delivery = await readJsonSafe<DeliveryLink>(join(root, entry.name, 'delivery.json'))
        if (!delivery) continue
        if (delivery.repoPath) paths.add(delivery.repoPath)
        if (delivery.worktreePath) paths.add(delivery.worktreePath)
      }
    } catch {
      // demands directory may not exist yet
    }
    return [...paths]
  }

  /** On-demand full detail enrichment for a single demand (item show events + fresh git summary). */
  async getDetail(
    demandId: string,
    signal?: AbortSignal
  ): Promise<{ demand: DemandSnapshot; detailLoaded: boolean; cached?: boolean }> {
    this.touchActivity()
    const cleanId = typeof demandId === 'string' ? demandId.trim() : ''
    if (!cleanId) {
      throw new Error('demandId is required.')
    }

    if (!this.fullDemandsById.has(cleanId)) {
      await this.getSnapshot({ forceRefresh: !this.cachedSnapshot })
    }
    const base =
      this.fullDemandsById.get(cleanId) ??
      this.cachedSnapshot?.demands.find((d) => d.brief.id === cleanId)
    if (!base) {
      throw new Error(`Demand "${cleanId}" not found.`)
    }

    const now = this.now()
    const cached = this.detailCache.get(cleanId)
    if (cached && now - cached.fetchedAt < DETAIL_CACHE_TTL_MS && cached.updatedAt === base.brief.updatedAt) {
      return toStrictJson({ demand: cached.demand, detailLoaded: true, cached: true })
    }

    const enriched: DemandSnapshot = JSON.parse(JSON.stringify(base)) as DemandSnapshot

    // 1. For native Orca Bot items, fetch full paginated chronological events via `orca bot item show`
    if (
      this.cliPath &&
      !enriched.brief.isDemo &&
      (enriched.brief.source === 'orca-bot' || enriched.brief.source === 'merged') &&
      (enriched.brief.itemUid || typeof enriched.brief.itemNumber === 'number')
    ) {
      const fetched = await this.fetchBotItemDetail(
        { itemUid: enriched.brief.itemUid, itemNumber: enriched.brief.itemNumber },
        signal
      )
      if (fetched) {
        const { item, events } = fetched
        const pendingQ = extractLatestPendingQuestion(item, events)
        if (item) {
          if (typeof item.version === 'number') enriched.brief.itemVersion = item.version
          if (item.description && !enriched.brief.description) {
            enriched.brief.description = item.description.slice(0, 1200)
          }
          if (enriched.brief.source === 'orca-bot') {
            enriched.brief.status = mapOrcaItemStatus(item.status, Boolean(pendingQ))
          }
          enriched.brief.question = pendingQ
        }
        const { config } = await this.configMgr.loadConfig()
        const matchedTeam =
          (enriched.brief.teamId ? config.teams.find((t) => t.id === enriched.brief.teamId) : null) ??
          findStrictTeamForBot(config.teams, item?.owner?.name || item?.assignee?.name || enriched.brief.leadBot || '')
        const extracted = extractItemDetailRecords(item, events, enriched.brief, matchedTeam)
        const localItemNotes = await this.readItemOwnerNotes(enriched.brief.itemUid, enriched.brief.itemNumber)
        if (enriched.brief.source === 'orca-bot') {
          if (extracted.discussions.length > 0 || localItemNotes.length > 0) {
            const seenIds = new Set<string>()
            const combined: DiscussionEntry[] = []
            for (const d of [...extracted.discussions, ...localItemNotes]) {
              if (seenIds.has(d.id)) continue
              seenIds.add(d.id)
              combined.push(d)
            }
            combined.sort((a, b) => a.ts - b.ts)
            enriched.discussions = combined
          }
          if (extracted.workLedger.length > 0) enriched.workLedger = extracted.workLedger
        } else {
          // Merged team demand: append any non-duplicate item events & owner notes
          const existingDiscIds = new Set(enriched.discussions.map((d) => d.id))
          for (const d of [...extracted.discussions, ...localItemNotes]) {
            if (!existingDiscIds.has(d.id)) {
              existingDiscIds.add(d.id)
              enriched.discussions.push(d)
            }
          }
          const existingLedgerIds = new Set(enriched.workLedger.map((w) => w.id))
          for (const w of extracted.workLedger) {
            if (!existingLedgerIds.has(w.id)) enriched.workLedger.push(w)
          }
          enriched.discussions.sort((a, b) => a.ts - b.ts)
          enriched.workLedger.sort((a, b) => a.ts - b.ts)
        }
      }
    }

    // 2. For any demand with a linked repoPath/workspacePath, fetch real Git / artifact summary on demand
    const effectiveDelivery: DeliveryLink | null =
      enriched.delivery ??
      (enriched.brief.workspacePath
        ? {
            repoName: enriched.brief.targetRepos?.[0] || basename(enriched.brief.workspacePath),
            repoPath: enriched.brief.workspacePath,
            ...(enriched.brief.worktreeId ? { worktreeId: enriched.brief.worktreeId } : {}),
            branch: '',
            updatedAt: enriched.brief.updatedAt
          }
        : null)

    if (effectiveDelivery && !enriched.brief.isDemo) {
      enriched.delivery = effectiveDelivery
      const summary = await this.gitVerifier.getDeliverySummary(effectiveDelivery, signal)
      enriched.gitSummary = summary
      if (enriched.brief.status === 'delivered') {
        const cacheKey = makeGitCacheKey(enriched.brief.id, effectiveDelivery)
        this.frozenGitCache.set(enriched.brief.id, { cacheKey, summary })
      }
    }

    const strictDemand = toStrictJson(enriched)
    this.detailCache.set(cleanId, {
      fetchedAt: this.now(),
      updatedAt: base.brief.updatedAt,
      demand: strictDemand
    })
    return toStrictJson({ demand: strictDemand, detailLoaded: true, cached: false })
  }

  async getSnapshot(options: { demandId?: string; forceRefresh?: boolean } = {}): Promise<TeamSnapshotPayload> {
    this.touchActivity()
    const snapshot =
      options.forceRefresh || !this.cachedSnapshot ? await this.refresh({ broadcastIfChanged: true }) : this.cachedSnapshot
    if (options.demandId) {
      const filtered = snapshot.demands.filter((d) => d.brief.id === options.demandId)
      return {
        ...snapshot,
        demands: filtered,
        activeDemandId: filtered[0]?.brief.id ?? null
      }
    }
    return snapshot
  }

  async refresh(options: { broadcastIfChanged?: boolean } = {}): Promise<TeamSnapshotPayload> {
    if (this.inflightRefresh) return this.inflightRefresh
    const p = this.computeSnapshot(options.broadcastIfChanged !== false).finally(() => {
      this.inflightRefresh = null
    })
    this.inflightRefresh = p
    return p
  }

  enterIdle(): void {
    this.cancelIdleTimer()
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = null
    }
    if (this.pollTimer) {
      clearTimeout(this.pollTimer)
      this.pollTimer = null
    }
    for (const w of this.watchers.values()) {
      try {
        w.close()
      } catch {
        // ignore close errors
      }
    }
    this.watchers.clear()
    this.recursiveWatchActive = false
  }

  stop(): void {
    this.stopped = true
    this.clients.clear()
    this.enterIdle()
  }

  private scheduleIdleShutdown(): void {
    this.cancelIdleTimer()
    if (this.stopped) return
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null
      if (this.clients.size === 0) this.enterIdle()
    }, this.idleTimeoutMs)
    if (typeof this.idleTimer.unref === 'function') this.idleTimer.unref()
  }

  private cancelIdleTimer(): void {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer)
      this.idleTimer = null
    }
  }

  private ensureWatchers(): void {
    if (this.stopped) return
    const home = this.getTeamHome()
    if (this.recursiveWatchActive && this.watchers.has(home)) return

    // Prefer recursive watch on $ORCA_TEAM_HOME on macOS/Windows so late-created demands/<id>/* files are caught.
    if (process.platform === 'darwin' || process.platform === 'win32') {
      if (this.attachWatcher(home, { persistent: false, recursive: true }, () => this.scheduleDebouncedRefresh())) {
        this.recursiveWatchActive = true
        return
      }
    }

    // Portable non-recursive fallback: track $ORCA_TEAM_HOME, demands/, and each demands/<id>/ directory in a Map.
    this.syncFallbackWatchers()
  }

  private attachWatcher(
    target: string,
    options: { persistent: boolean; recursive: boolean },
    onChange: () => void
  ): boolean {
    if (this.watchers.has(target)) return true
    try {
      const w = this.watchFactory(target, () => onChange(), options)
      w.on?.('error', (err: Error) => {
        this.log(`fs.watch error on ${target}: ${err.message}`)
        this.closeWatcher(target)
      })
      this.watchers.set(target, w)
      return true
    } catch {
      return false
    }
  }

  private closeWatcher(target: string): void {
    const existing = this.watchers.get(target)
    if (!existing) return
    this.watchers.delete(target)
    if (target === this.getTeamHome()) this.recursiveWatchActive = false
    try {
      existing.close()
    } catch {
      // ignore close errors
    }
  }

  private syncFallbackWatchers(): void {
    if (this.stopped) return
    const home = this.getTeamHome()
    const demandsDir = join(home, 'demands')
    const desired = new Set<string>([home, demandsDir])

    this.attachWatcher(home, { persistent: false, recursive: false }, () => {
      this.syncFallbackWatchers()
      this.scheduleDebouncedRefresh()
    })

    try {
      if (statSync(demandsDir).isDirectory()) {
        this.attachWatcher(demandsDir, { persistent: false, recursive: false }, () => {
          this.syncFallbackWatchers()
          this.scheduleDebouncedRefresh()
        })
        for (const entry of readdirSync(demandsDir, { withFileTypes: true })) {
          if (!entry.isDirectory() || entry.name.startsWith('.')) continue
          const subDir = join(demandsDir, entry.name)
          desired.add(subDir)
          this.attachWatcher(subDir, { persistent: false, recursive: false }, () => {
            this.scheduleDebouncedRefresh()
          })
        }
      }
    } catch {
      // demands directory may not exist yet; home watcher will call syncFallbackWatchers when created
    }

    for (const watchedPath of [...this.watchers.keys()]) {
      if (!desired.has(watchedPath)) {
        this.closeWatcher(watchedPath)
      }
    }
  }

  private scheduleDebouncedRefresh(): void {
    if (this.stopped) return
    if (this.debounceTimer) clearTimeout(this.debounceTimer)
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null
      if (!this.stopped) void this.refresh({ broadcastIfChanged: true }).catch((err) => this.log(`refresh failed: ${(err as Error).message}`))
    }, this.debounceMs)
    if (typeof this.debounceTimer.unref === 'function') this.debounceTimer.unref()
  }

  private schedulePollIfNeeded(): void {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer)
      this.pollTimer = null
    }
    if (this.stopped || this.clients.size === 0) return
    const hasActiveDemand = this.hasActiveNonDeliveredDemand()
    // Fallback CLI refresh ONLY runs while >=1 panel connected AND >=1 active (non-delivered) demand exists
    if (!hasActiveDemand && this.cachedSnapshot !== null) return

    this.pollTimer = setTimeout(() => {
      this.pollTimer = null
      if (this.stopped || this.clients.size === 0) return
      void this.refresh({ broadcastIfChanged: true })
        .catch((err) => this.log(`poll refresh failed: ${(err as Error).message}`))
        .finally(() => this.schedulePollIfNeeded())
    }, this.pollIntervalMs)
    if (typeof this.pollTimer.unref === 'function') this.pollTimer.unref()
  }

  private hasActiveNonDeliveredDemand(): boolean {
    if (!this.cachedSnapshot) return true
    return this.cachedSnapshot.demands.some((d) => !d.brief.isDemo && d.brief.status !== 'delivered')
  }

  private async computeSnapshot(broadcastIfChanged: boolean): Promise<TeamSnapshotPayload> {
    const { config } = await this.configMgr.loadConfig()
    const fileDemands = await this.readFileDemands()
    const nativeData = await this.readNativeOrcaState(fileDemands, config.teams)
    const merged = this.mergeDemands(fileDemands, nativeData, config.teams)

    // Populate Git summaries:
    // - Local team/merged demands: active polled live, delivered frozen once in frozenGitCache.
    // - Native orca-bot/orca-workspace demands: only active demands poll git (capped at 4);
    //   delivered items stay frozen (zero background git polling; fetched on-demand via demands.getDetail).
    let activeNativeGitPolls = 0
    for (const demand of merged) {
      if (!demand.delivery) continue
      const cacheKey = makeGitCacheKey(demand.brief.id, demand.delivery)
      const isNativeOnly = demand.brief.source === 'orca-bot' || demand.brief.source === 'orca-workspace'
      if (demand.brief.status === 'delivered') {
        const frozen = this.frozenGitCache.get(demand.brief.id)
        if (frozen && frozen.cacheKey === cacheKey) {
          demand.gitSummary = frozen.summary
          continue
        }
        if (isNativeOnly) {
          // Freeze historical native bot items & inactive workspaces until clicked (demands.getDetail)
          continue
        }
        const summary = await this.gitVerifier.getDeliverySummary(demand.delivery)
        this.frozenGitCache.set(demand.brief.id, { cacheKey, summary })
        demand.gitSummary = summary
      } else {
        this.frozenGitCache.delete(demand.brief.id)
        if (isNativeOnly) {
          if (activeNativeGitPolls >= MAX_ACTIVE_NATIVE_GIT_POLLS) continue
          activeNativeGitPolls++
        }
        demand.gitSummary = await this.gitVerifier.getDeliverySummary(demand.delivery)
      }
    }

    // Attach dismissable read-only demo demand ONLY when zero real demands exist
    const allSorted = merged.length > 0 ? [...merged] : this.demoDismissed ? [] : [buildDemoDemand()]
    allSorted.sort((a, b) => {
      const rank = (d: DemandSnapshot): number => {
        if (d.brief.status === 'needs_you') return 0
        if (d.brief.status !== 'delivered') {
          return d.brief.source === 'orca-workspace' ? 2 : 1
        }
        return 3
      }
      const diff = rank(a) - rank(b)
      if (diff !== 0) return diff
      return b.brief.updatedAt - a.brief.updatedAt
    })

    // Preserve full un-truncated demand map for on-demand demands.getDetail lookups
    const fullMap = new Map<string, DemandSnapshot>()
    for (const d of allSorted) {
      fullMap.set(d.brief.id, d)
    }
    this.fullDemandsById = fullMap

    const realDemands = allSorted.filter((d) => !d.brief.isDemo)
    const activeCount = realDemands.filter((d) => d.brief.status !== 'delivered').length
    const needsYouCount = realDemands.filter((d) => d.brief.status === 'needs_you').length
    const deliveredCount = realDemands.filter((d) => d.brief.status === 'delivered').length

    const cappedDemands = allSorted.slice(0, MAX_SNAPSHOT_DEMANDS)
    const activeDemand =
      cappedDemands.find((d) => d.brief.status === 'needs_you') ??
      cappedDemands.find((d) => d.brief.status !== 'delivered') ??
      cappedDemands[0]

    const rawPayload: TeamSnapshotPayload = {
      demands: cappedDemands,
      activeDemandId: activeDemand?.brief.id ?? null,
      stats: {
        activeCount,
        needsYouCount,
        deliveredCount,
        totalCount: realDemands.length
      },
      liveWorkers: nativeData.workers.slice(0, 20),
      hash: '',
      generatedAt: this.now(),
      ...(allSorted.length > MAX_SNAPSHOT_DEMANDS ? { truncated: true } : {})
    }

    const budgeted = fitSnapshotBudget(rawPayload, HARD_SNAPSHOT_CAP)
    const canonical = JSON.stringify({
      ...budgeted,
      hash: '',
      generatedAt: 0,
      demands: budgeted.demands.map((d) => ({
        ...d,
        gitSummary: d.gitSummary ? { ...d.gitSummary, collectedAt: 0 } : null
      }))
    })
    const hash = createHash('sha256').update(canonical).digest('hex').slice(0, 24)
    const finalPayload: TeamSnapshotPayload = toStrictJson({ ...budgeted, hash })

    this.cachedSnapshot = finalPayload
    this.updateStatusBar(activeCount, needsYouCount)

    if (broadcastIfChanged && hash !== this.lastBroadcastHash) {
      this.lastBroadcastHash = hash
      this.broadcast('team.snapshot', finalPayload)
    }

    // Keep fallback polling aligned with active demand state
    if (this.clients.size > 0) {
      if (activeCount > 0 && !this.pollTimer) this.schedulePollIfNeeded()
      else if (activeCount === 0 && this.pollTimer) {
        clearTimeout(this.pollTimer)
        this.pollTimer = null
      }
    }

    return finalPayload
  }

  private async readFileDemands(): Promise<DemandSnapshot[]> {
    const root = join(this.getTeamHome(), 'demands')
    let entries
    try {
      entries = await readdir(root, { withFileTypes: true })
    } catch {
      return []
    }

    const out: DemandSnapshot[] = []
    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const dir = join(root, entry.name)
      const brief = await readJsonSafe<DemandBrief>(join(dir, 'brief.json'))
      if (!brief || typeof brief.id !== 'string' || typeof brief.title !== 'string') continue

      const [discussions, consensus, workLedger, delivery] = await Promise.all([
        readJsonlSafe<DiscussionEntry>(join(dir, 'discussion.jsonl')),
        readJsonSafe<DemandConsensus>(join(dir, 'consensus.json')),
        readJsonlSafe<WorkLedgerEntry>(join(dir, 'work-ledger.jsonl')),
        readJsonSafe<DeliveryLink>(join(dir, 'delivery.json'))
      ])

      out.push({
        brief: {
          ...brief,
          round: typeof brief.round === 'number' && brief.round >= 1 ? brief.round : 1,
          source: brief.source ?? 'team'
        },
        discussions,
        consensus,
        workLedger,
        delivery,
        gitSummary: null
      })
    }
    return out
  }

  private async readNativeOrcaState(
    fileDemands: DemandSnapshot[],
    teams: TeamDefinition[]
  ): Promise<{
    items: OrcaBotItemRaw[]
    botChats: OrcaBotChatRaw[]
    works: OrcaBotWorkRaw[]
    workers: LiveWorkerSummary[]
    inbox: OrcaInboxMsgRaw[]
    worktrees: OrcaWorktreePsRaw[]
  }> {
    if (!this.cliPath) {
      return { items: [], botChats: [], works: [], workers: [], inbox: [], worktrees: [] }
    }

    // Always enumerate ALL bots on this host via `orca bot list --json`, merged with configured & file-demand bots
    const botNames = new Set<string>()
    for (const team of teams) {
      if (team.leadRole.botName) botNames.add(team.leadRole.botName)
      for (const role of team.roles) {
        if (role.boundBotName) botNames.add(role.boundBotName)
      }
    }
    for (const d of fileDemands) {
      if (d.brief.leadBot) botNames.add(d.brief.leadBot)
    }

    const [botListRes, worktreePsRes] = await Promise.all([
      this.run(this.cliPath, ['bot', 'list', '--json'], { timeoutMs: 5000 }),
      this.run(this.cliPath, ['worktree', 'ps', '--since', '30d', '--json'], { timeoutMs: 5000 })
    ])

    if (botListRes.exitCode === 0) {
      const parsed = parseJsonOutput<{ result?: { bots?: { name?: string }[] }; bots?: { name?: string }[] }>(botListRes.stdout)
      const rows = parsed?.result?.bots ?? parsed?.bots ?? []
      for (const row of rows) {
        if (row?.name?.trim()) botNames.add(row.name.trim())
      }
    }

    const worktrees: OrcaWorktreePsRaw[] = []
    const nextTrustedPaths = new Set<string>()
    if (worktreePsRes.exitCode === 0) {
      const parsed = parseJsonOutput<{ result?: { worktrees?: OrcaWorktreePsRaw[] }; worktrees?: OrcaWorktreePsRaw[] }>(
        worktreePsRes.stdout
      )
      const rows = parsed?.result?.worktrees ?? parsed?.worktrees ?? []
      for (const w of rows) {
        if (!w) continue
        worktrees.push(w)
        if (!w.botHome && w.repo !== 'Bots' && typeof w.path === 'string' && w.path.trim()) {
          nextTrustedPaths.add(w.path.trim())
        }
      }
    }
    for (const p of nextTrustedPaths) this.trustedWorkspacePaths.add(p)

    const items: OrcaBotItemRaw[] = []
    const botChats: OrcaBotChatRaw[] = []
    const works: OrcaBotWorkRaw[] = []
    const botWorkRows: { botName: string; row: OrcaBotWorkRaw }[] = []
    const orchWorkerRows: OrcaWorkerRaw[] = []
    const inbox: OrcaInboxMsgRaw[] = []

    const tasks: Promise<void>[] = []

    for (const botName of [...botNames].slice(0, MAX_BOTS_PER_SYNC)) {
      tasks.push(
        this.run(this.cliPath, ['bot', 'item', 'list', '--bot', botName, '--all', '--json'], { timeoutMs: 5000 }).then((res) => {
          if (res.exitCode !== 0) return
          const parsed = parseJsonOutput<{ result?: { items?: OrcaBotItemRaw[] }; items?: OrcaBotItemRaw[] }>(res.stdout)
          const rows = parsed?.result?.items ?? parsed?.items ?? []
          for (const row of rows) {
            if (row && typeof row.number === 'number') {
              items.push({ ...row, _botName: botName })
            }
          }
        })
      )
      tasks.push(
        this.run(this.cliPath, ['bot', 'chats', '--bot', botName, '--json'], { timeoutMs: 5000 }).then((res) => {
          if (res.exitCode !== 0) return
          const parsed = parseJsonOutput<{ result?: { chats?: OrcaBotChatRaw[] }; chats?: OrcaBotChatRaw[] }>(res.stdout)
          const rows = parsed?.result?.chats ?? parsed?.chats ?? []
          for (const row of rows) {
            if (row?.id?.trim()) {
              botChats.push({ ...row, _botName: botName })
            }
          }
        })
      )
      tasks.push(
        this.run(this.cliPath, ['bot', 'work', 'list', '--bot', botName, '--json'], { timeoutMs: 5000 }).then((res) => {
          if (res.exitCode !== 0) return
          const parsed = parseJsonOutput<{ result?: { items?: OrcaBotWorkRaw[] }; items?: OrcaBotWorkRaw[] }>(res.stdout)
          const rows = parsed?.result?.items ?? parsed?.items ?? []
          for (const row of rows) {
            if (!row) continue
            works.push(row)
            botWorkRows.push({ botName, row })
          }
        })
      )
    }

    tasks.push(
      this.run(this.cliPath, ['orchestration', 'worker-list', '--json'], { timeoutMs: 5000 }).then((res) => {
        if (res.exitCode !== 0) return
        const parsed = parseJsonOutput<{ result?: { workers?: OrcaWorkerRaw[] }; workers?: OrcaWorkerRaw[] }>(res.stdout)
        const rows = parsed?.result?.workers ?? parsed?.workers ?? []
        for (const row of rows) {
          if (row?.dispatchId) orchWorkerRows.push(row)
        }
      })
    )

    tasks.push(
      this.run(this.cliPath, ['orchestration', 'inbox', '--json'], { timeoutMs: 5000 }).then((res) => {
        if (res.exitCode !== 0) return
        const parsed = parseJsonOutput<{ result?: { messages?: OrcaInboxMsgRaw[] }; messages?: OrcaInboxMsgRaw[] }>(res.stdout)
        const rows = parsed?.result?.messages ?? parsed?.messages ?? []
        for (const msg of rows.slice(0, 30)) if (msg) inbox.push(msg)
      })
    )

    await Promise.all(tasks)

    // Proactively enrich active `needs_you` items whose list payload omitted `question.options`
    // (Orca stores Needs You asks in paginated `commented` events' `data.ask.questions`).
    const needsQuestionEnrich = items.filter((item) => {
      const normStatus = (item.status ?? '').toLowerCase().replace(/_/g, '-')
      if (normStatus !== 'needs-you') return false
      const direct = normalizeQuestion(item.question)
      return !direct || !direct.options || direct.options.length === 0
    })
    if (needsQuestionEnrich.length > 0) {
      await Promise.all(
        needsQuestionEnrich.slice(0, 4).map(async (item) => {
          const fetched = await this.fetchBotItemDetail({ itemUid: item.uid, itemNumber: item.number })
          if (!fetched) return
          const resolved = extractLatestPendingQuestion(fetched.item ?? item, fetched.events)
          if (resolved) item._resolvedQuestion = resolved
          if (typeof fetched.item?.version === 'number') item.version = fetched.item.version
        })
      )
    }

    // Merge and deduplicate live workers deterministically after all concurrent CLI queries settle.
    const workerByDispatch = new Map<string, LiveWorkerSummary>()
    for (const { botName, row } of botWorkRows) {
      if (!row.dispatchId) continue
      const existing = workerByDispatch.get(row.dispatchId)
      if (!existing) {
        workerByDispatch.set(row.dispatchId, {
          dispatchId: row.dispatchId,
          ...(row.title ? { title: row.title } : {}),
          ...(row.agent ? { agent: row.agent } : {}),
          state: row.state ?? 'unknown',
          ...(row.workspace ? { workspace: row.workspace } : {}),
          ...(botName ? { botName } : {}),
          ...(typeof row.startedAt === 'number' && Number.isFinite(row.startedAt) ? { startedAt: row.startedAt } : {})
        })
      }
    }
    for (const row of orchWorkerRows) {
      if (!row.dispatchId) continue
      const existing = workerByDispatch.get(row.dispatchId)
      if (existing) {
        if (!existing.taskId && row.taskId) existing.taskId = row.taskId
        if (row.liveness) existing.liveness = row.liveness
        if (row.outcome) existing.outcome = row.outcome
        if (!existing.agent && row.agent) existing.agent = row.agent
        if (!existing.workspace && row.workspace) existing.workspace = row.workspace
      } else {
        workerByDispatch.set(row.dispatchId, {
          dispatchId: row.dispatchId,
          ...(row.taskId ? { taskId: row.taskId } : {}),
          ...(row.agent ? { agent: row.agent } : {}),
          state: row.state ?? 'unknown',
          ...(row.outcome ? { outcome: row.outcome } : {}),
          ...(row.liveness ? { liveness: row.liveness } : {}),
          ...(row.workspace ? { workspace: row.workspace } : {})
        })
      }
    }

    const workers = [...workerByDispatch.values()].sort((a, b) => a.dispatchId.localeCompare(b.dispatchId))
    return { items, botChats, works, workers, inbox, worktrees }
  }

  private mergeDemands(
    fileDemands: DemandSnapshot[],
    native: {
      items: OrcaBotItemRaw[]
      botChats: OrcaBotChatRaw[]
      works: OrcaBotWorkRaw[]
      workers: LiveWorkerSummary[]
      inbox: OrcaInboxMsgRaw[]
      worktrees: OrcaWorktreePsRaw[]
    },
    teams: TeamDefinition[]
  ): DemandSnapshot[] {
    const byId = new Map<string, DemandSnapshot>()
    const byBotItemKey = new Map<string, DemandSnapshot>()
    const unboundFileByItemNumber = new Map<number, DemandSnapshot>()
    const byDispatchId = new Map<string, DemandSnapshot>()
    const botItemKey = (bot: string, num: number) => `${bot.trim().toLowerCase()}::${num}`

    for (const d of fileDemands) {
      // Normalize authors on local discussions/ledger too
      for (const entry of d.discussions) {
        entry.author = normalizeAuthorLabel(entry.role, entry.author)
      }
      for (const w of d.workLedger) {
        w.role = normalizeAuthorLabel(w.role, null)
      }
      byId.set(d.brief.id, d)
      if (typeof d.brief.itemNumber === 'number') {
        if (d.brief.leadBot?.trim()) {
          byBotItemKey.set(botItemKey(d.brief.leadBot, d.brief.itemNumber), d)
        } else {
          unboundFileByItemNumber.set(d.brief.itemNumber, d)
        }
      }
      for (const disp of d.brief.dispatchIds ?? []) byDispatchId.set(disp, d)
    }

    // Build known repo index from non-botHome worktrees + configured team repos
    const nonBotWorktrees = native.worktrees.filter(
      (w) => !w.botHome && w.repo !== 'Bots' && !w.isArchived && typeof w.path === 'string' && w.path.trim().length > 0
    )
    const knownRepos = buildKnownRepoIndex(nonBotWorktrees, teams)
    const workByDispatch = new Map<string, OrcaBotWorkRaw>()
    for (const w of native.works) {
      if (w.dispatchId) workByDispatch.set(w.dispatchId, w)
    }

    const seenNativeKeys = new Set<string>()
    const itemChatLatest = new Map<string, { hasActive: boolean; maxUpdatedAt: number }>()
    for (const item of native.items) {
      if (typeof item.number !== 'number') continue
      const botName = item.owner?.name || item.assignee?.name || item._botName || ''
      const dedupKey = item.uid || `${botName}:${item.number}`
      if (seenNativeKeys.has(dedupKey)) continue
      seenNativeKeys.add(dedupKey)

      const linkedDispatches = extractItemDispatches(item)
      const itemKey = botItemKey(botName, item.number)
      let matched: DemandSnapshot | undefined = byBotItemKey.get(itemKey) ?? unboundFileByItemNumber.get(item.number)
      if (!matched) {
        for (const disp of linkedDispatches) {
          matched = byDispatchId.get(disp)
          if (matched) break
        }
      }
      if (!matched && item.title) {
        const cleanTitle = item.title.replace(/^\[Team\]\s*/i, '').trim()
        for (const d of byId.values()) {
          if (d.brief.source !== 'team' && d.brief.source !== 'merged') continue
          if (d.brief.leadBot && botName && d.brief.leadBot !== botName) continue
          if (d.brief.title.trim() === cleanTitle) {
            matched = d
            break
          }
        }
      }

      const question = item._resolvedQuestion ?? normalizeQuestion(item.question)
      const mappedStatus = mapOrcaItemStatus(item.status, Boolean(question))
      if (botName && item.chat?.id?.trim()) {
        const chatKey = `${botName.trim().toLowerCase()}::${item.chat.id.trim()}`
        const itemTs = item.updatedAt ?? item.createdAt ?? 0
        const prev = itemChatLatest.get(chatKey)
        itemChatLatest.set(chatKey, {
          hasActive: Boolean(prev?.hasActive) || mappedStatus !== 'delivered',
          maxUpdatedAt: Math.max(prev?.maxUpdatedAt ?? 0, itemTs)
        })
      }
      const inferredRepo = inferRepoForBotItem(item, linkedDispatches, workByDispatch, native.works, nonBotWorktrees, knownRepos)

      if (matched) {
        matched.brief.itemNumber = item.number
        if (item.uid) matched.brief.itemUid = item.uid
        if (typeof item.version === 'number') matched.brief.itemVersion = item.version
        if (question) matched.brief.question = question
        if (linkedDispatches.length > 0) {
          matched.brief.dispatchIds = [...new Set([...(matched.brief.dispatchIds ?? []), ...linkedDispatches])]
        }
        if (matched.brief.status !== 'delivered') {
          if (mappedStatus === 'needs_you' || mappedStatus === 'delivered') {
            matched.brief.status = mappedStatus
          }
        }
        if (inferredRepo) {
          if (!matched.brief.targetRepos || matched.brief.targetRepos.length === 0) {
            matched.brief.targetRepos = [inferredRepo.repoName]
          }
          if (!matched.brief.worktreeId && inferredRepo.worktreeId) {
            matched.brief.worktreeId = inferredRepo.worktreeId
          }
          if (!matched.brief.workspacePath) {
            matched.brief.workspacePath = inferredRepo.repoPath
          }
          if (!matched.delivery) {
            matched.delivery = {
              repoName: inferredRepo.repoName,
              repoPath: inferredRepo.repoPath,
              ...(inferredRepo.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {}),
              branch: inferredRepo.branch,
              updatedAt: item.updatedAt ?? matched.brief.updatedAt
            }
          }
        }
        matched.brief.source = 'merged'
        if (typeof item.updatedAt === 'number' && item.updatedAt > matched.brief.updatedAt) {
          matched.brief.updatedAt = item.updatedAt
        }
        byBotItemKey.set(itemKey, matched)
        unboundFileByItemNumber.delete(item.number)
        for (const disp of linkedDispatches) byDispatchId.set(disp, matched)
      } else {
        const baseSynthId = `item-${item.number}`
        const syntheticId = byId.has(baseSynthId)
          ? `item-${item.number}-${createHash('sha1').update(dedupKey).digest('hex').slice(0, 6)}`
          : baseSynthId
        const createdAt = item.createdAt ?? item.updatedAt ?? 0
        const updatedAt = item.updatedAt ?? createdAt

        // Smart team attribution: match configured team ONLY when bot is actually its leadBot or bound role bot
        const matchedTeam = findStrictTeamForBot(teams, botName)
        const teamId = matchedTeam?.id
        const teamName = matchedTeam?.name ?? (botName || undefined)

        const workLedger: WorkLedgerEntry[] = (item.links ?? [])
          .filter((l) => l.kind === 'dispatch' && (l.latest || l.ref))
          .map((l, idx) => {
            const attributed = resolveDispatchRoleAttribution(l, matchedTeam)
            const summaryText =
              l.title && l.report?.subject && !l.report.subject.includes(l.title)
                ? `${l.title} · ${l.report.subject}`
                : l.report?.subject || l.title || '执行协作任务'
            return {
              id: `link-${item.number}-${idx}`,
              ts: l.settledAt ?? l.startedAt ?? updatedAt,
              role: attributed.role,
              step: humanizeStateLabel(l.state),
              summary: cleanSummaryText(summaryText, 220),
              ...(attributed.executorTag ? { tag: attributed.executorTag } : l.latest || l.ref ? { tag: l.latest || l.ref } : {})
            }
          })

        const discussions: DiscussionEntry[] = []
        const descText = (item.description || item.doneMeans || '').trim()
        if (descText) {
          discussions.push({
            id: `${syntheticId}-desc`,
            ts: createdAt,
            role: matchedTeam?.leadRole.name || botName || 'Bot',
            author: normalizeAuthorLabel(botName, botName || 'Bot'),
            phase: 'brief',
            content: descText.slice(0, 600)
          })
        }
        for (const msg of native.inbox) {
          const msgDisp = msg.payload?.dispatchId
          if (msgDisp && linkedDispatches.includes(msgDisp)) {
            const cleanAuthor = normalizeAuthorLabel(msg.from, msg.subject)
            discussions.push({
              id: msg.id || `inbox-${item.number}-${discussions.length}`,
              ts: updatedAt,
              role: cleanAuthor,
              author: cleanAuthor,
              phase: msg.type === 'worker_done' ? 'decision' : 'discuss',
              content: cleanSummaryText(msg.subject || msg.body || '', 400)
            })
          }
        }

        const latestSummary = cleanSummaryText(
          item.closeNote ||
            discussions[discussions.length - 1]?.content ||
            workLedger[workLedger.length - 1]?.summary ||
            item.doneMeans ||
            item.description ||
            '',
          160
        )

        const delivery: DeliveryLink | null = inferredRepo
          ? {
              repoName: inferredRepo.repoName,
              repoPath: inferredRepo.repoPath,
              ...(inferredRepo.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {}),
              branch: inferredRepo.branch,
              updatedAt
            }
          : null

        const synth: DemandSnapshot = {
          brief: {
            id: syntheticId,
            title: item.title || `Item #${item.number}`,
            leadBot: botName,
            ...(teamId ? { teamId } : {}),
            ...(teamName ? { teamName } : {}),
            status: mappedStatus,
            round: 1,
            itemNumber: item.number,
            ...(item.uid ? { itemUid: item.uid } : {}),
            ...(typeof item.version === 'number' ? { itemVersion: item.version } : {}),
            ...(descText ? { description: descText.slice(0, 400) } : {}),
            ...(latestSummary ? { latestSummary } : {}),
            ...(inferredRepo ? { targetRepos: [inferredRepo.repoName] } : {}),
            ...(inferredRepo?.worktreeId ? { worktreeId: inferredRepo.worktreeId } : {}),
            ...(inferredRepo?.repoPath ? { workspacePath: inferredRepo.repoPath } : {}),
            ...(question ? { question } : {}),
            ...(linkedDispatches.length > 0 ? { dispatchIds: linkedDispatches } : {}),
            source: 'orca-bot',
            createdAt,
            updatedAt
          },
          discussions,
          consensus: null,
          workLedger,
          delivery,
          gitSummary: null
        }

        byId.set(syntheticId, synth)
        byBotItemKey.set(itemKey, synth)
        for (const disp of linkedDispatches) byDispatchId.set(disp, synth)
      }
    }

    // Ingest direct Orca Bot chats (`orca bot chats`) enriched with live botHome agent state.
    const botHomeByName = new Map<string, OrcaWorktreePsRaw>()
    for (const w of native.worktrees) {
      if (!(w.botHome || w.repo === 'Bots') || w.isArchived) continue
      const key = (w.bot || w.displayName || '').trim().toLowerCase()
      if (key && !botHomeByName.has(key)) botHomeByName.set(key, w)
    }

    const seenBotChats = new Set<string>()
    for (const chat of native.botChats) {
      if (chat.closed || !chat.id?.trim()) continue
      const botName = (chat._botName || '').trim()
      if (!botName) continue
      const chatDedupKey = `${botName.toLowerCase()}::${chat.id.trim()}`
      if (seenBotChats.has(chatDedupKey)) continue
      seenBotChats.add(chatDedupKey)

      const botWs = botHomeByName.get(botName.toLowerCase())
      const liveAgent = (botWs?.agents ?? []).find((a) => a.orcaSessionId === chat.id)
      const chatDemand = buildBotChatDemand(chat, botName, botWs, liveAgent, teams)
      if (!chatDemand) continue

      const linkedItemInfo = itemChatLatest.get(chatDedupKey)
      if (linkedItemInfo) {
        const isLiveActive = chatDemand.brief.status !== 'delivered'
        // Skip only when an active Bot Item is currently being driven by this chat, or a non-home chat has no newer activity.
        if (linkedItemInfo.hasActive && chatDemand.brief.updatedAt <= linkedItemInfo.maxUpdatedAt + 60_000) continue
        if (!chat.home && !isLiveActive && chatDemand.brief.updatedAt <= linkedItemInfo.maxUpdatedAt) continue
      }

      if (!byId.has(chatDemand.brief.id)) {
        byId.set(chatDemand.brief.id, chatDemand)
      }
    }

    // Ingest direct Orca project workspaces & agent sessions (source: 'orca-workspace')
    // Skip bot homes (already filtered above) and skip workspaces already linked to an active demand/item.
    const activeDemands = [...byId.values()].filter((d) => d.brief.status !== 'delivered')
    const activeWorktreeIds = new Set<string>()
    const activeTitles = new Set<string>()
    for (const d of activeDemands) {
      if (d.brief.worktreeId) activeWorktreeIds.add(d.brief.worktreeId)
      if (d.delivery?.worktreeId) activeWorktreeIds.add(d.delivery.worktreeId)
      activeTitles.add(d.brief.title.trim().toLowerCase())
    }

    for (const ws of nonBotWorktrees) {
      const agents = Array.isArray(ws.agents) ? ws.agents : []
      const hasActivity = agents.length > 0 || (typeof ws.lastActivityAt === 'number' && ws.lastActivityAt > 0)
      if (!hasActivity) continue

      // Deduplicate against already-linked active demands/items
      if (ws.worktreeId && activeWorktreeIds.has(ws.worktreeId)) continue
      const matchesActiveTaskTitle = agents.some(
        (a) => typeof a.taskTitle === 'string' && a.taskTitle.trim() && activeTitles.has(a.taskTitle.trim().toLowerCase())
      )
      if (matchesActiveTaskTitle) continue

      const wsDemand = buildWorkspaceDemand(ws)
      if (!byId.has(wsDemand.brief.id)) {
        byId.set(wsDemand.brief.id, wsDemand)
      }
    }

    const unique: DemandSnapshot[] = []
    const seenIds = new Set<string>()
    for (const d of byId.values()) {
      if (seenIds.has(d.brief.id)) continue
      seenIds.add(d.brief.id)
      unique.push(d)
    }
    return unique
  }

  private async fetchBotItemDetail(
    itemRef: { itemUid?: string; itemNumber?: number },
    signal?: AbortSignal
  ): Promise<{ item?: OrcaBotItemRaw; events: OrcaBotItemEventRaw[] } | null> {
    if (!this.cliPath) return null
    const baseArgs = itemRef.itemUid
      ? ['bot', 'item', 'show', '--id', itemRef.itemUid]
      : typeof itemRef.itemNumber === 'number'
        ? ['bot', 'item', 'show', String(itemRef.itemNumber)]
        : null
    if (!baseArgs) return null

    let latestItem: OrcaBotItemRaw | undefined
    const allEvents: OrcaBotItemEventRaw[] = []
    const seenEventIds = new Set<string>()
    let cursor: string | undefined

    for (let page = 0; page < 6; page++) {
      const args = cursor ? [...baseArgs, '--after', cursor, '--json'] : [...baseArgs, '--json']
      const res = await this.run(this.cliPath, args, { timeoutMs: 5000, signal })
      if (res.exitCode !== 0) break
      const parsed = parseJsonOutput<{
        result?: { item?: OrcaBotItemRaw; events?: OrcaBotItemEventRaw[]; nextCursor?: string | null }
        item?: OrcaBotItemRaw
        events?: OrcaBotItemEventRaw[]
        nextCursor?: string | null
      }>(res.stdout)
      const item = parsed?.result?.item ?? parsed?.item
      if (item) latestItem = item
      const pageEvents = parsed?.result?.events ?? parsed?.events ?? []
      for (const ev of pageEvents) {
        if (!ev) continue
        if (ev.id) {
          if (seenEventIds.has(ev.id)) continue
          seenEventIds.add(ev.id)
        }
        allEvents.push(ev)
      }
      const nextCursor = (parsed?.result?.nextCursor ?? parsed?.nextCursor ?? '').trim()
      if (!nextCursor || nextCursor === cursor || pageEvents.length === 0) break
      cursor = nextCursor
    }

    if (!latestItem && allEvents.length === 0) return null
    return { item: latestItem, events: allEvents }
  }

  private async readItemOwnerNotes(itemUid?: string, itemNumber?: number): Promise<DiscussionEntry[]> {
    const keys: string[] = []
    if (itemUid?.trim()) keys.push(itemUid.trim().replace(/[^A-Za-z0-9._-]/g, '_'))
    if (typeof itemNumber === 'number' && Number.isInteger(itemNumber) && itemNumber > 0) {
      keys.push(`item-${itemNumber}`)
    }
    const out: DiscussionEntry[] = []
    const seen = new Set<string>()
    for (const k of keys) {
      const rows = await readJsonlSafe<DiscussionEntry>(join(this.getTeamHome(), 'item-notes', `${k}.jsonl`))
      for (const r of rows) {
        if (!r?.id || seen.has(r.id)) continue
        seen.add(r.id)
        out.push(r)
      }
    }
    return out
  }

  private updateStatusBar(activeCount: number, needsYouCount: number): void {
    if (!this.host || !this.host.has('statusBar.update')) return
    const tone = needsYouCount > 0 ? 'warning' : activeCount > 0 ? 'success' : 'neutral'
    const text = `OrcaWorld: ${activeCount} 进行中 · ${needsYouCount} 待拍板`
    const key = `${text}|${tone}`
    if (key === this.lastStatusBarKey) return
    this.lastStatusBarKey = key
    void this.host
      .call('statusBar.update', {
        id: 'team-status',
        text,
        tone,
        tooltip: 'OrcaWorld (Orca世界)'
      })
      .catch(() => {
        this.lastStatusBarKey = ''
      })
  }
}

/** Progressively trims non-essential history so serialized snapshot stays strictly < 30 KiB. */
export function fitSnapshotBudget(payload: TeamSnapshotPayload, maxBytes = HARD_SNAPSHOT_CAP): TeamSnapshotPayload {
  const byteSize = (p: TeamSnapshotPayload) => Buffer.byteLength(JSON.stringify(p), 'utf8')
  if (byteSize(payload) <= maxBytes) return payload

  // Deep-clone mutable copy for progressive trimming
  const copy: TeamSnapshotPayload = JSON.parse(JSON.stringify(payload)) as TeamSnapshotPayload
  copy.truncated = true

  // Pass 1: cap per-demand discussions, workLedger, and git files
  for (const d of copy.demands) {
    if (d.discussions.length > 12) d.discussions = d.discussions.slice(-12)
    for (const e of d.discussions) if (e.content.length > 300) e.content = e.content.slice(0, 300) + '…'
    if (d.workLedger.length > 12) d.workLedger = d.workLedger.slice(-12)
    for (const w of d.workLedger) if (w.summary.length > 200) w.summary = w.summary.slice(0, 200) + '…'
    if (d.gitSummary && d.gitSummary.files.length > 25) {
      d.gitSummary.files = d.gitSummary.files.slice(0, 25)
      d.gitSummary.truncatedFiles = true
    }
    if (d.gitSummary?.subrepos) {
      for (const s of d.gitSummary.subrepos) {
        if (s.files.length > 10) s.files = s.files.slice(0, 10)
      }
    }
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 2: tighten further to recent 4 discussions / 4 ledger / 10 files & trim workers
  copy.liveWorkers = copy.liveWorkers.slice(0, 8)
  for (const d of copy.demands) {
    d.discussions = d.discussions.slice(-4).map((e) => ({ ...e, content: e.content.slice(0, 140) }))
    d.workLedger = d.workLedger.slice(-4).map((w) => ({ ...w, summary: w.summary.slice(0, 120) }))
    if (d.brief.description && d.brief.description.length > 160) d.brief.description = d.brief.description.slice(0, 160) + '…'
    if (d.gitSummary) {
      if (d.gitSummary.files.length > 10) {
        d.gitSummary.files = d.gitSummary.files.slice(0, 10)
        d.gitSummary.truncatedFiles = true
      }
      delete d.gitSummary.recentFiles
      delete d.gitSummary.subrepos
    }
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 2b: compact summaries across all 25 demands BEFORE dropping items (users load full detail on demand via demands.getDetail)
  copy.liveWorkers = copy.liveWorkers.slice(0, 6)
  for (const d of copy.demands) {
    const isDelivered = d.brief.status === 'delivered'
    d.discussions = isDelivered
      ? []
      : d.discussions.slice(-2).map((e) => ({ ...e, content: e.content.slice(0, 100) }))
    d.workLedger = isDelivered
      ? []
      : d.workLedger.slice(-2).map((w) => ({ ...w, summary: w.summary.slice(0, 90) }))
    if (d.brief.latestSummary && d.brief.latestSummary.length > 100) {
      d.brief.latestSummary = d.brief.latestSummary.slice(0, 100) + '…'
    }
    if (isDelivered) {
      delete d.brief.description
      delete d.brief.dispatchIds
    } else if (d.brief.description && d.brief.description.length > 110) {
      d.brief.description = d.brief.description.slice(0, 110) + '…'
    }
    if (d.gitSummary) {
      d.gitSummary.files = isDelivered ? [] : d.gitSummary.files.slice(0, 5)
      if (d.gitSummary.totalFiles > d.gitSummary.files.length) d.gitSummary.truncatedFiles = true
      delete d.gitSummary.recentFiles
      delete d.gitSummary.subrepos
    }
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 3: drop oldest delivered demands until strictly under budget
  while (copy.demands.length > 1 && byteSize(copy) > maxBytes) {
    copy.demands.pop()
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 4: emergency minimal trim across ALL fields (including consensus & brief.question)
  copy.liveWorkers = copy.liveWorkers.slice(0, 3)
  for (const d of copy.demands) {
    d.discussions = d.discussions.slice(-1).map((e) => ({ ...e, content: e.content.slice(0, 120) }))
    d.workLedger = d.workLedger.slice(-1).map((w) => ({ ...w, summary: w.summary.slice(0, 100) }))
    if (d.gitSummary) {
      d.gitSummary.files = d.gitSummary.files.slice(0, 3)
      d.gitSummary.truncatedFiles = true
    }
    if (d.consensus) {
      d.consensus = {
        ...d.consensus,
        targetRepos: d.consensus.targetRepos.slice(0, 6),
        tasks: d.consensus.tasks.slice(0, 5).map((t) => ({ ...t, title: t.title.slice(0, 80) })),
        acceptanceCriteria: d.consensus.acceptanceCriteria.slice(0, 4).map((c) => c.slice(0, 100))
      }
    }
    if (d.brief.description && d.brief.description.length > 120) {
      d.brief.description = d.brief.description.slice(0, 120) + '…'
    }
    if (d.brief.question) {
      d.brief.question = {
        ...d.brief.question,
        prompt: d.brief.question.prompt.slice(0, 240),
        ...(d.brief.question.options
          ? {
              options: d.brief.question.options.slice(0, 5).map((o) => ({
                ...(o.id ? { id: o.id } : {}),
                label: o.label.slice(0, 80),
                ...(o.detail ? { detail: o.detail.slice(0, 80) } : {})
              }))
            }
          : {})
      }
    }
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 4b: drop consensus & bulky arrays if still over budget
  copy.liveWorkers = []
  for (const d of copy.demands) {
    d.consensus = null
    d.discussions = []
    d.workLedger = []
    delete d.brief.targetSelections
    if (d.brief.description && d.brief.description.length > 80) {
      d.brief.description = d.brief.description.slice(0, 80) + '…'
    }
    if (d.brief.title.length > 120) d.brief.title = d.brief.title.slice(0, 120) + '…'
    if (d.brief.dispatchIds && d.brief.dispatchIds.length > 4) d.brief.dispatchIds = d.brief.dispatchIds.slice(0, 4)
    if (d.brief.targetRepos && d.brief.targetRepos.length > 4) d.brief.targetRepos = d.brief.targetRepos.slice(0, 4)
    if (d.brief.question) {
      d.brief.question = {
        ...(d.brief.question.id ? { id: d.brief.question.id } : {}),
        prompt: d.brief.question.prompt.slice(0, 120),
        ...(d.brief.question.options
          ? { options: d.brief.question.options.slice(0, 3).map((o) => ({ label: o.label.slice(0, 48) })) }
          : {})
      }
    }
    if (d.gitSummary) {
      d.gitSummary.files = []
      d.gitSummary.truncatedFiles = true
      if (d.gitSummary.error && d.gitSummary.error.length > 120) d.gitSummary.error = d.gitSummary.error.slice(0, 120) + '…'
    }
  }
  if (byteSize(copy) <= maxBytes) return copy

  // Pass 4c: final hard guarantee that serialized payload is strictly <= maxBytes
  for (const d of copy.demands) {
    delete d.brief.description
    d.brief.question = null
    d.gitSummary = null
    d.delivery = null
    delete d.brief.dispatchIds
    delete d.brief.targetRepos
  }
  while (copy.demands.length > 0 && byteSize(copy) > maxBytes) {
    const last = copy.demands[copy.demands.length - 1]
    if (last.brief.title.length > 24) {
      last.brief.title = last.brief.title.slice(0, Math.floor(last.brief.title.length / 2))
    } else {
      copy.demands.pop()
    }
  }
  return copy
}

function buildDemoDemand(): DemandSnapshot {
  return {
    brief: {
      id: 'demo-onboarding',
      title: '示例需求：配置团队角色并派发首个协作任务',
      leadBot: '总控',
      teamId: 'team-software-dev',
      teamName: '软件研发交付',
      status: 'discussing',
      round: 1,
      description: '这是一条只读示例需求。在创建第一条真实需求或点击“关闭示例”后自动隐藏。',
      source: 'team',
      isDemo: true,
      createdAt: DEMO_TIMESTAMP,
      updatedAt: DEMO_TIMESTAMP
    },
    discussions: [
      {
        id: 'demo-disc-1',
        ts: DEMO_TIMESTAMP,
        role: '总控',
        author: '总控 (示例)',
        phase: 'brief',
        content: '在“团队与项目配置”中自由编排团队、角色与工作目录，随后点击“+ 发起新需求”即可开始协作。'
      }
    ],
    consensus: {
      targetRepos: ['example-project'],
      tasks: [{ id: 'task-1', title: '在团队配置中绑定目标工作区或目录', ownerRole: 'dev', status: 'pending' }],
      acceptanceCriteria: ['完成 team.json 多团队角色与项目配置'],
      agreedAt: DEMO_TIMESTAMP
    },
    workLedger: [],
    delivery: null,
    gitSummary: null
  }
}

function extractItemDispatches(item: OrcaBotItemRaw): string[] {
  const out: string[] = []
  for (const link of item.links ?? []) {
    if (link.kind !== 'dispatch') continue
    if (link.ref) out.push(link.ref)
    if (link.latest) out.push(link.latest)
  }
  return [...new Set(out)]
}

function mapOrcaItemStatus(status: string | undefined, hasQuestion: boolean): DemandStatus {
  const norm = (status ?? '').toLowerCase().replace(/_/g, '-')
  if (norm === 'done' || norm === 'canceled' || norm === 'cancelled') return 'delivered'
  if (norm === 'needs-you' || hasQuestion) return 'needs_you'
  if (norm === 'in-progress') return 'developing'
  if (norm === 'planned' || norm === 'waiting') return 'discussing'
  return 'discussing'
}

const KNOWN_AGENT_NAMES: Record<string, string> = {
  antigravity: 'Antigravity',
  claude: 'Claude',
  codex: 'Codex',
  gemini: 'Gemini',
  cursor: 'Cursor'
}

function isMachineId(raw?: string | null): boolean {
  if (!raw) return true
  const s = raw.trim()
  if (!s) return true
  if (/^(?:ctx|task|msg|dem|disc|work|link|structworker|orca_session_id|pane|term|session)[_:-]/i.test(s)) return true
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s)) return true
  if (/^[0-9a-f]{16,}$/i.test(s)) return true
  if (s.includes('::/')) return true
  return false
}

const ROLE_FAMILY_PATTERNS: readonly { roleNameRe: RegExp; textRe: RegExp }[] = [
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
]

/**
 * Resolves a dispatched worker's real squad role (e.g. "产品" / "研发") and execution carrier
 * (e.g. "Antigravity Worker" or bound sub-bot name) instead of collapsing everything to "Antigravity".
 */
export function resolveDispatchRoleAttribution(
  link: { agent?: string; title?: string; report?: { subject?: string; body?: string } | null },
  team: TeamDefinition | null
): { role: string; author: string; executorTag?: string } {
  const title = (link.title || '').trim()
  const subject = (link.report?.subject || '').trim()
  const combined = `${title} ${subject}`.trim()

  const rawAgentClean = (() => {
    const stripped = (link.agent || '').trim().replace(/^(?:orca_session_id:|bot:|agent:)/i, '')
    if (!stripped || isMachineId(stripped)) return ''
    const lower = stripped.toLowerCase()
    if (lower === 'worker') return ''
    return KNOWN_AGENT_NAMES[lower] || stripped
  })()

  const roles = team ? [...team.roles].sort((a, b) => a.order - b.order) : []
  let matchedRole = null as (typeof roles)[number] | null

  // 1. Explicit bracket/colon prefix: `[产品] ...`, `【研发】...`, `产品：...`, `研发: ...`
  const prefixMatch = title.match(/^(?:\[([^\]]{1,24})\]|【([^】]{1,24})】|([^:：\s]{1,16})[:：])/)
  const explicitPrefix = (prefixMatch?.[1] || prefixMatch?.[2] || prefixMatch?.[3] || '').trim()
  if (explicitPrefix && roles.length > 0) {
    const normPrefix = explicitPrefix.toLowerCase()
    matchedRole =
      roles.find((r) => {
        const rn = r.name.trim().toLowerCase()
        const ri = r.id.trim().toLowerCase()
        const rb = (r.boundBotName || '').trim().toLowerCase()
        return (
          normPrefix === rn ||
          normPrefix === ri ||
          (rb && normPrefix === rb) ||
          (rn.length >= 2 && normPrefix.includes(rn))
        )
      }) ?? null
  }

  // 2. Direct role name or bound bot name match in title/subject
  if (!matchedRole && combined && roles.length > 0) {
    const lowerCombined = combined.toLowerCase()
    matchedRole =
      roles.find((r) => {
        const rn = r.name.trim().toLowerCase()
        const rb = (r.boundBotName || '').trim().toLowerCase()
        return (rn.length >= 2 && lowerCombined.includes(rn)) || (rb.length >= 2 && lowerCombined.includes(rb))
      }) ?? null
  }

  // 3. Semantic role-family fallback (match role name first, then responsibility; never random role-* IDs)
  if (!matchedRole && combined && roles.length > 0) {
    for (const fam of ROLE_FAMILY_PATTERNS) {
      if (!fam.textRe.test(combined)) continue
      const candidate =
        roles.find((r) => fam.roleNameRe.test(r.name)) ??
        roles.find((r) => fam.roleNameRe.test(r.responsibility))
      if (candidate) {
        matchedRole = candidate
        break
      }
    }
  }

  if (matchedRole) {
    const executor =
      matchedRole.bindingMode === 'existing-bot' && matchedRole.boundBotName
        ? matchedRole.boundBotName
        : rawAgentClean
          ? `${rawAgentClean} Worker`
          : 'Worker'
    return {
      role: matchedRole.name,
      author: `${matchedRole.name} · ${executor}`,
      executorTag: executor
    }
  }

  // 4. Even without a configured squad, honor explicit `[Role]` prefix in title
  const bracketPrefix = title.match(/^(?:\[([^\]]{1,24})\]|【([^】]{1,24})】)/)
  const standaloneRole = (bracketPrefix?.[1] || bracketPrefix?.[2] || '').trim()
  if (standaloneRole && !isMachineId(standaloneRole)) {
    const executor = rawAgentClean ? `${rawAgentClean} Worker` : 'Worker'
    return {
      role: standaloneRole,
      author: `${standaloneRole} · ${executor}`,
      executorTag: executor
    }
  }

  const fallback = normalizeAuthorLabel(link.agent, link.title)
  return {
    role: fallback,
    author: fallback,
    ...(rawAgentClean ? { executorTag: `${rawAgentClean} Worker` } : {})
  }
}

export function normalizeAuthorLabel(rawRole?: string | null, contextHint?: string | null): string {
  const clean = (v?: string | null): string => {
    if (!v) return ''
    const stripped = v.trim().replace(/^(?:orca_session_id:|bot:|agent:)/i, '')
    if (!stripped || isMachineId(stripped)) return ''
    const lower = stripped.toLowerCase()
    if (lower === 'owner' || lower === 'user') return '你'
    if (lower === 'worker') return ''
    if (KNOWN_AGENT_NAMES[lower]) return KNOWN_AGENT_NAMES[lower]
    return stripped
  }

  const direct = clean(rawRole)
  if (direct) return direct

  const hint = `${rawRole ?? ''} ${contextHint ?? ''}`
  if (/review|audit|verify|审查|审计|复核/i.test(hint)) return '独立审查'
  return '执行代理'
}

function cleanSummaryText(raw: string, maxLen = 160): string {
  const cleaned = raw
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi, '')
    .replace(/\borca_session_id:[0-9a-f-]+\b/gi, '')
    .replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(?:^|\s)[-*_=]{3,}(?=\s|$)/g, ' ')
    .replace(/(?:^|\s)#{1,6}\s+/g, ' ')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/\*\*|__|[*`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length <= maxLen) return cleaned
  return cleaned.slice(0, maxLen) + '…'
}

function humanizeStateLabel(state?: string | null): string {
  const norm = (state ?? '').toLowerCase().replace(/_/g, '-')
  switch (norm) {
    case 'working':
    case 'in-progress':
      return '执行中'
    case 'completed':
    case 'done':
      return '已完成'
    case 'stopped':
    case 'canceled':
    case 'cancelled':
      return '已停止'
    case 'failed':
      return '执行失败'
    case 'needs-you':
    case 'blocked':
    case 'waiting':
      return '待确认'
    case 'planned':
      return '已规划'
    default:
      return norm || '执行中'
  }
}

function stripBranchRef(branch?: string | null): string {
  if (!branch) return ''
  return branch.trim().replace(/^refs\/heads\//, '')
}

function makeGitCacheKey(demandId: string, delivery: DeliveryLink): string {
  return `${demandId}|${delivery.repoPath}|${delivery.worktreePath ?? ''}|${delivery.branch}|${delivery.updatedAt}`
}

function findStrictTeamForBot(teams: TeamDefinition[], botName: string): TeamDefinition | null {
  if (!botName) return null
  return (
    teams.find(
      (t) => t.leadRole.botName === botName || t.roles.some((r) => r.boundBotName === botName)
    ) ?? null
  )
}

function buildKnownRepoIndex(worktrees: OrcaWorktreePsRaw[], teams: TeamDefinition[]): KnownRepoHint[] {
  const byName = new Map<string, KnownRepoHint>()
  for (const w of worktrees) {
    const repoName = (w.repo || basename(w.path || '')).trim()
    const repoPath = (w.path || '').trim()
    if (!repoName || !repoPath) continue
    const key = repoName.toLowerCase()
    if (!byName.has(key)) {
      byName.set(key, {
        repoName,
        repoPath,
        branch: stripBranchRef(w.branch),
        ...(w.worktreeId ? { worktreeId: w.worktreeId } : {})
      })
    }
  }
  for (const team of teams) {
    for (const role of team.roles) {
      for (const r of role.repos) {
        const key = r.repoName.trim().toLowerCase()
        if (key && r.repoPath && !byName.has(key)) {
          byName.set(key, { repoName: r.repoName.trim(), repoPath: r.repoPath.trim(), branch: '' })
        }
      }
    }
  }
  return [...byName.values()].sort((a, b) => b.repoName.length - a.repoName.length)
}

function inferRepoForBotItem(
  item: OrcaBotItemRaw,
  linkedDispatches: string[],
  workByDispatch: Map<string, OrcaBotWorkRaw>,
  works: OrcaBotWorkRaw[],
  worktrees: OrcaWorktreePsRaw[],
  knownRepos: KnownRepoHint[]
): KnownRepoHint | null {
  const itemTitleNorm = (item.title ?? '').trim().toLowerCase()

  // (a) Direct active agent match in worktree ps by taskTitle
  if (itemTitleNorm) {
    for (const w of worktrees) {
      const hasMatchingAgent = (w.agents ?? []).some(
        (a) => typeof a.taskTitle === 'string' && a.taskTitle.trim().toLowerCase() === itemTitleNorm
      )
      if (hasMatchingAgent && w.path) {
        return {
          repoName: (w.repo || basename(w.path)).trim(),
          repoPath: w.path.trim(),
          branch: stripBranchRef(w.branch),
          ...(w.worktreeId ? { worktreeId: w.worktreeId } : {})
        }
      }
    }
  }

  // (b) Linked bot work entry -> workspace name
  let workspaceNameFromWork = ''
  for (const disp of linkedDispatches) {
    const w = workByDispatch.get(disp)
    if (w?.workspace?.trim()) {
      workspaceNameFromWork = w.workspace.trim()
      break
    }
  }
  if (!workspaceNameFromWork && itemTitleNorm) {
    const byTitle = works.find((w) => w.workspace?.trim() && (w.title ?? '').trim().toLowerCase() === itemTitleNorm)
    if (byTitle?.workspace) workspaceNameFromWork = byTitle.workspace.trim()
  }
  if (workspaceNameFromWork) {
    const lowerWs = workspaceNameFromWork.toLowerCase()
    const hit = knownRepos.find(
      (r) =>
        r.repoName.toLowerCase() === lowerWs ||
        basename(r.repoPath).toLowerCase() === lowerWs ||
        r.repoPath.toLowerCase() === lowerWs
    )
    if (hit) return hit
  }

  // (c) Match known Orca repo/workspace names in title / description / doneMeans
  const haystack = `${item.title ?? ''} ${item.description ?? ''} ${item.doneMeans ?? ''}`.toLowerCase()
  if (haystack.trim()) {
    for (const repo of knownRepos) {
      if (repo.repoName.length < 2) continue
      if (haystack.includes(repo.repoName.toLowerCase())) {
        return repo
      }
    }
  }
  return null
}

function buildBotChatDemand(
  chat: OrcaBotChatRaw,
  botName: string,
  botWs: OrcaWorktreePsRaw | undefined,
  liveAgent: OrcaWorktreeAgentRaw | undefined,
  teams: TeamDefinition[]
): DemandSnapshot | null {
  const lastAsked = (chat.lastAsked || liveAgent?.prompt || '').trim()
  const lastSaid = (chat.lastSaid || liveAgent?.lastAssistantMessage || '').trim()
  if (!lastAsked && !lastSaid) return null

  const liveState = (liveAgent?.state || '').toLowerCase().replace(/_/g, '-')
  const turnState = (chat.lastTurn?.state || '').toLowerCase().replace(/_/g, '-')
  const status: DemandStatus =
    liveState === 'working' || turnState === 'running' || turnState === 'working'
      ? 'developing'
      : liveState === 'blocked' || liveState === 'waiting'
        ? 'needs_you'
        : 'delivered'

  const updatedAt = Math.max(
    chat.lastActivityAt ?? 0,
    chat.lastTurn?.at ?? 0,
    liveAgent?.updatedAt ?? 0,
    liveAgent?.stateStartedAt ?? 0
  )
  const createdAt = liveAgent?.stateStartedAt ?? updatedAt
  const idHash = createHash('sha1').update(`${botName.toLowerCase()}::${chat.id}`).digest('hex').slice(0, 10)
  const id = `chat-${idHash}`

  const rawTitle = (chat.title || '').trim()
  const isGenericHome = chat.home || !rawTitle || rawTitle.toLowerCase() === 'home' || rawTitle === botName
  const title = isGenericHome
    ? lastAsked
      ? `${botName} · ${cleanSummaryText(lastAsked, 48)}`
      : `${botName} · 直接对话`
    : cleanSummaryText(rawTitle, 72)

  const matchedTeam = findStrictTeamForBot(teams, botName)
  const teamId = matchedTeam?.id
  const teamName = matchedTeam?.name ?? botName
  const rawAgentType = liveAgent?.agentType?.trim() || ''

  const discussions: DiscussionEntry[] = []
  const chatId = chat.id?.trim() || undefined
  if (lastAsked) {
    const parsedAsked = extractAttachmentPaths(sanitizeMarkdownContent(lastAsked, 4000))
    discussions.push({
      id: `${id}-asked`,
      ts: createdAt,
      role: 'owner',
      author: '你',
      phase: 'brief',
      content: parsedAsked.text || cleanSummaryText(lastAsked, 400),
      ...(chatId ? { chatId } : {}),
      botName,
      ...(parsedAsked.attachments.length > 0 ? { attachments: parsedAsked.attachments } : {})
    })
  }
  if (lastSaid) {
    const parsedSaid = extractAttachmentPaths(sanitizeMarkdownContent(lastSaid, 8000))
    discussions.push({
      id: `${id}-said`,
      ts: updatedAt,
      role: botName,
      author: botName,
      phase: status === 'delivered' ? 'decision' : 'discuss',
      content: parsedSaid.text || cleanSummaryText(lastSaid, 600),
      ...(chatId ? { chatId } : {}),
      botName,
      ...(parsedSaid.attachments.length > 0 ? { attachments: parsedSaid.attachments } : {})
    })
  }

  const latestSummary = cleanSummaryText(lastSaid || lastAsked || title, 160)

  return {
    brief: {
      id,
      title,
      leadBot: botName,
      ...(teamId ? { teamId } : {}),
      teamName,
      status,
      round: 1,
      ...(latestSummary ? { latestSummary } : {}),
      ...(botWs?.worktreeId ? { worktreeId: botWs.worktreeId } : {}),
      ...(rawAgentType ? { agentType: rawAgentType } : {}),
      source: 'orca-bot',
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
        step: humanizeStateLabel(liveAgent?.state || (status === 'delivered' ? 'done' : 'working')),
        summary: cleanSummaryText(lastSaid || lastAsked || title, 180)
      }
    ],
    delivery: null,
    gitSummary: null
  }
}

function buildWorkspaceDemand(ws: OrcaWorktreePsRaw): DemandSnapshot {
  const repoName = (ws.repo || basename(ws.path || '') || 'Workspace').trim()
  const displayName = (ws.displayName || '').trim()
  const cleanBranch = stripBranchRef(ws.branch)
  const genericNames = new Set(['main', 'master', 'workspace', repoName.toLowerCase()])

  let title = repoName
  if (displayName && !genericNames.has(displayName.toLowerCase())) {
    title = `${repoName} · ${displayName}`
  } else if (cleanBranch && !genericNames.has(cleanBranch.toLowerCase())) {
    title = `${repoName} · ${cleanBranch}`
  }

  const agents = [...(ws.agents ?? [])].sort((a, b) => (b.updatedAt ?? b.stateStartedAt ?? 0) - (a.updatedAt ?? a.stateStartedAt ?? 0))
  const latestAgent = agents[0]
  const rawAgentType = latestAgent?.agentType?.trim() || ''
  const agentLabel = rawAgentType ? KNOWN_AGENT_NAMES[rawAgentType.toLowerCase()] || rawAgentType : '项目会话'

  const anyWorking = ws.status === 'working' || agents.some((a) => a.state === 'working')
  const anyNeedsYou = agents.some((a) => a.state === 'blocked' || a.state === 'waiting')
  const status: DemandStatus = anyWorking ? 'developing' : anyNeedsYou ? 'needs_you' : 'delivered'

  const updatedAt = Math.max(
    ws.lastActivityAt ?? 0,
    latestAgent?.updatedAt ?? 0,
    latestAgent?.stateStartedAt ?? 0
  )
  const createdAt = latestAgent?.stateStartedAt ?? updatedAt
  const idHash = createHash('sha1').update(ws.worktreeId || ws.path || title).digest('hex').slice(0, 10)
  const id = `ws-${idHash}`

  const discussions: DiscussionEntry[] = []
  if (latestAgent) {
    const rawPrompt = (latestAgent.prompt || '').trim()
    const isInternalPrompt = /^You are working inside Orca, a multi-agent IDE/i.test(rawPrompt)
    const promptText = isInternalPrompt
      ? (latestAgent.taskTitle || latestAgent.conversationName || '').trim()
      : rawPrompt || (latestAgent.conversationName || '').trim()

    if (promptText) {
      discussions.push({
        id: `${id}-prompt`,
        ts: latestAgent.stateStartedAt ?? updatedAt,
        role: 'owner',
        author: '你',
        phase: 'brief',
        content: cleanSummaryText(promptText, 240)
      })
    }
    if (latestAgent.lastAssistantMessage?.trim()) {
      discussions.push({
        id: `${id}-reply`,
        ts: latestAgent.updatedAt ?? updatedAt,
        role: rawAgentType || 'agent',
        author: agentLabel,
        phase: status === 'delivered' ? 'decision' : 'discuss',
        content: cleanSummaryText(latestAgent.lastAssistantMessage, 320)
      })
    }
  }

  const latestSummary = cleanSummaryText(
    latestAgent?.lastAssistantMessage ||
      latestAgent?.conversationName ||
      latestAgent?.taskTitle ||
      discussions[0]?.content ||
      (cleanBranch ? `${repoName} · ${cleanBranch}` : repoName),
    150
  )

  return {
    brief: {
      id,
      title,
      leadBot: agentLabel,
      teamName: repoName,
      status,
      round: 1,
      ...(latestSummary ? { latestSummary } : {}),
      targetRepos: [repoName],
      ...(ws.worktreeId ? { worktreeId: ws.worktreeId } : {}),
      ...(ws.path ? { workspacePath: ws.path } : {}),
      ...(rawAgentType ? { agentType: rawAgentType } : {}),
      source: 'orca-workspace',
      createdAt,
      updatedAt
    },
    discussions,
    consensus: null,
    workLedger: latestAgent
      ? [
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
        ]
      : [],
    delivery: ws.path
      ? {
          repoName,
          repoPath: ws.path,
          ...(ws.worktreeId ? { worktreeId: ws.worktreeId } : {}),
          branch: cleanBranch,
          updatedAt
        }
      : null,
    gitSummary: null
  }
}

/** Extracts Orca `@"/abs/path/file.md"` file references while preserving surrounding Markdown prose. */
export function extractAttachmentPaths(raw: string): { text: string; attachments: string[] } {
  const attachments: string[] = []
  const seen = new Set<string>()
  const text = raw
    .replace(/@"([^"\r\n]+)"/g, (_match, filePath: string) => {
      const cleaned = filePath.trim()
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned)
        attachments.push(cleaned)
      }
      return ''
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { text, attachments }
}

/** Preserves full Markdown structure and newlines for detail views while stripping internal machine IDs. */
export function sanitizeMarkdownContent(raw: string, maxLen = 16_000): string {
  const cleaned = raw
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi, '')
    .replace(/\borca_session_id:[0-9a-f-]+\b/gi, '')
    .replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  if (cleaned.length <= maxLen) return cleaned
  return cleaned.slice(0, maxLen) + '\n…'
}

const OWNER_PREFIX_RE = /^(?:\[(?:owner|主人|老板)\]|【(?:owner|主人|老板)】)\s*/i

function extractItemDetailRecords(
  item: OrcaBotItemRaw | undefined,
  events: OrcaBotItemEventRaw[],
  brief: DemandBrief,
  team: TeamDefinition | null = null
): { discussions: DiscussionEntry[]; workLedger: WorkLedgerEntry[] } {
  const ownerName = item?.owner?.name || item?.assignee?.name || brief.leadBot || 'Bot'
  const fallbackChatId = item?.chat?.id?.trim() || undefined
  const discussions: DiscussionEntry[] = []
  const workLedger: WorkLedgerEntry[] = []

  const resolveEventActor = (actor?: OrcaBotItemEventRaw['actor']): string => {
    if (!actor) return ownerName
    if (actor.kind === 'user' || actor.kind === 'owner') return '你'
    if (actor.name && !isMachineId(actor.name)) return actor.name
    if (actor.kind === 'bot') return ownerName
    return normalizeAuthorLabel(actor.kind, ownerName)
  }

  for (let idx = 0; idx < events.length; idx++) {
    const ev = events[idx]
    if (!ev) continue
    const evId = ev.id || `ev-${idx}`
    const ts = typeof ev.at === 'number' ? ev.at : brief.updatedAt
    const actor = resolveEventActor(ev.actor)
    const evChatId = ev.actor?.chatId?.trim() || fallbackChatId
    const kind = (ev.kind || '').toLowerCase()

    if (kind === 'made') {
      const rawText = sanitizeMarkdownContent(ev.data?.doneMeans || ev.data?.description || ev.data?.title || brief.title, 16_000)
      const { text, attachments } = extractAttachmentPaths(rawText)
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: actor,
          author: actor,
          phase: 'brief',
          content: text || brief.title,
          ...(evChatId ? { chatId: evChatId } : {}),
          botName: ownerName,
          ...(attachments.length > 0 ? { attachments } : {})
        })
      }
    } else if (kind === 'commented' || kind === 'comment') {
      const rawComment = sanitizeMarkdownContent(ev.data?.text || ev.data?.note || '', 16_000)
      const isOwnerReply = Boolean(ev.data?.answers) || OWNER_PREFIX_RE.test(rawComment)
      const stripped = isOwnerReply ? rawComment.replace(OWNER_PREFIX_RE, '').trim() : rawComment
      const { text, attachments } = extractAttachmentPaths(stripped)
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: isOwnerReply ? 'owner' : actor,
          author: isOwnerReply ? '你' : actor,
          phase: isOwnerReply ? 'decision' : 'discuss',
          content: text,
          ...(evChatId ? { chatId: evChatId } : {}),
          botName: ownerName,
          ...(attachments.length > 0 ? { attachments } : {})
        })
      }
    } else if (kind === 'answered' || kind === 'asked' || kind === 'question') {
      const rawAns = sanitizeMarkdownContent(
        [ev.data?.option ? `选择：${ev.data.option}` : '', ev.data?.text || ev.data?.prompt || ''].filter(Boolean).join('\n'),
        16_000
      )
      const { text, attachments } = extractAttachmentPaths(rawAns)
      const isOwnerAns = kind === 'answered' || ev.actor?.kind === 'owner' || ev.actor?.kind === 'user'
      if (text || attachments.length > 0) {
        discussions.push({
          id: `${brief.id}-${evId}`,
          ts,
          role: isOwnerAns ? 'owner' : actor,
          author: isOwnerAns ? '你' : actor,
          phase: 'decision',
          content: text,
          ...(evChatId ? { chatId: evChatId } : {}),
          botName: ownerName,
          ...(attachments.length > 0 ? { attachments } : {})
        })
      }
    } else if (kind === 'status') {
      const fromLabel = humanizeStateLabel(ev.data?.from)
      const toLabel = humanizeStateLabel(ev.data?.to || ev.data?.status)
      const note = ev.data?.closeNote || ev.data?.note || ''
      workLedger.push({
        id: `${brief.id}-${evId}`,
        ts,
        role: actor,
        step: `状态更新 · ${toLabel}`,
        summary: note ? `${fromLabel} → ${toLabel}：${cleanSummaryText(note, 260)}` : `${fromLabel} → ${toLabel}`
      })
    }
  }

  for (let idx = 0; idx < (item?.links ?? []).length; idx++) {
    const l = item!.links![idx]
    if (l.kind !== 'dispatch') continue
    const attributed = resolveDispatchRoleAttribution(l, team)
    const ts = l.settledAt ?? l.startedAt ?? brief.updatedAt
    const ledgerSummary =
      l.title && l.report?.subject && !l.report.subject.includes(l.title)
        ? `${l.title} · ${l.report.subject}`
        : l.report?.subject || l.title || '执行协作任务'
    workLedger.push({
      id: `${brief.id}-link-${idx}`,
      ts,
      role: attributed.role,
      step: humanizeStateLabel(l.state),
      summary: cleanSummaryText(ledgerSummary, 260),
      ...(attributed.executorTag ? { tag: attributed.executorTag } : {})
    })
    if (l.report?.body?.trim()) {
      const rawReport = sanitizeMarkdownContent(
        l.report.subject ? `### ${l.report.subject}\n\n${l.report.body}` : l.report.body,
        16_000
      )
      const { text, attachments } = extractAttachmentPaths(rawReport)
      discussions.push({
        id: `${brief.id}-report-${idx}`,
        ts,
        role: attributed.role,
        author: attributed.author,
        phase: 'decision',
        content: text,
        ...(fallbackChatId ? { chatId: fallbackChatId } : {}),
        botName: ownerName,
        ...(attachments.length > 0 ? { attachments } : {})
      })
    }
  }

  discussions.sort((a, b) => a.ts - b.ts)
  workLedger.sort((a, b) => a.ts - b.ts)
  return { discussions, workLedger }
}

export function normalizeQuestion(
  q: OrcaAskEnvelopeRaw | null | undefined,
  fallbackId?: string
): NeedsYouQuestion | null {
  if (!q) return null
  // Handle Orca's real `ask` envelope: `{ context?: string, questions: [{ prompt, options, recommended, multi }] }`
  const primary: OrcaAskQuestionRaw =
    Array.isArray(q.questions) && q.questions.length > 0 ? q.questions[0] : q
  const prompt = (primary.prompt || primary.text || q.prompt || q.text || '').trim()
  if (!prompt) return null

  const rawOptions = Array.isArray(primary.options)
    ? primary.options
    : Array.isArray(q.options)
      ? q.options
      : []
  const options = rawOptions
    .map((o) => {
      if (typeof o === 'string') {
        const label = o.trim()
        return label ? { label } : null
      }
      if (o && typeof o.label === 'string' && o.label.trim()) {
        return {
          ...(o.id ? { id: o.id } : {}),
          label: o.label.trim(),
          ...(typeof o.detail === 'string' && o.detail.trim() ? { detail: o.detail.trim() } : {})
        }
      }
      return null
    })
    .filter((o): o is NonNullable<typeof o> => o !== null)

  const context = typeof q.context === 'string' && q.context.trim() ? q.context.trim() : undefined
  const recommended =
    typeof primary.recommended === 'number' && Number.isInteger(primary.recommended)
      ? primary.recommended
      : typeof q.recommended === 'number' && Number.isInteger(q.recommended)
        ? q.recommended
        : undefined
  const multi =
    typeof primary.multi === 'boolean' ? primary.multi : typeof q.multi === 'boolean' ? q.multi : undefined
  const id = primary.id || q.id || fallbackId

  return {
    ...(id ? { id } : {}),
    ...(context ? { context } : {}),
    prompt,
    ...(options.length > 0 ? { options } : {}),
    ...(typeof recommended === 'number' ? { recommended } : {}),
    ...(typeof multi === 'boolean' ? { multi } : {})
  }
}

/**
 * Resolves the active pending Needs You question & options from an item and its paginated events.
 * Prefers `item.question` when populated with options, otherwise extracts the latest unanswered
 * `commented` event carrying `data.ask.questions` while the item is in `needs_you`.
 */
export function extractLatestPendingQuestion(
  item: OrcaBotItemRaw | undefined,
  events: OrcaBotItemEventRaw[]
): NeedsYouQuestion | null {
  const fromItem = normalizeQuestion(item?.question)
  if (fromItem && fromItem.options && fromItem.options.length > 0) return fromItem

  const normStatus = (item?.status ?? '').toLowerCase().replace(/_/g, '-')
  const isNeedsYou = normStatus === 'needs-you'
  if (!isNeedsYou && !fromItem) return null

  const answeredIds = new Set<string>()
  for (const ev of events) {
    if (typeof ev?.data?.answers === 'string' && ev.data.answers.trim()) {
      answeredIds.add(ev.data.answers.trim())
    }
  }

  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i]
    if (!ev) continue
    if (ev.id && answeredIds.has(ev.id)) continue
    if (ev.data?.ask) {
      const normalized = normalizeQuestion(ev.data.ask, ev.id)
      if (normalized) return normalized
    }
  }

  return fromItem
}

async function readJsonSafe<T>(filePath: string): Promise<T | null> {
  try {
    const info = await stat(filePath)
    if (!info.isFile()) return null
    const raw = await readFile(filePath, 'utf8')
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

async function readJsonlSafe<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await readFile(filePath, 'utf8')
    const out: T[] = []
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed) continue
      try {
        out.push(JSON.parse(trimmed) as T)
      } catch {
        // skip malformed line
      }
    }
    return out
  } catch {
    return []
  }
}
