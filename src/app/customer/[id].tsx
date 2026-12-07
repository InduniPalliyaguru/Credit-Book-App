import { useCallback, useMemo } from "react"
import { Alert, FlatList, Linking, Pressable, View } from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import * as SMS from "expo-sms"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import AppButton from "@/components/AppButton"
import Avatar from "@/components/Avatar"
import StatusBadge from "@/components/StatusBadge"
import Text from "@/components/AppText"
import TransactionRow from "@/components/TransactionRow"
import { colors } from "@/constants/colors"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useLanguage } from "@/hooks/useLanguage"
import { useTheme } from "@/hooks/useTheme"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { deleteTransactionThunk } from "@/store/transactionSlice"
import { Transaction } from "@/types"
import {
  buildReminderMessage,
  formatMoney,
  getLimit,
  getStatus,
} from "@/utils/credit"

export default function CustomerDetail() {
  const { t } = useLanguage()
  const { id } = useLocalSearchParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()
  const { isDark } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]
  const defaultLimit = useDefaultLimit()
  const shopName = useAppSelector((state) => state.auth.user?.displayName)
  const smsLanguage = useAppSelector((state) => state.settings.smsLanguage)

  const customer = useAppSelector((state) =>
    state.customers.items.find((c) => c.id === id),
  )
  const allTransactions = useAppSelector((state) => state.transactions.items)
  const history = useMemo(
    () => allTransactions.filter((tx) => tx.customerId === id),
    [allTransactions, id],
  )

  const handleDeleteEntry = useCallback(
    (tx: Transaction) => {
      Alert.alert(
        t("detail.deleteEntryTitle"),
        t(
          tx.type === "credit"
            ? "detail.deleteEntryCredit"
            : "detail.deleteEntryPayment",
          {
            amount: formatMoney(tx.amount),
          },
        ),
        [
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("common.delete"),
            style: "destructive",
            onPress: () => dispatch(deleteTransactionThunk(tx)),
          },
        ],
      )
    },
    [dispatch, t],
  )

  if (!customer) return null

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
      pathname: "/add-entry",
      params: { customerId: customer.id, type },
    })

  const sendReminder = async () => {
    if (customer.balance <= 0) {
      Alert.alert(
        t("detail.noBalanceTitle"),
        t("detail.noBalanceBody", { name: customer.name }),
      )
      return
    }
    if (!(await SMS.isAvailableAsync())) {
      Alert.alert(
        t("detail.smsUnavailableTitle"),
        t("detail.smsUnavailableBody"),
      )
      return
    }
    await SMS.sendSMSAsync(
      [customer.phone],
      buildReminderMessage(
        customer.name,
        shopName ?? "",
        customer.balance,
        smsLanguage,
      ),
    )
  }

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
                pathname: "/customer-form",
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
          {t("detail.balance")}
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
          {t("detail.limitUsed", { limit: formatMoney(limit), percent })}
        </Text>
      </View>

      <View className="mx-5 mt-4 flex-row gap-3">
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
        {t("detail.history")}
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
                item.note ||
                t(item.type === "credit" ? "type.credit" : "type.payment")
              }
              onDelete={handleDeleteEntry}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View className="h-2" />}
        ListEmptyComponent={
          <Text className="mt-8 text-center text-sm text-muted dark:text-night-muted">
            {t("detail.empty")}
          </Text>
        }
        contentContainerClassName="pb-10"
      />
    </View>
  )
}
