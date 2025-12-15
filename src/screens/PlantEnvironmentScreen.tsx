import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  PanResponder,
  Animated as RNAnimated,
  TouchableWithoutFeedback,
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
} from 'react-native-reanimated';
import { hapticMedium, hapticLight } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Living plant visualization - abstract, organic, responsive
function PlantVisualization({ health }: { health: number }) {
  const stress = 1 - health / 100;
  const scale = useSharedValue(1);
  const droop = useSharedValue(stress * 0.15);

  React.useEffect(() => {
    // Breathing affected by health
    const frequency = 3000 + stress * 2000; // Slower if stressed
    scale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.98, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [health]);

  const plantStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.plantViz, plantStyle]}>
      {/* Central stem */}
      <View style={[styles.stem, { opacity: 1 - stress * 0.3 }]} />

      {/* Main growth forms */}
      <View style={[styles.leaf, styles.leafLeft, { opacity: 1 - stress * 0.2 }]} />
      <View style={[styles.leaf, styles.leafRight, { opacity: 1 - stress * 0.2 }]} />
      <View style={[styles.leaf, styles.leafTop, { opacity: 1 - stress * 0.15 }]} />

      {/* Health aura */}
      <View
        style={[
          styles.healthAura,
          {
            backgroundColor:
              health > 70
                ? 'rgba(16,185,129,0.1)'
                : health > 40
                ? 'rgba(245,158,11,0.1)'
                : 'rgba(239,68,68,0.1)',
          },
        ]}
      />

      {/* Stress shimmer (visible when declining) */}
      {stress > 0.2 && (
        <View style={[styles.stressShimmer, { opacity: stress * 0.3 }]} />
      )}
    </Animated.View>
  );
}

// Contextual metrics - hidden until requested
function MetricsPanel({ expanded }: { expanded: boolean }) {
  const opacity = useSharedValue(expanded ? 1 : 0);
  const translateY = useSharedValue(expanded ? 0 : 20);

  React.useEffect(() => {
    opacity.value = withTiming(expanded ? 1 : 0, {
      duration: 300,
      easing: Easing.inOut(Easing.ease),
    });
    translateY.value = withTiming(expanded ? 0 : 20, {
      duration: 300,
      easing: Easing.inOut(Easing.ease),
    });
  }, [expanded]);

  const panelStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
    pointerEvents: expanded ? 'auto' : 'none',
  }));

  return (
    <Animated.View style={[styles.metricsPanel, panelStyle]}>
      {/* Minimal metric representation */}
      <View style={styles.metricRow}>
        <View style={styles.metricLabel}>
          <View style={styles.metricDot} />
        </View>
        <View style={[styles.metricBar, { width: '65%' }]} />
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricLabel}>
          <View style={styles.metricDot} />
        </View>
        <View style={[styles.metricBar, { width: '48%' }]} />
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricLabel}>
          <View style={styles.metricDot} />
        </View>
        <View style={[styles.metricBar, { width: '72%' }]} />
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricLabel}>
          <View style={styles.metricDot} />
        </View>
        <View style={[styles.metricBar, { width: '55%' }]} />
      </View>
    </Animated.View>
  );
}

export function PlantEnvironmentScreen() {
  const [metricsVisible, setMetricsVisible] = useState(false);
  const plantHealth = 78; // In real app: pull from data

  const handleBack = async () => {
    await hapticLight();
    router.back();
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={
          plantHealth > 70
            ? ['#0F1419', '#1A2E3E', '#0F1419']
            : plantHealth > 40
            ? ['#1A1513', '#2A1F15', '#0F1419']
            : ['#1A0F0F', '#2A1515', '#0F1419']
        }
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Minimal header */}
          <View style={styles.header}>
            <TouchableWithoutFeedback onPress={handleBack}>
              <View style={styles.backButton}>
                <Ionicons name="chevron-back" size={24} color="rgba(255,255,255,0.6)" />
              </View>
            </TouchableWithoutFeedback>
          </View>

          {/* Plant as the environment */}
          <TouchableWithoutFeedback
            onPress={() => {
              hapticMedium();
              setMetricsVisible(!metricsVisible);
            }}
          >
            <View style={styles.plantZone}>
              <PlantVisualization health={plantHealth} />
              <MetricsPanel expanded={metricsVisible} />
            </View>
          </TouchableWithoutFeedback>

          {/* Interaction hint */}
          <View style={styles.footer}>
            <View
              style={[
                styles.hintDot,
                { opacity: metricsVisible ? 0.2 : 0.4 },
              ]}
            />
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  header: {
    width: '100%',
    paddingHorizontal: 20,
    height: 50,
    justifyContent: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantZone: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  plantViz: {
    width: 280,
    height: 380,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stem: {
    position: 'absolute',
    width: 2,
    height: 220,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 1,
  },
  leaf: {
    position: 'absolute',
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  leafLeft: {
    width: 70,
    height: 70,
    left: 30,
    top: 80,
  },
  leafRight: {
    width: 65,
    height: 65,
    right: 35,
    top: 150,
  },
  leafTop: {
    width: 50,
    height: 50,
    top: 20,
    alignSelf: 'center',
  },
  healthAura: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    top: -20,
  },
  stressShimmer: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(239,68,68,0.05)',
  },
  metricsPanel: {
    position: 'absolute',
    bottom: 60,
    width: '80%',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  metricLabel: {
    width: 20,
    alignItems: 'center',
  },
  metricDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  metricBar: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  footer: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  hintDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
});

export default PlantEnvironmentScreen;
