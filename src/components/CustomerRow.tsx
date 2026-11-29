import { memo } from "react"
import { Pressable, Text, View } from "react-native"
import Avatar from "@/components/Avatar"
import { Customer } from "@/types"
import { formatMoney, getStatus, STATUS_LABEL } from "@/utils/credit"

const TONE = {
  over: {
    box: "bg-danger/15 dark:bg-danger-night/15",
    text: "text-danger dark:text-danger-night",
  },
  near: {
    box: "bg-warn/15 dark:bg-warn-night/15",
    text: "text-warn dark:text-warn-night",
  },
  good: {
    box: "bg-success/15 dark:bg-success-night/15",
    text: "text-success dark:text-success-night",
  },
}

type Props = {
  customer: Customer
  onPress: (id: string) => void
}

function CustomerRow({ customer, onPress }: Props) {
  const status = getStatus(customer)

  return (
    <Pressable
      onPress={() => onPress(customer.id)}
      className="flex-row items-center gap-3 rounded-2xl bg-white p-3 active:opacity-80 dark:bg-night-card"
    >
      <Avatar name={customer.name} />

      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="text-sm font-bold text-ink dark:text-night-ink"
        >
          {customer.name}
        </Text>
        <Text
          numberOfLines={1}
          className="text-xs text-muted dark:text-night-muted"
        >
          {customer.nickname || customer.phone}
        </Text>
      </View>

      <View className="items-end">
        <Text className="text-sm font-bold text-ink dark:text-night-ink">
          {formatMoney(customer.balance)}
        </Text>
        <View className={`mt-1 rounded-lg px-2 py-0.5 ${TONE[status].box}`}>
          <Text className={`text-[11px] font-bold ${TONE[status].text}`}>
            {STATUS_LABEL[status]}
          </Text>
        </View>
      </View>
    </Pressable>
  )
}

export default memo(CustomerRow)
