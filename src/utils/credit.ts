import i18n from "@/i18n"
import type { TranslationKey } from "@/i18n"
import { Customer } from "@/types"
import { DEFAULT_CREDIT_LIMIT } from "@/constants/config"

export type CreditStatus = "over" | "near" | "good"

export const STATUS_KEY: Record<CreditStatus, TranslationKey> = {
  over: "status.over",
  near: "status.near",
  good: "status.good",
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

const pad = (n: number) => String(n).padStart(2, "0")

export const formatDateTime = (
  timestamp: number,
  t: (key: TranslationKey) => string,
) => {
  const date = new Date(timestamp)
  const now = new Date()
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86400000)
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`

  if (diffDays === 0) return `${t("date.today")} · ${time}`
  if (diffDays === 1) return `${t("date.yesterday")} · ${time}`
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`
}

export const buildReminderMessage = (
  customerName: string,
  shopName: string,
  balance: number,
  language: "en" | "si" | "ta",
) =>
  i18n.t("sms.reminder", {
    lng: language,
    name: customerName.split(" ")[0],
    shop: shopName,
    amount: formatMoney(balance),
  }) as string
