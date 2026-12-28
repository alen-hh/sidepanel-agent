import type { TranslationKey } from "./en"

const ja = {
  "common.cancel": "キャンセル",
  "common.close": "閉じる",
  "common.delete": "削除",
  "common.refresh": "更新",
  "common.configure": "設定",
  "common.remove": "削除",
  "common.loading": "読み込み中...",
  "common.notConnected": "未接続",
  "common.connecting": "接続中…",
  "common.connectedTools": "接続済み · ツール: {count}",
  "common.verifiedTools": "検証済み · ツール: {count}",
  "common.toolsHeading": "ツール ({count})",
  "common.enabled": "有効",
  "common.disabled": "無効",
  "common.newMcpServer": "新しい MCP サーバー",
  "common.builtIn": "組み込み",
  "common.notConfigured": "未設定",
  "common.failedToLoadSettings": "設定の読み込みに失敗しました。",
  "common.working": "処理中…",
  "common.thinking": "思考中…",
  "common.thoughtComplete": "思考完了",
  "common.openSettings": "設定を開く",
  "common.save": "保存",
  "common.saved": "保存済み",
  "common.saving": "保存中...",
  "common.confirmDelete": "削除を確認",
  "common.show": "表示",
  "common.hide": "非表示",
  "settings.title": "設定",
  "settings.subtitle": "一般設定、LLM プロバイダー、MCP サーバーを設定します",
  "settings.tabsLabel": "設定セクション",
  "tab.general": "一般",
  "tab.llm": "LLM プロバイダー",
  "tab.mcp": "MCP サーバー",
  "general.heading": "一般",
  "general.autoReadLabel": "現在のページを自動的にコンテキストとして読み取る",
  "general.autoReadDescription":
    "アクティブなタブのページ内容をメッセージに自動添付し、タブ切り替えやページ移動に追従して更新します。ページ内容の読み取り権限が必要です。",
  "general.languageLabel": "表示言語",
  "general.languageDescription":
    "初期値はブラウザの言語です。対応していないブラウザ言語は英語にフォールバックします。",
  "general.followBrowserLanguage": "ブラウザの言語に従う",
  "general.currentLanguage": "現在の表示言語: {language}",
  "general.saveError": "一般設定の保存に失敗しました。",
  "llm.sectionTitle": "LLM プロバイダー",
  "llm.providerLabel": "プロバイダー",
  "llm.providerAriaLabel": "LLM プロバイダー",
  "llm.providerDocs": "プロバイダーのドキュメント",
  "llm.apiKeyLabel": "API キー",
  "llm.apiKeyOptional": "API キー（任意）",
  "llm.getApiKey": "API キーが必要ですか？{provider} から取得",
  "llm.baseUrlLabel": "ベース URL",
  "llm.baseUrlHelp":
    "OpenAI 互換の HTTPS エンドポイント。パスは入力どおりに使用され、接尾辞は自動追加されません。",
  "llm.azureEndpointLabel": "リソースエンドポイント",
  "llm.azureEndpointHelp":
    "Azure OpenAI のリソースエンドポイント（例: https://your-resource.openai.azure.com）。",
  "llm.regionLabel": "AWS リージョン",
  "llm.regionHelp": "bedrock-runtime をホストするリージョン（例: us-east-1）。",
  "llm.modelLabel": "モデル ID",
  "llm.modelHelpDefault": "このプロバイダーに送信されるモデル識別子。",
  "llm.saveError": "設定の保存に失敗しました。",
  "llm.recommended": "おすすめ",
  "provider.openai.description": "OpenAI 公式の Chat Completions API。",
  "provider.anthropic.description":
    "Anthropic の OpenAI SDK 互換レイヤーを使用して Claude モデルに接続します。",
  "provider.gemini.description":
    "Gemini の OpenAI 互換エンドポイントを使用します。",
  "provider.xai.description": "xAI Chat Completions API。",
  "provider.azure.description":
    "Azure OpenAI v1 API。デプロイ名をモデル ID として入力してください。",
  "provider.azure.modelHelp": "Azure のモデルデプロイ名を使用してください。",
  "provider.bedrock.description":
    "Bedrock API キーで Bedrock Runtime の OpenAI 互換 Chat Completions を使用します。",
  "provider.bedrock.modelHelp":
    "bedrock-runtime Chat Completions がサポートするモデルまたは推論プロファイル ID を使用してください。",
  "provider.openrouter.description": "OpenRouter の統合モデルゲートウェイ。",
  "provider.deepseek.description": "DeepSeek Chat Completions API。",
  "provider.modellix.description":
    "Modellix LLM ゲートウェイ。モデル ID は provider/name 形式です。",
  "provider.modellix.modelHelp":
    "provider/name のような完全な Modellix モデル ID を使用してください。",
  "provider.custom.label": "カスタム",
  "provider.custom.description":
    "OpenAI 互換の任意の HTTPS Chat Completions エンドポイント。API キーは任意です。",
  "provider.custom.modelHelp":
    "エンドポイントが期待する正確なモデル ID を使用してください。",
  "mcp.heading": "MCP サーバー",
  "mcp.description":
    "Streamable HTTP でリモート MCP サーバーに接続します。サーバーを有効にすると、アシスタントがすべてのツールを確認なしで呼び出せるようになります。カード上の変更は自動保存され、設定の変更には確認が必要です。",
  "mcp.addServer": "MCP サーバーを追加",
  "mcp.saveError": "MCP 設定の保存に失敗しました。",
  "mcp.enableServer": "{server} を有効にする",
  "mcp.enableServerGeneric": "MCP サーバーを有効にする",
  "mcp.addApiKeyToEnable":
    "このサーバーを有効にするには API キーを追加してください。",
  "mcp.apiKeyOptional":
    "API キーは任意です。入力しなくてもこのサーバーを有効にできます。",
  "mcp.refreshTools": "ツールを更新",
  "mcp.refreshToolsTitle": "ツールを更新",
  "mcp.noTools": "このサーバーはツールを報告していません。",
  "mcp.tavilyApiKeyLabel": "Tavily API キー",
  "mcp.exaApiKeyLabel": "Exa API キー",
  "mcp.exaHelp":
    "キーなしでも Exa の検索と取得は無料のレート制限内で利用できます。API キーを設定すると Exa Agent ツールが利用できます。",
  "mcp.optional": "（任意）",
  "mcp.getApiKey": "API キーを取得",
  "mcp.exaDocs": "Exa MCP ドキュメント",
  "mcp.tavilyDocs": "Tavily MCP ドキュメント",
  "mcp.exaKeyPlaceholder": "Exa API キー",
  "mcp.serverNameLabel": "サーバー名",
  "mcp.serverNamePlaceholder": "My MCP server",
  "mcp.serverUrlLabel": "サーバー URL",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "ヘッダー",
  "mcp.queryTitle": "クエリパラメーター",
  "mcp.addHeader": "ヘッダーを追加",
  "mcp.addQuery": "クエリを追加",
  "mcp.noHeaders": "ヘッダーは設定されていません。",
  "mcp.noQuery": "クエリパラメーターは設定されていません。",
  "mcp.headerNamePlaceholder": "ヘッダー名",
  "mcp.queryNamePlaceholder": "クエリ名",
  "mcp.valuePlaceholder": "値",
  "mcp.entryHeader": "ヘッダー",
  "mcp.entryQuery": "クエリ",
  "mcp.confirmVerify": "確認して検証",
  "mcp.verifying": "検証中…",
  "mcp.confirmHint":
    "新しい設定を検証するためサーバーに接続し、ツール一覧を更新します。検証が成功した場合のみ保存済みの設定を置き換えます。",
  "mcp.noChanges": "変更なし",
  "mcp.refreshNeedsConfirm": "ツールを更新する前に変更を確認してください。",
  "mcp.deleteTitle": "サーバーを削除",
  "mcp.closeEditorAria": "サーバーエディターを閉じる",
  "mcp.verifyFailed":
    "検証に失敗しました。保存済みの設定は変更されていません。",
  "mcp.deepseekToolsApiKeyLabel": "DeepSeek API キー",
  "mcp.deepseekToolsHelp":
    "DeepSeek の検索・取得・OCR を呼び出すために必要です。リクエストはブラウザから api.deepseek.com に直接送信され、DeepSeek により課金されます。",
  "mcp.deepseekToolsDocs": "DeepSeek API ドキュメント",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "キーボードショートカット",
  "sidepanel.settingsTitle": "設定",
  "sidepanel.clearChatTitle": "チャットをクリア",
  "sidepanel.settingsLoadError": "設定を読み込めませんでした: {error}",
  "sidepanel.heroTitle": "こんにちは！何をお手伝いしましょうか？",
  "sidepanel.heroDescription":
    "閲覧中のページについて質問したり、ファイルを添付したり、テキストを選択してコンテキストに追加できます。",
  "sidepanel.providerNotConfigured":
    "必須設定を完了するとチャットを開始できます",
  "sidepanel.configureProvider":
    "メッセージを送信する前に {provider} を設定してください。{errors}",
  "sidepanel.readPage": "ページを読み取る",
  "sidepanel.readCurrentPageTitle": "現在のページをコンテキストとして読み取る",
  "sidepanel.removePageContextTitle": "ページのコンテキストを削除",
  "sidepanel.removeAttachmentTitle": "添付ファイルを削除",
  "sidepanel.removeSelectedTextTitle": "選択テキストのコンテキストを削除",
  "sidepanel.dismissMcpWarningTitle": "MCP の警告を閉じる",
  "sidepanel.typeMessagePlaceholder": "メッセージを入力...",
  "sidepanel.uploadAttachmentTitle": "ファイルを添付",
  "sidepanel.llmSettingsRequired": "LLM の設定が必要です",
  "sidepanel.requestFailed": "リクエストに失敗しました",
  "sidepanel.connectingMcp": "MCP サーバーに接続中…",
  "sidepanel.unavailableMcp":
    "利用できない MCP サーバー: {servers}。詳細は設定を確認してください。",
  "sidepanel.emptyResponse":
    "申し訳ありません、空の応答を受信しました。もう一度お試しください。",
  "sidepanel.unknownError": "不明なエラーが発生しました",
  "sidepanel.mcpManagerUnavailable": "MCP マネージャーを利用できません。",
  "sidepanel.copyTitle": "コピー",
  "sidepanel.stepInvalidAction": "無効なアクションリクエスト",
  "sidepanel.runningStep": "{label} を実行中…",
  "sidepanel.failedStep": "{label} に失敗しました",
  "sidepanel.completedStep": "{label} が完了しました",
  "sidepanel.stopGenerating": "生成を停止",
  "sidepanel.stoppedResponse": "生成を停止しました",
  "sidepanel.stoppedStep": "{label} を停止しました",
  "sidepanel.uploadTooLarge":
    "ファイルが大きすぎます。最大サイズは {size}MB です。",
  "sidepanel.uploadUnsupported":
    "サポートされていないファイル形式です。ドキュメント、画像、音声、または動画ファイルをアップロードしてください。",
  "sidepanel.docxInvalid": "この DOCX ファイルは解析できません。",
  "sidepanel.docxParseFailed": "DOCX の内容の解析に失敗しました。",
  "sidepanel.uploadNoText":
    "このドキュメントには読み取れるテキストがありません。",
  "sidepanel.uploadReadFailed": "添付ファイルの読み取りに失敗しました。",
  "validation.validHttpsUrl":
    "https:// で始まる有効な URL を入力してください。",
  "validation.httpsOnly": "HTTPS URL のみサポートされています。",
  "validation.embeddedCredentials": "URL に認証情報を含めることはできません。",
  "validation.noQueryOrHash":
    "URL にクエリ文字列やフラグメントを含めることはできません。",
  "validation.baseUrlRequired": "ベース URL は必須です。",
  "validation.azureEndpointRequired": "リソースエンドポイントは必須です。",
  "validation.azureDeploymentUrl":
    "デプロイ URL ではなく Azure のリソースエンドポイントを入力してください。",
  "validation.azureEndpointPath":
    "リソースのルートまたは /openai/v1 エンドポイントを入力してください。",
  "validation.awsRegion":
    "us-east-1 のような有効な AWS リージョンを入力してください。",
  "validation.modelRequired": "モデル ID は必須です。",
  "validation.apiKeyRequired": "API キーは必須です。",
  "validation.endpointInvalid": "エンドポイント設定が無効です。",
  "validation.serverUrlRequired": "サーバー URL は必須です。",
  "validation.mcpHttpsOnly": "HTTPS の MCP URL のみサポートされています。",
  "validation.serverEmbeddedCredentials":
    "サーバー URL に認証情報を含めることはできません。",
  "validation.serverNoHash":
    "サーバー URL にハッシュフラグメントを含めることはできません。",
  "validation.serverNameRequired": "サーバー名は必須です。",
  "validation.deepseekToolsKeyRequired": "DeepSeek API キーが必要です。",
  "validation.tavilyKeyRequired": "Tavily API キーは必須です。",
  "validation.entryNameRequired": "{kind} {row} には名前が必要です。",
  "validation.entryNoLineBreaks":
    "{kind} {row} に改行を含めることはできません。",
  "validation.headerInvalidName": "ヘッダー {row} の名前が無効です。",
  "validation.headerManaged":
    "ヘッダー {name} は MCP クライアントが管理しています。",
  "validation.headerDuplicated": "ヘッダー {name} が重複しています。",
  "general.followUpLabel": "返信中に追加送信するメッセージ",
  "general.followUpDescription":
    "アシスタントが返信している間にメッセージを送信したときの動作を選択します。キューに入ったメッセージは現在の返信が終わってから自動的に送信されます。すぐに送信すると現在の返信を中断して新しいメッセージを送信します。",
  "general.followUpQueue": "現在の返信が終わってから送信する（キュー・既定）",
  "general.followUpInterrupt": "すぐに送信して現在の返信を中断する",
  "sidepanel.newChatTitle": "新しいチャット",
  "sidepanel.conversationsTitle": "会話履歴",
  "sidepanel.noConversations": "保存された会話はまだありません",
  "sidepanel.queuedHeading": "キュー ({count}) · この返信が終わると送信",
  "sidepanel.removeQueuedTitle": "キューのメッセージを削除",
  "llm.discount": "割引",
  "general.shortcutsDescription":
    "Chrome のショートカット設定を開き、この拡張機能のキーボードショートカットをカスタマイズします。",
  "general.shortcutsOpen": "ショートカット設定を開く",
  "sidepanel.setupProviderSupport":
    "OpenRouter、OpenAI、Anthropic、Gemini など主要な LLM プロバイダーに対応しています。",
  "mcp.modellixApiKeyLabel": "Modellix API キー",
  "mcp.modellixKeyHelp":
    "Modellix API キーは Bearer トークンとして送信されます。Modellix コンソールで作成してください。",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Media Generation MCP ドキュメント",
  "mcp.decisionMakerDocs": "Decision MCP ドキュメント",
  "validation.modellixKeyRequired": "Modellix API キーが必要です。",
  "mcp.tavilyDescription":
    "Tavily によるウェブ検索、コンテンツ抽出、マップ、クロール。",
  "mcp.exaDescription":
    "Exa によるウェブ検索、ページ取得、リサーチエージェント。",
  "mcp.deepseekToolsDescription":
    "DeepSeek の内蔵ツールで検索、ページ取得、OCR を実行。",
  "mcp.mediaGenerationDescription":
    "Modellix で画像・動画・音声タスクを生成して追跡。",
  "mcp.decisionMakerDescription":
    "チャットから Modellix Decision System One モデルを呼び出し。",
  "mcp.docsDescription": "Modellix のドキュメントを検索・閲覧。",
  "mcp.serverDescriptionLabel": "説明",
  "mcp.serverDescriptionPlaceholder": "このサーバーの用途は？",
  "sidepanel.copyImage": "画像をコピー",
  "sidepanel.downloadImage": "画像をダウンロード"
} satisfies Record<TranslationKey, string>

export default ja
