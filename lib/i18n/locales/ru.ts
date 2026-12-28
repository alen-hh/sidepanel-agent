import type { TranslationKey } from "./en"

const ru = {
  "common.cancel": "Отмена",
  "common.close": "Закрыть",
  "common.delete": "Удалить",
  "common.refresh": "Обновить",
  "common.configure": "Настроить",
  "common.remove": "Удалить",
  "common.loading": "Загрузка...",
  "common.notConnected": "Нет подключения",
  "common.connecting": "Подключение…",
  "common.connectedTools": "Подключено · Инструменты: {count}",
  "common.verifiedTools": "Проверено · Инструменты: {count}",
  "common.toolsHeading": "Инструменты ({count})",
  "common.enabled": "Включено",
  "common.disabled": "Отключено",
  "common.newMcpServer": "Новый MCP-сервер",
  "common.builtIn": "Встроенный",
  "common.notConfigured": "Не настроено",
  "common.failedToLoadSettings": "Не удалось загрузить настройки.",
  "common.working": "Выполняется…",
  "common.thinking": "Размышление…",
  "common.thoughtComplete": "Размышление завершено",
  "common.openSettings": "Открыть настройки",
  "common.save": "Сохранить",
  "common.saved": "Сохранено",
  "common.saving": "Сохранение...",
  "common.confirmDelete": "Подтвердить удаление",
  "common.show": "Показать",
  "common.hide": "Скрыть",
  "settings.title": "Настройки",
  "settings.subtitle":
    "Настройте общие параметры, поставщиков LLM и MCP-серверы",
  "settings.tabsLabel": "Разделы настроек",
  "tab.general": "Общие",
  "tab.llm": "Поставщики LLM",
  "tab.mcp": "MCP-серверы",
  "general.heading": "Общие",
  "general.autoReadLabel": "Автоматически читать текущую страницу как контекст",
  "general.autoReadDescription":
    "Автоматически добавляет содержимое активной вкладки к сообщениям, отслеживая переключение вкладок и навигацию. Требуется разрешение на чтение содержимого страницы.",
  "general.languageLabel": "Язык интерфейса",
  "general.languageDescription":
    "По умолчанию используется язык браузера. Неподдерживаемые языки браузера переключаются на английский.",
  "general.followBrowserLanguage": "Следовать языку браузера",
  "general.currentLanguage": "Текущий язык интерфейса: {language}",
  "general.saveError": "Не удалось сохранить общие настройки.",
  "llm.sectionTitle": "Поставщик LLM",
  "llm.providerLabel": "Поставщик",
  "llm.providerAriaLabel": "Поставщик LLM",
  "llm.providerDocs": "Документация поставщика",
  "llm.apiKeyLabel": "API-ключ",
  "llm.apiKeyOptional": "API-ключ (необязательно)",
  "llm.getApiKey": "Нужен API-ключ? Получите его у {provider}",
  "llm.baseUrlLabel": "Базовый URL",
  "llm.baseUrlHelp":
    "HTTPS-эндпоинт, совместимый с OpenAI. Путь используется точно как введён; суффикс не добавляется.",
  "llm.azureEndpointLabel": "Эндпоинт ресурса",
  "llm.azureEndpointHelp":
    "Эндпоинт ресурса Azure OpenAI, например https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Регион AWS",
  "llm.regionHelp":
    "Регион, в котором размещён bedrock-runtime, например us-east-1.",
  "llm.modelLabel": "ID модели",
  "llm.modelHelpDefault":
    "Идентификатор модели, отправляемый этому поставщику.",
  "llm.saveError": "Не удалось сохранить настройки.",
  "llm.recommended": "Рекомендуется",
  "provider.openai.description": "Официальный API Chat Completions от OpenAI.",
  "provider.anthropic.description":
    "Использует слой совместимости OpenAI SDK от Anthropic для моделей Claude.",
  "provider.gemini.description":
    "Использует совместимый с OpenAI эндпоинт Gemini.",
  "provider.xai.description": "API Chat Completions от xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Введите имя развёртывания как ID модели.",
  "provider.azure.modelHelp": "Используйте имя развёртывания модели Azure.",
  "provider.bedrock.description":
    "Совместимый с OpenAI Chat Completions в Bedrock Runtime с API-ключом Bedrock.",
  "provider.bedrock.modelHelp":
    "Используйте ID модели или профиля вывода, поддерживаемый Chat Completions в bedrock-runtime.",
  "provider.openrouter.description": "Единый шлюз моделей OpenRouter.",
  "provider.deepseek.description": "API Chat Completions от DeepSeek.",
  "provider.modellix.description":
    "Шлюз LLM Modellix. ID моделей используют формат provider/name.",
  "provider.modellix.modelHelp":
    "Используйте полный ID модели Modellix, например provider/name.",
  "provider.custom.label": "Пользовательский",
  "provider.custom.description":
    "Любой HTTPS-эндпоинт, совместимый с Chat Completions от OpenAI. API-ключ необязателен.",
  "provider.custom.modelHelp":
    "Используйте точный ID модели, ожидаемый вашим эндпоинтом.",
  "mcp.heading": "MCP-серверы",
  "mcp.description":
    "Подключайте удалённые MCP-серверы через Streamable HTTP. Включение сервера разрешает ассистенту вызывать все его инструменты без подтверждения для каждого вызова. Изменения на карточках сохраняются автоматически; изменения конфигурации требуют подтверждения.",
  "mcp.addServer": "Добавить MCP-сервер",
  "mcp.saveError": "Не удалось сохранить настройки MCP.",
  "mcp.enableServer": "Включить {server}",
  "mcp.enableServerGeneric": "Включить MCP-сервер",
  "mcp.addApiKeyToEnable": "Добавьте API-ключ, чтобы включить этот сервер.",
  "mcp.apiKeyOptional":
    "API-ключ необязателен — сервер можно включить и без него.",
  "mcp.refreshTools": "Обновить инструменты",
  "mcp.refreshToolsTitle": "Обновить инструменты",
  "mcp.noTools": "Этот сервер не сообщает об инструментах.",
  "mcp.tavilyApiKeyLabel": "API-ключ Tavily",
  "mcp.exaApiKeyLabel": "API-ключ Exa",
  "mcp.exaHelp":
    "Без ключа поиск и извлечение Exa работают с бесплатным лимитом частоты. API-ключ открывает инструменты Exa Agent.",
  "mcp.optional": "(необязательно)",
  "mcp.getApiKey": "Получить API-ключ",
  "mcp.exaDocs": "Документация Exa MCP",
  "mcp.tavilyDocs": "Документация Tavily MCP",
  "mcp.exaKeyPlaceholder": "Ваш API-ключ Exa",
  "mcp.serverNameLabel": "Имя сервера",
  "mcp.serverNamePlaceholder": "Мой MCP-сервер",
  "mcp.serverUrlLabel": "URL сервера",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Заголовки",
  "mcp.queryTitle": "Параметры запроса",
  "mcp.addHeader": "Добавить заголовок",
  "mcp.addQuery": "Добавить параметр",
  "mcp.noHeaders": "Заголовки не настроены.",
  "mcp.noQuery": "Параметры запроса не настроены.",
  "mcp.headerNamePlaceholder": "Имя заголовка",
  "mcp.queryNamePlaceholder": "Имя параметра",
  "mcp.valuePlaceholder": "Значение",
  "mcp.entryHeader": "Заголовок",
  "mcp.entryQuery": "Параметр",
  "mcp.confirmVerify": "Подтвердить и проверить",
  "mcp.verifying": "Проверка…",
  "mcp.confirmHint":
    "Выполняется подключение к серверу и обновление списка его инструментов для проверки новых настроек. Сохранённая конфигурация заменяется только после успешной проверки.",
  "mcp.noChanges": "Нет изменений",
  "mcp.refreshNeedsConfirm":
    "Подтвердите изменения перед обновлением инструментов.",
  "mcp.deleteTitle": "Удалить сервер",
  "mcp.closeEditorAria": "Закрыть редактор сервера",
  "mcp.verifyFailed":
    "Проверка не пройдена. Сохранённая конфигурация не изменена.",
  "mcp.deepseekToolsApiKeyLabel": "API-ключ DeepSeek",
  "mcp.deepseekToolsHelp":
    "Требуется для вызова поиска, загрузки страниц и OCR DeepSeek. Запросы отправляются напрямую из браузера на api.deepseek.com и оплачиваются DeepSeek.",
  "mcp.deepseekToolsDocs": "Документация API DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Сочетания клавиш",
  "sidepanel.settingsTitle": "Настройки",
  "sidepanel.clearChatTitle": "Очистить чат",
  "sidepanel.settingsLoadError": "Не удалось загрузить настройки: {error}",
  "sidepanel.heroTitle": "Привет! Чем могу помочь?",
  "sidepanel.heroDescription":
    "Спросите о странице, которую читаете, прикрепите файл или выделите текст, чтобы добавить его как контекст.",
  "sidepanel.providerNotConfigured":
    "Заполните обязательные настройки, чтобы начать чат",
  "sidepanel.configureProvider":
    "Настройте {provider} перед отправкой сообщения. {errors}",
  "sidepanel.readPage": "Прочитать страницу",
  "sidepanel.readCurrentPageTitle": "Прочитать текущую страницу как контекст",
  "sidepanel.removePageContextTitle": "Удалить контекст страницы",
  "sidepanel.removeAttachmentTitle": "Удалить вложение",
  "sidepanel.removeSelectedTextTitle": "Удалить контекст выделенного текста",
  "sidepanel.dismissMcpWarningTitle": "Скрыть предупреждение MCP",
  "sidepanel.typeMessagePlaceholder": "Введите сообщение...",
  "sidepanel.uploadAttachmentTitle": "Загрузить вложение",
  "sidepanel.llmSettingsRequired": "Требуются настройки LLM",
  "sidepanel.requestFailed": "Запрос не выполнен",
  "sidepanel.connectingMcp": "Подключение к MCP-серверам…",
  "sidepanel.unavailableMcp":
    "Недоступные MCP-серверы: {servers}. Подробности смотрите в настройках.",
  "sidepanel.emptyResponse":
    "Извините, получен пустой ответ. Попробуйте снова.",
  "sidepanel.unknownError": "Произошла неизвестная ошибка",
  "sidepanel.mcpManagerUnavailable": "Менеджер MCP недоступен.",
  "sidepanel.copyTitle": "Копировать",
  "sidepanel.stepInvalidAction": "Недопустимый запрос действия",
  "sidepanel.runningStep": "Выполняется {label}…",
  "sidepanel.failedStep": "Ошибка: {label}",
  "sidepanel.completedStep": "Завершено: {label}",
  "sidepanel.stopGenerating": "Остановить генерацию",
  "sidepanel.stoppedResponse": "Генерация остановлена",
  "sidepanel.stoppedStep": "Остановлено: {label}",
  "sidepanel.uploadTooLarge":
    "Файл слишком большой. Максимальный размер — {size}MB.",
  "sidepanel.uploadUnsupported":
    "Неподдерживаемый тип файла. Загрузите документ, изображение, аудио- или видеофайл.",
  "sidepanel.docxInvalid": "Не удалось разобрать этот файл DOCX.",
  "sidepanel.docxParseFailed": "Не удалось разобрать содержимое DOCX.",
  "sidepanel.uploadNoText": "В этом документе не найден читаемый текст.",
  "sidepanel.uploadReadFailed": "Не удалось прочитать вложение.",
  "validation.validHttpsUrl":
    "Введите корректный URL, начинающийся с https://.",
  "validation.httpsOnly": "Поддерживаются только HTTPS URL.",
  "validation.embeddedCredentials":
    "URL не должен содержать встроенные учётные данные.",
  "validation.noQueryOrHash": "URL не должен содержать строку запроса или хеш.",
  "validation.baseUrlRequired": "Требуется базовый URL.",
  "validation.azureEndpointRequired": "Требуется эндпоинт ресурса.",
  "validation.azureDeploymentUrl":
    "Введите эндпоинт ресурса Azure, а не URL развёртывания.",
  "validation.azureEndpointPath":
    "Введите корень ресурса или его эндпоинт /openai/v1.",
  "validation.awsRegion": "Введите корректный регион AWS, например us-east-1.",
  "validation.modelRequired": "Требуется ID модели.",
  "validation.apiKeyRequired": "Требуется API-ключ.",
  "validation.endpointInvalid": "Недопустимая конфигурация эндпоинта.",
  "validation.serverUrlRequired": "Требуется URL сервера.",
  "validation.mcpHttpsOnly": "Поддерживаются только HTTPS MCP URL.",
  "validation.serverEmbeddedCredentials":
    "URL сервера не должен содержать встроенные учётные данные.",
  "validation.serverNoHash": "URL сервера не должен содержать хеш-фрагмент.",
  "validation.serverNameRequired": "Требуется имя сервера.",
  "validation.deepseekToolsKeyRequired": "Требуется API-ключ DeepSeek.",
  "validation.tavilyKeyRequired": "Требуется API-ключ Tavily.",
  "validation.entryNameRequired": "Для {kind} {row} требуется имя.",
  "validation.entryNoLineBreaks":
    "{kind} {row} не может содержать переносы строк.",
  "validation.headerInvalidName": "Заголовок {row} имеет недопустимое имя.",
  "validation.headerManaged": "Заголовок {name} управляется MCP-клиентом.",
  "validation.headerDuplicated": "Заголовок {name} дублируется.",
  "general.followUpLabel": "Дополнительные сообщения во время ответа",
  "general.followUpDescription":
    "Выберите, что происходит, если вы отправляете сообщение, пока ассистент ещё отвечает. Сообщения в очереди отправляются автоматически после завершения текущего ответа; немедленная отправка прерывает текущий ответ и отправляет новое сообщение.",
  "general.followUpQueue":
    "Поставить в очередь до завершения текущего ответа (по умолчанию)",
  "general.followUpInterrupt": "Отправить сразу и прервать текущий ответ",
  "sidepanel.newChatTitle": "Новый чат",
  "sidepanel.conversationsTitle": "Диалоги",
  "sidepanel.noConversations": "Сохранённых диалогов пока нет",
  "sidepanel.queuedHeading":
    "В очереди ({count}) · отправится после этого ответа",
  "sidepanel.removeQueuedTitle": "Удалить сообщение из очереди",
  "llm.discount": "Скидка",
  "general.shortcutsDescription":
    "Откройте настройки сочетаний клавиш Chrome, чтобы настроить горячие клавиши этого расширения.",
  "general.shortcutsOpen": "Открыть настройки сочетаний",
  "sidepanel.setupProviderSupport":
    "Поддерживаются OpenRouter, OpenAI, Anthropic, Gemini и другие популярные LLM-провайдеры.",
  "mcp.modellixApiKeyLabel": "API-ключ Modellix",
  "mcp.modellixKeyHelp":
    "Ваш API-ключ Modellix отправляется как Bearer-токен. Создайте его в консоли Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Документация MCP Media Generation",
  "mcp.decisionMakerDocs": "Документация MCP Decision",
  "validation.modellixKeyRequired": "Требуется API-ключ Modellix.",
  "mcp.tavilyDescription":
    "Веб-поиск, извлечение, картирование и сканирование с помощью Tavily.",
  "mcp.exaDescription":
    "Веб-поиск, загрузка страниц и исследовательские агенты с Exa.",
  "mcp.deepseekToolsDescription":
    "Поиск, загрузка страниц и OCR с помощью встроенных инструментов DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Создавайте и отслеживайте задачи изображений, видео и аудио с Modellix.",
  "mcp.decisionMakerDescription":
    "Вызывайте модели Modellix Decision System One прямо из чата.",
  "mcp.docsDescription": "Поиск и чтение документации Modellix.",
  "mcp.serverDescriptionLabel": "Описание",
  "mcp.serverDescriptionPlaceholder": "Для чего этот сервер?",
  "sidepanel.copyImage": "Скопировать изображение",
  "sidepanel.downloadImage": "Скачать изображение"
} satisfies Record<TranslationKey, string>

export default ru
