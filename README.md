# SpendWise (Expo + Firebase)

SpendWise is a React Native (Expo) personal expense tracker for Android with:
- Firebase Authentication (login/signup/logout)
- Firestore storage for expenses
- Dashboard totals (today/week/month/year)
- Charts (pie, line, bar)
- Add expense (category, payment mode, date/time, location, notes, image)
- Voice text parsing helper for quick fill
- Expense history with filters, edit/delete, swipe actions
- Map-based expense markers + total spend per location
- Weekly auto-summary insights
- Android SMS parsing regex + confirmation save flow
- Settings (dark mode, currency, CSV export, reset)
- Offline cache with SQLite for faster loading and no-internet viewing

## Permanent data
- Expense records are stored in Firebase Firestore (cloud, persistent).
- Bill images are stored directly in Firestore as compressed base64 text (database-only mode).
- If you reinstall app, log in with the same account and same Firebase project config to see old data.
- SQLite cache is local to device install and is erased on uninstall/reinstall.

## 1. Prerequisites
- Node.js LTS
- npm
- Expo Go (for testing on phone)
- Firebase project (free Spark plan)

## 2. Install dependencies
```bash
npm install
```

## 3. Setup environment variables
Copy `.env.example` to `.env` and fill all values.

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=
```

## 4. Firebase setup
1. Create a Firebase project.
2. Enable Authentication -> Email/Password.
3. Create Firestore Database.
4. Add Android app credentials and copy config values.
5. Paste values in `.env`.

### Firestore structure
- `users` collection
  - `uid`, `name`, `email`, `createdAt`
- `expenses` collection
  - `id`, `userId`, `amount`, `category`, `paymentMode`, `date`, `time`, `latitude`, `longitude`, `locationName`, `notes`, `imageUrl`, `createdAt`
  - `imageUrl` contains a data URI when image is attached.

### Image size note
- Firestore documents have size limits (~1MB).
- Keep bill photos cropped/compressed to avoid save failure.

## 5. Run the app
```bash
npx expo start
```
Scan QR code in Expo Go.

## Production APK without running local server
- Build release APK/AAB with EAS.
- Installed APK works without `npx expo start`.
- App still needs internet to read/write cloud Firebase data.

## 6. SMS detection note (important)
`react-native-get-sms-android` is a native Android module.  
Inbox SMS reading does not run inside plain Expo Go.  
For full SMS detection you need custom dev client or EAS build:

```bash
npx expo prebuild
npx expo run:android
```

Voice recognition uses `@react-native-voice/voice`, which also requires a custom dev client (or EAS build).

## 7. Build APK (free)
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android
```

## 8. Folder structure
```txt
src/
  assets/
  components/
  hooks/
  navigation/
  screens/
  services/
  store/
    slices/
  styles/
  utils/
```
