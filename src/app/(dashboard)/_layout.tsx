import { useEffect } from "react"
import { Redirect, Tabs } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import { colors } from "@/constants/colors"
import { getFontFamily } from "@/constants/fonts"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomers } from "@/store/customerSlice"
import { fetchTransactions } from "@/store/transactionSlice"
import { fetchShop } from "@/store/shopSlice"

export default function DashboardLayout() {
  const { t, lang } = useLanguage()
  const dispatch = useAppDispatch()
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]
  const user = useAppSelector((state) => state.auth.user)
  const uid = user?.uid

  useEffect(() => {
    if (uid) {
      dispatch(fetchCustomers(uid))
      dispatch(fetchTransactions(uid))
      dispatch(fetchShop(uid))
    }
  }, [uid, dispatch])

  if (!user) {
    return <Redirect href="/welcome" />
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.brand,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: { backgroundColor: theme.card, borderTopWidth: 0 },
        tabBarLabelStyle: {
          fontFamily: getFontFamily(lang, 600),
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: t("tab.home"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: t("tab.customers"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: t("tab.activity"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="receipt-long" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t("tab.profile"),
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  )
}
