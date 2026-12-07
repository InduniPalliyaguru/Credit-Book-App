import { useMemo } from "react"
import { useLanguage } from "@/hooks/useLanguage"
import { useAppSelector } from "@/store/hooks"

export const useShop = () => {
  const { t } = useLanguage()
  const shop = useAppSelector((state) => state.shop.data)
  const user = useAppSelector((state) => state.auth.user)

  return useMemo(
    () => ({
      name: shop?.name || user?.displayName || t("profile.yourShop"),
      phone: shop?.phone ?? "",
      address: shop?.address ?? "",
      photo: shop?.photo ?? null,
    }),
    [shop, user?.displayName, t],
  )
}
