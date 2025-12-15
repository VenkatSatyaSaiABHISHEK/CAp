/**
 * Sensor Data to UI Parameter Mapping
 * 
 * Maps raw sensor values to visual effects:
 * - Soil moisture → plant droop angle
 * - Temperature → color warmth
 * - Humidity → background softness/blur
 * - Light → glow intensity
 * - Pump status → water animation
 */

import Animated from 'react-native-reanimated';

export interface UIParameterMappings {
  droopAngle: number; // -5 to 5 degrees based on moisture
  colorWarmth: number; // 0-1, 0=cool, 1=warm (blue to red)
  backgroundSoftness: number; // 0-1, blur radius 0-20
  glowIntensity: number; // 0-1, shadow/glow opacity
  pumpAnimationActive: boolean;
}

/**
 * Animation configuration for smooth parameter changes
 */
export interface AnimationConfig {
  duration: number; // milliseconds
  easing: (x: number) => number;
}

const defaultAnimationConfig: AnimationConfig = {
  duration: 800,
  easing: (x: number) => x < 0.5 ? 2 * x * x : -1 + (4 - 2 * x) * x,
};

/**
 * Map soil moisture (0-100) to plant droop angle (-5 to +5 degrees)
 * 
 * - 0-20%: Critical droop (-5°), plant looks wilted
 * - 20-50%: Moderate droop (-2 to -0.5°), plant looks stressed
 * - 50-80%: Optimal (0°), plant looks healthy
 * - 80-100%: Slight forward tilt (+1 to +3°), plant looks hydrated/heavy
 */
export function mapMoistureToDroppAngle(moisture: number): number {
  const clamped = Math.max(0, Math.min(100, moisture));

  if (clamped < 20) {
    // Critical: -5° at 0%, 0° at 20%
    return -5 + (clamped / 20) * 5;
  } else if (clamped < 50) {
    // Moderate: 0° at 20%, -2° at 50%
    const ratio = (clamped - 20) / 30;
    return -2 * (1 - ratio);
  } else if (clamped < 80) {
    // Optimal zone: stay near 0°
    return 0;
  } else {
    // Hydrated: 0° at 80%, +3° at 100%
    const ratio = (clamped - 80) / 20;
    return 3 * ratio;
  }
}

/**
 * Map temperature (0-50°C) to color warmth (0-1)
 * 
 * - 0-10°C: Cold blue (-1, very cool, violet)
 * - 10-20°C: Cool blue (0, neutral)
 * - 20-28°C: Optimal neutral (0, healthy green)
 * - 28-40°C: Warm orange (+0.5 to +1)
 * - 40-50°C: Hot red (+1, critical heat)
 */
export function mapTemperatureToColorWarmth(temperature: number): number {
  const clamped = Math.max(0, Math.min(50, temperature));

  if (clamped < 10) {
    // Very cold: -1 at 0°C to 0 at 10°C
    return -1 + (clamped / 10) * 1;
  } else if (clamped < 20) {
    // Cool zone: stay at 0
    return 0;
  } else if (clamped < 28) {
    // Optimal: stay at 0
    return 0;
  } else if (clamped < 40) {
    // Warm: 0 at 28°C to 1 at 40°C
    const ratio = (clamped - 28) / 12;
    return ratio;
  } else {
    // Hot: stay at 1
    return 1;
  }
}

/**
 * Map humidity (0-100%) to background softness (0-1)
 * 
 * Used for background blur radius and opacity softening:
 * - 0-30%: Hard edges, high contrast (0, no blur)
 * - 30-50%: Softening (0-0.4, blur 0-8px)
 * - 50-70%: Optimal softness (0.4-0.6, blur 8-12px)
 * - 70-100%: Maximum softness (0.6-1, blur 12-20px)
 */
export function mapHumidityToBackgroundSoftness(humidity: number): number {
  const clamped = Math.max(0, Math.min(100, humidity));

  if (clamped < 30) {
    // Dry: 0 at 0%, 0 at 30%
    return 0;
  } else if (clamped < 50) {
    // Softening: 0 at 30%, 0.4 at 50%
    const ratio = (clamped - 30) / 20;
    return ratio * 0.4;
  } else if (clamped < 70) {
    // Optimal: 0.4 at 50%, 0.6 at 70%
    const ratio = (clamped - 50) / 20;
    return 0.4 + ratio * 0.2;
  } else {
    // Very humid: 0.6 at 70%, 1 at 100%
    const ratio = (clamped - 70) / 30;
    return 0.6 + ratio * 0.4;
  }
}

/**
 * Map light level (0-100% or normalized) to glow intensity (0-1)
 * 
 * Glow intensity affects plant visualization shadow/glow:
 * - 0-10%: No glow (0), plant looks dark
 * - 10-50%: Dim glow (0-0.5), plant looks shadowed
 * - 50-100%: Bright glow (0.5-1), plant looks vibrant
 */
export function mapLightToGlowIntensity(light: number): number {
  const clamped = Math.max(0, Math.min(100, light));

  if (clamped < 10) {
    // Dark: stay at 0
    return 0;
  } else if (clamped < 50) {
    // Dim: 0 at 10%, 0.5 at 50%
    const ratio = (clamped - 10) / 40;
    return ratio * 0.5;
  } else {
    // Bright: 0.5 at 50%, 1 at 100%
    const ratio = (clamped - 50) / 50;
    return 0.5 + ratio * 0.5;
  }
}

/**
 * Calculate all UI parameter mappings from sensor values
 */
export function calculateUIParameters(
  moisture: number,
  temperature: number,
  humidity: number,
  light: number,
  pumpStatus: boolean
): UIParameterMappings {
  return {
    droopAngle: mapMoistureToDroppAngle(moisture),
    colorWarmth: mapTemperatureToColorWarmth(temperature),
    backgroundSoftness: mapHumidityToBackgroundSoftness(humidity),
    glowIntensity: mapLightToGlowIntensity(light),
    pumpAnimationActive: pumpStatus,
  };
}

/**
 * Interpolate between two values smoothly (easing function)
 */
export function easeValue(
  from: number,
  to: number,
  progress: number,
  easing = defaultAnimationConfig.easing
): number {
  return from + (to - from) * easing(progress);
}

/**
 * Create color interpolation function (hex colors)
 * Interpolates between warm (red) and cool (blue) spectrum
 */
export function colorFromWarmth(warmth: number): string {
  const clamped = Math.max(-1, Math.min(1, warmth));

  if (clamped < 0) {
    // Cool/blue: warmth -1 to 0
    const intensity = 1 + clamped; // 0 to 1
    const blue = Math.floor(255 * (0.7 + intensity * 0.3));
    const red = Math.floor(255 * (0.3 + intensity * 0.1));
    const green = Math.floor(255 * (0.5 + intensity * 0.2));
    return `rgb(${red}, ${green}, ${blue})`;
  } else {
    // Warm/red: warmth 0 to 1
    const intensity = clamped; // 0 to 1
    const red = Math.floor(255 * (0.4 + intensity * 0.6));
    const green = Math.floor(255 * (0.3 - intensity * 0.2));
    const blue = Math.floor(255 * (0.2 - intensity * 0.2));
    return `rgb(${red}, ${green}, ${blue})`;
  }
}

/**
 * Calculate blur radius from softness parameter (0-1)
 */
export function blurRadiusFromSoftness(softness: number): number {
  const clamped = Math.max(0, Math.min(1, softness));
  return clamped * 20; // 0 to 20px blur
}

/**
 * Calculate opacity/shadow opacity from glow intensity (0-1)
 */
export function shadowOpacityFromGlow(glowIntensity: number): number {
  const clamped = Math.max(0, Math.min(1, glowIntensity));
  return 0.3 + clamped * 0.5; // 0.3 to 0.8 opacity
}

/**
 * Sensor data validation and normalization
 */
export function validateSensorData(
  data: Partial<{
    moisture: number;
    temperature: number;
    humidity: number;
    light: number;
    pumpStatus: boolean;
  }>
): {
  moisture: number;
  temperature: number;
  humidity: number;
  light: number;
  pumpStatus: boolean;
} {
  return {
    moisture: Math.max(0, Math.min(100, data.moisture ?? 50)),
    temperature: Math.max(-40, Math.min(60, data.temperature ?? 22)),
    humidity: Math.max(0, Math.min(100, data.humidity ?? 60)),
    light: Math.max(0, Math.min(1000, data.light ?? 50)),
    pumpStatus: data.pumpStatus ?? false,
  };
}
