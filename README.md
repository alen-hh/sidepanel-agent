# Sidepanel Agent

A Chrome extension that puts a conversational AI assistant in your browser's side panel. Chat with AI models, read the current page, upload documents, and call remote MCP tools — all without leaving your current tab.

## Features

- **Side Panel Chat** — Click the extension icon to open an AI chat in the browser side panel
- **Streaming Responses** — Token-by-token streaming output with Markdown rendering (code blocks, tables, lists, etc.). When MCP tools are available, the final answer is buffered and shown once the tool steps finish
- **Multiple LLM Providers** — OpenAI, Anthropic, Gemini, xAI, Microsoft Azure, AWS Bedrock, OpenRouter, DeepSeek, Modellix, or any HTTPS OpenAI-compatible endpoint
- **Text-Action Agent Loop** — The assistant calls MCP tools through plain-text action blocks instead of vendor-native tool calling, so every provider works the same way
- **MCP Tools** — Connect remote MCP servers over Streamable HTTP. Includes a built-in Tavily MCP server (disabled by default)
- **Prompt Context XML** — Page content, uploaded documents, and selected text are wrapped in XML tags with the user message in a separate `<user_message>` tag
- **Page Context** — Read the current tab's page content as context for your message. The text is extracted from the page body (HTML/CSS/JS tags stripped), displayed as a compact widget showing the page's favicon and title, and automatically included in the user message sent to the model
- **Selected Text Context** — Highlight text on any page to automatically capture it as message context; new selections replace previous ones so only the latest selected snippet is used
- **Document Context Upload** — Upload one local document (`.txt`, `.md`, `.doc`, `.docx`, max 2MB), extract readable text, and include it as additional context in your next user message
- **Reasoning Status** — When a provider returns reasoning content, the side panel shows a thinking status. No thinking or effort parameters are sent
- **Copy Messages** — One-click copy of raw Markdown content from assistant responses

## Getting Started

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

Click the ⚙️ settings icon in the side panel header (or right-click the extension icon → Options) to configure:

### LLM Providers

Choose a provider from the dropdown, fill in its fields, and click **Save**. Each provider keeps its own saved configuration, and unsaved edits are kept as drafts while you switch between providers.

| Provider | Required fields | Extra field |
| --- | --- | --- |
| OpenAI | API Key, Model ID | — |
| Anthropic | API Key, Model ID | — |
| Gemini | API Key, Model ID | — |
| xAI | API Key, Model ID | — |
| Microsoft Azure | API Key, Model ID (deployment name) | Resource Endpoint |
| AWS Bedrock | API Key (Bedrock API key), Model ID | AWS Region |
| OpenRouter | API Key, Model ID | — |
| DeepSeek | API Key, Model ID | — |
| Modellix | API Key, Model ID | — |
| Custom | Model ID (API Key optional) | HTTPS Base URL |

Notes:

- All providers use Chat Completions compatible HTTPS endpoints. The extension never sends `tools`, `tool_choice`, tool call history, or thinking/effort parameters.
- Azure resource endpoints are normalized to `https://<resource>/openai/v1/`.
- AWS Bedrock uses `https://bedrock-runtime.<region>.amazonaws.com/openai/v1/`.
- The Custom Base URL is used exactly as entered; no `/v1` suffix is added automatically.
- If you used an earlier version with the single OpenRouter key and model, those values are migrated to the OpenRouter provider, and any old Tavily API key is carried over to the built-in Tavily MCP server. The built-in Tavily server stays disabled until you enable it.

### MCP Servers

Settings includes an **MCP Servers** section. Only remote Streamable HTTP servers are supported.

- **Built-in Tavily** — Uses `https://mcp.tavily.com/mcp/` with `Authorization: Bearer <apiKey>`. A Tavily API key is required before the server can be enabled. It is disabled by default.
- **Custom servers** — Enter a name and an HTTPS URL, optionally add authentication headers and query parameters, then toggle the server on or click **Refresh tools**. The card shows the negotiated protocol version and the server's tool list.
- **Saving** — MCP server settings save automatically after you stop editing.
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
    <selection title="Example" url="https://example.com"><![CDATA[...]]></selection>
</context>
<user_message><![CDATA[user text]]></user_message>
```


## Security and Usability

- **No product account required** — You can use Sidepanel Agent directly with your own provider API keys, without registering or logging into a separate Sidepanel Agent account.
- **Chrome account-level sync** — API keys, MCP server settings, and model settings are stored in `chrome.storage.sync`, so your configuration follows your signed-in Chrome profile across devices.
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
