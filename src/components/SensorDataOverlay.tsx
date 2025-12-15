import React, { useMemo } from 'react';
import { View, StyleSheet, Text, Dimensions, ScrollView } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Text as SvgText, Path } from 'react-native-svg';
import type { PlantHealthMetrics, PlantHealthStatus } from '@/src/types/plant';
import { HEALTH_CONFIG, OPTIMAL_RANGES } from '@/src/types/plant';

const { width, height } = Dimensions.get('window');

interface SensorDataOverlayProps {
  metrics: PlantHealthMetrics | null;
  health: PlantHealthStatus;
  animatedPosition: Animated.SharedValue<number>;
}

export function SensorDataOverlay({ metrics, health, animatedPosition }: SensorDataOverlayProps) {
  const colors = HEALTH_CONFIG[health];

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      animatedPosition.value,
      [0, 1],
      [height * 0.5, 0],
      Extrapolate.CLAMP
    );

    return {
      transform: [{ translateY }],
    };
  });

  if (!metrics) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <LinearGradient
        colors={[colors.background, colors.primary + '15']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      >
        {/* Handle indicator */}
        <View style={styles.handleContainer}>
          <View style={[styles.handle, { backgroundColor: colors.primary }]} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Sensor Data</Text>
          <Text style={[styles.timestamp, { color: colors.accent }]}>
            Updated {formatTime(metrics.lastUpdated)}
          </Text>
        </View>

        {/* Sensor cards grid */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <SensorGauge
            label="Moisture"
            value={metrics.moisture}
            unit="%"
            optimal={OPTIMAL_RANGES.moisture}
            colors={colors}
          />
          <SensorGauge
            label="Temperature"
            value={metrics.temperature}
            unit="°C"
            optimal={OPTIMAL_RANGES.temperature}
            colors={colors}
          />
          <SensorGauge
            label="Humidity"
            value={metrics.humidity}
            unit="%"
            optimal={OPTIMAL_RANGES.humidity}
            colors={colors}
          />
          <SensorGauge
            label="Light"
            value={metrics.light}
            unit="Lux"
            optimal={OPTIMAL_RANGES.light}
            colors={colors}
          />

          {/* Spacer */}
          <View style={styles.spacer} />
        </ScrollView>
      </LinearGradient>
    </Animated.View>
  );
}

interface SensorGaugeProps {
  label: string;
  value: number;
  unit: string;
  optimal: { min: number; max: number; critical: { min: number; max: number } };
  colors: any;
}

function SensorGauge({ label, value, unit, optimal, colors }: SensorGaugeProps) {
  const { min, max, critical } = optimal;
  const isOptimal = value >= min && value <= max;
  const isCritical = value < critical.min || value > critical.max;

  // Calculate percentage for visualization
  const range = critical.max - critical.min;
  const percent = Math.max(0, Math.min(100, ((value - critical.min) / range) * 100));

  const statusColor = isCritical ? '#EF4444' : isOptimal ? '#10B981' : '#F59E0B';

  return (
    <View style={[styles.gaugeCard, { borderColor: colors.primary + '30' }]}>
      {/* Header */}
      <View style={styles.gaugeHeader}>
        <Text style={[styles.gaugeLabel, { color: colors.text }]}>{label}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusColor + '20', borderColor: statusColor },
          ]}
        >
          <Text style={[styles.statusText, { color: statusColor }]}>
            {isCritical ? 'Critical' : isOptimal ? 'Optimal' : 'Warning'}
          </Text>
        </View>
      </View>

      {/* Value display */}
      <View style={styles.valueContainer}>
        <Text style={[styles.value, { color: colors.primary }]}>
          {typeof value === 'number' ? value.toFixed(1) : value}
        </Text>
        <Text style={[styles.unit, { color: colors.accent }]}>{unit}</Text>
      </View>

      {/* Gauge visualization */}
      <View style={styles.gaugeVisual}>
        {/* Background bar */}
        <View
          style={[
            styles.gaugeBg,
            {
              backgroundColor: colors.accent,
              opacity: 0.2,
            },
          ]}
        />

        {/* Filled bar */}
        <Animated.View
          style={[
            styles.gaugeFill,
            {
              backgroundColor: statusColor,
              width: `${percent}%`,
            },
          ]}
        />

        {/* Optimal range indicators */}
        <OptimalRangeIndicators
          min={min}
          max={max}
          critical={critical}
          value={value}
          colors={colors}
        />
      </View>

      {/* Range text */}
      <View style={styles.rangeInfo}>
        <Text style={[styles.rangeText, { color: colors.accent }]}>
          Optimal: {min.toFixed(0)} - {max.toFixed(0)} {unit}
        </Text>
      </View>
    </View>
  );
}

function OptimalRangeIndicators(props: any) {
  const { min, max, critical, value, colors } = props;

  // Calculate positions as percentages
  const range = critical.max - critical.min;
  const minPos = ((min - critical.min) / range) * 100;
  const maxPos = ((max - critical.min) / range) * 100;

  return (
    <View style={styles.rangeIndicators}>
      {/* Min boundary */}
      <View
        style={[
          styles.indicator,
          {
            left: `${minPos}%`,
            backgroundColor: colors.primary,
          },
        ]}
      />

      {/* Max boundary */}
      <View
        style={[
          styles.indicator,
          {
            left: `${maxPos}%`,
            backgroundColor: colors.primary,
          },
        ]}
      />

      {/* Optimal zone highlight */}
      <View
        style={[
          styles.optimalZone,
          {
            left: `${minPos}%`,
            right: `${100 - maxPos}%`,
            backgroundColor: colors.primary,
            opacity: 0.15,
          },
        ]}
      />
    </View>
  );
}

function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSeconds < 60) return 'just now';
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    return `${Math.floor(diffSeconds / 86400)}d ago`;
  } catch {
    return 'recently';
  }
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.7,
    zIndex: 20,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  background: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    opacity: 0.4,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
  },
  gaugeCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  gaugeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gaugeLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  value: {
    fontSize: 32,
    fontWeight: '700',
  },
  unit: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  gaugeVisual: {
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    position: 'relative',
  },
  gaugeBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 12,
    opacity: 0.8,
  },
  rangeIndicators: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  indicator: {
    position: 'absolute',
    width: 2,
    height: '100%',
    opacity: 0.5,
  },
  optimalZone: {
    position: 'absolute',
    top: 0,
    height: '100%',
  },
  rangeInfo: {
    alignItems: 'flex-start',
  },
  rangeText: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.7,
  },
  spacer: {
    height: 40,
  },
});
