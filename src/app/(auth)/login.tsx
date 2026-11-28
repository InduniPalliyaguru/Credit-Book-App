import { useState } from "react"
import { Text, View } from "react-native"
import { router } from "expo-router"
import Screen from "@/components/Screen"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = () => {
    router.replace("/home")
  }

  return (
    <Screen back>
      <View className="mt-8">
        <Text className="text-3xl font-extrabold text-ink dark:text-night-ink">
          Welcome back
        </Text>
        <Text className="mt-2 text-sm text-muted dark:text-night-muted">
          Sign in to manage your shop’s credit book.
        </Text>
      </View>

      <View className="mt-8 gap-3">
        <AppInput
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <AppInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Text
          onPress={() => router.push("/forgot-password")}
          className="self-end text-sm font-bold text-brand dark:text-brand-night"
        >
          Forgot password?
        </Text>
      </View>

      <View className="mt-6">
        <AppButton title="Log in" onPress={handleLogin} />
      </View>

      <View className="flex-1" />

      <Text className="mt-8 text-center text-sm text-muted dark:text-night-muted">
        New here?{" "}
        <Text
          onPress={() => router.push("/register")}
          className="font-bold text-brand dark:text-brand-night"
        >
          Create an account
        </Text>
      </Text>
    </Screen>
  )
}
