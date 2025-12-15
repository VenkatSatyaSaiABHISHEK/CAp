import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  PanResponder,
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
} from 'react-native-reanimated';
import { useAuth } from '@/src/hooks/useAuth';

const { width, height } = Dimensions.get('window');

// Abstract plant presence - organic, living, minimal
function PlantPresence() {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    // Subtle breathing
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: 4000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.plantPresence, animStyle]}>
      {/* Organic abstract form - suggests plant without literal representation */}
      <View style={styles.plantCore}>
        {/* Central stem suggestion */}
        <View style={styles.centralForm} />

        {/* Radiant organic growth */}
        <View style={[styles.growthNode, styles.node1]} />
        <View style={[styles.growthNode, styles.node2]} />
        <View style={[styles.growthNode, styles.node3]} />
        <View style={[styles.growthNode, styles.node4]} />

        {/* Outer glow - presence without definition */}
        <View style={styles.aura} />
      </View>
    </Animated.View>
  );
}

// Atmospheric data layer - revealed through gesture
function DataHUD({ visible }: { visible: boolean }) {
  const opacity = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 400,
      easing: Easing.inOut(Easing.ease),
    });
  }, [visible]);

  const hudStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: visible ? 'auto' : 'none',
  }));

  return (
    <Animated.View style={[styles.hudContainer, hudStyle]}>
      {/* Minimal contextual info - not numbers by default */}
      <View style={styles.hudContent}>
        <View style={styles.hudLine}>
          <View style={styles.hudDot} />
          <View style={styles.hudBar} />
        </View>
        <View style={[styles.hudLine, styles.hudLineOffset]}>
          <View style={styles.hudDot} />
          <View style={[styles.hudBar, styles.hudBarShort]} />
        </View>
        <View style={[styles.hudLine, styles.hudLineOffset2]}>
          <View style={styles.hudDot} />
          <View style={[styles.hudBar, styles.hudBarMedium]} />
        </View>
      </View>
    </Animated.View>
  );
}

type HealthStatus = 'stable' | 'declining' | 'critical' | 'recovering';

export function AtmosphericDashboard() {
  const { userProfile } = useAuth();
  const [dataVisible, setDataVisible] = useState(false);
  const scrollY = useSharedValue(0);

  // Environmental effect based on plant health
  // In real app: pull from actual plant data
  const healthStatus: HealthStatus = 'stable';

  const getBackgroundColors = (): readonly [string, string, string] => {
    switch (healthStatus) {
      case 'declining':
        return ['#0A0E13', '#1A1E28', '#0F1419'] as const;
      case 'critical':
        return ['#1A0F0F', '#2A1515', '#1A0A0A'] as const;
      case 'recovering':
        return ['#0F1A13', '#1A2E23', '#0F1419'] as const;
      case 'stable':
      default:
        return ['#0F1419', '#1A2E3E', '#0F1419'] as const;
    }
  };

  const getAccentOpacity = (): number => {
    switch (healthStatus) {
      case 'declining':
        return 0.3;
      case 'critical':
        return 0.2;
      case 'recovering':
        return 0.6;
      case 'stable':
      default:
        return 0.5;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getBackgroundColors()}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Minimal header - no branding */}
          <View style={styles.minimalHeader}>
            <View
              style={[
                styles.statusIndicator,
                { opacity: getAccentOpacity() },
              ]}
            />
          </View>

          {/* Main composition - plant as presence */}
          <View style={styles.mainComposition}>
            <PlantPresence />
          </View>

          {/* Gesture zone - reveals data */}
          <TouchableWithoutFeedback onLongPress={() => setDataVisible(!dataVisible)}>
            <View style={styles.gestureZone}>
              <DataHUD visible={dataVisible} />
            </View>
          </TouchableWithoutFeedback>

          {/* Bottom breathing indicator */}
          <View style={styles.bottomIndicator}>
            <View style={[styles.breathDot, { opacity: getAccentOpacity() }]} />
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
  minimalHeader: {
    width: '100%',
    height: 40,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  statusIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#10B981',
  },
  mainComposition: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  plantPresence: {
    width: 240,
    height: 320,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantCore: {
    width: 200,
    height: 280,
    position: 'relative',
  },
  centralForm: {
    position: 'absolute',
    width: 2,
    height: 180,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center',
    top: 40,
  },
  growthNode: {
    position: 'absolute',
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  node1: {
    width: 60,
    height: 60,
    top: 20,
    left: 70,
  },
  node2: {
    width: 50,
    height: 50,
    top: 100,
    right: 20,
  },
  node3: {
    width: 55,
    height: 55,
    top: 170,
    left: 15,
  },
  node4: {
    width: 45,
    height: 45,
    bottom: 30,
    left: 80,
  },
  aura: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.02)',
    alignSelf: 'center',
    top: -10,
  },
  gestureZone: {
    width: '100%',
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hudContainer: {
    width: '100%',
    paddingHorizontal: 40,
    paddingVertical: 24,
  },
  hudContent: {
    gap: 12,
  },
  hudLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hudLineOffset: {
    marginLeft: 20,
  },
  hudLineOffset2: {
    marginLeft: 40,
  },
  hudDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  hudBar: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flex: 1,
  },
  hudBarShort: {
    width: 80,
    flex: undefined,
  },
  hudBarMedium: {
    width: 120,
    flex: undefined,
  },
  bottomIndicator: {
    paddingBottom: 32,
    alignItems: 'center',
  },
  breathDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
});

export default AtmosphericDashboard;
