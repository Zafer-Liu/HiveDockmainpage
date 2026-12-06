import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Cpu, FileCode2, Pause, Play, Sparkles } from 'lucide-react'
import type { Lang } from '../data/helpDocs'
import { AGENT_CLIENTS } from '../data/siteContent'

interface NodePosition {
  id: string
  x: number
  y: number
}

interface CubicBezier {
  x0: number
  y0: number
  x1: number
  y1: number
  x2: number
  y2: number
  x3: number
  y3: number
  d: string
}

type FlowMode = 'both' | 'collect' | 'distribute'
type BeeDirection = 'collect' | 'distribute'

interface BeeFlight {
  slot: number
  clientIdx: number
  direction: BeeDirection
  progress: number
  speed: number
  wingPhase: number
  priority?: boolean
}

const CENTER_X = 280
const CENTER_Y = 176

const LEFT_NODES: NodePosition[] = [
  { id: 'claude-code', x: 80, y: 48 },
  { id: 'codex-cli', x: 68, y: 112 },
  { id: 'deepseek-harness', x: 66, y: 176 },
  { id: 'claude-desktop', x: 68, y: 240 },
  { id: 'codex-desktop', x: 80, y: 304 },
]

const RIGHT_NODES: NodePosition[] = [
  { id: 'kimi', x: 480, y: 48 },
  { id: 'copilot', x: 492, y: 112 },
  { id: 'qoder', x: 494, y: 176 },
  { id: 'workbuddy', x: 492, y: 240 },
  { id: 'minimax-zcode', x: 480, y: 304 },
]

const ALL_POSITIONS: NodePosition[] = [...LEFT_NODES, ...RIGHT_NODES]

const CURVES: CubicBezier[] = ALL_POSITIONS.map(pos => {
  const isLeft = pos.x < CENTER_X
  const x0 = isLeft ? pos.x + 66 : pos.x - 66
  const y0 = pos.y
  const x3 = isLeft ? CENTER_X - 64 : CENTER_X + 64
  const y3 = CENTER_Y
  const ctrlOffset = isLeft ? 58 : -58
  const x1 = x0 + ctrlOffset
  const y1 = y0
  const x2 = x3 - ctrlOffset
  const y2 = y3
  return {
    x0,
    y0,
    x1,
    y1,
    x2,
    y2,
    x3,
    y3,
    d: `M ${x0} ${y0} C ${x1} ${y1}, ${x2} ${y2}, ${x3} ${y3}`,
  }
})

function evalCubicPoint(c: CubicBezier, t: number): { x: number; y: number } {
  const u = 1 - t
  const tt = t * t
  const uu = u * u
  const uuu = uu * u
  const ttt = tt * t
  return {
    x: uuu * c.x0 + 3 * uu * t * c.x1 + 3 * u * tt * c.x2 + ttt * c.x3,
    y: uuu * c.y0 + 3 * uu * t * c.y1 + 3 * u * tt * c.y2 + ttt * c.y3,
  }
}

function evalCubicTangent(c: CubicBezier, t: number): { dx: number; dy: number } {
  const u = 1 - t
  return {
    dx:
      3 * u * u * (c.x1 - c.x0) +
      6 * u * t * (c.x2 - c.x1) +
      3 * t * t * (c.x3 - c.x2),
    dy:
      3 * u * u * (c.y1 - c.y0) +
      6 * u * t * (c.y2 - c.y1) +
      3 * t * t * (c.y3 - c.y2),
  }
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2
}

const BEE_COUNT = 6

function createInitialSwarm(): BeeFlight[] {
  return [
    { slot: 0, clientIdx: 0, direction: 'collect', progress: 0.08, speed: 0.28, wingPhase: 0.0 },
    { slot: 1, clientIdx: 5, direction: 'distribute', progress: 0.25, speed: 0.26, wingPhase: 1.4 },
    { slot: 2, clientIdx: 2, direction: 'collect', progress: 0.48, speed: 0.29, wingPhase: 2.8 },
    { slot: 3, clientIdx: 7, direction: 'distribute', progress: 0.65, speed: 0.25, wingPhase: 4.1 },
    { slot: 4, clientIdx: 4, direction: 'collect', progress: 0.82, speed: 0.27, wingPhase: 5.2 },
    { slot: 5, clientIdx: 8, direction: 'distribute', progress: 0.36, speed: 0.26, wingPhase: 0.9 },
  ]
}

export function DockTopology({ lang }: { lang: Lang }) {
  const [selectedId, setSelectedId] = useState<string>('claude-code')
  const [flowMode, setFlowMode] = useState<FlowMode>('both')
  const [paused, setPaused] = useState<boolean>(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)

  const activeClient = useMemo(
    () => AGENT_CLIENTS.find(c => c.id === selectedId) ?? AGENT_CLIENTS[0],
    [selectedId],
  )

  const flowModeRef = useRef<FlowMode>(flowMode)
  const pausedRef = useRef<boolean>(paused)
  const selectedIdxRef = useRef<number>(0)
  const beesRef = useRef<BeeFlight[]>(createInitialSwarm())
  const nextClientCursorRef = useRef<number>(1)

  const beeGroupRefs = useRef<Array<SVGGElement | null>>([])
  const wingLeftRefs = useRef<Array<SVGEllipseElement | null>>([])
  const wingRightRefs = useRef<Array<SVGEllipseElement | null>>([])
  const cargoRefs = useRef<Array<SVGCircleElement | null>>([])
  const trailRefs = useRef<Array<Array<SVGCircleElement | null>>>(
    Array.from({ length: BEE_COUNT }, () => []),
  )
  const hiveRippleRef = useRef<SVGPolygonElement | null>(null)
  const nodePulseRefs = useRef<Array<SVGCircleElement | null>>([])
  const hivePulseRef = useRef<number>(0)
  const nodePulseValuesRef = useRef<number[]>(Array(ALL_POSITIONS.length).fill(0))

  useEffect(() => {
    flowModeRef.current = flowMode
    // Immediately align existing bees to requested mode
    for (const bee of beesRef.current) {
      if (flowMode === 'collect') bee.direction = 'collect'
      else if (flowMode === 'distribute') bee.direction = 'distribute'
    }
  }, [flowMode])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const idx = ALL_POSITIONS.findIndex(p => p.id === selectedId)
    selectedIdxRef.current = idx >= 0 ? idx : 0
  }, [selectedId])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Dispatch a priority bee on the clicked client's path
  const handleSelectClient = (id: string) => {
    setSelectedId(id)
    const idx = ALL_POSITIONS.findIndex(p => p.id === id)
    if (idx >= 0 && beesRef.current[0]) {
      beesRef.current[0] = {
        slot: 0,
        clientIdx: idx,
        direction: flowModeRef.current === 'distribute' ? 'distribute' : 'collect',
        progress: 0.02,
        speed: 0.36,
        wingPhase: 0,
        priority: true,
      }
    }
  }

  useEffect(() => {
    if (reducedMotion) return
    let rafId = 0
    let lastTime = performance.now()

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      const isPaused = pausedRef.current
      const mode = flowModeRef.current

      // Decay hive arrival ripple
      if (!isPaused && hivePulseRef.current > 0) {
        hivePulseRef.current = Math.max(0, hivePulseRef.current - dt * 1.45)
      }
      if (hiveRippleRef.current) {
        const p = hivePulseRef.current
        const scale = 1 + (1 - p) * 0.22
        hiveRippleRef.current.setAttribute('transform', `scale(${scale.toFixed(3)})`)
        hiveRippleRef.current.setAttribute('opacity', p > 0.01 ? (p * 0.65).toFixed(3) : '0')
      }

      // Decay node arrival rings
      for (let i = 0; i < nodePulseValuesRef.current.length; i++) {
        if (!isPaused && nodePulseValuesRef.current[i] > 0) {
          nodePulseValuesRef.current[i] = Math.max(0, nodePulseValuesRef.current[i] - dt * 1.6)
        }
        const el = nodePulseRefs.current[i]
        if (el) {
          const val = nodePulseValuesRef.current[i]
          el.setAttribute('r', (3 + (1 - val) * 7.5).toFixed(2))
          el.setAttribute('opacity', val > 0.01 ? (val * 0.72).toFixed(3) : '0')
        }
      }

      // Advance each bee along its Bézier curve
      for (let i = 0; i < beesRef.current.length; i++) {
        const bee = beesRef.current[i]
        if (!isPaused) {
          bee.progress += dt * bee.speed
          if (bee.progress >= 1) {
            // Trigger arrival pulse
            if (bee.direction === 'collect') {
              hivePulseRef.current = 1
            } else {
              nodePulseValuesRef.current[bee.clientIdx] = 1
            }

            // Pick next leg
            bee.progress = 0
            if (bee.priority) {
              if (mode === 'both' && bee.direction === 'collect') {
                // Complete round-trip: distribute back out to the selected client
                bee.direction = 'distribute'
                bee.speed = 0.34
              } else {
                bee.priority = false
                bee.speed = 0.27
                const nextIdx = (nextClientCursorRef.current++) % ALL_POSITIONS.length
                bee.clientIdx = nextIdx
                bee.direction =
                  mode === 'collect'
                    ? 'collect'
                    : mode === 'distribute'
                      ? 'distribute'
                      : i % 2 === 0
                        ? 'collect'
                        : 'distribute'
              }
            } else {
              const nextIdx = (nextClientCursorRef.current++) % ALL_POSITIONS.length
              bee.clientIdx = nextIdx
              bee.direction =
                mode === 'collect'
                  ? 'collect'
                  : mode === 'distribute'
                    ? 'distribute'
                    : bee.direction === 'collect'
                      ? 'distribute'
                      : 'collect'
            }
          }
        }

        const curve = CURVES[bee.clientIdx]
        const eased = easeInOutSine(Math.min(Math.max(bee.progress, 0), 1))
        const t = bee.direction === 'collect' ? eased : 1 - eased
        const pt = evalCubicPoint(curve, t)
        const tan = evalCubicTangent(curve, t)
        const dirSign = bee.direction === 'collect' ? 1 : -1
        const angleDeg = (Math.atan2(tan.dy * dirSign, tan.dx * dirSign) * 180) / Math.PI

        // Subtle organic flight bob perpendicular to curve
        const bob = Math.sin(now * 0.009 + bee.wingPhase * 2) * 1.4
        const groupEl = beeGroupRefs.current[i]
        if (groupEl) {
          const edgeFade = Math.min(bee.progress * 10, (1 - bee.progress) * 10, 1)
          groupEl.setAttribute(
            'transform',
            `translate(${pt.x.toFixed(2)}, ${(pt.y + bob).toFixed(2)}) rotate(${angleDeg.toFixed(1)})`,
          )
          groupEl.setAttribute('opacity', edgeFade.toFixed(3))
        }

        // High-frequency wing flutter
        const flap = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.042 + bee.wingPhase))
        const wL = wingLeftRefs.current[i]
        const wR = wingRightRefs.current[i]
        if (wL) wL.setAttribute('ry', (3.6 * flap).toFixed(2))
        if (wR) wR.setAttribute('ry', (3.6 * flap).toFixed(2))

        // Cargo color: warm honey-amber for Collect (in), emerald for Distribute (out)
        const cargoColor = bee.direction === 'collect' ? 'var(--accent-bright)' : 'var(--status-green)'
        const cargoEl = cargoRefs.current[i]
        if (cargoEl) cargoEl.setAttribute('fill', cargoColor)

        // Trailing pollen / payload dots behind the bee
        const trails = trailRefs.current[i]
        const offsets = [0.055, 0.11, 0.165]
        for (let k = 0; k < offsets.length; k++) {
          const trailEl = trails[k]
          if (!trailEl) continue
          const trailProg = bee.progress - offsets[k]
          if (trailProg <= 0.01 || trailProg >= 0.99) {
            trailEl.setAttribute('opacity', '0')
            continue
          }
          const trailEased = easeInOutSine(trailProg)
          const tt = bee.direction === 'collect' ? trailEased : 1 - trailEased
          const tpt = evalCubicPoint(curve, tt)
          trailEl.setAttribute('cx', tpt.x.toFixed(2))
          trailEl.setAttribute('cy', tpt.y.toFixed(2))
          trailEl.setAttribute('fill', cargoColor)
          trailEl.setAttribute('opacity', ((0.55 - k * 0.16) * Math.min(bee.progress * 6, 1)).toFixed(3))
        }
      }

      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [reducedMotion])

  return (
    <div className="surface-panel overflow-hidden">
      {/* Top Control & Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-bright)]" aria-hidden="true" />
            <span>{lang === 'zh' ? '采集 · Agent → 蜂巢' : 'Collect · Agent → Hive'}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--status-green)]" aria-hidden="true" />
            <span>{lang === 'zh' ? '分发 · 蜂巢 → Agent' : 'Distribute · Hive → Agent'}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-0.5 text-[11px]"
            role="group"
            aria-label={lang === 'zh' ? '蜜蜂流向模式' : 'Swarm flow mode'}
          >
            {(
              [
                ['both', lang === 'zh' ? '采集+分发' : 'Both'],
                ['collect', lang === 'zh' ? '仅采集' : 'Collect'],
                ['distribute', lang === 'zh' ? '仅分发' : 'Distribute'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFlowMode(mode)}
                className={`rounded-md px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  flowMode === mode
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setPaused(p => !p)}
              aria-label={paused ? (lang === 'zh' ? '继续动画' : 'Resume animation') : (lang === 'zh' ? '暂停动画' : 'Pause animation')}
              title={paused ? (lang === 'zh' ? '继续动画' : 'Resume animation') : (lang === 'zh' ? '暂停动画' : 'Pause animation')}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {paused ? <Play size={12} /> : <Pause size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Bee Foraging & Distribution SVG Stage */}
      <div className="relative px-3 pt-4 pb-2 sm:px-5">
        <svg
          viewBox="0 0 560 352"
          className="h-auto w-full select-none"
          role="img"
          aria-label={
            lang === 'zh'
              ? 'HiveDock 蜜蜂采集与分发多智能体拓扑动画'
              : 'HiveDock bee foraging and distribution multi-agent topology animation'
          }
        >
          {/* Subtle structural hex lattice behind the central hive */}
          <g stroke="var(--hex-stroke)" strokeWidth="1" fill="none">
            {[
              [280, 96],
              [224, 128],
              [336, 128],
              [224, 224],
              [336, 224],
              [280, 256],
            ].map(([cx, cy], idx) => (
              <polygon
                key={idx}
                points={`${cx},${cy - 34} ${cx + 29},${cy - 17} ${cx + 29},${cy + 17} ${cx},${cy + 34} ${cx - 29},${cy + 17} ${cx - 29},${cy - 17}`}
              />
            ))}
          </g>

          {/* Flight paths connecting every client node to the Hive */}
          {CURVES.map((curve, idx) => {
            const pos = ALL_POSITIONS[idx]
            const isSelected = pos.id === selectedId
            return (
              <g key={pos.id}>
                <path
                  d={curve.d}
                  fill="none"
                  stroke={isSelected ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth={isSelected ? 1.8 : 1}
                  strokeDasharray={isSelected ? '4 4' : undefined}
                  opacity={isSelected ? 0.9 : 0.4}
                />
              </g>
            )
          })}

          {/* Pollen / Payload trail dots (animated directly via refs) */}
          {!reducedMotion &&
            Array.from({ length: BEE_COUNT }).map((_, i) => (
              <g key={`trails-${i}`} pointerEvents="none">
                {[0, 1, 2].map(k => (
                  <circle
                    key={k}
                    ref={el => {
                      trailRefs.current[i][k] = el
                    }}
                    r={2.1 - k * 0.45}
                    opacity="0"
                  />
                ))}
              </g>
            ))}

          {/* Central HiveDock Hive Hub */}
          <g transform={`translate(${CENTER_X}, ${CENTER_Y})`}>
            {/* Arrival ripple ring */}
            <polygon
              ref={hiveRippleRef}
              points="0,-76 66,-38 66,38 0,76 -66,38 -66,-38"
              fill="none"
              stroke="var(--accent-bright)"
              strokeWidth="2"
              opacity="0"
              pointerEvents="none"
            />
            <polygon
              points="0,-74 64,-37 64,37 0,74 -64,37 -64,-37"
              fill="var(--bg-elevated)"
              stroke="var(--accent)"
              strokeWidth="2"
            />
            <polygon
              points="0,-60 52,-30 52,30 0,60 -52,30 -52,-30"
              fill="var(--accent-soft)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <image
              href="/assets/logo.png"
              x="-22"
              y="-42"
              width="44"
              height="44"
              preserveAspectRatio="xMidYMid meet"
            />
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill="var(--ink-primary)"
              fontSize="13.5"
              fontWeight="700"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              HiveDock
            </text>
            <text
              x="0"
              y="34"
              textAnchor="middle"
              fill="var(--accent-text)"
              fontSize="9"
              fontWeight="600"
            >
              L0–L3 · Skill · MCP
            </text>
          </g>

          {/* Selectable Client Nodes */}
          {ALL_POSITIONS.map((pos, idx) => {
            const client = AGENT_CLIENTS.find(c => c.id === pos.id)!
            const isSelected = pos.id === selectedId
            const isLeft = pos.x < CENTER_X
            const portX = isLeft ? 64 : -64

            return (
              <g
                key={pos.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => handleSelectClient(pos.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleSelectClient(pos.id)
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={client.name}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="-66"
                  y="-17"
                  width="132"
                  height="34"
                  rx="8"
                  fill={isSelected ? 'var(--accent)' : 'var(--bg-elevated)'}
                  stroke={isSelected ? 'var(--accent-bright)' : 'var(--border-hairline)'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                <circle
                  cx="-54"
                  cy="0"
                  r="3"
                  fill={isSelected ? 'var(--accent-ink)' : 'var(--accent)'}
                />
                <text
                  x="7"
                  y="4"
                  textAnchor="middle"
                  fill={isSelected ? 'var(--accent-ink)' : 'var(--ink-primary)'}
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '600'}
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {client.shortName}
                </text>

                {/* Arrival bloom halo at the docking port */}
                <circle
                  ref={el => {
                    nodePulseRefs.current[idx] = el
                  }}
                  cx={portX}
                  cy="0"
                  r="3"
                  fill="none"
                  stroke="var(--status-green)"
                  strokeWidth="1.6"
                  opacity="0"
                  pointerEvents="none"
                />
              </g>
            )
          })}

          {/* Animated Worker Bees (sleek geometric vector bees flying along curves) */}
          {!reducedMotion &&
            Array.from({ length: BEE_COUNT }).map((_, i) => (
              <g
                key={`bee-${i}`}
                ref={el => {
                  beeGroupRefs.current[i] = el
                }}
                opacity="0"
                pointerEvents="none"
              >
                {/* Fluttering translucent wings */}
                <ellipse
                  ref={el => {
                    wingLeftRefs.current[i] = el
                  }}
                  cx="-1"
                  cy="-5.2"
                  rx="4.6"
                  ry="3"
                  fill="#FFF7E0"
                  fillOpacity="0.62"
                  stroke="var(--accent-bright)"
                  strokeWidth="0.6"
                />
                <ellipse
                  ref={el => {
                    wingRightRefs.current[i] = el
                  }}
                  cx="-1"
                  cy="5.2"
                  rx="4.6"
                  ry="3"
                  fill="#FFF7E0"
                  fillOpacity="0.62"
                  stroke="var(--accent-bright)"
                  strokeWidth="0.6"
                />
                {/* Tail stinger accent */}
                <polygon points="-8.5,0 -6,-1.6 -6,1.6" fill="#23170A" />
                {/* Golden bee body */}
                <ellipse
                  cx="0"
                  cy="0"
                  rx="6.6"
                  ry="3.9"
                  fill="#F7B32B"
                  stroke="#23170A"
                  strokeWidth="0.9"
                />
                {/* Crisp dark stripes */}
                <line x1="-2.6" y1="-3.3" x2="-2.6" y2="3.3" stroke="#23170A" strokeWidth="1.4" />
                <line x1="0.8" y1="-3.6" x2="0.8" y2="3.6" stroke="#23170A" strokeWidth="1.4" />
                {/* Head */}
                <circle cx="5.2" cy="0" r="2.3" fill="#23170A" />
                {/* Glowing pollen / distilled payload cargo orb */}
                <circle
                  ref={el => {
                    cargoRefs.current[i] = el
                  }}
                  cx="-4.2"
                  cy="0"
                  r="2.1"
                  fill="var(--accent-bright)"
                />
              </g>
            ))}
        </svg>

        <p className="mt-1 text-center text-[11px] text-[var(--ink-muted)]">
          {lang === 'zh'
            ? '点击任意客户端节点可派遣一只蜜蜂立即往返采集与分发，并查看该客户端通道详情'
            : 'Click any client node to dispatch a bee round-trip and inspect its transport channels'}
        </p>

        {/* Quick client chips for narrow mobile ergonomics */}
        <div className="mt-2.5 flex flex-wrap gap-1.5 sm:hidden">
          {AGENT_CLIENTS.map(client => {
            const active = client.id === selectedId
            return (
              <button
                key={client.id}
                type="button"
                onClick={() => handleSelectClient(client.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border border-[var(--border-neutral)]'
                }`}
              >
                {client.shortName}
              </button>
            )
          })}
        </div>
      </div>

      {/* Live Client Channel Inspector */}
      <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              {activeClient.name}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--ink-secondary)]">
              {activeClient.mcpFormat}
            </span>
            {activeClient.skillsSupported && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--status-green-soft)] px-2 py-0.5 font-semibold text-[var(--status-green)]">
                <Check size={12} aria-hidden="true" />
                SKILL.md
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--ink-muted)]">
              <Cpu size={13} className="text-[var(--accent-text)]" aria-hidden="true" />
              <span>{lang === 'zh' ? '采集通道（Agent → L0）' : 'Capture Channel (Agent → L0)'}</span>
            </div>
            <p className="mt-1.5 font-medium text-[var(--ink-primary)]">{activeClient.captureMode[lang]}</p>
          </div>

          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3">
            <div className="flex items-center gap-1.5 font-semibold text-[var(--ink-muted)]">
              <Sparkles size={13} className="text-[var(--accent-text)]" aria-hidden="true" />
              <span>{lang === 'zh' ? '注入与召回（记忆 → Agent）' : 'Injection & Recall (Memory → Agent)'}</span>
            </div>
            <p className="mt-1.5 font-medium text-[var(--ink-primary)]">{activeClient.injectionMode[lang]}</p>
          </div>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-5 text-[var(--ink-secondary)]">
          <FileCode2 size={13} className="mt-0.5 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          <span>{activeClient.notes[lang]}</span>
        </p>
      </div>
    </div>
  )
}
