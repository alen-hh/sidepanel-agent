# Privacy Policy — Sidepanel Agent

**Last updated:** December 25, 2026

## Overview

Sidepanel Agent is a Chrome extension that provides a conversational AI assistant in the browser's side panel. This privacy policy explains what data the extension accesses, how it is used, and how it is stored.

## Data Collection

Sidepanel Agent does **not** collect, store, or transmit any personal data to the extension developer. The extension does not have analytics, telemetry, or tracking of any kind.

## Data Usage

### User-Provided Credentials and Server Settings

The extension requires users to provide their own credentials for the services they configure:

- **LLM provider API keys and endpoints** — Used to send chat requests to the LLM provider you selected in Settings (for example OpenAI, Anthropic, Gemini, xAI, Microsoft Azure, AWS Bedrock, OpenRouter, DeepSeek, Modellix, or a custom HTTPS endpoint you specify).
- **MCP server credentials** — Used to authenticate with remote MCP servers you enable, including the built-in Tavily MCP server (`mcp.tavily.com`) and any custom Streamable HTTP MCP server you configure with custom headers or query parameters.

These settings are stored locally in the browser using `chrome.storage.sync`, which syncs across the user's signed-in Chrome browsers. Credentials are **never** sent to any server other than the LLM endpoint or MCP server you configured.

After upgrading from an earlier version, legacy settings stored under `apiKeys` are migrated into the new `llmSettings` and `mcpSettings` storage keys, and the old `apiKeys` entry is removed once migration succeeds.

### Chat Messages

When the user sends a message, the conversation history (including user messages and assistant responses) is sent to the LLM endpoint you configured to generate a response. This data is:

- Transmitted directly from the user's browser to your configured LLM provider or custom endpoint
- Subject to the privacy policy of that provider
- **Not** stored persistently by the extension — conversations exist only in memory and are lost when the side panel is closed

### Local Document Uploads

The extension allows users to upload one local document (`.txt`, `.md`, `.doc`, `.docx`) as optional context for a message. Document processing behavior:

- The selected file is read locally in the browser extension context
- Extracted text is attached to the user message only when the user explicitly sends that message
- Document content is transmitted to your configured LLM endpoint as part of the chat request when included by the user
- Document files and extracted text are **not** sent to any server controlled by the extension developer
- Uploaded document context is kept in memory only for the current side panel session unless removed earlier by the user

### Page and Selected Text Context

When the user reads the current page or highlights text on a web page, the extension can use that content as optional chat context. This behavior:

- Only the most recent selected snippet is kept (new selections replace previous ones)
- Context is attached to the user message only when the user explicitly sends that message
- Context is transmitted to your configured LLM endpoint as part of the chat request when included by the user
- Context is **not** sent to any server controlled by the extension developer
- Context is kept in memory only for the current side panel session unless removed earlier by the user

### MCP Tools

Settings includes remote MCP servers. Only servers you explicitly enable are contacted.

- When a server is enabled or refreshed, the extension contacts its HTTPS endpoint to discover its tools and protocol version.
- When the assistant requests a tool call, the tool name and arguments are sent directly from the user's browser to the configured MCP server, and the result is returned to the conversation.
- For the built-in Tavily server, requests go to `mcp.tavily.com` with your Tavily API key. For custom servers, any configured headers and query parameters are sent to that server.
- Server-discovered tool descriptions and tool results may be included in subsequent LLM requests so the model can continue the task.
- MCP server settings and credentials are stored in `chrome.storage.sync`.
- MCP servers are third parties; review their privacy policies before enabling them.

### Model Configuration

Your selected provider, API keys, model IDs, and related endpoint settings, along with your MCP server configuration, are stored locally using `chrome.storage.sync`. No configuration data is sent to any external server other than as part of requests to the services you configured.

## Permissions

The extension requests the following Chrome permissions:

- **`sidePanel`** — Required to display the chat interface in the browser's side panel.
- **`storage`** — Required to persist user settings (LLM provider settings and MCP server settings) across sessions using `chrome.storage.sync`.
- **`activeTab`** — Required to access the currently active tab only after user-initiated interactions so the extension can capture page context (such as "Read Page" text extraction) for chat.
- **`scripting`** — Required to run lightweight page-side scripts for context features, including page text extraction and selected-text capture.
- **`host_permissions` (`https://*/*`)** — Required to make HTTPS requests to the LLM provider endpoints and remote MCP servers you configure from the extension context.

## Data Retention

- **Chat messages** are held in memory only and are not persisted. Closing the side panel or clicking "Clear Chat" permanently deletes all conversation data.
- **Uploaded document context** is held in memory only for the active side panel session and is cleared after sending, removal, or panel close.
- **Selected text context** is held in memory only for the active side panel session and is cleared after replacement, sending, removal, or panel close.
- **API keys, provider settings, and MCP server settings** are stored in `chrome.storage.sync` until the user removes them or uninstalls the extension.

## Third-Party Services

This extension communicates only with the services you configure:

| Service | Purpose | Privacy Policy |
| --- | --- | --- |
| Your selected LLM provider (for example OpenAI, Anthropic, Gemini, xAI, Microsoft Azure, AWS Bedrock, OpenRouter, DeepSeek, Modellix, or a custom endpoint) | AI model inference | See the privacy policy of the provider you configure. For example, [OpenRouter's privacy policy](https://openrouter.ai/privacy) |
| Enabled MCP servers (including Tavily MCP at `mcp.tavily.com` when enabled) | External tools and web search | See the privacy policy of each server you enable. For example, [Tavily's privacy policy](https://tavily.com/privacy) |

## Data Security

- All API and MCP communications use HTTPS encryption.
- API keys and MCP credentials are stored in Chrome's built-in sync storage (`chrome.storage.sync`).
- No data is sent to any server controlled by the extension developer.

## Children's Privacy

This extension is not directed at children under the age of 13 and does not knowingly collect any personal information from children.

## Changes to This Policy

This privacy policy may be updated from time to time. Any changes will be reflected in the "Last updated" date at the top of this document.

## Contact

If you have any questions about this privacy policy, please open an issue on the project's GitHub repository or contact:

**Alen Hu** — huhaoyue0220@gmail.com
