import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  PlantAlert,
  getAlertColor,
  getAlertIcon,
  groupAlertsByTime,
  formatAlertTime,
  shouldTriggerHaptics,
} from '@/src/services/notificationService';
import Toast from 'react-native-toast-message';

export function NotificationsScreen() {
  const [alerts, setAlerts] = useState<PlantAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      // TODO: Fetch from Firebase
      // const snapshot = await getDocs(
      //   query(collection(db, 'alerts'), orderBy('timestamp', 'desc'))
      // );
      // setAlerts(snapshot.docs.map(doc => doc.data() as PlantAlert));
      setAlerts([]);
    } catch (error) {
      console.error('Error loading alerts:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load notifications',
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleMarkAsRead = async (alertId: string) => {
    try {
      // TODO: Update in Firebase
      setAlerts(alerts.map(a => 
        a.id === alertId ? { ...a, read: true } : a
      ));
      Toast.show({
        type: 'success',
        text1: 'Marked as read',
        duration: 2000,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update notification',
      });
    }
  };

  const handleDismiss = async (alertId: string) => {
    try {
      // TODO: Update in Firebase
      setAlerts(alerts.map(a =>
        a.id === alertId ? { ...a, dismissed: true } : a
      ));
      Toast.show({
        type: 'success',
        text1: 'Dismissed',
        duration: 2000,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to dismiss notification',
      });
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'unread') return !a.read;
    if (filter === 'critical') return a.alertLevel === 'critical';
    return !a.dismissed;
  });

  const groupedAlerts = groupAlertsByTime(filteredAlerts);
  const unreadCount = alerts.filter(a => !a.read && !a.dismissed).length;
  const criticalCount = alerts.filter(a => a.alertLevel === 'critical' && !a.dismissed).length;

  if (loading) {
    return (
      <LinearGradient
        colors={['#667EEA', '#764BA2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#667EEA', '#764BA2']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSubtitle}>Plant health alerts</Text>
        </View>

        {/* Filter Buttons */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          <FilterButton
            label="All"
            active={filter === 'all'}
            onPress={() => setFilter('all')}
            count={filteredAlerts.length}
          />
          <FilterButton
            label="Unread"
            active={filter === 'unread'}
            onPress={() => setFilter('unread')}
            count={unreadCount}
          />
          <FilterButton
            label="Critical"
            active={filter === 'critical'}
            onPress={() => setFilter('critical')}
            count={criticalCount}
          />
        </ScrollView>

        {/* Alerts Timeline */}
        {filteredAlerts.length === 0 ? (
          <ScrollView
            contentContainerStyle={styles.emptyContainer}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <Ionicons name="checkmark-circle" size={60} color="rgba(255, 255, 255, 0.6)" />
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? "You're all caught up!"
                : `No ${filter} notifications`}
            </Text>
            <Text style={styles.emptySubtext}>
              Your plants are looking great
            </Text>
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={styles.timelineContainer}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {Object.entries(groupedAlerts).map(([dateKey, dateAlerts]) => (
              <View key={dateKey}>
                {/* Date Section Header */}
                <View style={styles.dateSection}>
                  <View style={styles.dateLine} />
                  <Text style={styles.dateText}>{dateKey}</Text>
                  <View style={styles.dateLine} />
                </View>

                {/* Alerts for this date */}
                {dateAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    onRead={() => handleMarkAsRead(alert.id)}
                    onDismiss={() => handleDismiss(alert.id)}
                  />
                ))}
              </View>
            ))}

            {/* Bottom spacing */}
            <View style={{ height: 20 }} />
          </ScrollView>
        )}
      </SafeAreaView>
      <Toast />
    </LinearGradient>
  );
}

function FilterButton({
  label,
  active,
  onPress,
  count,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  count: number;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.filterButton, active && styles.filterButtonActive]}
    >
      <Text
        style={[styles.filterButtonText, active && styles.filterButtonTextActive]}
      >
        {label}
      </Text>
      {count > 0 && (
        <View
          style={[styles.filterBadge, active && styles.filterBadgeActive]}
        >
          <Text
            style={[
              styles.filterBadgeText,
              active && styles.filterBadgeTextActive,
            ]}
          >
            {count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

interface AlertCardProps {
  alert: PlantAlert;
  onRead: () => void;
  onDismiss: () => void;
}

function AlertCard({ alert, onRead, onDismiss }: AlertCardProps) {
  const alertColor = getAlertColor(alert.alertLevel);
  const iconName = getAlertIcon(alert.alertType);
  const isUnread = !alert.read;
  const isCritical = alert.alertLevel === 'critical';

  const handlePress = async () => {
    if (isCritical) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    if (isUnread) {
      onRead();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={styles.alertCardWrapper}
    >
      <LinearGradient
        colors={isUnread ? ['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.08)'] : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.alertCard,
          isCritical && styles.alertCardCritical,
          isUnread && styles.alertCardUnread,
        ]}
      >
        {/* Timeline dot */}
        <View style={styles.timelineDotContainer}>
          <View
            style={[
              styles.timelineDot,
              { backgroundColor: alertColor },
              isCritical && styles.timelineDotCritical,
            ]}
          />
          <View
            style={[
              styles.timelineLine,
              { backgroundColor: alertColor },
            ]}
          />
        </View>

        {/* Card Content */}
        <View style={styles.alertContent}>
          {/* Icon and Status */}
          <View style={styles.alertHeader}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: `${alertColor}20` },
              ]}
            >
              <Ionicons
                name={iconName as any}
                size={20}
                color={alertColor}
              />
            </View>

            <View style={styles.alertInfo}>
              <Text style={styles.alertTitle}>{alert.plantName}</Text>
              <Text style={styles.alertTime}>
                {formatAlertTime(alert.timestamp)}
              </Text>
            </View>

            {isUnread && <View style={styles.unreadBadge} />}
          </View>

          {/* Message */}
          <Text style={styles.alertMessage}>{alert.message}</Text>

          {/* Plant State Snapshot */}
          <View style={styles.stateSnapshot}>
            {alert.metadata.moisture !== undefined && (
              <StateItem
                icon="water"
                label="Moisture"
                value={`${Math.round(alert.metadata.moisture)}%`}
                color="#3B82F6"
              />
            )}
            {alert.metadata.temperature !== undefined && (
              <StateItem
                icon="thermometer"
                label="Temp"
                value={`${Math.round(alert.metadata.temperature)}°C`}
                color="#EF4444"
              />
            )}
            {alert.metadata.humidity !== undefined && (
              <StateItem
                icon="cloud"
                label="Humidity"
                value={`${Math.round(alert.metadata.humidity)}%`}
                color="#06B6D4"
              />
            )}
            {alert.metadata.light !== undefined && (
              <StateItem
                icon="sunny"
                label="Light"
                value={`${Math.round(alert.metadata.light)}%`}
                color="#FBBF24"
              />
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={onDismiss}
              style={styles.dismissButton}
            >
              <Ionicons name="close" size={16} color="#999" />
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </TouchableOpacity>
            {isUnread && (
              <TouchableOpacity
                onPress={onRead}
                style={styles.readButton}
              >
                <Ionicons name="checkmark" size={16} color="#667EEA" />
                <Text style={styles.readButtonText}>Mark as Read</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function StateItem({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <View style={styles.stateItem}>
      <Ionicons name={icon as any} size={14} color={color} />
      <Text style={styles.stateLabel}>{label}</Text>
      <Text style={styles.stateValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#FFFFFF',
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  filterButtonTextActive: {
    color: '#667EEA',
  },
  filterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 10,
    minWidth: 22,
    alignItems: 'center',
  },
  filterBadgeActive: {
    backgroundColor: '#F0F0F0',
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterBadgeTextActive: {
    color: '#667EEA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 12,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 6,
    textAlign: 'center',
  },
  timelineContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  dateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    marginTop: 24,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginHorizontal: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  alertCardWrapper: {
    marginBottom: 16,
  },
  alertCard: {
    flexDirection: 'row',
    borderRadius: 14,
    paddingVertical: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  alertCardCritical: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  alertCardUnread: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  timelineDotContainer: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  timelineDotCritical: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  timelineLine: {
    width: 2,
    height: 40,
    marginTop: 4,
  },
  alertContent: {
    flex: 1,
    paddingRight: 12,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  alertTime: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 2,
  },
  unreadBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#60A5FA',
  },
  alertMessage: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 10,
    lineHeight: 18,
  },
  stateSnapshot: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  stateItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  stateLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  stateValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  dismissButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 4,
  },
  dismissButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#999',
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 7,
    backgroundColor: '#667EEA',
    borderRadius: 8,
    gap: 4,
  },
  readButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
