import type { TranslationKey } from "./en"

const ms = {
  "common.cancel": "Batal",
  "common.close": "Tutup",
  "common.delete": "Padam",
  "common.refresh": "Muat semula",
  "common.configure": "Konfigur",
  "common.remove": "Alih keluar",
  "common.loading": "Memuatkan...",
  "common.notConnected": "Tidak disambungkan",
  "common.connecting": "Menyambungkan…",
  "common.connectedTools": "Disambungkan · Alat: {count}",
  "common.verifiedTools": "Disahkan · Alat: {count}",
  "common.toolsHeading": "Alat ({count})",
  "common.enabled": "Didayakan",
  "common.disabled": "Dinyahdayakan",
  "common.newMcpServer": "Pelayan MCP baharu",
  "common.builtIn": "Terbina dalam",
  "common.notConfigured": "Tidak dikonfigur",
  "common.failedToLoadSettings": "Gagal memuatkan tetapan.",
  "common.working": "Sedang berfungsi…",
  "common.thinking": "Sedang berfikir…",
  "common.thoughtComplete": "Pemikiran selesai",
  "common.openSettings": "Buka Tetapan",
  "common.save": "Simpan",
  "common.saved": "Disimpan",
  "common.saving": "Menyimpan...",
  "common.confirmDelete": "Sahkan padam",
  "common.show": "Tunjukkan",
  "common.hide": "Sembunyikan",
  "settings.title": "Tetapan",
  "settings.subtitle": "Konfigur keutamaan umum, penyedia LLM dan pelayan MCP",
  "settings.tabsLabel": "Bahagian tetapan",
  "tab.general": "Umum",
  "tab.llm": "Penyedia LLM",
  "tab.mcp": "Pelayan MCP",
  "general.heading": "Umum",
  "general.autoReadLabel":
    "Baca halaman semasa secara automatik sebagai konteks",
  "general.autoReadDescription":
    "Lampirkan kandungan tab aktif secara automatik pada mesej, mengikut pertukaran tab dan navigasi. Memerlukan kebenaran untuk membaca kandungan halaman.",
  "general.languageLabel": "Bahasa antara muka",
  "general.languageDescription":
    "Lalai kepada bahasa pelayar. Bahasa pelayar yang tidak disokong akan kembali kepada bahasa Inggeris.",
  "general.followBrowserLanguage": "Ikut bahasa pelayar",
  "general.currentLanguage": "Bahasa antara muka semasa: {language}",
  "general.saveError": "Gagal menyimpan tetapan umum.",
  "llm.sectionTitle": "Penyedia LLM",
  "llm.providerLabel": "Penyedia",
  "llm.providerAriaLabel": "Penyedia LLM",
  "llm.providerDocs": "Dokumentasi penyedia",
  "llm.apiKeyLabel": "Kunci API",
  "llm.apiKeyOptional": "Kunci API (pilihan)",
  "llm.getApiKey": "Perlukan kunci API? Dapatkan daripada {provider}",
  "llm.baseUrlLabel": "URL Asas",
  "llm.baseUrlHelp":
    "Titik akhir HTTPS serasi OpenAI. Laluan digunakan tepat seperti yang dimasukkan; tiada akhiran ditambah.",
  "llm.azureEndpointLabel": "Titik Akhir Sumber",
  "llm.azureEndpointHelp":
    "Titik akhir sumber Azure OpenAI, contohnya https://your-resource.openai.azure.com.",
  "llm.regionLabel": "Wilayah AWS",
  "llm.regionHelp":
    "Wilayah yang menempatkan bedrock-runtime, contohnya us-east-1.",
  "llm.modelLabel": "ID Model",
  "llm.modelHelpDefault": "Pengecam model yang dihantar kepada penyedia ini.",
  "llm.saveError": "Gagal menyimpan tetapan.",
  "llm.recommended": "Disyorkan",
  "provider.openai.description": "API Chat Completions rasmi OpenAI.",
  "provider.anthropic.description":
    "Menggunakan lapisan keserasian OpenAI SDK daripada Anthropic untuk model Claude.",
  "provider.gemini.description":
    "Menggunakan titik akhir Gemini yang serasi dengan OpenAI.",
  "provider.xai.description": "API Chat Completions xAI.",
  "provider.azure.description":
    "API Azure OpenAI v1. Masukkan nama penggunaan sebagai ID Model.",
  "provider.azure.modelHelp": "Gunakan nama penggunaan model Azure.",
  "provider.bedrock.description":
    "Chat Completions serasi OpenAI daripada Bedrock Runtime dengan kunci API Bedrock.",
  "provider.bedrock.modelHelp":
    "Gunakan ID model atau profil inferens yang disokong oleh Chat Completions bedrock-runtime.",
  "provider.openrouter.description": "Get laluan model bersatu OpenRouter.",
  "provider.deepseek.description": "API Chat Completions DeepSeek.",
  "provider.modellix.description":
    "Get laluan LLM Modellix. ID model menggunakan format provider/name.",
  "provider.modellix.modelHelp":
    "Gunakan ID model Modellix penuh seperti provider/name.",
  "provider.custom.label": "Tersuai",
  "provider.custom.description":
    "Mana-mana titik akhir HTTPS Chat Completions yang serasi OpenAI. Kunci API adalah pilihan.",
  "provider.custom.modelHelp":
    "Gunakan ID model tepat yang dijangka oleh titik akhir anda.",
  "mcp.heading": "Pelayan MCP",
  "mcp.description":
    "Sambungkan pelayan MCP jauh melalui Streamable HTTP. Mendayakan pelayan memberi kebenaran kepada pembantu untuk memanggil semua alatnya tanpa pengesahan setiap panggilan. Perubahan kad disimpan secara automatik; perubahan konfigurasi memerlukan pengesahan.",
  "mcp.addServer": "Tambah pelayan MCP",
  "mcp.saveError": "Gagal menyimpan tetapan MCP.",
  "mcp.enableServer": "Dayakan {server}",
  "mcp.enableServerGeneric": "Dayakan pelayan MCP",
  "mcp.addApiKeyToEnable": "Tambah kunci API untuk mendayakan pelayan ini.",
  "mcp.apiKeyOptional":
    "Kunci API pilihan — anda boleh mendayakan pelayan ini tanpanya.",
  "mcp.refreshTools": "Muat semula alat",
  "mcp.refreshToolsTitle": "Muat semula alat",
  "mcp.noTools": "Tiada alat dilaporkan oleh pelayan ini.",
  "mcp.tavilyApiKeyLabel": "Kunci API Tavily",
  "mcp.exaApiKeyLabel": "Kunci API Exa",
  "mcp.exaHelp":
    "Tanpa kunci, carian dan pengambilan Exa berfungsi dengan had kadar percuma. Kunci API membuka alat Exa Agent.",
  "mcp.optional": "(pilihan)",
  "mcp.getApiKey": "Dapatkan kunci API",
  "mcp.exaDocs": "Dokumentasi Exa MCP",
  "mcp.tavilyDocs": "Dokumentasi Tavily MCP",
  "mcp.exaKeyPlaceholder": "Kunci API Exa anda",
  "mcp.serverNameLabel": "Nama Pelayan",
  "mcp.serverNamePlaceholder": "Pelayan MCP saya",
  "mcp.serverUrlLabel": "URL Pelayan",
  "mcp.serverUrlPlaceholder": "https://example.com/mcp",
  "mcp.headersTitle": "Pengepala",
  "mcp.queryTitle": "Parameter Pertanyaan",
  "mcp.addHeader": "Tambah pengepala",
  "mcp.addQuery": "Tambah pertanyaan",
  "mcp.noHeaders": "Tiada pengepala dikonfigur.",
  "mcp.noQuery": "Tiada parameter pertanyaan dikonfigur.",
  "mcp.headerNamePlaceholder": "Nama pengepala",
  "mcp.queryNamePlaceholder": "Nama pertanyaan",
  "mcp.valuePlaceholder": "Nilai",
  "mcp.entryHeader": "Pengepala",
  "mcp.entryQuery": "Pertanyaan",
  "mcp.confirmVerify": "Sahkan & pastikan",
  "mcp.verifying": "Mengesahkan…",
  "mcp.confirmHint":
    "Pelayan dihubungi dan alatnya dimuat semula untuk mengesahkan tetapan baharu. Konfigurasi yang disimpan hanya diganti selepas pengesahan berjaya.",
  "mcp.noChanges": "Tiada perubahan",
  "mcp.refreshNeedsConfirm": "Sahkan perubahan sebelum memuat semula alat.",
  "mcp.deleteTitle": "Padam pelayan",
  "mcp.closeEditorAria": "Tutup editor pelayan",
  "mcp.verifyFailed":
    "Pengesahan gagal. Konfigurasi yang disimpan tidak diubah.",
  "mcp.deepseekToolsApiKeyLabel": "Kunci API DeepSeek",
  "mcp.deepseekToolsHelp":
    "Diperlukan untuk memanggil carian, pengambilan halaman dan OCR DeepSeek. Permintaan dihantar terus daripada pelayar anda ke api.deepseek.com dan dibilkan oleh DeepSeek.",
  "mcp.deepseekToolsDocs": "Dokumentasi API DeepSeek",
  "mcp.deepseekToolsKeyPlaceholder": "sk-...",
  "mcp.tavilyKeyPlaceholder": "tvly-...",
  "sidepanel.keyboardShortcutsTitle": "Pintasan Papan Kekunci",
  "sidepanel.settingsTitle": "Tetapan",
  "sidepanel.clearChatTitle": "Kosongkan Sembang",
  "sidepanel.settingsLoadError": "Tetapan tidak dapat dimuatkan: {error}",
  "sidepanel.heroTitle": "Hai! Bagaimana saya boleh membantu?",
  "sidepanel.heroDescription":
    "Tanya tentang halaman yang anda baca, lampirkan fail, atau pilih teks untuk disertakan sebagai konteks.",
  "sidepanel.providerNotConfigured":
    "Lengkapkan tetapan yang diperlukan untuk mula berbual",
  "sidepanel.configureProvider":
    "Konfigur {provider} sebelum menghantar mesej. {errors}",
  "sidepanel.readPage": "Baca Halaman",
  "sidepanel.readCurrentPageTitle": "Baca halaman semasa sebagai konteks",
  "sidepanel.removePageContextTitle": "Alih keluar konteks halaman",
  "sidepanel.removeAttachmentTitle": "Alih keluar lampiran",
  "sidepanel.removeSelectedTextTitle": "Alih keluar konteks teks yang dipilih",
  "sidepanel.dismissMcpWarningTitle": "Tutup amaran MCP",
  "sidepanel.typeMessagePlaceholder": "Taip mesej...",
  "sidepanel.uploadAttachmentTitle": "Muat naik lampiran",
  "sidepanel.llmSettingsRequired": "Tetapan LLM Diperlukan",
  "sidepanel.requestFailed": "Permintaan gagal",
  "sidepanel.connectingMcp": "Menyambungkan pelayan MCP…",
  "sidepanel.unavailableMcp":
    "Pelayan MCP tidak tersedia: {servers}. Semak Tetapan untuk butiran.",
  "sidepanel.emptyResponse":
    "Maaf, saya menerima respons kosong. Sila cuba lagi.",
  "sidepanel.unknownError": "Ralat tidak diketahui berlaku",
  "sidepanel.mcpManagerUnavailable": "Pengurus MCP tidak tersedia.",
  "sidepanel.copyTitle": "Salin",
  "sidepanel.stepInvalidAction": "Permintaan tindakan tidak sah",
  "sidepanel.runningStep": "Menjalankan {label}…",
  "sidepanel.failedStep": "{label} gagal",
  "sidepanel.completedStep": "{label} selesai",
  "sidepanel.stopGenerating": "Hentikan penjanaan",
  "sidepanel.stoppedResponse": "Penjanaan dihentikan",
  "sidepanel.stoppedStep": "{label} dihentikan",
  "sidepanel.uploadTooLarge":
    "Fail terlalu besar. Saiz maksimum ialah {size}MB.",
  "sidepanel.uploadUnsupported":
    "Jenis fail tidak disokong. Sila muat naik dokumen, imej, audio atau video.",
  "sidepanel.docxInvalid": "Fail DOCX ini tidak dapat dihuraikan.",
  "sidepanel.docxParseFailed": "Gagal menghuraikan kandungan DOCX.",
  "sidepanel.uploadNoText":
    "Tiada teks boleh dibaca ditemui dalam dokumen ini.",
  "sidepanel.uploadReadFailed": "Gagal membaca lampiran.",
  "validation.validHttpsUrl": "Masukkan URL sah yang bermula dengan https://.",
  "validation.httpsOnly": "Hanya URL HTTPS disokong.",
  "validation.embeddedCredentials":
    "URL tidak boleh mengandungi kelayakan terbenam.",
  "validation.noQueryOrHash":
    "URL tidak boleh mengandungi rentetan pertanyaan atau cincang.",
  "validation.baseUrlRequired": "URL Asas diperlukan.",
  "validation.azureEndpointRequired": "Titik akhir sumber diperlukan.",
  "validation.azureDeploymentUrl":
    "Masukkan titik akhir sumber Azure, bukan URL penggunaan.",
  "validation.azureEndpointPath":
    "Masukkan akar sumber atau titik akhir /openai/v1-nya.",
  "validation.awsRegion": "Masukkan wilayah AWS sah seperti us-east-1.",
  "validation.modelRequired": "ID Model diperlukan.",
  "validation.apiKeyRequired": "Kunci API diperlukan.",
  "validation.endpointInvalid": "Konfigurasi titik akhir tidak sah.",
  "validation.serverUrlRequired": "URL pelayan diperlukan.",
  "validation.mcpHttpsOnly": "Hanya URL MCP HTTPS disokong.",
  "validation.serverEmbeddedCredentials":
    "URL pelayan tidak boleh mengandungi kelayakan terbenam.",
  "validation.serverNoHash":
    "URL pelayan tidak boleh mengandungi fragmen cincang.",
  "validation.serverNameRequired": "Nama pelayan diperlukan.",
  "validation.deepseekToolsKeyRequired": "Kunci API DeepSeek diperlukan.",
  "validation.tavilyKeyRequired": "Kunci API Tavily diperlukan.",
  "validation.entryNameRequired": "{kind} {row} memerlukan nama.",
  "validation.entryNoLineBreaks":
    "{kind} {row} tidak boleh mengandungi pemisah baris.",
  "validation.headerInvalidName": "Pengepala {row} mempunyai nama tidak sah.",
  "validation.headerManaged": "Pengepala {name} diurus oleh klien MCP.",
  "validation.headerDuplicated": "Pengepala {name} berganda.",
  "general.followUpLabel": "Mesej susulan semasa membalas",
  "general.followUpDescription":
    "Pilih apa yang berlaku apabila anda menghantar mesej semasa pembantu masih membalas. Mesej dalam baris gilir dihantar secara automatik selepas balasan semasa tamat; hantar serta-merta menghentikan balasan semasa dan menghantar mesej baharu.",
  "general.followUpQueue":
    "Masukkan ke baris gilir sehingga balasan semasa tamat (lalai)",
  "general.followUpInterrupt": "Hantar serta-merta dan hentikan balasan semasa",
  "sidepanel.newChatTitle": "Sembang baharu",
  "sidepanel.conversationsTitle": "Perbualan",
  "sidepanel.noConversations": "Belum ada perbualan disimpan",
  "sidepanel.queuedHeading":
    "Dalam baris gilir ({count}) · dihantar selepas balasan ini",
  "sidepanel.removeQueuedTitle": "Buang mesej daripada baris gilir",
  "llm.discount": "Diskaun",
  "general.shortcutsDescription":
    "Buka tetapan pintasan Chrome untuk menyesuaikan pintasan papan kekunci sambungan ini.",
  "general.shortcutsOpen": "Buka tetapan pintasan",
  "sidepanel.setupProviderSupport":
    "Menyokong OpenRouter, OpenAI, Anthropic, Gemini dan penyedia LLM popular lain.",
  "mcp.modellixApiKeyLabel": "Kunci API Modellix",
  "mcp.modellixKeyHelp":
    "Kunci API Modellix anda dihantar sebagai token Bearer. Cipta satu dalam konsol Modellix.",
  "mcp.modellixKeyPlaceholder": "mdlx-...",
  "mcp.mediaGenerationDocs": "Dokumentasi MCP Media Generation",
  "mcp.decisionMakerDocs": "Dokumentasi MCP Decision",
  "validation.modellixKeyRequired": "Kunci API Modellix diperlukan.",
  "mcp.tavilyDescription":
    "Carian web, perahan, pemetaan dan perayapan dengan Tavily.",
  "mcp.exaDescription":
    "Carian web, pengambilan halaman dan ejen penyelidikan dengan Exa.",
  "mcp.deepseekToolsDescription":
    "Cari, ambil halaman dan jalankan OCR dengan alat terbina DeepSeek.",
  "mcp.mediaGenerationDescription":
    "Jana dan jejaki tugas imej, video dan audio dengan Modellix.",
  "mcp.decisionMakerDescription":
    "Panggil model Modellix Decision System One daripada perbualan.",
  "mcp.docsDescription": "Cari dan baca dokumentasi Modellix.",
  "mcp.serverDescriptionLabel": "Penerangan",
  "mcp.serverDescriptionPlaceholder": "Apakah kegunaan pelayan ini?",
  "sidepanel.copyImage": "Salin imej",
  "sidepanel.downloadImage": "Muat turun imej"
} satisfies Record<TranslationKey, string>

export default ms
