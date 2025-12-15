import React, { useState, useCallback, useRef } from 'react';
import { View, StyleSheet, Dimensions, RefreshControl, Pressable } from 'react-native';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, Extrapolate, interpolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PlantHealthMetrics, PlantHealthStatus } from '@/src/types/plant';
import { usePlantHealth } from '@/src/hooks/usePlantHealth';
import { useDeviceMotion } from '@/src/hooks/useDeviceMotion';
import { PlantVisualization } from '@/src/components/PlantVisualization';
import { SensorDataOverlay } from '@/src/components/SensorDataOverlay';
import { AIExplanation } from '@/src/components/AIExplanation';
import { HEALTH_CONFIG } from '@/src/types/plant';

const { width, height } = Dimensions.get('window');

interface NewDashboardScreenProps {
  plantId?: string;
  metrics?: PlantHealthMetrics;
  onRefresh?: () => Promise<void>;
}

export function NewDashboardScreen({
  plantId = 'default',
  metrics: externalMetrics,
  onRefresh,
}: NewDashboardScreenProps) {
  // Mock data for development - replace with real data from props/API
  const mockMetrics: PlantHealthMetrics = externalMetrics || {
    moisture: 55,
    temperature: 22,
    humidity: 65,
    light: 75,
    lastUpdated: new Date().toISOString(),
  };

  const [refreshing, setRefreshing] = useState(false);
  const [showSensorData, setShowSensorData] = useState(false);
  const [showAIExplanation, setShowAIExplanation] = useState(false);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  // Calculate plant health
  const health = usePlantHealth(mockMetrics);

  // Device motion for parallax
  const motion = useDeviceMotion(0.3);

  // Animated values
  const sensorOverlayPosition = useSharedValue(0);
  const aiExplanationPosition = useSharedValue(0);
  const pullDownOffset = useSharedValue(0);

  const colors = HEALTH_CONFIG[health.status];

  // Gesture handlers
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY < 0) {
        // Swiping up
        sensorOverlayPosition.value = Math.min(
          1,
          Math.max(0, -event.translationY / (height * 0.3))
        );
      } else {
        // Pull down to refresh
        pullDownOffset.value = Math.max(0, event.translationY);
      }
    })
    .onEnd((event) => {
      // Handle swipe up to show sensor data
      if (event.translationY < -50) {
        setShowSensorData(true);
        sensorOverlayPosition.value = withSpring(1);
      } else {
        sensorOverlayPosition.value = withSpring(0);
      }

      // Handle pull down to refresh
      if (event.translationY > 100 && onRefresh) {
        handleRefresh();
      }
      pullDownOffset.value = withSpring(0);
    });

  const longPressGesture = Gesture.LongPress()
    .duration(500)
    .onStart(() => {
      setShowAIExplanation(true);
      aiExplanationPosition.value = withSpring(1);
    });

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
      // Simulate refresh delay
      await new Promise((resolve) => setTimeout(resolve, 500));
    } finally {
      setRefreshing(false);
      pullDownOffset.value = withSpring(0);
    }
  };

  const closeSensorData = () => {
    sensorOverlayPosition.value = withSpring(0);
    setShowSensorData(false);
  };

  const closeAIExplanation = () => {
    aiExplanationPosition.value = withSpring(0);
    setShowAIExplanation(false);
  };

  const pullDownStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: pullDownOffset.value }],
    };
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <LinearGradient
        colors={[colors.background, colors.primary + '08']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <HeaderContent health={health.status} colors={colors} />
          </View>

          {/* Main content with gestures */}
          <GestureDetector gesture={Gesture.Simultaneous(panGesture, longPressGesture)}>
            <Animated.View style={[styles.contentWrapper, pullDownStyle]}>
              {/* Pull-to-refresh indicator */}
              <RefreshIndicator
                progress={pullDownOffset}
                colors={colors}
              />

              {/* Main plant visualization */}
              <View style={styles.plantContainer}>
                <PlantVisualization
                  health={health.status}
                  healthScore={health.score}
                  motion={motion}
                />

                {/* Interaction hints */}
                <InteractionHints colors={colors} />
              </View>

              {/* Bottom action bar */}
              <View style={styles.actionBar}>
                <ActionButton
                  label="Sensors"
                  icon="📊"
                  onPress={() => {
                    setShowSensorData(true);
                    sensorOverlayPosition.value = withSpring(1);
                  }}
                  colors={colors}
                />
                <ActionButton
                  label="AI Tips"
                  icon="💡"
                  onPress={() => {
                    setShowAIExplanation(true);
                    aiExplanationPosition.value = withSpring(1);
                  }}
                  colors={colors}
                />
                <ActionButton
                  label="Refresh"
                  icon="🔄"
                  onPress={handleRefresh}
                  colors={colors}
                  loading={refreshing}
                />
              </View>
            </Animated.View>
          </GestureDetector>
        </SafeAreaView>

        {/* Sensor data overlay */}
        {showSensorData && (
          <SensorDataOverlay
            metrics={mockMetrics}
            health={health.status}
            animatedPosition={sensorOverlayPosition}
          />
        )}

        {/* Tap outside sensor data to close */}
        {showSensorData && (
          <Pressable
            style={styles.overlay}
            onPress={closeSensorData}
            hitSlop={20}
          />
        )}

        {/* AI explanation sheet */}
        {showAIExplanation && (
          <AIExplanation
            isVisible={showAIExplanation}
            health={health.status}
            recommendations={health.recommendations}
            primaryConcern={health.primaryConcern}
            healthScore={health.score}
            onClose={closeAIExplanation}
            animatedPosition={aiExplanationPosition}
          />
        )}
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

interface HeaderContentProps {
  health: PlantHealthStatus;
  colors: any;
}

function HeaderContent({ health, colors }: HeaderContentProps) {
  const statusTexts: Record<string, string> = {
    healthy: '🌱 Thriving',
    warning: '🌾 Needs Care',
    critical: '🍂 Critical',
    loading: '⏳ Loading',
  };

  return (
    <View style={styles.headerContent}>
      <View>
        <Text style={[styles.plantName, { color: colors.text }]}>My Plant</Text>
        <Text style={[styles.healthStatus, { color: colors.primary }]}>
          {statusTexts[health]}
        </Text>
      </View>
      <View style={[styles.settingsButton, { backgroundColor: colors.primary + '20' }]}>
        <Text style={{ fontSize: 20 }}>⚙️</Text>
      </View>
    </View>
  );
}

interface InteractionHintsProps {
  colors: any;
}

function InteractionHints({ colors }: InteractionHintsProps) {
  return (
    <View style={styles.hints}>
      <HintBadge emoji="☝️" text="Long press for AI tips" colors={colors} />
      <HintBadge emoji="⬆️" text="Swipe up for sensors" colors={colors} />
      <HintBadge emoji="⬇️" text="Pull down to refresh" colors={colors} />
    </View>
  );
}

function HintBadge({
  emoji,
  text,
  colors,
}: {
  emoji: string;
  text: string;
  colors: any;
}) {
  return (
    <View style={[styles.hint, { backgroundColor: colors.primary + '20' }]}>
      <Text style={styles.hintEmoji}>{emoji}</Text>
      <Text style={[styles.hintText, { color: colors.accent }]}>{text}</Text>
    </View>
  );
}

interface ActionButtonProps {
  label: string;
  icon: string;
  onPress: () => void;
  colors: any;
  loading?: boolean;
}

function ActionButton({
  label,
  icon,
  onPress,
  colors,
  loading,
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        {
          backgroundColor: colors.primary + (pressed ? '40' : '20'),
          borderColor: colors.primary,
        },
      ]}
    >
      <Text style={{ fontSize: 20 }}>{loading ? '⏳' : icon}</Text>
      <Text style={[styles.actionButtonLabel, { color: colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

interface RefreshIndicatorProps {
  progress: Animated.SharedValue<number>;
  colors: any;
}

function RefreshIndicator({ progress, colors }: RefreshIndicatorProps) {
  return (
    <View style={[styles.refreshIndicator, { opacity: 0.5 }]}>
      <Text style={{ fontSize: 24 }}>↓</Text>
      <Text style={[{ color: colors.primary, fontSize: 12, fontWeight: '600' }]}>
        Pull to refresh
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  plantName: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.7,
  },
  healthStatus: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 4,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentWrapper: {
    flex: 1,
  },
  plantContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  hints: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    gap: 8,
    alignItems: 'flex-start',
  },
  hint: {
    flexDirection: 'row',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 8,
  },
  hintEmoji: {
    fontSize: 14,
  },
  hintText: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionButtonLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 15,
  },
  refreshIndicator: {
    paddingVertical: 16,
    alignItems: 'center',
    gap: 8,
  },
});

// Type definitions
declare const Text: any;
