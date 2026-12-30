// Unified OrcaWorld backend engine combining TeamConfigMgr, GitVerifier,
// DemandAggregator, and SafeActionGate behind typed RPC dispatch.
import { fileURLToPath } from 'node:url'
import { dirname, resolve, sep } from 'node:path'
import type { OrcaWorkerApi } from 'orca/worker'
import type {
  TeamConfigV1,
  TeamPushEventMap,
  TeamRpcMethod,
  TeamRpcRequest,
  TeamRpcResponse,
  TeamWorkspaceConfig
} from '../../shared/team-contract.ts'
import { toStrictJson } from '../../shared/strict-json.ts'
import { DemandAggregator } from './demand-aggregator.ts'
import { ExecLimiter } from './exec-limiter.ts'
import { GitVerifier, isRepoPathAllowed } from './git-verifier.ts'
import { SafeActionGate } from './safe-action-gate.ts'
import { TeamConfigMgr } from './team-config.ts'

export { ExecLimiter, createExecLimiter, extractCliErrorMessage, parseJsonOutput } from './exec-limiter.ts'
export {
  TeamConfigMgr,
  createStarterTeamConfig,
  migrateV1ToV2,
  normalizeWorkspaceConfig,
  resolveTeamHome,
  scanWorkspacePath,
  writeJsonAtomic
} from './team-config.ts'
export { GitVerifier, isRepoPathAllowed, truncateDiffText, validateRepoFilePath } from './git-verifier.ts'
export {
  DemandAggregator,
  extractLatestPendingQuestion,
  fitSnapshotBudget,
  normalizeAuthorLabel,
  normalizeQuestion
} from './demand-aggregator.ts'
export { SafeActionGate } from './safe-action-gate.ts'
export { toStrictJson } from '../../shared/strict-json.ts'

export interface TeamRpcContext {
  panelId?: string
  clientId?: string
  transport?: 'panel' | 'http'
  signal?: AbortSignal
}

export interface TeamEngineOptions {
  orca: Pick<OrcaWorkerApi, 'host' | 'log'>
  cliPath: string | null
  teamHome?: string
  teamCtlPath?: string
  idleTimeoutMs?: number
  broadcast?: <E extends keyof TeamPushEventMap>(event: E, payload: TeamPushEventMap[E]) => void
}

export class TeamEngine {
  readonly limiter: ExecLimiter
  readonly configMgr: TeamConfigMgr
  readonly gitVerifier: GitVerifier
  readonly aggregator: DemandAggregator
  readonly actionGate: SafeActionGate
  private readonly host: Pick<OrcaWorkerApi['host'], 'has' | 'call'>
  private readonly broadcast: <E extends keyof TeamPushEventMap>(event: E, payload: TeamPushEventMap[E]) => void
  private knownWorkspaceRoots = new Set<string>()

  constructor(options: TeamEngineOptions) {
    this.host = options.orca.host
    this.broadcast = options.broadcast ?? (() => undefined)
    const log = (msg: string) => options.orca.log(`[orca-world:team] ${msg}`)
    // Plugin worker runs from plugin/dist/worker.mjs -> repo root is ../..
    const defaultTeamCtl = resolve(fileURLToPath(new URL('../../bin/team-ctl.mjs', import.meta.url)))

    this.limiter = new ExecLimiter(2, 5000)
    this.configMgr = new TeamConfigMgr({
      teamHome: options.teamHome,
      cliPath: options.cliPath,
      limiter: this.limiter,
      log
    })
    this.gitVerifier = new GitVerifier({ limiter: this.limiter })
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
    })
    this.actionGate = new SafeActionGate({
      teamHome: options.teamHome,
      configMgr: this.configMgr,
      cliPath: options.cliPath,
      limiter: this.limiter,
      host: options.orca.host,
      teamCtlPath: options.teamCtlPath ?? defaultTeamCtl,
      log,
      onMutated: () => this.aggregator.notifyMutation()
    })
  }

  setCliPath(cliPath: string | null): void {
    this.configMgr.setCliPath(cliPath)
    this.aggregator.setCliPath(cliPath)
    this.actionGate.setCliPath(cliPath)
  }

  connectClient(clientId: string): void {
    this.aggregator.connectClient(clientId)
  }

  disconnectClient(clientId: string): void {
    this.aggregator.disconnectClient(clientId)
  }

  onAgentStatusChanged(event: { agent?: string; terminalId?: string; paneKey?: string; state?: string }): void {
    this.aggregator.onAgentStatusChanged(event)
  }

  stop(): void {
    this.aggregator.stop()
  }

  async handleRpc<M extends TeamRpcMethod>(
    method: M,
    rawInput: unknown,
    context?: TeamRpcContext
  ): Promise<TeamRpcResponse<M>> {
    const res = await this.dispatchRpc(method, rawInput, context)
    return toStrictJson(res)
  }

  private async dispatchRpc<M extends TeamRpcMethod>(
    method: M,
    rawInput: unknown,
    context?: TeamRpcContext
  ): Promise<TeamRpcResponse<M>> {
    const canonicalClientId = (reqClientId?: string): string | undefined => {
      const fromPanel = context?.panelId?.trim()
      if (fromPanel) return fromPanel
      const fromContext = context?.clientId?.trim()
      if (fromContext) return fromContext
      const fromReq = typeof reqClientId === 'string' ? reqClientId.trim() : ''
      return fromReq || undefined
    }

    try {
      const input = (rawInput && typeof rawInput === 'object' ? rawInput : {}) as TeamRpcRequest<M>
      switch (method) {
        case 'team.connect': {
          const req = input as TeamRpcRequest<'team.connect'>
          if (context?.transport === 'http') {
            // DashboardServer SSE lifecycle owns client registration/unregistration; do not leak a second http-* ID.
            this.aggregator.touchActivity()
            const snapshot = await this.aggregator.getSnapshot({ forceRefresh: false })
            return {
              ok: true,
              result: { connected: true, clientId: req.clientId || 'dashboard-sse', snapshot }
            } as TeamRpcResponse<M>
          }
          const clientId = canonicalClientId(req.clientId) ?? `client-${Date.now()}`
          this.aggregator.connectClient(clientId)
          const snapshot = await this.aggregator.getSnapshot({ forceRefresh: false })
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath)
          }
          return { ok: true, result: { connected: true, clientId, snapshot } } as TeamRpcResponse<M>
        }
        case 'team.disconnect': {
          const req = input as TeamRpcRequest<'team.disconnect'>
          if (context?.transport === 'http') {
            return { ok: true, result: { disconnected: true } } as TeamRpcResponse<M>
          }
          const clientId = canonicalClientId(req.clientId)
          if (clientId) this.aggregator.disconnectClient(clientId)
          return { ok: true, result: { disconnected: true } } as TeamRpcResponse<M>
        }
        case 'team.getConfig': {
          this.aggregator.touchActivity()
          const result = await this.configMgr.loadConfig()
          return { ok: true, result } as TeamRpcResponse<M>
        }
        case 'team.saveConfig': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'team.saveConfig'>
          const saved = await this.configMgr.saveConfig(req.config as TeamWorkspaceConfig | TeamConfigV1, {
            syncToBots: req.syncToBots !== false
          })
          this.broadcast('team.configChanged', { config: saved.config, updatedAt: saved.savedAt })
          this.aggregator.notifyMutation()
          return { ok: true, result: saved } as TeamRpcResponse<M>
        }
        case 'team.scanRepos': {
          this.aggregator.touchActivity()
          // Security: ignore untrusted caller-supplied req.roots; discover roots exclusively from Orca host + `orca repo list`.
          const hostRoots = await this.collectHostWorkspaceRoots()
          const scanned = await this.configMgr.scanRepos({
            roots: hostRoots.length > 0 ? hostRoots : undefined,
            signal: context?.signal
          })
          for (const g of scanned.groups) this.knownWorkspaceRoots.add(g.workspacePath)
          for (const r of scanned.repos) {
            this.knownWorkspaceRoots.add(r.workspacePath)
            this.knownWorkspaceRoots.add(r.repoPath)
          }
          return { ok: true, result: scanned } as TeamRpcResponse<M>
        }
        case 'team.offerCreateBot': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'team.offerCreateBot'>
          const offered = await this.actionGate.offerCreateBot(req)
          return { ok: true, result: offered } as TeamRpcResponse<M>
        }
        case 'team.openWorkspace': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'team.openWorkspace'>
          const opened = await this.openWorkspaceInOrca(req)
          return { ok: true, result: opened } as TeamRpcResponse<M>
        }
        case 'team.openChat': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'team.openChat'>
          const opened = await this.actionGate.openBotChat(req)
          return { ok: true, result: opened } as TeamRpcResponse<M>
        }
        case 'demands.snapshot': {
          const req = input as TeamRpcRequest<'demands.snapshot'>
          if (context?.transport !== 'http') {
            const clientId = canonicalClientId()
            if (clientId) this.aggregator.connectClient(clientId)
          }
          const snapshot = await this.aggregator.getSnapshot({
            demandId: req.demandId,
            forceRefresh: req.forceRefresh
          })
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath)
          }
          return { ok: true, result: snapshot } as TeamRpcResponse<M>
        }
        case 'demands.getDetail': {
          const req = input as TeamRpcRequest<'demands.getDetail'>
          const detail = await this.aggregator.getDetail(req.demandId, context?.signal)
          for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
            this.knownWorkspaceRoots.add(wsPath)
          }
          return { ok: true, result: detail } as TeamRpcResponse<M>
        }
        case 'demands.create': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'demands.create'>
          const created = await this.actionGate.createDemand(req)
          if (!created.dryRun) {
            this.broadcast('demands.changed', { demandId: created.demand.id, updatedAt: Date.now() })
          }
          return { ok: true, result: created } as TeamRpcResponse<M>
        }
        case 'demands.updateStatus': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'demands.updateStatus'>
          const updated = await this.actionGate.updateDemandStatus(req)
          if (!updated.dryRun) {
            this.broadcast('demands.changed', { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt })
          }
          return { ok: true, result: updated } as TeamRpcResponse<M>
        }
        case 'demands.dismissDemo': {
          this.aggregator.dismissDemo()
          return { ok: true, result: { dismissed: true } } as TeamRpcResponse<M>
        }
        case 'git.readFileDiff': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'git.readFileDiff'>
          const allowed = await this.verifyAllowedRepoPath(req.repoPath, context?.signal)
          if (!allowed.ok) {
            return {
              ok: false,
              error: {
                code: 'repo_not_allowed',
                message: allowed.error
              }
            } as TeamRpcResponse<M>
          }
          const diff = await this.gitVerifier.readFileDiff({
            repoPath: req.repoPath,
            filePath: req.filePath,
            baseBranch: req.baseBranch,
            baseRef: req.baseRef,
            maxLines: req.maxLines,
            maxBytes: req.maxBytes,
            signal: context?.signal
          })
          return { ok: true, result: diff } as TeamRpcResponse<M>
        }
        case 'needsYou.respond': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'needsYou.respond'>
          const resp = await this.actionGate.respondNeedsYou(req)
          if (resp.ok && !resp.dryRun) {
            this.broadcast('demands.changed', { demandId: req.demandId, updatedAt: Date.now() })
          }
          return { ok: true, result: resp } as TeamRpcResponse<M>
        }
        case 'needsYou.approve': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'needsYou.approve'>
          if (typeof req.itemNumber === 'number' && typeof req.expectedVersion === 'number') {
            const itemResponse = await this.actionGate.respondNeedsYou({
              itemNumber: req.itemNumber,
              expectedVersion: req.expectedVersion,
              option: 'Approve',
              comment: req.comment,
              demandId: req.demandId,
              dryRun: req.dryRun
            })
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
              } as TeamRpcResponse<M>
            }
          }
          if (req.dryRun) {
            return { ok: true, result: { dryRun: true } } as TeamRpcResponse<M>
          }
          const updated = await this.actionGate.updateDemandStatus({
            demandId: req.demandId,
            action: 'accept',
            note: req.comment,
            actor: req.actor
          })
          this.broadcast('demands.changed', { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt })
          return { ok: true, result: updated } as TeamRpcResponse<M>
        }
        case 'needsYou.reject': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'needsYou.reject'>
          if (typeof req.itemNumber === 'number' && typeof req.expectedVersion === 'number') {
            const itemResponse = await this.actionGate.respondNeedsYou({
              itemNumber: req.itemNumber,
              expectedVersion: req.expectedVersion,
              option: 'Reject / Rework',
              comment: req.reason,
              demandId: req.demandId,
              dryRun: req.dryRun
            })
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
              } as TeamRpcResponse<M>
            }
          }
          if (req.dryRun) {
            return { ok: true, result: { dryRun: true } } as TeamRpcResponse<M>
          }
          const updated = await this.actionGate.updateDemandStatus({
            demandId: req.demandId,
            action: 'rework',
            note: req.reason,
            actor: req.actor
          })
          this.broadcast('demands.changed', { demandId: updated.demand.id, updatedAt: updated.demand.updatedAt })
          return { ok: true, result: updated } as TeamRpcResponse<M>
        }
        case 'editor.openFile': {
          this.aggregator.touchActivity()
          const req = input as TeamRpcRequest<'editor.openFile'>
          const opened = await this.actionGate.openFileInOrca(req)
          return { ok: true, result: opened } as TeamRpcResponse<M>
        }
      }
    } catch (error) {
      return {
        ok: false,
        error: {
          code: 'action_failed',
          message: error instanceof Error ? error.message : String(error)
        }
      } as TeamRpcResponse<M>
    }
  }

  private async openWorkspaceInOrca(req: {
    workspaceId?: string
    repoPath?: string
  }): Promise<{ opened: boolean; workspaceId?: string; reason?: string }> {
    if (!this.host.has('workspace.open')) {
      return { opened: false, reason: 'Orca host does not expose workspace.open.' }
    }
    const requestedId = typeof req.workspaceId === 'string' ? req.workspaceId.trim() : ''
    const requestedPath = typeof req.repoPath === 'string' ? req.repoPath.trim() : ''
    if (!requestedId && !requestedPath) {
      return { opened: false, reason: 'workspaceId or repoPath is required.' }
    }

    if (requestedId) {
      try {
        await this.host.call('workspace.open', { workspaceId: requestedId })
        return { opened: true, workspaceId: requestedId }
      } catch (err) {
        if (!requestedPath) {
          return { opened: false, reason: err instanceof Error ? err.message : String(err) }
        }
        // Fallback to resolving canonical workspaceId via workspace.list when worktreeId differs
      }
    }

    if (requestedPath && this.host.has('workspace.list')) {
      try {
        const listed = (await this.host.call('workspace.list', {})) as {
          workspaces?: { id: string; path?: string }[]
        }
        const normTarget = resolve(requestedPath)
        const targetParent = dirname(normTarget)
        const workspaces = listed?.workspaces ?? []
        const exact = workspaces.find((w) => typeof w.path === 'string' && resolve(w.path) === normTarget)
        const matched =
          exact ??
          workspaces.find((w) => {
            if (typeof w.path !== 'string' || !w.path.trim()) return false
            const wsPath = resolve(w.path)
            // Allow target inside workspace (e.g. subrepo/subdir) or direct 1-level child workspace (never broad ancestor like /Users)
            if (normTarget.startsWith(wsPath + sep)) return true
            if (normTarget !== targetParent && dirname(wsPath) === normTarget) return true
            return false
          })
        if (matched?.id) {
          await this.host.call('workspace.open', { workspaceId: matched.id })
          return { opened: true, workspaceId: matched.id }
        }
      } catch (err) {
        return { opened: false, reason: err instanceof Error ? err.message : String(err) }
      }
    }

    return { opened: false, reason: 'No matching Orca workspace found.' }
  }

  private async collectHostWorkspaceRoots(): Promise<string[]> {
    const out: string[] = []
    if (!this.host.has('workspace.list')) return out
    try {
      const listed = (await this.host.call('workspace.list', {})) as {
        workspaces?: { path?: string }[]
      }
      for (const ws of listed?.workspaces ?? []) {
        if (typeof ws?.path === 'string' && ws.path.trim()) {
          out.push(ws.path.trim())
        }
      }
    } catch {
      // ignore host error
    }
    return out
  }

  private async verifyAllowedRepoPath(
    repoPath: string,
    signal?: AbortSignal
  ): Promise<{ ok: true; realPath: string } | { ok: false; error: string }> {
    const roots = new Set<string>(this.knownWorkspaceRoots)

    const { config } = await this.configMgr.loadConfig()
    for (const team of config.teams) {
      for (const role of team.roles) {
        for (const repo of role.repos) {
          if (repo.repoPath) roots.add(repo.repoPath)
          if (repo.workspacePath) roots.add(repo.workspacePath)
        }
      }
    }

    for (const wsPath of this.aggregator.getKnownWorkspacePaths()) {
      roots.add(wsPath)
      this.knownWorkspaceRoots.add(wsPath)
    }

    for (const deliveryPath of await this.aggregator.getKnownDeliveryPaths()) {
      roots.add(deliveryPath)
    }

    const fastCheck = isRepoPathAllowed(repoPath, roots)
    if (fastCheck.ok) return fastCheck

    // Query Orca host workspaces and scanned repos if not yet matched in local config/deliveries
    for (const wsPath of await this.collectHostWorkspaceRoots()) {
      roots.add(wsPath)
      this.knownWorkspaceRoots.add(wsPath)
    }

    try {
      const scanned = await this.configMgr.scanRepos({ signal })
      for (const g of scanned.groups) {
        roots.add(g.workspacePath)
        this.knownWorkspaceRoots.add(g.workspacePath)
      }
      for (const r of scanned.repos) {
        roots.add(r.workspacePath)
        roots.add(r.repoPath)
        this.knownWorkspaceRoots.add(r.workspacePath)
        this.knownWorkspaceRoots.add(r.repoPath)
      }
    } catch {
      // ignore scan error
    }

    return isRepoPathAllowed(repoPath, roots)
  }
}
