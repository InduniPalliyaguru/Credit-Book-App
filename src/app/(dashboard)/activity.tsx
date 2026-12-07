import { useCallback, useMemo, useState } from "react"
import { FlatList, Pressable, RefreshControl, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import Text from "@/components/AppText"
import TransactionRow from "@/components/TransactionRow"
import { colors } from "@/constants/colors"
import { useLanguage } from "@/hooks/useLanguage"
import { useTheme } from "@/hooks/useTheme"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomers } from "@/store/customerSlice"
import { fetchTransactions } from "@/store/transactionSlice"
import type { TranslationKey } from "@/i18n"

type Filter = "all" | "credit" | "payment"

const FILTERS: { key: Filter; labelKey: TranslationKey }[] = [
  { key: "all", labelKey: "filter.all" },
  { key: "credit", labelKey: "type.credit" },
  { key: "payment", labelKey: "filter.payments" },
]

export default function Activity() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { isDark } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]

  const user = useAppSelector((state) => state.auth.user)
  const customers = useAppSelector((state) => state.customers.items)
  const transactions = useAppSelector((state) => state.transactions.items)

  const [filter, setFilter] = useState<Filter>("all")
  const [refreshing, setRefreshing] = useState(false)

  const names = useMemo(
    () => new Map(customers.map((c) => [c.id, c.name])),
    [customers],
  )
  const data = useMemo(
    () => transactions.filter((tx) => filter === "all" || tx.type === filter),
    [transactions, filter],
  )

  const openCustomer = useCallback((id: string) => {
    router.push({ pathname: "/customer/[id]", params: { id } })
  }, [])

  const handleRefresh = async () => {
    if (!user) return
    setRefreshing(true)
    await Promise.all([
      dispatch(fetchCustomers(user.uid)),
      dispatch(fetchTransactions(user.uid)),
    ])
    setRefreshing(false)
  }

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View className="px-5 pb-2 pt-4">
          <Text className="text-2xl font-extrabold text-ink dark:text-night-ink">
            {t("tab.activity")}{" "}
            <Text className="text-base text-muted dark:text-night-muted">
              · {data.length}
            </Text>
          </Text>

          <View className="mt-3 flex-row flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                className={`rounded-xl px-3 py-2 ${
                  filter === f.key
                    ? "bg-brand dark:bg-brand-night"
                    : "bg-sand dark:bg-night-surface"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    filter === f.key
                      ? "text-white dark:text-night"
                      : "text-ink dark:text-night-ink"
                  }`}
                >
                  {t(f.labelKey)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable onPress={() => openCustomer(item.customerId)}>
              <TransactionRow
                transaction={item}
                title={
                  names.get(item.customerId) ?? t("common.deletedCustomer")
                }
                subtitle={item.note || undefined}
              />
            </Pressable>
          )}
          contentContainerClassName="gap-2 px-5 pb-8 pt-2"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.brand}
            />
          }
          ListEmptyComponent={
            <Text className="mt-16 text-center text-sm text-muted dark:text-night-muted">
              {transactions.length === 0
                ? t("activity.empty")
                : t("activity.noMatch")}
            </Text>
          }
        />
      </SafeAreaView>
    </View>
  )
}
