// SafeActionGate: guarded write & Orca orchestration actions with dry-run previews,
// optimistic-lock version verification, strict path validation, and zero shell execution.
import { randomBytes } from 'node:crypto'
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'
import type { OrcaWorkerApi } from 'orca/worker'
import {
  getActiveTeam,
  type CreateDemandResult,
  type DemandBrief,
  type DiscussionEntry,
  type OfferCreateBotResult,
  type RespondNeedsYouResult,
  type TargetSelection,
  type TeamDefinition
} from '../../shared/team-contract.ts'
import { ExecLimiter, extractCliErrorMessage, parseJsonOutput, type ExecRunner } from './exec-limiter.ts'
import { collectTeamBoundRepos, resolveEffectiveRoleRepos, resolveTeamHome, TeamConfigMgr, writeJsonAtomic } from './team-config.ts'

const DEMAND_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const NEEDS_YOU_DEDUP_TTL_MS = 60_000

export interface SafeActionGateOptions {
  teamHome?: string
  configMgr: TeamConfigMgr
  cliPath?: string | null
  limiter?: ExecLimiter
  exec?: ExecRunner
  host?: Pick<OrcaWorkerApi['host'], 'has' | 'call'>
  teamCtlPath: string
  log?: (message: string) => void
  now?: () => number
  onMutated?: () => void
}

export interface CreateDemandInput {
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

export interface OfferCreateBotInput {
  name: string
  purpose: string
  agent?: string
  worktrees?: string[]
  dryRun?: boolean
}

export interface RespondNeedsYouInput {
  itemNumber: number
  itemUid?: string
  leadBot?: string
  expectedVersion: number
  option?: string
  comment?: string
  demandId?: string
  dryRun?: boolean
}

export interface UpdateDemandStatusInput {
  demandId: string
  action: 'accept' | 'rework'
  note?: string
  actor?: string
  dryRun?: boolean
}

export interface UpdateDemandStatusResult {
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

export interface OpenFileInOrcaInput {
  workspaceId?: string
  path: string
}

export class SafeActionGate {
  private readonly homeOverride?: string
  private readonly configMgr: TeamConfigMgr
  private cliPath: string | null
  private readonly run: ExecRunner
  private readonly host?: Pick<OrcaWorkerApi['host'], 'has' | 'call'>
  private readonly teamCtlPath: string
  private readonly log: (message: string) => void
  private readonly now: () => number
  private readonly onMutated: () => void
  private readonly inFlightNeedsYou = new Map<string, Promise<RespondNeedsYouResult>>()
  private readonly recentNeedsYou = new Map<string, { ts: number; result: RespondNeedsYouResult }>()

  constructor(options: SafeActionGateOptions) {
    this.homeOverride = options.teamHome
    this.configMgr = options.configMgr
    this.cliPath = options.cliPath ?? null
    const limiter = options.limiter ?? new ExecLimiter(2, 5000)
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts))
    this.host = options.host
    this.teamCtlPath = resolve(options.teamCtlPath)
    this.log = options.log ?? (() => undefined)
    this.now = options.now ?? Date.now
    this.onMutated = options.onMutated ?? (() => undefined)
  }

  setCliPath(cliPath: string | null): void {
    this.cliPath = cliPath
  }

  getTeamHome(): string {
    return resolveTeamHome(this.homeOverride)
  }

  async createDemand(input: CreateDemandInput): Promise<CreateDemandResult> {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (!title) throw new Error('Demand title is required.')

    const { config } = await this.configMgr.loadConfig()
    const team: TeamDefinition | null =
      (input.teamId ? config.teams.find((t) => t.id === input.teamId) : null) ?? getActiveTeam(config)

    const leadBot =
      (typeof input.leadBot === 'string' && input.leadBot.trim()) ||
      team?.leadRole.botName ||
      'lead-bot'
    const teamId = (typeof input.teamId === 'string' && input.teamId.trim()) || team?.id || undefined
    const teamName = (typeof input.teamName === 'string' && input.teamName.trim()) || team?.name || undefined

    const targetSelections: TargetSelection[] = Array.isArray(input.targetSelections)
      ? input.targetSelections
          .filter((s) => s && typeof s.workspaceName === 'string' && Array.isArray(s.repos))
          .map((s) => ({
            workspaceName: s.workspaceName.trim(),
            workspacePath: String(s.workspacePath ?? '').trim(),
            mode: (s.mode === 'partial' ? 'partial' : 'all') as 'all' | 'partial',
            repos: s.repos
              .filter((r) => r && typeof r.repoName === 'string' && r.repoName.trim())
              .map((r) => ({
                repoName: r.repoName.trim(),
                repoPath: String(r.repoPath ?? '').trim(),
                isGit: r.isGit !== false
              }))
          }))
          .filter((s) => s.workspaceName && s.repos.length > 0)
      : []

    const derivedReposFromSelections = targetSelections.flatMap((s) =>
      s.mode === 'all' && s.repos.length > 1 ? [s.workspaceName, ...s.repos.map((r) => r.repoName)] : s.repos.map((r) => r.repoName)
    )
    const targetRepos = [
      ...new Set([
        ...(Array.isArray(input.targetRepos) ? input.targetRepos.map((r) => String(r).trim()).filter(Boolean) : []),
        ...derivedReposFromSelections
      ])
    ]
    const description = (input.description ?? input.initialBrief ?? '').trim() || undefined
    const ts = this.now()
    const demandId = makeDemandId(title, ts)
    const dir = this.demandDir(demandId)
    const instructionFile = join(dir, 'lead-instruction.md')

    const demand: DemandBrief = {
      id: demandId,
      title,
      leadBot,
      ...(teamId ? { teamId } : {}),
      ...(teamName ? { teamName } : {}),
      status: 'discussing',
      round: 1,
      ...(typeof input.itemNumber === 'number' && Number.isInteger(input.itemNumber) && input.itemNumber > 0
        ? { itemNumber: input.itemNumber }
        : {}),
      ...(description ? { description } : {}),
      ...(targetRepos.length > 0 ? { targetRepos } : {}),
      ...(targetSelections.length > 0 ? { targetSelections } : {}),
      source: 'team',
      createdAt: ts,
      updatedAt: ts
    }

    const cliBin = this.cliPath || 'orca'
    const cliArgs = [
      'orchestration',
      'send',
      '--from',
      'owner',
      '--to',
      `bot:${leadBot}`,
      '--type',
      'handoff',
      '--chat',
      'new',
      '--subject',
      `[Team] ${title}`,
      '--body-file',
      instructionFile,
      '--json'
    ]

    if (input.dryRun) {
      return {
        dryRun: true,
        demand,
        dir,
        instructionFile,
        commandPreview: [cliBin, ...cliArgs]
      }
    }

    await writeJsonAtomic(join(dir, 'brief.json'), demand)
    if (description) {
      const entry: DiscussionEntry = {
        id: makeEntryId('disc', ts),
        ts,
        role: 'owner',
        author: 'Owner',
        phase: 'brief',
        content: description
      }
      await appendJsonl(join(dir, 'discussion.jsonl'), entry)
    }

    const instructionBody = buildLeadInstruction({
      demand,
      team,
      teamHome: this.getTeamHome(),
      teamCtlPath: this.teamCtlPath,
      rosterJson: JSON.stringify(team ?? config, null, 2),
      targetRepos,
      targetSelections
    })
    await mkdir(dirname(instructionFile), { recursive: true })
    await writeFile(instructionFile, instructionBody, 'utf8')

    let dispatchResult: { ok: boolean; message?: string }
    if (!this.cliPath) {
      dispatchResult = { ok: false, message: 'orca CLI not found; brief saved locally without dispatching.' }
    } else {
      const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 10_000 })
      if (res.exitCode === 0) {
        dispatchResult = { ok: true, message: res.stdout.trim() || 'Dispatched to Lead Bot.' }
      } else {
        const msg = extractCliErrorMessage(res, 'Failed to dispatch demand to Lead Bot.')
        this.log(`createDemand dispatch failed: ${msg}`)
        dispatchResult = { ok: false, message: msg }
      }
    }

    this.onMutated()
    return {
      dryRun: false,
      demand,
      dir,
      instructionFile,
      commandPreview: [cliBin, ...cliArgs],
      dispatchResult
    }
  }

  async respondNeedsYou(input: RespondNeedsYouInput): Promise<RespondNeedsYouResult> {
    if (!Number.isInteger(input.itemNumber) || input.itemNumber <= 0) {
      throw new Error('itemNumber must be a positive integer.')
    }
    if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 0) {
      throw new Error('expectedVersion must be a non-negative integer.')
    }

    const option = typeof input.option === 'string' ? input.option.trim() : ''
    const comment = typeof input.comment === 'string' ? input.comment.trim() : ''
    if (!option && !comment) {
      throw new Error('Provide either option or comment when responding.')
    }

    const combinedText = [option ? `Selected option: ${option}` : '', comment].filter(Boolean).join('\n')
    const cliBin = this.cliPath || 'orca'
    const previewBot = input.leadBot?.trim() || 'lead-bot'
    const buildSendArgs = (targetBot: string, version: number): string[] => {
      const subjectLabel = option ? option.slice(0, 60) : comment.slice(0, 60)
      const body = [
        `Owner decision on Item #${input.itemNumber} (v${version}):`,
        ...(option ? [`Selected option: ${option}`] : []),
        ...(comment ? [`Comment: ${comment}`] : []),
        '',
        `Please record this owner decision on Item #${input.itemNumber} and continue execution.`
      ].join('\n')
      return [
        'orchestration',
        'send',
        '--from',
        'owner',
        '--to',
        `bot:${targetBot}`,
        '--type',
        'handoff',
        '--item',
        String(input.itemNumber),
        '--subject',
        `[Owner Decision #${input.itemNumber}] ${subjectLabel}`,
        '--body',
        body,
        '--json'
      ]
    }

    if (input.dryRun) {
      return {
        ok: true,
        dryRun: true,
        commandPreview: [cliBin, ...buildSendArgs(previewBot, input.expectedVersion)]
      }
    }

    if (!this.cliPath) {
      return { ok: false, message: 'orca CLI is not available.' }
    }

    // Backend idempotency guard: prevent duplicate handoff messages when rapid clicks arrive
    // before the owning bot has bumped the item version asynchronously.
    const dedupKey = `${input.itemUid?.trim() || `num:${input.itemNumber}`}:v${input.expectedVersion}`
    const nowTs = this.now()
    for (const [k, rec] of this.recentNeedsYou.entries()) {
      if (nowTs - rec.ts >= NEEDS_YOU_DEDUP_TTL_MS) this.recentNeedsYou.delete(k)
    }
    const cached = this.recentNeedsYou.get(dedupKey)
    if (cached) {
      return {
        ...cached.result,
        alreadySubmitted: true,
        message: cached.result.message || `已提交拍板回复（Item #${input.itemNumber} v${input.expectedVersion}），正在等待 Bot 同步状态。`
      }
    }
    const pending = this.inFlightNeedsYou.get(dedupKey)
    if (pending) {
      const awaited = await pending
      return awaited.ok ? { ...awaited, alreadySubmitted: true } : awaited
    }

    const executeRespond = async (): Promise<RespondNeedsYouResult> => {
      // Optimistic-lock pre-check + owning bot resolution via `orca bot item show`
      const showArgs = input.itemUid?.trim()
        ? ['bot', 'item', 'show', '--id', input.itemUid.trim(), '--json']
        : ['bot', 'item', 'show', String(input.itemNumber), '--json']
      const showRes = await this.run(this.cliPath!, showArgs, { timeoutMs: 5000 })
      if (showRes.exitCode !== 0) {
        return { ok: false, message: extractCliErrorMessage(showRes, 'Failed to load latest item version.') }
      }
      const parsedShow = parseJsonOutput<{
        result?: { item?: { version?: number; owner?: { name?: string }; assignee?: { name?: string } } }
        item?: { version?: number; owner?: { name?: string }; assignee?: { name?: string } }
      }>(showRes.stdout)
      const showItem = parsedShow?.result?.item ?? parsedShow?.item
      const latestVersion = showItem?.version
      if (typeof latestVersion === 'number' && latestVersion !== input.expectedVersion) {
        return {
          ok: false,
          conflict: true,
          latestVersion,
          message: `Version conflict: expected v${input.expectedVersion}, latest is v${latestVersion}. Refresh before retrying.`
        }
      }

      // Sanctioned Orca write path from plugins: Orca restricts `orca bot item set`/`comment` to bot chats only
      // ("Only a bot writes items, from one of its own chats"), so deliver the owner's decision directly to the
      // owning bot's item chat via `orca orchestration send --from owner --to bot:<name> --type handoff --item <n>`.
      const { config } = await this.configMgr.loadConfig()
      const targetBot =
        showItem?.owner?.name?.trim() ||
        showItem?.assignee?.name?.trim() ||
        input.leadBot?.trim() ||
        getActiveTeam(config)?.leadRole.botName?.trim() ||
        ''
      if (!targetBot) {
        return {
          ok: false,
          message: `Cannot identify the owning bot for Item #${input.itemNumber}. Please reply directly in the bot's Orca chat.`
        }
      }

      const sendArgs = buildSendArgs(targetBot, latestVersion ?? input.expectedVersion)
      const sendRes = await this.run(this.cliPath!, sendArgs, { timeoutMs: 10_000 })
      if (sendRes.exitCode !== 0) {
        const errMsg = extractCliErrorMessage(sendRes, `Failed to deliver decision to bot "${targetBot}".`)
        this.log(`respondNeedsYou failed for item #${input.itemNumber} (bot:${targetBot}): ${errMsg}`)
        return {
          ok: false,
          commandPreview: [cliBin, ...sendArgs],
          message: errMsg
        }
      }

      // Mirror decision into local demand folder when linked, AND persist into item-notes so native orca-bot items keep right-aligned owner bubbles
      if (input.demandId && DEMAND_ID_RE.test(input.demandId)) {
        await this.tryAppendDecision(input.demandId, '你', combinedText)
      }
      await this.tryAppendItemOwnerNote({
        itemUid: input.itemUid,
        itemNumber: input.itemNumber,
        botName: targetBot,
        content: combinedText
      })

      this.onMutated()
      const okResult: RespondNeedsYouResult = {
        ok: true,
        latestVersion: typeof latestVersion === 'number' ? latestVersion : undefined,
        deliveredToBot: targetBot,
        commandPreview: [cliBin, ...sendArgs],
        message: `已将拍板回复送达 ${targetBot}（Item #${input.itemNumber}），正在同步最新状态。`
      }
      this.recentNeedsYou.set(dedupKey, { ts: this.now(), result: okResult })
      return okResult
    }

    const promise = executeRespond()
    this.inFlightNeedsYou.set(dedupKey, promise)
    try {
      return await promise
    } finally {
      this.inFlightNeedsYou.delete(dedupKey)
    }
  }

  async updateDemandStatus(input: UpdateDemandStatusInput): Promise<UpdateDemandStatusResult> {
    const dir = this.demandDir(input.demandId)
    const briefPath = join(dir, 'brief.json')
    let brief: DemandBrief
    try {
      brief = JSON.parse(await readFile(briefPath, 'utf8')) as DemandBrief
    } catch {
      throw new Error(`Demand "${input.demandId}" not found.`)
    }

    const ts = this.now()
    const actor = input.actor?.trim() || 'Owner'
    const note = input.note?.trim() || ''

    if (input.action === 'accept') {
      brief = {
        ...brief,
        status: 'delivered',
        updatedAt: ts
      }
      if (input.dryRun) {
        return { demand: brief, dryRun: true }
      }
      const entry: DiscussionEntry = {
        id: makeEntryId('disc', ts),
        ts,
        role: 'owner',
        author: actor,
        phase: 'decision',
        content: note ? `Accepted delivery: ${note}` : 'Accepted delivery.'
      }
      await writeJsonAtomic(briefPath, brief)
      await appendJsonl(join(dir, 'discussion.jsonl'), entry)
      this.onMutated()
      return { demand: brief, entry, dryRun: false }
    }

    if (input.action !== 'rework') {
      throw new Error(`Invalid action "${String(input.action)}". Expected "accept" or "rework".`)
    }

    const nextRound = (typeof brief.round === 'number' && brief.round >= 1 ? brief.round : 1) + 1
    const { config } = await this.configMgr.loadConfig()
    const team: TeamDefinition | null =
      (brief.teamId ? config.teams.find((t) => t.id === brief.teamId) : null) ?? getActiveTeam(config)
    const leadBot = brief.leadBot?.trim() || team?.leadRole.botName || 'lead-bot'

    brief = {
      ...brief,
      leadBot,
      status: 'developing',
      round: nextRound,
      updatedAt: ts
    }

    const reworkFile = join(dir, `rework-r${nextRound}.md`)
    const cliBin = this.cliPath || 'orca'
    const cliArgs = [
      'orchestration',
      'send',
      '--from',
      'owner',
      '--to',
      `bot:${leadBot}`,
      '--type',
      'handoff',
      ...(typeof brief.itemNumber === 'number' && Number.isInteger(brief.itemNumber) && brief.itemNumber > 0
        ? ['--item', String(brief.itemNumber)]
        : []),
      '--subject',
      `[Team Rework R${nextRound}] ${brief.title}`,
      '--body-file',
      reworkFile,
      '--json'
    ]

    if (input.dryRun) {
      return {
        demand: brief,
        dryRun: true,
        instructionFile: reworkFile,
        commandPreview: [cliBin, ...cliArgs]
      }
    }

    const entry: DiscussionEntry = {
      id: makeEntryId('disc', ts),
      ts,
      role: 'owner',
      author: actor,
      phase: 'decision',
      content: note
        ? `Requested rework (round ${nextRound}): ${note}`
        : `Requested rework (round ${nextRound}).`
    }

    await writeJsonAtomic(briefPath, brief)
    await appendJsonl(join(dir, 'discussion.jsonl'), entry)

    const reworkBody = buildReworkInstruction({
      demand: brief,
      team,
      note: note || 'Owner requested rework.',
      teamHome: this.getTeamHome(),
      teamCtlPath: this.teamCtlPath
    })
    await mkdir(dirname(reworkFile), { recursive: true })
    await writeFile(reworkFile, reworkBody, 'utf8')

    let dispatchResult: { ok: boolean; message?: string }
    if (!this.cliPath) {
      dispatchResult = { ok: false, message: 'orca CLI not found; rework recorded locally without waking Lead Bot.' }
    } else {
      const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 10_000 })
      if (res.exitCode === 0) {
        dispatchResult = { ok: true, message: res.stdout.trim() || `Notified Lead Bot (${leadBot}) for R${nextRound} rework.` }
      } else {
        const msg = extractCliErrorMessage(res, `Failed to notify Lead Bot (${leadBot}) for rework.`)
        this.log(`rework dispatch failed: ${msg}`)
        dispatchResult = { ok: false, message: msg }
      }
    }

    this.onMutated()
    return {
      demand: brief,
      entry,
      dryRun: false,
      instructionFile: reworkFile,
      commandPreview: [cliBin, ...cliArgs],
      dispatchResult
    }
  }

  async offerCreateBot(input: OfferCreateBotInput): Promise<OfferCreateBotResult> {
    const name = typeof input.name === 'string' ? input.name.trim() : ''
    const purpose = typeof input.purpose === 'string' ? input.purpose.trim() : ''
    if (!name || name.length > 64 || /[\r\n\0]/.test(name)) {
      throw new Error('Bot name is required (1-64 characters, single line).')
    }
    if (!purpose || purpose.length > 400 || /[\0]/.test(purpose)) {
      throw new Error('Bot purpose / responsibility is required (1-400 characters).')
    }

    const agent = typeof input.agent === 'string' ? input.agent.trim() : ''
    const worktrees = Array.isArray(input.worktrees)
      ? input.worktrees.map((w) => String(w).trim()).filter((w) => w && !w.includes('\0'))
      : []

    const cliBin = this.cliPath || 'orca'
    const cliArgs = ['bot', 'create', '--offer', '--name', name, '--purpose', purpose]
    if (agent) cliArgs.push('--agent', agent)
    for (const wt of worktrees) cliArgs.push('--worktree', wt)
    cliArgs.push('--json')

    if (input.dryRun) {
      return {
        ok: true,
        dryRun: true,
        commandPreview: [cliBin, ...cliArgs]
      }
    }

    if (!this.cliPath) {
      return {
        ok: false,
        dryRun: false,
        commandPreview: [cliBin, ...cliArgs],
        message: 'orca CLI is not available.'
      }
    }

    const res = await this.run(this.cliPath, cliArgs, { timeoutMs: 10_000 })
    if (res.exitCode === 0) {
      return {
        ok: true,
        dryRun: false,
        commandPreview: [cliBin, ...cliArgs],
        message: res.stdout.trim() || `已发送创建 Bot「${name}」的审批卡片，请在 Orca 中确认。`
      }
    }
    return {
      ok: false,
      dryRun: false,
      commandPreview: [cliBin, ...cliArgs],
      message: extractCliErrorMessage(res, `Failed to create bot "${name}".`)
    }
  }

  async openBotChat(input: { botName: string; chatId: string }): Promise<{ opened: boolean; reason?: string }> {
    const botName = typeof input.botName === 'string' ? input.botName.trim() : ''
    const chatId = typeof input.chatId === 'string' ? input.chatId.trim() : ''
    if (!botName || !chatId || /[\r\n\0]/.test(botName) || /[\r\n\0]/.test(chatId) || botName.length > 120 || chatId.length > 160) {
      return { opened: false, reason: 'Invalid botName or chatId.' }
    }
    if (!this.cliPath) {
      return { opened: false, reason: 'orca CLI is not available.' }
    }
    const res = await this.run(this.cliPath, ['bot', 'chats', 'open', chatId, '--bot', botName, '--focus', '--json'], {
      timeoutMs: 8000
    })
    if (res.exitCode === 0) return { opened: true }
    return { opened: false, reason: extractCliErrorMessage(res, `Failed to open chat "${chatId}" for bot "${botName}".`) }
  }

  async openFileInOrca(input: OpenFileInOrcaInput): Promise<{ opened: boolean; reason?: string }> {
    const rawPath = typeof input.path === 'string' ? input.path.trim() : ''
    if (!rawPath || rawPath.includes('\0')) {
      return { opened: false, reason: 'Invalid file path.' }
    }
    if (!this.host || !this.host.has('editor.open')) {
      return { opened: false, reason: 'Orca host does not expose editor.open.' }
    }

    let workspaceId = typeof input.workspaceId === 'string' ? input.workspaceId.trim() : ''
    if (!workspaceId && this.host.has('workspace.list')) {
      try {
        const listed = (await this.host.call('workspace.list', {})) as {
          workspaces?: { id: string; path?: string }[]
        }
        const normTarget = resolve(rawPath)
        const match = (listed.workspaces ?? []).find(
          (w) => w.path && (normTarget === resolve(w.path) || normTarget.startsWith(resolve(w.path) + sep))
        )
        workspaceId = match?.id ?? listed.workspaces?.[0]?.id ?? ''
      } catch {
        // fallback below
      }
    }

    if (!workspaceId) {
      return { opened: false, reason: 'No matching Orca workspaceId found for file.' }
    }

    try {
      await this.host.call('editor.open', { workspaceId, path: rawPath })
      return { opened: true }
    } catch (error) {
      return { opened: false, reason: error instanceof Error ? error.message : String(error) }
    }
  }

  private demandDir(demandId: string): string {
    if (typeof demandId !== 'string' || !DEMAND_ID_RE.test(demandId) || demandId.includes('..')) {
      throw new Error(`Invalid demand id "${String(demandId ?? '')}".`)
    }
    const root = join(this.getTeamHome(), 'demands')
    const dir = resolve(root, demandId)
    if (!dir.startsWith(root + sep)) {
      throw new Error(`Invalid demand path "${demandId}".`)
    }
    return dir
  }

  private async tryAppendDecision(demandId: string, author: string, content: string): Promise<void> {
    try {
      const dir = this.demandDir(demandId)
      const briefPath = join(dir, 'brief.json')
      const brief = JSON.parse(await readFile(briefPath, 'utf8')) as DemandBrief
      const ts = this.now()
      const entry: DiscussionEntry = {
        id: makeEntryId('disc', ts),
        ts,
        role: 'owner',
        author,
        phase: 'decision',
        content
      }
      await appendJsonl(join(dir, 'discussion.jsonl'), entry)
      brief.updatedAt = ts
      if (brief.status === 'needs_you') brief.status = 'developing'
      await writeJsonAtomic(briefPath, brief)
    } catch {
      // Non-fatal if demand folder is synthetic/remote
    }
  }

  private async tryAppendItemOwnerNote(params: {
    itemUid?: string
    itemNumber: number
    botName: string
    content: string
  }): Promise<void> {
    try {
      const key = params.itemUid?.trim()
        ? params.itemUid.trim().replace(/[^A-Za-z0-9._-]/g, '_')
        : `item-${params.itemNumber}`
      const noteFile = join(this.getTeamHome(), 'item-notes', `${key}.jsonl`)
      const ts = this.now()
      const entry: DiscussionEntry = {
        id: makeEntryId('owner', ts),
        ts,
        role: 'owner',
        author: '你',
        phase: 'decision',
        content: params.content,
        botName: params.botName
      }
      await appendJsonl(noteFile, entry)
    } catch {
      // Non-fatal local note mirror
    }
  }
}

function makeDemandId(title: string, ts: number): string {
  const d = new Date(ts)
  const stamp = [
    d.getUTCFullYear(),
    String(d.getUTCMonth() + 1).padStart(2, '0'),
    String(d.getUTCDate()).padStart(2, '0'),
    '-',
    String(d.getUTCHours()).padStart(2, '0'),
    String(d.getUTCMinutes()).padStart(2, '0'),
    String(d.getUTCSeconds()).padStart(2, '0')
  ].join('')
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  const rand = randomBytes(3).toString('hex')
  return slug ? `dem-${stamp}-${slug}-${rand}` : `dem-${stamp}-${rand}`
}

function makeEntryId(prefix: string, ts: number): string {
  return `${prefix}_${ts.toString(36)}_${randomBytes(4).toString('hex')}`
}

async function appendJsonl(filePath: string, record: unknown): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true })
  await appendFile(filePath, JSON.stringify(record) + '\n', 'utf8')
}

function buildLeadInstruction(params: {
  demand: DemandBrief
  team: TeamDefinition | null
  teamHome: string
  teamCtlPath: string
  rosterJson: string
  targetRepos: string[]
  targetSelections: TargetSelection[]
}): string {
  const { demand, team, teamHome, teamCtlPath, rosterJson, targetRepos, targetSelections } = params
  const sampleRole = team?.roles[0]?.id || 'worker'
  const leadRoleName = team?.leadRole.name || 'Lead'

  const targetSection: string[] = []
  if (targetSelections.length > 0) {
    targetSection.push('## Target Projects & Sub-Apps', '')
    for (const sel of targetSelections) {
      const scopeTag = sel.mode === 'all' ? 'entire project' : `partial (${sel.repos.length} sub-apps)`
      targetSection.push(`- **${sel.workspaceName}** (${scopeTag}, \`${sel.workspacePath}\`):`)
      for (const r of sel.repos) {
        targetSection.push(`  - \`${r.repoName}\` (\`${r.repoPath}\`, ${r.isGit ? 'git' : 'folder'})`)
      }
    }
    targetSection.push('')
  } else if (targetRepos.length > 0) {
    targetSection.push(`- **Target Projects/Repos**: ${targetRepos.map((r) => `\`${r}\``).join(', ')}`, '')
  }

  const roleLines: string[] = []
  if (team && team.roles.length > 0) {
    const squadRepos = collectTeamBoundRepos(team)
    roleLines.push('## Squad Roles & Effective Repositories', '')
    if (squadRepos.length > 0) {
      roleLines.push(
        `- **Squad Default Repos**: ${squadRepos.map((r) => `\`${r.repoName}\` (\`${r.repoPath}\`)`).join(', ')}`
      )
    }
    for (const role of [...team.roles].sort((a, b) => a.order - b.order)) {
      const modeTag =
        role.bindingMode === 'existing-bot' && role.boundBotName
          ? `bound Bot: \`${role.boundBotName}\``
          : 'virtual-worker (dispatch on demand)'
      const { repos, inherited } = resolveEffectiveRoleRepos(team, role)
      const repoDesc =
        repos.length > 0
          ? `${repos.map((r) => `\`${r.repoName}\``).join(', ')}${inherited ? ' (inherited from squad)' : ''}`
          : 'no repo bound'
      roleLines.push(`- **${role.name}** (\`${role.id}\`, ${modeTag}): ${role.responsibility} — Repos: ${repoDesc}`)
    }
    roleLines.push('')
  }

  return [
    `# [Team] ${demand.title}`,
    '',
    `- **Demand ID**: \`${demand.id}\``,
    ...(demand.teamName ? [`- **Team**: ${demand.teamName}${demand.teamId ? ` (\`${demand.teamId}\`)` : ''}`] : []),
    `- **Lead Role / Bot**: ${leadRoleName} (\`${demand.leadBot}\`)`,
    `- **ORCA_TEAM_HOME**: \`${teamHome}\``,
    `- **team-ctl CLI**: \`${teamCtlPath}\``,
    '',
    ...targetSection,
    ...(demand.description ? ['## Requirement Description', '', demand.description, ''] : []),
    ...roleLines,
    '## Execution Contract',
    '',
    '- Roles marked `virtual-worker` are lightweight on-demand roles (not standalone bots): coordinate them by dispatching workers (`orca orchestration worker-start`) or running structured role reviews before implementation.',
    '- **Worker Title Prefix (Required)**: When dispatching a worker via `orca orchestration worker-start`, prefix the task title with `[<RoleName>]` (e.g. `[产品] ...`, `[研发] ...`, `[测试] ...`, `[安全] ...`) so OrcaWorld attributes discussions, ledger steps, and swimlane nodes to the exact squad role.',
    '- Roles with empty `repos` inherit the squad default repositories listed above.',
    '- Record key role discussions, agreed consensus, execution milestones, and delivery metadata via `team-ctl` so OrcaWorld updates the live swimlane and consensus card.',
    '',
    '## Team Roster (`team.json`)',
    '',
    '```json',
    rosterJson,
    '```',
    '',
    '## Collaboration Commands',
    '',
    'Record discussion, consensus, work progress, and delivery using `team-ctl`:',
    '',
    '```sh',
    `node "${teamCtlPath}" discuss --demand "${demand.id}" --role "${leadRoleName}" --author "${demand.leadBot}" --phase discuss --text "<summary>"`,
    `node "${teamCtlPath}" consensus --demand "${demand.id}" --repos "<r1,r2>" --tasks "${sampleRole}:<task1>" --criteria "<c1|c2>"`,
    `node "${teamCtlPath}" work --demand "${demand.id}" --role "${sampleRole}" --step "<step>" --summary "<summary>"`,
    `node "${teamCtlPath}" delivery --demand "${demand.id}" --repo-name "<name>" --repo-path "<path>" --branch "<branch>" --test-passed true`,
    '```',
    ''
  ].join('\n')
}

function buildReworkInstruction(params: {
  demand: DemandBrief
  team: TeamDefinition | null
  note: string
  teamHome: string
  teamCtlPath: string
}): string {
  const { demand, team, note, teamHome, teamCtlPath } = params
  const sampleRole = team?.roles[0]?.id || 'worker'
  return [
    `# [Team Rework R${demand.round}] ${demand.title}`,
    '',
    `- **Demand ID**: \`${demand.id}\``,
    ...(demand.teamName ? [`- **Team**: ${demand.teamName}`] : []),
    `- **Round**: R${demand.round}`,
    `- **Lead Bot**: \`${demand.leadBot}\``,
    `- **ORCA_TEAM_HOME**: \`${teamHome}\``,
    '',
    '## Owner Rework Feedback',
    '',
    note,
    '',
    '## Next Steps',
    '',
    'Address the feedback above, update progress via `team-ctl`, and refresh delivery verification:',
    '',
    '```sh',
    `node "${teamCtlPath}" discuss --demand "${demand.id}" --role "${team?.leadRole.name || 'Lead'}" --author "${demand.leadBot}" --phase discuss --text "<rework plan>"`,
    `node "${teamCtlPath}" work --demand "${demand.id}" --role "${sampleRole}" --step "rework-r${demand.round}" --summary "<summary>"`,
    '```',
    ''
  ].join('\n')
}
