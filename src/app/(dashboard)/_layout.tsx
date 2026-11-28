import { Redirect, Tabs } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import { colors } from "@/constants/colors"
import { useAppSelector } from "@/store/hooks"

export default function DashboardLayout() {
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]
  const user = useAppSelector((state) => state.auth.user)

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
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="customers"
        options={{
          title: "Customers",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: "Activity",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="receipt-long" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  )
}
