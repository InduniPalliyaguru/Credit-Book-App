import { Translations } from "./en"

export const si: Translations = {
  // common
  "common.cancel": "අවලංගු කරන්න",
  "common.save": "සුරකින්න",
  "common.delete": "මකන්න",

  // errors (auth)
  "error.invalidEmail": "කරුණාකර නිවැරදි email ලිපිනයක් ඇතුළත් කරන්න.",
  "error.wrongCredentials": "email හෝ මුරපදය වැරදියි.",
  "error.emailInUse": "මෙම email එකෙන් දැනටමත් ගිණුමක් තිබේ.",
  "error.weakPassword": "මුරපදය අවම වශයෙන් අක්ෂර 6ක් විය යුතුය.",
  "error.tooManyRequests": "උත්සාහ කිරීම් වැඩියි. පසුව නැවත උත්සාහ කරන්න.",
  "error.network": "අන්තර්ජාල සම්බන්ධතාවයක් නැත. ඔබේ network එක පරීක්ෂා කරන්න.",
  "error.generic": "යම් දෙයක් වැරදී ඇත. නැවත උත්සාහ කරන්න.",

  // tabs
  "tab.home": "මුල් පිටුව",
  "tab.customers": "ගනුදෙනුකරුවෝ",
  "tab.activity": "ගනුදෙනු",
  "tab.profile": "ගිණුම",

  // welcome
  "welcome.headline": "ඔබේ කඩේ ණය,\nඉතා සරලව.",
  "welcome.subtitle":
    "සෑම ගනුදෙනුකරුවෙකුගේම ණය සහ ගෙවීම්, පොඩි පොතක පහසුවෙන් සටහන් කරගන්න.",
  "welcome.getStarted": "ආරම්භ කරන්න",
  "welcome.haveAccount": "මට දැනටමත් ගිණුමක් තිබේ",

  // auth (shared)
  "auth.email": "Email ලිපිනය",
  "auth.password": "මුරපදය",
  "auth.forgot": "මුරපදය අමතකද?",

  // login
  "login.title": "නැවත සාදරයෙන් පිළිගනිමු",
  "login.subtitle": "ඔබේ කඩේ ණය පොත කළමනාකරණය කිරීමට ඇතුල් වන්න.",
  "login.button": "ඇතුල් වන්න",
  "login.newHere": "අලුත් අයෙක්ද?",
  "login.createAccount": "ගිණුමක් සාදන්න",
  "login.errorEmpty": "කරුණාකර email එක සහ මුරපදය ඇතුළත් කරන්න.",

  // register
  "register.title": "ගිණුමක් සාදන්න",
  "register.subtitle": "විනාඩියකින් ඔබේ කඩේ සකසා ගන්න.",
  "register.shopName": "කඩේ නම",
  "register.password": "මුරපදය (අවම අක්ෂර 6)",
  "register.confirm": "මුරපදය තහවුරු කරන්න",
  "register.button": "ගිණුම සාදන්න",
  "register.already": "දැනටමත් ගිණුමක් තිබේද?",
  "register.errorFill": "කරුණාකර සියලුම ක්ෂේත්‍ර පුරවන්න.",
  "register.errorMismatch": "මුරපද ගැලපෙන්නේ නැත.",

  // forgot password
  "forgot.subtitle": "ඔබේ email එක ඇතුළත් කරන්න. මුරපදය අලුත් කිරීමට link එකක් එවන්නෙමු.",
  "forgot.button": "Link එක යවන්න",
  "forgot.errorEmpty": "කරුණාකර email ලිපිනය ඇතුළත් කරන්න.",
  "forgot.successTitle": "ඔබේ inbox එක බලන්න",
  "forgot.successBody": "මුරපදය අලුත් කිරීමේ link එකක් ඔබේ email එකට එවා ඇත.",

  // lock screen
  "lock.title": "Credo අගුළු දමා ඇත",
  "lock.subtitle": "ඉදිරියට යාමට ඔබේ ඇඟිලි සලකුණ හෝ තිර අගුල භාවිතා කරන්න.",
  "lock.unlock": "අගුළු හරින්න",
  "lock.logout": "ඒ වෙනුවට ඉවත් වන්න",
  "lock.prompt": "Credo අගුළු හරින්න",

  // profile
  "profile.title": "ගිණුම",
  "profile.preferences": "සැකසුම්",
  "profile.darkMode": "අඳුරු තේමාව",
  "profile.language": "භාෂාව",
  "profile.smsLanguage": "මතක් කිරීමේ SMS භාෂාව",
  "profile.defaultLimit": "සාමාන්‍ය ණය සීමාව",
  "profile.reminders": "ගෙවීම් මතක් කිරීම්",
  "profile.biometric": "ඇඟිලි සලකුණු අගුල",
  "profile.logout": "ඉවත් වන්න",
  "profile.limitBody":
    "තමන්ගේම සීමාවක් නැති ගනුදෙනුකරුවන් සඳහා භාවිතා වේ. ශේෂයක් මෙය ඉක්මවූ විට අනතුරු ඇඟවීමක් පෙන්වයි.",
  "profile.limitPlaceholder": "උදා: 5000",
  "profile.invalidLimitTitle": "වලංගු නොවන සීමාව",
  "profile.invalidLimitBody": "කරුණාකර ධන සංඛ්‍යාවක් ඇතුළත් කරන්න.",
  "profile.notifOffTitle": "Notifications ක්‍රියාවිරහිතයි",
  "profile.notifOffBody":
    "ගෙවීම් මතක් කිරීම් ලබා ගැනීමට phone settings වල notifications සක්‍රීය කරන්න.",
  "profile.bioUnavailTitle": "Biometrics ලබාගත නොහැක",
  "profile.bioUnavailBody":
    "මුලින්ම phone settings වල ඇඟිලි සලකුණක් හෝ තිර අගුලක් සකසන්න.",
  "profile.bioConfirm": "App අගුල සක්‍රීය කිරීමට තහවුරු කරන්න",
  "profile.yourShop": "ඔබේ කඩේ",
}
