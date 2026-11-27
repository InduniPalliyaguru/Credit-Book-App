import { Text, View } from "react-native"

export default function PlaceholderScreen({ title }: { title: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-cream dark:bg-night">
      <Text className="text-2xl font-bold text-ink dark:text-night-ink">
        {title}
      </Text>
      <Text className="mt-2 text-muted dark:text-night-muted">Coming soon</Text>
    </View>
  )
}
