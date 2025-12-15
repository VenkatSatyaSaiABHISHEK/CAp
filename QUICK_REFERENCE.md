# 🚀 Quick Reference - Connect Your Plant Feature

## One-Minute Overview

The **Connect Your Plant** feature allows users to link their ThingSpeak IoT devices to the app through:
1. **QR Code Scanning** - Scan device QR code with camera
2. **Manual Entry** - Type channel ID and API key

Device data is validated against ThingSpeak API and saved to Firestore for persistent access.

## File Locations

```
src/screens/
  └── ConnectPlantScreen.tsx          ← Main UI orchestrator

src/components/
  ├── QRScanner.tsx                   ← Camera QR scanner
  └── ManualEntry.tsx                 ← Manual form

src/services/
  ├── thingSpeakService.ts            ← API integration
  └── userService.ts                  ← Firestore persistence

app/onboarding/
  └── index.tsx                       ← Entry point
```

## Key Code Snippets

### Using ConnectPlantScreen
```typescript
// Already wired in app/onboarding/index.tsx
import { ConnectPlantScreen } from '@/src/screens/ConnectPlantScreen';

export default function OnboardingPage() {
  return <ConnectPlantScreen />;
}
```

### QR Code Format
```
Format: channelId|apiKey
Example: 123456|abc123def456ghi789
```

### Validate ThingSpeak Credentials
```typescript
import { testThingSpeakConnection } from '@/src/services/thingSpeakService';

const result = await testThingSpeakConnection('123456', 'abc123def456');

if (result.connected) {
  console.log('Device:', result.channelInfo.name);
} else {
  console.error('Error:', result.error);
}
```

### Save Device to Firestore
```typescript
import { userService } from '@/src/services/userService';
import type { PlantDevice } from '@/src/services/thingSpeakService';

const device: PlantDevice = {
  channelId: '123456',
  apiKey: 'abc123def456',
  channelName: 'My Device',
  fields: [],
  createdAt: Date.now(),
  lastSyncedAt: Date.now(),
};

const plantId = await userService.addPlant(userId, device);
```

### Fetch Sensor Data
```typescript
import { fetchLatestSensorData } from '@/src/services/thingSpeakService';

const result = await fetchLatestSensorData('123456', 'abc123def456');

if (result.success && result.data) {
  console.log('Temperature:', result.data.temperature);
  console.log('Humidity:', result.data.humidity);
}
```

## Common Tasks

### Add New Sensor Field Mapping
Edit `thingSpeakService.ts`:
```typescript
const sensorMapping: { [key: string]: string } = {
  '1': 'temperature',
  '2': 'humidity',
  '3': 'light',
  '4': 'moisture',
  '5': 'co2',  // ← Add new mapping
};
```

### Customize Validation Rules
Edit `ManualEntry.tsx`:
```typescript
const validateChannelId = (id: string): boolean => {
  // Change validation logic here
  return /^\d{1,8}$/.test(id);  // Custom regex
};
```

### Change Animation Speed
Edit `QRScanner.tsx`:
```typescript
const ANIMATION_DURATION = 1000; // Change from 2000

Animated.loop(
  Animated.sequence([
    Animated.timing(beamPosition, { 
      toValue: SCANNER_SIZE,
      duration: ANIMATION_DURATION  // ← Here
    }),
  ])
);
```

### Adjust Theme Colors
Edit `src/constants/theme.ts`:
```typescript
export const Colors = {
  primary: '#4CAF50',      // Green accent
  dark: '#0F1419',         // Dark background
  // Modify these...
};
```

## API Reference

### thingSpeakService

#### `parseQRCode(data: string)`
```typescript
// Input: "123456|abc123"
// Returns: { channelId: "123456", apiKey: "abc123" }
```

#### `validateThingSpeakCredentials(channelId: string, apiKey: string)`
```typescript
// Validates credentials and returns channel info
// Returns: { id, name, fields, lastUpdate }
```

#### `fetchLatestSensorData(channelId: string, apiKey: string)`
```typescript
// Gets latest sensor readings
// Returns: { success: boolean, data: SensorData | null }
```

#### `testThingSpeakConnection(channelId: string, apiKey: string, retries?: number)`
```typescript
// Tests connection with retry logic
// Returns: { connected: boolean, channelInfo?, error?: string }
```

### userService

#### `addPlant(userId: string, device: PlantDevice)`
```typescript
// Saves device to Firestore and marks first login complete
// Returns: plantId
// Creates: users/{userId}/plants/{plantId}
```

#### `getUserProfile(userId: string)`
```typescript
// Gets user profile from Firestore
// Returns: UserProfile | null
```

## Type Definitions

```typescript
interface PlantDevice {
  channelId: string;
  apiKey: string;
  channelName: string;
  fields: string[];
  createdAt: number;
  lastSyncedAt: number;
  sensorData?: SensorData;
}

interface SensorData {
  temperature?: number;
  humidity?: number;
  light?: number;
  moisture?: number;
  timestamp: string;
  [key: string]: any;
}

interface ChannelInfo {
  id: string;
  name: string;
  fields: string[];
  lastUpdate: string;
}
```

## Navigation

```typescript
import { router } from 'expo-router';

// Navigate to dashboard
router.replace('/dashboard');

// Go back
router.back();
```

## Hooks

```typescript
import { useAuth } from '@/src/hooks/useAuth';

const { user, isLoading, isFirstLogin } = useAuth();
```

## Debugging

### Enable Console Logging
```typescript
// In thingSpeakService.ts
console.log('Validating:', channelId, apiKey);
console.error('Connection failed:', error);
```

### Check Firestore
```typescript
// In Firebase Console
// Path: users/{userId}/plants/{plantId}
// Should show PlantDevice object
```

### Test ThingSpeak API
```bash
# Replace with real credentials
curl -X GET "https://api.thingspeak.com/channels/123456.json?api_key=abc123def456"
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Camera permission denied | Check iOS/Android settings, request again |
| QR code won't scan | Ensure QR contains `channelId\|apiKey` format |
| ThingSpeak validation fails | Verify channel exists, check API key validity |
| Data not saved to Firestore | Check user is authenticated, check security rules |
| Haptics not working | Device may not support haptics, check expo-haptics |
| Navigation goes back | Use `router.replace()` not `router.push()` |

## Performance Tips

1. **Reuse instances**: Don't recreate service functions
2. **Memoize callbacks**: Use `useCallback()` for event handlers
3. **Lazy load**: Only fetch sensor data when needed
4. **Cache permissions**: Store camera permission state
5. **Batch Firestore**: Write device + mark first login together

## Security Notes

- API keys stored in Firestore (could add Cloud Functions encryption)
- Camera permission required for QR scanner
- User isolation via UID in Firestore paths
- All API calls use HTTPS to ThingSpeak

## Testing Checklist

- [ ] Can scan valid QR codes
- [ ] Can enter credentials manually
- [ ] Validation shows proper errors
- [ ] Can retry on failure
- [ ] Device saves to Firestore
- [ ] Navigates to dashboard on success
- [ ] isFirstLogin flag is updated
- [ ] Haptic feedback plays
- [ ] Camera permissions work on both platforms
- [ ] Works with different ThingSpeak channels

## Next Steps

1. **Test** - Run on actual devices with ThingSpeak channels
2. **Enhance** - Add device editing/deletion features
3. **Visualize** - Display sensor data on dashboard
4. **Monitor** - Add data refresh and notifications
5. **Scale** - Support multiple devices per user

## Support Resources

- [ThingSpeak API Docs](https://thingspeak.com/docs/api)
- [Expo Camera Docs](https://docs.expo.dev/versions/latest/sdk/camera/)
- [Expo Barcode Scanner](https://docs.expo.dev/versions/latest/sdk/bar-code-scanner/)
- [Firebase Firestore](https://firebase.google.com/docs/firestore)
- [Expo Router](https://docs.expo.dev/routing/introduction/)

---

**Need help?** Check the full documentation in:
- `ARCHITECTURE.md` - System design overview
- `PLANT_CONNECTION_COMPLETE.md` - Detailed feature docs
- Source code comments in each file

