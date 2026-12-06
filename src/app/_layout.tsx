import "../global.css"
import { useEffect } from "react"
import { router, Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { View } from "react-native"
import { useFonts } from "expo-font"
import * as Notifications from "expo-notifications"
import * as SplashScreen from "expo-splash-screen"
import { Provider } from "react-redux"
import { onAuthStateChanged } from "firebase/auth"
import { store } from "@/store"
import { setUser } from "@/store/authSlice"
import { loadSettingsThunk } from "@/store/settingsSlice"
import { auth } from "@/service/firebase"
import { toAuthUser } from "@/service/auth.service"
import { initNotifications } from "@/service/notification.service"
import { ThemeProvider } from "@/context/ThemeContext"
import { LanguageProvider } from "@/context/LanguageContext"
import BiometricGate from "@/components/BiometricGate"
import { fontAssets } from "@/constants/fonts"

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        store.dispatch(loadSettingsThunk(firebaseUser.uid))
      }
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
            pathname: "/customer/[id]",
            params: { id: customerId },
          })
        }
      },
    )
    return () => subscription.remove()
  }, [])

  if (!fontsLoaded && !fontError) return null

  return (
    <Provider store={store}>
      <ThemeProvider>
        <LanguageProvider>
          <View style={{ flex: 1 }}>
            <StatusBar style="auto" />
            <Stack screenOptions={{ headerShown: false }} />
            <BiometricGate />
          </View>
        </LanguageProvider>
      </ThemeProvider>
    </Provider>
  )
}
