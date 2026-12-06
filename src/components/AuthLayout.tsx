import { ComponentProps, ReactNode, useCallback } from "react"
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native"
import Text from "@/components/AppText"
import { router, useFocusEffect } from "expo-router"
import { setStatusBarStyle } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import Animated, { FadeInDown } from "react-native-reanimated"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import BrandMark from "@/components/BrandMark"
import { useTheme } from "@/hooks/useTheme"

type IconName = ComponentProps<typeof MaterialIcons>["name"]

type Props = {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
  back?: boolean
  iconName?: IconName
}

function BottomPattern({ isDark }: { isDark: boolean }) {
  return (
    <View
      pointerEvents="none"
      className="absolute inset-x-0 bottom-0 h-52 overflow-hidden"
    >
      <LinearGradient
        colors={isDark ? ["#160E0C", "#241510"] : ["#FAF4EC", "#F2E4D5"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", inset: 0 }}
      />

      <View
        style={{
          position: "absolute",
          bottom: -70,
          left: -40,
          right: -40,
          height: 150,
          borderTopLeftRadius: 90,
          borderTopRightRadius: 36,
          transform: [{ rotate: "-4deg" }],
          backgroundColor: isDark ? "#331D14" : "#EBD7C3",
        }}
      />

      <LinearGradient
        colors={
          isDark
            ? ["rgba(198, 124, 78, 0.22)", "rgba(74, 42, 24, 0.45)"]
            : ["rgba(198, 124, 78, 0.24)", "rgba(231, 162, 74, 0.14)"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          position: "absolute",
          bottom: -48,
          left: -20,
          right: -20,
          height: 105,
          borderTopLeftRadius: 48,
          borderTopRightRadius: 110,
          transform: [{ rotate: "3deg" }],
        }}
      />

      <View
        style={{
          position: "absolute",
          bottom: 24,
          right: 28,
          width: 76,
          height: 14,
          borderRadius: 999,
          transform: [{ rotate: "-14deg" }],
          backgroundColor: isDark
            ? "rgba(245, 192, 110, 0.14)"
            : "rgba(198, 124, 78, 0.20)",
        }}
      />

      <View
        style={{
          position: "absolute",
          bottom: 48,
          right: 46,
          width: 34,
          height: 34,
          borderRadius: 17,
          borderWidth: 2,
          borderColor: isDark
            ? "rgba(227, 178, 138, 0.16)"
            : "rgba(168, 95, 50, 0.20)",
        }}
      />

      <View
        style={{
          position: "absolute",
          bottom: 26,
          left: 24,
          width: 54,
          height: 10,
          borderRadius: 999,
          transform: [{ rotate: "12deg" }],
          backgroundColor: isDark
            ? "rgba(227, 178, 138, 0.12)"
            : "rgba(168, 95, 50, 0.16)",
        }}
      />
    </View>
  )
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  back = false,
  iconName,
}: Props) {
  const insets = useSafeAreaInsets()
  const { isDark } = useTheme()

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light")
      return () => setStatusBarStyle("auto")
    }, []),
  )

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BottomPattern isDark={isDark} />

          <LinearGradient
            colors={["#4A2A18", "#1B1210"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingTop: insets.top + 12,
              paddingHorizontal: 24,
              paddingBottom: 72,
              borderBottomLeftRadius: 40,
              borderBottomRightRadius: 40,
              overflow: "hidden",
            }}
          >
            <View className="absolute -right-16 -top-8 h-56 w-56 rounded-full bg-brand-soft/20" />
            <View className="absolute -left-24 top-28 h-52 w-52 rounded-full bg-brand/20" />

            {back ? (
              <Pressable
                onPress={() => router.back()}
                hitSlop={10}
                className="h-10 w-10 items-center justify-center rounded-xl bg-white/15"
              >
                <MaterialIcons name="arrow-back" size={22} color="#fff" />
              </Pressable>
            ) : (
              <View className="h-10" />
            )}

            <Animated.View entering={FadeInDown.duration(500)}>
              <View className="mt-5 flex-row items-center gap-3">
                {iconName ? (
                  <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                    <MaterialIcons name={iconName} size={28} color="#E3B28A" />
                  </View>
                ) : (
                  <>
                    <View className="rounded-2xl border border-white/10">
                      <BrandMark size={56} />
                    </View>
                    <Text className="text-2xl font-extrabold text-white">
                      Credo
                    </Text>
                  </>
                )}
              </View>

              <Text className="mt-6 text-3xl font-extrabold text-white">
                {title}
              </Text>
              <Text className="mt-2 text-sm leading-6 text-[#CDBBA9]">
                {subtitle}
              </Text>
            </Animated.View>
          </LinearGradient>

          <Animated.View
            entering={FadeInDown.delay(150).duration(500)}
            style={{ elevation: 4 }}
            className="mx-5 -mt-10 rounded-3xl bg-white p-5 dark:bg-night-card"
          >
            {children}
          </Animated.View>

          {footer ? (
            <View className="px-6 py-6">{footer}</View>
          ) : (
            <View className="h-10" />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}
