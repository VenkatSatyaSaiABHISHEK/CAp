import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';
import Animated from 'react-native-reanimated';
import { signUpWithEmail } from '@/src/services/authService';
import { useScaleAnimation, useFadeAnimation } from '@/src/utils/animations';
import { hapticFeedback, hapticSuccess, hapticError } from '@/src/utils/haptics';

export function SignUpScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { animatedStyle: cardStyle, pressIn: cardPressIn, pressOut: cardPressOut } = useScaleAnimation();
  const { animatedStyle: fadeStyle, fadeIn } = useFadeAnimation(0);

  useEffect(() => {
    fadeIn();
  }, []);

  const validateForm = () => {
    if (!name.trim()) {
      hapticError();
      Toast.show({
        type: 'error',
        text1: 'Name required',
      });
      return false;
    }
    if (!email.includes('@')) {
      hapticError();
      Toast.show({
        type: 'error',
        text1: 'Invalid email',
      });
      return false;
    }
    if (password.length < 6) {
      hapticError();
      Toast.show({
        type: 'error',
        text1: 'Password minimum 6 characters',
      });
      return false;
    }
    if (password !== confirmPassword) {
      hapticError();
      Toast.show({
        type: 'error',
        text1: 'Passwords don\'t match',
      });
      return false;
    }
    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setLoading(true);
    await hapticFeedback('medium');

    try {
      const user = await signUpWithEmail(email, password, name);
      if (user) {
        await hapticSuccess();
        Toast.show({
          type: 'success',
          text1: 'Account created',
        });
        setTimeout(() => {
          router.replace('/dashboard');
        }, 500);
      }
    } catch (error: any) {
      await hapticError();
      const errorMessage =
        error.code === 'auth/email-already-in-use'
          ? 'Email already registered'
          : error.code === 'auth/weak-password'
          ? 'Password too weak'
          : 'Sign up failed';

      Toast.show({
        type: 'error',
        text1: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    await hapticFeedback('light');
    router.back();
  };

  return (
    <LinearGradient colors={['#667EEA', '#764BA2']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Icon Section */}
          <View style={styles.iconSection}>
            <TouchableOpacity onPress={handleSignIn} style={styles.backButton}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.iconCircle}>
              <Ionicons name="leaf" size={40} color="#fff" />
            </View>
            <Text style={styles.appName}>Plant Care</Text>
            <Text style={styles.tagline}>Get started</Text>
          </View>

          {/* Form Card */}
          <Animated.View style={[styles.formCard, cardStyle, fadeStyle]}>
            <Text style={styles.formTitle}>Create Account</Text>

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={18} color="#667EEA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Full name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={setName}
                editable={!loading}
              />
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Ionicons name="mail" size={18} color="#667EEA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                editable={!loading}
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed" size={18} color="#667EEA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye' : 'eye-off'} size={18} color="#667EEA" />
              </TouchableOpacity>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed" size={18} color="#667EEA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? 'eye' : 'eye-off'}
                  size={18}
                  color="#667EEA"
                />
              </TouchableOpacity>
            </View>

            {/* Sign Up Button */}
            <Animated.View style={cardStyle}>
              <TouchableOpacity
                onPress={handleSignUp}
                onPressIn={cardPressIn}
                onPressOut={cardPressOut}
                disabled={loading}
                style={[styles.signUpButton, loading && styles.buttonDisabled]}
              >
                <LinearGradient
                  colors={['#667EEA', '#764BA2']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonGradient}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Create Account</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Sign In Link */}
            <Animated.View style={cardStyle}>
              <TouchableOpacity
                onPress={handleSignIn}
                onPressIn={cardPressIn}
                onPressOut={cardPressOut}
                style={styles.signInButton}
              >
                <Text style={styles.signInText}>Sign in instead</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          <View style={{ height: 40 }} />
        </ScrollView>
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
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  backButton: {
    position: 'absolute',
    top: 8,
    left: 0,
    zIndex: 10,
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  iconSection: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  tagline: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    letterSpacing: 0.3,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#1f2937',
  },
  signUpButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonGradient: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    color: '#9ca3af',
    fontSize: 12,
  },
  signInButton: {
    borderWidth: 2,
    borderColor: '#667EEA',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  signInText: {
    color: '#667EEA',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

export default SignUpScreen;
