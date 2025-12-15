import { useMemo } from 'react';
import type { PlantHealthMetrics, PlantHealthState, PlantHealthStatus } from '@/src/types/plant';
import { HEALTH_WEIGHTS, OPTIMAL_RANGES } from '@/src/types/plant';

/**
 * Calculate health score for a metric (0-100)
 */
const calculateMetricScore = (
  value: number,
  metric: 'moisture' | 'temperature' | 'humidity' | 'light'
): number => {
  const range = OPTIMAL_RANGES[metric];
  const { min, max, critical } = range;

  // If in critical range, score is very low
  if (value < critical.min || value > critical.max) {
    return Math.max(0, Math.min(10, 50 - Math.abs(value - (critical.min + critical.max) / 2)));
  }

  // If in optimal range, score is high
  if (value >= min && value <= max) {
    // Perfect score in the middle of optimal range
    const optimal = (min + max) / 2;
    const deviation = Math.abs(value - optimal);
    const maxDeviation = Math.max(optimal - min, max - optimal);
    return 100 - (deviation / maxDeviation) * 20; // 80-100 in optimal range
  }

  // In warning range (between critical and optimal)
  if (value < min) {
    const deviation = min - value;
    const maxDeviation = min - critical.min;
    return 60 - (deviation / maxDeviation) * 40;
  } else {
    const deviation = value - max;
    const maxDeviation = critical.max - max;
    return 60 - (deviation / maxDeviation) * 40;
  }
};

/**
 * Determine primary concern metric
 */
const getPrimaryConcern = (metrics: PlantHealthMetrics): PlantHealthState['primaryConcern'] => {
  const scores = {
    moisture: calculateMetricScore(metrics.moisture, 'moisture'),
    temperature: calculateMetricScore(metrics.temperature, 'temperature'),
    humidity: calculateMetricScore(metrics.humidity, 'humidity'),
    light: calculateMetricScore(metrics.light, 'light'),
  };

  let lowestScore = 100;
  let concern: PlantHealthState['primaryConcern'] = 'none';

  Object.entries(scores).forEach(([metric, score]) => {
    if (score < lowestScore && score < 70) {
      lowestScore = score;
      concern = metric as 'moisture' | 'temperature' | 'humidity' | 'light';
    }
  });

  return concern;
};

/**
 * Generate AI recommendations
 */
const generateRecommendations = (metrics: PlantHealthMetrics): string[] => {
  const recommendations: string[] = [];
  const { moisture, temperature, humidity, light } = metrics;
  const { moisture: mRange, temperature: tRange, humidity: hRange, light: lRange } = OPTIMAL_RANGES;

  // Moisture
  if (moisture < mRange.critical.min) {
    recommendations.push('Water immediately - soil is critically dry');
  } else if (moisture < mRange.min) {
    recommendations.push('Water soon - soil is below optimal moisture');
  } else if (moisture > mRange.max) {
    recommendations.push('Reduce watering - soil is too wet');
  }

  // Temperature
  if (temperature < tRange.critical.min) {
    recommendations.push('Move to warmer location - temperature is too cold');
  } else if (temperature > tRange.critical.max) {
    recommendations.push('Move to cooler location - temperature is too high');
  }

  // Light
  if (light < lRange.min) {
    recommendations.push('Increase light exposure - plant needs more light');
  } else if (light > lRange.max) {
    recommendations.push('Provide shade - plant is getting too much light');
  }

  // Humidity
  if (humidity < hRange.min) {
    recommendations.push('Increase humidity - consider misting or humidifier');
  } else if (humidity > hRange.max) {
    recommendations.push('Improve air circulation - humidity is too high');
  }

  return recommendations.length > 0 ? recommendations : ['Plant looks great! Keep current care routine.'];
};

/**
 * Determine health status from overall score
 */
const getHealthStatus = (score: number): PlantHealthStatus => {
  if (score >= 75) return 'healthy';
  if (score >= 50) return 'warning';
  return 'critical';
};

/**
 * Hook to calculate plant health state
 */
export function usePlantHealth(metrics: PlantHealthMetrics | null): PlantHealthState {
  return useMemo(() => {
    if (!metrics) {
      return {
        status: 'loading',
        score: 0,
        primaryConcern: 'none',
        recommendations: ['Loading plant data...'],
      };
    }

    // Calculate individual scores
    const scoreWeights = {
      moisture: calculateMetricScore(metrics.moisture, 'moisture') * HEALTH_WEIGHTS.moisture,
      temperature: calculateMetricScore(metrics.temperature, 'temperature') * HEALTH_WEIGHTS.temperature,
      humidity: calculateMetricScore(metrics.humidity, 'humidity') * HEALTH_WEIGHTS.humidity,
      light: calculateMetricScore(metrics.light, 'light') * HEALTH_WEIGHTS.light,
    };

    // Overall health score
    const score = Math.round(
      scoreWeights.moisture + scoreWeights.temperature + scoreWeights.humidity + scoreWeights.light
    );

    return {
      status: getHealthStatus(score),
      score: Math.max(0, Math.min(100, score)),
      primaryConcern: getPrimaryConcern(metrics),
      recommendations: generateRecommendations(metrics),
    };
  }, [metrics]);
}
