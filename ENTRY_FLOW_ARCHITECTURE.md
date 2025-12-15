# Entry Flow - Technical Architecture

## High-Level Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      APP LAUNCHES                            │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────────┐
        │   app/index.tsx (Root Component)     │
        │  - Load Firebase auth state          │
        │  - Check guest mode from AsyncStorage│
        │  - Determine routing path            │
        └──────────────────────────────────────┘
                           │
                    ┌──────┴──────┐
                    │             │
        ┌───────────▼────┐  ┌────▼───────────┐
        │ User Logged In?│  │ Guest Mode On? │
        └────┬───────┬──┘  └────┬───────┬────┘
             │       │          │       │
             │      NO          │      NO
             │       │          │       │
           YES      YES    ┌────▼──────▼────────┐
             │       │     │  Show Entry Screen │
             │       │     │  /entry            │
             │       │     │ ┌────────┬────────┐│
             │       │     │ │        │        ││
             │       │     │ │ GUEST  │ SIGN-IN││
             │       │     │ │        │        ││
             │       │     │ └────┬───┴────┬───┘│
             │       │     └──────┼────────┼────┘
             │       │            │        │
             │       │    ┌───────▼──┐  ┌─▼────────────┐
             │       │    │ /guest-  │  │ /auth/signin │
             │       │    │ setup    │  │ (Google Sign)│
             │       │    └───┬──────┘  └──────┬───────┘
             │       │        │                │
             │       │        ▼                ▼
             │  ┌────────────────────────────────────┐
             │  │  If new user:                      │
             └─►│  /onboarding                       │
                │  If returning user:                │
                └──► /dashboard (authenticated)
                   or /dashboard (guest mode)
```

---

## Component Dependencies

```
app/
├── index.tsx (Root)
│   └── useAuth() hook
│   └── guestModeService (isGuestMode, clearGuestSessionOnRestart)
│   └── router.replace() navigation
│
├── entry.tsx
│   └── src/screens/EntryScreen.tsx
│       ├── LinearGradient (expo-linear-gradient)
│       ├── Reanimated (react-native-reanimated)
│       ├── hapticMedium, hapticLight (haptics utils)
│       └── BreathingPlantSymbol (internal component)
│
├── guest-setup.tsx
│   └── src/screens/GuestSetupScreen.tsx
│       ├── LinearGradient
│       ├── Reanimated
│       ├── Ionicons (vector icons)
│       ├── haptic utils
│       ├── Toast notifications
│       └── guestModeService (startGuestMode)
│
└── auth/
    ├── index.tsx (redirects to signin)
    └── signin.tsx
        └── src/screens/GoogleSignInScreen.tsx
            ├── LinearGradient
            ├── Reanimated
            ├── haptic utils
            ├── Toast notifications
            └── BreathingPlantSymbol

src/
├── services/
│   └── guestModeService.ts
│       └── AsyncStorage (guest state)
│
├── screens/
│   ├── EntryScreen.tsx
│   ├── GuestSetupScreen.tsx
│   └── GoogleSignInScreen.tsx
│
├── utils/
│   ├── haptics.ts (hapticMedium, hapticLight, etc)
│   └── animations.ts (Reanimated hooks)
│
└── hooks/
    └── useAuth.tsx (Firebase auth context)
```

---

## State Management Flow

### Guest Mode State (AsyncStorage)

```typescript
// Keys in AsyncStorage
{
  'plant_health_guest_mode': 'true' | undefined,
  'plant_health_guest_channel_id': string | null,
  'plant_health_guest_session_id': string | null
}

// Example values when guest is active
{
  'plant_health_guest_mode': 'true',
  'plant_health_guest_channel_id': '2123456789',
  'plant_health_guest_session_id': 'guest_1733049600000_a1b2c3d4e5'
}

// On app restart (guest mode)
// clearGuestSessionOnRestart() called:
{
  'plant_health_guest_mode': 'true',  // ← KEPT
  'plant_health_guest_channel_id': null,  // ← CLEARED
  'plant_health_guest_session_id': null   // ← CLEARED
}
// Forces user back to Guest Setup screen
```

### Firebase Auth State

```typescript
// useAuth() hook maintains:
{
  user: User | null,           // Firebase user object
  userProfile: UserProfile | null,
  isLoading: boolean,          // Auth state loading
  isFirstLogin: boolean        // Onboarding needed
}
```

---

## Routing State Machine

```
State: NOT_AUTHENTICATED (no user, no guest)
  Entry: Show /entry
  Action: Guest → startGuestMode → Guest Setup → /guest-setup
  Action: SignIn → /auth/signin → Authenticate → /dashboard or /onboarding
  
State: GUEST_AUTHENTICATED
  Entry: Check AsyncStorage → isGuestMode() = true
  Display: /dashboard (guest mode, limited features)
  On Restart: Clear session → Go to /guest-setup
  On SignIn: resetGuestModeCompletely() → Go to /onboarding or /dashboard
  
State: USER_AUTHENTICATED (Firebase)
  Entry: Router replaces to /onboarding or /dashboard
  Persist: Firebase maintains session
  On Restart: Firebase restores user, skip auth entirely
  
State: FIRST_LOGIN (new Firebase user)
  Entry: Route to /onboarding
  Action: Complete onboarding → /dashboard
```

---

## Data Flow: Guest Access

```
1. User taps "Continue as Guest" on EntryScreen
   │
   └─→ router.push('/guest-setup')
       │
       └─→ GuestSetupScreen renders
           │
           User enters Channel ID
           │
           └─→ handleChannelIdSubmit()
               │
               ├─→ Validation (length, format)
               │
               ├─→ startGuestMode(channelId)
               │   │
               │   ├─→ Generate sessionId: 'guest_${Date.now()}_${random}'
               │   │
               │   ├─→ AsyncStorage.setItem('plant_health_guest_mode', 'true')
               │   ├─→ AsyncStorage.setItem('plant_health_guest_channel_id', channelId)
               │   ├─→ AsyncStorage.setItem('plant_health_guest_session_id', sessionId)
               │   │
               │   └─→ Return sessionId
               │
               ├─→ hapticSuccess()
               │
               └─→ router.replace('/dashboard')
                   │
                   Dashboard detects isGuestMode() = true
                   │
                   └─→ Shows guest warning + limited features
```

---

## Data Flow: Guest Restart

```
1. User kills app while in guest mode
   │
   └─→ App launches → app/index.tsx renders
       │
       ├─→ useAuth() loads (no user)
       │
       ├─→ Check: isGuestMode() = true
       │
       ├─→ Call: clearGuestSessionOnRestart()
       │   │
       │   ├─→ AsyncStorage.removeItem('plant_health_guest_channel_id')
       │   ├─→ AsyncStorage.removeItem('plant_health_guest_session_id')
       │   │
       │   └─→ Note: guest_mode flag still 'true'
       │
       └─→ router.replace('/guest-setup')
           │
           User sees "Connect to Plant" screen again
           │
           Must re-enter Channel ID or re-scan QR
```

---

## Data Flow: Guest to Signed-In Conversion

```
1. Guest user taps "Sign In to Save Plant" button
   │
   └─→ router.push('/auth/signin')
       │
       └─→ GoogleSignInScreen renders
           │
           User authenticates with Google
           │
           ├─→ Google Sign-In successful
           │
           ├─→ Firebase creates/updates user
           │
           ├─→ resetGuestModeCompletely()
           │   │
           │   └─→ endGuestMode()
           │       │
           │       ├─→ AsyncStorage.removeItem('plant_health_guest_mode')
           │       ├─→ AsyncStorage.removeItem('plant_health_guest_channel_id')
           │       ├─→ AsyncStorage.removeItem('plant_health_guest_session_id')
           │       │
           │       └─→ Guest state completely cleared
           │
           ├─→ hapticSuccess()
           │
           └─→ router.replace('/onboarding') or router.replace('/dashboard')
               │
               User is now fully authenticated
               │
               Firebase persists auth state for future sessions
```

---

## AsyncStorage Keys Reference

```typescript
// Guest Mode Service Keys
GUEST_MODE_KEY = 'plant_health_guest_mode'
GUEST_CHANNEL_ID_KEY = 'plant_health_guest_channel_id'
GUEST_SESSION_ID_KEY = 'plant_health_guest_session_id'

// Other services may use:
// - Firebase auth tokens (handled by Firebase SDK)
// - User preferences
// - Cached plant data
// - Local notifications
```

---

## Error Handling

### GuestSetupScreen

```
Invalid Channel ID
  └─→ hapticError()
  └─→ Toast.show({ type: 'error', text1: 'Setup failed' })
  └─→ setLoading(false)
  └─→ User can retry

Guest Mode Service Errors
  └─→ console.error() logging
  └─→ Throw error to caller
  └─→ Caller handles with Toast notification
```

### GoogleSignInScreen

```
Sign-In Failed
  └─→ hapticError()
  └─→ Toast.show({ type: 'error', text1: 'Authentication failed' })
  └─→ setLoading(false)
  └─→ User can retry
```

---

## Performance Considerations

### Animations
- **60fps Target:** All animations use transform/opacity only
- **Reanimated:** No layout recalculations during animations
- **Plant Symbol:** Shared value updates don't trigger re-renders
- **Glow Effect:** Coordinated opacity, not blur effect (cheaper)

### Storage
- **AsyncStorage:** Async operations don't block UI
- **Guest Session:** Minimal data (3 items total)
- **No Disk Thrashing:** Single call to setItem/removeItem per flow

### Memory
- **No Large Objects:** Guest mode stores only strings
- **Cleanup:** Old guest data cleared on restart
- **No Leaks:** Cleanup functions called in useEffect return

---

## Testing Checklist

- [ ] Guest flow: Entry → Setup → Dashboard
- [ ] Guest restart: Dashboard → Setup (channel cleared)
- [ ] Guest to signed-in: Guest → SignIn → Dashboard (signed)
- [ ] Regular sign-in: Entry → SignIn → Dashboard
- [ ] Return user: App restart → Dashboard (Firebase persists)
- [ ] Back button navigation in all screens
- [ ] Haptic feedback on all interactions
- [ ] Loading states during async operations
- [ ] Error handling and toast notifications
- [ ] QR scanner integration (future)

---

## Future Optimization

1. **Caching:** Store last-used Channel ID for quick re-auth
2. **Biometric:** Add fingerprint unlock for guest restart
3. **Data Migration:** Preserve guest settings when upgrading
4. **Session Timeout:** Auto-logout after 24-hour guest session
5. **Multiple Plants:** Allow guest to switch between Channel IDs
