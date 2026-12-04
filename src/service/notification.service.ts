import { Platform } from "react-native"
import * as Notifications from "expo-notifications"
import { formatMoney } from "@/utils/credit"

const CHANNEL_ID = "reminders"

export const initNotifications = async () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Payment reminders",
      importance: Notifications.AndroidImportance.HIGH,
    })
  }
}

export const requestNotificationPermission = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true

  const asked = await Notifications.requestPermissionsAsync()
  return asked.granted
}

type ReminderInput = {
  customerId: string
  customerName: string
  balance: number
  minutes: number
}

export const scheduleCollectionReminder = async ({
  customerId,
  customerName,
  balance,
  minutes,
}: ReminderInput) => {
  const date = new Date(Date.now() + minutes * 60 * 1000)

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Time to collect payment",
      body: `${customerName} owes ${formatMoney(balance)}. Tap to view.`,
      data: { customerId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: CHANNEL_ID,
    },
  })
}
