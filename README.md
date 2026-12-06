# HiveDock Mainpage & Help Documentation

Official product homepage and integrated bilingual Help Documentation hub for **HiveDock** (`v1.3.1`), built with **Vite + React 19 + TypeScript + Tailwind CSS v4**.

## What Is Included

- **Interactive Agent Dock Topology**: Inspect capture, injection, Skill sync, and native MCP config formats across 10+ supported AI coding agents.
- **Interactive Mechanism Lab**: Hands-on walkthrough of the L0 → L3 memory pipeline, unified MCP config translator (with live stdio observation secret-isolation toggle), and content-hash Skill sync diff — plus official walkthrough animations.
- **Complete Migrated Help Documentation (`#docs`)**: Houses all 15 bilingual Help topics migrated out of the HiveDock desktop application (6 Memory Center guides + 9 MCP Connection Center guides), alongside Quick Start, default storage paths, and FAQ.
- **First-class Bilingual & Themed UI**: Instant Chinese (`简体中文`) / English switcher, Dark / Light theme toggle, and `Ctrl K` instant search across every guide.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Static output is generated in `dist/` (configured with `base: './'`) and can be deployed directly to GitHub Pages, Cloudflare Pages, Vercel, or any static web host.
