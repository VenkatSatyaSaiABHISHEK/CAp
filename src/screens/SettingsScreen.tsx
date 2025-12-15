import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/hooks/useAuth';
import Toast from 'react-native-toast-message';

interface SettingRowProps {
  icon: string;
  title: string;
  description: string;
  onPress?: () => void;
  rightContent?: React.ReactNode;
}

function SettingRow({ icon, title, description, onPress, rightContent }: SettingRowProps) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onPress} disabled={!onPress && !rightContent}>
      <View style={[styles.settingIconContainer, { backgroundColor: '#667EEA15' }]}>
        <Ionicons name={icon as any} size={20} color="#667EEA" />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      {rightContent || (onPress && <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />)}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const auth = useAuth();
  const signOutUser = auth?.signOutUser || (async () => {});
  const [autoWatering, setAutoWatering] = useState(true);
  const [notificationSensitivity, setNotificationSensitivity] = useState(50);
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Logout',
        onPress: async () => {
          setLoading(true);
          try {
            await signOutUser();
            Toast.show({
              type: 'success',
              text1: 'Logged out',
              text2: 'See you next time!',
            });
            router.replace('/');
          } catch (error) {
            Toast.show({
              type: 'error',
              text1: 'Error',
              text2: 'Failed to logout. Please try again.',
            });
          } finally {
            setLoading(false);
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleReconnectPlant = () => {
    Toast.show({
      type: 'info',
      text1: 'Reconnect Plant',
      text2: 'Scan QR code on your plant sensor to reconnect',
    });
    // TODO: Navigate to plant pairing flow
  };

  const getSensitivityLabel = (value: number) => {
    if (value < 33) return 'Low';
    if (value < 66) return 'Medium';
    return 'High';
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#667EEA', '#764BA2']} style={styles.gradient}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Settings</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Automation Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Automation</Text>

            <View style={styles.settingCard}>
              <SettingRow
                icon="droplet"
                title="Auto Watering"
                description={autoWatering ? 'Enabled - System will water automatically' : 'Disabled - Manual watering only'}
                rightContent={
                  <Switch
                    value={autoWatering}
                    onValueChange={(value) => {
                      setAutoWatering(value);
                      Toast.show({
                        type: 'success',
                        text1: 'Auto watering ' + (value ? 'enabled' : 'disabled'),
                      });
                    }}
                    trackColor={{ false: '#D1D5DB', true: '#667EEA60' }}
                    thumbColor={autoWatering ? '#667EEA' : '#9CA3AF'}
                  />
                }
              />
            </View>
          </View>

          {/* Notifications Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Notifications</Text>

            <View style={styles.settingCard}>
              <View style={styles.sensitivityContainer}>
                <View style={styles.sensitivityHeader}>
                  <View style={[styles.settingIconContainer, { backgroundColor: '#667EEA15' }]}>
                    <Ionicons name="notifications" size={20} color="#667EEA" />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={styles.settingTitle}>Sensitivity</Text>
                    <Text style={styles.settingDescription}>
                      {getSensitivityLabel(notificationSensitivity)} - Receive {notificationSensitivity}% of alerts
                    </Text>
                  </View>
                </View>

                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{notificationSensitivity}%</Text>
                  <View style={styles.slider}>
                    <TouchableOpacity
                      style={styles.sliderTrack}
                      onPress={(e) => {
                        const x = e.nativeEvent.locationX;
                        const percentage = Math.round((x / 200) * 100);
                        setNotificationSensitivity(Math.max(0, Math.min(100, percentage)));
                      }}
                    >
                      <View
                        style={[
                          styles.sliderFill,
                          { width: `${notificationSensitivity}%` },
                        ]}
                      />
                      <View
                        style={[
                          styles.sliderThumb,
                          { left: `${notificationSensitivity}%` },
                        ]}
                      />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.sliderLabels}>
                    <Text style={styles.sliderLabel}>Low</Text>
                    <Text style={styles.sliderLabel}>High</Text>
                  </View>
                </View>

                <Text style={styles.sensitivityInfo}>
                  {notificationSensitivity > 75
                    ? 'You will receive notifications for even minor changes'
                    : notificationSensitivity > 40
                    ? 'You will receive notifications for important changes'
                    : 'You will only receive critical alerts'}
                </Text>
              </View>
            </View>
          </View>

          {/* Device Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Device Management</Text>

            <View style={styles.settingCard}>
              <SettingRow
                icon="swap-horizontal"
                title="Reconnect Plant"
                description="Re-pair your plant sensor if it lost connection"
                onPress={handleReconnectPlant}
              />
            </View>
          </View>

          {/* Account Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Account</Text>

            <View style={styles.settingCard}>
              <View style={styles.accountInfo}>
                <View style={styles.avatarContainer}>
                  <Ionicons name="person-circle" size={48} color="#667EEA" />
                </View>
                <View style={styles.accountContent}>
                  <Text style={styles.accountName}>Plant Lover</Text>
                  <Text style={styles.accountEmail}>user@example.com</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Logout Section */}
          <View style={styles.sectionContainer}>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#EF4444" />
              ) : (
                <>
                  <Ionicons name="log-out" size={20} color="#EF4444" />
                  <Text style={styles.logoutText}>Logout</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Info Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color="#667EEA" />
              <Text style={styles.infoText}>
                Version 1.0.0 • All your data is encrypted and secure
              </Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomColor: '#F3F4F6',
    borderBottomWidth: 1,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  sensitivityContainer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sensitivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sliderContainer: {
    marginBottom: 12,
  },
  sliderValue: {
    fontSize: 12,
    color: '#667EEA',
    fontWeight: '600',
    marginBottom: 8,
  },
  slider: {
    height: 40,
    justifyContent: 'center',
    marginBottom: 4,
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    justifyContent: 'center',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#667EEA',
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#667EEA',
    marginLeft: -10,
    marginTop: -8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  sensitivityInfo: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
    marginTop: 12,
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  avatarContainer: {
    marginRight: 12,
  },
  accountContent: {
    flex: 1,
  },
  accountName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  accountEmail: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 8,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  infoText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginLeft: 12,
    flex: 1,
    lineHeight: 16,
  },
});
