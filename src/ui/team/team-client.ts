// Unified typed RPC & push-event client for OrcaWorld across:
// - Orca Right-Sidebar Panel & .orcaworld Custom Editor (window.orca.plugin.request / on)
// - Local Browser Dashboard (POST /api/team/<method> + authenticated SSE /api/events)
import { toStrictJson } from '../../shared/strict-json.ts'
import {
  findTeamForDemand,
  type DemandSnapshot,
  type DynamicTeamRole,
  type RespondNeedsYouResult,
  type TeamConfig,
  type TeamPushEvent,
  type TeamPushEventMap,
  type TeamRpcMethod,
  type TeamRpcRequest,
  type TeamRpcResponse,
  type TeamScenario
} from '../../shared/team-contract.ts'
import { formatRelativeTime, translate, type Lang } from './i18n.ts'
import { readToken } from '../transport/http-transport.ts'

export type WorkbenchSurface = 'panel' | 'canvas' | 'dashboard'
export type ThemeMode = 'light' | 'dark'
export type ThemePreference = 'auto' | ThemeMode

export interface TeamPushHandlers {
  onSnapshot?: (payload: TeamPushEventMap['team.snapshot']) => void
  onConfigChanged?: (payload: TeamPushEventMap['team.configChanged']) => void
  onDemandsChanged?: (payload: TeamPushEventMap['demands.changed']) => void
  onConnectionChange?: (status: 'connecting' | 'live' | 'offline') => void
  onAuthError?: (message: string) => void
}

export interface TeamClient {
  readonly kind: 'orca' | 'http'
  readonly clientId: string
  request<M extends TeamRpcMethod>(
    method: M,
    input?: TeamRpcRequest<M>,
    options?: { signal?: AbortSignal; timeoutMs?: number }
  ): Promise<TeamRpcResponse<M>>
  connect(): Promise<TeamRpcResponse<'team.connect'>>
  disconnect(): Promise<void>
  subscribe(handlers: TeamPushHandlers): () => void
  openExternal?: (url: string) => Promise<void>
  getDashboardUrl?: () => Promise<string | null>
}

export interface OrcaFrameLike {
  plugin: {
    request(name: string, input?: unknown, options?: { timeoutMs?: number }): Promise<unknown>
    on(event: string, handler: (payload: unknown) => void): { dispose(): void }
  }
  on?: (event: string, handler: (payload: unknown) => void) => { dispose(): void }
  shell?: { openExternal(url: string): Promise<{ opened: boolean }> }
}

export function detectOrcaFrame(): OrcaFrameLike | null {
  const candidate = (globalThis as { orca?: OrcaFrameLike }).orca
  return candidate && typeof candidate.plugin?.request === 'function' ? candidate : null
}

function makeClientId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8)
  return `${prefix}-${Date.now().toString(36)}-${rand}`
}

export function createOrcaTeamClient(frame: OrcaFrameLike, clientId = makeClientId('orca')): TeamClient {
  const request: TeamClient['request'] = async (method, input, options) => {
    if (options?.signal?.aborted) {
      return { ok: false, error: { code: 'cancelled', message: 'Request cancelled.' } } as TeamRpcResponse<typeof method>
    }
    try {
      // Strictly strip undefined keys & non-JSON values before Orca IPC validation
      const sanitizedInput = toStrictJson(input ?? {})
      const promise = frame.plugin.request(method, sanitizedInput, { timeoutMs: options?.timeoutMs ?? 15000 })
      const result = options?.signal ? await raceWithAbort(promise, options.signal) : await promise
      return normalizeRpcResponse(result) as TeamRpcResponse<typeof method>
    } catch (error) {
      const err = error as Error & { code?: string }
      return {
        ok: false,
        error: { code: err.code ?? (options?.signal?.aborted ? 'cancelled' : 'action_failed'), message: err.message }
      } as TeamRpcResponse<typeof method>
    }
  }

  return {
    kind: 'orca',
    clientId,
    request,
    connect: () => request('team.connect', { clientId }),
    async disconnect() {
      await request('team.disconnect', { clientId }, { timeoutMs: 2000 }).catch(() => undefined)
    },
    subscribe(handlers) {
      handlers.onConnectionChange?.('live')
      const subs = [
        frame.plugin.on('team.snapshot', (payload) => handlers.onSnapshot?.(payload as TeamPushEventMap['team.snapshot'])),
        frame.plugin.on('team.configChanged', (payload) => handlers.onConfigChanged?.(payload as TeamPushEventMap['team.configChanged'])),
        frame.plugin.on('demands.changed', (payload) => handlers.onDemandsChanged?.(payload as TeamPushEventMap['demands.changed']))
      ]
      return () => {
        for (const s of subs) s.dispose()
      }
    },
    openExternal: frame.shell
      ? async (url: string) => {
          await frame.shell!.openExternal(url)
        }
      : undefined,
    async getDashboardUrl() {
      try {
        const res = (await frame.plugin.request('flow.command', {
          requestId: makeClientId('dashinfo'),
          kind: 'dashboard.info',
          params: {}
        })) as { ok?: boolean; result?: { enabled?: boolean; url?: string | null } }
        return res?.ok && res.result?.enabled && res.result.url ? res.result.url : null
      } catch {
        return null
      }
    }
  }
}

export function createHttpTeamClient(
  token: string,
  options: { baseUrl?: string; fetchImpl?: typeof fetch; clientId?: string; retryBaseMs?: number } = {}
): TeamClient {
  const baseUrl = (options.baseUrl ?? '').replace(/\/$/, '')
  const fetchFn = options.fetchImpl ?? globalThis.fetch.bind(globalThis)
  const clientId = options.clientId ?? makeClientId('http')
  const retryBaseMs = options.retryBaseMs ?? 500
  const authHeaders = { Authorization: `Bearer ${token}` }

  const postRpc = async <M extends TeamRpcMethod>(
    method: M,
    input?: TeamRpcRequest<M>,
    reqOpts?: { signal?: AbortSignal; keepalive?: boolean }
  ): Promise<TeamRpcResponse<M>> => {
    try {
      const sanitizedInput = toStrictJson(input ?? {})
      const res = await fetchFn(`${baseUrl}/api/team/${method}`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizedInput),
        signal: reqOpts?.signal,
        keepalive: reqOpts?.keepalive,
        cache: 'no-store'
      })
      const json = (await res.json()) as unknown
      return normalizeRpcResponse(json) as TeamRpcResponse<M>
    } catch (error) {
      const err = error as Error & { name?: string }
      return {
        ok: false,
        error: {
          code: err.name === 'AbortError' ? 'cancelled' : 'offline',
          message: err.message
        }
      } as TeamRpcResponse<M>
    }
  }

  const request: TeamClient['request'] = (method, input, reqOpts) => postRpc(method, input, reqOpts)

  return {
    kind: 'http',
    clientId,
    request,
    connect: () => postRpc('team.connect', { clientId }),
    async disconnect() {
      await postRpc('team.disconnect', { clientId }, { keepalive: true }).catch(() => undefined)
    },
    subscribe(handlers) {
      let stopped = false
      let controller: AbortController | null = null
      let attempt = 0
      let hasConnectedOnce = false

      const loop = async () => {
        while (!stopped) {
          controller = new AbortController()
          try {
            handlers.onConnectionChange?.('connecting')
            const res = await fetchFn(`${baseUrl}/api/events`, {
              headers: authHeaders,
              signal: controller.signal,
              cache: 'no-store'
            })
            if (res.status === 401 || res.status === 403) {
              stopped = true
              handlers.onConnectionChange?.('offline')
              handlers.onAuthError?.(translate(readPreferredLang(), 'notice.authFailed', { status: res.status }))
              return
            }
            if (!res.ok || !res.body) throw new Error(`SSE status ${res.status}`)
            const isReconnect = hasConnectedOnce
            hasConnectedOnce = true
            attempt = 0
            handlers.onConnectionChange?.('live')
            if (isReconnect) {
              void request('demands.snapshot', { forceRefresh: true }).then((snapRes) => {
                if (!stopped && snapRes.ok) handlers.onSnapshot?.(snapRes.result)
              })
            }
            await readSseStream(res.body, (event, data) => {
              if (!data) return
              try {
                const parsed = JSON.parse(data) as unknown
                if (event === 'team.snapshot') handlers.onSnapshot?.(parsed as TeamPushEventMap['team.snapshot'])
                else if (event === 'team.configChanged') handlers.onConfigChanged?.(parsed as TeamPushEventMap['team.configChanged'])
                else if (event === 'demands.changed') handlers.onDemandsChanged?.(parsed as TeamPushEventMap['demands.changed'])
              } catch {
                // ignore malformed SSE frame
              }
            })
          } catch {
            if (stopped) return
          }
          if (stopped) return
          attempt++
          handlers.onConnectionChange?.('offline')
          await new Promise((r) => setTimeout(r, Math.min(10000, retryBaseMs * 2 ** Math.min(attempt, 4))))
        }
      }
      void loop()
      return () => {
        stopped = true
        controller?.abort()
      }
    },
    async openExternal(url: string) {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }
}

export function createTeamClient(surface: WorkbenchSurface): { client: TeamClient | null; missingToken?: boolean } {
  const frame = detectOrcaFrame()
  if (frame && surface !== 'dashboard') {
    return { client: createOrcaTeamClient(frame) }
  }
  const token = readToken()
  if (!token) {
    return { client: null, missingToken: true }
  }
  return { client: createHttpTeamClient(token) }
}

// ---------------------------------------------------------------------------
// Pure Helpers (shared by components & unit-tested directly)
// ---------------------------------------------------------------------------

export const NARROW_BREAKPOINT_PX = 720

export function isNarrowViewport(width: number): boolean {
  return width < NARROW_BREAKPOINT_PX
}

export function resolveTheme(pref: ThemePreference, hostTheme: ThemeMode): ThemeMode {
  return pref === 'auto' ? hostTheme : pref
}

export interface NeedsYouDraftState {
  selectedOption: string
  comment: string
  conflictVersion: number | null
  conflictMessage: string | null
}

/** Preserves user's typed comment and selected option when an optimistic-lock version conflict occurs. */
export function applyNeedsYouResponse(
  prev: NeedsYouDraftState,
  result: RespondNeedsYouResult
): NeedsYouDraftState {
  if (result.conflict) {
    return {
      selectedOption: prev.selectedOption,
      comment: prev.comment,
      conflictVersion: result.latestVersion ?? null,
      conflictMessage:
        result.message ||
        `版本已更新至 v${result.latestVersion ?? '?'}，你的草稿已保留，请先刷新再提交。`
    }
  }
  if (result.ok && !result.dryRun) {
    return {
      selectedOption: '',
      comment: '',
      conflictVersion: null,
      conflictMessage: null
    }
  }
  return {
    ...prev,
    conflictMessage: result.ok ? null : (result.message ?? '提交失败')
  }
}

export interface SubmittedNeedsYouRecord {
  demandId: string
  version: number
  submittedAt: number
  summary: string
  deliveredToBot?: string
}

export type SubmittedNeedsYouMap = Record<string, SubmittedNeedsYouRecord>

export function recordSubmittedNeedsYou(
  map: SubmittedNeedsYouMap,
  record: SubmittedNeedsYouRecord
): SubmittedNeedsYouMap {
  return {
    ...map,
    [record.demandId]: record
  }
}

/**
 * Returns the submitted lock record if the demand is still showing the same Needs You version
 * that the owner already submitted (preventing duplicate rapid clicks while the Bot updates asynchronously).
 */
export function isNeedsYouVersionLocked(
  map: SubmittedNeedsYouMap,
  brief: { id: string; status: DemandSnapshot['brief']['status']; itemVersion?: number }
): SubmittedNeedsYouRecord | null {
  const rec = map[brief.id]
  if (!rec) return null
  if (brief.status !== 'needs_you') return null
  const currentVersion = typeof brief.itemVersion === 'number' ? brief.itemVersion : 0
  if (currentVersion > rec.version) return null
  return rec
}

/** Removes synced entries once a demand leaves `needs_you` or advances past the submitted item version. */
export function pruneSyncedNeedsYou(
  map: SubmittedNeedsYouMap,
  demands: DemandSnapshot[]
): SubmittedNeedsYouMap {
  const keys = Object.keys(map)
  if (keys.length === 0) return map
  const byId = new Map(demands.map((d) => [d.brief.id, d.brief]))
  let changed = false
  const next: SubmittedNeedsYouMap = {}
  for (const key of keys) {
    const rec = map[key]
    const brief = byId.get(key)
    if (!brief || isNeedsYouVersionLocked(map, brief)) {
      next[key] = rec
    } else {
      changed = true
    }
  }
  return changed ? next : map
}

export type InspectorTarget =
  | { kind: 'brief'; tab: 'discussion' }
  | { kind: 'edge-chat'; tab: 'discussion' }
  | { kind: 'role'; roleId: string; roleName: string; tab: 'ledger' | 'discussion' }
  | { kind: 'agent'; tab: 'delivery' }
  | { kind: 'edge-diff'; tab: 'delivery' }
  | { kind: 'delivery'; tab: 'delivery' }

export interface SwimlaneNodeSummary {
  id: string
  target: InspectorTarget
  kicker: string
  title: string
  summary: string
  statusLabel: string
  accent: 'terracotta' | 'spruce' | 'indigo' | 'neutral'
  repoChips: { name: string; hit: boolean }[]
}

export interface SwimlaneModel {
  teamName: string
  scenario: TeamScenario
  isWorkspaceSession: boolean
  briefNode: SwimlaneNodeSummary
  roleNodes: SwimlaneNodeSummary[]
  agentNode: SwimlaneNodeSummary
  deliveryNode: SwimlaneNodeSummary
  chatPillLabel: string
  diffPillLabel: string
  activeFlow: boolean
}

export type DemandStatusFilter = 'all' | 'active' | 'needs_you' | 'delivered' | 'idle'
export type DemandSourceFilter = 'all' | 'team' | 'orca-bot' | 'orca-workspace'

export interface HudStatusCounts {
  needsYou: number
  active: number
  delivered: number
  idle: number
  total: number
}

/** Computes mutually-exclusive 4-cell HUD counts separating true Delivered tasks from Idle workspace sessions. */
export function computeHudCounts(demands: DemandSnapshot[]): HudStatusCounts {
  let needsYou = 0
  let active = 0
  let delivered = 0
  let idle = 0
  for (const d of demands) {
    if (d.brief.status === 'needs_you') needsYou++
    else if (d.brief.status !== 'delivered') active++
    else if (d.brief.source === 'orca-workspace') idle++
    else delivered++
  }
  return { needsYou, active, delivered, idle, total: demands.length }
}

export interface OwnerFilterOption {
  value: string
  label: string
}

export interface OwnerFilterGroup {
  kind: 'team' | 'bot' | 'project'
  label: string
  options: OwnerFilterOption[]
}

/** Builds consistently prefixed `[团队]` / `[Bot]` / `[项目]` owner filter groups for the custom pixel dropdown. */
export function buildOwnerFilterGroups(
  demands: DemandSnapshot[],
  config: TeamConfig | null,
  lang: Lang = 'zh'
): OwnerFilterGroup[] {
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const teamPrefix = t('filter.prefixTeam')
  const botPrefix = t('filter.prefixBot')
  const projPrefix = t('filter.prefixProject')

  const teamsMap = new Map<string, string>()
  const botsMap = new Map<string, string>()
  const projectsMap = new Map<string, string>()

  for (const team of config?.teams ?? []) {
    if (team.id && team.name) teamsMap.set(team.id, team.name)
    if (team.leadRole.botName?.trim()) botsMap.set(team.leadRole.botName.trim(), team.leadRole.botName.trim())
    for (const r of team.roles) {
      if (r.boundBotName?.trim()) botsMap.set(r.boundBotName.trim(), r.boundBotName.trim())
    }
  }

  for (const d of demands) {
    if (d.brief.source === 'orca-workspace') {
      const repo = (d.brief.teamName || d.delivery?.repoName || d.brief.title || '').trim()
      if (repo) projectsMap.set(repo, repo)
      continue
    }
    const matchedTeam = findTeamForDemand(config, d.brief)
    if (matchedTeam) {
      teamsMap.set(matchedTeam.id, matchedTeam.name)
    } else if (d.brief.teamId && d.brief.teamName) {
      teamsMap.set(d.brief.teamId, d.brief.teamName)
    }
    const botName = (d.brief.leadBot || '').trim()
    if (botName) botsMap.set(botName, botName)
  }

  const groups: OwnerFilterGroup[] = []
  if (teamsMap.size > 0) {
    groups.push({
      kind: 'team',
      label: t('filter.groupTeams'),
      options: [...teamsMap.entries()].map(([id, name]) => ({
        value: `team:${id}`,
        label: `${teamPrefix} ${name}`
      }))
    })
  }
  if (botsMap.size > 0) {
    groups.push({
      kind: 'bot',
      label: t('filter.groupBots'),
      options: [...botsMap.entries()].map(([name]) => ({
        value: `bot:${name}`,
        label: `${botPrefix} ${name}`
      }))
    })
  }
  if (projectsMap.size > 0) {
    groups.push({
      kind: 'project',
      label: t('filter.groupProjects'),
      options: [...projectsMap.entries()].map(([name]) => ({
        value: `project:${name}`,
        label: `${projPrefix} ${name}`
      }))
    })
  }
  return groups
}

export interface HistoryOwnerTreeGroup {
  key: string
  ownerKind: 'team' | 'bot' | 'project'
  prefix: string
  ownerName: string
  latestUpdatedAt: number
  items: DemandSnapshot[]
}

/** Groups delivered & idle history items into a 2-level ownership tree sorted by most recent activity. */
export function buildHistoryOwnershipTree(
  demands: DemandSnapshot[],
  config: TeamConfig | null,
  lang: Lang = 'zh'
): HistoryOwnerTreeGroup[] {
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const teamPrefix = t('filter.prefixTeam')
  const botPrefix = t('filter.prefixBot')
  const projPrefix = t('filter.prefixProject')

  const map = new Map<string, HistoryOwnerTreeGroup>()

  for (const d of demands) {
    let ownerKind: 'team' | 'bot' | 'project'
    let ownerName: string
    let key: string
    let prefix: string

    if (d.brief.source === 'orca-workspace') {
      ownerKind = 'project'
      ownerName = (d.brief.teamName || d.delivery?.repoName || d.brief.title || t('home.workspaceSessionLead')).trim()
      key = `project:${ownerName.toLowerCase()}`
      prefix = projPrefix
    } else {
      const matchedTeam = findTeamForDemand(config, d.brief)
      if (matchedTeam) {
        ownerKind = 'team'
        ownerName = matchedTeam.name
        key = `team:${matchedTeam.id}`
        prefix = teamPrefix
      } else if (d.brief.teamId && d.brief.teamName && d.brief.source !== 'orca-bot') {
        ownerKind = 'team'
        ownerName = d.brief.teamName
        key = `team:${d.brief.teamId}`
        prefix = teamPrefix
      } else {
        ownerKind = 'bot'
        ownerName = (d.brief.leadBot || d.brief.teamName || t('lane.defaultTeam')).trim()
        key = `bot:${ownerName.toLowerCase()}`
        prefix = botPrefix
      }
    }

    const existing = map.get(key)
    if (existing) {
      existing.items.push(d)
      if (d.brief.updatedAt > existing.latestUpdatedAt) {
        existing.latestUpdatedAt = d.brief.updatedAt
      }
    } else {
      map.set(key, {
        key,
        ownerKind,
        prefix,
        ownerName,
        latestUpdatedAt: d.brief.updatedAt,
        items: [d]
      })
    }
  }

  return [...map.values()]
    .map((grp) => ({
      ...grp,
      items: [...grp.items].sort((a, b) => b.brief.updatedAt - a.brief.updatedAt)
    }))
    .sort((a, b) => b.latestUpdatedAt - a.latestUpdatedAt)
}

export type RoleColorToken = 'gold' | 'blue' | 'emerald' | 'violet' | 'coral' | 'teal'

const ROLE_COLOR_PALETTE: readonly RoleColorToken[] = ['gold', 'blue', 'emerald', 'violet', 'coral', 'teal']

/** Identifies messages authored by the owner/initiator for right-aligned IM bubbles. */
export function isOwnerChatMessage(entry: { role?: string | null; author?: string | null }): boolean {
  const check = (raw?: string | null): boolean => {
    if (!raw) return false
    const norm = raw.trim().toLowerCase()
    return (
      norm === 'owner' ||
      norm === 'user' ||
      norm === '你' ||
      norm === 'you' ||
      norm === '本人' ||
      norm === 'me' ||
      norm.startsWith('owner ') ||
      norm.startsWith('you ')
    )
  }
  return check(entry.role) || check(entry.author)
}

/** Deterministic high-contrast 8-bit role highlight color for left-aligned AI role IM bubbles. */
export function resolveRoleColorToken(speakerLabel: string, rawRole?: string | null): RoleColorToken {
  const probe = `${speakerLabel} ${rawRole ?? ''}`.toLowerCase()
  if (/(?:cto|总控|lead|总监|架构)/.test(probe)) return 'gold'
  if (/(?:dev|研发|开发|前端|后端|codex|engineer|实现)/.test(probe)) return 'blue'
  if (/(?:qa|测试|审查|audit|verify|复核|风控)/.test(probe)) return 'emerald'
  if (/(?:产品|pm|操盘|策略|quant|claude|design|设计)/.test(probe)) return 'violet'
  // Deterministic hash across curated 6-color palette
  let hash = 0
  const key = (speakerLabel || rawRole || 'bot').trim().toLowerCase()
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  return ROLE_COLOR_PALETTE[hash % ROLE_COLOR_PALETTE.length]
}

/** Derives a compact 1–3 char pixel avatar badge for IM chat bubbles. */
export function deriveChatAvatarTag(speakerLabel: string, isOwner: boolean, lang: Lang = 'zh'): string {
  if (isOwner) return lang === 'zh' ? '你' : 'ME'
  const probe = speakerLabel.toLowerCase()
  if (probe.includes('cto') || probe.includes('总控')) return 'CTO'
  if (probe.includes('dev') || probe.includes('研发') || probe.includes('开发')) return 'DEV'
  if (probe.includes('qa') || probe.includes('测试') || probe.includes('审查')) return 'QA'
  if (probe.includes('产品') || probe.includes('pm')) return 'PM'
  if (probe.includes('操盘') || probe.includes('策略')) return 'TRD'
  if (probe.includes('claude')) return 'CLD'
  if (probe.includes('codex')) return 'COD'
  if (probe.includes('antigravity') || probe.includes('gemini')) return 'AGY'
  const clean = speakerLabel.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, '')
  if (!clean) return 'AI'
  return /^[\u4e00-\u9fff]/.test(clean) ? clean.slice(0, 2) : clean.slice(0, 3).toUpperCase()
}

export type DemandGroupKey = 'needs_you' | 'active' | 'idle_delivered'

export interface DemandGroupSection {
  key: DemandGroupKey
  items: DemandSnapshot[]
}

/** Groups filtered demands into Quest Log priority tiers: Need Boss -> Active Quests -> Cleared & Tavern. */
export function groupDemandsForDashboard(demands: DemandSnapshot[]): DemandGroupSection[] {
  const needsYou: DemandSnapshot[] = []
  const active: DemandSnapshot[] = []
  const idleDelivered: DemandSnapshot[] = []

  for (const d of demands) {
    if (d.brief.status === 'needs_you') needsYou.push(d)
    else if (d.brief.status === 'delivered') idleDelivered.push(d)
    else active.push(d)
  }

  const sections: DemandGroupSection[] = []
  if (needsYou.length > 0) sections.push({ key: 'needs_you', items: needsYou })
  if (active.length > 0) sections.push({ key: 'active', items: active })
  if (idleDelivered.length > 0) sections.push({ key: 'idle_delivered', items: idleDelivered })
  return sections
}

/**
 * Resolves whether the Delivered & Idle ownership tree is expanded:
 * - Always expanded when viewing Delivered/Idle filter, searching, or when no active/needs-you quests exist.
 * - Defaults to expanded (preventing blank lower-half canvas); explicit user toggle collapses/expands cleanly.
 */
export function resolveHistoryGroupExpanded(
  userCollapsed: boolean | null,
  ctx: {
    statusFilter: DemandStatusFilter
    query: string
    needsYouCount: number
    activeCount: number
    idleDeliveredCount: number
  }
): boolean {
  if (ctx.statusFilter === 'delivered' || ctx.statusFilter === 'idle' || ctx.query.trim().length > 0) return true
  if (ctx.needsYouCount === 0 && ctx.activeCount === 0) return true
  if (userCollapsed !== null) return !userCollapsed
  return true
}

export interface QuestProgressInfo {
  segments: number
  filled: number
  percent: number
  tone: 'gold' | 'blue' | 'hp' | 'idle'
  stageLabel: string
  classTag: string
}

/** Derives a short 2-3 char uppercase 8-bit party class badge (DEV / CTO / QA / TRD / CLD / COD / BOT / PTY). */
export function deriveQuestClassTag(demand: DemandSnapshot): string {
  const { brief } = demand
  if (brief.source === 'orca-workspace') {
    const agent = (brief.agentType ?? brief.leadBot ?? '').toLowerCase()
    if (agent.includes('claude')) return 'CLD'
    if (agent.includes('codex')) return 'COD'
    if (agent.includes('antigravity') || agent.includes('gemini')) return 'AGY'
    if (agent.includes('cursor')) return 'CUR'
    return 'WS'
  }
  const probe = `${brief.teamName ?? ''} ${brief.leadBot ?? ''} ${brief.title}`.toLowerCase()
  if (probe.includes('操盘') || probe.includes('股票') || probe.includes('策略') || probe.includes('quant')) return 'TRD'
  if (probe.includes('qa') || probe.includes('测试') || probe.includes('验收')) return 'QA'
  if (probe.includes('cto')) return 'CTO'
  if (probe.includes('产品') || probe.includes('pm')) return 'PM'
  if (probe.includes('dev') || probe.includes('研发') || probe.includes('开发') || probe.includes('插件')) return 'DEV'
  if (brief.source === 'orca-bot') return 'BOT'
  return 'PTY'
}

/** Computes a segmented 6-block 8-bit XP/progress bar model for a demand/session row. */
export function computeQuestProgress(demand: DemandSnapshot, lang: Lang = 'zh'): QuestProgressInfo {
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key)
  const { brief, consensus, workLedger, delivery, gitSummary } = demand
  const isWorkspace = brief.source === 'orca-workspace'
  const segments = 6
  const classTag = deriveQuestClassTag(demand)
  const hasWork = workLedger.length > 0 || Boolean(delivery) || (gitSummary?.totalFiles ?? 0) > 0

  if (brief.status === 'delivered') {
    if (isWorkspace) {
      return {
        segments,
        filled: 0,
        percent: 0,
        tone: 'idle',
        stageLabel: t('quest.stageIdle'),
        classTag
      }
    }
    return {
      segments,
      filled: segments,
      percent: 100,
      tone: 'hp',
      stageLabel: t('quest.stageClear'),
      classTag
    }
  }

  if (brief.status === 'needs_you') {
    const filled = hasWork ? 5 : consensus ? 4 : 3
    return {
      segments,
      filled,
      percent: Math.round((filled / segments) * 100),
      tone: 'gold',
      stageLabel: t('quest.stageGate'),
      classTag
    }
  }

  if (brief.status === 'testing') {
    return {
      segments,
      filled: 5,
      percent: 85,
      tone: 'blue',
      stageLabel: t('quest.stageVerify'),
      classTag
    }
  }

  if (brief.status === 'developing') {
    const filled = hasWork || consensus ? 4 : 3
    return {
      segments,
      filled,
      percent: filled === 4 ? 65 : 50,
      tone: 'blue',
      stageLabel: t('quest.stageCoding'),
      classTag
    }
  }

  // discussing
  return {
    segments,
    filled: consensus ? 3 : 2,
    percent: consensus ? 50 : 35,
    tone: 'blue',
    stageLabel: t('quest.stageBrief'),
    classTag
  }
}

export function filterDemands(
  demands: DemandSnapshot[],
  config: TeamConfig | null,
  criteria: {
    statusFilter: DemandStatusFilter
    sourceFilter?: DemandSourceFilter
    teamFilter: string
    query: string
  }
): DemandSnapshot[] {
  const q = criteria.query.trim().toLowerCase()
  const sourceFilter = criteria.sourceFilter ?? 'all'
  return demands.filter((d) => {
    const status = d.brief.status
    const isWorkspace = d.brief.source === 'orca-workspace'
    if (criteria.statusFilter === 'active' && (status === 'delivered' || status === 'needs_you')) return false
    if (criteria.statusFilter === 'needs_you' && status !== 'needs_you') return false
    if (criteria.statusFilter === 'delivered' && (status !== 'delivered' || isWorkspace)) return false
    if (criteria.statusFilter === 'idle' && !(status === 'delivered' && isWorkspace)) return false

    if (sourceFilter !== 'all') {
      const src = d.brief.source ?? 'team'
      if (sourceFilter === 'team' && src !== 'team' && src !== 'merged') return false
      if (sourceFilter === 'orca-bot' && src !== 'orca-bot' && src !== 'merged') return false
      if (sourceFilter === 'orca-workspace' && src !== 'orca-workspace') return false
    }

    if (criteria.teamFilter && criteria.teamFilter !== 'all') {
      const resolvedTeam = findTeamForDemand(config, d.brief)
      const demandTeamId = d.brief.teamId || resolvedTeam?.id || ''
      const demandTeamName = d.brief.teamName || resolvedTeam?.name || ''
      const demandLeadBot = d.brief.leadBot || ''
      const demandRepo = d.brief.teamName || d.delivery?.repoName || ''
      if (criteria.teamFilter.startsWith('team:')) {
        const targetId = criteria.teamFilter.slice(5)
        if (isWorkspace || (demandTeamId !== targetId && resolvedTeam?.id !== targetId)) return false
      } else if (criteria.teamFilter.startsWith('bot:')) {
        const targetBot = criteria.teamFilter.slice(4)
        if (isWorkspace || demandLeadBot !== targetBot) return false
      } else if (criteria.teamFilter.startsWith('project:')) {
        const targetProj = criteria.teamFilter.slice(8)
        if (!isWorkspace || demandRepo !== targetProj) return false
      } else if (
        demandTeamId !== criteria.teamFilter &&
        demandTeamName !== criteria.teamFilter &&
        demandLeadBot !== criteria.teamFilter
      ) {
        return false
      }
    }

    if (q) {
      const haystack = [
        d.brief.title,
        d.brief.description ?? '',
        d.brief.latestSummary ?? '',
        d.brief.teamName ?? '',
        d.brief.leadBot,
        ...(d.brief.targetRepos ?? []),
        ...(d.consensus?.targetRepos ?? []),
        d.delivery?.repoName ?? '',
        d.delivery?.branch ?? ''
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function resolveDemandTeamName(
  demand: DemandSnapshot,
  config: TeamConfig | null,
  lang: Lang = 'zh'
): string {
  if (demand.brief.teamName) return demand.brief.teamName
  const matched = findTeamForDemand(config, demand.brief)
  if (matched?.name) return matched.name
  if (demand.brief.leadBot) return demand.brief.leadBot
  return demand.delivery?.repoName || translate(lang, 'lane.defaultTeam')
}

/**
 * Merges live `team.snapshot` demand updates on top of an on-demand `demands.getDetail` copy
 * so status, round, question, and itemVersion never go stale while the detail view is open.
 */
export function mergeDemandDetail(
  live: DemandSnapshot | null,
  detail: DemandSnapshot | null
): DemandSnapshot | null {
  if (!detail) return live
  if (!live) return detail
  const liveIsNewer =
    live.brief.updatedAt > detail.brief.updatedAt ||
    live.brief.status !== detail.brief.status ||
    live.brief.itemVersion !== detail.brief.itemVersion ||
    live.brief.round !== detail.brief.round
  if (!liveIsNewer) return detail
  return {
    ...detail,
    brief: {
      ...detail.brief,
      status: live.brief.status,
      round: live.brief.round,
      updatedAt: Math.max(detail.brief.updatedAt, live.brief.updatedAt),
      question:
        live.brief.status === 'needs_you'
          ? (live.brief.question ?? detail.brief.question ?? null)
          : (live.brief.question ?? null),
      ...(typeof live.brief.itemVersion === 'number' ? { itemVersion: live.brief.itemVersion } : {})
    },
    ...(live.discussions.length > detail.discussions.length ? { discussions: live.discussions } : {}),
    ...(live.workLedger.length > detail.workLedger.length ? { workLedger: live.workLedger } : {}),
    ...(live.consensus ? { consensus: live.consensus } : {})
  }
}

export function formatDemandTime(ts: number, lang: Lang = 'zh', now = Date.now()): string {
  return formatRelativeTime(ts, lang, now)
}

export function statusLabel(status: DemandSnapshot['brief']['status'], lang: Lang = 'zh'): string {
  return translate(lang, `status.${status}`)
}

export function statusLabelZh(status: DemandSnapshot['brief']['status']): string {
  return statusLabel(status, 'zh')
}

/**
 * Returns an accurate status label + visual accent for a demand or direct workspace session.
 * Direct `orca-workspace` sessions never show "Delivered" when inactive; they show neutral "Idle" ("空闲会话").
 */
export function demandStatusBadge(
  brief: Pick<DemandSnapshot['brief'], 'status' | 'source'>,
  lang: Lang = 'zh'
): { label: string; accent: 'terracotta' | 'spruce' | 'indigo' | 'neutral'; dot: 'warn' | 'spruce' | 'indigo' | 'neutral' } {
  if (brief.source === 'orca-workspace') {
    if (brief.status === 'developing' || brief.status === 'testing') {
      return { label: translate(lang, 'status.wsActive'), accent: 'indigo', dot: 'indigo' }
    }
    if (brief.status === 'needs_you') {
      return { label: translate(lang, 'status.wsPending'), accent: 'terracotta', dot: 'warn' }
    }
    return { label: translate(lang, 'status.wsIdle'), accent: 'neutral', dot: 'neutral' }
  }
  const accent = statusAccent(brief.status)
  return {
    label: statusLabel(brief.status, lang),
    accent,
    dot: accent === 'terracotta' ? 'warn' : accent
  }
}

/** Strips raw Markdown syntax (**, __, backticks, # headings, --- rules, links) for crisp 1-line card previews. */
export function plainTextPreview(raw?: string | null, maxLen = 160): string {
  if (!raw) return ''
  const stripped = humanizeText(raw)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(?:^|\s)[-*_=]{3,}(?=\s|$)/g, ' ')
    .replace(/(?:^|\s)#{1,6}\s+/g, ' ')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(?:^|\s)>\s+/g, ' ')
    .replace(/\*\*|__|[*`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (stripped.length <= maxLen) return stripped
  return stripped.slice(0, maxLen) + '…'
}

/** Detects internal Orca/worker IDs that should never appear in primary human-facing UI labels. */
export function isInternalRawId(value?: string | null): boolean {
  if (!value) return true
  const s = value.trim()
  if (!s) return true
  if (/^(ctx|task|msg|dem|disc|work|link|structworker|orca_session_id|pane|term)[_:-]/i.test(s)) return true
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s)) return true
  if (/^[0-9a-f]{2,8}$/i.test(s) && /\d/.test(s)) return true
  if (/^\d{12,14}$/.test(s)) return true
  if (s.includes('::/')) return true
  return false
}

/** Turns raw workspace/worktree identifiers (e.g. `dc02bb47-...::/workspace/repo`) into `<RepoName> · <Branch>`. */
export function humanizeWorkspaceLabel(rawPath?: string | null, branch?: string | null, fallback = ''): string {
  const cleaned = (rawPath ?? '').trim()
  let repoName = fallback
  if (cleaned) {
    const afterColons = cleaned.includes('::') ? cleaned.slice(cleaned.indexOf('::') + 2) : cleaned
    const trimmed = afterColons.replace(/[\\/]+$/, '')
    const parts = trimmed.split(/[\\/]/).filter(Boolean)
    const last = parts[parts.length - 1]
    if (last && !isInternalRawId(last)) repoName = last
  }
  const cleanBranch = branch && branch !== 'non-git' && !isInternalRawId(branch) ? branch.trim() : ''
  if (repoName && cleanBranch) return `${repoName} · ${cleanBranch}`
  return repoName || cleanBranch || fallback
}

const KNOWN_AGENT_LABELS: Record<string, string> = {
  antigravity: 'Antigravity',
  claude: 'Claude',
  codex: 'Codex',
  gemini: 'Gemini',
  cursor: 'Cursor'
}

/** Formats a role + author/agent pair into a clean human label with zero UUIDs or `ctx_*` noise. */
export function humanizeActorLabel(rawRole?: string | null, rawAuthor?: string | null, lang: Lang = 'zh'): string {
  const cleanPart = (raw?: string | null): string => {
    if (!raw) return ''
    const stripped = raw.trim().replace(/^(?:bot:|orca_session_id:)/i, '')
    if (!stripped || isInternalRawId(stripped)) return ''
    const lower = stripped.toLowerCase()
    if (lower === 'owner') return translate(lang, 'drawer.actorYou')
    if (lower === 'worker') return translate(lang, 'drawer.actorWorker')
    if (KNOWN_AGENT_LABELS[lower]) return KNOWN_AGENT_LABELS[lower]
    return stripped
  }
  const roleLabel = cleanPart(rawRole)
  const authorLabel = cleanPart(rawAuthor)
  if (
    roleLabel &&
    authorLabel &&
    roleLabel.toLowerCase() !== authorLabel.toLowerCase() &&
    !authorLabel.toLowerCase().startsWith(roleLabel.toLowerCase())
  ) {
    return `${roleLabel} · ${authorLabel}`
  }
  return authorLabel || roleLabel || translate(lang, 'drawer.actorWorker')
}

/** Removes raw internal tokens (`ctx_*`, `task_*`, `structworker_*`, UUID::paths, raw epochs) from primary sentences. */
export function humanizeText(raw?: string | null): string {
  if (!raw) return ''
  return raw
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}::\S+/gi, (match) =>
      humanizeWorkspaceLabel(match)
    )
    .replace(/\borca_session_id:[0-9a-f-]+\b/gi, '')
    .replace(/\b(?:ctx|task|structworker)_[A-Za-z0-9_-]+\b/gi, '')
    .replace(/\bDispatch\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

export function statusAccent(status: DemandSnapshot['brief']['status']): 'terracotta' | 'spruce' | 'indigo' | 'neutral' {
  switch (status) {
    case 'needs_you':
      return 'terracotta'
    case 'delivered':
      return 'spruce'
    case 'developing':
    case 'testing':
    case 'discussing':
      return 'indigo'
  }
}

export function matchLedgerRole(entryRole: string, role: Pick<DynamicTeamRole, 'id' | 'name' | 'boundBotName'>): boolean {
  const normEntry = entryRole.trim().toLowerCase()
  const normId = role.id.trim().toLowerCase()
  const normName = role.name.trim().toLowerCase()
  const normBot = (role.boundBotName || '').trim().toLowerCase()
  if (!normEntry) return false
  return (
    normEntry === normId ||
    normEntry === normName ||
    (normBot.length > 0 && (normEntry === normBot || normEntry.includes(normBot))) ||
    (normName.length >= 2 && normEntry.includes(normName)) ||
    (normId.length >= 2 && (normEntry.includes(normId) || normId.includes(normEntry)))
  )
}

export function buildSwimlaneModel(demand: DemandSnapshot, config: TeamConfig | null, lang: Lang = 'zh'): SwimlaneModel {
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) => translate(lang, key, vars)
  const { brief, discussions, consensus, workLedger, delivery, gitSummary } = demand
  const isWorkspaceSession = brief.source === 'orca-workspace'
  const team = findTeamForDemand(config, brief)
  const teamName = brief.teamName || team?.name || brief.leadBot || t('lane.defaultTeam')
  const scenario: TeamScenario = team?.scenario ?? 'custom'

  const hitRepoNames = new Set<string>([
    ...(brief.targetRepos ?? []),
    ...(brief.targetSelections ?? []).flatMap((s) => [s.workspaceName, ...s.repos.map((r) => r.repoName)]),
    ...(consensus?.targetRepos ?? []),
    ...(delivery?.repoName ? [delivery.repoName] : [])
  ])

  const lastDisc = discussions[discussions.length - 1]
  const targetChips = [...hitRepoNames].slice(0, 4).map((name) => ({ name, hit: true }))
  const isNonGit = gitSummary ? !gitSummary.isGit : false
  const fileCount = isNonGit ? (gitSummary?.recentFiles?.length ?? gitSummary?.totalFiles ?? 0) : (gitSummary?.totalFiles ?? 0)
  const branchText = isNonGit ? t('lane.nonGitDir') : gitSummary?.branch || delivery?.branch || t('lane.pendingDir')
  const testPassed = gitSummary?.testPassed ?? delivery?.testPassed

  // Clean 3-stage layout for direct Orca project workspace sessions (no fake CTO/QA nodes!)
  if (isWorkspaceSession) {
    const repoTitle = delivery?.repoName || [...hitRepoNames][0] || brief.title
    const workspaceDisplay = humanizeWorkspaceLabel(
      delivery?.repoPath || gitSummary?.repoPath || brief.workspacePath,
      isNonGit ? null : gitSummary?.branch || delivery?.branch,
      repoTitle
    )
    const agentName =
      brief.agentType
        ? humanizeActorLabel(brief.agentType, null, lang)
        : brief.leadBot === '项目会话'
          ? t('home.workspaceSessionLead')
          : brief.leadBot || t('home.workspaceSessionLead')
    const latestReply = plainTextPreview(lastDisc?.content) || plainTextPreview(brief.latestSummary) || t('lane.wsNoAgent')
    const wsBadge = demandStatusBadge(brief, lang)

    return {
      teamName,
      scenario: 'custom',
      isWorkspaceSession: true,
      briefNode: {
        id: 'col1-workspace',
        target: { kind: 'brief', tab: 'discussion' },
        kicker: t('lane.wsKickerDir'),
        title: workspaceDisplay || brief.title,
        summary: gitSummary?.commitSubject || brief.title,
        statusLabel: wsBadge.label,
        accent: wsBadge.accent,
        repoChips: targetChips
      },
      roleNodes: [
        {
          id: 'col2-agent-session',
          target: { kind: 'role', roleId: brief.agentType || 'agent', roleName: agentName, tab: 'discussion' },
          kicker: t('lane.wsKickerAgent'),
          title: agentName,
          summary: latestReply,
          statusLabel: discussions.length > 0 ? t('home.deliveryRecords', { count: discussions.length }) : wsBadge.label,
          accent: brief.status === 'developing' ? 'indigo' : 'neutral',
          repoChips: []
        }
      ],
      agentNode: {
        id: 'col3-agent',
        target: { kind: 'agent', tab: 'delivery' },
        kicker: t('lane.wsKickerChanges'),
        title: workspaceDisplay || repoTitle,
        summary: gitSummary
          ? isNonGit
            ? t('lane.nonGitSummary', { count: fileCount })
            : t('lane.deliveryGitSummary', { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions })
          : t('lane.wsClickHint'),
        statusLabel: branchText,
        accent: delivery || gitSummary ? 'spruce' : 'neutral',
        repoChips: targetChips
      },
      deliveryNode: {
        id: 'col3-changes',
        target: { kind: 'delivery', tab: 'delivery' },
        kicker: t('lane.wsKickerChanges'),
        title: gitSummary
          ? isNonGit
            ? t('home.deliveryArtifacts', { count: fileCount })
            : fileCount > 0
              ? t('home.deliveryFiles', { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions })
              : t('drawer.cleanWorkspace')
          : workspaceDisplay || repoTitle,
        summary: gitSummary
          ? gitSummary.commitSubject ||
            (isNonGit
              ? t('lane.deliveryNonGitSummary', { count: fileCount })
              : t('lane.deliveryGitSummary', { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions }))
          : t('lane.wsClickHint'),
        statusLabel: branchText,
        accent: brief.status === 'needs_you' ? 'terracotta' : 'spruce',
        repoChips: delivery ? [{ name: delivery.repoName, hit: true }] : []
      },
      chatPillLabel: discussions.length > 0 ? t('home.deliveryRecords', { count: discussions.length }) : agentName,
      diffPillLabel: isNonGit
        ? fileCount > 0
          ? `${t('lane.artifactsPill')} (${fileCount})`
          : t('lane.artifactsPill')
        : fileCount > 0
          ? `${t('lane.diffPill')} (${fileCount})`
          : t('lane.diffPill'),
      activeFlow: brief.status !== 'delivered'
    }
  }

  const configuredRoles: DynamicTeamRole[] = team ? [...team.roles].sort((a, b) => a.order - b.order) : []
  const fallbackRoles: DynamicTeamRole[] =
    configuredRoles.length > 0
      ? configuredRoles
      : (() => {
          const inferred = [
            ...new Set([
              ...workLedger.map((w) => w.role).filter((r) => r && !isInternalRawId(r)),
              ...(consensus?.tasks ?? []).map((task) => task.ownerRole).filter((r) => r && !isInternalRawId(r))
            ])
          ]
          if (inferred.length === 0) {
            return [
              {
                id: 'member',
                name: t('lane.defaultMember'),
                responsibility: t('lane.defaultMemberResp'),
                order: 1,
                bindingMode: 'virtual-worker',
                boundBotName: null,
                repos: []
              }
            ]
          }
          return inferred.slice(0, 6).map((roleName, idx) => ({
            id: roleName,
            name: humanizeActorLabel(roleName, null, lang),
            responsibility: t('lane.defaultMemberResp'),
            order: idx + 1,
            bindingMode: 'virtual-worker',
            boundBotName: null,
            repos: []
          }))
        })()

  const squadRepoNames = [...new Set(configuredRoles.flatMap((r) => r.repos.map((repo) => repo.repoName)))]
  const roleNodes: SwimlaneNodeSummary[] = fallbackRoles.map((role, idx) => {
    const logs = workLedger.filter((w) => matchLedgerRole(w.role, role))
    const lastLog = logs[logs.length - 1]
    const roleTasks = (consensus?.tasks ?? []).filter((task) => matchLedgerRole(task.ownerRole, role))
    const ownRepoNames = [...new Set(role.repos.map((r) => r.repoName))]
    const effectiveRepoNames = ownRepoNames.length > 0 ? ownRepoNames : squadRepoNames
    const chips = effectiveRepoNames.slice(0, 4).map((name) => ({
      name,
      hit: hitRepoNames.has(name)
    }))
    const hasFailed = logs.some((l) => typeof l.exitCode === 'number' && l.exitCode !== 0)
    const cleanExecutorTag = lastLog?.tag && !isInternalRawId(lastLog.tag) ? lastLog.tag : ''
    const kickerSuffix =
      role.bindingMode === 'existing-bot' && role.boundBotName
        ? ` · ${role.boundBotName}`
        : cleanExecutorTag
          ? ` · ${cleanExecutorTag}`
          : ''
    const cleanLogSummary = lastLog ? humanizeText(lastLog.summary) : ''
    const hasParticipated = logs.length > 0 || roleTasks.length > 0
    return {
      id: `col2-role-${role.id}`,
      target: { kind: 'role', roleId: role.id, roleName: role.name, tab: 'ledger' },
      kicker: `R${idx + 1} · ${role.name}${kickerSuffix}`,
      title: role.name,
      summary: lastLog
        ? `${cleanLogSummary || lastLog.step}`
        : roleTasks.length > 0
          ? t('lane.roleTasksSummary', { count: roleTasks.length, first: roleTasks[0].title })
          : role.responsibility || t('lane.roleWaiting'),
      statusLabel: hasFailed
        ? t('lane.roleAttention')
        : logs.length > 0
          ? t('lane.roleSteps', { count: logs.length })
          : roleTasks.length > 0
            ? t('lane.roleTaskCount', { count: roleTasks.length })
            : t('lane.roleIdle'),
      accent: hasFailed
        ? 'terracotta'
        : hasParticipated
          ? brief.status === 'delivered'
            ? 'spruce'
            : 'indigo'
          : 'neutral',
      repoChips: chips
    }
  })

  const leadLabel = team?.leadRole.name || t('lane.defaultLead')
  const leadBotName = brief.leadBot || team?.leadRole.botName || leadLabel
  const workspaceDisplay = humanizeWorkspaceLabel(
    delivery?.repoPath || gitSummary?.repoPath,
    isNonGit ? null : gitSummary?.branch || delivery?.branch,
    delivery?.repoName || [...hitRepoNames][0] || (scenario === 'stock-trading' ? t('lane.strategyDirFallback') : t('lane.workspaceDirFallback'))
  )

  return {
    teamName,
    scenario,
    isWorkspaceSession: false,
    briefNode: {
      id: 'col1-brief',
      target: { kind: 'brief', tab: 'discussion' },
      kicker: `${leadLabel} · ${leadBotName}`,
      title: brief.title,
      summary: consensus
        ? t('lane.consensusSummary', { tasks: consensus.tasks.length, criteria: consensus.acceptanceCriteria.length })
        : humanizeText(lastDisc?.content) || brief.description || t('lane.briefFallback'),
      statusLabel: `R${brief.round} · ${statusLabel(brief.status, lang)}`,
      accent: statusAccent(brief.status),
      repoChips: targetChips
    },
    roleNodes,
    agentNode: {
      id: 'col3-agent',
      target: { kind: 'agent', tab: 'delivery' },
      kicker: isNonGit ? t('lane.kickerWorkspace') : t('lane.kickerExecution'),
      title: workspaceDisplay,
      summary: isNonGit
        ? t('lane.nonGitSummary', { count: fileCount })
        : gitSummary?.commitSubject
          ? gitSummary.commitSubject
          : delivery
            ? t('lane.branchPrefix', { branch: branchText })
            : t('lane.noDeliveryLink'),
      statusLabel: branchText,
      accent: brief.status === 'delivered' ? 'spruce' : delivery || gitSummary ? 'indigo' : 'neutral',
      repoChips: targetChips
    },
    deliveryNode: {
      id: 'col4-delivery',
      target: { kind: 'delivery', tab: 'delivery' },
      kicker: t('lane.kickerDelivery'),
      title:
        brief.status === 'delivered'
          ? t('lane.deliveryDone')
          : brief.status === 'needs_you'
            ? t('lane.deliveryNeedsYou')
            : t('lane.deliveryPending'),
      summary: gitSummary
        ? isNonGit
          ? `${t('lane.deliveryNonGitSummary', { count: fileCount })}${gitSummary.testSummary ? ` · ${gitSummary.testSummary}` : ''}`
          : `${t('lane.deliveryGitSummary', { count: fileCount, add: gitSummary.totalAdditions, del: gitSummary.totalDeletions })}${gitSummary.testSummary ? ` · ${gitSummary.testSummary}` : ''}`
        : delivery?.testSummary ||
          (testPassed === true ? t('lane.deliveryPassed') : testPassed === false ? t('lane.deliveryFailed') : t('lane.deliveryClickHint')),
      statusLabel: statusLabel(brief.status, lang),
      accent: brief.status === 'needs_you' ? 'terracotta' : brief.status === 'delivered' ? 'spruce' : 'indigo',
      repoChips: delivery ? [{ name: delivery.repoName, hit: true }] : []
    },
    chatPillLabel: `${t('lane.chatPill', { round: brief.round })}${discussions.length > 0 ? ` (${discussions.length})` : ''}`,
    diffPillLabel: isNonGit
      ? fileCount > 0
        ? `${t('lane.artifactsPill')} (${fileCount})`
        : t('lane.artifactsPill')
      : fileCount > 0
        ? `${t('lane.diffPill')} (${fileCount})`
        : t('lane.diffPill'),
    activeFlow: brief.status !== 'delivered'
  }
}

function readPreferredLang(): Lang {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('team-workbench:lang') === 'en') {
      return 'en'
    }
  } catch {
    // ignore storage restriction
  }
  return 'zh'
}

function normalizeRpcResponse(raw: unknown): { ok: boolean; result?: unknown; error?: { code: string; message: string } } {
  if (raw && typeof raw === 'object' && 'ok' in raw) {
    return raw as { ok: boolean; result?: unknown; error?: { code: string; message: string } }
  }
  return { ok: true, result: raw }
}

function raceWithAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(Object.assign(new Error('Request cancelled.'), { code: 'cancelled' }))
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(Object.assign(new Error('Request cancelled.'), { code: 'cancelled' }))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (v) => {
        signal.removeEventListener('abort', onAbort)
        resolve(v)
      },
      (err) => {
        signal.removeEventListener('abort', onAbort)
        reject(err)
      }
    )
  })
}

async function readSseStream(body: ReadableStream<Uint8Array>, onEvent: (event: TeamPushEvent | string, data: string) => void): Promise<void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) return
    buffer += decoder.decode(value, { stream: true })
    let idx: number
    while ((idx = buffer.indexOf('\n\n')) >= 0) {
      const block = buffer.slice(0, idx)
      buffer = buffer.slice(idx + 2)
      let event = 'message'
      const lines: string[] = []
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim()
        else if (line.startsWith('data:')) lines.push(line.slice(5).trimStart())
      }
      if (lines.length > 0) onEvent(event, lines.join('\n'))
    }
  }
}
