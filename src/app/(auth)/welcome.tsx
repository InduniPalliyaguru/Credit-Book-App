import { useCallback } from "react"
import { StyleSheet, View } from "react-native"
import Text from "@/components/AppText"
import { Image } from "expo-image"
import { router, useFocusEffect } from "expo-router"
import { setStatusBarStyle } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import AppButton from "@/components/AppButton"
import LanguageToggle from "@/components/LanguageToggle"
import { useLanguage } from "@/hooks/useLanguage"

export default function Welcome() {
  const { t } = useLanguage()

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light")
      return () => setStatusBarStyle("auto")
    }, []),
  )

  return (
    <View className="flex-1 bg-[#15100D]">
      <Image
        source={require("../../../assets/images/welcome-bg.png")}
        contentFit="cover"
        contentPosition="top"
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <View className="items-end px-6 pt-2">
          <LanguageToggle variant="dark" />
        </View>

        <View className="flex-1 justify-end px-6 pb-8">
          <Text className="text-center text-3xl font-extrabold leading-10 text-white">
            {t("welcome.headline")}
          </Text>
          <Text className="mb-8 mt-3 text-center text-sm leading-6 text-[#CDBBA9]">
            {t("welcome.subtitle")}
          </Text>

          <AppButton
            title={t("welcome.getStarted")}
            onPress={() => router.push("/login")}
          />
          <Text
            onPress={() => router.push("/login")}
            className="mt-5 text-center text-sm font-bold text-[#E3B28A]"
          >
            {t("welcome.haveAccount")}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  )
}
