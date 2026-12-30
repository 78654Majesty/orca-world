import { useEffect, useRef, useState } from 'react'
import type { DemandSnapshot, DiscussionEntry, FileDiffResponse } from '../../shared/team-contract.ts'
import { formatExactTime, formatFullTimestamp, useI18n } from './i18n.ts'
import { RichMarkdown } from './RichMarkdown.tsx'
import {
  applyNeedsYouResponse,
  demandStatusBadge,
  deriveChatAvatarTag,
  humanizeActorLabel,
  humanizeText,
  humanizeWorkspaceLabel,
  isInternalRawId,
  isOwnerChatMessage,
  matchLedgerRole,
  resolveRoleColorToken,
  type InspectorTarget,
  type NeedsYouDraftState,
  type SubmittedNeedsYouRecord,
  type TeamClient
} from './team-client.ts'

export interface InspectorDrawerProps {
  demand: DemandSnapshot
  target: InspectorTarget
  narrow: boolean
  client: TeamClient
  detailLoading?: boolean
  submittedDecision?: SubmittedNeedsYouRecord | null
  onDecisionSubmitted?: (record: SubmittedNeedsYouRecord) => void
  onOpenWorkspace?: () => void
  onClose: () => void
  onRefresh: () => Promise<void>
}

type DrawerTab = 'discussion' | 'ledger' | 'delivery'

export function InspectorDrawer({
  demand,
  target,
  narrow,
  client,
  detailLoading = false,
  submittedDecision = null,
  onDecisionSubmitted,
  onOpenWorkspace,
  onClose,
  onRefresh
}: InspectorDrawerProps) {
  const { lang, t } = useI18n()
  const [tab, setTab] = useState<DrawerTab>(target.tab)
  const [needsDraft, setNeedsDraft] = useState<NeedsYouDraftState>({
    selectedOption: '',
    comment: '',
    conflictVersion: null,
    conflictMessage: null
  })
  const [needsDryRun, setNeedsDryRun] = useState(false)
  const [needsPreviewCmd, setNeedsPreviewCmd] = useState<string[] | null>(null)
  const [needsBusy, setNeedsBusy] = useState(false)

  // Lazy single-file diff state
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [diffLoading, setDiffLoading] = useState(false)
  const [diffData, setDiffData] = useState<FileDiffResponse | null>(null)
  const diffAbortRef = useRef<AbortController | null>(null)

  // Accept / Rework footer state
  const [reworkNote, setReworkNote] = useState('')
  const [reworkPreviewCmd, setReworkPreviewCmd] = useState<string[] | null>(null)
  const [showReworkBox, setShowReworkBox] = useState(false)
  const [statusBusy, setStatusBusy] = useState(false)
  const [actionNotice, setActionNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null)
  const [consensusOpen, setConsensusOpen] = useState(true)
  const [expandedMsgIds, setExpandedMsgIds] = useState<Set<string>>(() => new Set())
  const [readerEntry, setReaderEntry] = useState<DiscussionEntry | null>(null)
  const [copiedReader, setCopiedReader] = useState(false)

  useEffect(() => {
    setTab(target.tab)
  }, [target])

  // Reset diff and drafts when switching to a different demand
  useEffect(() => {
    diffAbortRef.current?.abort()
    setSelectedFile(null)
    setDiffData(null)
    setActionNotice(null)
    setNeedsPreviewCmd(null)
    setReworkPreviewCmd(null)
    setNeedsDraft({
      selectedOption: '',
      comment: '',
      conflictVersion: null,
      conflictMessage: null
    })
    setShowReworkBox(false)
    setReworkNote('')
    setExpandedMsgIds(new Set())
    setReaderEntry(null)
    setCopiedReader(false)
  }, [demand.brief.id])

  useEffect(() => {
    if (!readerEntry) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReaderEntry(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [readerEntry])

  // Reset selected quick option when live question prompt or version changes (keep typed comment intact)
  const questionPromptKey = demand.brief.question?.prompt ?? ''
  useEffect(() => {
    setNeedsDraft((prev) => {
      const validLabels = new Set((demand.brief.question?.options ?? []).map((o) => o.label))
      if (prev.selectedOption && validLabels.size > 0 && !validLabels.has(prev.selectedOption)) {
        return { ...prev, selectedOption: '' }
      }
      return prev
    })
  }, [questionPromptKey, demand.brief.itemVersion])

  useEffect(() => {
    return () => {
      diffAbortRef.current?.abort()
    }
  }, [])

  const { brief, discussions, consensus, workLedger, delivery, gitSummary } = demand
  const isWorkspaceSession = brief.source === 'orca-workspace'
  const isDirectBotChat = brief.source === 'orca-bot' && typeof brief.itemNumber !== 'number' && !brief.itemUid
  const hasUnresolvedNeedsYou =
    brief.status === 'needs_you' || (Boolean(brief.question) && brief.status !== 'delivered')
  const showWorkspaceNeedsNotice = (isWorkspaceSession || isDirectBotChat) && hasUnresolvedNeedsYou
  const showItemNeedsForm = !isWorkspaceSession && !isDirectBotChat && hasUnresolvedNeedsYou
  const hasWorkProgress =
    brief.status === 'developing' ||
    brief.status === 'testing' ||
    brief.status === 'delivered' ||
    workLedger.length > 0 ||
    Boolean(delivery) ||
    Boolean(gitSummary)
  const hasWorkspaceLink = Boolean(
    brief.worktreeId || brief.workspacePath || delivery?.worktreeId || delivery?.repoPath || gitSummary?.repoPath
  )
  const canShowAcceptRework =
    !brief.isDemo &&
    brief.source !== 'orca-workspace' &&
    brief.source !== 'orca-bot' &&
    !hasUnresolvedNeedsYou &&
    hasWorkProgress

  const phaseLabel = (phase: string): string => {
    switch (phase) {
      case 'brief':
        return t('drawer.phaseBrief')
      case 'discuss':
        return t('drawer.phaseDiscuss')
      case 'challenge':
        return t('drawer.phaseChallenge')
      case 'agree':
        return t('drawer.phaseAgree')
      case 'decision':
        return t('drawer.phaseDecision')
      case 'verify':
        return t('drawer.phaseVerify')
      case 'review':
        return t('drawer.phaseReview')
      default:
        return phase
    }
  }

  const hasRealOptions = Boolean(brief.question?.options && brief.question.options.length > 0)
  const waitingForRealOptions = detailLoading && !hasRealOptions && typeof brief.itemNumber === 'number'
  const quickOptions = hasRealOptions
    ? brief.question!.options!
    : waitingForRealOptions
      ? []
      : [
          { label: t('drawer.needsDefaultApprove') },
          { label: t('drawer.needsDefaultRework') }
        ]

  const submitNeedsYou = async (dryRun: boolean) => {
    if (!dryRun && submittedDecision) return
    if (!needsDraft.selectedOption && !needsDraft.comment.trim()) {
      setNeedsDraft((prev) => ({ ...prev, conflictMessage: t('drawer.needsValidation') }))
      return
    }
    setNeedsBusy(true)
    setActionNotice(null)
    setNeedsPreviewCmd(null)

    if (typeof brief.itemNumber === 'number') {
      const submittedVersion = brief.itemVersion ?? 0
      const submittedSummary = [needsDraft.selectedOption, needsDraft.comment.trim()].filter(Boolean).join(' · ')
      const payload: {
        itemNumber: number
        itemUid?: string
        leadBot?: string
        expectedVersion: number
        option?: string
        comment?: string
        demandId?: string
        dryRun: boolean
      } = {
        itemNumber: brief.itemNumber,
        ...(brief.itemUid ? { itemUid: brief.itemUid } : {}),
        ...(brief.leadBot ? { leadBot: brief.leadBot } : {}),
        expectedVersion: submittedVersion,
        dryRun
      }
      if (needsDraft.selectedOption) payload.option = needsDraft.selectedOption
      if (needsDraft.comment.trim()) payload.comment = needsDraft.comment.trim()
      if (!brief.isDemo) payload.demandId = brief.id

      const res = await client.request('needsYou.respond', payload)
      setNeedsBusy(false)
      if (!res.ok) {
        setNeedsDraft((prev) => ({ ...prev, conflictMessage: res.error.message }))
        return
      }
      if (res.result.dryRun) {
        setNeedsPreviewCmd(res.result.commandPreview ?? null)
        return
      }
      setNeedsDraft((prev) => applyNeedsYouResponse(prev, res.result))
      if (res.result.ok) {
        onDecisionSubmitted?.({
          demandId: brief.id,
          version: res.result.latestVersion ?? submittedVersion,
          submittedAt: Date.now(),
          summary: submittedSummary,
          deliveredToBot: res.result.deliveredToBot || brief.leadBot
        })
        setActionNotice({ kind: 'ok', text: res.result.message || t('drawer.decisionSubmitted') })
        await onRefresh()
      }
      return
    }

    // Local team-only demand fallback (no linked Orca item number)
    const localAction: 'accept' | 'rework' = /调整|打回|reject|adjust|rework/i.test(needsDraft.selectedOption)
      ? 'rework'
      : 'accept'
    const noteText = [needsDraft.selectedOption, needsDraft.comment.trim()].filter(Boolean).join(' · ')
    if (dryRun) {
      const previewRes = await client.request('demands.updateStatus', {
        demandId: brief.id,
        action: localAction,
        note: noteText,
        dryRun: true
      })
      setNeedsBusy(false)
      if (previewRes.ok && previewRes.result.commandPreview) {
        setNeedsPreviewCmd(previewRes.result.commandPreview)
      } else {
        setNeedsPreviewCmd(['demands.updateStatus', brief.id, localAction, noteText])
      }
      return
    }
    const res = await client.request('demands.updateStatus', {
      demandId: brief.id,
      action: localAction,
      note: noteText
    })
    setNeedsBusy(false)
    if (!res.ok) {
      setNeedsDraft((prev) => ({ ...prev, conflictMessage: res.error.message }))
      return
    }
    setNeedsDraft({ selectedOption: '', comment: '', conflictVersion: null, conflictMessage: null })
    setActionNotice({ kind: 'ok', text: t('drawer.decisionRecorded') })
    await onRefresh()
  }

  const loadFileDiff = async (filePath: string) => {
    const repoPath = delivery?.worktreePath || delivery?.repoPath || gitSummary?.worktreePath || gitSummary?.repoPath
    if (!repoPath) return
    diffAbortRef.current?.abort()
    const controller = new AbortController()
    diffAbortRef.current = controller

    setSelectedFile(filePath)
    setDiffLoading(true)
    setDiffData(null)
    const baseBranch = delivery?.baseBranch || gitSummary?.baseBranch
    const payload: { demandId: string; repoPath: string; filePath: string; baseBranch?: string } = {
      demandId: brief.id,
      repoPath,
      filePath
    }
    if (baseBranch) payload.baseBranch = baseBranch

    const res = await client.request('git.readFileDiff', payload, { signal: controller.signal, timeoutMs: 6000 })
    if (controller.signal.aborted) return
    setDiffLoading(false)
    if (!res.ok) {
      setDiffData({
        repoPath,
        filePath,
        diff: '',
        lineCount: 0,
        byteLength: 0,
        truncated: false,
        error: res.error.message
      })
      return
    }
    setDiffData(res.result)
  }

  const handleOpenAttachment = async (absPath: string) => {
    const res = await client.request('editor.openFile', { path: absPath })
    const fileName = absPath.split(/[\\/]/).pop() || absPath
    if (!res.ok) {
      setActionNotice({ kind: 'warn', text: t('drawer.openFileFailed', { message: res.error.message }) })
    } else if (!res.result.opened) {
      setActionNotice({
        kind: 'warn',
        text: t('drawer.openFileUnavailable', { reason: res.result.reason ?? 'editor.open unavailable' })
      })
    } else {
      setActionNotice({ kind: 'ok', text: t('drawer.openFileOk', { path: fileName }) })
    }
  }

  const handleOpenChat = async (botName: string, chatId: string) => {
    const res = await client.request('team.openChat', { botName, chatId })
    if (!res.ok) {
      setActionNotice({ kind: 'warn', text: t('drawer.openChatFailed', { reason: res.error.message }) })
    } else if (!res.result.opened) {
      setActionNotice({
        kind: 'warn',
        text: t('drawer.openChatFailed', { reason: res.result.reason ?? 'openChat unavailable' })
      })
    } else {
      setActionNotice({ kind: 'ok', text: t('drawer.openChatOk', { bot: botName }) })
    }
  }

  const handleCopyReader = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedReader(true)
      setTimeout(() => setCopiedReader(false), 1800)
    } catch {
      // ignore clipboard errors in restricted frames
    }
  }

  const toggleExpandMsg = (id: string) => {
    setExpandedMsgIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleOpenInOrca = async (filePath: string) => {
    const repoRoot = delivery?.worktreePath || delivery?.repoPath || gitSummary?.worktreePath || gitSummary?.repoPath
    if (!repoRoot) return
    const fullPath = `${repoRoot.replace(/\/$/, '')}/${filePath.replace(/^\//, '')}`
    const res = await client.request('editor.openFile', { path: fullPath })
    if (!res.ok) {
      setActionNotice({ kind: 'warn', text: t('drawer.openFileFailed', { message: res.error.message }) })
    } else if (!res.result.opened) {
      setActionNotice({
        kind: 'warn',
        text: t('drawer.openFileUnavailable', { reason: res.result.reason ?? 'editor.open unavailable' })
      })
    } else {
      setActionNotice({ kind: 'ok', text: t('drawer.openFileOk', { path: filePath }) })
    }
  }

  const handleStatusAction = async (action: 'accept' | 'rework', dryRun = false) => {
    if (brief.isDemo) {
      setActionNotice({ kind: 'warn', text: t('drawer.demoReadonly') })
      return
    }
    if (action === 'rework' && !reworkNote.trim()) {
      setActionNotice({ kind: 'warn', text: t('drawer.reworkReasonRequired') })
      return
    }
    setStatusBusy(true)
    setActionNotice(null)
    setReworkPreviewCmd(null)

    const payload: { demandId: string; action: 'accept' | 'rework'; note?: string; dryRun?: boolean } = {
      demandId: brief.id,
      action
    }
    if (action === 'rework' && reworkNote.trim()) payload.note = reworkNote.trim()
    if (dryRun) payload.dryRun = true

    const res = await client.request('demands.updateStatus', payload)
    setStatusBusy(false)
    if (!res.ok) {
      setActionNotice({ kind: 'warn', text: t('drawer.actionFailed', { message: res.error.message }) })
      return
    }
    if (dryRun) {
      setReworkPreviewCmd(res.result.commandPreview ?? null)
      return
    }
    if (action === 'accept') {
      setShowReworkBox(false)
      setReworkNote('')
      setActionNotice({ kind: 'ok', text: t('drawer.acceptedOk') })
      await onRefresh()
      return
    }
    // Rework with automatic Lead Bot handoff dispatch
    setShowReworkBox(false)
    setReworkNote('')
    const nextRound = res.result.demand.round
    if (res.result.dispatchResult?.ok === false) {
      setActionNotice({
        kind: 'warn',
        text: t('drawer.reworkOkNoDispatch', {
          round: nextRound,
          message: res.result.dispatchResult.message ?? 'unknown error'
        })
      })
    } else {
      setActionNotice({ kind: 'ok', text: t('drawer.reworkOkDispatched', { round: nextRound }) })
    }
    await onRefresh()
  }

  const filteredLedger =
    target.kind === 'role'
      ? workLedger.filter((w) => matchLedgerRole(w.role, { id: target.roleId, name: target.roleName }))
      : workLedger
  const visibleLedger = filteredLedger.length > 0 ? filteredLedger : workLedger
  const isNonGitDelivery = gitSummary ? !gitSummary.isGit : false
  const workspaceDisplay = humanizeWorkspaceLabel(
    delivery?.repoPath || gitSummary?.repoPath,
    isNonGitDelivery ? null : gitSummary?.branch || delivery?.branch,
    gitSummary?.repoName || delivery?.repoName || ''
  )

  return (
    <aside className={`tw-drawer ${narrow ? 'full' : ''}`} aria-label={t('drawer.aria')}>
        <div className="tw-drawer-head">
          <div className="tw-row" style={{ minWidth: 0 }}>
            {narrow ? (
              <button type="button" className="tw-btn tw-btn-sm" onClick={onClose}>
                {t('drawer.back')}
              </button>
            ) : null}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {brief.title}
              </div>
              <div className="tw-row" style={{ gap: 5, marginTop: 3 }}>
                {(() => {
                  const badge = demandStatusBadge(brief, lang)
                  return (
                    <span className={`tw-badge ${badge.accent === 'neutral' ? '' : `tw-badge-${badge.accent}`}`}>
                      {badge.label}
                    </span>
                  )
                })()}
                {brief.source !== 'orca-workspace' ? <span className="tw-badge">R{brief.round}</span> : null}
                {brief.teamName ? <span className="tw-badge">{brief.teamName}</span> : null}
                {detailLoading ? <span className="tw-shimmer-pill">{t('notice.loadingDetail')}</span> : null}
                <span className="tw-muted" style={{ fontSize: 11 }}>
                  <span title={formatFullTimestamp(brief.updatedAt)}>{formatExactTime(brief.updatedAt)}</span>
                </span>
              </div>
            </div>
          </div>
          <div className="tw-row" style={{ gap: 6, flexShrink: 0 }}>
            {hasWorkspaceLink && onOpenWorkspace ? (
              <button type="button" className="tw-btn tw-btn-sm" onClick={onOpenWorkspace}>
                {t('action.openWorkspace')}
              </button>
            ) : null}
            {!narrow ? (
              <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={onClose} aria-label={t('drawer.closeAria')}>
                ✕
              </button>
            ) : null}
          </div>
        </div>

        <div className="tw-drawer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'discussion'}
            className={`tw-drawer-tab ${tab === 'discussion' ? 'active' : ''}`}
            onClick={() => setTab('discussion')}
          >
            {t('drawer.tabDiscussion', { count: discussions.length })}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ledger'}
            className={`tw-drawer-tab ${tab === 'ledger' ? 'active' : ''}`}
            onClick={() => setTab('ledger')}
          >
            {t('drawer.tabLedger', { count: workLedger.length })}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'delivery'}
            className={`tw-drawer-tab ${tab === 'delivery' ? 'active' : ''}`}
            onClick={() => setTab('delivery')}
          >
            {t('drawer.tabDelivery', {
              kind: isNonGitDelivery ? t('drawer.tabDeliveryArtifacts') : t('drawer.tabDeliveryDiff'),
              count: gitSummary?.totalFiles ?? 0
            })}
          </button>
        </div>

        <div className="tw-drawer-body">
          {/* Pinned RPG Dialogue Box for Needs You / Boss Decisions */}
          {showWorkspaceNeedsNotice ? (
            <section className="tw-rpg-dialogue" aria-label={t('status.wsPending')}>
              <div className="tw-rpg-speaker tw-px-font">
                {t('rpg.says', { speaker: brief.leadBot || brief.teamName || t('drawer.actorWorker') })}
              </div>
              <div className="tw-rpg-body">{t('drawer.wsNeedsHint')}</div>
              {hasWorkspaceLink && onOpenWorkspace ? (
                <div className="tw-rpg-opts">
                  <button
                    type="button"
                    className="tw-btn tw-btn-primary tw-btn-sm"
                    onClick={onOpenWorkspace}
                  >
                    {t('action.jumpWorkspaceHandle')}
                  </button>
                </div>
              ) : null}
            </section>
          ) : null}

          {showItemNeedsForm ? (
            <section className="tw-rpg-dialogue" aria-label={t('drawer.needsTitle')}>
              <div className="tw-row-between">
                <div className="tw-rpg-speaker tw-px-font">
                  {t('rpg.says', { speaker: brief.leadBot || brief.teamName || t('drawer.actorLead') })}
                </div>
                {!submittedDecision ? (
                  <label className="tw-rpg-preview-toggle">
                    <input
                      type="checkbox"
                      checked={needsDryRun}
                      onChange={(e) => setNeedsDryRun(e.target.checked)}
                    />
                    <span>{t('drawer.previewMode')}</span>
                  </label>
                ) : null}
              </div>

              {submittedDecision ? (
                <div className="tw-rpg-synced" role="status">
                  <div className="tw-rpg-synced-title">
                    {submittedDecision.deliveredToBot
                      ? t('drawer.decisionSyncing', { bot: submittedDecision.deliveredToBot })
                      : t('drawer.decisionSyncingDefault')}
                  </div>
                  {submittedDecision.summary ? (
                    <div className="tw-rpg-synced-choice">
                      {t('drawer.decisionSyncingChoice', { summary: submittedDecision.summary })}
                    </div>
                  ) : null}
                </div>
              ) : (
                <>
                  <div className="tw-rpg-body">
                    {brief.question?.prompt
                      ? humanizeText(brief.question.prompt)
                      : waitingForRealOptions
                        ? t('drawer.loadingOptions')
                        : t('drawer.needsWaitingHint')}
                  </div>

                  <div className="tw-rpg-opts">
                    {quickOptions.map((opt, idx) => {
                      const active = needsDraft.selectedOption === opt.label
                      const isRecommended = hasRealOptions && brief.question?.recommended === idx
                      const displayLabel = hasRealOptions
                        ? opt.label
                        : idx === 0
                          ? t('rpg.approveBtn')
                          : t('rpg.reworkBtn')
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          title={opt.detail || opt.label}
                          className={`tw-rpg-opt-btn ${active ? 'selected' : ''}`}
                          onClick={() => setNeedsDraft((prev) => ({ ...prev, selectedOption: active ? '' : opt.label }))}
                        >
                          <span>
                            {active ? '✓ ' : ''}
                            {displayLabel}
                          </span>
                          {isRecommended ? <span className="tw-rpg-rec tw-px-font">{t('drawer.recommendedTag')}</span> : null}
                        </button>
                      )
                    })}
                  </div>

                  <textarea
                    className="tw-textarea tw-rpg-textarea"
                    style={{ minHeight: 50 }}
                    placeholder={t('drawer.needsPlaceholder')}
                    value={needsDraft.comment}
                    onChange={(e) => setNeedsDraft((prev) => ({ ...prev, comment: e.target.value }))}
                  />

                  {needsPreviewCmd ? (
                    <div className="tw-code tw-rpg-code">{t('drawer.previewCmd', { cmd: needsPreviewCmd.join(' ') })}</div>
                  ) : null}

                  {needsDraft.conflictMessage ? (
                    <div className="tw-conflict-box">
                      <span>{needsDraft.conflictMessage}</span>
                      {needsDraft.conflictVersion !== null ? (
                        <div className="tw-row">
                          <button
                            type="button"
                            className="tw-btn tw-btn-sm"
                            onClick={async () => {
                              await onRefresh()
                              setNeedsDraft((prev) => ({ ...prev, conflictVersion: null, conflictMessage: null }))
                            }}
                          >
                            {t('drawer.refreshDraftBtn', { version: needsDraft.conflictVersion })}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="tw-row-between">
                    <span className="tw-rpg-hint">{t('drawer.optimisticLockHint')}</span>
                    <button
                      type="button"
                      className="tw-btn tw-btn-primary tw-btn-sm"
                      disabled={needsBusy}
                      onClick={() => void submitNeedsYou(needsDryRun)}
                    >
                      {needsBusy
                        ? t('drawer.submitting')
                        : needsDryRun
                          ? t('drawer.previewBtn')
                          : t('drawer.submitDecisionBtn')}
                    </button>
                  </div>
                </>
              )}
            </section>
          ) : null}

          {actionNotice ? (
            <div
              className={actionNotice.kind === 'ok' ? 'tw-consensus-card' : 'tw-conflict-box'}
              style={{ padding: '7px 10px' }}
              role="status"
            >
              <span style={{ fontSize: 12 }}>{actionNotice.text}</span>
            </div>
          ) : null}

          {/* Tab 1: Discussion & Consensus (8-bit IM Chat Bubble Stream) */}
          {tab === 'discussion' ? (
            <>
              {consensus ? (
                <section className="tw-consensus-card tw-consensus-pinned" aria-label={t('drawer.consensusTitle')}>
                  <button
                    type="button"
                    className="tw-consensus-toggle"
                    aria-expanded={consensusOpen}
                    onClick={() => setConsensusOpen((v) => !v)}
                  >
                    <span className="tw-consensus-title">{t('drawer.consensusTitle')}</span>
                    <span className="tw-px-font" style={{ fontSize: 9 }}>
                      {consensusOpen ? '▼' : '▶'}
                    </span>
                  </button>
                  {consensusOpen ? (
                    <>
                      <div className="tw-chip-row">
                        {consensus.targetRepos.map((repo) => (
                          <span key={repo} className="tw-repo-chip">
                            {repo}
                          </span>
                        ))}
                      </div>
                      {consensus.tasks.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div className="tw-muted" style={{ fontWeight: 600 }}>
                            {t('drawer.consensusTasks')}
                          </div>
                          {consensus.tasks.map((task) => (
                            <div key={task.id} className="tw-row-between" style={{ fontSize: 12 }}>
                              <span>
                                <strong>[{humanizeActorLabel(task.ownerRole, null, lang)}]</strong> {humanizeText(task.title)}
                              </span>
                              <span className="tw-badge">{task.status}</span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      {consensus.acceptanceCriteria.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div className="tw-muted" style={{ fontWeight: 600 }}>
                            {t('drawer.consensusCriteria')}
                          </div>
                          {consensus.acceptanceCriteria.map((c, idx) => (
                            <div key={idx} style={{ fontSize: 12 }}>
                              • {c}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </section>
              ) : null}

              <section className="tw-im-stream" aria-label={t('drawer.tabDiscussion', { count: discussions.length })}>
                {discussions.length === 0 ? (
                  <div className="tw-empty">{t('drawer.emptyDiscussion')}</div>
                ) : (
                  discussions.map((entry) => {
                    const isOwner = isOwnerChatMessage(entry)
                    const speaker = humanizeActorLabel(entry.role, entry.author, lang)
                    const roleColor = isOwner ? 'owner' : resolveRoleColorToken(speaker, entry.role)
                    const avatarTag = deriveChatAvatarTag(speaker, isOwner, lang)
                    const displayContent = entry.content.trim()
                    const isLong = displayContent.length > 260 || displayContent.split('\n').length > 5
                    const isExpanded = expandedMsgIds.has(entry.id)
                    const attachments = entry.attachments ?? []
                    const targetBot = entry.botName || (brief.source !== 'orca-workspace' ? brief.leadBot : '')
                    const canOpenChat = Boolean(entry.chatId && targetBot)
                    return (
                      <div
                        key={entry.id}
                        className={`tw-im-row ${isOwner ? 'is-owner' : 'is-role'} role-${roleColor}`}
                      >
                        {!isOwner ? (
                          <div className={`tw-im-avatar tw-px-font role-${roleColor}`} aria-hidden="true">
                            {avatarTag}
                          </div>
                        ) : null}

                        <div className="tw-im-col">
                          <div className="tw-im-meta">
                            <span className={`tw-im-speaker role-${roleColor}`}>{speaker}</span>
                            <span className="tw-badge tw-im-phase">{phaseLabel(entry.phase)}</span>
                            <span className="tw-im-time" title={formatFullTimestamp(entry.ts)}>
                              {formatExactTime(entry.ts)}
                            </span>
                            {canOpenChat ? (
                              <button
                                type="button"
                                className="tw-im-link-btn"
                                onClick={() => void handleOpenChat(targetBot, entry.chatId!)}
                              >
                                {t('drawer.openChatBtn')}
                              </button>
                            ) : null}
                          </div>
                          <div className={`tw-im-bubble ${isOwner ? 'owner' : `role-${roleColor}`}`}>
                            {displayContent ? (
                              <div className={`tw-im-body ${isLong && !isExpanded ? 'clamped' : ''}`}>
                                <RichMarkdown content={displayContent} />
                              </div>
                            ) : null}

                            {attachments.length > 0 ? (
                              <div className="tw-attach-row">
                                {attachments.map((attPath) => {
                                  const fileName = attPath.split(/[\\/]/).pop() || attPath
                                  return (
                                    <button
                                      key={attPath}
                                      type="button"
                                      className="tw-attach-chip"
                                      title={`${t('drawer.openDocTitle')}: ${attPath}`}
                                      onClick={() => void handleOpenAttachment(attPath)}
                                    >
                                      <span>📄</span>
                                      <span>{fileName} ↗</span>
                                    </button>
                                  )
                                })}
                              </div>
                            ) : null}

                            {isLong || attachments.length > 0 ? (
                              <div className="tw-im-actions">
                                {isLong ? (
                                  <button
                                    type="button"
                                    className="tw-im-link-btn"
                                    onClick={() => toggleExpandMsg(entry.id)}
                                  >
                                    {isExpanded ? t('drawer.collapseMsg') : t('drawer.expandMsg')}
                                  </button>
                                ) : null}
                                {displayContent ? (
                                  <button
                                    type="button"
                                    className="tw-im-link-btn"
                                    onClick={() => {
                                      setCopiedReader(false)
                                      setReaderEntry(entry)
                                    }}
                                  >
                                    {t('drawer.readFullBtn')}
                                  </button>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </div>

                        {isOwner ? (
                          <div className="tw-im-avatar tw-px-font role-owner" aria-hidden="true">
                            {avatarTag}
                          </div>
                        ) : null}
                      </div>
                    )
                  })
                )}
              </section>
            </>
          ) : null}

          {/* Tab 2: Work Ledger (Human-Readable, no raw internal IDs) */}
          {tab === 'ledger' ? (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-label={t('drawer.tabLedger', { count: visibleLedger.length })}>
              {visibleLedger.length === 0 ? (
                <div className="tw-empty">{t('drawer.emptyLedger')}</div>
              ) : (
                visibleLedger.map((item) => {
                  const actor = humanizeActorLabel(item.role, null, lang)
                  const cleanTag = item.tag && !isInternalRawId(item.tag) ? item.tag : null
                  const cleanSummary = humanizeText(item.summary) || item.step
                  return (
                    <div key={item.id} className="tw-ledger-item">
                      <div className="tw-row-between">
                        <div className="tw-row" style={{ gap: 5 }}>
                          <span className="tw-badge tw-badge-indigo">{actor}</span>
                          <strong style={{ fontSize: 12.5 }}>{humanizeText(item.step) || item.step}</strong>
                          {cleanTag ? <span className="tw-badge">{cleanTag}</span> : null}
                        </div>
                        <div className="tw-row" style={{ gap: 5 }}>
                          <span className="tw-muted" style={{ fontSize: 11 }} title={formatFullTimestamp(item.ts)}>
                            {formatExactTime(item.ts)}
                          </span>
                          {typeof item.exitCode === 'number' ? (
                            <span className={`tw-badge ${item.exitCode === 0 ? 'tw-badge-spruce' : 'tw-badge-terracotta'}`}>
                              {item.exitCode === 0 ? t('drawer.statusPass') : t('drawer.statusFail')}
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <div style={{ fontSize: 12.5 }}>{cleanSummary}</div>
                    </div>
                  )
                })
              )}
            </section>
          ) : null}

          {/* Tab 3: Delivery & Lazy Diff */}
          {tab === 'delivery' ? (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-label={t('drawer.tabDelivery', { kind: '', count: gitSummary?.totalFiles ?? 0 })}>
              {delivery || gitSummary ? (
                <>
                  {/* Impact Chips Summary */}
                  <div className="tw-chip-row">
                    {workspaceDisplay ? <span className="tw-repo-chip hit">{workspaceDisplay}</span> : null}
                    {gitSummary ? (
                      <span className="tw-badge tw-badge-indigo">
                        {t('drawer.impactFiles', { count: gitSummary.totalFiles })}
                      </span>
                    ) : null}
                    {gitSummary && !isNonGitDelivery ? (
                      <span className="tw-badge tw-badge-spruce">
                        +{gitSummary.totalAdditions} / -{gitSummary.totalDeletions}
                      </span>
                    ) : null}
                    {delivery?.testPassed === true || gitSummary?.testPassed === true ? (
                      <span className="tw-badge tw-badge-spruce">✓ {t('drawer.impactTestPass')}</span>
                    ) : delivery?.testPassed === false || gitSummary?.testPassed === false ? (
                      <span className="tw-badge tw-badge-terracotta">✕ {t('drawer.impactTestFail')}</span>
                    ) : null}
                  </div>

                  <div className="tw-meta-grid">
                    <div className="tw-meta-cell">
                      <div className="tw-meta-label">
                        {isNonGitDelivery ? t('drawer.metaWorkDir') : t('drawer.metaRepo')}
                      </div>
                      <div className="tw-meta-val">{gitSummary?.repoName || delivery?.repoName}</div>
                    </div>
                    <div className="tw-meta-cell">
                      <div className="tw-meta-label">
                        {isNonGitDelivery ? t('drawer.metaDirType') : t('drawer.metaBranch')}
                      </div>
                      <div className="tw-meta-val">
                        {isNonGitDelivery ? t('drawer.metaNonGitDir') : gitSummary?.branch || delivery?.branch || '-'}
                      </div>
                    </div>
                    <div className="tw-meta-cell">
                      <div className="tw-meta-label">{t('drawer.metaCommit')}</div>
                      <div className="tw-meta-val" title={gitSummary?.commitSubject}>
                        {gitSummary?.commitSubject
                          ? gitSummary.commitSubject
                          : isNonGitDelivery
                            ? t('drawer.metaNonGitDir')
                            : '-'}
                      </div>
                    </div>
                    <div className="tw-meta-cell">
                      <div className="tw-meta-label">{t('drawer.metaTest')}</div>
                      <div className="tw-meta-val">
                        {delivery?.testPassed === true || gitSummary?.testPassed === true
                          ? `✓ ${delivery?.testSummary || gitSummary?.testSummary || t('drawer.testPassed')}`
                          : delivery?.testPassed === false || gitSummary?.testPassed === false
                            ? `✕ ${delivery?.testSummary || gitSummary?.testSummary || t('drawer.testFailed')}`
                            : delivery?.testSummary || t('drawer.testUnreported')}
                      </div>
                    </div>
                  </div>

                  {gitSummary?.error ? <div className="tw-conflict-box">{gitSummary.error}</div> : null}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="tw-row-between">
                      <strong style={{ fontSize: 12 }}>
                        {isNonGitDelivery
                          ? t('drawer.recentArtifacts', { count: gitSummary?.totalFiles ?? 0 })
                          : t('drawer.changedFiles', { count: gitSummary?.totalFiles ?? 0 })}
                      </strong>
                      {gitSummary && !isNonGitDelivery ? (
                        <span className="tw-muted" style={{ fontFamily: 'var(--tw-font-mono)' }}>
                          +{gitSummary.totalAdditions} / -{gitSummary.totalDeletions}
                        </span>
                      ) : null}
                    </div>

                    {gitSummary && gitSummary.files.length > 0 ? (
                      gitSummary.files.map((file) => (
                        <button
                          key={file.path}
                          type="button"
                          className={`tw-file-row ${selectedFile === file.path ? 'selected' : ''}`}
                          onClick={() => void loadFileDiff(file.path)}
                        >
                          <span className="tw-badge">{file.status}</span>
                          <span className="tw-file-path" title={file.path}>
                            {file.path}
                          </span>
                          {!isNonGitDelivery ? (
                            <span style={{ fontFamily: 'var(--tw-font-mono)', fontSize: 11, whiteSpace: 'nowrap' }}>
                              <span style={{ color: 'var(--tw-spruce)' }}>+{file.additions}</span>{' '}
                              <span style={{ color: 'var(--tw-terracotta)' }}>-{file.deletions}</span>
                            </span>
                          ) : null}
                        </button>
                      ))
                    ) : (
                      <div className="tw-muted">{t('drawer.cleanWorkspace')}</div>
                    )}
                  </div>

                  {selectedFile ? (
                    <div className="tw-diff-box">
                      <div className="tw-diff-head">
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {selectedFile}
                        </span>
                        <button
                          type="button"
                          className="tw-btn tw-btn-sm"
                          onClick={() => void handleOpenInOrca(selectedFile)}
                        >
                          {t('action.openInOrca')}
                        </button>
                      </div>

                      {diffLoading ? (
                        <div className="tw-empty" style={{ padding: 16 }}>
                          {t('drawer.loadingDiff')}
                        </div>
                      ) : diffData?.error ? (
                        <div style={{ padding: 10 }} className="tw-muted">
                          {diffData.error}
                        </div>
                      ) : diffData?.isBinary || diffData?.binary ? (
                        <div style={{ padding: 10 }} className="tw-muted">
                          {t('drawer.binaryFile')}
                        </div>
                      ) : diffData ? (
                        <>
                          {diffData.truncated ? (
                            <div className="tw-notice" style={{ fontSize: 11.5 }}>
                              {t('drawer.diffTruncated')}
                            </div>
                          ) : null}
                          <pre className="tw-diff-pre">
                            {diffData.diff.split('\n').map((line, idx) => {
                              const cls =
                                line.startsWith('+') && !line.startsWith('+++')
                                  ? 'add'
                                  : line.startsWith('-') && !line.startsWith('---')
                                    ? 'del'
                                    : line.startsWith('@@')
                                      ? 'hunk'
                                      : ''
                              return (
                                <div key={idx} className={`tw-diff-line ${cls}`}>
                                  {line || ' '}
                                </div>
                              )
                            })}
                          </pre>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="tw-empty">{t('drawer.noDelivery')}</div>
              )}
            </section>
          ) : null}

          {/* Collapsed Technical Details (all raw IDs & paths tucked cleanly here) */}
          <details className="tw-tech-details">
            <summary>{t('drawer.techDetails')}</summary>
            <div className="tw-tech-grid">
              <div className="tw-tech-row">
                <span>{t('drawer.techDemandId')}</span>
                <code>{brief.id}</code>
              </div>
              {typeof brief.itemNumber === 'number' ? (
                <div className="tw-tech-row">
                  <span>{t('drawer.techItem')}</span>
                  <code>
                    #{brief.itemNumber}
                    {typeof brief.itemVersion === 'number' ? ` (v${brief.itemVersion})` : ''}
                  </code>
                </div>
              ) : null}
              {brief.dispatchIds && brief.dispatchIds.length > 0 ? (
                <div className="tw-tech-row">
                  <span>{t('drawer.techDispatches')}</span>
                  <code>{brief.dispatchIds.join(', ')}</code>
                </div>
              ) : null}
              {delivery?.repoPath || gitSummary?.repoPath ? (
                <div className="tw-tech-row">
                  <span>{t('drawer.techRepoPath')}</span>
                  <code>{delivery?.repoPath || gitSummary?.repoPath}</code>
                </div>
              ) : null}
              {delivery?.worktreePath || gitSummary?.worktreePath ? (
                <div className="tw-tech-row">
                  <span>{t('drawer.techWorktree')}</span>
                  <code>{delivery?.worktreePath || gitSummary?.worktreePath}</code>
                </div>
              ) : null}
              {gitSummary?.headSha ? (
                <div className="tw-tech-row">
                  <span>{t('drawer.techCommit')}</span>
                  <code>{gitSummary.headSha}</code>
                </div>
              ) : null}
            </div>
          </details>
        </div>

        {/* Footer: State-Machine Guarded Accept & Archive / Real Rework Auto-Dispatch */}
        {canShowAcceptRework ? (
          <div className="tw-drawer-footer">
            {showReworkBox ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <textarea
                  className="tw-textarea"
                  style={{ minHeight: 58 }}
                  placeholder={t('drawer.reworkPlaceholder')}
                  value={reworkNote}
                  onChange={(e) => {
                    setReworkNote(e.target.value)
                    setReworkPreviewCmd(null)
                  }}
                />
                {reworkPreviewCmd ? (
                  <div className="tw-code">{t('drawer.previewCmd', { cmd: reworkPreviewCmd.join(' ') })}</div>
                ) : null}
                <div className="tw-row-between">
                  <button
                    type="button"
                    className="tw-btn tw-btn-sm"
                    onClick={() => {
                      setShowReworkBox(false)
                      setReworkPreviewCmd(null)
                    }}
                  >
                    {t('action.cancel')}
                  </button>
                  <div className="tw-row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="tw-btn tw-btn-sm"
                      disabled={statusBusy || !reworkNote.trim()}
                      onClick={() => void handleStatusAction('rework', true)}
                    >
                      {t('drawer.reworkPreviewBtn')}
                    </button>
                    <button
                      type="button"
                      className="tw-btn tw-btn-warn tw-btn-sm"
                      disabled={statusBusy || !reworkNote.trim()}
                      onClick={() => void handleStatusAction('rework', false)}
                    >
                      {statusBusy
                        ? t('drawer.submitting')
                        : t('drawer.reworkConfirmBtn', { round: brief.round + 1 })}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="tw-row-between">
                  <button
                    type="button"
                    className="tw-btn"
                    disabled={statusBusy}
                    onClick={() => setShowReworkBox(true)}
                  >
                    {t('drawer.reworkBtn')}
                  </button>
                  <button
                    type="button"
                    className="tw-btn tw-btn-primary"
                    disabled={statusBusy || brief.status === 'delivered'}
                    title={t('drawer.acceptNoGitHint')}
                    onClick={() => void handleStatusAction('accept')}
                  >
                    {brief.status === 'delivered'
                      ? t('drawer.acceptedBtn')
                      : statusBusy
                        ? t('drawer.processing')
                        : t('drawer.acceptBtn')}
                  </button>
                </div>
                <div className="tw-muted" style={{ fontSize: 11 }}>
                  {t('drawer.acceptNoGitHint')}
                </div>
              </>
            )}
          </div>
        ) : null}

      {readerEntry ? (
        <div
          className="tw-md-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setReaderEntry(null)}
        >
          <div className="tw-md-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tw-md-modal-head">
              <div className="tw-row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 13 }}>
                  {humanizeActorLabel(readerEntry.role, readerEntry.author, lang)}
                </strong>
                <span className="tw-badge">{phaseLabel(readerEntry.phase)}</span>
                <span className="tw-muted tw-mono" style={{ fontSize: 11 }}>
                  {formatFullTimestamp(readerEntry.ts)}
                </span>
              </div>
              <div className="tw-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="tw-btn tw-btn-sm"
                  onClick={() => void handleCopyReader(readerEntry.content)}
                >
                  {copiedReader ? t('drawer.copiedMarkdown') : t('drawer.copyMarkdownBtn')}
                </button>
                {readerEntry.chatId && (readerEntry.botName || brief.leadBot) ? (
                  <button
                    type="button"
                    className="tw-btn tw-btn-sm"
                    onClick={() => void handleOpenChat(readerEntry.botName || brief.leadBot, readerEntry.chatId!)}
                  >
                    {t('drawer.openChatBtn')}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="tw-btn tw-btn-ghost tw-btn-sm"
                  onClick={() => setReaderEntry(null)}
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="tw-md-modal-body">
              {readerEntry.attachments && readerEntry.attachments.length > 0 ? (
                <div className="tw-attach-row" style={{ marginTop: 0, marginBottom: 12 }}>
                  {readerEntry.attachments.map((attPath) => {
                    const fileName = attPath.split(/[\\/]/).pop() || attPath
                    return (
                      <button
                        key={attPath}
                        type="button"
                        className="tw-attach-chip"
                        title={attPath}
                        onClick={() => void handleOpenAttachment(attPath)}
                      >
                        <span>📄</span>
                        <span>{fileName} ↗</span>
                      </button>
                    )
                  })}
                </div>
              ) : null}
              <RichMarkdown content={readerEntry.content} />
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}
