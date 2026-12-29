import type { TranslationKey } from "./en"

const es = {
  "common.cancel": "Cancelar",
  "common.close": "Cerrar",
  "common.delete": "Eliminar",
  "common.refresh": "Actualizar",
  "common.configure": "Configurar",
  "common.remove": "Quitar",
  "common.loading": "Cargando...",
  "common.notConnected": "No conectado",
  "common.connecting": "Conectando…",
  "common.connectedTools": "Conectado · Herramientas: {count}",
  "common.verifiedTools": "Verificado · Herramientas: {count}",
  "common.toolsHeading": "Herramientas ({count})",
  "common.enabled": "Activado",
  "common.disabled": "Desactivado",
  "common.newMcpServer": "Nuevo servidor MCP",
  "common.builtIn": "Integrado",
  "common.notConfigured": "No configurado",
  "common.failedToLoadSettings": "No se pudieron cargar los ajustes.",
  "common.working": "Trabajando…",
  "common.thinking": "Pensando…",
  "common.thoughtComplete": "Razonamiento completo",
  "common.openSettings": "Abrir ajustes",
  "common.save": "Guardar",
  "common.saved": "Guardado",
  "common.saving": "Guardando...",
  "common.confirmDelete": "Confirmar eliminación",
  "common.show": "Mostrar",
  "common.hide": "Ocultar",
  "settings.title": "Ajustes",
  "settings.subtitle":
    "Configura las preferencias generales, los proveedores de LLM y los servidores MCP",
  "settings.tabsLabel": "Secciones de ajustes",
  "tab.general": "General",
  "tab.llm": "Proveedores de LLM",
  "tab.mcp": "Servidores MCP",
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
  "general.heading": "General",
  "general.autoReadLabel":
    "Leer automáticamente la página actual como contexto",
  "general.autoReadDescription":
    "Adjunta automáticamente el contenido de la pestaña activa a los mensajes, siguiendo cambios de pestaña y navegación. Requiere permiso para leer el contenido de la página.",
  "general.languageLabel": "Idioma de la interfaz",
  "general.languageDescription":
    "De forma predeterminada se usa el idioma del navegador. Los idiomas no compatibles vuelven al inglés.",
  "general.followBrowserLanguage": "Seguir el idioma del navegador",
  "general.currentLanguage": "Idioma actual de la interfaz: {language}",
  "general.saveError": "No se pudieron guardar los ajustes generales.",
  "llm.sectionTitle": "Proveedor de LLM",
  "llm.providerLabel": "Proveedor",
  "llm.providerAriaLabel": "Proveedor de LLM",
  "llm.providerDocs": "Documentación del proveedor",
  "llm.apiKeyLabel": "Clave de API",
  "llm.apiKeyOptional": "Clave de API (opcional)",
  "llm.getApiKey": "¿Necesitas una clave de API? Obtén una en {provider}",
  "llm.baseUrlLabel": "URL base",
  "llm.baseUrlHelp":
    "Endpoint HTTPS compatible con OpenAI. La ruta se usa exactamente como se introduce; no se añade ningún sufijo.",
  "llm.azureEndpointLabel": "Endpoint de recursos",
  "llm.azureEndpointHelp":
    "Endpoint de recursos de Azure OpenAI, por ejemplo https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Región de AWS",
  "llm.regionHelp": "Región que aloja bedrock-runtime, por ejemplo us-east-1.",
  "llm.modelLabel": "ID del modelo",
  "llm.modelHelpDefault":
    "El identificador del modelo enviado a este proveedor.",
  "llm.saveError": "No se pudieron guardar los ajustes.",
  "llm.recommended": "Recomendado",
  "provider.openai.description": "API oficial de Chat Completions de OpenAI.",
  "provider.anthropic.description":
    "Usa la capa de compatibilidad del SDK de OpenAI de Anthropic para modelos Claude.",
  "provider.gemini.description":
    "Usa el endpoint compatible con OpenAI de Gemini.",
  "provider.xai.description": "API de Chat Completions de xAI.",
  "provider.azure.description":
    "API v1 de Azure OpenAI. Introduce el nombre de implementación como ID del modelo.",
  "provider.azure.modelHelp":
    "Usa el nombre de implementación del modelo de Azure.",
  "provider.bedrock.description":
    "Chat Completions compatible con OpenAI de Bedrock Runtime con una clave de API de Bedrock.",
  "provider.bedrock.modelHelp":
    "Usa un ID de modelo o perfil de inferencia compatible con Chat Completions de bedrock-runtime.",
  "provider.openrouter.description":
    "Puerta de enlace unificada de modelos de OpenRouter.",
  "provider.deepseek.description": "API de Chat Completions de DeepSeek.",
  "provider.modellix.description":
    "Puerta de enlace LLM de Modellix. Los ID de modelo usan el formato provider/name.",
  "provider.modellix.modelHelp":
    "Usa un ID completo de modelo de Modellix como provider/name.",
  "provider.custom.label": "Personalizado",
  "provider.custom.description":
    "Cualquier endpoint HTTPS compatible con Chat Completions de OpenAI. La clave de API es opcional.",
  "provider.custom.modelHelp":
    "Usa el ID de modelo exacto que espera tu endpoint.",
  "mcp.heading": "Servidores MCP",
  "mcp.description":
    "Conecta servidores MCP remotos mediante Streamable HTTP. Activar un servidor autoriza al asistente a usar todas sus herramientas sin confirmación por llamada. Los cambios en las tarjetas se guardan automáticamente; los cambios de configuración requieren confirmación.",
  "mcp.addServer": "Añadir servidor MCP",
  "mcp.saveError": "No se pudieron guardar los ajustes de MCP.",
  "mcp.enableServer": "Activar {server}",
  "mcp.enableServerGeneric": "Activar servidor MCP",
  "mcp.addApiKeyToEnable": "Añade una clave de API para activar este servidor.",
  "mcp.apiKeyOptional":
    "Clave de API opcional: puedes activar este servidor sin una.",
  "mcp.refreshTools": "Actualizar herramientas",
  "mcp.refreshToolsTitle": "Actualizar herramientas",
  "mcp.noTools": "Este servidor no informa de ninguna herramienta.",
  "mcp.tavilyApiKeyLabel": "Clave de API de Tavily",
  "mcp.exaApiKeyLabel": "Clave de API de Exa",
  "mcp.exaHelp":
    "Sin clave, la búsqueda y recuperación de Exa funcionan con un límite de velocidad gratuito. Una clave de API desbloquea las herramientas de Exa Agent.",
  "mcp.optional": "(opcional)",
  "mcp.getApiKey": "Obtener una clave de API",
  "mcp.exaDocs": "Documentación de Exa MCP",
  "mcp.tavilyDocs": "Documentación de Tavily MCP",
  "mcp.exaKeyPlaceholder": "Tu clave de API de Exa",
  "mcp.serverNameLabel": "Nombre del servidor",
  "mcp.serverNamePlaceholder": "Mi servidor MCP",
  "mcp.serverUrlLabel": "URL del servidor",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Cabeceras",
  "mcp.queryTitle": "Parámetros de consulta",
  "mcp.addHeader": "Añadir cabecera",
  "mcp.addQuery": "Añadir parámetro",
  "mcp.noHeaders": "No hay cabeceras configuradas.",
  "mcp.noQuery": "No hay parámetros de consulta configurados.",
  "mcp.headerNamePlaceholder": "Nombre de la cabecera",
  "mcp.queryNamePlaceholder": "Nombre del parámetro",
  "mcp.valuePlaceholder": "Valor",
  "mcp.entryHeader": "Cabecera",
  "mcp.entryQuery": "Parámetro",
  "mcp.confirmVerify": "Confirmar y verificar",
  "mcp.verifying": "Verificando…",
  "mcp.confirmHint":
    "Se contacta con el servidor y se actualizan sus herramientas para verificar los nuevos ajustes. La configuración guardada solo se reemplaza después de que la verificación tenga éxito.",
  "mcp.noChanges": "Sin cambios",
  "mcp.refreshNeedsConfirm":
    "Confirma los cambios antes de actualizar las herramientas.",
  "mcp.deleteTitle": "Eliminar servidor",
  "mcp.closeEditorAria": "Cerrar editor del servidor",
  "mcp.verifyFailed":
    "La verificación falló. La configuración guardada no se modificó.",
  "mcp.deepseekToolsApiKeyLabel": "Clave de API de DeepSeek",
  "mcp.deepseekToolsHelp":
    "Necesaria para llamar a la búsqueda, extracción y OCR de DeepSeek. Las solicitudes van directamente desde tu navegador a api.deepseek.com y DeepSeek las factura.",
  "mcp.deepseekToolsDocs": "Documentación de la API de DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Atajos de teclado",
  "sidepanel.settingsTitle": "Ajustes",
  "sidepanel.clearChatTitle": "Borrar chat",
  "sidepanel.settingsLoadError": "No se pudieron cargar los ajustes: {error}",
  "sidepanel.heroTitle": "¡Hola! ¿En qué puedo ayudarte?",
  "sidepanel.heroDescription":
    "Pregunta sobre la página que estás leyendo, adjunta un archivo o selecciona texto para incluirlo como contexto.",
  "sidepanel.providerNotConfigured":
    "Completa los ajustes necesarios para empezar a chatear",
  "sidepanel.configureProvider":
    "Configura {provider} antes de enviar un mensaje. {errors}",
  "sidepanel.readPage": "Leer página",
  "sidepanel.readCurrentPageTitle": "Leer la página actual como contexto",
  "sidepanel.removePageContextTitle": "Quitar contexto de página",
  "sidepanel.removeAttachmentTitle": "Quitar archivo adjunto",
  "sidepanel.removeSelectedTextTitle": "Quitar contexto de texto seleccionado",
  "sidepanel.dismissMcpWarningTitle": "Descartar advertencia de MCP",
  "sidepanel.typeMessagePlaceholder": "Escribe un mensaje...",
  "sidepanel.uploadAttachmentTitle": "Adjuntar archivo",
  "sidepanel.llmSettingsRequired": "Se requieren ajustes de LLM",
  "sidepanel.requestFailed": "La solicitud falló",
  "sidepanel.connectingMcp": "Conectando servidores MCP…",
  "sidepanel.unavailableMcp":
    "Servidores MCP no disponibles: {servers}. Consulta los ajustes para más detalles.",
  "sidepanel.emptyResponse":
    "Lo siento, recibí una respuesta vacía. Inténtalo de nuevo.",
  "sidepanel.unknownError": "Se produjo un error desconocido",
  "sidepanel.mcpManagerUnavailable": "El gestor de MCP no está disponible.",
  "sidepanel.copyTitle": "Copiar",
  "sidepanel.stepInvalidAction": "Solicitud de acción no válida",
  "sidepanel.runningStep": "Ejecutando {label}…",
  "sidepanel.failedStep": "Error en {label}",
  "sidepanel.completedStep": "{label} completado",
  "sidepanel.stopGenerating": "Detener generación",
  "sidepanel.stoppedResponse": "Generación detenida",
  "sidepanel.stoppedStep": "{label} detenido",
  "sidepanel.toolCallSingle": "1 llamada de herramienta",
  "sidepanel.toolCallsCount": "{count} llamadas de herramientas",
  "sidepanel.toolCallsFailed": "{count} con error",
  "sidepanel.uploadTooLarge":
    "Archivo demasiado grande. El tamaño máximo es {size}MB.",
  "sidepanel.uploadUnsupported":
    "Tipo de archivo no compatible. Sube un documento, imagen, audio o video.",
  "sidepanel.docxInvalid": "No se puede analizar este archivo DOCX.",
  "sidepanel.docxParseFailed": "No se pudo analizar el contenido DOCX.",
  "sidepanel.uploadNoText": "No se encontró texto legible en este documento.",
  "sidepanel.uploadReadFailed": "No se pudo leer el archivo adjunto.",
  "validation.validHttpsUrl":
    "Introduce una URL válida que empiece por https://.",
  "validation.httpsOnly": "Solo se admiten URL HTTPS.",
  "validation.embeddedCredentials":
    "Las URL no deben contener credenciales integradas.",
  "validation.noQueryOrHash":
    "Las URL no deben contener cadena de consulta ni fragmento.",
  "validation.baseUrlRequired": "La URL base es obligatoria.",
  "validation.azureEndpointRequired": "El endpoint de recursos es obligatorio.",
  "validation.azureDeploymentUrl":
    "Introduce el endpoint de recursos de Azure, no una URL de implementación.",
  "validation.azureEndpointPath":
    "Introduce la raíz del recurso o su endpoint /openai/v1.",
  "validation.awsRegion": "Introduce una región de AWS válida como us-east-1.",
  "validation.modelRequired": "El ID del modelo es obligatorio.",
  "validation.apiKeyRequired": "La clave de API es obligatoria.",
  "validation.endpointInvalid": "La configuración del endpoint no es válida.",
  "validation.serverUrlRequired": "La URL del servidor es obligatoria.",
  "validation.mcpHttpsOnly": "Solo se admiten URL de MCP HTTPS.",
  "validation.serverEmbeddedCredentials":
    "Las URL del servidor no deben contener credenciales integradas.",
  "validation.serverNoHash":
    "Las URL del servidor no deben contener fragmento hash.",
  "validation.serverNameRequired": "El nombre del servidor es obligatorio.",
  "validation.deepseekToolsKeyRequired":
    "Se requiere una clave de API de DeepSeek.",
  "validation.tavilyKeyRequired": "Se requiere una clave de API de Tavily.",
  "validation.entryNameRequired": "{kind} {row} necesita un nombre.",
  "validation.entryNoLineBreaks":
    "{kind} {row} no puede contener saltos de línea.",
  "validation.headerInvalidName":
    "La cabecera {row} tiene un nombre no válido.",
  "validation.headerManaged": "La cabecera {name} la gestiona el cliente MCP.",
  "validation.headerDuplicated": "La cabecera {name} está duplicada.",
  "general.followUpLabel": "Mensajes de seguimiento mientras responde",
  "general.followUpDescription":
    "Elige qué ocurre cuando envías un mensaje mientras el asistente aún está respondiendo. Los mensajes en cola se envían automáticamente cuando termina la respuesta actual; enviar de inmediato detiene la respuesta actual y envía el nuevo mensaje.",
  "general.followUpQueue":
    "Poner en cola hasta que termine la respuesta actual (predeterminado)",
  "general.followUpInterrupt":
    "Enviar de inmediato y detener la respuesta actual",
  "sidepanel.newChatTitle": "Nuevo chat",
  "sidepanel.conversationsTitle": "Conversaciones",
  "sidepanel.noConversations": "Aún no hay conversaciones guardadas",
  "sidepanel.conversationsLimitHint":
    "Solo se guardan localmente las {count} conversaciones más recientes",
  "sidepanel.queuedHeading":
    "En cola ({count}) · se envía al terminar esta respuesta",
  "sidepanel.removeQueuedTitle": "Quitar mensaje en cola",
  "llm.discount": "Descuento",
  "general.shortcutsDescription":
    "Abre la configuración de atajos de Chrome para personalizar los atajos de teclado de esta extensión.",
  "general.shortcutsOpen": "Abrir configuración de atajos",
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
    "Compatible con OpenRouter, OpenAI, Anthropic, Gemini y otros proveedores de LLM populares.",
  "mcp.modellixApiKeyLabel": "Clave API de Modellix",
  "mcp.modellixKeyHelp":
    "Tu clave API de Modellix se envía como token Bearer. Créala en la consola de Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Documentación del MCP de Media Generation",
  "mcp.decisionMakerDocs": "Documentación del MCP de Decision",
  "validation.modellixKeyRequired": "Se requiere una clave API de Modellix.",
  "mcp.tavilyDescription":
    "Búsqueda web, extracción, mapeo y rastreo con Tavily.",
  "mcp.exaDescription":
    "Búsqueda web, obtención de páginas y agentes de investigación con Exa.",
  "mcp.deepseekToolsDescription":
    "Busca, obtén páginas y ejecuta OCR con las herramientas integradas de DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Genera y sigue tareas de imagen, vídeo y audio con Modellix.",
  "mcp.decisionMakerDescription":
    "Llama a modelos Modellix Decision System One desde el chat.",
  "mcp.docsDescription": "Busca y lee la documentación de Modellix.",
  "mcp.serverDescriptionLabel": "Descripción",
  "mcp.serverDescriptionPlaceholder": "¿Para qué sirve este servidor?",
  "sidepanel.copyImage": "Copiar imagen",
  "sidepanel.downloadImage": "Descargar imagen"
} satisfies Record<TranslationKey, string>

export default es
