import { Transaction } from "@/types"

const DAY = 86400000

const startOfDay = (timestamp: number) => {
  const d = new Date(timestamp)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

export const getTodayTotals = (transactions: Transaction[]) => {
  const today = startOfDay(Date.now())
  let credit = 0
  let payment = 0

  for (const t of transactions) {
    if (startOfDay(t.createdAt) !== today) continue
    if (t.type === "credit") credit += t.amount
    else payment += t.amount
  }
  return { credit, payment }
}

export const getWeeklyCredit = (transactions: Transaction[]) => {
  const today = startOfDay(Date.now())
  const days = new Array<number>(7).fill(0)

  for (const t of transactions) {
    if (t.type !== "credit") continue
    const diff = Math.round((today - startOfDay(t.createdAt)) / DAY)
    if (diff >= 0 && diff < 7) days[6 - diff] += t.amount
  }
  return days
}
