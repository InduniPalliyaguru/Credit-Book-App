import { useCallback } from "react"
import { StyleSheet, useWindowDimensions, View } from "react-native"
import { Image } from "expo-image"
import { LinearGradient } from "expo-linear-gradient"
import { router, useFocusEffect } from "expo-router"
import { setStatusBarStyle } from "expo-status-bar"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import AppButton from "@/components/AppButton"
import LanguageToggle from "@/components/LanguageToggle"
import Text from "@/components/AppText"
import { useLanguage } from "@/hooks/useLanguage"

const BG = "#15100D"

export default function Welcome() {
  const { t, lang } = useLanguage()
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const imageHeight = height * 0.72
  const headlineSize = lang === "en" ? 30 : 25

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light")
      return () => setStatusBarStyle("auto")
    }, []),
  )

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: imageHeight,
        }}
      >
        <Image
          source={require("../../../assets/images/welcome-bg.png")}
          contentFit="cover"
          contentPosition="top"
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={["transparent", BG]}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: imageHeight * 0.1,
          }}
        />
      </View>

      <View
        style={{
          paddingTop: insets.top + 8,
          paddingHorizontal: 24,
          alignItems: "flex-end",
        }}
      >
        <LanguageToggle variant="dark" />
      </View>

      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          paddingHorizontal: 24,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
        }}
      >
        <Text
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={{ fontSize: headlineSize, lineHeight: headlineSize * 1.4 }}
          className="text-center font-extrabold text-white"
        >
          {t("welcome.headline")}
        </Text>
        <Text
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={{ fontSize: 13, lineHeight: 21 }}
          className="mb-5 mt-3 text-center text-[#CDBBA9]"
        >
          {t("welcome.subtitle")}
        </Text>

        <AppButton
          title={t("welcome.getStarted")}
          onPress={() => router.push("/login")}
        />
        <Text
          onPress={() => router.push("/login")}
          className="mt-4 text-center text-sm font-bold text-[#E3B28A]"
        >
          {t("welcome.haveAccount")}
        </Text>
      </View>
    </View>
  )
}
