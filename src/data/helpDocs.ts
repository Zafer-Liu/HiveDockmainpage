export type Lang = 'zh' | 'en'

export type HelpCategory = 'memory' | 'mcp'

export interface HelpTopic {
  id: string
  category: HelpCategory
  title: Record<Lang, string>
  summary: Record<Lang, string>
  body: Record<Lang, string>
  keywords: string[]
}

/**
 * All 15 Help Documentation topics migrated from HiveDock's in-app Help pages
 * (6 Memory Center guides + 9 MCP Connection Center guides), updated for HiveDock v1.3.1.
 */
export const HELP_TOPICS: readonly HelpTopic[] = [
  // ── Memory Center (6 topics) ───────────────────────────────────────────
  {
    id: 'memory-layers',
    category: 'memory',
    title: {
      zh: '记忆分层（L0 – L3）',
      en: 'Memory layers (L0 – L3)',
    },
    summary: {
      zh: '从原始会话到长期画像的四层演进，以及 L2/L3 定时重算与注入机制。',
      en: 'How conversations distill from L0 to L3, plus scheduled refresh and injection behavior.',
    },
    keywords: ['L0', 'L1', 'L2', 'L3', '分层', 'layers', 'working memory', 'profile', '定时重算'],
    body: {
      zh: `记忆按层保存，越往上越精炼；注入客户端的是整理后的结果，而不是原始对话。

| 层 | 名称 | 内容 | 怎么产生的 |
| --- | --- | --- | --- |
| L0 | 原始会话 | 客户端的完整对话记录 | 本地转录扫描或 Hook 采集 |
| L1 | 可检索记忆 | 从会话提炼的摘要，可检索、可编辑 | 由 L0 提炼，也可手动添加 |
| L2 | 工作记忆 | 近 30 天的关注点与进展 | 由 L1 巩固，生成即发布 |
| L3 | 长期画像 | 跨会话的稳定偏好与背景 | 由 L2 起草，确认发布后生效 |

L2 与 L3 可以按间隔自动重建，默认 7 天与 30 天，在「设置 → 记忆与语义检索 → 记忆定时重算」中调整。每轮提问注入的是已发布的 L3；会话启动时还会一并注入 L2 正文。`,
      en: `Memory is kept in layers, each more distilled than the one below. Clients receive the organized result, never the raw conversation.

| Layer | Name | Content | Produced by |
| --- | --- | --- | --- |
| L0 | Raw conversations | Complete client transcripts | Local transcript scan or hook capture |
| L1 | Searchable memory | Summaries distilled from conversations; searchable and editable | Extracted from L0, or added manually |
| L2 | Working memory | Focus areas and progress over the last 30 days | Consolidated from L1; published as soon as it is generated |
| L3 | Long-term profile | Stable preferences and background across sessions | Drafted from L2; effective once published |

L2 and L3 can rebuild on an interval, 7 and 30 days by default; adjust this under **Settings → Memory & Semantic Search → Scheduled memory refresh**. Each prompt receives the published L3, and session start also injects the L2 body.`,
    },
  },
  {
    id: 'memory-capture',
    category: 'memory',
    title: {
      zh: '采集方式与 Hook 职责',
      en: 'How capture works',
    },
    summary: {
      zh: 'PostToolUse、Stop、UserPromptSubmit 与 SessionStart 四个 Hook 的触发时机与职责。',
      en: 'When PostToolUse, Stop, UserPromptSubmit, and SessionStart hooks fire and what each writes.',
    },
    keywords: ['hook', 'PostToolUse', 'Stop', 'UserPromptSubmit', 'SessionStart', '采集', 'capture'],
    body: {
      zh: `Hook 写入客户端的用户级配置，安装时一并写入、卸载时一并移除。各 Hook 的职责：

| Hook | 触发时机 | 作用 |
| --- | --- | --- |
| \`PostToolUse\` | 每次工具调用之后 | 采集会话 |
| \`Stop\` | 每轮回复结束 | 采集会话 |
| \`UserPromptSubmit\` | 每次提交提问 | 采集会话，并按会话与内容指纹决定是否更新 L3 |
| \`SessionStart\` | 会话启动 | 注入 L3 与 L2 正文 |

采集结果先写入 L0，再提炼成 L1。没有 Hook 入口的客户端改用本地转录扫描，见「没有 Hook 入口的客户端」。`,
      en: `Hooks are written to the client user-level config: installing writes all of them, uninstalling removes all of them. Each hook has one job:

| Hook | Fires | Purpose |
| --- | --- | --- |
| \`PostToolUse\` | After each tool call | Capture the conversation |
| \`Stop\` | End of each reply | Capture the conversation |
| \`UserPromptSubmit\` | On each prompt | Capture the conversation; update L3 only when the session and content fingerprint call for it |
| \`SessionStart\` | Session start | Inject the L3 and L2 bodies |

Capture lands in L0 first and is distilled into L1. Clients without hook support use a local transcript scan instead; see **Clients without hooks**.`,
    },
  },
  {
    id: 'memory-injection',
    category: 'memory',
    title: {
      zh: '自动注入机制',
      en: 'Automatic injection',
    },
    summary: {
      zh: '会话启动注入 L2/L3，每轮提问指纹门控去重，应用未运行时静默跳过。',
      en: 'Session-start L2/L3 injection, per-prompt fingerprint gating, and silent skip when offline.',
    },
    keywords: ['injection', '注入', '/memory/context', 'fingerprint', '指纹', 'SessionStart'],
    body: {
      zh: `Hook 主动拉取本机的 \`/memory/context\`，把已整理的记忆写回客户端上下文：

- **会话启动**：\`SessionStart\` 写入 L3 长期画像与 L2 近 30 天工作记忆的完整正文。
- **每轮提问**：\`UserPromptSubmit\` 按会话与内容指纹判断是否需要更新 L3，避免重复注入。
- **应用未运行**：Hook 静默跳过，不影响客户端会话。

注入与采集共用同一份 Hook，卸载请到「记忆采集」页统一操作。`,
      en: `The hook pulls the local \`/memory/context\` endpoint and writes organized memory back into the client context:

- **Session start**: \`SessionStart\` writes the full L3 long-term profile and the L2 working memory for the last 30 days.
- **Each prompt**: \`UserPromptSubmit\` decides from the session and content fingerprint whether L3 needs an update, so nothing is injected twice.
- **App not running**: the hook skips quietly and never affects the session.

Injection and capture share one hook; uninstall both from the **Capture** page.`,
    },
  },
  {
    id: 'memory-no-hook',
    category: 'memory',
    title: {
      zh: '没有 Hook 入口的客户端',
      en: 'Clients without hooks',
    },
    summary: {
      zh: 'MiniMax Code、Kimi 的本地转录扫描回填，以及 DeepSeek Harness 的桥接插件注入。',
      en: 'Local transcript scanning for MiniMax Code and Kimi, and bridge plugin injection for DeepSeek Harness.',
    },
    keywords: ['MiniMax', 'Kimi', 'DeepSeek Harness', 'cordis', 'transcript', '转录扫描', 'no hook'],
    body: {
      zh: `MiniMax Code 与 Kimi 没有 Hook 入口，由本地转录扫描代替：启动应用或点击刷新时扫描本地转录，并回填采集记录。

DeepSeek Harness 同样没有 Hook 入口，改为通过 cordis pre-step 注入插件（\`dsh-vibe-assistant-bridge\`）实现等价的自动注入、实时 Token 上报、MCP 调用观测与原生召回工具。`,
      en: `MiniMax Code and Kimi expose no hook entry, so a local transcript scan takes over: transcripts are scanned when the app starts or **Refresh** is clicked, and capture records are backfilled.

DeepSeek Harness has no hook entry either; it gets equivalent automatic injection, real-time token telemetry, MCP call observation, and native recall tools from its cordis pre-step bridge plugin (\`dsh-vibe-assistant-bridge\`).`,
    },
  },
  {
    id: 'memory-mcp-observation',
    category: 'memory',
    title: {
      zh: '内置记忆服务与观测',
      en: 'Built-in memory server and observation',
    },
    summary: {
      zh: '为什么内置 hivedock-memory 直接自记日志而无需旁路 stdio 中继。',
      en: 'Why built-in hivedock-memory logs calls directly instead of using a stdio relay.',
    },
    keywords: ['hivedock-memory', '--mcp-memory', 'native', 'relay', '内置记忆', '观测'],
    body: {
      zh: `内置共享记忆服务 \`hivedock-memory\` 的进程就是 HiveDock 本身（\`--mcp-memory\` 模式）：每次工具调用由服务端自己处理并直接写入访问日志，不需要旁路中继观测，应用也禁止对它启用 stdio 观测。

外部 MCP 才需要 launcher/relay 旁路观测，因为 HiveDock 不是那些服务的一端。

「记忆注入」页的 MCP 注入记录、调用记录里的「native 记忆 MCP」来源都来自服务端自记日志，装好即有。`,
      en: `The built-in shared memory server, \`hivedock-memory\`, runs inside the app itself (\`--mcp-memory\` mode): every tool call is handled and written to the access log by the server, so no relay observation is needed, and stdio observation is deliberately disallowed for it.

External MCP servers need launcher/relay observation because the app is not a party to their protocol.

The MCP injection records on the **Injection** page and the "native memory MCP" source in call records both come from the server's own log — available as soon as it is configured.`,
    },
  },
  {
    id: 'memory-data-dir',
    category: 'memory',
    title: {
      zh: '数据目录与换设备',
      en: 'Data directories and switching devices',
    },
    summary: {
      zh: '跨设备迁移或自定义转录路径时的目录覆盖与 L0 自动去重规则。',
      en: 'Overriding client transcript directories per device and L0 deduplication.',
    },
    keywords: ['data directory', '数据目录', '换设备', 'switching devices', 'L0', '去重'],
    body: {
      zh: `Token 统计与会话沉淀都从数据目录读取。

- 换设备后，在每个客户端条目上点「更改」，把目录改为实际路径。
- 「恢复默认」回到自动探测。

采集目录可在「记忆采集」页修改；同一会话被重复采集时，写入 L0 会去重。`,
      en: `Token statistics and session capture both read from the data directory.

- After switching devices, click **Change** on each client entry and point it at the real path.
- **Reset to default** returns to auto-detection.

The capture directory can be changed on the **Capture** page; a session captured twice is de-duplicated when written to L0.`,
    },
  },

  // ── MCP Connection Center (9 topics) ───────────────────────────────────
  {
    id: 'mcp-key-storage',
    category: 'mcp',
    title: {
      zh: 'API Key 保存在哪里',
      en: 'Where API keys are stored',
    },
    summary: {
      zh: '中央目录数据库、客户端配置文件、观测清单与中继进程的凭据边界。',
      en: 'Credential boundaries across the central database, client configs, manifests, and relay process.',
    },
    keywords: ['API Key', '密钥', 'secrets', 'sqlite', 'telemetry.sqlite3', 'relay', '凭据'],
    body: {
      zh: `所有 MCP 的密钥（stdio 的环境变量、远程服务的 URL 与 Authorization 请求头）只有一个持久保存位置：中央目录数据库 \`%APPDATA%\\hivedock\\telemetry.sqlite3\`（从旧版升级的设备可能仍沿用 \`%APPDATA%\\agent-manager\\telemetry.sqlite3\`）。

| 位置 | 保存内容 |
| --- | --- |
| 中央目录数据库 | 全部密钥；请按含凭据的敏感文件保管 |
| 客户端配置文件 | 观测时只保留代理命令，不含密钥 |
| 观测清单（mcp-observation） | 任务标识、配置路径、指纹 |
| 中继进程 | 启动时从中央目录取回，内存中使用，不落盘、不写日志 |

开启 stdio 实时观测后，客户端配置里的原命令和环境变量会被替换为代理命令，密钥不会写入客户端配置。`,
      en: `All MCP secrets (stdio environment variables, remote URLs and Authorization headers) persist in exactly one place: the central catalog database \`%APPDATA%\\hivedock\\telemetry.sqlite3\` (upgraded installs may continue reading \`%APPDATA%\\agent-manager\\telemetry.sqlite3\` until migrated).

| Location | What it holds |
| --- | --- |
| Central catalog database | Every key; treat it as a credential-bearing file |
| Client config files | With observation on, only the proxy command — no keys |
| Observation manifests (mcp-observation) | Assignment id, config path, fingerprint |
| Relay process | Fetched from the central catalog at startup; used in memory, never written to disk or logs |

Once stdio observation is enabled, the original command and environment variables in the client config are replaced with a proxy command, and secrets are never written to client configs.`,
    },
  },
  {
    id: 'mcp-key-rotation',
    category: 'mcp',
    title: {
      zh: '如何更换 Key',
      en: 'How to rotate a key',
    },
    summary: {
      zh: '编辑中央目录后，已观测服务与未观测服务的指纹刷新与重新装备流程。',
      en: 'Step-by-step credential rotation for observed stdio, direct stdio, and remote SSE/HTTP servers.',
    },
    keywords: ['key rotation', '更换 Key', '漂移', 'drifted', 'fingerprint', '重装'],
    body: {
      zh: `1. 服务管理 → 该服务的「编辑」→ 修改环境变量或请求头 → 保存，更新的是中央目录。
2. 已开启 stdio 观测的服务此时会显示「配置已漂移」，这是预期的指纹保护；点击观测区的「重试」，或关闭再重新开启观测，新 Key 在下次连接生效。
3. 未开启观测的 stdio 服务：编辑保存后需重新装备（或同步）该客户端，密钥副本才会更新到客户端配置。
4. 远程（SSE/HTTP）服务编辑后同样重新装备一次即可。`,
      en: `1. **Services** → edit the service → change the environment variables or headers → save. This updates the central catalog.
2. A service with stdio observation enabled then shows **"configuration drifted"** — that is the expected fingerprint guard. Click **Retry** in the observation area, or disable and re-enable observation, and the new key takes effect on the next connection.
3. For stdio services without observation, re-equip (or sync) the client after saving so its local config copy picks up the new key.
4. Remote (SSE/HTTP) services: edit, then re-equip once.`,
    },
  },
  {
    id: 'mcp-observation',
    category: 'mcp',
    title: {
      zh: '实时观测的机制与边界',
      en: 'How live observation works',
    },
    summary: {
      zh: '独立中继透明转发字节、握手前异常自动备用直连，退出主程序不中断连接。',
      en: 'Independent byte-transparent relay, direct-connection fallback, and process isolation.',
    },
    keywords: ['observation', '实时观测', 'relay', 'fallback', '直连', 'stdio'],
    body: {
      zh: `观测通过独立的中继进程转发协议字节，旁路解析只统计工具调用，不修改任何字节。

- 可对每个已装备的 stdio 客户端启用观测；已有连接可能需要重新连接后才会出现调用。
- 握手前中继不可用时自动备用直连：工具仍可正常使用，但实时观测暂停、不产生观测记录。
- 中继与界面应用是相互独立的进程，退出或重启 HiveDock 不影响已建立的连接。`,
      en: `Observation runs through an independent relay process that forwards protocol bytes unchanged; parsing is a side channel for call statistics only.

- It can be enabled per equipped stdio client; existing connections may need to reconnect before calls appear.
- If the relay is unavailable before the handshake, the launcher falls back to a direct connection: tools keep working but live observation pauses and no records are produced.
- The relay is a separate process from the app, so quitting or restarting HiveDock does not affect active connections.`,
    },
  },
  {
    id: 'mcp-tools-vs-calls',
    category: 'mcp',
    title: {
      zh: '工具清单与调用统计的区别',
      en: 'Tool inventory vs call statistics',
    },
    summary: {
      zh: 'tools/list 临时探测清单与调用记录页观测统计的口径差异。',
      en: 'Why live tools/list probes differ from observed call statistics.',
    },
    keywords: ['tools/list', '工具清单', '调用统计', 'tool inventory', 'calls'],
    body: {
      zh: `「查看工具」通过独立启动该服务并请求 \`tools/list\` 获得服务公布的完整清单；探测会临时启动服务进程，可能产生服务自身的副作用，结果不持久化。

调用统计（调用记录页）只反映观测记录。同一调用可能同时出现在转录与中继两个来源中，因此不代表去重后的调用次数。`,
      en: `**"View tools"** starts the server independently and requests \`tools/list\` to get its advertised inventory. The probe temporarily starts the server process — side effects are the server's own — and nothing is persisted.

Call statistics on the **Calls** page reflect observations only. The same call may appear in both a transcript and the relay, so the totals are not de-duplicated call counts.`,
    },
  },
  {
    id: 'mcp-equip-uninstall-delete',
    category: 'mcp',
    title: {
      zh: '配置、卸载与删除的区别',
      en: 'Equip, uninstall and delete',
    },
    summary: {
      zh: '装备写入客户端、卸载移除客户端、删除仅删中央目录条目的影响范围。',
      en: 'Exact scope of equipping, uninstalling, and deleting catalog entries.',
    },
    keywords: ['equip', 'uninstall', 'delete', '装备', '卸载', '删除', 'SSE', 'HTTP'],
    body: {
      zh: `| 操作 | 影响范围 |
| --- | --- |
| 装备 | 把目录条目写入所选客户端的配置文件（CLI 型走官方 mcp 命令） |
| 取消勾选或卸载 | 从该客户端移除 |
| 删除 | 只删除中央目录条目，不会卸载已写入客户端的配置 |

删除前请先逐个卸载。远程（SSE/HTTP）服务目前仅支持 Claude Code 与 Claude Desktop。

状态由各客户端当前配置文件只读对比得出，仅表示配置文件节点存在且路径正确，不代表外部客户端当前在线。`,
      en: `| Action | Scope |
| --- | --- |
| Equip | Writes the catalog entry into the selected client config (CLI clients use their official mcp command) |
| Uncheck or uninstall | Removes it from that client |
| Delete | Removes the central catalog entry only; client configs stay in place |

Uninstall per client before deleting. Remote (SSE/HTTP) services currently support Claude Code and Claude Desktop only.

Status comes from a read-only comparison with each client's current config file; it only means the config node exists with the right path, not that the client is currently online.`,
    },
  },
  {
    id: 'mcp-import-rules',
    category: 'mcp',
    title: {
      zh: '从客户端导入的规则',
      en: 'Import-from-clients rules',
    },
    summary: {
      zh: '扫描收编各客户端现有 MCP 服务器、跳过共享记忆服务及同名覆盖策略。',
      en: 'How existing client MCP configs are scanned, skipped, and merged into the catalog.',
    },
    keywords: ['import', '从客户端导入', '收编', '覆盖', 'assignments'],
    body: {
      zh: `「从客户端导入」扫描各客户端的 MCP 配置文件，把现有服务器收编入库，并跳过 HiveDock 共享记忆 MCP。

手动勾选「已在库中」的条目会覆盖中央配置，保留已有分发关系，并补记此来源。`,
      en: `**"Import from Clients"** scans each client's MCP config and brings existing servers into the library, skipping the shared memory MCP.

Selecting an entry already in the library overwrites its central configuration, preserves existing assignments, and records this source.`,
    },
  },
  {
    id: 'mcp-desktop-config',
    category: 'mcp',
    title: {
      zh: 'Claude Desktop 配置路径',
      en: 'Claude Desktop config path',
    },
    summary: {
      zh: '自定义路径选择只用于读写引用，不会修改、搬移或合并原始 Claude 文件。',
      en: 'How custom Claude Desktop config path preferences work without moving your files.',
    },
    keywords: ['Claude Desktop', 'claude_desktop_config.json', '配置路径', 'config path'],
    body: {
      zh: `此选择用于 Claude Desktop 的导入、检查与分发。保存路径不会修改、搬移或合并 Claude 文件。

- 首次初始化会迁移旧配置。
- 之后更换路径，请点击「从客户端导入」导入其中的 MCP。`,
      en: `This path is used for Claude Desktop imports, checks and distribution. Saving the path does not modify, move or merge Claude files.

- Initial setup migrates the legacy config.
- After switching paths later, click **Import from Clients** to import its MCP servers.`,
    },
  },
  {
    id: 'mcp-coverage',
    category: 'mcp',
    title: {
      zh: '调用统计的来源与覆盖',
      en: 'Call statistics sources and coverage',
    },
    summary: {
      zh: '原生记忆 MCP、stdio 观测与首次转录导入三类来源的覆盖边界。',
      en: 'Coverage across native memory MCP, stdio observation, and historical Claude Code transcripts.',
    },
    keywords: ['coverage', '来源', '覆盖', 'transcript', 'native', 'stdio'],
    body: {
      zh: `| 来源 | 覆盖范围 |
| --- | --- |
| 原生记忆 MCP | 内置记忆服务自记的调用 |
| stdio 观测 | 已启用观测的客户端 |
| 首次导入的转录 | 仅 Claude Code |

首次历史导入只解析 Claude Code 转录；其他客户端需要开启 stdio 观测。没有共同请求 ID 的原生记录与历史转录可能指向同一次调用，观测记录总数不代表已去重的实际调用数。`,
      en: `| Source | Coverage |
| --- | --- |
| Native memory MCP | Calls logged by the built-in memory server itself |
| stdio observation | Clients with observation enabled |
| First-import transcripts | Claude Code only |

Historical import covers Claude Code transcripts only; enable stdio observation for other clients. Native records and transcripts without a shared request ID may describe the same call, so observation totals are not guaranteed unique calls.`,
    },
  },
  {
    id: 'mcp-errors',
    category: 'mcp',
    title: {
      zh: '错误日志的边界',
      en: 'Limits of the error log',
    },
    summary: {
      zh: '仅保存阶段、类别、错误码等有界元数据，绝不保存参数与返回正文。',
      en: 'Bounded failure metadata only — arguments, outputs, and raw server errors are never stored.',
    },
    keywords: ['errors', '错误日志', 'privacy', '隐私', 'metadata', 'fallback'],
    body: {
      zh: `失败详情只保存有界元数据：失败阶段、固定类别、数字错误码、是否收到结果。

原始的工具参数、返回正文和任意服务错误文本一律不保存，因此旧记录或转录来源可能显示「详情不可用」。

备用直连期间的调用不会出现在观测记录中。`,
      en: `Failure details store bounded metadata only: phase, fixed kind, numeric error code, and whether a result was observed.

Raw tool arguments, result bodies and arbitrary server error text are never stored, so older records or transcript sources may show **"details unavailable"**.

Calls made during a direct fallback do not appear in observations.`,
    },
  },
]

export interface FaqItem {
  id: string
  group: 'memory' | 'install'
  question: Record<Lang, string>
  answer: Record<Lang, string>
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'faq-no-extraction',
    group: 'memory',
    question: {
      zh: '会话一直没有被提取成记忆？',
      en: 'A session never became a memory?',
    },
    answer: {
      zh: `按顺序检查：

1. 记忆提取依赖 LLM：确认 **设置 → 记忆提取** 中至少有一个测试通过的提供商（或已接入 Ollama 本地模型）。
2. 打开 **记忆中心 → 待提取**：查看会话是否在队列里以及失败原因（失败信息附带模型原始输出，可直接诊断）。
3. 确认对应 Agent 的 Hook 已安装，或其转录目录配置正确。
4. 失败的会话可在面板中手动重跑。`,
      en: `Check in order:

1. Memory extraction needs an LLM: confirm at least one provider passes **Test Connection** in **Settings → Memory Extraction** (or an Ollama model is attached).
2. Open **Memory Center → Pending** — check whether the session is queued and inspect any failure reason (failures quote the model's raw output).
3. Confirm the agent's capture hook is installed, or its transcript directory is configured correctly.
4. Failed sessions can be re-run manually from the panel.`,
    },
  },
  {
    id: 'faq-l3-gate',
    group: 'memory',
    question: {
      zh: 'L3 长期 Profile 修改后没生效？',
      en: "Edits to the L3 Profile don't take effect?",
    },
    answer: {
      zh: `L3 采用「草案 → 人工发布」闸门：草案必须点击 **确认发布** 才会注入；已发布的 L3 可直接编辑，保存即生效。若 MCP 检索不到新内容，请确认宿主的共享记忆 MCP 处于已连接状态。`,
      en: `L3 uses a draft → publish gate: a draft must be **published** before it is injected. Published profiles can be edited directly — changes apply immediately. If retrieval via MCP returns stale content, confirm the host's shared-memory MCP is connected.`,
    },
  },
  {
    id: 'faq-refresh-interval',
    group: 'memory',
    question: {
      zh: 'L2 / L3 多久刷新一次？',
      en: 'How often are L2 / L3 refreshed?',
    },
    answer: {
      zh: `按计划自动刷新，无需手动点击：应用常驻时每半小时检查一次——有新记忆且到达设置间隔（L2 默认 7 天、L3 默认 30 天）才重建。可在 **设置 → 记忆与语义检索 → 记忆定时重算** 调整间隔或关闭；每次后台运行都记录在记忆注入页。`,
      en: `On schedule, without manual clicks: every 30 minutes the app checks whether new memories arrived and whether the configured interval (default L2 7 days, L3 30 days) elapsed. Adjust or disable under **Settings → Memory & Semantic Search → Scheduled memory refresh**. Every run is logged on the Memory Injection page.`,
    },
  },
  {
    id: 'faq-vault-conflict',
    group: 'memory',
    question: {
      zh: '云保险库同步冲突了怎么办？',
      en: 'What if Cloud Vault has a sync conflict?',
    },
    answer: {
      zh: `本地 SQLite 永远权威，云端不可达不影响注入。发生冲突时应用会弹出对话框由你选择保留哪一侧；服务端只存 AES-256-GCM 密文，密钥派生自同步密码且不落盘，服务端无法读取或篡改内容。`,
      en: `Local SQLite is always authoritative; an unreachable vault never blocks injection. On conflict the app asks which side to keep. The server only stores AES-256-GCM ciphertext derived from your sync password and cannot read or alter content.`,
    },
  },
  {
    id: 'faq-win-smartscreen',
    group: 'install',
    question: {
      zh: 'Windows 安装包提示「未知发布者」？',
      en: 'Windows: "Unknown publisher" warning?',
    },
    answer: {
      zh: `点击 **更多信息 → 仍要运行**——开源安装包未购买 Microsoft 代码签名证书，属正常现象。`,
      en: `Click **More info → Run anyway** — the open-source installer is not Microsoft code-signed.`,
    },
  },
  {
    id: 'faq-macos-gatekeeper',
    group: 'install',
    question: {
      zh: 'macOS 提示「无法验证开发者」？',
      en: 'macOS: "Unidentified developer" warning?',
    },
    answer: {
      zh: `在终端运行 \`xattr -d com.apple.quarantine /Applications/HiveDock.app\`，或在访达中右键应用 →「打开」→ 再次点击「打开」。`,
      en: `Run \`xattr -d com.apple.quarantine /Applications/HiveDock.app\` in Terminal, or right-click the app → **Open** → **Open** again.`,
    },
  },
  {
    id: 'faq-rename-mcp',
    group: 'install',
    question: {
      zh: '应用更名或升级后，共享记忆 MCP 失效了？',
      en: 'Shared-memory MCP stopped working after renaming or upgrading?',
    },
    answer: {
      zh: `更名安装会改变可执行文件路径，客户端配置里记录的旧路径随之失效。到 **记忆中心 → 记忆注入** 对受影响宿主重新点一次「连接」即可恢复；此后同版本就地更新不再受影响。`,
      en: `A renamed install changes the executable path recorded in agents' MCP configs. Open **Memory Center → Injection** and reconnect the affected hosts once — regular in-place updates keep working afterward.`,
    },
  },
]
