import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  createTeamFromTemplate,
  type DemandSnapshot,
  type TeamConfig,
  type TeamSnapshotPayload,
  type WorkspaceRepoGroup
} from '../src/shared/team-contract.ts'
import { EN_DICT, formatRelativeTime, translate, ZH_DICT } from '../src/ui/team/i18n.ts'
import {
  buildTargetSelections,
  getGroupSelectionState,
  toggleGroupSelection,
  toggleRepoSelection
} from '../src/ui/team/RepoTreeSelector.tsx'
import {
  compactEdgePillLabel,
  computeSwimlaneLayout,
  computeSwimlaneScale,
  type SwimlaneLayout
} from '../src/ui/team/SwimlaneGraph.tsx'
import {
  applyNeedsYouResponse,
  buildHistoryOwnershipTree,
  buildOwnerFilterGroups,
  buildSwimlaneModel,
  computeHudCounts,
  computeQuestProgress,
  createHttpTeamClient,
  createOrcaTeamClient,
  demandStatusBadge,
  deriveChatAvatarTag,
  deriveQuestClassTag,
  filterDemands,
  groupDemandsForDashboard,
  humanizeActorLabel,
  humanizeText,
  humanizeWorkspaceLabel,
  isInternalRawId,
  isNarrowViewport,
  isNeedsYouVersionLocked,
  isOwnerChatMessage,
  mergeDemandDetail,
  plainTextPreview,
  pruneSyncedNeedsYou,
  recordSubmittedNeedsYou,
  resolveDemandTeamName,
  resolveHistoryGroupExpanded,
  resolveRoleColorToken,
  resolveTheme,
  type OrcaFrameLike
} from '../src/ui/team/team-client.ts'

describe('Team UI Client & View Helpers', () => {
  it('createOrcaTeamClient handles connect/disconnect, RPCs, push events, and AbortSignal cancellation', async () => {
    const requests: { name: string; input: unknown }[] = []
    const listeners = new Map<string, (payload: unknown) => void>()

    let resolvePendingDiff!: (v: unknown) => void
    const fakeFrame: OrcaFrameLike = {
      plugin: {
        request: async (name, input) => {
          requests.push({ name, input })
          if (name === 'git.readFileDiff') {
            return new Promise((r) => {
              resolvePendingDiff = r
            })
          }
          if (name === 'team.connect') {
            return {
              ok: true,
              result: {
                connected: true,
                clientId: 'orca-1',
                snapshot: {
                  demands: [],
                  activeDemandId: null,
                  stats: { activeCount: 0, needsYouCount: 0, deliveredCount: 0, totalCount: 0 },
                  liveWorkers: [],
                  hash: 'h1',
                  generatedAt: 100
                }
              }
            }
          }
          return { ok: true, result: { disconnected: true } }
        },
        on: (event, handler) => {
          listeners.set(event, handler)
          return { dispose: () => listeners.delete(event) }
        }
      }
    }

    const client = createOrcaTeamClient(fakeFrame, 'orca-test-1')
    const conn = await client.connect()
    assert.equal(conn.ok, true)
    assert.equal(requests[0].name, 'team.connect')
    assert.deepEqual(requests[0].input, { clientId: 'orca-test-1' })

    // Push event delivery
    let receivedHash = ''
    const unsub = client.subscribe({
      onSnapshot: (snap) => {
        receivedHash = snap.hash
      }
    })
    listeners.get('team.snapshot')?.({
      demands: [],
      activeDemandId: null,
      stats: { activeCount: 0, needsYouCount: 0, deliveredCount: 0, totalCount: 0 },
      liveWorkers: [],
      hash: 'push-hash-42',
      generatedAt: 200
    } satisfies TeamSnapshotPayload)
    assert.equal(receivedHash, 'push-hash-42')

    // AbortSignal cancellation for rapid diff switches
    const ac = new AbortController()
    const diffPromise = client.request(
      'git.readFileDiff',
      { repoPath: '/tmp/repo', filePath: 'a.ts' },
      { signal: ac.signal }
    )
    ac.abort()
    const diffRes = await diffPromise
    assert.equal(diffRes.ok, false)
    if (!diffRes.ok) assert.equal(diffRes.error.code, 'cancelled')
    resolvePendingDiff({ ok: true, result: { diff: '' } })

    await client.disconnect()
    assert.equal(requests[requests.length - 1].name, 'team.disconnect')
    unsub()
    assert.equal(listeners.size, 0)
  })

  it('createHttpTeamClient sends authenticated POST /api/team/<method> and parses SSE push events', async () => {
    const calls: { url: string; method?: string; auth?: string; body?: string }[] = []
    const encoder = new TextEncoder()

    const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      const headers = (init?.headers ?? {}) as Record<string, string>
      calls.push({ url, method: init?.method, auth: headers.Authorization, body: typeof init?.body === 'string' ? init.body : undefined })

      if (url.endsWith('/api/events')) {
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              encoder.encode(
                `event: team.snapshot\ndata: ${JSON.stringify({
                  demands: [],
                  activeDemandId: null,
                  stats: { activeCount: 1, needsYouCount: 0, deliveredCount: 0, totalCount: 1 },
                  liveWorkers: [],
                  hash: 'sse-1',
                  generatedAt: 300
                })}\n\n`
              )
            )
            controller.close()
          }
        })
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
      }

      return new Response(JSON.stringify({ ok: true, result: { config: { version: 1, mode: 'single-bot-virtual', leadBot: 'CTO', roles: [] }, exists: true, teamHome: '/tmp' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }) as typeof fetch

    const client = createHttpTeamClient('secret-tok', { baseUrl: 'http://127.0.0.1:4790', fetchImpl: fakeFetch, clientId: 'http-1' })
    const cfg = await client.request('team.getConfig', {})
    assert.equal(cfg.ok, true)
    assert.equal(calls[0].url, 'http://127.0.0.1:4790/api/team/team.getConfig')
    assert.equal(calls[0].auth, 'Bearer secret-tok')

    const gotSnap = await new Promise<string>((resolve) => {
      const unsub = client.subscribe({
        onSnapshot: (snap) => {
          unsub()
          resolve(snap.hash)
        }
      })
    })
    assert.equal(gotSnap, 'sse-1')
  })

  it('createHttpTeamClient halts SSE reconnect on 401/403, resyncs snapshot on reconnect, and sends keepalive on disconnect', async () => {
    const encoder = new TextEncoder()

    // 1. Auth failure (401) must halt reconnect loop immediately
    let authAttempts = 0
    const authFailFetch = (async () => {
      authAttempts++
      return new Response(JSON.stringify({ ok: false, error: { code: 'unauthorized', message: 'Bad token' } }), { status: 401 })
    }) as typeof fetch

    const authClient = createHttpTeamClient('bad-tok', {
      baseUrl: 'http://127.0.0.1:4790',
      fetchImpl: authFailFetch,
      retryBaseMs: 10
    })
    const statuses: string[] = []
    let authErr = ''
    const stopAuth = authClient.subscribe({
      onConnectionChange: (s) => statuses.push(s),
      onAuthError: (msg) => {
        authErr = msg
      }
    })
    await new Promise((r) => setTimeout(r, 60))
    stopAuth()
    assert.equal(authAttempts, 1, 'SSE must NOT keep reconnecting after HTTP 401')
    assert.ok(authErr.includes('401'))
    assert.equal(statuses[statuses.length - 1], 'offline')

    // 2. Reconnect after drop must trigger fresh demands.snapshot resync, and disconnect uses keepalive: true
    let sseConnections = 0
    let snapshotCalls = 0
    let disconnectKeepalive: boolean | undefined
    const reconnectFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      if (url.endsWith('/api/events')) {
        sseConnections++
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            if (sseConnections === 1) {
              // First stream closes immediately to simulate network drop
              controller.enqueue(encoder.encode('event: hello\ndata: {}\n\n'))
              controller.close()
            } else {
              // Second stream stays open briefly
              controller.enqueue(encoder.encode('event: hello\ndata: {}\n\n'))
            }
          }
        })
        return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
      }
      if (url.endsWith('/api/team/demands.snapshot')) {
        snapshotCalls++
        return new Response(
          JSON.stringify({
            ok: true,
            result: {
              demands: [],
              activeDemandId: null,
              stats: { activeCount: 0, needsYouCount: 0, deliveredCount: 0, totalCount: 0 },
              liveWorkers: [],
              hash: 'resync-after-drop',
              generatedAt: 500
            }
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      }
      if (url.endsWith('/api/team/team.disconnect')) {
        disconnectKeepalive = init?.keepalive
        return new Response(JSON.stringify({ ok: true, result: { disconnected: true } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      }
      return new Response('{}', { status: 200 })
    }) as typeof fetch

    const liveClient = createHttpTeamClient('good-tok', {
      baseUrl: 'http://127.0.0.1:4790',
      fetchImpl: reconnectFetch,
      retryBaseMs: 10
    })
    const resyncedHash = await new Promise<string>((resolve) => {
      const unsub = liveClient.subscribe({
        onSnapshot: (snap) => {
          unsub()
          resolve(snap.hash)
        }
      })
    })
    assert.equal(resyncedHash, 'resync-after-drop')
    assert.ok(sseConnections >= 2)
    assert.equal(snapshotCalls, 1)

    await liveClient.disconnect()
    assert.equal(disconnectKeepalive, true, 'disconnect fetch must pass keepalive: true')
  })

  it('preserves user draft on Needs You optimistic-lock conflict and clears on accepted response', () => {
    const draft = {
      selectedOption: '同意当前方案',
      comment: '注意保留旧接口兼容',
      conflictVersion: null,
      conflictMessage: null
    }

    const onConflict = applyNeedsYouResponse(draft, {
      ok: false,
      conflict: true,
      latestVersion: 9,
      message: 'Version conflict: expected v8, latest is v9.'
    })
    assert.equal(onConflict.selectedOption, '同意当前方案')
    assert.equal(onConflict.comment, '注意保留旧接口兼容')
    assert.equal(onConflict.conflictVersion, 9)
    assert.match(onConflict.conflictMessage ?? '', /v9/)

    const onSuccess = applyNeedsYouResponse(onConflict, { ok: true, latestVersion: 10 })
    assert.equal(onSuccess.selectedOption, '')
    assert.equal(onSuccess.comment, '')
    assert.equal(onSuccess.conflictVersion, null)
    assert.equal(onSuccess.conflictMessage, null)
  })

  it('computes responsive breakpoint, dual theme resolution, and 4-column swimlane model', () => {
    assert.equal(isNarrowViewport(719), true)
    assert.equal(isNarrowViewport(720), false)

    assert.equal(resolveTheme('auto', 'light'), 'light')
    assert.equal(resolveTheme('auto', 'dark'), 'dark')
    assert.equal(resolveTheme('dark', 'light'), 'dark')
    assert.equal(resolveTheme('light', 'dark'), 'light')

    const devTeam = createTeamFromTemplate('software-dev', 'Core Engineering Squad', 'team-dev')
    devTeam.leadRole.botName = 'Captain CTO'
    devTeam.roles[0].repos = [
      { workspaceName: 'ws', workspacePath: '/ws', repoName: 'api-ser', repoPath: '/ws/api-ser', isGit: true },
      { workspaceName: 'ws', workspacePath: '/ws', repoName: 'web-ui', repoPath: '/ws/web-ui', isGit: true }
    ]
    const config: TeamConfig = {
      version: 2,
      activeTeamId: 'team-dev',
      teams: [devTeam]
    }
    const demand: DemandSnapshot = {
      brief: {
        id: 'dem-1',
        title: '新增团队作战大盘',
        teamId: 'team-dev',
        teamName: 'Core Engineering Squad',
        leadBot: 'Captain CTO',
        status: 'needs_you',
        round: 2,
        targetRepos: ['api-ser'],
        createdAt: 100,
        updatedAt: 200
      },
      discussions: [
        { id: 'd1', ts: 100, role: 'cto', author: 'CTO', phase: 'brief', content: '启动讨论' },
        { id: 'd2', ts: 120, role: 'dev', author: 'Dev', phase: 'agree', content: '方案确认' }
      ],
      consensus: {
        targetRepos: ['api-ser'],
        tasks: [{ id: 't1', title: '实现 RPC', ownerRole: 'dev', status: 'done' }],
        acceptanceCriteria: ['所有单测通过'],
        agreedAt: 130
      },
      workLedger: [
        { id: 'w1', ts: 140, role: 'dev', step: 'build', summary: '完成后端引擎', exitCode: 0 }
      ],
      delivery: {
        repoName: 'api-ser',
        repoPath: '/ws/api-ser',
        branch: 'feat/team',
        testPassed: true,
        testSummary: '466 passed',
        updatedAt: 190
      },
      gitSummary: {
        repoName: 'api-ser',
        repoPath: '/ws/api-ser',
        isGit: true,
        branch: 'feat/team',
        headSha: 'd9f21db',
        commitSubject: 'feat: backend engine',
        clean: false,
        files: [
          { path: 'a.ts', status: 'M', additions: 10, deletions: 2 },
          { path: 'b.ts', status: 'A', additions: 50, deletions: 0 },
          { path: 'c.ts', status: 'M', additions: 5, deletions: 1 }
        ],
        totalAdditions: 65,
        totalDeletions: 3,
        totalFiles: 3,
        collectedAt: 200
      }
    }

    const model = buildSwimlaneModel(demand, config)
    assert.equal(model.chatPillLabel, '群聊 · R2 (2)')
    assert.equal(model.diffPillLabel, 'Diff (3)')
    assert.equal(model.activeFlow, true)
    assert.equal(model.briefNode.accent, 'terracotta')
    assert.equal(model.roleNodes.length, 2)
    assert.deepEqual(model.roleNodes[0].repoChips, [
      { name: 'api-ser', hit: true },
      { name: 'web-ui', hit: false }
    ])
  })

  it('builds dynamic multi-role swimlane for non-dev quant trading team and non-git artifact folders', () => {
    const stockTeam = createTeamFromTemplate('stock-trading', '量化交易策略', 'team-stock')
    stockTeam.leadRole.botName = 'Quant Lead'
    const config: TeamConfig = {
      version: 2,
      activeTeamId: 'team-stock',
      teams: [stockTeam]
    }
    const demand: DemandSnapshot = {
      brief: {
        id: 'dem-stock-1',
        title: 'Backtest momentum factor rotation',
        teamId: 'team-stock',
        teamName: '量化交易策略',
        leadBot: 'Quant Lead',
        status: 'developing',
        round: 1,
        targetRepos: ['quant-lab'],
        createdAt: 1000,
        updatedAt: 2000
      },
      discussions: [],
      consensus: {
        targetRepos: ['quant-lab'],
        tasks: [
          { id: 't1', title: '统计今日主力净流入', ownerRole: '盘面数据员', status: 'done' },
          { id: 't2', title: '回测20日动量因子', ownerRole: '策略回测员', status: 'in-progress' },
          { id: 't3', title: '核查单票仓位上限', ownerRole: '风控复核员', status: 'pending' }
        ],
        acceptanceCriteria: ['回撤不超过 8%'],
        agreedAt: 1500
      },
      workLedger: [
        { id: 'w1', ts: 1600, role: '盘面数据员', step: '采集', summary: 'Export momentum factor table', exitCode: 0 }
      ],
      delivery: {
        repoName: 'quant-lab',
        repoPath: '/workspace/quant-lab',
        branch: 'non-git',
        updatedAt: 1900
      },
      gitSummary: {
        repoName: 'quant-lab',
        repoPath: '/workspace/quant-lab',
        isGit: false,
        branch: 'non-git',
        clean: true,
        files: [
          { path: 'reports/semiconductor.md', status: 'M', additions: 0, deletions: 0 },
          { path: 'reports/risk-check.md', status: 'M', additions: 0, deletions: 0 }
        ],
        recentFiles: [
          { path: 'reports/semiconductor.md', mtimeMs: 1900, size: 2048 },
          { path: 'reports/risk-check.md', mtimeMs: 1850, size: 1024 }
        ],
        totalAdditions: 0,
        totalDeletions: 0,
        totalFiles: 2,
        collectedAt: 1950
      }
    }

    const model = buildSwimlaneModel(demand, config)
    assert.equal(model.teamName, '量化交易策略')
    assert.equal(model.scenario, 'stock-trading')
    assert.deepEqual(
      model.roleNodes.map((r) => r.title),
      ['盘面数据员', '策略回测员', '风控复核员']
    )
    assert.equal(model.diffPillLabel, '产出 (2)')
    assert.match(model.agentNode.summary, /非 Git 目录/)

    // Also verify demand home list filtering
    const filteredByTeam = filterDemands([demand], config, { statusFilter: 'active', teamFilter: 'team-stock', query: 'momentum' })
    assert.equal(filteredByTeam.length, 1)
    const filteredOut = filterDemands([demand], config, { statusFilter: 'delivered', teamFilter: 'all', query: '' })
    assert.equal(filteredOut.length, 0)
  })

  it('RepoTreeSelector tri-state helpers handle none, partial, and all selections across 2-level groups', () => {
    const platformGroup: WorkspaceRepoGroup = {
      workspaceName: 'acme-platform',
      workspacePath: '/ws/acme-platform',
      kind: 'folder',
      isGit: true,
      repos: [
        { workspaceName: 'acme-platform', workspacePath: '/ws/acme-platform', repoName: 'acme-api', repoPath: '/ws/acme-platform/acme-api', isGit: true },
        { workspaceName: 'acme-platform', workspacePath: '/ws/acme-platform', repoName: 'acme-web', repoPath: '/ws/acme-platform/acme-web', isGit: true },
        { workspaceName: 'acme-platform', workspacePath: '/ws/acme-platform', repoName: 'acme-h5', repoPath: '/ws/acme-platform/acme-h5', isGit: true }
      ]
    }

    let sel = new Set<string>()
    assert.equal(getGroupSelectionState(platformGroup, sel), 'none')

    // Select entire project group -> all
    sel = toggleGroupSelection(platformGroup, sel)
    assert.equal(getGroupSelectionState(platformGroup, sel), 'all')
    assert.equal(sel.size, 3)

    // Uncheck one sub-app -> partial (2/3)
    sel = toggleRepoSelection('/ws/acme-platform/acme-h5', sel)
    assert.equal(getGroupSelectionState(platformGroup, sel), 'partial')
    const partialOut = buildTargetSelections([platformGroup], sel)
    assert.equal(partialOut.targetSelections.length, 1)
    assert.equal(partialOut.targetSelections[0].mode, 'partial')
    assert.deepEqual(
      partialOut.targetSelections[0].repos.map((r) => r.repoName),
      ['acme-api', 'acme-web']
    )

    // Clicking group checkbox in partial state promotes to all, clicking again clears to none
    sel = toggleGroupSelection(platformGroup, sel)
    assert.equal(getGroupSelectionState(platformGroup, sel), 'all')
    sel = toggleGroupSelection(platformGroup, sel)
    assert.equal(getGroupSelectionState(platformGroup, sel), 'none')
  })

  it('createOrcaTeamClient strictly strips undefined keys before calling window.orca.plugin.request', async () => {
    const receivedInputs: unknown[] = []
    const strictFrame: OrcaFrameLike = {
      plugin: {
        request: async (_name, input) => {
          receivedInputs.push(input)
          return { ok: true, result: { dryRun: true } }
        },
        on: () => ({ dispose: () => undefined })
      }
    }

    const client = createOrcaTeamClient(strictFrame, 'orca-sanitize-1')
    await client.request('demands.create', {
      title: 'Sanitize Test',
      description: undefined,
      leadBot: undefined,
      teamId: 'team-dev',
      dryRun: true
    })

    const sent = receivedInputs[0] as Record<string, unknown>
    assert.equal(sent.title, 'Sanitize Test')
    assert.equal(sent.teamId, 'team-dev')
    assert.equal('description' in sent, false, 'explicit undefined key must be stripped')
    assert.equal('leadBot' in sent, false, 'explicit undefined key must be stripped')
  })

  it('humanize helpers eliminate raw UUIDs, ctx_*, task_*, structworker_*, and long paths', () => {
    assert.equal(isInternalRawId('ctx_000000000001'), true)
    assert.equal(isInternalRawId('task_000000000002'), true)
    assert.equal(isInternalRawId('structworker_abc123'), true)
    assert.equal(isInternalRawId('e61'), true)
    assert.equal(isInternalRawId('00000000-1111-2222-3333-444444444444::/workspace/repo'), true)
    assert.equal(isInternalRawId('unit-tests'), false)

    assert.equal(
      humanizeWorkspaceLabel('00000000-1111-2222-3333-444444444444::/workspace/acme-platform/acme-api', 'feat/auth'),
      'acme-api · feat/auth'
    )
    assert.equal(humanizeActorLabel('dev', 'antigravity', 'zh'), 'dev · Antigravity')
    assert.equal(humanizeActorLabel('owner', 'orca_session_id:00000000-0000-0000-0000-000000000001', 'en'), 'You')

    const cleaned = humanizeText(
      'Updated 00000000-1111-2222-3333-444444444444::/workspace/api-ser via ctx_abc123 and task_def456 structworker_99'
    )
    assert.equal(cleaned.includes('ctx_abc123'), false)
    assert.equal(cleaned.includes('task_def456'), false)
    assert.equal(cleaned.includes('structworker_99'), false)
    assert.equal(cleaned.includes('dc02bb47'), false)
    assert.ok(cleaned.includes('api-ser'))

    const now = 1_700_000_600_000
    assert.equal(formatRelativeTime(now - 20_000, 'zh', now), '刚刚')
    assert.equal(formatRelativeTime(now - 20_000, 'en', now), 'just now')
    assert.equal(formatRelativeTime(now - 180_000, 'zh', now), '3 分钟前')
    assert.equal(formatRelativeTime(now - 180_000, 'en', now), '3m ago')
  })

  it('maintains 100% key parity and non-empty strings across ZH_DICT and EN_DICT', () => {
    const zhKeys = Object.keys(ZH_DICT).sort()
    const enKeys = Object.keys(EN_DICT).sort()
    assert.deepEqual(enKeys, zhKeys, 'ZH_DICT and EN_DICT must have 100% identical key sets')
    for (const k of zhKeys) {
      assert.ok(ZH_DICT[k as keyof typeof ZH_DICT].trim().length > 0, `ZH_DICT[${k}] must not be empty`)
      assert.ok(EN_DICT[k as keyof typeof EN_DICT].trim().length > 0, `EN_DICT[${k}] must not be empty`)
    }
    assert.equal(translate('en', 'status.needs_you'), 'Needs You')
    assert.equal(translate('zh', 'status.needs_you'), '待你拍板')
  })

  it('filters by source (team / orca-bot / orca-workspace), avoids false team fallback, and renders clean 3-stage workspace model', () => {
    const devTeam = createTeamFromTemplate('software-dev', 'Core Engineering Squad', 'team-dev')
    devTeam.leadRole.botName = 'Captain CTO'
    const config: TeamConfig = { version: 2, activeTeamId: 'team-dev', teams: [devTeam] }

    const stockBotDemand: DemandSnapshot = {
      brief: {
        id: 'item-2',
        title: 'Factor Backtest Evaluation',
        leadBot: 'Quant Lead',
        teamName: 'Quant Lead',
        status: 'delivered',
        round: 1,
        source: 'orca-bot',
        createdAt: 100,
        updatedAt: 200
      },
      discussions: [],
      consensus: null,
      workLedger: [],
      delivery: null,
      gitSummary: null
    }

    const wsDemand: DemandSnapshot = {
      brief: {
        id: 'ws-aida',
        title: 'acme-checkout · feature_checkout-52',
        leadBot: 'Codex',
        teamName: 'acme-checkout',
        agentType: 'codex',
        worktreeId: 'wt-checkout',
        workspacePath: '/repo/acme-checkout',
        status: 'delivered',
        round: 1,
        targetRepos: ['acme-checkout'],
        source: 'orca-workspace',
        createdAt: 100,
        updatedAt: 300
      },
      discussions: [{ id: 'd1', ts: 250, role: 'codex', author: 'Codex', phase: 'decision', content: '架构评估完成' }],
      consensus: null,
      workLedger: [],
      delivery: { repoName: 'acme-checkout', repoPath: '/repo/acme-checkout', branch: 'feature_checkout-52', worktreeId: 'wt-checkout', updatedAt: 300 },
      gitSummary: null
    }

    // Source filtering
    const onlyBot = filterDemands([stockBotDemand, wsDemand], config, { statusFilter: 'all', sourceFilter: 'orca-bot', teamFilter: 'all', query: '' })
    assert.deepEqual(onlyBot.map((d) => d.brief.id), ['item-2'])

    const onlyWs = filterDemands([stockBotDemand, wsDemand], config, { statusFilter: 'all', sourceFilter: 'orca-workspace', teamFilter: 'all', query: '' })
    assert.deepEqual(onlyWs.map((d) => d.brief.id), ['ws-aida'])

    // Stock bot without team config MUST NOT be labeled Core Engineering Squad
    const stockModel = buildSwimlaneModel(stockBotDemand, config, 'zh')
    assert.equal(stockModel.teamName, 'Quant Lead')
    assert.equal(stockModel.isWorkspaceSession, false)

    // Workspace session uses clean 3-stage layout without fake CTO/QA roles
    const wsModel = buildSwimlaneModel(wsDemand, config, 'zh')
    assert.equal(wsModel.isWorkspaceSession, true)
    assert.equal(wsModel.teamName, 'acme-checkout')
    assert.equal(wsModel.roleNodes.length, 1)
    assert.equal(wsModel.roleNodes[0].title, 'Codex')
    assert.equal(wsModel.briefNode.statusLabel, '空闲会话')
    assert.equal(wsModel.briefNode.accent, 'neutral')
  })

  it('strips raw Markdown syntax in plainTextPreview while preserving #9/#456 numbers, renders neutral Idle badge, and merges live snapshot over cached detail', () => {
    const rawMd = '## 核对结论\n**已完成修复** #9 与 #456 --- `__screen_v4.py__` 扫描 `16.02s` 命中 [候选股](https://example.com)'
    const clean = plainTextPreview(rawMd)
    assert.equal(clean.includes('**'), false)
    assert.equal(clean.includes('__'), false)
    assert.equal(clean.includes('`'), false)
    assert.equal(clean.includes('##'), false)
    assert.equal(clean.includes('---'), false)
    assert.ok(clean.includes('#9'), 'issue/item #9 must be preserved')
    assert.ok(clean.includes('#456'), 'issue/item #456 must be preserved')
    assert.ok(clean.includes('已完成修复'))
    assert.ok(clean.includes('screen_v4.py'))
    assert.ok(clean.includes('候选股'))

    // Inactive workspace -> neutral Idle / 空闲会话 (NEVER Delivered / 已交付)
    assert.deepEqual(demandStatusBadge({ status: 'delivered', source: 'orca-workspace' }, 'zh'), {
      label: '空闲会话',
      accent: 'neutral',
      dot: 'neutral'
    })
    assert.deepEqual(demandStatusBadge({ status: 'delivered', source: 'orca-workspace' }, 'en'), {
      label: 'Idle',
      accent: 'neutral',
      dot: 'neutral'
    })
    assert.equal(demandStatusBadge({ status: 'developing', source: 'orca-workspace' }, 'zh').label, '运行中')
    assert.equal(demandStatusBadge({ status: 'developing', source: 'orca-workspace' }, 'en').label, 'Active')
    assert.equal(demandStatusBadge({ status: 'needs_you', source: 'orca-workspace' }, 'zh').label, '待处理')
    assert.equal(demandStatusBadge({ status: 'needs_you', source: 'orca-workspace' }, 'en').label, 'Pending')
    // Bot items still show Delivered / 已交付
    assert.equal(demandStatusBadge({ status: 'delivered', source: 'orca-bot' }, 'zh').label, '已交付')

    // Localized fallback team name (no hardcoded ZH in EN mode)
    const bareDemand: DemandSnapshot = {
      brief: { id: 'dem-bare', title: 'Bare', leadBot: '', status: 'discussing', round: 1, createdAt: 1, updatedAt: 1 },
      discussions: [],
      consensus: null,
      workLedger: [],
      delivery: null,
      gitSummary: null
    }
    assert.equal(resolveDemandTeamName(bareDemand, null, 'en'), 'Team')

    // mergeDemandDetail preserves enriched gitSummary/discussions while applying live status/question/version updates
    const cachedDetail: DemandSnapshot = {
      brief: { id: 'item-9', title: 'Plugin', leadBot: 'CTO', status: 'developing', round: 1, itemVersion: 4, createdAt: 10, updatedAt: 100 },
      discussions: [{ id: 'e1', ts: 50, role: 'CTO', author: 'CTO', phase: 'discuss', content: 'Full detail comment' }],
      consensus: null,
      workLedger: [],
      delivery: { repoName: 'repo', repoPath: '/repo', branch: 'main', updatedAt: 100 },
      gitSummary: { repoName: 'repo', repoPath: '/repo', isGit: true, branch: 'main', clean: false, files: [{ path: 'a.ts', status: 'M', additions: 5, deletions: 1 }], totalAdditions: 5, totalDeletions: 1, totalFiles: 1, collectedAt: 100 }
    }
    const liveUpdate: DemandSnapshot = {
      brief: { id: 'item-9', title: 'Plugin', leadBot: 'CTO', status: 'needs_you', round: 2, itemVersion: 5, question: { prompt: 'Ship v2.0?' }, createdAt: 10, updatedAt: 200 },
      discussions: [],
      consensus: null,
      workLedger: [],
      delivery: { repoName: 'repo', repoPath: '/repo', branch: 'main', updatedAt: 200 },
      gitSummary: null
    }
    const merged = mergeDemandDetail(liveUpdate, cachedDetail)!
    assert.equal(merged.brief.status, 'needs_you', 'live status must not be shadowed by stale detail cache')
    assert.equal(merged.brief.round, 2)
    assert.equal(merged.brief.itemVersion, 5)
    assert.equal(merged.brief.question?.prompt, 'Ship v2.0?')
    assert.equal(merged.discussions.length, 1, 'enriched detail discussions stay intact while refreshing')
    assert.equal(merged.gitSummary?.totalFiles, 1, 'enriched detail gitSummary stays intact while refreshing')

    // When live snapshot is still needs_you with question: null, preserve enriched detail.brief.question options
    const enrichedNeedsDetail: DemandSnapshot = {
      ...cachedDetail,
      brief: {
        ...cachedDetail.brief,
        status: 'needs_you',
        itemVersion: 65,
        updatedAt: 200,
        question: {
          prompt: '确认 8 项优化？',
          options: [{ label: '全部确认' }, { label: '先修 3 项' }]
        }
      }
    }
    const liveWithoutQuestion: DemandSnapshot = {
      ...liveUpdate,
      brief: {
        ...liveUpdate.brief,
        status: 'needs_you',
        itemVersion: 65,
        updatedAt: 250,
        question: null
      }
    }
    const mergedNeeds = mergeDemandDetail(liveWithoutQuestion, enrichedNeedsDetail)!
    assert.equal(mergedNeeds.brief.question?.prompt, '确认 8 项优化？')
    assert.equal(mergedNeeds.brief.question?.options?.length, 2)
  })

  it('computeSwimlaneLayout produces exact non-overlapping pixel geometry and edge attachment for 1, 2, 4, and 6 dynamic roles and 3-column workspace mode', () => {
    const assertLayoutInvariants = (layout: SwimlaneLayout, label: string) => {
      assert.ok(layout.stageWidth > 0, `${label}: stageWidth > 0`)
      assert.ok(layout.stageHeight > 0, `${label}: stageHeight > 0`)

      const byId = new Map(layout.nodes.map((n) => [n.id, n]))

      // 1. All nodes fit inside [0..stageWidth, headerHeight..stageHeight] and align with their column
      for (const n of layout.nodes) {
        assert.ok(n.x >= 0, `${label}: ${n.id} x >= 0`)
        assert.ok(n.y >= layout.headerHeight, `${label}: ${n.id} y >= headerHeight`)
        assert.ok(n.x + n.w <= layout.stageWidth, `${label}: ${n.id} right <= stageWidth`)
        assert.ok(n.y + n.h <= layout.stageHeight, `${label}: ${n.id} bottom <= stageHeight`)
        const col = layout.columns[n.columnIndex]
        assert.ok(col, `${label}: column ${n.columnIndex} exists`)
        assert.equal(n.x, col.x, `${label}: ${n.id} x aligns with column ${n.columnIndex}`)
        assert.equal(n.w, col.w, `${label}: ${n.id} w aligns with column ${n.columnIndex}`)
      }

      // 2. Zero pairwise node overlap
      for (let i = 0; i < layout.nodes.length; i++) {
        for (let j = i + 1; j < layout.nodes.length; j++) {
          const a = layout.nodes[i]
          const b = layout.nodes[j]
          const overlapX = a.x < b.x + b.w && a.x + a.w > b.x
          const overlapY = a.y < b.y + b.h && a.y + a.h > b.y
          assert.equal(overlapX && overlapY, false, `${label}: ${a.id} must not overlap ${b.id}`)
        }
      }

      // 3. Every edge connects exact source right-mid to exact target left-mid, matching its SVG Bezier path
      for (const edge of layout.edges) {
        const src = byId.get(edge.sourceId)
        const dst = byId.get(edge.targetId)
        assert.ok(src, `${label}: source ${edge.sourceId} exists`)
        assert.ok(dst, `${label}: target ${edge.targetId} exists`)
        const expectedX1 = src.x + src.w
        const expectedY1 = src.y + src.h / 2
        const expectedX2 = dst.x
        const expectedY2 = dst.y + dst.h / 2
        assert.equal(edge.x1, expectedX1, `${label}: ${edge.id} x1 equals src right`)
        assert.equal(edge.y1, expectedY1, `${label}: ${edge.id} y1 equals src midY`)
        assert.equal(edge.x2, expectedX2, `${label}: ${edge.id} x2 equals dst left`)
        assert.equal(edge.y2, expectedY2, `${label}: ${edge.id} y2 equals dst midY`)
        assert.ok(edge.d.startsWith(`M ${expectedX1} ${expectedY1} C `), `${label}: ${edge.id} path starts at exact source port`)
        assert.ok(edge.d.endsWith(`, ${expectedX2} ${expectedY2}`), `${label}: ${edge.id} path ends at exact target port`)
      }

      // 4. Midpoint pills stay strictly inside the horizontal gap with zero node collision
      for (const pill of layout.pills) {
        const pillLeft = pill.x - pill.maxWidth / 2
        const pillRight = pill.x + pill.maxWidth / 2
        assert.ok(pillLeft >= 0 && pillRight <= layout.stageWidth, `${label}: pill ${pill.id} inside stage`)
        assert.ok(pill.y >= layout.headerHeight && pill.y <= layout.stageHeight, `${label}: pill ${pill.id} vertically inside stage`)
        for (const n of layout.nodes) {
          const overlapX = pillLeft < n.x + n.w && pillRight > n.x
          assert.equal(overlapX, false, `${label}: pill ${pill.id} must not collide horizontally with ${n.id}`)
        }
      }
    }

    const roleNamesByCount: Record<number, string[]> = {
      1: ['CTO'],
      2: ['Dev', 'QA'],
      4: ['CTO', 'Dev', 'QA', '产品'],
      6: ['CTO', '产品', '前端', '后端', 'QA', '运维']
    }

    for (const count of [1, 2, 4, 6]) {
      const team = createTeamFromTemplate('custom', `Team-${count}`, `team-${count}`)
      team.leadRole.botName = 'Captain CTO'
      team.roles = roleNamesByCount[count].map((name, idx) => ({
        id: `role-${idx + 1}`,
        name,
        responsibility: `${name} 负责阶段协同`,
        order: idx + 1,
        bindingMode: 'virtual-worker',
        boundBotName: null,
        repos: []
      }))
      const config: TeamConfig = { version: 2, activeTeamId: team.id, teams: [team] }
      const demand: DemandSnapshot = {
        brief: {
          id: `dem-roles-${count}`,
          title: `${count} 角色协同需求`,
          teamId: team.id,
          teamName: team.name,
          leadBot: 'Captain CTO',
          status: 'developing',
          round: 1,
          createdAt: 100,
          updatedAt: 200
        },
        discussions: [],
        consensus: null,
        workLedger: [],
        delivery: null,
        gitSummary: null
      }

      const model = buildSwimlaneModel(demand, config, 'zh')
      const layout = computeSwimlaneLayout(model, demand.brief.status)
      assert.equal(layout.mode, 'team-4col')
      assert.equal(layout.columns.length, 4)
      assert.equal(layout.nodes.length, 3 + count, `${count} roles => 3 fixed nodes + ${count} role nodes`)
      assert.equal(layout.edges.length, count * 2 + 1, `${count} roles => ${count} in-edges + ${count} out-edges + 1 delivery edge`)
      assertLayoutInvariants(layout, `team-${count}-roles`)
    }

    // Also validate 3-column workspace mode
    const wsDemand: DemandSnapshot = {
      brief: {
        id: 'ws-geom-1',
        title: 'repo · main',
        leadBot: 'Codex',
        teamName: 'repo',
        agentType: 'codex',
        status: 'developing',
        round: 1,
        source: 'orca-workspace',
        createdAt: 100,
        updatedAt: 200
      },
      discussions: [{ id: 'd1', ts: 150, role: 'codex', author: 'Codex', phase: 'discuss', content: 'Working' }],
      consensus: null,
      workLedger: [],
      delivery: { repoName: 'repo', repoPath: '/tmp/repo', branch: 'main', updatedAt: 200 },
      gitSummary: null
    }
    const wsModel = buildSwimlaneModel(wsDemand, null, 'zh')
    const wsLayout = computeSwimlaneLayout(wsModel, wsDemand.brief.status)
    assert.equal(wsLayout.mode, 'workspace-3col')
    assert.equal(wsLayout.columns.length, 3)
    assert.equal(wsLayout.nodes.length, 3)
    assert.equal(wsLayout.edges.length, 2)
    assertLayoutInvariants(wsLayout, 'workspace-3col')
  })

  it('groups Quest Log into Needs You -> Active -> Cleared/Tavern, computes 6-segment XP bars, and manages Cleared group collapse state', () => {
    const mkDemand = (
      id: string,
      status: DemandSnapshot['brief']['status'],
      extra?: Partial<DemandSnapshot['brief']>
    ): DemandSnapshot => ({
      brief: {
        id,
        title: `Quest ${id}`,
        leadBot: 'Captain CTO',
        status,
        round: 1,
        createdAt: 100,
        updatedAt: 200,
        ...extra
      },
      discussions: [],
      consensus: null,
      workLedger: [],
      delivery: null,
      gitSummary: null
    })

    const dNeeds = mkDemand('q-boss', 'needs_you', { title: 'UI 风格拍板', teamName: 'Core Engineering Squad' })
    const dDev = mkDemand('q-dev', 'developing', { title: '画布插件二开', teamName: 'Core Engineering Squad' })
    const dTest = mkDemand('q-qa', 'testing', { title: '回归验收测试', leadBot: 'QA' })
    const dDone = mkDemand('q-done', 'delivered', { title: 'Upgrade quant-lab V4.1', leadBot: 'Quant Lead', teamName: '量化交易策略' })
    const dIdle = mkDemand('q-ws', 'delivered', { title: 'nebula-docs', source: 'orca-workspace', agentType: 'claude', leadBot: 'Claude' })

    const sections = groupDemandsForDashboard([dDone, dDev, dIdle, dNeeds, dTest])
    assert.deepEqual(
      sections.map((s) => s.key),
      ['needs_you', 'active', 'idle_delivered']
    )
    assert.deepEqual(sections[0].items.map((d) => d.brief.id), ['q-boss'])
    assert.deepEqual(sections[1].items.map((d) => d.brief.id), ['q-dev', 'q-qa'])
    assert.deepEqual(sections[2].items.map((d) => d.brief.id), ['q-done', 'q-ws'])

    // 6-segment XP bar progress & class tags
    const progBoss = computeQuestProgress(dNeeds, 'zh')
    assert.equal(progBoss.segments, 6)
    assert.equal(progBoss.tone, 'gold')
    assert.equal(progBoss.stageLabel, '待拍板')

    const progDev = computeQuestProgress(dDev, 'en')
    assert.equal(progDev.segments, 6)
    assert.equal(progDev.tone, 'blue')
    assert.equal(progDev.stageLabel, 'CODING')
    assert.ok(progDev.filled >= 3 && progDev.filled <= 4)

    const progDone = computeQuestProgress(dDone, 'zh')
    assert.equal(progDone.filled, 6)
    assert.equal(progDone.percent, 100)
    assert.equal(progDone.tone, 'hp')
    assert.equal(deriveQuestClassTag(dDone), 'TRD')

    const progIdle = computeQuestProgress(dIdle, 'en')
    assert.equal(progIdle.filled, 0)
    assert.equal(progIdle.tone, 'idle')
    assert.equal(deriveQuestClassTag(dIdle), 'CLD')

    // Collapsible Delivered & Idle tree state rules
    // 1. Default-expands (avoiding huge blank lower-half screen)
    assert.equal(
      resolveHistoryGroupExpanded(null, {
        statusFilter: 'all',
        query: '',
        needsYouCount: 1,
        activeCount: 2,
        idleDeliveredCount: 17
      }),
      true
    )
    // 2. Auto-expands when user selects Delivered/Idle filter or searches
    assert.equal(
      resolveHistoryGroupExpanded(true, {
        statusFilter: 'delivered',
        query: '',
        needsYouCount: 0,
        activeCount: 0,
        idleDeliveredCount: 17
      }),
      true
    )
    assert.equal(
      resolveHistoryGroupExpanded(true, {
        statusFilter: 'idle',
        query: '',
        needsYouCount: 1,
        activeCount: 1,
        idleDeliveredCount: 17
      }),
      true
    )
    assert.equal(
      resolveHistoryGroupExpanded(true, {
        statusFilter: 'all',
        query: 'quant-lab',
        needsYouCount: 1,
        activeCount: 1,
        idleDeliveredCount: 17
      }),
      true
    )
    // 3. Explicit user toggle collapses/expands cleanly when viewing all with active items
    assert.equal(
      resolveHistoryGroupExpanded(true, {
        statusFilter: 'all',
        query: '',
        needsYouCount: 1,
        activeCount: 1,
        idleDeliveredCount: 17
      }),
      false
    )
    assert.equal(
      resolveHistoryGroupExpanded(true, {
        statusFilter: 'all',
        query: '',
        needsYouCount: 0,
        activeCount: 0,
        idleDeliveredCount: 17
      }),
      false
    )
    assert.equal(
      resolveHistoryGroupExpanded(false, {
        statusFilter: 'all',
        query: '',
        needsYouCount: 1,
        activeCount: 1,
        idleDeliveredCount: 3
      }),
      true
    )
  })

  it('supports 4-cell HUD counts/filters, prefixed owner dropdown groups, 2-level history tree, IM chat role colors, and SwimlaneGraph zoom/pills', () => {
    const devTeam = createTeamFromTemplate('software-dev', 'Core Engineering Squad', 'team-dev')
    devTeam.leadRole.botName = 'Captain CTO'
    const config: TeamConfig = { version: 2, activeTeamId: 'team-dev', teams: [devTeam] }

    const mk = (
      id: string,
      status: DemandSnapshot['brief']['status'],
      extra?: Partial<DemandSnapshot['brief']>
    ): DemandSnapshot => ({
      brief: {
        id,
        title: `Task ${id}`,
        leadBot: 'Captain CTO',
        status,
        round: 2,
        createdAt: 100,
        updatedAt: 200,
        ...extra
      },
      discussions: [{ id: 'd1', ts: 150, role: 'CTO', author: 'Captain CTO', phase: 'brief', content: 'hi' }],
      consensus: null,
      workLedger: [],
      delivery: null,
      gitSummary: null
    })

    const dNeeds = mk('n1', 'needs_you', { teamId: 'team-dev', teamName: 'Core Engineering Squad', source: 'team', updatedAt: 500 })
    const dActive = mk('a1', 'developing', { teamId: 'team-dev', teamName: 'Core Engineering Squad', source: 'team', updatedAt: 450 })
    const dDone1 = mk('done1', 'delivered', { leadBot: 'Quant Lead', teamName: 'Quant Lead', source: 'orca-bot', updatedAt: 400 })
    const dDone2 = mk('done2', 'delivered', { teamId: 'team-dev', teamName: 'Core Engineering Squad', source: 'team', updatedAt: 350 })
    const dIdle1 = mk('ws1', 'delivered', { leadBot: 'Claude', teamName: 'nebula-docs', source: 'orca-workspace', updatedAt: 300 })
    const dIdle2 = mk('ws2', 'delivered', { leadBot: 'Antigravity', teamName: 'pixel-cli', source: 'orca-workspace', updatedAt: 250 })
    const all = [dNeeds, dActive, dDone1, dDone2, dIdle1, dIdle2]

    // 1. 4-cell HUD accurately separates Delivered (2) from Idle workspaces (2)
    assert.deepEqual(computeHudCounts(all), {
      needsYou: 1,
      active: 1,
      delivered: 2,
      idle: 2,
      total: 6
    })
    assert.deepEqual(
      filterDemands(all, config, { statusFilter: 'delivered', teamFilter: 'all', query: '' }).map((d) => d.brief.id),
      ['done1', 'done2']
    )
    assert.deepEqual(
      filterDemands(all, config, { statusFilter: 'idle', teamFilter: 'all', query: '' }).map((d) => d.brief.id),
      ['ws1', 'ws2']
    )

    // 2. Owner filter groups carry consistent [团队] / [Bot] / [项目] prefixes (ZH & EN)
    const zhGroups = buildOwnerFilterGroups(all, config, 'zh')
    assert.deepEqual(zhGroups.map((g) => g.kind), ['team', 'bot', 'project'])
    assert.equal(zhGroups[0].options[0].label, '[团队] Core Engineering Squad')
    assert.ok(zhGroups[1].options.some((o) => o.label === '[Bot] Quant Lead'))
    assert.ok(zhGroups[2].options.some((o) => o.label === '[项目] nebula-docs'))

    const enGroups = buildOwnerFilterGroups(all, config, 'en')
    assert.equal(enGroups[0].options[0].label, '[Team] Core Engineering Squad')
    assert.ok(enGroups[2].options.some((o) => o.label === '[Project] nebula-docs'))

    // Prefixed filter keys match accurately
    assert.deepEqual(
      filterDemands(all, config, { statusFilter: 'all', teamFilter: 'project:nebula-docs', query: '' }).map((d) => d.brief.id),
      ['ws1']
    )
    assert.deepEqual(
      filterDemands(all, config, { statusFilter: 'all', teamFilter: 'bot:Quant Lead', query: '' }).map((d) => d.brief.id),
      ['done1']
    )
    assert.deepEqual(
      filterDemands(all, config, { statusFilter: 'all', teamFilter: 'team:team-dev', query: '' }).map((d) => d.brief.id),
      ['n1', 'a1', 'done2']
    )

    // 3. 2-level History Ownership Tree groups by owner sorted by newest item
    const tree = buildHistoryOwnershipTree([dDone1, dDone2, dIdle1, dIdle2], config, 'zh')
    assert.equal(tree.length, 4)
    assert.equal(tree[0].prefix, '[Bot]')
    assert.equal(tree[0].ownerName, 'Quant Lead')
    assert.equal(tree[1].prefix, '[团队]')
    assert.equal(tree[1].ownerName, 'Core Engineering Squad')
    assert.equal(tree[2].prefix, '[项目]')
    assert.equal(tree[2].ownerName, 'nebula-docs')

    // 4. IM Chat owner detection & deterministic role colors
    assert.equal(isOwnerChatMessage({ role: 'owner', author: '你' }), true)
    assert.equal(isOwnerChatMessage({ role: 'Owner', author: 'You' }), true)
    assert.equal(isOwnerChatMessage({ role: 'CTO', author: 'Captain CTO' }), false)
    assert.equal(resolveRoleColorToken('Captain CTO', 'CTO'), 'gold')
    assert.equal(resolveRoleColorToken('Dev', '研发'), 'blue')
    assert.equal(resolveRoleColorToken('QA', '测试'), 'emerald')
    assert.equal(resolveRoleColorToken('产品', 'PM'), 'violet')
    assert.equal(resolveRoleColorToken('CustomRoleX'), resolveRoleColorToken('CustomRoleX'))
    assert.equal(deriveChatAvatarTag('你', true, 'zh'), '你')
    assert.equal(deriveChatAvatarTag('You', true, 'en'), 'ME')
    assert.equal(deriveChatAvatarTag('Captain CTO', false, 'zh'), 'CTO')

    // 5. SwimlaneGraph zoom scale & crisp non-truncated midpoint edge pills
    assert.equal(computeSwimlaneScale('100', 760, 1056), 1)
    assert.equal(computeSwimlaneScale('75', 760, 1056), 0.75)
    const fitScale = computeSwimlaneScale('fit', 760, 1056)
    assert.ok(fitScale >= 0.65 && fitScale <= 0.72, `fitScale should shrink 1056px stage cleanly into 760px viewport (got ${fitScale})`)

    const model = buildSwimlaneModel(dNeeds, config, 'zh')
    assert.equal(compactEdgePillLabel('chat', dNeeds, model, 'zh'), 'R2·1')
    assert.equal(compactEdgePillLabel('diff', dNeeds, model, 'zh'), 'Diff')
  })

  it('tracks frontend Needs You submitted-version lock and auto-prunes once status or version advances', () => {
    let locked = recordSubmittedNeedsYou({}, {
      demandId: 'item-9',
      version: 75,
      submittedAt: 1000,
      summary: 'Approve plan',
      deliveredToBot: 'Captain CTO'
    })

    // Same version & still needs_you -> locked!
    const stillLocked = isNeedsYouVersionLocked(locked, { id: 'item-9', status: 'needs_you', itemVersion: 75 })
    assert.equal(stillLocked?.version, 75)
    assert.equal(stillLocked?.deliveredToBot, 'Captain CTO')

    // Version bumped to 76 (new question) -> unlocked!
    assert.equal(isNeedsYouVersionLocked(locked, { id: 'item-9', status: 'needs_you', itemVersion: 76 }), null)

    // Status moved to developing -> unlocked!
    assert.equal(isNeedsYouVersionLocked(locked, { id: 'item-9', status: 'developing', itemVersion: 75 }), null)

    // pruneSyncedNeedsYou keeps pending v75 entry and removes synced entries
    const dStillNeeds: DemandSnapshot = {
      brief: { id: 'item-9', title: 'Item 9', leadBot: 'Captain CTO', status: 'needs_you', round: 1, itemVersion: 75, createdAt: 1, updatedAt: 1 },
      discussions: [],
      consensus: null,
      workLedger: [],
      delivery: null,
      gitSummary: null
    }
    const kept = pruneSyncedNeedsYou(locked, [dStillNeeds])
    assert.equal(kept, locked)

    const dSynced: DemandSnapshot = {
      ...dStillNeeds,
      brief: { ...dStillNeeds.brief, status: 'developing', itemVersion: 76 }
    }
    locked = pruneSyncedNeedsYou(locked, [dSynced])
    assert.deepEqual(locked, {})
  })

  it('highlights only participating squad roles in swimlane, attaches executor carrier, and avoids duplicated role prefixes', () => {
    assert.equal(humanizeActorLabel('产品', '产品 · Antigravity Worker', 'zh'), '产品 · Antigravity Worker')
    assert.equal(humanizeActorLabel('研发', '研发 · DevBot', 'zh'), '研发 · DevBot')

    const config: TeamConfig = {
      version: 2,
      activeTeamId: 'team-hanglv',
      teams: [
        {
          id: 'team-hanglv',
          name: '航旅agent',
          scenario: 'custom',
          description: '航旅小队',
          leadRole: { name: '团队总控', botName: 'Agent项目负责人', responsibility: '总控' },
          roles: [
            {
              id: 'role-pm',
              name: '产品',
              responsibility: '产品流程',
              order: 1,
              bindingMode: 'virtual-worker',
              boundBotName: null,
              repos: [{ workspaceName: 'hanglv-agent', workspacePath: '/repo/hanglv', repoName: 'nhl-agent-ser', repoPath: '/repo/hanglv/nhl-agent-ser', isGit: true }]
            },
            { id: 'role-dev', name: '研发', responsibility: '研发架构', order: 2, bindingMode: 'virtual-worker', boundBotName: null, repos: [] },
            { id: 'role-qa', name: '测试', responsibility: '测试验证', order: 3, bindingMode: 'virtual-worker', boundBotName: null, repos: [] }
          ]
        }
      ]
    }

    const demand: DemandSnapshot = {
      brief: {
        id: 'item-13',
        title: '多航司混合接入产品与架构设计',
        leadBot: 'Agent项目负责人',
        teamId: 'team-hanglv',
        teamName: '航旅agent',
        status: 'delivered',
        round: 1,
        source: 'orca-bot',
        createdAt: 1000,
        updatedAt: 2000
      },
      discussions: [],
      consensus: null,
      workLedger: [
        { id: 'w1', ts: 1500, role: '产品', step: '已完成', summary: '产品调研完成：多航司混合接入方案报告', tag: 'Antigravity Worker' },
        { id: 'w2', ts: 1600, role: '研发 · Antigravity Worker', step: '已完成', summary: '架构调研：多航司异构聚合架构设计', tag: 'Antigravity Worker' }
      ],
      delivery: null,
      gitSummary: null
    }

    const model = buildSwimlaneModel(demand, config, 'zh')
    const pmNode = model.roleNodes.find((n) => n.title === '产品')!
    const devNode = model.roleNodes.find((n) => n.title === '研发')!
    const qaNode = model.roleNodes.find((n) => n.title === '测试')!

    assert.equal(pmNode.accent, 'spruce')
    assert.ok(pmNode.kicker.includes('Antigravity Worker'))
    assert.ok(pmNode.summary.includes('产品调研完成'))
    assert.equal(devNode.accent, 'spruce')
    assert.ok(devNode.summary.includes('架构调研'))
    assert.ok(devNode.repoChips.some((c) => c.name === 'nhl-agent-ser'), 'empty-repo role must inherit squad repo chips')
    assert.equal(qaNode.accent, 'neutral', 'non-participating role must remain neutral even when demand is delivered')

    const layout = computeSwimlaneLayout(model, 'delivered')
    const qaEdges = layout.edges.filter((e) => e.sourceId === qaNode.id || e.targetId === qaNode.id)
    const pmEdges = layout.edges.filter((e) => e.sourceId === pmNode.id || e.targetId === pmNode.id)
    assert.ok(qaEdges.length === 2 && qaEdges.every((e) => e.inactive === true))
    assert.ok(pmEdges.length === 2 && pmEdges.every((e) => !e.inactive))
  })
})
