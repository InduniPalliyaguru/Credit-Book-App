import { ReactNode, useEffect, useState } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import i18n, { Language, LANGUAGES, STORAGE_KEY } from "@/i18n"

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (saved) => {
        if (saved && LANGUAGES.includes(saved as Language)) {
          await i18n.changeLanguage(saved)
        }
      })
      .finally(() => setLoaded(true))
  }, [])

  if (!loaded) return null

  return <>{children}</>
}
