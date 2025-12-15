import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableWithoutFeedback,
  GestureResponderEvent,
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
import { hapticLight, hapticMedium } from '@/src/utils/haptics';
import { AtmosphericEnvironmentV2 } from '@/src/screens/AtmosphericEnvironmentV2';

const { width, height } = Dimensions.get('window');

// Invisible navigation dots - revealed on press
function NavDot({
  position,
  onPress,
  isActive,
}: {
  position: 'bottom-left' | 'bottom-right' | 'top-right';
  onPress: () => void;
  isActive: boolean;
}) {
  const opacity = useSharedValue(isActive ? 0.6 : 0.15);
  const scale = useSharedValue(isActive ? 1 : 0.8);

  React.useEffect(() => {
    opacity.value = withTiming(isActive ? 0.6 : 0.15, {
      duration: 240,
      easing: Easing.inOut(Easing.ease),
    });
    scale.value = withTiming(isActive ? 1 : 0.8, {
      duration: 240,
      easing: Easing.inOut(Easing.ease),
    });
  }, [isActive]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const positions = {
    'bottom-left': { bottom: 24, left: 24 },
    'bottom-right': { bottom: 24, right: 24 },
    'top-right': { top: 24, right: 24 },
  };

  return (
    <TouchableWithoutFeedback onPress={onPress}>
      <Animated.View style={[styles.navDot, positions[position], style]}>
        <View style={styles.navDotCore} />
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

// Mini menu - appears on gesture
function MiniMenu({
  visible,
  onDismiss,
}: {
  visible: boolean;
  onDismiss: () => void;
}) {
  const opacity = useSharedValue(visible ? 1 : 0);
  const scale = useSharedValue(visible ? 1 : 0.9);

  React.useEffect(() => {
    opacity.value = withTiming(visible ? 1 : 0, {
      duration: 280,
      easing: Easing.out(Easing.ease),
    });
    scale.value = withTiming(visible ? 1 : 0.9, {
      duration: 280,
      easing: Easing.out(Easing.ease),
    });
  }, [visible]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    pointerEvents: visible ? 'auto' : 'none',
  }));

  const menuItems = [
    { icon: 'leaf', label: 'Insights', route: '/insights' as const },
    { icon: 'settings', label: 'Settings', route: '/settings' as const },
    { icon: 'log-out', label: 'Exit', action: onDismiss },
  ];

  return (
    <Animated.View style={[styles.miniMenu, style]}>
      <View style={styles.miniMenuContent}>
        {menuItems.map((item) => (
          <TouchableWithoutFeedback
            key={item.icon}
            onPress={async () => {
              await hapticLight();
              if (item.route) {
                router.push(item.route);
              } else if (item.action) {
                item.action();
              }
            }}
          >
            <View style={styles.menuItem}>
              <Ionicons
                name={item.icon as any}
                size={18}
                color="rgba(255,255,255,0.5)"
              />
            </View>
          </TouchableWithoutFeedback>
        ))}
      </View>
    </Animated.View>
  );
}

export function PremiumShell() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeNav, setActiveNav] = useState<string | null>(null);

  const handleNavPress = async (nav: string) => {
    await hapticMedium();
    setActiveNav(nav);
    setMenuVisible(true);
  };

  return (
    <View style={styles.container}>
<AtmosphericEnvironmentV2 />

      {/* Invisible navigation system */}
      <View style={styles.navLayer} pointerEvents="box-none">
        {/* Bottom left - Insights */}
        <NavDot
          position="bottom-left"
          isActive={activeNav === 'insights'}
          onPress={() => handleNavPress('insights')}
        />

        {/* Bottom right - Settings */}
        <NavDot
          position="bottom-right"
          isActive={activeNav === 'settings'}
          onPress={() => handleNavPress('settings')}
        />

        {/* Top right - Profile/Status */}
        <NavDot
          position="top-right"
          isActive={menuVisible}
          onPress={() => {
            hapticLight();
            setMenuVisible(!menuVisible);
          }}
        />
      </View>

      {/* Mini menu overlay */}
      {menuVisible && (
        <TouchableWithoutFeedback
          onPress={() => {
            hapticLight();
            setMenuVisible(false);
          }}
        >
          <View style={styles.menuBackdrop} />
        </TouchableWithoutFeedback>
      )}
      <MiniMenu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navLayer: {
    position: 'absolute',
    inset: 0,
  },
  navDot: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navDotCore: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  menuBackdrop: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  miniMenu: {
    position: 'absolute',
    bottom: 80,
    right: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    backdropFilter: 'blur(20px)',
    overflow: 'hidden',
  },
  miniMenuContent: {
    paddingVertical: 8,
  },
  menuItem: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
});

export default PremiumShell;
