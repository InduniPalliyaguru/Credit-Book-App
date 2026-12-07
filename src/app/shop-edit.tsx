import { ReactNode, useEffect, useState } from "react"
import { Alert, Platform, Pressable, ToastAndroid, View } from "react-native"
import { router } from "expo-router"
import AppButton from "@/components/AppButton"
import AppInput from "@/components/AppInput"
import Avatar from "@/components/Avatar"
import Screen from "@/components/Screen"
import Text from "@/components/AppText"
import { useLanguage } from "@/hooks/useLanguage"
import { pickCustomerPhoto, PhotoSource } from "@/service/image.service"
import { useAppDispatch, useAppSelector } from "@/store/hooks"
import { clearShopError, saveShopThunk } from "@/store/shopSlice"
import type { TranslationKey } from "@/i18n"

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

export default function ShopEdit() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const shop = useAppSelector((state) => state.shop.data)
  const { loading, error } = useAppSelector((state) => state.shop)

  const [name, setName] = useState(shop?.name ?? user?.displayName ?? "")
  const [phone, setPhone] = useState(shop?.phone ?? "")
  const [address, setAddress] = useState(shop?.address ?? "")
  const [photo, setPhoto] = useState<string | null>(shop?.photo ?? null)
  const [formError, setFormError] = useState<TranslationKey | "">("")

  useEffect(() => {
    dispatch(clearShopError())
  }, [dispatch])

  const handlePhoto = async (source: PhotoSource) => {
    try {
      const picked = await pickCustomerPhoto(source)
      if (picked) setPhoto(picked)
    } catch {
      Alert.alert(t("form.permissionTitle"), t("form.cameraDeniedBody"))
    }
  }

  const handleSave = async () => {
    if (!name.trim()) return setFormError("shop.errorName")
    if (phone.trim() && !/^[0-9+ ]{9,15}$/.test(phone.trim()))
      return setFormError("shop.errorPhone")
    setFormError("")
    if (!user) return

    const result = await dispatch(
      saveShopThunk({
        uid: user.uid,
        input: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          photo,
        },
      }),
    )

    if (saveShopThunk.fulfilled.match(result)) {
      router.back()
      if (Platform.OS === "android")
        ToastAndroid.show(t("shop.saved"), ToastAndroid.SHORT)
    }
  }

  const messageKey = formError || (error as TranslationKey | null)

  return (
    <Screen back>
      <Text className="mt-6 text-3xl font-extrabold text-ink dark:text-night-ink">
        {t("shop.title")}
      </Text>

      <View className="mt-6 items-center gap-3">
        <Avatar name={name || "?"} photo={photo} size={96} />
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

      <View className="mt-6 gap-4">
        <Field label={t("shop.name")}>
          <AppInput
            placeholder={t("shop.namePlaceholder")}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        </Field>
        <Field label={t("shop.phone")}>
          <AppInput
            placeholder={t("form.phonePlaceholder")}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </Field>
        <Field label={t("shop.address")}>
          <AppInput
            placeholder={t("shop.addressPlaceholder")}
            value={address}
            onChangeText={setAddress}
          />
        </Field>
      </View>

      {messageKey ? (
        <Text className="mt-4 text-sm text-danger dark:text-danger-night">
          {t(messageKey)}
        </Text>
      ) : null}

      <View className="mt-6">
        <AppButton
          title={t("shop.save")}
          onPress={handleSave}
          loading={loading}
        />
      </View>
    </Screen>
  )
}
