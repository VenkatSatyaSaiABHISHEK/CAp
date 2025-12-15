import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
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
import { hapticLight } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Living plant visualization - responsive to health
function PlantLife({ health }: { health: number }) {
  const stress = 1 - health / 100;
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1 - stress * 0.2);

  React.useEffect(() => {
    const frequency = 3500 + stress * 1500;
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.96, { duration: frequency / 2, easing: Easing.inOut(Easing.ease) })
      ),
      -1
    );
  }, [health]);

  const plantStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.plantLife, plantStyle]}>
      <View style={styles.plantStem} />
      <View style={[styles.plantGrowth, styles.growth1]} />
      <View style={[styles.plantGrowth, styles.growth2]} />
      <View style={[styles.plantGrowth, styles.growth3]} />
      <View style={[styles.plantAura, { opacity: 0.08 - stress * 0.04 }]} />
    </Animated.View>
  );
}

// Hidden data layer - revealed on interaction
function DetailData({ visible }: { visible: boolean }) {
  const opacity = useSharedValue(visible ? 1 : 0);
  const translateY = useSharedValue(visible ? 0 : 20);

  React.useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 340,
      easing: Easing.inOut(Easing.ease),
    });
    translateY.value = withTiming(visible ? 0 : 20, {
      duration: 340,
      easing: Easing.inOut(Easing.ease),
    });
  }, [visible]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
    pointerEvents: visible ? 'auto' : 'none',
  }));

  return (
    <Animated.View style={[styles.dataLayer, style]}>
      <View style={styles.dataItem}>
        <View style={styles.dataDot} />
        <View style={[styles.dataBar, { width: '65%' }]} />
      </View>
      <View style={styles.dataItem}>
        <View style={styles.dataDot} />
        <View style={[styles.dataBar, { width: '48%' }]} />
      </View>
      <View style={styles.dataItem}>
        <View style={styles.dataDot} />
        <View style={[styles.dataBar, { width: '72%' }]} />
      </View>
    </Animated.View>
  );
}

export function PremiumPlantDetail() {
  const [dataVisible, setDataVisible] = useState(false);
  const health = 78; // Mock

  const handleBack = async () => {
    await hapticLight();
    router.back();
  };

  const getGradient = (): [string, string, string] => {
    if (health > 70) return ['#0A0F1A', '#0F1B2E', '#0A0F1A'];
    if (health > 40) return ['#15120A', '#1F1810', '#0A0F1A'];
    return ['#1A0A0A', '#2A0F0F', '#0A0F1A'];
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={getGradient()}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableWithoutFeedback onPress={handleBack}>
              <View style={styles.backButton}>
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color="rgba(255,255,255,0.6)"
                />
              </View>
            </TouchableWithoutFeedback>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Plant visualization */}
            <TouchableWithoutFeedback
              onPress={() => setDataVisible(!dataVisible)}
            >
              <View style={styles.plantZone}>
                <PlantLife health={health} />
                <DetailData visible={dataVisible} />
              </View>
            </TouchableWithoutFeedback>

            {/* Footer hint */}
            <View style={styles.footer}>
              <View
                style={[
                  styles.footerDot,
                  { opacity: dataVisible ? 0.15 : 0.3 },
                ]}
              />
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
  header: {
    height: 56,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  plantZone: {
    height: height * 0.55,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  plantLife: {
    width: 280,
    height: 380,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantStem: {
    position: 'absolute',
    width: 2,
    height: 220,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  plantGrowth: {
    position: 'absolute',
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  growth1: {
    width: 70,
    height: 70,
    left: 30,
    top: 80,
  },
  growth2: {
    width: 65,
    height: 65,
    right: 35,
    top: 150,
  },
  growth3: {
    width: 50,
    height: 50,
    alignSelf: 'center',
    top: 20,
  },
  plantAura: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(16,185,129,0.08)',
    top: -20,
  },
  dataLayer: {
    position: 'absolute',
    width: '85%',
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 13,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dataDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.38)',
    flexShrink: 0,
  },
  dataBar: {
    height: 0.75,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  footer: {
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 1.75,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

export default PremiumPlantDetail;
