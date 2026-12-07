import { useMemo, useState } from "react"
import { Pressable, RefreshControl, ScrollView, View } from "react-native"
import { router } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import Animated, { FadeInDown } from "react-native-reanimated"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppButton from "@/components/AppButton"
import Avatar from "@/components/Avatar"
import Text from "@/components/AppText"
import TransactionRow from "@/components/TransactionRow"
import { colors } from "@/constants/colors"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useLanguage } from "@/hooks/useLanguage"
import { useTheme } from "@/hooks/useTheme"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomers } from "@/store/customerSlice"
import { fetchTransactions } from "@/store/transactionSlice"
import type { TranslationKey } from "@/i18n"
import { formatMoney, getStatus } from "@/utils/credit"
import { getTodayTotals, getWeeklyCredit } from "@/utils/stats"

const getGreetingKey = (): TranslationKey => {
  const hour = new Date().getHours()
  if (hour < 12) return "home.goodMorning"
  if (hour < 17) return "home.goodAfternoon"
  return "home.goodEvening"
}

export default function Home() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()
  const { isDark, toggle } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]

  const user = useAppSelector((state) => state.auth.user)
  const customers = useAppSelector((state) => state.customers.items)
  const transactions = useAppSelector((state) => state.transactions.items)
  const defaultLimit = useDefaultLimit()
  const [refreshing, setRefreshing] = useState(false)

  const shopName = user?.displayName ?? ""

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
    router.push({ pathname: "/add-entry", params: { type } })

  const openCustomer = (id: string) =>
    router.push({ pathname: "/customer/[id]", params: { id } })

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
          <View className="flex-1 flex-row items-center gap-3">
            <Avatar name={shopName || "?"} size={46} />
            <View className="flex-1">
              <Text className="text-xs text-night-muted">
                {t(getGreetingKey())}
              </Text>
              <Text
                numberOfLines={1}
                className="text-lg font-extrabold text-white"
              >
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
          <Text className="text-sm text-white/80">
            {t("home.totalOutstanding")}
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-white">
            {formatMoney(total)}
          </Text>
          <Text className="mt-1 text-xs text-white/80">
            {t("home.customersCount", { total: customers.length })}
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
            {t("home.weekChart")}
          </Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(120).duration(500)}
        className="mx-5 mt-4 flex-row gap-3"
      >
        <View className="flex-1">
          <AppButton
            title={t("common.addCredit")}
            onPress={() => openAddEntry("credit")}
          />
        </View>
        <View className="flex-1">
          <AppButton
            title={t("common.addPayment")}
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
            {t("home.creditToday")}
          </Text>
          <Text className="mt-1 text-base font-bold text-danger dark:text-danger-night">
            {formatMoney(today.credit)}
          </Text>
        </View>
        <View className="flex-1 rounded-2xl bg-white p-4 dark:bg-night-card">
          <Text className="text-xs text-muted dark:text-night-muted">
            {t("home.paidToday")}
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
            {t("home.overLimit", { total: overCount })}
          </Text>
          <MaterialIcons name="chevron-right" size={22} color={theme.danger} />
        </Pressable>
      ) : null}

      {customers.length === 0 ? (
        <View className="mx-5 mt-6 rounded-2xl bg-white p-5 dark:bg-night-card">
          <Text className="mb-1 text-base font-bold text-ink dark:text-night-ink">
            {t("home.welcomeTitle")}
          </Text>
          <Text className="mb-4 text-sm text-muted dark:text-night-muted">
            {t("home.welcomeBody")}
          </Text>
          <AppButton
            title={t("home.addCustomer")}
            onPress={() => router.push("/customer-form")}
          />
        </View>
      ) : (
        <>
          <View className="mx-5 mb-2 mt-6 flex-row items-center justify-between">
            <Text className="text-base font-bold text-ink dark:text-night-ink">
              {t("home.recent")}
            </Text>
            <Text
              onPress={() => router.push("/activity")}
              className="text-sm font-bold text-brand dark:text-brand-night"
            >
              {t("home.seeAll")}
            </Text>
          </View>

          <View className="mx-5 gap-2">
            {recent.length === 0 ? (
              <Text className="mt-2 text-center text-sm text-muted dark:text-night-muted">
                {t("home.noEntries")}
              </Text>
            ) : (
              recent.map((tx) => (
                <Pressable
                  key={tx.id}
                  onPress={() => openCustomer(tx.customerId)}
                >
                  <TransactionRow
                    transaction={tx}
                    title={
                      names.get(tx.customerId) ?? t("common.deletedCustomer")
                    }
                    subtitle={tx.note || undefined}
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
