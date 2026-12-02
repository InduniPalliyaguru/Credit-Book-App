import { useAppSelector } from "@/store/hooks"

export const useDefaultLimit = () =>
  useAppSelector((state) => state.settings.defaultCreditLimit)
