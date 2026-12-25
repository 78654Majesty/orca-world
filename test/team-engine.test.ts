import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { request } from 'node:http'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'
import { newToken } from '../src/worker/dashboard/auth.ts'
import { DashboardServer } from '../src/worker/dashboard/server.ts'
import { toStrictJson } from '../src/shared/strict-json.ts'
import { TeamEngine } from '../src/worker/team/index.ts'

const execFileAsync = promisify(execFile)

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'team-engine-test-'))
  try {
    await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

async function initGitRepo(repoDir: string, fileName = 'index.ts', content = 'export const x = 1\n'): Promise<void> {
  await mkdir(repoDir, { recursive: true })
  await execFileAsync('git', ['init', '-b', 'main'], { cwd: repoDir })
  await execFileAsync('git', ['config', 'user.email', 'test@example.com'], { cwd: repoDir })
  await execFileAsync('git', ['config', 'user.name', 'Test Bot'], { cwd: repoDir })
  await writeFile(join(repoDir, fileName), content, 'utf8')
  await execFileAsync('git', ['add', '.'], { cwd: repoDir })
  await execFileAsync('git', ['commit', '-m', 'init'], { cwd: repoDir })
}

function makeFakeOrca(workspacePaths: string[] = []) {
  return {
    log: () => undefined,
    host: {
      has: (method: string) => method === 'workspace.list',
      call: async (method: string) => {
        if (method === 'workspace.list') {
          return { workspaces: workspacePaths.map((path, i) => ({ id: `ws-${i}`, path })) }
        }
        return {}
      }
    }
  }
}

describe('TeamEngine security & client lifecycle regressions', () => {
  it('enforces repoPath allowlist in git.readFileDiff and rejects out-of-allowlist dirs with repo_not_allowed', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const allowedWs = join(dir, 'allowed-workspace')
      const childRepo = join(allowedWs, 'sub-service')
      const outsideDir = join(dir, 'outside-secrets')

      await initGitRepo(childRepo, 'app.ts', 'export const a = 1\n')
      await writeFile(join(childRepo, 'app.ts'), 'export const a = 2\n', 'utf8')
      await mkdir(outsideDir, { recursive: true })
      await writeFile(join(outsideDir, 'id_rsa'), 'PRIVATE KEY DO NOT LEAK\n', 'utf8')

      const engine = new TeamEngine({
        orca: makeFakeOrca() as never,
        cliPath: null,
        teamHome: home
      })
      await engine.configMgr.saveConfig({
        version: 1,
        mode: 'single-bot-virtual',
        leadBot: 'CTO',
        roles: [
          {
            id: 'dev',
            name: 'Dev',
            kind: 'dev',
            repos: [
              {
                workspaceName: 'allowed-workspace',
                workspacePath: allowedWs,
                repoName: 'sub-service',
                repoPath: childRepo,
                isGit: true
              }
            ]
          }
        ]
      })

      try {
        // Out-of-allowlist directory with clean relative filePath -> MUST be rejected with repo_not_allowed
        const blocked = await engine.handleRpc('git.readFileDiff', {
          repoPath: outsideDir,
          filePath: 'id_rsa'
        })
        assert.equal(blocked.ok, false)
        if (!blocked.ok) {
          assert.equal(blocked.error.code, 'repo_not_allowed')
        }

        // Missing/unresolvable repoPath -> MUST be rejected with repo_not_allowed
        const missing = await engine.handleRpc('git.readFileDiff', {
          repoPath: join(dir, 'does-not-exist'),
          filePath: 'a.ts'
        })
        assert.equal(missing.ok, false)
        if (!missing.ok) {
          assert.equal(missing.error.code, 'repo_not_allowed')
        }

        // Allowlisted repo -> succeeds
        const allowedRes = await engine.handleRpc('git.readFileDiff', {
          repoPath: childRepo,
          filePath: 'app.ts'
        })
        assert.equal(allowedRes.ok, true)
        if (allowedRes.ok) {
          assert.match(allowedRes.result.diff, /\+export const a = 2/)
        }
      } finally {
        engine.stop()
      }
    })
  })

  it('ignores caller-supplied req.roots in team.scanRepos so untrusted dirs cannot bypass git.readFileDiff allowlist', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const trustedWs = join(dir, 'trusted-ws')
      const untrustedDir = join(dir, 'untrusted-ssh')

      await initGitRepo(trustedWs, 'ok.ts', 'export const ok = 1\n')
      await mkdir(untrustedDir, { recursive: true })
      await writeFile(join(untrustedDir, 'id_ed25519'), 'SUPER SECRET KEY\n', 'utf8')

      const engine = new TeamEngine({
        orca: makeFakeOrca([trustedWs]) as never,
        cliPath: null,
        teamHome: home
      })

      try {
        // Attempt 2-step allowlist bypass: call team.scanRepos with untrustedDir in roots
        const scanRes = await engine.handleRpc('team.scanRepos', { roots: [untrustedDir] })
        assert.equal(scanRes.ok, true)
        if (scanRes.ok) {
          const scannedPaths = scanRes.result.repos.map((r) => r.repoPath)
          assert.equal(
            scannedPaths.some((p) => p.includes('untrusted-ssh')),
            false,
            'untrusted caller-supplied roots must never be scanned or returned'
          )
        }

        // Subsequent git.readFileDiff against untrustedDir MUST still be rejected with repo_not_allowed
        const diffRes = await engine.handleRpc('git.readFileDiff', {
          repoPath: untrustedDir,
          filePath: 'id_ed25519'
        })
        assert.equal(diffRes.ok, false)
        if (!diffRes.ok) {
          assert.equal(diffRes.error.code, 'repo_not_allowed')
        }
      } finally {
        engine.stop()
      }
    })
  })

  it('uses one canonical clientId across connect -> snapshot -> disconnect so idle auto-shutdown triggers cleanly', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(home, { recursive: true })
      const engine = new TeamEngine({
        orca: makeFakeOrca() as never,
        cliPath: null,
        teamHome: home,
        idleTimeoutMs: 40
      })

      try {
        // Simulate Orca panel bridge: panelId is canonical even when req.clientId differs
        const panelCtx = { panelId: 'panel-42', clientId: 'panel-42', transport: 'panel' as const }

        const conn = await engine.handleRpc('team.connect', { clientId: 'orca-ui-random' }, panelCtx)
        assert.equal(conn.ok, true)
        assert.equal(engine.aggregator.clientCount, 1)

        const snap = await engine.handleRpc('demands.snapshot', { forceRefresh: true }, panelCtx)
        assert.equal(snap.ok, true)
        assert.equal(engine.aggregator.clientCount, 1, 'demands.snapshot must NOT leak a second clientId')

        const disc = await engine.handleRpc('team.disconnect', { clientId: 'orca-ui-random' }, panelCtx)
        assert.equal(disc.ok, true)
        assert.equal(engine.aggregator.clientCount, 0, 'disconnect must drop clientCount to 0')

        await new Promise((r) => setTimeout(r, 90))
        assert.equal(engine.aggregator.isIdle, true, 'aggregator must enter idle after idleTimeoutMs')
        assert.equal(engine.aggregator.isWatching, false)
        assert.equal(engine.aggregator.isPolling, false)
      } finally {
        engine.stop()
      }
    })
  })

  it('lets DashboardServer SSE own client registration without leaking http-* IDs from POST /api/team/team.connect', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(home, { recursive: true })
      const token = newToken()
      const engine = new TeamEngine({
        orca: makeFakeOrca() as never,
        cliPath: null,
        teamHome: home,
        idleTimeoutMs: 40
      })

      const server = new DashboardServer({
        uiDir: dir,
        token,
        port: 49200 + Math.floor(Math.random() * 500),
        allowControls: () => true,
        snapshot: () => ({ state: {} as never, events: [] }),
        subscribe: () => () => undefined,
        command: async () => ({ ok: true as const, result: null }),
        teamRpc: (method, input, ctx) => engine.handleRpc(method, input, ctx),
        onTeamClientConnect: (id) => engine.connectClient(id),
        onTeamClientDisconnect: (id) => engine.disconnectClient(id),
        log: () => undefined
      })

      await server.start()
      const port = Number(new URL(server.url!).port)

      try {
        // Open SSE stream
        const sseReq = request({
          host: '127.0.0.1',
          port,
          path: '/api/events',
          headers: { Authorization: `Bearer ${token}` }
        })
        await new Promise<void>((resolve, reject) => {
          sseReq.on('response', (res) => {
            res.once('data', () => resolve())
          })
          sseReq.on('error', reject)
          sseReq.end()
        })
        assert.equal(engine.aggregator.clientCount, 1, 'SSE open registers exactly 1 dashboard client')

        // Browser calls POST /api/team/team.connect and /api/team/demands.snapshot
        const postTeam = async (method: string, body: unknown) => {
          const res = await fetch(`http://127.0.0.1:${port}/api/team/${method}`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          })
          assert.equal(res.status, 200)
          return res.json()
        }
        await postTeam('team.connect', { clientId: 'http-browser-1' })
        await postTeam('demands.snapshot', { forceRefresh: true })
        assert.equal(engine.aggregator.clientCount, 1, 'HTTP team.connect must NOT leak a second http-* client')

        // Closing SSE stream (simulating tab close without team.disconnect) drops clientCount to 0 -> idle triggers
        sseReq.destroy()
        const deadline = Date.now() + 1000
        while (Date.now() < deadline && !engine.aggregator.isIdle) {
          await new Promise((r) => setTimeout(r, 25))
        }
        assert.equal(engine.aggregator.clientCount, 0)
        assert.equal(engine.aggregator.isIdle, true)
      } finally {
        await server.stop()
        engine.stop()
      }
    })
  })

  it('guarantees strict JSON output with zero undefined or non-JSON values in team.connect and demands.snapshot', async () => {
    const assertStrictJsonTree = (val: unknown, path = '$'): void => {
      assert.notEqual(val, undefined, `undefined found at ${path}`)
      if (val === null || typeof val === 'string' || typeof val === 'boolean') return
      if (typeof val === 'number') {
        assert.equal(Number.isFinite(val), true, `non-finite number at ${path}`)
        return
      }
      if (Array.isArray(val)) {
        val.forEach((item, idx) => assertStrictJsonTree(item, `${path}[${idx}]`))
        return
      }
      assert.equal(Object.getPrototypeOf(val), Object.prototype, `non-plain object at ${path}`)
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        assertStrictJsonTree(v, `${path}.${k}`)
      }
    }

    // Direct sanitizer check for edge types
    const circular: Record<string, unknown> = { ok: 1, bad: undefined, nan: Number.NaN, inf: Number.POSITIVE_INFINITY, dt: new Date(1700000000000), set: new Set([1, undefined]), map: new Map([['a', 2], ['b', undefined]]) }
    circular.self = circular
    const sanitized = toStrictJson(circular)
    assertStrictJsonTree(sanitized)
    assert.equal('bad' in sanitized, false)
    assert.equal(sanitized.nan, null)
    assert.equal(sanitized.inf, null)

    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      await mkdir(home, { recursive: true })
      const engine = new TeamEngine({
        orca: makeFakeOrca() as never,
        cliPath: null,
        teamHome: home
      })
      try {
        const conn = await engine.handleRpc('team.connect', { clientId: 'strict-1' })
        assert.equal(conn.ok, true)
        assertStrictJsonTree(conn)

        const snap = await engine.handleRpc('demands.snapshot', { forceRefresh: true })
        assert.equal(snap.ok, true)
        assertStrictJsonTree(snap)
      } finally {
        engine.stop()
      }
    })
  })

  it('handles team.openWorkspace via workspaceId and repoPath fallback cleanly', async () => {
    await withTempDir(async (dir) => {
      const home = join(dir, 'orca-team')
      const parentGroup = join(dir, 'org-group')
      const repoDir = join(parentGroup, 'my-project')
      const nestedChild = join(repoDir, 'packages', 'web')
      await mkdir(nestedChild, { recursive: true })
      await mkdir(home, { recursive: true })

      const openedIds: string[] = []
      const fakeOrca = {
        log: () => undefined,
        host: {
          has: (m: string) => m === 'workspace.open' || m === 'workspace.list',
          call: async (m: string, params: { workspaceId?: string }) => {
            if (m === 'workspace.list') {
              return { workspaces: [{ id: 'canonical-ws-1', path: repoDir }] }
            }
            if (m === 'workspace.open') {
              if (params.workspaceId === 'stale-worktree-id') {
                throw new Error('Workspace not found')
              }
              openedIds.push(params.workspaceId || '')
              return { opened: true }
            }
            return {}
          }
        }
      }

      const engine = new TeamEngine({
        orca: fakeOrca as never,
        cliPath: null,
        teamHome: home
      })
      try {
        // 1. Direct repoPath lookup via workspace.list (exact match)
        const resByPath = await engine.handleRpc('team.openWorkspace', { repoPath: repoDir })
        assert.equal(resByPath.ok, true)
        if (resByPath.ok) {
          assert.equal(resByPath.result.opened, true)
          assert.equal(resByPath.result.workspaceId, 'canonical-ws-1')
        }

        // 2. Fallback from unrecognized worktreeId to repoPath lookup
        const resFallback = await engine.handleRpc('team.openWorkspace', {
          workspaceId: 'stale-worktree-id',
          repoPath: repoDir
        })
        assert.equal(resFallback.ok, true)
        if (resFallback.ok) {
          assert.equal(resFallback.result.opened, true)
          assert.equal(resFallback.result.workspaceId, 'canonical-ws-1')
        }

        // 3. Target nested inside workspace AND direct 1-level parent folder succeed
        const resInside = await engine.handleRpc('team.openWorkspace', { repoPath: nestedChild })
        assert.equal(resInside.ok && resInside.result.opened, true)
        const resDirectParent = await engine.handleRpc('team.openWorkspace', { repoPath: parentGroup })
        assert.equal(resDirectParent.ok && resDirectParent.result.opened, true)

        // 4. Broad ancestor (2+ levels up, e.g. /Users or temp root dir) MUST NOT open an arbitrary workspace
        const resBroadAncestor = await engine.handleRpc('team.openWorkspace', { repoPath: dir })
        assert.equal(resBroadAncestor.ok, true)
        if (resBroadAncestor.ok) {
          assert.equal(resBroadAncestor.result.opened, false, 'broad ancestor path must not match nested workspace')
        }
        const resFsRoot = await engine.handleRpc('team.openWorkspace', { repoPath: '/' })
        assert.equal(resFsRoot.ok, true)
        if (resFsRoot.ok) {
          assert.equal(resFsRoot.result.opened, false, 'filesystem root must never match any workspace')
        }
        assert.deepEqual(openedIds, ['canonical-ws-1', 'canonical-ws-1', 'canonical-ws-1', 'canonical-ws-1'])
      } finally {
        engine.stop()
      }
    })
  })
})
