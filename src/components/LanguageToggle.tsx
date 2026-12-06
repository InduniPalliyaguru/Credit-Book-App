import { Pressable, View } from "react-native"
import Text from "@/components/AppText"
import { useLanguage } from "@/hooks/useLanguage"
import { Language } from "@/i18n"

const OPTIONS: { code: Language; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "si", label: "සිං" },
  { code: "ta", label: "தமிழ்" },
]

export default function LanguageToggle({
  variant = "light",
}: {
  variant?: "light" | "dark"
}) {
  const { lang, setLang } = useLanguage()
  const dark = variant === "dark"

  return (
    <View
      className={`flex-row rounded-xl p-1 ${dark ? "bg-white/15" : "bg-sand dark:bg-night-surface"}`}
    >
      {OPTIONS.map((option) => {
        const active = lang === option.code

        return (
          <Pressable
            key={option.code}
            onPress={() => setLang(option.code)}
            className={`rounded-lg px-3 py-1.5 ${
              active
                ? dark
                  ? "bg-brand-soft"
                  : "bg-brand dark:bg-brand-night"
                : ""
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                active
                  ? dark
                    ? "text-[#1B1512]"
                    : "text-white dark:text-night"
                  : dark
                    ? "text-white/80"
                    : "text-muted dark:text-night-muted"
              }`}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
