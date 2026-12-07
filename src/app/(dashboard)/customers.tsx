import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router, useLocalSearchParams } from "expo-router"
import Animated, { FadeInDown } from "react-native-reanimated"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppInput from "@/components/AppInput"
import CustomerRow from "@/components/CustomerRow"
import Text from "@/components/AppText"
import { colors } from "@/constants/colors"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useLanguage } from "@/hooks/useLanguage"
import { useTheme } from "@/hooks/useTheme"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { fetchCustomers } from "@/store/customerSlice"
import type { TranslationKey } from "@/i18n"
import { CreditStatus, getStatus, STATUS_KEY } from "@/utils/credit"

type Filter = "all" | CreditStatus

const FILTERS: { key: Filter; labelKey: TranslationKey }[] = [
  { key: "all", labelKey: "filter.all" },
  { key: "over", labelKey: STATUS_KEY.over },
  { key: "near", labelKey: STATUS_KEY.near },
  { key: "good", labelKey: STATUS_KEY.good },
]

export default function Customers() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const { isDark } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]
  const user = useAppSelector((state) => state.auth.user)
  const { items, loading, error } = useAppSelector((state) => state.customers)
  const defaultLimit = useDefaultLimit()

  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [refreshing, setRefreshing] = useState(false)

  const params = useLocalSearchParams<{ filter?: string; t?: string }>()

  useEffect(() => {
    if (
      params.filter === "over" ||
      params.filter === "near" ||
      params.filter === "good"
    ) {
      setFilter(params.filter)
    }
  }, [params.filter, params.t])

  const data = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((c) => {
      const text = `${c.name} ${c.nickname ?? ""} ${c.phone}`.toLowerCase()
      return (
        text.includes(q) &&
        (filter === "all" || getStatus(c, defaultLimit) === filter)
      )
    })
  }, [items, query, filter, defaultLimit])

  const openCustomer = useCallback((id: string) => {
    router.push({ pathname: "/customer/[id]", params: { id } })
  }, [])

  const handleRefresh = async () => {
    if (!user) return
    setRefreshing(true)
    await dispatch(fetchCustomers(user.uid))
    setRefreshing(false)
  }

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View className="px-5 pb-2 pt-4">
          <Text className="text-2xl font-extrabold text-ink dark:text-night-ink">
            {t("tab.customers")}{" "}
            <Text className="text-base text-muted dark:text-night-muted">
              · {items.length}
            </Text>
          </Text>

          <View className="my-3">
            <AppInput
              placeholder={t("customers.search")}
              value={query}
              onChangeText={setQuery}
            />
          </View>

          <View className="flex-row flex-wrap gap-2">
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

          {error ? (
            <Text className="mt-3 text-sm text-danger dark:text-danger-night">
              {t(error as TranslationKey)}
            </Text>
          ) : null}
        </View>

        {loading && items.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={theme.brand} />
          </View>
        ) : (
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInDown.delay(Math.min(index, 8) * 50).duration(
                  350,
                )}
              >
                <CustomerRow
                  customer={item}
                  onPress={openCustomer}
                  defaultLimit={defaultLimit}
                />
              </Animated.View>
            )}
            contentContainerClassName="gap-2 px-5 pb-28 pt-2"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={theme.brand}
              />
            }
            ListEmptyComponent={
              <Text className="mt-16 text-center text-sm text-muted dark:text-night-muted">
                {items.length === 0
                  ? t("customers.emptyNone")
                  : t("customers.emptyFound")}
              </Text>
            }
          />
        )}

        <Pressable
          onPress={() => router.push("/customer-form")}
          className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-2xl bg-brand active:opacity-80 dark:bg-brand-night"
        >
          <MaterialIcons
            name="add"
            size={28}
            color={isDark ? "#1B1512" : "#fff"}
          />
        </Pressable>
      </SafeAreaView>
    </View>
  )
}
