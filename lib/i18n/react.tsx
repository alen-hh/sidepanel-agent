import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode
} from "react"

import {
  createTranslator,
  type SupportedLocale,
  type Translator
} from "./index"

interface I18nValue {
  locale: SupportedLocale
  dir: "ltr" | "rtl"
  t: Translator
}

const I18nContext = createContext<I18nValue>({
  ...createTranslator("en")
})

export function I18nProvider({
  locale,
  children
}: {
  locale: SupportedLocale
  children: ReactNode
}) {
  const value = useMemo(() => createTranslator(locale), [locale])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = value.dir
  }, [locale, value.dir])

  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}

export function useTranslator(locale: SupportedLocale) {
  return useMemo(() => createTranslator(locale), [locale])
}
