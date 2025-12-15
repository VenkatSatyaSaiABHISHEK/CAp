# Smart Plant Health - Dual-Path Entry Flow

## Overview

The app now features a premium, dual-path authentication and entry system that respects user preferences while maintaining data persistence and security.

## Two Entry Paths

### 1. Primary: Guest Access (One-Time)

**User Journey:**
1. User opens app → Entry Screen
2. Taps "Continue as Guest"
3. Redirected to Guest Setup Screen
4. Options: Scan QR code OR enter Channel ID manually
5. Guest session created with temporary access
6. Access dashboard once per session
7. On app restart: Must re-scan QR or re-enter Channel ID

**Features:**
- One-time dashboard access
- Local storage only (AsyncStorage)
- No data persistence between sessions
- No login required
- Quick trial of the app

**Data Handling:**
- All guest data stored locally only
- Cleared on app restart (forces re-authentication)
- Separate guest session ID per instance
- Plant data not saved to server

**Use Cases:**
- Trial users wanting to explore
- Quick plant status check
- Users without Google account
- Testing plant monitoring features

---

### 2. Secondary: Google Sign-In (Persistent)

**User Journey:**
1. User opens app → Entry Screen
2. Taps "Sign in with Google"
3. Redirected to Google Sign-In Screen (elegant, breathing plant design)
4. Authenticates with Google
5. Onboarding flow (if first time)
6. Dashboard with full persistent access

**Features:**
- Persistent login across sessions
- Full history and insights
- Notifications enabled
- Multiple plant support
- Server-side data sync (Firebase)
- Account recovery

**Data Handling:**
- User authenticated via Firebase
- Plant data persisted in Firestore
- Real-time sensor data synced
- Historical data retained
- Multi-device support

**Use Cases:**
- Regular users
- Serious gardeners
- Users wanting data backup
- Multi-device access

---

## Architecture

### Files

**New Screens:**
- `src/screens/EntryScreen.tsx` - Dual-path choice screen
- `src/screens/GuestSetupScreen.tsx` - QR or Channel ID entry
- `app/auth/signin.tsx` - Google Sign-In only (renamed from SignInScreen)
- `app/entry.tsx` - Entry route
- `app/guest-setup.tsx` - Guest setup route

**Services:**
- `src/services/guestModeService.ts` - Guest mode state management

**Updated:**
- `app/index.tsx` - Root routing logic
- `app/auth/index.tsx` - Auth routing

### Guest Mode Service

Manages guest state with AsyncStorage:

```typescript
// Start guest session
startGuestMode(channelId: string) → sessionId

// Check if in guest mode
isGuestMode() → boolean

// Get guest channel ID
getGuestChannelId() → string | null

// Get guest session ID
getGuestSessionId() → string | null

// End guest session
endGuestMode() → void

// Clear session on restart (forces re-auth)
clearGuestSessionOnRestart() → void

// Full reset (sign in as real user)
resetGuestModeCompletely() → void
```

### Root Routing Logic

```
App Opens
  ↓
Load Auth State + Check Guest Mode
  ↓
User Logged In?
  ├─ YES → First Login? 
  │         ├─ YES → Onboarding
  │         └─ NO → Dashboard
  │
  └─ NO → Guest Mode On?
          ├─ YES → Clear Session + Guest Setup
          └─ NO → Entry Screen (dual paths)
```

---

## UI Design Language

### Entry Screen
- **Background:** Dark premium gradient (#0F1419 → #2D3E52)
- **Plant Presence:** Minimal abstract breathing lines (3 lines forming plant)
- **Text:** "Plant Health" title + "Monitor your plants" subtitle
- **Primary Button:** "Continue as Guest" (frosted glass effect)
- **Secondary Button:** "Sign in with Google" (subtle outline)
- **Footer:** "A premium plant monitoring experience"

### Guest Setup Screen
- **Two Modes:**
  1. Selection: Choose QR scan OR manual entry
  2. Input: Text field for Channel ID
- **Design:** Consistent dark premium aesthetic
- **Navigation:** Back button to switch modes

### Google Sign-In Screen
- **Background:** Dark premium gradient
- **Plant Symbol:** Breathing, glowing abstract plant
- **Button:** Google Sign-In with "G" icon
- **Message:** "Your plant's health, quietly understood."
- **Indicator:** "Persistent access enabled"

---

## Guest Mode Flow Details

### Starting Guest Mode

1. User taps "Continue as Guest" on Entry Screen
2. Navigated to Guest Setup Screen
3. User enters Channel ID or scans QR
4. `startGuestMode(channelId)` called:
   - Generates unique sessionId
   - Stores `GUEST_MODE = 'true'`
   - Stores `GUEST_CHANNEL_ID = channelId`
   - Stores `GUEST_SESSION_ID = sessionId`
5. Redirected to dashboard
6. Dashboard checks guest mode and shows warning

### Guest Dashboard Experience

- Full dashboard functionality
- Temporary plant access
- Can view metrics, health, history (local only)
- Button to "Sign In to Save Plant"
- Subtle message: "Guest access is temporary. Sign in to save your plant."

### App Restart in Guest Mode

1. App opens
2. Root component detects guest mode is ON
3. Calls `clearGuestSessionOnRestart()`
4. Clears `GUEST_CHANNEL_ID` and `GUEST_SESSION_ID`
5. Keeps `GUEST_MODE = 'true'` flag
6. User redirected to Guest Setup Screen
7. Must re-enter Channel ID or re-scan QR

### Converting Guest to Signed-In User

**Flow:**
1. Guest taps "Sign In to Save Plant"
2. Navigated to Google Sign-In Screen
3. Authenticates successfully
4. `resetGuestModeCompletely()` called:
   - Clears all guest mode flags
   - Sets Firebase user
5. Onboarding or dashboard based on `isFirstLogin`
6. Plant data synced to server (if enabled)

---

## Technical Details

### Guest Mode Storage (AsyncStorage)

```typescript
// Keys used
GUEST_MODE_KEY = 'plant_health_guest_mode'
GUEST_CHANNEL_ID_KEY = 'plant_health_guest_channel_id'
GUEST_SESSION_ID_KEY = 'plant_health_guest_session_id'
```

### Session ID Format

```typescript
sessionId = `guest_${timestamp}_${randomString}`
// Example: guest_1733049600000_a1b2c3d4e5
```

### LocalStorage vs Firebase

**Guest Mode (AsyncStorage Only):**
- Plant data
- Sensor readings
- User preferences
- Settings

**Signed-In (Firebase + AsyncStorage):**
- User profile
- Multiple plants
- Full history
- Notifications
- Server-side sync

---

## Haptics & Animations

### Haptics
- **Entry Screen:** Medium haptic on primary, light on secondary
- **Guest Setup:** Medium on mode switch, success on submit
- **Sign-In Screen:** Medium on button, success on auth, error on fail

### Animations
- **Entry Screen:** Fade-in on load (800ms)
- **Plant Symbol:** Breathing pulse (3-second cycle)
- **Glow Effect:** Pulsing opacity (coordinated with plant)
- **Transitions:** Smooth easing, no bounce

---

## Design Philosophy

This dual-path system achieves:

1. **Low Friction:** Users can try without sign-up
2. **Premium Feel:** No generic "login form" vibes
3. **Serious Intent:** Clear data persistence implications
4. **Choice:** Respects user preferences
5. **Minimalism:** No unnecessary UI elements
6. **Intentionality:** Every interaction has purpose

The Entry Screen feels like a "product decision" rather than an authentication barrier.

---

## Future Enhancements

- [ ] QR code scanning implementation (expo-camera)
- [ ] Guest to signed-in plant data migration
- [ ] Guest mode analytics
- [ ] Multiple guest sessions
- [ ] Guest access expiration (24-hour timeout)
- [ ] Guest access upgrade prompts
