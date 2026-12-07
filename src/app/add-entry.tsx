import { useEffect, useMemo, useState } from "react"
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  ToastAndroid,
  View,
} from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Avatar from "@/components/Avatar"
import Screen from "@/components/Screen"
import Text from "@/components/AppText"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useLanguage } from "@/hooks/useLanguage"
import {
  requestNotificationPermission,
  scheduleCollectionReminder,
} from "@/service/notification.service"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  addTransactionThunk,
  clearTransactionError,
} from "@/store/transactionSlice"
import type { TranslationKey } from "@/i18n"
import { formatMoney, getLimit } from "@/utils/credit"

const QUICK_AMOUNTS = [500, 1000, 2000, 5000]

const REMINDERS: { labelKey: TranslationKey; minutes: number }[] = [
  { labelKey: "entry.noReminder", minutes: 0 },
  { labelKey: "entry.test1min", minutes: 1 },
  { labelKey: "entry.days3", minutes: 3 * 24 * 60 },
  { labelKey: "entry.week1", minutes: 7 * 24 * 60 },
  { labelKey: "entry.weeks2", minutes: 14 * 24 * 60 },
]

export default function AddEntry() {
  const { t } = useLanguage()
  const params = useLocalSearchParams<{ customerId?: string; type?: string }>()
  const dispatch = useAppDispatch()
  const userId = useAppSelector((state) => state.auth.user?.uid)
  const customers = useAppSelector((state) => state.customers.items)
  const { loading, error } = useAppSelector((state) => state.transactions)
  const defaultLimit = useDefaultLimit()
  const remindersEnabled = useAppSelector(
    (state) => state.settings.remindersEnabled,
  )

  const [type, setType] = useState<"credit" | "payment">(
    params.type === "payment" ? "payment" : "credit",
  )
  const [selectedId, setSelectedId] = useState(params.customerId ?? "")
  const [search, setSearch] = useState("")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [remindMinutes, setRemindMinutes] = useState(0)
  const [formError, setFormError] = useState<TranslationKey | "">("")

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

  const setupReminder = async (
    customerId: string,
    name: string,
    balance: number,
    minutes: number,
  ) => {
    try {
      const allowed = await requestNotificationPermission()
      if (!allowed) {
        Alert.alert(t("profile.notifOffTitle"), t("profile.notifOffBody"), [
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("common.openSettings"),
            onPress: () => Linking.openSettings(),
          },
        ])
        return
      }
      await scheduleCollectionReminder({
        customerId,
        title: t("notif.title"),
        body: t("notif.body", { name, amount: formatMoney(balance) }),
        minutes,
      })
      if (Platform.OS === "android")
        ToastAndroid.show(t("notif.set"), ToastAndroid.SHORT)
    } catch (e) {
      Alert.alert(t("notif.failed"), String(e))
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
      const wantsReminder =
        type === "credit" && remindMinutes > 0 && remindersEnabled
      router.back()
      if (wantsReminder) {
        void setupReminder(
          customer.id,
          customer.name,
          newBalance,
          remindMinutes,
        )
      }
    }
  }

  const handleSave = () => {
    if (!customer) return setFormError("entry.errorCustomer")
    if (!validAmount) return setFormError("entry.errorAmount")
    setFormError("")

    if (exceeds) {
      Alert.alert(
        t("entry.overLimitTitle"),
        t("entry.overLimitBody", {
          name: customer.name,
          balance: formatMoney(newBalance),
          limit: formatMoney(limit),
        }),
        [
          { text: t("common.cancel"), style: "cancel" },
          { text: t("common.continue"), onPress: save },
        ],
      )
    } else {
      save()
    }
  }

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <Screen back>
      <Text className="mt-6 text-3xl font-extrabold text-ink dark:text-night-ink">
        {t("entry.title")}
      </Text>

      <View className="mt-5 flex-row rounded-2xl bg-sand p-1 dark:bg-night-surface">
        {(["credit", "payment"] as const).map((kind) => (
          <Pressable
            key={kind}
            onPress={() => setType(kind)}
            className={`flex-1 items-center rounded-xl py-3 ${
              type === kind ? "bg-brand dark:bg-brand-night" : ""
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                type === kind
                  ? "text-white dark:text-night"
                  : "text-muted dark:text-night-muted"
              }`}
            >
              {kind === "credit"
                ? t("entry.creditGiven")
                : t("entry.paymentReceived")}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mb-2 mt-6 text-base font-bold text-ink dark:text-night-ink">
        {t("entry.customer")}
      </Text>
      <AppInput
        placeholder={t("customers.search")}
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
          {t("entry.summary", {
            name: customer.name,
            balance: formatMoney(customer.balance),
            limit: formatMoney(limit),
          })}
        </Text>
      ) : null}

      <Text className="mb-2 mt-6 text-base font-bold text-ink dark:text-night-ink">
        {t("entry.amount")}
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
          placeholder={t("entry.notePlaceholder")}
          value={note}
          onChangeText={setNote}
        />
      </View>

      {type === "credit" && remindersEnabled ? (
        <View className="mt-5">
          <Text className="mb-2 text-base font-bold text-ink dark:text-night-ink">
            {t("entry.remindMe")}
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
                  {t(r.labelKey)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {exceeds && customer ? (
        <View className="mt-4 rounded-2xl bg-warn/15 p-4 dark:bg-warn-night/15">
          <Text className="text-sm text-warn dark:text-warn-night">
            <Text className="font-bold">{t("entry.warningTitle")} </Text>
            {t("entry.warningBody", {
              name: customer.name.split(" ")[0],
              balance: formatMoney(newBalance),
              limit: formatMoney(limit),
            })}
          </Text>
        </View>
      ) : customer && validAmount ? (
        <Text className="mt-4 text-sm text-muted dark:text-night-muted">
          {t("entry.newBalance")}{" "}
          <Text className="font-bold text-ink dark:text-night-ink">
            {formatMoney(newBalance)}
          </Text>
          {overpaid ? `  ${t("entry.overpaid")}` : ""}
        </Text>
      ) : null}

      {messageKey ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-6">
        <AppButton
          title={t("entry.save")}
          onPress={handleSave}
          loading={loading}
        />
      </View>
    </Screen>
  )
}
