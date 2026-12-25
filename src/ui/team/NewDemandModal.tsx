import { useEffect, useMemo, useState } from 'react'
import {
  getActiveTeam,
  type CreateDemandResult,
  type TeamConfig,
  type TeamRpcRequest,
  type WorkspaceRepoGroup
} from '../../shared/team-contract.ts'
import { useI18n } from './i18n.ts'
import {
  buildTargetSelections,
  mergeGroupsWithTeamRepos,
  RepoTreeSelector
} from './RepoTreeSelector.tsx'
import type { TeamClient } from './team-client.ts'

export interface NewDemandModalProps {
  open: boolean
  client: TeamClient
  config: TeamConfig | null
  groups: WorkspaceRepoGroup[]
  onClose: () => void
  onCreated: (demandId: string) => void
}

export function NewDemandModal({ open, client, config, groups, onClose, onCreated }: NewDemandModalProps) {
  const { t } = useI18n()
  const defaultTeam = getActiveTeam(config)
  const [teamId, setTeamId] = useState<string>(defaultTeam?.id ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(() => new Set())
  const [preview, setPreview] = useState<CreateDemandResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dispatchWarning, setDispatchWarning] = useState<{ demandId: string; message: string } | null>(null)

  useEffect(() => {
    if (!open) return
    const active = getActiveTeam(config)
    if (active && (!teamId || !config?.teams.some((team) => team.id === teamId))) {
      setTeamId(active.id)
    }
  }, [open, config, teamId])

  const resetAndClose = () => {
    setTitle('')
    setDescription('')
    setSelectedPaths(new Set())
    setPreview(null)
    setError(null)
    setDispatchWarning(null)
    onClose()
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') resetAndClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const selectedTeam = useMemo(
    () => config?.teams.find((team) => team.id === teamId) ?? getActiveTeam(config),
    [config, teamId]
  )

  const mergedGroups = useMemo(
    () => mergeGroupsWithTeamRepos(groups, selectedTeam),
    [groups, selectedTeam]
  )

  if (!open) return null

  const buildPayload = (dryRun: boolean): TeamRpcRequest<'demands.create'> => {
    const { targetRepos, targetSelections } = buildTargetSelections(mergedGroups, selectedPaths)
    const payload: TeamRpcRequest<'demands.create'> = {
      title: title.trim(),
      dryRun
    }
    if (description.trim()) payload.description = description.trim()
    if (selectedTeam?.id) payload.teamId = selectedTeam.id
    if (selectedTeam?.name) payload.teamName = selectedTeam.name
    if (selectedTeam?.leadRole.botName) payload.leadBot = selectedTeam.leadRole.botName
    if (targetRepos.length > 0) payload.targetRepos = targetRepos
    if (targetSelections.length > 0) payload.targetSelections = targetSelections
    return payload
  }

  const handlePreview = async () => {
    if (!title.trim()) {
      setError(t('modal.titleRequired'))
      return
    }
    setBusy(true)
    setError(null)
    const res = await client.request('demands.create', buildPayload(true))
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
      return
    }
    setPreview(res.result)
  }

  const handleConfirm = async () => {
    if (!title.trim()) {
      setError(t('modal.titleRequired'))
      return
    }
    setBusy(true)
    setError(null)
    const res = await client.request('demands.create', buildPayload(false))
    setBusy(false)
    if (!res.ok) {
      setError(res.error.message)
      return
    }
    const createdId = res.result.demand.id
    onCreated(createdId)
    if (res.result.dispatchResult?.ok === false) {
      setDispatchWarning({
        demandId: createdId,
        message: res.result.dispatchResult.message || t('modal.dispatchWarnTitle')
      })
      return
    }
    resetAndClose()
  }

  const teams = config?.teams ?? []

  return (
    <div
      className="tw-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('modal.title')}
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose()
      }}
    >
      <div className="tw-modal">
        <div className="tw-row-between">
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>{t('modal.title')}</div>
            <div className="tw-muted">{t('modal.subtitle')}</div>
          </div>
          <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={resetAndClose}>
            ✕
          </button>
        </div>

        {teams.length > 0 ? (
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontWeight: 600, fontSize: 12 }}>{t('modal.teamLabel')}</span>
            <select
              className="tw-select"
              value={selectedTeam?.id ?? ''}
              onChange={(e) => {
                setTeamId(e.target.value)
                setPreview(null)
              }}
            >
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {t('modal.teamOption', {
                    name: team.name,
                    lead: team.leadRole.botName || team.leadRole.name,
                    count: team.roles.length
                  })}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span style={{ fontWeight: 600, fontSize: 12 }}>{t('modal.titleLabel')}</span>
          <input
            className="tw-input"
            placeholder={t('modal.titlePlaceholder')}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setPreview(null)
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span style={{ fontWeight: 600, fontSize: 12 }}>{t('modal.descLabel')}</span>
          <textarea
            className="tw-textarea"
            placeholder={t('modal.descPlaceholder')}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              setPreview(null)
            }}
          />
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="tw-row-between">
            <span style={{ fontWeight: 600, fontSize: 12 }}>
              {t('modal.targetsLabel', { count: selectedPaths.size })}
            </span>
            {selectedPaths.size > 0 ? (
              <button
                type="button"
                className="tw-btn tw-btn-ghost tw-btn-sm"
                onClick={() => {
                  setSelectedPaths(new Set())
                  setPreview(null)
                }}
              >
                {t('modal.clearSelection')}
              </button>
            ) : null}
          </div>
          <div style={{ maxHeight: 210, overflowY: 'auto' }}>
            <RepoTreeSelector
              groups={mergedGroups}
              selectedPaths={selectedPaths}
              onChangeSelected={(next) => {
                setSelectedPaths(next)
                setPreview(null)
              }}
              emptyText={t('modal.targetsEmpty')}
            />
          </div>
        </div>

        {preview ? (
          <div className="tw-consensus-card">
            <div className="tw-consensus-title">{t('modal.previewTitle')}</div>
            <div className="tw-muted">
              {t('modal.previewMeta', {
                team: preview.demand.teamName || selectedTeam?.name || '-',
                lead: preview.demand.leadBot
              })}
            </div>
            <div className="tw-code">{preview.commandPreview.join(' ')}</div>
          </div>
        ) : null}

        {error ? <div className="tw-conflict-box">{error}</div> : null}

        {dispatchWarning ? (
          <div className="tw-conflict-box" role="alert">
            <strong>{t('modal.dispatchWarnTitle')}</strong>
            <span>{dispatchWarning.message}</span>
          </div>
        ) : null}

        <div className="tw-row-between" style={{ paddingTop: 4 }}>
          {dispatchWarning ? (
            <>
              <span className="tw-muted">{t('modal.dispatchWarnHint')}</span>
              <button type="button" className="tw-btn tw-btn-primary" onClick={resetAndClose}>
                {t('modal.viewCreatedBtn')}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="tw-btn" onClick={resetAndClose} disabled={busy}>
                {t('action.cancel')}
              </button>
              <div className="tw-row">
                <button type="button" className="tw-btn" onClick={() => void handlePreview()} disabled={busy || !title.trim()}>
                  {busy && !preview ? t('modal.previewing') : t('modal.previewDispatchBtn')}
                </button>
                <button type="button" className="tw-btn tw-btn-primary" onClick={() => void handleConfirm()} disabled={busy || !title.trim()}>
                  {busy && preview ? t('modal.creating') : t('modal.confirmCreateBtn')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
