import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  createTeamFromTemplate,
  type TeamConfigV1,
  type TeamWorkspaceConfig
} from '../src/shared/team-contract.ts'
import { TeamConfigMgr } from '../src/worker/team/team-config.ts'
import type { ExecRunner } from '../src/worker/team/exec-limiter.ts'

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'team-config-test-'))
  try {
    await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

describe('TeamConfigMgr', () => {
  it('returns starter v2 workspace config when absent, and supports multi-team CRUD with dynamic roles', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const mgr = new TeamConfigMgr({ teamHome: home })

      const initial = await mgr.loadConfig()
      assert.equal(initial.exists, false)
      assert.equal(initial.config.version, 2)
      assert.equal(initial.config.teams.length, 1)
      assert.equal(initial.config.teams[0].scenario, 'software-dev')
      assert.deepEqual(
        initial.config.teams[0].roles.map((r) => r.name),
        ['开发', '测试']
      )

      const devTeam = createTeamFromTemplate('software-dev', 'Core Engineering Squad', 'team-dev')
      devTeam.leadRole.botName = 'Captain CTO'
      devTeam.roles[0].repos = [
        {
          workspaceName: 'acme-platform',
          workspacePath: '/tmp/acme-platform',
          repoName: 'acme-api',
          repoPath: '/tmp/acme-platform/acme-api',
          isGit: true,
          testCmd: 'mvn test'
        }
      ]

      const stockTeam = createTeamFromTemplate('stock-trading', '量化交易策略', 'team-stock')
      stockTeam.leadRole.botName = 'Quant Lead'
      stockTeam.roles[0].bindingMode = 'existing-bot'
      stockTeam.roles[0].boundBotName = 'Quant Lead'

      const updated: TeamWorkspaceConfig = {
        version: 2,
        activeTeamId: 'team-stock',
        teams: [devTeam, stockTeam]
      }

      const saved = await mgr.saveConfig(updated)
      assert.equal(saved.config.version, 2)
      assert.equal(saved.config.activeTeamId, 'team-stock')
      assert.equal(saved.config.teams.length, 2)
      assert.ok(saved.savedAt > 0)

      const reloaded = await mgr.loadConfig()
      assert.equal(reloaded.exists, true)
      assert.equal(reloaded.config.version, 2)
      assert.equal(reloaded.config.teams[1].leadRole.botName, 'Quant Lead')
      assert.deepEqual(
        reloaded.config.teams[1].roles.map((r) => r.name),
        ['盘面数据员', '策略回测员', '风控复核员']
      )

      const raw = await readFile(join(home, 'team.json'), 'utf8')
      assert.equal(JSON.parse(raw).version, 2)
    })
  })

  it('auto-migrates legacy v1 team.json losslessly into v2 TeamWorkspaceConfig', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(home, { recursive: true })
      const legacyV1: TeamConfigV1 = {
        version: 1,
        mode: 'multi-bot',
        leadBot: 'Captain CTO',
        roles: [
          {
            id: 'cto',
            name: 'CTO',
            kind: 'cto',
            boundBotName: 'Captain CTO',
            repos: [
              {
                workspaceName: 'acme-platform',
                workspacePath: '/tmp/acme-platform',
                repoName: 'acme-api',
                repoPath: '/tmp/acme-platform/acme-api',
                isGit: true,
                testCmd: 'mvn test'
              }
            ]
          },
          { id: 'dev', name: 'Dev', kind: 'dev', boundBotName: 'dev-bot', repos: [] },
          { id: 'qa', name: 'QA', kind: 'qa', boundBotName: null, repos: [] }
        ]
      }
      await writeFile(join(home, 'team.json'), JSON.stringify(legacyV1, null, 2), 'utf8')

      const mgr = new TeamConfigMgr({ teamHome: home })
      const loaded = await mgr.loadConfig()
      assert.equal(loaded.exists, true)
      assert.equal(loaded.migrated, true)
      assert.equal(loaded.config.version, 2)
      assert.equal(loaded.config.teams.length, 1)

      const team = loaded.config.teams[0]
      assert.equal(team.leadRole.botName, 'Captain CTO')
      // CTO role carried repos -> preserved losslessly alongside dev and qa
      assert.equal(team.roles.length, 3)
      assert.equal(team.roles[0].repos[0].repoName, 'acme-api')
      assert.equal(team.roles[0].repos[0].testCmd, 'mvn test')
      assert.equal(team.roles[1].bindingMode, 'existing-bot')
      assert.equal(team.roles[1].boundBotName, 'dev-bot')
      assert.equal(team.roles[2].bindingMode, 'virtual-worker')
    })
  })

  it('discovers 2-level child git repos, standalone git repos, non-git folders, and bots', async () => {
    await withTempDir(async (dir) => {
      const multiWs = join(dir, 'acme-platform')
      await mkdir(join(multiWs, 'acme-api', '.git'), { recursive: true })
      await mkdir(join(multiWs, 'acme-web', '.git'), { recursive: true })
      await mkdir(join(multiWs, 'node_modules', 'fake-pkg', '.git'), { recursive: true })
      await mkdir(join(multiWs, 'docs'), { recursive: true })

      const plainWs = join(dir, 'notes-folder')
      await mkdir(plainWs, { recursive: true })
      await writeFile(join(plainWs, 'readme.md'), '# notes\n', 'utf8')

      const directWs = join(dir, 'single-repo')
      await mkdir(directWs, { recursive: true })
      await writeFile(join(directWs, '.git'), 'gitdir: /tmp/somewhere\n', 'utf8')

      const calls: string[][] = []
      const fakeExec: ExecRunner = async (_file, args) => {
        calls.push([...args])
        if (args[0] === 'repo') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                repos: [
                  { id: 'r1', path: multiWs, displayName: 'acme-platform', kind: 'folder' },
                  { id: 'r2', path: plainWs, displayName: 'notes-folder', kind: 'folder' },
                  { id: 'r3', path: directWs, displayName: 'single-repo', kind: 'git' }
                ]
              }
            })
          }
        }
        if (args[0] === 'bot') {
          return {
            exitCode: 0,
            stderr: '',
            stdout: JSON.stringify({
              ok: true,
              result: {
                bots: [{ id: 'b1', name: 'Captain CTO', agent: 'antigravity', specialty: '统筹' }]
              }
            })
          }
        }
        return { exitCode: 1, stdout: '', stderr: 'unexpected' }
      }

      const mgr = new TeamConfigMgr({ teamHome: join(dir, 'home'), cliPath: '/usr/local/bin/orca', exec: fakeExec })
      const scanned = await mgr.scanRepos()

      assert.equal(calls.length, 2)
      assert.equal(scanned.bots.length, 1)
      assert.equal(scanned.bots[0].name, 'Captain CTO')

      assert.equal(scanned.groups.length, 3)

      const platform = scanned.groups.find((g) => g.workspaceName === 'acme-platform')!
      assert.equal(platform.kind, 'folder')
      assert.equal(platform.isGit, true)
      assert.deepEqual(
        platform.repos.map((r) => r.repoName),
        ['acme-api', 'acme-web']
      )
      assert.ok(platform.repos.every((r) => r.isGit === true))

      const notes = scanned.groups.find((g) => g.workspaceName === 'notes-folder')!
      assert.equal(notes.kind, 'folder')
      assert.equal(notes.isGit, false)
      assert.equal(notes.repos.length, 1)
      assert.equal(notes.repos[0].isGit, false)

      const single = scanned.groups.find((g) => g.workspaceName === 'single-repo')!
      assert.equal(single.kind, 'repo')
      assert.equal(single.isGit, true)
      assert.equal(single.repos.length, 1)
      assert.equal(single.repos[0].repoPath, directWs)
    })
  })
})
