/**
 * useWeather Hook
 * Manages weather state, location, and automatic weather updates
 */

import { useEffect, useState, useRef } from 'react';
import {
  WeatherData,
  LocationData,
  WeatherInsights,
  getUserLocation,
  fetchWeather,
  getWeatherInsights,
  isWeatherConfigured,
} from '../services/weatherService';

export interface WeatherState {
  data: WeatherData | null;
  location: LocationData | null;
  insights: WeatherInsights | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  configured: boolean;
}

interface UseWeatherConfig {
  autoFetch?: boolean;
  updateInterval?: number; // milliseconds
  enableLogging?: boolean;
}

const DEFAULT_CONFIG: UseWeatherConfig = {
  autoFetch: true,
  updateInterval: 600000, // 10 minutes
  enableLogging: false,
};

/**
 * Custom hook for weather management
 */
export function useWeather(config?: Partial<UseWeatherConfig>) {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  const [state, setState] = useState<WeatherState>({
    data: null,
    location: null,
    insights: null,
    loading: true,
    error: null,
    lastUpdated: null,
    configured: isWeatherConfigured(),
  });

  const intervalRef = useRef<NodeJS.Timeout>();
  const timeoutRef = useRef<NodeJS.Timeout>();

  /**
   * Fetch weather for location
   */
  const fetchWeatherData = async (location: LocationData) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const weatherData = await fetchWeather(location.latitude, location.longitude);

      if (!weatherData) {
        throw new Error('Failed to fetch weather data');
      }

      const insights = getWeatherInsights(weatherData);

      setState({
        data: weatherData,
        location,
        insights,
        loading: false,
        error: null,
        lastUpdated: new Date().toISOString(),
        configured: state.configured,
      });

      if (finalConfig.enableLogging) {
        console.log('Weather fetched:', weatherData.condition);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));

      if (finalConfig.enableLogging) {
        console.error('Weather error:', errorMessage);
      }
    }
  };

  /**
   * Get location and fetch weather
   */
  const updateWeather = async () => {
    try {
      if (!state.configured) {
        setState(prev => ({
          ...prev,
          error: 'Weather API not configured',
          loading: false,
        }));
        return;
      }

      const location = await getUserLocation();

      if (!location) {
        setState(prev => ({
          ...prev,
          error: 'Location access denied',
          loading: false,
        }));
        return;
      }

      await fetchWeatherData(location);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
    }
  };

  /**
   * Effect: Initial weather fetch
   */
  useEffect(() => {
    if (!state.configured) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Weather API key not configured',
      }));
      return;
    }

    // Initial fetch
    updateWeather();

    // Set up auto-update interval
    if (finalConfig.autoFetch) {
      intervalRef.current = setInterval(() => {
        updateWeather();
      }, finalConfig.updateInterval!);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.configured, finalConfig.autoFetch, finalConfig.updateInterval]);

  /**
   * Manual refresh
   */
  const refresh = async () => {
    await updateWeather();
  };

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    ...state,
    refresh,
  };
}
