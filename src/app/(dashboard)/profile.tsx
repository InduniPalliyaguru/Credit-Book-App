import { ComponentProps, ReactNode, useState } from "react"
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Avatar from "@/components/Avatar"
import { colors } from "@/constants/colors"
import { useTheme } from "@/hooks/useTheme"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { logoutThunk } from "@/store/authSlice"
import { updateSettingsThunk } from "@/store/settingsSlice"
import { AppSettings } from "@/types"
import { formatMoney } from "@/utils/credit"
import * as LocalAuthentication from "expo-local-authentication"
import { requestNotificationPermission } from "@/service/notification.service"

type IconName = ComponentProps<typeof MaterialIcons>["name"]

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
  const dispatch = useAppDispatch()
  const { isDark, toggle } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]
  const { user, loading } = useAppSelector((state) => state.auth)
  const settings = useAppSelector((state) => state.settings)

  const [limitOpen, setLimitOpen] = useState(false)
  const [limitText, setLimitText] = useState("")

  const uid = user?.uid
  const shopName = user?.displayName ?? "Your shop"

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
      Alert.alert("Invalid limit", "Please enter a positive number.")
      return
    }
    update({ defaultCreditLimit: value })
    setLimitOpen(false)
  }

  const handleReminders = async (value: boolean) => {
    if (value) {
      const allowed = await requestNotificationPermission()
      if (!allowed) {
        Alert.alert(
          "Notifications are off",
          "Please allow notifications in your phone settings to get payment reminders.",
        )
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
        Alert.alert(
          "Biometrics unavailable",
          "Set up a fingerprint or screen lock in your phone settings first.",
        )
        return
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirm to turn on app lock",
      })
      if (!result.success) return
    }
    update({ biometricEnabled: value })
  }

  const trackColor = { false: `${theme.muted}55`, true: theme.brand }

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <ScrollView contentContainerClassName="gap-3 px-5 pb-10 pt-4">
          <Text className="mb-1 text-2xl font-extrabold text-ink dark:text-night-ink">
            Profile
          </Text>

          <View className="flex-row items-center gap-4 rounded-3xl bg-white p-4 dark:bg-night-card">
            <Avatar name={shopName} size={60} />
            <View className="flex-1">
              <Text
                numberOfLines={1}
                className="text-lg font-extrabold text-ink dark:text-night-ink"
              >
                {shopName}
              </Text>
              <Text
                numberOfLines={1}
                className="text-sm text-muted dark:text-night-muted"
              >
                {user?.email}
              </Text>
            </View>
          </View>

          <Text className="mt-3 text-base font-bold text-ink dark:text-night-ink">
            Preferences
          </Text>

          <SettingRow icon="dark-mode" label="Dark mode">
            <Switch
              value={isDark}
              onValueChange={toggle}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <SettingRow icon="language" label="Language">
            <View className="flex-row rounded-xl bg-sand p-1 dark:bg-night-surface">
              <View className="rounded-lg bg-brand px-3 py-1.5 dark:bg-brand-night">
                <Text className="text-xs font-bold text-white dark:text-night">
                  EN
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  Alert.alert(
                    "සිංහල",
                    "Sinhala translations will be added soon.",
                  )
                }
                className="px-3 py-1.5"
              >
                <Text className="text-xs font-bold text-muted dark:text-night-muted">
                  සිං
                </Text>
              </Pressable>
            </View>
          </SettingRow>

          <SettingRow icon="sms" label="Reminder SMS language">
            <View className="flex-row rounded-xl bg-sand p-1 dark:bg-night-surface">
              {(["en", "si"] as const).map((code) => (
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
                    {code === "en" ? "EN" : "සිං"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </SettingRow>

          <SettingRow
            icon="account-balance-wallet"
            label="Default credit limit"
            onPress={openLimitEditor}
          >
            <Text className="text-sm font-bold text-brand dark:text-brand-night">
              {formatMoney(settings.defaultCreditLimit)}
            </Text>
            <MaterialIcons name="chevron-right" size={22} color={theme.muted} />
          </SettingRow>

          <SettingRow icon="notifications-none" label="Payment reminders">
            <Switch
              value={settings.remindersEnabled}
              onValueChange={handleReminders}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <SettingRow icon="fingerprint" label="Biometric lock">
            <Switch
              value={settings.biometricEnabled}
              onValueChange={handleBiometric}
              trackColor={trackColor}
              thumbColor="#fff"
            />
          </SettingRow>

          <View className="mt-4">
            <AppButton
              title="Log out"
              variant="outline"
              loading={loading}
              onPress={() => dispatch(logoutThunk())}
            />
          </View>

          <Text className="mt-2 text-center text-xs text-muted dark:text-night-muted">
            Credit Book · v1.0.0
          </Text>
        </ScrollView>
      </SafeAreaView>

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
              Default credit limit
            </Text>
            <Text className="mb-4 mt-1 text-sm leading-5 text-muted dark:text-night-muted">
              Used for customers who don’t have their own limit. A warning
              appears when a balance goes over it.
            </Text>
            <AppInput
              placeholder="e.g. 5000"
              value={limitText}
              onChangeText={setLimitText}
              keyboardType="numeric"
            />
            <View className="mt-4 flex-row gap-3">
              <View className="flex-1">
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={() => setLimitOpen(false)}
                />
              </View>
              <View className="flex-1">
                <AppButton title="Save" onPress={saveLimit} />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}
