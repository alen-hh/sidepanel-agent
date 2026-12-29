import { Button } from "@/components/ui/button"
import { resolveLocale, type SupportedLocale } from "@/lib/i18n"
import { I18nProvider, useI18n } from "@/lib/i18n/react"
import { loadAppSettings } from "@/lib/settings"
import { AlertCircle, CheckCircle, Mic } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import "globals.css"

function MicPermissionContent() {
  const { t } = useI18n()
  const [status, setStatus] = useState<
    "requesting" | "granted" | "denied"
  >("requesting")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const requestPermission = useCallback(async () => {
    setStatus("requesting")
    setErrorMessage(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      for (const track of stream.getTracks()) {
        track.stop()
      }
      setStatus("granted")
      window.setTimeout(() => {
        window.close()
      }, 1500)
    } catch (error) {
      setStatus("denied")
      setErrorMessage(error instanceof Error ? error.message : String(error))
    }
  }, [])

  useEffect(() => {
    void requestPermission()
  }, [requestPermission])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm space-y-4 rounded-xl border p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          {status === "granted" ? (
            <CheckCircle className="h-6 w-6 text-emerald-500" />
          ) : status === "denied" ? (
            <AlertCircle className="h-6 w-6 text-red-500" />
          ) : (
            <Mic className="h-6 w-6" />
          )}
        </div>

        <h1 className="text-base font-semibold">
          {t("micPermission.title")}
        </h1>

        <p className="text-xs text-muted-foreground">
          {status === "granted"
            ? t("micPermission.granted")
            : status === "denied"
              ? t("micPermission.denied")
              : t("micPermission.requesting")}
        </p>

        {errorMessage && status === "denied" && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950 dark:text-red-400">
            {errorMessage}
          </p>
        )}

        {status !== "granted" && (
          <Button
            type="button"
            size="sm"
            onClick={() => void requestPermission()}
            className="w-full">
            <Mic className="h-4 w-4" />
            {t("micPermission.button")}
          </Button>
        )}
      </div>
    </div>
  )
}

export default function MicPermissionPage() {
  const [locale, setLocale] = useState<SupportedLocale>(() =>
    resolveLocale("auto")
  )

  useEffect(() => {
    loadAppSettings()
      .then((settings) => {
        setLocale(resolveLocale(settings.general.language))
      })
      .catch(() => {})
  }, [])

  return (
    <I18nProvider locale={locale}>
      <MicPermissionContent />
    </I18nProvider>
  )
}
