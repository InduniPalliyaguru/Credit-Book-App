import { Text, View } from "react-native"

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-cream dark:bg-night">
      <View className="rounded-3xl bg-brand px-8 py-6">
        <Text className="text-2xl font-bold text-white">Credit Book 📒</Text>
      </View>
      <Text className="mt-4 text-muted dark:text-night-muted">
        NativeWind is working!
      </Text>
    </View>
  )
}
