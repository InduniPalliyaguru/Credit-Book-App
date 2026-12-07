import { ReactNode, useCallback } from "react"
import { View } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { useFocusEffect } from "expo-router"
import { setStatusBarStyle } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"

type Props = {
  children: ReactNode
  bottomPadding?: number
}

export default function HeroHeader({ children, bottomPadding = 72 }: Props) {
  const insets = useSafeAreaInsets()

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light")
      return () => setStatusBarStyle("auto")
    }, []),
  )

  return (
    <LinearGradient
      colors={["#4A2A18", "#1B1210"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 20,
        paddingBottom: bottomPadding,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        overflow: "hidden",
      }}
    >
      <View
        pointerEvents="none"
        className="absolute -right-16 -top-8 h-56 w-56 rounded-full bg-brand-soft/20"
      />
      <View
        pointerEvents="none"
        className="absolute -left-24 top-28 h-52 w-52 rounded-full bg-brand/20"
      />
      {children}
    </LinearGradient>
  )
}
