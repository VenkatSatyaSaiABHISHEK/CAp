# Entry Flow - Visual Reference & Interaction Guide

## Screen 1: Entry Screen

```
╔═══════════════════════════════════╗
║   DARK GRADIENT BACKGROUND        ║
║   (#0F1419 → #2D3E52)             ║
║                                   ║
║                                   ║
║                                   ║
║   ╭───────────────────╮           ║
║   │   [|]  [|]  [|]  │           ║  ← Abstract Plant
║   │    \  / \  /    │           ║     (breathing lines)
║   ╰───────────────────╯           ║
║                                   ║
║   Plant Health                    ║
║   Monitor your plants             ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │ Continue as Guest    │  ← Primary
║   │ One-time access      │  (Highlighted)
║   └──────────────────────┘        ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │ Sign in with Google  │  ← Secondary
║   └──────────────────────┘  (Subtle)
║                                   ║
║   A premium plant monitoring...   ║
║                                   ║
║                    ◦              ║
║           Listening to your plants║
║                                   ║
╚═══════════════════════════════════╝

INTERACTION:
- Primary button: Medium haptic feedback
- Secondary button: Light haptic feedback
- Fade-in on load (800ms)
- Plant: Breathing cycle (3-second pulse)
- On tap → Navigate to next screen
```

---

## Screen 2a: Guest Setup - Selection Mode

```
╔═══════════════════════════════════╗
║   DARK GRADIENT BACKGROUND        ║
║                                   ║
║   ◀ [Back Button]                 ║
║                                   ║
║   Connect to Plant                ║
║   Scan QR code or enter Channel ID║
║                                   ║
║   ┌──────────────────────┐        ║
║   │                      │        ║
║   │    [QR Icon]         │        ║
║   │                      │        ║
║   │  Scan QR Code        │  ← Option 1
║   │  Quick setup         │
║   │                      │        ║
║   └──────────────────────┘        ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │                      │        ║
║   │   [Keypad Icon]      │        ║
║   │                      │        ║
║   │  Enter Channel ID    │  ← Option 2
║   │  Manual setup        │        ║
║   │                      │        ║
║   └──────────────────────┘        ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │ ⓘ Guest access is    │        ║
║   │   temporary. Sign in │  ← Info Box
║   │   to save your plant.│        ║
║   └──────────────────────┘        ║
║                                   ║
╚═══════════════════════════════════╝

INTERACTION:
- QR option: Tap to scan (camera required)
- Manual option: Tap to switch to input mode
- Back button: Returns to Entry Screen
- Haptic feedback on option tap
```

---

## Screen 2b: Guest Setup - Input Mode

```
╔═══════════════════════════════════╗
║   DARK GRADIENT BACKGROUND        ║
║                                   ║
║   ◀ [Back Button]                 ║
║                                   ║
║   Channel ID                      ║
║   Enter your plant's channel ID   ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │ e.g., 2123456789     │        ║
║   │ [_________________]  │        ║  ← Text Input
║   │                      │        ║  (with placeholder)
║   └──────────────────────┘        ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │   Continue    →      │        ║  ← Submit Button
║   │                      │        ║  (disabled until text)
║   └──────────────────────┘        ║
║                                   ║
║   Find your Channel ID in the plant║
║   sensor settings or device box.   ║
║                                   ║
╚═══════════════════════════════════╝

INTERACTION:
- Text field: Maximum 20 characters, numbers
- Submit button: Disabled until input filled
- On submit:
  1. Validate input
  2. Show loading spinner
  3. Haptic feedback
  4. Navigate to dashboard
  5. Or show error with toast
- Back button: Returns to Selection Mode
```

---

## Screen 3: Google Sign-In Screen

```
╔═══════════════════════════════════╗
║   DARK GRADIENT BACKGROUND        ║
║                                   ║
║   ◀ [Back Button]                 ║
║                                   ║
║                                   ║
║   ╭─────────────────────╮         ║
║   │                     │         ║
║   │  ◯◯◯ (Breathing)   │         ║  ← Plant Symbol
║   │  ╱ ╲ ╱ ╲           │         ║     with glow
║   │                     │         ║
║   ╰─────────────────────╯         ║
║                                   ║
║   Plant Health                    ║
║   Your plant's health,            ║
║   quietly understood.             ║
║                                   ║
║   ┌──────────────────────┐        ║
║   │   [G]                │        ║
║   │  Continue with Google│  ← Button
║   │                      │        ║
║   └──────────────────────┘        ║
║                                   ║
║   Sign in securely with your      ║
║   Google account                  ║
║                                   ║
║                    ◦              ║
║     Persistent access enabled    ║
║                                   ║
╚═══════════════════════════════════╝

INTERACTION:
- Plant symbol: Breathing animation (3s cycle)
- Glow effect: Synchronized pulsing
- Google button:
  1. Medium haptic on tap
  2. Loading spinner on auth
  3. Success/error haptic feedback
- Back button: Returns to Entry Screen
- On success: Navigate to onboarding or dashboard
- On error: Toast notification + retry option
```

---

## Color Palette

```
Background Gradient:
┌─────────────────────────┐
│ #0F1419 (Deep Black)    │  ← Top
│       ↓ Gradient ↓      │
│ #1A2332 (Dark Blue)     │  ← Middle
│       ↓ Gradient ↓      │
│ #2D3E52 (Slate)        │  ← Bottom
└─────────────────────────┘

Text Colors:
┌──────────────────────────────────┐
│ #FFFFFF (100%) - Headlines       │
│ rgba(255,255,255,0.8) (80%) - Subtitle │
│ rgba(255,255,255,0.6) (60%) - Body text │
│ rgba(255,255,255,0.5) (50%) - Secondary │
│ rgba(255,255,255,0.4) (40%) - Tertiary │
│ rgba(255,255,255,0.3) (30%) - Hint text │
└──────────────────────────────────┘

Button Colors:
┌──────────────────────────────────────┐
│ Primary: rgba(255,255,255,0.12)      │
│          with border (rgba(...,0.15))│
│          Frosted glass effect        │
│                                      │
│ Secondary: rgba(255,255,255,0.08)    │
│            with border (rgba(...,0.1))
│            More subtle               │
└──────────────────────────────────────┘

Plant Symbol:
┌─────────────────────────┐
│ Plant: rgba(255,255,255,0.6) │
│ Glow: rgba(255,255,255,0.08) │
│ Breathing: 0.4 → 0.8 opacity │
└─────────────────────────┘
```

---

## Typography Scale

```
Titles:
  Entry: 48px, fontWeight 300, letterSpacing -0.5
  Setup: 40px, fontWeight 300, letterSpacing -0.5
  SignIn: 42px, fontWeight 300, letterSpacing 0.5

Subtitles:
  14px, fontWeight 400, opacity 0.6, letterSpacing 0.2

Body Text:
  14px, fontWeight 400, letterSpacing 0.2

Buttons:
  16px, fontWeight 500, letterSpacing 0.2

Labels:
  12px, fontWeight 400, opacity 0.5

Captions:
  11px, fontWeight 400, opacity 0.4
```

---

## Animation Timings

```
FADE-IN (On Screen Load):
├─ Duration: 800ms
├─ Easing: easeOut
└─ Target: opacity 0 → 1

PLANT BREATHING (Continuous):
├─ Cycle: 3 seconds (1.5s up, 1.5s down)
├─ Easing: inOut(ease)
├─ Scale: 1 → 1.1 → 1
└─ Synchronized with glow

GLOW PULSE (Continuous):
├─ Cycle: 3 seconds (coordinated)
├─ Easing: inOut(ease)
├─ Opacity: 0.4 → 0.8 → 0.4
└─ Synchronized with plant

BUTTON PRESS (Haptic only):
├─ No visual scale animation
├─ Haptic feedback immediate
└─ Smooth haptic transition
```

---

## Haptic Feedback Map

```
ENTRY SCREEN:
├─ Primary button tap: MEDIUM
├─ Secondary button tap: LIGHT
└─ Back button: LIGHT

GUEST SETUP SCREEN:
├─ Mode switch (Selection→Input): MEDIUM
├─ Text input focus: (none)
├─ Submit button tap: MEDIUM
├─ Validation error: ERROR pattern
├─ Validation success: SUCCESS pattern
└─ Back button: LIGHT

GOOGLE SIGN-IN SCREEN:
├─ Button tap: MEDIUM
├─ Loading state: (no feedback)
├─ Auth success: SUCCESS pattern
├─ Auth error: ERROR pattern
└─ Back button: LIGHT
```

---

## Touch Target Sizes

```
Large Buttons:
├─ Width: 100% - 48px padding
├─ Height: 48-56px
└─ Min tap: 44px recommended

Text Inputs:
├─ Height: 44-48px
├─ Padding: 12-14px vertical
└─ Min tap: 44px

Back Button:
├─ Visual icon: 28px
├─ Hit slop: 20px on all sides
└─ Total tap area: 68px minimum

Info Box:
├─ Padding: 12px vertical, 14px horizontal
└─ Not interactive (display only)
```

---

## Loading States

```
CHANNEL ID SUBMISSION:
1. User taps button
2. Button text → ActivityIndicator spinner
3. Text input disabled
4. Button disabled (greyed out)
5. Loading... ~1-2 seconds
6. Success → Navigate OR Error → Toast

GOOGLE SIGN-IN:
1. User taps button
2. Button text → ActivityIndicator spinner
3. Button disabled (opacity 0.7)
4. Loading... ~2-3 seconds
5. Success → Navigate OR Error → Toast
```

---

## Error States

```
INVALID CHANNEL ID:
1. User enters < 3 characters
2. Taps submit
3. Haptic ERROR feedback
4. Toast: "Setup failed"
5. Toast: "Please try again"
6. Can edit and retry

GOOGLE AUTH FAILURE:
1. Google authentication fails
2. Haptic ERROR feedback
3. Toast: "Authentication failed"
4. User can retry button

NETWORK ERROR:
1. No internet connection
2. Haptic ERROR feedback
3. Toast: "Check your connection"
```

---

## State Indicators

```
GUEST MODE:
✓ Guest banner in dashboard: "Guest access is temporary"
✓ Limited features (no history/notifications)
✓ "Sign In to Save" button prominent
✓ On restart: Session cleared

SIGNED-IN MODE:
✓ Full dashboard features
✓ History enabled
✓ Notifications enabled
✓ Account menu visible
✓ Persistent across restarts

LOADING MODE:
✓ Button shows spinner
✓ Button disabled
✓ Inputs disabled
✓ Haptic feedback indicates wait
```

---

## Accessibility Features

```
CONTRAST:
✓ All text: AAA contrast ratio (>7:1)
✓ Buttons: Clear distinction from background
✓ Focus states: Visible tap targets

TAP TARGETS:
✓ All buttons: Min 44x44 points
✓ Back button: 28px icon with 20px hit slop
✓ Text input: 44-48px tall

TEXT:
✓ Readable font sizes (min 14px)
✓ Letter spacing aids clarity
✓ Sufficient line height (1.5)

MOTION:
✓ Animations: Calm, non-aggressive
✓ Breathing: Natural, not jarring
✓ Haptics: Optional (not relied upon)
```

---

## Navigation Flow Chart

```
START
  │
  ├─→ Entry Screen
  │   │
  │   ├─→ "Continue as Guest" 
  │   │   │
  │   │   └─→ Guest Setup Screen
  │   │       ├─→ Selection Mode
  │   │       │   ├─→ Scan QR (camera)
  │   │       │   └─→ Enter ID (switch mode)
  │   │       │
  │   │       └─→ Input Mode
  │   │           └─→ Submit Channel ID
  │   │               │
  │   │               └─→ Dashboard (Guest)
  │   │
  │   └─→ "Sign in with Google"
  │       │
  │       └─→ Google Sign-In Screen
  │           │
  │           ├─→ Authentication Success
  │           │   │
  │           │   ├─→ Onboarding (first time)
  │           │   └─→ Dashboard (returning)
  │           │
  │           └─→ Authentication Failure
  │               └─→ Retry or Back
  │
  └─→ Dashboard (guest or authenticated)
```

---

## This Reference Can Be Used For:
- Design reviews
- Developer handoff
- QA testing
- Prototyping
- Stakeholder communication
- Marketing (visual showcase)
