# Sidepanel Agent

A Chrome extension that puts a conversational AI assistant in your browser's side panel. Chat with AI models, read the current page, attach documents and media, and call MCP and built-in tools — all without leaving your current tab.

**[Install from Chrome Web Store →](https://chromewebstore.google.com/detail/sidepanel-agent/dmlbhngdhcpnklccmladfelcicnefifa)**

## Features

- **Side Panel Chat** — Click the extension icon to open an AI chat in the browser side panel
- **Streaming Responses** — Token-by-token streaming output with Markdown rendering (code blocks, tables, lists, etc.). When MCP tools are available, the final answer is buffered and shown once the tool steps finish
- **Stop Generation** — While a response or MCP tool step is running, a stop button appears next to the send button and aborts the request. Any output already streamed stays in the chat, and interrupted tool steps are marked as stopped
- **Agent Identity (System Prompt)** — Customize the assistant's behavior, tone, and role in the **Agent** tab of Settings. Applied as the base system prompt for every conversation, with one-click reset to default
- **Skills (`SKILL.md`)** — Define reusable `SKILL.md` instructions with optional custom YAML frontmatter metadata in the **Skills** tab (Write/Preview editor). Stored locally in `chrome.storage.local`, enabled skills are exposed as on-demand `skill__<id>` actions so the agent loads them only when relevant
- **Voice Input (ASR)** — Switch between text and voice input in the side panel, record up to 20 seconds (16 kHz mono WAV, max 8 MiB), and transcribe automatically via DeepSeek ASR (`POST https://api.deepseek.com/v1/tools/asr`). Microphone permission is requested in a dedicated extension tab (`tabs/mic-permission.tsx`)
- **Slash Commands (`/`)** — Type `/` in the message box to quickly pick an enabled MCP server or Skill
- **Onboarding & Starter Prompts** — On first install, the extension opens `options.html#welcome` on the **LLM Providers** tab to guide setup. An empty side panel shows starter prompts (summarize this page, use `/` for MCP & Skills, and try voice input)
- **Conversation History** — The 10 most recent conversations are stored locally in `chrome.storage.local`. Open them from the history button in the side panel header; click a conversation to load it and continue chatting, or delete one from the list
- **Follow-up While Replying** — You can keep typing and sending while the assistant is still replying. By default follow-up messages are queued and sent automatically after the current reply finishes; set **Follow-up messages while replying** in **General** to **Send immediately** instead, which stops the current reply and sends the new message right away
- **Multiple LLM Providers** — OpenRouter, Modellix (recommended), OpenAI, Anthropic, Gemini, Microsoft Azure, AWS Bedrock, xAI, DeepSeek, or any HTTPS OpenAI-compatible endpoint
- **Text-Action Agent Loop** — The assistant calls MCP tools through plain-text action blocks instead of vendor-native tool calling, so every provider works the same way
- **MCP Tools** — Connect remote MCP servers over Streamable HTTP. Includes built-in Exa MCP (enabled by default so search and fetch work without setup), built-in Tavily MCP, built-in Modellix MCP servers (Media Generation, Decision Maker, and Media Generation Docs), and built-in DeepSeek Tools (search, fetch, and OCR) that run inside the extension without a local process; Tavily, DeepSeek Tools, and the Modellix servers are disabled by default. Configuration changes are verified against the server before they replace the saved settings
- **Prompt Context XML** — Page content, uploaded documents, selected text, and attachment metadata are wrapped in XML tags with the user message in a separate `<user_message>` tag
- **Page Context** — Automatically read the current tab's page content as context (enabled by default in **General**), following tab switches, navigation, and refresh. The text is extracted from the page body (HTML/CSS/JS tags stripped), displayed as a compact widget showing the page's favicon and title, and included in the user message sent to the model. Removing the context pauses automatic reading until the next tab switch, navigation, refresh, **Read Page**, or re-enabling the setting
- **Selected Text Context** — Highlight text on any page to automatically capture it as message context; new selections replace previous ones so only the latest selected snippet is used
- **Attachment Upload** — Attach one local file as additional context for your next user message; choosing a new file replaces the current attachment. Documents (`.txt`, `.md`, `.doc`, `.docx`, max 2MB) have their text extracted locally and sent as an `<uploaded_document>` context block. Images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, max 10MB), audio (`.mp3`, `.wav`, `.m4a`, `.aac`, `.ogg`, `.flac`, `.webm`, max 25MB), and video (`.mp4`, `.webm`, `.mov`, max 25MB) are read locally and sent in the user message as native OpenAI Chat Completions content parts (`image_url`, `input_audio`, `video_url`). You can also paste an image from the clipboard directly into the message box to attach it. Whether a given file type is accepted depends on the selected model's multimodal support, and any provider error is shown in the chat
- **Reasoning Status** — When a provider returns reasoning content, the side panel shows a thinking status. No thinking or effort parameters are sent
- **Copy Messages** — One-click copy of raw Markdown content from assistant responses
- **Image Actions** — Images in assistant responses show Copy and Download buttons on hover; copying places the image on the clipboard as PNG, and downloading keeps the original file when possible
- **Multilingual Interface** — The side panel and Settings are available in 19 languages: 简体中文, 繁體中文, English, Français, Deutsch, Español, Italiano, Português, Polski, Русский, Türkçe, العربية, हिन्दी, 日本語, 한국어, Bahasa Melayu, Bahasa Indonesia, ไทย, and Tiếng Việt. The default follows your browser language, falling back to English when unsupported; Arabic uses a right-to-left layout

## Getting Started

Install directly from the [Chrome Web Store](https://chromewebstore.google.com/detail/sidepanel-agent/dmlbhngdhcpnklccmladfelcicnefifa), or build from source below.

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Load the extension from `build/chrome-mv3-dev` in Chrome:

1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `build/chrome-mv3-dev` folder

### Production Build

```bash
pnpm build
```

The production bundle will be in `build/chrome-mv3-prod`.

## Configuration

Click the ⚙️ settings icon in the side panel header (or right-click the extension icon → Options) to configure. Settings opens on the **General** tab and also has **Agent**, **LLM Providers**, **MCP Servers**, and **Skills** tabs.

### General

- **Automatically read current page as context** — Enabled by default. The active tab's page content is read and attached to messages, updating as you switch tabs, navigate, or refresh. After you remove the page context manually, automatic reading pauses until the next tab switch, navigation, refresh, **Read Page**, or re-enabling the switch.
- **Follow-up messages while replying** — Controls what happens when you send a message while the assistant is still replying. **Queue** (default) sends the message automatically after the current reply finishes; **Send immediately** stops the current reply and sends the new message right away.
- **Interface language** — Defaults to **Follow browser language**; unsupported browser languages fall back to English. You can also choose any of the 19 supported languages explicitly, which applies to both the side panel and Settings. Arabic displays right-to-left.
- **Voice input (ASR)** — Configure your **DeepSeek ASR API Key** to transcribe voice recordings via `POST https://api.deepseek.com/v1/tools/asr`. Stored in `chrome.storage.sync`.
- **Keyboard shortcuts** — Opens Chrome's extension shortcuts page to customize shortcuts for Sidepanel Agent.

### Agent

- **Identity** — Edit the base system prompt used for every conversation to define how the assistant behaves, its tone, and its role. Includes a **Reset to default** button.

### Skills

- **Reusable `SKILL.md` instructions** — Create, edit (with Write/Preview tabs), enable/disable, or delete skills with a title, description, optional custom metadata key-value pairs, and Markdown body.
- Skills are stored locally in `chrome.storage.local` and loaded on demand by the agent when relevant.

### LLM Providers

Choose a provider from the dropdown, fill in its fields, and click **Save**. The dropdown shows provider logos in the order below, with **Modellix marked with Recommended and Discount badges**. Each provider keeps its own saved configuration, and unsaved edits are kept as drafts while you switch between providers. For a fresh profile, OpenRouter (the first provider in the list) is selected by default, while Modellix is marked as Recommended.

| Provider | Required fields | Extra field |
| --- | --- | --- |
| OpenRouter | API Key, Model ID | — |
| Modellix | API Key, Model ID | — |
| OpenAI | API Key, Model ID | — |
| Anthropic | API Key, Model ID | — |
| Gemini | API Key, Model ID | — |
| Microsoft Azure | API Key, Model ID (deployment name) | Resource Endpoint |
| AWS Bedrock | API Key (Bedrock API key), Model ID | AWS Region |
| xAI | API Key, Model ID | — |
| DeepSeek | API Key, Model ID | — |
| Custom | Model ID (API Key optional) | HTTPS Base URL |

Notes:

- All providers use Chat Completions compatible HTTPS endpoints. The extension never sends `tools`, `tool_choice`, tool call history, or thinking/effort parameters.
- Azure resource endpoints are normalized to `https://<resource>/openai/v1/`.
- AWS Bedrock uses `https://bedrock-runtime.<region>.amazonaws.com/openai/v1/`.
- The Custom Base URL is used exactly as entered; no `/v1` suffix is added automatically.
- OpenRouter's Model ID defaults to `openrouter/free`.
- DeepSeek's Model ID defaults to `deepseek-flash`.
- Modellix's Model ID defaults to `~deepseek/deepseek-flash-latest`. Create an API key at [modellix.ai/console/api-key](https://modellix.ai/console/api-key).
- If you used an earlier version with the single OpenRouter key and model, those values are migrated to the OpenRouter provider, and any old Tavily API key is carried over to the built-in Tavily MCP server. The built-in Tavily server stays disabled until you enable it; missing built-in servers are added automatically, with Exa enabled by default and DeepSeek Tools and the Modellix servers disabled by default.

### MCP Servers

The **MCP Servers** tab lists servers as cards (three per row on wide screens) with their logos and a one-line description: built-in servers show localized descriptions, while custom servers show the optional description you enter in the editor. Custom servers and the built-in Modellix MCP servers use remote Streamable HTTP; built-in providers such as DeepSeek Tools run in-process inside the extension, so no local stdio process is required.

- **Built-in Tavily** — Uses `https://mcp.tavily.com/mcp/` with `Authorization: Bearer <apiKey>`. A Tavily API key is required before the server can be enabled. It is disabled by default.
- **Built-in Exa** — Uses `https://mcp.exa.ai/mcp` with an optional `x-api-key` header. Without a key, Exa search and fetch work at a free rate limit; an Exa API key unlocks Exa Agent tools. It is enabled by default, so search and fetch work without any setup. See [Exa MCP docs](https://exa.ai/docs/get-started/exa-mcp) and [create an API key](https://dashboard.exa.ai/api-keys).
- **Built-in Media Generation** — Uses `https://tool.modellix.ai/mcp/media` with `Authorization: Bearer <apiKey>` to discover media models, upload files, and submit or track image, video, and audio tasks. A Modellix API key is required before the server can be enabled. It is disabled by default. See [Media Generation MCP docs](https://docs.modellix.ai/ways-to-use/mcp) and [create an API key](https://modellix.ai/console/api-key).
- **Built-in Decision Maker** — Uses `https://tool.modellix.ai/mcp/decision` with `Authorization: Bearer <apiKey>` to call Modellix Decision System One models. A Modellix API key is required before the server can be enabled. It is disabled by default. See [Decision MCP docs](https://docs.modellix.ai/decisions/mcp) and [create an API key](https://modellix.ai/console/api-key).
- **Built-in Media Generation Docs** — Uses the hosted, read-only `https://docs.modellix.ai/mcp` server to search and read Modellix documentation. No API key is required. It is disabled by default. See [Modellix MCP docs](https://docs.modellix.ai/ways-to-use/mcp).
- **Built-in DeepSeek Tools** — Built into the extension as a process-local MCP provider exposing `search`, `fetch`, and `ocr`. It calls `https://api.deepseek.com/v1/tools/search`, `/v1/tools/fetch`, and `/v1/tools/ocr` with `Authorization: Bearer <apiKey>`. A DeepSeek API key is required before the server can be enabled; confirming the key verifies it against `https://api.deepseek.com/models`. It is disabled by default. See [DeepSeek API docs](https://api-docs.deepseek.com/api/search/) and [create an API key](https://platform.deepseek.com/api_keys).
- **Custom servers** — Open a server card's **Configure** dialog to enter a name, an HTTPS URL, and optional authentication headers and query parameters. Edits stay in an isolated draft until you click **Confirm & verify**.
- **Confirm & verify** — Confirming contacts the server and refreshes its tool list to validate the new settings. Built-in server keys and custom server details replace the saved configuration only after verification succeeds; on failure, the saved configuration and any existing connection stay unchanged. New custom servers are not saved before confirmation.
- **Automatic saving** — Card switches, deletion, and tool refresh still operate on the saved configuration and save automatically. While the editor has unconfirmed changes, **Refresh tools** is disabled until you confirm or discard the draft.
- **Status** — The dialog shows validation errors, connection status, and the server's tool list.
- **Authorization** — Enabling a server authorizes the assistant to call all of its tools without per-call confirmation. Only enable servers you trust.

Protocol support:

- Supported versions: `2025-03-26`, `2025-06-18`, `2025-11-25`, and `2026-07-28`.
- Not supported: stdio transport, legacy 2024-11-05 HTTP+SSE transport, OAuth flows, sampling, elicitation, roots, tasks, and full MRTR. Modern `input_required` responses are reported as unsupported.
- Protocol control headers are managed by the extension and cannot be overridden by configured headers.
- The agent loop stops after 10 action steps without a final answer.

### Prompt Context Format

Context is included as XML with escaped attributes and CDATA sections. The chat UI shows your original text, not the XML. For example:

```xml
<context>
    <page title="Example" url="https://example.com"><![CDATA[...]]></page>
    <uploaded_document name="notes.md"><![CDATA[...]]></uploaded_document>
    <attachment name="photo.png" kind="image" mime_type="image/png" />
    <selection title="Example" url="https://example.com"><![CDATA[...]]></selection>
</context>
<user_message><![CDATA[user text]]></user_message>
```

Only one attachment can be included per message. Image, audio, and video files are not embedded in the XML; they are sent alongside the text prompt as native content parts.


## Security and Usability

- **No product account required** — You can use Sidepanel Agent directly with your own provider API keys, without registering or logging into a separate Sidepanel Agent account.
- **Chrome account-level sync** — API keys (LLM and DeepSeek ASR), MCP server settings, model settings, Agent identity (`systemPrompt`), and General settings (automatic page reading, follow-up message behavior, and interface language) are stored in `chrome.storage.sync`, so your configuration follows your signed-in Chrome profile across devices. Conversation history and Skills stay on this device in `chrome.storage.local` and are not synced.
- **HTTPS only** — Because the extension keeps the `https://*/*` host permission, custom LLM endpoints and MCP servers must use HTTPS.
- **No repeated setup on new devices** — When you switch to another device with the same Chrome account, your previously configured keys and settings are automatically available.

## Tech Stack

- [Plasmo](https://docs.plasmo.com/) — Chrome Extension framework
- [React 18](https://react.dev/) — UI library
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) — Styling and components
- [OpenAI SDK](https://github.com/openai/openai-node) — Chat Completions client for all LLM providers
- [Marked](https://marked.js.org/) — Markdown parser
- [Lucide React](https://lucide.dev/) — Icons

## License

[MIT](./LICENSE)
