import en, { type TranslationKey } from "./locales/en"
import ar from "./locales/ar"
import de from "./locales/de"
import es from "./locales/es"
import fr from "./locales/fr"
import hi from "./locales/hi"
import id from "./locales/id"
import it from "./locales/it"
import ja from "./locales/ja"
import ko from "./locales/ko"
import ms from "./locales/ms"
import pl from "./locales/pl"
import pt from "./locales/pt"
import ru from "./locales/ru"
import th from "./locales/th"
import tr from "./locales/tr"
import vi from "./locales/vi"
import zhHans from "./locales/zh-Hans"
import zhHant from "./locales/zh-Hant"

export type { TranslationKey }

export const SUPPORTED_LOCALES = [
  "zh-Hans",
  "zh-Hant",
  "en",
  "fr",
  "de",
  "es",
  "it",
  "pt",
  "pl",
  "ru",
  "tr",
  "ar",
  "hi",
  "ja",
  "ko",
  "ms",
  "id",
  "th",
  "vi"
] as const

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]
export type LanguagePreference = "auto" | SupportedLocale
export type Translator = (
  key: TranslationKey,
  params?: Record<string, string | number>
) => string

export interface LocaleMeta {
  locale: SupportedLocale
  nativeName: string
  dir: "ltr" | "rtl"
}

export const LOCALE_META: Record<SupportedLocale, LocaleMeta> = {
  "zh-Hans": { locale: "zh-Hans", nativeName: "简体中文", dir: "ltr" },
  "zh-Hant": { locale: "zh-Hant", nativeName: "繁體中文", dir: "ltr" },
  en: { locale: "en", nativeName: "English", dir: "ltr" },
  fr: { locale: "fr", nativeName: "Français", dir: "ltr" },
  de: { locale: "de", nativeName: "Deutsch", dir: "ltr" },
  es: { locale: "es", nativeName: "Español", dir: "ltr" },
  it: { locale: "it", nativeName: "Italiano", dir: "ltr" },
  pt: { locale: "pt", nativeName: "Português", dir: "ltr" },
  pl: { locale: "pl", nativeName: "Polski", dir: "ltr" },
  ru: { locale: "ru", nativeName: "Русский", dir: "ltr" },
  tr: { locale: "tr", nativeName: "Türkçe", dir: "ltr" },
  ar: { locale: "ar", nativeName: "العربية", dir: "rtl" },
  hi: { locale: "hi", nativeName: "हिन्दी", dir: "ltr" },
  ja: { locale: "ja", nativeName: "日本語", dir: "ltr" },
  ko: { locale: "ko", nativeName: "한국어", dir: "ltr" },
  ms: { locale: "ms", nativeName: "Bahasa Melayu", dir: "ltr" },
  id: { locale: "id", nativeName: "Bahasa Indonesia", dir: "ltr" },
  th: { locale: "th", nativeName: "ไทย", dir: "ltr" },
  vi: { locale: "vi", nativeName: "Tiếng Việt", dir: "ltr" }
}

export const LOCALE_OPTIONS: LocaleMeta[] = SUPPORTED_LOCALES.map(
  (locale) => LOCALE_META[locale]
)

const DICTIONARIES: Record<
  SupportedLocale,
  Record<TranslationKey, string>
> = {
  en,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
  fr,
  de,
  es,
  it,
  pt,
  pl,
  ru,
  tr,
  ar,
  hi,
  ja,
  ko,
  ms,
  id,
  th,
  vi
}

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  )
}

export function isLanguagePreference(
  value: unknown
): value is LanguagePreference {
  return value === "auto" || isSupportedLocale(value)
}

export function getBrowserLanguage(): string {
  try {
    if (typeof chrome !== "undefined" && chrome.i18n?.getUILanguage) {
      const language = chrome.i18n.getUILanguage()
      if (language) return language
    }
  } catch {
    // Fall through to navigator.language.
  }

  try {
    if (typeof navigator !== "undefined" && navigator.language) {
      return navigator.language
    }
  } catch {
    // Fall through to English.
  }

  return "en"
}

const LANGUAGE_ALIASES: Record<string, SupportedLocale> = {
  en: "en",
  fr: "fr",
  de: "de",
  es: "es",
  it: "it",
  pt: "pt",
  pl: "pl",
  ru: "ru",
  tr: "tr",
  ar: "ar",
  hi: "hi",
  ja: "ja",
  ko: "ko",
  ms: "ms",
  id: "id",
  in: "id",
  th: "th",
  vi: "vi"
}

export function normalizeBrowserLocale(value: string): SupportedLocale {
  const parts = value
    .trim()
    .toLowerCase()
    .replace(/_/g, "-")
    .split("-")
    .filter(Boolean)
  const base = parts[0] || ""

  if (base === "zh") {
    const traditional =
      parts.includes("hant") ||
      parts.includes("tw") ||
      parts.includes("hk") ||
      parts.includes("mo")
    return traditional ? "zh-Hant" : "zh-Hans"
  }

  return LANGUAGE_ALIASES[base] || "en"
}

export function resolveLocale(
  preference: LanguagePreference
): SupportedLocale {
  if (isSupportedLocale(preference)) return preference
  if (preference === "auto") {
    return normalizeBrowserLocale(getBrowserLanguage())
  }
  return "en"
}

function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value === undefined ? match : String(value)
  })
}

export function createTranslator(locale: SupportedLocale) {
  const dictionary = DICTIONARIES[locale] || DICTIONARIES.en
  const dir = LOCALE_META[locale]?.dir || "ltr"
  const t: Translator = (key, params) => {
    const template = dictionary[key] ?? DICTIONARIES.en[key] ?? key
    return interpolate(template, params)
  }
  return { locale, dir, t }
}

export function translate(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  return createTranslator(locale).t(key, params)
}

export const defaultTranslator: Translator = createTranslator("en").t
