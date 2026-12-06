import AppInput from "@/components/AppInput"
import Text from "@/components/AppText"
import CustomerRow from "@/components/CustomerRow"
import { colors } from "@/constants/colors"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { fetchCustomers } from "@/store/customerSlice"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { CreditStatus, getStatus } from "@/utils/credit"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { router, useLocalSearchParams } from "expo-router"
import { useColorScheme } from "nativewind"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  View,
} from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"

const FILTERS: { key: "all" | CreditStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "over", label: "Over limit" },
  { key: "near", label: "Near limit" },
  { key: "good", label: "Good" },
]

export default function Customers() {
  const dispatch = useAppDispatch()
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]
  const user = useAppSelector((state) => state.auth.user)
  const { items, loading, error } = useAppSelector((state) => state.customers)
  const defaultLimit = useDefaultLimit()

  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | CreditStatus>("all")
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
            Customers{" "}
            <Text className="text-base font-normal text-muted dark:text-night-muted">
              · {items.length}
            </Text>
          </Text>

          <View className="my-3">
            <AppInput
              placeholder="Search name, nickname or phone"
              value={query}
              onChangeText={setQuery}
            />
          </View>

          <View className="flex-row gap-2">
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
                  {f.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? (
            <Text className="mt-3 text-sm text-danger dark:text-danger-night">
              {error}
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
                  ? "No customers yet. Tap + to add your first customer."
                  : "No customers found."}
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
            color={colorScheme === "dark" ? "#1B1512" : "#fff"}
          />
        </Pressable>
      </SafeAreaView>
    </View>
  )
}
