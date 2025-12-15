# Smart Plant Health

A production-ready mobile application for monitoring and managing plant health using React Native, Expo, and Firebase.

## Features

- **Google Sign-In** - Fast, secure authentication
- **Plant Monitoring** - Track plant health and care schedules
- **Smart Watering** - Reminders for optimal watering
- **Health Tracking** - Monitor plant growth and vitality
- **Dark Premium UI** - Calm, premium-feeling interface with animated gradients

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **Authentication**: Firebase Auth + Google Sign-In
- **Database**: Firestore
- **Language**: TypeScript
- **UI**: React Native with LinearGradient animations
- **Package Manager**: npm

## Authentication Flow

```
┌─────────────────┐
│  Splash Screen  │ (Animated gradient)
└────────┬────────┘
         │
         ├─ User not logged in → Sign In Screen
         │
         ├─ First login → Connect Plant (Onboarding)
         │
         └─ Returning user → Dashboard
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

Follow the [Firebase Setup Guide](./FIREBASE_SETUP.md) to:
- Create a Firebase project
- Enable Google Sign-In
- Get your API keys and web client ID
- Configure environment variables

### 3. Set Environment Variables

Create `.env.local` in the project root:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_web_client_id
```

### 4. Update app.json

Replace the placeholder in `app.json`:
```json
"webClientId": "REPLACE_WITH_YOUR_GOOGLE_WEB_CLIENT_ID"
```

### 5. Run the App

```bash
npm start                # Start development server
npm run android          # Run on Android
npm run ios             # Run on iOS (macOS required)
npm run lint            # Check code quality
```

## Project Structure

```
smart-plant-health/
├── app/                           # Expo Router app directory
│   ├── _layout.tsx               # Root layout with auth provider
│   ├── index.tsx                 # Splash/navigation router
│   ├── auth/
│   │   ├── _layout.tsx
│   │   └── index.tsx             # Sign in screen
│   ├── onboarding/
│   │   ├── _layout.tsx
│   │   └── index.tsx             # First plant setup
│   └── dashboard/
│       ├── _layout.tsx
│       └── index.tsx             # Main dashboard
├── src/
│   ├── components/               # Reusable UI components
│   │   ├── GradientButton.tsx    # Premium gradient button
│   │   └── Card.tsx              # Generic card component
│   ├── screens/                  # Full-page screen components
│   │   ├── SplashScreen.tsx      # Animated splash
│   │   ├── SignInScreen.tsx      # Google sign-in UI
│   │   ├── ConnectPlantScreen.tsx # First-time plant setup
│   │   └── DashboardScreen.tsx   # Main dashboard
│   ├── hooks/
│   │   ├── useAuth.tsx           # Auth context & provider
│   │   └── useCounter.ts         # Sample hook
│   ├── services/
│   │   ├── firebase.ts           # Firebase initialization
│   │   ├── authService.ts        # Google Sign-In logic
│   │   └── userService.ts        # User profile management
│   ├── constants/
│   │   └── theme.ts              # Colors, spacing, typography
│   └── types/
│       └── index.ts              # TypeScript definitions
├── assets/                        # Images and fonts
├── app.json                       # Expo configuration
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
└── FIREBASE_SETUP.md             # Detailed Firebase guide
```

## UI Design Philosophy

- **Dark Background**: Calming dark theme (#0F1419, #1a1f2a)
- **Green Accents**: Plant-themed primary color (#2E7D32, #4CAF50)
- **Animated Gradients**: Subtle animations for premium feel
- **Premium Components**: Shadow effects, gradient buttons, smooth transitions
- **Minimal UI**: Focus on plant health, not clutter

## Key Features Explained

### Splash Screen
- Animated plant emoji
- Smooth fade-in and scale animations
- Subtle gradient background

### Sign-In Screen
- Feature highlights (Watering, Health Tracking, Database)
- Single Google Sign-In button
- Calm, premium aesthetic

### Onboarding (Connect Plant)
- Plant emoji picker (6 popular plants)
- Custom naming option
- Info messaging
- Smooth transitions

### Dashboard
- User greeting with sign-out option
- Quick stats (Plants count, Waterings, Health Score)
- Plant list with health status
- Care tips section
- Easy plant management

## Development Guidelines

### Adding Features

**New Screen:**
1. Create in `app/` directory
2. Use Expo Router conventions
3. Import components and hooks as needed

**New Component:**
1. Create in `src/components/`
2. Define TypeScript interface for props
3. Use theme constants for styling

**New Service:**
1. Create in `src/services/`
2. Handle API calls or data logic
3. Return typed data

### Styling

- Use `StyleSheet.create()` from React Native
- Reference theme constants from `src/constants/theme.ts`
- Maintain 8px spacing grid with `Spacing` constants
- Use `Colors` for consistent color palette

### Authentication

- Use `useAuth()` hook to access user and login state
- Check `isLoading` before rendering auth-dependent UI
- Use `isFirstLogin` to route new users through onboarding

## Important Notes

- ✅ Mobile-only (iOS & Android)
- ✅ Google Sign-In only (no email/password)
- ✅ Fast, silent login support
- ✅ Premium, calm dark UI
- ✅ Production-ready structure
- ✅ Full TypeScript support
- ❌ No web components
- ❌ No signup forms
- ❌ No email authentication

## Troubleshooting

### Google Sign-In not working
- Check Firebase Console authentication settings
- Verify web client ID is correct in app.json
- Ensure .env.local has the correct EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

### Firestore errors
- Enable Firestore in Firebase Console
- Set security rules to allow authenticated users
- Check that users collection is accessible

### Build issues
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Expo cache: `npm start -- -c`
- Verify all env variables are set

## Useful Commands

```bash
npm start              # Start dev server
npm run android        # Run on Android
npm run ios           # Run on iOS
npm run lint          # Run ESLint
npm install           # Install dependencies
npm update            # Update all packages
```

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Router Guide](https://docs.expo.dev/router/introduction/)
- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/)

## License

MIT
