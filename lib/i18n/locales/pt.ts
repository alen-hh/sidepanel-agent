import type { TranslationKey } from "./en"

const pt = {
  "common.cancel": "Cancelar",
  "common.close": "Fechar",
  "common.delete": "Excluir",
  "common.refresh": "Atualizar",
  "common.configure": "Configurar",
  "common.remove": "Remover",
  "common.loading": "Carregando...",
  "common.notConnected": "Não conectado",
  "common.connecting": "Conectando…",
  "common.connectedTools": "Conectado · Ferramentas: {count}",
  "common.verifiedTools": "Verificado · Ferramentas: {count}",
  "common.toolsHeading": "Ferramentas ({count})",
  "common.enabled": "Ativado",
  "common.disabled": "Desativado",
  "common.newMcpServer": "Novo servidor MCP",
  "common.builtIn": "Integrado",
  "common.notConfigured": "Não configurado",
  "common.failedToLoadSettings": "Falha ao carregar as configurações.",
  "common.working": "Trabalhando…",
  "common.thinking": "Pensando…",
  "common.thoughtComplete": "Raciocínio concluído",
  "common.openSettings": "Abrir configurações",
  "common.save": "Salvar",
  "common.saved": "Salvo",
  "common.saving": "Salvando...",
  "common.confirmDelete": "Confirmar exclusão",
  "common.show": "Mostrar",
  "common.hide": "Ocultar",
  "settings.title": "Configurações",
  "settings.subtitle":
    "Configure preferências gerais, provedores de LLM e servidores MCP",
  "settings.tabsLabel": "Seções de configurações",
  "tab.general": "Geral",
  "tab.llm": "Provedores de LLM",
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
  "general.heading": "Geral",
  "general.autoReadLabel": "Ler automaticamente a página atual como contexto",
  "general.autoReadDescription":
    "Anexa automaticamente o conteúdo da aba ativa às mensagens, acompanhando trocas de aba e navegação. Requer permissão para ler o conteúdo da página.",
  "general.languageLabel": "Idioma da interface",
  "general.languageDescription":
    "O padrão é o idioma do navegador. Idiomas não suportados usam inglês.",
  "general.followBrowserLanguage": "Seguir idioma do navegador",
  "general.currentLanguage": "Idioma atual da interface: {language}",
  "general.saveError": "Falha ao salvar as configurações gerais.",
  "llm.sectionTitle": "Provedor de LLM",
  "llm.providerLabel": "Provedor",
  "llm.providerAriaLabel": "Provedor de LLM",
  "llm.providerDocs": "Documentação do provedor",
  "llm.apiKeyLabel": "Chave de API",
  "llm.apiKeyOptional": "Chave de API (opcional)",
  "llm.getApiKey": "Precisa de uma chave de API? Obtenha uma em {provider}",
  "llm.baseUrlLabel": "URL base",
  "llm.baseUrlHelp":
    "Endpoint HTTPS compatível com OpenAI. O caminho é usado exatamente como inserido; nenhum sufixo é adicionado.",
  "llm.azureEndpointLabel": "Endpoint de recurso",
  "llm.azureEndpointHelp":
    "Endpoint de recurso do Azure OpenAI, por exemplo https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Região da AWS",
  "llm.regionHelp":
    "Região que hospeda bedrock-runtime, por exemplo us-east-1.",
  "llm.modelLabel": "ID do modelo",
  "llm.modelHelpDefault": "O identificador do modelo enviado a este provedor.",
  "llm.saveError": "Falha ao salvar as configurações.",
  "llm.recommended": "Recomendado",
  "provider.openai.description": "API oficial de Chat Completions da OpenAI.",
  "provider.anthropic.description":
    "Usa a camada de compatibilidade do SDK OpenAI da Anthropic para modelos Claude.",
  "provider.gemini.description":
    "Usa o endpoint compatível com OpenAI do Gemini.",
  "provider.xai.description": "API de Chat Completions da xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Insira o nome da implantação como ID do modelo.",
  "provider.azure.modelHelp": "Use o nome da implantação do modelo do Azure.",
  "provider.bedrock.description":
    "Chat Completions compatível com OpenAI do Bedrock Runtime com uma chave de API do Bedrock.",
  "provider.bedrock.modelHelp":
    "Use um ID de modelo ou perfil de inferência compatível com Chat Completions do bedrock-runtime.",
  "provider.openrouter.description":
    "Gateway unificado de modelos da OpenRouter.",
  "provider.deepseek.description": "API de Chat Completions da DeepSeek.",
  "provider.modellix.description":
    "Gateway LLM da Modellix. IDs de modelo usam o formato provider/name.",
  "provider.modellix.modelHelp":
    "Use um ID completo de modelo Modellix, como provider/name.",
  "provider.custom.label": "Personalizado",
  "provider.custom.description":
    "Qualquer endpoint HTTPS compatível com Chat Completions da OpenAI. A chave de API é opcional.",
  "provider.custom.modelHelp":
    "Use o ID de modelo exato esperado pelo seu endpoint.",
  "mcp.heading": "Servidores MCP",
  "mcp.description":
    "Conecte servidores MCP remotos via Streamable HTTP. Ativar um servidor autoriza o assistente a usar todas as suas ferramentas sem confirmação por chamada. Alterações nos cartões são salvas automaticamente; alterações de configuração exigem confirmação.",
  "mcp.addServer": "Adicionar servidor MCP",
  "mcp.saveError": "Falha ao salvar as configurações de MCP.",
  "mcp.enableServer": "Ativar {server}",
  "mcp.enableServerGeneric": "Ativar servidor MCP",
  "mcp.addApiKeyToEnable":
    "Adicione uma chave de API para ativar este servidor.",
  "mcp.apiKeyOptional":
    "Chave de API opcional — você pode ativar este servidor sem uma.",
  "mcp.refreshTools": "Atualizar ferramentas",
  "mcp.refreshToolsTitle": "Atualizar ferramentas",
  "mcp.noTools": "Nenhuma ferramenta informada por este servidor.",
  "mcp.tavilyApiKeyLabel": "Chave de API do Tavily",
  "mcp.exaApiKeyLabel": "Chave de API do Exa",
  "mcp.exaHelp":
    "Sem uma chave, a busca e extração do Exa funcionam com limite de taxa gratuito. Uma chave de API desbloqueia as ferramentas do Exa Agent.",
  "mcp.optional": "(opcional)",
  "mcp.getApiKey": "Obter uma chave de API",
  "mcp.exaDocs": "Documentação do Exa MCP",
  "mcp.tavilyDocs": "Documentação do Tavily MCP",
  "mcp.exaKeyPlaceholder": "Sua chave de API do Exa",
  "mcp.serverNameLabel": "Nome do servidor",
  "mcp.serverNamePlaceholder": "Meu servidor MCP",
  "mcp.serverUrlLabel": "URL do servidor",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Cabeçalhos",
  "mcp.queryTitle": "Parâmetros de consulta",
  "mcp.addHeader": "Adicionar cabeçalho",
  "mcp.addQuery": "Adicionar parâmetro",
  "mcp.noHeaders": "Nenhum cabeçalho configurado.",
  "mcp.noQuery": "Nenhum parâmetro de consulta configurado.",
  "mcp.headerNamePlaceholder": "Nome do cabeçalho",
  "mcp.queryNamePlaceholder": "Nome do parâmetro",
  "mcp.valuePlaceholder": "Valor",
  "mcp.entryHeader": "Cabeçalho",
  "mcp.entryQuery": "Parâmetro",
  "mcp.confirmVerify": "Confirmar e verificar",
  "mcp.verifying": "Verificando…",
  "mcp.confirmHint":
    "O servidor é contatado e suas ferramentas são atualizadas para verificar as novas configurações. A configuração salva só é substituída após a verificação ser bem-sucedida.",
  "mcp.noChanges": "Sem alterações",
  "mcp.refreshNeedsConfirm":
    "Confirme as alterações antes de atualizar as ferramentas.",
  "mcp.deleteTitle": "Excluir servidor",
  "mcp.closeEditorAria": "Fechar editor do servidor",
  "mcp.verifyFailed":
    "A verificação falhou. A configuração salva não foi alterada.",
  "mcp.deepseekToolsApiKeyLabel": "Chave de API do DeepSeek",
  "mcp.deepseekToolsHelp":
    "Necessária para chamar pesquisa, busca de páginas e OCR do DeepSeek. As solicitações vão diretamente do navegador para api.deepseek.com e são cobradas pela DeepSeek.",
  "mcp.deepseekToolsDocs": "Documentação da API do DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Atalhos de teclado",
  "sidepanel.settingsTitle": "Configurações",
  "sidepanel.clearChatTitle": "Limpar chat",
  "sidepanel.settingsLoadError":
    "Não foi possível carregar as configurações: {error}",
  "sidepanel.heroTitle": "Olá! Como posso ajudar?",
  "sidepanel.heroDescription":
    "Pergunte sobre a página que está lendo, anexe um arquivo ou selecione texto para incluir como contexto.",
  "sidepanel.providerNotConfigured":
    "Complete as configurações necessárias para começar a conversar",
  "sidepanel.configureProvider":
    "Configure {provider} antes de enviar uma mensagem. {errors}",
  "sidepanel.readPage": "Ler página",
  "sidepanel.readCurrentPageTitle": "Ler a página atual como contexto",
  "sidepanel.removePageContextTitle": "Remover contexto da página",
  "sidepanel.removeAttachmentTitle": "Remover anexo",
  "sidepanel.removeSelectedTextTitle": "Remover contexto do texto selecionado",
  "sidepanel.dismissMcpWarningTitle": "Dispensar aviso de MCP",
  "sidepanel.typeMessagePlaceholder": "Digite uma mensagem...",
  "sidepanel.uploadAttachmentTitle": "Enviar anexo",
  "sidepanel.llmSettingsRequired": "Configurações de LLM necessárias",
  "sidepanel.requestFailed": "Falha na solicitação",
  "sidepanel.connectingMcp": "Conectando servidores MCP…",
  "sidepanel.unavailableMcp":
    "Servidores MCP indisponíveis: {servers}. Consulte as configurações para detalhes.",
  "sidepanel.emptyResponse":
    "Desculpe, recebi uma resposta vazia. Tente novamente.",
  "sidepanel.unknownError": "Ocorreu um erro desconhecido",
  "sidepanel.mcpManagerUnavailable":
    "O gerenciador de MCP não está disponível.",
  "sidepanel.copyTitle": "Copiar",
  "sidepanel.stepInvalidAction": "Solicitação de ação inválida",
  "sidepanel.runningStep": "Executando {label}…",
  "sidepanel.failedStep": "Falha em {label}",
  "sidepanel.completedStep": "{label} concluído",
  "sidepanel.stopGenerating": "Parar geração",
  "sidepanel.stoppedResponse": "Geração interrompida",
  "sidepanel.stoppedStep": "{label} interrompido",
  "sidepanel.toolCallSingle": "1 chamada de ferramenta",
  "sidepanel.toolCallsCount": "{count} chamadas de ferramentas",
  "sidepanel.toolCallsFailed": "{count} falhou",
  "sidepanel.uploadTooLarge":
    "Arquivo muito grande. O tamanho máximo é {size}MB.",
  "sidepanel.uploadUnsupported":
    "Tipo de arquivo não suportado. Envie um documento, imagem, áudio ou vídeo.",
  "sidepanel.docxInvalid": "Não é possível analisar este arquivo DOCX.",
  "sidepanel.docxParseFailed": "Falha ao analisar o conteúdo DOCX.",
  "sidepanel.uploadNoText":
    "Nenhum texto legível foi encontrado neste documento.",
  "sidepanel.uploadReadFailed": "Falha ao ler o anexo.",
  "validation.validHttpsUrl": "Insira uma URL válida começando com https://.",
  "validation.httpsOnly": "Apenas URLs HTTPS são suportadas.",
  "validation.embeddedCredentials":
    "URLs não devem conter credenciais incorporadas.",
  "validation.noQueryOrHash":
    "URLs não devem conter string de consulta ou hash.",
  "validation.baseUrlRequired": "A URL base é obrigatória.",
  "validation.azureEndpointRequired": "O endpoint de recurso é obrigatório.",
  "validation.azureDeploymentUrl":
    "Insira o endpoint de recurso do Azure, não uma URL de implantação.",
  "validation.azureEndpointPath":
    "Insira a raiz do recurso ou seu endpoint /openai/v1.",
  "validation.awsRegion": "Insira uma região da AWS válida, como us-east-1.",
  "validation.modelRequired": "O ID do modelo é obrigatório.",
  "validation.apiKeyRequired": "A chave de API é obrigatória.",
  "validation.endpointInvalid": "A configuração do endpoint é inválida.",
  "validation.serverUrlRequired": "A URL do servidor é obrigatória.",
  "validation.mcpHttpsOnly": "Apenas URLs MCP HTTPS são suportadas.",
  "validation.serverEmbeddedCredentials":
    "URLs de servidor não devem conter credenciais incorporadas.",
  "validation.serverNoHash":
    "URLs de servidor não devem conter fragmento hash.",
  "validation.serverNameRequired": "O nome do servidor é obrigatório.",
  "validation.deepseekToolsKeyRequired":
    "Uma chave de API do DeepSeek é obrigatória.",
  "validation.tavilyKeyRequired": "Uma chave de API do Tavily é obrigatória.",
  "validation.entryNameRequired": "{kind} {row} precisa de um nome.",
  "validation.entryNoLineBreaks":
    "{kind} {row} não pode conter quebras de linha.",
  "validation.headerInvalidName": "O cabeçalho {row} tem um nome inválido.",
  "validation.headerManaged":
    "O cabeçalho {name} é gerenciado pelo cliente MCP.",
  "validation.headerDuplicated": "O cabeçalho {name} está duplicado.",
  "general.followUpLabel": "Mensagens de acompanhamento durante a resposta",
  "general.followUpDescription":
    "Escolha o que acontece ao enviar uma mensagem enquanto o assistente ainda está respondendo. As mensagens na fila são enviadas automaticamente quando a resposta atual terminar; enviar imediatamente interrompe a resposta atual e envia a nova mensagem.",
  "general.followUpQueue":
    "Colocar na fila até a resposta atual terminar (padrão)",
  "general.followUpInterrupt":
    "Enviar imediatamente e interromper a resposta atual",
  "sidepanel.newChatTitle": "Novo chat",
  "sidepanel.conversationsTitle": "Conversas",
  "sidepanel.noConversations": "Nenhuma conversa salva ainda",
  "sidepanel.conversationsLimitHint":
    "Apenas as {count} conversas mais recentes são salvas localmente",
  "sidepanel.queuedHeading": "Na fila ({count}) · enviada após esta resposta",
  "sidepanel.removeQueuedTitle": "Remover mensagem da fila",
  "llm.discount": "Desconto",
  "general.shortcutsDescription":
    "Abra as configurações de atalhos do Chrome para personalizar os atalhos de teclado desta extensão.",
  "general.shortcutsOpen": "Abrir configurações de atalhos",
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
    "Compatível com OpenRouter, OpenAI, Anthropic, Gemini e outros provedores de LLM populares.",
  "mcp.modellixApiKeyLabel": "Chave de API da Modellix",
  "mcp.modellixKeyHelp":
    "Sua chave de API da Modellix é enviada como token Bearer. Crie uma no console da Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Documentação do MCP Media Generation",
  "mcp.decisionMakerDocs": "Documentação do MCP Decision",
  "validation.modellixKeyRequired":
    "Uma chave de API da Modellix é obrigatória.",
  "mcp.tavilyDescription":
    "Pesquisa na web, extração, mapeamento e rastreamento com Tavily.",
  "mcp.exaDescription":
    "Pesquisa na web, busca de páginas e agentes de pesquisa com Exa.",
  "mcp.deepseekToolsDescription":
    "Pesquise, busque páginas e faça OCR com as ferramentas integradas da DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Gere e acompanhe tarefas de imagem, vídeo e áudio com Modellix.",
  "mcp.decisionMakerDescription":
    "Chame modelos Modellix Decision System One pelo chat.",
  "mcp.docsDescription": "Pesquise e leia a documentação da Modellix.",
  "mcp.serverDescriptionLabel": "Descrição",
  "mcp.serverDescriptionPlaceholder": "Para que serve este servidor?",
  "sidepanel.copyImage": "Copiar imagem",
  "sidepanel.downloadImage": "Baixar imagem"
} satisfies Record<TranslationKey, string>

export default pt
