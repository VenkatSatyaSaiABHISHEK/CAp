import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableWithoutFeedback,
  Switch,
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
} from 'react-native-reanimated';
import { hapticLight, hapticMedium } from '@/src/utils/haptics';

const { width, height } = Dimensions.get('window');

// Settings toggle - minimal interaction
function SettingToggle({
  active,
  onToggle,
}: {
  active: boolean;
  onToggle: () => void;
}) {
  const translateX = useSharedValue(active ? 20 : 2);

  React.useEffect(() => {
    translateX.value = withTiming(active ? 20 : 2, {
      duration: 280,
      easing: Easing.inOut(Easing.ease),
    });
  }, [active]);

  const toggleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <TouchableWithoutFeedback onPress={onToggle}>
      <View
        style={[
          styles.toggleContainer,
          { backgroundColor: active ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)' },
        ]}
      >
        <Animated.View style={[styles.toggleKnob, toggleStyle]} />
      </View>
    </TouchableWithoutFeedback>
  );
}

// Settings group - contextual section
function SettingsGroup({
  items,
  onItemPress,
}: {
  items: Array<{
    id: string;
    icon: string;
    label: string;
    value?: boolean;
    onToggle?: () => void;
  }>;
  onItemPress: (id: string) => void;
}) {
  return (
    <View style={styles.groupContainer}>
      {items.map((item, index) => (
        <TouchableWithoutFeedback
          key={item.id}
          onPress={() => {
            hapticLight();
            item.onToggle?.();
            onItemPress(item.id);
          }}
        >
          <View
            style={[
              styles.settingItem,
              index !== items.length - 1 && styles.settingItemBorder,
            ]}
          >
            <View style={styles.settingLabel}>
              <Ionicons
                name={item.icon as any}
                size={18}
                color="rgba(255,255,255,0.4)"
              />
            </View>

            <View style={styles.settingContent}>
              {item.label}
            </View>

            {item.value !== undefined && (
              <SettingToggle
                active={item.value}
                onToggle={() => {
                  hapticMedium();
                  item.onToggle?.();
                }}
              />
            )}
          </View>
        </TouchableWithoutFeedback>
      ))}
    </View>
  );
}

export function PremiumSettings() {
  const [notifications, setNotifications] = useState(true);
  const [weatherData, setWeatherData] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  const handleBack = async () => {
    await hapticLight();
    router.back();
  };

  const settingsGroups = [
    {
      title: 'Notifications',
      items: [
        {
          id: 'alerts',
          icon: 'notifications',
          label: 'Health Alerts',
          value: notifications,
          onToggle: () => setNotifications(!notifications),
        },
        {
          id: 'reminders',
          icon: 'alarm',
          label: 'Care Reminders',
          value: true,
          onToggle: () => {},
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          id: 'weather',
          icon: 'cloud',
          label: 'Weather Integration',
          value: weatherData,
          onToggle: () => setWeatherData(!weatherData),
        },
        {
          id: 'analytics',
          icon: 'bar-chart',
          label: 'Anonymous Analytics',
          value: analytics,
          onToggle: () => setAnalytics(!analytics),
        },
      ],
    },
    {
      title: 'Display',
      items: [
        {
          id: 'dark-mode',
          icon: 'moon',
          label: 'Dark Mode',
          value: darkMode,
          onToggle: () => setDarkMode(!darkMode),
        },
        {
          id: 'haptics',
          icon: 'pulse',
          label: 'Haptic Feedback',
          value: true,
          onToggle: () => {},
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          id: 'profile',
          icon: 'person',
          label: 'Profile',
        },
        {
          id: 'about',
          icon: 'information-circle',
          label: 'About & Support',
        },
        {
          id: 'logout',
          icon: 'log-out',
          label: 'Sign Out',
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A0F1A', '#0F1B2E', '#0A0F1A']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableWithoutFeedback onPress={handleBack}>
              <View style={styles.headerButton}>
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
            contentContainerStyle={styles.scrollContent}
          >
            {/* Settings groups */}
            {settingsGroups.map((group, index) => (
              <View key={index} style={styles.groupWrapper}>
                <SettingsGroup
                  items={group.items}
                  onItemPress={(id) => {
                    if (id === 'logout') {
                      router.replace('/entry');
                    }
                  }}
                />
              </View>
            ))}

            {/* Footer */}
            <View style={styles.footerZone}>
              <View style={styles.footerText}>
                <Ionicons
                  name="leaf"
                  size={10}
                  color="rgba(255,255,255,0.15)"
                />
              </View>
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
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  groupWrapper: {
    marginBottom: 20,
  },
  groupContainer: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 16,
    gap: 12,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  settingLabel: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  toggleContainer: {
    width: 44,
    height: 26,
    borderRadius: 13,
    padding: 2,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  footerZone: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PremiumSettings;
