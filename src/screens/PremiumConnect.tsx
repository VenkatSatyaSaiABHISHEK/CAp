import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { hapticLight, hapticMedium, hapticSuccess } from '@/src/utils/haptics';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

// Subtle breathing plant suggestion
function PlantSuggestion() {
  const opacity = useSharedValue(0.25);
  const scale = useSharedValue(0.98);

  React.useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.45, { duration: 3200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.25, { duration: 3200, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    scale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 3200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.98, { duration: 3200, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.suggestion, style]}>
      <View style={styles.suggestionStem} />
      <View style={[styles.suggestionLeaf, styles.leaf1]} />
      <View style={[styles.suggestionLeaf, styles.leaf2]} />
    </Animated.View>
  );
}

// Method selector - refined interaction
function MethodSelector({
  method,
  selected,
  onPress,
  icon,
}: {
  method: string;
  selected: boolean;
  onPress: () => void;
  icon: string;
}) {
  const scale = useSharedValue(selected ? 1 : 0.94);

  React.useEffect(() => {
    scale.value = withTiming(selected ? 1 : 0.94, {
      duration: 200,
      easing: Easing.out(Easing.ease),
    });
  }, [selected]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <TouchableWithoutFeedback onPress={onPress}>
        <View style={[styles.methodButton, selected && styles.methodButtonActive]}>
          <Ionicons
            name={icon as any}
            size={20}
            color={selected ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)'}
          />
          <View
            style={[
              styles.methodIndicator,
              selected && styles.methodIndicatorActive,
            ]}
          />
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}

export function PremiumConnect() {
  const [method, setMethod] = useState<'qr' | 'manual'>('qr');
  const [deviceId, setDeviceId] = useState('');
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    if (method === 'manual' && !deviceId.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Device ID required',
      });
      return;
    }

    setConnecting(true);
    await hapticMedium();

    setTimeout(async () => {
      setConnecting(false);
      await hapticSuccess();
      Toast.show({
        type: 'success',
        text1: 'Plant connected',
        text2: 'Syncing data...',
      });
      router.replace('/atmospheric');
    }, 2000);
  };

  const handleSkip = async () => {
    await hapticLight();
    router.replace('/dashboard');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0F1A', '#0F1B2E', '#0A0F1A']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Top - plant suggestion */}
            <View style={styles.suggestionZone}>
              <PlantSuggestion />
              <View style={styles.suggestionGlow} />
            </View>

            {/* Middle - connection interface */}
            <View style={styles.connectionZone}>
              <View style={styles.methodGrid}>
                <MethodSelector
                  method="qr"
                  selected={method === 'qr'}
                  onPress={() => {
                    hapticLight();
                    setMethod('qr');
                  }}
                  icon="qr-code"
                />
                <MethodSelector
                  method="manual"
                  selected={method === 'manual'}
                  onPress={() => {
                    hapticLight();
                    setMethod('manual');
                  }}
                  icon="document-text"
                />
              </View>

              {method === 'manual' && (
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Device ID"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    value={deviceId}
                    onChangeText={setDeviceId}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              )}

              {method === 'qr' && (
                <View style={styles.qrPlaceholder}>
                  <Ionicons
                    name="camera"
                    size={40}
                    color="rgba(255,255,255,0.15)"
                  />
                </View>
              )}
            </View>

            {/* Bottom - actions */}
            <View style={styles.actionsZone}>
              <TouchableWithoutFeedback onPress={handleConnect}>
                <View style={[styles.button, styles.buttonPrimary, connecting && styles.buttonLoading]}>
                  <Ionicons
                    name={connecting ? 'hourglass' : 'checkmark'}
                    size={18}
                    color="rgba(255,255,255,0.7)"
                  />
                </View>
              </TouchableWithoutFeedback>

              <TouchableWithoutFeedback onPress={handleSkip}>
                <View style={[styles.button, styles.buttonSecondary]}>
                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color="rgba(255,255,255,0.3)"
                  />
                </View>
              </TouchableWithoutFeedback>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </View>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingVertical: 32,
  },
  suggestionZone: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestion: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionStem: {
    position: 'absolute',
    width: 1.2,
    height: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  suggestionLeaf: {
    position: 'absolute',
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  leaf1: {
    width: 42,
    height: 42,
    left: 20,
    top: 30,
  },
  leaf2: {
    width: 38,
    height: 38,
    right: 25,
    top: 65,
  },
  suggestionGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(16,185,129,0.03)',
    top: -10,
  },
  connectionZone: {
    width: '100%',
    paddingHorizontal: 30,
    gap: 28,
    alignItems: 'center',
  },
  methodGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  methodButton: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  methodButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.16)',
  },
  methodIndicator: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  methodIndicatorActive: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  inputWrapper: {
    width: '100%',
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  qrPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionsZone: {
    width: '100%',
    paddingHorizontal: 30,
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    height: 48,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  buttonPrimary: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.14)',
  },
  buttonLoading: {
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  buttonSecondary: {
    width: 48,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderColor: 'rgba(255,255,255,0.08)',
  },
});

export default PremiumConnect;
