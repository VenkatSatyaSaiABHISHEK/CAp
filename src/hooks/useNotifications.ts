import { useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { PlantAlert, shouldTriggerHaptics, shouldNotify, getAlertMessage } from '@/src/services/notificationService';

interface UseNotificationsReturn {
  alerts: PlantAlert[];
  unreadCount: number;
  criticalCount: number;
  addAlert: (alert: PlantAlert) => Promise<void>;
  markAsRead: (alertId: string) => Promise<void>;
  dismissAlert: (alertId: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const useNotifications = (): UseNotificationsReturn => {
  const [alerts, setAlerts] = useState<PlantAlert[]>([]);

  // Add new alert and trigger notifications
  const addAlert = async (alert: PlantAlert) => {
    // Check if notification should be sent (spam prevention)
    if (!shouldNotify(alerts, alert.plantId, alert.alertType)) {
      console.log('Alert suppressed to prevent spam');
      return;
    }

    // Add alert to state
    setAlerts((prev) => [alert, ...prev]);

    // Trigger haptic feedback for critical alerts
    if (shouldTriggerHaptics(alert.alertLevel)) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    // Show toast notification
    const message = getAlertMessage(alert.alertType, alert.alertLevel);
    Toast.show({
      type: alert.alertLevel === 'critical' ? 'error' : 'info',
      text1: alert.plantName,
      text2: message,
      duration: alert.alertLevel === 'critical' ? 5000 : 3000,
    });
  };

  const markAsRead = async (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, read: true } : a))
    );
    // TODO: Update in Firebase
  };

  const dismissAlert = async (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, dismissed: true } : a))
    );
    // TODO: Update in Firebase
  };

  const clearAll = async () => {
    setAlerts([]);
    // TODO: Clear in Firebase
  };

  const unreadCount = alerts.filter((a) => !a.read && !a.dismissed).length;
  const criticalCount = alerts.filter((a) => a.alertLevel === 'critical' && !a.dismissed).length;

  return {
    alerts,
    unreadCount,
    criticalCount,
    addAlert,
    markAsRead,
    dismissAlert,
    clearAll,
  };
};

/**
 * Hook for monitoring plant health and creating alerts
 */
export const usePlantHealthMonitoring = (
  plantId: string,
  plantName: string,
  onAlert: (alert: PlantAlert) => Promise<void>
) => {
  const createWaterAlert = async (
    moisture: number,
    metadata: any
  ) => {
    const level = moisture < 30 ? 'critical' : 'warning';
    const alert: PlantAlert = {
      id: `${plantId}-water-${Date.now()}`,
      plantId,
      plantName,
      alertType: 'water',
      alertLevel: level,
      message: level === 'critical' 
        ? `${plantName} needs water immediately!`
        : `${plantName} needs watering soon`,
      value: moisture,
      optimalRange: { min: 40, max: 80 },
      timestamp: { toMillis: () => Date.now() } as any,
      read: false,
      dismissed: false,
      metadata,
    };
    await onAlert(alert);
  };

  const createLightAlert = async (
    light: number,
    metadata: any
  ) => {
    if (light < 20) {
      const alert: PlantAlert = {
        id: `${plantId}-light-${Date.now()}`,
        plantId,
        plantName,
        alertType: 'light',
        alertLevel: 'critical',
        message: `${plantName} is not getting enough light!`,
        value: light,
        optimalRange: { min: 40, max: 100 },
        timestamp: { toMillis: () => Date.now() } as any,
        read: false,
        dismissed: false,
        metadata,
      };
      await onAlert(alert);
    }
  };

  const createTemperatureAlert = async (
    temperature: number,
    metadata: any
  ) => {
    if (temperature < 10 || temperature > 35) {
      const alert: PlantAlert = {
        id: `${plantId}-temp-${Date.now()}`,
        plantId,
        plantName,
        alertType: 'temperature',
        alertLevel: temperature < 10 || temperature > 35 ? 'critical' : 'warning',
        message: temperature < 10
          ? `${plantName} is too cold!`
          : `${plantName} is overheating!`,
        value: temperature,
        optimalRange: { min: 18, max: 28 },
        timestamp: { toMillis: () => Date.now() } as any,
        read: false,
        dismissed: false,
        metadata,
      };
      await onAlert(alert);
    }
  };

  const createHumidityAlert = async (
    humidity: number,
    metadata: any
  ) => {
    if (humidity < 30) {
      const alert: PlantAlert = {
        id: `${plantId}-humidity-${Date.now()}`,
        plantId,
        plantName,
        alertType: 'humidity',
        alertLevel: 'warning',
        message: `${plantName} needs more humidity`,
        value: humidity,
        optimalRange: { min: 40, max: 70 },
        timestamp: { toMillis: () => Date.now() } as any,
        read: false,
        dismissed: false,
        metadata,
      };
      await onAlert(alert);
    }
  };

  return {
    createWaterAlert,
    createLightAlert,
    createTemperatureAlert,
    createHumidityAlert,
  };
};
