# Changelog

All notable changes to Sidepanel Agent are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Added Chrome Web Store link to `README.md`.

## [0.1.0] - 2026-12-29

### Added

- Multi-provider LLM settings with OpenAI-compatible Chat Completions support.
- MCP (Model Context Protocol) server support and built-in MCP providers, plus a text-action agent loop (`sidepanel-action`).
- Reusable `SKILL.md` Skills support (`lib/skills.ts`, `lib/agent/skill-actions.ts`) with full CRUD management, custom metadata fields, and Markdown Write/Preview editor in Settings.
- Voice input mode powered by DeepSeek ASR (`POST /v1/tools/asr`) with 16 kHz mono PCM WAV recording, 20-second countdown, Enter-to-stop-and-send, and a dedicated microphone permission helper tab (`tabs/mic-permission.tsx`).
- Dedicated Agent tab in Settings for customizing the base system prompt ("Identity"), pre-filled with the built-in default prompt and a reset action.
- Slash command (`/`) picker in the chat input to reference enabled MCP servers and Skills as removable badges, with distinct styling in both the menu and sent user messages.
- Onboarding flow (`background.ts` opening `options.html#welcome` on first install) and side panel starter prompts.
- Inline `<video>` and `<audio>` playback for HTTPS media links rendered in assistant Markdown messages.
- Conversation history retention hint in the side panel history drawer noting the 10-conversation local limit.
- Ko-fi "Buy me a coffee" button and aligned GitHub "Star" button in the Settings header.
- Updated localization strings across all 19 supported locales.

### Changed

- Collapsed multiple agent tool-call and skill-load steps into a single expandable summary component.
- Replaced Modellix provider and MCP logos with updated assets.
- Updated `README.md`, `PRIVACY.md`, and `AGENTS.md` to reflect new features, permissions, and data handling.

### Fixed

- Fixed outer viewport scrolling caused by the off-screen closed conversation history drawer missing `overflow-hidden` on the root container.
- Auto-enabled MCP servers (both newly added and built-in servers) after successful verification and tool discovery.
- Fixed stale closure in voice input transcription preventing recognized speech from being sent automatically.
- Fixed DSML tool-call parsing to support double/multiple vertical bars (e.g., `<｜｜DSML｜｜ invoke ...>`) instead of leaking raw markup to chat output.

## [0.0.6] - 2026-03-21

### Added

- Selected text context capture and display in side panel chat messages.

### Changed

- Updated `PRIVACY.md` to document selected text context handling, retention, and transmission policies.
- Updated `README.md` with selected text context instructions and clarification on Chrome account-level API key sync without requiring a product account.
- Removed outdated `update-readme.mdc` file.

## [0.0.3] - 2026-03-21

### Added

- Local document upload support (powered by `jszip`) with reading and context inclusion in side panel chat messages.

### Changed

- Updated `PRIVACY.md` and `README.md` to document local document upload behavior and data handling.

## [0.0.2] - 2026-03-17

### Added

- Current page context extraction in the side panel, displaying the active tab's title and favicon (added `activeTab` and `scripting` permissions).
- Keyboard shortcuts button in the side panel linking to `chrome://extensions/shortcuts`.

### Changed

- Adjusted chat input field styling for improved usability.
- Updated `README.md` with page context usage and setup guidance.
- Removed unused deprecated skill files for cleaner maintainability.

## [0.0.1] - 2026-03-15

### Added

- Initial Plasmo Chrome MV3 side panel extension scaffold with React, Tailwind CSS, and shadcn/ui.
- API key and OpenRouter model ID management in the Options page with `storage` permission.
- Streaming chat interface with Markdown rendering, reasoning status indicators, and a message `CopyButton`.
- GitHub link, updated screenshots, and initial `README.md` installation and configuration docs.
- Added `@radix-ui/react-switch` and refined scrollbar styles in `globals.css`.

### Removed

- Removed unused default popup and content script templates from the initial Plasmo scaffold.
