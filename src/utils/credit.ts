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

export const getLimit = (customer: Customer) =>
  customer.creditLimit ?? DEFAULT_CREDIT_LIMIT

export const getStatus = (customer: Customer): CreditStatus => {
  const ratio = customer.balance / getLimit(customer)
  if (ratio > 1) return "over"
  if (ratio >= 0.8) return "near"
  return "good"
}
