import { ReactNode, useEffect, useState } from "react"
import { Alert, View, Pressable } from "react-native"
import Text from "@/components/AppText"
import { router, useLocalSearchParams } from "expo-router"
import Screen from "@/components/Screen"
import AppInput from "@/components/AppInput"
import AppButton from "@/components/AppButton"
import { useDefaultLimit } from "@/hooks/useDefaultLimit"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import {
  addCustomerThunk,
  clearCustomerError,
  deleteCustomerThunk,
  updateCustomerThunk,
} from "@/store/customerSlice"
import { CustomerInput } from "@/types"
import { formatMoney } from "@/utils/credit"
import { removeTransactionsOfCustomer } from "@/store/transactionSlice"
import Avatar from "@/components/Avatar"
import { pickCustomerPhoto, PhotoSource } from "@/service/image.service"
import * as Contacts from "expo-contacts/legacy"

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
  const [formError, setFormError] = useState("")

  useEffect(() => {
    dispatch(clearCustomerError())
  }, [dispatch])

  const handlePhoto = async (source: PhotoSource) => {
    try {
      const picked = await pickCustomerPhoto(source)
      if (picked) setPhoto(picked)
    } catch {
      Alert.alert(
        "Permission needed",
        "Please allow camera access in your phone settings to take a photo.",
      )
    }
  }

  const handleImportContact = async () => {
    const { status } = await Contacts.requestPermissionsAsync()
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Please allow contacts access to import a customer.",
      )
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

    if (!name.trim()) return setFormError("Customer name is required.")
    if (!/^[0-9+ ]{9,15}$/.test(phone.trim()))
      return setFormError("Enter a valid phone number.")
    if (limit && (isNaN(Number(limit)) || Number(limit) <= 0)) {
      return setFormError("Credit limit must be a positive number.")
    }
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
      "Delete customer?",
      `${customer.name} and all their entries will be removed permanently.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const result = await dispatch(
              deleteCustomerThunk({ id: customer.id, userId }),
            )
            if (deleteCustomerThunk.fulfilled.match(result)) {
              dispatch(removeTransactionsOfCustomer(customer.id))
              router.dismissTo("/customers")
            }
          },
        },
      ],
    )
  }

  const message = formError || error

  return (
    <Screen back>
      <Text className="mt-6 text-3xl font-extrabold text-ink dark:text-night-ink">
        {isEdit ? "Edit customer" : "New customer"}
      </Text>

      <View className="mt-6 items-center gap-3">
        <Avatar name={name || "?"} photo={photo} size={88} />
        <View className="flex-row gap-3">
          <Pressable
            onPress={() => handlePhoto("camera")}
            className="rounded-xl bg-sand px-4 py-2 dark:bg-night-surface"
          >
            <Text className="text-xs font-semibold text-ink dark:text-night-ink">
              Camera
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handlePhoto("gallery")}
            className="rounded-xl bg-sand px-4 py-2 dark:bg-night-surface"
          >
            <Text className="text-xs font-semibold text-ink dark:text-night-ink">
              Gallery
            </Text>
          </Pressable>
          {photo ? (
            <Pressable
              onPress={() => setPhoto(null)}
              className="rounded-xl bg-danger/15 px-4 py-2 dark:bg-danger-night/15"
            >
              <Text className="text-xs font-semibold text-danger dark:text-danger-night">
                Remove
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {!isEdit ? (
        <View className="mt-5">
          <AppButton
            title="Import from contacts"
            variant="outline"
            onPress={handleImportContact}
          />
        </View>
      ) : null}

      <View className="mt-6 gap-4">
        <Field label="Full name *">
          <AppInput
            placeholder="e.g. Nimal Perera"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </Field>
        <Field label="Nickname (optional)">
          <AppInput
            placeholder="e.g. Upper-house Nimal"
            value={nickname}
            onChangeText={setNickname}
            autoCapitalize="words"
          />
        </Field>
        <Field label="Phone number *">
          <AppInput
            placeholder="07X XXX XXXX"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </Field>
        <Field label="Address (optional)">
          <AppInput
            placeholder="Address"
            value={address}
            onChangeText={setAddress}
          />
        </Field>
        <Field
          label={`Credit limit (empty = default ${formatMoney(defaultLimit)})`}
        >
          <AppInput
            placeholder="e.g. 10000"
            value={creditLimit}
            onChangeText={setCreditLimit}
            keyboardType="numeric"
          />
        </Field>
      </View>

      {message ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {message}
        </Text>
      ) : null}

      <View className="mt-6 gap-3">
        <AppButton
          title={isEdit ? "Save changes" : "Save customer"}
          onPress={handleSave}
          loading={loading}
        />
        {isEdit ? (
          <AppButton
            title="Delete customer"
            variant="outline"
            onPress={handleDelete}
          />
        ) : null}
      </View>
    </Screen>
  )
}
