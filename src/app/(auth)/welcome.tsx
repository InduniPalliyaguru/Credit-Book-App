import { useCallback } from "react"
import { StyleSheet, Text, View } from "react-native"
import { Image } from "expo-image"
import { router, useFocusEffect } from "expo-router"
import { setStatusBarStyle } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import AppButton from "@/components/AppButton"

export default function Welcome() {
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
        <View className="flex-1 justify-end px-6 pb-8">
          <Text className="text-center text-3xl font-extrabold text-white">
            Your shop’s credit,{"\n"}beautifully simple.
          </Text>
          <Text className="mb-8 mt-3 text-center text-sm leading-6 text-[#CDBBA9]">
            Track every customer’s credit and payments in one cozy little book.
          </Text>

          <AppButton
            title="Get started"
            onPress={() => router.push("/login")}
          />
          <Text
            onPress={() => router.push("/login")}
            className="mt-5 text-center text-sm font-bold text-[#E3B28A]"
          >
            I already have an account
          </Text>
        </View>
      </SafeAreaView>
    </View>
  )
}
