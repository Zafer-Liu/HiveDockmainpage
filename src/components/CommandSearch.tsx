import { useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Brain, Compass, HelpCircle, Plug, Search, X } from 'lucide-react'
import { FAQ_ITEMS, HELP_TOPICS, type Lang } from '../data/helpDocs'
import { SITE_COPY } from '../data/siteContent'
import type { DocSelection } from './HelpDocsCenter'

interface SearchItem {
  id: string
  title: string
  subtitle: string
  group: string
  icon: 'memory' | 'mcp' | 'guide' | 'faq'
  action: () => void
}

export function CommandSearch({
  lang,
  open,
  onClose,
  onNavigateDoc,
  onJumpSection,
}: {
  lang: Lang
  open: boolean
  onClose: () => void
  onNavigateDoc: (sel: DocSelection) => void
  onJumpSection: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const copy = SITE_COPY[lang].command

  useEffect(() => {
    if (!open) return
    setQuery('')
    setSelectedIndex(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(timer)
  }, [open])

  const items = useMemo<SearchItem[]>(() => {
    const docItems: SearchItem[] = HELP_TOPICS.map(topic => ({
      id: `topic-${topic.id}`,
      title: topic.title[lang],
      subtitle: topic.summary[lang],
      group:
        topic.category === 'memory'
          ? lang === 'zh'
            ? '记忆中心帮助'
            : 'Memory Help'
          : lang === 'zh'
            ? 'MCP 连接中心帮助'
            : 'MCP Help',
      icon: topic.category,
      action: () => {
        onNavigateDoc({ kind: 'topic', id: topic.id })
        onClose()
      },
    }))

    const sectionItems: SearchItem[] = [
      {
        id: 'sec-mechanisms',
        title: lang === 'zh' ? '核心原理交互台（Memory · MCP · Skills）' : 'Interactive Mechanism Lab (Memory · MCP · Skills)',
        subtitle: lang === 'zh' ? '交互式查看 L0–L3、MCP 多格式分发与 Skill 哈希同步' : 'Explore L0–L3 pipeline, MCP formats, and Skill diffs',
        group: lang === 'zh' ? '页面导航' : 'Sections',
        icon: 'guide',
        action: () => {
          onJumpSection('mechanisms')
          onClose()
        },
      },
      {
        id: 'sec-quickstart',
        title: lang === 'zh' ? '四步快速上手与默认数据路径' : 'Quick Start & Default Storage Paths',
        subtitle: lang === 'zh' ? 'LLM / Ollama 配置与 Windows / macOS / Linux 数据目录' : 'LLM / Ollama setup and OS data paths',
        group: lang === 'zh' ? '帮助文档' : 'Docs',
        icon: 'guide',
        action: () => {
          onNavigateDoc({ kind: 'quickstart' })
          onClose()
        },
      },
      {
        id: 'sec-install',
        title: lang === 'zh' ? '下载安装包或从源码构建' : 'Download Installers or Build from Source',
        subtitle: 'Windows x64 · macOS Apple Silicon / Intel · Linux',
        group: lang === 'zh' ? '页面导航' : 'Sections',
        icon: 'guide',
        action: () => {
          onJumpSection('install')
          onClose()
        },
      },
    ]

    const faqItems: SearchItem[] = FAQ_ITEMS.map(faq => ({
      id: faq.id,
      title: faq.question[lang],
      subtitle: lang === 'zh' ? '常见问题解答' : 'FAQ answer',
      group: 'FAQ',
      icon: 'faq',
      action: () => {
        onNavigateDoc({ kind: 'faq' })
        onClose()
      },
    }))

    return [...docItems, ...sectionItems, ...faqItems]
  }, [lang, onClose, onJumpSection, onNavigateDoc])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    )
  }, [items, query])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(i => (filtered.length === 0 ? 0 : (i + 1) % filtered.length))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(i => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length))
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault()
        filtered[selectedIndex].action()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [filtered, onClose, open, selectedIndex])

  if (!open) return null

  const renderIcon = (kind: SearchItem['icon']) => {
    if (kind === 'memory') return <Brain size={15} className="text-[var(--accent-text)]" />
    if (kind === 'mcp') return <Plug size={15} className="text-[var(--accent-text)]" />
    if (kind === 'faq') return <HelpCircle size={15} className="text-[var(--accent-text)]" />
    return <Compass size={15} className="text-[var(--accent-text)]" />
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--overlay-backdrop)] px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label={copy.placeholder}
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        style={{ boxShadow: 'var(--shadow-overlay)' }}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search size={17} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.hintEsc}
            className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-sm text-[var(--ink-muted)]">
              <BookOpen size={20} />
              <p>{copy.empty}</p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <span className="shrink-0">{renderIcon(item.icon)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-[var(--ink-muted)]">{item.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                    {item.group}
                  </span>
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-neutral)] bg-[var(--bg-elevated)] px-4 py-2 text-[11px] text-[var(--ink-muted)]">
          <span>{copy.hintNav}</span>
          <span>{copy.hintEsc}</span>
        </div>
      </div>
    </div>
  )
}
