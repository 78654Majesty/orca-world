// Boots OrcaWorld on all 3 surfaces: sidebar panel, .orcaworld custom editor, browser dashboard.
import './team/team-theme.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { createTeamClient, type WorkbenchSurface } from './team/team-client.ts'

function boot(): void {
  const root = document.getElementById('root')
  if (!root) return
  const surface = (document.documentElement.dataset.surface as WorkbenchSurface | undefined) ?? 'panel'
  const { client, missingToken } = createTeamClient(surface)

  if (!client || missingToken) {
    root.innerHTML =
      '<div class="tw-empty" style="height:100%;justify-content:center;"><h3>缺少访问令牌</h3><div class="tw-muted">请在 Orca 设置中开启 Browser Dashboard，并通过 Orca 提供的带令牌链接打开独立大屏。</div></div>'
    return
  }

  createRoot(root).render(
    <StrictMode>
      <App client={client} surface={surface} />
    </StrictMode>
  )
}

boot()
