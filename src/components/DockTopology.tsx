import { useState } from 'react'
import { Check, Cpu, FileCode2, Radio, Sparkles } from 'lucide-react'
import type { Lang } from '../data/helpDocs'
import { AGENT_CLIENTS, SITE_COPY } from '../data/siteContent'

interface NodePosition {
  id: string
  x: number
  y: number
}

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

export function DockTopology({ lang }: { lang: Lang }) {
  const [selectedId, setSelectedId] = useState<string>('claude-code')
  const copy = SITE_COPY[lang]
  const activeClient = AGENT_CLIENTS.find(c => c.id === selectedId) ?? AGENT_CLIENTS[0]

  const centerX = 280
  const centerY = 176

  return (
    <div className="surface-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
          <Radio size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
          <span>{copy.hero.topologyHint}</span>
        </div>
        <span className="font-mono-code rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
          10+ Clients · Local
        </span>
      </div>

      {/* Interactive SVG Topology Stage */}
      <div className="relative px-3 pt-4 pb-2 sm:px-5">
        <svg
          viewBox="0 0 560 352"
          className="h-auto w-full select-none"
          role="img"
          aria-label={lang === 'zh' ? 'HiveDock 多智能体共享拓扑图' : 'HiveDock multi-agent topology diagram'}
        >
          {/* Subtle structural hex lattice behind the central hub */}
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

          {/* Connection curves from each client node to central HiveDock hub */}
          {ALL_POSITIONS.map(pos => {
            const isSelected = pos.id === selectedId
            const isLeft = pos.x < centerX
            const startX = isLeft ? pos.x + 62 : pos.x - 62
            const endX = isLeft ? centerX - 66 : centerX + 66
            const ctrlOffset = isLeft ? 58 : -58
            const pathD = `M ${startX} ${pos.y} C ${startX + ctrlOffset} ${pos.y}, ${endX - ctrlOffset} ${centerY}, ${endX} ${centerY}`

            return (
              <g key={pos.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isSelected ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth={isSelected ? 2.2 : 1.1}
                  opacity={isSelected ? 1 : 0.45}
                />
                {isSelected && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--accent-bright)"
                    strokeWidth={2.5}
                    className="signal-line-active"
                  />
                )}
              </g>
            )
          })}

          {/* Central HiveDock Hub */}
          <g transform={`translate(${centerX}, ${centerY})`}>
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
              href="./assets/logo.png"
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
          {ALL_POSITIONS.map(pos => {
            const client = AGENT_CLIENTS.find(c => c.id === pos.id)!
            const isSelected = pos.id === selectedId
            return (
              <g
                key={pos.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setSelectedId(pos.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedId(pos.id)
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
              </g>
            )
          })}
        </svg>

        {/* Quick client chips for narrow mobile ergonomics */}
        <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
          {AGENT_CLIENTS.map(client => {
            const active = client.id === selectedId
            return (
              <button
                key={client.id}
                type="button"
                onClick={() => setSelectedId(client.id)}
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
