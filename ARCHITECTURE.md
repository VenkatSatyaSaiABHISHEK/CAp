# 📊 Connect Your Plant - Feature Architecture Overview

## Component Hierarchy

```
App (Expo Router)
│
├── app/index.tsx (RootScreen)
│   └── Router Logic (isFirstLogin check)
│
├── app/_layout.tsx (RootLayout)
│   ├── SafeAreaProvider
│   ├── AuthProvider (useAuth context)
│   └── Stack (Expo Router navigation)
│
├── app/auth/
│   └── index.tsx → SignInScreen
│       └── Google Sign-In Flow
│
├── app/onboarding/
│   └── index.tsx → ConnectPlantScreen ⭐ NEW
│       ├── QRScanner (Tab 1) ⭐ NEW
│       │   ├── CameraView (expo-camera)
│       │   ├── Animated Beam (Animated API)
│       │   └── Barcode Scanner (expo-barcode-scanner)
│       │
│       └── ManualEntry (Tab 2) ⭐ NEW
│           ├── Channel ID Input
│           ├── API Key Input
│           └── Help Section
│
└── app/dashboard/
    └── index.tsx → DashboardScreen
        └── Plant List (displays devices)
```

## Service Layer

```
Services (src/services/)
│
├── firebase.ts
│   └── Firebase Initialization
│       ├── Auth instance
│       └── Firestore DB instance
│
├── authService.ts
│   ├── googleSignIn() ✅ FIXED
│   ├── googleSignInSilently()
│   └── googleSignOut()
│
├── userService.ts ✅ ENHANCED
│   ├── getOrCreateUserProfile()
│   ├── completeFirstLogin()
│   ├── getUserProfile()
│   ├── addPlantToUser()
│   └── addPlant() ⭐ NEW - Core persistence
│       └── Creates users/{uid}/plants/{plantId}
│
└── thingSpeakService.ts ⭐ NEW
    ├── parseQRCode() - Parse "channelId|apiKey"
    ├── validateThingSpeakCredentials() - Check API
    ├── fetchLatestSensorData() - Get readings
    ├── testThingSpeakConnection() - Retry logic
    ├── PlantDevice (interface)
    └── SensorData (interface)
```

## Component API

### ConnectPlantScreen
```typescript
interface Props {
  // No props - uses useAuth hook
}

Features:
- Tab-based UI (QR | Manual)
- Success handler with Firestore write
- Loading state management
- Haptic feedback integration
- Router navigation control

Flow:
1. User sees tabs
2. Selects QR or Manual
3. Validates credentials
4. Calls handleSuccess()
5. Saves to Firestore
6. Navigates to dashboard
```

### QRScanner
```typescript
interface Props {
  onSuccess: (channelId: string, apiKey: string, channelName: string) => void
  onCancel: () => void
}

Features:
- Camera permission handling
- Animated scanning beam (2s cycle)
- Flash toggle
- Barcode detection
- Auto-validation via ThingSpeak
- Haptic feedback

Flow:
1. Request camera permission
2. Show camera feed
3. Detect QR code
4. Parse and validate
5. Call onSuccess() with credentials
```

### ManualEntry
```typescript
interface Props {
  onSuccess: (channelId: string, apiKey: string, channelName: string) => void
  onCancel: () => void
}

Features:
- Two input fields
- Real-time validation
- Help text & info cards
- Keyboard-aware layout
- Haptic feedback on action

Flow:
1. User enters credentials
2. Real-time validation
3. User presses Connect
4. Validates via ThingSpeak
5. Call onSuccess() on success
```

### thingSpeakService
```typescript
// Core Functions
parseQRCode(data: string): { channelId: string, apiKey: string } | null
validateThingSpeakCredentials(channelId: string, apiKey: string): Promise<ChannelInfo>
fetchLatestSensorData(channelId: string, apiKey: string): Promise<SensorData>
testThingSpeakConnection(channelId: string, apiKey: string, retries?: number): Promise<ValidationResult>

// Interfaces
interface PlantDevice {
  channelId: string
  apiKey: string
  channelName: string
  fields: string[]
  createdAt: number
  lastSyncedAt: number
  sensorData?: SensorData
}

interface SensorData {
  temperature?: number
  humidity?: number
  light?: number
  moisture?: number
  timestamp: string
  [key: string]: any
}
```

## State Management

### ConnectPlantScreen State
```typescript
const [activeTab, setActiveTab] = useState<'qr' | 'manual'>('qr')
const [connecting, setConnecting] = useState(false)

QRScanner State:
- [scanned, setScanned] - Prevent duplicate scans
- [validating, setValidating] - Show loading
- [flashOn, setFlashOn] - Toggle torch
- [permission, requestPermission] - Camera permission

ManualEntry State:
- [channelId, setChannelId] - User input
- [apiKey, setApiKey] - User input
- [validating, setValidating] - Validation state
- [channelIdError, setChannelIdError] - Error message
- [apiKeyError, setApiKeyError] - Error message
```

## Error Handling Chain

```
User Input
    ↓
Format Validation (Client)
    ├─ QR: Parse format "channelId|apiKey"
    └─ Manual: Check lengths, characters
    ↓
API Validation (Server)
    ├─ testThingSpeakConnection()
    ├─ Retry 3 times on network failure
    └─ Return { connected, error, channelInfo }
    ↓
Success Path:
    ├─ fetchLatestSensorData()
    ├─ Create PlantDevice object
    ├─ userService.addPlant()
    ├─ router.replace('/dashboard')
    └─ Haptic success notification
    
Failure Path:
    ├─ Alert user with error message
    ├─ Haptic error notification
    ├─ Allow retry
    └─ Stay on screen
```

## Firestore Data Structure

```
users/{userId}/
├── uid: string
├── email: string
├── displayName: string
├── photoURL?: string
├── isFirstLogin: boolean
├── createdAt: number
├── plants: string[] (array of plant IDs)
│
└── plants/{plantId}/ (subcollection)
    ├── channelId: string
    ├── apiKey: string
    ├── channelName: string
    ├── fields: string[]
    ├── createdAt: number (when connected)
    ├── lastSyncedAt: number
    ├── sensorData: SensorData
    └── addedAt: number (document creation)
```

## Navigation Flow

```
SplashScreen (loading)
    ↓ (auth check)
    ├─ user exists && isFirstLogin = true
    │  └─ /onboarding (ConnectPlantScreen)
    │     ├─ QR Tab
    │     ├─ Manual Tab
    │     └─ Success → /dashboard (router.replace)
    │
    ├─ user exists && isFirstLogin = false
    │  └─ /dashboard (DashboardScreen)
    │
    └─ user null
       └─ /auth (SignInScreen)
```

## Animation & Haptics

### QRScanner Animations
```typescript
// Scanning Beam Animation
const beamPosition = useRef(new Animated.Value(0)).current

Animated.loop(
  Animated.sequence([
    Animated.timing(beamPosition, { toValue: SCANNER_SIZE }),
    Animated.timing(beamPosition, { toValue: 0 })
  ])
)

// Border Pulse
Animated.loop(
  Animated.sequence([
    Animated.timing(borderColor, { toValue: 1 }),
    Animated.timing(borderColor, { toValue: 0.5 })
  ])
)
```

### Haptic Feedback Pattern
```typescript
// Button Press
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

// Scan/Validation Start
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

// Success
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

// Error
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
```

## Type Safety

All components fully typed with TypeScript strict mode:

```typescript
// Props
interface ConnectPlantScreenProps {}
interface QRScannerProps { onSuccess: (...) => void; onCancel: () => void }
interface ManualEntryProps { onSuccess: (...) => void; onCancel: () => void }

// Service Returns
interface PlantDevice { channelId: string; ... }
interface SensorData { temperature?: number; ... }
interface ChannelInfo { id: string; name: string; ... }
interface ValidationResult { connected: boolean; error?: string; ... }

// State Variables
const [connecting, setConnecting] = useState<boolean>(false)
const [activeTab, setActiveTab] = useState<TabType>('qr')
```

## Performance Characteristics

| Aspect | Optimization |
|--------|--------------|
| Animations | Hardware-accelerated (Animated API) |
| Re-renders | Proper state isolation per component |
| Camera | Permission caching, single CameraView |
| Network | Retry logic (3x), timeout handling |
| Database | Single write on success, subcollection |
| Memory | Cleanup on unmount, proper hooks |

## Configuration

### Environment Variables
```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...
```

### Theme Constants
```typescript
Colors:
- Primary: #4CAF50 (green)
- Dark: #0F1419 (midnight blue)
- Light: #aaa (light gray)

Spacing (8px grid):
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px

Font Sizes:
- sm: 12px
- md: 16px
- lg: 20px
- xl: 24px
```

## Validation Logic

### QR Code Validation
```
Input: "123456|abc123def456ghi"
  ↓
Parse: split('|')
  ↓
Validate: [0].length > 0 && [1].length > 0
  ↓
API Check: testThingSpeakConnection()
  ↓
Result: { connected, channelInfo, error }
```

### Manual Input Validation
```
Channel ID:
- Must be numeric
- Must match /^\d+$/

API Key:
- Must be >= 16 characters
- No specific format (ThingSpeak varies)

Real-time Display:
- Show error below input as user types
- Enable/disable connect button
```

## Testing Strategy

```
Unit Tests (per component):
✓ QRScanner camera permission handling
✓ ManualEntry input validation
✓ thingSpeakService API calls

Integration Tests:
✓ Full flow from scan to dashboard
✓ Error recovery paths
✓ Firestore persistence

Manual Testing:
✓ Camera functionality
✓ QR scanning with various codes
✓ Manual entry with edge cases
✓ Network failure scenarios
✓ Device back button behavior
```

---

## Summary

This architecture provides a clean, type-safe, performant implementation of the Connect Your Plant feature. The modular design allows easy testing, maintenance, and future enhancements.

**Key Strengths:**
- ✅ Clear separation of concerns (screens, components, services)
- ✅ Type-safe throughout (TypeScript strict mode)
- ✅ Robust error handling with user feedback
- ✅ Smooth animations and haptic feedback
- ✅ Seamless Firestore integration
- ✅ Proper navigation flow control

**Ready for Production** 🚀

