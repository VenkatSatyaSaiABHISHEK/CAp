/**
 * WeatherEffects Component
 * Renders weather-based visual effects on top of the plant
 */

import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { WeatherCondition, WeatherData } from '../services/weatherService';

const { width, height } = Dimensions.get('window');

interface WeatherEffectsProps {
  weather: WeatherData | null;
  loading?: boolean;
  opacity?: number;
  style?: ViewStyle;
}

interface Raindrop {
  id: string;
  left: number;
  delay: number;
}

const WeatherEffects: React.FC<WeatherEffectsProps> = ({
  weather,
  loading = false,
  opacity = 0.6,
  style,
}) => {
  // Generate raindrop positions
  const generateRaindrops = (): Raindrop[] => {
    const drops: Raindrop[] = [];
    for (let i = 0; i < 12; i++) {
      drops.push({
        id: `drop-${i}`,
        left: Math.random() * width,
        delay: Math.random() * 0.5,
      });
    }
    return drops;
  };

  const [raindrops] = React.useState(generateRaindrops());
  const sunGlowAnim = React.useRef(new Animated.Value(0)).current;
  const heatWaveAnim = React.useRef(new Animated.Value(0)).current;

  // Animate sun glow
  useEffect(() => {
    if (weather?.condition === 'Sunny' || weather?.condition === 'Hot') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sunGlowAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(sunGlowAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    return () => sunGlowAnim.setValue(0);
  }, [weather?.condition]);

  // Animate heat waves
  useEffect(() => {
    if (weather?.condition === 'Hot') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(heatWaveAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(heatWaveAnim, {
            toValue: 0,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }

    return () => heatWaveAnim.setValue(0);
  }, [weather?.condition]);

  if (!weather || loading) {
    return null;
  }

  const sunGlowOpacity = sunGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, opacity],
  });

  return (
    <View style={[styles.container, style]} pointerEvents="none">
      {/* Rain Effect */}
      {(weather.condition === 'Rainy' || weather.condition === 'Stormy') && (
        <View style={styles.effectContainer}>
          {raindrops.map((drop) => (
            <Raindrop
              key={drop.id}
              left={drop.left}
              delay={drop.delay}
              intensity={weather.rainfall}
            />
          ))}
        </View>
      )}

      {/* Cloud Overlay */}
      {weather.condition === 'Cloudy' && (
        <LinearGradient
          colors={['rgba(148, 163, 184, 0.3)', 'rgba(100, 116, 139, 0.2)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cloudOverlay}
        />
      )}

      {/* Storm Overlay */}
      {weather.condition === 'Stormy' && (
        <LinearGradient
          colors={['rgba(51, 65, 85, 0.4)', 'rgba(30, 41, 59, 0.3)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.stormOverlay}
        />
      )}

      {/* Sun Glow */}
      {(weather.condition === 'Sunny' ||
        weather.condition === 'Clear' ||
        weather.condition === 'Hot') && (
        <Animated.View
          style={[
            styles.sunGlow,
            { opacity: sunGlowOpacity },
          ]}
        >
          <LinearGradient
            colors={['rgba(255, 193, 7, 0.6)', 'rgba(255, 152, 0, 0.3)', 'transparent']}
            start={{ x: 0.5, y: 0.5 }}
            end={{ x: 0, y: 0 }}
            style={styles.sunGlowGradient}
          />
        </Animated.View>
      )}

      {/* Heat Waves */}
      {weather.condition === 'Hot' && (
        <>
          <Animated.View
            style={[
              styles.heatWave,
              {
                opacity: heatWaveAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.3],
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.heatWave2,
              {
                opacity: heatWaveAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 0],
                }),
                transform: [
                  {
                    scaleY: heatWaveAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.3],
                    }),
                  },
                ],
              },
            ]}
          />
        </>
      )}

      {/* Cold Overlay */}
      {weather.condition === 'Cold' && (
        <LinearGradient
          colors={['rgba(6, 182, 212, 0.2)', 'rgba(14, 165, 233, 0.15)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.coldOverlay}
        />
      )}

      {/* Windy Particles */}
      {weather.condition === 'Windy' && <WindParticles />}
    </View>
  );
};

/**
 * Raindrop Component - Animated falling droplets
 */
interface RaindropProps {
  left: number;
  delay: number;
  intensity: number;
}

const Raindrop: React.FC<RaindropProps> = ({ left, delay, intensity }) => {
  const fallAnim = React.useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    // Duration varies by intensity (heavier rain = faster drops)
    const duration = Math.max(800, 2000 - intensity * 100);

    Animated.loop(
      Animated.sequence([
        Animated.delay(delay * 200),
        Animated.timing(fallAnim, {
          toValue: height + 50,
          duration,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => fallAnim.setValue(-50);
  }, [intensity]);

  return (
    <Animated.View
      style={[
        styles.raindrop,
        {
          left,
          transform: [{ translateY: fallAnim }],
        },
      ]}
    />
  );
};

/**
 * Wind Particles Component - Animated wind effect
 */
const WindParticles: React.FC = () => {
  const particles = Array.from({ length: 5 }).map((_, i) => (
    <WindParticle key={i} delay={i * 0.2} />
  ));

  return <View style={styles.windContainer}>{particles}</View>;
};

/**
 * Individual Wind Particle
 */
interface WindParticleProps {
  delay: number;
}

const WindParticle: React.FC<WindParticleProps> = ({ delay }) => {
  const windAnim = React.useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay * 500),
        Animated.timing(windAnim, {
          toValue: width + 50,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => windAnim.setValue(-50);
  }, []);

  const topPosition = Math.random() * (height * 0.6);

  return (
    <Animated.View
      style={[
        styles.windParticle,
        {
          top: topPosition,
          transform: [{ translateX: windAnim }],
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  effectContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  raindrop: {
    position: 'absolute',
    width: 2,
    height: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.7)',
    borderRadius: 1,
  },
  cloudOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  stormOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  sunGlow: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sunGlowGradient: {
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
  },
  heatWave: {
    position: 'absolute',
    bottom: '20%',
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: 'rgba(255, 152, 0, 0.3)',
    borderRadius: 50,
  },
  heatWave2: {
    position: 'absolute',
    bottom: '15%',
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderRadius: 60,
  },
  coldOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  windContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  windParticle: {
    position: 'absolute',
    width: 3,
    height: 3,
    backgroundColor: 'rgba(156, 163, 175, 0.5)',
    borderRadius: 1.5,
  },
});

export default WeatherEffects;
