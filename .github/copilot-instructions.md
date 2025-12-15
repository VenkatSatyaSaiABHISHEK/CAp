# Smart Plant Health Development Instructions

## Project Overview

Smart Plant Health is a production-ready React Native mobile application with Firebase Google Sign-In authentication, dark premium UI, and Expo Router navigation.

**Status**: ✅ Complete - Ready for Firebase configuration and deployment

## Key Technologies

- **Framework**: Expo React Native 54.x
- **Navigation**: Expo Router 6.x
- **Authentication**: Firebase Auth + Google Sign-In
- **Database**: Firestore
- **Language**: TypeScript
- **UI**: React Native with LinearGradient animations

## Authentication Architecture

### Components
1. **AuthProvider** (`src/hooks/useAuth.tsx`)
   - Manages global auth state
   - Auto-initializes Google Sign-In
   - Checks Firestore for user profile
   - Tracks first-login status

2. **Services**
   - `authService.ts`: Google Sign-In, silent login, sign out
   - `userService.ts`: User profile creation and management
   - `firebase.ts`: Firebase initialization

3. **Navigation**
   - Root router checks auth state
   - Routes to SignIn if not authenticated
   - Routes to Onboarding if first login
   - Routes to Dashboard if returning user

## Screen Descriptions

### SplashScreen
- Animated gradient background (#0F1419 → #1a1f2a)
- Plant emoji with fade-in and scale animations
- Shows during auth state loading

### SignInScreen
- 3 feature cards (💧 Watering, 📊 Health, 🌿 Plants)
- Google Sign-In button with gradient
- Premium dark aesthetic
- Privacy disclaimer

### ConnectPlantScreen (Onboarding)
- 6 popular plant emoji options
- Custom name input option
- Info message
- Continue button after selection
- Sets `isFirstLogin = false` in Firestore

### DashboardScreen
- User greeting with sign-out
- 3 stat cards
- Plant list section
- Care tips
- Add plant button (stub)

## Development Guidelines

### Adding Features
1. **New Screen**: Create in `app/` with nested route structure
2. **New Component**: Create in `src/components/` with TypeScript props
3. **New Service**: Create in `src/services/` for logic reuse
4. **New Hook**: Create in `src/hooks/` for stateful logic

### Styling
- Use `StyleSheet.create()` from React Native
- Reference `Colors`, `Spacing`, `FontSizes` from `src/constants/theme.ts`
- Maintain 8px spacing grid
- Use green theme (#2E7D32, #4CAF50) for accents

### Authentication Usage
```typescript
import { useAuth } from '@/src/hooks/useAuth';

export function MyComponent() {
  const { user, userProfile, isLoading, isFirstLogin } = useAuth();
  
  if (isLoading) return <LoadingComponent />;
  if (!user) return <SignInComponent />;
  
  return <UserComponent user={user} profile={userProfile} />;
}
```

### Firestore Data Access
```typescript
import { getOrCreateUserProfile, getUserProfile } from '@/src/services/userService';

const profile = await getUserProfile(userId);
```

## File Organization

```
project/
├── app/                          # Expo Router app directory
│   ├── _layout.tsx              # Root with SafeAreaProvider & AuthProvider
│   ├── index.tsx                # Root router logic
│   ├── auth/, onboarding/, dashboard/  # Route groups
├── src/
│   ├── services/                # Firebase, Auth, User management
│   ├── screens/                 # Full-page screen components
│   ├── components/              # Reusable UI components
│   ├── hooks/                   # Custom React hooks (auth context)
│   ├── constants/               # Theme, colors, spacing
│   ├── types/                   # TypeScript interfaces
│   └── utils/                   # Helper functions
├── Documentation/
│   ├── QUICKSTART.md           # Fast setup
│   ├── FIREBASE_SETUP.md       # Firebase config steps
│   ├── AUTH_IMPLEMENTATION.md  # Auth details
│   ├── CONFIGURATION.md        # Setup checklist
│   └── PROJECT_SUMMARY.md      # Completion summary
└── Configuration/
    ├── app.json                # Expo & plugins config
    ├── tsconfig.json           # TypeScript config
    ├── eslint.config.js        # Linting rules
    └── .env.example            # Environment template
```

## Common Tasks

### Start Development
```bash
npm start                 # Start Expo dev server
npm run android          # Run on Android
npm run ios             # Run on iOS
npm run lint            # Check code quality
```

### Add New Plant Option
1. Edit `src/screens/ConnectPlantScreen.tsx`
2. Update `POPULAR_PLANTS` array with emoji, name, species
3. Component auto-renders all plants

### Customize Colors
1. Edit `src/constants/theme.ts`
2. Update `Colors` object
3. All components automatically use new colors

### Change Dark Theme
The app uses dark colors (#0F1419, #1a1f2a) throughout. To change:
1. Update theme constants
2. Check all gradient backgrounds
3. Update LinearGradient components

### Add First-Login Feature
1. Add logic after user signs in
2. Check `useAuth()` hook for `isFirstLogin` flag
3. Route to custom onboarding screen
4. Call `completeFirstLogin(userId)` when done

## Firestore Structure

### Users Collection
```
users/{uid}
├── uid: string
├── email: string
├── displayName: string
├── photoURL: string | null
├── isFirstLogin: boolean
├── createdAt: timestamp
└── plants: string[]  # Array of plant IDs
```

## Security & Best Practices

### Firebase Security
- ✅ Google OAuth handles authentication
- ✅ Firestore rules restrict access by UID
- ✅ Environment variables protect API keys
- ✅ No sensitive data in code

### Code Quality
- ✅ TypeScript strict mode enabled
- ✅ ESLint with Expo rules
- ✅ Proper error handling
- ✅ Clean component structure

### Performance
- ✅ Silent login for fast returns
- ✅ Lazy loading of screens
- ✅ Optimized re-renders
- ✅ Minimal dependencies

## Testing the App

### Full Auth Flow
1. Launch app (see splash screen)
2. Press sign in (Google OAuth popup)
3. Select plant (onboarding)
4. See dashboard
5. Press sign out
6. Re-launch (fast silent login)

### Development Testing
- Check console for auth state changes
- Use Firestore console to verify user creation
- Test on actual device for Google Sign-In
- Verify animations smooth at 60fps

## Deployment Checklist

Before production:
- [ ] Set proper Firestore security rules
- [ ] Move sensitive keys to backend
- [ ] Enable Firebase App Check
- [ ] Configure error tracking
- [ ] Test on multiple devices
- [ ] Prepare App Store listings
- [ ] Set up CI/CD pipeline

## Useful Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router Guide](https://docs.expo.dev/router/introduction/)
- [Firebase Console](https://console.firebase.google.com)
- [Google Cloud Console](https://console.cloud.google.com)
- [React Native Docs](https://reactnative.dev/)

## Getting Help

1. Check QUICKSTART.md for fast setup
2. Read FIREBASE_SETUP.md for Firebase config
3. Review AUTH_IMPLEMENTATION.md for auth details
4. Check project comments in code
5. Reference linked documentation

## Important Notes

- **Google Web Client ID**: Get from Google Cloud Console (different from Android/iOS)
- **Environment Variables**: Must be prefixed with `EXPO_PUBLIC_`
- **Firestore Setup**: Required for user profiles
- **First Login Flag**: Critical for routing logic
- **Silent Login**: Only works if user previously authenticated on device

---

**Status**: Ready for Firebase configuration. Follow QUICKSTART.md next!
