<div align="center">

<img src="assets/images/logo.png" alt="Credo" width="320" />

# Credo: Digital Credit Book for Shop Owners

**A cross-platform mobile app (React Native + Expo) that helps small shop owners track customer credit, payments and reminders, in English, Sinhala and Tamil.**

![Platform](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-Expo-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase&logoColor=black)
![License](https://img.shields.io/badge/license-All_rights_reserved-red)

`ITS 2127 · Advanced Mobile Developer · Final Project`

### [⬇ Download the Android APK](https://github.com/InduniPalliyaguru/Credit-Book-App/releases/tag/v1.0.0)

</div>

---

## 📑 Table of contents

- [About the app](#-about-the-app)
- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting started](#-getting-started)
- [Build the Android APK](#-build-the-android-apk)
- [Coursework requirements](#-coursework-requirements--implementation)
- [Known limitations](#️-known-limitations)
- [License](#-license)
- [Author](#-author)

---

## 📖 About the app

Many neighbourhood shops still write customer credit ("ණය") in a paper book. **Credo** replaces that book with a simple mobile app: the shop owner adds customers, records credit given and payments received, sees every balance instantly, gets warned when a customer goes over their credit limit, and can remind customers by SMS or schedule a local notification to collect payment.

It is built for real shop owners: it works in **Sinhala, Tamil and English**, supports **dark and light themes**, and can be protected with a **fingerprint / screen-lock**.

## ✨ Features

| Area | What the app does |
|---|---|
| **Authentication** | Register, log in, log out, forgot-password email. The session is saved on the device, so the owner stays logged in. |
| **Customers (CRUD)** | Add, view, edit and delete customers with photo (camera/gallery), nickname, phone, address and an optional personal credit limit. Search by name, nickname or phone, filter by status. Import a customer from the phone's contacts. |
| **Transactions** | Record *credit given* and *payment received*. The customer's balance is updated **atomically** (Firestore batch + `increment`). Deleting an entry reverses the balance; deleting a customer removes their entries too. |
| **Credit limit warning** | A default limit (editable in Profile) plus an optional limit per customer. The app shows *Good / Near limit / Over limit* and warns before an entry pushes a customer over the limit (the owner decides whether to continue). |
| **Dashboard** | Total outstanding, credit given/paid today, a 7-day chart, an "over limit" alert and recent activity. A separate **Activity** tab lists every entry with filters. |
| **Reminders** | Send a **reminder SMS** (English / Sinhala / Tamil) from the customer page, or schedule a **local notification** (3 days, 1 week, 2 weeks) when adding credit. A test-notification button is in Profile. |
| **Security** | Optional **biometric app lock** (re-locks after 1 minute in the background). Firestore security rules make sure every owner can only access their own data. |
| **Shop profile** | Edit the shop name, logo, phone and address (stored in Firestore). |
| **Personalisation** | Dark / light theme, **English / සිංහල / தமிழ்** with language-specific fonts, shop logo, Sinhala/Tamil SMS. |
| **UI/UX** | Reusable components, animated hero headers, entrance animations, pull-to-refresh, empty/loading/error states, `FlatList` for smooth lists. |

## 🧰 Tech stack

| Purpose | Technology |
|---|---|
| App framework | React Native with **Expo** (Android build via EAS) |
| Language | **TypeScript** |
| Navigation | **Expo Router** (file-based): Stack + Bottom Tabs, route groups, dynamic routes |
| Styling | **NativeWind** (Tailwind CSS for React Native), dark mode |
| Global state | **Redux Toolkit** (`createAsyncThunk`, slices for auth, customers, transactions, settings, shop) |
| UI state | React **Context API** (theme) |
| Backend | **Firebase Authentication** + **Cloud Firestore** |
| Local storage | AsyncStorage (session, theme, language, per-user settings) |
| Internationalisation | **i18next** + react-i18next, dictionaries auto-translated with a Node script |
| Native features | `expo-image-picker`, `expo-image-manipulator`, `expo-contacts`, `expo-sms`, `expo-notifications`, `expo-local-authentication` |
| Animation | React Native Reanimated, `expo-linear-gradient` |
| Fonts | Plus Jakarta Sans, Noto Sans Sinhala, Noto Sans Tamil |

## 🏗 Architecture

```
src/
 ├── app/                  Expo Router screens
 │    ├── (auth)/          welcome, login, register, forgot-password   (Stack)
 │    ├── (dashboard)/     home, customers, activity, profile          (Bottom Tabs)
 │    ├── customer/[id]    customer detail (above the tabs)
 │    ├── customer-form    add / edit customer
 │    ├── add-entry        record credit or payment
 │    └── shop-edit        edit shop details
 ├── components/           reusable UI (AppButton, AppInput, AppText, HeroHeader, ...)
 ├── service/              all Firebase / device calls (auth, customers, transactions, shop, notifications, images)
 ├── store/                Redux Toolkit slices + typed hooks
 ├── context/              ThemeContext, LanguageProvider
 ├── hooks/                useLanguage, useTheme, useShop, useDefaultLimit
 ├── i18n/                 i18next setup + locales (en.json, si.json, ta.json)
 ├── utils/                credit rules, stats, error mapping
 ├── constants/            colors, fonts, config
 └── types/                TypeScript models
scripts/translate.mjs      auto-translates en.json into Sinhala / Tamil
```

**Separation of concerns:** screens never call Firebase directly. They dispatch Redux thunks, the thunks call services, and the services talk to Firebase.

### Data model (Cloud Firestore)

| Collection | Document | Main fields |
|---|---|---|
| `customers` | auto id | `userId`, `name`, `nickname`, `phone`, `address`, `photo`, `creditLimit`, `balance`, `lastTransactionAt`, `createdAt` |
| `transactions` | auto id | `userId`, `customerId`, `type` (`credit` / `payment`), `amount`, `note`, `createdAt` |
| `shops` | the owner's `uid` | `name`, `phone`, `address`, `photo`, `updatedAt` |

### Security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /customers/{id} {
      allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    match /transactions/{id} {
      allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    match /shops/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## 🚀 Getting started

### Prerequisites
- Node.js 20 or newer and npm
- The **Expo Go** app on an Android phone (same Wi-Fi as your computer)
- A free Google account for Firebase

### 1. Clone and install
```bash
git clone https://github.com/InduniPalliyaguru/Credit-Book-App.git
cd Credit-Book-App
npm install
```

### 2. Create a Firebase project
1. Open the [Firebase console](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Sign-in method** → enable **Email/Password**.
3. **Build → Firestore Database → Create database** (production mode), then paste the security rules above in the **Rules** tab and publish.
4. **Project settings → Your apps → Web (`</>`)** → register an app and copy its config values.

### 3. Add your Firebase keys
Copy `.env.example` to `.env` and fill in the values:
```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```
> `.env` is git-ignored. Never commit it.

### 4. Run the app
```bash
npx expo start -c
```
Scan the QR code with **Expo Go**. (If the QR code does not connect, use `npx expo start --tunnel`.)

> **Note:** some features (custom app icon, splash screen, scheduled notifications) behave fully only in the installed APK, not in Expo Go.

### 5. (Optional) Re-generate the Sinhala / Tamil dictionaries
English texts live in `src/i18n/locales/en.json`. After adding new texts:
```bash
node scripts/translate.mjs si
node scripts/translate.mjs ta
```
The script only translates missing keys, so manual corrections in `si.json` / `ta.json` are never overwritten. Machine translation should always be reviewed by a native speaker.

## 📦 Build the Android APK

```bash
npm install -g eas-cli
eas login
# add the six EXPO_PUBLIC_FIREBASE_* variables to the "preview" environment
eas env:set --name EXPO_PUBLIC_FIREBASE_API_KEY --value "..." --environment preview --visibility plaintext
# ... repeat for the other five variables
eas build --platform android --profile preview
```
The `preview` profile in `eas.json` produces an installable **APK**.

### Installing the APK on a phone
1. Download `credo.apk` from the [latest release](https://github.com/InduniPalliyaguru/Credit-Book-App/releases/latest) on the phone.
2. Open the file. If Android asks, allow **"Install unknown apps"** for the browser / Files app you used (this is a one-time permission for that app only; you do **not** need to switch off any phone security setting).
3. If Google Play Protect shows a warning because the app is not from the Play Store, tap **Install anyway**.
4. Open **Credo**, register a shop account and start adding customers.

## ✅ Coursework requirements → implementation

| Requirement | Where |
|---|---|
| Cross-platform frontend | React Native + Expo (Android APK built with EAS) |
| Authentication | Firebase Auth (register, login, logout, reset password, persistent session) |
| Full CRUD on a central model | Customers (create, read, update, delete) and Transactions |
| State management | Redux Toolkit (global data) + Context (theme); loading/error handling in thunks; memoised components |
| Navigation | Expo Router: Stack, Bottom Tabs, route groups, dynamic routes |
| Backend | Cloud Firestore with per-user security rules |
| Responsive, intuitive UI | NativeWind, reusable components, animations, dark mode, 3 languages |
| Native device APIs (creativity) | Camera/gallery, contacts, SMS, local notifications, biometrics |
| Build | Android APK via EAS Build |
| Git history | Conventional commits (`feat:`, `fix:`, `style:`, `chore:`, `refactor:`) |

## ⚠️ Known limitations

- Android only (no iOS build).
- Scheduled reminders use local notifications: on Android 14+ the exact time is approximate unless the exact-alarm permission is granted.
- Photos are stored as small base64 images inside Firestore documents (no paid Cloud Storage); this suits a handful of photos per shop.
- Sinhala/Tamil texts are machine-translated and then reviewed; wording may still be improved.

## 📄 License

Copyright © 2026 Induni Palliyaguru. **All rights reserved.**

You are welcome to install and use the Credo app and to view the source code for evaluation (e.g. portfolio or academic review). Copying, modifying, redistributing or selling the source code or the app is not permitted without written permission. See [LICENSE](LICENSE) for details.

The project was bootstrapped from an [Expo](https://expo.dev) template, which is © 2015-present 650 Industries, Inc. (aka Expo) and MIT-licensed.

## 👩‍💻 Author

**Induni Palliyaguru**: Graduate Diploma in Software Engineering, IJSE (ITS 2127 · Advanced Mobile Development, final project).

[![GitHub](https://img.shields.io/badge/GitHub-InduniPalliyaguru-181717?logo=github)](https://github.com/InduniPalliyaguru)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Induni_Palliyaguru-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/induni-palliyaguru-6195a9371/)
[![Portfolio](https://img.shields.io/badge/Portfolio-induni--palliyaguru.vercel.app-000000?logo=vercel&logoColor=white)](https://induni-palliyaguru.vercel.app/)