import { Text, View } from "react-native"
import AppButton from "@/components/AppButton"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { logoutThunk } from "@/store/authSlice"

export default function Profile() {
  const dispatch = useAppDispatch()
  const { user, loading } = useAppSelector((state) => state.auth)

  return (
    <View className="flex-1 items-center justify-center bg-cream px-6 dark:bg-night">
      <Text className="text-2xl font-bold text-ink dark:text-night-ink">
        {user?.displayName ?? "Your shop"}
      </Text>
      <Text className="mb-8 mt-1 text-muted dark:text-night-muted">
        {user?.email}
      </Text>

      <View className="w-full">
        <AppButton
          title="Log out"
          variant="outline"
          loading={loading}
          onPress={() => dispatch(logoutThunk())}
        />
      </View>
    </View>
  )
}
