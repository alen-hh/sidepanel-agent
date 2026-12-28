import type { TranslationKey } from "./en"

const pl = {
  "common.cancel": "Anuluj",
  "common.close": "Zamknij",
  "common.delete": "Usuń",
  "common.refresh": "Odśwież",
  "common.configure": "Konfiguruj",
  "common.remove": "Usuń",
  "common.loading": "Ładowanie...",
  "common.notConnected": "Nie połączono",
  "common.connecting": "Łączenie…",
  "common.connectedTools": "Połączono · Narzędzia: {count}",
  "common.verifiedTools": "Zweryfikowano · Narzędzia: {count}",
  "common.toolsHeading": "Narzędzia ({count})",
  "common.enabled": "Włączone",
  "common.disabled": "Wyłączone",
  "common.newMcpServer": "Nowy serwer MCP",
  "common.builtIn": "Wbudowany",
  "common.notConfigured": "Nieskonfigurowany",
  "common.failedToLoadSettings": "Nie udało się wczytać ustawień.",
  "common.working": "Pracuję…",
  "common.thinking": "Myślę…",
  "common.thoughtComplete": "Rozumowanie zakończone",
  "common.openSettings": "Otwórz ustawienia",
  "common.save": "Zapisz",
  "common.saved": "Zapisano",
  "common.saving": "Zapisywanie...",
  "common.confirmDelete": "Potwierdź usunięcie",
  "common.show": "Pokaż",
  "common.hide": "Ukryj",
  "settings.title": "Ustawienia",
  "settings.subtitle":
    "Skonfiguruj ogólne preferencje, dostawców LLM i serwery MCP",
  "settings.tabsLabel": "Sekcje ustawień",
  "tab.general": "Ogólne",
  "tab.llm": "Dostawcy LLM",
  "tab.mcp": "Serwery MCP",
  "general.heading": "Ogólne",
  "general.autoReadLabel": "Automatycznie czytaj bieżącą stronę jako kontekst",
  "general.autoReadDescription":
    "Automatycznie dołącza zawartość aktywnej karty do wiadomości, śledząc zmiany kart i nawigację. Wymaga uprawnienia do odczytu zawartości strony.",
  "general.languageLabel": "Język interfejsu",
  "general.languageDescription":
    "Domyślnie używany jest język przeglądarki. Nieobsługiwane języki przeglądarki zostaną zastąpione angielskim.",
  "general.followBrowserLanguage": "Używaj języka przeglądarki",
  "general.currentLanguage": "Bieżący język interfejsu: {language}",
  "general.saveError": "Nie udało się zapisać ustawień ogólnych.",
  "llm.sectionTitle": "Dostawca LLM",
  "llm.providerLabel": "Dostawca",
  "llm.providerAriaLabel": "Dostawca LLM",
  "llm.providerDocs": "Dokumentacja dostawcy",
  "llm.apiKeyLabel": "Klucz API",
  "llm.apiKeyOptional": "Klucz API (opcjonalny)",
  "llm.getApiKey": "Potrzebujesz klucza API? Uzyskaj go od {provider}",
  "llm.baseUrlLabel": "Bazowy URL",
  "llm.baseUrlHelp":
    "Endpoint HTTPS zgodny z OpenAI. Ścieżka jest używana dokładnie tak, jak wpisano; nie dodaje się żadnego sufiksu.",
  "llm.azureEndpointLabel": "Endpoint zasobu",
  "llm.azureEndpointHelp":
    "Endpoint zasobu Azure OpenAI, na przykład https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Region AWS",
  "llm.regionHelp": "Region hostujący bedrock-runtime, na przykład us-east-1.",
  "llm.modelLabel": "Identyfikator modelu",
  "llm.modelHelpDefault": "Identyfikator modelu wysyłany do tego dostawcy.",
  "llm.saveError": "Nie udało się zapisać ustawień.",
  "llm.recommended": "Zalecany",
  "provider.openai.description": "Oficjalne API Chat Completions OpenAI.",
  "provider.anthropic.description":
    "Używa warstwy zgodności SDK OpenAI od Anthropic dla modeli Claude.",
  "provider.gemini.description": "Używa endpointu Gemini zgodnego z OpenAI.",
  "provider.xai.description": "API Chat Completions xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Wpisz nazwę wdrożenia jako identyfikator modelu.",
  "provider.azure.modelHelp": "Użyj nazwy wdrożenia modelu Azure.",
  "provider.bedrock.description":
    "Chat Completions zgodne z OpenAI w Bedrock Runtime z kluczem API Bedrock.",
  "provider.bedrock.modelHelp":
    "Użyj identyfikatora modelu lub profilu wnioskowania obsługiwanego przez Chat Completions w bedrock-runtime.",
  "provider.openrouter.description": "Zunifikowana brama modeli OpenRouter.",
  "provider.deepseek.description": "API Chat Completions DeepSeek.",
  "provider.modellix.description":
    "Brama LLM Modellix. Identyfikatory modeli mają format provider/name.",
  "provider.modellix.modelHelp":
    "Użyj pełnego identyfikatora modelu Modellix, np. provider/name.",
  "provider.custom.label": "Niestandardowy",
  "provider.custom.description":
    "Dowolny endpoint HTTPS zgodny z Chat Completions OpenAI. Klucz API jest opcjonalny.",
  "provider.custom.modelHelp":
    "Użyj dokładnego identyfikatora modelu oczekiwanego przez Twój endpoint.",
  "mcp.heading": "Serwery MCP",
  "mcp.description":
    "Połącz zdalne serwery MCP przez Streamable HTTP. Włączenie serwera upoważnia asystenta do używania wszystkich jego narzędzi bez potwierdzania każdego wywołania. Zmiany na kartach są zapisywane automatycznie; zmiany konfiguracji wymagają potwierdzenia.",
  "mcp.addServer": "Dodaj serwer MCP",
  "mcp.saveError": "Nie udało się zapisać ustawień MCP.",
  "mcp.enableServer": "Włącz {server}",
  "mcp.enableServerGeneric": "Włącz serwer MCP",
  "mcp.addApiKeyToEnable": "Dodaj klucz API, aby włączyć ten serwer.",
  "mcp.apiKeyOptional":
    "Klucz API jest opcjonalny — możesz włączyć ten serwer bez niego.",
  "mcp.refreshTools": "Odśwież narzędzia",
  "mcp.refreshToolsTitle": "Odśwież narzędzia",
  "mcp.noTools": "Ten serwer nie zgłasza żadnych narzędzi.",
  "mcp.tavilyApiKeyLabel": "Klucz API Tavily",
  "mcp.exaApiKeyLabel": "Klucz API Exa",
  "mcp.exaHelp":
    "Bez klucza wyszukiwanie i pobieranie Exa działa z darmowym limitem częstotliwości. Klucz API odblokowuje narzędzia Exa Agent.",
  "mcp.optional": "(opcjonalnie)",
  "mcp.getApiKey": "Uzyskaj klucz API",
  "mcp.exaDocs": "Dokumentacja Exa MCP",
  "mcp.tavilyDocs": "Dokumentacja Tavily MCP",
  "mcp.exaKeyPlaceholder": "Twój klucz API Exa",
  "mcp.serverNameLabel": "Nazwa serwera",
  "mcp.serverNamePlaceholder": "Mój serwer MCP",
  "mcp.serverUrlLabel": "URL serwera",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Nagłówki",
  "mcp.queryTitle": "Parametry zapytania",
  "mcp.addHeader": "Dodaj nagłówek",
  "mcp.addQuery": "Dodaj parametr",
  "mcp.noHeaders": "Nie skonfigurowano nagłówków.",
  "mcp.noQuery": "Nie skonfigurowano parametrów zapytania.",
  "mcp.headerNamePlaceholder": "Nazwa nagłówka",
  "mcp.queryNamePlaceholder": "Nazwa parametru",
  "mcp.valuePlaceholder": "Wartość",
  "mcp.entryHeader": "Nagłówek",
  "mcp.entryQuery": "Parametr",
  "mcp.confirmVerify": "Potwierdź i zweryfikuj",
  "mcp.verifying": "Weryfikowanie…",
  "mcp.confirmHint":
    "Serwer zostanie połączony, a jego narzędzia odświeżone w celu zweryfikowania nowych ustawień. Zapisana konfiguracja zostanie zastąpiona dopiero po pomyślnej weryfikacji.",
  "mcp.noChanges": "Brak zmian",
  "mcp.refreshNeedsConfirm": "Potwierdź zmiany przed odświeżeniem narzędzi.",
  "mcp.deleteTitle": "Usuń serwer",
  "mcp.closeEditorAria": "Zamknij edytor serwera",
  "mcp.verifyFailed":
    "Weryfikacja nie powiodła się. Zapisana konfiguracja nie została zmieniona.",
  "mcp.deepseekToolsApiKeyLabel": "Klucz API DeepSeek",
  "mcp.deepseekToolsHelp":
    "Wymagany do wywoływania wyszukiwania, pobierania stron i OCR DeepSeek. Żądania trafiają bezpośrednio z przeglądarki do api.deepseek.com i są rozliczane przez DeepSeek.",
  "mcp.deepseekToolsDocs": "Dokumentacja API DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Skróty klawiszowe",
  "sidepanel.settingsTitle": "Ustawienia",
  "sidepanel.clearChatTitle": "Wyczyść czat",
  "sidepanel.settingsLoadError": "Nie udało się wczytać ustawień: {error}",
  "sidepanel.heroTitle": "Cześć! W czym mogę pomóc?",
  "sidepanel.heroDescription":
    "Zapytaj o stronę, którą czytasz, dołącz plik lub zaznacz tekst, aby dodać go jako kontekst.",
  "sidepanel.providerNotConfigured":
    "Uzupełnij wymagane ustawienia, aby rozpocząć rozmowę",
  "sidepanel.configureProvider":
    "Skonfiguruj {provider} przed wysłaniem wiadomości. {errors}",
  "sidepanel.readPage": "Czytaj stronę",
  "sidepanel.readCurrentPageTitle": "Czytaj bieżącą stronę jako kontekst",
  "sidepanel.removePageContextTitle": "Usuń kontekst strony",
  "sidepanel.removeAttachmentTitle": "Usuń załącznik",
  "sidepanel.removeSelectedTextTitle": "Usuń kontekst zaznaczonego tekstu",
  "sidepanel.dismissMcpWarningTitle": "Odrzuć ostrzeżenie MCP",
  "sidepanel.typeMessagePlaceholder": "Wpisz wiadomość...",
  "sidepanel.uploadAttachmentTitle": "Prześlij załącznik",
  "sidepanel.llmSettingsRequired": "Wymagane ustawienia LLM",
  "sidepanel.requestFailed": "Żądanie nie powiodło się",
  "sidepanel.connectingMcp": "Łączenie z serwerami MCP…",
  "sidepanel.unavailableMcp":
    "Niedostępne serwery MCP: {servers}. Szczegóły znajdziesz w ustawieniach.",
  "sidepanel.emptyResponse":
    "Przepraszam, otrzymałem pustą odpowiedź. Spróbuj ponownie.",
  "sidepanel.unknownError": "Wystąpił nieznany błąd",
  "sidepanel.mcpManagerUnavailable": "Menedżer MCP jest niedostępny.",
  "sidepanel.copyTitle": "Kopiuj",
  "sidepanel.stepInvalidAction": "Nieprawidłowe żądanie akcji",
  "sidepanel.runningStep": "Uruchamianie {label}…",
  "sidepanel.failedStep": "Nie udało się: {label}",
  "sidepanel.completedStep": "Ukończono {label}",
  "sidepanel.stopGenerating": "Zatrzymaj generowanie",
  "sidepanel.stoppedResponse": "Generowanie zatrzymane",
  "sidepanel.stoppedStep": "Zatrzymano {label}",
  "sidepanel.uploadTooLarge":
    "Plik jest za duży. Maksymalny rozmiar to {size}MB.",
  "sidepanel.uploadUnsupported":
    "Nieobsługiwany typ pliku. Prześlij dokument, obraz, plik audio lub wideo.",
  "sidepanel.docxInvalid": "Nie można przeanalizować tego pliku DOCX.",
  "sidepanel.docxParseFailed": "Nie udało się przeanalizować zawartości DOCX.",
  "sidepanel.uploadNoText":
    "W tym dokumencie nie znaleziono czytelnego tekstu.",
  "sidepanel.uploadReadFailed": "Nie udało się odczytać załącznika.",
  "validation.validHttpsUrl":
    "Wpisz prawidłowy URL zaczynający się od https://.",
  "validation.httpsOnly": "Obsługiwane są tylko adresy URL HTTPS.",
  "validation.embeddedCredentials":
    "Adresy URL nie mogą zawierać osadzonych danych uwierzytelniających.",
  "validation.noQueryOrHash":
    "Adresy URL nie mogą zawierać ciągu zapytania ani fragmentu.",
  "validation.baseUrlRequired": "Bazowy URL jest wymagany.",
  "validation.azureEndpointRequired": "Endpoint zasobu jest wymagany.",
  "validation.azureDeploymentUrl":
    "Wpisz endpoint zasobu Azure, a nie URL wdrożenia.",
  "validation.azureEndpointPath":
    "Wpisz katalog główny zasobu lub jego endpoint /openai/v1.",
  "validation.awsRegion": "Wpisz prawidłowy region AWS, np. us-east-1.",
  "validation.modelRequired": "Identyfikator modelu jest wymagany.",
  "validation.apiKeyRequired": "Klucz API jest wymagany.",
  "validation.endpointInvalid": "Konfiguracja endpointu jest nieprawidłowa.",
  "validation.serverUrlRequired": "URL serwera jest wymagany.",
  "validation.mcpHttpsOnly": "Obsługiwane są tylko adresy URL MCP HTTPS.",
  "validation.serverEmbeddedCredentials":
    "Adresy URL serwera nie mogą zawierać osadzonych danych uwierzytelniających.",
  "validation.serverNoHash":
    "Adresy URL serwera nie mogą zawierać fragmentu hash.",
  "validation.serverNameRequired": "Nazwa serwera jest wymagana.",
  "validation.deepseekToolsKeyRequired": "Wymagany jest klucz API DeepSeek.",
  "validation.tavilyKeyRequired": "Wymagany jest klucz API Tavily.",
  "validation.entryNameRequired": "{kind} {row} wymaga nazwy.",
  "validation.entryNoLineBreaks":
    "{kind} {row} nie może zawierać znaków nowego wiersza.",
  "validation.headerInvalidName": "Nagłówek {row} ma nieprawidłową nazwę.",
  "validation.headerManaged":
    "Nagłówek {name} jest zarządzany przez klienta MCP.",
  "validation.headerDuplicated": "Nagłówek {name} jest zduplikowany.",
  "general.followUpLabel": "Wiadomości uzupełniające podczas odpowiedzi",
  "general.followUpDescription":
    "Wybierz, co ma się stać, gdy wyślesz wiadomość, a asystent nadal odpowiada. Wiadomości w kolejce są wysyłane automatycznie po zakończeniu bieżącej odpowiedzi; natychmiastowe wysłanie przerywa bieżącą odpowiedź i wysyła nową wiadomość.",
  "general.followUpQueue":
    "Dodaj do kolejki do końca bieżącej odpowiedzi (domyślnie)",
  "general.followUpInterrupt": "Wyślij od razu i przerwij bieżącą odpowiedź",
  "sidepanel.newChatTitle": "Nowy czat",
  "sidepanel.conversationsTitle": "Rozmowy",
  "sidepanel.noConversations": "Brak zapisanych rozmów",
  "sidepanel.queuedHeading":
    "W kolejce ({count}) · wyśle się po tej odpowiedzi",
  "sidepanel.removeQueuedTitle": "Usuń wiadomość z kolejki",
  "llm.discount": "Zniżka",
  "general.shortcutsDescription":
    "Otwórz ustawienia skrótów Chrome, aby dostosować skróty klawiszowe tego rozszerzenia.",
  "general.shortcutsOpen": "Otwórz ustawienia skrótów",
  "sidepanel.setupProviderSupport":
    "Obsługuje OpenRouter, OpenAI, Anthropic, Gemini i innych popularnych dostawców LLM.",
  "mcp.modellixApiKeyLabel": "Klucz API Modellix",
  "mcp.modellixKeyHelp":
    "Twój klucz API Modellix jest wysyłany jako token Bearer. Utwórz go w konsoli Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Dokumentacja MCP Media Generation",
  "mcp.decisionMakerDocs": "Dokumentacja MCP Decision",
  "validation.modellixKeyRequired": "Wymagany jest klucz API Modellix.",
  "mcp.tavilyDescription":
    "Wyszukiwanie w sieci, ekstrakcja, mapowanie i indeksowanie z Tavily.",
  "mcp.exaDescription":
    "Wyszukiwanie w sieci, pobieranie stron i agenci badawczy z Exa.",
  "mcp.deepseekToolsDescription":
    "Wyszukuj, pobieraj strony i uruchamiaj OCR z wbudowanymi narzędziami DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Twórz i śledź zadania obrazów, wideo i audio z Modellix.",
  "mcp.decisionMakerDescription":
    "Wywołuj modele Modellix Decision System One z czatu.",
  "mcp.docsDescription": "Przeszukuj i czytaj dokumentację Modellix.",
  "mcp.serverDescriptionLabel": "Opis",
  "mcp.serverDescriptionPlaceholder": "Do czego służy ten serwer?",
  "sidepanel.copyImage": "Kopiuj obraz",
  "sidepanel.downloadImage": "Pobierz obraz"
} satisfies Record<TranslationKey, string>

export default pl
