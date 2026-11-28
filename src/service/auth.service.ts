import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from "firebase/auth"
import { auth } from "./firebase"
import { AuthUser } from "@/types"

export const toAuthUser = (user: User): AuthUser => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName,
})

export const register = async (
  shopName: string,
  email: string,
  password: string,
) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName: shopName })
  return toAuthUser(cred.user)
}

export const login = async (email: string, password: string) => {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return toAuthUser(cred.user)
}

export const logout = async () => {
  await signOut(auth)
}

export const sendResetEmail = async (email: string) => {
  await sendPasswordResetEmail(auth, email)
}
