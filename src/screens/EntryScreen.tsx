import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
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

const { height } = Dimensions.get('window');

// Abstract plant presence - minimal lines forming plant shape
function PlantPresence() {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.plantPresence, style]}>
      {/* Minimal abstract plant lines */}
      <View style={styles.plantLine} />
      <View style={[styles.plantLine, styles.plantLineLeft]} />
      <View style={[styles.plantLine, styles.plantLineRight]} />
    </Animated.View>
  );
}

export function EntryScreen() {
  const fadeIn = useSharedValue(0);

  useEffect(() => {
    fadeIn.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
  }));

  const handleGuestAccess = async () => {
    await hapticMedium();
    router.push('/guest-setup');
  };

  const handleSignIn = async () => {
    await hapticLight();
    router.push('/auth/signin');
  };

  return (
    <LinearGradient
      colors={['#0F1419', '#1A2332', '#2D3E52']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.content, fadeStyle]}>
          {/* Plant Presence Section */}
          <View style={styles.plantSection}>
            <PlantPresence />
          </View>

          {/* Text Section */}
          <View style={styles.textSection}>
            <Text style={styles.title}>Plant Health</Text>
            <Text style={styles.subtitle}>Monitor your plants</Text>
          </View>

          {/* Actions Section */}
          <View style={styles.actionsSection}>
            {/* Primary Action: Guest Access */}
            <TouchableOpacity
              onPress={handleGuestAccess}
              activeOpacity={0.85}
              style={styles.primaryButtonWrapper}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.06)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButton}
              >
                <View style={styles.primaryButtonContent}>
                  <Text style={styles.primaryButtonLabel}>Continue as Guest</Text>
                  <Text style={styles.primaryButtonSubtext}>One-time access</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>

            {/* Spacer */}
            <View style={styles.spacer} />

            {/* Secondary Action: Sign In */}
            <TouchableOpacity
              onPress={handleSignIn}
              activeOpacity={0.8}
              style={styles.secondaryButtonWrapper}
            >
              <View style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Sign in with Google</Text>
              </View>
            </TouchableOpacity>

            {/* Help Text */}
            <Text style={styles.helpText}>
              Sign in to save your plant and enable persistent access
            </Text>
          </View>

          {/* Bottom Info */}
          <View style={styles.footer}>
            <View style={styles.separatorDot} />
            <Text style={styles.footerText}>
              A premium plant monitoring experience
            </Text>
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
  plantSection: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantPresence: {
    width: 100,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantLine: {
    position: 'absolute',
    width: 2,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  plantLineLeft: {
    left: 20,
    top: 40,
    transform: [{ rotate: '-30deg' }],
  },
  plantLineRight: {
    right: 20,
    top: 40,
    transform: [{ rotate: '30deg' }],
  },
  textSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: '300',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  actionsSection: {
    marginBottom: 50,
    gap: 12,
  },
  primaryButtonWrapper: {
    overflow: 'hidden',
    borderRadius: 14,
  },
  primaryButton: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
  },
  primaryButtonContent: {
    alignItems: 'center',
  },
  primaryButtonLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  primaryButtonSubtext: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '400',
  },
  spacer: {
    height: 8,
  },
  secondaryButtonWrapper: {
    overflow: 'hidden',
    borderRadius: 14,
  },
  secondaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.2,
  },
  helpText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  footer: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
  },
  separatorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  footerText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '400',
    letterSpacing: 0.1,
  },
});

export default EntryScreen;
