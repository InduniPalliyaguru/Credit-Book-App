import {
  collection,
  doc,
  getDocs,
  increment,
  query,
  where,
  writeBatch,
} from "firebase/firestore"
import { db } from "./firebase"
import { Transaction, TransactionInput } from "@/types"
import { signedAmount } from "@/utils/credit"

const transactionsRef = collection(db, "transactions")

export const getTransactions = async (
  userId: string,
): Promise<Transaction[]> => {
  const snapshot = await getDocs(
    query(transactionsRef, where("userId", "==", userId)),
  )
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Transaction)
}

export const addTransaction = async (
  userId: string,
  input: TransactionInput,
): Promise<Transaction> => {
  const txRef = doc(transactionsRef)
  const data = { ...input, userId, createdAt: Date.now() }

  const batch = writeBatch(db)
  batch.set(txRef, data)
  batch.update(doc(db, "customers", input.customerId), {
    balance: increment(signedAmount(data)),
    lastTransactionAt: data.createdAt,
  })
  await batch.commit()

  return { id: txRef.id, ...data }
}

export const deleteTransaction = async (transaction: Transaction) => {
  const batch = writeBatch(db)
  batch.delete(doc(db, "transactions", transaction.id))
  batch.update(doc(db, "customers", transaction.customerId), {
    balance: increment(-signedAmount(transaction)),
  })
  await batch.commit()
}
