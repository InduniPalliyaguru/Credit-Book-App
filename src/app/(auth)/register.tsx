import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import { router } from "expo-router"
import AuthLayout from "@/components/AuthLayout"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearError, registerThunk } from "@/store/authSlice"

export default function Register() {
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [shopName, setShopName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [formError, setFormError] = useState("")

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleRegister = () => {
    if (!shopName.trim() || !email.trim() || !password) {
      setFormError("Please fill in all the fields.")
      return
    }
    if (password.length < 6) {
      setFormError("Password should be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setFormError("Passwords do not match.")
      return
    }
    setFormError("")
    dispatch(
      registerThunk({
        shopName: shopName.trim(),
        email: email.trim(),
        password,
      }),
    )
  }

  const message = formError || error

  return (
    <AuthLayout
      back
      title="Create your account"
      subtitle="Set up your shop in under a minute."
      footer={
        <Text className="text-center text-sm text-muted dark:text-night-muted">
          Already registered?{" "}
          <Text
            onPress={() => router.back()}
            className="font-bold text-brand dark:text-brand-night"
          >
            Log in
          </Text>
        </Text>
      }
    >
      <View className="gap-3">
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
          placeholder="Password (min. 6 characters)"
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

      {message ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {message}
        </Text>
      ) : null}

      <View className="mt-5">
        <AppButton title="Sign up" onPress={handleRegister} loading={loading} />
      </View>
    </AuthLayout>
  )
}
