import { useCallback, useMemo } from "react"
import { Alert, FlatList, Linking, Pressable, View } from "react-native"
import Text from "@/components/AppText"
import { router, useLocalSearchParams } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useColorScheme } from "nativewind"
import Avatar from "@/components/Avatar"
import AppButton from "@/components/AppButton"
import StatusBadge from "@/components/StatusBadge"
import TransactionRow from "@/components/TransactionRow"
import { colors } from "@/constants/colors"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { deleteTransactionThunk } from "@/store/transactionSlice"
import { Transaction } from "@/types"
import {
  buildReminderMessage,
  formatMoney,
  getLimit,
  getStatus,
} from "@/utils/credit"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import * as SMS from "expo-sms"

export default function CustomerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()
  const { colorScheme } = useColorScheme()
  const theme = colors[colorScheme === "dark" ? "dark" : "light"]
  const defaultLimit = useDefaultLimit()
  const shopName = useAppSelector((state) => state.auth.user?.displayName)
  const smsLanguage = useAppSelector((state) => state.settings.smsLanguage)

  const customer = useAppSelector((state) =>
    state.customers.items.find((c) => c.id === id),
  )
  const allTransactions = useAppSelector((state) => state.transactions.items)
  const history = useMemo(
    () => allTransactions.filter((t) => t.customerId === id),
    [allTransactions, id],
  )

  const handleDeleteEntry = useCallback(
    (t: Transaction) => {
      Alert.alert(
        "Delete entry?",
        `${formatMoney(t.amount)} ${t.type} will be removed and the balance adjusted.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => dispatch(deleteTransactionThunk(t)),
          },
        ],
      )
    },
    [dispatch],
  )

  if (!customer) return null

  const sendReminder = async () => {
    if (customer.balance <= 0) {
      Alert.alert(
        "Nothing to remind",
        `${customer.name} has no outstanding balance.`,
      )
      return
    }
    if (!(await SMS.isAvailableAsync())) {
      Alert.alert("SMS not available", "This device can’t send SMS messages.")
      return
    }
    await SMS.sendSMSAsync(
      [customer.phone],
      buildReminderMessage(
        customer.name,
        shopName ?? "our shop",
        customer.balance,
        smsLanguage,
      ),
    )
  }

  const status = getStatus(customer, defaultLimit)
  const limit = getLimit(customer, defaultLimit)
  const percent = Math.round((customer.balance / limit) * 100)
  const barColor =
    status === "over"
      ? theme.danger
      : status === "near"
        ? theme.warn
        : theme.success

  const openAddEntry = (type: "credit" | "payment") =>
    router.push({
      pathname: "/customers/add-entry",
      params: { customerId: customer.id, type },
    })

  const header = (
    <View>
      <View
        style={{ paddingTop: insets.top + 12 }}
        className="rounded-b-[32px] bg-night-header px-5 pb-20"
      >
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-xl bg-white/15"
          >
            <MaterialIcons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/customers/form",
                params: { id: customer.id },
              })
            }
            hitSlop={10}
            className="h-10 w-10 items-center justify-center rounded-xl bg-white/15"
          >
            <MaterialIcons name="edit" size={20} color="#fff" />
          </Pressable>
        </View>

        <View className="mt-4 flex-row items-center gap-4">
          <Avatar name={customer.name} size={64} photo={customer.photo} />
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-xl font-extrabold text-white"
            >
              {customer.name}
            </Text>
            <Text numberOfLines={1} className="mt-1 text-xs text-night-muted">
              {customer.nickname ? `${customer.nickname} · ` : ""}
              {customer.phone}
            </Text>
          </View>
        </View>
      </View>

      <View className="-mt-12 mx-5 rounded-3xl bg-white p-5 dark:bg-night-card">
        <Text className="text-xs text-muted dark:text-night-muted">
          Current balance
        </Text>
        <View className="mb-3 mt-1 flex-row items-center justify-between">
          <Text className="text-3xl font-extrabold text-ink dark:text-night-ink">
            {formatMoney(customer.balance)}
          </Text>
          <StatusBadge status={status} />
        </View>
        <View className="h-2 overflow-hidden rounded-full bg-sand dark:bg-night-surface">
          <View
            style={{
              width: `${Math.min(Math.max(percent, 0), 100)}%`,
              backgroundColor: barColor,
            }}
            className="h-2 rounded-full"
          />
        </View>
        <Text className="mt-2 text-xs text-muted dark:text-night-muted">
          Limit {formatMoney(limit)} · {percent}% used
        </Text>
      </View>

      <View className="mx-5 mt-4 flex-row gap-3">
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
        <Pressable
          onPress={() => Linking.openURL(`tel:${customer.phone}`)}
          className="h-[54px] w-[54px] items-center justify-center rounded-2xl bg-sand dark:bg-night-surface"
        >
          <MaterialIcons name="phone" size={22} color={theme.success} />
        </Pressable>
        <Pressable
          onPress={sendReminder}
          className="h-[54px] w-[54px] items-center justify-center rounded-2xl bg-sand dark:bg-night-surface"
        >
          <MaterialIcons name="sms" size={22} color={theme.brand} />
        </Pressable>
      </View>

      <Text className="mx-5 mb-2 mt-6 text-base font-bold text-ink dark:text-night-ink">
        History
      </Text>
    </View>
  )

  return (
    <View className="flex-1 bg-cream dark:bg-night">
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <View className="px-5">
            <TransactionRow
              transaction={item}
              title={
                item.note || (item.type === "credit" ? "Credit" : "Payment")
              }
              onDelete={handleDeleteEntry}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View className="h-2" />}
        ListEmptyComponent={
          <Text className="mt-8 text-center text-sm text-muted dark:text-night-muted">
            No entries yet. Tap “+ Credit” to add one.
          </Text>
        }
        contentContainerClassName="pb-10"
      />
    </View>
  )
}
