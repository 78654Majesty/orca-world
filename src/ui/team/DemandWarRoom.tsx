import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DemandSnapshot, TeamConfig, TeamSnapshotPayload } from '../../shared/team-contract.ts'
import { useI18n } from './i18n.ts'
import { InspectorDrawer } from './InspectorDrawer.tsx'
import { PixelSelect } from './PixelSelect.tsx'
import { SpotlightCard } from './SpotlightCard.tsx'
import { SwimlaneGraph } from './SwimlaneGraph.tsx'
import {
  buildHistoryOwnershipTree,
  buildOwnerFilterGroups,
  buildSwimlaneModel,
  computeHudCounts,
  computeQuestProgress,
  demandStatusBadge,
  filterDemands,
  formatDemandTime,
  groupDemandsForDashboard,
  humanizeWorkspaceLabel,
  isNeedsYouVersionLocked,
  mergeDemandDetail,
  plainTextPreview,
  resolveDemandTeamName,
  resolveHistoryGroupExpanded,
  type DemandSourceFilter,
  type DemandStatusFilter,
  type InspectorTarget,
  type SubmittedNeedsYouMap,
  type SubmittedNeedsYouRecord,
  type TeamClient
} from './team-client.ts'

export interface DemandWarRoomProps {
  snapshot: TeamSnapshotPayload | null
  config: TeamConfig | null
  narrow: boolean
  client: TeamClient
  selectedDemandId: string | null
  submittedDecisions?: SubmittedNeedsYouMap
  onDecisionSubmitted?: (record: SubmittedNeedsYouRecord) => void
  onSelectDemand: (id: string | null) => void
  onRefresh: () => Promise<void>
  onOpenNewDemand: () => void
}

const DEFAULT_VISIBLE_HISTORY_ROWS = 6

function collectPrimaryRepoLabel(d: DemandSnapshot): string | null {
  if (d.delivery) {
    const label = humanizeWorkspaceLabel(d.delivery.repoPath, d.delivery.branch, d.delivery.repoName)
    if (label) return label
  }
  for (const sel of d.brief.targetSelections ?? []) {
    if (sel.mode === 'all' && sel.repos.length > 1) return `${sel.workspaceName} (${sel.repos.length})`
    if (sel.repos[0]?.repoName) return sel.repos[0].repoName
  }
  if (d.brief.targetRepos?.[0]) return d.brief.targetRepos[0]
  if (d.consensus?.targetRepos?.[0]) return d.consensus.targetRepos[0]
  return null
}

function buildTooltipSummary(d: DemandSnapshot): string {
  const preview =
    plainTextPreview(d.brief.latestSummary) ||
    plainTextPreview(d.discussions[d.discussions.length - 1]?.content) ||
    plainTextPreview(d.brief.description) ||
    plainTextPreview(d.workLedger[d.workLedger.length - 1]?.summary)
  if (!preview || preview === d.brief.title) return d.brief.title
  return `${d.brief.title}\n${preview}`
}

function compactMetricLabel(d: DemandSnapshot): string | null {
  if (d.gitSummary) {
    if (!d.gitSummary.isGit) {
      const count = d.gitSummary.recentFiles?.length ?? d.gitSummary.totalFiles
      return count > 0 ? `${count} DOC` : null
    }
    if (d.gitSummary.totalFiles > 0) {
      return `+${d.gitSummary.totalAdditions}/-${d.gitSummary.totalDeletions}`
    }
  }
  const totalEntries = d.discussions.length + d.workLedger.length
  if (totalEntries > 0) return `${totalEntries} LOG`
  return null
}

function pad2(n: number): string {
  return String(Math.max(0, n)).padStart(2, '0')
}

export function DemandWarRoom({
  snapshot,
  config,
  narrow,
  client,
  selectedDemandId,
  submittedDecisions = {},
  onDecisionSubmitted,
  onSelectDemand,
  onRefresh,
  onOpenNewDemand
}: DemandWarRoomProps) {
  const { lang, t } = useI18n()
  const [selectedTarget, setSelectedTarget] = useState<InspectorTarget | null>(null)
  const [statusFilter, setStatusFilter] = useState<DemandStatusFilter>('all')
  const [sourceFilter, setSourceFilter] = useState<DemandSourceFilter>('all')
  const [teamFilter, setTeamFilter] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [historyUserCollapsed, setHistoryUserCollapsed] = useState<boolean | null>(null)
  const [showAllHistory, setShowAllHistory] = useState(false)
  const [collapsedOwners, setCollapsedOwners] = useState<Set<string>>(() => new Set())

  // On-demand detail enrichment state
  const [detailById, setDetailById] = useState<Record<string, DemandSnapshot>>({})
  const [detailLoading, setDetailLoading] = useState(false)
  const detailAbortRef = useRef<AbortController | null>(null)
  const [jumpBusy, setJumpBusy] = useState(false)
  const [jumpNotice, setJumpNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null)

  const demands = snapshot?.demands ?? []
  const cachedCurrent: DemandSnapshot | null = selectedDemandId
    ? (demands.find((d) => d.brief.id === selectedDemandId) ?? null)
    : null
  const detailCurrent: DemandSnapshot | null = selectedDemandId ? (detailById[selectedDemandId] ?? null) : null
  const current: DemandSnapshot | null = useMemo(
    () => mergeDemandDetail(cachedCurrent, detailCurrent),
    [cachedCurrent, detailCurrent]
  )

  const loadDemandDetail = useCallback(
    async (demandId: string) => {
      detailAbortRef.current?.abort()
      const ac = new AbortController()
      detailAbortRef.current = ac
      setDetailLoading(true)
      const res = await client.request('demands.getDetail', { demandId }, { signal: ac.signal, timeoutMs: 12_000 })
      if (ac.signal.aborted) return
      setDetailLoading(false)
      if (res.ok && res.result.demand) {
        setDetailById((prev) => ({ ...prev, [demandId]: res.result.demand }))
      }
    },
    [client]
  )

  const liveUpdatedAt = cachedCurrent?.brief.updatedAt ?? 0
  const liveStatus = cachedCurrent?.brief.status ?? ''
  const liveVersion = cachedCurrent?.brief.itemVersion ?? -1

  useEffect(() => {
    setJumpNotice(null)
    if (!selectedDemandId) {
      detailAbortRef.current?.abort()
      setDetailLoading(false)
      return
    }
    void loadDemandDetail(selectedDemandId)
    return () => {
      detailAbortRef.current?.abort()
    }
  }, [selectedDemandId, liveUpdatedAt, liveStatus, liveVersion, loadDemandDetail])

  const handleRefreshDetail = useCallback(async () => {
    await onRefresh()
    if (selectedDemandId) {
      await loadDemandDetail(selectedDemandId)
    }
  }, [onRefresh, selectedDemandId, loadDemandDetail])

  // Keep open demand detail synced while its Needs You submission is pending Bot update
  const activeSubmittedLock = current ? isNeedsYouVersionLocked(submittedDecisions, current.brief) : null
  const activeSyncKey = activeSubmittedLock
    ? `${activeSubmittedLock.demandId}:${activeSubmittedLock.version}:${activeSubmittedLock.submittedAt}`
    : ''
  useEffect(() => {
    if (!activeSyncKey || !selectedDemandId) return
    let ticks = 0
    const MAX_TICKS = 10
    const timer = window.setInterval(() => {
      ticks += 1
      void loadDemandDetail(selectedDemandId)
      if (ticks >= MAX_TICKS) {
        window.clearInterval(timer)
      }
    }, 2000)
    return () => {
      window.clearInterval(timer)
    }
  }, [activeSyncKey, selectedDemandId, loadDemandDetail])

  const handleOpenWorkspace = useCallback(
    async (demand: DemandSnapshot) => {
      const workspaceId = demand.brief.worktreeId || demand.delivery?.worktreeId
      const repoPath = demand.delivery?.repoPath || demand.brief.workspacePath || demand.gitSummary?.repoPath
      if (!workspaceId && !repoPath) return
      setJumpBusy(true)
      setJumpNotice(null)
      const res = await client.request('team.openWorkspace', {
        ...(workspaceId ? { workspaceId } : {}),
        ...(repoPath ? { repoPath } : {})
      })
      setJumpBusy(false)
      if (!res.ok) {
        setJumpNotice({ kind: 'warn', text: t('notice.workspaceOpenFailed', { reason: res.error.message }) })
      } else if (!res.result.opened) {
        setJumpNotice({
          kind: 'warn',
          text: t('notice.workspaceOpenFailed', { reason: res.result.reason ?? 'workspace.open unavailable' })
        })
      } else {
        setJumpNotice({ kind: 'ok', text: t('notice.workspaceOpened') })
      }
    },
    [client, t]
  )

  const ownerFilterGroups = useMemo(
    () => buildOwnerFilterGroups(demands, config, lang),
    [demands, config, lang]
  )

  const sourceOptions = useMemo(
    () => [
      { value: 'all', label: t('filter.sourceAll') },
      { value: 'team', label: t('filter.sourceTeam') },
      { value: 'orca-bot', label: t('filter.sourceBot') },
      { value: 'orca-workspace', label: t('filter.sourceWorkspace') }
    ],
    [t]
  )

  const filteredDemands = useMemo(
    () => filterDemands(demands, config, { statusFilter, sourceFilter, teamFilter, query }),
    [demands, config, statusFilter, sourceFilter, teamFilter, query]
  )

  const groupedSections = useMemo(() => groupDemandsForDashboard(filteredDemands), [filteredDemands])
  const hudCounts = useMemo(() => computeHudCounts(demands), [demands])

  const resolvePartyTag = (d: DemandSnapshot): string => {
    if (d.brief.source === 'orca-workspace') {
      return d.brief.agentType ? d.brief.leadBot : d.brief.teamName || d.delivery?.repoName || t('home.workspaceSessionLead')
    }
    return resolveDemandTeamName(d, config, lang)
  }

  const handleDismissDemo = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await client.request('demands.dismissDemo', {})
    setSelectedTarget(null)
    onSelectDemand(null)
    await onRefresh()
  }

  const toggleOwnerGroup = (ownerKey: string) => {
    setCollapsedOwners((prev) => {
      const next = new Set(prev)
      if (next.has(ownerKey)) next.delete(ownerKey)
      else next.add(ownerKey)
      return next
    })
  }

  // -------------------------------------------------------------------------
  // Home View: 8-bit Quest Log Dashboard
  // -------------------------------------------------------------------------
  if (!current) {
    const needsGroup = groupedSections.find((s) => s.key === 'needs_you')?.items ?? []
    const activeGroup = groupedSections.find((s) => s.key === 'active')?.items ?? []
    const clearedGroup = groupedSections.find((s) => s.key === 'idle_delivered')?.items ?? []

    const historyExpanded = resolveHistoryGroupExpanded(historyUserCollapsed, {
      statusFilter,
      query,
      needsYouCount: needsGroup.length,
      activeCount: activeGroup.length,
      idleDeliveredCount: clearedGroup.length
    })

    const forceFullHistory =
      showAllHistory ||
      statusFilter === 'delivered' ||
      statusFilter === 'idle' ||
      query.trim().length > 0 ||
      (needsGroup.length === 0 && activeGroup.length === 0)

    const fullHistoryTree = buildHistoryOwnershipTree(clearedGroup, config, lang)

    // When showing default expanded history with many items, show the newest ~6 rows across top groups + "展开全部" button
    const visibleHistoryTree = (() => {
      if (forceFullHistory || clearedGroup.length <= DEFAULT_VISIBLE_HISTORY_ROWS) {
        return fullHistoryTree
      }
      const out: typeof fullHistoryTree = []
      let budget = DEFAULT_VISIBLE_HISTORY_ROWS
      for (const grp of fullHistoryTree) {
        if (budget <= 0) break
        const slice = grp.items.slice(0, budget)
        out.push({ ...grp, items: slice })
        budget -= slice.length
      }
      return out
    })()

    const hasHiddenHistory = !forceFullHistory && clearedGroup.length > DEFAULT_VISIBLE_HISTORY_ROWS

    const toggleHudFilter = (target: Exclude<DemandStatusFilter, 'all'>) => {
      setStatusFilter((prev) => (prev === target ? 'all' : target))
    }

    return (
      <div className="tw-home-page">
        <div className="tw-home-inner">
          {/* Row 2: 4-Cell Clickable 8-bit HUD + Custom Pixel Dropdown Filter Bar */}
          <div className="tw-hud-toolbar">
            <div className="tw-px-hud cols-4" role="tablist" aria-label={t('filter.byStatusAria')}>
              <button
                type="button"
                role="tab"
                aria-selected={statusFilter === 'needs_you'}
                className={`tw-px-stat ${statusFilter === 'needs_you' ? 'active-red' : ''}`}
                onClick={() => toggleHudFilter('needs_you')}
              >
                <span className="tw-px-stat-k tw-px-font">{t('hud.bossAsk')}</span>
                <span className="tw-px-stat-v tw-px-font tone-red">! {pad2(hudCounts.needsYou)}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={statusFilter === 'active'}
                className={`tw-px-stat ${statusFilter === 'active' ? 'active-blue' : ''}`}
                onClick={() => toggleHudFilter('active')}
              >
                <span className="tw-px-stat-k tw-px-font">{t('hud.inBattle')}</span>
                <span className="tw-px-stat-v tw-px-font tone-blue">▶ {pad2(hudCounts.active)}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={statusFilter === 'delivered'}
                className={`tw-px-stat ${statusFilter === 'delivered' ? 'active-hp' : ''}`}
                onClick={() => toggleHudFilter('delivered')}
              >
                <span className="tw-px-stat-k tw-px-font">{t('hud.cleared')}</span>
                <span className="tw-px-stat-v tw-px-font tone-hp">✓ {pad2(hudCounts.delivered)}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={statusFilter === 'idle'}
                className={`tw-px-stat ${statusFilter === 'idle' ? 'active-slate' : ''}`}
                onClick={() => toggleHudFilter('idle')}
              >
                <span className="tw-px-stat-k tw-px-font">{t('hud.idle')}</span>
                <span className="tw-px-stat-v tw-px-font tone-slate">○ {pad2(hudCounts.idle)}</span>
              </button>
            </div>

            <div className="tw-filter-strip">
              {statusFilter !== 'all' ? (
                <button
                  type="button"
                  className="tw-btn tw-btn-sm tw-px-font tw-reset-btn"
                  onClick={() => setStatusFilter('all')}
                >
                  {t('hud.all')} ({demands.length})
                </button>
              ) : null}

              <PixelSelect
                className="tw-select-source"
                ariaLabel={t('filter.bySourceAria')}
                value={sourceFilter}
                options={sourceOptions}
                onChange={(v) => setSourceFilter(v as DemandSourceFilter)}
              />

              <PixelSelect
                className="tw-select-owner"
                ariaLabel={t('filter.byTeamAria')}
                value={teamFilter}
                options={[{ value: 'all', label: t('filter.allTeams') }]}
                groups={ownerFilterGroups}
                onChange={setTeamFilter}
              />

              <input
                type="search"
                className="tw-input tw-filter-search"
                placeholder={t('filter.searchPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />

              <button
                type="button"
                className="tw-btn tw-btn-sm tw-refresh-btn"
                onClick={() => void onRefresh()}
                title={t('action.refresh')}
                aria-label={t('action.refresh')}
              >
                ↻
              </button>
            </div>
          </div>

          {/* Grouped 8-bit Quest Log */}
          {filteredDemands.length === 0 ? (
            <div className="tw-panel" style={{ alignItems: 'center' }}>
              <div className="tw-empty">
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--tw-ink)' }}>
                  {demands.length === 0 ? t('home.emptyTitle') : t('home.emptyFilteredTitle')}
                </div>
                <div className="tw-muted">
                  {demands.length === 0 ? t('home.emptyDesc') : t('home.emptyFilteredDesc')}
                </div>
                <button type="button" className="tw-btn tw-btn-primary" onClick={onOpenNewDemand}>
                  {t('action.newDemand')}
                </button>
              </div>
            </div>
          ) : (
            <div className="tw-quest-log" role="list" aria-label={t('home.listAria')}>
              {/* Tier 1: ! NEED BOSS (Needs You) */}
              {needsGroup.length > 0 ? (
                <section className="tw-quest-section" aria-label={t('quest.needBoss')}>
                  {needsGroup.map((d) => {
                    const partyTag = resolvePartyTag(d)
                    const repoLabel = collectPrimaryRepoLabel(d)
                    const timeStr = formatDemandTime(d.brief.updatedAt, lang)
                    const tooltip = buildTooltipSummary(d)
                    const isSyncing = Boolean(isNeedsYouVersionLocked(submittedDecisions, d.brief))
                    return (
                      <div
                        key={d.brief.id}
                        role="listitem"
                        tabIndex={0}
                        title={tooltip}
                        className="tw-px-quest-alert"
                        onClick={() => {
                          onSelectDemand(d.brief.id)
                          setSelectedTarget({ kind: 'brief', tab: 'discussion' })
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onSelectDemand(d.brief.id)
                            setSelectedTarget({ kind: 'brief', tab: 'discussion' })
                          }
                        }}
                      >
                        <div className="tw-px-alert-top">
                          <div className="tw-row" style={{ gap: 6 }}>
                            <span className="tw-px-badge-ex tw-px-font">
                              {isSyncing ? t('quest.syncingBadge') : t('quest.needBoss')}
                            </span>
                            <span className="tw-px-chip">{partyTag}</span>
                            {repoLabel ? <span className="tw-px-chip tw-mono">{repoLabel}</span> : null}
                            {d.brief.isDemo ? <span className="tw-px-chip">{t('home.demoBadge')}</span> : null}
                          </div>
                          <div className="tw-row" style={{ gap: 6 }}>
                            <span className="tw-px-time tw-px-font">{timeStr}</span>
                            {d.brief.isDemo ? (
                              <button
                                type="button"
                                className="tw-btn tw-btn-sm"
                                onClick={(e) => void handleDismissDemo(e)}
                              >
                                {t('action.dismissDemo')}
                              </button>
                            ) : null}
                          </div>
                        </div>
                        <div className="tw-px-q-title">{d.brief.title}</div>
                        <div className="tw-px-alert-hint">{t('quest.bossHint')}</div>
                      </div>
                    )
                  })}
                </section>
              ) : null}

              {/* Tier 2: ▶ ACTIVE QUESTS (In Progress) */}
              {activeGroup.length > 0 ? (
                <section className="tw-quest-section" aria-label={t('quest.activeSection')}>
                  <div className="tw-px-sec-lbl tw-px-font">
                    <span>{t('quest.activeSection')} ({activeGroup.length})</span>
                    <span>LV.{activeGroup.length}</span>
                  </div>
                  <div className="tw-active-list">
                    {activeGroup.map((d) => {
                      const partyTag = resolvePartyTag(d)
                      const repoLabel = collectPrimaryRepoLabel(d)
                      const progress = computeQuestProgress(d, lang)
                      const metric = compactMetricLabel(d)
                      const timeStr = formatDemandTime(d.brief.updatedAt, lang)
                      const tooltip = buildTooltipSummary(d)
                      return (
                        <SpotlightCard
                          key={d.brief.id}
                          role="listitem"
                          tabIndex={0}
                          title={tooltip}
                          className="tw-px-quest"
                          onClick={() => {
                            onSelectDemand(d.brief.id)
                            setSelectedTarget(null)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              onSelectDemand(d.brief.id)
                              setSelectedTarget(null)
                            }
                          }}
                        >
                          <div className="tw-px-q-row">
                            <div className="tw-px-q-left">
                              <div className="tw-px-avatar tw-px-font" aria-hidden="true">
                                {progress.classTag}
                              </div>
                              <div className="tw-px-q-main">
                                <div className="tw-px-q-title-line">
                                  <span className="tw-px-q-title">{d.brief.title}</span>
                                  {d.brief.source !== 'orca-workspace' && d.brief.round > 1 ? (
                                    <span className="tw-px-chip tw-px-font">R{d.brief.round}</span>
                                  ) : null}
                                  {d.brief.isDemo ? <span className="tw-px-chip">{t('home.demoBadge')}</span> : null}
                                </div>
                                <div className="tw-px-q-chips">
                                  <span className="tw-px-chip">{partyTag}</span>
                                  {repoLabel ? <span className="tw-px-chip tw-mono">{repoLabel}</span> : null}
                                </div>
                              </div>
                            </div>
                            <div className="tw-px-q-right">
                              {metric ? <span className="tw-px-chip tw-mono">{metric}</span> : null}
                              <span className="tw-px-time tw-px-font">{timeStr}</span>
                              {d.brief.isDemo ? (
                                <button
                                  type="button"
                                  className="tw-btn tw-btn-sm"
                                  onClick={(e) => void handleDismissDemo(e)}
                                >
                                  {t('action.dismissDemo')}
                                </button>
                              ) : null}
                            </div>
                          </div>

                          <div className="tw-px-bar-wrap">
                            <span className="tw-px-bar-txt tw-px-font">XP</span>
                            <div className="tw-px-bar" aria-label={`${progress.percent}% ${progress.stageLabel}`}>
                              {Array.from({ length: progress.segments }, (_, i) => (
                                <span
                                  key={i}
                                  className={`tw-px-seg ${i < progress.filled ? `fill-${progress.tone}` : ''}`}
                                />
                              ))}
                            </div>
                            <span className="tw-px-bar-txt tw-px-font">
                              {progress.percent}% · {progress.stageLabel}
                            </span>
                          </div>
                        </SpotlightCard>
                      )
                    })}
                  </div>
                </section>
              ) : null}

              {/* Tier 3: 2-Level Ownership Tree for Delivered & Idle History (Default-Expanded) */}
              {clearedGroup.length > 0 ? (
                <section className="tw-quest-section" aria-label={t('quest.clearedSection')}>
                  <button
                    type="button"
                    className="tw-px-sec-btn tw-px-font"
                    aria-expanded={historyExpanded}
                    onClick={() => setHistoryUserCollapsed(historyExpanded)}
                  >
                    <span>
                      {historyExpanded ? '▼' : '▶'} {t('quest.clearedSection')} ({clearedGroup.length})
                    </span>
                    <span>{t('quest.logTag')}</span>
                  </button>

                  {historyExpanded ? (
                    <div className="tw-hist-tree">
                      {visibleHistoryTree.map((ownerGrp) => {
                        const isOwnerOpen = !collapsedOwners.has(ownerGrp.key)
                        const fullCount =
                          fullHistoryTree.find((g) => g.key === ownerGrp.key)?.items.length ?? ownerGrp.items.length
                        return (
                          <div key={ownerGrp.key} className="tw-hist-owner">
                            <button
                              type="button"
                              className="tw-hist-owner-head"
                              aria-expanded={isOwnerOpen}
                              onClick={() => toggleOwnerGroup(ownerGrp.key)}
                            >
                              <span className="tw-hist-owner-l">
                                <span className="tw-hist-caret" aria-hidden="true">
                                  {isOwnerOpen ? '▼' : '▶'}
                                </span>
                                <span className={`tw-hist-prefix kind-${ownerGrp.ownerKind}`}>
                                  {ownerGrp.prefix}
                                </span>
                                <span className="tw-hist-owner-name">{ownerGrp.ownerName}</span>
                              </span>
                              <span className="tw-px-chip tw-px-font tw-hist-count">{fullCount}</span>
                            </button>

                            {isOwnerOpen ? (
                              <div className="tw-hist-children">
                                {ownerGrp.items.map((d, idx) => {
                                  const isIdle = d.brief.source === 'orca-workspace'
                                  const isLast = idx === ownerGrp.items.length - 1
                                  const metric = compactMetricLabel(d)
                                  const timeStr = formatDemandTime(d.brief.updatedAt, lang)
                                  const tooltip = buildTooltipSummary(d)
                                  return (
                                    <div
                                      key={d.brief.id}
                                      role="listitem"
                                      tabIndex={0}
                                      title={tooltip}
                                      className="tw-hist-row"
                                      onClick={() => {
                                        onSelectDemand(d.brief.id)
                                        setSelectedTarget(null)
                                      }}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault()
                                          onSelectDemand(d.brief.id)
                                          setSelectedTarget(null)
                                        }
                                      }}
                                    >
                                      <div className="tw-hist-row-l">
                                        <span className="tw-hist-branch tw-mono" aria-hidden="true">
                                          {isLast ? '└─' : '├─'}
                                        </span>
                                        <span className={`tw-hist-status ${isIdle ? 'idle' : 'done'}`}>
                                          {isIdle ? t('quest.badgeIdle') : t('quest.badgeDelivered')}
                                        </span>
                                        <span className="tw-hist-title">{d.brief.title}</span>
                                      </div>

                                      <div className="tw-hist-row-r">
                                        {metric ? <span className="tw-px-chip tw-mono">{metric}</span> : null}
                                        <span className="tw-px-chip tw-px-font tw-px-mini-time">{timeStr}</span>
                                        {d.brief.isDemo ? (
                                          <button
                                            type="button"
                                            className="tw-btn tw-btn-ghost tw-btn-sm"
                                            title={t('action.dismissDemo')}
                                            onClick={(e) => void handleDismissDemo(e)}
                                          >
                                            ✕
                                          </button>
                                        ) : null}
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : null}
                          </div>
                        )
                      })}

                      {hasHiddenHistory ? (
                        <button
                          type="button"
                          className="tw-btn tw-btn-sm tw-hist-more-btn"
                          onClick={() => setShowAllHistory(true)}
                        >
                          {t('quest.expandAll', { count: clearedGroup.length })}
                        </button>
                      ) : showAllHistory && clearedGroup.length > DEFAULT_VISIBLE_HISTORY_ROWS && statusFilter === 'all' && !query.trim() ? (
                        <button
                          type="button"
                          className="tw-btn tw-btn-ghost tw-btn-sm tw-hist-more-btn"
                          onClick={() => setShowAllHistory(false)}
                        >
                          {t('quest.collapseExtra')}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              ) : null}
            </div>
          )}
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // Demand Detail View (Narrow < 720px)
  // -------------------------------------------------------------------------
  const model = buildSwimlaneModel(current, config, lang)
  const currentBadge = demandStatusBadge(current.brief, lang)
  const hasWorkspaceLink = Boolean(
    current.brief.worktreeId ||
      current.brief.workspacePath ||
      current.delivery?.worktreeId ||
      current.delivery?.repoPath ||
      current.gitSummary?.repoPath
  )

  if (narrow) {
    const stages = model.isWorkspaceSession
      ? [
          { num: '01', lane: t('lane.ws01'), node: model.briefNode, highlight: current.brief.status === 'needs_you' },
          ...(model.roleNodes[0]
            ? [{ num: '02', lane: t('lane.ws02'), node: model.roleNodes[0], highlight: current.brief.status === 'developing' }]
            : []),
          { num: '03', lane: t('lane.ws03'), node: model.deliveryNode, highlight: false }
        ]
      : [
          { num: '01', lane: t('lane.01'), node: model.briefNode, highlight: current.brief.status === 'needs_you' },
          ...model.roleNodes.map((roleNode, idx) => ({
            num: `02.${idx + 1}`,
            lane: t('lane.02Single', { name: roleNode.title }),
            node: roleNode,
            highlight: current.brief.status === 'developing' || current.brief.status === 'testing'
          })),
          { num: '03', lane: t('lane.03'), node: model.agentNode, highlight: false },
          { num: '04', lane: t('lane.04'), node: model.deliveryNode, highlight: current.brief.status === 'needs_you' }
        ]

    return (
      <>
        <div className="tw-narrow">
          <div className="tw-row-between">
            <button
              type="button"
              className="tw-btn tw-btn-sm"
              onClick={() => {
                setSelectedTarget(null)
                onSelectDemand(null)
              }}
            >
              {t('action.backToList')}
            </button>
            <div className="tw-row" style={{ gap: 5 }}>
              {hasWorkspaceLink ? (
                <button
                  type="button"
                  className="tw-btn tw-btn-sm"
                  disabled={jumpBusy}
                  onClick={() => void handleOpenWorkspace(current)}
                >
                  {jumpBusy ? t('action.openingWorkspace') : t('action.openWorkspace')}
                </button>
              ) : null}
              <span className="tw-badge">{model.teamName}</span>
              <span className={`tw-badge ${currentBadge.accent === 'neutral' ? '' : `tw-badge-${currentBadge.accent}`}`}>
                {currentBadge.label}
              </span>
            </div>
          </div>

          {detailLoading ? <div className="tw-shimmer-pill">{t('notice.loadingDetail')}</div> : null}
          {jumpNotice ? (
            <div className={jumpNotice.kind === 'ok' ? 'tw-consensus-card' : 'tw-conflict-box'} style={{ padding: '6px 10px' }}>
              <span style={{ fontSize: 12 }}>{jumpNotice.text}</span>
            </div>
          ) : null}

          {current.brief.status === 'needs_you' ? (
            <div className="tw-px-quest-alert" style={{ marginBottom: 0 }}>
              <div className="tw-row-between">
                <span className="tw-px-badge-ex tw-px-font">{t('quest.needBoss')}</span>
                <button
                  type="button"
                  className="tw-btn tw-btn-warn tw-btn-sm"
                  onClick={() => setSelectedTarget({ kind: 'brief', tab: 'discussion' })}
                >
                  {t('action.handleNow')}
                </button>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                {current.brief.question?.prompt || current.brief.title}
              </div>
            </div>
          ) : null}

          <div className="tw-vertical-stack">
            {stages.map((st, idx) => (
              <div key={st.node.id}>
                {idx > 0 ? <div className="tw-stage-connector" /> : null}
                <SpotlightCard
                  role="button"
                  tabIndex={0}
                  starBorder={st.highlight}
                  starTone={current.brief.status === 'needs_you' ? 'attention' : 'aurora'}
                  className="tw-stage-card"
                  onClick={() => setSelectedTarget(st.node.target)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedTarget(st.node.target)
                    }
                  }}
                >
                  <div className={`tw-node-accent ${st.node.accent}`} />
                  <div className="tw-node-body">
                    <div className="tw-node-top">
                      <span className="tw-node-kicker">
                        {st.num} · {st.lane}
                      </span>
                      <span className={`tw-badge ${st.node.accent === 'neutral' ? '' : `tw-badge-${st.node.accent}`}`}>
                        {st.node.statusLabel}
                      </span>
                    </div>
                    <div className="tw-node-title">{st.node.title}</div>
                    <div className="tw-node-summary">{st.node.summary}</div>
                  </div>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>

        {selectedTarget ? (
          <InspectorDrawer
            demand={current}
            target={selectedTarget}
            narrow={true}
            client={client}
            detailLoading={detailLoading}
            submittedDecision={activeSubmittedLock}
            onDecisionSubmitted={onDecisionSubmitted}
            onOpenWorkspace={hasWorkspaceLink ? () => void handleOpenWorkspace(current) : undefined}
            onClose={() => setSelectedTarget(null)}
            onRefresh={handleRefreshDetail}
          />
        ) : null}
      </>
    )
  }

  // -------------------------------------------------------------------------
  // Demand Detail View (Wide >= 720px)
  // -------------------------------------------------------------------------
  return (
    <div className="tw-warroom-wide">
      <main className="tw-stage">
        <div className="tw-stage-header">
          <div className="tw-row" style={{ minWidth: 0, flex: 1 }}>
            <button
              type="button"
              className="tw-btn tw-btn-sm"
              onClick={() => {
                setSelectedTarget(null)
                onSelectDemand(null)
              }}
            >
              {t('action.backToList')}
            </button>
            <span className="tw-stage-title">{current.brief.title}</span>
            <span className="tw-badge">{model.teamName}</span>
            <span className={`tw-badge ${currentBadge.accent === 'neutral' ? '' : `tw-badge-${currentBadge.accent}`}`}>
              {currentBadge.label}
            </span>
            {!model.isWorkspaceSession ? <span className="tw-badge tw-px-font">R{current.brief.round}</span> : null}
            {detailLoading ? <span className="tw-shimmer-pill">{t('notice.loadingDetail')}</span> : null}
          </div>
          <div className="tw-row">
            {current.brief.status === 'needs_you' ? (
              <button
                type="button"
                className="tw-btn tw-btn-warn tw-btn-sm"
                onClick={() => setSelectedTarget({ kind: 'brief', tab: 'discussion' })}
              >
                {t('action.decideNow')}
              </button>
            ) : null}
            {hasWorkspaceLink ? (
              <button
                type="button"
                className="tw-btn tw-btn-sm"
                disabled={jumpBusy}
                onClick={() => void handleOpenWorkspace(current)}
              >
                {jumpBusy ? t('action.openingWorkspace') : t('action.openWorkspace')}
              </button>
            ) : null}
            <button
              type="button"
              className="tw-btn tw-btn-sm"
              onClick={() => setSelectedTarget({ kind: 'delivery', tab: 'delivery' })}
            >
              {t('action.openDrawer')}
            </button>
            <button
              type="button"
              className="tw-btn tw-btn-ghost tw-btn-sm"
              onClick={() => void handleRefreshDetail()}
              title={t('action.refresh')}
              aria-label={t('action.refresh')}
            >
              ↻
            </button>
          </div>
        </div>

        {jumpNotice ? (
          <div className="tw-notice" role="status">
            <span>{jumpNotice.text}</span>
            <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={() => setJumpNotice(null)}>
              ✕
            </button>
          </div>
        ) : null}

        <div className="tw-stage-canvas">
          <SwimlaneGraph
            demand={current}
            config={config}
            selectedTarget={selectedTarget}
            onSelectTarget={setSelectedTarget}
          />
        </div>
      </main>

      {selectedTarget ? (
        <InspectorDrawer
          demand={current}
          target={selectedTarget}
          narrow={false}
          client={client}
          detailLoading={detailLoading}
          submittedDecision={activeSubmittedLock}
          onDecisionSubmitted={onDecisionSubmitted}
          onOpenWorkspace={hasWorkspaceLink ? () => void handleOpenWorkspace(current) : undefined}
          onClose={() => setSelectedTarget(null)}
          onRefresh={handleRefreshDetail}
        />
      ) : null}
    </div>
  )
}
