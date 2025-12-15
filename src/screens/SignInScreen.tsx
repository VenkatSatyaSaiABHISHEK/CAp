import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { hapticSuccess, hapticError, hapticMedium } from '@/src/utils/haptics';

const { height } = Dimensions.get('window');

// Abstract breathing plant symbol component
function BreathingPlantSymbol() {
  const pulseScale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.4);

  useEffect(() => {
    // Breathing pulse animation (3-second cycle)
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.1, {
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1
    );

    // Glow pulsing
    glowOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, {
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(0.4, {
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
        })
      ),
      -1
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={styles.plantContainer}>
      {/* Outer glow */}
      <Animated.View style={[styles.plantGlow, glowStyle]} />

      {/* Plant symbol container */}
      <Animated.View style={[styles.plantSymbol, animatedStyle]}>
        {/* Stem */}
        <View style={styles.stem} />

        {/* Leaves - abstract geometric design */}
        <View style={styles.leafContainer}>
          {/* Left leaf */}
          <View
            style={[
              styles.leaf,
              {
                left: -20,
                top: 10,
                transform: [{ rotate: '-35deg' }],
              },
            ]}
          />

          {/* Right leaf */}
          <View
            style={[
              styles.leaf,
              {
                right: -20,
                top: 10,
                transform: [{ rotate: '35deg' }],
              },
            ]}
          />

          {/* Top leaf */}
          <View
            style={[
              styles.leaf,
              {
                top: -10,
                alignSelf: 'center',
              },
            ]}
          />
        </View>
      </Animated.View>
    </View>
  );
}

export function SignInScreen() {
  const [loading, setLoading] = useState(false);
  const fadeOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(0.95);

  useEffect(() => {
    // Fade in on mount
    fadeOpacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: fadeOpacity.value,
  }));

  const handleGoogleSignIn = async () => {
    await hapticMedium();
    setLoading(true);

    try {
      // TODO: Implement Google Sign-In with Firebase
      // For now, simulating successful login
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      await hapticSuccess();
      setTimeout(() => router.replace('/dashboard'), 300);
    } catch (error: any) {
      await hapticError();
      Toast.show({
        type: 'error',
        text1: 'Authentication failed',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#0F5C3C', '#1A7A5E', '#5C7C73', '#8B7763']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.content, fadeStyle]}>
          {/* Breathing Plant Symbol */}
          <View style={styles.symbolSection}>
            <BreathingPlantSymbol />
          </View>

          {/* Text Section */}
          <View style={styles.textSection}>
            <Text style={styles.appTitle}>Plant Health</Text>
            <Text style={styles.tagline}>Your plant's health, quietly understood.</Text>
          </View>

          {/* Google Sign-In Button */}
          <View style={styles.buttonSection}>
            <TouchableOpacity
              onPress={handleGoogleSignIn}
              disabled={loading}
              style={styles.buttonWrapper}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.88)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.googleButton}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#0F5C3C" />
                ) : (
                  <>
                    {/* Google "G" icon as SVG-like circle */}
                    <View style={styles.googleIconContainer}>
                      <Text style={styles.googleIconText}>G</Text>
                    </View>
                    <Text style={styles.buttonText}>Continue with Google</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Subtle divider text */}
            <Text style={styles.privacyText}>
              Sign in securely with your Google account
            </Text>
          </View>

          {/* Bottom breathing indicator */}
          <View style={styles.indicatorSection}>
            <View style={styles.breathingDot} />
            <Text style={styles.indicatorText}>Listening to your plants</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  symbolSection: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantContainer: {
    width: 120,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: 'rgba(255, 255, 255, 0.3)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
  },
  plantSymbol: {
    width: 100,
    height: 140,
    position: 'relative',
  },
  stem: {
    position: 'absolute',
    width: 3,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    alignSelf: 'center',
    top: 40,
  },
  leafContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  leaf: {
    width: 28,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 14,
    position: 'absolute',
  },
  textSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '300',
    color: '#ffffff',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '400',
    letterSpacing: 0.3,
    maxWidth: '85%',
    textAlign: 'center',
  },
  buttonSection: {
    marginBottom: 40,
  },
  buttonWrapper: {
    marginBottom: 12,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  googleIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  googleIconText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F5C3C',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    letterSpacing: 0.3,
  },
  privacyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    fontWeight: '400',
  },
  indicatorSection: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 20,
  },
  breathingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  indicatorText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '400',
    letterSpacing: 0.2,
  },
});

export default SignInScreen;
