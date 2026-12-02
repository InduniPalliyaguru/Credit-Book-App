import AsyncStorage from "@react-native-async-storage/async-storage"
import { AppSettings } from "@/types"

const keyFor = (uid: string) => `settings:${uid}`

export const loadSettings = async (uid: string): Promise<Partial<AppSettings>> => {
  const raw = await AsyncStorage.getItem(keyFor(uid))
  return raw ? (JSON.parse(raw) as Partial<AppSettings>) : {}
}

export const updateSettings = async (uid: string, patch: Partial<AppSettings>) => {
  const current = await loadSettings(uid)
  await AsyncStorage.setItem(keyFor(uid), JSON.stringify({ ...current, ...patch }))
}