import "../global.css"
import { useEffect } from "react"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { Provider } from "react-redux"
import { onAuthStateChanged } from "firebase/auth"
import { store } from "@/store"
import { setUser } from "@/store/authSlice"
import { auth } from "@/service/firebase"
import { toAuthUser } from "@/service/auth.service"
import { ThemeProvider } from "@/context/ThemeContext"

export default function RootLayout() {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      store.dispatch(setUser(firebaseUser ? toAuthUser(firebaseUser) : null))
    })
    return unsubscribe
  }, [])

  return (
    <Provider store={store}>
      <ThemeProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </Provider>
  )
}
