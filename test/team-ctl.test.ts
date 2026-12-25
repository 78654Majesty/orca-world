import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'
import type {
  DemandBrief,
  DemandConsensus,
  DeliveryLink,
  DiscussionEntry,
  TeamConfig,
  WorkLedgerEntry
} from '../src/shared/team-contract.ts'

const execFileAsync = promisify(execFile)
const CLI_PATH = resolve('bin/team-ctl.mjs')

async function withTempHome(fn: (home: string) => Promise<void>): Promise<void> {
  const home = await mkdtemp(join(tmpdir(), 'orca-team-ctl-test-'))
  try {
    await fn(home)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
}

async function runCli(home: string, args: string[]): Promise<{ stdout: string; stderr: string; code: number }> {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [CLI_PATH, ...args], {
      env: { ...process.env, ORCA_TEAM_HOME: home }
    })
    return { stdout, stderr, code: 0 }
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; code?: number }
    return {
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
      code: typeof err.code === 'number' ? err.code : 1
    }
  }
}

describe('team-ctl CLI', () => {
  it('roster returns default empty v2 schema when team.json is absent, and reads existing team.json', async () => {
    await withTempHome(async (home) => {
      const empty = await runCli(home, ['roster'])
      assert.equal(empty.code, 0)
      const parsed = JSON.parse(empty.stdout) as TeamConfig
      assert.deepEqual(parsed, { version: 2, activeTeamId: '', teams: [] })

      const custom: TeamConfig = {
        version: 2,
        activeTeamId: 'team-stock',
        teams: [
          {
            id: 'team-stock',
            name: '量化交易策略',
            scenario: 'stock-trading',
            description: '策略复盘团队',
            leadRole: { name: '操盘总监', botName: 'Quant Lead', responsibility: '决策拍板' },
            roles: [
              {
                id: 'market-data',
                name: '盘面数据员',
                responsibility: '盘面分析',
                order: 1,
                bindingMode: 'virtual-worker',
                boundBotName: null,
                repos: []
              }
            ]
          }
        ]
      }
      await writeFile(join(home, 'team.json'), JSON.stringify(custom, null, 2), 'utf8')

      const loaded = await runCli(home, ['roster'])
      assert.equal(loaded.code, 0)
      assert.deepEqual(JSON.parse(loaded.stdout), custom)
    })
  })

  it('executes full demand lifecycle: create -> discuss -> consensus -> work -> delivery with JSONL integrity', async () => {
    await withTempHome(async (home) => {
      // 1. demand create (with --team and --team-name)
      const created = await runCli(home, [
        'demand', 'create',
        '--title', 'Add OAuth Login',
        '--lead', 'lead-bot',
        '--team', 'team-stock',
        '--team-name', '量化交易策略',
        '--item', '42'
      ])
      assert.equal(created.code, 0, created.stderr)
      const createRes = JSON.parse(created.stdout) as { ok: boolean; demandId: string; dir: string }
      assert.equal(createRes.ok, true)
      assert.ok(createRes.demandId.startsWith('dem-'))
      assert.equal(createRes.dir, join(home, 'demands', createRes.demandId))

      const brief = JSON.parse(await readFile(join(createRes.dir, 'brief.json'), 'utf8')) as DemandBrief
      assert.equal(brief.id, createRes.demandId)
      assert.equal(brief.title, 'Add OAuth Login')
      assert.equal(brief.leadBot, 'lead-bot')
      assert.equal(brief.teamId, 'team-stock')
      assert.equal(brief.teamName, '量化交易策略')
      assert.equal(brief.status, 'discussing')
      assert.equal(brief.round, 1)
      assert.equal(brief.itemNumber, 42)
      assert.equal(typeof brief.createdAt, 'number')

      // 2. discuss (multiple appends including embedded newlines and phases)
      const d1 = await runCli(home, [
        'discuss',
        '--demand', createRes.demandId,
        '--role', 'cto',
        '--author', 'CTO Bot',
        '--phase', 'brief',
        '--text', 'Initial scope:\nSupport PKCE flow.'
      ])
      assert.equal(d1.code, 0, d1.stderr)

      const d2 = await runCli(home, [
        'discuss',
        '--demand', createRes.demandId,
        '--role', 'qa',
        '--author', 'QA Bot',
        '--phase', 'challenge',
        '--text', 'What about token refresh race conditions?'
      ])
      assert.equal(d2.code, 0, d2.stderr)

      const d3 = await runCli(home, [
        'discuss',
        '--demand', createRes.demandId,
        '--role', 'dev',
        '--author', 'Dev Bot',
        '--text', 'Default phase discuss with single-flight refresh lock.'
      ])
      assert.equal(d3.code, 0, d3.stderr)

      const discussionRaw = await readFile(join(createRes.dir, 'discussion.jsonl'), 'utf8')
      const discussionLines = discussionRaw.trimEnd().split('\n')
      assert.equal(discussionLines.length, 3, 'each discuss entry must occupy exactly one JSONL line')
      const entries = discussionLines.map((line) => JSON.parse(line) as DiscussionEntry)
      assert.equal(entries[0].phase, 'brief')
      assert.equal(entries[0].content, 'Initial scope:\nSupport PKCE flow.')
      assert.equal(entries[1].phase, 'challenge')
      assert.equal(entries[1].role, 'qa')
      assert.equal(entries[2].phase, 'discuss')
      assert.equal(entries[2].author, 'Dev Bot')

      // 3. consensus (supports arbitrary/Unicode role names too)
      const cons = await runCli(home, [
        'consensus',
        '--demand', createRes.demandId,
        '--repos', 'auth-service,web-app',
        '--tasks', 'dev:Implement PKCE endpoint|风控复核员:Write refresh concurrency tests',
        '--criteria', 'PKCE flow passes|Zero token race failures'
      ])
      assert.equal(cons.code, 0, cons.stderr)
      const consensus = JSON.parse(await readFile(join(createRes.dir, 'consensus.json'), 'utf8')) as DemandConsensus
      assert.deepEqual(consensus.targetRepos, ['auth-service', 'web-app'])
      assert.equal(consensus.tasks.length, 2)
      assert.deepEqual(consensus.tasks[0], { id: 'task-1', title: 'Implement PKCE endpoint', ownerRole: 'dev', status: 'pending' })
      assert.deepEqual(consensus.tasks[1], { id: 'task-2', title: 'Write refresh concurrency tests', ownerRole: '风控复核员', status: 'pending' })
      assert.deepEqual(consensus.acceptanceCriteria, ['PKCE flow passes', 'Zero token race failures'])
      assert.equal(typeof consensus.agreedAt, 'number')

      // 4. work (multiple appends with optional fields)
      const w1 = await runCli(home, [
        'work',
        '--demand', createRes.demandId,
        '--role', 'dev',
        '--step', 'implement',
        '--summary', 'Added PKCE verifier',
        '--command', 'npm test',
        '--exit-code', '0',
        '--tag', 'unit-tests'
      ])
      assert.equal(w1.code, 0, w1.stderr)

      const w2 = await runCli(home, [
        'work',
        '--demand', createRes.demandId,
        '--role', 'qa',
        '--step', 'verify',
        '--summary', 'Stress test failed once before lock fix',
        '--exit-code', '1'
      ])
      assert.equal(w2.code, 0, w2.stderr)

      const ledgerRaw = await readFile(join(createRes.dir, 'work-ledger.jsonl'), 'utf8')
      const ledgerLines = ledgerRaw.trimEnd().split('\n')
      assert.equal(ledgerLines.length, 2)
      const ledger = ledgerLines.map((line) => JSON.parse(line) as WorkLedgerEntry)
      assert.equal(ledger[0].command, 'npm test')
      assert.equal(ledger[0].exitCode, 0)
      assert.equal(ledger[0].tag, 'unit-tests')
      assert.equal(ledger[1].exitCode, 1)
      assert.equal(ledger[1].command, undefined)

      // 5. delivery
      const del = await runCli(home, [
        'delivery',
        '--demand', createRes.demandId,
        '--repo-name', 'auth-service',
        '--repo-path', '/tmp/repos/auth-service',
        '--branch', 'feat/oauth-pkce',
        '--worktree', '/tmp/wt/oauth-pkce',
        '--base', 'main',
        '--test-summary', '24 passed, 0 failed',
        '--test-passed', 'true'
      ])
      assert.equal(del.code, 0, del.stderr)
      const delivery = JSON.parse(await readFile(join(createRes.dir, 'delivery.json'), 'utf8')) as DeliveryLink
      assert.equal(delivery.repoName, 'auth-service')
      assert.equal(delivery.repoPath, '/tmp/repos/auth-service')
      assert.equal(delivery.branch, 'feat/oauth-pkce')
      assert.equal(delivery.worktreePath, '/tmp/wt/oauth-pkce')
      assert.equal(delivery.baseBranch, 'main')
      assert.equal(delivery.testSummary, '24 passed, 0 failed')
      assert.equal(delivery.testPassed, true)
      assert.equal(typeof delivery.updatedAt, 'number')
    })
  })

  it('rejects invalid inputs, path traversal, unknown flags, and nonexistent demands', async () => {
    await withTempHome(async (home) => {
      // Path traversal in demand id
      const traversal = await runCli(home, [
        'discuss',
        '--demand', '../escape',
        '--role', 'dev',
        '--author', 'A',
        '--text', 'hello'
      ])
      assert.notEqual(traversal.code, 0)
      assert.equal(JSON.parse(traversal.stderr).ok, false)

      // Nonexistent demand
      const missingDemand = await runCli(home, [
        'work',
        '--demand', 'dem-does-not-exist',
        '--role', 'dev',
        '--step', 'build',
        '--summary', 'nope'
      ])
      assert.notEqual(missingDemand.code, 0)
      assert.match(JSON.parse(missingDemand.stderr).error, /does not exist/)

      // Create valid demand to test field validation
      const created = await runCli(home, ['demand', 'create', '--title', 'Test', '--lead', 'bot'])
      const { demandId } = JSON.parse(created.stdout) as { demandId: string }

      // Invalid phase
      const badPhase = await runCli(home, [
        'discuss', '--demand', demandId, '--role', 'dev', '--author', 'A', '--text', 'hi', '--phase', 'invalid'
      ])
      assert.notEqual(badPhase.code, 0)

      // Invalid --exit-code
      const badExit = await runCli(home, [
        'work', '--demand', demandId, '--role', 'dev', '--step', 'test', '--summary', 'x', '--exit-code', 'abc'
      ])
      assert.notEqual(badExit.code, 0)

      // Invalid --test-passed
      const badPassed = await runCli(home, [
        'delivery', '--demand', demandId, '--repo-name', 'r', '--repo-path', '/p', '--branch', 'b', '--test-passed', 'yes'
      ])
      assert.notEqual(badPassed.code, 0)

      // Unknown option
      const unknownFlag = await runCli(home, ['demand', 'create', '--title', 'T', '--lead', 'b', '--bogus', '1'])
      assert.notEqual(unknownFlag.code, 0)
    })
  })
})
