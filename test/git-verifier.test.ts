import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'
import { MAX_DIFF_BYTES, MAX_DIFF_LINES } from '../src/shared/team-contract.ts'
import { ExecLimiter, type ExecRunner } from '../src/worker/team/exec-limiter.ts'
import { GitVerifier, truncateDiffText } from '../src/worker/team/git-verifier.ts'

const execFileAsync = promisify(execFile)

async function withTempDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = await mkdtemp(join(tmpdir(), 'git-verifier-test-'))
  try {
    await fn(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

async function git(cwd: string, args: string[]): Promise<void> {
  await execFileAsync('git', args, { cwd })
}

async function initCommittedRepo(repoDir: string, initialFile = 'app.ts', initialContent = 'export const v = 1\n'): Promise<void> {
  await mkdir(repoDir, { recursive: true })
  await git(repoDir, ['init', '-b', 'main'])
  await git(repoDir, ['config', 'user.email', 'test@example.com'])
  await git(repoDir, ['config', 'user.name', 'Test Bot'])
  await writeFile(join(repoDir, initialFile), initialContent, 'utf8')
  await git(repoDir, ['add', '.'])
  await git(repoDir, ['commit', '-m', 'init commit'])
}

describe('GitVerifier & ExecLimiter', () => {
  it('summarizes a real git repo without diff bodies and reads lazy single-file diff', async () => {
    await withTempDir(async (dir) => {
      const repoDir = join(dir, 'api-repo')
      await initCommittedRepo(repoDir)
      await git(repoDir, ['checkout', '-b', 'feat/team-engine'])
      await writeFile(join(repoDir, 'app.ts'), 'export const v = 2\nexport const ok = true\n', 'utf8')
      await writeFile(join(repoDir, 'new-file.ts'), 'export const added = 123\n', 'utf8')

      const verifier = new GitVerifier()
      const summary = await verifier.getDeliverySummary({
        repoName: 'api-repo',
        repoPath: repoDir,
        branch: 'feat/team-engine',
        baseBranch: 'main',
        updatedAt: Date.now()
      })

      assert.equal(summary.isGit, true)
      assert.equal(summary.branch, 'feat/team-engine')
      assert.equal(summary.commitSubject, 'init commit')
      assert.ok(summary.headSha && summary.headSha.length >= 7)
      assert.equal(summary.clean, false)
      assert.equal(summary.totalFiles, 2)
      const appChange = summary.files.find((f) => f.path === 'app.ts')
      assert.ok(appChange)
      assert.equal(appChange.additions, 2)
      assert.equal(appChange.deletions, 1)
      // Ensure NO diff body exists in lightweight summary
      assert.equal('diff' in (appChange as unknown as Record<string, unknown>), false)

      const diff = await verifier.readFileDiff({ repoPath: repoDir, filePath: 'app.ts', baseBranch: 'main' })
      assert.equal(diff.error, undefined)
      assert.equal(diff.truncated, false)
      assert.match(diff.diff, /\+export const v = 2/)

      // Untracked file diff fallback
      const untrackedDiff = await verifier.readFileDiff({ repoPath: repoDir, filePath: 'new-file.ts' })
      assert.equal(untrackedDiff.error, undefined)
      assert.match(untrackedDiff.diff, /\+export const added = 123/)
    })
  })

  it('auto-discovers multi-subrepo folders and degrades gracefully on non-git folders', async () => {
    await withTempDir(async (dir) => {
      // Multi-subrepo folder
      const wsDir = join(dir, 'multi-ws')
      const subA = join(wsDir, 'service-a')
      const subB = join(wsDir, 'service-b')
      await initCommittedRepo(subA, 'a.ts', 'const a = 1\n')
      await initCommittedRepo(subB, 'b.ts', 'const b = 1\n')
      await writeFile(join(subA, 'a.ts'), 'const a = 2\n', 'utf8')

      const verifier = new GitVerifier()
      const multiSummary = await verifier.getDeliverySummary({
        repoName: 'multi-ws',
        repoPath: wsDir,
        branch: '',
        updatedAt: Date.now()
      })

      assert.equal(multiSummary.isGit, true)
      assert.equal(multiSummary.clean, false)
      assert.equal(multiSummary.subrepos?.length, 2)
      assert.ok(multiSummary.files.some((f) => f.path === 'service-a/a.ts'))

      // Lazy diff on prefixed subrepo file path
      const subDiff = await verifier.readFileDiff({ repoPath: wsDir, filePath: 'service-a/a.ts' })
      assert.equal(subDiff.error, undefined)
      assert.match(subDiff.diff, /\+const a = 2/)

      // Non-git folder graceful degradation (never crashes with "not a git repository")
      const nonGitDir = join(dir, 'plain-docs')
      await mkdir(join(nonGitDir, 'node_modules'), { recursive: true })
      await writeFile(join(nonGitDir, 'spec.md'), '# Spec\n', 'utf8')
      await writeFile(join(nonGitDir, 'node_modules', 'ignored.js'), 'x\n', 'utf8')

      const nonGitSummary = await verifier.getDeliverySummary({
        repoName: 'plain-docs',
        repoPath: nonGitDir,
        branch: '',
        updatedAt: Date.now()
      })
      assert.equal(nonGitSummary.isGit, false)
      assert.equal(nonGitSummary.error, undefined)
      assert.deepEqual(
        nonGitSummary.recentFiles?.map((f) => f.path),
        ['spec.md']
      )
    })
  })

  it('blocks path traversal and symlink escapes, detects binary files, and truncates at 128 KiB / 2000 lines', async () => {
    await withTempDir(async (dir) => {
      const repoDir = join(dir, 'sec-repo')
      const outsideFile = join(dir, 'secret.txt')
      await writeFile(outsideFile, 'TOP SECRET\n', 'utf8')
      await initCommittedRepo(repoDir)
      await symlink(outsideFile, join(repoDir, 'escape-link.txt'))

      const verifier = new GitVerifier()

      // Relative traversal
      const trav1 = await verifier.readFileDiff({ repoPath: repoDir, filePath: '../secret.txt' })
      assert.ok(trav1.error)
      assert.equal(trav1.diff, '')

      // Absolute escape
      const trav2 = await verifier.readFileDiff({ repoPath: repoDir, filePath: outsideFile })
      assert.ok(trav2.error)
      assert.equal(trav2.diff, '')

      // Symlink escape
      const trav3 = await verifier.readFileDiff({ repoPath: repoDir, filePath: 'escape-link.txt' })
      assert.ok(trav3.error)
      assert.equal(trav3.diff, '')

      // Binary file
      await writeFile(join(repoDir, 'blob.bin'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x01, 0x02]))
      const binRes = await verifier.readFileDiff({ repoPath: repoDir, filePath: 'blob.bin' })
      assert.equal(binRes.isBinary, true)
      assert.equal(binRes.diff, '')

      // Oversized file > 128 KiB & > 2000 lines -> capped strictly
      const bigLines = Array.from({ length: 2600 }, (_, i) => `const line_${i} = "${'x'.repeat(80)}"`).join('\n') + '\n'
      await writeFile(join(repoDir, 'huge.ts'), bigLines, 'utf8')
      const hugeRes = await verifier.readFileDiff({ repoPath: repoDir, filePath: 'huge.ts' })
      assert.equal(hugeRes.truncated, true)
      assert.ok(hugeRes.byteLength <= MAX_DIFF_BYTES, `byteLength ${hugeRes.byteLength} exceeded ${MAX_DIFF_BYTES}`)
      assert.ok(hugeRes.lineCount <= MAX_DIFF_LINES, `lineCount ${hugeRes.lineCount} exceeded ${MAX_DIFF_LINES}`)
    })
  })

  it('enforces max-2 subprocess concurrency and supports AbortSignal cancellation', async () => {
    const limiter = new ExecLimiter(2, 5000)
    const ac = new AbortController()

    const runs = [
      limiter.exec(process.execPath, ['-e', 'setTimeout(() => console.log("1"), 60)']),
      limiter.exec(process.execPath, ['-e', 'setTimeout(() => console.log("2"), 60)']),
      limiter.exec(process.execPath, ['-e', 'setTimeout(() => console.log("3"), 60)']),
      limiter.exec(process.execPath, ['-e', 'setTimeout(() => console.log("4"), 60)']),
      limiter.exec(process.execPath, ['-e', 'setTimeout(() => console.log("5"), 60)'], { signal: ac.signal })
    ]
    ac.abort()
    const results = await Promise.all(runs)

    assert.ok(limiter.peakConcurrent <= 2, `peakConcurrent was ${limiter.peakConcurrent}, expected <= 2`)
    assert.equal(results[0].exitCode, 0)
    assert.equal(results[3].exitCode, 0)
    assert.equal(results[4].aborted, true)
  })

  it('returns an error instead of raw file contents when HEAD diff times out or aborts on a tracked file', async () => {
    await withTempDir(async (dir) => {
      const repoDir = join(dir, 'timeout-repo')
      await initCommittedRepo(repoDir, 'tracked.ts', 'const SECRET_TRACKED_TOKEN = "do-not-leak"\n')

      // Case 1: timed out on `git diff HEAD`
      const timeoutExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'diff' && args.includes('HEAD')) {
          return { exitCode: -1, stdout: '', stderr: '', timedOut: true, error: 'Command timed out' }
        }
        return { exitCode: 0, stdout: '', stderr: '' }
      }
      const timeoutVerifier = new GitVerifier({ exec: timeoutExec })
      const timedOutRes = await timeoutVerifier.readFileDiff({ repoPath: repoDir, filePath: 'tracked.ts' })
      assert.ok(timedOutRes.error, 'timed-out diff must return an error')
      assert.equal(timedOutRes.diff, '', 'timed-out tracked diff must never dump raw file contents')

      // Case 2: aborted on `git diff --` fallback
      const abortExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'diff' && args.includes('HEAD')) {
          return { exitCode: 128, stdout: '', stderr: 'bad revision HEAD' }
        }
        if (args[0] === 'diff') {
          return { exitCode: -1, stdout: '', stderr: '', aborted: true, error: 'Command aborted' }
        }
        return { exitCode: 0, stdout: '', stderr: '' }
      }
      const abortVerifier = new GitVerifier({ exec: abortExec })
      const abortedRes = await abortVerifier.readFileDiff({ repoPath: repoDir, filePath: 'tracked.ts' })
      assert.ok(abortedRes.error, 'aborted diff must return an error')
      assert.equal(abortedRes.diff, '', 'aborted tracked diff must never dump raw file contents')

      // Case 3: git diff fails with non-zero exit on a tracked file -> must NOT dump raw tracked file
      const failExec: ExecRunner = async (_file, args) => {
        if (args[0] === 'diff') {
          return { exitCode: 128, stdout: '', stderr: 'fatal: unable to read tree' }
        }
        if (args[0] === 'ls-files') {
          return { exitCode: 0, stdout: 'tracked.ts\n', stderr: '' }
        }
        return { exitCode: 0, stdout: '', stderr: '' }
      }
      const failVerifier = new GitVerifier({ exec: failExec })
      const failedRes = await failVerifier.readFileDiff({ repoPath: repoDir, filePath: 'tracked.ts' })
      assert.ok(failedRes.error, 'failed diff on tracked file must report error')
      assert.equal(failedRes.diff, '', 'failed diff on tracked file must never dump raw file contents')
    })
  })

  it('truncates single long multi-byte UTF-8 lines strictly within maxBytes without replacement characters', () => {
    const chineseLine = '中文测试字符🚀'.repeat(400)
    for (const limit of [10, 11, 12, 13, 100, 101, 102, 103]) {
      const res = truncateDiffText(chineseLine, 10, limit)
      assert.equal(res.truncated, true)
      assert.ok(res.byteLength <= limit, `byteLength ${res.byteLength} exceeded limit ${limit}`)
      assert.equal(res.text.includes('\uFFFD'), false, 'must not split UTF-8 code points')
    }
  })
})
