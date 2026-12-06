import { useEffect, useState } from "react"
import { Alert, View } from "react-native"
import Text from "@/components/AppText"
import { router } from "expo-router"
import AuthLayout from "@/components/AuthLayout"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearError, resetPasswordThunk } from "@/store/authSlice"
import type { TranslationKey } from "@/i18n"

export default function ForgotPassword() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.auth)
  const [email, setEmail] = useState("")
  const [formError, setFormError] = useState<TranslationKey | "">("")

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const handleSend = async () => {
    if (!email.trim()) {
      setFormError("forgot.errorEmpty")
      return
    }
    setFormError("")
    const result = await dispatch(resetPasswordThunk(email.trim()))
    if (resetPasswordThunk.fulfilled.match(result)) {
      Alert.alert(t("forgot.successTitle"), t("forgot.successBody"))
      router.back()
    }
  }

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <AuthLayout
      back
      iconName="lock-outline"
      title={t("auth.forgot")}
      subtitle={t("forgot.subtitle")}
    >
      <AppInput
        placeholder={t("auth.email")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {messageKey ? (
        <Text className="mt-4 text-sm leading-5 text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-5">
        <AppButton
          title={t("forgot.button")}
          onPress={handleSend}
          loading={loading}
        />
      </View>
    </AuthLayout>
  )
}
