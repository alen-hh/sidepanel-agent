# AGENTS.md

An AI Agent in your browser's sidepanel — a Plasmo-based Chrome MV3 extension with React 18, Tailwind CSS and shadcn/ui.

## Setup commands

- Install deps: `pnpm install` (pnpm is the primary package manager; CI and README use it)
- Start dev:    `pnpm dev` (load `build/chrome-mv3-dev` via chrome://extensions → Load unpacked)
- Build:        `pnpm build` (output in `build/chrome-mv3-prod`)
- Package:      `pnpm package` (zips the production build for Chrome Web Store)
- Typecheck:    `pnpm exec tsc --noEmit`

No test or lint scripts are configured; do not invent them.

## Project layout

- `sidepanel.tsx` — main side-panel chat UI, streaming, tool steps, slash command picker (`/` for MCP & Skills), voice input (ASR), starter prompts, page/selection/attachment context (largest file)
- `options.tsx` — settings page with General, Agent, LLM Providers, MCP Servers, and Skills tabs (also renders `#welcome` onboarding on first install)
- `background.ts` — service worker; opens the side panel on action click and opens `options.html#welcome` on first install
- `tabs/mic-permission.tsx` — standalone extension tab for requesting microphone permission for voice input
- `content.tsx` — content script injected into pages
- `components/` — React components (`skills-settings.tsx`, etc.); `components/ui/` holds shadcn/ui primitives
- `lib/agent/` — action loop (`loop.ts`, stops after 10 steps without a final answer, accepts optional custom `systemPrompt`), MCP tool adapter (`mcp-actions.ts`), and skill action adapter (`skill-actions.ts`)
- `lib/asr.ts` — 16 kHz mono WAV recorder and DeepSeek ASR transcription client (`https://api.deepseek.com/v1/tools/asr`, max 20s / 8 MiB)
- `lib/llm/` — provider definitions (`providers.ts`) and OpenAI-compatible client (`client.ts`); all providers use Chat Completions compatible HTTPS endpoints
- `lib/mcp/` — MCP client, manager, server definitions and types; `lib/mcp/builtin/` holds in-process providers (DeepSeek Tools)
- `lib/i18n/` — translations for 19 locales (`locales/en.ts` defines `TranslationKey`); `react.tsx` provides the React translator
- `lib/settings.ts` — typed settings in `chrome.storage.sync` (`generalSettings` including `asrApiKey` and `systemPrompt`, `llmSettings`, `mcpSettings`)
- `lib/skills.ts` — reusable `SKILL.md`-style skills stored in `chrome.storage.local` (`skills`)
- `lib/conversations.ts` — the 10 most recent conversations in `chrome.storage.local`
- `lib/attachments.ts`, `lib/chat-types.ts`, `lib/prompt.ts` — local attachment parsing, shared chat types, prompt/context formatting
- `lib/utils.ts` — shared `cn` helper
- `assets/` — icons, provider/MCP logos and screenshots
- `skills/` — project-local skill docs; the Plasmo skill is mirrored under `.agents/`, `.claude/`, `.codebuddy/`, `.continue/`
- `globals.css`, `tailwind.config.js`, `postcss.config.js`, `components.json` — styling setup

## Language

- This project is developed in English: write all code, comments, UI copy, documentation, and commit messages in English
- User-facing copy belongs in `lib/i18n/locales/*`; when adding a key, add it to `en.ts` and every other locale (English is the fallback)

## Framework

- This project is built with the Plasmo framework; always use the `/plasmo` skill when developing with Plasmo

## Code style

- Prettier config in `.prettierrc.mjs`: no semicolons, double quotes, 80-char width, no trailing commas
- Import order enforced by `@ianvs/prettier-plugin-sort-imports` (builtins, third-party, `@plasmo/*`, `@plasmohq/*`, `~/*`, relative)
- Tailwind classes sorted by `prettier-plugin-tailwindcss`
- Path aliases: `~/*` and `@/*` map to repo root (see `tsconfig.json`)
- UI primitives follow shadcn/ui conventions; add new ones with the configured `shadcn` MCP server (`.mcp.json`)

## Testing instructions

- No automated test suite exists yet. Verify changes with `pnpm exec tsc --noEmit`, `pnpm build`, and manual testing in Chrome via the dev build
- The only CI workflow (`.github/workflows/submit.yml`) is a manual Web Store submit; keep `pnpm build && pnpm package` green

## PR & commit conventions

- Default branch: `master`; never push to it directly
- Commit messages follow the existing style: capitalized imperative summary (e.g. `Enhance README.md to ...`); recent commits also use conventional prefixes such as `chore:`
- Keep `README.md` and `PRIVACY.md` in sync when changing features, permissions, or data handling

## Security

- Never commit secrets — provider API keys, DeepSeek ASR API key, and MCP credentials live in `chrome.storage.sync`, set through the options page; conversations and skills stay in `chrome.storage.local`
- All custom LLM endpoints, MCP servers, and ASR requests must be HTTPS; protocol control headers are extension-managed
- `.env*.local`, `build/`, `dist/`, `.plasmo/`, `*.tsbuildinfo` are gitignored
- Manifest permissions in `package.json` (`sidePanel`, `storage`, `activeTab`, `scripting`, `host_permissions: https://*/*`) — update `PRIVACY.md` if they change
