import { Customer } from "@/types"
import { DEFAULT_CREDIT_LIMIT } from "@/constants/config"

export type CreditStatus = "over" | "near" | "good"

export const STATUS_LABEL: Record<CreditStatus, string> = {
  over: "Over limit",
  near: "Near limit",
  good: "Good",
}

export const formatMoney = (amount: number) =>
  `Rs. ${amount.toLocaleString("en-US")}`

export const getLimit = (
  customer: Customer,
  defaultLimit: number = DEFAULT_CREDIT_LIMIT,
) => customer.creditLimit ?? defaultLimit

export const getStatus = (
  customer: Customer,
  defaultLimit: number = DEFAULT_CREDIT_LIMIT,
): CreditStatus => {
  const ratio = customer.balance / getLimit(customer, defaultLimit)
  if (ratio > 1) return "over"
  if (ratio >= 0.8) return "near"
  return "good"
}

export const signedAmount = (t: {
  type: "credit" | "payment"
  amount: number
}) => (t.type === "credit" ? t.amount : -t.amount)

export const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp)
  const now = new Date()
  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000)

  if (diffDays === 0) return `Today · ${time}`
  if (diffDays === 1) return `Yesterday · ${time}`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export const buildReminderMessage = (
  customerName: string,
  shopName: string,
  balance: number,
  language: "en" | "si" | "ta" = "en",
) => {
  const firstName = customerName.split(" ")[0]

  if (language === "si") {
    return `ආයුබෝවන්🙏 ${firstName}, ${shopName} වෙතින් මතක් කිරීමක්. ඔබගේ හිඟ මුදල ${formatMoney(balance)} ක් වේ. ස්තූතියි!`
  }

  if (language === "ta") {
    return `வணக்கம்🙏 ${firstName}, ${shopName} நிறுவனத்திலிருந்து ஒரு நினைவூட்டல். உங்களின் நிலுவைத் தொகை ${formatMoney(balance)} ஆகும். நன்றி!`
  }

  return `Hello👋 ${firstName}, this is a friendly reminder from ${shopName}: your outstanding balance is ${formatMoney(balance)}. Thank you!`
}
