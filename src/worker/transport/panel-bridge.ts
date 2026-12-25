// Orca panels and the canvas editor talk to the worker through plugin.request / panels.post.
import type { OrcaWorkerApi } from 'orca/worker'
import type { FlowDelta, FlowSnapshot } from '../../shared/events.ts'
import type { CommandResponse } from '../../shared/commands.ts'
import { TEAM_RPC_METHODS, type TeamRpcMethod, type TeamRpcResponse } from '../../shared/team-contract.ts'
import { toStrictJson } from '../../shared/strict-json.ts'
import { fitSnapshot } from './snapshot-budget.ts'

/** panels.post payloads are capped at 256 KiB; larger deltas become a resync request. */
const MAX_POST_BYTES = 200 * 1024

export interface PanelTeamBridge {
  handleRpc: <M extends TeamRpcMethod>(
    method: M,
    input: unknown,
    context?: { panelId?: string; clientId?: string; transport?: 'panel' | 'http'; signal?: AbortSignal }
  ) => Promise<TeamRpcResponse<M>>
  connectClient?: (clientId: string) => void
  disconnectClient?: (clientId: string) => void
}

export function connectPanels(
  panels: OrcaWorkerApi['panels'],
  deps: {
    snapshot: () => FlowSnapshot
    subscribe: (listener: (delta: FlowDelta) => void) => () => void
    /** Live output notices: an agent's conversation changed (only its id is sent). */
    subscribeOutput?: (listener: (agentId: string) => void) => () => void
    command: (input: unknown) => Promise<CommandResponse>
    team?: PanelTeamBridge
    log: (message: string) => void
  }
): () => void {
  const disposers = [
    panels.handle('flow.snapshot', () => toStrictJson(fitSnapshot(deps.snapshot())) as never),
    panels.handle('flow.command', async (input) => toStrictJson(await deps.command(input)) as never)
  ]

  if (deps.team) {
    const team = deps.team
    for (const method of TEAM_RPC_METHODS) {
      disposers.push(
        panels.handle(method, async (input, context) => {
          const panelId = context?.panel?.id
          const result = await team.handleRpc(method, input, {
            panelId,
            clientId: panelId,
            transport: 'panel',
            signal: context?.signal
          })
          return toStrictJson(result) as never
        })
      )
    }
  }

  const unsubscribe = deps.subscribe((delta) => {
    try {
      const safeDelta = toStrictJson(delta)
      const json = JSON.stringify(safeDelta)
      if (Buffer.byteLength(json) > MAX_POST_BYTES) panels.post('flow.resync', { toSeq: delta.toSeq })
      else panels.post('flow.delta', safeDelta as never)
    } catch (error) {
      deps.log(`panel post failed: ${(error as Error).message}`)
    }
  })
  const unsubscribeOutput = deps.subscribeOutput?.((agentId) => {
    try {
      panels.post('flow.output', { agentId })
    } catch (error) {
      deps.log(`panel post failed: ${(error as Error).message}`)
    }
  })
  return () => {
    unsubscribe()
    unsubscribeOutput?.()
    for (const disposer of disposers) disposer.dispose()
  }
}
