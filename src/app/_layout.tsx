import "../global.css"
import { useEffect } from "react"
import { router, Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import * as Notifications from "expo-notifications"
import { Provider } from "react-redux"
import { onAuthStateChanged } from "firebase/auth"
import { store } from "@/store"
import { setUser } from "@/store/authSlice"
import { auth } from "@/service/firebase"
import { toAuthUser } from "@/service/auth.service"
import { initNotifications } from "@/service/notification.service"
import { ThemeProvider } from "@/context/ThemeContext"

export default function RootLayout() {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      store.dispatch(setUser(firebaseUser ? toAuthUser(firebaseUser) : null))
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    initNotifications()

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const customerId =
          response.notification.request.content.data?.customerId
        if (typeof customerId === "string") {
          router.push({
            pathname: "/customers/[id]",
            params: { id: customerId },
          })
        }
      },
    )
    return () => subscription.remove()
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
