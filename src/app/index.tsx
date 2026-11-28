import { ActivityIndicator, View } from "react-native"
import { Redirect } from "expo-router"
import { useAppSelector } from "@/store/hooks"

export default function Index() {
  const { user, initializing } = useAppSelector((state) => state.auth)

  if (initializing) {
    return (
      <View className="flex-1 items-center justify-center bg-cream dark:bg-night">
        <ActivityIndicator size="large" color="#A85F32" />
      </View>
    )
  }

  return <Redirect href={user ? "/home" : "/welcome"} />
}
