import { Platform } from "react-native"
import * as Notifications from "expo-notifications"

const CHANNEL_ID = "reminders"
let channelReady = false

export const initNotifications = async () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })

  if (Platform.OS !== "android") return

  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Payment reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#A85F32",
    })
    channelReady = true
  } catch (error) {
    console.log("Notification channel setup skipped:", error)
  }
}

const withTimeout = <T>(promise: Promise<T>, ms: number, fallback: T) =>
  Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ])

export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    const current = await Notifications.getPermissionsAsync()
    if (current.granted) return true

    const asked = await withTimeout(
      Notifications.requestPermissionsAsync(),
      10000,
      null,
    )
    return asked?.granted ?? false
  } catch {
    return false
  }
}

type ReminderInput = {
  customerId: string
  title: string
  body: string
  minutes: number
}

export const scheduleCollectionReminder = async ({
  customerId,
  title,
  body,
  minutes,
}: ReminderInput) => {
  const date = new Date(Date.now() + minutes * 60 * 1000)

  return Notifications.scheduleNotificationAsync({
    content: { title, body, data: { customerId } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      ...(channelReady ? { channelId: CHANNEL_ID } : {}),
    },
  })
}

export const sendTestNotification = (title: string, body: string) =>
  Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: channelReady ? { channelId: CHANNEL_ID } : null,
  })
