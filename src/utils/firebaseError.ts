import type { TranslationKey } from "@/i18n"

export const getAuthErrorKey = (error: unknown): TranslationKey => {
  const code = (error as { code?: string })?.code

  switch (code) {
    case "auth/invalid-email":
      return "error.invalidEmail"
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "error.wrongCredentials"
    case "auth/email-already-in-use":
      return "error.emailInUse"
    case "auth/weak-password":
      return "error.weakPassword"
    case "auth/too-many-requests":
      return "error.tooManyRequests"
    case "auth/network-request-failed":
      return "error.network"
    default:
      return "error.generic"
  }
}

export const getDataErrorKey = (error: unknown): TranslationKey => {
  const code = (error as { code?: string })?.code

  switch (code) {
    case "permission-denied":
      return "error.permissionDenied"
    case "unavailable":
      return "error.unavailable"
    case "not-found":
      return "error.notFound"
    default:
      return "error.generic"
  }
}
