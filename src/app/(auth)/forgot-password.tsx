import { useState } from "react"
import { Alert, Text, View } from "react-native"
import { router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Screen from "@/components/Screen"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")

  const handleSend = () => {
    Alert.alert("Check your inbox", "A reset link was sent (demo).")
    router.back()
  }

  return (
    <Screen back>
      <View className="items-center py-8">
        <View className="h-28 w-28 items-center justify-center rounded-full bg-sand dark:bg-night-card">
          <MaterialIcons name="lock-outline" size={48} color="#C67C4E" />
        </View>
      </View>

      <Text className="text-center text-3xl font-extrabold text-ink dark:text-night-ink">
        Forgot password?
      </Text>
      <Text className="mb-6 mt-3 text-center text-sm leading-6 text-muted dark:text-night-muted">
        Enter your email and we’ll send you a link to reset your password.
      </Text>

      <AppInput
        placeholder="Email address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <View className="mt-4">
        <AppButton title="Send reset link" onPress={handleSend} />
      </View>
    </Screen>
  )
}
