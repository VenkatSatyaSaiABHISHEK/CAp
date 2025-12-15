/**
 * PlantInsightCard Component
 * Displays plant health insights with natural language explanation
 * No "AI" label - feels natural and organic
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Animated,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { HealthPrediction, getHealthStatusColor, getHealthStatusEmoji } from '../services/mlModelService';

interface PlantInsightCardProps {
  prediction: HealthPrediction | null;
  loading?: boolean;
  error?: string | null;
  onFeedback?: (helpful: boolean) => void;
  style?: ViewStyle;
}

const PlantInsightCard: React.FC<PlantInsightCardProps> = ({
  prediction,
  loading = false,
  error = null,
  onFeedback,
  style,
}) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  // Animate in when prediction arrives
  useEffect(() => {
    if (prediction && !loading) {
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [prediction, loading]);

  const handleFeedback = (helpful: boolean) => {
    setFeedbackGiven(true);
    onFeedback?.(helpful);

    // Auto-dismiss feedback UI after 2 seconds
    setTimeout(() => {
      setShowFeedback(false);
      setFeedbackGiven(false);
    }, 2000);
  };

  if (loading) {
    return (
      <View style={[styles.container, style]}>
        <ActivityIndicator size="small" color="#6b7280" />
        <Text style={styles.loadingText}>Analyzing plant health...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.errorContainer, style]}>
        <Text style={styles.errorText}>Unable to analyze plant health</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
      </View>
    );
  }

  if (!prediction) {
    return null;
  }

  const statusColor = getHealthStatusColor(prediction.status);
  const statusEmoji = getHealthStatusEmoji(prediction.status);
  const healthPercentage = Math.round(prediction.health_score * 100);

  const animatedStyle = {
    opacity: scaleAnim,
    transform: [
      {
        scale: scaleAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1],
        }),
      },
    ],
  };

  return (
    <Animated.View style={[styles.animatedContainer, animatedStyle]}>
      <LinearGradient
        colors={[statusColor + '15', statusColor + '08']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradientContainer, style]}
      >
        {/* Header with Status */}
        <View style={styles.header}>
          <View style={styles.statusContainer}>
            <Text style={styles.emoji}>{statusEmoji}</Text>
            <View style={styles.statusInfo}>
              <Text style={styles.statusLabel}>{prediction.status}</Text>
              <Text style={styles.healthScore}>{healthPercentage}% healthy</Text>
            </View>
          </View>
          <View style={[styles.confidenceBadge, { borderColor: statusColor }]}>
            <Text style={[styles.confidenceText, { color: statusColor }]}>
              {Math.round(prediction.confidence * 100)}%
            </Text>
          </View>
        </View>

        {/* Explanation */}
        <Text style={styles.explanation}>{prediction.explanation}</Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Feedback Section */}
        <View style={styles.feedbackContainer}>
          {!feedbackGiven ? (
            <>
              <Text style={styles.feedbackQuestion}>Was this helpful?</Text>
              <View style={styles.feedbackButtons}>
                <Pressable
                  style={({ pressed }) => [
                    styles.feedbackButton,
                    styles.likeButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => handleFeedback(true)}
                >
                  <Text style={styles.feedbackButtonText}>👍 Yes</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.feedbackButton,
                    styles.dislikeButton,
                    pressed && styles.buttonPressed,
                  ]}
                  onPress={() => handleFeedback(false)}
                >
                  <Text style={styles.feedbackButtonText}>👎 No</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View style={styles.feedbackThanks}>
              <Text style={styles.feedbackThankText}>Thank you for your feedback! 💚</Text>
            </View>
          )}
        </View>

        {/* Metadata */}
        <View style={styles.metadata}>
          <Text style={styles.metadataText}>
            Based on moisture, temperature, humidity & light levels
          </Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  animatedContainer: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  container: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  errorContainer: {
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#dc2626',
  },
  errorSubtext: {
    fontSize: 12,
    color: '#b91c1c',
    marginTop: 4,
  },
  gradientContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
  },
  healthScore: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  explanation: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginBottom: 12,
  },
  feedbackContainer: {
    marginBottom: 8,
  },
  feedbackQuestion: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8,
  },
  feedbackButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  feedbackButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  likeButton: {
    backgroundColor: '#ecfdf5',
    borderColor: '#d1fae5',
  },
  dislikeButton: {
    backgroundColor: '#fef2f2',
    borderColor: '#fee2e2',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  feedbackButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  feedbackThanks: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  feedbackThankText: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
  },
  metadata: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  metadataText: {
    fontSize: 11,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
});

export default PlantInsightCard;
