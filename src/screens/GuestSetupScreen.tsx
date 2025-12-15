import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Toast from 'react-native-toast-message';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { hapticMedium, hapticSuccess, hapticError } from '@/src/utils/haptics';
import { startGuestMode } from '@/src/services/guestModeService';

export function GuestSetupScreen() {
  const [channelId, setChannelId] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'select' | 'input'>('select');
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

  const handleChannelIdSubmit = async () => {
    if (!channelId.trim()) {
      await hapticError();
      Toast.show({
        type: 'error',
        text1: 'Enter channel ID',
      });
      return;
    }

    setLoading(true);
    await hapticMedium();

    try {
      // Validate channel ID format (basic validation)
      const trimmedId = channelId.trim();
      if (trimmedId.length < 3) {
        throw new Error('Invalid channel ID');
      }

      // Start guest mode
      await startGuestMode(trimmedId);

      await hapticSuccess();
      setTimeout(() => {
        router.replace('/dashboard');
      }, 300);
    } catch (error: any) {
      await hapticError();
      Toast.show({
        type: 'error',
        text1: 'Setup failed',
        text2: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = async () => {
    await hapticMedium();
    // TODO: Implement QR code scanning with expo-camera
    Toast.show({
      type: 'info',
      text1: 'QR scanning',
      text2: 'Camera access required',
    });
  };

  const handleBack = async () => {
    await hapticMedium();
    if (mode === 'select') {
      router.back();
    } else {
      setMode('select');
    }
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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBack} hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}>
              <Ionicons name="chevron-back" size={28} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>

          {/* Main Content */}
          {mode === 'select' ? (
            <>
              {/* Selection Mode */}
              <View style={styles.textSection}>
                <Text style={styles.title}>Connect to Plant</Text>
                <Text style={styles.subtitle}>Scan QR code or enter Channel ID</Text>
              </View>

              <View style={styles.optionsSection}>
                {/* QR Code Option */}
                <TouchableOpacity
                  onPress={handleQRScan}
                  activeOpacity={0.85}
                  style={styles.optionWrapper}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.option}
                  >
                    <View style={styles.optionIconContainer}>
                      <Ionicons name="qr-code" size={32} color="rgba(255,255,255,0.8)" />
                    </View>
                    <Text style={styles.optionTitle}>Scan QR Code</Text>
                    <Text style={styles.optionSubtitle}>Quick setup</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Manual Entry Option */}
                <TouchableOpacity
                  onPress={() => setMode('input')}
                  activeOpacity={0.85}
                  style={styles.optionWrapper}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.option}
                  >
                    <View style={styles.optionIconContainer}>
                      <Ionicons name="keypad" size={32} color="rgba(255,255,255,0.8)" />
                    </View>
                    <Text style={styles.optionTitle}>Enter Channel ID</Text>
                    <Text style={styles.optionSubtitle}>Manual setup</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Info */}
              <View style={styles.infoBox}>
                <View style={styles.infoIcon}>
                  <Ionicons name="information-circle" size={16} color="rgba(255,255,255,0.5)" />
                </View>
                <Text style={styles.infoText}>
                  Guest access is temporary. Sign in to save your plant.
                </Text>
              </View>
            </>
          ) : (
            <>
              {/* Input Mode */}
              <View style={styles.textSection}>
                <Text style={styles.title}>Channel ID</Text>
                <Text style={styles.subtitle}>Enter your plant's channel ID</Text>
              </View>

              <View style={styles.inputSection}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., 2123456789"
                    placeholderTextColor="rgba(255,255,255,0.3)"
                    value={channelId}
                    onChangeText={setChannelId}
                    keyboardType="number-pad"
                    editable={!loading}
                    maxLength={20}
                  />
                </View>

                <TouchableOpacity
                  onPress={handleChannelIdSubmit}
                  disabled={loading || !channelId.trim()}
                  activeOpacity={0.8}
                  style={[styles.submitButton, (!channelId.trim() || loading) && styles.submitButtonDisabled]}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.08)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.submitButtonGradient}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.submitButtonText}>Continue</Text>
                        <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              {/* Help Text */}
              <Text style={styles.helpText}>
                Find your Channel ID in the plant sensor settings or device box.
              </Text>
            </>
          )}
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
  header: {
    marginBottom: 24,
  },
  textSection: {
    marginBottom: 32,
  },
  title: {
    fontSize: 40,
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
  optionsSection: {
    gap: 12,
    marginBottom: 32,
  },
  optionWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  option: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  optionIconContainer: {
    marginBottom: 4,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  optionSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '400',
  },
  inputSection: {
    marginBottom: 32,
    gap: 16,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  input: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '400',
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    alignItems: 'flex-start',
  },
  infoIcon: {
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '400',
    lineHeight: 16,
  },
  helpText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    fontWeight: '400',
  },
});

export default GuestSetupScreen;
