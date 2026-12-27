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

- `sidepanel.tsx` — main side-panel chat UI, streaming, tools, page/selection/document context (largest file)
- `options.tsx` — options page for API keys (OpenRouter, Tavily) and model settings
- `background.ts` — service worker; opens side panel on action click
- `content.tsx` — content script injected into pages
- `components/` — React components; `components/ui/` holds shadcn/ui primitives
- `lib/utils.ts` — shared helpers (`cn`)
- `assets/` — icons and images
- `skills/` — project-local skill docs
- `globals.css`, `tailwind.config.js`, `postcss.config.js`, `components.json` — styling setup

## Language

- This project is developed in English: write all code, comments, UI copy, documentation, and commit messages in English

## Framework

- This project is built with the Plasmo framework; always use the `/plasmo` skill when developing with Plasmo

## Code style

- Prettier config in `.prettierrc.mjs`: no semicolons, double quotes, 80-char width, no trailing commas
- Import order enforced by `@ianvs/prettier-plugin-sort-imports` (builtins, third-party, `@plasmo/*`, `@plasmohq/*`, `~/*`, relative)
- Tailwind classes sorted by `prettier-plugin-tailwindcss`
- Path aliases: `~/*` and `@/*` map to repo root (see `tsconfig.json`)
- UI primitives follow shadcn/ui conventions; add new ones with the configured `shadcn` MCP server

## Testing instructions

- No automated test suite exists yet. Verify changes with `pnpm exec tsc --noEmit`, `pnpm build`, and manual testing in Chrome via the dev build
- The only CI workflow (`.github/workflows/submit.yml`) is a manual Web Store submit; keep `pnpm build && pnpm package` green

## PR & commit conventions

- Default branch: `master`; never push to it directly
- Commit messages follow the existing style: capitalized imperative summary (e.g. `Enhance README.md to ...`)
- Keep `README.md` and `PRIVACY.md` in sync when changing features, permissions, or data handling

## Security

- Never commit secrets — API keys live in `chrome.storage.sync`, set through the options page
- `.env*.local`, `build/`, `dist/`, `.plasmo/` are gitignored
- Manifest permissions in `package.json` (`sidePanel`, `storage`, `activeTab`, `scripting`, `host_permissions: https://*/*`) — update `PRIVACY.md` if they change
