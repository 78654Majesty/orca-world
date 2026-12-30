import { useEffect, useRef, useState } from 'react'
import type { DemandSnapshot, TeamConfig } from '../../shared/team-contract.ts'
import { useI18n } from './i18n.ts'
import { SpotlightCard } from './SpotlightCard.tsx'
import {
  buildSwimlaneModel,
  type InspectorTarget,
  type SwimlaneModel,
  type SwimlaneNodeSummary
} from './team-client.ts'

export interface SwimlaneGraphProps {
  demand: DemandSnapshot
  config: TeamConfig | null
  selectedTarget: InspectorTarget | null
  onSelectTarget: (target: InspectorTarget) => void
}

export interface SwimlaneColumnLayout {
  index: number
  num: string
  x: number
  w: number
}

export interface SwimlaneNodePlacement {
  id: string
  columnIndex: number
  roleIndex?: number
  x: number
  y: number
  w: number
  h: number
  node: SwimlaneNodeSummary
  starBorder: boolean
  starTone: 'aurora' | 'attention'
}

export interface SwimlaneEdgePlacement {
  id: string
  sourceId: string
  targetId: string
  x1: number
  y1: number
  x2: number
  y2: number
  d: string
  dur: string
  inactive?: boolean
}

export interface SwimlanePillPlacement {
  id: string
  kind: 'chat' | 'diff'
  label: string
  target: InspectorTarget
  x: number
  y: number
  maxWidth: number
}

export interface SwimlaneLayout {
  mode: 'team-4col' | 'workspace-3col'
  stageWidth: number
  stageHeight: number
  headerHeight: number
  cardHeight: number
  columns: SwimlaneColumnLayout[]
  nodes: SwimlaneNodePlacement[]
  edges: SwimlaneEdgePlacement[]
  pills: SwimlanePillPlacement[]
}

const PAD_X = 16
const HEADER_H = 38
const CARD_H = 108
const ROW_GAP = 16
const ROW_PITCH = CARD_H + ROW_GAP
const BOTTOM_PAD = 20
const COL_GAP = 80
const COL_W_4 = 196
const COL_W_3 = 208
const MIN_STAGE_H_4 = 340
const MIN_STAGE_H_3 = 260
const PILL_CLEARANCE = 4

function makeEdge(
  id: string,
  src: SwimlaneNodePlacement,
  dst: SwimlaneNodePlacement,
  dur: string,
  inactive = false
): SwimlaneEdgePlacement {
  const x1 = src.x + src.w
  const y1 = src.y + src.h / 2
  const x2 = dst.x
  const y2 = dst.y + dst.h / 2
  const dx = (x2 - x1) * 0.5
  const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
  return { id, sourceId: src.id, targetId: dst.id, x1, y1, x2, y2, d, dur, ...(inactive ? { inactive: true } : {}) }
}

/**
 * Pure deterministic pixel coordinate layout for both 4-column team swimlane (1..N dynamic roles)
 * and 3-column direct workspace session flow. Both DOM node slots and SVG cubic Bezier edges
 * share the exact same pixel coordinates, making viewBox/percentage drift impossible.
 */
export function computeSwimlaneLayout(
  model: SwimlaneModel,
  status: DemandSnapshot['brief']['status'] = 'discussing'
): SwimlaneLayout {
  const isNeedsYou = status === 'needs_you'
  const isWorking = status === 'developing' || status === 'testing'
  const chatTarget: InspectorTarget = { kind: 'edge-chat', tab: 'discussion' }
  const diffTarget: InspectorTarget = { kind: 'edge-diff', tab: 'delivery' }
  const pillMaxWidth = COL_GAP - PILL_CLEARANCE * 2

  if (model.isWorkspaceSession) {
    const colCount = 3
    const colW = COL_W_3
    const columns: SwimlaneColumnLayout[] = Array.from({ length: colCount }, (_, index) => ({
      index,
      num: `0${index + 1}`,
      x: PAD_X + index * (colW + COL_GAP),
      w: colW
    }))
    const stageWidth = PAD_X * 2 + colCount * colW + (colCount - 1) * COL_GAP
    const stageHeight = MIN_STAGE_H_3
    const contentH = stageHeight - HEADER_H - BOTTOM_PAD
    const singleY = HEADER_H + Math.round((contentH - CARD_H) / 2)
    const centerY = singleY + CARD_H / 2

    const briefPlacement: SwimlaneNodePlacement = {
      id: model.briefNode.id,
      columnIndex: 0,
      x: columns[0].x,
      y: singleY,
      w: colW,
      h: CARD_H,
      node: model.briefNode,
      starBorder: isNeedsYou,
      starTone: 'attention'
    }
    const wsAgentNode = model.roleNodes[0] ?? null
    const agentPlacement: SwimlaneNodePlacement | null = wsAgentNode
      ? {
          id: wsAgentNode.id,
          columnIndex: 1,
          roleIndex: 0,
          x: columns[1].x,
          y: singleY,
          w: colW,
          h: CARD_H,
          node: wsAgentNode,
          starBorder: isWorking,
          starTone: 'aurora'
        }
      : null
    const deliveryPlacement: SwimlaneNodePlacement = {
      id: model.deliveryNode.id,
      columnIndex: 2,
      x: columns[2].x,
      y: singleY,
      w: colW,
      h: CARD_H,
      node: model.deliveryNode,
      starBorder: isNeedsYou,
      starTone: 'attention'
    }

    const nodes: SwimlaneNodePlacement[] = [briefPlacement, ...(agentPlacement ? [agentPlacement] : []), deliveryPlacement]
    const edges: SwimlaneEdgePlacement[] = agentPlacement
      ? [
          makeEdge('ws-e1', briefPlacement, agentPlacement, '2.4s'),
          makeEdge('ws-e2', agentPlacement, deliveryPlacement, '2.6s')
        ]
      : [makeEdge('ws-e-direct', briefPlacement, deliveryPlacement, '2.4s')]

    const pills: SwimlanePillPlacement[] = [
      {
        id: 'ws-pill-chat',
        kind: 'chat',
        label: model.chatPillLabel,
        target: chatTarget,
        x: (columns[0].x + colW + columns[1].x) / 2,
        y: centerY,
        maxWidth: pillMaxWidth
      },
      {
        id: 'ws-pill-diff',
        kind: 'diff',
        label: model.diffPillLabel,
        target: diffTarget,
        x: (columns[1].x + colW + columns[2].x) / 2,
        y: centerY,
        maxWidth: pillMaxWidth
      }
    ]

    return {
      mode: 'workspace-3col',
      stageWidth,
      stageHeight,
      headerHeight: HEADER_H,
      cardHeight: CARD_H,
      columns,
      nodes,
      edges,
      pills
    }
  }

  const colCount = 4
  const colW = COL_W_4
  const columns: SwimlaneColumnLayout[] = Array.from({ length: colCount }, (_, index) => ({
    index,
    num: `0${index + 1}`,
    x: PAD_X + index * (colW + COL_GAP),
    w: colW
  }))
  const stageWidth = PAD_X * 2 + colCount * colW + (colCount - 1) * COL_GAP
  const roleCount = Math.max(model.roleNodes.length, 1)
  const stageHeight = Math.max(MIN_STAGE_H_4, HEADER_H + roleCount * ROW_PITCH + BOTTOM_PAD)
  const contentH = stageHeight - HEADER_H - BOTTOM_PAD
  const singleY = HEADER_H + Math.round((contentH - CARD_H) / 2)
  const centerY = singleY + CARD_H / 2
  const roleStackH = roleCount * CARD_H + (roleCount - 1) * ROW_GAP
  const roleStartY = HEADER_H + Math.round((contentH - roleStackH) / 2)

  const briefPlacement: SwimlaneNodePlacement = {
    id: model.briefNode.id,
    columnIndex: 0,
    x: columns[0].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.briefNode,
    starBorder: isNeedsYou,
    starTone: 'attention'
  }

  const rolePlacements: SwimlaneNodePlacement[] = model.roleNodes.map((roleNode, idx) => ({
    id: roleNode.id,
    columnIndex: 1,
    roleIndex: idx,
    x: columns[1].x,
    y: roleStartY + idx * ROW_PITCH,
    w: colW,
    h: CARD_H,
    node: roleNode,
    starBorder: isWorking,
    starTone: 'aurora'
  }))

  const agentPlacement: SwimlaneNodePlacement = {
    id: model.agentNode.id,
    columnIndex: 2,
    x: columns[2].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.agentNode,
    starBorder: false,
    starTone: 'aurora'
  }

  const deliveryPlacement: SwimlaneNodePlacement = {
    id: model.deliveryNode.id,
    columnIndex: 3,
    x: columns[3].x,
    y: singleY,
    w: colW,
    h: CARD_H,
    node: model.deliveryNode,
    starBorder: isNeedsYou,
    starTone: 'attention'
  }

  const nodes: SwimlaneNodePlacement[] = [briefPlacement, ...rolePlacements, agentPlacement, deliveryPlacement]
  const edges: SwimlaneEdgePlacement[] = []

  const anyActiveRole = rolePlacements.some((rp) => rp.node.accent !== 'neutral')
  if (rolePlacements.length > 0) {
    rolePlacements.forEach((rolePlacement, idx) => {
      const durIn = `${(2.4 + (idx % 3) * 0.35).toFixed(2)}s`
      const durOut = `${(2.6 + (idx % 3) * 0.35).toFixed(2)}s`
      const isInactiveRole = anyActiveRole && rolePlacement.node.accent === 'neutral'
      edges.push(makeEdge(`e-brief-role-${idx}`, briefPlacement, rolePlacement, durIn, isInactiveRole))
      edges.push(makeEdge(`e-role-agent-${idx}`, rolePlacement, agentPlacement, durOut, isInactiveRole))
    })
  } else {
    edges.push(makeEdge('e-brief-agent-direct', briefPlacement, agentPlacement, '2.4s'))
  }
  edges.push(makeEdge('e-agent-delivery', agentPlacement, deliveryPlacement, '2.2s'))

  const pills: SwimlanePillPlacement[] = [
    {
      id: 'pill-chat',
      kind: 'chat',
      label: model.chatPillLabel,
      target: chatTarget,
      x: (columns[0].x + colW + columns[1].x) / 2,
      y: centerY,
      maxWidth: pillMaxWidth
    },
    {
      id: 'pill-diff',
      kind: 'diff',
      label: model.diffPillLabel,
      target: diffTarget,
      x: (columns[2].x + colW + columns[3].x) / 2,
      y: centerY,
      maxWidth: pillMaxWidth
    }
  ]

  return {
    mode: 'team-4col',
    stageWidth,
    stageHeight,
    headerHeight: HEADER_H,
    cardHeight: CARD_H,
    columns,
    nodes,
    edges,
    pills
  }
}

function isTargetSelected(current: InspectorTarget | null, candidate: InspectorTarget): boolean {
  if (!current || current.kind !== candidate.kind) return false
  if (current.kind === 'role' && candidate.kind === 'role') return current.roleId === candidate.roleId
  return true
}

function accentBadgeClass(accent: SwimlaneNodeSummary['accent']): string {
  if (accent === 'terracotta') return 'tw-badge tw-badge-terracotta'
  if (accent === 'spruce') return 'tw-badge tw-badge-spruce'
  if (accent === 'indigo') return 'tw-badge tw-badge-indigo'
  return 'tw-badge'
}

function miniBarSegments(accent: SwimlaneNodeSummary['accent']): { filled: number; tone: 'gold' | 'blue' | 'hp' | 'idle' } {
  if (accent === 'spruce') return { filled: 4, tone: 'hp' }
  if (accent === 'indigo') return { filled: 3, tone: 'blue' }
  if (accent === 'terracotta') return { filled: 2, tone: 'gold' }
  return { filled: 1, tone: 'idle' }
}

export type SwimlaneZoomMode = 'fit' | '75' | '100'

/** Computes an atomic stage scale factor for Fit / 75% / 100% zoom without altering 1:1 SVG/slot coordinates. */
export function computeSwimlaneScale(
  zoomMode: SwimlaneZoomMode,
  viewportWidth: number,
  stageWidth: number
): number {
  if (zoomMode === '75') return 0.75
  if (zoomMode === '100') return 1
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0 || stageWidth <= 0) return 1
  const available = Math.max(240, viewportWidth - 32)
  return Math.max(0.55, Math.min(1, Number((available / stageWidth).toFixed(3))))
}

/** Returns a short, non-truncated midpoint pill label (keeping full description in hover tooltip). */
export function compactEdgePillLabel(
  kind: 'chat' | 'diff',
  demand: DemandSnapshot,
  model: SwimlaneModel,
  lang: 'zh' | 'en'
): string {
  if (kind === 'chat') {
    if (model.isWorkspaceSession) {
      const count = demand.discussions.length
      return count > 0 ? (lang === 'zh' ? `${count} 条` : `${count}`) : lang === 'zh' ? '会话' : 'Chat'
    }
    const r = demand.brief.round || 1
    const c = demand.discussions.length
    return c > 0 ? `R${r}·${c}` : `R${r}`
  }
  const isNonGit = demand.gitSummary ? !demand.gitSummary.isGit : false
  const fileCount = isNonGit
    ? (demand.gitSummary?.recentFiles?.length ?? demand.gitSummary?.totalFiles ?? 0)
    : (demand.gitSummary?.totalFiles ?? 0)
  if (isNonGit) {
    return fileCount > 0 ? (lang === 'zh' ? `产出 ${fileCount}` : `Out ${fileCount}`) : lang === 'zh' ? '产出' : 'Out'
  }
  return fileCount > 0 ? `Diff ${fileCount}` : 'Diff'
}

export function SwimlaneGraph({ demand, config, selectedTarget, onSelectTarget }: SwimlaneGraphProps) {
  const { lang, t } = useI18n()
  const model = buildSwimlaneModel(demand, config, lang)
  const layout = computeSwimlaneLayout(model, demand.brief.status)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const slotRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [zoomMode, setZoomMode] = useState<SwimlaneZoomMode>('100')
  const [viewportWidth, setViewportWidth] = useState<number>(0)
  const [hasRightOverflow, setHasRightOverflow] = useState(false)

  const scale = computeSwimlaneScale(zoomMode, viewportWidth, layout.stageWidth)
  const scaledW = Math.round(layout.stageWidth * scale)
  const scaledH = Math.round(layout.stageHeight * scale)

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const sync = () => {
      setViewportWidth(el.clientWidth)
      setHasRightOverflow(el.scrollWidth > el.clientWidth + 6 && el.scrollLeft + el.clientWidth < el.scrollWidth - 6)
    }
    sync()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    ro?.observe(el)
    el.addEventListener('scroll', sync, { passive: true })
    return () => {
      ro?.disconnect()
      el.removeEventListener('scroll', sync)
    }
  }, [scaledW, scaledH, layout.stageWidth])

  // Smoothly scroll selected node slot into view when selection changes
  useEffect(() => {
    if (!selectedTarget) return
    const matched = layout.nodes.find((n) => isTargetSelected(selectedTarget, n.node.target))
    const slotEl = matched ? slotRefs.current[matched.id] : null
    if (slotEl && typeof slotEl.scrollIntoView === 'function') {
      slotEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  }, [selectedTarget, layout.nodes])

  const edgeTone =
    demand.brief.status === 'needs_you'
      ? 'gold'
      : demand.brief.status === 'delivered'
        ? model.isWorkspaceSession
          ? 'idle'
          : 'hp'
        : 'blue'
  const animateEdge =
    demand.brief.status === 'developing' ||
    demand.brief.status === 'testing' ||
    demand.brief.status === 'discussing'

  const columnLabels =
    layout.mode === 'workspace-3col'
      ? [t('lane.ws01'), t('lane.ws02'), t('lane.ws03')]
      : [t('lane.01'), t('lane.02', { count: model.roleNodes.length }), t('lane.03'), t('lane.04')]

  return (
    <div className="tw-graph-shell">
      <div className="tw-graph-controls" role="toolbar" aria-label="Zoom">
        <div className="tw-graph-zoom-group">
          <button
            type="button"
            className={`tw-graph-zoom-btn ${zoomMode === 'fit' ? 'active' : ''}`}
            onClick={() => setZoomMode('fit')}
          >
            {t('graph.zoomFit')}
          </button>
          <button
            type="button"
            className={`tw-graph-zoom-btn tw-px-font ${zoomMode === '75' ? 'active' : ''}`}
            onClick={() => setZoomMode('75')}
          >
            75%
          </button>
          <button
            type="button"
            className={`tw-graph-zoom-btn tw-px-font ${zoomMode === '100' ? 'active' : ''}`}
            onClick={() => setZoomMode('100')}
          >
            100%
          </button>
        </div>
        {hasRightOverflow ? (
          <button
            type="button"
            className="tw-graph-scroll-hint"
            onClick={() => {
              viewportRef.current?.scrollBy({ left: 260, behavior: 'smooth' })
            }}
          >
            {t('graph.scrollHint')}
          </button>
        ) : null}
      </div>

      <div ref={viewportRef} className="tw-graph-viewport">
        <div
          className="tw-graph-stage-scaler"
          style={{
            width: `${scaledW}px`,
            height: `${scaledH}px`,
            margin: '0 auto',
            position: 'relative'
          }}
        >
          <div
            className="tw-graph-stage"
            style={{
              position: 'relative',
              width: `${layout.stageWidth}px`,
              height: `${layout.stageHeight}px`,
              transform: scale === 1 ? undefined : `scale(${scale})`,
              transformOrigin: 'top left'
            }}
          >
        {/* Subtle aligned column lane backdrops */}
        {layout.columns.map((col) => (
          <div
            key={`lane-bg-${col.index}`}
            className="tw-graph-lane-bg"
            style={{
              position: 'absolute',
              left: `${col.x}px`,
              top: '0px',
              width: `${col.w}px`,
              height: `${layout.stageHeight}px`
            }}
            aria-hidden="true"
          />
        ))}

        {/* Exact 1:1 pixel SVG Bezier edges */}
        <svg
          className="tw-edges-svg"
          width={layout.stageWidth}
          height={layout.stageHeight}
          viewBox={`0 0 ${layout.stageWidth} ${layout.stageHeight}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          aria-hidden="true"
        >
          {layout.edges.map((edge) => (
            <g key={edge.id} style={edge.inactive ? { opacity: 0.3 } : undefined}>
              <path
                d={edge.d}
                className={`tw-edge-path edge-${edgeTone}`}
                strokeDasharray={edge.inactive ? '4 4' : undefined}
              />
              <rect
                x={edge.x1 - 2.5}
                y={edge.y1 - 2.5}
                width="5"
                height="5"
                className={`tw-edge-port edge-${edgeTone}`}
              />
              <rect
                x={edge.x2 - 2.5}
                y={edge.y2 - 2.5}
                width="5"
                height="5"
                className={`tw-edge-port edge-${edgeTone}`}
              />
              {animateEdge && !edge.inactive ? (
                <rect width="6" height="6" x="-3" y="-3" fill="var(--px-accent)">
                  <animateMotion dur={edge.dur} repeatCount="indefinite" path={edge.d} />
                </rect>
              ) : null}
            </g>
          ))}
        </svg>

        {/* Aligned column header labels */}
        {layout.columns.map((col) => (
          <div
            key={`lane-head-${col.index}`}
            className="tw-lane-header tw-graph-col-header"
            style={{
              position: 'absolute',
              left: `${col.x}px`,
              top: '4px',
              width: `${col.w}px`,
              height: '28px'
            }}
          >
            <span className="tw-lane-num">{col.num}</span>
            <span className="tw-lane-label" title={columnLabels[col.index]}>
              {columnLabels[col.index]}
            </span>
          </div>
        ))}

        {/* Midpoint edge pills in their own dedicated absolute slot (short crisp label + full hover tooltip) */}
        {layout.pills.map((pill) => {
          const shortLabel = compactEdgePillLabel(pill.kind, demand, model, lang)
          return (
            <div
              key={pill.id}
              className="tw-edge-pill-slot"
              style={{
                position: 'absolute',
                left: `${pill.x}px`,
                top: `${pill.y}px`,
                transform: 'translate(-50%, -50%)',
                maxWidth: `${pill.maxWidth}px`
              }}
            >
              <button
                type="button"
                className={`tw-edge-pill tw-px-font ${isTargetSelected(selectedTarget, pill.target) ? 'selected' : ''}`}
                title={pill.label}
                aria-label={pill.label}
                onClick={() => onSelectTarget(pill.target)}
              >
                {shortLabel}
              </button>
            </div>
          )
        })}

        {/* Graph node cards: absolute slot wrapper isolates SpotlightCard's position: relative */}
        {layout.nodes.map((placement) => {
          const { node } = placement
          const selected = isTargetSelected(selectedTarget, node.target)
          const hasChips = node.repoChips.length > 0
          return (
            <div
              key={placement.id}
              ref={(el) => {
                slotRefs.current[placement.id] = el
              }}
              className="tw-graph-slot"
              style={{
                position: 'absolute',
                left: `${placement.x}px`,
                top: `${placement.y}px`,
                width: `${placement.w}px`,
                height: `${placement.h}px`
              }}
            >
              <SpotlightCard
                role="button"
                tabIndex={0}
                starBorder={placement.starBorder}
                starTone={placement.starTone}
                className={`tw-node-card ${selected ? 'selected' : ''}`}
                onClick={() => onSelectTarget(node.target)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectTarget(node.target)
                  }
                }}
              >
                <div className={`tw-node-accent ${node.accent}`} />
                <div className="tw-node-body">
                  <div className="tw-node-top">
                    <span className="tw-node-kicker" title={node.kicker}>
                      {node.kicker}
                    </span>
                    <span className={accentBadgeClass(node.accent)}>{node.statusLabel}</span>
                  </div>
                  <div className="tw-node-title" title={node.title}>
                    {node.title}
                  </div>
                  <div className={`tw-node-summary ${hasChips ? 'has-chips' : ''}`} title={node.summary}>
                    {node.summary}
                  </div>
                  {hasChips ? (
                    <div className="tw-chip-row tw-node-chips">
                      {node.repoChips.map((chip) => (
                        <span key={chip.name} className="tw-repo-chip" title={chip.name}>
                          {chip.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    (() => {
                      const bar = miniBarSegments(node.accent)
                      return (
                        <div className="tw-px-bar tw-node-minibar" aria-hidden="true">
                          {[0, 1, 2, 3].map((i) => (
                            <span
                              key={i}
                              className={`tw-px-seg ${i < bar.filled ? `fill-${bar.tone}` : ''}`}
                            />
                          ))}
                        </div>
                      )
                    })()
                  )}
                </div>
              </SpotlightCard>
            </div>
          )
        })}
          </div>
        </div>
      </div>
    </div>
  )
}
