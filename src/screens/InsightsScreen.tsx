import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

interface StatCardProps {
  icon: string;
  title: string;
  value: string;
  unit: string;
  description: string;
  color: string;
}

function StatCard({ icon, title, value, unit, description, color }: StatCardProps) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color, borderLeftWidth: 4 }]}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={28} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statTitle}>{title}</Text>
        <View style={styles.valueRow}>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statUnit}>{unit}</Text>
        </View>
        <Text style={styles.statDescription}>{description}</Text>
      </View>
    </View>
  );
}

interface InsightSectionProps {
  title: string;
  children: React.ReactNode;
}

function InsightSection({ title, children }: InsightSectionProps) {
  return (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function InsightsScreen() {
  const router = useRouter();
  const [insights, setInsights] = useState({
    waterSaved: 245,
    stressFrequency: 12,
    aiProgress: 78,
    plantsMonitored: 5,
    alertsAvoided: 34,
    averageHealthScore: 8.4,
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#667EEA', '#764BA2']} style={styles.gradient}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Plant Insights</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Overview Section */}
          <InsightSection title="Overview">
            <StatCard
              icon="water-outline"
              title="Water Saved"
              value={insights.waterSaved.toString()}
              unit="liters"
              description="Prevented unnecessary watering with smart monitoring"
              color="#3B82F6"
            />
          </InsightSection>

          {/* Health Section */}
          <InsightSection title="Plant Health">
            <StatCard
              icon="alert-circle-outline"
              title="Stress Frequency"
              value={insights.stressFrequency.toString()}
              unit="events"
              description="Number of times plants showed stress signs this month"
              color="#F59E0B"
            />
            <StatCard
              icon="happy-outline"
              title="Average Health"
              value={insights.averageHealthScore.toFixed(1)}
              unit="/10"
              description="Overall wellness score across all monitored plants"
              color="#10B981"
            />
          </InsightSection>

          {/* AI Learning Section */}
          <InsightSection title="AI Learning">
            <View style={styles.aiCard}>
              <View style={styles.aiHeader}>
                <View style={[styles.aiIconContainer, { backgroundColor: '#667EEA15' }]}>
                  <Ionicons name="bulb" size={28} color="#667EEA" />
                </View>
                <View style={styles.aiContent}>
                  <Text style={styles.aiTitle}>Learning Progress</Text>
                  <Text style={styles.aiValue}>{insights.aiProgress}%</Text>
                </View>
              </View>

              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${insights.aiProgress}%` }]}
                />
              </View>

              <Text style={styles.aiDescription}>
                The AI has learned your plant care patterns and environment. It's now optimizing watering schedules with 78% accuracy.
              </Text>

              <View style={styles.aiStats}>
                <View style={styles.aiStat}>
                  <Text style={styles.aiStatLabel}>Training Data</Text>
                  <Text style={styles.aiStatValue}>2,450</Text>
                  <Text style={styles.aiStatUnit}>readings</Text>
                </View>
                <View style={styles.aiStat}>
                  <Text style={styles.aiStatLabel}>Predictions Made</Text>
                  <Text style={styles.aiStatValue}>156</Text>
                  <Text style={styles.aiStatUnit}>alerts</Text>
                </View>
                <View style={styles.aiStat}>
                  <Text style={styles.aiStatLabel}>Model Accuracy</Text>
                  <Text style={styles.aiStatValue}>94%</Text>
                  <Text style={styles.aiStatUnit}>correct</Text>
                </View>
              </View>
            </View>
          </InsightSection>

          {/* Activity Section */}
          <InsightSection title="Activity">
            <StatCard
              icon="leaf"
              title="Plants Monitored"
              value={insights.plantsMonitored.toString()}
              unit="active"
              description="Currently tracking sensors on all connected plants"
              color="#10B981"
            />
            <StatCard
              icon="checkmark-circle-outline"
              title="Alerts Avoided"
              value={insights.alertsAvoided.toString()}
              unit="prevented"
              description="Plant problems caught before they became critical"
              color="#06B6D4"
            />
          </InsightSection>

          {/* Recommendations Section */}
          <InsightSection title="Recommendations">
            <View style={styles.recommendationCard}>
              <View style={styles.recommendationTop}>
                <Ionicons name="bulb-outline" size={24} color="#F59E0B" />
                <Text style={styles.recommendationTitle}>Optimize Light Exposure</Text>
              </View>
              <Text style={styles.recommendationText}>
                Your Monstera in the living room could benefit from 2 more hours of direct sunlight daily.
              </Text>
            </View>

            <View style={styles.recommendationCard}>
              <View style={styles.recommendationTop}>
                <Ionicons name="water" size={24} color="#3B82F6" />
                <Text style={styles.recommendationTitle}>Reduce Watering Frequency</Text>
              </View>
              <Text style={styles.recommendationText}>
                Based on recent patterns, watering every 5-6 days would optimize water usage and plant health.
              </Text>
            </View>

            <View style={styles.recommendationCard}>
              <View style={styles.recommendationTop}>
                <Ionicons name="thermometer" size={24} color="#EF4444" />
                <Text style={styles.recommendationTitle}>Maintain Humidity</Text>
              </View>
              <Text style={styles.recommendationText}>
                Average humidity is at 52%. Consider grouping plants together to naturally increase moisture levels.
              </Text>
            </View>
          </InsightSection>

          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  statUnit: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 6,
    fontWeight: '500',
  },
  statDescription: {
    fontSize: 12,
    color: '#9CA3AF',
    lineHeight: 16,
  },
  aiCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  aiContent: {
    flex: 1,
  },
  aiTitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 2,
  },
  aiValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#667EEA',
    borderRadius: 4,
  },
  aiDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 16,
  },
  aiStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopColor: '#E5E7EB',
    borderTopWidth: 1,
  },
  aiStat: {
    alignItems: 'center',
  },
  aiStatLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  aiStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  aiStatUnit: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  recommendationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  recommendationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 10,
  },
  recommendationText: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
});
