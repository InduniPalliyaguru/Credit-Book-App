import { StyleSheet, Text as RNText, TextProps } from "react-native"
import {
  getFontFamily,
  getLineHeight,
  weightFromClassName,
} from "@/constants/fonts"
import { useLanguage } from "@/hooks/useLanguage"

type Props = TextProps & { className?: string }

export default function AppText({ style, ...props }: Props) {
  const { lang } = useLanguage()
  const flat = StyleSheet.flatten(style)
  const lineHeight =
    flat?.lineHeight === undefined
      ? getLineHeight(lang, props.className)
      : undefined

  return (
    <RNText
      {...props}
      style={[
        {
          fontFamily: getFontFamily(lang, weightFromClassName(props.className)),
          fontWeight: "normal",
        },
        lineHeight ? { lineHeight } : null,
        style,
      ]}
    />
  )
}
