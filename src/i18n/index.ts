import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import en from "./locales/en.json"
import si from "./locales/si.json"
import ta from "./locales/ta.json"

export type TranslationKey = keyof typeof en
export type Language = "en" | "si" | "ta"

export const LANGUAGES: Language[] = ["en", "si", "ta"]
export const STORAGE_KEY = "app-language"

const siStrict: Record<TranslationKey, string> = si
const taStrict: Record<TranslationKey, string> = ta

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    si: { translation: siStrict },
    ta: { translation: taStrict },
  },
  lng: "en",
  fallbackLng: "en",
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

export default i18n
