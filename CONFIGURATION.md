# Configuration Checklist

## Pre-Development Setup

### ☐ Firebase Project Setup
- [ ] Create Firebase project at console.firebase.google.com
- [ ] Enable Google Authentication in Firebase
- [ ] Create Firestore database (test mode for development)
- [ ] Get credentials from Project Settings:
  - [ ] API Key
  - [ ] Auth Domain
  - [ ] Project ID
  - [ ] Storage Bucket
  - [ ] Messaging Sender ID
  - [ ] App ID

### ☐ Google Cloud Setup
- [ ] Create OAuth 2.0 credentials at console.cloud.google.com
- [ ] Get Web Client ID (format: xxxxx.apps.googleusercontent.com)
- [ ] Add redirect URIs if needed

### ☐ Environment Configuration
- [ ] Copy `.env.example` to `.env.local`
- [ ] Fill in all Firebase credentials
- [ ] Fill in Google Web Client ID
- [ ] Verify file is not committed to git (.gitignore includes `.env.local`)

### ☐ App Configuration
- [ ] Update `app.json`:
  ```json
  "webClientId": "YOUR_GOOGLE_WEB_CLIENT_ID_HERE"
  ```

### ☐ Initial Dependencies
- [x] firebase (installed)
- [x] @react-native-google-signin/google-signin (installed)
- [x] expo-linear-gradient (installed)

## Development Setup

### ☐ Start Development Server
```bash
npm start
```

### ☐ Run on Device
```bash
npm run android    # Android device/emulator
npm run ios        # iOS simulator (macOS only)
```

### ☐ Test Authentication Flow
1. [ ] See splash screen with animation
2. [ ] Press sign in button
3. [ ] Complete Google OAuth
4. [ ] See plant onboarding (first time)
5. [ ] Select plant and continue
6. [ ] See dashboard
7. [ ] Test sign out
8. [ ] Second login should go directly to dashboard

## Code Locations Reference

### Authentication
- **Google Sign-In Logic**: `src/services/authService.ts`
- **User Profiles**: `src/services/userService.ts`
- **Firebase Init**: `src/services/firebase.ts`
- **Auth Context**: `src/hooks/useAuth.tsx`

### Screens
- **Splash**: `src/screens/SplashScreen.tsx`
- **Sign In**: `src/screens/SignInScreen.tsx`
- **Onboarding**: `src/screens/ConnectPlantScreen.tsx`
- **Dashboard**: `src/screens/DashboardScreen.tsx`

### Navigation
- **Root Router**: `app/index.tsx`
- **Auth Route**: `app/auth/index.tsx`
- **Dashboard Route**: `app/dashboard/index.tsx`
- **Onboarding Route**: `app/onboarding/index.tsx`

### UI Components
- **Gradient Button**: `src/components/GradientButton.tsx`
- **Theme Constants**: `src/constants/theme.ts`

## Environment Variables Explained

```
EXPO_PUBLIC_* = exposed to client (safe for public keys)
```

### Firebase Variables
- `EXPO_PUBLIC_FIREBASE_API_KEY` - API key from Firebase console
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` - Auth domain from Firebase
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID` - Project ID from Firebase
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` - Storage bucket from Firebase
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` - Messaging ID from Firebase
- `EXPO_PUBLIC_FIREBASE_APP_ID` - App ID from Firebase

### OAuth Variables
- `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` - Web client ID from Google Cloud Console

## Important Files

| File | Purpose | Status |
|------|---------|--------|
| `app.json` | Expo & plugin config | ✅ Updated |
| `.env.local` | Environment secrets | ⚠️ Create yourself |
| `.env.example` | Template | ✅ Created |
| `FIREBASE_SETUP.md` | Firebase guide | ✅ Created |
| `AUTH_IMPLEMENTATION.md` | Auth setup guide | ✅ Created |
| `README.md` | Project docs | ✅ Updated |

## Debugging Commands

```bash
# Clear all caches and reinstall
rm -rf node_modules .expo
npm install

# Start with cache cleared
npm start -- -c

# Run linting
npm run lint

# View logs
npm start  # then press 'L' for logs
```

## Firestore Security Rules

Set these in Firebase Console → Firestore → Rules:

```firestore
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Allow public read access to plant species (optional)
    match /plants/{document=**} {
      allow read: if true;
    }
  }
}
```

## Next Development Steps

1. Test authentication flow with real Firebase project
2. Add plant management features
3. Implement watering reminders
4. Add plant health monitoring
5. Create notification system
6. Deploy to Google Play / App Store
7. Set up production Firestore rules

## Production Checklist

- [ ] Remove `EXPO_PUBLIC_` from sensitive keys (move to backend)
- [ ] Enable Firestore security rules (not test mode)
- [ ] Set up email verification
- [ ] Configure error tracking (e.g., Sentry)
- [ ] Enable Firebase app check
- [ ] Set up crash reporting
- [ ] Configure analytics
- [ ] Test on multiple devices
- [ ] Prepare app store listings
- [ ] Set up CI/CD pipeline

## Quick Links

- Firebase Console: https://console.firebase.google.com
- Google Cloud Console: https://console.cloud.google.com
- Expo Documentation: https://docs.expo.dev
- React Native Docs: https://reactnative.dev
- Firebase Auth Docs: https://firebase.google.com/docs/auth

---

✅ **Ready to code!** Follow the Firebase Setup guide next.
