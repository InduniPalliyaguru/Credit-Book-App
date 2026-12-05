import { useEffect, useState } from "react"
import { Alert, Text, View } from "react-native"
import { router } from "expo-router"
import AuthLayout from "@/components/AuthLayout"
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
    <AuthLayout
      back
      iconName="lock-outline"
      title="Forgot password?"
      subtitle="Enter your email and we’ll send you a link to reset your password."
    >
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

      <View className="mt-5">
        <AppButton
          title="Send reset link"
          onPress={handleSend}
          loading={loading}
        />
      </View>
    </AuthLayout>
  )
}
