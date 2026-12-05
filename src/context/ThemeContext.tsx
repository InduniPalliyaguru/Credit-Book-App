import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useColorScheme } from "nativewind"

export type ThemeMode = "light" | "dark" | "system"

const STORAGE_KEY = "theme-mode"

type ThemeContextValue = {
  mode: ThemeMode
  isDark: boolean
  setMode: (mode: ThemeMode) => void
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme()
  const [mode, setModeState] = useState<ThemeMode>("system")
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === "light" || saved === "dark" || saved === "system") {
          setModeState(saved)
          setColorScheme(saved)
        }
      })
      .finally(() => setLoaded(true))
  }, [])

  const isDark = colorScheme === "dark"

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next)
      setColorScheme(next)
      AsyncStorage.setItem(STORAGE_KEY, next)
    },
    [setColorScheme],
  )

  const toggle = useCallback(
    () => setMode(isDark ? "light" : "dark"),
    [isDark, setMode],
  )

  const value = useMemo(
    () => ({ mode, isDark, setMode, toggle }),
    [mode, isDark, setMode, toggle],
  )

  if (!loaded) return null

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
