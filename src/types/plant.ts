/**
 * Plant Health Types & Constants
 */

export type PlantHealthStatus = 'healthy' | 'warning' | 'critical' | 'loading';

export interface PlantHealthMetrics {
  moisture: number; // 0-100
  temperature: number; // Celsius
  humidity: number; // 0-100
  light: number; // Lux or 0-100
  lastUpdated: string; // ISO timestamp
}

export interface PlantHealthState {
  status: PlantHealthStatus;
  score: number; // 0-100
  primaryConcern?: 'moisture' | 'temperature' | 'light' | 'none';
  recommendations: string[];
}

export interface PlantHealthColors {
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  background: string;
}

/**
 * Device motion for parallax effects
 */
export interface DeviceMotion {
  x: number; // -1 to 1
  y: number; // -1 to 1
}

/**
 * Health Status Colors & Animations
 */
export const HEALTH_CONFIG: Record<PlantHealthStatus, PlantHealthColors> = {
  healthy: {
    primary: '#10B981', // Emerald green
    secondary: '#059669',
    accent: '#D1FAE5',
    text: '#FFFFFF',
    background: '#064E3B',
  },
  warning: {
    primary: '#F59E0B', // Amber
    secondary: '#D97706',
    accent: '#FEF3C7',
    text: '#FFFFFF',
    background: '#78350F',
  },
  critical: {
    primary: '#EF4444', // Red
    secondary: '#DC2626',
    accent: '#FEE2E2',
    text: '#FFFFFF',
    background: '#7F1D1D',
  },
  loading: {
    primary: '#6B7280', // Gray
    secondary: '#4B5563',
    accent: '#F3F4F6',
    text: '#FFFFFF',
    background: '#1F2937',
  },
};

/**
 * Motion Profiles
 */
export const MOTION_CONFIG: Record<PlantHealthStatus, {
  breathingSpeed: number;
  swayAmount: number;
  swaySpeed: number;
  droop: number;
}> = {
  healthy: {
    breathingSpeed: 3000, // 3 seconds
    swayAmount: 8, // pixels
    swaySpeed: 4000, // 4 seconds
    droop: 0, // No droop
  },
  warning: {
    breathingSpeed: 4500, // Slower
    swayAmount: 4, // Reduced sway
    swaySpeed: 5000, // Slower sway
    droop: 15, // Slight droop
  },
  critical: {
    breathingSpeed: 6000, // Very slow
    swayAmount: 2, // Minimal sway
    swaySpeed: 6000, // Very slow
    droop: 30, // Significant droop
  },
  loading: {
    breathingSpeed: 2000,
    swayAmount: 0,
    swaySpeed: 0,
    droop: 0,
  },
};

/**
 * Health Score Calculation Weights
 */
export const HEALTH_WEIGHTS = {
  moisture: 0.35,
  temperature: 0.25,
  humidity: 0.20,
  light: 0.20,
};

/**
 * Optimal Ranges (adjust per plant type)
 */
export const OPTIMAL_RANGES = {
  moisture: { min: 40, max: 60, critical: { min: 20, max: 80 } },
  temperature: { min: 18, max: 26, critical: { min: 10, max: 35 } },
  humidity: { min: 40, max: 70, critical: { min: 20, max: 90 } },
  light: { min: 30, max: 80, critical: { min: 10, max: 100 } },
};

/**
 * Gesture Thresholds
 */
export const GESTURE_CONFIG = {
  swipeUpThreshold: -50, // pixels
  longPressDuration: 500, // milliseconds
  refreshPullThreshold: 100, // pixels
  parallaxSensitivity: 0.3, // Multiplier for tilt
};
