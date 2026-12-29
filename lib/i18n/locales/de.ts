import type { TranslationKey } from "./en"

const de = {
  "common.cancel": "Abbrechen",
  "common.close": "Schließen",
  "common.delete": "Löschen",
  "common.refresh": "Aktualisieren",
  "common.configure": "Konfigurieren",
  "common.remove": "Entfernen",
  "common.loading": "Wird geladen...",
  "common.notConnected": "Nicht verbunden",
  "common.connecting": "Verbinden…",
  "common.connectedTools": "Verbunden · Tools: {count}",
  "common.verifiedTools": "Verifiziert · Tools: {count}",
  "common.toolsHeading": "Tools ({count})",
  "common.enabled": "Aktiviert",
  "common.disabled": "Deaktiviert",
  "common.newMcpServer": "Neuer MCP-Server",
  "common.builtIn": "Integriert",
  "common.notConfigured": "Nicht konfiguriert",
  "common.failedToLoadSettings": "Einstellungen konnten nicht geladen werden.",
  "common.working": "In Arbeit…",
  "common.thinking": "Denkt nach…",
  "common.thoughtComplete": "Nachdenken abgeschlossen",
  "common.openSettings": "Einstellungen öffnen",
  "common.save": "Speichern",
  "common.saved": "Gespeichert",
  "common.saving": "Speichern...",
  "common.confirmDelete": "Löschen bestätigen",
  "common.show": "Anzeigen",
  "common.hide": "Ausblenden",
  "settings.title": "Einstellungen",
  "settings.subtitle":
    "Allgemeine Einstellungen, LLM-Anbieter und MCP-Server konfigurieren",
  "settings.tabsLabel": "Einstellungsbereiche",
  "tab.general": "Allgemein",
  "tab.llm": "LLM-Anbieter",
  "tab.mcp": "MCP-Server",
  "tab.skills": "Skills",
  "tab.agent": "Agent",
  "agent.heading": "Agent",
  "agent.identityLabel": "Identity",
  "agent.identityDescription":
    "Define how the assistant behaves, its tone, and its role. Applied as the base system prompt for every conversation.",
  "agent.identityPlaceholder": "Describe the assistant\x27s identity and instructions…",
  "agent.resetDefault": "Reset to default",
  "skills.heading": "Skills (SKILL.md)",
  "skills.description":
    "Define reusable SKILL.md instructions that the agent can load on demand when relevant.",
  "skills.add": "New Skill",
  "skills.edit": "Edit Skill",
  "skills.empty": "No skills yet. Click \"New Skill\" to create one.",
  "skills.titleLabel": "Title",
  "skills.titlePlaceholder": "e.g. PR Reviewer",
  "skills.descriptionLabel": "Description",
  "skills.descriptionPlaceholder": "Briefly describe when the agent should use this skill",
  "skills.metadataLabel": "Custom metadata",
  "skills.addMetadata": "Add field",
  "skills.metadataKeyPlaceholder": "Key (e.g. author)",
  "skills.metadataValuePlaceholder": "Value",
  "skills.bodyLabel": "Body (Markdown)",
  "skills.bodyPlaceholder": "# Instructions\n\nWrite your SKILL.md guidelines here…",
  "skills.writeTab": "Write",
  "skills.previewTab": "Preview",
  "skills.previewEmpty": "Nothing to preview yet.",
  "skills.titleRequired": "Title is required.",
  "skills.descriptionRequired": "Description is required.",
  "skills.saveError": "Failed to save skills.",
  "skills.enableSkill": "Enable {skill}",
  "skills.deleteConfirm": "Click again to delete",
  "skills.loadedSummary": "Loaded {count} skill(s)",
  "general.heading": "Allgemein",
  "general.autoReadLabel": "Aktuelle Seite automatisch als Kontext lesen",
  "general.autoReadDescription":
    "Hängt den Seiteninhalt des aktiven Tabs automatisch an Nachrichten an und folgt Tab-Wechseln und Navigation. Erfordert die Berechtigung zum Lesen von Seiteninhalten.",
  "general.languageLabel": "Sprache der Oberfläche",
  "general.languageDescription":
    "Standardmäßig wird die Browsersprache verwendet. Nicht unterstützte Browsersprachen fallen auf Englisch zurück.",
  "general.followBrowserLanguage": "Browsersprache folgen",
  "general.currentLanguage": "Aktuelle Oberflächensprache: {language}",
  "general.saveError":
    "Allgemeine Einstellungen konnten nicht gespeichert werden.",
  "llm.sectionTitle": "LLM-Anbieter",
  "llm.providerLabel": "Anbieter",
  "llm.providerAriaLabel": "LLM-Anbieter",
  "llm.providerDocs": "Anbieterdokumentation",
  "llm.apiKeyLabel": "API-Schlüssel",
  "llm.apiKeyOptional": "API-Schlüssel (optional)",
  "llm.getApiKey": "API-Schlüssel benötigt? Einholen bei {provider}",
  "llm.baseUrlLabel": "Basis-URL",
  "llm.baseUrlHelp":
    "HTTPS-Endpunkt, kompatibel mit OpenAI. Der Pfad wird genau wie eingegeben verwendet; es wird kein Suffix angehängt.",
  "llm.azureEndpointLabel": "Ressourcen-Endpunkt",
  "llm.azureEndpointHelp":
    "Azure OpenAI Ressourcen-Endpunkt, z. B. https://your-resource.openai.azure.com.",
  "llm.regionLabel": "AWS-Region",
  "llm.regionHelp":
    "Region, in der bedrock-runtime gehostet wird, z. B. us-east-1.",
  "llm.modelLabel": "Modell-ID",
  "llm.modelHelpDefault": "Die an diesen Anbieter gesendete Modellkennung.",
  "llm.saveError": "Einstellungen konnten nicht gespeichert werden.",
  "llm.recommended": "Empfohlen",
  "provider.openai.description": "Offizielle OpenAI Chat Completions API.",
  "provider.anthropic.description":
    "Verwendet die OpenAI-SDK-Kompatibilitätsschicht von Anthropic für Claude-Modelle.",
  "provider.gemini.description":
    "Verwendet den OpenAI-kompatiblen Endpunkt von Gemini.",
  "provider.xai.description": "xAI Chat Completions API.",
  "provider.azure.description":
    "Azure OpenAI v1 API. Geben Sie den Bereitstellungsnamen als Modell-ID ein.",
  "provider.azure.modelHelp":
    "Verwenden Sie den Azure-Modellbereitstellungsnamen.",
  "provider.bedrock.description":
    "OpenAI-kompatible Bedrock Runtime Chat Completions mit einem Bedrock-API-Schlüssel.",
  "provider.bedrock.modelHelp":
    "Verwenden Sie eine Modell- oder Inferenzprofil-ID, die von bedrock-runtime Chat Completions unterstützt wird.",
  "provider.openrouter.description": "Unified Model Gateway von OpenRouter.",
  "provider.deepseek.description": "DeepSeek Chat Completions API.",
  "provider.modellix.description":
    "Modellix LLM-Gateway. Modell-IDs verwenden das Format provider/name.",
  "provider.modellix.modelHelp":
    "Verwenden Sie eine vollständige Modellix-Modell-ID wie provider/name.",
  "provider.custom.label": "Benutzerdefiniert",
  "provider.custom.description":
    "Jeder HTTPS-Endpunkt, der mit OpenAI Chat Completions kompatibel ist. Der API-Schlüssel ist optional.",
  "provider.custom.modelHelp":
    "Verwenden Sie die genaue Modell-ID, die Ihr Endpunkt erwartet.",
  "mcp.heading": "MCP-Server",
  "mcp.description":
    "Verbinden Sie entfernte MCP-Server über Streamable HTTP. Durch Aktivieren eines Servers wird der Assistent autorisiert, alle seine Tools ohne Bestätigung pro Aufruf zu verwenden. Änderungen an Karten werden automatisch gespeichert; Konfigurationsänderungen erfordern eine Bestätigung.",
  "mcp.addServer": "MCP-Server hinzufügen",
  "mcp.saveError": "MCP-Einstellungen konnten nicht gespeichert werden.",
  "mcp.enableServer": "{server} aktivieren",
  "mcp.enableServerGeneric": "MCP-Server aktivieren",
  "mcp.addApiKeyToEnable":
    "Fügen Sie einen API-Schlüssel hinzu, um diesen Server zu aktivieren.",
  "mcp.apiKeyOptional":
    "API-Schlüssel optional – Sie können diesen Server auch ohne Schlüssel aktivieren.",
  "mcp.refreshTools": "Tools aktualisieren",
  "mcp.refreshToolsTitle": "Tools aktualisieren",
  "mcp.noTools": "Dieser Server meldet keine Tools.",
  "mcp.tavilyApiKeyLabel": "Tavily-API-Schlüssel",
  "mcp.exaApiKeyLabel": "Exa-API-Schlüssel",
  "mcp.exaHelp":
    "Ohne Schlüssel funktionieren Exa-Suche und -Abruf mit einem kostenlosen Ratenlimit. Ein API-Schlüssel schaltet Exa Agent-Tools frei.",
  "mcp.optional": "(optional)",
  "mcp.getApiKey": "API-Schlüssel erhalten",
  "mcp.exaDocs": "Exa MCP-Dokumentation",
  "mcp.tavilyDocs": "Tavily MCP-Dokumentation",
  "mcp.exaKeyPlaceholder": "Ihr Exa-API-Schlüssel",
  "mcp.serverNameLabel": "Servername",
  "mcp.serverNamePlaceholder": "Mein MCP-Server",
  "mcp.serverUrlLabel": "Server-URL",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Header",
  "mcp.queryTitle": "Query-Parameter",
  "mcp.addHeader": "Header hinzufügen",
  "mcp.addQuery": "Query hinzufügen",
  "mcp.noHeaders": "Keine Header konfiguriert.",
  "mcp.noQuery": "Keine Query-Parameter konfiguriert.",
  "mcp.headerNamePlaceholder": "Header-Name",
  "mcp.queryNamePlaceholder": "Query-Name",
  "mcp.valuePlaceholder": "Wert",
  "mcp.entryHeader": "Header",
  "mcp.entryQuery": "Query",
  "mcp.confirmVerify": "Bestätigen & verifizieren",
  "mcp.verifying": "Wird verifiziert…",
  "mcp.confirmHint":
    "Der Server wird kontaktiert und seine Tools werden aktualisiert, um die neuen Einstellungen zu verifizieren. Die gespeicherte Konfiguration wird erst ersetzt, wenn die Verifizierung erfolgreich ist.",
  "mcp.noChanges": "Keine Änderungen",
  "mcp.refreshNeedsConfirm":
    "Bestätigen Sie die Änderungen, bevor Sie die Tools aktualisieren.",
  "mcp.deleteTitle": "Server löschen",
  "mcp.closeEditorAria": "Server-Editor schließen",
  "mcp.verifyFailed":
    "Verifizierung fehlgeschlagen. Die gespeicherte Konfiguration wurde nicht geändert.",
  "mcp.deepseekToolsApiKeyLabel": "DeepSeek-API-Schlüssel",
  "mcp.deepseekToolsHelp":
    "Erforderlich für DeepSeek Search, Fetch und OCR. Anfragen werden direkt von Ihrem Browser an api.deepseek.com gesendet und von DeepSeek abgerechnet.",
  "mcp.deepseekToolsDocs": "DeepSeek-API-Dokumentation",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Tastaturkürzel",
  "sidepanel.settingsTitle": "Einstellungen",
  "sidepanel.clearChatTitle": "Chat leeren",
  "sidepanel.settingsLoadError":
    "Einstellungen konnten nicht geladen werden: {error}",
  "sidepanel.heroTitle": "Hallo! Wie kann ich helfen?",
  "sidepanel.heroDescription":
    "Fragen Sie zu der Seite, die Sie lesen, hängen Sie eine Datei an oder wählen Sie Text als Kontext aus.",
  "sidepanel.providerNotConfigured":
    "Erforderliche Einstellungen ausfüllen, um den Chat zu starten",
  "sidepanel.configureProvider":
    "Konfigurieren Sie {provider}, bevor Sie eine Nachricht senden. {errors}",
  "sidepanel.readPage": "Seite lesen",
  "sidepanel.readCurrentPageTitle": "Aktuelle Seite als Kontext lesen",
  "sidepanel.removePageContextTitle": "Seitenkontext entfernen",
  "sidepanel.removeAttachmentTitle": "Anhang entfernen",
  "sidepanel.removeSelectedTextTitle": "Ausgewählten Textkontext entfernen",
  "sidepanel.dismissMcpWarningTitle": "MCP-Warnung schließen",
  "sidepanel.typeMessagePlaceholder": "Nachricht eingeben...",
  "sidepanel.uploadAttachmentTitle": "Anhang hochladen",
  "sidepanel.llmSettingsRequired": "LLM-Einstellungen erforderlich",
  "sidepanel.requestFailed": "Anfrage fehlgeschlagen",
  "sidepanel.connectingMcp": "MCP-Server werden verbunden…",
  "sidepanel.unavailableMcp":
    "Nicht verfügbare MCP-Server: {servers}. Weitere Details finden Sie in den Einstellungen.",
  "sidepanel.emptyResponse":
    "Entschuldigung, ich habe eine leere Antwort erhalten. Bitte versuchen Sie es erneut.",
  "sidepanel.unknownError": "Ein unbekannter Fehler ist aufgetreten",
  "sidepanel.mcpManagerUnavailable": "MCP-Manager ist nicht verfügbar.",
  "sidepanel.copyTitle": "Kopieren",
  "sidepanel.stepInvalidAction": "Ungültige Aktionsanfrage",
  "sidepanel.runningStep": "{label} wird ausgeführt…",
  "sidepanel.failedStep": "{label} fehlgeschlagen",
  "sidepanel.completedStep": "{label} abgeschlossen",
  "sidepanel.stopGenerating": "Generierung stoppen",
  "sidepanel.stoppedResponse": "Generierung gestoppt",
  "sidepanel.stoppedStep": "{label} gestoppt",
  "sidepanel.toolCallSingle": "1 Tool-Aufruf",
  "sidepanel.toolCallsCount": "{count} Tool-Aufrufe",
  "sidepanel.toolCallsFailed": "{count} fehlgeschlagen",
  "sidepanel.uploadTooLarge": "Datei zu groß. Maximale Größe ist {size}MB.",
  "sidepanel.uploadUnsupported":
    "Nicht unterstützter Dateityp. Bitte laden Sie ein Dokument, ein Bild, eine Audiodatei oder ein Video hoch.",
  "sidepanel.docxInvalid": "Diese DOCX-Datei kann nicht analysiert werden.",
  "sidepanel.docxParseFailed": "DOCX-Inhalt konnte nicht analysiert werden.",
  "sidepanel.uploadNoText":
    "In diesem Dokument wurde kein lesbarer Text gefunden.",
  "sidepanel.uploadReadFailed": "Anhang konnte nicht gelesen werden.",
  "validation.validHttpsUrl":
    "Geben Sie eine gültige URL ein, die mit https:// beginnt.",
  "validation.httpsOnly": "Nur HTTPS-URLs werden unterstützt.",
  "validation.embeddedCredentials":
    "URLs dürfen keine eingebetteten Zugangsdaten enthalten.",
  "validation.noQueryOrHash":
    "URLs dürfen keine Query-Zeichenfolge und keinen Hash enthalten.",
  "validation.baseUrlRequired": "Basis-URL ist erforderlich.",
  "validation.azureEndpointRequired": "Ressourcen-Endpunkt ist erforderlich.",
  "validation.azureDeploymentUrl":
    "Geben Sie den Azure-Ressourcen-Endpunkt ein, nicht eine Bereitstellungs-URL.",
  "validation.azureEndpointPath":
    "Geben Sie das Ressourcen-Stammverzeichnis oder seinen /openai/v1-Endpunkt ein.",
  "validation.awsRegion":
    "Geben Sie eine gültige AWS-Region ein, z. B. us-east-1.",
  "validation.modelRequired": "Modell-ID ist erforderlich.",
  "validation.apiKeyRequired": "API-Schlüssel ist erforderlich.",
  "validation.endpointInvalid": "Endpunktkonfiguration ist ungültig.",
  "validation.serverUrlRequired": "Server-URL ist erforderlich.",
  "validation.mcpHttpsOnly": "Nur HTTPS-MCP-URLs werden unterstützt.",
  "validation.serverEmbeddedCredentials":
    "Server-URLs dürfen keine eingebetteten Zugangsdaten enthalten.",
  "validation.serverNoHash": "Server-URLs dürfen kein Hash-Fragment enthalten.",
  "validation.serverNameRequired": "Servername ist erforderlich.",
  "validation.deepseekToolsKeyRequired":
    "Ein DeepSeek-API-Schlüssel ist erforderlich.",
  "validation.tavilyKeyRequired": "Ein Tavily-API-Schlüssel ist erforderlich.",
  "validation.entryNameRequired": "{kind} {row} benötigt einen Namen.",
  "validation.entryNoLineBreaks":
    "{kind} {row} darf keine Zeilenumbrüche enthalten.",
  "validation.headerInvalidName": "Header {row} hat einen ungültigen Namen.",
  "validation.headerManaged": "Header {name} wird vom MCP-Client verwaltet.",
  "validation.headerDuplicated": "Header {name} ist doppelt vorhanden.",
  "general.followUpLabel": "Folgenachrichten während einer Antwort",
  "general.followUpDescription":
    "Legen Sie fest, was passiert, wenn Sie eine Nachricht senden, während der Assistent noch antwortet. Nachrichten in der Warteschlange werden automatisch gesendet, sobald die aktuelle Antwort beendet ist; sofortiges Senden bricht die aktuelle Antwort ab und sendet die neue Nachricht direkt.",
  "general.followUpQueue":
    "In die Warteschlange einreihen, bis die aktuelle Antwort endet (Standard)",
  "general.followUpInterrupt":
    "Sofort senden und die aktuelle Antwort abbrechen",
  "sidepanel.newChatTitle": "Neuer Chat",
  "sidepanel.conversationsTitle": "Unterhaltungen",
  "sidepanel.noConversations": "Noch keine gespeicherten Unterhaltungen",
  "sidepanel.conversationsLimitHint":
    "Nur die {count} neuesten Unterhaltungen werden lokal gespeichert",
  "sidepanel.queuedHeading":
    "In Warteschlange ({count}) · wird nach dieser Antwort gesendet",
  "sidepanel.removeQueuedTitle": "Nachricht aus der Warteschlange entfernen",
  "llm.discount": "Rabatt",
  "general.shortcutsDescription":
    "Öffnen Sie die Tastenkürzel-Einstellungen von Chrome, um die Tastenkürzel für diese Erweiterung anzupassen.",
  "general.shortcutsOpen": "Tastenkürzel-Einstellungen öffnen",
  "general.voiceHeading": "Voice input (ASR)",
  "general.voiceApiKeyLabel": "DeepSeek ASR API Key",
  "general.voiceApiKeyPlaceholder": "sk-...",
  "general.voiceApiKeyDescription":
    "Used to transcribe voice recordings via DeepSeek ASR (POST /v1/tools/asr). Stored in Chrome sync storage.",
  "sidepanel.voiceModeTitle": "Switch to voice input",
  "sidepanel.textModeTitle": "Switch to text input",
  "sidepanel.voiceStartRecording": "Click to start recording",
  "sidepanel.voiceStopAndSend": "Stop & send",
  "sidepanel.voiceMaxDuration": "Up to {seconds}s",
  "sidepanel.voiceCountdownHint":
    "{seconds}s left · Press Enter or click to stop & send",
  "sidepanel.voiceTranscribing": "Transcribing…",
  "sidepanel.voiceApiKeyMissing":
    "Configure DeepSeek ASR API Key in Settings to use voice input",
  "sidepanel.voiceEmptyResult": "No speech detected. Please try again.",
  "sidepanel.voiceErrorPrefix": "Voice input failed: {error}",
  "sidepanel.voiceCancelRecording": "Cancel recording",
  "sidepanel.slashMcpGroup": "MCP Servers",
  "sidepanel.slashSkillGroup": "Skills",
  "sidepanel.slashEmpty": "No enabled MCP servers or skills match",
  "welcome.title": "Welcome to Sidepanel Agent",
  "welcome.description":
    "Pick an LLM provider and enter your API key and model to start chatting. MCP servers, Skills, and Voice Input are optional and can be set up anytime.",
  "welcome.privacy":
    "All API keys, conversations, and skills stay locally in your browser — never sent to any third-party server.",
  "welcome.openSidepanel": "Open side panel",
  "sidepanel.starterSummarizeTitle": "Summarize this page",
  "sidepanel.starterSummarizeDesc": "Extract the key points from the active tab",
  "sidepanel.starterSummarizePrompt":
    "Please summarize the key points of this page.",
  "sidepanel.starterSlashTitle": "Use / for MCP & Skills",
  "sidepanel.starterSlashDesc": "Pick an enabled server or skill",
  "sidepanel.starterVoiceTitle": "Try voice input",
  "sidepanel.starterVoiceDesc": "Record up to 20s and send automatically",
  "sidepanel.voicePermissionRequired":
    "Please allow microphone access in the newly opened tab, then try again.",
  "micPermission.title": "Microphone Permission",
  "micPermission.requesting":
    "Please click \"Allow\" in the browser prompt to enable voice input.",
  "micPermission.granted":
    "Microphone access granted! You can return to Sidepanel Agent.",
  "micPermission.denied":
    "Microphone access was denied or dismissed. Allow it in Chrome and click below to retry.",
  "micPermission.button": "Grant microphone access",
  "sidepanel.setupProviderSupport":
    "Unterstützt OpenRouter, OpenAI, Anthropic, Gemini und weitere gängige LLM-Anbieter.",
  "mcp.modellixApiKeyLabel": "Modellix-API-Schlüssel",
  "mcp.modellixKeyHelp":
    "Ihr Modellix-API-Schlüssel wird als Bearer-Token gesendet. Erstellen Sie einen in der Modellix-Konsole.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Media Generation MCP-Dokumentation",
  "mcp.decisionMakerDocs": "Decision MCP-Dokumentation",
  "validation.modellixKeyRequired":
    "Ein Modellix-API-Schlüssel ist erforderlich.",
  "mcp.tavilyDescription":
    "Websuche, Inhaltsextraktion, Mapping und Crawling mit Tavily.",
  "mcp.exaDescription": "Websuche, Seitenabruf und Research-Agenten mit Exa.",
  "mcp.deepseekToolsDescription":
    "Suchen, Seiten abrufen und OCR mit den integrierten DeepSeek-Tools.",
  "mcp.mediaGenerationDescription":
    "Bild-, Video- und Audio-Aufgaben mit Modellix erstellen und verfolgen.",
  "mcp.decisionMakerDescription":
    "Modellix Decision System One-Modelle aus dem Chat aufrufen.",
  "mcp.docsDescription": "Modellix-Dokumentation durchsuchen und lesen.",
  "mcp.serverDescriptionLabel": "Beschreibung",
  "mcp.serverDescriptionPlaceholder": "Wofür ist dieser Server?",
  "sidepanel.copyImage": "Bild kopieren",
  "sidepanel.downloadImage": "Bild herunterladen"
} satisfies Record<TranslationKey, string>

export default de
