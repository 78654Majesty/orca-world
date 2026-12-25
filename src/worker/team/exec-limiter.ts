// Concurrency-limited execFile helper for read-only git and Orca CLI calls.
// Security invariant: NEVER invokes a shell (execFile only, array args only).
import { execFile } from 'node:child_process'

export interface ExecOptions {
  cwd?: string
  timeoutMs?: number
  signal?: AbortSignal
  maxBuffer?: number
  env?: NodeJS.ProcessEnv
}

export interface ExecResult {
  stdout: string
  stderr: string
  exitCode: number
  timedOut?: boolean
  aborted?: boolean
  error?: string
}

export type ExecRunner = (file: string, args: readonly string[], options?: ExecOptions) => Promise<ExecResult>

const DEFAULT_MAX_BUFFER = 2 * 1024 * 1024

interface QueuedTask {
  run: () => void
  cancel: () => void
  signal?: AbortSignal
  onAbort?: () => void
}

export class ExecLimiter {
  private active = 0
  private peak = 0
  private queue: QueuedTask[] = []

  constructor(
    readonly maxConcurrent = 2,
    readonly defaultTimeoutMs = 5000
  ) {
    if (maxConcurrent < 1) throw new Error('maxConcurrent must be >= 1')
  }

  get activeCount(): number {
    return this.active
  }

  get peakConcurrent(): number {
    return this.peak
  }

  get pendingCount(): number {
    return this.queue.length
  }

  exec(file: string, args: readonly string[], options: ExecOptions = {}): Promise<ExecResult> {
    if (options.signal?.aborted) {
      return Promise.resolve({ stdout: '', stderr: '', exitCode: -1, aborted: true, error: 'Aborted' })
    }
    return new Promise<ExecResult>((resolve) => {
      const execute = () => {
        if (options.signal?.aborted) {
          resolve({ stdout: '', stderr: '', exitCode: -1, aborted: true, error: 'Aborted' })
          this.pump()
          return
        }
        this.active++
        if (this.active > this.peak) this.peak = this.active
        void runExecFile(file, args, {
          ...options,
          timeoutMs: options.timeoutMs ?? this.defaultTimeoutMs
        }).then((result) => {
          this.active--
          this.pump()
          resolve(result)
        })
      }

      if (this.active < this.maxConcurrent) {
        execute()
        return
      }

      const task: QueuedTask = {
        run: execute,
        cancel: () => resolve({ stdout: '', stderr: '', exitCode: -1, aborted: true, error: 'Aborted while queued' }),
        signal: options.signal
      }
      if (options.signal) {
        const onAbort = () => {
          const idx = this.queue.indexOf(task)
          if (idx !== -1) {
            this.queue.splice(idx, 1)
            task.cancel()
          }
        }
        task.onAbort = onAbort
        options.signal.addEventListener('abort', onAbort, { once: true })
      }
      this.queue.push(task)
    })
  }

  private pump(): void {
    while (this.active < this.maxConcurrent && this.queue.length > 0) {
      const next = this.queue.shift()!
      if (next.signal && next.onAbort) next.signal.removeEventListener('abort', next.onAbort)
      next.run()
    }
  }
}

function runExecFile(file: string, args: readonly string[], options: ExecOptions): Promise<ExecResult> {
  return new Promise<ExecResult>((resolve) => {
    const timeoutMs = options.timeoutMs ?? 5000
    const maxBuffer = options.maxBuffer ?? DEFAULT_MAX_BUFFER
    let settled = false
    const finish = (result: ExecResult) => {
      if (settled) return
      settled = true
      resolve(result)
    }

    try {
      execFile(
        file,
        [...args],
        {
          cwd: options.cwd,
          timeout: timeoutMs,
          maxBuffer,
          signal: options.signal,
          env: options.env,
          windowsHide: true,
          encoding: 'utf8'
        },
        (error, stdout, stderr) => {
          const out = typeof stdout === 'string' ? stdout : String(stdout ?? '')
          const errOut = typeof stderr === 'string' ? stderr : String(stderr ?? '')
          if (!error) {
            finish({ stdout: out, stderr: errOut, exitCode: 0 })
            return
          }
          const err = error as NodeJS.ErrnoException & { killed?: boolean; signal?: string; code?: number | string }
          const aborted = Boolean(options.signal?.aborted || err.name === 'AbortError' || err.code === 'ABORT_ERR')
          const timedOut = !aborted && Boolean(err.killed && err.signal === 'SIGTERM')
          const exitCode = typeof err.code === 'number' ? err.code : -1
          finish({
            stdout: out,
            stderr: errOut,
            exitCode,
            ...(timedOut ? { timedOut: true } : {}),
            ...(aborted ? { aborted: true } : {}),
            error: timedOut ? `Timed out after ${timeoutMs}ms` : aborted ? 'Aborted' : err.message
          })
        }
      )
    } catch (error) {
      finish({
        stdout: '',
        stderr: '',
        exitCode: -1,
        error: error instanceof Error ? error.message : String(error)
      })
    }
  })
}

export function createExecLimiter(maxConcurrent = 2, defaultTimeoutMs = 5000): ExecLimiter {
  return new ExecLimiter(maxConcurrent, defaultTimeoutMs)
}

/** Parses JSON output from Orca CLI (`{ ok, result }` or plain JSON). */
export function parseJsonOutput<T>(stdout: string): T | null {
  const trimmed = stdout.trim()
  if (!trimmed) return null
  try {
    return JSON.parse(trimmed) as T
  } catch {
    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T
      } catch {
        return null
      }
    }
    return null
  }
}

/**
 * Extracts a clean, human-readable error message from a failed Orca CLI invocation.
 * Orca CLI `--json` writes structured `{ ok: false, error: { code, message } }` to stdout,
 * so we inspect parsed JSON before stderr and never leak Node's raw `Command failed: /path/...` dump.
 */
export function extractCliErrorMessage(
  res: Pick<ExecResult, 'stdout' | 'stderr' | 'error' | 'exitCode'>,
  fallback = 'Orca CLI command failed.'
): string {
  const parsed =
    parseJsonOutput<{ error?: { code?: string; message?: string }; message?: string }>(res.stdout) ??
    parseJsonOutput<{ error?: { code?: string; message?: string }; message?: string }>(res.stderr)
  const jsonMsg = parsed?.error?.message?.trim() || parsed?.message?.trim()
  if (jsonMsg) return jsonMsg

  const rawStderr = res.stderr.trim()
  if (rawStderr) {
    const lines = rawStderr
      .split(/\r?\n/)
      .map((l) => l.trim().replace(/^error:\s*[a-z0-9_-]+:\s*/i, ''))
      .filter(Boolean)
    if (lines.length > 0) return lines.join(' — ')
  }

  const rawStdout = res.stdout.trim()
  if (rawStdout && !rawStdout.startsWith('{')) return rawStdout

  const errStr = (res.error ?? '').trim()
  if (errStr && !/^Command failed:\s/i.test(errStr)) return errStr
  return `${fallback} (exit code ${res.exitCode})`
}
