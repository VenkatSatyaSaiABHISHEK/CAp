import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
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

// Premium plant presence - abstract, organic, living
function PlantCore() {
  const scale = useSharedValue(1);
  const rotateZ = useSharedValue(0);

  useEffect(() => {
    // Slow, rhythmic breathing
    scale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 4500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.97, { duration: 4500, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    // Imperceptible rotation
    rotateZ.value = withRepeat(
      withSequence(
        withTiming(3, { duration: 15000, easing: Easing.linear }),
        withTiming(-3, { duration: 15000, easing: Easing.linear })
      ),
      -1
    );
  }, []);

  const plantStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotateZ: `${rotateZ.value}deg` },
    ],
  }));

  return (
    <Animated.View style={[styles.plantCore, plantStyle]}>
      {/* Organic growth forms - asymmetric and alive */}
      <View style={styles.primaryForm}>
        <View style={styles.formGradient} />
      </View>
      <View style={[styles.secondaryForm, styles.secondary1]}>
        <View style={styles.formGradient} />
      </View>
      <View style={[styles.secondaryForm, styles.secondary2]}>
        <View style={styles.formGradient} />
      </View>
      <View style={[styles.tertiaryForm, styles.tertiary1]}>
        <View style={styles.formGradient} />
      </View>

      {/* Outer presence - glow and depth */}
      <View style={styles.auraLayer} />
    </Animated.View>
  );
}

// Contextual metrics - revealed on interaction
function PlantMetrics({ visible }: { visible: boolean }) {
  const opacity = useSharedValue(visible ? 1 : 0);
  const translateY = useSharedValue(visible ? 0 : 16);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 360,
      easing: Easing.inOut(Easing.ease),
    });
    translateY.value = withTiming(visible ? 0 : 16, {
      duration: 360,
      easing: Easing.inOut(Easing.ease),
    });
  }, [visible]);

  const metricsStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
    pointerEvents: visible ? 'auto' : 'none',
  }));

  return (
    <Animated.View style={[styles.metricsLayer, metricsStyle]}>
      <View style={styles.metricItem}>
        <View style={styles.metricDot} />
        <View style={[styles.metricBar, { width: '68%' }]} />
      </View>
      <View style={styles.metricItem}>
        <View style={styles.metricDot} />
        <View style={[styles.metricBar, { width: '52%' }]} />
      </View>
      <View style={styles.metricItem}>
        <View style={styles.metricDot} />
        <View style={[styles.metricBar, { width: '71%' }]} />
      </View>
    </Animated.View>
  );
}

// Status indicator - breathing with health
function StatusBreath({ health }: { health: number }) {
  const opacity = useSharedValue(0.4);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    const stress = 1 - health / 100;
    const speed = 3000 + stress * 2000;

    opacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: speed / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: speed / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: speed / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.8, { duration: speed / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [health]);

  const breathStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.statusBreath, breathStyle]}>
      <View
        style={[
          styles.statusDot,
          {
            backgroundColor:
              health > 70 ? '#10B981' : health > 40 ? '#F59E0B' : '#EF4444',
          },
        ]}
      />
    </Animated.View>
  );
}

export function PremiumDashboard() {
  const [metricsOpen, setMetricsOpen] = useState(false);
  const plantHealth = 78; // Mock data

  const handlePlantPress = async () => {
    await hapticMedium();
    setMetricsOpen(!metricsOpen);
  };

  // Determine environment based on health
  const getGradientColors = (): [string, string, string] => {
    if (plantHealth > 70) {
      return ['#0A0F1A', '#0F1B2E', '#0A0F1A'];
    } else if (plantHealth > 40) {
      return ['#15120A', '#1F1810', '#0A0F1A'];
    }
    return ['#1A0A0A', '#2A0F0F', '#0A0F1A'];
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            style={styles.scrollView}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            {/* Header - minimal presence */}
            <View style={styles.header}>
              <StatusBreath health={plantHealth} />
            </View>

            {/* Main composition - plant as environment */}
            <TouchableWithoutFeedback onPress={handlePlantPress}>
              <View style={styles.mainZone}>
                <PlantCore />
                <PlantMetrics visible={metricsOpen} />
              </View>
            </TouchableWithoutFeedback>

            {/* Subtle interaction hint */}
            <View style={styles.hintZone}>
              <View
                style={[
                  styles.hintIndicator,
                  { opacity: metricsOpen ? 0.15 : 0.3 },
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
  scrollView: {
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
  mainZone: {
    height: height * 0.55,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  plantCore: {
    width: 260,
    height: 360,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  primaryForm: {
    position: 'absolute',
    width: 100,
    height: 140,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: 20,
  },
  formGradient: {
    position: 'absolute',
    inset: 0,
    borderRadius: 60,
    backgroundColor: 'rgba(16,185,129,0.08)',
  },
  secondaryForm: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  secondary1: {
    width: 85,
    height: 85,
    top: 100,
    right: 30,
  },
  secondary2: {
    width: 75,
    height: 75,
    bottom: 80,
    left: 20,
  },
  tertiaryForm: {
    position: 'absolute',
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  tertiary1: {
    width: 60,
    height: 60,
    bottom: 30,
    right: 50,
  },
  auraLayer: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(16,185,129,0.04)',
    alignSelf: 'center',
    top: -40,
  },
  metricsLayer: {
    position: 'absolute',
    width: '85%',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 14,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  metricDot: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
    backgroundColor: 'rgba(255,255,255,0.35)',
    flexShrink: 0,
  },
  metricBar: {
    height: 0.75,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  hintZone: {
    height: height * 0.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintIndicator: {
    width: 3.5,
    height: 3.5,
    borderRadius: 1.75,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

export default PremiumDashboard;
