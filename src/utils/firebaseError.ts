export const getAuthErrorMessage = (error: unknown): string => {
  const code = (error as { code?: string })?.code

  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address."
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email or password."
    case "auth/email-already-in-use":
      return "An account with this email already exists."
    case "auth/weak-password":
      return "Password should be at least 6 characters."
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later."
    case "auth/network-request-failed":
      return "No internet connection. Please check your network."
    default:
      return "Something went wrong. Please try again."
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
