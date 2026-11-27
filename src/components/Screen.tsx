import { ReactNode } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import { colors } from "@/constants/colors"

type Props = {
  children: ReactNode
  back?: boolean
}

export default function Screen({ children, back = false }: Props) {
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerClassName="grow px-6 py-4"
            keyboardShouldPersistTaps="handled"
          >
            {back && (
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                className="h-10 w-10 items-center justify-center rounded-xl bg-sand dark:bg-night-surface"
              >
                <MaterialIcons name="arrow-back" size={22} color={theme.text} />
              </Pressable>
            )}
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}
