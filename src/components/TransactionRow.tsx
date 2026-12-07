import { memo } from "react"
import { Pressable, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import Text from "@/components/AppText"
import { colors } from "@/constants/colors"
import { useLanguage } from "@/hooks/useLanguage"
import { useTheme } from "@/hooks/useTheme"
import { Transaction } from "@/types"
import { formatDateTime, formatMoney } from "@/utils/credit"

type Props = {
  transaction: Transaction
  title: string
  subtitle?: string
  onDelete?: (transaction: Transaction) => void
}

function TransactionRow({ transaction, title, subtitle, onDelete }: Props) {
  const { t } = useLanguage()
  const { isDark } = useTheme()
  const theme = colors[isDark ? "dark" : "light"]
  const isCredit = transaction.type === "credit"
  const tone = isCredit ? theme.danger : theme.success

  return (
    <View className="flex-row items-center gap-3 rounded-2xl bg-white p-3 dark:bg-night-card">
      <View
        style={{ backgroundColor: `${tone}22` }}
        className="h-10 w-10 items-center justify-center rounded-xl"
      >
        <MaterialIcons
          name={isCredit ? "arrow-upward" : "arrow-downward"}
          size={20}
          color={tone}
        />
      </View>

      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="text-sm font-bold text-ink dark:text-night-ink"
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          className="text-xs text-muted dark:text-night-muted"
        >
          {subtitle ? `${subtitle} · ` : ""}
          {formatDateTime(transaction.createdAt, t)}
        </Text>
      </View>

      <Text style={{ color: tone }} className="text-sm font-bold">
        {isCredit ? "+" : "−"} {formatMoney(transaction.amount)}
      </Text>

      {onDelete ? (
        <Pressable onPress={() => onDelete(transaction)} hitSlop={10}>
          <MaterialIcons name="delete-outline" size={22} color={theme.muted} />
        </Pressable>
      ) : null}
    </View>
  )
}

export default memo(TransactionRow)
