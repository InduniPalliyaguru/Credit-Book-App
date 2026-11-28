import { Text, View } from "react-native"
import { router } from "expo-router"
import AppButton from "@/components/AppButton"

export default function Profile() {
  return (
    <View className="flex-1 items-center justify-center bg-cream px-6 dark:bg-night">
      <Text className="mb-6 text-2xl font-bold text-ink dark:text-night-ink">
        Profile
      </Text>
      <View className="w-full">
        <AppButton
          title="Log out (temporary)"
          variant="outline"
          onPress={() => router.replace("/welcome")}
        />
      </View>
    </View>
  )
}
