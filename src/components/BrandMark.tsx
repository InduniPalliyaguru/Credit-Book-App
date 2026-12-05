import { Image } from "expo-image"

export default function BrandMark({ size = 64 }: { size?: number }) {
  return (
    <Image
      source={require("../../assets/images/icon.png")}
      contentFit="cover"
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    />
  )
}
