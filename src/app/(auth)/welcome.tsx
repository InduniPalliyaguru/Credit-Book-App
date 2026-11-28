import { Text, View } from "react-native"
import { router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Screen from "@/components/Screen"
import AppButton from "@/components/AppButton"

export default function Welcome() {
  return (
    <Screen>
      <View className="flex-1 items-center justify-center py-10">
        <View className="h-56 w-56 items-center justify-center rounded-full bg-sand dark:bg-night-card">
          <MaterialIcons name="menu-book" size={96} color="#C67C4E" />
        </View>
      </View>

      <Text className="text-center text-3xl font-extrabold text-ink dark:text-night-ink">
        Your shop’s credit,{"\n"}beautifully simple.
      </Text>
      <Text className="mb-8 mt-3 text-center text-sm leading-6 text-muted dark:text-night-muted">
        Track every customer’s credit and payments in one cozy little book.
      </Text>

      <AppButton title="Get started" onPress={() => router.push("/login")} />
    </Screen>
  )
}
