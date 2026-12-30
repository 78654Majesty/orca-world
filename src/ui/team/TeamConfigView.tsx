import { useEffect, useMemo, useState } from 'react'
import {
  createTeamFromTemplate,
  getActiveTeam,
  type BoundRepo,
  type DiscoveredBot,
  type DynamicTeamRole,
  type OfferCreateBotResult,
  type RoleBindingMode,
  type TeamConfig,
  type TeamDefinition,
  type TeamScenario,
  type WorkspaceRepoGroup
} from '../../shared/team-contract.ts'
import { useI18n } from './i18n.ts'
import { mergeGroupsWithTeamRepos, RepoTreeSelector } from './RepoTreeSelector.tsx'
import { SpotlightCard } from './SpotlightCard.tsx'
import type { TeamClient } from './team-client.ts'

export interface TeamConfigViewProps {
  client: TeamClient
  config: TeamConfig
  narrow: boolean
  groups: WorkspaceRepoGroup[]
  bots: DiscoveredBot[]
  scanning: boolean
  onRescan: () => Promise<void>
  onConfigSaved: (config: TeamConfig) => void
}

export function TeamConfigView({
  client,
  config,
  narrow,
  groups,
  bots,
  scanning,
  onRescan,
  onConfigSaved
}: TeamConfigViewProps) {
  const { t } = useI18n()
  const [draft, setDraft] = useState<TeamConfig>(config)
  const [selectedRoleId, setSelectedRoleId] = useState<string>('')
  const [saving, setSaving] = useState(false)
  const [syncToBots, setSyncToBots] = useState(true)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [showTemplateMenu, setShowTemplateMenu] = useState(false)

  const [offerDraft, setOfferDraft] = useState<{
    roleId: string
    name: string
    purpose: string
    preview: OfferCreateBotResult | null
    busy: boolean
    resultMsg: string | null
  } | null>(null)

  useEffect(() => {
    setDraft(config)
  }, [config])

  const activeTeam: TeamDefinition | null = getActiveTeam(draft)

  useEffect(() => {
    if (!activeTeam) {
      setSelectedRoleId('')
      return
    }
    if (activeTeam.roles.length === 0) {
      setSelectedRoleId('')
    } else if (!activeTeam.roles.some((r) => r.id === selectedRoleId)) {
      setSelectedRoleId(activeTeam.roles[0].id)
    }
  }, [activeTeam?.id, activeTeam?.roles.length, selectedRoleId])

  const activeRole: DynamicTeamRole | null =
    activeTeam?.roles.find((r) => r.id === selectedRoleId) ?? activeTeam?.roles[0] ?? null

  const mergedGroups = useMemo(
    () => mergeGroupsWithTeamRepos(groups, activeTeam),
    [groups, activeTeam]
  )

  const repoByPath = useMemo(() => {
    const map = new Map<string, BoundRepo>()
    for (const g of mergedGroups) {
      for (const r of g.repos) map.set(r.repoPath, r)
    }
    return map
  }, [mergedGroups])

  const scenarioLabel = (scenario: TeamScenario): string => {
    if (scenario === 'software-dev') return t('config.scenarioDev')
    if (scenario === 'stock-trading') return t('config.scenarioStock')
    return t('config.scenarioCustom')
  }

  const mutateActiveTeam = (updater: (team: TeamDefinition) => TeamDefinition) => {
    if (!activeTeam) return
    setFeedback(null)
    setDraft((prev) => ({
      ...prev,
      teams: prev.teams.map((team) => (team.id === activeTeam.id ? updater(team) : team))
    }))
  }

  const handleAddTeam = (scenario: TeamScenario) => {
    setFeedback(null)
    const created = createTeamFromTemplate(scenario)
    setDraft((prev) => ({
      ...prev,
      activeTeamId: created.id,
      teams: [...prev.teams, created]
    }))
    setSelectedRoleId(created.roles[0]?.id ?? '')
    setShowTemplateMenu(false)
  }

  const handleDeleteActiveTeam = () => {
    if (!activeTeam || draft.teams.length <= 1) return
    setFeedback(null)
    setDraft((prev) => {
      const remaining = prev.teams.filter((team) => team.id !== activeTeam.id)
      return {
        ...prev,
        activeTeamId: remaining[0]?.id ?? '',
        teams: remaining
      }
    })
  }

  const handleAddRole = () => {
    if (!activeTeam) return
    const nextOrder = activeTeam.roles.reduce((max, r) => Math.max(max, r.order), 0) + 1
    const newRole: DynamicTeamRole = {
      id: `role-${Date.now().toString(36).slice(-4)}`,
      name: t('config.newRoleName', { n: nextOrder }),
      responsibility: t('config.newRoleResp'),
      order: nextOrder,
      bindingMode: 'virtual-worker',
      boundBotName: null,
      repos: []
    }
    mutateActiveTeam((team) => ({ ...team, roles: [...team.roles, newRole] }))
    setSelectedRoleId(newRole.id)
  }

  const handleUpdateRole = (roleId: string, patch: Partial<DynamicTeamRole>) => {
    mutateActiveTeam((team) => ({
      ...team,
      roles: team.roles.map((r) => (r.id === roleId ? { ...r, ...patch } : r))
    }))
  }

  const handleMoveRole = (roleId: string, delta: -1 | 1) => {
    mutateActiveTeam((team) => {
      const sorted = [...team.roles].sort((a, b) => a.order - b.order)
      const idx = sorted.findIndex((r) => r.id === roleId)
      const swapIdx = idx + delta
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return team
      const tmp = sorted[idx]
      sorted[idx] = sorted[swapIdx]
      sorted[swapIdx] = tmp
      return {
        ...team,
        roles: sorted.map((r, i) => ({ ...r, order: i + 1 }))
      }
    })
  }

  const handleDeleteRole = (roleId: string) => {
    mutateActiveTeam((team) => ({
      ...team,
      roles: team.roles.filter((r) => r.id !== roleId).map((r, i) => ({ ...r, order: i + 1 }))
    }))
  }

  const selectedRepoPaths = useMemo(
    () => new Set((activeRole?.repos ?? []).map((r) => r.repoPath)),
    [activeRole]
  )

  const testCmdByPath = useMemo(() => {
    const map = new Map<string, string>()
    for (const r of activeRole?.repos ?? []) {
      if (r.testCmd) map.set(r.repoPath, r.testCmd)
    }
    return map
  }, [activeRole])

  const handleRoleReposChange = (nextPaths: Set<string>) => {
    if (!activeRole) return
    const existingByPath = new Map(activeRole.repos.map((r) => [r.repoPath, r]))
    const nextRepos: BoundRepo[] = []
    for (const p of nextPaths) {
      const existing = existingByPath.get(p) ?? repoByPath.get(p)
      if (existing) nextRepos.push({ ...existing })
    }
    handleUpdateRole(activeRole.id, { repos: nextRepos })
  }

  const handleRepoTestCmd = (repoPath: string, testCmd: string) => {
    if (!activeRole) return
    handleUpdateRole(activeRole.id, {
      repos: activeRole.repos.map((r) => {
        if (r.repoPath !== repoPath) return r
        const trimmed = testCmd.trim()
        if (!trimmed) {
          const { testCmd: _removed, ...rest } = r
          return rest
        }
        return { ...r, testCmd: trimmed }
      })
    })
  }

  const handleOpenOfferBot = (roleId: string, defaultName: string, defaultPurpose: string) => {
    setOfferDraft({
      roleId,
      name: defaultName,
      purpose: defaultPurpose || defaultName,
      preview: null,
      busy: false,
      resultMsg: null
    })
  }

  const handleRunOfferBot = async (dryRun: boolean) => {
    if (!offerDraft) return
    setOfferDraft((prev) => (prev ? { ...prev, busy: true, resultMsg: null } : null))
    const res = await client.request('team.offerCreateBot', {
      name: offerDraft.name.trim(),
      purpose: offerDraft.purpose.trim(),
      dryRun
    })
    if (!res.ok) {
      setOfferDraft((prev) =>
        prev ? { ...prev, busy: false, resultMsg: t('config.offerFailed', { message: res.error.message }) } : null
      )
      return
    }
    if (dryRun) {
      setOfferDraft((prev) => (prev ? { ...prev, busy: false, preview: res.result } : null))
    } else {
      setOfferDraft((prev) =>
        prev
          ? {
              ...prev,
              busy: false,
              preview: res.result,
              resultMsg: res.result.ok
                ? res.result.message || t('config.offerSentOk')
                : t('config.offerFailed', { message: res.result.message ?? 'unknown' })
            }
          : null
      )
      if (res.result.ok) void onRescan()
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setFeedback(null)
    const res = await client.request('team.saveConfig', { config: draft, syncToBots })
    setSaving(false)
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error.message })
      return
    }
    onConfigSaved(res.result.config)
    const time = new Date(res.result.savedAt).toLocaleTimeString()
    const syncedBots = res.result.botSync?.syncedBots ?? []
    setFeedback({
      kind: 'ok',
      text:
        syncedBots.length > 0
          ? t('config.savedWithBotSync', { time, bots: syncedBots.join('、') })
          : t('config.savedOk', { time })
    })
  }

  if (!activeTeam) {
    return (
      <div className="tw-config-page">
        <div className="tw-empty">{t('config.emptyNoTeams')}</div>
      </div>
    )
  }

  return (
    <div className="tw-config-page">
      <div className="tw-config-inner">
        {/* Multi-Team Switcher & Template Creator */}
        <div className="tw-config-banner">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, minWidth: 220 }}>
            <div className="tw-row" style={{ gap: 6 }}>
              <strong style={{ fontSize: 13.5 }}>{t('config.teamsTitle')}</strong>
              <span className="tw-badge">{t('config.teamsCount', { count: draft.teams.length })}</span>
            </div>
            <div className="tw-chip-row">
              {draft.teams.map((team) => {
                const selected = team.id === activeTeam.id
                return (
                  <button
                    key={team.id}
                    type="button"
                    className={`tw-demand-pill ${selected ? 'selected' : ''}`}
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, activeTeamId: team.id }))
                      setSelectedRoleId(team.roles[0]?.id ?? '')
                    }}
                  >
                    <span>{team.name}</span>
                    <span className="tw-badge">{scenarioLabel(team.scenario)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="tw-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11.5,
                cursor: 'pointer',
                userSelect: 'none'
              }}
            >
              <input
                type="checkbox"
                checked={syncToBots}
                onChange={(e) => setSyncToBots(e.target.checked)}
              />
              <span>{t('config.syncBotsToggle')}</span>
            </label>
            <button type="button" className="tw-btn tw-btn-sm" onClick={() => setShowTemplateMenu((v) => !v)}>
              {t('config.newTeamBtn')}
            </button>
            <button
              type="button"
              className="tw-btn tw-btn-primary tw-btn-sm"
              onClick={() => void handleSave()}
              disabled={saving}
            >
              {saving ? t('config.savingBtn') : t('config.saveBtn')}
            </button>
          </div>
        </div>

        {showTemplateMenu ? (
          <div className="tw-panel" style={{ gap: 8 }}>
            <div className="tw-panel-title">
              <span>{t('config.templateTitle')}</span>
              <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={() => setShowTemplateMenu(false)}>
                ✕
              </button>
            </div>
            <div className="tw-template-grid">
              <button type="button" className="tw-template-card" onClick={() => handleAddTeam('software-dev')}>
                <strong>{t('config.tplDevName')}</strong>
                <span className="tw-muted">{t('config.tplDevDesc')}</span>
              </button>
              <button type="button" className="tw-template-card" onClick={() => handleAddTeam('stock-trading')}>
                <strong>{t('config.tplStockName')}</strong>
                <span className="tw-muted">{t('config.tplStockDesc')}</span>
              </button>
              <button type="button" className="tw-template-card" onClick={() => handleAddTeam('custom')}>
                <strong>{t('config.tplCustomName')}</strong>
                <span className="tw-muted">{t('config.tplCustomDesc')}</span>
              </button>
            </div>
          </div>
        ) : null}

        {feedback ? (
          <div className={feedback.kind === 'ok' ? 'tw-consensus-card' : 'tw-conflict-box'} style={{ padding: '7px 10px' }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>{feedback.text}</span>
          </div>
        ) : null}

        {/* Active Team Metadata */}
        <div className="tw-panel">
          <div className="tw-panel-title">
            <span>{t('config.basicInfo')}</span>
            {draft.teams.length > 1 ? (
              <button type="button" className="tw-btn tw-btn-sm" onClick={handleDeleteActiveTeam}>
                {t('config.deleteTeamBtn')}
              </button>
            ) : null}
          </div>
          <div className={`tw-team-meta-row ${narrow ? 'narrow' : ''}`}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600 }}>{t('config.teamNameLabel')}</span>
              <input
                className="tw-input"
                value={activeTeam.name}
                onChange={(e) => mutateActiveTeam((team) => ({ ...team, name: e.target.value }))}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600 }}>{t('config.scenarioLabel')}</span>
              <select
                className="tw-select"
                value={activeTeam.scenario}
                onChange={(e) =>
                  mutateActiveTeam((team) => ({ ...team, scenario: e.target.value as TeamScenario }))
                }
              >
                <option value="software-dev">{t('config.scenarioDev')}</option>
                <option value="stock-trading">{t('config.scenarioStock')}</option>
                <option value="custom">{t('config.scenarioCustom')}</option>
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600 }}>{t('config.teamDescLabel')}</span>
              <input
                className="tw-input"
                value={activeTeam.description}
                placeholder={t('config.teamDescPlaceholder')}
                onChange={(e) => mutateActiveTeam((team) => ({ ...team, description: e.target.value }))}
              />
            </label>
          </div>
        </div>

        <div className={`tw-config-grid ${narrow ? 'narrow' : ''}`}>
          {/* Left Column: Lead Role + Dynamic Roles */}
          <div className="tw-panel">
            <div className="tw-panel-title">
              <span>{t('config.leadAndRoles')}</span>
              <button type="button" className="tw-btn tw-btn-sm" onClick={handleAddRole}>
                {t('config.addRoleBtn')}
              </button>
            </div>

            <div className="tw-lead-box">
              <div className="tw-row-between">
                <span className="tw-badge tw-badge-terracotta">{t('config.leadBadge')}</span>
                <button
                  type="button"
                  className="tw-btn tw-btn-ghost tw-btn-sm"
                  onClick={() =>
                    handleOpenOfferBot(
                      '__lead__',
                      activeTeam.leadRole.name || t('lane.defaultLead'),
                      activeTeam.leadRole.responsibility
                    )
                  }
                >
                  {t('config.createBotBtn')}
                </button>
              </div>
              <div className="tw-row" style={{ gap: 8 }}>
                <input
                  className="tw-input"
                  style={{ flex: 1, minWidth: 110 }}
                  placeholder={t('config.leadNamePlaceholder')}
                  value={activeTeam.leadRole.name}
                  onChange={(e) =>
                    mutateActiveTeam((team) => ({
                      ...team,
                      leadRole: { ...team.leadRole, name: e.target.value }
                    }))
                  }
                />
                {bots.length > 0 ? (
                  <select
                    className="tw-select"
                    style={{ flex: 1.2, minWidth: 130 }}
                    value={activeTeam.leadRole.botName}
                    onChange={(e) =>
                      mutateActiveTeam((team) => ({
                        ...team,
                        leadRole: { ...team.leadRole, botName: e.target.value }
                      }))
                    }
                  >
                    <option value="">{t('config.leadBotSelectPlaceholder')}</option>
                    {bots.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                        {b.agent ? ` (${b.agent})` : ''}
                      </option>
                    ))}
                    {activeTeam.leadRole.botName && !bots.some((b) => b.name === activeTeam.leadRole.botName) ? (
                      <option value={activeTeam.leadRole.botName}>
                        {activeTeam.leadRole.botName}
                        {t('config.customSuffix')}
                      </option>
                    ) : null}
                  </select>
                ) : (
                  <input
                    className="tw-input"
                    style={{ flex: 1.2, minWidth: 130 }}
                    placeholder={t('config.leadBotInputPlaceholder')}
                    value={activeTeam.leadRole.botName}
                    onChange={(e) =>
                      mutateActiveTeam((team) => ({
                        ...team,
                        leadRole: { ...team.leadRole, botName: e.target.value }
                      }))
                    }
                  />
                )}
              </div>
              <input
                className="tw-input"
                placeholder={t('config.leadRespPlaceholder')}
                value={activeTeam.leadRole.responsibility}
                onChange={(e) =>
                  mutateActiveTeam((team) => ({
                    ...team,
                    leadRole: { ...team.leadRole, responsibility: e.target.value }
                  }))
                }
              />
            </div>

            {offerDraft ? (
              <div className="tw-consensus-card" style={{ gap: 8 }}>
                <div className="tw-row-between">
                  <span className="tw-consensus-title">{t('config.offerTitle')}</span>
                  <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={() => setOfferDraft(null)}>
                    ✕
                  </button>
                </div>
                <input
                  className="tw-input"
                  placeholder={t('config.offerNamePlaceholder')}
                  value={offerDraft.name}
                  onChange={(e) => setOfferDraft((p) => (p ? { ...p, name: e.target.value, preview: null } : null))}
                />
                <input
                  className="tw-input"
                  placeholder={t('config.offerPurposePlaceholder')}
                  value={offerDraft.purpose}
                  onChange={(e) => setOfferDraft((p) => (p ? { ...p, purpose: e.target.value, preview: null } : null))}
                />
                {offerDraft.preview ? (
                  <div className="tw-code">{offerDraft.preview.commandPreview.join(' ')}</div>
                ) : null}
                {offerDraft.resultMsg ? <div className="tw-muted">{offerDraft.resultMsg}</div> : null}
                <div className="tw-row-between">
                  <span className="tw-muted">{t('config.offerHint')}</span>
                  <div className="tw-row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="tw-btn tw-btn-sm"
                      disabled={offerDraft.busy || !offerDraft.name.trim() || !offerDraft.purpose.trim()}
                      onClick={() => void handleRunOfferBot(true)}
                    >
                      {t('config.offerPreviewBtn')}
                    </button>
                    <button
                      type="button"
                      className="tw-btn tw-btn-primary tw-btn-sm"
                      disabled={offerDraft.busy || !offerDraft.name.trim() || !offerDraft.purpose.trim()}
                      onClick={() => void handleRunOfferBot(false)}
                    >
                      {offerDraft.busy ? t('config.offerSending') : t('config.offerSendBtn')}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeTeam.roles.length === 0 ? (
                <div className="tw-empty" style={{ padding: '16px 10px' }}>
                  <span>{t('config.noRoles')}</span>
                </div>
              ) : (
                activeTeam.roles.map((role, idx) => {
                  const selected = role.id === activeRole?.id
                  return (
                    <SpotlightCard
                      key={role.id}
                      className={`tw-role-card ${selected ? 'active' : ''}`}
                      onClick={() => setSelectedRoleId(role.id)}
                    >
                      <div className="tw-row-between">
                        <div className="tw-row" style={{ gap: 6 }}>
                          <span className="tw-badge tw-px-font">#{idx + 1}</span>
                          <input
                            className="tw-input"
                            style={{ width: 130, padding: '3px 7px', fontWeight: 600 }}
                            value={role.name}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleUpdateRole(role.id, { name: e.target.value })}
                          />
                        </div>
                        <div className="tw-row" style={{ gap: 4 }} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            className="tw-btn tw-btn-ghost tw-btn-sm"
                            disabled={idx === 0}
                            title={t('config.moveUp')}
                            onClick={() => handleMoveRole(role.id, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="tw-btn tw-btn-ghost tw-btn-sm"
                            disabled={idx === activeTeam.roles.length - 1}
                            title={t('config.moveDown')}
                            onClick={() => handleMoveRole(role.id, 1)}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="tw-btn tw-btn-ghost tw-btn-sm"
                            title={t('config.deleteRole')}
                            onClick={() => handleDeleteRole(role.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <input
                        className="tw-input"
                        style={{ padding: '4px 8px', fontSize: 12 }}
                        placeholder={t('config.roleRespPlaceholder')}
                        value={role.responsibility}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleUpdateRole(role.id, { responsibility: e.target.value })}
                      />

                      <div className="tw-row-between" style={{ gap: 6 }} onClick={(e) => e.stopPropagation()}>
                        <select
                          className="tw-select"
                          style={{ width: 'auto', flex: 1, padding: '4px 7px', fontSize: 12 }}
                          value={role.bindingMode}
                          onChange={(e) => {
                            const nextMode = e.target.value as RoleBindingMode
                            handleUpdateRole(role.id, {
                              bindingMode: nextMode,
                              boundBotName: nextMode === 'virtual-worker' ? null : role.boundBotName
                            })
                          }}
                        >
                          <option value="virtual-worker">{t('config.modeVirtual')}</option>
                          <option value="existing-bot">{t('config.modeExistingBot')}</option>
                        </select>

                        {role.bindingMode === 'existing-bot' ? (
                          bots.length > 0 ? (
                            <select
                              className="tw-select"
                              style={{ flex: 1, padding: '4px 7px', fontSize: 12 }}
                              value={role.boundBotName ?? ''}
                              onChange={(e) => handleUpdateRole(role.id, { boundBotName: e.target.value || null })}
                            >
                              <option value="">{t('config.selectBotPlaceholder')}</option>
                              {bots.map((b) => (
                                <option key={b.id} value={b.name}>
                                  {b.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              className="tw-input"
                              style={{ flex: 1, padding: '4px 7px', fontSize: 12 }}
                              placeholder={t('config.inputBotPlaceholder')}
                              value={role.boundBotName ?? ''}
                              onChange={(e) => handleUpdateRole(role.id, { boundBotName: e.target.value || null })}
                            />
                          )
                        ) : (
                          <button
                            type="button"
                            className="tw-btn tw-btn-ghost tw-btn-sm"
                            onClick={() => handleOpenOfferBot(role.id, role.name, role.responsibility)}
                          >
                            {t('config.createRoleBotBtn')}
                          </button>
                        )}
                      </div>

                      <div className="tw-chip-row">
                        {role.repos.length > 0 ? (
                          role.repos.map((r) => (
                            <span key={r.repoPath} className="tw-repo-chip">
                              {r.repoName}
                            </span>
                          ))
                        ) : (
                          <span className="tw-muted">{t('config.roleNoRepos')}</span>
                        )}
                      </div>
                    </SpotlightCard>
                  )
                })
              )}
            </div>
          </div>

          {/* Right Column: Collapsible 2-Level RepoTreeSelector */}
          <div className="tw-panel">
            <div className="tw-panel-title">
              <span>
                {t('config.bindDirsTitle')} {activeRole ? `→ ${activeRole.name}` : t('config.bindDirsOptional')}
              </span>
              <button type="button" className="tw-btn tw-btn-sm" onClick={() => void onRescan()} disabled={scanning}>
                {scanning ? t('config.scanningBtn') : t('config.rescanBtn')}
              </button>
            </div>

            {!activeRole ? (
              <div className="tw-empty">
                <div>{t('config.selectRolePrompt')}</div>
                <div className="tw-muted">{t('config.selectRoleHint')}</div>
              </div>
            ) : (
              <RepoTreeSelector
                groups={mergedGroups}
                selectedPaths={selectedRepoPaths}
                onChangeSelected={handleRoleReposChange}
                testCmdByPath={testCmdByPath}
                onChangeTestCmd={handleRepoTestCmd}
                allowTestCmd={true}
                emptyText={scanning ? t('config.scanningEmpty') : t('config.noWorkspacesEmpty')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
