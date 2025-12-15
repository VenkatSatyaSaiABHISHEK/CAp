/**
 * Real-time ThingSpeak Sensor Data Synchronization Hook
 * 
 * Fetches sensor data every 15 seconds with smooth animated transitions.
 * Maps sensor values to UI parameters without jumping.
 */

import { useEffect, useState, useRef, useCallback } from 'react';
import Animated, {
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { SensorData, fetchLatestSensorData } from '@/src/services/thingSpeakService';
import type { PlantHealthMetrics } from '@/src/types/plant';

export interface SensorDataState extends PlantHealthMetrics {
  pumpStatus: boolean;
  isLoading: boolean;
  lastError?: string;
  fetchCount: number;
}

export interface SensorSyncConfig {
  channelId: string;
  apiKey: string;
  updateInterval?: number; // milliseconds, default 15000
  animationDuration?: number; // milliseconds, default 800
  enableLogging?: boolean;
}

/**
 * Hook for real-time sensor data synchronization with smooth animations
 */
export function useSensorDataSync(config: SensorSyncConfig) {
  const {
    channelId,
    apiKey,
    updateInterval = 15000, // 15 seconds
    animationDuration = 800,
    enableLogging = false,
  } = config;

  // Animated values for smooth transitions
  const animatedMoisture = useSharedValue(50);
  const animatedTemperature = useSharedValue(22);
  const animatedHumidity = useSharedValue(60);
  const animatedLight = useSharedValue(50);

  // State management
  const [sensorState, setSensorState] = useState<SensorDataState>({
    moisture: 50,
    temperature: 22,
    humidity: 60,
    light: 50,
    pumpStatus: false,
    isLoading: true,
    lastUpdated: new Date().toISOString(),
    fetchCount: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  /**
   * Update state with validation and logging
   */
  const updateSensorState = useCallback(
    (newData: Partial<SensorDataState>) => {
      if (!isMountedRef.current) return;

      setSensorState((prevState) => {
        const updatedState = { ...prevState, ...newData };

        if (enableLogging) {
          console.log('[SensorDataSync] Updated state:', {
            moisture: updatedState.moisture,
            temperature: updatedState.temperature,
            humidity: updatedState.humidity,
            light: updatedState.light,
            pumpStatus: updatedState.pumpStatus,
            lastUpdated: updatedState.lastUpdated,
          });
        }

        return updatedState;
      });
    },
    [enableLogging]
  );

  /**
   * Animate value from current to target
   */
  const animateValue = useCallback(
    (
      animatedValue: ReturnType<typeof useSharedValue>,
      targetValue: number
    ) => {
      animatedValue.value = withTiming(targetValue, {
        duration: animationDuration,
        easing: Easing.inOut(Easing.ease),
      });
    },
    [animationDuration]
  );

  /**
   * Fetch sensor data from ThingSpeak
   */
  const fetchSensorData = useCallback(async () => {
    try {
      if (enableLogging) {
        console.log('[SensorDataSync] Fetching data...');
      }

      const result = await fetchLatestSensorData(channelId, apiKey);

      if (!isMountedRef.current) return;

      if (!result.success || !result.data) {
        updateSensorState({
          isLoading: false,
          lastError: result.error || 'Unknown error',
        });
        return;
      }

      const newData = result.data;

      // Extract sensor values with defaults
      const moisture = Math.max(0, Math.min(100, newData.moisture ?? sensorState.moisture));
      const temperature = newData.temperature ?? sensorState.temperature;
      const humidity = Math.max(0, Math.min(100, newData.humidity ?? sensorState.humidity));
      const light = Math.max(0, Math.min(100, (newData.light ?? sensorState.light) / 8)); // Normalize to 0-100
      const pumpStatus = (newData as any)?.pumpStatus === true || false;

      // Animate transitions to new values
      animateValue(animatedMoisture, moisture);
      animateValue(animatedTemperature, temperature);
      animateValue(animatedHumidity, humidity);
      animateValue(animatedLight, light);

      // Update state
      updateSensorState({
        moisture,
        temperature,
        humidity,
        light,
        pumpStatus,
        isLoading: false,
        lastError: undefined,
        lastUpdated: newData.timestamp || new Date().toISOString(),
        fetchCount: sensorState.fetchCount + 1,
      });

      if (enableLogging) {
        console.log('[SensorDataSync] Data fetched successfully', {
          moisture,
          temperature,
          humidity,
          light,
          pumpStatus,
        });
      }
    } catch (error) {
      if (!isMountedRef.current) return;

      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch sensor data';

      updateSensorState({
        isLoading: false,
        lastError: errorMessage,
      });

      if (enableLogging) {
        console.error('[SensorDataSync] Fetch error:', errorMessage);
      }
    }
  }, [channelId, apiKey, enableLogging, animateValue, updateSensorState, sensorState]);

  /**
   * Initialize data sync on mount
   */
  useEffect(() => {
    isMountedRef.current = true;

    // Fetch immediately on mount
    fetchSensorData();

    // Set up interval
    intervalRef.current = setInterval(fetchSensorData, updateInterval);

    if (enableLogging) {
      console.log('[SensorDataSync] Hook mounted, polling every', updateInterval, 'ms');
    }

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (enableLogging) {
        console.log('[SensorDataSync] Hook unmounted');
      }
    };
  }, [fetchSensorData, updateInterval, enableLogging]);

  return {
    // State
    sensorState,

    // Animated values (use in components with useAnimatedStyle)
    animated: {
      moisture: animatedMoisture,
      temperature: animatedTemperature,
      humidity: animatedHumidity,
      light: animatedLight,
    },

    // Manual control
    refetch: fetchSensorData,
  };
}
