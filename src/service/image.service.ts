import * as ImagePicker from "expo-image-picker"
import { ImageManipulator, SaveFormat } from "expo-image-manipulator"

export type PhotoSource = "camera" | "gallery"

export const pickCustomerPhoto = async (
  source: PhotoSource,
): Promise<string | null> => {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  }

  let result: ImagePicker.ImagePickerResult

  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) {
      throw new Error("camera-permission-denied")
    }
    result = await ImagePicker.launchCameraAsync(options)
  } else {
    result = await ImagePicker.launchImageLibraryAsync(options)
  }

  if (result.canceled) return null

  const context = ImageManipulator.manipulate(result.assets[0].uri)
  context.resize({ width: 256 })
  const rendered = await context.renderAsync()
  const saved = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.6,
    base64: true,
  })

  return saved.base64 ? `data:image/jpeg;base64,${saved.base64}` : null
}
