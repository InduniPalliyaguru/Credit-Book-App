import { useEffect, useState } from "react"
import { View } from "react-native"
import Text from "@/components/AppText"
import { router } from "expo-router"
import AuthLayout from "@/components/AuthLayout"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearError, loginThunk } from "@/store/authSlice"
import type { TranslationKey } from "@/i18n"

export default function Login() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [formError, setFormError] = useState<TranslationKey | "">("")

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleLogin = () => {
    if (!email.trim() || !password) {
      setFormError("login.errorEmpty")
      return
    }
    setFormError("")
    dispatch(loginThunk({ email: email.trim(), password }))
  }

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <AuthLayout
      back
      title={t("login.title")}
      subtitle={t("login.subtitle")}
      footer={
        <Text className="text-center text-sm text-muted dark:text-night-muted">
          {t("login.newHere")}{" "}
          <Text
            onPress={() => router.push("/register")}
            className="font-bold text-brand dark:text-brand-night"
          >
            {t("login.createAccount")}
          </Text>
        </Text>
      }
    >
      <View className="gap-3">
        <AppInput
          placeholder={t("auth.email")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <AppInput
          placeholder={t("auth.password")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Text
          onPress={() => router.push("/forgot-password")}
          className="self-end text-sm font-bold text-brand dark:text-brand-night"
        >
          {t("auth.forgot")}
        </Text>
      </View>

      {messageKey ? (
        <Text className="mt-4 text-sm leading-5 text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-5">
        <AppButton
          title={t("login.button")}
          onPress={handleLogin}
          loading={loading}
        />
      </View>
    </AuthLayout>
  )
}
