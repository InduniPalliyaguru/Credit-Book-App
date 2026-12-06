import { useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Language, STORAGE_KEY, TranslationKey } from "@/i18n"

type Params = Record<string, string | number>

export const useLanguage = () => {
  const { t, i18n } = useTranslation()

  const lang = (["en", "si", "ta"].includes(i18n.language) ? i18n.language : "en") as Language

  const setLang = useCallback(
    (next: Language) => {
      i18n.changeLanguage(next)
      AsyncStorage.setItem(STORAGE_KEY, next)
    },
    [i18n],
  )

  const translate = useCallback(
    (key: TranslationKey, params?: Params) =>
      t(key as any, params as any) as string,
    [t],
  )

  return useMemo(
    () => ({ lang, setLang, t: translate }),
    [lang, setLang, translate],
  )
}
