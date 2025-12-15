# Atmospheric Environment V2 - Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│              PremiumShell (Navigation)                   │
│  ┌──────────────────────────────────────────────────┐   │
│  │   AtmosphericEnvironmentV2 (Core Interface)      │   │
│  │  ┌──────────────────────────────────────────┐   │   │
│  │  │  LinearGradient (Weather-modulated)      │   │   │
│  │  │  ┌────────────────────────────────────┐  │   │   │
│  │  │  │  ScrollView (Parallax enabled)    │  │   │   │
│  │  │  │  ┌──────────────────────────────┐ │  │   │   │
│  │  │  │  │ AbstractPlant (Gesture)      │ │  │   │   │
│  │  │  │  │ ✓ Organic forms (4 layers)   │ │  │   │   │
│  │  │  │  │ ✓ Health aura (colored)      │ │  │   │   │
│  │  │  │  │ ✓ Stress shimmer             │ │  │   │   │
│  │  │  │  │ ✓ Breathing animation        │ │  │   │   │
│  │  │  │  │ ✓ Parallax (-40px on scroll) │ │  │   │   │
│  │  │  │  │ ✓ Long-press gesture         │ │  │   │   │
│  │  │  │  └──────────────────────────────┘ │  │   │   │
│  │  │  │                                    │  │   │   │
│  │  │  │  StatusBreath (Top center)        │  │   │   │
│  │  │  │  ✓ Synchronized breathing        │  │   │   │
│  │  │  │  ✓ Health-based color           │  │   │   │
│  │  │  └────────────────────────────────────┘  │   │   │
│  │  │                                          │   │   │
│  │  │  ContextualInsight (Hidden by default)  │   │   │
│  │  │  ✓ Appears on long-press               │   │   │
│  │  │  ✓ Auto-hides after 4s                 │   │   │
│  │  │  ✓ Calm messaging (no AI announce)     │   │   │
│  │  │                                          │   │   │
│  │  │  Environment Info (Bottom labels)       │   │   │
│  │  │  ✓ Weather label                       │   │   │
│  │  │  ✓ Condition label                     │   │   │
│  │  └──────────────────────────────────────────┘   │   │
│  │                                                  │   │
│  │  Navigation System (Invisible)                  │   │
│  │  ✓ Bottom-left dot → /insights                │   │
│  │  ✓ Bottom-right dot → /settings              │   │
│  │  ✓ Top-right menu → Navigation               │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
       ↓
   ┌───────────────────────────────────────────┐
   │  calmMLInsights Service                    │
   │  ┌─────────────────────────────────────┐  │
   │  │ generateInsight()                   │  │
   │  │ - Moisture trend                    │  │
   │  │ - Light pattern                     │  │
   │  │ - Temperature stress                │  │
   │  │ - Recovery sign                     │  │
   │  │ - Default: "Conditions are stable"  │  │
   │  │                                      │  │
   │  │ getContextualInsight()              │  │
   │  │ - Only reveals on user focus        │  │
   │  │ - No AI announcement                │  │
   │  │ - Calm language enforced            │  │
   │  └─────────────────────────────────────┘  │
   └───────────────────────────────────────────┘
```

## Data Flow

```
User Long-Press
    ↓
GestureDetector.LongPress()
    ↓
Haptics.impactAsync(Light)
    ↓
getContextualInsight(health, moisture, light, temp, condition)
    ↓
calmMLInsights.generateInsight()
    ↓
formatInsightMessage() → Calm message
    ↓
ContextualInsight.visible = true
    ↓
Animated.withTiming(opacity: 0 → 1, 380ms)
    ↓
Display message in UI
    ↓
setTimeout(4000ms)
    ↓
Animated.withTiming(opacity: 1 → 0, 380ms)
    ↓
ContextualInsight.visible = false
```

## State Management

```
AtmosphericEnvironmentV2 State:
├── scrollProgress (SharedValue<number>)
│   └── Used for parallax calculation
│
├── insightVisible (boolean)
│   └── Controls ContextualInsight display
│
├── insight (string)
│   └── Current insight message
│
├── health (number)
│   └── 0-100 (mock: 76)
│   └── Affects: aura color, stress shimmer, breathing
│
├── moisture (number)
│   └── 0-100 (mock: 55)
│   └── Used in insight generation
│
├── light (number)
│   └── 0-100 (mock: 45)
│   └── Used in insight generation
│
├── temperature (number)
│   └── Celsius (mock: 22)
│   └── Used in insight generation
│
├── weather (Weather)
│   └── 'clear' | 'rainy' | 'cloudy' | 'hot'
│   └── Changes every 8 seconds
│   └── Affects: gradient, motion speed, opacity
│
└── condition ('stable' | 'improving' | 'declining')
    └── Used in insight generation
    └── Displayed at bottom
```

## Component Hierarchy

```
SafeAreaView
├── LinearGradient (weather-modulated colors)
├── View (status container)
│   └── StatusBreath (animated dot)
├── ScrollView (with parallax handler)
│   └── AbstractPlant
│       ├── GestureDetector
│       │   └── LongPressGesture
│       └── Animated.View (parallax + scale + opacity)
│           ├── View (aura)
│           ├── View (primary form)
│           ├── View (secondary form 1)
│           ├── View (secondary form 2)
│           ├── View (stress shimmer)
│           └── Text (long-press hint)
├── Animated.View (insight container)
│   ├── View (visual indicator dots & bar)
│   └── Text (insight message)
└── View (environment info)
    ├── Text (weather label)
    └── Text (condition label)
```

## Animation Orchestration

```
Plant Breathing Cycle:
├── useSharedValue(1) → breatheScale
├── withRepeat(
│   withSequence(
│       withTiming(1.08, {
│           duration: baseDuration/2,
│           easing: inOut(ease)
│       }),
│       withTiming(1, {
│           duration: baseDuration/2,
│           easing: inOut(ease)
│       })
│   ),
│   -1,  // infinite repeat
│   true // reverse
)
└── baseDuration = 4500 + weatherFactor + stressFactor

Status Breath Cycle:
├── useSharedValue(1) → scaleValue
├── withRepeat(
│   withSequence(
│       withTiming(1.2, {duration: 2250}),
│       withTiming(1, {duration: 2250})
│   ),
│   -1,
│   true
)
└── Synchronized: 2.25s × 2 = 4.5s (matches plant)

Parallax:
├── useAnimatedScrollHandler()
├── scrollProgress = scrollY / maxScroll
└── plant.translateY = interpolate(
    scrollProgress,
    [0, 1],
    [0, -40],
    CLAMP
)

Insight Fade:
├── opacity: 0 (hidden)
├── Long-press: withTiming(1, {duration: 380})
├── Display: 4000ms
└── Auto-hide: withTiming(0, {duration: 380})
```

## Weather System Logic

```
Weather Cycle (Every 8 seconds):
├── clear
│   ├── colors.base: ['#0a0e27', '#1a2d4f']
│   ├── colors.accent: '#4facfe'
│   ├── opacity factor: 1.0
│   └── breathing factor: 0
│
├── rainy
│   ├── colors.base: ['#0f1419', '#1a2a3a']
│   ├── colors.accent: '#2a4a6a'
│   ├── opacity factor: -0.15
│   └── breathing factor: -800ms (slower)
│
├── cloudy
│   ├── colors.base: ['#0d0f1a', '#1f2d3d']
│   ├── colors.accent: '#3a5a7a'
│   ├── opacity factor: 0
│   └── breathing factor: 0
│
└── hot
    ├── colors.base: ['#1a0e0a', '#3d1f0f']
    ├── colors.accent: '#ff6b3d'
    ├── opacity factor: 0
    └── breathing factor: +600ms (faster)
```

## Health System Logic

```
Aura Color Mapping:
├── health > 70%
│   ├── color: #4ade80 (green)
│   ├── feeling: calm, thriving
│   └── stress shimmer: invisible
│
├── health 40-70%
│   ├── color: #facc15 (amber)
│   ├── feeling: declining
│   └── stress shimmer: subtle
│
└── health < 40%
    ├── color: #ef4444 (red)
    ├── feeling: stressed
    └── stress shimmer: prominent

Stress Calculation:
└── stress = 1 - (health / 100)
    ├── Affects breathing: base + stress * 1500
    ├── Affects opacity: 0.9 + (health/100) * 0.1
    ├── Affects aura shadow: radius + stress * 8
    └── Affects shimmer: visible when health < 75
```

## Gesture Zones (Invisible)

```
┌───────────────────────────────────────────┐
│ Touch anywhere on plant:                   │
│ - Long press (500ms+) = Reveal insight     │
│ - Haptic feedback triggers                 │
│ ┌───────────────────────────────────────┐ │
│ │                                       │ │
│ │         Long-press zone               │ │
│ │     (wraps AbstractPlant)             │ │
│ │                                       │ │
│ │      ┌──────────────────┐             │ │
│ │      │   AbstractPlant  │             │ │
│ │      │   ┌────────────┐ │             │ │
│ │      │   │            │ │             │ │
│ │      │   │ aura glow  │ │             │ │
│ │      │   │            │ │             │ │
│ │      │   └────────────┘ │             │ │
│ │      └──────────────────┘             │ │
│ │                                       │ │
│ └───────────────────────────────────────┘ │
│                                           │
│ Bottom gesture zones (in PremiumShell):   │
│ - Bottom-left dot: tap → /insights       │
│ - Bottom-right dot: tap → /settings      │
│ - Top-right menu: tap → navigation       │
└───────────────────────────────────────────┘
```

## Performance Characteristics

```
Frame Rate: 60fps target
├── Breathing animation: Native thread
├── Parallax scroll: Shared value (no JS bridge)
├── Status breath: Synchronized calc
├── Gesture handling: Optimized
└── Layout: Minimal re-renders

Memory Usage:
├── SharedValue instances: 3 (low overhead)
├── Animated styles: 4 (efficient)
├── Image assets: 0 (organic forms only)
└── String overhead: Minimal

Animation Performance:
├── Breathing: 60fps smooth
├── Rotation: 60fps imperceptible
├── Parallax: 60fps scroll-responsive
├── Status: 60fps synchronized
└── Insight fade: 60fps smooth
```

## Security & Privacy

```
Data Handling:
├── Mock data (development only)
├── No API calls yet (Phase 3)
├── No analytics/tracking
├── Gestures logged only for debugging
├── Insights generated locally
└── No data sent to servers (Phase 1)

User Experience:
├── No data collection without consent
├── Insights never shared
├── Settings stored locally only
├── Guest mode support
└── Full privacy by default
```

---

This architecture ensures the Atmospheric Environment V2 maintains:
- **60fps performance** through native-thread animations
- **Clean separation of concerns** between UI, gestures, and data
- **Scalability** for Phase 2/3 additions
- **Type safety** through full TypeScript coverage
- **Accessibility** through minimal UI complexity
