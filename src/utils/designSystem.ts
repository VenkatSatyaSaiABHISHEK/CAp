/**
 * Plant Care App - Design System & Production Standards
 * 
 * This document outlines the design principles, animation specs,
 * and haptic feedback patterns for the Plant Care application.
 */

// ============================================================
// COLOR PALETTE
// ============================================================

export const COLORS = {
  // Primary Gradient
  primary: {
    start: '#667EEA',
    end: '#764BA2',
  },

  // Status Colors
  status: {
    healthy: '#10B981',
    warning: '#F59E0B',
    critical: '#EF4444',
    info: '#3B82F6',
    neutral: '#06B6D4',
  },

  // Neutral Scale
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Semantic
  background: '#000000',
  surface: '#FFFFFF',
  text: {
    primary: '#1F2937',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    inverse: '#FFFFFF',
  },
};

// ============================================================
// TYPOGRAPHY
// ============================================================

export const TYPOGRAPHY = {
  // Headings
  h1: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 32,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 28,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: 24,
  },

  // Body
  body: {
    lg: {
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 20,
    },
    md: {
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 18,
    },
    sm: {
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
    xs: {
      fontSize: 11,
      fontWeight: '500',
      lineHeight: 14,
    },
  },

  // Other
  button: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
};

// ============================================================
// SPACING
// ============================================================

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// ============================================================
// BORDER RADIUS
// ============================================================

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

// ============================================================
// ANIMATION TIMINGS (milliseconds)
// ============================================================

export const ANIMATION_TIMINGS = {
  // Micro interactions (subtle, fast)
  instant: 0,
  fast: 150,       // Button press feedback
  normal: 300,     // Standard transitions
  slow: 500,       // Screen transitions

  // Durations for continuous animations
  pulse: 2000,     // Health status pulse
  rotate: 2000,    // Loading spinner
};

export const SPRING_TENSION = {
  // Natural, bouncy feel for important interactions
  tight: {
    damping: 10,
    mass: 1,
    stiffness: 100,
  },
  // Smooth, gentle feel for subtle transitions
  gentle: {
    damping: 12,
    mass: 1,
    stiffness: 80,
  },
};

// ============================================================
// HAPTIC FEEDBACK PATTERNS
// ============================================================

/**
 * HAPTIC FEEDBACK GUIDELINES:
 * 
 * Light: Subtle interactions (hovering, validation)
 * Medium: Standard actions (button taps, toggles)
 * Heavy: Significant actions (form submission, deletion)
 * Success: Positive confirmation (login success)
 * Warning: Critical state (low moisture, overheating)
 * Error: Failure states (invalid input)
 * Double: Strength confirmation (special actions)
 * Selection: Picker/carousel (changing values)
 */

export const HAPTIC_PATTERNS = {
  // Input validation
  validation: {
    error: 'error',
    success: 'success',
  },

  // Button interactions
  button: {
    tap: 'medium',
    toggle: 'medium',
    destructive: 'heavy',
  },

  // Notifications
  notification: {
    info: 'light',
    warning: 'warning',
    alert: 'heavy',
  },

  // Navigation
  navigation: {
    push: 'light',
    pop: 'light',
    critical: 'heavy',
  },

  // Plant health
  plant: {
    healthy: 'light',
    warning: 'warning',
    critical: 'heavy',
  },
};

// ============================================================
// SHADOW DEFINITIONS
// ============================================================

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
};

// ============================================================
// PRODUCTION GUIDELINES
// ============================================================

/**
 * ANIMATION PERFORMANCE (60fps target)
 * - Use react-native-reanimated for all animations
 * - Keep animations under 500ms unless deliberate
 * - Use spring animations for natural feel
 * - Prefer opacity/transform over layout changes
 * 
 * TEXT MINIMALISM
 * - Remove all verbose explanations
 * - Use 1-2 word button labels when possible
 * - Let icons communicate where feasible
 * - Tooltips only on complex features
 * 
 * HAPTIC FEEDBACK
 * - Light: Form inputs, list scrolling
 * - Medium: All button presses, toggles
 * - Heavy: Destructive actions, critical alerts
 * - Never spam: Max 1 feedback per second
 * 
 * DARK-FIRST UI
 * - Purple gradient backgrounds (#667EEA → #764BA2)
 * - White cards on dark backgrounds
 * - High contrast for accessibility
 * - Subtle transparency for depth
 * 
 * INTENTIONAL DESIGN
 * - Every pixel has purpose
 * - Consistent spacing (4px grid)
 * - Micro-interactions on all feedback
 * - Loading states always visible
 * 
 * LIVING SYSTEM FEEL
 * - Smooth transitions between states
 * - Breathing animations (pulse on health)
 * - Responsive haptic feedback
 * - Real-time data visualization
 * - No empty states (show skeleton loaders)
 */

// ============================================================
// COMPONENT SIZES
// ============================================================

export const SIZES = {
  // Button
  button: {
    sm: { height: 36 },
    md: { height: 44 },
    lg: { height: 52 },
  },

  // Input
  input: {
    height: 44,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  // Card
  card: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },

  // Icon
  icon: {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 28,
    xxl: 32,
  },
};

// ============================================================
// GRADIENT CONFIGURATIONS
// ============================================================

export const GRADIENTS = {
  primary: {
    colors: ['#667EEA', '#764BA2'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
  },
  diagonal: {
    colors: ['#667EEA', '#764BA2'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  overlay: {
    colors: ['rgba(0,0,0,0.5)', 'transparent'],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
};

export default {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  ANIMATION_TIMINGS,
  SPRING_TENSION,
  HAPTIC_PATTERNS,
  SHADOWS,
  SIZES,
  GRADIENTS,
};
