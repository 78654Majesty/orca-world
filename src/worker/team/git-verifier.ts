// Strictly read-only Git verifier with multi-subrepo auto-discovery, non-git graceful fallback,
// path-traversal protection, and lazy bounded single-file diffs (<= 2000 lines / <= 128 KiB).
import { realpathSync, statSync } from 'node:fs'
import { open, readdir, realpath, stat } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import {
  MAX_DIFF_BYTES,
  MAX_DIFF_LINES,
  type DeliveryLink,
  type FileDiffResponse,
  type GitChangedFile,
  type GitDeliverySummary,
  type GitFileChangeStatus,
  type GitSubrepoSummary,
  type NonGitRecentFile
} from '../../shared/team-contract.ts'
import { ExecLimiter, type ExecRunner } from './exec-limiter.ts'
import { hasGitMarker } from './team-config.ts'

const SKIP_DIRS = new Set(['node_modules', '.git', 'target', 'dist', 'build', '.orca', '.next', 'coverage'])
const MAX_SUMMARY_FILES = 120
const MAX_NON_GIT_FILES = 30
const NON_GIT_MAX_DEPTH = 3
const DIFF_TIMEOUT_MS = 3000
const SUMMARY_TIMEOUT_MS = 5000
const GIT_REF_RE = /^[A-Za-z0-9._/@^~-]+$/

export interface GitVerifierOptions {
  limiter?: ExecLimiter
  exec?: ExecRunner
  gitBin?: string
}

export interface ReadFileDiffParams {
  repoPath: string
  filePath: string
  baseBranch?: string
  baseRef?: string
  maxLines?: number
  maxBytes?: number
  allowedRepoRoots?: string[]
  signal?: AbortSignal
}

export type PathCheckResult =
  | { ok: true; resolved: string; relativePath: string }
  | { ok: false; error: string }

export type RepoAllowlistCheckResult =
  | { ok: true; realPath: string }
  | { ok: false; error: string }

/**
 * Resolves repoPath via realpathSync (rejecting missing/unresolvable or non-directory paths)
 * and verifies it matches or is a direct 1-level child of an allowlisted root.
 */
export function isRepoPathAllowed(repoPath: string, allowedRoots: Iterable<string>): RepoAllowlistCheckResult {
  if (typeof repoPath !== 'string' || !repoPath.trim() || repoPath.includes('\0')) {
    return { ok: false, error: 'Repository path is invalid or not allowed.' }
  }
  let targetReal: string
  try {
    targetReal = realpathSync(resolve(repoPath.trim()))
    if (!statSync(targetReal).isDirectory()) {
      return { ok: false, error: `Repository path is not a directory: ${repoPath}` }
    }
  } catch {
    return { ok: false, error: `Repository path does not exist or cannot be resolved: ${repoPath}` }
  }

  for (const candidate of allowedRoots) {
    if (typeof candidate !== 'string' || !candidate.trim() || candidate.includes('\0')) continue
    let rootReal: string
    try {
      rootReal = realpathSync(resolve(candidate.trim()))
    } catch {
      continue
    }
    if (targetReal === rootReal) {
      return { ok: true, realPath: targetReal }
    }
    // Allow direct 1-level child of a non-filesystem-root workspace folder
    if (rootReal !== dirname(rootReal) && dirname(targetReal) === rootReal) {
      return { ok: true, realPath: targetReal }
    }
  }

  return { ok: false, error: `Repository path is not in the allowlist: ${repoPath}` }
}

/** Verifies filePath resolves strictly inside root (blocks .., null bytes, and symlink escapes). */
export async function validateRepoFilePath(root: string, filePath: string): Promise<PathCheckResult> {
  if (typeof root !== 'string' || !root.trim()) {
    return { ok: false, error: 'Repository path is required.' }
  }
  if (typeof filePath !== 'string' || !filePath.trim()) {
    return { ok: false, error: 'File path is required.' }
  }
  if (filePath.includes('\0') || root.includes('\0')) {
    return { ok: false, error: 'Null byte is not allowed in path.' }
  }

  const normRoot = resolve(root)
  const resolved = resolve(normRoot, filePath)
  if (resolved === normRoot || !resolved.startsWith(normRoot + sep)) {
    return { ok: false, error: 'Path escapes repository root.' }
  }

  // Symlink escape guard when target exists on disk
  try {
    const [realRoot, realTarget] = await Promise.all([realpath(normRoot), realpath(resolved)])
    if (realTarget !== realRoot && !realTarget.startsWith(realRoot + sep)) {
      return { ok: false, error: 'Symlink target escapes repository root.' }
    }
  } catch {
    // Target may be deleted in git working tree; lexical check already enforced containment.
  }

  const rel = relative(normRoot, resolved).split(sep).join('/')
  if (!rel || rel.startsWith('..')) {
    return { ok: false, error: 'Path escapes repository root.' }
  }
  return { ok: true, resolved, relativePath: rel }
}

export class GitVerifier {
  private readonly run: ExecRunner
  private readonly gitBin: string

  constructor(options: GitVerifierOptions = {}) {
    const limiter = options.limiter ?? new ExecLimiter(2, SUMMARY_TIMEOUT_MS)
    this.run = options.exec ?? ((file, args, opts) => limiter.exec(file, args, opts))
    this.gitBin = options.gitBin ?? 'git'
  }

  async getDeliverySummary(delivery: DeliveryLink, signal?: AbortSignal): Promise<GitDeliverySummary> {
    const targetPath = resolve(delivery.worktreePath || delivery.repoPath)
    const collectedAt = Date.now()
    const baseMeta = {
      repoName: delivery.repoName || basename(targetPath),
      repoPath: delivery.repoPath,
      ...(delivery.worktreePath ? { worktreePath: delivery.worktreePath } : {}),
      ...(delivery.baseBranch ? { baseBranch: delivery.baseBranch } : {}),
      ...(delivery.testSummary ? { testSummary: delivery.testSummary } : {}),
      ...(delivery.testPassed !== undefined ? { testPassed: delivery.testPassed } : {}),
      collectedAt
    }

    let info
    try {
      info = await stat(targetPath)
    } catch {
      return {
        ...baseMeta,
        isGit: false,
        branch: delivery.branch || '',
        clean: true,
        files: [],
        totalAdditions: 0,
        totalDeletions: 0,
        totalFiles: 0,
        error: `Path not found: ${targetPath}`
      }
    }
    if (!info.isDirectory()) {
      return {
        ...baseMeta,
        isGit: false,
        branch: delivery.branch || '',
        clean: true,
        files: [],
        totalAdditions: 0,
        totalDeletions: 0,
        totalFiles: 0,
        error: `Not a directory: ${targetPath}`
      }
    }

    if (await hasGitMarker(targetPath)) {
      return this.inspectSingleGitRepo(targetPath, delivery, baseMeta, signal)
    }

    // Check 1-level child git repos (e.g. multi-repo folder workspaces)
    const childRepos = await discoverChildGitRepos(targetPath)
    if (childRepos.length > 0) {
      return this.inspectMultiSubrepoFolder(targetPath, childRepos, delivery, baseMeta, signal)
    }

    // Non-git folder graceful degradation
    return this.inspectNonGitFolder(targetPath, delivery, baseMeta)
  }

  async readFileDiff(params: ReadFileDiffParams): Promise<FileDiffResponse> {
    const maxLines = Math.min(Math.max(1, params.maxLines ?? MAX_DIFF_LINES), MAX_DIFF_LINES)
    const maxBytes = Math.min(Math.max(1024, params.maxBytes ?? MAX_DIFF_BYTES), MAX_DIFF_BYTES)

    if (params.allowedRepoRoots !== undefined) {
      const allowed = isRepoPathAllowed(params.repoPath, params.allowedRepoRoots)
      if (!allowed.ok) {
        return {
          repoPath: params.repoPath,
          filePath: params.filePath,
          diff: '',
          lineCount: 0,
          byteLength: 0,
          truncated: false,
          error: allowed.error
        }
      }
    }

    const check = await validateRepoFilePath(params.repoPath, params.filePath)
    if (!check.ok) {
      return {
        repoPath: params.repoPath,
        filePath: params.filePath,
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: check.error
      }
    }

    if (params.signal?.aborted) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: 'Diff aborted'
      }
    }

    const normRoot = resolve(params.repoPath)
    let gitRoot = normRoot
    let gitRelPath = check.relativePath

    // Support reading a file inside a multi-subrepo folder workspace: `<subrepo>/<path>`
    let inGit = await hasGitMarker(normRoot)
    if (!inGit) {
      const firstSlash = gitRelPath.indexOf('/')
      if (firstSlash > 0) {
        const subName = gitRelPath.slice(0, firstSlash)
        const subRoot = join(normRoot, subName)
        if (await hasGitMarker(subRoot)) {
          gitRoot = subRoot
          gitRelPath = gitRelPath.slice(firstSlash + 1)
          inGit = true
        }
      }
    }

    const requestedBase = sanitizeGitRef(params.baseBranch || params.baseRef)

    if (!inGit) {
      return this.readUntrackedAsDiff(params.repoPath, check.relativePath, check.resolved, maxLines, maxBytes)
    }

    const resolvedBase = requestedBase ? await this.resolveBaseRef(gitRoot, requestedBase, params.signal) : null
    if (params.signal?.aborted) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...(resolvedBase ? { baseRef: resolvedBase } : {}),
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: 'Diff aborted'
      }
    }

    const makeDiffError = (error: string): FileDiffResponse => ({
      repoPath: params.repoPath,
      filePath: check.relativePath,
      ...(resolvedBase ? { baseRef: resolvedBase } : {}),
      diff: '',
      lineCount: 0,
      byteLength: 0,
      truncated: false,
      error
    })

    // Try diff against resolved base branch first, else working tree vs HEAD, else staged/unstaged
    let diffText = ''
    let gitFailureMessage: string | null = null
    if (resolvedBase) {
      const res = await this.run(
        this.gitBin,
        ['diff', '--no-ext-diff', resolvedBase, '--', gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      )
      if (res.aborted || res.timedOut) {
        return makeDiffError(res.error ?? (res.aborted ? 'Diff aborted' : 'Diff timed out'))
      }
      if (res.exitCode === 0) {
        diffText = res.stdout
      } else {
        gitFailureMessage = res.stderr.trim() || res.error || `git diff exited with code ${res.exitCode}`
      }
    }

    if (!diffText) {
      const res = await this.run(
        this.gitBin,
        ['diff', '--no-ext-diff', 'HEAD', '--', gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      )
      if (res.aborted || res.timedOut) {
        return makeDiffError(res.error ?? (res.aborted ? 'Diff aborted' : 'Diff timed out'))
      }
      if (res.exitCode === 0 && res.stdout) {
        diffText = res.stdout
        gitFailureMessage = null
      } else {
        if (res.exitCode !== 0) {
          gitFailureMessage = res.stderr.trim() || res.error || `git diff HEAD exited with code ${res.exitCode}`
        }
        const wt = await this.run(
          this.gitBin,
          ['diff', '--no-ext-diff', '--', gitRelPath],
          { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
        )
        if (wt.aborted || wt.timedOut) {
          return makeDiffError(wt.error ?? (wt.aborted ? 'Diff aborted' : 'Diff timed out'))
        }
        if (wt.exitCode === 0 && wt.stdout) {
          diffText = wt.stdout
          gitFailureMessage = null
        } else {
          const cached = await this.run(
            this.gitBin,
            ['diff', '--no-ext-diff', '--cached', '--', gitRelPath],
            { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
          )
          if (cached.aborted || cached.timedOut) {
            return makeDiffError(cached.error ?? (cached.aborted ? 'Diff aborted' : 'Diff timed out'))
          }
          if (cached.exitCode === 0 && cached.stdout) {
            diffText = cached.stdout
            gitFailureMessage = null
          } else if (wt.exitCode !== 0 && cached.exitCode !== 0) {
            gitFailureMessage =
              cached.stderr.trim() || wt.stderr.trim() || cached.error || wt.error || gitFailureMessage || 'git diff failed'
          }
        }
      }
    }

    if (isGitBinaryDiff(diffText)) {
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...(resolvedBase ? { baseRef: resolvedBase } : {}),
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        isBinary: true,
        binary: true
      }
    }

    if (!diffText) {
      // Only fall back to reading raw file content when git explicitly confirms the file is untracked.
      const lsRes = await this.run(
        this.gitBin,
        ['ls-files', '--error-unmatch', '--', gitRelPath],
        { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
      )
      if (lsRes.aborted || lsRes.timedOut) {
        return makeDiffError(lsRes.error ?? (lsRes.aborted ? 'Diff aborted' : 'Diff timed out'))
      }
      if (lsRes.exitCode !== 0) {
        const stRes = await this.run(
          this.gitBin,
          ['status', '--porcelain=v1', '--', gitRelPath],
          { cwd: gitRoot, timeoutMs: DIFF_TIMEOUT_MS, signal: params.signal }
        )
        if (stRes.aborted || stRes.timedOut) {
          return makeDiffError(stRes.error ?? (stRes.aborted ? 'Diff aborted' : 'Diff timed out'))
        }
        const isUntracked =
          stRes.exitCode === 0 &&
          stRes.stdout.split(/\r?\n/).some((line) => line.startsWith('?? '))
        if (isUntracked) {
          return this.readUntrackedAsDiff(
            params.repoPath,
            check.relativePath,
            check.resolved,
            maxLines,
            maxBytes,
            resolvedBase ?? undefined
          )
        }
      }

      if (gitFailureMessage) {
        return makeDiffError(gitFailureMessage)
      }
      return {
        repoPath: params.repoPath,
        filePath: check.relativePath,
        ...(resolvedBase ? { baseRef: resolvedBase } : {}),
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        isBinary: false,
        binary: false
      }
    }

    const bounded = truncateDiffText(diffText, maxLines, maxBytes)
    return {
      repoPath: params.repoPath,
      filePath: check.relativePath,
      ...(resolvedBase ? { baseRef: resolvedBase } : {}),
      diff: bounded.text,
      lineCount: bounded.lineCount,
      byteLength: bounded.byteLength,
      truncated: bounded.truncated,
      isBinary: false,
      binary: false
    }
  }

  private async inspectSingleGitRepo(
    repoPath: string,
    delivery: DeliveryLink,
    baseMeta: Omit<GitDeliverySummary, 'isGit' | 'branch' | 'clean' | 'files' | 'totalAdditions' | 'totalDeletions' | 'totalFiles'>,
    signal?: AbortSignal
  ): Promise<GitDeliverySummary> {
    const info = await this.collectRepoInfo(repoPath, delivery.baseBranch, signal)
    const truncatedFiles = info.files.length > MAX_SUMMARY_FILES
    const files = truncatedFiles ? info.files.slice(0, MAX_SUMMARY_FILES) : info.files
    return {
      ...baseMeta,
      isGit: true,
      branch: info.branch || delivery.branch || '',
      ...(info.headSha ? { headSha: info.headSha } : {}),
      ...(info.commitSubject ? { commitSubject: info.commitSubject } : {}),
      clean: info.files.length === 0,
      files,
      totalAdditions: info.totalAdditions,
      totalDeletions: info.totalDeletions,
      totalFiles: info.files.length,
      ...(truncatedFiles ? { truncatedFiles: true } : {}),
      ...(info.error ? { error: info.error } : {})
    }
  }

  private async inspectMultiSubrepoFolder(
    folderPath: string,
    childRepos: { name: string; path: string }[],
    delivery: DeliveryLink,
    baseMeta: Omit<GitDeliverySummary, 'isGit' | 'branch' | 'clean' | 'files' | 'totalAdditions' | 'totalDeletions' | 'totalFiles'>,
    signal?: AbortSignal
  ): Promise<GitDeliverySummary> {
    const subrepos: GitSubrepoSummary[] = []
    const allFiles: GitChangedFile[] = []
    let totalAdditions = 0
    let totalDeletions = 0

    // Run sequentially or via Promise.all — ExecLimiter caps actual subprocess concurrency at 2!
    const results = await Promise.all(
      childRepos.map(async (child) => ({
        child,
        info: await this.collectRepoInfo(child.path, delivery.baseBranch, signal)
      }))
    )

    for (const { child, info } of results) {
      const subFiles = info.files.slice(0, 40)
      subrepos.push({
        repoName: child.name,
        repoPath: child.path,
        branch: info.branch,
        ...(info.headSha ? { headSha: info.headSha } : {}),
        ...(info.commitSubject ? { commitSubject: info.commitSubject } : {}),
        clean: info.files.length === 0,
        files: subFiles,
        totalAdditions: info.totalAdditions,
        totalDeletions: info.totalDeletions,
        totalFiles: info.files.length
      })
      totalAdditions += info.totalAdditions
      totalDeletions += info.totalDeletions
      for (const f of info.files) {
        allFiles.push({
          ...f,
          path: `${child.name}/${f.path}`
        })
      }
    }

    const truncatedFiles = allFiles.length > MAX_SUMMARY_FILES
    const files = truncatedFiles ? allFiles.slice(0, MAX_SUMMARY_FILES) : allFiles
    const dirtyBranches = subrepos.filter((s) => !s.clean && s.branch).map((s) => `${s.repoName}:${s.branch}`)
    const branch = delivery.branch || (dirtyBranches.length > 0 ? dirtyBranches.join(', ') : subrepos[0]?.branch || basename(folderPath))

    return {
      ...baseMeta,
      isGit: true,
      branch,
      clean: allFiles.length === 0,
      files,
      totalAdditions,
      totalDeletions,
      totalFiles: allFiles.length,
      ...(truncatedFiles ? { truncatedFiles: true } : {}),
      subrepos
    }
  }

  private async inspectNonGitFolder(
    folderPath: string,
    delivery: DeliveryLink,
    baseMeta: Omit<GitDeliverySummary, 'isGit' | 'branch' | 'clean' | 'files' | 'totalAdditions' | 'totalDeletions' | 'totalFiles'>
  ): Promise<GitDeliverySummary> {
    const recentFiles = await collectRecentFiles(folderPath, MAX_NON_GIT_FILES, NON_GIT_MAX_DEPTH)
    const files: GitChangedFile[] = recentFiles.map((f) => ({
      path: f.path,
      status: 'M',
      additions: 0,
      deletions: 0
    }))
    return {
      ...baseMeta,
      isGit: false,
      branch: delivery.branch || 'non-git',
      clean: true,
      files,
      recentFiles,
      totalAdditions: 0,
      totalDeletions: 0,
      totalFiles: recentFiles.length
    }
  }

  private async collectRepoInfo(
    repoPath: string,
    baseBranch?: string,
    signal?: AbortSignal
  ): Promise<{
    branch: string
    headSha?: string
    commitSubject?: string
    files: GitChangedFile[]
    totalAdditions: number
    totalDeletions: number
    error?: string
  }> {
    const [branchRes, logRes, statusRes] = await Promise.all([
      this.run(this.gitBin, ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal }),
      this.run(this.gitBin, ['log', '-1', '--format=%h%x1f%s'], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal }),
      this.run(this.gitBin, ['status', '--porcelain=v1', '-uall'], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal })
    ])

    const branch = branchRes.exitCode === 0 ? branchRes.stdout.trim() : ''
    let headSha: string | undefined
    let commitSubject: string | undefined
    if (logRes.exitCode === 0 && logRes.stdout.trim()) {
      const [sha, subject] = logRes.stdout.trim().split('\x1f')
      if (sha) headSha = sha.trim()
      if (subject) commitSubject = subject.trim().slice(0, 140)
    }

    const byPath = new Map<string, GitChangedFile>()
    if (statusRes.exitCode === 0) {
      for (const line of statusRes.stdout.split(/\r?\n/)) {
        const parsed = parsePorcelainLine(line)
        if (parsed) byPath.set(parsed.path, parsed)
      }
    }

    const baseRef = await this.resolveBaseRef(repoPath, sanitizeGitRef(baseBranch), signal)
    const numstatArgs = baseRef ? ['diff', '--numstat', baseRef] : ['diff', '--numstat', 'HEAD']
    let numstatRes = await this.run(this.gitBin, numstatArgs, { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal })
    if (numstatRes.exitCode !== 0 && !baseRef) {
      // Unborn HEAD (brand-new repo with no commits yet)
      numstatRes = await this.run(this.gitBin, ['diff', '--numstat', '--cached'], { cwd: repoPath, timeoutMs: SUMMARY_TIMEOUT_MS, signal })
    }

    if (numstatRes.exitCode === 0) {
      for (const line of numstatRes.stdout.split(/\r?\n/)) {
        const statRow = parseNumstatLine(line)
        if (!statRow) continue
        const existing = byPath.get(statRow.path)
        if (existing) {
          existing.additions = statRow.additions
          existing.deletions = statRow.deletions
          if (statRow.binary) existing.binary = true
        } else {
          byPath.set(statRow.path, {
            path: statRow.path,
            status: 'M',
            additions: statRow.additions,
            deletions: statRow.deletions,
            ...(statRow.binary ? { binary: true } : {})
          })
        }
      }
    }

    const files = [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path))
    let totalAdditions = 0
    let totalDeletions = 0
    for (const f of files) {
      totalAdditions += f.additions
      totalDeletions += f.deletions
    }

    return {
      branch,
      headSha,
      commitSubject,
      files,
      totalAdditions,
      totalDeletions
    }
  }

  private async resolveBaseRef(repoPath: string, candidate: string | null, signal?: AbortSignal): Promise<string | null> {
    if (!candidate) return null
    const res = await this.run(this.gitBin, ['rev-parse', '--verify', '--quiet', candidate], {
      cwd: repoPath,
      timeoutMs: 2000,
      signal
    })
    return res.exitCode === 0 ? candidate : null
  }

  private async readUntrackedAsDiff(
    repoPath: string,
    relativePath: string,
    resolvedPath: string,
    maxLines: number,
    maxBytes: number,
    baseRef?: string
  ): Promise<FileDiffResponse> {
    let fh
    try {
      fh = await open(resolvedPath, 'r')
      const probeSize = Math.min(maxBytes + 4096, 256 * 1024)
      const buf = Buffer.alloc(probeSize)
      const { bytesRead } = await fh.read(buf, 0, probeSize, 0)
      const fileStat = await fh.stat()
      const slice = buf.subarray(0, bytesRead)

      // Binary probe (NUL byte in first 8 KiB)
      const probeSlice = slice.subarray(0, Math.min(bytesRead, 8192))
      if (probeSlice.includes(0)) {
        return {
          repoPath,
          filePath: relativePath,
          ...(baseRef ? { baseRef } : {}),
          diff: '',
          lineCount: 0,
          byteLength: 0,
          truncated: false,
          isBinary: true,
          binary: true
        }
      }

      const rawText = slice.toString('utf8')
      const header = `--- /dev/null\n+++ b/${relativePath}\n@@ -0,0 +1 @@\n`
      const bodyLines = rawText.split(/\r?\n/).map((l) => `+${l}`).join('\n')
      const fullText = header + bodyLines + '\n'
      const bounded = truncateDiffText(fullText, maxLines, maxBytes)
      const truncated = bounded.truncated || fileStat.size > bytesRead
      return {
        repoPath,
        filePath: relativePath,
        ...(baseRef ? { baseRef } : {}),
        diff: bounded.text,
        lineCount: bounded.lineCount,
        byteLength: bounded.byteLength,
        truncated,
        isBinary: false,
        binary: false
      }
    } catch (error) {
      return {
        repoPath,
        filePath: relativePath,
        ...(baseRef ? { baseRef } : {}),
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: `Unable to read file: ${(error as Error).message}`
      }
    } finally {
      await fh?.close().catch(() => undefined)
    }
  }
}

async function discoverChildGitRepos(folderPath: string): Promise<{ name: string; path: string }[]> {
  const out: { name: string; path: string }[] = []
  try {
    const entries = await readdir(folderPath, { withFileTypes: true })
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue
      const childPath = join(folderPath, entry.name)
      if (await hasGitMarker(childPath)) out.push({ name: entry.name, path: childPath })
    }
  } catch {
    // ignore
  }
  return out
}

async function collectRecentFiles(root: string, limit: number, maxDepth: number): Promise<NonGitRecentFile[]> {
  const collected: NonGitRecentFile[] = []
  async function walk(dir: string, depth: number): Promise<void> {
    if (depth > maxDepth || collected.length >= limit * 4) return
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue
      const full = join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(full, depth + 1)
      } else if (entry.isFile()) {
        try {
          const info = await stat(full)
          collected.push({
            path: relative(root, full).split(sep).join('/'),
            mtimeMs: info.mtimeMs,
            size: info.size
          })
        } catch {
          // skip unreadable file
        }
      }
    }
  }
  await walk(root, 0)
  collected.sort((a, b) => b.mtimeMs - a.mtimeMs)
  return collected.slice(0, limit)
}

function sanitizeGitRef(ref?: string): string | null {
  if (!ref) return null
  const trimmed = ref.trim()
  if (!trimmed || trimmed.startsWith('-') || !GIT_REF_RE.test(trimmed)) return null
  return trimmed
}

function parsePorcelainLine(line: string): GitChangedFile | null {
  if (line.length < 4) return null
  const xy = line.slice(0, 2)
  let rawPath = line.slice(3).trim()
  if (!rawPath) return null
  let previousPath: string | undefined
  const arrowIdx = rawPath.indexOf(' -> ')
  if (arrowIdx !== -1) {
    previousPath = unquoteGitPath(rawPath.slice(0, arrowIdx))
    rawPath = rawPath.slice(arrowIdx + 4)
  }
  const path = unquoteGitPath(rawPath)
  const status = mapPorcelainStatus(xy)
  return {
    path,
    status,
    additions: 0,
    deletions: 0,
    ...(previousPath ? { previousPath } : {})
  }
}

function mapPorcelainStatus(xy: string): GitFileChangeStatus {
  if (xy === '??') return '?'
  if (xy.includes('U') || xy === 'AA' || xy === 'DD') return 'U'
  if (xy.includes('R')) return 'R'
  if (xy.includes('C')) return 'C'
  if (xy.includes('A')) return 'A'
  if (xy.includes('D')) return 'D'
  return 'M'
}

function parseNumstatLine(line: string): { path: string; additions: number; deletions: number; binary: boolean } | null {
  if (!line) return null
  const parts = line.split('\t')
  if (parts.length < 3) return null
  const [addStr, delStr, ...rest] = parts
  const rawPath = rest.join('\t').trim()
  if (!rawPath) return null
  const binary = addStr === '-' || delStr === '-'
  const additions = binary ? 0 : Number.parseInt(addStr, 10) || 0
  const deletions = binary ? 0 : Number.parseInt(delStr, 10) || 0
  return { path: unquoteGitPath(rawPath), additions, deletions, binary }
}

function unquoteGitPath(p: string): string {
  return p.startsWith('"') && p.endsWith('"') ? p.slice(1, -1) : p
}

function isGitBinaryDiff(diff: string): boolean {
  return /^Binary files .+ differ$/m.test(diff) || /^GIT binary patch$/m.test(diff)
}

export function truncateDiffText(
  raw: string,
  maxLines = MAX_DIFF_LINES,
  maxBytes = MAX_DIFF_BYTES
): { text: string; lineCount: number; byteLength: number; truncated: boolean } {
  const lines = raw.split('\n')
  let truncated = false
  const kept: string[] = []
  let bytes = 0

  for (let i = 0; i < lines.length; i++) {
    if (i >= maxLines) {
      truncated = true
      break
    }
    const line = lines[i]
    const extra = Buffer.byteLength(line, 'utf8') + (kept.length > 0 ? 1 : 0)
    if (bytes + extra > maxBytes) {
      // If even the first line exceeds maxBytes, slice on a UTF-8 code-point boundary so byteLength <= maxBytes
      if (kept.length === 0) {
        const sliced = sliceUtf8ToMaxBytes(line, maxBytes)
        kept.push(sliced)
        bytes = Buffer.byteLength(sliced, 'utf8')
      }
      truncated = true
      break
    }
    kept.push(line)
    bytes += extra
  }

  const text = kept.join('\n')
  return {
    text,
    lineCount: kept.length,
    byteLength: Buffer.byteLength(text, 'utf8'),
    truncated
  }
}

function sliceUtf8ToMaxBytes(str: string, maxBytes: number): string {
  const buf = Buffer.from(str, 'utf8')
  if (buf.length <= maxBytes) return str
  let end = maxBytes
  // Walk back past UTF-8 continuation bytes (10xxxxxx) to avoid splitting a multi-byte character
  while (end > 0 && (buf[end] & 0xc0) === 0x80) {
    end--
  }
  return buf.subarray(0, end).toString('utf8')
}
