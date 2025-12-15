import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';

interface HealthData {
  timestamp: Date;
  moisture: number;
  temperature: number;
  humidity: number;
  light: number;
  status: 'healthy' | 'warning' | 'critical';
}

interface MetricCardProps {
  icon: string;
  label: string;
  value: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
}

function MetricCard({ icon, label, value, unit, status }: MetricCardProps) {
  const statusColor = status === 'healthy' ? '#10B981' : status === 'warning' ? '#F59E0B' : '#EF4444';

  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIconContainer, { backgroundColor: statusColor + '20' }]}>
        <Ionicons name={icon as any} size={24} color={statusColor} />
      </View>
      <View style={styles.metricContent}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>
          {value.toFixed(1)}<Text style={styles.metricUnit}>{unit}</Text>
        </Text>
      </View>
      <View style={[styles.statusIndicator, { backgroundColor: statusColor }]} />
    </View>
  );
}

interface HealthEventProps {
  timestamp: Date;
  event: string;
  icon: string;
  color: string;
}

function HealthEvent({ timestamp, event, icon, color }: HealthEventProps) {
  return (
    <View style={styles.timelineEventContainer}>
      <View style={[styles.timelineDot, { backgroundColor: color }]}>
        <Ionicons name={icon as any} size={12} color="#fff" />
      </View>
      <View style={styles.timelineContent}>
        <Text style={styles.timelineTime}>
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
        <Text style={styles.timelineEventText}>{event}</Text>
      </View>
    </View>
  );
}

interface Plant {
  id: string;
  name: string;
  type: string;
  location: string;
  image: string;
  health: 'excellent' | 'good' | 'fair' | 'poor';
  lastWatered: Date;
  soilMoisture: number;
  temperature: number;
  humidity: number;
  light: number;
}

export default function PlantDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [playbackMode, setPlaybackMode] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  // Mock plant data
  const plant: Plant = {
    id: params.id as string || '1',
    name: params.name as string || 'Monstera Deliciosa',
    type: 'Indoor Plant',
    location: 'Living Room',
    image: 'https://images.unsplash.com/photo-1614613535308-eb5fbd8d2c17?w=400&h=400&fit=crop',
    health: 'excellent',
    lastWatered: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    soilMoisture: 65,
    temperature: 22,
    humidity: 55,
    light: 75,
  };

  // Mock historical data
  const healthHistory: HealthData[] = [
    {
      timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      moisture: 45,
      temperature: 20,
      humidity: 50,
      light: 60,
      status: 'warning',
    },
    {
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      moisture: 55,
      temperature: 21,
      humidity: 52,
      light: 65,
      status: 'healthy',
    },
    {
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      moisture: 70,
      temperature: 22,
      humidity: 54,
      light: 70,
      status: 'healthy',
    },
    {
      timestamp: new Date(),
      moisture: 65,
      temperature: 22,
      humidity: 55,
      light: 75,
      status: 'healthy',
    },
  ];

  const healthColor = plant.health === 'excellent' ? '#10B981' : plant.health === 'good' ? '#3B82F6' : '#F59E0B';

  const getHealthIcon = (health: string) => {
    switch (health) {
      case 'excellent':
        return 'checkmark-circle';
      case 'good':
        return 'happy';
      case 'fair':
        return 'alert-circle';
      case 'poor':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const startPlayback = () => {
    setPlaybackMode(true);
    setPlaybackIndex(0);
  };

  const nextFrame = () => {
    if (playbackIndex < healthHistory.length - 1) {
      setPlaybackIndex(playbackIndex + 1);
    } else {
      setPlaybackMode(false);
      setPlaybackIndex(0);
    }
  };

  const currentData = playbackMode ? healthHistory[playbackIndex] : healthHistory[healthHistory.length - 1];

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#667EEA', '#764BA2']} style={styles.gradient}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Plant Details</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Plant Image */}
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: plant.image }}
              style={styles.plantImage}
            />
            <LinearGradient
              colors={['rgba(0,0,0,0.5)', 'transparent']}
              style={styles.imageOverlay}
            />
          </View>

          {/* Plant Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <View>
                <Text style={styles.plantName}>{plant.name}</Text>
                <Text style={styles.plantType}>{plant.type}</Text>
              </View>
              <View style={[styles.healthBadge, { backgroundColor: healthColor + '20' }]}>
                <Ionicons name={getHealthIcon(plant.health)} size={20} color={healthColor} />
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location" size={16} color="#667EEA" />
              <Text style={styles.infoText}>{plant.location}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="water" size={16} color="#667EEA" />
              <Text style={styles.infoText}>
                Last watered {Math.floor((Date.now() - plant.lastWatered.getTime()) / (24 * 60 * 60 * 1000))} days ago
              </Text>
            </View>
          </View>

          {/* Playback Controls */}
          {playbackMode && (
            <View style={styles.playbackContainer}>
              <View style={styles.playbackHeader}>
                <Text style={styles.playbackTitle}>Historical Playback</Text>
                <TouchableOpacity
                  onPress={() => {
                    setPlaybackMode(false);
                    setPlaybackIndex(0);
                  }}
                >
                  <Ionicons name="close" size={20} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={styles.timelineSlider}>
                <View
                  style={[
                    styles.timelineProgress,
                    { width: `${(playbackIndex / (healthHistory.length - 1)) * 100}%` },
                  ]}
                />
              </View>

              <Text style={styles.playbackDate}>
                {currentData.timestamp.toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>

              <TouchableOpacity onPress={nextFrame} style={styles.nextButton}>
                <Text style={styles.nextButtonText}>
                  {playbackIndex === healthHistory.length - 1 ? 'Done' : 'Next Frame'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Current Metrics */}
          <View style={styles.metricsContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Current Status</Text>
              {!playbackMode && (
                <TouchableOpacity onPress={startPlayback}>
                  <View style={styles.playButton}>
                    <Ionicons name="play" size={14} color="#667EEA" />
                    <Text style={styles.playButtonText}>History</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>

            <MetricCard
              icon="water"
              label="Soil Moisture"
              value={currentData.moisture}
              unit="%"
              status={currentData.moisture < 40 ? 'critical' : currentData.moisture < 50 ? 'warning' : 'healthy'}
            />
            <MetricCard
              icon="thermometer"
              label="Temperature"
              value={currentData.temperature}
              unit="°C"
              status={
                currentData.temperature < 15 || currentData.temperature > 28
                  ? 'critical'
                  : currentData.temperature < 18 || currentData.temperature > 26
                  ? 'warning'
                  : 'healthy'
              }
            />
            <MetricCard
              icon="water-outline"
              label="Humidity"
              value={currentData.humidity}
              unit="%"
              status={currentData.humidity < 40 ? 'warning' : 'healthy'}
            />
            <MetricCard
              icon="sunny"
              label="Light Level"
              value={currentData.light}
              unit="%"
              status={currentData.light < 30 ? 'critical' : currentData.light < 50 ? 'warning' : 'healthy'}
            />
          </View>

          {/* Timeline */}
          <View style={styles.timelineContainer}>
            <Text style={styles.sectionTitle}>Recent Events</Text>
            <HealthEvent
              timestamp={new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)}
              event="Plant watered"
              icon="water"
              color="#3B82F6"
            />
            <HealthEvent
              timestamp={new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)}
              event="Health improved to excellent"
              icon="checkmark-circle"
              color="#10B981"
            />
            <HealthEvent
              timestamp={new Date(Date.now() - 12 * 60 * 60 * 1000)}
              event="Soil moisture increased"
              icon="trending-up"
              color="#667EEA"
            />
            <HealthEvent
              timestamp={new Date(Date.now() - 6 * 60 * 60 * 1000)}
              event="Light level optimal"
              icon="sunny"
              color="#F59E0B"
            />
          </View>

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
  imageContainer: {
    width: '100%',
    height: 300,
    marginTop: 12,
    position: 'relative',
  },
  plantImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  infoCard: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  infoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  plantName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  plantType: {
    fontSize: 14,
    color: '#6B7280',
  },
  healthBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#4B5563',
  },
  playbackContainer: {
    marginHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  playbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  playbackTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  timelineSlider: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    marginBottom: 12,
    overflow: 'hidden',
  },
  timelineProgress: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  playbackDate: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 12,
  },
  nextButton: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667EEA',
  },
  metricsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  playButtonText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#667EEA',
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  metricIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  metricContent: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  metricUnit: {
    fontSize: 14,
    fontWeight: '400',
    color: '#9CA3AF',
    marginLeft: 4,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  timelineContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  timelineEventContainer: {
    marginBottom: 16,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  timelineContent: {
    marginLeft: 40,
  },
  timelineTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 4,
  },
  timelineEventText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
});
