/**
 * WeatherWidget Component
 * Displays current weather and weather-based watering suggestions
 */

import React from 'react';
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
import {
  WeatherData,
  WeatherInsights,
  getWeatherEmoji,
  getWeatherDescription,
} from '../services/weatherService';

interface WeatherWidgetProps {
  weather: WeatherData | null;
  insights: WeatherInsights | null;
  loading?: boolean;
  error?: string | null;
  location?: string;
  onRefresh?: () => Promise<void>;
  style?: ViewStyle;
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  weather,
  insights,
  loading = false,
  error = null,
  location = 'Unknown',
  onRefresh,
  style,
}) => {
  const [refreshing, setRefreshing] = React.useState(false);
  const scaleAnim = React.useRef(new Animated.Value(0)).current;

  // Animate in when weather arrives
  React.useEffect(() => {
    if (weather && !loading) {
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [weather, loading]);

  const handleRefresh = async () => {
    if (onRefresh && !refreshing) {
      setRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }
  };

  if (loading && !weather) {
    return (
      <View style={[styles.container, style]}>
        <ActivityIndicator size="small" color="#6b7280" />
        <Text style={styles.loadingText}>Fetching weather...</Text>
      </View>
    );
  }

  if (error && !weather) {
    return (
      <View style={[styles.container, styles.errorContainer, style]}>
        <Text style={styles.errorText}>Weather unavailable</Text>
        <Text style={styles.errorSubtext}>{error}</Text>
      </View>
    );
  }

  if (!weather || !insights) {
    return null;
  }

  const emoji = getWeatherEmoji(weather.condition);
  const description = getWeatherDescription(weather.condition);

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

  // Determine colors based on weather and watering need
  const getBackgroundColor = () => {
    switch (weather.condition) {
      case 'Rainy':
      case 'Stormy':
        return ['#dbeafe', '#bfdbfe'];
      case 'Cloudy':
        return ['#f1f5f9', '#cbd5e1'];
      case 'Hot':
        return ['#fef3c7', '#fcd34d'];
      case 'Cold':
        return ['#cffafe', '#a5f3fc'];
      case 'Sunny':
      case 'Clear':
        return ['#fef3c7', '#fde047'];
      default:
        return ['#f3f4f6', '#e5e7eb'];
    }
  };

  const getWateringColor = () => {
    if (insights.wateringNeeded) {
      return '#10b981'; // Green
    } else {
      return '#3b82f6'; // Blue (skip watering)
    }
  };

  return (
    <Animated.View style={[styles.animatedContainer, animatedStyle]}>
      <LinearGradient
        colors={getBackgroundColor()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.container, style]}
      >
        {/* Header with Weather */}
        <View style={styles.header}>
          <View style={styles.weatherInfo}>
            <Text style={styles.emoji}>{emoji}</Text>
            <View style={styles.tempInfo}>
              <Text style={styles.description}>{description}</Text>
              <Text style={styles.temperature}>{weather.temperature}°C</Text>
              <Text style={styles.location}>📍 {location}</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.refreshButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color="#6b7280" />
            ) : (
              <Text style={styles.refreshEmoji}>🔄</Text>
            )}
          </Pressable>
        </View>

        {/* Weather Details */}
        <View style={styles.detailsGrid}>
          <WeatherDetail
            label="Humidity"
            value={`${weather.humidity}%`}
            icon="💧"
          />
          <WeatherDetail
            label="Wind"
            value={`${Math.round(weather.windSpeed)} m/s`}
            icon="💨"
          />
          <WeatherDetail
            label="Clouds"
            value={`${weather.cloudiness}%`}
            icon="☁️"
          />
          {weather.rainfall > 0 && (
            <WeatherDetail
              label="Rain"
              value={`${weather.rainfall.toFixed(1)}mm`}
              icon="🌧️"
            />
          )}
        </View>

        {/* Watering Suggestion */}
        <View style={styles.suggestionContainer}>
          <View
            style={[
              styles.wateringBadge,
              {
                backgroundColor: getWateringColor() + '20',
                borderColor: getWateringColor(),
              },
            ]}
          >
            <Text style={[styles.wateringLabel, { color: getWateringColor() }]}>
              {insights.wateringNeeded ? '💧 Water your plant' : '✓ Skip watering'}
            </Text>
            <Text style={styles.wateringReason}>{insights.wateringReason}</Text>
          </View>

          {/* Care Recommendation */}
          <View style={styles.recommendationBox}>
            <Text style={styles.recommendationTitle}>☀️ Today's Care</Text>
            <Text style={styles.recommendationText}>{insights.recommendation}</Text>

            {/* Temperature Warning */}
            {insights.temperatureLevel === 'hot' && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>
                  🔥 High temperature - increase watering and ensure humidity
                </Text>
              </View>
            )}
            {insights.temperatureLevel === 'cold' && (
              <View style={[styles.warningBox, { borderColor: '#06b6d4' }]}>
                <Text style={[styles.warningText, { color: '#06b6d4' }]}>
                  ❄️ Cold weather - reduce watering frequency
                </Text>
              </View>
            )}

            {/* Sun Exposure Info */}
            {insights.sunExposure === 'intense' && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  ☀️ Intense sun exposure - provide shade if needed
                </Text>
              </View>
            )}
            {insights.sunExposure === 'low' && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  🌤️ Low light - ensure adequate placement
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Metadata */}
        <View style={styles.metadata}>
          <Text style={styles.metadataText}>
            Feels like {weather.feelsLike}°C
          </Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

/**
 * Weather Detail Item
 */
interface WeatherDetailProps {
  label: string;
  value: string;
  icon: string;
}

const WeatherDetail: React.FC<WeatherDetailProps> = ({ label, value, icon }) => (
  <View style={styles.detailItem}>
    <Text style={styles.detailIcon}>{icon}</Text>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  animatedContainer: {
    overflow: 'hidden',
    borderRadius: 12,
  },
  container: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emoji: {
    fontSize: 40,
    marginRight: 12,
  },
  tempInfo: {
    flex: 1,
  },
  description: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  temperature: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 2,
  },
  location: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.6,
  },
  refreshEmoji: {
    fontSize: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    minWidth: '45%',
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 8,
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 10,
    color: '#6b7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 2,
  },
  suggestionContainer: {
    gap: 10,
  },
  wateringBadge: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  wateringLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  wateringReason: {
    fontSize: 11,
    color: '#6b7280',
  },
  recommendationBox: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#10b981',
  },
  recommendationTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 11,
    color: '#4b5563',
    lineHeight: 16,
  },
  warningBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#f59e0b',
  },
  warningText: {
    fontSize: 10,
    color: '#b45309',
    fontWeight: '600',
  },
  infoBox: {
    marginTop: 8,
    padding: 8,
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    borderRadius: 6,
  },
  infoText: {
    fontSize: 10,
    color: '#0284c7',
    fontWeight: '600',
  },
  metadata: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  metadataText: {
    fontSize: 11,
    color: '#9ca3af',
    fontStyle: 'italic',
    textAlign: 'center',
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
});

export default WeatherWidget;
