#!/usr/bin/env node
// Zero-dependency local collaboration CLI for OrcaWorld.
// Respects ORCA_TEAM_HOME (default ~/.orca-team), uses atomic file writes and strict input validation.

import { randomBytes } from 'node:crypto'
import { appendFile, mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'

const DEMAND_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/
const DISCUSSION_PHASES = new Set(['brief', 'discuss', 'challenge', 'agree', 'decision'])

const DEFAULT_TEAM_CONFIG = {
  version: 2,
  activeTeamId: '',
  teams: []
}

class CliError extends Error {
  constructor(message) {
    super(message)
    this.name = 'CliError'
  }
}

function teamHome() {
  const env = process.env.ORCA_TEAM_HOME?.trim()
  return resolve(env || join(homedir(), '.orca-team'))
}

function demandsRoot() {
  return join(teamHome(), 'demands')
}

function validateDemandId(id) {
  if (typeof id !== 'string' || !DEMAND_ID_RE.test(id) || id === '.' || id === '..' || id.includes('..')) {
    throw new CliError(`Invalid demand id "${String(id ?? '')}". Use letters, digits, ".", "_", or "-".`)
  }
  return id
}

function demandDir(demandId) {
  const safeId = validateDemandId(demandId)
  const root = demandsRoot()
  const dir = resolve(root, safeId)
  if (!dir.startsWith(root + sep)) {
    throw new CliError(`Invalid demand path for "${safeId}".`)
  }
  return dir
}

async function assertDemandExists(demandId) {
  const dir = demandDir(demandId)
  try {
    const info = await stat(join(dir, 'brief.json'))
    if (!info.isFile()) throw new Error('not a file')
  } catch {
    throw new CliError(`Demand "${demandId}" does not exist. Create it first with "team-ctl demand create".`)
  }
  return dir
}

async function writeJsonAtomic(filePath, data) {
  const dir = dirname(filePath)
  await mkdir(dir, { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`
  const payload = JSON.stringify(data, null, 2) + '\n'
  try {
    await writeFile(tmpPath, payload, 'utf8')
    await rename(tmpPath, filePath)
  } catch (error) {
    await unlink(tmpPath).catch(() => undefined)
    throw error
  }
}

async function appendJsonl(filePath, record) {
  await mkdir(dirname(filePath), { recursive: true })
  const line = JSON.stringify(record) + '\n'
  await appendFile(filePath, line, 'utf8')
}

async function touchBriefUpdatedAt(dir, ts) {
  const briefPath = join(dir, 'brief.json')
  try {
    const raw = await readFile(briefPath, 'utf8')
    const brief = JSON.parse(raw)
    if (brief && typeof brief === 'object') {
      brief.updatedAt = ts
      await writeJsonAtomic(briefPath, brief)
    }
  } catch {
    // Non-fatal: keep primary write intact if brief cannot be touched.
  }
}

function parseFlags(argv, allowed) {
  const allowedSet = new Set(allowed)
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith('--')) {
      throw new CliError(`Unexpected positional argument "${token}".`)
    }
    const eqIndex = token.indexOf('=')
    let key
    let value
    if (eqIndex !== -1) {
      key = token.slice(2, eqIndex)
      value = token.slice(eqIndex + 1)
    } else {
      key = token.slice(2)
      if (i + 1 >= argv.length) throw new CliError(`Missing value for --${key}.`)
      const next = argv[i + 1]
      if (next.startsWith('--')) throw new CliError(`Missing value for --${key}.`)
      value = next
      i++
    }
    if (!allowedSet.has(key)) {
      throw new CliError(`Unknown option "--${key}".`)
    }
    if (Object.hasOwn(flags, key)) {
      throw new CliError(`Duplicate option "--${key}".`)
    }
    flags[key] = value
  }
  return flags
}

function requireNonEmpty(flags, key) {
  const value = flags[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new CliError(`Missing required option --${key}.`)
  }
  return value.trim()
}

function parseOptionalInt(flags, key, { positive = false } = {}) {
  if (flags[key] === undefined) return undefined
  const raw = String(flags[key]).trim()
  if (!/^-?\d+$/.test(raw)) {
    throw new CliError(`Option --${key} must be an integer, got "${raw}".`)
  }
  const n = Number(raw)
  if (!Number.isSafeInteger(n)) {
    throw new CliError(`Option --${key} is out of range: "${raw}".`)
  }
  if (positive && n <= 0) {
    throw new CliError(`Option --${key} must be a positive integer, got "${raw}".`)
  }
  return n
}

function parseOptionalBool(flags, key) {
  if (flags[key] === undefined) return undefined
  const raw = String(flags[key]).trim().toLowerCase()
  if (raw === 'true') return true
  if (raw === 'false') return false
  throw new CliError(`Option --${key} must be "true" or "false", got "${flags[key]}".`)
}

function makeDemandId(title) {
  const now = new Date()
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
    '-',
    String(now.getUTCHours()).padStart(2, '0'),
    String(now.getUTCMinutes()).padStart(2, '0'),
    String(now.getUTCSeconds()).padStart(2, '0')
  ].join('')
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  const rand = randomBytes(3).toString('hex')
  return slug ? `dem-${stamp}-${slug}-${rand}` : `dem-${stamp}-${rand}`
}

function makeEntryId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`
}

async function cmdRoster(argv) {
  if (argv.length > 0) parseFlags(argv, [])
  const configPath = join(teamHome(), 'team.json')
  try {
    const raw = await readFile(configPath, 'utf8')
    const parsed = JSON.parse(raw)
    return parsed
  } catch (error) {
    if (error && error.code === 'ENOENT') return DEFAULT_TEAM_CONFIG
    throw new CliError(`Failed to read ${configPath}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

async function cmdDemandCreate(argv) {
  const flags = parseFlags(argv, ['title', 'lead', 'item', 'id', 'team', 'team-name'])
  const title = requireNonEmpty(flags, 'title')
  const leadBot = requireNonEmpty(flags, 'lead')
  const itemNumber = parseOptionalInt(flags, 'item', { positive: true })
  const teamId = flags.team !== undefined && flags.team.trim() !== '' ? flags.team.trim() : undefined
  const teamName = flags['team-name'] !== undefined && flags['team-name'].trim() !== '' ? flags['team-name'].trim() : undefined
  const demandId = flags.id ? validateDemandId(flags.id.trim()) : makeDemandId(title)
  const dir = demandDir(demandId)
  const briefPath = join(dir, 'brief.json')

  try {
    await stat(briefPath)
    throw new CliError(`Demand "${demandId}" already exists.`)
  } catch (error) {
    if (error instanceof CliError) throw error
  }

  const now = Date.now()
  const brief = {
    id: demandId,
    title,
    leadBot,
    ...(teamId ? { teamId } : {}),
    ...(teamName ? { teamName } : {}),
    status: 'discussing',
    round: 1,
    ...(itemNumber !== undefined ? { itemNumber } : {}),
    createdAt: now,
    updatedAt: now
  }

  await writeJsonAtomic(briefPath, brief)
  return { ok: true, demandId, dir }
}

async function cmdDiscuss(argv) {
  const flags = parseFlags(argv, ['demand', 'role', 'author', 'text', 'phase'])
  const demandId = validateDemandId(requireNonEmpty(flags, 'demand'))
  const role = requireNonEmpty(flags, 'role')
  const author = requireNonEmpty(flags, 'author')
  const content = requireNonEmpty(flags, 'text')
  const phase = (flags.phase ?? 'discuss').trim()
  if (!DISCUSSION_PHASES.has(phase)) {
    throw new CliError(`Invalid --phase "${phase}". Expected one of: ${[...DISCUSSION_PHASES].join(', ')}.`)
  }

  const dir = await assertDemandExists(demandId)
  const ts = Date.now()
  const entry = {
    id: makeEntryId('disc'),
    ts,
    role,
    author,
    phase,
    content
  }
  await appendJsonl(join(dir, 'discussion.jsonl'), entry)
  await touchBriefUpdatedAt(dir, ts)
  return { ok: true, demandId, entry }
}

function parseConsensusTask(raw, index) {
  const trimmed = raw.trim()
  const id = `task-${index + 1}`
  const colonIdx = trimmed.indexOf(':')
  if (colonIdx > 0 && colonIdx <= 32) {
    const ownerRole = trimmed.slice(0, colonIdx).trim()
    const title = trimmed.slice(colonIdx + 1).trim()
    if (ownerRole && title && !/[|\r\n]/.test(ownerRole)) {
      return { id, title, ownerRole, status: 'pending' }
    }
  }
  return { id, title: trimmed, ownerRole: 'member', status: 'pending' }
}

async function cmdConsensus(argv) {
  const flags = parseFlags(argv, ['demand', 'repos', 'tasks', 'criteria'])
  const demandId = validateDemandId(requireNonEmpty(flags, 'demand'))
  const reposRaw = requireNonEmpty(flags, 'repos')
  const tasksRaw = requireNonEmpty(flags, 'tasks')
  const criteriaRaw = requireNonEmpty(flags, 'criteria')

  const targetRepos = reposRaw.split(',').map((s) => s.trim()).filter(Boolean)
  const taskItems = tasksRaw.split('|').map((s) => s.trim()).filter(Boolean)
  const acceptanceCriteria = criteriaRaw.split('|').map((s) => s.trim()).filter(Boolean)

  if (targetRepos.length === 0) throw new CliError('Option --repos must contain at least one repository.')
  if (taskItems.length === 0) throw new CliError('Option --tasks must contain at least one task.')
  if (acceptanceCriteria.length === 0) throw new CliError('Option --criteria must contain at least one acceptance criterion.')

  const dir = await assertDemandExists(demandId)
  const agreedAt = Date.now()
  const consensus = {
    targetRepos,
    tasks: taskItems.map((item, idx) => parseConsensusTask(item, idx)),
    acceptanceCriteria,
    agreedAt
  }

  await writeJsonAtomic(join(dir, 'consensus.json'), consensus)
  await touchBriefUpdatedAt(dir, agreedAt)
  return { ok: true, demandId, consensus }
}

async function cmdWork(argv) {
  const flags = parseFlags(argv, ['demand', 'role', 'step', 'summary', 'command', 'exit-code', 'tag'])
  const demandId = validateDemandId(requireNonEmpty(flags, 'demand'))
  const role = requireNonEmpty(flags, 'role')
  const step = requireNonEmpty(flags, 'step')
  const summary = requireNonEmpty(flags, 'summary')
  const command = flags.command !== undefined ? flags.command.trim() : undefined
  const exitCode = parseOptionalInt(flags, 'exit-code')
  const tag = flags.tag !== undefined ? flags.tag.trim() : undefined

  const dir = await assertDemandExists(demandId)
  const ts = Date.now()
  const entry = {
    id: makeEntryId('work'),
    ts,
    role,
    step,
    summary,
    ...(command ? { command } : {}),
    ...(exitCode !== undefined ? { exitCode } : {}),
    ...(tag ? { tag } : {})
  }

  await appendJsonl(join(dir, 'work-ledger.jsonl'), entry)
  await touchBriefUpdatedAt(dir, ts)
  return { ok: true, demandId, entry }
}

async function cmdDelivery(argv) {
  const flags = parseFlags(argv, ['demand', 'repo-name', 'repo-path', 'branch', 'worktree', 'base', 'test-summary', 'test-passed'])
  const demandId = validateDemandId(requireNonEmpty(flags, 'demand'))
  const repoName = requireNonEmpty(flags, 'repo-name')
  const repoPath = requireNonEmpty(flags, 'repo-path')
  const branch = requireNonEmpty(flags, 'branch')
  const worktreePath = flags.worktree !== undefined && flags.worktree.trim() !== '' ? flags.worktree.trim() : undefined
  const baseBranch = flags.base !== undefined && flags.base.trim() !== '' ? flags.base.trim() : undefined
  const testSummary = flags['test-summary'] !== undefined && flags['test-summary'].trim() !== '' ? flags['test-summary'].trim() : undefined
  const testPassed = parseOptionalBool(flags, 'test-passed')

  const dir = await assertDemandExists(demandId)
  const updatedAt = Date.now()
  const delivery = {
    repoName,
    repoPath,
    ...(worktreePath ? { worktreePath } : {}),
    branch,
    ...(baseBranch ? { baseBranch } : {}),
    ...(testSummary ? { testSummary } : {}),
    ...(testPassed !== undefined ? { testPassed } : {}),
    updatedAt
  }

  await writeJsonAtomic(join(dir, 'delivery.json'), delivery)
  await touchBriefUpdatedAt(dir, updatedAt)
  return { ok: true, demandId, delivery }
}

function usage() {
  return [
    'Usage: team-ctl <command> [options]',
    '',
    'Commands:',
    '  roster',
    '  demand create --title <t> --lead <bot> [--team <teamId> --team-name <name> --item <n>]',
    '  discuss --demand <id> --role <role> --author <name> --text <msg> [--phase <phase>]',
    '  consensus --demand <id> --repos <r1,r2> --tasks <t1|t2> --criteria <c1|c2>',
    '  work --demand <id> --role <role> --step <s> --summary <sum> [--command <cmd> --exit-code <n> --tag <t>]',
    '  delivery --demand <id> --repo-name <n> --repo-path <p> --branch <b> [--worktree <w> --base <base> --test-summary <s> --test-passed true|false]'
  ].join('\n')
}

async function main() {
  const args = process.argv.slice(2)
  if (args.length === 0 || args[0] === '-h' || args[0] === '--help') {
    process.stdout.write(usage() + '\n')
    return
  }

  const [cmd, ...rest] = args
  let result
  if (cmd === 'roster') {
    result = await cmdRoster(rest)
  } else if (cmd === 'demand') {
    const [sub, ...subRest] = rest
    if (sub !== 'create') throw new CliError(`Unknown demand subcommand "${String(sub ?? '')}". Expected "create".`)
    result = await cmdDemandCreate(subRest)
  } else if (cmd === 'discuss') {
    result = await cmdDiscuss(rest)
  } else if (cmd === 'consensus') {
    result = await cmdConsensus(rest)
  } else if (cmd === 'work') {
    result = await cmdWork(rest)
  } else if (cmd === 'delivery') {
    result = await cmdDelivery(rest)
  } else {
    throw new CliError(`Unknown command "${cmd}".`)
  }

  process.stdout.write(JSON.stringify(result, null, 2) + '\n')
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  process.stderr.write(JSON.stringify({ ok: false, error: message }) + '\n')
  process.exit(1)
})
