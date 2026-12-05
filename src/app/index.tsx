import { useEffect } from "react"
import { Redirect } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { useAppSelector } from "@/store/hooks"

export default function Index() {
  const { user, initializing } = useAppSelector((state) => state.auth)
  const settingsLoaded = useAppSelector((state) => state.settings.loaded)

  const ready = !initializing && (!user || settingsLoaded)

  useEffect(() => {
    if (ready) SplashScreen.hideAsync()
  }, [ready])

  if (!ready) return null

  return <Redirect href={user ? "/home" : "/welcome"} />
}
