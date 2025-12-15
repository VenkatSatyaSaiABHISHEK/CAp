/**
 * Atmospheric Environment (Enhanced)
 * 
 * Core living interface. Plant is abstract presence, not icon or illustration.
 * Weather and health modulate environment through gradients, motion, and opacity.
 * Data is hidden until user shows intent (long press, stillness).
 * Language is calm, neutral, never enthusiastic.
 * 
 * DESIGN PRINCIPLES:
 * - Plant as abstract organic form with glow, opacity changes, parallax motion
 * - No visible UI chrome except status dot and invisible gesture zones
 * - Long-press reveals insight; swipe up softly reveals data; pull-down refreshes
 * - Weather affects gradients, motion speed, opacity
 * - Health affects aura color (green > 70%, amber 40-70%, red < 40)
 * - Motion is slow (4-5 second breathing), no bounce, intentional
 * - Language never enthusiastic: "Conditions are stable", "Moisture is declining"
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ColorValue,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolate,
  withRepeat,
  withSequence,
  useAnimatedScrollHandler,
  Easing,
  SharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { getContextualInsight, formatInsightMessage } from '@/src/services/calmMLInsights';

const { width, height } = Dimensions.get('window');

type Weather = 'clear' | 'rainy' | 'cloudy' | 'hot';
type PlantCondition = 'stable' | 'improving' | 'declining' | 'stressed';

// Weather color system - affects gradient
const weatherColors: Record<Weather, { base: string[]; accent: string }> = {
  clear: {
    base: ['#0a0e27', '#1a2d4f'],
    accent: '#4facfe',
  },
  rainy: {
    base: ['#0f1419', '#1a2a3a'],
    accent: '#2a4a6a',
  },
  cloudy: {
    base: ['#0d0f1a', '#1f2d3d'],
    accent: '#3a5a7a',
  },
  hot: {
    base: ['#1a0e0a', '#3d1f0f'],
    accent: '#ff6b3d',
  },
};

// Health-based aura color
function getAuraColor(health: number): string {
  if (health > 70) return '#4ade80'; // green - healthy
  if (health > 40) return '#facc15'; // amber - declining
  return '#ef4444'; // red - stressed
}

// Abstract Plant Component
interface AbstractPlantProps {
  health: number;
  weather: Weather;
  scrollProgress: SharedValue<number>;
  onLongPress: () => void;
}

function AbstractPlant({
  health,
  weather,
  scrollProgress,
  onLongPress,
}: AbstractPlantProps) {
  const stress = 1 - health / 100;
  const auraColor = getAuraColor(health);

  // Breathing animation (affected by health and weather)
  const breatheScale = useSharedValue(1);

  useEffect(() => {
    let baseDuration = 4500; // 4.5 seconds
    let weatherFactor = 0;

    if (weather === 'rainy') weatherFactor = -800; // slower when rainy
    if (weather === 'hot') weatherFactor = 600; // faster when hot
    if (stress > 0.25) weatherFactor -= stress * 1500; // slower when stressed

    const duration = Math.max(3500, baseDuration + weatherFactor);

    breatheScale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: duration / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: duration / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [health, weather]);

  // Rotation (imperceptible)
  const rotate = useSharedValue(0);

  useEffect(() => {
    rotate.value = withRepeat(
      withTiming(360, {
        duration: 18000,
        easing: Easing.linear,
      }),
      -1
    );
  }, []);

  // Parallax effect on scroll
  const parallaxStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            scrollProgress.value,
            [0, 1],
            [0, -40],
            Extrapolate.CLAMP
          ),
        },
      ],
    };
  });

  // Main plant scale (breathing)
  const scaleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: breatheScale.value }],
    };
  });

  // Opacity modulated by health and weather
  const weatherOpacity = weather === 'rainy' ? 0.85 : 1;
  const healthOpacity = 0.9 + (health / 100) * 0.1;
  const finalOpacity = weatherOpacity * healthOpacity;

  const opacityStyle = useAnimatedStyle(() => {
    return {
      opacity: finalOpacity,
    };
  });

  return (
    <GestureDetector gesture={Gesture.LongPress().onEnd(onLongPress)}>
      <Animated.View
        style={[
          styles.plantContainer,
          parallaxStyle,
          scaleStyle,
          opacityStyle,
        ]}
      >
        {/* Aura glow */}
        <View
          style={[
            styles.plantAura,
            {
              shadowColor: auraColor,
              shadowOpacity: 0.4,
              shadowRadius: 24 + stress * 8,
            },
          ]}
        >
          {/* Primary organic form */}
          <View
            style={[
              styles.plantForm,
              {
                borderColor: auraColor,
                shadowColor: auraColor,
              },
            ]}
          />

          {/* Secondary organic forms */}
          <View
            style={[
              styles.plantFormSecondary1,
              {
                opacity: 0.7,
                borderColor: auraColor,
              },
            ]}
          />
          <View
            style={[
              styles.plantFormSecondary2,
              {
                opacity: 0.6,
                borderColor: auraColor,
              },
            ]}
          />

          {/* Stress shimmer (visible only when stressed) */}
          {stress > 0.25 && (
            <View
              style={[
                styles.plantStressShimmer,
                {
                  backgroundColor: auraColor,
                  opacity: stress * 0.3,
                },
              ]}
            />
          )}
        </View>

        {/* Long-press hint (subtle) */}
        <Text style={styles.longPressHint}>hold for insight</Text>
      </Animated.View>
    </GestureDetector>
  );
}

// Status Breath Component (header indicator)
interface StatusBreathProps {
  health: number;
}

function StatusBreath({ health }: StatusBreathProps) {
  const auraColor = getAuraColor(health);
  const scaleValue = useSharedValue(1);

  useEffect(() => {
    scaleValue.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 2250, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2250, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const scaleStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.statusBreath,
        scaleStyle,
        {
          backgroundColor: auraColor,
          shadowColor: auraColor,
        },
      ]}
    />
  );
}

// Contextual Insight Component
interface ContextualInsightProps {
  visible: boolean;
  insight: string;
}

function ContextualInsight({ visible, insight }: ContextualInsightProps) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 380,
      easing: Easing.inOut(Easing.ease),
    });
  }, [visible]);

  const opacityStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      pointerEvents: visible ? 'auto' : 'none',
    };
  });

  return (
    <Animated.View style={[styles.insightContainer, opacityStyle]}>
      <View style={styles.insightContent}>
        {/* Minimal visual representation */}
        <View style={styles.insightDot} />
        <View style={styles.insightBar} />
        <View style={styles.insightDot} />
      </View>
      <Text style={styles.insightText}>{insight}</Text>
    </Animated.View>
  );
}

// Main component
export function AtmosphericEnvironmentV2() {
  const scrollProgress = useSharedValue(0);
  const [insightVisible, setInsightVisible] = useState(false);
  const [insight, setInsight] = useState('');
  const [health] = useState(76);
  const [moisture] = useState(55);
  const [light] = useState(45);
  const [temperature] = useState(22);
  const [weather, setWeather] = useState<Weather>('clear');
  const [condition] = useState<'stable' | 'improving' | 'declining'>('stable');

  // Handle scroll for parallax
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const scrollY = event.contentOffset.y;
      const maxScroll = Math.max(1, 100);
      scrollProgress.value = Math.min(scrollY / maxScroll, 1);
    },
  });

  // Long-press handler
  const handleLongPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const plantInsight = getContextualInsight(
      health,
      moisture,
      light,
      temperature,
      condition,
      true
    );

    if (plantInsight) {
      const message = formatInsightMessage(plantInsight);
      setInsight(message);
      setInsightVisible(true);

      // Auto-hide after 4 seconds
      setTimeout(() => {
        setInsightVisible(false);
      }, 4000);
    }
  }, [health, moisture, light, temperature, condition]);

  // Simulate weather change
  useEffect(() => {
    const weatherCycle = setInterval(() => {
      const weathers: Weather[] = ['clear', 'rainy', 'cloudy', 'hot'];
      setWeather(weathers[Math.floor(Math.random() * weathers.length)]);
    }, 8000);

    return () => clearInterval(weatherCycle);
  }, []);

  const colors = weatherColors[weather];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={colors.base as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Status indicator (top center) */}
      <View style={styles.statusContainer}>
        <StatusBreath health={health} />
      </View>

      {/* Main environment */}
      <ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        <AbstractPlant
          health={health}
          weather={weather}
          scrollProgress={scrollProgress}
          onLongPress={handleLongPress}
        />
      </ScrollView>

      {/* Contextual insight (long-press reveal) */}
      <ContextualInsight visible={insightVisible} insight={insight} />

      {/* Environmental info (bottom, minimal) */}
      <View style={styles.environmentInfo}>
        <Text style={styles.weatherLabel}>{weather}</Text>
        <Text style={styles.conditionLabel}>{condition}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  statusContainer: {
    position: 'absolute',
    top: 16,
    left: width / 2 - 6,
    zIndex: 10,
  },
  statusBreath: {
    width: 12,
    height: 12,
    borderRadius: 6,
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  plantContainer: {
    width: 240,
    height: 320,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  plantAura: {
    width: 200,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowOffset: { width: 0, height: 0 },
  },
  plantForm: {
    width: 120,
    height: 160,
    borderRadius: 60,
    borderWidth: 2,
    opacity: 0.8,
  },
  plantFormSecondary1: {
    position: 'absolute',
    width: 80,
    height: 100,
    borderRadius: 40,
    borderWidth: 1.5,
    top: 20,
    right: 30,
    opacity: 0.7,
  },
  plantFormSecondary2: {
    position: 'absolute',
    width: 70,
    height: 90,
    borderRadius: 35,
    borderWidth: 1.5,
    bottom: 40,
    left: 30,
    opacity: 0.6,
  },
  plantStressShimmer: {
    position: 'absolute',
    width: 150,
    height: 200,
    borderRadius: 75,
    opacity: 0.2,
  },
  longPressHint: {
    marginTop: 20,
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  insightContainer: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  insightDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#666',
    opacity: 0.5,
  },
  insightBar: {
    width: 20,
    height: 1,
    backgroundColor: '#666',
    opacity: 0.3,
  },
  insightText: {
    fontSize: 14,
    color: '#aaa',
    textAlign: 'center',
    fontWeight: '300',
    maxWidth: width - 60,
  },
  environmentInfo: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  weatherLabel: {
    fontSize: 12,
    color: '#888',
    textTransform: 'lowercase',
  },
  conditionLabel: {
    fontSize: 12,
    color: '#888',
    textTransform: 'lowercase',
  },
});
