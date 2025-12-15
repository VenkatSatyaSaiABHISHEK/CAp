import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { testThingSpeakConnection } from '@/src/services/thingSpeakService';
import { FontSizes, Spacing } from '@/src/constants/theme';

interface ManualEntryProps {
  onSuccess: (channelId: string, apiKey: string, channelName: string) => void;
  onCancel: () => void;
}

export function ManualEntry({ onSuccess, onCancel }: ManualEntryProps) {
  const [channelId, setChannelId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [validating, setValidating] = useState(false);
  const [errors, setErrors] = useState<{ channelId?: string; apiKey?: string }>({});

  const validateInputs = (): boolean => {
    const newErrors: typeof errors = {};

    if (!channelId.trim()) {
      newErrors.channelId = 'Channel ID is required';
    } else if (!/^\d+$/.test(channelId)) {
      newErrors.channelId = 'Channel ID must be numeric';
    }

    if (!apiKey.trim()) {
      newErrors.apiKey = 'API Key is required';
    } else if (apiKey.trim().length < 16) {
      newErrors.apiKey = 'API Key must be at least 16 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConnect = async () => {
    if (!validateInputs()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setValidating(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const result = await testThingSpeakConnection(channelId.trim(), apiKey.trim());

    if (result.connected && result.channelInfo) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess(channelId.trim(), apiKey.trim(), result.channelInfo.name);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Connection Failed',
        result.error || 'Unable to connect to this device. Please verify your credentials.'
      );
      setValidating(false);
    }
  };

  return (
    <LinearGradient colors={['#0F1419', '#1a1f2a']} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Manual Connection</Text>
            <Text style={styles.subtitle}>
              Enter your ThingSpeak channel credentials below
            </Text>
          </View>

          {/* Info Cards */}
          <View style={styles.infoCardsContainer}>
            <InfoCard
              icon="🆔"
              title="Channel ID"
              description="Found in your ThingSpeak channel URL"
            />
            <InfoCard
              icon="🔑"
              title="Read API Key"
              description="Get it from your ThingSpeak channel settings"
            />
          </View>

          {/* Channel ID Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Channel ID</Text>
            <TextInput
              style={[styles.input, errors.channelId && styles.inputError]}
              placeholder="1234567"
              placeholderTextColor="#555"
              value={channelId}
              onChangeText={(text) => {
                setChannelId(text);
                if (errors.channelId) {
                  setErrors({ ...errors, channelId: undefined });
                }
              }}
              keyboardType="number-pad"
              editable={!validating}
            />
            {errors.channelId && <Text style={styles.errorText}>{errors.channelId}</Text>}
          </View>

          {/* API Key Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Read API Key</Text>
            <TextInput
              style={[styles.input, errors.apiKey && styles.inputError]}
              placeholder="Your 16+ character API key"
              placeholderTextColor="#555"
              value={apiKey}
              onChangeText={(text) => {
                setApiKey(text);
                if (errors.apiKey) {
                  setErrors({ ...errors, apiKey: undefined });
                }
              }}
              editable={!validating}
              secureTextEntry={false}
              autoCapitalize="none"
            />
            {errors.apiKey && <Text style={styles.errorText}>{errors.apiKey}</Text>}
          </View>

          {/* Help Section */}
          <View style={styles.helpSection}>
            <Text style={styles.helpTitle}>📍 Where to find these?</Text>
            <HelpStep step={1} text="Go to your ThingSpeak channel" />
            <HelpStep step={2} text="Click 'API Keys' on the left sidebar" />
            <HelpStep step={3} text="Copy the Channel ID and Read API Key" />
          </View>

          {/* Connect Button */}
          <TouchableOpacity
            onPress={handleConnect}
            disabled={validating || !channelId || !apiKey}
            style={styles.connectButtonContainer}
          >
            <LinearGradient
              colors={
                validating || !channelId || !apiKey
                  ? ['#666', '#555']
                  : ['#4CAF50', '#2E7D32']
              }
              style={styles.connectButtonGradient}
            >
              {validating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.connectButtonText}>Connect Plant</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity onPress={onCancel} disabled={validating}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

function InfoCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoCardIcon}>{icon}</Text>
      <View style={styles.infoCardContent}>
        <Text style={styles.infoCardTitle}>{title}</Text>
        <Text style={styles.infoCardDescription}>{description}</Text>
      </View>
    </View>
  );
}

function HelpStep({ step, text }: { step: number; text: string }) {
  return (
    <View style={styles.helpStep}>
      <View style={styles.helpStepNumber}>
        <Text style={styles.helpStepNumberText}>{step}</Text>
      </View>
      <Text style={styles.helpStepText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSizes.xxl,
    fontWeight: '700',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSizes.md,
    color: '#aaa',
  },
  infoCardsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 12,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
    alignItems: 'flex-start',
  },
  infoCardIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.xs,
  },
  infoCardDescription: {
    fontSize: FontSizes.xs,
    color: '#aaa',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    color: '#fff',
    fontSize: FontSizes.md,
  },
  inputError: {
    borderColor: 'rgba(244, 67, 54, 0.6)',
    backgroundColor: 'rgba(244, 67, 54, 0.05)',
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: FontSizes.xs,
    marginTop: Spacing.xs,
  },
  helpSection: {
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  helpTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.md,
  },
  helpStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  helpStepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  helpStepNumberText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: FontSizes.sm,
  },
  helpStepText: {
    fontSize: FontSizes.sm,
    color: '#aaa',
    flex: 1,
  },
  connectButtonContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  connectButtonGradient: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectButtonText: {
    color: '#fff',
    fontSize: FontSizes.lg,
    fontWeight: '700',
  },
  cancelButtonText: {
    color: '#aaa',
    fontSize: FontSizes.md,
    textAlign: 'center',
    paddingVertical: Spacing.md,
    fontWeight: '500',
  },
});
