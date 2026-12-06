import { ActivityIndicator, Pressable } from "react-native"
import Text from "@/components/AppText"

type Props = {
  title: string
  onPress: () => void
  variant?: "primary" | "outline"
  loading?: boolean
}

export default function AppButton({
  title,
  onPress,
  variant = "primary",
  loading = false,
}: Props) {
  const isPrimary = variant === "primary"

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      className={`h-[54px] items-center justify-center rounded-2xl active:opacity-80 ${
        isPrimary
          ? "bg-brand dark:bg-brand-night"
          : "border-[1.5px] border-brand dark:border-brand-night"
      }`}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? "#fff" : "#A85F32"} />
      ) : (
        <Text
          className={`text-base font-bold ${
            isPrimary
              ? "text-white dark:text-night"
              : "text-brand dark:text-brand-night"
          }`}
        >
          {title}
        </Text>
      )}
    </Pressable>
  )
}
