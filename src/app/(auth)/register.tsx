import { useState } from "react"
import { Text, View } from "react-native"
import { router } from "expo-router"
import Screen from "@/components/Screen"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"

export default function Register() {
  const [shopName, setShopName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")

  const handleRegister = () => {
    router.replace("/home")
  }

  return (
    <Screen back>
      <View className="mt-8">
        <Text className="text-3xl font-extrabold text-ink dark:text-night-ink">
          Create your account
        </Text>
        <Text className="mt-2 text-sm text-muted dark:text-night-muted">
          Set up your shop in under a minute.
        </Text>
      </View>

      <View className="mt-8 gap-3">
        <AppInput
          placeholder="Shop name"
          value={shopName}
          onChangeText={setShopName}
          autoCapitalize="words"
        />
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
        <AppInput
          placeholder="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
      </View>

      <View className="mt-6">
        <AppButton title="Sign up" onPress={handleRegister} />
      </View>

      <View className="flex-1" />

      <Text className="mt-8 text-center text-sm text-muted dark:text-night-muted">
        Already registered?{" "}
        <Text
          onPress={() => router.back()}
          className="font-bold text-brand dark:text-brand-night"
        >
          Log in
        </Text>
      </Text>
    </Screen>
  )
}
