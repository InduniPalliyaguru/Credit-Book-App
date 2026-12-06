import { useMemo, useState } from "react"
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  ToastAndroid,
  View,
} from "react-native"
import Text from "@/components/AppText"
import { router, useLocalSearchParams } from "expo-router"
import Avatar from "@/components/Avatar"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Screen from "@/components/Screen"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  addTransactionThunk,
  clearTransactionError,
} from "@/store/transactionSlice"
import { formatMoney, getLimit } from "@/utils/credit"
import { useEffect } from "react"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import {
  requestNotificationPermission,
  scheduleCollectionReminder,
} from "@/service/notification.service"

const QUICK_AMOUNTS = [500, 1000, 2000, 5000]

const REMINDERS = [
  { label: "No reminder", minutes: 0 },
  { label: "1 min (test)", minutes: 1 },
  { label: "3 days", minutes: 3 * 24 * 60 },
  { label: "1 week", minutes: 7 * 24 * 60 },
  { label: "2 weeks", minutes: 14 * 24 * 60 },
]

export default function AddEntry() {
  const params = useLocalSearchParams<{ customerId?: string; type?: string }>()
  const dispatch = useAppDispatch()
  const userId = useAppSelector((state) => state.auth.user?.uid)
  const customers = useAppSelector((state) => state.customers.items)
  const { loading, error } = useAppSelector((state) => state.transactions)
  const defaultLimit = useDefaultLimit()
  const remindersEnabled = useAppSelector(
    (state) => state.settings.remindersEnabled,
  )
  const [remindMinutes, setRemindMinutes] = useState(0)

  const [type, setType] = useState<"credit" | "payment">(
    params.type === "payment" ? "payment" : "credit",
  )
  const [selectedId, setSelectedId] = useState(params.customerId ?? "")
  const [search, setSearch] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [formError, setFormError] = useState("")

  useEffect(() => {
    dispatch(clearTransactionError())
  }, [dispatch])

  const choices = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...customers]
      .sort((a, b) => (b.lastTransactionAt ?? 0) - (a.lastTransactionAt ?? 0))
      .filter((c) =>
        `${c.name} ${c.nickname ?? ""} ${c.phone}`.toLowerCase().includes(q),
      )
      .slice(0, 12)
  }, [customers, search])

  const customer = customers.find((c) => c.id === selectedId)
  const amountNumber = Number(amount)
  const validAmount =
    amount.trim() !== "" && Number.isFinite(amountNumber) && amountNumber > 0
  const newBalance = customer
    ? customer.balance + (type === "credit" ? amountNumber : -amountNumber)
    : 0
  const limit = customer ? getLimit(customer, defaultLimit) : 0
  const exceeds =
    !!customer && validAmount && type === "credit" && newBalance > limit
  const overpaid =
    !!customer && validAmount && type === "payment" && newBalance < 0

  const setupReminder = async () => {
    if (!customer) return
    try {
      const allowed = await requestNotificationPermission()
      if (!allowed) {
        Alert.alert(
          "Notifications are off",
          "Allow notifications for this app in your phone settings to get payment reminders.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open settings", onPress: () => Linking.openSettings() },
          ],
        )
        return
      }
      await scheduleCollectionReminder({
        customerId: customer.id,
        customerName: customer.name,
        balance: newBalance,
        minutes: remindMinutes,
      })
      ToastAndroid.show("Reminder set ✓", ToastAndroid.SHORT)
    } catch (error) {
      Alert.alert("Reminder could not be set", String(error))
    }
  }

  const save = async () => {
    if (!customer || !userId) return
    const result = await dispatch(
      addTransactionThunk({
        userId,
        input: {
          customerId: customer.id,
          type,
          amount: amountNumber,
          note: note.trim(),
        },
      }),
    )

    if (addTransactionThunk.fulfilled.match(result)) {
      if (type === "credit" && remindMinutes > 0 && remindersEnabled) {
        await setupReminder()
      }
      router.back()
    }
  }

  const handleSave = () => {
    if (!customer) return setFormError("Please select a customer.")
    if (!validAmount) return setFormError("Enter a valid amount.")
    setFormError("")

    if (exceeds) {
      Alert.alert(
        "Over credit limit",
        `${customer.name}’s balance will be ${formatMoney(newBalance)}, over the ${formatMoney(limit)} limit. Continue?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Continue", onPress: save },
        ],
      )
    } else {
      save()
    }
  }

  const message = formError || error

  return (
    <Screen back>
      <Text className="mt-6 text-3xl font-extrabold text-ink dark:text-night-ink">
        New entry
      </Text>

      <View className="mt-5 flex-row rounded-2xl bg-sand p-1 dark:bg-night-surface">
        {(["credit", "payment"] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setType(t)}
            className={`flex-1 items-center rounded-xl py-3 ${
              type === t ? "bg-brand dark:bg-brand-night" : ""
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                type === t
                  ? "text-white dark:text-night"
                  : "text-muted dark:text-night-muted"
              }`}
            >
              {t === "credit" ? "Credit given" : "Payment received"}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mb-2 mt-6 text-base font-bold text-ink dark:text-night-ink">
        Customer
      </Text>
      <AppInput
        placeholder="Search name, nickname or phone"
        value={search}
        onChangeText={setSearch}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-3"
      >
        <View className="flex-row gap-2">
          {choices.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setSelectedId(c.id)}
              className={`flex-row items-center gap-2 rounded-xl px-3 py-2 ${
                selectedId === c.id
                  ? "bg-brand dark:bg-brand-night"
                  : "bg-sand dark:bg-night-surface"
              }`}
            >
              <Avatar name={c.name} size={24} photo={c.photo} />
              <Text
                className={`text-xs font-semibold ${
                  selectedId === c.id
                    ? "text-white dark:text-night"
                    : "text-ink dark:text-night-ink"
                }`}
              >
                {c.name.split(" ")[0]}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {customer ? (
        <Text className="mt-3 text-xs text-muted dark:text-night-muted">
          {customer.name} · balance {formatMoney(customer.balance)} · limit{" "}
          {formatMoney(limit)}
        </Text>
      ) : null}

      <Text className="mb-2 mt-6 text-base font-bold text-ink dark:text-night-ink">
        Amount (Rs.)
      </Text>
      <AppInput
        placeholder="0"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />
      <View className="mt-3 flex-row flex-wrap gap-2">
        {QUICK_AMOUNTS.map((a) => (
          <Pressable
            key={a}
            onPress={() => setAmount(String(a))}
            className="rounded-xl bg-sand px-3 py-2 dark:bg-night-surface"
          >
            <Text className="text-xs font-semibold text-ink dark:text-night-ink">
              {formatMoney(a)}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="mt-4">
        <AppInput
          placeholder="Note (sugar, flour…)"
          value={note}
          onChangeText={setNote}
        />
      </View>

      {type === "credit" && remindersEnabled ? (
        <View className="mt-5">
          <Text className="mb-2 text-base font-bold text-ink dark:text-night-ink">
            Remind me
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {REMINDERS.map((r) => (
              <Pressable
                key={r.minutes}
                onPress={() => setRemindMinutes(r.minutes)}
                className={`rounded-xl px-3 py-2 ${
                  remindMinutes === r.minutes
                    ? "bg-brand dark:bg-brand-night"
                    : "bg-sand dark:bg-night-surface"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    remindMinutes === r.minutes
                      ? "text-white dark:text-night"
                      : "text-ink dark:text-night-ink"
                  }`}
                >
                  {r.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {exceeds && customer ? (
        <View className="mt-4 rounded-2xl bg-warn/15 p-4 dark:bg-warn-night/15">
          <Text className="text-sm leading-6 text-warn dark:text-warn-night">
            <Text className="font-bold">Heads up! </Text>
            {customer.name.split(" ")[0]}’s balance will be{" "}
            {formatMoney(newBalance)}, over the {formatMoney(limit)} limit. You
            can still continue.
          </Text>
        </View>
      ) : customer && validAmount ? (
        <Text className="mt-4 text-sm text-muted dark:text-night-muted">
          New balance:{" "}
          <Text className="font-bold text-ink dark:text-night-ink">
            {formatMoney(newBalance)}
          </Text>
          {overpaid ? "  (payment is more than the balance)" : ""}
        </Text>
      ) : null}

      {message ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {message}
        </Text>
      ) : null}

      <View className="mt-6">
        <AppButton title="Save entry" onPress={handleSave} loading={loading} />
      </View>
    </Screen>
  )
}
