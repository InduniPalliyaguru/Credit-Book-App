import { ComponentProps, ReactNode, useState } from "react"
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  View,
} from "react-native"
import { router } from "expo-router"
import * as LocalAuthentication from "expo-local-authentication"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Avatar from "@/components/Avatar"
import HeroHeader from "@/components/HeroHeader"
import LanguageToggle from "@/components/LanguageToggle"
import Text from "@/components/AppText"
import { colors } from "@/constants/colors"
import { LANGUAGES } from "@/i18n"
import { useLanguage } from "@/hooks/useLanguage"
import { useShop } from "@/hooks/useShop"
import { useTheme } from "@/hooks/useTheme"
import {
  requestNotificationPermission,
  sendTestNotification,
} from "@/service/notification.service"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { logoutThunk } from "@/store/authSlice"
import { updateSettingsThunk } from "@/store/settingsSlice"
import { AppSettings } from "@/types"
import { formatMoney } from "@/utils/credit"

type IconName = ComponentProps<typeof MaterialIcons>["name"]

const LANGUAGE_LABELS = { en: "EN", si: "සිං", ta: "தமிழ்" } as const

type RowProps = {
  icon: IconName
  label: string
  children?: ReactNode
  onPress?: () => void
}

function SettingRow({ icon, label, children, onPress }: RowProps) {
  const { isDark } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center gap-3 rounded-2xl bg-white p-4 dark:bg-night-card"
    >
      <MaterialIcons name={icon} size={22} color={theme.brand} />
      <Text className="flex-1 text-sm font-semibold text-ink dark:text-night-ink">
        {label}
      </Text>
      {children}
    </Pressable>
  )
}

export default function Profile() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { isDark, toggle } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]
  const shop = useShop()
  const { user, loading } = useAppSelector((state) => state.auth)
  const settings = useAppSelector((state) => state.settings)

  const [limitOpen, setLimitOpen] = useState(false)
  const [limitText, setLimitText] = useState("")

  const uid = user?.uid

  const update = (patch: Partial<AppSettings>) => {
    if (uid) dispatch(updateSettingsThunk({ uid, patch }))
  }

  const openLimitEditor = () => {
    setLimitText(String(settings.defaultCreditLimit))
    setLimitOpen(true)
  }

  const saveLimit = () => {
    const value = Number(limitText)
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert(t("profile.invalidLimitTitle"), t("profile.invalidLimitBody"))
      return
    }
    update({ defaultCreditLimit: value })
    setLimitOpen(false)
  }

  const handleReminders = async (value: boolean) => {
    if (value) {
      const allowed = await requestNotificationPermission()
      if (!allowed) {
        Alert.alert(t("profile.notifOffTitle"), t("profile.notifOffBody"))
        return
      }
    }
    update({ remindersEnabled: value })
  }

  const handleBiometric = async (value: boolean) => {
    if (value) {
      const hasHardware = await LocalAuthentication.hasHardwareAsync()
      const enrolled = await LocalAuthentication.isEnrolledAsync()
      if (!hasHardware || !enrolled) {
        Alert.alert(t("profile.bioUnavailTitle"), t("profile.bioUnavailBody"))
        return
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: t("profile.bioConfirm"),
      })
      if (!result.success) return
    }
    update({ biometricEnabled: value })
  }

  const handleTestNotification = async () => {
    const allowed = await requestNotificationPermission()
    if (!allowed) {
      Alert.alert(t("profile.notifOffTitle"), t("profile.notifOffBody"))
      return
    }
    await sendTestNotification(t("notif.testTitle"), t("notif.testBody"))
  }

  const trackColor = { false: `${theme.muted}55`, true: theme.brand }

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <ScrollView contentContainerClassName="pb-10">
        <HeroHeader bottomPadding={32}>
          <Text className="text-2xl font-extrabold text-white">
            {t("profile.title")}
          </Text>

          <Pressable
            onPress={() => router.push("/shop-edit")}
            className="mt-5 flex-row items-center gap-4 rounded-3xl bg-white/10 p-4 active:opacity-80"
          >
            <Avatar name={shop.name} photo={shop.photo} size={64} />
            <View className="flex-1">
              <Text
                numberOfLines={1}
                className="text-lg font-extrabold text-white"
              >
                {shop.name}
              </Text>
              <Text numberOfLines={1} className="text-xs text-night-muted">
                {shop.phone || user?.email}
              </Text>
              <Text numberOfLines={1} className="mt-1 text-xs text-[#E3B28A]">
                {t("profile.tapToEdit")}
              </Text>
            </View>
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <MaterialIcons name="edit" size={20} color="#fff" />
            </View>
          </Pressable>
        </HeroHeader>

        <View className="gap-3 px-5 pt-5">
          <Text className="text-base font-bold text-ink dark:text-night-ink">
            {t("profile.preferences")}
          </Text>

          <SettingRow icon="dark-mode" label={t("profile.darkMode")}>
            <Switch
              value={isDark}
              onValueChange={toggle}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <SettingRow icon="language" label={t("profile.language")}>
            <LanguageToggle />
          </SettingRow>

          <SettingRow icon="sms" label={t("profile.smsLanguage")}>
            <View className="flex-row rounded-xl bg-sand p-1 dark:bg-night-surface">
              {LANGUAGES.map((code) => (
                <Pressable
                  key={code}
                  onPress={() => update({ smsLanguage: code })}
                  className={`rounded-lg px-3 py-1.5 ${
                    settings.smsLanguage === code
                      ? "bg-brand dark:bg-brand-night"
                      : ""
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      settings.smsLanguage === code
                        ? "text-white dark:text-night"
                        : "text-muted dark:text-night-muted"
                    }`}
                  >
                    {LANGUAGE_LABELS[code]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </SettingRow>

          <SettingRow
            icon="account-balance-wallet"
            label={t("profile.defaultLimit")}
            onPress={openLimitEditor}
          >
            <Text className="text-sm font-bold text-brand dark:text-brand-night">
              {formatMoney(settings.defaultCreditLimit)}
            </Text>
            <MaterialIcons name="chevron-right" size={22} color={theme.muted} />
          </SettingRow>

          <SettingRow icon="notifications-none" label={t("profile.reminders")}>
            <Switch
              value={settings.remindersEnabled}
              onValueChange={handleReminders}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <SettingRow icon="fingerprint" label={t("profile.biometric")}>
            <Switch
              value={settings.biometricEnabled}
              onValueChange={handleBiometric}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <SettingRow
            icon="notifications-active"
            label={t("profile.testNotification")}
            onPress={handleTestNotification}
          >
            <MaterialIcons name="chevron-right" size={22} color={theme.muted} />
          </SettingRow>

          <View className="mt-4">
            <AppButton
              title={t("profile.logout")}
              variant="outline"
              loading={loading}
              onPress={() => dispatch(logoutThunk())}
            />
          </View>

          <Text className="mt-2 text-center text-xs text-muted dark:text-night-muted">
            Credo · v1.0.0
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={limitOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLimitOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1 justify-center bg-black/50 px-6"
        >
          <View className="rounded-3xl bg-white p-5 dark:bg-night-card">
            <Text className="text-lg font-extrabold text-ink dark:text-night-ink">
              {t("profile.defaultLimit")}
            </Text>
            <Text className="mb-4 mt-1 text-sm text-muted dark:text-night-muted">
              {t("profile.limitBody")}
            </Text>
            <AppInput
              placeholder={t("profile.limitPlaceholder")}
              value={limitText}
              onChangeText={setLimitText}
              keyboardType="numeric"
            />
            <View className="mt-4 flex-row gap-3">
              <View className="flex-1">
                <AppButton
                  title={t("common.cancel")}
                  variant="outline"
                  onPress={() => setLimitOpen(false)}
                />
              </View>
              <View className="flex-1">
                <AppButton title={t("common.save")} onPress={saveLimit} />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}
