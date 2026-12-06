import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  CloudCog,
  Compass,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  Globe,
  HardDrive,
  HelpCircle,
  Link2,
  Menu,
  Moon,
  Network,
  Plug,
  Search,
  Shield,
  Sliders,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react'
import { HELP_TOPICS, type Lang } from './data/helpDocs'
import { SITE_COPY } from './data/siteContent'
import { DockTopology } from './components/DockTopology'
import { MechanismLab } from './components/MechanismLab'
import { HelpDocsCenter, type DocSelection } from './components/HelpDocsCenter'
import { CommandSearch } from './components/CommandSearch'

const BUILD_COMMANDS = `git clone https://github.com/Zafer-Liu/hivedock.git
cd hivedock
npm install && cd frontend && npm install && cd ..
npm run build`

const PLATFORMS = [
  { os: 'Windows x64', artifact: 'HiveDock-x64-setup.exe', note: { zh: 'NSIS 安装包', en: 'NSIS installer' } },
  { os: 'macOS Apple Silicon', artifact: 'HiveDock-aarch64.dmg', note: { zh: 'M1 / M2 / M3 / M4', en: 'M1 / M2 / M3 / M4' } },
  { os: 'macOS Intel', artifact: 'HiveDock-x64.dmg', note: { zh: 'x86_64', en: 'x86_64' } },
  { os: 'Linux x64', artifact: 'HiveDock-amd64.AppImage / .deb', note: { zh: 'AppImage & Debian', en: 'AppImage & Debian' } },
] as const

type RouteState =
  | { page: 'home' }
  | { page: 'docs'; doc: DocSelection }

function docPathFor(sel: DocSelection): string {
  if (sel.kind === 'quickstart') return '/docs/quickstart'
  if (sel.kind === 'faq') return '/docs/faq'
  return `/docs/${sel.id}`
}

function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') return { page: 'home' }
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const hash = window.location.hash.replace(/^#/, '')

  if (pathname === '/docs' || pathname.startsWith('/docs/')) {
    const slug = pathname.slice('/docs'.length).replace(/^\//, '')
    if (slug === 'quickstart') return { page: 'docs', doc: { kind: 'quickstart' } }
    if (slug === 'faq') return { page: 'docs', doc: { kind: 'faq' } }
    if (slug && HELP_TOPICS.some(t => t.id === slug)) {
      return { page: 'docs', doc: { kind: 'topic', id: slug } }
    }
    return { page: 'docs', doc: { kind: 'topic', id: HELP_TOPICS[0].id } }
  }

  // Backward compatibility for #doc-* links
  if (hash === 'doc-quickstart') return { page: 'docs', doc: { kind: 'quickstart' } }
  if (hash === 'doc-faq') return { page: 'docs', doc: { kind: 'faq' } }
  if (hash.startsWith('doc-')) {
    const id = hash.slice(4)
    if (HELP_TOPICS.some(t => t.id === id)) {
      return { page: 'docs', doc: { kind: 'topic', id } }
    }
  }

  return { page: 'home' }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('hivedock.lang')
      if (saved === 'zh' || saved === 'en') return saved
    } catch {
      /* ignore storage failure */
    }
    return 'en'
  })

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('hivedock.theme')
      if (saved === 'light' || saved === 'dark') return saved
    } catch {
      /* ignore storage failure */
    }
    return 'dark'
  })

  const [route, setRoute] = useState<RouteState>(parseRouteFromLocation)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [copiedCmd, setCopiedCmd] = useState(false)

  const copy = SITE_COPY[lang]

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('hivedock.theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    if (route.page === 'docs') {
      document.title =
        lang === 'zh'
          ? '帮助文档 — HiveDock'
          : 'Help Documentation — HiveDock'
    } else {
      document.title =
        lang === 'zh'
          ? 'HiveDock — 所有 AI 编程 Agent 的共享大脑与装备扩展坞'
          : 'HiveDock — One Shared Brain & Loadout for All Your AI Coding Agents'
    }
    try {
      localStorage.setItem('hivedock.lang', lang)
    } catch {
      /* ignore */
    }
  }, [lang, route.page])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const navigateHome = useCallback((sectionId?: string) => {
    const targetUrl = sectionId && sectionId !== 'overview' ? `/#${sectionId}` : '/'
    if (window.location.pathname !== '/' || window.location.hash !== (sectionId ? `#${sectionId}` : '')) {
      window.history.pushState(null, '', targetUrl)
    }
    setRoute({ page: 'home' })
    setMobileMenuOpen(false)
    window.requestAnimationFrame(() => {
      if (sectionId && sectionId !== 'overview') {
        const el = document.getElementById(sectionId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }, [])

  const navigateDocs = useCallback((sel: DocSelection) => {
    const nextPath = docPathFor(sel)
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath)
    }
    setRoute({ page: 'docs', doc: sel })
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const copyBuildCommands = () => {
    void navigator.clipboard?.writeText(BUILD_COMMANDS).catch(() => {})
    setCopiedCmd(true)
    window.setTimeout(() => setCopiedCmd(false), 1800)
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Skip to content */}
      <a
        href={route.page === 'docs' ? '#docs' : '#overview'}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--accent-ink)]"
      >
        {lang === 'zh' ? '跳至正文内容' : 'Skip to main content'}
      </a>

      {/* Sticky Top Command Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="page-shell flex h-16 items-center justify-between gap-4">
          <a
            href="/"
            onClick={e => {
              e.preventDefault()
              navigateHome('overview')
            }}
            className="flex items-center gap-2.5"
          >
            <img src="/assets/logo.png" alt="HiveDock" className="h-8 w-8 shrink-0 object-contain" />
            <div className="leading-tight">
              <span className="font-display text-lg font-extrabold tracking-tight text-[var(--ink-primary)]">
                Hive<span className="text-[var(--accent-text)]">Dock</span>
              </span>
              <span className="hidden text-[11px] font-medium text-[var(--ink-muted)] sm:block">
                {copy.brandCaption}
              </span>
            </div>
          </a>

          <nav
            aria-label={lang === 'zh' ? '主导航' : 'Primary navigation'}
            className="hidden items-center gap-1 md:flex"
          >
            {(
              [
                ['overview', copy.nav.overview],
                ['mechanisms', copy.nav.mechanisms],
                ['ecosystem', copy.nav.ecosystem],
                ['install', copy.nav.install],
              ] as const
            ).map(([id, label]) => (
              <a
                key={id}
                href={id === 'overview' ? '/' : `/#${id}`}
                onClick={e => {
                  e.preventDefault()
                  navigateHome(id)
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]"
              >
                <span>{label}</span>
              </a>
            ))}
            <a
              href="/docs"
              onClick={e => {
                e.preventDefault()
                navigateDocs({ kind: 'topic', id: HELP_TOPICS[0].id })
              }}
              aria-current={route.page === 'docs' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                route.page === 'docs'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>{copy.nav.docs}</span>
              <span className="font-mono-code rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
                15
              </span>
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={copy.nav.search}
              className="hidden items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)] lg:inline-flex cursor-pointer"
            >
              <Search size={14} aria-hidden="true" />
              <span>{copy.nav.search}</span>
              <kbd className="font-mono-code rounded border border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLang(prev => (prev === 'zh' ? 'en' : 'zh'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] cursor-pointer"
              aria-label={lang === 'zh' ? 'Switch to English' : '切换为简体中文'}
            >
              <Globe size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
              <span>{lang === 'zh' ? 'EN' : '中文'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--accent)] cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] text-[var(--ink-primary)] md:hidden cursor-pointer"
              aria-label={lang === 'zh' ? '展开导航菜单' : 'Toggle menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileMenuOpen && (
          <div className="page-shell border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {(
                [
                  ['overview', copy.nav.overview],
                  ['mechanisms', copy.nav.mechanisms],
                  ['ecosystem', copy.nav.ecosystem],
                  ['install', copy.nav.install],
                ] as const
              ).map(([id, label]) => (
                <a
                  key={id}
                  href={id === 'overview' ? '/' : `/#${id}`}
                  onClick={e => {
                    e.preventDefault()
                    navigateHome(id)
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <span>{label}</span>
                </a>
              ))}
              <a
                href="/docs"
                onClick={e => {
                  e.preventDefault()
                  navigateDocs({ kind: 'topic', id: HELP_TOPICS[0].id })
                }}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  route.page === 'docs'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <span>{copy.nav.docs}</span>
                <span className="font-mono-code rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-xs font-bold text-[var(--accent-text)]">
                  15
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setSearchOpen(true)
                }}
                className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-semibold text-[var(--ink-primary)]"
              >
                <Search size={15} />
                <span>{copy.nav.search}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {route.page === 'docs' ? (
          /* ── Dedicated Full-Page Help Documentation Center (/docs) ── */
          <HelpDocsCenter
            lang={lang}
            selection={route.doc}
            onSelect={navigateDocs}
            onBackHome={() => navigateHome('overview')}
          />
        ) : (
          <>
            {/* ── Hero Viewport: Thesis + Interactive Agent Dock Topology ── */}
            <section id="overview" className="hive-stage-bg scroll-mt-16 border-b border-[var(--border-hairline)] py-14 sm:py-20">
              <div className="page-shell grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="min-w-0 lg:col-span-5">
                  <h1 className="font-display text-3xl leading-[1.15] font-extrabold text-[var(--ink-primary)] sm:text-4xl lg:text-[44px]">
                    {copy.hero.title}
                  </h1>

                  <p className="mt-4 text-base leading-7 text-[var(--ink-secondary)]">
                    {copy.hero.subtitle}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href="/#install"
                      onClick={e => {
                        e.preventDefault()
                        navigateHome('install')
                      }}
                      className="btn-primary"
                    >
                      <Download size={16} aria-hidden="true" />
                      <span>{copy.hero.downloadCta}</span>
                    </a>
                    <a
                      href="/docs"
                      onClick={e => {
                        e.preventDefault()
                        navigateDocs({ kind: 'topic', id: 'memory-layers' })
                      }}
                      className="btn-secondary"
                    >
                      <BookOpen size={15} aria-hidden="true" />
                      <span>{copy.hero.docsCta}</span>
                    </a>
                  </div>

                  <div className="mt-4">
                    <a
                      href="https://github.com/Zafer-Liu/hivedock"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent-text)]"
                    >
                      <GitBranch size={14} aria-hidden="true" />
                      <span>github.com/Zafer-Liu/hivedock</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>

                  {/* Grounded architectural commitments */}
                  <ul className="mt-7 space-y-2.5 border-t border-[var(--border-hairline)] pt-5 text-xs font-medium text-[var(--ink-secondary)]">
                    <li className="flex items-center gap-2.5">
                      <HardDrive size={14} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{copy.hero.trustLocal}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Shield size={14} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{copy.hero.trustZeroProcess}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Check size={14} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                      <span>{copy.hero.trustLicense}</span>
                    </li>
                  </ul>
                </div>

                <div className="min-w-0 lg:col-span-7">
                  <DockTopology lang={lang} />
                </div>
              </div>
            </section>

            {/* ── Interactive Core Mechanism Lab (Memory / MCP / Skills) ── */}
            <MechanismLab
              lang={lang}
              onOpenDoc={docId => navigateDocs({ kind: 'topic', id: docId })}
            />

            {/* ── Supporting Ecosystem (Asymmetric Architectural Bento) ── */}
            <section id="ecosystem" className="scroll-mt-24 border-t border-[var(--border-hairline)] py-20 sm:py-24">
              <div className="page-shell">
                <div className="max-w-3xl">
                  <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
                    {copy.ecosystem.title}
                  </h2>
                  <p className="mt-3.5 text-base leading-7 text-[var(--ink-secondary)]">
                    {copy.ecosystem.subtitle}
                  </p>
                </div>

                <div className="mt-8 grid gap-5 lg:grid-cols-12">
                  {/* Token Usage & Injection Telemetry (7 cols) */}
                  <div className="surface-panel min-w-0 p-6 sm:p-7 lg:col-span-7">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        <BarChart3 size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {copy.ecosystem.tokenTitle}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
                      {copy.ecosystem.tokenDesc}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                      {[
                        'Claude Code',
                        'Codex',
                        'DeepSeek Harness',
                        'Gemini CLI',
                        'GitHub Copilot',
                        'Kimi',
                        'Qoder',
                        'WorkBuddy',
                        'MiniMax',
                        'OpenCode',
                        'OpenClaw',
                      ].map(agent => (
                        <span
                          key={agent}
                          className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-2.5 py-1"
                        >
                          {agent}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Cloud Memory Vault (5 cols) */}
                  <div className="surface-panel min-w-0 p-6 sm:p-7 lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        <CloudCog size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {copy.ecosystem.vaultTitle}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
                      {copy.ecosystem.vaultDesc}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[var(--accent-text)]">
                      {['AES-256-GCM', 'WebDAV', 'S3', lang === 'zh' ? '百度网盘' : 'Baidu Netdisk', lang === 'zh' ? '单文件自建服务端' : 'Self-hosted'].map(
                        tag => (
                          <span
                            key={tag}
                            className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1"
                          >
                            {tag}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  {/* DeepSeek Harness Official Bridge (5 cols) */}
                  <div className="surface-panel min-w-0 p-6 sm:p-7 lg:col-span-5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        <Link2 size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {copy.ecosystem.dshTitle}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--ink-secondary)]">
                      {copy.ecosystem.dshDesc}
                    </p>
                    <div className="mt-4">
                      <a
                        href="https://github.com/Zafer-Liu/dsh-vibe-assistant-bridge"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                      >
                        <span className="font-mono-code">Zafer-Liu/dsh-vibe-assistant-bridge</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  {/* Local Developer Toolbox (7 cols) */}
                  <div className="surface-panel min-w-0 p-6 sm:p-7 lg:col-span-7">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        <Wrench size={18} aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                        {copy.ecosystem.toolboxTitle}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-6 text-[var(--ink-secondary)]">
                      {copy.ecosystem.toolboxDesc}
                    </p>
                    <ul className="mt-4 space-y-2.5 text-sm leading-6 text-[var(--ink-secondary)]">
                      <li className="flex items-start gap-2.5">
                        <Terminal size={15} className="mt-1 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>{copy.ecosystem.toolPort}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Network size={15} className="mt-1 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>{copy.ecosystem.toolNet}</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Sliders size={15} className="mt-1 shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                        <span>{copy.ecosystem.toolEnv}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* ── Help Documentation Gateway Band (links to dedicated /docs page) ── */}
            <section className="border-t border-[var(--border-hairline)] py-16 sm:py-20">
              <div className="page-shell">
                <div className="surface-panel p-6 sm:p-9">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-3xl">
                      <h2 className="font-display text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                        {copy.docs.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-7 text-[var(--ink-secondary)] sm:text-base">
                        {copy.docs.subtitle}
                      </p>
                    </div>
                    <a
                      href="/docs"
                      onClick={e => {
                        e.preventDefault()
                        navigateDocs({ kind: 'topic', id: 'memory-layers' })
                      }}
                      className="btn-primary shrink-0"
                    >
                      <BookOpen size={15} aria-hidden="true" />
                      <span>{lang === 'zh' ? '打开完整帮助文档页' : 'Open Dedicated Help Docs'}</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {(
                      [
                        {
                          icon: Brain,
                          title: copy.docs.groupMemory,
                          desc: lang === 'zh' ? '记忆分层、Hook 采集、自动注入、无 Hook 客户端与数据目录' : 'Layers, Hook capture, auto-injection, non-hook clients & data paths',
                          target: { kind: 'topic', id: 'memory-layers' } as DocSelection,
                        },
                        {
                          icon: Plug,
                          title: copy.docs.groupMcp,
                          desc: lang === 'zh' ? '密钥隔离、Key 轮换、实时观测中继、导入规则与错误日志边界' : 'Key storage, rotation, live relay observation, import rules & error limits',
                          target: { kind: 'topic', id: 'mcp-key-storage' } as DocSelection,
                        },
                        {
                          icon: Compass,
                          title: copy.docs.quickStartNav,
                          desc: lang === 'zh' ? '四步快速上手、LLM / Ollama 配置与三平台默认存储路径' : '4-step setup, LLM / Ollama providers & default OS storage paths',
                          target: { kind: 'quickstart' } as DocSelection,
                        },
                        {
                          icon: HelpCircle,
                          title: copy.docs.faqNav,
                          desc: lang === 'zh' ? '提取排查、L3 发布闸门、云同步冲突与安装包安全提示' : 'Extraction checks, L3 publish gate, sync conflicts & OS installer tips',
                          target: { kind: 'faq' } as DocSelection,
                        },
                      ] as const
                    ).map(card => {
                      const Icon = card.icon
                      return (
                        <button
                          key={card.title}
                          type="button"
                          onClick={() => navigateDocs(card.target)}
                          className="group flex flex-col justify-between rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-4 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-text)]">
                              <Icon size={15} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
                              <span>{card.title}</span>
                            </div>
                            <p className="mt-2 text-xs leading-5 text-[var(--ink-secondary)]">
                              {card.desc}
                            </p>
                          </div>
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)]">
                            <span>{lang === 'zh' ? '进入阅读' : 'Read guide'}</span>
                            <ArrowRight size={12} aria-hidden="true" />
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* ── Install & Build Band ── */}
            <section id="install" className="scroll-mt-24 border-t border-[var(--border-hairline)] py-20 sm:py-24">
              <div className="page-shell">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="max-w-2xl">
                    <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
                      {copy.install.title}
                    </h2>
                    <p className="mt-3 text-base leading-7 text-[var(--ink-secondary)]">
                      {copy.install.subtitle}
                    </p>
                  </div>
                  <a
                    href="https://github.com/Zafer-Liu/hivedock/releases"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary shrink-0"
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>{copy.install.downloadBtn}</span>
                  </a>
                </div>

                <div className="mt-8 grid gap-5 lg:grid-cols-12">
                  {/* Platform Downloads */}
                  <div className="surface-panel min-w-0 p-5 sm:p-6 lg:col-span-6">
                    <div className="divide-y divide-[var(--border-neutral)]">
                      {PLATFORMS.map(item => (
                        <a
                          key={item.os}
                          href="https://github.com/Zafer-Liu/hivedock/releases"
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-text)]">
                              {item.os}
                            </p>
                            <p className="font-mono-code mt-0.5 truncate text-xs text-[var(--ink-muted)]">
                              {item.artifact}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)] group-hover:text-[var(--accent-text)]">
                            <span className="hidden sm:inline">{item.note[lang]}</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Build from Source */}
                  <div className="surface-panel flex min-w-0 flex-col justify-between p-5 sm:p-6 lg:col-span-6">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                          {copy.install.sourceTitle}
                        </h3>
                        <button
                          type="button"
                          onClick={copyBuildCommands}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          {copiedCmd ? <Check size={13} className="text-[var(--status-green)]" /> : <Copy size={13} />}
                          <span>{copiedCmd ? copy.install.copiedCmd : copy.install.copyCmd}</span>
                        </button>
                      </div>
                      <pre className="font-mono-code mt-3.5 overflow-x-auto rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-code)] p-4 text-xs leading-6 text-[var(--ink-primary)]">
                        {BUILD_COMMANDS}
                      </pre>
                    </div>

                    {/* Sponsor acknowledgment */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[var(--ink-primary)]">
                          {copy.install.sponsorTitle}
                        </p>
                        <p className="mt-0.5 text-xs leading-5 text-[var(--ink-secondary)]">
                          {copy.install.sponsorDesc}
                        </p>
                      </div>
                      <a
                        href="https://88api.ai/sign-up?aff=VNNV"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-bold text-[var(--accent-text)] hover:bg-[var(--accent-soft-hover)]"
                      >
                        <span>{copy.install.sponsorCta}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Grounded Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-10">
        <div className="page-shell flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="HiveDock" className="h-7 w-7 shrink-0 object-contain" />
            <div>
              <p className="font-display text-sm font-bold text-[var(--ink-primary)]">
                Hive<span className="text-[var(--accent-text)]">Dock</span>{' '}
                <span className="font-mono-code text-xs font-normal text-[var(--ink-muted)]">v1.3.1</span>
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">{copy.footer.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-secondary)]">
            <span>{copy.footer.license}</span>
            <a
              href="https://www.zaferliu.me"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-text)]"
            >
              {copy.footer.madeBy}
            </a>
            <a
              href="https://github.com/Zafer-Liu/hivedock"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-text)]"
            >
              GitHub
            </a>
            <a
              href="https://github.com/Zafer-Liu/hivedock/issues"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-text)]"
            >
              Issues
            </a>
          </div>
        </div>
      </footer>

      <CommandSearch
        lang={lang}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigateDoc={navigateDocs}
        onJumpSection={id => navigateHome(id)}
      />
    </div>
  )
}
