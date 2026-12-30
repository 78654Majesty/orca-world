// Shared data contract between the OrcaWorld worker, UI surfaces, and team-ctl CLI.
// Phase 1 (Backend Engine) and Phase 2 (Adaptive UI) build in parallel against these types.

export type TeamMode = 'single-bot-virtual' | 'multi-bot'

export type TeamRoleKind = 'cto' | 'dev' | 'qa' | 'custom'

export type TeamScenario = 'software-dev' | 'stock-trading' | 'custom'

export type RoleBindingMode = 'existing-bot' | 'virtual-worker'

export interface BoundRepo {
  workspaceName: string
  workspacePath: string
  repoName: string
  repoPath: string
  isGit: boolean
  testCmd?: string
}

/** Exact project-group / sub-app selection captured when creating a demand. */
export interface TargetSelection {
  workspaceName: string
  workspacePath: string
  mode: 'all' | 'partial'
  repos: { repoName: string; repoPath: string; isGit: boolean }[]
}

/** Two-level workspace -> child repos tree returned by `team.scanRepos`. */
export interface WorkspaceRepoGroup {
  workspaceName: string
  workspacePath: string
  kind: 'repo' | 'folder'
  isGit: boolean
  repos: BoundRepo[]
}

/** Orca bot discovered via `orca bot list --json`. */
export interface DiscoveredBot {
  id: string
  name: string
  agent?: string
  specialty?: string
  paused?: boolean
}

/** Legacy v1 role shape (preserved for lossless auto-migration from v1 team.json). */
export interface TeamRole {
  id: string
  name: string
  kind: TeamRoleKind
  boundBotName?: string | null
  repos: BoundRepo[]
}

/** Legacy v1 team.json shape (auto-migrated to TeamWorkspaceConfig v2 on load). */
export interface TeamConfigV1 {
  version: 1
  mode: TeamMode
  leadBot: string
  roles: TeamRole[]
}

export interface LeadRoleDefinition {
  name: string
  botName: string
  responsibility: string
}

export interface DynamicTeamRole {
  id: string
  name: string
  responsibility: string
  order: number
  bindingMode: RoleBindingMode
  boundBotName?: string | null
  repos: BoundRepo[]
  kind?: TeamRoleKind
}

export interface TeamDefinition {
  id: string
  name: string
  scenario: TeamScenario
  description: string
  leadRole: LeadRoleDefinition
  roles: DynamicTeamRole[]
}

/** Stored in ~/.orca-team/team.json (v2 multi-team workspace schema). */
export interface TeamWorkspaceConfig {
  version: 2
  activeTeamId: string
  teams: TeamDefinition[]
}

export type TeamConfig = TeamWorkspaceConfig

export function createTeamFromTemplate(
  scenario: TeamScenario,
  customName?: string,
  customId?: string
): TeamDefinition {
  const suffix = Math.random().toString(36).slice(2, 6)
  if (scenario === 'stock-trading') {
    return {
      id: customId || `team-stock-${suffix}`,
      name: customName?.trim() || '量化交易策略',
      scenario: 'stock-trading',
      description: '盘面观察、策略回测与风控复核协同团队',
      leadRole: {
        name: '操盘总监',
        botName: '',
        responsibility: '制定交易纪律、审核策略信号并做出最终交易拍板'
      },
      roles: [
        {
          id: 'market-data',
          name: '盘面数据员',
          responsibility: '采集行情异动、资金流向、板块轮动与新闻催化',
          order: 1,
          bindingMode: 'virtual-worker',
          boundBotName: null,
          repos: []
        },
        {
          id: 'backtester',
          name: '策略回测员',
          responsibility: '验证因子与交易策略，输出胜率、盈亏比与最大回撤报告',
          order: 2,
          bindingMode: 'virtual-worker',
          boundBotName: null,
          repos: []
        },
        {
          id: 'risk-reviewer',
          name: '风控复核员',
          responsibility: '核查仓位上限、止损规则、流动性与极端行情风控',
          order: 3,
          bindingMode: 'virtual-worker',
          boundBotName: null,
          repos: []
        }
      ]
    }
  }
  if (scenario === 'custom') {
    return {
      id: customId || `team-custom-${suffix}`,
      name: customName?.trim() || '自定义团队',
      scenario: 'custom',
      description: '自由编排角色、职责与工作目录的通用协作团队',
      leadRole: {
        name: '团队总控',
        botName: '',
        responsibility: '统筹需求讨论、拆解任务与把关交付结果'
      },
      roles: []
    }
  }
  return {
    id: customId || `team-dev-${suffix}`,
    name: customName?.trim() || '软件研发交付',
    scenario: 'software-dev',
    description: '需求评审、代码实现、测试验证与 Git 交付团队',
    leadRole: {
      name: '总控',
      botName: '',
      responsibility: '需求拆解、技术方案把关与交付验收'
    },
    roles: [
      {
        id: 'dev',
        name: '开发',
        responsibility: '功能实现、代码提交与单元测试',
        order: 1,
        bindingMode: 'virtual-worker',
        boundBotName: null,
        repos: []
      },
      {
        id: 'qa',
        name: '测试',
        responsibility: '功能回归、边界用例校验与质量验收',
        order: 2,
        bindingMode: 'virtual-worker',
        boundBotName: null,
        repos: []
      }
    ]
  }
}

export function createStarterWorkspaceConfig(): TeamWorkspaceConfig {
  const starter = createTeamFromTemplate('software-dev', '软件研发交付', 'team-software-dev')
  return {
    version: 2,
    activeTeamId: starter.id,
    teams: [starter]
  }
}

export function getActiveTeam(config: TeamWorkspaceConfig | null): TeamDefinition | null {
  if (!config || !Array.isArray(config.teams) || config.teams.length === 0) return null
  return config.teams.find((t) => t.id === config.activeTeamId) ?? config.teams[0]
}

export function findTeamForDemand(config: TeamWorkspaceConfig | null, brief: DemandBrief): TeamDefinition | null {
  if (!config || !Array.isArray(config.teams) || config.teams.length === 0) return null
  if (brief.teamId) {
    const byId = config.teams.find((t) => t.id === brief.teamId)
    if (byId) return byId
  }
  if (brief.teamName) {
    const byName = config.teams.find((t) => t.name === brief.teamName)
    if (byName) return byName
  }
  if (brief.leadBot) {
    const byLead = config.teams.find(
      (t) =>
        t.leadRole.botName === brief.leadBot ||
        t.roles.some((r) => r.boundBotName === brief.leadBot)
    )
    if (byLead) return byLead
  }
  if (brief.source === 'orca-bot' || brief.source === 'orca-workspace') {
    return null
  }
  return getActiveTeam(config)
}

export const DEFAULT_TEAM_CONFIG: TeamWorkspaceConfig = {
  version: 2,
  activeTeamId: '',
  teams: []
}

export type DemandStatus = 'discussing' | 'developing' | 'testing' | 'needs_you' | 'delivered'

export interface NeedsYouOption {
  id?: string
  label: string
  detail?: string
}

export interface NeedsYouQuestion {
  id?: string
  context?: string
  prompt: string
  options?: NeedsYouOption[]
  recommended?: number
  multi?: boolean
}

/** Stored in ~/.orca-team/demands/<id>/brief.json */
export interface DemandBrief {
  id: string
  title: string
  leadBot: string
  teamId?: string
  teamName?: string
  status: DemandStatus
  round: number
  itemNumber?: number
  itemUid?: string
  itemVersion?: number
  description?: string
  latestSummary?: string
  targetRepos?: string[]
  targetSelections?: TargetSelection[]
  question?: NeedsYouQuestion | null
  dispatchIds?: string[]
  worktreeId?: string
  workspacePath?: string
  agentType?: string
  source?: 'team' | 'orca-bot' | 'orca-workspace' | 'merged'
  isDemo?: boolean
  createdAt: number
  updatedAt: number
}

export type DiscussionPhase = 'brief' | 'discuss' | 'challenge' | 'agree' | 'decision'

export const DISCUSSION_PHASES: readonly DiscussionPhase[] = ['brief', 'discuss', 'challenge', 'agree', 'decision']

/** Stored as newline-delimited JSON in ~/.orca-team/demands/<id>/discussion.jsonl */
export interface DiscussionEntry {
  id: string
  ts: number
  role: string
  author: string
  phase: DiscussionPhase
  content: string
  chatId?: string
  botName?: string
  attachments?: string[]
}

export interface ConsensusTask {
  id: string
  title: string
  ownerRole: string
  status: string
}

/** Stored in ~/.orca-team/demands/<id>/consensus.json */
export interface DemandConsensus {
  targetRepos: string[]
  tasks: ConsensusTask[]
  acceptanceCriteria: string[]
  agreedAt: number
}

/** Stored as newline-delimited JSON in ~/.orca-team/demands/<id>/work-ledger.jsonl */
export interface WorkLedgerEntry {
  id: string
  ts: number
  role: string
  step: string
  summary: string
  command?: string
  exitCode?: number
  tag?: string
}

/** Stored in ~/.orca-team/demands/<id>/delivery.json */
export interface DeliveryLink {
  repoName: string
  repoPath: string
  worktreePath?: string
  worktreeId?: string
  branch: string
  baseBranch?: string
  testSummary?: string
  testPassed?: boolean
  updatedAt: number
}

export type GitFileChangeStatus = 'A' | 'M' | 'D' | 'R' | 'C' | '?' | 'U'

export interface GitChangedFile {
  path: string
  status: GitFileChangeStatus
  additions: number
  deletions: number
  previousPath?: string
  binary?: boolean
}

export interface GitSubrepoSummary {
  repoName: string
  repoPath: string
  branch: string
  headSha?: string
  commitSubject?: string
  clean: boolean
  files: GitChangedFile[]
  totalAdditions: number
  totalDeletions: number
  totalFiles: number
}

export interface NonGitRecentFile {
  path: string
  mtimeMs: number
  size: number
}

/** Upper bound for serialized routine broadcasts (must stay strictly under 30 KiB). */
export const MAX_GIT_SUMMARY_BYTES = 30 * 1024
export const MAX_SNAPSHOT_BYTES = 30 * 1024

/**
 * Lightweight git delivery snapshot broadcast alongside a demand.
 * NEVER includes full diff text; callers fetch per-file diffs lazily via `git.readFileDiff`.
 */
export interface GitDeliverySummary {
  repoName: string
  repoPath: string
  worktreePath?: string
  isGit: boolean
  branch: string
  baseBranch?: string
  headSha?: string
  commitSubject?: string
  ahead?: number
  behind?: number
  clean: boolean
  files: GitChangedFile[]
  totalAdditions: number
  totalDeletions: number
  totalFiles: number
  truncatedFiles?: boolean
  subrepos?: GitSubrepoSummary[]
  recentFiles?: NonGitRecentFile[]
  testSummary?: string
  testPassed?: boolean
  collectedAt: number
  error?: string
}

/** Lazy single-file diff limits enforced by the worker. */
export const MAX_DIFF_LINES = 2000
export const MAX_DIFF_BYTES = 128 * 1024

/** Lazy single-file diff response, capped at 2000 lines / 128 KiB. */
export interface FileDiffResponse {
  repoPath: string
  filePath: string
  baseRef?: string
  diff: string
  lineCount: number
  byteLength: number
  truncated: boolean
  isBinary?: boolean
  binary?: boolean
  error?: string
}

/** Compact summary of a live Orca orchestration worker / bot task. */
export interface LiveWorkerSummary {
  dispatchId: string
  taskId?: string
  title?: string
  agent?: string
  state: string
  outcome?: string
  liveness?: string
  workspace?: string
  botName?: string
  startedAt?: number
}

/** Aggregated state for one demand returned in `team.snapshot` / `demands.snapshot`. */
export interface DemandSnapshot {
  brief: DemandBrief
  discussions: DiscussionEntry[]
  consensus: DemandConsensus | null
  workLedger: WorkLedgerEntry[]
  delivery: DeliveryLink | null
  gitSummary: GitDeliverySummary | null
}

/** Full team snapshot payload pushed via `team.snapshot` (strictly < 30 KiB). */
export interface TeamSnapshotPayload {
  demands: DemandSnapshot[]
  activeDemandId: string | null
  stats: {
    activeCount: number
    needsYouCount: number
    deliveredCount: number
    totalCount: number
  }
  liveWorkers: LiveWorkerSummary[]
  hash: string
  generatedAt: number
  truncated?: boolean
}

// ---------------------------------------------------------------------------
// Typed Worker <-> Panel RPC Protocol
// ---------------------------------------------------------------------------

export interface TeamRpcError {
  code: string
  message: string
}

export type TeamRpcResult<T> = { ok: true; result: T } | { ok: false; error: TeamRpcError }

export interface CreateDemandResult {
  dryRun: boolean
  demand: DemandBrief
  dir: string
  instructionFile: string
  commandPreview: string[]
  dispatchResult?: {
    ok: boolean
    message?: string
  }
}

export interface RespondNeedsYouResult {
  ok: boolean
  dryRun?: boolean
  alreadySubmitted?: boolean
  conflict?: boolean
  latestVersion?: number
  deliveredToBot?: string
  commandPreview?: string[]
  message?: string
}

export interface OfferCreateBotResult {
  ok: boolean
  dryRun: boolean
  commandPreview: string[]
  message?: string
}

export interface BotSoulSyncSummary {
  syncedBots: string[]
  cleanedBots: string[]
  missingBots: string[]
}

export interface TeamRpcMap {
  'team.connect': {
    request: { clientId?: string }
    response: { connected: true; clientId: string; snapshot: TeamSnapshotPayload }
  }
  'team.disconnect': {
    request: { clientId?: string }
    response: { disconnected: true }
  }
  'team.getConfig': {
    request: Record<string, never>
    response: { config: TeamWorkspaceConfig; exists: boolean; teamHome: string; migrated?: boolean }
  }
  'team.saveConfig': {
    request: { config: TeamWorkspaceConfig | TeamConfigV1; syncToBots?: boolean }
    response: { config: TeamWorkspaceConfig; savedAt: number; botSync?: BotSoulSyncSummary }
  }
  'team.scanRepos': {
    request: { roots?: string[] }
    response: { repos: BoundRepo[]; groups: WorkspaceRepoGroup[]; bots: DiscoveredBot[]; scannedAt: number }
  }
  'team.offerCreateBot': {
    request: {
      name: string
      purpose: string
      agent?: string
      worktrees?: string[]
      dryRun?: boolean
    }
    response: OfferCreateBotResult
  }
  'demands.snapshot': {
    request: { demandId?: string; forceRefresh?: boolean }
    response: TeamSnapshotPayload
  }
  'demands.getDetail': {
    request: { demandId: string }
    response: { demand: DemandSnapshot; detailLoaded: boolean; cached?: boolean }
  }
  'team.openWorkspace': {
    request: { workspaceId?: string; repoPath?: string }
    response: { opened: boolean; workspaceId?: string; reason?: string }
  }
  'team.openChat': {
    request: { botName: string; chatId: string }
    response: { opened: boolean; reason?: string }
  }
  'demands.create': {
    request: {
      title: string
      description?: string
      teamId?: string
      teamName?: string
      leadBot?: string
      targetRepos?: string[]
      targetSelections?: TargetSelection[]
      itemNumber?: number
      initialBrief?: string
      dryRun?: boolean
    }
    response: CreateDemandResult
  }
  'demands.updateStatus': {
    request: { demandId: string; action: 'accept' | 'rework'; note?: string; actor?: string; dryRun?: boolean }
    response: {
      demand: DemandBrief
      entry?: DiscussionEntry
      dryRun?: boolean
      instructionFile?: string
      commandPreview?: string[]
      dispatchResult?: {
        ok: boolean
        message?: string
      }
    }
  }
  'demands.dismissDemo': {
    request: Record<string, never>
    response: { dismissed: true }
  }
  'git.readFileDiff': {
    request: {
      demandId?: string
      repoPath: string
      filePath: string
      baseBranch?: string
      baseRef?: string
      maxLines?: number
      maxBytes?: number
    }
    response: FileDiffResponse
  }
  'needsYou.respond': {
    request: {
      itemNumber: number
      itemUid?: string
      leadBot?: string
      expectedVersion: number
      option?: string
      comment?: string
      demandId?: string
      dryRun?: boolean
    }
    response: RespondNeedsYouResult
  }
  'needsYou.approve': {
    request: {
      demandId: string
      itemNumber?: number
      expectedVersion?: number
      comment?: string
      actor?: string
      dryRun?: boolean
    }
    response: {
      demand?: DemandBrief
      entry?: DiscussionEntry
      itemResponse?: RespondNeedsYouResult
      dryRun?: boolean
      conflict?: boolean
      latestVersion?: number
      commandPreview?: string[]
    }
  }
  'needsYou.reject': {
    request: {
      demandId: string
      itemNumber?: number
      expectedVersion?: number
      reason: string
      actor?: string
      nextRound?: boolean
      dryRun?: boolean
    }
    response: {
      demand?: DemandBrief
      entry?: DiscussionEntry
      itemResponse?: RespondNeedsYouResult
      dryRun?: boolean
      conflict?: boolean
      latestVersion?: number
      commandPreview?: string[]
    }
  }
  'editor.openFile': {
    request: { workspaceId?: string; path: string }
    response: { opened: boolean; reason?: string }
  }
}

export type TeamRpcMethod = keyof TeamRpcMap

export const TEAM_RPC_METHODS: readonly TeamRpcMethod[] = [
  'team.connect',
  'team.disconnect',
  'team.getConfig',
  'team.saveConfig',
  'team.scanRepos',
  'team.offerCreateBot',
  'team.openWorkspace',
  'team.openChat',
  'demands.snapshot',
  'demands.getDetail',
  'demands.create',
  'demands.updateStatus',
  'demands.dismissDemo',
  'git.readFileDiff',
  'needsYou.respond',
  'needsYou.approve',
  'needsYou.reject',
  'editor.openFile'
]

export type TeamRpcRequest<M extends TeamRpcMethod> = TeamRpcMap[M]['request']
export type TeamRpcResponse<M extends TeamRpcMethod> = TeamRpcResult<TeamRpcMap[M]['response']>

export interface TeamPushEventMap {
  'team.snapshot': TeamSnapshotPayload
  'team.configChanged': { config: TeamConfig; updatedAt: number }
  'demands.changed': { demandId?: string; updatedAt: number }
}

export type TeamPushEvent = keyof TeamPushEventMap
