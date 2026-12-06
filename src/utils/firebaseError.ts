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

export const getDataErrorMessage = (error: unknown): string => {
  const code = (error as { code?: string })?.code

  switch (code) {
    case "permission-denied":
      return "You don’t have permission to do that. Please log in again."
    case "unavailable":
      return "Can’t reach the server. Please check your internet connection."
    case "not-found":
      return "This record no longer exists."
    default:
      return "Something went wrong. Please try again."
  }
}
