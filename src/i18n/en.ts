export const en = {
  // common
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.delete": "Delete",

  // errors (auth)
  "error.invalidEmail": "Please enter a valid email address.",
  "error.wrongCredentials": "Incorrect email or password.",
  "error.emailInUse": "An account with this email already exists.",
  "error.weakPassword": "Password should be at least 6 characters.",
  "error.tooManyRequests": "Too many attempts. Please try again later.",
  "error.network": "No internet connection. Please check your network.",
  "error.generic": "Something went wrong. Please try again.",

  // tabs
  "tab.home": "Home",
  "tab.customers": "Customers",
  "tab.activity": "Activity",
  "tab.profile": "Profile",

  // welcome
  "welcome.headline": "Your shop’s credit,\nbeautifully simple.",
  "welcome.subtitle":
    "Track every customer’s credit and payments in one cozy little book.",
  "welcome.getStarted": "Get started",
  "welcome.haveAccount": "I already have an account",

  // auth (shared)
  "auth.email": "Email address",
  "auth.password": "Password",
  "auth.forgot": "Forgot password?",

  // login
  "login.title": "Welcome back",
  "login.subtitle": "Sign in to manage your shop’s credit book.",
  "login.button": "Log in",
  "login.newHere": "New here?",
  "login.createAccount": "Create an account",
  "login.errorEmpty": "Please enter your email and password.",

  // register
  "register.title": "Create your account",
  "register.subtitle": "Set up your shop in under a minute.",
  "register.shopName": "Shop name",
  "register.password": "Password (min. 6 characters)",
  "register.confirm": "Confirm password",
  "register.button": "Sign up",
  "register.already": "Already registered?",
  "register.errorFill": "Please fill in all the fields.",
  "register.errorMismatch": "Passwords do not match.",

  // forgot password
  "forgot.subtitle":
    "Enter your email and we’ll send you a link to reset your password.",
  "forgot.button": "Send reset link",
  "forgot.errorEmpty": "Please enter your email address.",
  "forgot.successTitle": "Check your inbox",
  "forgot.successBody": "We’ve sent a password reset link to your email.",

  // lock screen
  "lock.title": "Credo is locked",
  "lock.subtitle": "Use your fingerprint or screen lock to continue.",
  "lock.unlock": "Unlock",
  "lock.logout": "Log out instead",
  "lock.prompt": "Unlock Credo",

  // profile
  "profile.title": "Profile",
  "profile.preferences": "Preferences",
  "profile.darkMode": "Dark mode",
  "profile.language": "Language",
  "profile.smsLanguage": "Reminder SMS language",
  "profile.defaultLimit": "Default credit limit",
  "profile.reminders": "Payment reminders",
  "profile.biometric": "Biometric lock",
  "profile.logout": "Log out",
  "profile.limitBody":
    "Used for customers who don’t have their own limit. A warning appears when a balance goes over it.",
  "profile.limitPlaceholder": "e.g. 5000",
  "profile.invalidLimitTitle": "Invalid limit",
  "profile.invalidLimitBody": "Please enter a positive number.",
  "profile.notifOffTitle": "Notifications are off",
  "profile.notifOffBody":
    "Please allow notifications in your phone settings to get payment reminders.",
  "profile.bioUnavailTitle": "Biometrics unavailable",
  "profile.bioUnavailBody":
    "Set up a fingerprint or screen lock in your phone settings first.",
  "profile.bioConfirm": "Confirm to turn on app lock",
  "profile.yourShop": "Your shop",
} as const

export type TranslationKey = keyof typeof en
export type Translations = Record<TranslationKey, string>
