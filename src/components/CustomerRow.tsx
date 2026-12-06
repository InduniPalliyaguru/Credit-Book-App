import { memo } from "react"
import { Pressable, View } from "react-native"
import Text from "@/components/AppText"
import Avatar from "@/components/Avatar"
import StatusBadge from "@/components/StatusBadge"
import { Customer } from "@/types"
import { formatMoney, getStatus } from "@/utils/credit"

type Props = {
  customer: Customer
  onPress: (id: string) => void
  defaultLimit: number
}

function CustomerRow({ customer, onPress, defaultLimit }: Props) {
  return (
    <Pressable
      onPress={() => onPress(customer.id)}
      className="flex-row items-center gap-3 rounded-2xl bg-white p-3 active:opacity-80 dark:bg-night-card"
    >
      <Avatar name={customer.name} photo={customer.photo} />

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

      <View className="items-end gap-1">
        <Text className="text-sm font-bold text-ink dark:text-night-ink">
          {formatMoney(customer.balance)}
        </Text>
        <StatusBadge status={getStatus(customer, defaultLimit)} />
      </View>
    </Pressable>
  )
}

export default memo(CustomerRow)
