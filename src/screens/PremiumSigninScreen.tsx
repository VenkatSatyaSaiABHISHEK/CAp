/**
 * Premium Signin Screen with Animations
 * 
 * Beautiful signin flow with animated plant
 * White + light green premium design system
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

const COLORS = {
  white: '#FFFFFF',
  lightGreen: '#E8F5E9',
  darkGreen: '#2E7D32',
  accentGreen: '#43A047',
  lightText: '#999999',
  darkText: '#1A1A1A',
  borderGreen: '#C8E6C9',
  errorRed: '#EF5350',
};

// Animated plant presence
function AnimatedPlant() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withTiming(1, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });

    opacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const plantStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.plantContainer, plantStyle]}>
      {/* Soil */}
      <View style={styles.soil}>
        <View style={styles.soilLine} />
        <View style={styles.soilLine} />
      </View>

      {/* Stem */}
      <View style={styles.stem} />

      {/* Leaves */}
      <View style={[styles.leaf, styles.leafLeft]} />
      <View style={[styles.leaf, styles.leafRight]} />
      <View style={[styles.leaf, styles.leafTop]} />

      {/* Glow */}
      <View style={styles.glow} />
    </Animated.View>
  );
}

export function PremiumSigninScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const fadeIn = useSharedValue(0);

  React.useEffect(() => {
    fadeIn.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          fadeIn.value,
          [0, 1],
          [50, 0],
          Extrapolate.CLAMP
        ),
      },
    ],
    opacity: fadeIn.value,
  }));

  const handleSignin = async () => {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter email and password');
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email, password);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/dashboard');
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      let errorMessage = 'Signin failed. Please try again.';

      if (err.code === 'auth/user-not-found') {
        errorMessage = 'User not found. Please sign up.';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/user-disabled') {
        errorMessage = 'Account has been disabled';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient colors={[COLORS.white, COLORS.lightGreen]} style={styles.gradient}>
        <SafeAreaView style={styles.safeArea}>
          <Animated.View style={[styles.content, fadeStyle]}>
            {/* Plant Animation */}
            <AnimatedPlant />

            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to your plant monitoring account</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor={COLORS.lightText}
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter your password"
                    placeholderTextColor={COLORS.lightText}
                    value={password}
                    onChangeText={setPassword}
                    editable={!loading}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={loading}
                  >
                    <Text style={styles.showIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Forgot Password */}
              <TouchableOpacity onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // TODO: Implement forgot password
              }}>
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </TouchableOpacity>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              {/* Signin Button */}
              <TouchableOpacity
                onPress={handleSignin}
                disabled={loading}
                activeOpacity={0.7}
                style={styles.buttonContainer}
              >
                <LinearGradient
                  colors={[COLORS.darkGreen, COLORS.accentGreen]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.button}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.white} size="small" />
                  ) : (
                    <Text style={styles.buttonText}>Sign In</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Or Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </View>

            {/* Google Button */}
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // TODO: Implement Google Sign-In
              }}
              disabled={loading}
              activeOpacity={0.7}
            >
              <View style={styles.googleButton}>
                <Text style={styles.googleButtonText}>🔍 Continue with Google</Text>
              </View>
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/auth/signup');
                }}
              >
                <Text style={styles.footerLink}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </KeyboardAvoidingView>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  plantContainer: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  soil: {
    position: 'absolute',
    bottom: 0,
    width: 70,
    height: 25,
    backgroundColor: '#D7CCC8',
    borderRadius: 35,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  soilLine: {
    height: 2,
    backgroundColor: '#A1887F',
    marginVertical: 3,
    width: '80%',
    borderRadius: 1,
  },
  stem: {
    position: 'absolute',
    bottom: 25,
    width: 2,
    height: 60,
    backgroundColor: COLORS.darkGreen,
    borderRadius: 1,
  },
  leaf: {
    position: 'absolute',
    backgroundColor: COLORS.accentGreen,
    borderRadius: 15,
  },
  leafLeft: {
    width: 20,
    height: 35,
    bottom: 70,
    left: 15,
    transform: [{ rotate: '-45deg' }],
  },
  leafRight: {
    width: 20,
    height: 35,
    bottom: 70,
    right: 15,
    transform: [{ rotate: '45deg' }],
  },
  leafTop: {
    width: 18,
    height: 30,
    bottom: 95,
    left: '50%',
    marginLeft: -9,
  },
  glow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.accentGreen,
    opacity: 0.08,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.lightText,
    fontWeight: '500',
  },
  form: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.accentGreen,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.darkText,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.accentGreen,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.darkText,
  },
  showIcon: {
    fontSize: 18,
  },
  forgotLink: {
    fontSize: 12,
    color: COLORS.accentGreen,
    fontWeight: '600',
    marginBottom: 20,
  },
  buttonContainer: {
    marginTop: 10,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.errorRed,
    fontWeight: '600',
    marginBottom: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderGreen,
  },
  dividerText: {
    fontSize: 12,
    color: COLORS.lightText,
    paddingHorizontal: 12,
    fontWeight: '500',
  },
  googleButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1.5,
    borderColor: COLORS.accentGreen,
    marginBottom: 20,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.lightText,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.accentGreen,
  },
});
