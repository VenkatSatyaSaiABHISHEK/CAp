/**
 * Real-Time Integrated Dashboard Screen
 * 
 * Integrates ThingSpeak real-time data with smooth animations and sensor mapping.
 * Features:
 * - Real-time sensor updates every 15 seconds
 * - Smooth animated transitions (no value jumping)
 * - Sensor-to-UI mapping (moisture→droop, temp→color, humidity→softness, light→glow)
 * - Interactive overlays for detailed sensor data and AI explanations
 * - Pull-to-refresh for manual data updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, RefreshControl, ScrollView, ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { GestureHandlerRootView, PanGestureHandler, LongPressGestureHandler } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';

// Components
import { PlantVisualization } from '@/src/components/PlantVisualization';
import { SensorDataOverlay } from '@/src/components/SensorDataOverlay';
import { AIExplanation } from '@/src/components/AIExplanation';
import PlantInsightCard from '@/src/components/PlantInsightCard';
import WeatherEffects from '@/src/components/WeatherEffects';
import WeatherWidget from '@/src/components/WeatherWidget';

// Hooks
import { usePlantHealth } from '@/src/hooks/usePlantHealth';
import { useDeviceMotion } from '@/src/hooks/useDeviceMotion';
import { useSensorDataSync } from '@/src/hooks/useSensorDataSync';
import { usePlantHealthPrediction } from '@/src/hooks/usePlantHealthPrediction';
import { useWeather } from '@/src/hooks/useWeather';

// Types & Utils
import type { PlantHealthMetrics } from '@/src/types/plant';
import { HEALTH_CONFIG } from '@/src/types/plant';
import { calculateUIParameters } from '@/src/utils/sensorMapping';

interface RealTimeDashboardScreenProps {
  plantName?: string;
  channelId: string;
  apiKey: string;
  onRefresh?: () => Promise<void>;
}

export function RealTimeDashboardScreen({
  plantName = 'My Plant',
  channelId,
  apiKey,
  onRefresh: onRefreshProp,
}: RealTimeDashboardScreenProps) {
  // Real-time sensor data synchronization
  const { sensorState, refetch } = useSensorDataSync({
    channelId,
    apiKey,
    updateInterval: 15000, // 15 seconds
    animationDuration: 800,
    enableLogging: true,
  });

  // Device motion for parallax
  const motion = useDeviceMotion(0.3);

  // Health calculation from sensor data
  const healthState = usePlantHealth({
    moisture: sensorState.moisture,
    temperature: sensorState.temperature,
    humidity: sensorState.humidity,
    light: sensorState.light,
    lastUpdated: sensorState.lastUpdated,
  });

  // ML model prediction for plant health insights
  const mlPrediction = usePlantHealthPrediction(
    {
      soil_moisture: sensorState.moisture,
      temperature: sensorState.temperature,
      humidity: sensorState.humidity,
      light: sensorState.light,
    },
    {
      autoPredict: true,
      updateInterval: 30000, // 30 seconds
      cacheDuration: 60000, // 1 minute
      enableLogging: false,
    }
  );

  // Weather data and location
  const weather = useWeather({
    autoFetch: true,
    updateInterval: 600000, // 10 minutes
    enableLogging: false,
  });

  // Calculate UI parameters from sensor data
  const uiParams = calculateUIParameters(
    sensorState.moisture,
    sensorState.temperature,
    sensorState.humidity,
    sensorState.light,
    sensorState.pumpStatus
  );

  // State management
  const [refreshing, setRefreshing] = useState(false);
  const [aiExplanationVisible, setAiExplanationVisible] = useState(false);

  // Gesture animations
  const sensorDataExpanded = useSharedValue(0);

  /**
   * Handle refresh
   */
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefreshProp) {
        await onRefreshProp();
      }
      // Refetch sensor data
      await refetch();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefreshProp, refetch]);

  /**
   * Pan gesture handler for swipe-up sensor data
   */
  const panGestureHandler = {
    onActive: (event: any) => {
      // Swipe up to reveal sensor data (translationY is negative)
      sensorDataExpanded.value = Math.max(0, -event.translationY / 300);
    },
    onEnd: (event: any) => {
      // Snap to expanded or collapsed
      if (event.velocityY < -500 || sensorDataExpanded.value > 0.5) {
        sensorDataExpanded.value = withSpring(1, {
          damping: 12,
          mass: 1,
          stiffness: 100,
        });
      } else {
        sensorDataExpanded.value = withSpring(0, {
          damping: 12,
          mass: 1,
          stiffness: 100,
        });
      }
    },
  };

  /**
   * Long press gesture handler for AI explanation
   */
  const longPressGestureHandler = {
    onBegan: () => {
      setAiExplanationVisible(true);
    },
  };

  // Get colors based on health status
  const colors = HEALTH_CONFIG[healthState.status];

  // Import weather mood function
  const { getWeatherMood } = require('@/src/services/weatherService');

  // Determine colors: weather takes precedence, health affects intensity
  let gradientColors: [string, string] = [colors.background, colors.primary];
  
  if (weather.data) {
    const mood = getWeatherMood(
      weather.data,
      healthState.status === 'healthy' ? 'healthy' : 
      healthState.status === 'warning' ? 'warning' : 'danger'
    );
    gradientColors = [mood.secondaryColor, mood.primaryColor] as const;
  }

  // Error state UI
  if (!channelId || !apiKey) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Missing ThingSpeak credentials</Text>
          <Text style={styles.errorSubtext}>Please provide channelId and apiKey</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.container}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.plantName}>{plantName}</Text>
              <View style={styles.healthBadge}>
                <View
                  style={[
                    styles.statusIndicator,
                    { backgroundColor: colors.primary },
                  ]}
                />
                <Text style={styles.statusText}>
                  {healthState.status.charAt(0).toUpperCase() + healthState.status.slice(1)}
                </Text>
              </View>
            </View>
            <View style={styles.scoreDisplay}>
              <Text style={styles.scoreValue}>{Math.round(healthState.score)}</Text>
              <Text style={styles.scoreLabel}>Health</Text>
            </View>
          </View>

          {/* Main content with scroll and refresh */}
          <PanGestureHandler onGestureEvent={panGestureHandler}>
            <Animated.View style={styles.contentContainer}>
              <ScrollView
                scrollEnabled={sensorDataExpanded.value === 0}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor={colors.primary}
                    progressBackgroundColor={colors.secondary}
                  />
                }
                scrollEventThrottle={16}
                bounces={false}
              >
                {/* Plant Visualization */}
                <LongPressGestureHandler
                  onGestureEvent={longPressGestureHandler}
                  minDurationMs={500}
                >
                  <Animated.View style={styles.plantContainer}>
                    {/* Weather Effects Overlay */}
                    {!sensorState.isLoading && !sensorState.lastError && (
                      <WeatherEffects
                        weather={weather.data}
                        loading={weather.loading}
                        opacity={0.4}
                      />
                    )}

                    {sensorState.isLoading ? (
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={colors.primary} />
                        <Text style={styles.loadingText}>Fetching sensor data...</Text>
                      </View>
                    ) : sensorState.lastError ? (
                      <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>Unable to fetch data</Text>
                        <Text style={styles.errorSubtext}>{sensorState.lastError}</Text>
                      </View>
                    ) : (
                      <PlantVisualization
                        health={healthState.status}
                        healthScore={healthState.score}
                        motion={motion}
                        sensorData={{
                          moisture: sensorState.moisture,
                          temperature: sensorState.temperature,
                          light: sensorState.light,
                        }}
                      />
                    )}
                  </Animated.View>
                </LongPressGestureHandler>

                {/* Weather Widget */}
                {!sensorState.isLoading && !sensorState.lastError && (
                  <View style={styles.weatherContainer}>
                    <WeatherWidget
                      weather={weather.data}
                      insights={weather.insights}
                      loading={weather.loading}
                      error={weather.error}
                      location={weather.location?.city || 'Unknown Location'}
                      onRefresh={() => weather.refresh()}
                    />
                  </View>
                )}

                {/* Plant Health Insights from ML Model */}
                {!sensorState.isLoading && !sensorState.lastError && (
                  <View style={styles.insightContainer}>
                    <PlantInsightCard
                      prediction={mlPrediction.data}
                      loading={mlPrediction.loading}
                      error={mlPrediction.error}
                      onFeedback={(helpful) => {
                        mlPrediction.submitFeedback({
                          helpful,
                          prediction_id: mlPrediction.data?.timestamp,
                        });
                      }}
                    />
                  </View>
                )}

                {/* Recommendations */}
                {healthState.recommendations.length > 0 && (
                  <View style={styles.recommendationsContainer}>
                    <Text style={styles.recommendationsTitle}>Care Tips</Text>
                    {healthState.recommendations.slice(0, 3).map((rec, idx) => (
                      <Text key={idx} style={styles.recommendationItem}>
                        • {rec}
                      </Text>
                    ))}
                  </View>
                )}

                {/* Last update info */}
                <View style={styles.footerInfo}>
                  <Text style={styles.lastUpdateText}>
                    Last updated: {new Date(sensorState.lastUpdated).toLocaleTimeString()}
                  </Text>
                  <Text style={styles.fetchCountText}>
                    {sensorState.fetchCount > 0 && `Data points: ${sensorState.fetchCount}`}
                  </Text>
                </View>
              </ScrollView>
            </Animated.View>
          </PanGestureHandler>

          {/* Sensor Data Overlay */}
          {!sensorState.isLoading && !sensorState.lastError && (
            <SensorDataOverlay
              metrics={{
                temperature: sensorState.temperature,
                humidity: sensorState.humidity,
                moisture: sensorState.moisture,
                light: sensorState.light,
                lastUpdated: sensorState.lastUpdated,
              }}
              health={healthState.status}
              animatedPosition={sensorDataExpanded}
            />
          )}

          {/* AI Explanation Sheet */}
          {aiExplanationVisible && (
            <AIExplanation
              isVisible={aiExplanationVisible}
              health={healthState.status}
              recommendations={healthState.recommendations}
              primaryConcern={healthState.primaryConcern}
              healthScore={healthState.score}
              onClose={() => setAiExplanationVisible(false)}
              animatedPosition={useSharedValue(0)}
            />
          )}
        </LinearGradient>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  plantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  healthBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    opacity: 0.8,
  },
  scoreDisplay: {
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.7,
  },
  contentContainer: {
    flex: 1,
  },
  plantContainer: {
    minHeight: 500,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  weatherContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  insightContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.7,
  },
  errorContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  errorSubtext: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.6,
    textAlign: 'center',
  },
  recommendationsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  recommendationsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  recommendationItem: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 6,
    lineHeight: 18,
  },
  footerInfo: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 4,
  },
  lastUpdateText: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.6,
  },
  fetchCountText: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.5,
  },
});
