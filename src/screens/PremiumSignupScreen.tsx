/**
 * Premium Signup Screen with Lottie Animations
 * 
 * Beautiful signup flow with animated plant growth
 * White + light green premium design system
 */

import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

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

const { height } = Dimensions.get('window');

// Animated plant growth component
function PlantGrowthAnimation() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  React.useEffect(() => {
    // Plant growth animation
    scale.value = withTiming(1, {
      duration: 1200,
      easing: Easing.out(Easing.cubic),
    });

    opacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });

    // Gentle rotation
    rotate.value = withSequence(
      withTiming(5, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      withTiming(-5, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
    );
  }, []);

  const plantStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.plantContainer, plantStyle]}>
      {/* Soil */}
      <View style={styles.soil}>
        <View style={styles.soilLine} />
        <View style={styles.soilLine} />
      </View>

      {/* Root */}
      <View style={styles.root} />

      {/* Main stem */}
      <View style={styles.stem} />

      {/* Left leaf */}
      <View style={[styles.leaf, styles.leafLeft]} />

      {/* Right leaf */}
      <View style={[styles.leaf, styles.leafRight]} />

      {/* Top leaf */}
      <View style={[styles.leaf, styles.leafTop]} />

      {/* Growing glow */}
      <View style={styles.glow} />
    </Animated.View>
  );
}

// Progress indicator with steps
function ProgressSteps({ currentStep }: { currentStep: number }) {
  return (
    <View style={styles.progressContainer}>
      {[1, 2, 3].map((step) => (
        <View
          key={step}
          style={[
            styles.progressDot,
            {
              backgroundColor:
                step <= currentStep ? COLORS.accentGreen : COLORS.borderGreen,
            },
          ]}
        />
      ))}
    </View>
  );
}

export function PremiumSignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const slideIn = useSharedValue(0);

  React.useEffect(() => {
    slideIn.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const slideStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          slideIn.value,
          [0, 1],
          [50, 0],
          Extrapolate.CLAMP
        ),
      },
    ],
    opacity: slideIn.value,
  }));

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleStep1 = () => {
    setError('');
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    if (name.length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(2);
  };

  const handleStep2 = () => {
    setError('');
    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep(3);
  };

  const handleSignup = async () => {
    setError('');

    if (!password.trim()) {
      setError('Please enter a password');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const auth = getAuth();
      await createUserWithEmailAndPassword(auth, email, password);

      // Update user profile with name
      // await auth.currentUser?.updateProfile({ displayName: name });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/thingspeak-setup');
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      let errorMessage = 'Signup failed. Please try again.';

      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already in use';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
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
          <ScrollView
            scrollEnabled={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Animated.View style={[styles.content, slideStyle]}>
              {/* Plant Animation */}
              {step === 1 && <PlantGrowthAnimation />}

              {/* Progress Steps */}
              <ProgressSteps currentStep={step} />

              {/* Form Container */}
              <View style={styles.formContainer}>
                {/* Step 1: Name */}
                {step === 1 && (
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>What's your name?</Text>
                    <Text style={styles.stepSubtitle}>
                      Help us personalize your plant journey
                    </Text>

                    <View style={styles.inputGroup}>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter your full name"
                        placeholderTextColor={COLORS.lightText}
                        value={name}
                        onChangeText={setName}
                        editable={!loading}
                      />
                    </View>

                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <TouchableOpacity
                      onPress={handleStep1}
                      disabled={loading}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={[COLORS.darkGreen, COLORS.accentGreen]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.button}
                      >
                        <Text style={styles.buttonText}>Continue</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Step 2: Email */}
                {step === 2 && (
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Your email</Text>
                    <Text style={styles.stepSubtitle}>
                      We'll use this to secure your account
                    </Text>

                    <View style={styles.inputGroup}>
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

                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <View style={styles.buttonRow}>
                      <TouchableOpacity
                        onPress={() => setStep(1)}
                        disabled={loading}
                        style={{ flex: 1 }}
                      >
                        <View style={styles.secondaryButton}>
                          <Text style={styles.secondaryButtonText}>Back</Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={handleStep2}
                        disabled={loading}
                        activeOpacity={0.7}
                        style={{ flex: 1 }}
                      >
                        <LinearGradient
                          colors={[COLORS.darkGreen, COLORS.accentGreen]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.button}
                        >
                          <Text style={styles.buttonText}>Continue</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* Step 3: Password */}
                {step === 3 && (
                  <View style={styles.stepContent}>
                    <Text style={styles.stepTitle}>Create password</Text>
                    <Text style={styles.stepSubtitle}>
                      Make it strong and memorable
                    </Text>

                    <View style={styles.inputGroup}>
                      <TextInput
                        style={styles.input}
                        placeholder="Enter password (min 6 characters)"
                        placeholderTextColor={COLORS.lightText}
                        value={password}
                        onChangeText={setPassword}
                        editable={!loading}
                        secureTextEntry={!showPassword}
                      />
                    </View>

                    <View style={styles.inputGroup}>
                      <TextInput
                        style={styles.input}
                        placeholder="Confirm password"
                        placeholderTextColor={COLORS.lightText}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        editable={!loading}
                        secureTextEntry={!showPassword}
                      />
                    </View>

                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.showPasswordToggle}
                    >
                      <Text style={styles.showPasswordText}>
                        {showPassword ? '🙈 Hide' : '👁️ Show'} password
                      </Text>
                    </TouchableOpacity>

                    {error ? (
                      <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <View style={styles.buttonRow}>
                      <TouchableOpacity
                        onPress={() => setStep(2)}
                        disabled={loading}
                        style={{ flex: 1 }}
                      >
                        <View style={styles.secondaryButton}>
                          <Text style={styles.secondaryButtonText}>Back</Text>
                        </View>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={handleSignup}
                        disabled={loading}
                        activeOpacity={0.7}
                        style={{ flex: 1 }}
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
                            <Text style={styles.buttonText}>Create Account</Text>
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>

              {/* Signin Link */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push('/auth/signin');
                  }}
                >
                  <Text style={styles.footerLink}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  plantContainer: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  soil: {
    position: 'absolute',
    bottom: 0,
    width: 80,
    height: 30,
    backgroundColor: '#D7CCC8',
    borderRadius: 40,
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  soilLine: {
    height: 2,
    backgroundColor: '#A1887F',
    marginVertical: 4,
    width: '80%',
    borderRadius: 1,
  },
  root: {
    position: 'absolute',
    bottom: 30,
    width: 3,
    height: 20,
    backgroundColor: COLORS.accentGreen,
    borderRadius: 2,
  },
  stem: {
    position: 'absolute',
    bottom: 50,
    width: 2,
    height: 80,
    backgroundColor: COLORS.darkGreen,
    borderRadius: 1,
  },
  leaf: {
    position: 'absolute',
    backgroundColor: COLORS.accentGreen,
    borderRadius: 20,
  },
  leafLeft: {
    width: 25,
    height: 40,
    bottom: 100,
    left: 20,
    transform: [{ rotate: '-45deg' }],
  },
  leafRight: {
    width: 25,
    height: 40,
    bottom: 100,
    right: 20,
    transform: [{ rotate: '45deg' }],
  },
  leafTop: {
    width: 20,
    height: 35,
    bottom: 140,
    left: '50%',
    marginLeft: -10,
    transform: [{ rotate: '0deg' }],
  },
  glow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.accentGreen,
    opacity: 0.1,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 40,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  stepContent: {
    minHeight: 200,
  },
  stepTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: COLORS.lightText,
    marginBottom: 32,
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 16,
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
  showPasswordToggle: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  showPasswordText: {
    fontSize: 12,
    color: COLORS.accentGreen,
    fontWeight: '600',
  },
  button: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1.5,
    borderColor: COLORS.accentGreen,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.errorRed,
    fontWeight: '600',
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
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
