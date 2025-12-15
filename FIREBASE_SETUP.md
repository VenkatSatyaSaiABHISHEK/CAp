# Firebase & Authentication Setup

## Prerequisites

1. Google Firebase project
2. Google Cloud OAuth credentials
3. Expo development environment

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Name it "Smart Plant Health"
4. Accept the default settings

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click **Get Started**
3. Select **Google** as a sign-in provider
4. Enable it and save

## Step 3: Get Firebase Credentials

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Under "General" tab, scroll to "Your apps" section
3. Click "Add app" → Select **Web**
4. Register the app
5. Copy your Firebase config (you'll see the full config)

## Step 4: Get Google OAuth Client ID

1. In Firebase Console, go to **Authentication → Sign-in method**
2. Click on **Google**
3. Copy the "Web SDK configuration" client ID
4. Also get the web client ID from [Google Cloud Console](https://console.cloud.google.com)

## Step 5: Configure Environment Variables

Create or update `.env.local` file in the project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id
```

## Step 6: Configure Google Sign-In

Update `app.json` to include your Google client ID in the `expo.plugins` section:

```json
{
  "expo": {
    "plugins": [
      [
        "@react-native-google-signin/google-signin",
        {
          "webClientId": "YOUR_GOOGLE_WEB_CLIENT_ID"
        }
      ]
    ]
  }
}
```

## Step 7: Initialize Google Sign-In in Your App

The initialization is already handled in the auth context. You just need to call it with your webClientId.

Update `src/hooks/useAuth.tsx` to initialize:

```typescript
import { initializeGoogleSignIn } from '@/src/services/authService';

useEffect(() => {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';
  initializeGoogleSignIn(webClientId);
}, []);
```

## Step 8: Test the Setup

1. Start the development server:
   ```bash
   npm start
   ```

2. Run on your device:
   ```bash
   npm run android
   # or
   npm run ios
   ```

3. You should see:
   - Splash screen with animation
   - Sign in with Google button
   - Plant onboarding on first login
   - Dashboard on subsequent logins

## Troubleshooting

### Google Sign-In Not Working
- Verify your web client ID is correct
- Check that Google authentication is enabled in Firebase Console
- Ensure your app's package name matches Firebase configuration

### Firebase Connection Error
- Verify all environment variables are set correctly
- Check your Firebase project settings
- Ensure Firestore is initialized in Firebase Console

### Firestore Errors
1. Go to Firebase Console
2. Create Firestore database
3. Start in test mode
4. Select `us-central1` as region

## Security Rules for Firestore

Update your Firestore security rules to protect user data:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

## Next Steps

- [ ] Set up Firebase Authentication
- [ ] Enable Google Sign-In provider
- [ ] Create .env.local with credentials
- [ ] Update app.json with web client ID
- [ ] Initialize Google Sign-In
- [ ] Test authentication flow
- [ ] Deploy to Firebase Hosting (optional)
