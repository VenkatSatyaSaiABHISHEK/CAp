import React from 'react';
import { View, StyleSheet, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { useAnimatedStyle, interpolate, Extrapolate, FadeIn, FadeOut } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import type { PlantHealthStatus } from '@/src/types/plant';
import { HEALTH_CONFIG } from '@/src/types/plant';

const { width, height } = Dimensions.get('window');

interface AIExplanationProps {
  isVisible: boolean;
  health: PlantHealthStatus;
  recommendations: string[];
  primaryConcern?: string;
  healthScore: number;
  onClose: () => void;
  animatedPosition: Animated.SharedValue<number>;
}

export function AIExplanation({
  isVisible,
  health,
  recommendations,
  primaryConcern,
  healthScore,
  onClose,
  animatedPosition,
}: AIExplanationProps) {
  if (!isVisible) {
    return null;
  }

  const colors = HEALTH_CONFIG[health];

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(animatedPosition.value, [0, 1], [0, 1], Extrapolate.CLAMP);
    const translateY = interpolate(animatedPosition.value, [0, 1], [height, 0], Extrapolate.CLAMP);

    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <Animated.View style={[styles.overlay, animatedStyle]} entering={FadeIn} exiting={FadeOut}>
      <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />

      <Animated.View style={[styles.container, animatedStyle]}>
        <LinearGradient
          colors={[colors.background, colors.primary + '10']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.content}
        >
          {/* Handle indicator */}
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: colors.primary }]} />
          </View>

          {/* Close button */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={{ color: colors.accent, fontSize: 24 }}>✕</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <HealthStatus health={health} colors={colors} score={healthScore} />

            <Text style={[styles.title, { color: colors.text }]}>Plant Health Analysis</Text>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Primary concern card */}
            {primaryConcern && primaryConcern !== 'none' && (
              <ConcernCard concern={primaryConcern} colors={colors} />
            )}

            {/* Recommendations */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                📋 What to Do
              </Text>

              <View style={styles.recommendationsList}>
                {recommendations.map((rec, idx) => (
                  <RecommendationItem key={idx} text={rec} colors={colors} index={idx} />
                ))}
              </View>
            </View>

            {/* Health tips */}
            <HealthTipsSection colors={colors} />

            {/* Spacer */}
            <View style={styles.spacer} />
          </ScrollView>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
}

interface HealthStatusProps {
  health: PlantHealthStatus;
  colors: any;
  score: number;
}

function HealthStatus({ health, colors, score }: HealthStatusProps) {
  const statusTexts: Record<string, string> = {
    healthy: '✓ Plant is Thriving',
    warning: '⚠ Needs Attention',
    critical: '🚨 Critical Care Needed',
    loading: 'Loading...',
  };

  const statusDescriptions: Record<string, string> = {
    healthy: 'Your plant is in excellent condition. Keep up the great care!',
    warning: 'Your plant needs some adjustments to thrive.',
    critical: 'Your plant needs immediate care to survive.',
    loading: 'Analyzing plant health...',
  };

  return (
    <View style={[styles.statusCard, { backgroundColor: colors.primary + '20', borderColor: colors.primary }]}>
      <Text style={[styles.statusEmoji, { fontSize: health === 'healthy' ? 32 : 28 }]}>
        {health === 'healthy'
          ? '🌱'
          : health === 'warning'
            ? '🌾'
            : health === 'critical'
              ? '🍂'
              : '⏳'}
      </Text>

      <View style={styles.statusInfo}>
        <Text style={[styles.statusTitle, { color: colors.primary }]}>
          {statusTexts[health]}
        </Text>
        <Text style={[styles.statusDescription, { color: colors.accent }]}>
          {statusDescriptions[health]}
        </Text>
      </View>

      <View style={[styles.scoreDisplay, { backgroundColor: colors.primary + '30' }]}>
        <Text style={[styles.scoreValue, { color: colors.primary }]}>{Math.round(score)}</Text>
      </View>
    </View>
  );
}

function ConcernCard({ concern, colors }: { concern: string; colors: any }) {
  const concernInfo: Record<string, { emoji: string; title: string; description: string }> = {
    moisture: {
      emoji: '💧',
      title: 'Moisture Imbalance',
      description:
        'The soil moisture level is not optimal. Too much or too little water affects nutrient uptake.',
    },
    temperature: {
      emoji: '🌡️',
      title: 'Temperature Stress',
      description:
        'The ambient temperature is outside the optimal range. This slows growth and weakens the plant.',
    },
    light: {
      emoji: '💡',
      title: 'Insufficient Light',
      description:
        'The plant is not receiving enough light for photosynthesis. It needs brighter conditions.',
    },
    humidity: {
      emoji: '💨',
      title: 'Humidity Issues',
      description:
        'The humidity level is affecting the plant\'s ability to regulate water through its leaves.',
    },
    none: {
      emoji: '✓',
      title: 'All Good',
      description: 'Everything is perfect! No immediate concerns.',
    },
  };

  const info = concernInfo[concern] || concernInfo.none;

  return (
    <View style={[styles.concernCard, { borderColor: colors.primary }]}>
      <View style={styles.concernHeader}>
        <Text style={styles.concernEmoji}>{info.emoji}</Text>
        <Text style={[styles.concernTitle, { color: colors.text }]}>{info.title}</Text>
      </View>
      <Text style={[styles.concernDescription, { color: colors.accent }]}>
        {info.description}
      </Text>
    </View>
  );
}

interface RecommendationItemProps {
  text: string;
  colors: any;
  index: number;
}

function RecommendationItem({ text, colors, index }: RecommendationItemProps) {
  const emojis = ['✓', '→', '🎯', '💡', '📌'];

  return (
    <View style={[styles.recommendationItem, { borderColor: colors.accent + '30' }]}>
      <View
        style={[
          styles.recommendationNumber,
          { backgroundColor: colors.primary + '20' },
        ]}
      >
        <Text style={[styles.recommendationEmoji, { color: colors.primary }]}>
          {emojis[index % emojis.length]}
        </Text>
      </View>
      <Text style={[styles.recommendationText, { color: colors.text }]} numberOfLines={3}>
        {text}
      </Text>
    </View>
  );
}

function HealthTipsSection({ colors }: { colors: any }) {
  const tips = [
    {
      emoji: '⏰',
      title: 'Regular Monitoring',
      description: 'Check your plant sensors daily for optimal results.',
    },
    {
      emoji: '🌍',
      title: 'Stable Environment',
      description: 'Keep temperature and humidity stable for plant health.',
    },
    {
      emoji: '🚿',
      title: 'Water Wisely',
      description: 'Water when soil moisture drops below 40% for most plants.',
    },
    {
      emoji: '☀️',
      title: 'Proper Light',
      description: 'Most plants need 12-16 hours of light daily.',
    },
  ];

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        💡 Care Tips
      </Text>

      <View style={styles.tipsGrid}>
        {tips.map((tip, idx) => (
          <TipCard key={idx} tip={tip} colors={colors} />
        ))}
      </View>
    </View>
  );
}

function TipCard({ tip, colors }: { tip: any; colors: any }) {
  return (
    <View
      style={[
        styles.tipCard,
        {
          backgroundColor: colors.primary + '15',
          borderColor: colors.primary + '30',
        },
      ]}
    >
      <Text style={styles.tipEmoji}>{tip.emoji}</Text>
      <Text style={[styles.tipTitle, { color: colors.text }]}>{tip.title}</Text>
      <Text style={[styles.tipDescription, { color: colors.accent }]}>
        {tip.description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: height * 0.85,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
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
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 20,
    zIndex: 10,
    padding: 8,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 16,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  statusEmoji: {
    fontSize: 32,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  scoreDisplay: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  concernCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  concernHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  concernEmoji: {
    fontSize: 24,
  },
  concernTitle: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  concernDescription: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  recommendationsList: {
    gap: 12,
  },
  recommendationItem: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  recommendationNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recommendationEmoji: {
    fontSize: 18,
    fontWeight: '700',
  },
  recommendationText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
  },
  tipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  tipCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  tipEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  tipDescription: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 12,
  },
  spacer: {
    height: 40,
  },
});
