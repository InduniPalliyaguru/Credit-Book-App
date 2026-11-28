import { useEffect, useState } from "react"
import { Alert, Text, View } from "react-native"
import { router } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Screen from "@/components/Screen"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearError, resetPasswordThunk } from "@/store/authSlice"

export default function ForgotPassword() {
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [email, setEmail] = useState("")
  const [formError, setFormError] = useState("")

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleSend = async () => {
    if (!email.trim()) {
      setFormError("Please enter your email address.")
      return
    }
    setFormError("")
    const result = await dispatch(resetPasswordThunk(email.trim()))
    if (resetPasswordThunk.fulfilled.match(result)) {
      Alert.alert(
        "Check your inbox",
        "We’ve sent a password reset link to your email.",
      )
      router.back()
    }
  }

  const message = formError || error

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

      {message ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {message}
        </Text>
      ) : null}

      <View className="mt-4">
        <AppButton
          title="Send reset link"
          onPress={handleSend}
          loading={loading}
        />
      </View>
    </Screen>
  )
}
