import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore"
import { db } from "./firebase"
import { Customer, CustomerInput } from "@/types"

const customersRef = collection(db, "customers")

export const getCustomers = async (userId: string): Promise<Customer[]> => {
  const snapshot = await getDocs(
    query(customersRef, where("userId", "==", userId)),
  )
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer)
}

export const addCustomer = async (
  userId: string,
  input: CustomerInput,
): Promise<Customer> => {
  const data = { ...input, userId, balance: 0, createdAt: Date.now() }
  const ref = await addDoc(customersRef, data)
  return { id: ref.id, ...data }
}

export const updateCustomer = async (id: string, input: CustomerInput) => {
  await updateDoc(doc(db, "customers", id), { ...input })
}

export const deleteCustomer = async (userId: string, id: string) => {
  const txSnapshot = await getDocs(
    query(
      collection(db, "transactions"),
      where("userId", "==", userId),
      where("customerId", "==", id),
    ),
  )

  const batch = writeBatch(db)
  txSnapshot.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(doc(db, "customers", id))
  await batch.commit()
}
