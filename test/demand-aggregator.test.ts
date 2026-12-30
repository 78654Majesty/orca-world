import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import type { FSWatcher } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  MAX_SNAPSHOT_BYTES,
  type DeliveryLink,
  type GitDeliverySummary,
  type TeamSnapshotPayload
} from '../src/shared/team-contract.ts'
import {
  DemandAggregator,
  extractAttachmentPaths,
  extractLatestPendingQuestion,
  fitSnapshotBudget,
  normalizeQuestion,
  resolveDispatchRoleAttribution,
  sanitizeMarkdownContent
} from '../src/worker/team/demand-aggregator.ts'
import type { ExecRunner } from '../src/worker/team/exec-limiter.ts'
import type { GitVerifier } from '../src/worker/team/git-verifier.ts'
import { TeamConfigMgr } from '../src/worker/team/team-config.ts'

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'demand-agg-test-'))
  try {
    await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

class FakeWatcher extends EventEmitter {
  closed = false
  close(): void {
    this.closed = true
  }
}

function makeFakeGitVerifier(onCall?: (d: DeliveryLink) => void): GitVerifier {
  return {
    async getDeliverySummary(delivery: DeliveryLink): Promise<GitDeliverySummary> {
      onCall?.(delivery)
      return {
        repoName: delivery.repoName,
        repoPath: delivery.repoPath,
        isGit: true,
        branch: delivery.branch,
        headSha: 'abc1234',
        commitSubject: 'feat: wire backend',
        clean: false,
        files: Array.from({ length: 40 }, (_, i) => ({
          path: `src/module-${i}/very-long-file-name-for-budget-testing-${i}.ts`,
          status: 'M' as const,
          additions: 10 + i,
          deletions: 2
        })),
        totalAdditions: 800,
        totalDeletions: 80,
        totalFiles: 40,
        collectedAt: 1000
      }
    }
  } as unknown as GitVerifier
}

describe('DemandAggregator', () => {
  it('shows dismissable demo when empty, merges file demands + native Orca CLI, dedups broadcasts, enforces < 30 KiB, and freezes delivered demands', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })

      const configMgr = new TeamConfigMgr({ teamHome: home })
      await configMgr.saveConfig({
        version: 1,
        mode: 'single-bot-virtual',
        leadBot: 'Captain CTO',
        roles: [{ id: 'cto', name: 'CTO', kind: 'cto', boundBotName: 'Captain CTO', repos: [] }]
      })

      let gitSummaryCalls = 0
      const fakeGit = makeFakeGitVerifier(() => {
        gitSummaryCalls++
      })

      const statusCalls: unknown[] = []
      const fakeHost = {
        has: (m: string) => m === 'statusBar.update',
        call: async (_m: string, params: unknown) => {
          statusCalls.push(params)
          return {}
        }
      } as unknown as { has: (m: string) => boolean; call: (m: string, p: unknown) => Promise<unknown> }

      let cliItems: unknown[] = []
      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: cliItems } }) }
        }
        if (args[0] === 'bot' && args[1] === 'work' && args[2] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                items: [{ id: 'w1', title: 'Backend worker', agent: 'antigravity', state: 'working', dispatchId: 'ctx_1' }]
              }
            })
          }
        }
        if (args[0] === 'orchestration' && args[1] === 'worker-list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: { workers: [{ dispatchId: 'ctx_1', taskId: 'task_1', state: 'ready', liveness: 'live', agent: 'antigravity' }] }
            })
          }
        }
        if (args[0] === 'orchestration' && args[1] === 'inbox') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { messages: [] } }) }
        }
        return { exitCode: 0, stderr: '', stdout: '{}' }
      }

      const broadcasts: TeamSnapshotPayload[] = []
      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: fakeGit,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        host: fakeHost as never,
        broadcast: (_ev, payload) => broadcasts.push(payload),
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      // 1. Empty state -> shows demo demand with stable timestamps so repeated refreshes dedup cleanly
      const demoSnap = await agg.refresh({ broadcastIfChanged: true })
      assert.equal(demoSnap.demands.length, 1)
      assert.equal(demoSnap.demands[0].brief.isDemo, true)
      assert.equal(broadcasts.length, 1)

      const demoSnap2 = await agg.refresh({ broadcastIfChanged: true })
      assert.equal(demoSnap2.hash, demoSnap.hash, 'demo demand hash must stay stable across cycles')
      assert.equal(broadcasts.length, 1, 'identical demo snapshot must not re-broadcast')

      // Dismiss demo -> 0 demands
      agg.dismissDemo()
      const afterDismiss = await agg.refresh({ broadcastIfChanged: true })
      assert.equal(afterDismiss.demands.length, 0)

      // 2. Add a huge active file demand (linked to item #9) + a delivered demand (should freeze git) + a native-only item #10
      const activeDir = join(home, 'demands', 'dem-active')
      await mkdir(activeDir, { recursive: true })
      await writeFile(
        join(activeDir, 'brief.json'),
        JSON.stringify({
          id: 'dem-active',
          title: 'Active Demand',
          leadBot: 'Captain CTO',
          status: 'developing',
          round: 2,
          itemNumber: 9,
          createdAt: 100,
          updatedAt: 200
        })
      )
      // Write > 45 KiB of discussions + work ledger to prove < 30 KiB budget trimming works
      const hugeLines = Array.from({ length: 60 }, (_, i) =>
        JSON.stringify({
          id: `d-${i}`,
          ts: 100 + i,
          role: 'dev',
          author: 'Dev Bot',
          phase: 'discuss',
          content: `Discussion entry ${i}: ` + 'A'.repeat(600)
        })
      ).join('\n')
      await writeFile(join(activeDir, 'discussion.jsonl'), hugeLines + '\n')
      await writeFile(
        join(activeDir, 'delivery.json'),
        JSON.stringify({ repoName: 'api', repoPath: '/tmp/api', branch: 'feat/active', updatedAt: 200 })
      )

      const deliveredDir = join(home, 'demands', 'dem-done')
      await mkdir(deliveredDir, { recursive: true })
      await writeFile(
        join(deliveredDir, 'brief.json'),
        JSON.stringify({
          id: 'dem-done',
          title: 'Delivered Demand',
          leadBot: 'Captain CTO',
          status: 'delivered',
          round: 1,
          createdAt: 50,
          updatedAt: 90
        })
      )
      await writeFile(
        join(deliveredDir, 'delivery.json'),
        JSON.stringify({ repoName: 'web', repoPath: '/tmp/web', branch: 'feat/done', updatedAt: 90 })
      )

      cliItems = [
        {
          number: 9,
          title: 'Active Demand',
          status: 'needs-you',
          version: 7,
          owner: { name: 'Captain CTO' },
          question: { id: 'q1', prompt: 'Approve Phase 1?', options: [{ label: 'Yes' }] },
          links: [{ kind: 'dispatch', ref: 'ctx_1', state: 'working', title: 'Backend' }],
          updatedAt: 250
        },
        {
          number: 10,
          title: 'Native-Only Bot Item',
          status: 'in_progress',
          version: 2,
          owner: { name: 'Captain CTO' },
          links: [],
          updatedAt: 220
        }
      ]

      gitSummaryCalls = 0
      const snap1 = await agg.refresh({ broadcastIfChanged: true })
      const byteSize = Buffer.byteLength(JSON.stringify(snap1), 'utf8')
      assert.ok(byteSize < MAX_SNAPSHOT_BYTES, `Snapshot ${byteSize} bytes must be < ${MAX_SNAPSHOT_BYTES}`)
      assert.equal(snap1.demands.length, 3) // dem-active (merged with #9), item-10 (native), dem-done (delivered)

      const mergedActive = snap1.demands.find((d) => d.brief.id === 'dem-active')!
      assert.equal(mergedActive.brief.source, 'merged')
      assert.equal(mergedActive.brief.status, 'needs_you')
      assert.equal(mergedActive.brief.itemVersion, 7)
      assert.equal(mergedActive.brief.round, 2)
      assert.equal(mergedActive.brief.question?.prompt, 'Approve Phase 1?')

      assert.ok(snap1.demands.some((d) => d.brief.id === 'item-10' && d.brief.source === 'orca-bot'))
      assert.equal(snap1.stats.activeCount, 2)
      assert.equal(snap1.stats.needsYouCount, 1)
      assert.equal(snap1.stats.deliveredCount, 1)
      assert.equal(gitSummaryCalls, 2) // 1 active + 1 delivered (first time)

      // Status bar shows Chinese summary with warning tone when needsYou > 0
      const lastStatus = statusCalls[statusCalls.length - 1] as { text: string; tone: string }
      assert.equal(lastStatus.text, 'OrcaWorld: 2 进行中 · 1 待拍板')
      assert.equal(lastStatus.tone, 'warning')

      // 3. Second refresh with identical data -> content-hash dedup skips broadcast, AND delivered demand stays frozen (only active calls git)
      const countBefore = broadcasts.length
      const snap2 = await agg.refresh({ broadcastIfChanged: true })
      assert.equal(snap2.hash, snap1.hash)
      assert.equal(broadcasts.length, countBefore, 'identical snapshot hash must not re-broadcast')
      assert.equal(gitSummaryCalls, 3, 'delivered demand must be frozen (only 1 new git call for active demand)')

      agg.stop()
    })
  })

  it('auto-shuts down all watchers and poll timers after idleTimeoutMs with zero clients, then restarts cleanly', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const createdWatchers: FakeWatcher[] = []

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        idleTimeoutMs: 40,
        pollIntervalMs: 5000,
        debounceMs: 20,
        watchFactory: () => {
          const w = new FakeWatcher()
          createdWatchers.push(w)
          return w as unknown as FSWatcher
        }
      })

      agg.connectClient('panel-1')
      assert.equal(agg.clientCount, 1)
      assert.equal(agg.isWatching, true)
      assert.equal(agg.isPolling, true)
      const initialWatcherCount = createdWatchers.length
      assert.ok(initialWatcherCount >= 1)

      agg.disconnectClient('panel-1')
      assert.equal(agg.clientCount, 0)

      // Wait past idleTimeoutMs
      await new Promise((r) => setTimeout(r, 90))
      assert.equal(agg.isIdle, true)
      assert.equal(agg.isWatching, false)
      assert.equal(agg.isPolling, false)
      assert.ok(createdWatchers.every((w) => w.closed), 'all fs watchers must be closed on idle shutdown')

      // Reconnecting a new panel restarts watchers cleanly
      agg.connectClient('panel-2')
      assert.equal(agg.isWatching, true)
      assert.ok(createdWatchers.length > initialWatcherCount)

      agg.stop()
    })
  })

  it('triggers a debounced refresh when demands/<id>/discussion.jsonl is created after startup', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(home, { recursive: true })
      // Intentionally do NOT create demands/ before DemandAggregator starts!
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const broadcasts: TeamSnapshotPayload[] = []

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        idleTimeoutMs: 5000,
        pollIntervalMs: 60_000,
        debounceMs: 40,
        broadcast: (_ev, payload) => broadcasts.push(payload)
      })

      agg.connectClient('panel-watch-test')
      await agg.getSnapshot({ forceRefresh: true })
      const initialBroadcasts = broadcasts.length

      // Create demands/<id>/brief.json + discussion.jsonl AFTER startup
      const demDir = join(home, 'demands', 'dem-late-created')
      await mkdir(demDir, { recursive: true })
      await writeFile(
        join(demDir, 'brief.json'),
        JSON.stringify({
          id: 'dem-late-created',
          title: 'Late Created Demand',
          leadBot: 'CTO',
          status: 'discussing',
          round: 1,
          createdAt: 1000,
          updatedAt: 1000
        }),
        'utf8'
      )
      await writeFile(
        join(demDir, 'discussion.jsonl'),
        JSON.stringify({
          id: 'disc-1',
          ts: 1001,
          role: 'cto',
          author: 'CTO',
          phase: 'discuss',
          content: 'Picked up by recursive fs.watch!'
        }) + '\n',
        'utf8'
      )

      // Wait for real fs.watch event + 40ms debounce
      const deadline = Date.now() + 2500
      while (Date.now() < deadline) {
        const latest = broadcasts[broadcasts.length - 1]
        if (
          broadcasts.length > initialBroadcasts &&
          latest?.demands.some((d) => d.brief.id === 'dem-late-created' && d.discussions.length === 1)
        ) {
          break
        }
        await new Promise((r) => setTimeout(r, 40))
      }

      const latest = broadcasts[broadcasts.length - 1]
      assert.ok(broadcasts.length > initialBroadcasts, 'fs.watch must trigger a debounced refresh broadcast')
      const found = latest?.demands.find((d) => d.brief.id === 'dem-late-created')
      assert.ok(found, 'late-created demand must appear in broadcasted snapshot')
      assert.equal(found.discussions.length, 1)
      assert.equal(found.discussions[0].content, 'Picked up by recursive fs.watch!')

      agg.stop()
    })
  })

  it('caps a 50 KiB consensus.json and bulky brief.question strictly under 30 KiB in fitSnapshotBudget', () => {
    const hugeConsensus = {
      targetRepos: Array.from({ length: 40 }, (_, i) => `repo-${i}-with-long-name`),
      tasks: Array.from({ length: 220 }, (_, i) => ({
        id: `task-${i}`,
        title: `Task ${i}: ` + 'X'.repeat(180),
        ownerRole: 'dev',
        status: 'pending'
      })),
      acceptanceCriteria: Array.from({ length: 80 }, (_, i) => `Criterion ${i}: ` + 'Y'.repeat(180)),
      agreedAt: 12345
    }
    assert.ok(Buffer.byteLength(JSON.stringify(hugeConsensus), 'utf8') > 50 * 1024, 'fixture must exceed 50 KiB')

    const payload: TeamSnapshotPayload = {
      demands: [
        {
          brief: {
            id: 'dem-huge-consensus',
            title: 'Huge Consensus Demand',
            leadBot: 'CTO',
            status: 'needs_you',
            round: 1,
            description: 'D'.repeat(4000),
            question: {
              id: 'q-huge',
              prompt: 'Q'.repeat(4000),
              options: Array.from({ length: 20 }, (_, i) => ({
                id: `opt-${i}`,
                label: `Option ${i} ` + 'L'.repeat(120),
                detail: 'M'.repeat(200)
              }))
            },
            createdAt: 100,
            updatedAt: 200
          },
          discussions: [],
          consensus: hugeConsensus,
          workLedger: [],
          delivery: null,
          gitSummary: null
        }
      ],
      activeDemandId: 'dem-huge-consensus',
      stats: { activeCount: 1, needsYouCount: 1, deliveredCount: 0, totalCount: 1 },
      liveWorkers: [],
      hash: '',
      generatedAt: 300
    }

    const fitted = fitSnapshotBudget(payload)
    const size = Buffer.byteLength(JSON.stringify(fitted), 'utf8')
    assert.equal(fitted.truncated, true)
    assert.ok(size < MAX_SNAPSHOT_BYTES, `fitted snapshot ${size} bytes must be strictly < ${MAX_SNAPSHOT_BYTES}`)
  })

  it('merges liveWorkers deterministically regardless of Promise.all completion order', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })
      await configMgr.saveConfig({
        version: 1,
        mode: 'single-bot-virtual',
        leadBot: 'CTO',
        roles: [{ id: 'cto', name: 'CTO', kind: 'cto', boundBotName: 'CTO', repos: [] }]
      })

      // Force `orchestration worker-list` to finish BEFORE `bot work list`
      const raceExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'work') {
          await new Promise((r) => setTimeout(r, 30))
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                items: [{ id: 'w1', title: 'Fix bugs', agent: 'antigravity', state: 'working', dispatchId: 'ctx_race' }]
              }
            })
          }
        }
        if (args[0] === 'orchestration' && args[1] === 'worker-list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                workers: [{ dispatchId: 'ctx_race', taskId: 'task_race', state: 'ready', liveness: 'live', agent: 'antigravity' }]
              }
            })
          }
        }
        return { exitCode: 0, stderr: '', stdout: '{}' }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        cliPath: '/usr/local/bin/orca',
        exec: raceExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })
      assert.equal(snap.liveWorkers.length, 1, 'duplicate dispatchId must merge into a single worker entry')
      assert.equal(snap.liveWorkers[0].dispatchId, 'ctx_race')
      assert.equal(snap.liveWorkers[0].title, 'Fix bugs')
      assert.equal(snap.liveWorkers[0].taskId, 'task_race')
      assert.equal(snap.liveWorkers[0].liveness, 'live')

      agg.stop()
    })
  })

  it('syncs ALL bots (active + historical --all), ingests worktree ps without botHome/duplicates, attributes repos/teams accurately, and loads on-demand getDetail', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })
      // Configure ONLY Captain CTO in Core Engineering Squad; Quant Lead is NOT in any configured team
      await configMgr.saveConfig({
        version: 2,
        activeTeamId: 'team-software-dev',
        teams: [
          {
            id: 'team-software-dev',
            name: 'Core Engineering Squad',
            scenario: 'software-dev',
            description: 'dev',
            leadRole: { name: 'CTO', botName: 'Captain CTO', responsibility: 'lead' },
            roles: []
          }
        ]
      })

      const gitCalls: string[] = []
      const fakeGit = makeFakeGitVerifier((d) => gitCalls.push(d.repoPath))
      const cliCalls: (readonly string[])[] = []

      const fakeExec: ExecRunner = async (_file, args) => {
        cliCalls.push(args)
        if (args[0] === 'bot' && args[1] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: { bots: [{ id: 'b1', name: 'Captain CTO' }, { id: 'b2', name: 'Quant Lead' }] }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          assert.ok(args.includes('--all'), 'bot item list must pass --all to include historical done items')
          const botName = args[args.indexOf('--bot') + 1]
          if (botName === 'Captain CTO') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-cto-9',
                      number: 9,
                      title: 'orca-world 插件二开',
                      status: 'in_progress',
                      version: 12,
                      owner: { name: 'Captain CTO' },
                      links: [{ kind: 'dispatch', ref: 'ctx_abc', state: 'working', agent: 'structworker_123', title: 'Implement v2' }],
                      createdAt: 1000,
                      updatedAt: 5000
                    }
                  ]
                }
              })
            }
          }
          if (botName === 'Quant Lead') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-stock-11',
                      number: 11,
                      title: 'Upgrade quant-lab: multi-factor scoring',
                      status: 'in_progress',
                      version: 5,
                      owner: { name: 'Quant Lead' },
                      links: [],
                      createdAt: 2000,
                      updatedAt: 4500
                    },
                    {
                      uid: 'uid-stock-2',
                      number: 2,
                      title: 'Factor Backtest Evaluation',
                      doneMeans: 'Verify momentum factor signals and metrics',
                      status: 'done',
                      version: 4,
                      owner: { name: 'Quant Lead' },
                      links: [],
                      createdAt: 1000,
                      updatedAt: 3000
                    }
                  ]
                }
              })
            }
          }
        }
        if (args[0] === 'bot' && args[1] === 'work' && args[2] === 'list') {
          const botName = args[args.indexOf('--bot') + 1]
          if (botName === 'Captain CTO') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: { items: [{ id: 'w1', title: 'orca-world 插件二开', agent: 'antigravity', state: 'working', dispatchId: 'ctx_abc', workspace: 'orca-world' }] }
              })
            }
          }
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [] } }) }
        }
        if (args[0] === 'worktree' && args[1] === 'ps') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                worktrees: [
                  // Pure Bot Home wrapper -> MUST be filtered out
                  { workspaceKind: 'folder-workspace', botHome: true, repo: 'Bots', displayName: 'Captain CTO', path: '/workspace/test/.orca/bots/cto', status: 'working', lastActivityAt: 9000, agents: [] },
                  // Already linked to active CTO Item #9 -> MUST be deduplicated
                  { workspaceKind: 'git', worktreeId: 'wt-obw', repo: 'orca-world', displayName: 'orca-world', branch: 'refs/heads/main', path: '/repo/orca-world', status: 'working', lastActivityAt: 5000, agents: [{ agentType: 'antigravity', state: 'working', taskTitle: 'orca-world 插件二开', updatedAt: 5000 }] },
                  // Already linked to active Stock Item #11 via taskTitle -> MUST be deduplicated
                  { workspaceKind: 'git', worktreeId: 'wt-fin-1', repo: 'quant-lab', displayName: 'market-data-agent', branch: '', path: '/repo/quant-lab', status: 'working', lastActivityAt: 4500, agents: [{ agentType: 'antigravity', state: 'working', taskTitle: 'Upgrade quant-lab: multi-factor scoring', updatedAt: 4500 }] },
                  // Independent workspace session -> MUST be ingested as source: 'orca-workspace'
                  { workspaceKind: 'git', worktreeId: 'wt-checkout', repo: 'acme-checkout', displayName: 'feature_checkout-52', branch: 'refs/heads/feature_checkout-52', path: '/repo/acme-checkout', status: 'inactive', lastActivityAt: 4000, agents: [{ agentType: 'codex', state: 'done', prompt: '分析新版架构', lastAssistantMessage: '新版架构方向更清晰', updatedAt: 4000 }] },
                  // Independent non-active recent workspace -> MUST be ingested
                  { workspaceKind: 'git', worktreeId: 'wt-pixel-cli', repo: 'pixel-cli', displayName: 'pixel-cli', branch: '', path: '/repo/pixel-cli', status: 'inactive', lastActivityAt: 3500, agents: [] }
                ]
              }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'show') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                item: { uid: 'uid-stock-2', number: 2, version: 4, owner: { name: 'Quant Lead' }, title: 'Factor Backtest Evaluation', status: 'done' },
                events: [
                  { id: 'e5', kind: 'made', actor: { kind: 'bot', botId: 'b2' }, data: { doneMeans: 'Verify momentum factor signals and metrics' }, at: 1000 },
                  { id: 'e7', kind: 'commented', actor: { kind: 'bot', botId: 'b2' }, data: { text: '现价盈亏比 0.57，不追。' }, at: 2500 },
                  { id: 'e8', kind: 'status', actor: { kind: 'bot', botId: 'b2' }, data: { from: 'in_progress', to: 'done' }, at: 3000 }
                ]
              }
            })
          }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: fakeGit,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })

      // Expect 5 unique items sorted by priority: active bot items (item-9, item-11) before inactive workspaces/delivered
      assert.equal(snap.demands.length, 5)
      assert.equal(snap.demands[0].brief.id, 'item-9', 'most recent active bot item must appear first')
      assert.equal(snap.demands[1].brief.id, 'item-11', 'second active bot item must appear next')
      assert.equal(snap.demands.some((d) => d.brief.teamName === 'Bots'), false, 'botHome must be filtered out')

      const ctoItem = snap.demands.find((d) => d.brief.id === 'item-9')!
      assert.equal(ctoItem.brief.teamName, 'Core Engineering Squad', 'CTO bot matches configured Core Engineering Squad team')
      assert.deepEqual(ctoItem.brief.targetRepos, ['orca-world'])
      assert.equal(ctoItem.delivery?.repoPath, '/repo/orca-world')
      assert.equal(ctoItem.workLedger[0]?.role, '执行代理', 'structworker_* must be normalized at backend')

      const stockActive = snap.demands.find((d) => d.brief.id === 'item-11')!
      assert.equal(stockActive.brief.teamName, 'Quant Lead', 'unconfigured bot must NOT be mislabeled as Core Engineering Squad')
      assert.equal(stockActive.brief.teamId, undefined)
      assert.deepEqual(stockActive.brief.targetRepos, ['quant-lab'])
      assert.equal(stockActive.delivery?.repoPath, '/repo/quant-lab')

      const stockHistorical = snap.demands.find((d) => d.brief.id === 'item-2')!
      assert.equal(stockHistorical.brief.status, 'delivered')
      assert.equal(stockHistorical.brief.teamName, 'Quant Lead')

      const checkoutWs = snap.demands.find((d) => d.brief.source === 'orca-workspace' && d.brief.teamName === 'acme-checkout')!
      assert.ok(checkoutWs)
      assert.equal(checkoutWs.brief.title, 'acme-checkout · feature_checkout-52')
      assert.equal(checkoutWs.brief.leadBot, 'Codex')
      assert.equal(checkoutWs.delivery?.branch, 'feature_checkout-52')
      assert.equal(checkoutWs.gitSummary, null, 'delivered native workspace must NOT poll git in background')

      // Trusted worktree paths recorded (excluding botHome)
      const trustedPaths = agg.getKnownWorkspacePaths()
      assert.ok(trustedPaths.includes('/repo/acme-checkout'))
      assert.equal(trustedPaths.some((p) => p.includes('.orca/bots')), false)

      // On-demand detail fetch for historical Quant Lead item #2
      const detail1 = await agg.getDetail('item-2')
      assert.equal(detail1.detailLoaded, true)
      assert.equal(detail1.cached, false)
      assert.ok(detail1.demand.discussions.some((e) => e.content.includes('现价盈亏比 0.57')))
      assert.ok(detail1.demand.discussions.every((e) => e.author === 'Quant Lead'))
      assert.ok(detail1.demand.workLedger.some((w) => w.summary.includes('执行中 → 已完成')))

      // Second call within 15s hits cache
      const detail2 = await agg.getDetail('item-2')
      assert.equal(detail2.cached, true)

      // On-demand detail fetch for inactive workspace runs gitVerifier on demand
      const beforeGitCount = gitCalls.length
      const wsDetail = await agg.getDetail(checkoutWs.brief.id)
      assert.ok(wsDetail.demand.gitSummary, 'getDetail must fetch real gitSummary on demand for linked workspace')
      assert.equal(gitCalls.length, beforeGitCount + 1)

      agg.stop()
    })
  })

  it('caps pushed snapshot cleanly at newest 25 items and stays strictly under 30 KiB with 32 demands', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })

      const manyItems = Array.from({ length: 32 }, (_, i) => ({
        uid: `uid-many-${i}`,
        number: i + 1,
        title: `Historical Stock & Engineering Item #${i + 1} with descriptive title`,
        description: 'Detailed item description '.repeat(12),
        status: i < 2 ? 'in_progress' : 'done',
        version: 3,
        owner: { name: i % 2 === 0 ? 'Quant Lead' : 'Captain CTO' },
        links: [],
        createdAt: 1000 + i * 10,
        updatedAt: 2000 + i * 10
      }))

      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'list') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { bots: [{ name: 'Quant Lead' }] } }) }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: manyItems } }) }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [], worktrees: [], workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })
      const bytes = Buffer.byteLength(JSON.stringify(snap), 'utf8')
      assert.equal(snap.demands.length, 25, 'pushed snapshot must cap at newest 25 demands')
      assert.equal(snap.stats.totalCount, 32, 'stats.totalCount reflects all 32 synced demands')
      assert.ok(bytes < MAX_SNAPSHOT_BYTES, `32-demand snapshot (${bytes} bytes) must be strictly < ${MAX_SNAPSHOT_BYTES}`)

      agg.stop()
    })
  })

  it('keeps items from two different bots that share the same item number (#1) completely distinct without overwriting', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })

      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: { bots: [{ name: 'Captain CTO' }, { name: 'Quant Lead' }] }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          const botName = args[args.indexOf('--bot') + 1]
          if (botName === 'Captain CTO') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-cto-1',
                      number: 1,
                      title: 'CTO Item One',
                      status: 'in_progress',
                      version: 2,
                      owner: { name: 'Captain CTO' },
                      links: [],
                      createdAt: 1000,
                      updatedAt: 3000
                    }
                  ]
                }
              })
            }
          }
          if (botName === 'Quant Lead') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-stock-1',
                      number: 1,
                      title: 'Stock Bot Item One',
                      status: 'done',
                      version: 5,
                      owner: { name: 'Quant Lead' },
                      links: [],
                      createdAt: 1000,
                      updatedAt: 2000
                    }
                  ]
                }
              })
            }
          }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [], worktrees: [], workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })
      assert.equal(snap.demands.length, 2, 'two bots both having #1 must produce 2 distinct demands')
      const ctoOne = snap.demands.find((d) => d.brief.leadBot === 'Captain CTO')
      const stockOne = snap.demands.find((d) => d.brief.leadBot === 'Quant Lead')
      assert.ok(ctoOne && stockOne)
      assert.equal(ctoOne.brief.title, 'CTO Item One')
      assert.equal(ctoOne.brief.status, 'developing')
      assert.equal(stockOne.brief.title, 'Stock Bot Item One')
      assert.equal(stockOne.brief.status, 'delivered')
      assert.notEqual(ctoOne.brief.id, stockOne.brief.id)

      agg.stop()
    })
  })

  it('follows bot item show nextCursor pagination and extracts real Needs You question & options from data.ask.questions', async () => {
    // 1. Direct unit check on Orca `ask` envelope parsing
    const parsedAsk = normalizeQuestion({
      context: '已整理 3+5 共 8 项优化',
      questions: [
        {
          prompt: '确认群聊为「本人靠右、AI 角色靠左按角色高亮」，并将以上 3+5 共 8 项打包进本轮一次性优化？',
          options: [
            { label: '全部确认，按这 8 项（3 项你提的 + 5 项巡检补充）一次性派发 Worker 优化' },
            { label: '先只修我提的 3 项，额外 5 项先不动' },
            { label: '还要调整具体规则（我在聊天里说明）' }
          ],
          recommended: 0
        }
      ]
    })
    assert.ok(parsedAsk)
    assert.equal(parsedAsk.prompt, '确认群聊为「本人靠右、AI 角色靠左按角色高亮」，并将以上 3+5 共 8 项打包进本轮一次性优化？')
    assert.equal(parsedAsk.recommended, 0)
    assert.deepEqual(
      parsedAsk.options?.map((o) => o.label),
      [
        '全部确认，按这 8 项（3 项你提的 + 5 项巡检补充）一次性派发 Worker 优化',
        '先只修我提的 3 项，额外 5 项先不动',
        '还要调整具体规则（我在聊天里说明）'
      ]
    )

    // 2. extractLatestPendingQuestion ignores answered asks and extracts the latest unanswered ask
    const pendingFromEvents = extractLatestPendingQuestion(
      { number: 9, status: 'needs_you', question: null },
      [
        {
          id: 'e124',
          kind: 'commented',
          data: {
            ask: {
              questions: [{ prompt: '旧问题？', options: [{ label: '旧选项 A' }] }]
            }
          },
          at: 100
        },
        {
          id: 'e126',
          kind: 'commented',
          data: { text: '旧选项 A', answers: 'e124' },
          at: 110
        },
        {
          id: 'e135',
          kind: 'commented',
          data: {
            ask: {
              questions: [
                {
                  prompt: '确认群聊为「本人靠右、AI 角色靠左按角色高亮」，并将以上 3+5 共 8 项打包进本轮一次性优化？',
                  options: [
                    { label: '全部确认，按这 8 项（3 项你提的 + 5 项巡检补充）一次性派发 Worker 优化' },
                    { label: '先只修我提的 3 项，额外 5 项先不动' },
                    { label: '还要调整具体规则（我在聊天里说明）' }
                  ]
                }
              ]
            }
          },
          at: 200
        }
      ]
    )
    assert.equal(pendingFromEvents?.id, 'e135')
    assert.equal(pendingFromEvents?.options?.length, 3)

    // 3. End-to-end DemandAggregator refresh + getDetail follows nextCursor (--after e121) and populates real options
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const showCalls: string[][] = []

      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'list') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { bots: [{ id: 'b1', name: 'Captain CTO' }] } }) }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                items: [
                  {
                    uid: 'uid-item-9',
                    number: 9,
                    title: 'orca-world 可视化指挥画布插件二开',
                    status: 'needs_you',
                    version: 65,
                    owner: { name: 'Captain CTO' },
                    question: null,
                    links: [],
                    createdAt: 1000,
                    updatedAt: 5000
                  }
                ]
              }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'show') {
          showCalls.push([...args])
          const afterIdx = args.indexOf('--after')
          const cursor = afterIdx >= 0 ? args[afterIdx + 1] : undefined
          if (!cursor) {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  item: { uid: 'uid-item-9', number: 9, status: 'needs_you', version: 65, owner: { name: 'Captain CTO' }, question: null },
                  events: [{ id: 'e121', kind: 'status', data: { from: 'waiting', to: 'in_progress' }, at: 4000 }],
                  nextCursor: 'e121'
                }
              })
            }
          }
          if (cursor === 'e121') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  item: { uid: 'uid-item-9', number: 9, status: 'needs_you', version: 65, owner: { name: 'Captain CTO' }, question: null },
                  events: [
                    {
                      id: 'e135',
                      kind: 'commented',
                      actor: { kind: 'bot', name: 'Captain CTO' },
                      data: {
                        text: '确认群聊方案',
                        ask: {
                          questions: [
                            {
                              prompt: '确认群聊为「本人靠右、AI 角色靠左按角色高亮」，并将以上 3+5 共 8 项打包进本轮一次性优化？',
                              options: [
                                { label: '全部确认，按这 8 项（3 项你提的 + 5 项巡检补充）一次性派发 Worker 优化' },
                                { label: '先只修我提的 3 项，额外 5 项先不动' },
                                { label: '还要调整具体规则（我在聊天里说明）' }
                              ]
                            }
                          ]
                        }
                      },
                      at: 5000
                    }
                  ]
                }
              })
            }
          }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [], worktrees: [], workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })
      assert.equal(snap.demands.length, 1)
      assert.equal(snap.demands[0].brief.question?.prompt, '确认群聊为「本人靠右、AI 角色靠左按角色高亮」，并将以上 3+5 共 8 项打包进本轮一次性优化？')
      assert.equal(snap.demands[0].brief.question?.options?.length, 3)
      assert.equal(snap.demands[0].brief.question?.options?.[0].label, '全部确认，按这 8 项（3 项你提的 + 5 项巡检补充）一次性派发 Worker 优化')
      assert.ok(showCalls.some((c) => c.includes('--after') && c.includes('e121')), 'must follow nextCursor pagination')

      const detail = await agg.getDetail(snap.demands[0].brief.id)
      assert.equal(detail.demand.brief.question?.options?.length, 3)
      assert.equal(detail.demand.brief.itemVersion, 65)

      agg.stop()
    })
  })

  it('ingests direct Orca Bot chats via `orca bot chats`, enriches live botHome state, and dedups against active linked items', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'demands'), { recursive: true })
      const configMgr = new TeamConfigMgr({ teamHome: home })

      const gitCalls: string[] = []
      const fakeGit = makeFakeGitVerifier((d) => gitCalls.push(d.repoPath))

      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: { bots: [{ id: 'b-stock', name: 'Quant Trader' }, { id: 'b-cto', name: 'Captain CTO' }] }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          const botName = args[args.indexOf('--bot') + 1]
          if (botName === 'Quant Trader') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-q-11',
                      number: 11,
                      title: 'Historical done item from Home chat',
                      status: 'done',
                      version: 4,
                      owner: { name: 'Quant Trader' },
                      chat: { id: 'chat-home-q', kind: 'home', title: 'Home' },
                      createdAt: 1000,
                      updatedAt: 2000
                    }
                  ]
                }
              })
            }
          }
          if (botName === 'Captain CTO') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  items: [
                    {
                      uid: 'uid-cto-12',
                      number: 12,
                      title: 'Active CTO task',
                      status: 'in_progress',
                      version: 2,
                      owner: { name: 'Captain CTO' },
                      chat: { id: 'chat-home-cto', kind: 'home', title: 'Home' },
                      createdAt: 5000,
                      updatedAt: 9000
                    }
                  ]
                }
              })
            }
          }
        }
        if (args[0] === 'bot' && args[1] === 'chats') {
          const botName = args[args.indexOf('--bot') + 1]
          if (botName === 'Quant Trader') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  bot: 'Quant Trader',
                  chats: [
                    {
                      id: 'chat-home-q',
                      title: 'Home',
                      lastActivityAt: 10_000,
                      lastAsked: 'Check broker QMT threshold',
                      lastSaid: 'Verified QMT support and threshold details.',
                      lastTurn: { state: 'settled', at: 10_000, outcome: 'success' },
                      home: true,
                      closed: false
                    },
                    {
                      id: 'chat-topic-q',
                      title: 'Swing Strategy Upgrade',
                      lastActivityAt: 8_000,
                      lastAsked: 'Review pullback plan',
                      lastSaid: 'Updated stop-loss and sizing rules.',
                      lastTurn: { state: 'running', at: 8_000 },
                      home: false,
                      closed: false
                    },
                    {
                      id: 'chat-closed-q',
                      title: 'Closed Chat',
                      lastActivityAt: 7_000,
                      lastAsked: 'Old',
                      lastSaid: 'Done',
                      home: false,
                      closed: true
                    },
                    {
                      id: 'chat-empty-q',
                      title: 'Empty Chat',
                      lastActivityAt: 6_000,
                      lastAsked: '',
                      lastSaid: '',
                      home: false,
                      closed: false
                    }
                  ]
                }
              })
            }
          }
          if (botName === 'Captain CTO') {
            return {
              exitCode: 0,
              stderr: '',
              stdout: JSON.stringify({
                ok: true,
                result: {
                  bot: 'Captain CTO',
                  chats: [
                    {
                      id: 'chat-home-cto',
                      title: 'Home',
                      lastActivityAt: 9_005,
                      lastAsked: 'Continue active task',
                      lastSaid: 'Working on task #12',
                      lastTurn: { state: 'settled', at: 9_005 },
                      home: true,
                      closed: false
                    }
                  ]
                }
              })
            }
          }
        }
        if (args[0] === 'worktree' && args[1] === 'ps') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                worktrees: [
                  {
                    workspaceKind: 'folder-workspace',
                    bot: 'Quant Trader',
                    botHome: true,
                    worktreeId: 'folder:bot-quant',
                    repo: 'Bots',
                    displayName: 'Quant Trader',
                    path: '/Users/test/.orca/bots/quant',
                    status: 'working',
                    lastActivityAt: 10_000,
                    agents: [
                      {
                        orcaSessionId: 'chat-home-q',
                        state: 'done',
                        agentType: 'antigravity',
                        prompt: 'Check broker QMT threshold',
                        lastAssistantMessage: 'Verified QMT support and threshold details.',
                        stateStartedAt: 9_900,
                        updatedAt: 10_000
                      },
                      {
                        orcaSessionId: 'chat-topic-q',
                        state: 'working',
                        agentType: 'antigravity',
                        prompt: 'Review pullback plan',
                        lastAssistantMessage: 'Updated stop-loss and sizing rules.',
                        stateStartedAt: 7_900,
                        updatedAt: 8_000
                      }
                    ]
                  }
                ]
              }
            })
          }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [], workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: fakeGit,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      const snap = await agg.refresh({ broadcastIfChanged: false })

      // Expected 4 demands: active CTO item #12, active Quant topic chat, delivered Quant home chat, historical Quant item #11
      // (closed chat, empty chat, and CTO home chat driving active item #12 are skipped)
      assert.equal(snap.demands.length, 4)

      const homeChat = snap.demands.find((d) => d.brief.title === 'Quant Trader · Check broker QMT threshold')
      assert.ok(homeChat, 'direct Bot Home chat newer than historical done item must be ingested')
      assert.equal(homeChat.brief.source, 'orca-bot')
      assert.equal(homeChat.brief.leadBot, 'Quant Trader')
      assert.equal(homeChat.brief.teamName, 'Quant Trader')
      assert.equal(homeChat.brief.status, 'delivered')
      assert.equal(homeChat.brief.worktreeId, 'folder:bot-quant')
      assert.equal(homeChat.delivery, null)
      assert.equal(homeChat.discussions.length, 2)
      assert.equal(homeChat.discussions[0].author, '你')
      assert.equal(homeChat.discussions[1].author, 'Quant Trader')

      const topicChat = snap.demands.find((d) => d.brief.title === 'Swing Strategy Upgrade')
      assert.ok(topicChat, 'non-home direct Bot chat must be ingested')
      assert.equal(topicChat.brief.status, 'developing', 'live working botHome agent must elevate chat status to developing')

      assert.equal(
        snap.demands.some((d) => d.brief.title.includes('Continue active task')),
        false,
        'chat currently driving an active Bot Item must be deduplicated'
      )
      assert.equal(gitCalls.length, 0, 'bot direct chats must never invoke gitVerifier on ~/.orca/bots')

      const detail = await agg.getDetail(homeChat.brief.id)
      assert.equal(detail.detailLoaded, true)
      assert.equal(detail.demand.discussions.length, 2)

      agg.stop()
    })
  })

  it('attributes dispatched workers to real squad roles + execution carrier instead of collapsing to Antigravity', () => {
    const team = {
      id: 'team-hanglv',
      name: '航旅agent',
      scenario: 'custom' as const,
      description: '航旅多角色团队',
      leadRole: { name: '团队总控', botName: 'Agent项目负责人', responsibility: '总控' },
      roles: [
        { id: 'role-1dev', name: '产品', responsibility: '产品方案', order: 1, bindingMode: 'virtual-worker' as const, boundBotName: null, repos: [] },
        { id: 'role-2n10', name: '研发', responsibility: '系统架构与开发', order: 2, bindingMode: 'virtual-worker' as const, boundBotName: null, repos: [] },
        { id: 'role-qa', name: '测试', responsibility: '测试验收', order: 3, bindingMode: 'existing-bot' as const, boundBotName: 'QABot', repos: [] },
        { id: 'role-sec', name: '安全', responsibility: 'AI安全防注入', order: 4, bindingMode: 'virtual-worker' as const, boundBotName: null, repos: [] }
      ]
    }

    // 1. Direct role name in title ("产品调研：...")
    const pm = resolveDispatchRoleAttribution(
      { agent: 'antigravity', title: '产品调研：东航文档与三端多航司交互设计' },
      team
    )
    assert.equal(pm.role, '产品')
    assert.equal(pm.author, '产品 · Antigravity Worker')
    assert.equal(pm.executorTag, 'Antigravity Worker')

    // 2. Semantic role fallback ("架构调研：..." -> squad role "研发")
    const dev = resolveDispatchRoleAttribution(
      { agent: 'antigravity', title: '架构调研：nhl-agent-ser与多航司异构聚合架构设计' },
      team
    )
    assert.equal(dev.role, '研发')
    assert.equal(dev.author, '研发 · Antigravity Worker')

    // 3. Explicit [Role] prefix + existing-bot carrier
    const qa = resolveDispatchRoleAttribution(
      { agent: 'codex', title: '[测试] 回归验证多航司接口' },
      team
    )
    assert.equal(qa.role, '测试')
    assert.equal(qa.author, '测试 · QABot')
    assert.equal(qa.executorTag, 'QABot')

    // 4. Standalone [Role] prefix without team config
    const custom = resolveDispatchRoleAttribution(
      { agent: 'claude', title: '[风控] 极端行情仓位核查' },
      null
    )
    assert.equal(custom.role, '风控')
    assert.equal(custom.author, '风控 · Claude Worker')
  })

  it('preserves full Markdown, extracts @"..." attachments, recognizes [Owner] quotes, and merges local owner item notes', async () => {
    const rawMd =
      '## 最终定稿方案\n\n- **架构**：并行双轨\n- `Session` 映射层\n\n@"/Users/test/hanglv-multi-airline-design.md"\n'
    const sanitized = sanitizeMarkdownContent(rawMd)
    assert.ok(sanitized.includes('## 最终定稿方案'))
    assert.ok(sanitized.includes('\n- **架构**：并行双轨'))
    const parsed = extractAttachmentPaths(sanitized)
    assert.deepEqual(parsed.attachments, ['/Users/test/hanglv-multi-airline-design.md'])
    assert.equal(parsed.text.includes('@"'), false)
    assert.ok(parsed.text.includes('## 最终定稿方案'))

    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(join(home, 'item-notes'), { recursive: true })
      await writeFile(
        join(home, 'item-notes', 'uid-item-99.jsonl'),
        JSON.stringify({
          id: 'owner-note-1',
          ts: 1500,
          role: 'owner',
          author: '你',
          phase: 'decision',
          content: 'Selected option: 确认双轨并行',
          botName: 'Agent项目负责人'
        }) + '\n',
        'utf8'
      )

      const configMgr = new TeamConfigMgr({ teamHome: home })
      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'list') {
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { bots: [{ id: 'b1', name: 'Agent项目负责人' }] } }) }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'list') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                items: [
                  {
                    uid: 'uid-item-99',
                    number: 99,
                    title: '多航司架构定稿',
                    status: 'in_progress',
                    version: 3,
                    owner: { name: 'Agent项目负责人' },
                    chat: { id: 'chat-home-99', kind: 'home', title: 'Home' },
                    links: [],
                    createdAt: 1000,
                    updatedAt: 2000
                  }
                ]
              }
            })
          }
        }
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'show') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                item: {
                  uid: 'uid-item-99',
                  number: 99,
                  title: '多航司架构定稿',
                  status: 'in_progress',
                  version: 3,
                  owner: { name: 'Agent项目负责人' },
                  chat: { id: 'chat-home-99', kind: 'home', title: 'Home' }
                },
                events: [
                  {
                    id: 'e1',
                    kind: 'commented',
                    actor: { kind: 'bot', botId: 'b1', chatId: 'chat-home-99' },
                    data: { text: '[Owner] 东航 /chat 是独立 Agent，应该并行调用' },
                    at: 1200
                  },
                  {
                    id: 'e2',
                    kind: 'commented',
                    actor: { kind: 'bot', botId: 'b1', chatId: 'chat-home-99' },
                    data: { text: rawMd },
                    at: 1800
                  }
                ]
              }
            })
          }
        }
        return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, result: { items: [], worktrees: [], workers: [], messages: [] } }) }
      }

      const agg = new DemandAggregator({
        teamHome: home,
        configMgr,
        gitVerifier: makeFakeGitVerifier(),
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        watchFactory: () => new FakeWatcher() as unknown as FSWatcher
      })

      await agg.refresh({ broadcastIfChanged: false })
      const det = await agg.getDetail('item-99')
      const ownerQuote = det.demand.discussions.find((d) => d.content.includes('东航 /chat 是独立 Agent'))
      assert.ok(ownerQuote)
      assert.equal(ownerQuote.role, 'owner')
      assert.equal(ownerQuote.author, '你')
      assert.equal(ownerQuote.chatId, 'chat-home-99')

      const localNote = det.demand.discussions.find((d) => d.id === 'owner-note-1')
      assert.ok(localNote && localNote.role === 'owner')

      const finalPlan = det.demand.discussions.find((d) => d.content.includes('## 最终定稿方案'))
      assert.ok(finalPlan)
      assert.deepEqual(finalPlan.attachments, ['/Users/test/hanglv-multi-airline-design.md'])
      assert.equal(finalPlan.chatId, 'chat-home-99')

      agg.stop()
    })
  })
})
