import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  TextInput,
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
import { hapticMedium, hapticLight, hapticSuccess } from '@/src/utils/haptics';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

// Placeholder plant presence - suggesting potential
function PlantSuggestion() {
  const opacity = useSharedValue(0.3);
  const scale = useSharedValue(0.95);

  React.useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.5, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.3, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    scale.value = withRepeat(
      withSequence(
        withTiming(1.01, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.99, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const visualStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.plantSuggestion, visualStyle]}>
      {/* Implied stem */}
      <View style={styles.suggestionStem} />

      {/* Implied leaves - very subtle */}
      <View
        style={[
          styles.suggestionLeaf,
          styles.suggestionLeafLeft,
        ]}
      />
      <View
        style={[
          styles.suggestionLeaf,
          styles.suggestionLeafRight,
        ]}
      />
    </Animated.View>
  );
}

// Connection method selector - minimal, gesture-based
function ConnectionMethod({
  method,
  selected,
  onPress,
}: {
  method: 'qr' | 'manual' | 'nearby';
  selected: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(selected ? 1 : 0.95);

  React.useEffect(() => {
    scale.value = withTiming(selected ? 1 : 0.95, {
      duration: 200,
      easing: Easing.inOut(Easing.ease),
    });
  }, [selected]);

  const methodStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const methodIcons = {
    qr: 'qr-code',
    manual: 'document-text',
    nearby: 'wifi',
  } as const;

  return (
    <Animated.View style={methodStyle}>
      <TouchableWithoutFeedback onPress={onPress}>
        <View
          style={[
            styles.methodOption,
            selected && styles.methodOptionSelected,
          ]}
        >
          <Ionicons
            name={methodIcons[method]}
            size={20}
            color={selected ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)'}
          />
          <View
            style={[
              styles.methodDot,
              selected && styles.methodDotSelected,
            ]}
          />
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}

// Input field for manual ID entry
function IDInput({ value, onChangeText }: { value: string; onChangeText: (text: string) => void }) {
  const borderOpacity = useSharedValue(value.length > 0 ? 0.4 : 0.1);

  React.useEffect(() => {
    borderOpacity.value = withTiming(value.length > 0 ? 0.4 : 0.1, {
      duration: 200,
      easing: Easing.inOut(Easing.ease),
    });
  }, [value]);

  const inputStyle = useAnimatedStyle(() => ({
    borderColor: `rgba(255,255,255,${borderOpacity.value})`,
  }));

  return (
    <Animated.View style={inputStyle}>
      <TextInput
        style={styles.idInput}
        placeholder="Enter device ID"
        placeholderTextColor="rgba(255,255,255,0.2)"
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </Animated.View>
  );
}

export function ConnectPlantScreen() {
  const [connectionMethod, setConnectionMethod] = useState<'qr' | 'manual' | 'nearby'>('qr');
  const [plantID, setPlantID] = useState('');
  const [connecting, setConnecting] = useState(false);

  const handleMethodChange = (method: 'qr' | 'manual' | 'nearby') => {
    hapticLight();
    setConnectionMethod(method);
  };

  const handleConnect = async () => {
    if (connectionMethod === 'manual' && !plantID.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Device ID required',
        text2: 'Enter a valid device ID to connect',
      });
      return;
    }

    setConnecting(true);
    await hapticMedium();

    // Simulate connection
    setTimeout(async () => {
      setConnecting(false);
      await hapticSuccess();
      Toast.show({
        type: 'success',
        text1: 'Connected',
        text2: 'Plant data syncing...',
      });
      // Navigate to atmospheric dashboard
      router.replace('/atmospheric');
    }, 2000);
  };

  const handleSkip = async () => {
    await hapticLight();
    // Go to guest dashboard
    router.replace('/dashboard');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0F1419', '#1A2E3E', '#0F1419']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Plant suggestion - top */}
          <View style={styles.suggestionZone}>
            <PlantSuggestion />
            <View style={styles.glow} />
          </View>

          {/* Connection interface - middle */}
          <View style={styles.connectionZone}>
            {/* Method selector */}
            <View style={styles.methodSelector}>
              <ConnectionMethod
                method="qr"
                selected={connectionMethod === 'qr'}
                onPress={() => handleMethodChange('qr')}
              />
              <ConnectionMethod
                method="manual"
                selected={connectionMethod === 'manual'}
                onPress={() => handleMethodChange('manual')}
              />
              <ConnectionMethod
                method="nearby"
                selected={connectionMethod === 'nearby'}
                onPress={() => handleMethodChange('nearby')}
              />
            </View>

            {/* Contextual input */}
            {connectionMethod === 'manual' && (
              <IDInput value={plantID} onChangeText={setPlantID} />
            )}

            {connectionMethod === 'qr' && (
              <View style={styles.placeholder}>
                <Ionicons
                  name="camera"
                  size={32}
                  color="rgba(255,255,255,0.2)"
                />
              </View>
            )}

            {connectionMethod === 'nearby' && (
              <View style={styles.placeholder}>
                <Ionicons
                  name="wifi"
                  size={32}
                  color="rgba(255,255,255,0.2)"
                />
              </View>
            )}
          </View>

          {/* Actions - bottom */}
          <View style={styles.actions}>
            <TouchableWithoutFeedback onPress={handleConnect}>
              <View
                style={[
                  styles.primaryButton,
                  connecting && styles.buttonLoading,
                ]}
              >
                {connecting && (
                  <Ionicons
                    name="hourglass-outline"
                    size={18}
                    color="rgba(255,255,255,0.7)"
                  />
                )}
                {!connecting && (
                  <Ionicons
                    name="checkmark"
                    size={18}
                    color="rgba(255,255,255,0.7)"
                  />
                )}
              </View>
            </TouchableWithoutFeedback>

            <TouchableWithoutFeedback onPress={handleSkip}>
              <View style={styles.secondaryButton}>
                <Ionicons
                  name="arrow-forward"
                  size={16}
                  color="rgba(255,255,255,0.3)"
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  suggestionZone: {
    alignItems: 'center',
    height: 200,
    justifyContent: 'center',
  },
  plantSuggestion: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionStem: {
    position: 'absolute',
    width: 1,
    height: 120,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  suggestionLeaf: {
    position: 'absolute',
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  suggestionLeafLeft: {
    width: 50,
    height: 50,
    left: 30,
    top: 40,
  },
  suggestionLeafRight: {
    width: 45,
    height: 45,
    right: 35,
    top: 80,
  },
  glow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(16,185,129,0.03)',
    top: -20,
  },
  connectionZone: {
    width: '100%',
    paddingHorizontal: 30,
    alignItems: 'center',
    gap: 24,
  },
  methodSelector: {
    flexDirection: 'row',
    gap: 16,
  },
  methodOption: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  methodOptionSelected: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.2)',
  },
  methodDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  methodDotSelected: {
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  idInput: {
    width: '100%',
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  placeholder: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 30,
  },
  primaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonLoading: {
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  secondaryButton: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ConnectPlantScreen;
