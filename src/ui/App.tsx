import { TeamWorkbenchApp } from './team/TeamWorkbenchApp.tsx'
import type { TeamClient, WorkbenchSurface } from './team/team-client.ts'

export interface AppProps {
  client: TeamClient
  surface: WorkbenchSurface
}

export function App({ client, surface }: AppProps) {
  return <TeamWorkbenchApp client={client} surface={surface} />
}
