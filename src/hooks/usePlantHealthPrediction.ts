/**
 * usePlantHealthPrediction Hook
 * Manages ML model predictions with caching and error handling
 */

import { useEffect, useState, useRef } from 'react';
import {
  SensorData,
  HealthPrediction,
  predictPlantHealth,
  checkModelHealth,
  FeedbackData,
  submitFeedback,
} from '../services/mlModelService';

export interface PredictionState {
  data: HealthPrediction | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  modelAvailable: boolean;
}

interface UsePlantHealthPredictionConfig {
  autoPredict?: boolean;
  updateInterval?: number; // milliseconds
  cacheDuration?: number; // milliseconds
  enableLogging?: boolean;
}

const DEFAULT_CONFIG: UsePlantHealthPredictionConfig = {
  autoPredict: true,
  updateInterval: 30000, // 30 seconds
  cacheDuration: 60000,  // 1 minute
  enableLogging: false,
};

// In-memory cache
const predictionCache = new Map<string, { data: HealthPrediction; timestamp: number }>();

/**
 * Custom hook for plant health predictions
 */
export function usePlantHealthPrediction(
  sensorData: SensorData | null,
  config?: Partial<UsePlantHealthPredictionConfig>
) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  const [state, setState] = useState<PredictionState>({
    data: null,
    loading: false,
    error: null,
    lastUpdated: null,
    modelAvailable: false,
  });

  const intervalRef = useRef<NodeJS.Timeout>();
  const predictionTimeoutRef = useRef<NodeJS.Timeout>();
  const feedbackQueueRef = useRef<FeedbackData[]>([]);

  // Generate cache key from sensor data
  const getCacheKey = (data: SensorData): string => {
    return `${data.soil_moisture}_${data.temperature}_${data.humidity}_${data.light}`;
  };

  // Get from cache if available and fresh
  const getCachedPrediction = (data: SensorData): HealthPrediction | null => {
    const cacheKey = getCacheKey(data);
    const cached = predictionCache.get(cacheKey);

    if (cached) {
      const age = Date.now() - cached.timestamp;
      if (age < finalConfig.cacheDuration!) {
        if (finalConfig.enableLogging) {
          console.log('Using cached prediction (age: ' + age + 'ms)');
        }
        return cached.data;
      } else {
        predictionCache.delete(cacheKey);
      }
    }

    return null;
  };

  // Make prediction
  const makePrediction = async (data: SensorData) => {
    try {
      // Check cache first
      const cached = getCachedPrediction(data);
      if (cached) {
        setState(prev => ({
          ...prev,
          data: cached,
          loading: false,
          error: null,
          lastUpdated: new Date().toISOString(),
        }));
        return;
      }

      setState(prev => ({ ...prev, loading: true, error: null }));

      const prediction = await predictPlantHealth(data);

      // Cache the result
      const cacheKey = getCacheKey(data);
      predictionCache.set(cacheKey, {
        data: prediction,
        timestamp: Date.now(),
      });

      setState({
        data: prediction,
        loading: false,
        error: null,
        lastUpdated: new Date().toISOString(),
        modelAvailable: true,
      });

      if (finalConfig.enableLogging) {
        console.log('Prediction received:', prediction.status);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
        modelAvailable: false,
      }));

      if (finalConfig.enableLogging) {
        console.error('Prediction error:', errorMessage);
      }
    }
  };

  // Check model health
  const checkModel = async () => {
    try {
      const available = await checkModelHealth();
      setState(prev => ({
        ...prev,
        modelAvailable: available,
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        modelAvailable: false,
      }));
    }
  };

  // Submit queued feedback silently
  const submitQueuedFeedback = async () => {
    while (feedbackQueueRef.current.length > 0) {
      const feedback = feedbackQueueRef.current.shift();
      if (feedback) {
        try {
          await submitFeedback(feedback);
        } catch (err) {
          // Put it back in queue if it fails
          feedbackQueueRef.current.unshift(feedback);
          if (finalConfig.enableLogging) {
            console.warn('Feedback submission retried');
          }
          break;
        }
      }
    }
  };

  // Submit feedback (queued and sent silently)
  const submitUserFeedback = (feedback: FeedbackData) => {
    // Add to queue
    feedbackQueueRef.current.push({
      ...feedback,
      user_id: feedback.user_id || 'anonymous',
    });

    // Try to submit (silently fails)
    submitQueuedFeedback();
  };

  // Effect: Auto-predict when sensor data changes
  useEffect(() => {
    if (!finalConfig.autoPredict || !sensorData) {
      return;
    }

    // Clear any pending prediction timeout
    if (predictionTimeoutRef.current) {
      clearTimeout(predictionTimeoutRef.current);
    }

    // Debounce predictions to avoid excessive API calls
    predictionTimeoutRef.current = setTimeout(() => {
      makePrediction(sensorData);
    }, 500);

    return () => {
      if (predictionTimeoutRef.current) {
        clearTimeout(predictionTimeoutRef.current);
      }
    };
  }, [sensorData, finalConfig.autoPredict]);

  // Effect: Check model health on mount
  useEffect(() => {
    checkModel();
  }, []);

  // Effect: Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (predictionTimeoutRef.current) {
        clearTimeout(predictionTimeoutRef.current);
      }
      // Try to submit any queued feedback on unmount
      submitQueuedFeedback();
    };
  }, []);

  return {
    ...state,
    makePrediction,
    submitFeedback: submitUserFeedback,
    refetch: () => sensorData && makePrediction(sensorData),
  };
}
