import { View } from "react-native"
import Text from "@/components/AppText"
import { useLanguage } from "@/hooks/useLanguage"
import { CreditStatus, STATUS_KEY } from "@/utils/credit"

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

export default function StatusBadge({ status }: { status: CreditStatus }) {
  const { t } = useLanguage()

  return (
    <View className={`rounded-lg px-2 py-0.5 ${TONE[status].box}`}>
      <Text className={`text-[11px] font-bold ${TONE[status].text}`}>
        {t(STATUS_KEY[status])}
      </Text>
    </View>
  )
}
