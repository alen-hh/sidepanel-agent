import type { TranslationKey } from "./en"

const fr = {
  "common.cancel": "Annuler",
  "common.close": "Fermer",
  "common.delete": "Supprimer",
  "common.refresh": "Actualiser",
  "common.configure": "Configurer",
  "common.remove": "Retirer",
  "common.loading": "Chargement...",
  "common.notConnected": "Non connecté",
  "common.connecting": "Connexion…",
  "common.connectedTools": "Connecté · Outils : {count}",
  "common.verifiedTools": "Vérifié · Outils : {count}",
  "common.toolsHeading": "Outils ({count})",
  "common.enabled": "Activé",
  "common.disabled": "Désactivé",
  "common.newMcpServer": "Nouveau serveur MCP",
  "common.builtIn": "Intégré",
  "common.notConfigured": "Non configuré",
  "common.failedToLoadSettings": "Impossible de charger les paramètres.",
  "common.working": "En cours…",
  "common.thinking": "Réflexion…",
  "common.thoughtComplete": "Réflexion terminée",
  "common.openSettings": "Ouvrir les paramètres",
  "common.save": "Enregistrer",
  "common.saved": "Enregistré",
  "common.saving": "Enregistrement...",
  "common.confirmDelete": "Confirmer la suppression",
  "common.show": "Afficher",
  "common.hide": "Masquer",
  "settings.title": "Paramètres",
  "settings.subtitle":
    "Configurez les préférences générales, les fournisseurs LLM et les serveurs MCP",
  "settings.tabsLabel": "Sections des paramètres",
  "tab.general": "Général",
  "tab.llm": "Fournisseurs LLM",
  "tab.mcp": "Serveurs MCP",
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
  "general.heading": "Général",
  "general.autoReadLabel":
    "Lire automatiquement la page actuelle comme contexte",
  "general.autoReadDescription":
    "Joint automatiquement le contenu de l'onglet actif aux messages, en suivant les changements d'onglet et la navigation. Nécessite l'autorisation de lire le contenu de la page.",
  "general.languageLabel": "Langue de l'interface",
  "general.languageDescription":
    "Par défaut, la langue du navigateur est utilisée. Les langues de navigateur non prises en charge reviennent à l'anglais.",
  "general.followBrowserLanguage": "Suivre la langue du navigateur",
  "general.currentLanguage": "Langue actuelle de l'interface : {language}",
  "general.saveError": "Impossible d'enregistrer les paramètres généraux.",
  "llm.sectionTitle": "Fournisseur LLM",
  "llm.providerLabel": "Fournisseur",
  "llm.providerAriaLabel": "Fournisseur LLM",
  "llm.providerDocs": "Documentation du fournisseur",
  "llm.apiKeyLabel": "Clé API",
  "llm.apiKeyOptional": "Clé API (facultative)",
  "llm.getApiKey": "Besoin d'une clé API ? Obtenez-en une auprès de {provider}",
  "llm.baseUrlLabel": "URL de base",
  "llm.baseUrlHelp":
    "Endpoint HTTPS compatible OpenAI. Le chemin est utilisé tel quel ; aucun suffixe n'est ajouté.",
  "llm.azureEndpointLabel": "Endpoint de ressource",
  "llm.azureEndpointHelp":
    "Endpoint de ressource Azure OpenAI, par exemple https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Région AWS",
  "llm.regionHelp": "Région hébergeant bedrock-runtime, par exemple us-east-1.",
  "llm.modelLabel": "ID du modèle",
  "llm.modelHelpDefault": "L'identifiant du modèle envoyé à ce fournisseur.",
  "llm.saveError": "Impossible d'enregistrer les paramètres.",
  "llm.recommended": "Recommandé",
  "provider.openai.description": "API officielle Chat Completions d'OpenAI.",
  "provider.anthropic.description":
    "Utilise la couche de compatibilité du SDK OpenAI d'Anthropic pour les modèles Claude.",
  "provider.gemini.description":
    "Utilise le point de terminaison compatible OpenAI de Gemini.",
  "provider.xai.description": "API Chat Completions de xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Saisissez le nom du déploiement comme ID du modèle.",
  "provider.azure.modelHelp": "Utilisez le nom du déploiement de modèle Azure.",
  "provider.bedrock.description":
    "Chat Completions compatible OpenAI de Bedrock Runtime avec une clé API Bedrock.",
  "provider.bedrock.modelHelp":
    "Utilisez un ID de modèle ou de profil d'inférence pris en charge par Chat Completions de bedrock-runtime.",
  "provider.openrouter.description":
    "Passerelle de modèles unifiée d'OpenRouter.",
  "provider.deepseek.description": "API Chat Completions de DeepSeek.",
  "provider.modellix.description":
    "Passerelle LLM Modellix. Les ID de modèle utilisent le format provider/name.",
  "provider.modellix.modelHelp":
    "Utilisez un ID de modèle Modellix complet tel que provider/name.",
  "provider.custom.label": "Personnalisé",
  "provider.custom.description":
    "Tout point de terminaison HTTPS compatible Chat Completions d'OpenAI. La clé API est facultative.",
  "provider.custom.modelHelp":
    "Utilisez l'ID de modèle exact attendu par votre point de terminaison.",
  "mcp.heading": "Serveurs MCP",
  "mcp.description":
    "Connectez des serveurs MCP distants via Streamable HTTP. L'activation d'un serveur autorise l'assistant à utiliser tous ses outils sans confirmation par appel. Les modifications sur les cartes sont enregistrées automatiquement ; les modifications de configuration nécessitent une confirmation.",
  "mcp.addServer": "Ajouter un serveur MCP",
  "mcp.saveError": "Impossible d'enregistrer les paramètres MCP.",
  "mcp.enableServer": "Activer {server}",
  "mcp.enableServerGeneric": "Activer le serveur MCP",
  "mcp.addApiKeyToEnable": "Ajoutez une clé API pour activer ce serveur.",
  "mcp.apiKeyOptional":
    "Clé API facultative — vous pouvez activer ce serveur sans clé.",
  "mcp.refreshTools": "Actualiser les outils",
  "mcp.refreshToolsTitle": "Actualiser les outils",
  "mcp.noTools": "Aucun outil signalé par ce serveur.",
  "mcp.tavilyApiKeyLabel": "Clé API Tavily",
  "mcp.exaApiKeyLabel": "Clé API Exa",
  "mcp.exaHelp":
    "Sans clé, la recherche et la récupération Exa fonctionnent avec une limite de débit gratuite. Une clé API débloque les outils Exa Agent.",
  "mcp.optional": "(facultatif)",
  "mcp.getApiKey": "Obtenir une clé API",
  "mcp.exaDocs": "Documentation Exa MCP",
  "mcp.tavilyDocs": "Documentation Tavily MCP",
  "mcp.exaKeyPlaceholder": "Votre clé API Exa",
  "mcp.serverNameLabel": "Nom du serveur",
  "mcp.serverNamePlaceholder": "Mon serveur MCP",
  "mcp.serverUrlLabel": "URL du serveur",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "En-têtes",
  "mcp.queryTitle": "Paramètres de requête",
  "mcp.addHeader": "Ajouter un en-tête",
  "mcp.addQuery": "Ajouter un paramètre",
  "mcp.noHeaders": "Aucun en-tête configuré.",
  "mcp.noQuery": "Aucun paramètre de requête configuré.",
  "mcp.headerNamePlaceholder": "Nom de l'en-tête",
  "mcp.queryNamePlaceholder": "Nom du paramètre",
  "mcp.valuePlaceholder": "Valeur",
  "mcp.entryHeader": "En-tête",
  "mcp.entryQuery": "Paramètre",
  "mcp.confirmVerify": "Confirmer et vérifier",
  "mcp.verifying": "Vérification…",
  "mcp.confirmHint":
    "Le serveur est contacté et ses outils sont actualisés pour vérifier les nouveaux paramètres. La configuration enregistrée n'est remplacée qu'après réussite de la vérification.",
  "mcp.noChanges": "Aucune modification",
  "mcp.refreshNeedsConfirm":
    "Confirmez les modifications avant d'actualiser les outils.",
  "mcp.deleteTitle": "Supprimer le serveur",
  "mcp.closeEditorAria": "Fermer l'éditeur du serveur",
  "mcp.verifyFailed":
    "La vérification a échoué. La configuration enregistrée n'a pas été modifiée.",
  "mcp.deepseekToolsApiKeyLabel": "Clé API DeepSeek",
  "mcp.deepseekToolsHelp":
    "Requise pour appeler la recherche, la récupération et l'OCR de DeepSeek. Les requêtes partent directement de votre navigateur vers api.deepseek.com et sont facturées par DeepSeek.",
  "mcp.deepseekToolsDocs": "Documentation de l'API DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Raccourcis clavier",
  "sidepanel.settingsTitle": "Paramètres",
  "sidepanel.clearChatTitle": "Effacer le chat",
  "sidepanel.settingsLoadError":
    "Impossible de charger les paramètres : {error}",
  "sidepanel.heroTitle": "Bonjour ! Comment puis-je vous aider ?",
  "sidepanel.heroDescription":
    "Posez une question sur la page que vous lisez, joignez un fichier ou sélectionnez du texte à inclure comme contexte.",
  "sidepanel.providerNotConfigured":
    "Complétez les paramètres requis pour commencer à discuter",
  "sidepanel.configureProvider":
    "Configurez {provider} avant d'envoyer un message. {errors}",
  "sidepanel.readPage": "Lire la page",
  "sidepanel.readCurrentPageTitle": "Lire la page actuelle comme contexte",
  "sidepanel.removePageContextTitle": "Retirer le contexte de page",
  "sidepanel.removeAttachmentTitle": "Retirer la pièce jointe",
  "sidepanel.removeSelectedTextTitle":
    "Retirer le contexte du texte sélectionné",
  "sidepanel.dismissMcpWarningTitle": "Ignorer l'avertissement MCP",
  "sidepanel.typeMessagePlaceholder": "Saisissez un message...",
  "sidepanel.uploadAttachmentTitle": "Joindre un fichier",
  "sidepanel.llmSettingsRequired": "Paramètres LLM requis",
  "sidepanel.requestFailed": "La requête a échoué",
  "sidepanel.connectingMcp": "Connexion aux serveurs MCP…",
  "sidepanel.unavailableMcp":
    "Serveurs MCP indisponibles : {servers}. Consultez les paramètres pour plus de détails.",
  "sidepanel.emptyResponse":
    "Désolé, j'ai reçu une réponse vide. Veuillez réessayer.",
  "sidepanel.unknownError": "Une erreur inconnue s'est produite",
  "sidepanel.mcpManagerUnavailable":
    "Le gestionnaire MCP n'est pas disponible.",
  "sidepanel.copyTitle": "Copier",
  "sidepanel.stepInvalidAction": "Demande d'action non valide",
  "sidepanel.runningStep": "Exécution de {label}…",
  "sidepanel.failedStep": "Échec de {label}",
  "sidepanel.completedStep": "{label} terminé",
  "sidepanel.stopGenerating": "Arrêter la génération",
  "sidepanel.stoppedResponse": "Génération arrêtée",
  "sidepanel.stoppedStep": "{label} arrêté",
  "sidepanel.toolCallSingle": "1 appel d'outil",
  "sidepanel.toolCallsCount": "{count} appels d'outils",
  "sidepanel.toolCallsFailed": "{count} échec(s)",
  "sidepanel.uploadTooLarge":
    "Fichier trop volumineux. La taille maximale est de {size}MB.",
  "sidepanel.uploadUnsupported":
    "Type de fichier non pris en charge. Veuillez joindre un document, une image, un fichier audio ou une vidéo.",
  "sidepanel.docxInvalid": "Ce fichier DOCX ne peut pas être analysé.",
  "sidepanel.docxParseFailed": "Impossible d'analyser le contenu DOCX.",
  "sidepanel.uploadNoText": "Aucun texte lisible trouvé dans ce document.",
  "sidepanel.uploadReadFailed": "Impossible de lire la pièce jointe.",
  "validation.validHttpsUrl":
    "Saisissez une URL valide commençant par https://.",
  "validation.httpsOnly": "Seules les URL HTTPS sont prises en charge.",
  "validation.embeddedCredentials":
    "Les URL ne doivent pas contenir d'identifiants intégrés.",
  "validation.noQueryOrHash":
    "Les URL ne doivent pas contenir de chaîne de requête ni de fragment.",
  "validation.baseUrlRequired": "L'URL de base est requise.",
  "validation.azureEndpointRequired": "L'endpoint de ressource est requis.",
  "validation.azureDeploymentUrl":
    "Saisissez l'endpoint de ressource Azure, pas une URL de déploiement.",
  "validation.azureEndpointPath":
    "Saisissez la racine de la ressource ou son endpoint /openai/v1.",
  "validation.awsRegion":
    "Saisissez une région AWS valide telle que us-east-1.",
  "validation.modelRequired": "L'ID du modèle est requis.",
  "validation.apiKeyRequired": "La clé API est requise.",
  "validation.endpointInvalid":
    "La configuration du point de terminaison est invalide.",
  "validation.serverUrlRequired": "L'URL du serveur est requise.",
  "validation.mcpHttpsOnly": "Seules les URL MCP HTTPS sont prises en charge.",
  "validation.serverEmbeddedCredentials":
    "Les URL de serveur ne doivent pas contenir d'identifiants intégrés.",
  "validation.serverNoHash":
    "Les URL de serveur ne doivent pas contenir de fragment hash.",
  "validation.serverNameRequired": "Le nom du serveur est requis.",
  "validation.deepseekToolsKeyRequired": "Une clé API DeepSeek est requise.",
  "validation.tavilyKeyRequired": "Une clé API Tavily est requise.",
  "validation.entryNameRequired": "{kind} {row} doit avoir un nom.",
  "validation.entryNoLineBreaks":
    "{kind} {row} ne peut pas contenir de sauts de ligne.",
  "validation.headerInvalidName": "L'en-tête {row} a un nom invalide.",
  "validation.headerManaged": "L'en-tête {name} est géré par le client MCP.",
  "validation.headerDuplicated": "L'en-tête {name} est en double.",
  "general.followUpLabel": "Messages de suivi pendant la réponse",
  "general.followUpDescription":
    "Choisissez ce qui se passe lorsque vous envoyez un message pendant que l'assistant répond encore. Les messages en file d'attente sont envoyés automatiquement une fois la réponse en cours terminée ; l'envoi immédiat interrompt la réponse en cours et envoie le nouveau message.",
  "general.followUpQueue":
    "Mettre en file d'attente jusqu'à la fin de la réponse en cours (par défaut)",
  "general.followUpInterrupt":
    "Envoyer immédiatement et interrompre la réponse en cours",
  "sidepanel.newChatTitle": "Nouvelle discussion",
  "sidepanel.conversationsTitle": "Conversations",
  "sidepanel.noConversations": "Aucune conversation enregistrée",
  "sidepanel.conversationsLimitHint":
    "Seules les {count} conversations les plus récentes sont enregistrées localement",
  "sidepanel.queuedHeading":
    "En file d'attente ({count}) · envoyé après cette réponse",
  "sidepanel.removeQueuedTitle": "Retirer le message en file d'attente",
  "llm.discount": "Réduction",
  "general.shortcutsDescription":
    "Ouvrez les paramètres de raccourcis de Chrome pour personnaliser les raccourcis clavier de cette extension.",
  "general.shortcutsOpen": "Ouvrir les paramètres de raccourcis",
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
    "Compatible avec OpenRouter, OpenAI, Anthropic, Gemini et d'autres fournisseurs de LLM populaires.",
  "mcp.modellixApiKeyLabel": "Clé API Modellix",
  "mcp.modellixKeyHelp":
    "Votre clé API Modellix est envoyée comme jeton Bearer. Créez-en une dans la console Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Documentation MCP Media Generation",
  "mcp.decisionMakerDocs": "Documentation MCP Decision",
  "validation.modellixKeyRequired": "Une clé API Modellix est requise.",
  "mcp.tavilyDescription":
    "Recherche web, extraction, cartographie et exploration avec Tavily.",
  "mcp.exaDescription":
    "Recherche web, récupération de pages et agents de recherche avec Exa.",
  "mcp.deepseekToolsDescription":
    "Recherchez, récupérez des pages et lancez un OCR avec les outils intégrés de DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Générez et suivez des tâches image, vidéo et audio avec Modellix.",
  "mcp.decisionMakerDescription":
    "Appelez les modèles Modellix Decision System One depuis le chat.",
  "mcp.docsDescription": "Recherchez et consultez la documentation Modellix.",
  "mcp.serverDescriptionLabel": "Description",
  "mcp.serverDescriptionPlaceholder": "À quoi sert ce serveur ?",
  "sidepanel.copyImage": "Copier l'image",
  "sidepanel.downloadImage": "Télécharger l'image"
} satisfies Record<TranslationKey, string>

export default fr
