import { useEffect, useState } from "react"
import { View } from "react-native"
import Text from "@/components/AppText"
import { router } from "expo-router"
import AuthLayout from "@/components/AuthLayout"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearError, registerThunk } from "@/store/authSlice"
import type { TranslationKey } from "@/i18n"

export default function Register() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [shopName, setShopName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [formError, setFormError] = useState<TranslationKey | "">("")

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleRegister = () => {
    if (!shopName.trim() || !email.trim() || !password) {
      setFormError("register.errorFill")
      return
    }
    if (password.length < 6) {
      setFormError("error.weakPassword")
      return
    }
    if (password !== confirm) {
      setFormError("register.errorMismatch")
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

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <AuthLayout
      back
      title={t("register.title")}
      subtitle={t("register.subtitle")}
      footer={
        <Text className="text-center text-sm text-muted dark:text-night-muted">
          {t("register.already")}{" "}
          <Text
            onPress={() => router.back()}
            className="font-bold text-brand dark:text-brand-night"
          >
            {t("login.button")}
          </Text>
        </Text>
      }
    >
      <View className="gap-3">
        <AppInput
          placeholder={t("register.shopName")}
          value={shopName}
          onChangeText={setShopName}
          autoCapitalize="words"
        />
        <AppInput
          placeholder={t("auth.email")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <AppInput
          placeholder={t("register.password")}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <AppInput
          placeholder={t("register.confirm")}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
      </View>

      {messageKey ? (
        <Text className="mt-4 text-sm leading-5 text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-5">
        <AppButton
          title={t("register.button")}
          onPress={handleRegister}
          loading={loading}
        />
      </View>
    </AuthLayout>
  )
}
