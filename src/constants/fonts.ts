import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "@expo-google-fonts/plus-jakarta-sans"
import {
  NotoSansSinhala_400Regular,
  NotoSansSinhala_500Medium,
  NotoSansSinhala_600SemiBold,
  NotoSansSinhala_700Bold,
  NotoSansSinhala_800ExtraBold,
} from "@expo-google-fonts/noto-sans-sinhala"
import {
  NotoSansTamil_400Regular,
  NotoSansTamil_500Medium,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
  NotoSansTamil_800ExtraBold,
} from "@expo-google-fonts/noto-sans-tamil"
import type { Language } from "@/i18n"

export const fontAssets = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  NotoSansSinhala_400Regular,
  NotoSansSinhala_500Medium,
  NotoSansSinhala_600SemiBold,
  NotoSansSinhala_700Bold,
  NotoSansSinhala_800ExtraBold,
  NotoSansTamil_400Regular,
  NotoSansTamil_500Medium,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
  NotoSansTamil_800ExtraBold,
}

export type Weight = 400 | 500 | 600 | 700 | 800

const SUFFIX: Record<Weight, string> = {
  400: "400Regular",
  500: "500Medium",
  600: "600SemiBold",
  700: "700Bold",
  800: "800ExtraBold",
}

const PREFIX: Record<Language, string> = {
  en: "PlusJakartaSans",
  si: "NotoSansSinhala",
  ta: "NotoSansTamil",
}

export const getFontFamily = (lang: Language, weight: Weight = 400) =>
  `${PREFIX[lang]}_${SUFFIX[weight]}`

export const weightFromClassName = (className?: string): Weight => {
  if (!className) return 400
  if (/\bfont-(extrabold|black)\b/.test(className)) return 800
  if (/\bfont-bold\b/.test(className)) return 700
  if (/\bfont-semibold\b/.test(className)) return 600
  if (/\bfont-medium\b/.test(className)) return 500
  return 400
}

const SIZES: Record<string, number> = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
}

export const getLineHeight = (lang: Language, className?: string) => {
  if (lang === "en" || !className || /\bleading-/.test(className))
    return undefined

  const named = className.match(/\btext-(xs|sm|base|lg|xl|2xl|3xl)\b/)
  if (named) return Math.round(SIZES[named[1]] * 1.6)

  const arbitrary = className.match(/\btext-\[(\d+)px\]/)
  if (arbitrary) return Math.round(Number(arbitrary[1]) * 1.6)

  return undefined
}
