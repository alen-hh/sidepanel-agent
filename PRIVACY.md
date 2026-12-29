# Privacy Policy — Sidepanel Agent

**Last updated:** December 29, 2026

## Overview

Sidepanel Agent is a Chrome extension that provides a conversational AI assistant in the browser's side panel. This privacy policy explains what data the extension accesses, how it is used, and how it is stored.

## Data Collection

Sidepanel Agent does **not** collect, store, or transmit any personal data to the extension developer. The extension does not have analytics, telemetry, or tracking of any kind.

## Data Usage

### User-Provided Credentials and Server Settings

The extension requires users to provide their own credentials for the services they configure:

- **LLM provider API keys and endpoints** — Used to send chat requests to the LLM provider you selected in Settings (for example OpenAI, Anthropic, Gemini, xAI, Microsoft Azure, AWS Bedrock, OpenRouter, DeepSeek, Modellix, or a custom HTTPS endpoint you specify).
- **MCP server credentials** — Used to authenticate with remote MCP servers you enable, including the built-in Tavily MCP server (`mcp.tavily.com`) with Bearer authentication, the built-in Exa MCP server (`mcp.exa.ai`) with an optional `x-api-key` header, the built-in Modellix MCP servers (`tool.modellix.ai`) for Media Generation and Decision Maker with Bearer authentication, the built-in DeepSeek Tools provider (`api.deepseek.com`) with Bearer authentication, and any custom Streamable HTTP MCP server you configure with custom headers or query parameters.
- **Voice input (ASR) API key** — If you configure a DeepSeek ASR API key in General settings, it is used solely to transcribe voice recordings via `https://api.deepseek.com/v1/tools/asr` with Bearer authentication.

These settings are stored locally in the browser using `chrome.storage.sync`, which syncs across the user's signed-in Chrome browsers. Credentials are **never** sent to any server other than the LLM endpoint or MCP server you configured.

After upgrading from an earlier version, legacy settings stored under `apiKeys` are migrated into the new `llmSettings` and `mcpSettings` storage keys, and the old `apiKeys` entry is removed once migration succeeds.

### Chat Messages

When the user sends a message, the conversation history (including user messages and assistant responses) is sent to the LLM endpoint you configured to generate a response. This data is:

- Transmitted directly from the user's browser to your configured LLM provider or custom endpoint
- Subject to the privacy policy of that provider
- Saved locally in `chrome.storage.local` on this device as the **10 most recent conversations** so they can be reopened from the side panel; this local history is not synced across devices and is never sent to any extension-developer server
- Older conversations beyond the 10 most recent are discarded from local storage; any saved conversation can be deleted from the side panel history list, and uninstalling the extension removes all of it

### Local Attachments

The extension allows users to attach one local file as optional context for a message. Supported files are documents (`.txt`, `.md`, `.doc`, `.docx`, max 2MB), images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, max 10MB), audio (`.mp3`, `.wav`, `.m4a`, `.aac`, `.ogg`, `.flac`, `.webm`, max 25MB), and video (`.mp4`, `.webm`, `.mov`, max 25MB). Attachment processing behavior:

- The selected file is read locally in the browser extension context: document text is extracted locally, and media files are encoded in memory as base64 data URLs
- Images copied to the clipboard can be pasted into the message box; the extension only reads clipboard content when you explicitly paste into the message box, and the pasted image is processed locally like a selected image file
- The attachment is included in the user message only when the user explicitly sends that message
- Attachment content is transmitted to your configured LLM endpoint as part of the chat request when included by the user: documents as extracted text, and images, audio, and video as native OpenAI Chat Completions content parts. Whether a model accepts a given media type depends on its multimodal support
- Attachment files and extracted content are **not** sent to any server controlled by the extension developer
- Attachment context is kept in memory for the current side panel session, except that extracted document text (truncated) may be saved locally as part of the conversation history; image, audio, and video data is not persisted in conversation history

### Page and Selected Text Context

The extension can use page content and highlighted text as optional chat context.

- **Automatic page context** — Controlled by the **Automatically read current page as context** setting in General, enabled by default. When enabled, the extension reads the active tab's page content locally when the side panel loads, on tab switches and navigation, after sending a message, and when the user clicks **Read Page**. Removing the context pauses automatic reading until the next tab switch, navigation, refresh, **Read Page**, or re-enabling the setting. Disabling the setting stops automatic reading.
- **Selected text** — Only the most recent selected snippet is kept (new selections replace previous ones).
- Page content and selected text are kept in memory for the current side panel session and may be saved locally (truncated) as part of the conversation history for the 10 most recent conversations.
- Context is attached to the user message only when the user sends that message, and is then transmitted to the configured LLM endpoint as part of the chat request.
- Context is **not** sent to any server controlled by the extension developer.

### MCP Tools

Settings includes remote MCP servers and built-in tool providers such as DeepSeek Tools. The extension only contacts servers you explicitly enable, refresh, or confirm configuration changes for.

- When you click **Confirm & verify** in the server editor, the extension contacts that server's HTTPS endpoint to fetch its tool list and protocol version to validate the draft settings. For the built-in DeepSeek Tools provider, this verification checks the API key with `GET https://api.deepseek.com/models`. The saved configuration is replaced only if verification succeeds; on failure, the previous configuration and connection remain unchanged. New custom servers are not saved before confirmation.
- When a server is enabled or refreshed, the extension contacts its HTTPS endpoint to discover its tools and protocol version.
- When the assistant requests a tool call, the tool name and arguments are sent directly from the user's browser to the configured MCP server, and the result is returned to the conversation.
- For the built-in Tavily server, requests go to `mcp.tavily.com` with your Tavily API key. For the built-in Exa server, requests go to `mcp.exa.ai`; it is enabled by default so keyless search and fetch work out of the box, and your Exa API key is sent as the `x-api-key` header only when configured. For the built-in Modellix Media Generation and Decision Maker servers, requests go to `tool.modellix.ai` (`/mcp/media` and `/mcp/decision`) with your Modellix API key as a Bearer token, and tool inputs such as media prompts, file uploads, or decision requests are sent to Modellix for processing. The built-in Media Generation Docs server sends requests to `docs.modellix.ai/mcp` with no API key. For the built-in DeepSeek Tools provider, requests go directly from your browser to `api.deepseek.com` (`/v1/tools/search`, `/v1/tools/fetch`, and `/v1/tools/ocr`) with your DeepSeek API key as a Bearer token; tool inputs such as search queries, page URLs, and OCR files are sent to DeepSeek for processing, and the extension sends no local stdio process. For custom servers, any configured headers and query parameters are sent to that server.
- Server-discovered tool descriptions and tool results may be included in subsequent LLM requests so the model can continue the task.
- MCP server settings and credentials are stored in `chrome.storage.sync`.
- MCP servers are third parties; review their privacy policies before enabling them.

### Voice Input (ASR)

The side panel offers optional voice input powered by DeepSeek ASR:

- Microphone access is only requested when you use voice input, via a dedicated extension tab (`tabs/mic-permission.tsx`).
- Audio is recorded locally in memory only while you are actively recording (up to 20 seconds, 16 kHz mono WAV, max 8 MiB).
- When you stop recording, the WAV audio blob is sent directly from your browser to `https://api.deepseek.com/v1/tools/asr` with your configured DeepSeek ASR API key. The audio is **not** saved locally and is **not** sent to any server controlled by the extension developer.
- The returned transcription text is sent as a normal user message to your configured LLM endpoint.

### Skills and Agent Identity

- **Skills (`SKILL.md`)** — Custom reusable instructions created in the **Skills** tab are stored locally on this device in `chrome.storage.local` under the `skills` key and are not synced across devices. When the assistant loads an enabled skill during a conversation, its formatted `SKILL.md` content is included in subsequent requests to your configured LLM endpoint.
- **Agent Identity (`systemPrompt`)** — Any custom system prompt entered in the **Agent** tab is stored in `chrome.storage.sync` as part of `generalSettings` and sent as the base system prompt with chat requests to your configured LLM endpoint.

### Model Configuration

Your selected provider, API keys (LLM and DeepSeek ASR), model IDs, related endpoint settings, your MCP server configuration, Agent identity (`systemPrompt`), and General settings (automatic page reading preference, follow-up message behavior, and interface language) are stored locally using `chrome.storage.sync`. Conversation history (up to the 10 most recent conversations) and Skills are stored separately on this device in `chrome.storage.local` and are not synced. No configuration data is sent to any external server other than as part of requests to the services you configured.

## Permissions

The extension requests the following Chrome permissions:

- **`sidePanel`** — Required to display the chat interface in the browser's side panel.
- **`storage`** — Required to persist user settings (General settings, LLM provider settings, and MCP server settings) across sessions using `chrome.storage.sync`, and to keep the 10 most recent conversations locally using `chrome.storage.local`.
- **`activeTab`** — Required to access the currently active tab after user-initiated interactions so the extension can capture page context (such as "Read Page" text extraction) for chat.
- **`scripting`** — Required to run lightweight page-side scripts for context features, including page text extraction (both manual and automatic page reading when enabled) and selected-text capture.
- **`host_permissions` (`https://*/*`)** — Required to make HTTPS requests to the LLM provider endpoints and remote MCP servers you configure from the extension context, and to run page-context scripts on HTTPS pages.

## Data Retention

- **Chat messages** are held in memory during the active session and persisted locally in `chrome.storage.local` as part of the **10 most recent conversations**. Older conversations beyond the 10 most recent are discarded; you can delete any saved conversation from the history list or remove all data by uninstalling the extension.
- **Voice recordings** are held in memory only while recording and uploading to DeepSeek ASR; they are discarded immediately after transcription and are never persisted locally.
- **Skills (`SKILL.md`)** are stored locally on this device in `chrome.storage.local` until you delete them or uninstall the extension.
- **Uploaded attachment context** is held in memory only for the active side panel session. The composer attachment is cleared after sending, removal, or panel close; the copy attached to a sent message remains in the in-memory conversation history so follow-up messages include it, and is cleared when the chat is cleared or the panel closes.
- **Selected text context** is held in memory only for the active side panel session and is cleared after replacement, sending, removal, or panel close.
- **Page context** (manual or automatic) is held in memory only for the active side panel session and is replaced on tab changes or refresh, after sending, on removal, or when the panel closes.
- **API keys, provider settings, MCP server settings, Agent identity (`systemPrompt`), and General settings** are stored in `chrome.storage.sync` until the user removes them or uninstalls the extension.
- **Conversation history** is stored only on the local device in `chrome.storage.local` and keeps at most the 10 most recent conversations; older ones are replaced, and any conversation can be deleted from the side panel history list.

## Third-Party Services

This extension communicates only with the services you configure:

| Service | Purpose | Privacy Policy |
| --- | --- | --- |
| Your selected LLM provider (for example OpenAI, Anthropic, Gemini, xAI, Microsoft Azure, AWS Bedrock, OpenRouter, DeepSeek, Modellix, or a custom endpoint) | AI model inference | See the privacy policy of the provider you configure. For example, [OpenRouter's privacy policy](https://openrouter.ai/privacy) |
| Enabled MCP servers (including the built-in Exa MCP at `mcp.exa.ai`, enabled by default, the built-in Tavily MCP at `mcp.tavily.com` when enabled, and the built-in Modellix MCP servers at `tool.modellix.ai` and `docs.modellix.ai` when enabled) | External tools, web search, and media generation | See the privacy policy of each server you enable. For example, [Tavily's privacy policy](https://tavily.com/privacy); for Exa, see [exa.ai](https://exa.ai); for Modellix, see [modellix.ai](https://modellix.ai) |
| Built-in DeepSeek Tools & ASR (`api.deepseek.com`) | Web search, page fetch, OCR, and voice transcription (ASR) | See the privacy policy published by DeepSeek |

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
