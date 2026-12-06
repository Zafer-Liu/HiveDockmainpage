import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  Compass,
  HelpCircle,
  Link2,
  ListTree,
  Plug,
  Search,
  X,
} from 'lucide-react'
import { FAQ_ITEMS, HELP_TOPICS, type HelpCategory, type Lang } from '../data/helpDocs'
import { DATA_STORAGE_PATHS, QUICK_START_STEPS, SITE_COPY } from '../data/siteContent'
import { MarkdownBody } from './MarkdownBody'

export type DocSelection =
  | { kind: 'topic'; id: string }
  | { kind: 'quickstart' }
  | { kind: 'faq' }

export function HelpDocsCenter({
  lang,
  selection,
  onSelect,
}: {
  lang: Lang
  selection: DocSelection
  onSelect: (next: DocSelection) => void
}) {
  const copy = SITE_COPY[lang].docs
  const [query, setQuery] = useState('')
  const [expandGroup, setExpandGroup] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [openFaqIds, setOpenFaqIds] = useState<Set<string>>(() => new Set(['faq-no-extraction', 'faq-l3-gate']))

  const memoryTopics = useMemo(() => HELP_TOPICS.filter(t => t.category === 'memory'), [])
  const mcpTopics = useMemo(() => HELP_TOPICS.filter(t => t.category === 'mcp'), [])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredTopics = useMemo(() => {
    if (!normalizedQuery) return HELP_TOPICS
    return HELP_TOPICS.filter(topic => {
      const hay = [
        topic.title.zh,
        topic.title.en,
        topic.summary.zh,
        topic.summary.en,
        topic.body.zh,
        topic.body.en,
        ...topic.keywords,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(normalizedQuery)
    })
  }, [normalizedQuery])

  const filteredMemory = useMemo(
    () => filteredTopics.filter(t => t.category === 'memory'),
    [filteredTopics],
  )
  const filteredMcp = useMemo(
    () => filteredTopics.filter(t => t.category === 'mcp'),
    [filteredTopics],
  )

  const activeTopic =
    selection.kind === 'topic'
      ? HELP_TOPICS.find(t => t.id === selection.id) ?? HELP_TOPICS[0]
      : null

  const activeIndex = activeTopic ? HELP_TOPICS.findIndex(t => t.id === activeTopic.id) : -1
  const prevTopic = activeIndex > 0 ? HELP_TOPICS[activeIndex - 1] : null
  const nextTopic = activeIndex >= 0 && activeIndex < HELP_TOPICS.length - 1 ? HELP_TOPICS[activeIndex + 1] : null

  const copyAnchor = (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#doc-${id}`
    window.history.replaceState(null, '', `#doc-${id}`)
    void navigator.clipboard?.writeText(url).catch(() => {})
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(cur => (cur === id ? null : cur)), 1800)
  }

  const toggleFaq = (id: string) => {
    setOpenFaqIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const renderTopicGroup = (category: HelpCategory, label: string, topics: readonly (typeof HELP_TOPICS)[number][]) => {
    if (topics.length === 0) return null
    const Icon = category === 'memory' ? Brain : Plug
    return (
      <div>
        <div className="mb-2 flex items-center gap-2 px-2.5 text-xs font-bold text-[var(--ink-primary)]">
          <Icon size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
          <span>{label}</span>
        </div>
        <ul className="space-y-0.5">
          {topics.map(topic => {
            const isSelected = selection.kind === 'topic' && selection.id === topic.id
            return (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect({ kind: 'topic', id: topic.id })
                    window.history.replaceState(null, '', `#doc-${topic.id}`)
                  }}
                  aria-current={isSelected ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] leading-5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="min-w-0 truncate">{topic.title[lang]}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  const expandedCategoryTopics = activeTopic
    ? activeTopic.category === 'memory'
      ? memoryTopics
      : mcpTopics
    : []

  return (
    <section id="docs" className="scroll-mt-24 border-t border-[var(--border-hairline)] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header + Filter Bar */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)] sm:text-4xl">
              {copy.title}
            </h2>
            <p className="mt-3.5 text-base leading-7 text-[var(--ink-secondary)]">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-80">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2.5 pr-9 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={lang === 'zh' ? '清除搜索' : 'Clear filter'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Two-Pane Documentation Reader */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left Sticky Directory */}
          <aside className="min-w-0 lg:col-span-4 xl:col-span-3">
            <nav
              aria-label={lang === 'zh' ? '帮助文档目录' : 'Help documentation directory'}
              className="surface-panel p-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto"
            >
              <div className="space-y-5">
                {renderTopicGroup('memory', copy.groupMemory, filteredMemory)}
                {renderTopicGroup('mcp', copy.groupMcp, filteredMcp)}

                {filteredMemory.length === 0 && filteredMcp.length === 0 && (
                  <p className="px-2.5 py-2 text-xs leading-5 text-[var(--ink-muted)]">
                    {copy.noResults}
                  </p>
                )}

                <div className="border-t border-[var(--border-neutral)] pt-4">
                  <div className="mb-2 flex items-center gap-2 px-2.5 text-xs font-bold text-[var(--ink-primary)]">
                    <Compass size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
                    <span>{copy.groupGuide}</span>
                  </div>
                  <ul className="space-y-0.5">
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          onSelect({ kind: 'quickstart' })
                          window.history.replaceState(null, '', '#doc-quickstart')
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                          selection.kind === 'quickstart'
                            ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <BookOpen size={14} aria-hidden="true" />
                        <span>{copy.quickStartNav}</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          onSelect({ kind: 'faq' })
                          window.history.replaceState(null, '', '#doc-faq')
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                          selection.kind === 'faq'
                            ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-text)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <HelpCircle size={14} aria-hidden="true" />
                        <span>{copy.faqNav}</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </nav>
          </aside>

          {/* Right Reading Surface */}
          <div className="min-w-0 lg:col-span-8 xl:col-span-9">
            {normalizedQuery && filteredTopics.length > 0 && selection.kind === 'topic' ? (
              /* Instant multi-match search results view */
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                  <span>
                    {lang === 'zh'
                      ? `共匹配 ${filteredTopics.length} 篇帮助说明`
                      : `${filteredTopics.length} matching help guide(s)`}
                  </span>
                </div>
                {filteredTopics.map(topic => (
                  <article key={topic.id} id={`doc-${topic.id}`} className="surface-panel p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-text)]">
                        {topic.category === 'memory'
                          ? lang === 'zh'
                            ? '记忆中心'
                            : 'Memory Center'
                          : lang === 'zh'
                            ? 'MCP 连接中心'
                            : 'MCP Connection Center'}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyAnchor(topic.id)}
                        className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        {copiedId === topic.id ? <Check size={13} /> : <Link2 size={13} />}
                        <span>{copiedId === topic.id ? copy.copied : copy.copyLink}</span>
                      </button>
                    </div>
                    <h3 className="font-display mt-3 text-2xl font-bold text-[var(--ink-primary)]">
                      {topic.title[lang]}
                    </h3>
                    <div className="mt-4">
                      <MarkdownBody content={topic.body[lang]} />
                    </div>
                  </article>
                ))}
              </div>
            ) : selection.kind === 'topic' && activeTopic ? (
              <div className="space-y-5">
                {/* Reading Mode Toggle Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
                    <ListTree size={14} className="text-[var(--accent-text)]" aria-hidden="true" />
                    <span>
                      {activeTopic.category === 'memory'
                        ? copy.groupMemory
                        : copy.groupMcp}
                    </span>
                  </div>

                  <div className="inline-flex rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setExpandGroup(false)}
                      className={`rounded-md px-3 py-1 font-semibold transition-colors cursor-pointer ${
                        !expandGroup
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {copy.modeSingle}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandGroup(true)}
                      className={`rounded-md px-3 py-1 font-semibold transition-colors cursor-pointer ${
                        expandGroup
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {copy.modeAll}
                    </button>
                  </div>
                </div>

                {!expandGroup ? (
                  <article id={`doc-${activeTopic.id}`} className="surface-panel p-6 sm:p-9">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)] sm:text-3xl">
                          {activeTopic.title[lang]}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-[var(--ink-secondary)]">
                          {activeTopic.summary[lang]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyAnchor(activeTopic.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        {copiedId === activeTopic.id ? (
                          <Check size={13} className="text-[var(--status-green)]" />
                        ) : (
                          <Link2 size={13} />
                        )}
                        <span>{copiedId === activeTopic.id ? copy.copied : copy.copyLink}</span>
                      </button>
                    </div>

                    <div className="mt-6">
                      <MarkdownBody content={activeTopic.body[lang]} />
                    </div>

                    {/* Prev / Next navigation */}
                    <div className="mt-8 grid gap-3 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-2">
                      {prevTopic ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSelect({ kind: 'topic', id: prevTopic.id })
                            window.history.replaceState(null, '', `#doc-${prevTopic.id}`)
                          }}
                          className="flex flex-col items-start rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-4 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)]">
                            <ArrowLeft size={13} aria-hidden="true" />
                            {copy.prevTopic}
                          </span>
                          <span className="mt-1 text-sm font-bold text-[var(--ink-primary)]">
                            {prevTopic.title[lang]}
                          </span>
                        </button>
                      ) : (
                        <div />
                      )}

                      {nextTopic && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelect({ kind: 'topic', id: nextTopic.id })
                            window.history.replaceState(null, '', `#doc-${nextTopic.id}`)
                          }}
                          className="flex flex-col items-end rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-4 text-right transition-colors hover:border-[var(--accent)] cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)]">
                            {copy.nextTopic}
                            <ArrowRight size={13} aria-hidden="true" />
                          </span>
                          <span className="mt-1 text-sm font-bold text-[var(--ink-primary)]">
                            {nextTopic.title[lang]}
                          </span>
                        </button>
                      )}
                    </div>
                  </article>
                ) : (
                  <div className="space-y-4">
                    {expandedCategoryTopics.map(topic => (
                      <article key={topic.id} id={`doc-${topic.id}`} className="surface-panel p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-neutral)] pb-4">
                          <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                            {topic.title[lang]}
                          </h3>
                          <button
                            type="button"
                            onClick={() => copyAnchor(topic.id)}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
                          >
                            {copiedId === topic.id ? <Check size={13} /> : <Link2 size={13} />}
                            <span>{copiedId === topic.id ? copy.copied : copy.copyLink}</span>
                          </button>
                        </div>
                        <div className="mt-4">
                          <MarkdownBody content={topic.body[lang]} />
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : selection.kind === 'quickstart' ? (
              <div id="doc-quickstart" className="surface-panel space-y-8 p-6 sm:p-9">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                    {copy.quickStartHeading}
                  </h3>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {QUICK_START_STEPS.map(item => (
                      <div
                        key={item.step}
                        className="rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)] p-5"
                      >
                        <span className="font-mono-code inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-[var(--accent-ink)]">
                          {item.step}
                        </span>
                        <h4 className="font-display mt-3 text-base font-bold text-[var(--ink-primary)]">
                          {item.title[lang]}
                        </h4>
                        <p className="mt-1.5 text-sm leading-6 text-[var(--ink-secondary)]">
                          {item.detail[lang]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[var(--border-hairline)] pt-7">
                  <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                    {copy.llmHeading}
                  </h3>
                  <p className="mt-2.5 max-w-3xl text-sm leading-7 text-[var(--ink-secondary)]">
                    {copy.llmDesc}
                  </p>
                </div>

                <div className="border-t border-[var(--border-hairline)] pt-7">
                  <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                    {copy.pathsHeading}
                  </h3>
                  <div className="doc-table-wrap mt-4">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)]">
                          <th className="px-3.5 py-2.5 font-semibold">{copy.tableColItem}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{copy.tableColWin}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{copy.tableColUnix}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DATA_STORAGE_PATHS.map((row, idx) => (
                          <tr key={idx} className="border-b border-[var(--border-neutral)] last:border-b-0">
                            <td className="px-3.5 py-3 font-medium text-[var(--ink-primary)]">
                              {row.item[lang]}
                            </td>
                            <td className="font-mono-code px-3.5 py-3 text-xs text-[var(--accent-text)]">
                              {row.windows}
                            </td>
                            <td className="font-mono-code px-3.5 py-3 text-xs text-[var(--ink-secondary)]">
                              {row.unix}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-2.5 text-xs leading-6 text-[var(--ink-muted)]">{copy.pathsNote}</p>
                </div>
              </div>
            ) : (
              <div id="doc-faq" className="surface-panel space-y-7 p-6 sm:p-9">
                {(
                  [
                    { group: 'memory' as const, title: copy.faqMemoryTitle },
                    { group: 'install' as const, title: copy.faqInstallTitle },
                  ] as const
                ).map(section => (
                  <div key={section.group}>
                    <h3 className="font-display text-xl font-bold text-[var(--ink-primary)]">
                      {section.title}
                    </h3>
                    <div className="mt-4 divide-y divide-[var(--border-neutral)] rounded-xl border border-[var(--border-neutral)] bg-[var(--bg-elevated)]">
                      {FAQ_ITEMS.filter(item => item.group === section.group).map(item => {
                        const open = openFaqIds.has(item.id)
                        return (
                          <div key={item.id}>
                            <button
                              type="button"
                              onClick={() => toggleFaq(item.id)}
                              aria-expanded={open}
                              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[var(--ink-primary)] transition-colors hover:text-[var(--accent-text)] cursor-pointer"
                            >
                              <span>{item.question[lang]}</span>
                              <ChevronDown
                                size={16}
                                className={`shrink-0 text-[var(--ink-muted)] transition-transform ${
                                  open ? 'rotate-180 text-[var(--accent-text)]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                            {open && (
                              <div className="border-t border-[var(--border-neutral)] bg-[var(--bg-surface)] px-5 py-4">
                                <MarkdownBody content={item.answer[lang]} />
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
