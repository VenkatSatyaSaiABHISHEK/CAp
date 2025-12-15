/**
 * Calm ML Insights
 * 
 * Provides contextual plant health insights without announcing ML/AI.
 * Insights appear only when user shows intent (long press, stillness, focus).
 * Language is neutral and calm, never enthusiastic or motivational.
 */

export type InsightType = 'moisture_trend' | 'light_pattern' | 'temperature_stress' | 'recovery_sign';

export interface PlantInsight {
  type: InsightType;
  message: string;
  confidence: number; // 0-1, never shown to user
  actionable: boolean;
}

// Generate calm, contextual insights based on plant data
export function generateInsight(
  health: number,
  moisture: number,
  light: number,
  temperature: number,
  historicalTrend: 'improving' | 'stable' | 'declining'
): PlantInsight | null {
  const stress = 1 - health / 100;

  // Moisture trend
  if (moisture < 35 && historicalTrend === 'declining') {
    return {
      type: 'moisture_trend',
      message: 'Moisture is declining',
      confidence: 0.92,
      actionable: true,
    };
  }

  // Light pattern
  if (light < 30 && health < 60) {
    return {
      type: 'light_pattern',
      message: 'Light levels are low',
      confidence: 0.88,
      actionable: true,
    };
  }

  // Temperature stress
  if (temperature > 28 && stress > 0.3) {
    return {
      type: 'temperature_stress',
      message: 'Heat may be affecting growth',
      confidence: 0.85,
      actionable: false,
    };
  }

  // Recovery sign
  if (historicalTrend === 'improving' && health > 60) {
    return {
      type: 'recovery_sign',
      message: 'Conditions are improving',
      confidence: 0.89,
      actionable: false,
    };
  }

  // Default stable state
  if (health > 70 && historicalTrend === 'stable') {
    return {
      type: 'moisture_trend',
      message: 'Conditions are stable',
      confidence: 0.95,
      actionable: false,
    };
  }

  return null;
}

// Get insight based on user interaction (long press, stillness)
export function getContextualInsight(
  health: number,
  moisture: number,
  light: number,
  temperature: number,
  historicalTrend: 'improving' | 'stable' | 'declining',
  userFocused: boolean = false
): PlantInsight | null {
  // Only generate insights when user shows intent
  if (!userFocused) return null;

  return generateInsight(health, moisture, light, temperature, historicalTrend);
}

// Format insight message - calm, neutral language
export function formatInsightMessage(insight: PlantInsight | null): string {
  if (!insight) return '';

  switch (insight.type) {
    case 'moisture_trend':
      return insight.message;
    case 'light_pattern':
      return insight.message;
    case 'temperature_stress':
      return insight.message;
    case 'recovery_sign':
      return insight.message;
    default:
      return 'Conditions are stable';
  }
}

// Determine if insight should trigger a gentle notification
export function shouldNotifyUser(insight: PlantInsight | null): boolean {
  if (!insight) return false;
  // Only notify on actionable insights with high confidence
  return insight.actionable && insight.confidence > 0.85;
}
