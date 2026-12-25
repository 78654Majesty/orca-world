import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, it } from 'node:test'
import type { DemandBrief, DiscussionEntry } from '../src/shared/team-contract.ts'
import { extractCliErrorMessage, type ExecRunner } from '../src/worker/team/exec-limiter.ts'
import { SafeActionGate } from '../src/worker/team/safe-action-gate.ts'
import { TeamConfigMgr } from '../src/worker/team/team-config.ts'

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'safe-gate-test-'))
  try {
    await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

describe('SafeActionGate', () => {
  it('supports dry-run preview without mutating disk or invoking CLI, then creates & dispatches demand', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      await configMgr.saveConfig({
        version: 1,
        mode: 'single-bot-virtual',
        leadBot: 'Captain CTO',
        roles: [{ id: 'cto', name: 'CTO', kind: 'cto', boundBotName: 'Captain CTO', repos: [] }]
      })

      const cliCalls: string[][] = []
      const fakeExec: ExecRunner = async (_file, args) => {
        cliCalls.push([...args])
        return { exitCode: 0, stdout: 'Sent message msg_123', stderr: '' }
      }

      const teamCtlPath = resolve('bin/team-ctl.mjs')
      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        teamCtlPath
      })

      // Dry run: zero writes, zero CLI calls
      const preview = await gate.createDemand({
        title: 'Build Login Page',
        description: 'Implement OAuth PKCE',
        targetRepos: ['web-app'],
        dryRun: true
      })
      assert.equal(preview.dryRun, true)
      assert.equal(cliCalls.length, 0)
      assert.equal(preview.commandPreview[0], '/usr/local/bin/orca')
      assert.ok(preview.commandPreview.includes('--to'))
      assert.ok(preview.commandPreview.includes('bot:Captain CTO'))
      assert.ok(preview.commandPreview.includes('--type'))
      assert.ok(preview.commandPreview.includes('handoff'))
      assert.ok(preview.commandPreview.includes('--json'))
      await assert.rejects(() => stat(preview.dir), 'dryRun must not create demand directory')

      // Real create: writes brief.json + lead-instruction.md + triggers `orca orchestration send`
      const created = await gate.createDemand({
        title: 'Build Login Page',
        description: 'Implement OAuth PKCE',
        targetRepos: ['web-app'],
        dryRun: false
      })
      assert.equal(created.dryRun, false)
      assert.equal(created.dispatchResult?.ok, true)
      assert.equal(cliCalls.length, 1)
      assert.deepEqual(cliCalls[0], [
        'orchestration',
        'send',
        '--from',
        'owner',
        '--to',
        'bot:Captain CTO',
        '--type',
        'handoff',
        '--chat',
        'new',
        '--subject',
        '[Team] Build Login Page',
        '--body-file',
        created.instructionFile,
        '--json'
      ])

      const brief = JSON.parse(await readFile(join(created.dir, 'brief.json'), 'utf8')) as DemandBrief
      assert.equal(brief.title, 'Build Login Page')
      assert.equal(brief.status, 'discussing')
      assert.equal(brief.round, 1)

      const instruction = await readFile(created.instructionFile, 'utf8')
      assert.ok(instruction.includes(teamCtlPath), 'instruction file must point to absolute bin/team-ctl.mjs path')
      assert.ok(instruction.includes('Captain CTO'), 'instruction file must include current team.json roster')
    })
  })

  it('enforces optimistic-lock version check in respondNeedsYou, delivers via sanctioned orchestration send, and surfaces clean CLI errors', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const calls: string[][] = []
      let remoteVersion = 65
      let failSend = false

      const fakeExec: ExecRunner = async (_file, args) => {
        calls.push([...args])
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'show') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                item: {
                  uid: 'uid-item-9',
                  number: 9,
                  version: remoteVersion,
                  owner: { botId: 'b1', name: 'Captain CTO' }
                }
              }
            })
          }
        }
        if (args[0] === 'orchestration' && args[1] === 'send') {
          if (failSend) {
            return {
              exitCode: 1,
              stderr: '',
              stdout: JSON.stringify({
                ok: false,
                error: {
                  code: 'invalid_argument',
                  message: 'Only a bot writes items, from one of its own chats.'
                }
              }),
              error: 'Command failed: /Applications/Orca.app/Contents/Resources/bin/orca orchestration send ...'
            }
          }
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, messageId: 'msg_99' }) }
        }
        return { exitCode: 1, stdout: '', stderr: 'unexpected' }
      }

      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        teamCtlPath: resolve('bin/team-ctl.mjs')
      })

      // Dry run preview uses sanctioned `orchestration send --from owner --to bot:<name> --type handoff --item 9`
      const dry = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        leadBot: 'Captain CTO',
        expectedVersion: 65,
        option: '全部确认，按这 8 项一次性派发 Worker 优化',
        dryRun: true
      })
      assert.equal(dry.ok, true)
      assert.equal(dry.dryRun, true)
      assert.equal(calls.length, 0)
      assert.ok(dry.commandPreview?.includes('orchestration'))
      assert.ok(dry.commandPreview?.includes('--from'))
      assert.ok(dry.commandPreview?.includes('owner'))
      assert.ok(dry.commandPreview?.includes('bot:Captain CTO'))

      // Stale version -> conflict, must NOT call `orchestration send`
      const conflict = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 64,
        option: '全部确认，按这 8 项一次性派发 Worker 优化'
      })
      assert.equal(conflict.ok, false)
      assert.equal(conflict.conflict, true)
      assert.equal(conflict.latestVersion, 65)
      assert.equal(calls.length, 1, 'must stop after show when version mismatches')
      assert.deepEqual(calls[0], ['bot', 'item', 'show', '--id', 'uid-item-9', '--json'])

      // Matching version -> calls `show` then sanctioned `orchestration send --from owner --to bot:Captain CTO --type handoff --item 9`
      const ok = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 65,
        option: '全部确认，按这 8 项一次性派发 Worker 优化',
        comment: '按此执行'
      })
      assert.equal(ok.ok, true)
      assert.equal(ok.conflict, undefined)
      assert.equal(ok.deliveredToBot, 'Captain CTO')
      assert.equal(calls.length, 3)
      assert.deepEqual(calls[2].slice(0, 10), [
        'orchestration',
        'send',
        '--from',
        'owner',
        '--to',
        'bot:Captain CTO',
        '--type',
        'handoff',
        '--item',
        '9'
      ])
      const bodyIdx = calls[2].indexOf('--body')
      assert.ok(bodyIdx > 0 && calls[2][bodyIdx + 1].includes('全部确认，按这 8 项一次性派发 Worker 优化'))
      assert.ok(calls[2][bodyIdx + 1].includes('按此执行'))

      // CLI failure on a fresh version surfaces structured JSON error message, NEVER raw `Command failed: /Applications/...`
      remoteVersion = 66
      failSend = true
      const failed = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 66,
        option: '全部确认'
      })
      assert.equal(failed.ok, false)
      assert.equal(failed.message, 'Only a bot writes items, from one of its own chats.')
      assert.equal(failed.message?.includes('Command failed:'), false)

      // Direct unit check on extractCliErrorMessage fallback behavior
      assert.equal(
        extractCliErrorMessage({
          exitCode: 1,
          stdout: '',
          stderr: 'error: runtime_error: Bot is paused.',
          error: 'Command failed: /Applications/Orca.app/Contents/Resources/bin/orca ...'
        }),
        'Bot is paused.'
      )
      assert.equal(
        extractCliErrorMessage(
          {
            exitCode: 1,
            stdout: '',
            stderr: '',
            error: 'Command failed: /Applications/Orca.app/Contents/Resources/bin/orca bot item set 9'
          },
          'Decision delivery failed.'
        ),
        'Decision delivery failed. (exit code 1)'
      )
    })
  })

  it('transitions demand status on rework (bumps round) and accept (delivered), and safely opens files in Orca', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const openedCalls: unknown[] = []
      const fakeHost = {
        has: (m: string) => m === 'editor.open',
        call: async (_m: string, params: unknown) => {
          openedCalls.push(params)
          return { opened: true }
        }
      }

      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: null,
        host: fakeHost as never,
        teamCtlPath: resolve('bin/team-ctl.mjs')
      })

      const created = await gate.createDemand({ title: 'Refactor Auth', dryRun: false })
      const rework = await gate.updateDemandStatus({
        demandId: created.demand.id,
        action: 'rework',
        note: 'Add edge-case tests'
      })
      assert.equal(rework.demand.round, 2)
      assert.equal(rework.demand.status, 'developing')
      assert.equal(rework.entry?.phase, 'decision')

      const accepted = await gate.updateDemandStatus({
        demandId: created.demand.id,
        action: 'accept',
        note: 'Looks great'
      })
      assert.equal(accepted.demand.status, 'delivered')
      assert.equal(accepted.demand.round, 2)

      const lines = (await readFile(join(created.dir, 'discussion.jsonl'), 'utf8')).trimEnd().split('\n')
      assert.equal(lines.length, 2)
      const entries = lines.map((l) => JSON.parse(l) as DiscussionEntry)
      assert.equal(entries[0].phase, 'decision')
      assert.match(entries[0].content, /round 2/)
      assert.equal(entries[1].phase, 'decision')
      assert.match(entries[1].content, /Accepted delivery/)

      const openRes = await gate.openFileInOrca({ workspaceId: 'ws-1', path: '/tmp/repo/a.ts' })
      assert.equal(openRes.opened, true)
      assert.deepEqual(openedCalls[0], { workspaceId: 'ws-1', path: '/tmp/repo/a.ts' })
    })
  })

  it('supports team.offerCreateBot dry-run preview and real execFile invocation without shell', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const calls: string[][] = []
      const fakeExec: ExecRunner = async (_file, args) => {
        calls.push([...args])
        return { exitCode: 0, stdout: JSON.stringify({ ok: true }), stderr: '' }
      }

      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        teamCtlPath: resolve('bin/team-ctl.mjs')
      })

      const preview = await gate.offerCreateBot({
        name: '风控复核员',
        purpose: '核查仓位上限与止损纪律',
        dryRun: true
      })
      assert.equal(preview.ok, true)
      assert.equal(preview.dryRun, true)
      assert.equal(calls.length, 0)
      assert.deepEqual(preview.commandPreview, [
        '/usr/local/bin/orca',
        'bot',
        'create',
        '--offer',
        '--name',
        '风控复核员',
        '--purpose',
        '核查仓位上限与止损纪律',
        '--json'
      ])

      const created = await gate.offerCreateBot({
        name: '风控复核员',
        purpose: '核查仓位上限与止损纪律',
        dryRun: false
      })
      assert.equal(created.ok, true)
      assert.equal(created.dryRun, false)
      assert.equal(calls.length, 1)
      assert.deepEqual(calls[0], preview.commandPreview.slice(1))
    })
  })

  it('writes teamId, teamName, and targetSelections into brief.json and lead-instruction.md', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: null,
        teamCtlPath: resolve('bin/team-ctl.mjs')
      })

      const res = await gate.createDemand({
        title: '航旅接口联调',
        teamId: 'team-software-dev',
        teamName: 'Core Engineering Squad',
        leadBot: 'Captain CTO',
        targetSelections: [
          {
            workspaceName: 'acme-platform',
            workspacePath: '/ws/acme-platform',
            mode: 'partial',
            repos: [{ repoName: 'acme-api', repoPath: '/ws/acme-platform/acme-api', isGit: true }]
          }
        ],
        dryRun: false
      })

      assert.equal(res.demand.teamId, 'team-software-dev')
      assert.equal(res.demand.teamName, 'Core Engineering Squad')
      assert.equal(res.demand.targetSelections?.length, 1)
      const instruction = await readFile(res.instructionFile, 'utf8')
      assert.ok(instruction.includes('acme-platform'))
      assert.ok(instruction.includes('acme-api'))
      assert.ok(instruction.includes('/ws/acme-platform/acme-api'))
    })
  })

  it('auto-dispatches Lead Bot handoff on rework with --type handoff, --item, --subject, and --body-file', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      const cliCalls: string[][] = []
      const fakeExec: ExecRunner = async (_file, args) => {
        cliCalls.push([...args])
        return { exitCode: 0, stdout: JSON.stringify({ ok: true }), stderr: '' }
      }
      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        teamCtlPath: resolve('bin/team-ctl.mjs')
      })

      const created = await gate.createDemand({
        title: 'Checkout Flow',
        leadBot: 'Captain CTO',
        itemNumber: 17,
        dryRun: false
      })
      cliCalls.length = 0

      // Dry-run preview must not invoke CLI or mutate round on disk
      const preview = await gate.updateDemandStatus({
        demandId: created.demand.id,
        action: 'rework',
        note: 'Fix mobile layout overflow',
        dryRun: true
      })
      assert.equal(preview.dryRun, true)
      assert.equal(cliCalls.length, 0)
      assert.ok(preview.commandPreview?.includes('--type'))
      assert.ok(preview.commandPreview?.includes('handoff'))
      assert.ok(preview.commandPreview?.includes('--item'))
      assert.ok(preview.commandPreview?.includes('17'))

      // Real rework: bumps round -> 2, sets status -> developing, writes rework-r2.md, wakes Lead Bot
      const reworked = await gate.updateDemandStatus({
        demandId: created.demand.id,
        action: 'rework',
        note: 'Fix mobile layout overflow'
      })
      assert.equal(reworked.demand.round, 2)
      assert.equal(reworked.demand.status, 'developing')
      assert.equal(reworked.dispatchResult?.ok, true)
      assert.equal(cliCalls.length, 1)
      assert.deepEqual(cliCalls[0], [
        'orchestration',
        'send',
        '--from',
        'owner',
        '--to',
        'bot:Captain CTO',
        '--type',
        'handoff',
        '--item',
        '17',
        '--subject',
        '[Team Rework R2] Checkout Flow',
        '--body-file',
        reworked.instructionFile,
        '--json'
      ])
      const reworkMd = await readFile(reworked.instructionFile!, 'utf8')
      assert.ok(reworkMd.includes('Fix mobile layout overflow'))
    })
  })

  it('deduplicates rapid repeated respondNeedsYou submissions for the same (item, version) within 60s TTL and allows retry after version bump or TTL expiry', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const configMgr = new TeamConfigMgr({ teamHome: home })
      let fakeNow = 1_700_000_000_000
      let remoteVersion = 75
      let sendCount = 0

      const fakeExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'bot' && args[1] === 'item' && args[2] === 'show') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: { item: { uid: 'uid-item-9', number: 9, version: remoteVersion, owner: { name: 'LeadBot' } } }
            })
          }
        }
        if (args[0] === 'orchestration' && args[1] === 'send') {
          sendCount += 1
          return { exitCode: 0, stderr: '', stdout: JSON.stringify({ ok: true, messageId: `msg_${sendCount}` }) }
        }
        return { exitCode: 1, stdout: '', stderr: 'unexpected' }
      }

      const gate = new SafeActionGate({
        teamHome: home,
        configMgr,
        cliPath: '/usr/local/bin/orca',
        exec: fakeExec,
        teamCtlPath: resolve('bin/team-ctl.mjs'),
        now: () => fakeNow
      })

      const first = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 75,
        option: 'Approve & ship'
      })
      assert.equal(first.ok, true)
      assert.equal(first.alreadySubmitted, undefined)
      assert.equal(sendCount, 1)

      // Rapid duplicate clicks within 60s return idempotent alreadySubmitted without sending another handoff
      fakeNow += 3_000
      const second = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 75,
        option: 'Approve & ship'
      })
      assert.equal(second.ok, true)
      assert.equal(second.alreadySubmitted, true)
      assert.equal(sendCount, 1, 'duplicate click must NOT send a second orchestration handoff')

      // New version (v76) is NOT blocked by v75 cache
      remoteVersion = 76
      const nextVer = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 76,
        option: 'Proceed v76'
      })
      assert.equal(nextVer.ok, true)
      assert.equal(nextVer.alreadySubmitted, undefined)
      assert.equal(sendCount, 2)

      // After 60s TTL expires, resubmitting is permitted again
      fakeNow += 61_000
      const afterTtl = await gate.respondNeedsYou({
        itemNumber: 9,
        itemUid: 'uid-item-9',
        expectedVersion: 76,
        option: 'Proceed v76'
      })
      assert.equal(afterTtl.ok, true)
      assert.equal(afterTtl.alreadySubmitted, undefined)
      assert.equal(sendCount, 3)
    })
  })
})
