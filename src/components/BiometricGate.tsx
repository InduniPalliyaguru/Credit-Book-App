import { useCallback, useEffect, useRef, useState } from "react"
import { AppState, StyleSheet, View } from "react-native"
import * as LocalAuthentication from "expo-local-authentication"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppButton from "@/components/AppButton"
import Text from "@/components/AppText"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { logoutThunk } from "@/store/authSlice"

const LOCK_AFTER_MS = 60 * 1000

export default function BiometricGate() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { biometricEnabled, loaded } = useAppSelector((state) => state.settings)
  const [locked, setLocked] = useState(false)
  const backgroundAt = useRef(0)

  useEffect(() => {
    if (loaded && biometricEnabled) setLocked(true)
  }, [loaded])

  useEffect(() => {
    if (!biometricEnabled) setLocked(false)
  }, [biometricEnabled])

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        backgroundAt.current = Date.now()
      } else if (state === "active") {
        const away = backgroundAt.current
          ? Date.now() - backgroundAt.current
          : 0
        backgroundAt.current = 0
        if (biometricEnabled && away > LOCK_AFTER_MS) setLocked(true)
      }
    })
    return () => subscription.remove()
  }, [biometricEnabled])

  const unlock = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: t("lock.prompt"),
    })
    if (result.success) setLocked(false)
  }, [t])

  useEffect(() => {
    if (locked) unlock()
  }, [locked])

  if (!locked) return null

  return (
    <View
      style={StyleSheet.absoluteFill}
      className="z-50 items-center justify-center bg-cream px-8 dark:bg-night"
    >
      <View className="h-28 w-28 items-center justify-center rounded-full bg-sand dark:bg-night-card">
        <MaterialIcons name="lock-outline" size={52} color="#C67C4E" />
      </View>
      <Text className="mt-6 text-center text-2xl font-extrabold text-ink dark:text-night-ink">
        {t("lock.title")}
      </Text>
      <Text className="mb-8 mt-2 text-center text-sm text-muted dark:text-night-muted">
        {t("lock.subtitle")}
      </Text>

      <View className="w-full">
        <AppButton title={t("lock.unlock")} onPress={unlock} />
      </View>
      <Text
        onPress={() => dispatch(logoutThunk())}
        className="mt-6 text-sm font-bold text-brand dark:text-brand-night"
      >
        {t("lock.logout")}
      </Text>
    </View>
  )
}
