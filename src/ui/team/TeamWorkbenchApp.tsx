import { useCallback, useEffect, useMemo, useState } from 'react'
import type {
  DiscoveredBot,
  TeamConfig,
  TeamSnapshotPayload,
  WorkspaceRepoGroup
} from '../../shared/team-contract.ts'
import { DemandWarRoom } from './DemandWarRoom.tsx'
import { I18nContext, translate, type I18nKey, type Lang } from './i18n.ts'
import { NewDemandModal } from './NewDemandModal.tsx'
import {
  detectOrcaFrame,
  isNarrowViewport,
  pruneSyncedNeedsYou,
  recordSubmittedNeedsYou,
  resolveTheme,
  type SubmittedNeedsYouMap,
  type SubmittedNeedsYouRecord,
  type TeamClient,
  type ThemeMode,
  type ThemePreference,
  type WorkbenchSurface
} from './team-client.ts'
import { TeamConfigView } from './TeamConfigView.tsx'

export interface TeamWorkbenchAppProps {
  client: TeamClient
  surface: WorkbenchSurface
}

type ActiveView = 'warroom' | 'config'
const THEME_STORAGE_KEY = 'team-workbench:theme-pref'
const LANG_STORAGE_KEY = 'team-workbench:lang'

function readStoredThemePref(): ThemePreference {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'auto') return raw
  } catch {
    // ignore storage restriction
  }
  return 'auto'
}

function readStoredLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY)
    if (raw === 'zh' || raw === 'en') return raw
  } catch {
    // ignore storage restriction
  }
  return 'zh'
}

function detectHostTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    if (document.documentElement.classList.contains('dark')) return 'dark'
    if (document.documentElement.classList.contains('light')) return 'light'
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'dark'
}

function useViewportWidth(): number {
  const [width, setWidth] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1024))
  useEffect(() => {
    const update = () => setWidth(window.innerWidth)
    window.addEventListener('resize', update)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(document.documentElement)
    return () => {
      window.removeEventListener('resize', update)
      ro?.disconnect()
    }
  }, [])
  return width
}

export function TeamWorkbenchApp({ client, surface }: TeamWorkbenchAppProps) {
  const width = useViewportWidth()
  const narrow = isNarrowViewport(width)

  const [view, setView] = useState<ActiveView>('warroom')
  const [lang, setLangState] = useState<Lang>(readStoredLang)
  const [themePref, setThemePref] = useState<ThemePreference>(readStoredThemePref)
  const [hostTheme, setHostTheme] = useState<ThemeMode>(detectHostTheme)
  const effectiveTheme = resolveTheme(themePref, hostTheme)

  const [snapshot, setSnapshot] = useState<TeamSnapshotPayload | null>(null)
  const [config, setConfig] = useState<TeamConfig | null>(null)
  const [groups, setGroups] = useState<WorkspaceRepoGroup[]>([])
  const [bots, setBots] = useState<DiscoveredBot[]>([])
  const [scanning, setScanning] = useState(false)
  const [selectedDemandId, setSelectedDemandId] = useState<string | null>(null)
  const [newDemandOpen, setNewDemandOpen] = useState(false)
  const [bannerNotice, setBannerNotice] = useState<string | null>(null)
  const [connStatus, setConnStatus] = useState<'connecting' | 'live' | 'offline'>('connecting')
  const [connError, setConnError] = useState<string | null>(null)
  const [reconnectTick, setReconnectTick] = useState(0)
  const [submittedDecisions, setSubmittedDecisions] = useState<SubmittedNeedsYouMap>({})

  const handleMarkDecisionSubmitted = useCallback((record: SubmittedNeedsYouRecord) => {
    setSubmittedDecisions((prev) => recordSubmittedNeedsYou(prev, record))
  }, [])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // ignore storage restriction
    }
  }, [])

  const t = useCallback(
    (key: I18nKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang]
  )

  const i18nValue = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])

  // Apply theme attribute to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = effectiveTheme
  }, [effectiveTheme])

  // Subscribe to Orca live theme events + OS color-scheme fallback
  useEffect(() => {
    const frame = detectOrcaFrame()
    const sub = frame?.on?.('theme', (payload) => {
      const scheme = (payload as { colorScheme?: string } | null)?.colorScheme
      if (scheme === 'light' || scheme === 'dark') setHostTheme(scheme)
    })
    const mq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null
    const onMq = () => setHostTheme(detectHostTheme())
    mq?.addEventListener?.('change', onMq)
    return () => {
      sub?.dispose()
      mq?.removeEventListener?.('change', onMq)
    }
  }, [])

  const refreshSnapshot = useCallback(async () => {
    const res = await client.request('demands.snapshot', { forceRefresh: true })
    if (res.ok) setSnapshot(res.result)
  }, [client])

  // Auto-prune locked Needs You submissions as soon as snapshot reflects status/version advance
  useEffect(() => {
    if (!snapshot) return
    setSubmittedDecisions((prev) => pruneSyncedNeedsYou(prev, snapshot.demands))
  }, [snapshot])

  // Bounded auto-poll (~2s × 10 ticks = 20s) while any Needs You submission is syncing asynchronously
  const syncingKeys = useMemo(
    () =>
      Object.values(submittedDecisions)
        .map((r) => `${r.demandId}:${r.version}:${r.submittedAt}`)
        .sort()
        .join('|'),
    [submittedDecisions]
  )
  useEffect(() => {
    if (!syncingKeys) return
    let ticks = 0
    const MAX_TICKS = 10
    const timer = window.setInterval(() => {
      ticks += 1
      void refreshSnapshot()
      if (ticks >= MAX_TICKS) {
        window.clearInterval(timer)
      }
    }, 2000)
    return () => {
      window.clearInterval(timer)
    }
  }, [syncingKeys, refreshSnapshot])

  const scanRepos = useCallback(async () => {
    setScanning(true)
    const res = await client.request('team.scanRepos', {})
    setScanning(false)
    if (res.ok) {
      setGroups(res.result.groups)
      setBots(res.result.bots)
    }
  }, [client])

  // Connect lifecycle: team.connect on mount, team.disconnect on unmount & beforeunload
  useEffect(() => {
    let active = true
    setConnError(null)
    setConnStatus('connecting')
    const boot = async () => {
      const [connRes, cfgRes] = await Promise.all([
        client.connect(),
        client.request('team.getConfig', {})
      ])
      if (!active) return
      if (connRes.ok) {
        setSnapshot(connRes.result.snapshot)
        setConnError(null)
        setConnStatus('live')
      } else {
        setConnError(connRes.error.message || 'OrcaWorld RPC unavailable')
        setConnStatus('offline')
      }
      if (cfgRes.ok) setConfig(cfgRes.result.config)
      void scanRepos()
    }
    void boot()

    const unsubscribe = client.subscribe({
      onSnapshot: (next) => {
        if (active) setSnapshot(next)
      },
      onConfigChanged: ({ config: next }) => {
        if (active) setConfig(next)
      },
      onDemandsChanged: () => {
        if (active) void refreshSnapshot()
      },
      onConnectionChange: (status) => {
        if (!active) return
        setConnStatus(status)
        if (status === 'live') setConnError(null)
      },
      onAuthError: (message) => {
        if (!active) return
        setConnStatus('offline')
        setConnError(message)
      }
    })

    const onBeforeUnload = () => {
      void client.disconnect()
    }
    window.addEventListener('beforeunload', onBeforeUnload)

    return () => {
      active = false
      window.removeEventListener('beforeunload', onBeforeUnload)
      unsubscribe()
      void client.disconnect()
    }
  }, [client, refreshSnapshot, scanRepos, reconnectTick])

  const toggleTheme = () => {
    const next: ThemeMode = effectiveTheme === 'light' ? 'dark' : 'light'
    setThemePref(next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }

  const handleOpenFullscreen = async () => {
    setBannerNotice(null)
    if (client.getDashboardUrl) {
      const url = await client.getDashboardUrl()
      if (url && client.openExternal) {
        await client.openExternal(url)
        return
      }
    }
    setBannerNotice(t('notice.fullscreenHint'))
  }

  const needsYouCount = snapshot?.stats.needsYouCount ?? 0

  return (
    <I18nContext.Provider value={i18nValue}>
      <div className="tw-shell">
        <header className={`tw-topbar ${narrow ? 'narrow' : ''}`}>
          <div className="tw-topbar-left">
            <div className="tw-brand" title={`${t('brand.guild')} · ${t('brand.sub')}`}>
              <span className="tw-brand-mark tw-px-font" aria-hidden="true">OW</span>
              <div className="tw-brand-copy">
                <span className="tw-brand-title tw-px-font">{t('brand.guild')}</span>
                <span className="tw-brand-sub">{t('brand.sub')}</span>
              </div>
            </div>

            <nav className="tw-px-nav" aria-label={t('nav.warroom')}>
              <button
                type="button"
                className={`tw-px-nav-btn ${view === 'warroom' ? 'active' : ''}`}
                onClick={() => {
                  setView('warroom')
                  setSelectedDemandId(null)
                }}
              >
                <span>{t('nav.warroom')}</span>
                {needsYouCount > 0 ? <span className="tw-count-dot tw-px-font">{needsYouCount}</span> : null}
              </button>
              <button
                type="button"
                className={`tw-px-nav-btn ${view === 'config' ? 'active' : ''}`}
                onClick={() => {
                  setView('config')
                  if (groups.length === 0 && !scanning) void scanRepos()
                }}
              >
                {t('nav.config')}
              </button>
            </nav>
          </div>

          <div className="tw-top-actions">
            <button
              type="button"
              className="tw-btn tw-btn-primary tw-btn-sm"
              onClick={() => setNewDemandOpen(true)}
            >
              {t('action.newDemand')}
            </button>
            {surface === 'panel' ? (
              <button
                type="button"
                className="tw-btn tw-btn-sm tw-icon-compact"
                onClick={() => void handleOpenFullscreen()}
                title={t('action.fullscreenTitle')}
                aria-label={t('action.fullscreen')}
              >
                <span>↗</span>
                <span className="tw-btn-label">{t('action.fullscreen')}</span>
              </button>
            ) : null}
            <button
              type="button"
              className="tw-btn tw-btn-sm tw-px-font tw-util-btn"
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              title={t('action.langToggleTitle')}
              aria-label={t('action.langToggleTitle')}
            >
              {lang === 'zh' ? 'EN' : '中'}
            </button>
            <button
              type="button"
              className="tw-btn tw-btn-sm tw-icon-compact"
              onClick={toggleTheme}
              title={t('action.themeToggleTitle')}
              aria-label={t('action.themeToggleTitle')}
            >
              <span>{effectiveTheme === 'light' ? '☀' : '☾'}</span>
              <span className="tw-btn-label">
                {effectiveTheme === 'light' ? t('action.themeLight') : t('action.themeDark')}
              </span>
            </button>
          </div>
        </header>

        {connError || connStatus === 'offline' ? (
          <div className="tw-conn-banner" role="status">
            <span>
              {connError ? t('notice.connError', { message: connError }) : t('notice.connOffline')}
            </span>
            <button
              type="button"
              className="tw-btn tw-btn-sm"
              onClick={() => setReconnectTick((n) => n + 1)}
            >
              {t('action.retry')}
            </button>
          </div>
        ) : null}

        {bannerNotice ? (
          <div className="tw-notice">
            <span>{bannerNotice}</span>
            <button type="button" className="tw-btn tw-btn-ghost tw-btn-sm" onClick={() => setBannerNotice(null)}>
              ✕
            </button>
          </div>
        ) : null}

        <div className="tw-body">
          {view === 'warroom' ? (
            <DemandWarRoom
              snapshot={snapshot}
              config={config}
              narrow={narrow}
              client={client}
              selectedDemandId={selectedDemandId}
              submittedDecisions={submittedDecisions}
              onDecisionSubmitted={handleMarkDecisionSubmitted}
              onSelectDemand={setSelectedDemandId}
              onRefresh={refreshSnapshot}
              onOpenNewDemand={() => setNewDemandOpen(true)}
            />
          ) : config ? (
            <TeamConfigView
              client={client}
              config={config}
              narrow={narrow}
              groups={groups}
              bots={bots}
              scanning={scanning}
              onRescan={scanRepos}
              onConfigSaved={(saved) => setConfig(saved)}
            />
          ) : (
            <div className="tw-empty" style={{ width: '100%', justifyContent: 'center' }}>
              {t('notice.loadingConfig')}
            </div>
          )}
        </div>

        <NewDemandModal
          open={newDemandOpen}
          client={client}
          config={config}
          groups={groups}
          onClose={() => setNewDemandOpen(false)}
          onCreated={(demandId) => {
            setSelectedDemandId(demandId)
            setView('warroom')
            void refreshSnapshot()
          }}
        />
      </div>
    </I18nContext.Provider>
  )
}
