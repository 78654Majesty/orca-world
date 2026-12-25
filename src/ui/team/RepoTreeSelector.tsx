import { useState } from 'react'
import type {
  BoundRepo,
  TargetSelection,
  TeamDefinition,
  WorkspaceRepoGroup
} from '../../shared/team-contract.ts'
import { useI18n } from './i18n.ts'

export type GroupSelectionState = 'none' | 'partial' | 'all'

export function getGroupSelectionState(
  group: WorkspaceRepoGroup,
  selectedPaths: ReadonlySet<string>
): GroupSelectionState {
  if (group.repos.length === 0) return 'none'
  let count = 0
  for (const r of group.repos) {
    if (selectedPaths.has(r.repoPath)) count++
  }
  if (count === 0) return 'none'
  if (count === group.repos.length) return 'all'
  return 'partial'
}

export function toggleGroupSelection(
  group: WorkspaceRepoGroup,
  selectedPaths: ReadonlySet<string>
): Set<string> {
  const next = new Set(selectedPaths)
  const current = getGroupSelectionState(group, selectedPaths)
  if (current === 'all') {
    for (const r of group.repos) next.delete(r.repoPath)
  } else {
    for (const r of group.repos) next.add(r.repoPath)
  }
  return next
}

export function toggleRepoSelection(
  repoPath: string,
  selectedPaths: ReadonlySet<string>
): Set<string> {
  const next = new Set(selectedPaths)
  if (next.has(repoPath)) next.delete(repoPath)
  else next.add(repoPath)
  return next
}

export function buildTargetSelections(
  groups: WorkspaceRepoGroup[],
  selectedPaths: ReadonlySet<string>
): { targetRepos: string[]; targetSelections: TargetSelection[] } {
  const targetSelections: TargetSelection[] = []
  const targetRepos: string[] = []
  const seenNames = new Set<string>()

  for (const group of groups) {
    const picked = group.repos.filter((r) => selectedPaths.has(r.repoPath))
    if (picked.length === 0) continue
    const mode: 'all' | 'partial' = picked.length === group.repos.length ? 'all' : 'partial'
    targetSelections.push({
      workspaceName: group.workspaceName,
      workspacePath: group.workspacePath,
      mode,
      repos: picked.map((r) => ({
        repoName: r.repoName,
        repoPath: r.repoPath,
        isGit: r.isGit
      }))
    })
    if (mode === 'all' && group.repos.length > 1) {
      if (!seenNames.has(group.workspaceName)) {
        seenNames.add(group.workspaceName)
        targetRepos.push(group.workspaceName)
      }
    }
    for (const r of picked) {
      if (!seenNames.has(r.repoName)) {
        seenNames.add(r.repoName)
        targetRepos.push(r.repoName)
      }
    }
  }
  return { targetRepos, targetSelections }
}

/** Merges scanned workspace groups with any repos already bound on a team so nothing disappears offline. */
export function mergeGroupsWithTeamRepos(
  scannedGroups: WorkspaceRepoGroup[],
  team: TeamDefinition | null
): WorkspaceRepoGroup[] {
  const byWsPath = new Map<string, WorkspaceRepoGroup>()
  for (const g of scannedGroups) {
    byWsPath.set(g.workspacePath, { ...g, repos: [...g.repos] })
  }
  for (const role of team?.roles ?? []) {
    for (const repo of role.repos) {
      const existing = byWsPath.get(repo.workspacePath)
      if (existing) {
        if (!existing.repos.some((r) => r.repoPath === repo.repoPath)) {
          existing.repos.push({ ...repo })
        }
      } else {
        byWsPath.set(repo.workspacePath, {
          workspaceName: repo.workspaceName,
          workspacePath: repo.workspacePath,
          kind: repo.workspacePath === repo.repoPath ? 'repo' : 'folder',
          isGit: repo.isGit,
          repos: [{ ...repo }]
        })
      }
    }
  }
  return [...byWsPath.values()].sort((a, b) => a.workspaceName.localeCompare(b.workspaceName))
}

export interface RepoTreeSelectorProps {
  groups: WorkspaceRepoGroup[]
  selectedPaths: ReadonlySet<string>
  onChangeSelected: (next: Set<string>) => void
  /** Optional map of repoPath -> testCmd when editing role bindings. */
  testCmdByPath?: ReadonlyMap<string, string>
  onChangeTestCmd?: (repoPath: string, testCmd: string) => void
  allowTestCmd?: boolean
  emptyText?: string
  defaultExpanded?: boolean
}

export function RepoTreeSelector({
  groups,
  selectedPaths,
  onChangeSelected,
  testCmdByPath,
  onChangeTestCmd,
  allowTestCmd = false,
  emptyText,
  defaultExpanded = false
}: RepoTreeSelectorProps) {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState<Set<string>>(() =>
    defaultExpanded ? new Set(groups.map((g) => g.workspacePath)) : new Set()
  )

  const toggleExpand = (wsPath: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(wsPath)) next.delete(wsPath)
      else next.add(wsPath)
      return next
    })
  }

  if (groups.length === 0) {
    return <div className="tw-empty" style={{ padding: '16px 12px' }}>{emptyText ?? t('tree.emptyDefault')}</div>
  }

  return (
    <div className="tw-tree-list">
      {groups.map((group) => {
        const state = getGroupSelectionState(group, selectedPaths)
        const selectedCount = group.repos.filter((r) => selectedPaths.has(r.repoPath)).length
        const isOpen = expanded.has(group.workspacePath)

        return (
          <div key={group.workspacePath} className="tw-tree-group">
            <div className="tw-tree-group-head">
              <div className="tw-row" style={{ gap: 6, minWidth: 0, flex: 1, flexWrap: 'nowrap' }}>
                <button
                  type="button"
                  className="tw-tree-caret"
                  aria-expanded={isOpen}
                  onClick={() => toggleExpand(group.workspacePath)}
                >
                  {isOpen ? '▾' : '▸'}
                </button>
                <input
                  type="checkbox"
                  checked={state === 'all'}
                  ref={(el) => {
                    if (el) el.indeterminate = state === 'partial'
                  }}
                  onChange={() => onChangeSelected(toggleGroupSelection(group, selectedPaths))}
                />
                <button
                  type="button"
                  className="tw-tree-title-btn"
                  onClick={() => toggleExpand(group.workspacePath)}
                  title={group.workspacePath}
                >
                  <span>{group.kind === 'folder' ? '📁 ' : '⎇ '}</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {group.workspaceName}
                  </span>
                </button>
              </div>

              <span
                className={`tw-badge ${
                  state === 'all' ? 'tw-badge-spruce' : state === 'partial' ? 'tw-badge-terracotta' : ''
                }`}
              >
                {state === 'partial'
                  ? t('tree.partialBadge', { selected: selectedCount, total: group.repos.length })
                  : state === 'all'
                    ? group.repos.length > 1
                      ? t('tree.allMultiBadge', { total: group.repos.length })
                      : t('tree.allSingleBadge')
                    : group.isGit
                      ? group.repos.length > 1
                        ? t('tree.subAppCount', { total: group.repos.length })
                        : t('tree.gitRepo')
                      : t('tree.nonGitDir')}
              </span>
            </div>

            {isOpen ? (
              <div className="tw-tree-children">
                {group.repos.map((repo: BoundRepo) => {
                  const checked = selectedPaths.has(repo.repoPath)
                  return (
                    <div key={repo.repoPath} className="tw-tree-repo">
                      <label className="tw-row-between" style={{ cursor: 'pointer' }}>
                        <span className="tw-row" style={{ gap: 7, minWidth: 0 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onChangeSelected(toggleRepoSelection(repo.repoPath, selectedPaths))}
                          />
                          <span style={{ fontWeight: 600, fontSize: 12.5 }}>{repo.repoName}</span>
                          {!repo.isGit ? <span className="tw-badge">{t('tree.nonGitShort')}</span> : null}
                        </span>
                      </label>

                      {allowTestCmd && checked && onChangeTestCmd ? (
                        <input
                          className="tw-input"
                          style={{ fontSize: 11.5, padding: '4px 8px', fontFamily: 'var(--tw-font-mono)' }}
                          placeholder={t('tree.testCmdPlaceholder')}
                          value={testCmdByPath?.get(repo.repoPath) ?? ''}
                          onChange={(e) => onChangeTestCmd(repo.repoPath, e.target.value)}
                        />
                      ) : null}
                    </div>
                  )
                })}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
