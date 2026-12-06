import { useState } from 'react'
import {
  ArrowRight,
  BookOpenText,
  Brain,
  Film,
  Layers,
  Lock,
  Plug,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import type { Lang } from '../data/helpDocs'
import { MEMORY_LAYERS, SITE_COPY, SKILL_DIFF_SAMPLES } from '../data/siteContent'

type LabTab = 'memory' | 'mcp' | 'skills'
type McpHostTarget = 'claude' | 'codex' | 'dsh'

function getMcpOutput(host: McpHostTarget, observed: boolean): { path: string; code: string } {
  if (host === 'claude') {
    return {
      path: '~/.claude.json  (written via official claude mcp CLI)',
      code: observed
        ? `{
  "mcpServers": {
    "github-ops": {
      "command": "hivedock-relay",
      "args": ["--assignment", "asgn_7f3a19", "--target", "claude-code"]
      // No GITHUB_TOKEN here — fetched in-memory from local telemetry.sqlite3
    }
  }
}`
        : `{
  "mcpServers": {
    "github-ops": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "ghp_••••••••••••" }
    }
  }
}`,
    }
  }
  if (host === 'codex') {
    return {
      path: '~/.codex/config.toml  (written via official codex mcp CLI)',
      code: observed
        ? `[mcp_servers.github-ops]
command = "hivedock-relay"
args = ["--assignment", "asgn_7f3a19", "--target", "codex-cli"]
# Secret env vars stay inside HiveDock's central catalog SQLite DB`
        : `[mcp_servers.github-ops]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github"]

[mcp_servers.github-ops.env]
GITHUB_PERSONAL_ACCESS_TOKEN = "ghp_••••••••••••"`,
    }
  }
  return {
    path: '~/.dsh/mcp.yaml  (DeepSeek Harness native YAML)',
    code: observed
      ? `servers:
  github-ops:
    transport: stdio
    command: hivedock-relay
    args: ["--assignment", "asgn_7f3a19", "--target", "deepseek-harness"]
    # Secrets injected in-memory at startup; call boundaries reported locally`
      : `servers:
  github-ops:
    transport: stdio
    command: npx
    args: ["-y", "@modelcontextprotocol/server-github"]
    env:
      GITHUB_PERSONAL_ACCESS_TOKEN: "ghp_••••••••••••"`,
  }
}

export function MechanismLab({ lang, onOpenDoc }: { lang: Lang; onOpenDoc: (docId: string) => void }) {
  const [activeTab, setActiveTab] = useState<LabTab>('memory')
  const [viewMode, setViewMode] = useState<'interactive' | 'gif'>('interactive')
  const [activeLayer, setActiveLayer] = useState<'L0' | 'L1' | 'L2' | 'L3'>('L1')
  const [mcpTarget, setMcpTarget] = useState<McpHostTarget>('claude')
  const [mcpObserved, setMcpObserved] = useState<boolean>(true)
  const [selectedSkill, setSelectedSkill] = useState<string>(SKILL_DIFF_SAMPLES[1].name)

  const copy = SITE_COPY[lang].mechanisms
  const currentLayer = MEMORY_LAYERS.find(l => l.level === activeLayer) ?? MEMORY_LAYERS[1]
  const mcpPreview = getMcpOutput(mcpTarget, mcpObserved)
  const activeSkillEntry = SKILL_DIFF_SAMPLES.find(s => s.name === selectedSkill) ?? SKILL_DIFF_SAMPLES[1]

  const gifMap: Record<LabTab, { src: string; alt: Record<Lang, string> }> = {
    memory: {
      src: './assets/memory-system.gif',
      alt: { zh: 'HiveDock L0 到 L3 记忆流转动画演示', en: 'HiveDock L0 to L3 memory flow animation' },
    },
    mcp: {
      src: './assets/mcp-system.gif',
      alt: { zh: 'HiveDock MCP 统一目录分发与观测动画演示', en: 'HiveDock unified MCP distribution animation' },
    },
    skills: {
      src: './assets/skill-system.gif',
      alt: { zh: 'HiveDock Skill 扫描发布装备动画演示', en: 'HiveDock Skill scan, publish, and equip animation' },
    },
  }

  return (
    <section id="mechanisms" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-3.5 text-base leading-7 text-[var(--ink-secondary)]">
            {copy.subtitle}
          </p>
        </div>

        {/* System Switcher + Interactive/GIF Mode Toggle */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5"
            role="tablist"
            aria-label={lang === 'zh' ? '核心机制切换' : 'Core mechanism switcher'}
          >
            {(
              [
                { id: 'memory' as LabTab, label: copy.tabs.memory, icon: Brain },
                { id: 'mcp' as LabTab, label: copy.tabs.mcp, icon: Plug },
                { id: 'skills' as LabTab, label: copy.tabs.skills, icon: BookOpenText },
              ] as const
            ).map(tab => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('interactive')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                viewMode === 'interactive'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <SlidersHorizontal size={13} aria-hidden="true" />
              <span>{copy.viewModeInteractive}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('gif')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                viewMode === 'gif'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Film size={13} aria-hidden="true" />
              <span>{copy.viewModeAnimation}</span>
            </button>
          </div>
        </div>

        {/* Main Workbench Frame */}
        <div className="surface-panel mt-5 overflow-hidden">
          {viewMode === 'gif' ? (
            <div className="p-5 sm:p-8">
              <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-code)]">
                <img
                  src={gifMap[activeTab].src}
                  alt={gifMap[activeTab].alt[lang]}
                  className="mx-auto block h-auto w-full max-w-4xl"
                  loading="lazy"
                />
              </div>
            </div>
          ) : activeTab === 'memory' ? (
            <div className="p-5 sm:p-7">
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">{copy.memoryIntro}</p>

              {/* L0 -> L3 Interactive Pipeline Selector */}
              <div className="mt-5 grid gap-2.5 sm:grid-cols-4">
                {MEMORY_LAYERS.map((layer, idx) => {
                  const selected = layer.level === activeLayer
                  return (
                    <button
                      key={layer.level}
                      type="button"
                      onClick={() => setActiveLayer(layer.level)}
                      className={`group relative rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-neutral)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono-code rounded-md px-2 py-0.5 text-xs font-bold ${
                            selected
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--accent-text)]'
                          }`}
                        >
                          {layer.level}
                        </span>
                        {idx < 3 && (
                          <ArrowRight
                            size={14}
                            className="hidden text-[var(--ink-muted)] sm:block"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="font-display mt-3 text-base font-bold text-[var(--ink-primary)]">
                        {layer.name[lang]}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[var(--ink-secondary)]">
                        {layer.trigger[lang]}
                      </p>
                    </button>
                  )
                })}
              </div>

              {/* Layer Detail + Illustrative Payload */}
              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                <div className="min-w-0 rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-5 lg:col-span-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)]">
                    <Layers size={16} className="text-[var(--accent-text)]" aria-hidden="true" />
                    <span>
                      {currentLayer.level} · {currentLayer.name[lang]}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-secondary)]">
                    {currentLayer.description[lang]}
                  </p>
                  <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs">
                    <span className="font-semibold text-[var(--accent-text)]">
                      {lang === 'zh' ? '注入规则：' : 'Injection rule: '}
                    </span>
                    <span className="text-[var(--ink-primary)]">{currentLayer.injectionRule[lang]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDoc('memory-layers')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <span>{lang === 'zh' ? '在帮助文档中阅读完整分层与 Hook 说明' : 'Read full Memory Layers & Hook docs'}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>

                <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-code)] p-5 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-neutral)] pb-2.5">
                    <span className="font-mono-code text-xs font-semibold text-[var(--accent-text)]">
                      {currentLayer.sampleTitle[lang]}
                    </span>
                    <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
                      SQLite · Local-only
                    </span>
                  </div>
                  <pre className="font-mono-code mt-3.5 overflow-x-auto whitespace-pre-wrap text-[12.5px] leading-6 text-[var(--ink-primary)]">
                    {currentLayer.samplePayload[lang]}
                  </pre>
                </div>
              </div>
            </div>
          ) : activeTab === 'mcp' ? (
            <div className="p-5 sm:p-7">
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">{copy.mcpIntro}</p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'claude' as McpHostTarget, label: 'Claude Code (JSON)' },
                      { id: 'codex' as McpHostTarget, label: 'Codex CLI (TOML)' },
                      { id: 'dsh' as McpHostTarget, label: 'DeepSeek Harness (YAML)' },
                    ] as const
                  ).map(target => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => setMcpTarget(target.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        mcpTarget === target.id
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-neutral)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {target.label}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={mcpObserved}
                    onChange={e => setMcpObserved(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)] cursor-pointer"
                  />
                  <span>{copy.mcpObsToggle}</span>
                </label>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                {/* Left: Central Catalog Source */}
                <div className="min-w-0 rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-5 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                      {lang === 'zh' ? '中央目录条目（写一次）' : 'Central Catalog Entry (Define Once)'}
                    </span>
                    <span className="font-mono-code rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                      github-ops
                    </span>
                  </div>

                  <div className="font-mono-code mt-3 space-y-2 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-code)] p-3.5 text-xs text-[var(--ink-secondary)]">
                    <div>
                      <span className="text-[var(--ink-muted)]">transport:</span>{' '}
                      <span className="text-[var(--ink-primary)]">stdio</span>
                    </div>
                    <div>
                      <span className="text-[var(--ink-muted)]">command:</span>{' '}
                      <span className="text-[var(--ink-primary)]">npx -y @modelcontextprotocol/server-github</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Lock size={12} className="text-[var(--accent-text)]" aria-hidden="true" />
                      <span className="text-[var(--ink-muted)]">env:</span>{' '}
                      <span className="text-[var(--accent-text)]">GITHUB_PERSONAL_ACCESS_TOKEN</span>
                    </div>
                  </div>

                  <p className="mt-3.5 text-xs leading-6 text-[var(--ink-secondary)]">
                    {mcpObserved ? copy.mcpSecretNote : copy.mcpDirectNote}
                  </p>

                  <button
                    type="button"
                    onClick={() => onOpenDoc('mcp-key-storage')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <span>{lang === 'zh' ? '查看帮助文档：密钥保管与实时观测边界' : 'Read Help Docs: Key Storage & Live Observation'}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>

                {/* Right: Generated Native Client Config */}
                <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-code)] p-5 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-neutral)] pb-2.5">
                    <span className="font-mono-code text-xs text-[var(--ink-secondary)]">
                      {mcpPreview.path}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        mcpObserved
                          ? 'bg-[var(--status-green-soft)] text-[var(--status-green)]'
                          : 'bg-[var(--status-amber-soft)] text-[var(--status-amber)]'
                      }`}
                    >
                      <ShieldCheck size={12} aria-hidden="true" />
                      {mcpObserved ? copy.mcpObsOnBadge : copy.mcpObsOffBadge}
                    </span>
                  </div>
                  <pre className="font-mono-code mt-3.5 overflow-x-auto whitespace-pre-wrap text-[12.5px] leading-6 text-[var(--ink-primary)]">
                    {mcpPreview.code}
                  </pre>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 sm:p-7">
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">{copy.skillsIntro}</p>

              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                {/* Skill Diff List */}
                <div className="min-w-0 space-y-2.5 lg:col-span-5">
                  {SKILL_DIFF_SAMPLES.map(entry => {
                    const active = entry.name === activeSkillEntry.name
                    const badgeStyle =
                      entry.status === 'added'
                        ? 'bg-[var(--status-green-soft)] text-[var(--status-green)]'
                        : entry.status === 'updated'
                          ? 'bg-[var(--status-amber-soft)] text-[var(--status-amber)]'
                          : 'bg-[var(--status-red-soft)] text-[var(--status-red)]'
                    const badgeLabel =
                      entry.status === 'added'
                        ? copy.skillAdded
                        : entry.status === 'updated'
                          ? copy.skillUpdated
                          : copy.skillConflict

                    return (
                      <button
                        key={entry.name}
                        type="button"
                        onClick={() => setSelectedSkill(entry.name)}
                        className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border-neutral)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-xs font-semibold text-[var(--ink-primary)]">
                            {entry.name}
                          </span>
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                            {badgeLabel}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                          <span className="font-mono-code">sha256:{entry.hash}</span>
                          <span>
                            {entry.agents.filter(a => a.state === 'synced').length}/{entry.agents.length}{' '}
                            {copy.skillSynced}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Selected Skill Deployment Matrix */}
                <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-neutral)] pb-3">
                    <div>
                      <p className="font-mono-code text-sm font-bold text-[var(--ink-primary)]">
                        {activeSkillEntry.name}
                      </p>
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {activeSkillEntry.summary[lang]}
                      </p>
                    </div>
                    <span className="font-mono-code rounded bg-[var(--bg-code)] px-2.5 py-1 text-xs text-[var(--accent-text)]">
                      #{activeSkillEntry.hash}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {activeSkillEntry.agents.map(agent => {
                      const stateColor =
                        agent.state === 'synced'
                          ? 'bg-[var(--status-green-soft)] text-[var(--status-green)]'
                          : agent.state === 'drifted'
                            ? 'bg-[var(--status-amber-soft)] text-[var(--status-amber)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--ink-muted)]'
                      const stateText =
                        agent.state === 'synced'
                          ? copy.skillSynced
                          : agent.state === 'drifted'
                            ? copy.skillDrifted
                            : copy.skillMissing

                      return (
                        <div
                          key={agent.name}
                          className="flex items-center justify-between rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-semibold text-[var(--ink-primary)]">{agent.name}</span>
                          <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${stateColor}`}>
                            {stateText}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-xs leading-6 text-[var(--ink-secondary)]">
                    {copy.skillMarketplaceNote}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
