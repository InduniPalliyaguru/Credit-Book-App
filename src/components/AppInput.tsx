import { useState } from "react"
import { Pressable, TextInput, TextInputProps, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import { colors } from "@/constants/colors"
import { getFontFamily } from "@/constants/fonts"
import { useLanguage } from "@/hooks/useLanguage"

export default function AppInput({
  secureTextEntry,
  style,
  ...props
}: TextInputProps) {
  const { lang } = useLanguage()
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]
  const [hidden, setHidden] = useState(!!secureTextEntry)

  return (
    <View className="h-[52px] flex-row items-center rounded-2xl bg-sand px-4 dark:bg-night-surface">
      <TextInput
        {...props}
        secureTextEntry={hidden}
        placeholderTextColor={theme.muted}
        style={[{ fontFamily: getFontFamily(lang, 400) }, style]}
        className="flex-1 text-base text-ink dark:text-night-ink"
      />
      {secureTextEntry && (
        <Pressable onPress={() => setHidden(!hidden)} hitSlop={8}>
          <MaterialIcons
            name={hidden ? "visibility" : "visibility-off"}
            size={22}
            color={theme.muted}
          />
        </Pressable>
      )}
    </View>
  )
}
