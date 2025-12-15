import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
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
import { hapticLight } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Breathing timeline indicator
function TimelineNode({ position, opacity: nodeOpacity }: { position: number; opacity: number }) {
  const scale = useSharedValue(0.8);

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 2800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.8, { duration: 2800, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.timelineNode, { top: `${position}%`, opacity: nodeOpacity }, style]}>
      <View style={styles.nodeCore} />
      <View style={styles.nodeRing} />
    </Animated.View>
  );
}

// History entry - minimal representation
function HistoryEntry({
  time,
  status,
  intensity,
  delay,
}: {
  time: string;
  status: 'stable' | 'improving' | 'declining';
  intensity: number;
  delay: number;
}) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(-20);

  React.useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
    translateX.value = withTiming(0, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const getStatusColor = () => {
    if (status === 'improving') return 'rgba(16,185,129,0.4)';
    if (status === 'declining') return 'rgba(239,68,68,0.4)';
    return 'rgba(245,158,11,0.4)';
  };

  return (
    <Animated.View style={[styles.historyEntry, style]}>
      <View style={styles.entryTime}>
        <Ionicons name="time" size={12} color="rgba(255,255,255,0.25)" />
      </View>

      <View style={styles.entryContent}>
        <View
          style={[
            styles.entryIndicator,
            {
              backgroundColor: getStatusColor(),
              height: 2 + intensity * 2,
            },
          ]}
        />
      </View>

      <View style={styles.entryLabel}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor:
                status === 'improving'
                  ? '#10B981'
                  : status === 'declining'
                  ? '#EF4444'
                  : '#F59E0B',
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

export function PremiumInsights() {
  const [expandedPeriod, setExpandedPeriod] = useState<string | null>(null);

  const handleBack = async () => {
    await hapticLight();
    router.back();
  };

  // Mock timeline data
  const periods = [
    { id: 'week', label: 'This Week', entries: 7 },
    { id: 'month', label: 'This Month', entries: 30 },
    { id: 'year', label: 'This Year', entries: 365 },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0F1A', '#0F1B2E', '#0A0F1A']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableWithoutFeedback onPress={handleBack}>
              <View style={styles.headerButton}>
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color="rgba(255,255,255,0.6)"
                />
              </View>
            </TouchableWithoutFeedback>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Timeline visualization */}
            <View style={styles.timelineZone}>
              <View style={styles.timelineTrack}>
                <TimelineNode position={15} opacity={0.8} />
                <TimelineNode position={35} opacity={0.6} />
                <TimelineNode position={55} opacity={0.7} />
                <TimelineNode position={75} opacity={0.5} />
                <TimelineNode position={92} opacity={0.9} />
              </View>
            </View>

            {/* Period selector */}
            <View style={styles.periodSelector}>
              {periods.map((period) => (
                <TouchableWithoutFeedback
                  key={period.id}
                  onPress={() => {
                    hapticLight();
                    setExpandedPeriod(
                      expandedPeriod === period.id ? null : period.id
                    );
                  }}
                >
                  <View
                    style={[
                      styles.periodButton,
                      expandedPeriod === period.id &&
                        styles.periodButtonActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.periodIndicator,
                        expandedPeriod === period.id &&
                          styles.periodIndicatorActive,
                      ]}
                    />
                  </View>
                </TouchableWithoutFeedback>
              ))}
            </View>

            {/* History entries */}
            {expandedPeriod && (
              <View style={styles.historyZone}>
                {[...Array(8)].map((_, i) => (
                  <HistoryEntry
                    key={i}
                    time={`${12 - i}h ago`}
                    status={
                      i % 3 === 0 ? 'improving' : i % 3 === 1 ? 'stable' : 'declining'
                    }
                    intensity={0.4 + Math.random() * 0.6}
                    delay={i * 50}
                  />
                ))}
              </View>
            )}

            {/* Breathing footer hint */}
            <View style={styles.footerHint}>
              <View style={styles.hintDot} />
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
    height: 56,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  timelineZone: {
    height: 220,
    marginBottom: 40,
    justifyContent: 'center',
  },
  timelineTrack: {
    position: 'relative',
    width: 3,
    height: 200,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 1.5,
    alignSelf: 'center',
  },
  timelineNode: {
    position: 'absolute',
    width: 24,
    height: 24,
    left: -10.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  nodeRing: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: 'rgba(16,185,129,0.3)',
  },
  periodSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
    justifyContent: 'center',
  },
  periodButton: {
    width: 52,
    height: 52,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.16)',
  },
  periodIndicator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  periodIndicatorActive: {
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  historyZone: {
    gap: 16,
    marginBottom: 40,
  },
  historyEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 28,
    gap: 12,
  },
  entryTime: {
    width: 28,
    alignItems: 'center',
  },
  entryContent: {
    flex: 1,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 1.5,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  entryIndicator: {
    width: '100%',
    backgroundColor: 'rgba(245,158,11,0.4)',
    borderRadius: 1.5,
  },
  entryLabel: {
    width: 28,
    alignItems: 'center',
  },
  statusDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  footerHint: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
});

export default PremiumInsights;
