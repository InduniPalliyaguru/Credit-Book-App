import { View } from "react-native"
import Text from "@/components/AppText"
import { Image } from "expo-image"

const PALETTES = [
  { bg: "#EBC9AE", fg: "#7A4524" },
  { bg: "#C9DCCB", fg: "#2F5D3E" },
  { bg: "#D3C7E8", fg: "#4A3A78" },
  { bg: "#F1D6A8", fg: "#7A5212" },
  { bg: "#BFD7E6", fg: "#2D5870" },
]

type Props = {
  name: string
  size?: number
  photo?: string | null
}

export default function Avatar({ name, size = 44, photo }: Props) {
  if (photo) {
    return (
      <Image
        source={{ uri: photo }}
        contentFit="cover"
        style={{ width: size, height: size, borderRadius: size * 0.32 }}
      />
    )
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")

  const hash = name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  const palette = PALETTES[hash % PALETTES.length]

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: palette.bg,
      }}
      className="items-center justify-center"
    >
      <Text
        style={{ color: palette.fg, fontSize: size * 0.38 }}
        className="font-bold"
      >
        {initials}
      </Text>
    </View>
  )
}
