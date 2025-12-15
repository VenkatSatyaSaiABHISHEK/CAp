# ThingSpeak Real-Time Data Integration Guide

## Overview

This guide explains how to integrate ThingSpeak real-time sensor data into your Expo React Native plant health dashboard. The system fetches sensor data every 15 seconds with smooth animated transitions and maps sensor values directly to visual effects.

**Key Features:**
- ✅ Real-time polling every 15 seconds
- ✅ Smooth animated transitions (no value jumping)
- ✅ Sensor-to-UI mapping (moisture, temperature, humidity, light, pump status)
- ✅ Dynamic health scoring
- ✅ Interactive overlays and gestures
- ✅ Error handling and retry logic

---

## Architecture

### Data Flow

```
ThingSpeak API
     ↓
[useSensorDataSync] Hook
     ↓
Animated Values (Reanimated)
     ↓
PlantVisualization + UI Components
     ↓
User sees smooth changes
```

### Component Structure

```
RealTimeDashboardScreen
├── useSensorDataSync()           ← Fetches every 15s
├── usePlantHealth()              ← Calculates health score
├── useDeviceMotion()             ← Parallax effect
├── PlantVisualization            ← Responds to sensor data
│   ├── Droop (moisture)
│   ├── Color warmth (temperature)
│   └── Glow (light)
├── SensorDataOverlay             ← Swipe-up details
└── AIExplanation                 ← Long-press info
```

---

## Real-Time Sensor Synchronization Hook

### `useSensorDataSync(config)`

Fetches sensor data from ThingSpeak and updates animated values smoothly.

#### Configuration

```typescript
interface SensorSyncConfig {
  channelId: string;              // ThingSpeak channel ID
  apiKey: string;                 // Read API key
  updateInterval?: number;         // ms, default: 15000 (15s)
  animationDuration?: number;     // ms, default: 800
  enableLogging?: boolean;        // Debug logging
}
```

#### Usage

```typescript
import { useSensorDataSync } from '@/src/hooks/useSensorDataSync';

function MyDashboard() {
  const { sensorState, refetch, animated } = useSensorDataSync({
    channelId: '2148082',
    apiKey: 'YOUR_API_KEY',
    updateInterval: 15000,
    enableLogging: true,
  });

  return (
    <View>
      {/* Sensor values update automatically */}
      <Text>Moisture: {sensorState.moisture}%</Text>
      <Text>Temperature: {sensorState.temperature}°C</Text>
      
      {/* Refresh manually */}
      <Button title="Refresh Now" onPress={refetch} />
    </View>
  );
}
```

#### Return Value

```typescript
{
  sensorState: {
    moisture: number;           // 0-100%
    temperature: number;        // °C
    humidity: number;           // 0-100%
    light: number;              // 0-100% or Lux
    pumpStatus: boolean;        // Pump on/off
    isLoading: boolean;
    lastError?: string;
    lastUpdated: string;        // ISO timestamp
    fetchCount: number;
  },
  
  // Animated values (use in Reanimated components)
  animated: {
    moisture: Animated.Shared<number>,
    temperature: Animated.Shared<number>,
    humidity: Animated.Shared<number>,
    light: Animated.Shared<number>,
  },
  
  // Manual control
  refetch: () => Promise<void>,
}
```

---

## Sensor-to-UI Mapping System

### Mapping Functions

The `sensorMapping.ts` utility defines how sensors affect the UI:

#### 1. Moisture → Droop Angle

```typescript
mapMoistureToDroppAngle(moisture: number): number
```

Maps soil moisture to plant droop angle:
- 0-20% moisture: -5° droop (critically wilted)
- 20-50% moisture: -2 to -0.5° droop (stressed)
- 50-80% moisture: 0° (healthy, upright)
- 80-100% moisture: +1 to +3° droop (hydrated, heavy)

**Effect:** Plant appears to wilt when dry, stands upright when healthy

```typescript
import { mapMoistureToDroppAngle } from '@/src/utils/sensorMapping';

const droopAngle = mapMoistureToDroppAngle(45); // -0.5°
```

#### 2. Temperature → Color Warmth

```typescript
mapTemperatureToColorWarmth(temperature: number): number
```

Maps temperature to color spectrum (-1 to +1):
- 0-10°C: -1 (cold blue/violet)
- 10-28°C: 0 (neutral green)
- 28-40°C: 0 to +1 (warm orange)
- 40-50°C: +1 (hot red)

**Effect:** Plant color shifts from blue (cold) to red (hot)

```typescript
const warmth = mapTemperatureToColorWarmth(25); // 0 (green)
const color = colorFromWarmth(warmth);          // "rgb(102, 77, 51)"
```

#### 3. Humidity → Background Softness

```typescript
mapHumidityToBackgroundSoftness(humidity: number): number
```

Maps humidity to blur/softness (0-1):
- 0-30% humidity: 0 (hard edges, crisp)
- 30-50% humidity: 0 to 0.4 (softening)
- 50-70% humidity: 0.4 to 0.6 (optimal)
- 70-100% humidity: 0.6 to 1 (maximum softness, 20px blur)

**Effect:** Background becomes softer/blurrier in humid conditions

```typescript
const softness = mapHumidityToBackgroundSoftness(65); // 0.5
const blurRadius = blurRadiusFromSoftness(softness);  // 10px
```

#### 4. Light → Glow Intensity

```typescript
mapLightToGlowIntensity(light: number): number
```

Maps light level to glow effect (0-1):
- 0-10% light: 0 (no glow, dark)
- 10-50% light: 0 to 0.5 (dim, shadowed)
- 50-100% light: 0.5 to 1 (bright, vibrant)

**Effect:** Plant has more glow/shadow when light is brighter

```typescript
const glowIntensity = mapLightToGlowIntensity(75); // 0.75
const shadowOpacity = shadowOpacityFromGlow(glowIntensity); // 0.675
```

### Calculate All Mappings at Once

```typescript
import { calculateUIParameters } from '@/src/utils/sensorMapping';

const uiParams = calculateUIParameters(
  moisture = 55,
  temperature = 22,
  humidity = 65,
  light = 75,
  pumpStatus = false
);

// Result:
{
  droopAngle: 0,              // -5 to +5 degrees
  colorWarmth: 0,             // -1 to +1
  backgroundSoftness: 0.5,    // 0-1
  glowIntensity: 0.75,        // 0-1
  pumpAnimationActive: false,
}
```

---

## PlantVisualization Component Updates

The `PlantVisualization` component now responds to real-time sensor data:

### Props

```typescript
interface PlantVisualizationProps {
  health: PlantHealthStatus;          // 'healthy' | 'warning' | 'critical'
  healthScore: number;                // 0-100
  motion: DeviceMotion;               // Device tilt for parallax
  sensorData?: {                      // Optional real-time sensor data
    moisture?: number;                // 0-100%
    temperature?: number;             // °C
    light?: number;                   // 0-100%
  };
}
```

### Usage with Real-Time Data

```typescript
import { PlantVisualization } from '@/src/components/PlantVisualization';
import { useSensorDataSync } from '@/src/hooks/useSensorDataSync';

function Dashboard() {
  const { sensorState } = useSensorDataSync({ channelId, apiKey });
  const motion = useDeviceMotion(0.3);
  const health = usePlantHealth(sensorState);

  return (
    <PlantVisualization
      health={health.status}
      healthScore={health.score}
      motion={motion}
      sensorData={{
        moisture: sensorState.moisture,        // Updates every 15s
        temperature: sensorState.temperature,
        light: sensorState.light,
      }}
    />
  );
}
```

### Visual Responses

1. **Droop Angle (Moisture)**
   - Leaf droops when moisture is low (<50%)
   - Straightens when well-watered (50-100%)
   - Animation duration: 1000ms for smooth transition

2. **Color (Health Status)**
   - Green: Healthy (score ≥75)
   - Orange: Warning (50-75)
   - Red: Critical (<50)
   - Smooth color transition when health changes

3. **Glow & Softness (Light + Humidity)**
   - Brighter and sharper in bright, dry conditions
   - Softer and dimmer in low light or high humidity
   - Subtle effect that enhances overall feel

---

## RealTimeDashboardScreen

Complete ready-to-use dashboard with all integration:

### Usage

```typescript
import { RealTimeDashboardScreen } from '@/src/screens/RealTimeDashboardScreen';

function App() {
  return (
    <RealTimeDashboardScreen
      plantName="Monstera"
      channelId="2148082"
      apiKey="YOUR_READ_API_KEY"
      onRefresh={async () => {
        // Optional: Custom refresh logic
      }}
    />
  );
}
```

### Features Included

✅ Real-time sensor sync (every 15s)  
✅ Smooth animated transitions  
✅ Health score calculation  
✅ Interactive plant visualization  
✅ Swipe-up sensor data overlay  
✅ Long-press AI explanations  
✅ Pull-to-refresh  
✅ Device motion parallax  
✅ Error handling & loading states  

---

## ThingSpeak API Field Mapping

By default, ThingSpeak fields map to sensors as:

```
Field 1 → Temperature
Field 2 → Humidity
Field 3 → Soil Moisture
Field 4 → Light Level
Field 5-8 → Custom (e.g., Pump Status)
```

### Custom Field Mapping

If your ThingSpeak setup uses different fields, modify `thingSpeakService.ts`:

```typescript
// In fetchLatestSensorData()
const feed = result.feeds[0];

// Customize mapping:
const sensorData: SensorData = {
  temperature: parseFloat(feed.field1),   // ← Temperature field
  humidity: parseFloat(feed.field2),       // ← Humidity field
  moisture: parseFloat(feed.field3),       // ← Moisture field
  light: parseFloat(feed.field4),          // ← Light field
  pumpStatus: feed.field5 === '1',        // ← Pump status (0/1)
  timestamp: feed.created_at,
};
```

---

## Smooth Animation Strategy

### Why Values Don't Jump

The system uses **Reanimated 3** shared values with `withTiming`:

```typescript
// When sensor value changes:
animatedValue.value = withTiming(newValue, {
  duration: 800,           // 800ms transition
  easing: Easing.inOut(Easing.ease),
});
```

This creates smooth interpolation from current to new value over 800ms.

### Customizing Animation Duration

```typescript
const { sensorState, animated } = useSensorDataSync({
  channelId,
  apiKey,
  animationDuration: 1200,  // Slower: 1.2 seconds
});

// Or faster:
animationDuration: 400,     // Faster: 0.4 seconds
```

### Max Animation Timing

```
Animation Duration = 800ms (default)
Update Interval = 15s (15000ms)
Result: Values smoothly change over 0.8s, then stay stable for ~14s
```

---

## Performance Optimization

### 1. Reduce Polling Frequency (If Needed)

```typescript
// Instead of every 15 seconds:
useSensorDataSync({
  updateInterval: 30000,  // 30 seconds
});

// Or more frequent:
updateInterval: 5000,    // 5 seconds
```

**Trade-off:** More frequent = more API calls = higher bandwidth

### 2. Lazy Load Overlays

```typescript
{showOverlay && <SensorDataOverlay ... />}
```

### 3. Memoize Components

```typescript
export const PlantVisualization = React.memo(PlantVisualization);
```

### 4. Reduce Animation Complexity

```typescript
// Simpler easing = faster render
easing: Easing.linear,  // Instead of Easing.inOut()
```

---

## Error Handling

### Network Errors

```typescript
const { sensorState } = useSensorDataSync({ ... });

if (sensorState.lastError) {
  return (
    <View>
      <Text>Error: {sensorState.lastError}</Text>
      <Button onPress={refetch} title="Retry" />
    </View>
  );
}
```

### Invalid Credentials

```typescript
if (!channelId || !apiKey) {
  return <Text>Please provide ThingSpeak credentials</Text>;
}
```

### Missing Data

```typescript
if (!sensorState.lastUpdate || sensorState.isLoading) {
  return <ActivityIndicator />;
}
```

---

## Testing Sensor Data Integration

### Mock Data

```typescript
// For testing without real ThingSpeak:
const mockMetrics: PlantHealthMetrics = {
  moisture: 55,
  temperature: 22,
  humidity: 65,
  light: 75,
  lastUpdated: new Date().toISOString(),
};

// Use directly instead of useSensorDataSync()
const health = usePlantHealth(mockMetrics);
```

### Debug Logging

```typescript
const { sensorState } = useSensorDataSync({
  channelId,
  apiKey,
  enableLogging: true,  // Console logs all updates
});
```

### Manual Refresh

```typescript
const { refetch } = useSensorDataSync({ ... });

// Trigger fetch manually:
<Button title="Refresh Now" onPress={refetch} />
```

---

## ThingSpeak API Details

### Fetch Latest Data Endpoint

```
GET https://api.thingspeak.com/channels/{CHANNEL_ID}/feeds.json
    ?api_key={READ_API_KEY}
    &results=1
```

**Response:**

```json
{
  "channel": {
    "id": 2148082,
    "name": "Plant Sensor Data",
    "field1": "Temperature",
    "field2": "Humidity",
    "field3": "Moisture",
    "field4": "Light"
  },
  "feeds": [
    {
      "entry_id": 1234567,
      "created_at": "2024-12-15T10:30:00Z",
      "field1": "22.5",    // Temperature
      "field2": "65.2",    // Humidity
      "field3": "55.8",    // Moisture
      "field4": "780.0"    // Light
    }
  ]
}
```

### Supported Query Parameters

```typescript
// Limit results:
results=1              // Latest 1 entry
results=100           // Latest 100 entries

// Time range:
days=7                // Last 7 days
minutes=60            // Last 60 minutes

// Sorting:
&order=desc           // Descending (latest first)
&order=asc            // Ascending (oldest first)
```

---

## Integration Checklist

- [ ] ThingSpeak channel created with sensor fields
- [ ] Read API key obtained
- [ ] `RealTimeDashboardScreen` imported in your app
- [ ] Channel ID and API key provided as props
- [ ] `useSensorDataSync` hook integrated
- [ ] Animations tested on physical device
- [ ] Network error handling implemented
- [ ] Pull-to-refresh working
- [ ] Sensor data mapping verified
- [ ] Plant visualization responds to sensor changes
- [ ] Health score updates correctly
- [ ] Overlays work (swipe, long-press)
- [ ] Performance profiled (60fps during updates)

---

## Common Issues

### Issue: Data not updating

**Check:**
1. Channel ID and API key are correct
2. ThingSpeak channel has recent data
3. Network connectivity is working
4. `enableLogging: true` shows fetch attempts

```typescript
const { sensorState } = useSensorDataSync({
  enableLogging: true,  // Watch console
});

// Console should show:
// [SensorDataSync] Fetching data...
// [SensorDataSync] Data fetched successfully
```

### Issue: Animated values not smooth

**Check:**
1. Increase `animationDuration`:
   ```typescript
   animationDuration: 1200,  // 1.2 seconds
   ```

2. Use gentler easing:
   ```typescript
   // In useSensorDataSync source
   easing: Easing.inOut(Easing.ease),
   ```

### Issue: App crashes on sensor update

**Check:**
1. Validate sensor data bounds:
   ```typescript
   moisture: Math.max(0, Math.min(100, data.moisture))
   ```

2. Check for NaN values:
   ```typescript
   if (isNaN(sensorValue)) return defaultValue;
   ```

### Issue: Pump status not working

**Add custom mapping:**
```typescript
// In thingSpeakService.ts
case 5:
  sensorData.pumpStatus = feed[fieldKey] === '1';
  break;
```

---

## Advanced Customization

### Custom Sensor Ranges

```typescript
// In sensorMapping.ts
export function mapMoistureToDroppAngle(moisture: number): number {
  // Customize ranges for your plant type
  if (moisture < 25) return -5;      // Very dry
  if (moisture < 50) return -1;      // Dry
  if (moisture < 75) return 0;       // Optimal
  return 2;                          // Wet
}
```

### Custom Colors

```typescript
// In plant.ts
export const HEALTH_CONFIG: Record<PlantHealthStatus, ...> = {
  healthy: {
    primary: '#10B981',    // Your color
    secondary: '#059669',
    // ...
  },
};
```

### Different Update Intervals by Scenario

```typescript
// Fast updates during critical state
const interval = healthScore < 50 ? 5000 : 15000;

const { sensorState } = useSensorDataSync({
  updateInterval: interval,  // Dynamic!
});
```

---

## Support & Resources

**ThingSpeak Documentation:**
- https://www.mathworks.com/help/thingspeak/

**React Native Reanimated:**
- https://docs.swmansion.com/react-native-reanimated/

**Expo Sensors:**
- https://docs.expo.dev/versions/latest/sdk/sensors/

---

**Last Updated:** December 15, 2024  
**Status:** ✅ Production Ready  
**Type Safety:** ✅ 100% TypeScript
