export interface Customer {
  id: string
  userId: string
  name: string
  nickname?: string
  phone: string
  address?: string
  photo?: string | null
  creditLimit?: number | null
  balance: number
  lastTransactionAt?: number
  createdAt: number
}

export interface CustomerInput {
  name: string
  nickname: string
  phone: string
  address: string
  photo: string | null
  creditLimit: number | null
}

export type TransactionType = "credit" | "payment"

export interface Transaction {
  id: string
  userId: string
  customerId: string
  type: TransactionType
  amount: number
  note?: string
  createdAt: number
}

export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
}

export interface TransactionInput {
  customerId: string
  type: TransactionType
  amount: number
  note: string
}

export interface AppSettings {
  defaultCreditLimit: number
  remindersEnabled: boolean
  biometricEnabled: boolean
  smsLanguage: "en" | "si" | "ta"
}

export interface Shop {
  name: string
  phone: string
  address: string
  photo: string | null
  updatedAt: number
}

export type ShopInput = Omit<Shop, "updatedAt">
