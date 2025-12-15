import React from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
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
import { hapticMedium, hapticLight } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Awaiting plant presence - empty state suggestion
function PlantAwaiting() {
  const opacity = useSharedValue(0.2);
  const scale = useSharedValue(0.96);

  React.useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.2, { duration: 3500, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );

    scale.value = withRepeat(
      withSequence(
        withTiming(1.03, { duration: 3500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.96, { duration: 3500, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.plantAwaiting, style]}>
      <View style={styles.awaitingStem} />
      <View style={[styles.awaitingLeaf, styles.awaitingLeaf1]} />
      <View style={[styles.awaitingLeaf, styles.awaitingLeaf2]} />
    </Animated.View>
  );
}

// Breathing action button
function ActionButton({
  icon,
  onPress,
}: {
  icon: string;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <TouchableWithoutFeedback onPress={onPress}>
        <View style={styles.actionButton}>
          <Ionicons
            name={icon as any}
            size={24}
            color="rgba(255,255,255,0.6)"
          />
        </View>
      </TouchableWithoutFeedback>
    </Animated.View>
  );
}

export function PremiumEmpty() {
  const handleConnect = async () => {
    await hapticMedium();
    router.push('/onboarding');
  };

  const handleSkip = async () => {
    await hapticLight();
    router.push('/dashboard');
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
          {/* Top - breathing awaiting state */}
          <View style={styles.topZone}>
            <PlantAwaiting />
            <View style={styles.awaitingGlow} />
          </View>

          {/* Center - contextual text (minimal) */}
          <View style={styles.centerZone}>
            <View style={styles.textHint}>
              <View style={styles.hintDot} />
            </View>
          </View>

          {/* Bottom - actions */}
          <View style={styles.bottomZone}>
            <ActionButton icon="add-circle" onPress={handleConnect} />
            <ActionButton icon="arrow-forward" onPress={handleSkip} />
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
    paddingVertical: 40,
  },
  topZone: {
    height: height * 0.35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantAwaiting: {
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  awaitingStem: {
    position: 'absolute',
    width: 1,
    height: 85,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  awaitingLeaf: {
    position: 'absolute',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  awaitingLeaf1: {
    width: 32,
    height: 32,
    left: 15,
    top: 25,
  },
  awaitingLeaf2: {
    width: 28,
    height: 28,
    right: 20,
    top: 50,
  },
  awaitingGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(16,185,129,0.02)',
    top: -20,
  },
  centerZone: {
    height: height * 0.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textHint: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  bottomZone: {
    width: '100%',
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PremiumEmpty;
