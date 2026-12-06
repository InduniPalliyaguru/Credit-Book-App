import { useMemo, useState } from "react"
import { Pressable, RefreshControl, ScrollView, View } from "react-native"
import Text from "@/components/AppText"
import { router } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import AppButton from "@/components/AppButton"
import Avatar from "@/components/Avatar"
import TransactionRow from "@/components/TransactionRow"
import { colors } from "@/constants/colors"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomers } from "@/store/customerSlice"
import { fetchTransactions } from "@/store/transactionSlice"
import { formatMoney, getStatus } from "@/utils/credit"
import { getTodayTotals, getWeeklyCredit } from "@/utils/stats"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useTheme } from "@/hooks/useTheme"
import { LinearGradient } from "expo-linear-gradient"
import Animated, { FadeInDown } from "react-native-reanimated"

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export default function Home() {
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]

  const user = useAppSelector((state) => state.auth.user)
  const customers = useAppSelector((state) => state.customers.items)
  const transactions = useAppSelector((state) => state.transactions.items)
  const [refreshing, setRefreshing] = useState(false)
  const defaultLimit = useDefaultLimit()
  const { isDark, toggle } = useTheme()

  const shopName = user?.displayName ?? "Your shop"

  const total = useMemo(
    () => customers.reduce((sum, c) => sum + c.balance, 0),
    [customers],
  )
  const overCount = useMemo(
    () => customers.filter((c) => getStatus(c, defaultLimit) === "over").length,
    [customers, defaultLimit],
  )
  const today = useMemo(() => getTodayTotals(transactions), [transactions])
  const week = useMemo(() => getWeeklyCredit(transactions), [transactions])
  const maxDay = Math.max(...week, 1)
  const names = useMemo(
    () => new Map(customers.map((c) => [c.id, c.name])),
    [customers],
  )
  const recent = transactions.slice(0, 3)

  const handleRefresh = async () => {
    if (!user) return
    setRefreshing(true)
    await Promise.all([
      dispatch(fetchCustomers(user.uid)),
      dispatch(fetchTransactions(user.uid)),
    ])
    setRefreshing(false)
  }

  const openAddEntry = (type: "credit" | "payment") =>
    router.push({ pathname: "/customers/add-entry", params: { type } })

  const openCustomer = (id: string) =>
    router.push({ pathname: "/customers/[id]", params: { id } })

  return (
    <ScrollView
      className="flex-1 bg-cream dark:bg-night"
      contentContainerClassName="pb-8"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.brand}
        />
      }
    >
      <View
        style={{ paddingTop: insets.top + 12 }}
        className="rounded-b-[32px] bg-night-header px-5 pb-20"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Avatar name={shopName} size={46} />
            <View>
              <Text className="text-xs text-night-muted">{getGreeting()}</Text>
              <Text className="text-lg font-extrabold text-white">
                {shopName}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={toggle}
            hitSlop={10}
            className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15"
          >
            <MaterialIcons
              name={isDark ? "light-mode" : "dark-mode"}
              size={22}
              color="#fff"
            />
          </Pressable>
        </View>
      </View>

      <Animated.View
        entering={FadeInDown.duration(500)}
        className="-mt-14 mx-5"
      >
        <LinearGradient
          colors={["#B2693B", "#6E3A1B"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20 }}
        >
          <Text className="text-sm text-white/80">Total outstanding</Text>
          <Text className="mt-1 text-3xl font-extrabold text-white">
            {formatMoney(total)}
          </Text>
          <Text className="mt-1 text-xs text-white/80">
            {customers.length} customers
          </Text>

          <View className="mt-4 h-12 flex-row items-end gap-2">
            {week.map((value, index) => (
              <View
                key={index}
                style={{ height: Math.max(4, (value / maxDay) * 48) }}
                className={`flex-1 rounded-md ${index === 6 ? "bg-white" : "bg-white/30"}`}
              />
            ))}
          </View>
          <Text className="mt-2 text-xs text-white/80">
            Credit given, last 7 days
          </Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(120).duration(500)}
        className="mx-5 mt-4 flex-row gap-3"
      >
        <View className="flex-1">
          <AppButton title="+ Credit" onPress={() => openAddEntry("credit")} />
        </View>
        <View className="flex-1">
          <AppButton
            title="+ Payment"
            variant="outline"
            onPress={() => openAddEntry("payment")}
          />
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(220).duration(500)}
        className="mx-5 mt-4 flex-row gap-3"
      >
        <View className="flex-1 rounded-2xl bg-white p-4 dark:bg-night-card">
          <Text className="text-xs text-muted dark:text-night-muted">
            Credit today
          </Text>
          <Text className="mt-1 text-base font-bold text-danger dark:text-danger-night">
            {formatMoney(today.credit)}
          </Text>
        </View>
        <View className="flex-1 rounded-2xl bg-white p-4 dark:bg-night-card">
          <Text className="text-xs text-muted dark:text-night-muted">
            Paid today
          </Text>
          <Text className="mt-1 text-base font-bold text-success dark:text-success-night">
            {formatMoney(today.payment)}
          </Text>
        </View>
      </Animated.View>

      {overCount > 0 ? (
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/customers",
              params: { filter: "over", t: String(Date.now()) },
            })
          }
          className="mx-5 mt-3 flex-row items-center gap-3 rounded-2xl bg-danger/15 p-4 active:opacity-80 dark:bg-danger-night/15"
        >
          <MaterialIcons name="warning-amber" size={22} color={theme.danger} />
          <Text className="flex-1 text-sm font-bold text-danger dark:text-danger-night">
            {overCount} {overCount === 1 ? "customer is" : "customers are"} over
            their limit
          </Text>
          <MaterialIcons name="chevron-right" size={22} color={theme.danger} />
        </Pressable>
      ) : null}

      {customers.length === 0 ? (
        <View className="mx-5 mt-6 rounded-2xl bg-white p-5 dark:bg-night-card">
          <Text className="mb-1 text-base font-bold text-ink dark:text-night-ink">
            Welcome! Let’s get started
          </Text>
          <Text className="mb-4 text-sm text-muted dark:text-night-muted">
            Add your first customer to start tracking credit.
          </Text>
          <AppButton
            title="Add customer"
            onPress={() => router.push("/customers/form")}
          />
        </View>
      ) : (
        <>
          <View className="mx-5 mb-2 mt-6 flex-row items-center justify-between">
            <Text className="text-base font-bold text-ink dark:text-night-ink">
              Recent activity
            </Text>
            <Text
              onPress={() => router.push("/activity")}
              className="text-sm font-bold text-brand dark:text-brand-night"
            >
              See all
            </Text>
          </View>

          <View className="mx-5 gap-2">
            {recent.length === 0 ? (
              <Text className="mt-2 text-center text-sm text-muted dark:text-night-muted">
                No entries yet.
              </Text>
            ) : (
              recent.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => openCustomer(t.customerId)}
                >
                  <TransactionRow
                    transaction={t}
                    title={names.get(t.customerId) ?? "Deleted customer"}
                    subtitle={t.note || undefined}
                  />
                </Pressable>
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  )
}
