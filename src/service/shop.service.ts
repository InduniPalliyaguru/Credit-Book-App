import { doc, getDoc, setDoc } from "firebase/firestore"
import { db } from "./firebase"
import { Shop, ShopInput } from "@/types"

export const getShop = async (uid: string): Promise<Shop | null> => {
  const snapshot = await getDoc(doc(db, "shops", uid))
  return snapshot.exists() ? (snapshot.data() as Shop) : null
}

export const saveShop = async (
  uid: string,
  input: ShopInput,
): Promise<Shop> => {
  const data: Shop = { ...input, updatedAt: Date.now() }
  await setDoc(doc(db, "shops", uid), data)
  return data
}
