/**
 * Premium ThingSpeak Setup Screen
 * 
 * Beautiful setup flow for ThingSpeak integration
 * Users enter Channel ID and Read API Key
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
  ScrollView,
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
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

const COLORS = {
  white: '#FFFFFF',
  lightGreen: '#E8F5E9',
  darkGreen: '#2E7D32',
  accentGreen: '#43A047',
  lightText: '#666666',
  darkText: '#1A1A1A',
};

export function PremiumThingSpeakSetup() {
  const [channelId, setChannelId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [loading, setLoading] = useState(false);
  const fadeIn = useSharedValue(0);

  React.useEffect(() => {
    fadeIn.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
  }));

  const handleConnect = async () => {
    if (!channelId.trim() || !apiKey.trim()) {
      Alert.alert('Missing Information', 'Please enter both Channel ID and API Key');
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // Test the connection by fetching data
      const response = await fetch(
        `https://api.thingspeak.com/channels/${channelId}/feeds/last?api_key=${apiKey}&results=1`
      );

      if (!response.ok) {
        throw new Error('Invalid Channel ID or API Key');
      }

      const data = await response.json();

      // Save credentials
      await AsyncStorage.multiSet([
        ['THINGSPEAK_CHANNEL_ID', channelId],
        ['THINGSPEAK_API_KEY', apiKey],
        ['THINGSPEAK_CONNECTED', 'true'],
      ]);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/dashboard');
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Connection Failed', 'Please check your Channel ID and API Key');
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
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Animated.View style={[styles.content, fadeStyle]}>
              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Connect ThingSpeak</Text>
                <Text style={styles.subtitle}>Enter your channel details to see real plant data</Text>
              </View>

              {/* Plant Icon */}
              <View style={styles.plantIconContainer}>
                <View style={styles.plantIcon}>
                  <View style={[styles.leafShape, styles.leaf1]} />
                  <View style={[styles.leafShape, styles.leaf2]} />
                  <View style={styles.stem} />
                </View>
              </View>

              {/* Input Fields */}
              <View style={styles.inputSection}>
                {/* Channel ID */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Channel ID</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your ThingSpeak Channel ID"
                    placeholderTextColor={COLORS.lightText}
                    value={channelId}
                    onChangeText={setChannelId}
                    editable={!loading}
                    keyboardType="number-pad"
                  />
                </View>

                {/* API Key */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Read API Key</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your ThingSpeak Read API Key"
                    placeholderTextColor={COLORS.lightText}
                    value={apiKey}
                    onChangeText={setApiKey}
                    editable={!loading}
                    secureTextEntry={true}
                  />
                </View>

                {/* Info */}
                <View style={styles.infoBox}>
                  <Text style={styles.infoText}>
                    📍 Find your Channel ID and API Key in your ThingSpeak channel settings
                  </Text>
                </View>
              </View>

              {/* CTA Button */}
              <TouchableOpacity
                onPress={handleConnect}
                disabled={loading}
                activeOpacity={0.7}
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
                    <Text style={styles.buttonText}>Connect & View Dashboard</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Skip Button */}
              <TouchableOpacity onPress={() => router.replace('/dashboard')} disabled={loading}>
                <Text style={styles.skipText}>Skip for now</Text>
              </TouchableOpacity>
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
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 40,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.darkGreen,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.lightText,
    fontWeight: '400',
  },
  plantIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  plantIcon: {
    width: 100,
    height: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  leafShape: {
    position: 'absolute',
    backgroundColor: COLORS.accentGreen,
    borderRadius: 50,
  },
  leaf1: {
    width: 30,
    height: 50,
    top: 20,
    left: 10,
    transform: [{ rotate: '-45deg' }],
  },
  leaf2: {
    width: 30,
    height: 50,
    top: 25,
    right: 10,
    transform: [{ rotate: '45deg' }],
  },
  stem: {
    width: 4,
    height: 60,
    backgroundColor: COLORS.darkGreen,
    borderRadius: 2,
  },
  inputSection: {
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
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
  infoBox: {
    backgroundColor: 'rgba(67, 160, 71, 0.1)',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accentGreen,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.darkGreen,
    fontWeight: '500',
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: COLORS.darkGreen,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  skipText: {
    fontSize: 14,
    color: COLORS.lightText,
    textAlign: 'center',
    fontWeight: '500',
  },
});
