import { ReactNode, useEffect, useState } from "react"
import { Alert, Pressable, View } from "react-native"
import { router, useLocalSearchParams } from "expo-router"
import * as Contacts from "expo-contacts/legacy"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Avatar from "@/components/Avatar"
import Screen from "@/components/Screen"
import Text from "@/components/AppText"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useLanguage } from "@/hooks/useLanguage"
import { pickCustomerPhoto, PhotoSource } from "@/service/image.service"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  addCustomerThunk,
  clearCustomerError,
  deleteCustomerThunk,
  updateCustomerThunk,
} from "@/store/customerSlice"
import { removeTransactionsOfCustomer } from "@/store/transactionSlice"
import { CustomerInput } from "@/types"
import type { TranslationKey } from "@/i18n"
import { formatMoney } from "@/utils/credit"

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View>
      <Text className="mb-1 ml-1 text-xs font-semibold text-muted dark:text-night-muted">
        {label}
      </Text>
      {children}
    </View>
  )
}

export default function CustomerForm() {
  const { t } = useLanguage()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const dispatch = useAppDispatch()
  const userId = useAppSelector((state) => state.auth.user?.uid)
  const customer = useAppSelector((state) =>
    state.customers.items.find((c) => c.id === id),
  )
  const { loading, error } = useAppSelector((state) => state.customers)
  const defaultLimit = useDefaultLimit()

  const isEdit = !!customer

  const [name, setName] = useState(customer?.name ?? "")
  const [nickname, setNickname] = useState(customer?.nickname ?? "")
  const [phone, setPhone] = useState(customer?.phone ?? "")
  const [address, setAddress] = useState(customer?.address ?? "")
  const [creditLimit, setCreditLimit] = useState(
    customer?.creditLimit?.toString() ?? "",
  )
  const [photo, setPhoto] = useState<string | null>(customer?.photo ?? null)
  const [formError, setFormError] = useState<TranslationKey | "">("")

  useEffect(() => {
    dispatch(clearCustomerError())
  }, [dispatch])

  const handlePhoto = async (source: PhotoSource) => {
    try {
      const picked = await pickCustomerPhoto(source)
      if (picked) setPhoto(picked)
    } catch {
      Alert.alert(t("form.permissionTitle"), t("form.cameraDeniedBody"))
    }
  }

  const handleImportContact = async () => {
    const { status } = await Contacts.requestPermissionsAsync()
    if (status !== "granted") {
      Alert.alert(t("form.permissionTitle"), t("form.contactsDeniedBody"))
      return
    }

    const contact = await Contacts.presentContactPickerAsync()
    if (!contact) return

    if (contact.name) setName(contact.name)

    const number = contact.phoneNumbers?.[0]?.number
    if (number) setPhone(number.replace(/[^0-9+]/g, ""))
  }

  const handleSave = async () => {
    const limit = creditLimit.trim()

    if (!name.trim()) return setFormError("form.errorName")
    if (!/^[0-9+ ]{9,15}$/.test(phone.trim()))
      return setFormError("form.errorPhone")
    if (limit && (isNaN(Number(limit)) || Number(limit) <= 0))
      return setFormError("form.errorLimit")
    setFormError("")

    const input: CustomerInput = {
      name: name.trim(),
      nickname: nickname.trim(),
      phone: phone.trim(),
      address: address.trim(),
      photo,
      creditLimit: limit ? Number(limit) : null,
    }

    let ok = false
    if (isEdit && customer) {
      const result = await dispatch(
        updateCustomerThunk({ id: customer.id, input }),
      )
      ok = updateCustomerThunk.fulfilled.match(result)
    } else if (userId) {
      const result = await dispatch(addCustomerThunk({ userId, input }))
      ok = addCustomerThunk.fulfilled.match(result)
    }

    if (ok) router.back()
  }

  const handleDelete = () => {
    if (!customer || !userId) return
    Alert.alert(
      t("form.deleteTitle"),
      t("form.deleteBody", { name: customer.name }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            const result = await dispatch(
              deleteCustomerThunk({ id: customer.id, userId }),
            )
            if (deleteCustomerThunk.fulfilled.match(result)) {
              dispatch(removeTransactionsOfCustomer(customer.id))
              router.dismissAll()
            }
          },
        },
      ],
    )
  }

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <Screen back>
      <Text className="mt-6 text-3xl font-extrabold text-ink dark:text-night-ink">
        {isEdit ? t("form.editTitle") : t("form.newTitle")}
      </Text>

      <View className="mt-6 items-center gap-3">
        <Avatar name={name || "?"} photo={photo} size={88} />
        <View className="flex-row gap-3">
          <Pressable
            onPress={() => handlePhoto("camera")}
            className="rounded-xl bg-sand px-4 py-2 dark:bg-night-surface"
          >
            <Text className="text-xs font-semibold text-ink dark:text-night-ink">
              {t("form.camera")}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handlePhoto("gallery")}
            className="rounded-xl bg-sand px-4 py-2 dark:bg-night-surface"
          >
            <Text className="text-xs font-semibold text-ink dark:text-night-ink">
              {t("form.gallery")}
            </Text>
          </Pressable>
          {photo ? (
            <Pressable
              onPress={() => setPhoto(null)}
              className="rounded-xl bg-danger/15 px-4 py-2 dark:bg-danger-night/15"
            >
              <Text className="text-xs font-semibold text-danger dark:text-danger-night">
                {t("form.remove")}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {!isEdit ? (
        <View className="mt-5">
          <AppButton
            title={t("form.importContacts")}
            variant="outline"
            onPress={handleImportContact}
          />
        </View>
      ) : null}

      <View className="mt-6 gap-4">
        <Field label={t("form.fullName")}>
          <AppInput
            placeholder={t("form.namePlaceholder")}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </Field>
        <Field label={t("form.nickname")}>
          <AppInput
            placeholder={t("form.nicknamePlaceholder")}
            value={nickname}
            onChangeText={setNickname}
            autoCapitalize="words"
          />
        </Field>
        <Field label={t("form.phone")}>
          <AppInput
            placeholder={t("form.phonePlaceholder")}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </Field>
        <Field label={t("form.address")}>
          <AppInput
            placeholder={t("form.addressPlaceholder")}
            value={address}
            onChangeText={setAddress}
          />
        </Field>
        <Field
          label={t("form.limitLabel", { limit: formatMoney(defaultLimit) })}
        >
          <AppInput
            placeholder={t("form.limitPlaceholder")}
            value={creditLimit}
            onChangeText={setCreditLimit}
            keyboardType="numeric"
          />
        </Field>
      </View>

      {messageKey ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-6 gap-3">
        <AppButton
          title={isEdit ? t("form.saveChanges") : t("form.saveCustomer")}
          onPress={handleSave}
          loading={loading}
        />
        {isEdit ? (
          <AppButton
            title={t("form.deleteCustomer")}
            variant="outline"
            onPress={handleDelete}
          />
        ) : null}
      </View>
    </Screen>
  )
}
