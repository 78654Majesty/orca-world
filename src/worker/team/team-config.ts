// Manages ~/.orca-team/team.json (respecting ORCA_TEAM_HOME) with atomic writes
// and 2-level workspace/sub-repo discovery via `orca repo list` and `orca bot list`.
import { randomBytes } from 'node:crypto'
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import {
  createStarterWorkspaceConfig,
  type BotSoulSyncSummary,
  type BoundRepo,
  type DiscoveredBot,
  type DynamicTeamRole,
  type RoleBindingMode,
  type TeamConfigV1,
  type TeamDefinition,
  type TeamRoleKind,
  type TeamScenario,
  type TeamWorkspaceConfig,
  type WorkspaceRepoGroup
} from '../../shared/team-contract.ts'
import { ExecLimiter, parseJsonOutput, type ExecRunner } from './exec-limiter.ts'

const SKIP_DIRS = new Set(['node_modules', '.git', 'target', 'dist', 'build'])
const VALID_SCENARIOS = new Set<TeamScenario>(['software-dev', 'stock-trading', 'custom'])
const VALID_BINDING_MODES = new Set<RoleBindingMode>(['existing-bot', 'virtual-worker'])
const VALID_KINDS = new Set<TeamRoleKind>(['cto', 'dev', 'qa', 'custom'])

export interface TeamConfigMgrOptions {
  teamHome?: string
  botsRoot?: string
  cliPath?: string | null
  limiter?: ExecLimiter
  exec?: ExecRunner
  log?: (message: string) => void
}

export const BOT_SOUL_SYNC_START = '<!-- orcaworld:squad-start -->'
export const BOT_SOUL_SYNC_END = '<!-- orcaworld:squad-end -->'

export function resolveBotsRoot(override?: string): string {
  const raw = override?.trim() || process.env.ORCA_BOTS_HOME?.trim()
  return resolve(raw || join(homedir(), '.orca', 'bots'))
}

/** Collects deduplicated repos across all roles in a squad for role fallback inheritance. */
export function collectTeamBoundRepos(team: TeamDefinition): BoundRepo[] {
  const seen = new Set<string>()
  const out: BoundRepo[] = []
  for (const role of team.roles) {
    for (const r of role.repos) {
      const key = (r.repoPath || r.repoName).trim().toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      out.push(r)
    }
  }
  return out
}

/** Returns a role's own repos when configured, or inherits the squad's bound repos when empty. */
export function resolveEffectiveRoleRepos(
  team: TeamDefinition,
  role: DynamicTeamRole
): { repos: BoundRepo[]; inherited: boolean } {
  if (role.repos.length > 0) return { repos: role.repos, inherited: false }
  const squadRepos = collectTeamBoundRepos(team)
  return { repos: squadRepos, inherited: squadRepos.length > 0 }
}

export function resolveTeamHome(override?: string): string {
  const raw = override?.trim() || process.env.ORCA_TEAM_HOME?.trim()
  return resolve(raw || join(homedir(), '.orca-team'))
}

export function createStarterTeamConfig(): TeamWorkspaceConfig {
  return createStarterWorkspaceConfig()
}

export async function writeTextAtomic(filePath: string, content: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
  try {
    await writeFile(tmpPath, content, 'utf8')
    await rename(tmpPath, filePath)
  } catch (error) {
    await unlink(tmpPath).catch(() => undefined)
    throw error
  }
}

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await writeTextAtomic(filePath, JSON.stringify(data, null, 2) + '\n')
}

export async function hasGitMarker(dirPath: string): Promise<boolean> {
  try {
    const info = await stat(join(dirPath, '.git'))
    return info.isDirectory() || info.isFile()
  } catch {
    return false
  }
}

export async function scanWorkspacePath(
  workspacePath: string,
  workspaceName?: string
): Promise<WorkspaceRepoGroup | null> {
  const normPath = resolve(workspacePath)
  let info
  try {
    info = await stat(normPath)
  } catch {
    return null
  }
  if (!info.isDirectory()) return null

  const wsName = workspaceName?.trim() || basename(normPath)
  if (await hasGitMarker(normPath)) {
    const repo: BoundRepo = {
      workspaceName: wsName,
      workspacePath: normPath,
      repoName: wsName,
      repoPath: normPath,
      isGit: true
    }
    return {
      workspaceName: wsName,
      workspacePath: normPath,
      kind: 'repo',
      isGit: true,
      repos: [repo]
    }
  }

  // Folder workspace: discover 1-level child .git repositories
  const childRepos: BoundRepo[] = []
  try {
    const entries = await readdir(normPath, { withFileTypes: true })
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue
      const childPath = join(normPath, entry.name)
      if (await hasGitMarker(childPath)) {
        childRepos.push({
          workspaceName: wsName,
          workspacePath: normPath,
          repoName: entry.name,
          repoPath: childPath,
          isGit: true
        })
      }
    }
  } catch {
    // Ignore unreadable directory; fall through to non-git representation
  }

  if (childRepos.length > 0) {
    return {
      workspaceName: wsName,
      workspacePath: normPath,
      kind: 'folder',
      isGit: true,
      repos: childRepos
    }
  }

  // Non-git folder fallback
  return {
    workspaceName: wsName,
    workspacePath: normPath,
    kind: 'folder',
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
  }
}

export class TeamConfigMgr {
  private readonly homeOverride?: string
  private readonly botsRootOverride?: string
  private cliPath: string | null
  private readonly run: ExecRunner
  private readonly log: (message: string) => void

  constructor(options: TeamConfigMgrOptions = {}) {
    this.homeOverride = options.teamHome
    this.botsRootOverride = options.botsRoot
    this.cliPath = options.cliPath ?? null
    const limiter = options.limiter ?? new ExecLimiter(2, 5000)
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts))
    this.log = options.log ?? (() => undefined)
  }

  setCliPath(cliPath: string | null): void {
    this.cliPath = cliPath
  }

  getTeamHome(): string {
    return resolveTeamHome(this.homeOverride)
  }

  getConfigPath(): string {
    return join(this.getTeamHome(), 'team.json')
  }

  async loadConfig(): Promise<{ config: TeamWorkspaceConfig; exists: boolean; teamHome: string; migrated?: boolean }> {
    const teamHome = this.getTeamHome()
    const configPath = join(teamHome, 'team.json')
    try {
      const raw = await readFile(configPath, 'utf8')
      const parsed = JSON.parse(raw) as unknown
      const isV1 = Boolean(parsed && typeof parsed === 'object' && (parsed as Record<string, unknown>).version === 1)
      const normalized = normalizeWorkspaceConfig(parsed)
      return { config: normalized, exists: true, teamHome, ...(isV1 ? { migrated: true } : {}) }
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
        return { config: createStarterWorkspaceConfig(), exists: false, teamHome }
      }
      this.log(`team.json read failed: ${(error as Error).message}`)
      return { config: createStarterWorkspaceConfig(), exists: false, teamHome }
    }
  }

  async saveConfig(
    input: TeamWorkspaceConfig | TeamConfigV1,
    options: { syncToBots?: boolean } = {}
  ): Promise<{ config: TeamWorkspaceConfig; savedAt: number; botSync?: BotSoulSyncSummary }> {
    const normalized = validateAndNormalizeWorkspaceConfig(input)
    await writeJsonAtomic(this.getConfigPath(), normalized)
    let botSync: BotSoulSyncSummary | undefined
    if (options.syncToBots) {
      // Never touch the host's real ~/.orca/bots when an isolated teamHome is passed without an explicit botsRoot.
      const effectiveBotsRoot = this.botsRootOverride ?? (this.homeOverride ? undefined : resolveBotsRoot())
      if (effectiveBotsRoot) {
        botSync = await syncSquadsToBotSouls(normalized, {
          botsRoot: effectiveBotsRoot,
          teamHome: this.getTeamHome(),
          log: this.log
        })
      }
    }
    return { config: normalized, savedAt: Date.now(), ...(botSync ? { botSync } : {}) }
  }

  async scanRepos(options: { roots?: string[]; signal?: AbortSignal } = {}): Promise<{
    repos: BoundRepo[]
    groups: WorkspaceRepoGroup[]
    bots: DiscoveredBot[]
    scannedAt: number
  }> {
    const candidates = new Map<string, { path: string; name?: string }>()
    const bots: DiscoveredBot[] = []

    if (options.roots) {
      for (const root of options.roots) {
        if (typeof root === 'string' && root.trim()) {
          const abs = resolve(root.trim())
          candidates.set(abs, { path: abs })
        }
      }
    }

    if (this.cliPath) {
      const [repoRes, botRes] = await Promise.all([
        this.run(this.cliPath, ['repo', 'list', '--json'], { timeoutMs: 5000, signal: options.signal }),
        this.run(this.cliPath, ['bot', 'list', '--json'], { timeoutMs: 5000, signal: options.signal })
      ])

      if (repoRes.exitCode === 0) {
        const parsed = parseJsonOutput<{ ok?: boolean; result?: { repos?: OrcaRepoRow[] }; repos?: OrcaRepoRow[] }>(repoRes.stdout)
        const rows = parsed?.result?.repos ?? parsed?.repos ?? []
        for (const row of rows) {
          if (typeof row?.path === 'string' && row.path.trim()) {
            const abs = resolve(row.path.trim())
            candidates.set(abs, {
              path: abs,
              name: typeof row.displayName === 'string' && row.displayName.trim() ? row.displayName.trim() : undefined
            })
          }
        }
      } else if (repoRes.error) {
        this.log(`orca repo list skipped: ${repoRes.error}`)
      }

      if (botRes.exitCode === 0) {
        const parsed = parseJsonOutput<{ ok?: boolean; result?: { bots?: OrcaBotRow[] }; bots?: OrcaBotRow[] }>(botRes.stdout)
        const rows = parsed?.result?.bots ?? parsed?.bots ?? []
        for (const row of rows) {
          if (typeof row?.name === 'string' && row.name.trim()) {
            bots.push({
              id: typeof row.id === 'string' ? row.id : row.name.trim(),
              name: row.name.trim(),
              agent: typeof row.agent === 'string' ? row.agent : undefined,
              specialty: typeof row.specialty === 'string' ? row.specialty : undefined,
              paused: typeof row.paused === 'boolean' ? row.paused : undefined
            })
          }
        }
      } else if (botRes.error) {
        this.log(`orca bot list skipped: ${botRes.error}`)
      }
    }

    const groups: WorkspaceRepoGroup[] = []
    const repos: BoundRepo[] = []
    for (const candidate of candidates.values()) {
      const group = await scanWorkspacePath(candidate.path, candidate.name)
      if (group) {
        groups.push(group)
        repos.push(...group.repos)
      }
    }

    groups.sort((a, b) => a.workspaceName.localeCompare(b.workspaceName))
    return { repos, groups, bots, scannedAt: Date.now() }
  }
}

interface OrcaRepoRow {
  id?: string
  path?: string
  displayName?: string
  kind?: string
}

interface OrcaBotRow {
  id?: string
  name?: string
  agent?: string
  specialty?: string
  paused?: boolean
}

/** Losslessly migrates legacy v1 team.json into v2 TeamWorkspaceConfig. */
export function migrateV1ToV2(raw: Record<string, unknown>): TeamWorkspaceConfig {
  const leadBot = typeof raw.leadBot === 'string' ? raw.leadBot.trim() : ''
  const mode = raw.mode === 'multi-bot' ? 'multi-bot' : 'single-bot-virtual'
  const rawRoles = Array.isArray(raw.roles)
    ? raw.roles.filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    : []

  const ctoRaw = rawRoles.find((r) => r.kind === 'cto')
  const ctoBot = typeof ctoRaw?.boundBotName === 'string' ? ctoRaw.boundBotName.trim() : ''
  const ctoRepos = ctoRaw ? normalizeBoundRepos(ctoRaw.repos) : []

  const dynamicRoles: DynamicTeamRole[] = []
  let order = 1
  for (let i = 0; i < rawRoles.length; i++) {
    const r = rawRoles[i]
    // Preserve cto role in roles[] if it carried bound repos so zero data is lost on migration.
    if (r === ctoRaw && ctoRepos.length === 0) continue
    const id = typeof r.id === 'string' && r.id.trim() ? r.id.trim() : `role-${order}`
    const name = typeof r.name === 'string' && r.name.trim() ? r.name.trim() : id
    const kind: TeamRoleKind | undefined = VALID_KINDS.has(r.kind as TeamRoleKind) ? (r.kind as TeamRoleKind) : undefined
    const boundBot = typeof r.boundBotName === 'string' ? r.boundBotName.trim() || null : null
    const bindingMode: RoleBindingMode = mode === 'multi-bot' && boundBot ? 'existing-bot' : 'virtual-worker'
    const defaultResp =
      kind === 'dev'
        ? '功能实现、代码提交与单元测试'
        : kind === 'qa'
          ? '功能回归、边界用例校验与质量验收'
          : kind === 'cto'
            ? '架构评审与关键仓库统筹'
            : '协作执行与阶段交付'
    dynamicRoles.push({
      id,
      name,
      responsibility: defaultResp,
      order: order++,
      bindingMode,
      boundBotName: boundBot,
      repos: normalizeBoundRepos(r.repos),
      ...(kind ? { kind } : {})
    })
  }

  const teamId = 'team-default'
  return {
    version: 2,
    activeTeamId: teamId,
    teams: [
      {
        id: teamId,
        name: '软件研发交付',
        scenario: 'software-dev',
        description: '从 v1 配置自动迁移的团队',
        leadRole: {
          name: typeof ctoRaw?.name === 'string' && ctoRaw.name.trim() ? ctoRaw.name.trim() : '总控',
          botName: leadBot || ctoBot,
          responsibility: '需求拆解、技术方案把关与交付验收'
        },
        roles: dynamicRoles
      }
    ]
  }
}

export function normalizeWorkspaceConfig(raw: unknown): TeamWorkspaceConfig {
  if (!raw || typeof raw !== 'object') return createStarterWorkspaceConfig()
  const obj = raw as Record<string, unknown>
  if (obj.version === 1 || (!('teams' in obj) && Array.isArray(obj.roles))) {
    return migrateV1ToV2(obj)
  }
  const teamsRaw = Array.isArray(obj.teams) ? obj.teams : []
  const teams: TeamDefinition[] = teamsRaw
    .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    .map((t, idx) => normalizeTeamDefinition(t, idx))
  if (teams.length === 0) return createStarterWorkspaceConfig()
  const activeRaw = typeof obj.activeTeamId === 'string' ? obj.activeTeamId.trim() : ''
  const activeTeamId = teams.some((t) => t.id === activeRaw) ? activeRaw : teams[0].id
  return { version: 2, activeTeamId, teams }
}

function validateAndNormalizeWorkspaceConfig(input: TeamWorkspaceConfig | TeamConfigV1): TeamWorkspaceConfig {
  if (!input || typeof input !== 'object') throw new Error('TeamConfig must be an object.')
  if (input.version === 1) {
    return migrateV1ToV2(input as unknown as Record<string, unknown>)
  }
  if (input.version !== 2) {
    throw new Error(`Unsupported TeamConfig.version "${String((input as { version?: unknown }).version)}". Expected 2.`)
  }
  if (!Array.isArray(input.teams) || input.teams.length === 0) {
    throw new Error('TeamWorkspaceConfig.teams must contain at least one team.')
  }

  const seenTeamIds = new Set<string>()
  const teams: TeamDefinition[] = input.teams.map((t, idx) => {
    const team = normalizeTeamDefinition(t as unknown as Record<string, unknown>, idx)
    if (seenTeamIds.has(team.id)) throw new Error(`Duplicate team id "${team.id}".`)
    seenTeamIds.add(team.id)
    const seenRoleIds = new Set<string>()
    for (const role of team.roles) {
      if (seenRoleIds.has(role.id)) throw new Error(`Duplicate role id "${role.id}" in team "${team.id}".`)
      seenRoleIds.add(role.id)
    }
    return team
  })

  const activeRaw = typeof input.activeTeamId === 'string' ? input.activeTeamId.trim() : ''
  const activeTeamId = teams.some((t) => t.id === activeRaw) ? activeRaw : teams[0].id
  return { version: 2, activeTeamId, teams }
}

function normalizeTeamDefinition(raw: Record<string, unknown>, idx: number): TeamDefinition {
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `team-${idx + 1}`
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : id
  const scenario: TeamScenario = VALID_SCENARIOS.has(raw.scenario as TeamScenario)
    ? (raw.scenario as TeamScenario)
    : 'custom'
  const description = typeof raw.description === 'string' ? raw.description.trim() : ''
  const leadRaw = raw.leadRole && typeof raw.leadRole === 'object' ? (raw.leadRole as Record<string, unknown>) : {}
  const leadRole = {
    name: typeof leadRaw.name === 'string' && leadRaw.name.trim() ? leadRaw.name.trim() : '团队总控',
    botName: typeof leadRaw.botName === 'string' ? leadRaw.botName.trim() : '',
    responsibility: typeof leadRaw.responsibility === 'string' ? leadRaw.responsibility.trim() : ''
  }
  const rolesRaw = Array.isArray(raw.roles) ? raw.roles : []
  const roles: DynamicTeamRole[] = rolesRaw
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    .map((r, rIdx) => normalizeDynamicRole(r, rIdx))
    .sort((a, b) => a.order - b.order)

  return { id, name, scenario, description, leadRole, roles }
}

function normalizeDynamicRole(raw: Record<string, unknown>, idx: number): DynamicTeamRole {
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `role-${idx + 1}`
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : id
  const responsibility = typeof raw.responsibility === 'string' ? raw.responsibility.trim() : ''
  const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? Math.floor(raw.order) : idx + 1
  const boundBotName =
    typeof raw.boundBotName === 'string' ? raw.boundBotName.trim() || null : raw.boundBotName === null ? null : null
  const bindingMode: RoleBindingMode = VALID_BINDING_MODES.has(raw.bindingMode as RoleBindingMode)
    ? (raw.bindingMode as RoleBindingMode)
    : boundBotName
      ? 'existing-bot'
      : 'virtual-worker'
  const kind: TeamRoleKind | undefined = VALID_KINDS.has(raw.kind as TeamRoleKind) ? (raw.kind as TeamRoleKind) : undefined
  return {
    id,
    name,
    responsibility,
    order,
    bindingMode,
    boundBotName: bindingMode === 'existing-bot' ? boundBotName : null,
    repos: normalizeBoundRepos(raw.repos),
    ...(kind ? { kind } : {})
  }
}

function normalizeBoundRepos(reposRaw: unknown): BoundRepo[] {
  if (!Array.isArray(reposRaw)) return []
  return reposRaw
    .filter((repo): repo is Record<string, unknown> => Boolean(repo && typeof repo === 'object'))
    .map((repo) => {
      const repoPath = typeof repo.repoPath === 'string' && repo.repoPath.trim() ? resolve(repo.repoPath.trim()) : ''
      if (!repoPath) return null
      const workspacePath =
        typeof repo.workspacePath === 'string' && repo.workspacePath.trim() ? resolve(repo.workspacePath.trim()) : repoPath
      const repoName = typeof repo.repoName === 'string' && repo.repoName.trim() ? repo.repoName.trim() : basename(repoPath)
      const workspaceName =
        typeof repo.workspaceName === 'string' && repo.workspaceName.trim() ? repo.workspaceName.trim() : basename(workspacePath)
      const testCmd = typeof repo.testCmd === 'string' && repo.testCmd.trim() ? repo.testCmd.trim() : undefined
      return {
        workspaceName,
        workspacePath,
        repoName,
        repoPath,
        isGit: repo.isGit !== false,
        ...(testCmd ? { testCmd } : {})
      }
    })
    .filter((repo): repo is BoundRepo => repo !== null)
}

interface BotSoulAssignment {
  team: TeamDefinition
  position: 'lead' | 'member'
  role?: DynamicTeamRole
}

interface LocalBotHome {
  name: string
  dir: string
  soulPath: string
}

async function discoverLocalBotHomes(botsRoot: string): Promise<Map<string, LocalBotHome>> {
  const byName = new Map<string, LocalBotHome>()
  let entries
  try {
    entries = await readdir(botsRoot, { withFileTypes: true })
  } catch {
    return byName
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue
    const dir = join(botsRoot, entry.name)
    try {
      const raw = await readFile(join(dir, 'bot.json'), 'utf8')
      const parsed = JSON.parse(raw) as { name?: string }
      const name = typeof parsed?.name === 'string' ? parsed.name.trim() : ''
      if (!name) continue
      const key = name.toLowerCase()
      if (!byName.has(key)) {
        byName.set(key, { name, dir, soulPath: join(dir, 'SOUL.md') })
      }
    } catch {
      // ignore non-bot directories
    }
  }
  return byName
}

function renderBotSoulManagedBlock(botName: string, assignments: BotSoulAssignment[], teamHome: string): string {
  const lines: string[] = [
    BOT_SOUL_SYNC_START,
    '## OrcaWorld Squad Roster (Auto-Synced)',
    '',
    `> 以下小队编组由 OrcaWorld 从 \`${join(teamHome, 'team.json')}\` 自动同步。直接私聊或收到需求时，请以此作为你的团队编组与项目职责依据；如需查看最新详情可直接读取该文件。`,
    ''
  ]

  for (const a of assignments) {
    const { team } = a
    const squadRepos = collectTeamBoundRepos(team)
    const positionLabel =
      a.position === 'lead'
        ? `总控 Lead（${team.leadRole.name}：${team.leadRole.responsibility}）`
        : `成员角色（${a.role?.name ?? 'Member'}：${a.role?.responsibility ?? ''}；总控 Bot：${team.leadRole.botName || '未指定'}）`

    lines.push(`### 小队：${team.name}`)
    lines.push(`- **你的身份**：${botName} — ${positionLabel}`)
    if (team.description) lines.push(`- **小队说明**：${team.description}`)
    if (squadRepos.length > 0) {
      lines.push(
        `- **小队绑定项目/仓库**：${squadRepos.map((r) => `\`${r.repoName}\` (\`${r.repoPath}\`)`).join('、')}`
      )
    } else {
      lines.push('- **小队绑定项目/仓库**：暂未绑定')
    }
    if (team.roles.length > 0) {
      lines.push('- **小队角色分工**：')
      for (const role of [...team.roles].sort((x, y) => x.order - y.order)) {
        const modeLabel =
          role.bindingMode === 'existing-bot' && role.boundBotName
            ? `独立 Bot：\`${role.boundBotName}\``
            : '虚拟角色 `virtual-worker`（按需派发 Worker 或由总控统筹执行）'
        const { repos, inherited } = resolveEffectiveRoleRepos(team, role)
        const repoLabel =
          repos.length > 0
            ? `${repos.map((r) => `\`${r.repoName}\``).join('、')}${inherited ? '（继承小队仓库）' : ''}`
            : '未绑定仓库'
        lines.push(`  - **${role.name}**（${modeLabel}）：${role.responsibility}｜仓库：${repoLabel}`)
      }
    }
    lines.push('')
  }

  lines.push('### 小队协作约定')
  lines.push('- `virtual-worker` 角色是轻量按需分工（不会出现在 `orca bot list` 的常驻列表里）；需要并行落地时由总控按需通过 `orca orchestration worker-start` 派发 Worker，或在方案阶段按角色视角逐一评审。')
  lines.push('- **派发标题规范（重要）**：使用 `orca orchestration worker-start` 派发虚拟角色任务时，标题**必须以 `[角色名]` 开头**（例如 `[产品] ...`、`[研发] ...`、`[测试] ...`、`[安全] ...`），以便 OrcaWorld 精确将执行进展与报告归属到对应角色泳道。')
  lines.push('- **主人发言留痕规范**：当主人在聊天中提出新需求、拍板决策或反驳意见时，总控向 Item 写入评论时先单独用 `[Owner] <主人核心原话>` 记录一条（不夹带第三人称转述），再另起一条写总控的分析与执行计划，以便在 OrcaWorld 群聊右侧准确展示主人发言。')
  lines.push('- 角色未单独勾选仓库时，默认继承所属小队已绑定的全部项目仓库。')
  lines.push('- 无论是直接私聊还是通过 OrcaWorld 发起需求，遇到复杂交付任务时优先拆解分工、明确验收标准，并在关键节点通过 Orca Item / Needs You 请主人拍板。')
  lines.push(BOT_SOUL_SYNC_END)
  return lines.join('\n')
}

export function upsertManagedSoulBlock(existing: string, block: string): string {
  const startIdx = existing.indexOf(BOT_SOUL_SYNC_START)
  const endIdx = existing.indexOf(BOT_SOUL_SYNC_END)
  if (startIdx >= 0 && endIdx > startIdx) {
    const before = existing.slice(0, startIdx).replace(/\s+$/, '')
    const after = existing.slice(endIdx + BOT_SOUL_SYNC_END.length).replace(/^\s+/, '')
    const parts = [before, block, after].filter((p) => p.length > 0)
    return parts.join('\n\n') + '\n'
  }
  const trimmed = existing.replace(/\s+$/, '')
  return (trimmed ? `${trimmed}\n\n${block}` : block) + '\n'
}

export function removeManagedSoulBlock(existing: string): string | null {
  const startIdx = existing.indexOf(BOT_SOUL_SYNC_START)
  const endIdx = existing.indexOf(BOT_SOUL_SYNC_END)
  if (startIdx < 0 || endIdx <= startIdx) return null
  const before = existing.slice(0, startIdx).replace(/\s+$/, '')
  const after = existing.slice(endIdx + BOT_SOUL_SYNC_END.length).replace(/^\s+/, '')
  const parts = [before, after].filter((p) => p.length > 0)
  return parts.length > 0 ? parts.join('\n\n') + '\n' : ''
}

/**
 * Idempotently syncs OrcaWorld squad definitions into a managed block inside each assigned Bot's `SOUL.md`,
 * and cleans up stale managed blocks from Bots that are no longer assigned to any squad.
 */
export async function syncSquadsToBotSouls(
  config: TeamWorkspaceConfig,
  options: { botsRoot?: string; teamHome?: string; log?: (msg: string) => void } = {}
): Promise<BotSoulSyncSummary> {
  const botsRoot = resolveBotsRoot(options.botsRoot)
  const teamHome = resolveTeamHome(options.teamHome)
  const homes = await discoverLocalBotHomes(botsRoot)

  const assignmentsByBot = new Map<string, { displayName: string; list: BotSoulAssignment[] }>()
  const addAssignment = (rawName: string | null | undefined, entry: BotSoulAssignment) => {
    const name = rawName?.trim()
    if (!name) return
    const key = name.toLowerCase()
    const bucket = assignmentsByBot.get(key) ?? { displayName: name, list: [] }
    // Avoid duplicating the same team for the same bot when it is both lead and bound role
    if (!bucket.list.some((x) => x.team.id === entry.team.id && x.position === 'lead')) {
      bucket.list.push(entry)
    }
    assignmentsByBot.set(key, bucket)
  }

  for (const team of config.teams) {
    addAssignment(team.leadRole.botName, { team, position: 'lead' })
    for (const role of team.roles) {
      if (role.bindingMode === 'existing-bot' && role.boundBotName) {
        addAssignment(role.boundBotName, { team, position: 'member', role })
      }
    }
  }

  const syncedBots: string[] = []
  const cleanedBots: string[] = []
  const missingBots: string[] = []

  for (const [key, { displayName, list }] of assignmentsByBot.entries()) {
    const home = homes.get(key)
    if (!home) {
      missingBots.push(displayName)
      continue
    }
    try {
      const existing = await readFile(home.soulPath, 'utf8').catch(() => '')
      const block = renderBotSoulManagedBlock(home.name, list, teamHome)
      const next = upsertManagedSoulBlock(existing, block)
      if (next !== existing) {
        await writeTextAtomic(home.soulPath, next)
      }
      syncedBots.push(home.name)
    } catch (error) {
      options.log?.(`Failed to sync SOUL.md for bot "${home.name}": ${(error as Error).message}`)
    }
  }

  // Clean up managed blocks from Bots that are no longer assigned to any squad
  for (const [key, home] of homes.entries()) {
    if (assignmentsByBot.has(key)) continue
    try {
      const existing = await readFile(home.soulPath, 'utf8').catch(() => '')
      const cleaned = removeManagedSoulBlock(existing)
      if (cleaned !== null && cleaned !== existing) {
        await writeTextAtomic(home.soulPath, cleaned)
        cleanedBots.push(home.name)
      }
    } catch (error) {
      options.log?.(`Failed to clean SOUL.md for bot "${home.name}": ${(error as Error).message}`)
    }
  }

  return { syncedBots, cleanedBots, missingBots }
}
