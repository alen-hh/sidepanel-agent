import type { TranslationKey } from "./en"

const it = {
  "common.cancel": "Annulla",
  "common.close": "Chiudi",
  "common.delete": "Elimina",
  "common.refresh": "Aggiorna",
  "common.configure": "Configura",
  "common.remove": "Rimuovi",
  "common.loading": "Caricamento...",
  "common.notConnected": "Non connesso",
  "common.connecting": "Connessione…",
  "common.connectedTools": "Connesso · Strumenti: {count}",
  "common.verifiedTools": "Verificato · Strumenti: {count}",
  "common.toolsHeading": "Strumenti ({count})",
  "common.enabled": "Attivato",
  "common.disabled": "Disattivato",
  "common.newMcpServer": "Nuovo server MCP",
  "common.builtIn": "Integrato",
  "common.notConfigured": "Non configurato",
  "common.failedToLoadSettings": "Impossibile caricare le impostazioni.",
  "common.working": "In corso…",
  "common.thinking": "Pensando…",
  "common.thoughtComplete": "Ragionamento completato",
  "common.openSettings": "Apri impostazioni",
  "common.save": "Salva",
  "common.saved": "Salvato",
  "common.saving": "Salvataggio...",
  "common.confirmDelete": "Conferma eliminazione",
  "common.show": "Mostra",
  "common.hide": "Nascondi",
  "settings.title": "Impostazioni",
  "settings.subtitle":
    "Configura preferenze generali, provider LLM e server MCP",
  "settings.tabsLabel": "Sezioni impostazioni",
  "tab.general": "Generale",
  "tab.llm": "Provider LLM",
  "tab.mcp": "Server MCP",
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
  "general.heading": "Generale",
  "general.autoReadLabel":
    "Leggi automaticamente la pagina corrente come contesto",
  "general.autoReadDescription":
    "Allega automaticamente il contenuto della scheda attiva ai messaggi, seguendo cambi di scheda e navigazione. Richiede l'autorizzazione a leggere il contenuto della pagina.",
  "general.languageLabel": "Lingua dell'interfaccia",
  "general.languageDescription":
    "Per impostazione predefinita viene usata la lingua del browser. Le lingue del browser non supportate ricadono sull'inglese.",
  "general.followBrowserLanguage": "Segui la lingua del browser",
  "general.currentLanguage": "Lingua attuale dell'interfaccia: {language}",
  "general.saveError": "Impossibile salvare le impostazioni generali.",
  "llm.sectionTitle": "Provider LLM",
  "llm.providerLabel": "Provider",
  "llm.providerAriaLabel": "Provider LLM",
  "llm.providerDocs": "Documentazione del provider",
  "llm.apiKeyLabel": "Chiave API",
  "llm.apiKeyOptional": "Chiave API (facoltativa)",
  "llm.getApiKey": "Ti serve una chiave API? Ottienine una da {provider}",
  "llm.baseUrlLabel": "URL di base",
  "llm.baseUrlHelp":
    "Endpoint HTTPS compatibile con OpenAI. Il percorso viene usato esattamente come inserito; non viene aggiunto alcun suffisso.",
  "llm.azureEndpointLabel": "Endpoint risorsa",
  "llm.azureEndpointHelp":
    "Endpoint risorsa Azure OpenAI, ad esempio https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Regione AWS",
  "llm.regionHelp": "Regione che ospita bedrock-runtime, ad esempio us-east-1.",
  "llm.modelLabel": "ID modello",
  "llm.modelHelpDefault":
    "L'identificatore del modello inviato a questo provider.",
  "llm.saveError": "Impossibile salvare le impostazioni.",
  "llm.recommended": "Consigliato",
  "provider.openai.description": "API Chat Completions ufficiale di OpenAI.",
  "provider.anthropic.description":
    "Usa il livello di compatibilità dell'SDK OpenAI di Anthropic per i modelli Claude.",
  "provider.gemini.description":
    "Usa l'endpoint compatibile con OpenAI di Gemini.",
  "provider.xai.description": "API Chat Completions di xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Inserisci il nome della distribuzione come ID modello.",
  "provider.azure.modelHelp":
    "Usa il nome della distribuzione del modello Azure.",
  "provider.bedrock.description":
    "Chat Completions compatibile con OpenAI di Bedrock Runtime con una chiave API Bedrock.",
  "provider.bedrock.modelHelp":
    "Usa un ID modello o profilo di inferenza supportato da Chat Completions di bedrock-runtime.",
  "provider.openrouter.description": "Gateway unificato di modelli OpenRouter.",
  "provider.deepseek.description": "API Chat Completions di DeepSeek.",
  "provider.modellix.description":
    "Gateway LLM Modellix. Gli ID modello usano il formato provider/name.",
  "provider.modellix.modelHelp":
    "Usa un ID modello Modellix completo come provider/name.",
  "provider.custom.label": "Personalizzato",
  "provider.custom.description":
    "Qualsiasi endpoint HTTPS compatibile con Chat Completions di OpenAI. La chiave API è facoltativa.",
  "provider.custom.modelHelp":
    "Usa l'ID modello esatto previsto dal tuo endpoint.",
  "mcp.heading": "Server MCP",
  "mcp.description":
    "Connetti server MCP remoti tramite Streamable HTTP. L'attivazione di un server autorizza l'assistente a usare tutti i suoi strumenti senza conferma per chiamata. Le modifiche sulle schede vengono salvate automaticamente; le modifiche di configurazione richiedono conferma.",
  "mcp.addServer": "Aggiungi server MCP",
  "mcp.saveError": "Impossibile salvare le impostazioni MCP.",
  "mcp.enableServer": "Attiva {server}",
  "mcp.enableServerGeneric": "Attiva server MCP",
  "mcp.addApiKeyToEnable":
    "Aggiungi una chiave API per attivare questo server.",
  "mcp.apiKeyOptional":
    "Chiave API facoltativa: puoi attivare questo server senza.",
  "mcp.refreshTools": "Aggiorna strumenti",
  "mcp.refreshToolsTitle": "Aggiorna strumenti",
  "mcp.noTools": "Nessuno strumento segnalato da questo server.",
  "mcp.tavilyApiKeyLabel": "Chiave API Tavily",
  "mcp.exaApiKeyLabel": "Chiave API Exa",
  "mcp.exaHelp":
    "Senza una chiave, ricerca e recupero Exa funzionano con un limite di frequenza gratuito. Una chiave API sblocca gli strumenti di Exa Agent.",
  "mcp.optional": "(facoltativo)",
  "mcp.getApiKey": "Ottieni una chiave API",
  "mcp.exaDocs": "Documentazione Exa MCP",
  "mcp.tavilyDocs": "Documentazione Tavily MCP",
  "mcp.exaKeyPlaceholder": "La tua chiave API Exa",
  "mcp.serverNameLabel": "Nome del server",
  "mcp.serverNamePlaceholder": "Il mio server MCP",
  "mcp.serverUrlLabel": "URL del server",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Intestazioni",
  "mcp.queryTitle": "Parametri di query",
  "mcp.addHeader": "Aggiungi intestazione",
  "mcp.addQuery": "Aggiungi parametro",
  "mcp.noHeaders": "Nessuna intestazione configurata.",
  "mcp.noQuery": "Nessun parametro di query configurato.",
  "mcp.headerNamePlaceholder": "Nome intestazione",
  "mcp.queryNamePlaceholder": "Nome parametro",
  "mcp.valuePlaceholder": "Valore",
  "mcp.entryHeader": "Intestazione",
  "mcp.entryQuery": "Parametro",
  "mcp.confirmVerify": "Conferma e verifica",
  "mcp.verifying": "Verifica…",
  "mcp.confirmHint":
    "Il server viene contattato e i suoi strumenti vengono aggiornati per verificare le nuove impostazioni. La configurazione salvata viene sostituita solo dopo il successo della verifica.",
  "mcp.noChanges": "Nessuna modifica",
  "mcp.refreshNeedsConfirm":
    "Conferma le modifiche prima di aggiornare gli strumenti.",
  "mcp.deleteTitle": "Elimina server",
  "mcp.closeEditorAria": "Chiudi editor del server",
  "mcp.verifyFailed":
    "Verifica non riuscita. La configurazione salvata non è stata modificata.",
  "mcp.deepseekToolsApiKeyLabel": "Chiave API DeepSeek",
  "mcp.deepseekToolsHelp":
    "Necessaria per chiamare ricerca, recupero e OCR di DeepSeek. Le richieste partono direttamente dal browser verso api.deepseek.com e vengono addebitate da DeepSeek.",
  "mcp.deepseekToolsDocs": "Documentazione API di DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Scorciatoie da tastiera",
  "sidepanel.settingsTitle": "Impostazioni",
  "sidepanel.clearChatTitle": "Cancella chat",
  "sidepanel.settingsLoadError":
    "Impossibile caricare le impostazioni: {error}",
  "sidepanel.heroTitle": "Ciao! Come posso aiutarti?",
  "sidepanel.heroDescription":
    "Chiedi della pagina che stai leggendo, allega un file o seleziona testo da includere come contesto.",
  "sidepanel.providerNotConfigured":
    "Completa le impostazioni necessarie per iniziare a chattare",
  "sidepanel.configureProvider":
    "Configura {provider} prima di inviare un messaggio. {errors}",
  "sidepanel.readPage": "Leggi pagina",
  "sidepanel.readCurrentPageTitle": "Leggi la pagina corrente come contesto",
  "sidepanel.removePageContextTitle": "Rimuovi contesto pagina",
  "sidepanel.removeAttachmentTitle": "Rimuovi allegato",
  "sidepanel.removeSelectedTextTitle": "Rimuovi contesto del testo selezionato",
  "sidepanel.dismissMcpWarningTitle": "Chiudi avviso MCP",
  "sidepanel.typeMessagePlaceholder": "Scrivi un messaggio...",
  "sidepanel.uploadAttachmentTitle": "Carica allegato",
  "sidepanel.llmSettingsRequired": "Impostazioni LLM richieste",
  "sidepanel.requestFailed": "Richiesta non riuscita",
  "sidepanel.connectingMcp": "Connessione ai server MCP…",
  "sidepanel.unavailableMcp":
    "Server MCP non disponibili: {servers}. Controlla le impostazioni per i dettagli.",
  "sidepanel.emptyResponse":
    "Mi dispiace, ho ricevuto una risposta vuota. Riprova.",
  "sidepanel.unknownError": "Si è verificato un errore sconosciuto",
  "sidepanel.mcpManagerUnavailable": "Il gestore MCP non è disponibile.",
  "sidepanel.copyTitle": "Copia",
  "sidepanel.stepInvalidAction": "Richiesta di azione non valida",
  "sidepanel.runningStep": "Esecuzione di {label}…",
  "sidepanel.failedStep": "{label} non riuscito",
  "sidepanel.completedStep": "{label} completato",
  "sidepanel.stopGenerating": "Interrompi generazione",
  "sidepanel.stoppedResponse": "Generazione interrotta",
  "sidepanel.stoppedStep": "{label} interrotto",
  "sidepanel.toolCallSingle": "1 chiamata strumento",
  "sidepanel.toolCallsCount": "{count} chiamate strumento",
  "sidepanel.toolCallsFailed": "{count} non riuscite",
  "sidepanel.uploadTooLarge":
    "File troppo grande. La dimensione massima è {size}MB.",
  "sidepanel.uploadUnsupported":
    "Tipo di file non supportato. Carica un documento, un'immagine, un file audio o un video.",
  "sidepanel.docxInvalid": "Impossibile analizzare questo file DOCX.",
  "sidepanel.docxParseFailed": "Impossibile analizzare il contenuto DOCX.",
  "sidepanel.uploadNoText":
    "Nessun testo leggibile trovato in questo documento.",
  "sidepanel.uploadReadFailed": "Impossibile leggere l'allegato.",
  "validation.validHttpsUrl": "Inserisci un URL valido che inizi con https://.",
  "validation.httpsOnly": "Sono supportati solo URL HTTPS.",
  "validation.embeddedCredentials":
    "Gli URL non devono contenere credenziali incorporate.",
  "validation.noQueryOrHash":
    "Gli URL non devono contenere query string o hash.",
  "validation.baseUrlRequired": "L'URL di base è obbligatorio.",
  "validation.azureEndpointRequired": "L'endpoint risorsa è obbligatorio.",
  "validation.azureDeploymentUrl":
    "Inserisci l'endpoint risorsa Azure, non un URL di distribuzione.",
  "validation.azureEndpointPath":
    "Inserisci la radice della risorsa o il suo endpoint /openai/v1.",
  "validation.awsRegion": "Inserisci una regione AWS valida come us-east-1.",
  "validation.modelRequired": "L'ID modello è obbligatorio.",
  "validation.apiKeyRequired": "La chiave API è obbligatoria.",
  "validation.endpointInvalid": "La configurazione dell'endpoint non è valida.",
  "validation.serverUrlRequired": "L'URL del server è obbligatorio.",
  "validation.mcpHttpsOnly": "Sono supportati solo URL MCP HTTPS.",
  "validation.serverEmbeddedCredentials":
    "Gli URL del server non devono contenere credenziali incorporate.",
  "validation.serverNoHash":
    "Gli URL del server non devono contenere frammenti hash.",
  "validation.serverNameRequired": "Il nome del server è obbligatorio.",
  "validation.deepseekToolsKeyRequired":
    "È necessaria una chiave API DeepSeek.",
  "validation.tavilyKeyRequired": "È richiesta una chiave API Tavily.",
  "validation.entryNameRequired": "{kind} {row} richiede un nome.",
  "validation.entryNoLineBreaks":
    "{kind} {row} non può contenere interruzioni di riga.",
  "validation.headerInvalidName": "L'intestazione {row} ha un nome non valido.",
  "validation.headerManaged": "L'intestazione {name} è gestita dal client MCP.",
  "validation.headerDuplicated": "L'intestazione {name} è duplicata.",
  "general.followUpLabel": "Messaggi di follow-up durante la risposta",
  "general.followUpDescription":
    "Scegli cosa succede quando invii un messaggio mentre l'assistente sta ancora rispondendo. I messaggi in coda vengono inviati automaticamente al termine della risposta corrente; l'invio immediato interrompe la risposta corrente e invia il nuovo messaggio.",
  "general.followUpQueue":
    "Metti in coda fino al termine della risposta corrente (predefinito)",
  "general.followUpInterrupt": "Invia subito e interrompi la risposta corrente",
  "sidepanel.newChatTitle": "Nuova chat",
  "sidepanel.conversationsTitle": "Conversazioni",
  "sidepanel.noConversations": "Nessuna conversazione salvata",
  "sidepanel.conversationsLimitHint":
    "Solo le {count} conversazioni più recenti vengono salvate localmente",
  "sidepanel.queuedHeading": "In coda ({count}) · inviato dopo questa risposta",
  "sidepanel.removeQueuedTitle": "Rimuovi messaggio in coda",
  "llm.discount": "Sconto",
  "general.shortcutsDescription":
    "Apri le impostazioni delle scorciatoie di Chrome per personalizzare le scorciatoie da tastiera di questa estensione.",
  "general.shortcutsOpen": "Apri impostazioni scorciatoie",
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
    "Compatibile con OpenRouter, OpenAI, Anthropic, Gemini e altri provider LLM diffusi.",
  "mcp.modellixApiKeyLabel": "Chiave API Modellix",
  "mcp.modellixKeyHelp":
    "La tua chiave API Modellix viene inviata come token Bearer. Creane una nella console Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Documentazione MCP di Media Generation",
  "mcp.decisionMakerDocs": "Documentazione MCP di Decision",
  "validation.modellixKeyRequired": "È richiesta una chiave API Modellix.",
  "mcp.tavilyDescription":
    "Ricerca web, estrazione, mappatura e crawling con Tavily.",
  "mcp.exaDescription":
    "Ricerca web, recupero pagine e agenti di ricerca con Exa.",
  "mcp.deepseekToolsDescription":
    "Cerca, recupera pagine ed esegui OCR con gli strumenti integrati di DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Genera e monitora attività di immagini, video e audio con Modellix.",
  "mcp.decisionMakerDescription":
    "Chiama i modelli Modellix Decision System One dalla chat.",
  "mcp.docsDescription": "Cerca e leggi la documentazione Modellix.",
  "mcp.serverDescriptionLabel": "Descrizione",
  "mcp.serverDescriptionPlaceholder": "A cosa serve questo server?",
  "sidepanel.copyImage": "Copia immagine",
  "sidepanel.downloadImage": "Scarica immagine"
} satisfies Record<TranslationKey, string>

export default it
