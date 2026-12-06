import type { Lang } from './helpDocs'

export interface AgentClientNode {
  id: string
  name: string
  shortName: string
  captureMode: Record<Lang, string>
  injectionMode: Record<Lang, string>
  mcpFormat: string
  skillsSupported: boolean
  notes: Record<Lang, string>
}

export const AGENT_CLIENTS: readonly AgentClientNode[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    shortName: 'Claude Code',
    captureMode: { zh: 'Hook 实时采集 + 本地转录扫描', en: 'Live Hooks + Local transcript scan' },
    injectionMode: { zh: 'SessionStart (L2+L3) / 每轮指纹门控 + hivedock-memory MCP', en: 'SessionStart (L2+L3) / Fingerprinted turns + hivedock-memory MCP' },
    mcpFormat: 'JSON (official claude mcp CLI)',
    skillsSupported: true,
    notes: { zh: '支持 stdio 实时观测、远程 SSE/HTTP 服务与历史调用导入', en: 'Supports live stdio observation, remote SSE/HTTP servers, and historical call import' },
  },
  {
    id: 'codex-cli',
    name: 'Codex CLI',
    shortName: 'Codex CLI',
    captureMode: { zh: 'Hook 实时采集 + 本地转录扫描', en: 'Live Hooks + Local transcript scan' },
    injectionMode: { zh: 'Hook 自动注入 + hivedock-memory MCP', en: 'Hook auto-injection + hivedock-memory MCP' },
    mcpFormat: 'TOML (official codex mcp CLI)',
    skillsSupported: true,
    notes: { zh: '通过原生 TOML 与官方命令写入，支持真实 Token 统计与 Skill 装备', en: 'Writes native TOML via official CLI; full token analytics and Skill equipping' },
  },
  {
    id: 'deepseek-harness',
    name: 'DeepSeek Harness',
    shortName: 'DeepSeek',
    captureMode: { zh: '桥接插件触发 + zstd 本地转录解压扫描', en: 'Bridge session-end trigger + zstd transcript scan' },
    injectionMode: { zh: 'cordis pre-step 自动注入 + 原生 recall_memory 工具', en: 'cordis pre-step auto-injection + native recall_memory tool' },
    mcpFormat: 'YAML + dsh-vibe-assistant-bridge',
    skillsSupported: true,
    notes: { zh: '官方桥接插件一包提供记忆注入、MCP 观测、Token 实时上报与 Skill 原生工具', en: 'Official bridge bundle adds injection, MCP telemetry, live tokens, and native Skill tools' },
  },
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    shortName: 'Claude Desktop',
    captureMode: { zh: '通过 hivedock-memory MCP 按需读写共享大脑', en: 'Reads shared brain on demand via hivedock-memory MCP' },
    injectionMode: { zh: 'hivedock-memory MCP（recall_memory / get_user_profile）', en: 'hivedock-memory MCP (recall_memory / get_user_profile)' },
    mcpFormat: 'claude_desktop_config.json',
    skillsSupported: false,
    notes: { zh: '支持自定义配置文件路径、stdio 观测与远程 SSE/HTTP MCP 分发', en: 'Supports custom config path, stdio observation, and remote SSE/HTTP distribution' },
  },
  {
    id: 'codex-desktop',
    name: 'Codex Desktop',
    shortName: 'Codex Desktop',
    captureMode: { zh: '本地转录扫描 + SQLite L0 去重沉淀', en: 'Local transcript scan + SQLite L0 dedup' },
    injectionMode: { zh: 'hivedock-memory MCP 共享检索', en: 'Shared recall via hivedock-memory MCP' },
    mcpFormat: 'TOML config',
    skillsSupported: true,
    notes: { zh: '与 Codex CLI 独立检测状态，配置漂移一目了然', en: 'Tracked independently from Codex CLI with per-target drift detection' },
  },
  {
    id: 'kimi',
    name: 'Kimi',
    shortName: 'Kimi',
    captureMode: { zh: '本地转录扫描回填（无需 Hook 入口）', en: 'Local transcript scan backfill (no hook required)' },
    injectionMode: { zh: 'hivedock-memory MCP 按需语义召回', en: 'On-demand semantic recall via hivedock-memory MCP' },
    mcpFormat: 'Native JSON',
    skillsSupported: true,
    notes: { zh: '自动识别本机转录目录，支持一键装备共享 Skill 与 MCP 目录', en: 'Auto-discovers local transcripts; one-click Skill and MCP catalog sync' },
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    shortName: 'Copilot',
    captureMode: { zh: '本地转录扫描 + Token 用量聚合', en: 'Local transcript scan + real token aggregation' },
    injectionMode: { zh: '共享记忆检索与统一 Skill 库分发', en: 'Shared memory recall and Skill library distribution' },
    mcpFormat: 'Native JSON',
    skillsSupported: true,
    notes: { zh: '跨设备可自定义数据源目录，统一纳入 Token 计费口径看板', en: 'Per-device source directory override and unified provider-aligned token analytics' },
  },
  {
    id: 'qoder',
    name: 'Qoder',
    shortName: 'Qoder',
    captureMode: { zh: 'Hook 实时采集 + 本地转录扫描', en: 'Live Hooks + Local transcript scan' },
    injectionMode: { zh: 'Hook 自动注入 + hivedock-memory MCP', en: 'Hook auto-injection + hivedock-memory MCP' },
    mcpFormat: 'Native JSON',
    skillsSupported: true,
    notes: { zh: '完整支持记忆采集/注入双通道、Skill 同步与 MCP 一键分发', en: 'Full dual-channel capture/injection, Skill sync, and one-click MCP deployment' },
  },
  {
    id: 'workbuddy',
    name: 'WorkBuddy',
    shortName: 'WorkBuddy',
    captureMode: { zh: 'Hook 采集 / 标准遥测端点（不污染 Claude 配置）', en: 'Hook / Standard telemetry endpoint (isolated from Claude config)' },
    injectionMode: { zh: 'Hook 自动注入 + hivedock-memory MCP', en: 'Hook auto-injection + hivedock-memory MCP' },
    mcpFormat: 'Native JSON',
    skillsSupported: true,
    notes: { zh: '独立隔离配置路径，杜绝与 Claude Code 重复采集', en: 'Isolated configuration boundaries to prevent double capture with Claude Code' },
  },
  {
    id: 'minimax-zcode',
    name: 'MiniMax Code & ZCode',
    shortName: 'MiniMax / ZCode',
    captureMode: { zh: '本地转录扫描自动回填', en: 'Automatic local transcript scan backfill' },
    injectionMode: { zh: 'hivedock-memory MCP 按需召回', en: 'On-demand recall via hivedock-memory MCP' },
    mcpFormat: 'Native JSON',
    skillsSupported: true,
    notes: { zh: '统一纳入 HiveDock 共享记忆、Skill 装备与 MCP 中心分发体系', en: 'Integrated into HiveDock shared memory, Skill loadouts, and MCP distribution' },
  },
]

export interface MemoryLayerItem {
  level: 'L0' | 'L1' | 'L2' | 'L3'
  name: Record<Lang, string>
  trigger: Record<Lang, string>
  injectionRule: Record<Lang, string>
  description: Record<Lang, string>
  sampleTitle: Record<Lang, string>
  samplePayload: Record<Lang, string>
}

export const MEMORY_LAYERS: readonly MemoryLayerItem[] = [
  {
    level: 'L0',
    name: { zh: '原始事件账本', en: 'Raw Event Ledger' },
    trigger: { zh: 'Hook 采集 / 本地转录扫描', en: 'Hook capture / Local transcript scan' },
    injectionRule: { zh: '仅作本地 SQLite 审计源，绝不整段注入', en: 'Local SQLite audit source only — never injected whole' },
    description: {
      zh: '每一次对话先无损落盘本机 SQLite 账本，再异步交由模型整理。离线或未配置 LLM 时也绝不丢失记录，重复采集自动去重。',
      en: 'Every finished conversation lands in your local SQLite ledger before async extraction runs. Nothing is lost offline or before an LLM is configured, and duplicates are merged automatically.',
    },
    sampleTitle: { zh: '示例 L0 账本条目（演示数据）', en: 'Illustrative L0 Ledger Record (Demo)' },
    samplePayload: {
      zh: `{
  "source": "claude-code",
  "session_id": "sess_2026_1206_a4f2",
  "captured_via": "Stop hook",
  "messages": 24,
  "status": "queued_for_l1",
  "stored_at": "%APPDATA%/hivedock/telemetry.sqlite3"
}`,
      en: `{
  "source": "claude-code",
  "session_id": "sess_2026_1206_a4f2",
  "captured_via": "Stop hook",
  "messages": 24,
  "status": "queued_for_l1",
  "stored_at": "%APPDATA%/hivedock/telemetry.sqlite3"
}`,
    },
  },
  {
    level: 'L1',
    name: { zh: '可检索原子记忆', en: 'Retrievable Atomic Memories' },
    trigger: { zh: '会话结束自动提炼 1–3 条事实 / 决策 / 偏好', en: '1–3 facts, decisions, or preferences extracted per session' },
    injectionRule: { zh: '通过 hivedock-memory MCP 按需语义 + 关键词混合召回', en: 'Hybrid semantic + keyword recall on demand via hivedock-memory MCP' },
    description: {
      zh: '每条 L1 记忆附带重要度评分、支撑会话数与来源 Agent 证据，可在「记忆蜂巢」按领域拓扑探索，并支持本地 BGE 语义清洗与可回滚检查点。',
      en: 'Each L1 record carries an importance score, supporting session count, and agent provenance. Explore topic clusters in Memory Hive and deduplicate using local BGE embeddings with rollback checkpoints.',
    },
    sampleTitle: { zh: '示例 L1 召回结果（演示数据）', en: 'Illustrative L1 Recall Result (Demo)' },
    samplePayload: {
      zh: `[decision · score 0.94 · sources: Claude Code, Codex]
"后端 IPC 命令统一返回 Result<T, String>，前端经由 api/*.ts 封装调用，禁止页面直接散落 invoke。"

[constraint · score 0.89 · pinned]
"所有 MCP API Key 仅保存于本地中央目录数据库，绝不写入任何客户端配置文件。"`,
      en: `[decision · score 0.94 · sources: Claude Code, Codex]
"All Tauri IPC commands return Result<T, String> and go through frontend/src/api/*.ts wrappers instead of scattered page invokes."

[constraint · score 0.89 · pinned]
"All MCP API keys stay inside the local central catalog SQLite database and never leak into client config files."`,
    },
  },
  {
    level: 'L2',
    name: { zh: '近 30 天工作记忆', en: '30-Day Working Memory' },
    trigger: { zh: '近期 L1 证据 map-reduce 巩固（默认每 7 天定时重算）', en: 'Map-reduce consolidation of recent L1 evidence (default 7-day schedule)' },
    injectionRule: { zh: 'SessionStart 会话开局一次注入完整正文', en: 'Injected once at SessionStart across every connected agent' },
    description: {
      zh: '聚焦你当前正在推进的项目、活跃重构与临时约束。无需每次开新会话都重复交代上下文，也支持手写置顶「自定义记忆」。',
      en: 'Captures active projects, ongoing refactors, and current constraints. Every new session starts with full context without pasting history, plus hand-written custom entries that auto-cleaning never touches.',
    },
    sampleTitle: { zh: '示例 L2 工作记忆（演示数据）', en: 'Illustrative L2 Working Memory (Demo)' },
    samplePayload: {
      zh: `## 近期工作重点（近 30 天）
- 正在推进 HiveDock v1.3.1 品牌迁移与独立介绍主页建设。
- 云保险库已支持 WebDAV、S3 与百度网盘的 L1 按设备镜像同步。
- 本机开发环境使用 Rust stable + Node 20，前端测试端口避让 1420。`,
      en: `## Active Focus (Last 30 Days)
- Shipping HiveDock v1.3.1 rebrand and standalone product homepage + docs hub.
- Cloud Memory Vault now mirrors L1 records per device across WebDAV, S3, and Baidu Netdisk.
- Local dev environment runs Rust stable + Node 20; dev server reserves port 1420.`,
    },
  },
  {
    level: 'L3',
    name: { zh: '长期稳定画像', en: 'Long-Term Profile' },
    trigger: { zh: '基于 L2 起草，经「人工发布闸门」确认后生效（默认 30 天重算）', en: 'Drafted from L2 behind a human publish gate (default 30-day schedule)' },
    injectionRule: { zh: 'UserPromptSubmit 按内容指纹门控注入（未变化轮次零成本）', en: 'Fingerprint-gated per prompt via UserPromptSubmit (zero cost when unchanged)' },
    description: {
      zh: '沉淀你跨项目的工程品味、代码规范与沟通习惯。人工审核发布闸门防止模型幻觉污染长期偏好；指纹门控保证同一会话未变更时不重复消耗 Token。',
      en: 'Distills durable engineering standards, coding conventions, and communication preferences. Human review prevents model drift from polluting your profile, while content-fingerprint gating eliminates redundant token overhead.',
    },
    sampleTitle: { zh: '示例 L3 长期画像（演示数据）', en: 'Illustrative L3 Long-Term Profile (Demo)' },
    samplePayload: {
      zh: `## 长期工程偏好（已发布 · 指纹 sha256:9c4e…2a18）
- 架构原则：本地优先、数据不离机、变更前先读代码再动手。
- 代码风格：严格 TypeScript，拒绝静默吞错与隐式类型转换。
- 语言习惯：技术讨论使用简洁中文，代码标识符与提交信息用英文。`,
      en: `## Durable Engineering Profile (Published · sha256:9c4e…2a18)
- Architecture: local-first, privacy by default, inspect existing code before editing.
- Code discipline: strict TypeScript, explicit error boundaries, zero silent fallbacks.
- Communication: concise technical explanations with direct file references.`,
    },
  },
]

export interface SkillDiffEntry {
  name: string
  hash: string
  status: 'added' | 'updated' | 'conflict'
  agents: { name: string; state: 'synced' | 'drifted' | 'missing' }[]
  summary: Record<Lang, string>
}

export const SKILL_DIFF_SAMPLES: readonly SkillDiffEntry[] = [
  {
    name: 'release-checklist/SKILL.md',
    hash: 'a8f19c2',
    status: 'added',
    agents: [
      { name: 'Claude Code', state: 'synced' },
      { name: 'Codex CLI', state: 'missing' },
      { name: 'DeepSeek', state: 'missing' },
      { name: 'Kimi', state: 'missing' },
    ],
    summary: {
      zh: '新扫描入库，将在装备时一键写入 3 个未安装客户端目录。',
      en: 'Newly scanned into library; will deploy to 3 missing clients on Publish + Equip.',
    },
  },
  {
    name: 'rust-ipc-conventions/SKILL.md',
    hash: '4d20e7b',
    status: 'updated',
    agents: [
      { name: 'Claude Code', state: 'synced' },
      { name: 'Codex CLI', state: 'drifted' },
      { name: 'Qoder', state: 'synced' },
      { name: 'WorkBuddy', state: 'drifted' },
    ],
    summary: {
      zh: '共享库已发布新修订，检测到 Codex CLI 与 WorkBuddy 存在旧版本漂移。',
      en: 'New shared revision published; detected version drift in Codex CLI and WorkBuddy.',
    },
  },
  {
    name: 'sql-migration-guard/SKILL.md',
    hash: 'f03b91a',
    status: 'conflict',
    agents: [
      { name: 'Claude Code', state: 'drifted' },
      { name: 'Codex CLI', state: 'synced' },
      { name: 'DeepSeek', state: 'synced' },
      { name: 'Kimi', state: 'synced' },
    ],
    summary: {
      zh: 'Claude Code 本地有独立改动：可显式选择「采纳本地为共享新版」或「用共享版覆盖」。',
      en: 'Local edit found in Claude Code: explicitly choose "Adopt Local" or "Overwrite with Shared".',
    },
  },
]

export interface StoragePathRow {
  item: Record<Lang, string>
  windows: string
  unix: string
}

export const DATA_STORAGE_PATHS: readonly StoragePathRow[] = [
  {
    item: { zh: '记忆与遥测数据库（含 MCP 中央目录）', en: 'Memory & Telemetry SQLite DB (incl. MCP Catalog)' },
    windows: '%APPDATA%\\hivedock\\telemetry.sqlite3',
    unix: 'macOS: ~/Library/Application Support/hivedock/ · Linux: ~/.config/hivedock/',
  },
  {
    item: { zh: 'LLM 提供商配置（Key 经 AES-256-GCM 机器绑定加密）', en: 'LLM Providers (AES-256-GCM machine-bound keys)' },
    windows: '%APPDATA%\\hivedock\\llm_config.json',
    unix: 'macOS: ~/Library/Application Support/hivedock/ · Linux: ~/.local/share/hivedock/',
  },
  {
    item: { zh: 'Agent 数据源目录覆盖', en: 'Per-Device Agent Source Path Overrides' },
    windows: '%APPDATA%\\hivedock\\agent_source_paths.json',
    unix: 'macOS: ~/Library/Application Support/hivedock/ · Linux: ~/.config/hivedock/',
  },
  {
    item: { zh: 'Claude Desktop MCP 配置', en: 'Claude Desktop MCP Config' },
    windows: '%APPDATA%\\Claude\\claude_desktop_config.json',
    unix: '~/Library/Application Support/Claude/claude_desktop_config.json',
  },
]

export const QUICK_START_STEPS: readonly {
  step: number
  title: Record<Lang, string>
  detail: Record<Lang, string>
}[] = [
  {
    step: 1,
    title: { zh: '安装并打开 HiveDock', en: 'Install and launch HiveDock' },
    detail: {
      zh: '下载对应系统安装包，首次启动可浏览记忆、Skill 与 MCP 三大核心模块介绍（默认首页为记忆中心），无需导入或托管任何客户端进程。',
      en: 'Download the native installer for Windows, macOS, or Linux. First launch introduces Memory, Skills, and MCP (Memory Center is home) with zero process management.',
    },
  },
  {
    step: 2,
    title: { zh: '配置记忆模型并启用采集与注入', en: 'Connect a memory model & enable channels' },
    detail: {
      zh: '在「设置 → 记忆提取」添加 DeepSeek、OpenAI、88API、本地 Ollama 或任意 OpenAI 兼容接口并测试通过；随后在「记忆注入」为已用客户端一键开启 Hook 与 hivedock-memory MCP。',
      en: 'Add DeepSeek, OpenAI, 88API, local Ollama, or any OpenAI-compatible API under Settings → Memory Extraction, then enable Hooks and hivedock-memory MCP in Memory Injection.',
    },
  },
  {
    step: 3,
    title: { zh: '汇入并装备共享 Skill 库', en: 'Scan and equip your shared Skill library' },
    detail: {
      zh: '在「技能库」扫描各客户端现有的 SKILL.md，预览哈希差异后一键「发布 + 装备」到全部 Agent，或从官方 OpenAI / Anthropic 技能市场安全安装精选技能。',
      en: 'Scan existing SKILL.md files from your agents, inspect content-hash diffs, and Publish + Equip in one step — or install audited skills from the official OpenAI / Anthropic marketplace.',
    },
  },
  {
    step: 4,
    title: { zh: '统一纳管 MCP 并开启本机观测', en: 'Unify MCP configs & enable local observation' },
    detail: {
      zh: '在「MCP 连接中心」点击「从客户端导入」收编现有服务，一键分发到其他客户端，按需开启 stdio 实时观测，让密钥留在中央目录、调用与错误全本地可见。',
      en: 'Import existing servers from your clients into one catalog, fan out native configs to every host, and enable live stdio observation so secrets stay centralized and telemetry never leaves disk.',
    },
  },
]

export const SITE_COPY = {
  zh: {
    brandCaption: '共享大脑与装备扩展坞',
    nav: {
      overview: '概览',
      mechanisms: '核心原理',
      ecosystem: '完整生态',
      docs: '帮助文档',
      install: '安装下载',
      search: '搜索文档',
    },
    hero: {
      title: '为电脑上的每个 AI 编程 Agent，装上同一份大脑与装备坞',
      subtitle:
        '基于 Tauri 2 + React 19 + Rust 的本地优先桌面应用。只需配置一次，即可让 Claude Code、Codex、DeepSeek、Kimi、Copilot 等 10+ 客户端共享同一份分层记忆、Skill 库与 MCP 服务——Prompt 与工具内容绝不离机。',
      downloadCta: '下载 HiveDock v1.3.1',
      docsCta: '阅读帮助文档（15 篇）',
      githubCta: 'GitHub 仓库',
      trustLocal: '100% 本地优先 · 数据存本机 SQLite',
      trustLicense: 'Apache 2.0 开源 · Windows / macOS / Linux',
      trustZeroProcess: '纯配置与 Hook 集成 · 不托管客户端进程',
      topologyHint: '点击任意客户端节点，查看 HiveDock 对应的采集、注入与原生配置通道',
      topologyHubSub: 'L0–L3 记忆 · Skill · MCP 中枢',
    },
    mechanisms: {
      title: '三大核心系统，终结多 Agent 失忆与重复配置',
      subtitle: '不靠口号，直接交互体验 HiveDock 如何在本机完成记忆流转、MCP 跨格式分发与 Skill 版本同步。',
      tabs: {
        memory: '记忆中心（L0 → L3）',
        mcp: 'MCP 连接中枢',
        skills: '共享 Skill 装备库',
      },
      viewModeInteractive: '交互原理台',
      viewModeAnimation: '原理动图演示',
      memoryIntro: '分层结构把上下文预算控制在最小体积，同时保留追溯至原始会话的完整审计链。点击任意层级查看结构与注入边界：',
      mcpIntro: '一处定义 MCP 服务，HiveDock 自动写出各客户端原生配置格式。切换目标客户端与「实时观测」开关，观察密钥与中继命令如何分离：',
      mcpObsToggle: '开启 stdio 实时观测（密钥留在中央目录）',
      mcpObsOnBadge: '已启用透明中继 · 客户端不含密钥',
      mcpObsOffBadge: '直连写入模式 · 仅本机配置',
      mcpSecretNote: '开启观测后，所有环境变量与请求头均留在本地 telemetry.sqlite3，中继进程启动时仅在内存中读取，不落盘、不写日志。',
      mcpDirectNote: '未开启观测时，HiveDock 直接生成对应客户端原生配置格式（Claude/Codex CLI 走官方 mcp 命令）。',
      skillsIntro: '按内容哈希扫描每个 Agent 的 SKILL.md 汇入共享库。同步前显式预览新增、更新与冲突，绝不静默覆盖你的本地修改：',
      skillAdded: '新增',
      skillUpdated: '更新',
      skillConflict: '冲突',
      skillSynced: '已同步',
      skillDrifted: '版本漂移',
      skillMissing: '未装备',
      skillMarketplaceNote: '内置精选技能市场直连 OpenAI 与 Anthropic 官方仓库——下载体量受限、逐条校验相对路径，且绝不自动执行下载脚本。',
    },
    ecosystem: {
      title: '围绕核心构建的本地开发者生态',
      subtitle: '主次分明：记忆、Skill 与 MCP 始终居于核心，其余能力按需服务你的多 Agent 日常工作流。',
      tokenTitle: '真实 Token 用量与注入看板',
      tokenDesc: '直接解析 11+ Agent 的本地转录文件，输入 / 输出 / 缓存用量与供应商计费口径对齐；同时统计各来源会话注入次数、内容指纹门控命中率与估算成本。',
      vaultTitle: '云保险库 · AES-256-GCM 端到端加密同步',
      vaultDesc: '可选跨设备同步已发布 L2/L3、自定义记忆、用量统计与按设备只读镜像的 L1 记忆。密钥由同步密码本地派生且不落盘，支持自建服务端、WebDAV、S3 与百度网盘。',
      dshTitle: 'DeepSeek Harness 官方桥接插件',
      dshDesc: '通过 dsh-vibe-assistant-bridge 让 DeepSeek Harness 成为一等公民：一包提供会话开局 L2/L3 注入、MCP 观测、实时 Token 上报、结束采集触发以及原生 recall_memory / Skill 工具。',
      toolboxTitle: '内置本地系统工具箱',
      toolboxDesc: '快速排查本机开发障碍，无需反复切出命令行与注册表：',
      toolPort: '端口管理：查看所有监听端口、PID 与进程名，一键终止占用进程。',
      toolNet: '网络管理：逐网卡实时流量曲线、直连/代理双链路公网 IP 与带宽测速。',
      toolEnv: '环境变量：用户/系统双作用域，PATH 分行可视化编辑并广播生效，关键系统变量防误删。',
    },
    docs: {
      title: '帮助说明与完整文档中心',
      subtitle: '原应用内「记忆中心」与「MCP 连接中心」的全部 15 篇机制性帮助说明已完整迁移至此，连同快速上手、数据路径与 FAQ 供随时查阅。',
      searchPlaceholder: '筛选全部 15 篇帮助文档与 FAQ（如：Hook、密钥、观测、漂移、L3）…',
      groupMemory: '记忆中心帮助（6 篇）',
      groupMcp: 'MCP 连接中心帮助（9 篇）',
      groupGuide: '上手、路径与 FAQ',
      quickStartNav: '快速上手与数据路径',
      faqNav: '常见问题（FAQ）',
      modeSingle: '单篇专注阅读',
      modeAll: '整组展开浏览',
      copyLink: '复制本篇链接',
      copied: '已复制链接',
      prevTopic: '上一篇',
      nextTopic: '下一篇',
      noResults: '没有匹配的文档主题，试试搜索 “Hook”、“Key”、“L3” 或 “观测”。',
      quickStartHeading: '四步快速上手',
      llmHeading: 'LLM 与本地 Ollama 模型配置',
      llmDesc: '手动记忆、Skill 与 MCP 可独立使用；开启自动提取与整理时，在「设置 → 记忆提取」配置任意 OpenAI 兼容端点（内置 88API、DeepSeek、OpenAI 预设）或一键接入本机 Ollama 模型。所有 API Key 落盘前经 AES-256-GCM 机器绑定加密。',
      pathsHeading: '默认数据存储路径',
      pathsNote: '上表为新安装默认路径；从旧版升级仍兼容读取既有 agent-manager 目录。设置页亦支持导出/导入配置备份。',
      faqMemoryTitle: '记忆中心常见问题',
      faqInstallTitle: '安装与运行常见问题',
      tableColItem: '数据项',
      tableColWin: 'Windows',
      tableColUnix: 'macOS / Linux',
    },
    install: {
      title: '下载 HiveDock，或从源码构建',
      subtitle: '原生命名包开箱即用，Windows / macOS / Linux 三端同等优先级支持。',
      downloadBtn: '前往 GitHub Releases 下载',
      sourceTitle: '从源码构建（Node.js ≥ 18 · Rust stable · Tauri 2）',
      copyCmd: '复制命令',
      copiedCmd: '已复制',
      sponsorTitle: '感谢赞助商 88API',
      sponsorDesc: '88API 提供一站式多模型 API（文本、图片、语音、视频），已在 HiveDock 内置预设入口，填入 Key 即可直接切换使用。',
      sponsorCta: '了解 88API',
    },
    footer: {
      tagline: '为你电脑上的每一个 AI 编程 Agent，装上同一份大脑与装备库。',
      license: '基于 Apache 2.0 协议开源',
      madeBy: '由 @ZaferLiu 维护',
    },
    command: {
      placeholder: '搜索 15 篇帮助说明、架构模块、FAQ 或快速跳转…',
      empty: '没有找到匹配项',
      hintEsc: 'ESC 关闭',
      hintNav: '回车跳转',
    },
  },
  en: {
    brandCaption: 'Shared Brain & Agent Loadout',
    nav: {
      overview: 'Overview',
      mechanisms: 'How It Works',
      ecosystem: 'Ecosystem',
      docs: 'Help Docs',
      install: 'Install',
      search: 'Search docs',
    },
    hero: {
      title: 'One shared brain & loadout for all your AI coding agents',
      subtitle:
        'A local-first desktop dock built with Tauri 2, React 19, and Rust. Configure once so Claude Code, Codex, DeepSeek, Kimi, Copilot, and 10+ clients share the same layered memory, Skill library, and MCP hub — prompts and tool outputs never leave your machine.',
      downloadCta: 'Download HiveDock v1.3.1',
      docsCta: 'Read Help Docs (15 Guides)',
      githubCta: 'GitHub Repo',
      trustLocal: '100% Local-first · Local SQLite ledger',
      trustLicense: 'Apache 2.0 Open Source · Windows / macOS / Linux',
      trustZeroProcess: 'Config & Hook native · Zero process takeover',
      topologyHint: 'Select any client node to inspect its capture, injection, and native config transport',
      topologyHubSub: 'L0–L3 Memory · Skills · MCP Hub',
    },
    mechanisms: {
      title: 'Three core systems that end multi-agent amnesia and config drift',
      subtitle: 'Inspect the live architecture: trace memory layers, preview native MCP translation, and review content-hash Skill sync.',
      tabs: {
        memory: 'Memory Center (L0 → L3)',
        mcp: 'Unified MCP Hub',
        skills: 'Shared Skill Library',
      },
      viewModeInteractive: 'Interactive Lab',
      viewModeAnimation: 'Walkthrough GIF',
      memoryIntro: 'Four distilled layers keep context budgets lean while preserving a full audit trail back to raw conversations. Click any layer to inspect:',
      mcpIntro: 'Define each MCP server once and let HiveDock write every host’s native config format. Toggle clients and live stdio observation to see how credentials stay isolated:',
      mcpObsToggle: 'Enable live stdio observation (keep keys in central DB)',
      mcpObsOnBadge: 'Transparent relay active · Zero keys in client config',
      mcpObsOffBadge: 'Direct write mode · Local native config',
      mcpSecretNote: 'With observation enabled, all env vars and headers stay in local telemetry.sqlite3; the relay loads them in memory at startup and never writes them to disk or logs.',
      mcpDirectNote: 'Without observation, HiveDock writes each client’s native config format directly (using official mcp commands for Claude/Codex CLI).',
      skillsIntro: 'Every agent’s SKILL.md files scan into a single content-hashed library. Preview exact adds, updates, and conflicts before touching disk:',
      skillAdded: 'Added',
      skillUpdated: 'Updated',
      skillConflict: 'Conflict',
      skillSynced: 'Synced',
      skillDrifted: 'Drifted',
      skillMissing: 'Not equipped',
      skillMarketplaceNote: 'Curated Marketplace connects directly to official OpenAI and Anthropic repositories with bounded downloads, strict path validation, and zero script execution.',
    },
    ecosystem: {
      title: 'Supporting tools built around the core',
      subtitle: 'Memory, Skills, and MCP always lead; utilities stay focused and out of the way until you need them.',
      tokenTitle: 'Real Token Analytics & Injection Telemetry',
      tokenDesc: 'Parses real input, output, and cache tokens from local transcripts across 11+ agents aligned with provider billing, alongside per-source injection counts and fingerprint-gate hit rates.',
      vaultTitle: 'Cloud Memory Vault · AES-256-GCM E2E Sync',
      vaultDesc: 'Optionally sync published L2/L3 profiles, custom memories, usage stats, and per-device read-only L1 mirrors. Keys derive locally from your sync password and never touch disk. Works with self-hosted servers, WebDAV, S3, and Baidu Netdisk.',
      dshTitle: 'DeepSeek Harness Official Bridge Plugin',
      dshDesc: 'dsh-vibe-assistant-bridge makes DeepSeek Harness a first-class citizen: one bundle delivering session-start L2/L3 injection, MCP call telemetry, live token reporting, session-end triggers, and native recall/Skill tools.',
      toolboxTitle: 'Local Developer Toolbox',
      toolboxDesc: 'Everyday machine diagnostics right beside your agent setup:',
      toolPort: 'Port Manager: inspect every listening port, PID, and process name, and free blocked ports in one click.',
      toolNet: 'Network Manager: per-interface live throughput charts, direct vs proxy public IP, and dual-path speed tests.',
      toolEnv: 'Env Variables: user and system scopes with line-by-line PATH editing, WM_SETTINGCHANGE broadcast, and critical-key guardrails.',
    },
    docs: {
      title: 'Help & Technical Documentation',
      subtitle: 'All 15 technical help guides previously inside the HiveDock desktop app (Memory Center & MCP Connection Center) now live here alongside Quick Start, Data Paths, and FAQ.',
      searchPlaceholder: 'Filter all 15 help guides & FAQ (e.g., Hook, Key, Relay, Drift, L3)…',
      groupMemory: 'Memory Center Guides (6)',
      groupMcp: 'MCP Connection Guides (9)',
      groupGuide: 'Setup, Paths & FAQ',
      quickStartNav: 'Quick Start & Storage Paths',
      faqNav: 'Frequently Asked Questions',
      modeSingle: 'Focused Article',
      modeAll: 'Expand Group',
      copyLink: 'Copy link',
      copied: 'Link copied',
      prevTopic: 'Previous',
      nextTopic: 'Next',
      noResults: 'No matching help topics. Try searching for "Hook", "Key", "L3", or "relay".',
      quickStartHeading: 'Quick Start in Four Steps',
      llmHeading: 'LLM & Local Ollama Configuration',
      llmDesc: 'Manual memory, Skills, and MCP work standalone. For automatic extraction and consolidation, configure any OpenAI-compatible provider (built-in 88API, DeepSeek, OpenAI presets) or connect local Ollama models under Settings → Memory Extraction. API keys are encrypted at rest with machine-bound AES-256-GCM.',
      pathsHeading: 'Default Data Storage Paths',
      pathsNote: 'Paths above apply to fresh installs; upgraded installs continue reading existing agent-manager directories seamlessly. Full backup export/import is built into Settings.',
      faqMemoryTitle: 'Memory Center FAQ',
      faqInstallTitle: 'Install & Runtime FAQ',
      tableColItem: 'Data',
      tableColWin: 'Windows',
      tableColUnix: 'macOS / Linux',
    },
    install: {
      title: 'Download HiveDock or build from source',
      subtitle: 'Native Tauri 2 binaries shipped with equal priority across Windows, macOS, and Linux.',
      downloadBtn: 'Download from GitHub Releases',
      sourceTitle: 'Build from source (Node.js ≥ 18 · Rust stable · Tauri 2)',
      copyCmd: 'Copy commands',
      copiedCmd: 'Copied',
      sponsorTitle: 'Sponsored by 88API',
      sponsorDesc: '88API offers a unified multi-model API for text, image, voice, and video, pre-configured as a built-in provider preset inside HiveDock.',
      sponsorCta: 'Explore 88API',
    },
    footer: {
      tagline: 'One shared brain and loadout for every AI coding agent on your machine.',
      license: 'Open source under Apache 2.0',
      madeBy: 'Maintained by @ZaferLiu',
    },
    command: {
      placeholder: 'Jump to any of the 15 Help docs, architecture labs, or FAQ…',
      empty: 'No matching items',
      hintEsc: 'ESC close',
      hintNav: 'Enter to open',
    },
  },
} as const
