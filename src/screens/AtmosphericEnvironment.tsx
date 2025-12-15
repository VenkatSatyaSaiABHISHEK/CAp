import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableWithoutFeedback,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  withRepeat,
  withSequence,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { hapticLight, hapticMedium } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Weather data type
type Weather = 'clear' | 'rainy' | 'cloudy' | 'hot';

// Plant health with subtle ML insight (not announced)
type PlantCondition = 'stable' | 'improving' | 'declining' | 'stressed';

// Abstract organic plant - responsive to health and weather
function AbstractPlant({
  health,
  weather,
  scrollProgress,
}: {
  health: number;
  weather: Weather;
  scrollProgress: Animated.SharedValue<number>;
}) {
  const stress = 1 - health / 100;
  const scale = useSharedValue(1);
  const opacityValue = useSharedValue(1 - stress * 0.15);
  const rotationZ = useSharedValue(0);

  // Breathing affected by health and weather
  useEffect(() => {
    const baseFrequency = 4500;
    const stressFrequency = stress * 1500;
    const weatherFrequency = weather === 'rainy' ? -800 : weather === 'hot' ? 600 : 0;
    const frequency = baseFrequency + stressFrequency + weatherFrequency;

    scale.value = withRepeat(
      withSequence(
        withTiming(1.09, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    rotationZ.value = withRepeat(
      withSequence(
        withTiming(2.5, { duration: 18000, easing: Easing.linear }),
        withTiming(-2.5, { duration: 18000, easing: Easing.linear })
      ),
      -1
    );
  }, [health, weather]);

  // Parallax from scroll
  const parallaxStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollProgress.value, [0, 1], [0, -30], Extrapolate.CLAMP) },
      { scale: scale.value },
      { rotateZ: `${rotationZ.value}deg` },
    ],
    opacity: opacityValue.value,
  }));

  return (
    <Animated.View style={[styles.abstractPlant, parallaxStyle]}>
      {/* Primary organic form - main presence */}
      <View
        style={[
          styles.primaryOrgan,
          {
            backgroundColor:
              weather === 'rainy'
                ? 'rgba(255,255,255,0.05)'
                : weather === 'hot'
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(255,255,255,0.06)',
          },
        ]}
      />

      {/* Secondary growth forms */}
      <View style={[styles.secondaryOrgan, styles.organ1]} />
      <View style={[styles.secondaryOrgan, styles.organ2]} />
      <View style={[styles.tertiaryOrgan, styles.organ3]} />

      {/* Health aura - modulated by condition */}
      <View
        style={[
          styles.healthAura,
          {
            backgroundColor:
              health > 70
                ? 'rgba(16,185,129,0.06)'
                : health > 40
                ? 'rgba(245,158,11,0.05)'
                : 'rgba(239,68,68,0.05)',
            opacity: weather === 'rainy' ? 0.03 : 0.06,
          },
        ]}
      />

      {/* Stress shimmer - only visible when declining */}
      {stress > 0.25 && (
        <View style={[styles.stressShimmer, { opacity: stress * 0.2 }]} />
      )}
    </Animated.View>
  );
}

// Contextual insight - revealed only on long press
function ContextualInsight({
  visible,
  condition,
}: {
  visible: boolean;
  condition: PlantCondition;
}) {
  const opacity = useSharedValue(visible ? 1 : 0);
  const translateY = useSharedValue(visible ? 0 : 24);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 380,
      easing: Easing.inOut(Easing.ease),
    });
    translateY.value = withTiming(visible ? 0 : 24, {
      duration: 380,
      easing: Easing.inOut(Easing.ease),
    });
  }, [visible]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
    pointerEvents: visible ? 'auto' : 'none',
  }));

  const getConditionMessage = (): string => {
    switch (condition) {
      case 'improving':
        return 'Conditions are improving';
      case 'declining':
        return 'Moisture is declining';
      case 'stressed':
        return 'Light levels are low';
      default:
        return 'Conditions are stable';
    }
  };

  return (
    <Animated.View style={[styles.contextualInsight, style]}>
      <View style={styles.insightContent}>
        <View style={styles.insightDot} />
        <View style={styles.insightLine} />
        <View style={styles.insightDot} />
      </View>
    </Animated.View>
  );
}

// Status breath - synced with plant
function StatusBreath({
  health,
  weather,
}: {
  health: number;
  weather: Weather;
}) {
  const opacity = useSharedValue(0.35);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    const frequency = 4000 + (1 - health / 100) * 1200;
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.75, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.35, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.85, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [health, weather]);

  const breathStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const getHealthColor = () => {
    if (health > 70) return '#10B981';
    if (health > 40) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <Animated.View style={[styles.statusBreath, breathStyle]}>
      <View
        style={[
          styles.statusDot,
          {
            backgroundColor: getHealthColor(),
          },
        ]}
      />
    </Animated.View>
  );
}

export function AtmosphericEnvironment() {
  const [refreshing, setRefreshing] = useState(false);
  const [insightVisible, setInsightVisible] = useState(false);
  const scrollProgress = useSharedValue(0);

  // Mock data
  const health = 76;
  const weather: Weather = 'clear';
  const condition: PlantCondition = 'stable';

  // Long press for insight
  const handleLongPress = async () => {
    await hapticMedium();
    setInsightVisible(!insightVisible);
  };

  // Pull down refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await hapticMedium();
    setTimeout(() => setRefreshing(false), 1200);
  };

  const getEnvironmentGradient = (): [string, string, string] => {
    // Weather modulates the environment
    if (weather === 'rainy') {
      return ['#050810', '#0A1018', '#050810'];
    }
    if (weather === 'hot') {
      return ['#0F0A05', '#1A1510', '#050810'];
    }
    // Health also affects environment
    if (health > 70) {
      return ['#0A0F1A', '#0F1B2E', '#0A0F1A'];
    }
    if (health > 40) {
      return ['#15120A', '#1F1810', '#0A0F1A'];
    }
    return ['#1A0A0A', '#2A0F0F', '#0A0F1A'];
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getEnvironmentGradient()}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header - status indicator only */}
          <View style={styles.header}>
            <StatusBreath health={health} weather={weather} />
          </View>

          {/* Main environment */}
          <ScrollView
            style={styles.scrollView}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            onScroll={(e) => {
              scrollProgress.value = e.nativeEvent.contentOffset.y / (height * 0.3);
            }}
          >
            {/* Plant as central presence */}
            <TouchableWithoutFeedback onLongPress={handleLongPress}>
              <View style={styles.plantZone}>
                <AbstractPlant
                  health={health}
                  weather={weather}
                  scrollProgress={scrollProgress}
                />
                <ContextualInsight visible={insightVisible} condition={condition} />
              </View>
            </TouchableWithoutFeedback>

            {/* Breathing footer hint */}
            <View style={styles.footerZone}>
              <View
                style={[
                  styles.footerDot,
                  { opacity: insightVisible ? 0.15 : 0.25 },
                ]}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 12,
  },
  statusBreath: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scrollView: {
    flex: 1,
  },
  plantZone: {
    height: height * 0.55,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  abstractPlant: {
    width: 280,
    height: 380,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  primaryOrgan: {
    position: 'absolute',
    width: 110,
    height: 150,
    borderRadius: 65,
    top: 10,
  },
  secondaryOrgan: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  organ1: {
    width: 85,
    height: 85,
    top: 100,
    right: 25,
  },
  organ2: {
    width: 75,
    height: 75,
    bottom: 85,
    left: 15,
  },
  tertiaryOrgan: {
    position: 'absolute',
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  organ3: {
    width: 60,
    height: 60,
    bottom: 35,
    right: 45,
  },
  healthAura: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    alignSelf: 'center',
    top: -40,
  },
  stressShimmer: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(239,68,68,0.06)',
  },
  contextualInsight: {
    position: 'absolute',
    width: '85%',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  insightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  insightDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  insightLine: {
    flex: 1,
    height: 0.75,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  footerZone: {
    height: height * 0.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 1.75,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

export default AtmosphericEnvironment;
