// Manages ~/.orca-team/team.json (respecting ORCA_TEAM_HOME) with atomic writes
// and 2-level workspace/sub-repo discovery via `orca repo list` and `orca bot list`.
import { randomBytes } from 'node:crypto'
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import {
  createStarterWorkspaceConfig,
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
  cliPath?: string | null
  limiter?: ExecLimiter
  exec?: ExecRunner
  log?: (message: string) => void
}

export function resolveTeamHome(override?: string): string {
  const raw = override?.trim() || process.env.ORCA_TEAM_HOME?.trim()
  return resolve(raw || join(homedir(), '.orca-team'))
}

export function createStarterTeamConfig(): TeamWorkspaceConfig {
  return createStarterWorkspaceConfig()
}

export async function writeJsonAtomic(filePath: string, data: unknown): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
  const content = JSON.stringify(data, null, 2) + '\n'
  try {
    await writeFile(tmpPath, content, 'utf8')
    await rename(tmpPath, filePath)
  } catch (error) {
    await unlink(tmpPath).catch(() => undefined)
    throw error
  }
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
  private cliPath: string | null
  private readonly run: ExecRunner
  private readonly log: (message: string) => void

  constructor(options: TeamConfigMgrOptions = {}) {
    this.homeOverride = options.teamHome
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

  async saveConfig(input: TeamWorkspaceConfig | TeamConfigV1): Promise<{ config: TeamWorkspaceConfig; savedAt: number }> {
    const normalized = validateAndNormalizeWorkspaceConfig(input)
    await writeJsonAtomic(this.getConfigPath(), normalized)
    return { config: normalized, savedAt: Date.now() }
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
